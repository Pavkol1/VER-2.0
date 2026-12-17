// Send complete stays to SabeeApp. With no dates the general booking page opens.
(function () {
  var form = document.getElementById('reserveForm');
  if (!form) return;
  var BASE  = 'https://ibe.sabeeapp.com/v3/p/Stories-Boutique-Hotel';
  var TOKEN = '063b197ca9a16951';
  var inEl = document.getElementById('resIn');
  var outEl = document.getElementById('resOut');
  var adEl = document.getElementById('resAdults');

  // Format from LOCAL parts. toISOString() converts to UTC first, which
  // lands on a different calendar day for anyone whose local date differs
  // from UTC's — an evening booker in the Americas would have been handed
  // tomorrow as the earliest check-in and locked out of a same-day stay.
  function iso (d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  // Read "YYYY-MM-DD" as LOCAL midnight; new Date(str) reads it as UTC.
  function parseISO (s) {
    var p = s.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  var today = new Date();
  if (inEl) inEl.min = iso(today);
  // Check-out can never precede check-in — the browser enforces it, so the
  // engine never receives a range it would bounce.
  function syncMin () {
    if (!inEl || !outEl) return;
    // Empty dates open the general engine. A partial stay must be completed.
    var message = form.dataset.dateMessage;
    inEl.setCustomValidity(!inEl.value && outEl.value ? message : '');
    outEl.setCustomValidity(inEl.value && !outEl.value ? message : '');
    if (!inEl.value) {
      outEl.removeAttribute('min');
      return;
    }
    var next = parseISO(inEl.value);
    next.setDate(next.getDate() + 1);
    outEl.min = iso(next);
    if (outEl.value && outEl.value <= inEl.value) outEl.value = iso(next);
  }
  form.addEventListener('input', syncMin);
  form.addEventListener('change', syncMin);
  window.addEventListener('pageshow', syncMin);
  syncMin();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var url = BASE + '?p=' + TOKEN;
    if (inEl && outEl && inEl.value && outEl.value && outEl.value > inEl.value) {
      url = BASE + '/search-list?p=' + TOKEN +
            '&checkIn=' + encodeURIComponent(inEl.value) +
            '&checkOut=' + encodeURIComponent(outEl.value) +
            '&adults=' + encodeURIComponent(adEl && adEl.value ? adEl.value : '2');
    }
    window.open(url, '_blank', 'noopener');
  });

  // Keep the native controls as the source of truth for SabeeApp.
  const dialog = document.getElementById('stayCalendar');
  if (dialog && dialog.showModal && inEl && outEl) setupCalendar();

  function setupCalendar() {
    const hu = document.documentElement.lang === 'hu';
    const locale = hu ? 'hu-HU' : 'en-GB';
    const format = options => new Intl.DateTimeFormat(locale, options);
    const short = format({day:'numeric', month:'short', year:'numeric'});
    const full = format({dateStyle:'full'});
    const heading = format({month:'long',year:'numeric'});
    const weekday = format({weekday:'short'});
    const compact = matchMedia('(max-width: 760px)');
    const find = name => dialog.querySelector('.stay-' + name);
    const months = find('months'), prev = find('prev'), next = find('next');
    const apply = find('apply'), clear = find('clear'), status = find('status');
    const parts = [...dialog.querySelectorAll('.stay-part')];
    const fields = [inEl, outEl];
    let start, end, view, cursor, choosingEnd, opener, resume;
    const monthStart = (date, offset = 0) => new Date(date.getFullYear(),date.getMonth()+offset,1);
    const monthCount = () => compact.matches ? 1 : 2;
    const display = value => value ? short.format(parseISO(value)) : dialog.dataset.empty;
    const triggers = fields.map((input,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'stay-trigger';
      button.id = input.id+'Trigger';
      button.setAttribute('aria-haspopup','dialog');
      button.setAttribute('aria-controls',dialog.id);
      const label = input.labels[0];
      label.htmlFor = button.id;
      button.addEventListener('click', () => open(i));
      input.hidden = true;
      input.after(button);
      return button;
    });
    function updateFields() {
      triggers.forEach((button,i) => {
        button.textContent = display(fields[i].value);
        button.setAttribute('aria-label', button.labels[0].textContent + ' · ' + button.textContent);
      });
    }
    form.classList.add('with-calendar');
    updateFields();
    window.addEventListener('pageshow',updateFields);
    form.addEventListener('change',updateFields);

    function open(i) {
      inEl.min = iso(new Date());
      start = inEl.value >= inEl.min ? inEl.value : '';
      end = start && outEl.value > start ? outEl.value : '';
      opener = triggers[i];
      choosingEnd = !!(i && start);
      cursor = (choosingEnd && end) || start || inEl.min;
      view = monthStart(parseISO(cursor));
      resume = window.__lenis && !window.__lenis.isStopped;
      if (resume) window.__lenis.stop();
      render();
      dialog.showModal();
      dialog.scrollTop = 0;
      focusDay();
    }

    function focusDay() {
      months.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
    }

    function highlight(hint) {
      const until = choosingEnd && hint > start ? hint : end;
      for (const day of months.querySelectorAll('[data-date]')) {
        const value = day.dataset.date;
        day.classList.toggle('start', value === start);
        day.classList.toggle('end', value === until);
        day.classList.toggle('between', !!start && value >= start && value <= until);
        day.setAttribute('aria-pressed',String(value === start || value === end));
      }
    }

    function update() {
      parts.forEach((button,i) => {
        button.querySelector('strong').textContent = display(i ? end : start);
        button.setAttribute('aria-pressed', String(i === Number(choosingEnd)));
      });
      // ISO date-only strings parse as UTC, so DST cannot change the night count.
      const nights = end ? (Date.parse(end)-Date.parse(start))/86400000 : 0;
      status.textContent = nights ? nights + (hu ? ' éj' : nights === 1 ? ' night' : ' nights')
        : (hu ? (start ? 'Távozás' : 'Érkezés') : (start ? 'Check-out' : 'Check-in'));
      clear.disabled = !start;
      apply.disabled = !end && (!!start || !inEl.value);
      highlight();
    }

    function render() {
      const min = parseISO(inEl.min);
      prev.disabled = view <= monthStart(min);
      months.replaceChildren();
      for (let i=0; i<monthCount(); i++) {
        const first = monthStart(view,i);
        const section = document.createElement('div');
        section.className = 'stay-month';
        const title = document.createElement('h3');
        title.textContent = heading.format(first);
        const days = document.createElement('div');
        days.className = 'stay-days';
        days.setAttribute('role','group');
        days.setAttribute('aria-label',title.textContent);
        for (let j=0; j<7; j++) {
          const label = document.createElement('span');
          label.textContent = weekday.format(new Date(2024,0,1+j)); // Monday first
          label.setAttribute('aria-hidden','true');
          days.append(label);
        }
        const last = new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
        for (let n=1; n<=last; n++) {
          const date = new Date(first.getFullYear(),first.getMonth(),n);
          const value = iso(date);
          const day = document.createElement('button');
          day.type = 'button';
          day.className = 'stay-day';
          day.textContent = n;
          day.dataset.date = value;
          day.disabled = value < inEl.min;
          day.tabIndex = value === cursor ? 0 : -1;
          day.setAttribute('aria-label',full.format(date));
          if (value === inEl.min) day.setAttribute('aria-current','date');
          if (n === 1) day.style.gridColumnStart = (first.getDay()+6)%7+1;
          days.append(day);
        }
        section.append(title,days);
        months.append(section);
      }
      update();
    }

    function moveTo(date, focus = true) {
      cursor = iso(date) < inEl.min ? inEl.min : iso(date);
      const target = parseISO(cursor);
      if (target < view) view = monthStart(target);
      else if (target >= monthStart(view,monthCount())) view = monthStart(target,1-monthCount());
      render();
      if (focus) focusDay();
    }

    function turn(delta) {
      if (delta < 0 && prev.disabled) return;
      view = monthStart(view,delta);
      moveTo(view,false);
    }
    prev.onclick = () => turn(-1);
    next.onclick = () => turn(1);
    compact.addEventListener('change', () => {
      if (dialog.open) moveTo(parseISO(cursor),months.contains(document.activeElement));
    });
    parts.forEach((button,i) => {
      button.onclick = () => {
        choosingEnd = !!(i && start);
        moveTo(parseISO((choosingEnd && end) || start || inEl.min));
      };
    });
    months.addEventListener('click', e => {
      const value = e.target.dataset.date;
      if (!value) return;
      if (choosingEnd && value > start) {
        end = value;
        choosingEnd = false;
      } else {
        start = value;
        end = '';
        choosingEnd = true;
      }
      cursor = value;
      months.querySelector('[tabindex="0"]').tabIndex = -1;
      e.target.tabIndex = 0;
      update();
    });
    months.addEventListener('pointerover', e => {
      if (choosingEnd && e.pointerType === 'mouse') highlight(e.target.dataset.date);
    });
    months.addEventListener('pointerleave', () => highlight());
    months.addEventListener('keydown', e => {
      if (!e.target.dataset.date || e.altKey || e.ctrlKey || e.metaKey) return;
      const date = parseISO(e.target.dataset.date);
      const weekdayIndex = (date.getDay()+6)%7;
      const offsets = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-weekdayIndex,End:6-weekdayIndex};
      if (Object.hasOwn(offsets,e.key)) date.setDate(date.getDate()+offsets[e.key]);
      else if (e.key === 'PageDown' || e.key === 'PageUp') {
        const delta = (e.key === 'PageDown' ? 1 : -1)*(e.shiftKey ? 12 : 1);
        const last = new Date(date.getFullYear(),date.getMonth()+delta+1,0);
        date.setMonth(date.getMonth()+delta,Math.min(date.getDate(),last.getDate()));
      } else return;
      e.preventDefault();
      moveTo(date);
      if (choosingEnd) highlight(cursor);
    });

    let touch;
    months.addEventListener('touchstart', e => {
      touch = e.touches.length === 1 ? e.touches[0] : null;
    },{passive:true});
    months.addEventListener('touchcancel', () => { touch = null; });
    months.addEventListener('touchend', e => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX-touch.clientX;
      const dy = e.changedTouches[0].clientY-touch.clientY;
      touch = null;
      if (Math.abs(dx) > Math.max(50,Math.abs(dy)*1.5)) {
        e.preventDefault();
        turn(dx < 0 ? 1 : -1);
      }
    },{passive:false});

    function commit(a,b) {
      inEl.value = a;
      outEl.value = b;
      syncMin();
      updateFields();
      close();
    }
    clear.onclick = () => {
      start = end = '';
      choosingEnd = false;
      view = monthStart(parseISO(inEl.min));
      moveTo(parseISO(inEl.min));
    };
    apply.onclick = () => commit(start,end);
    // Restore the page immediately. The native close event is queued and
    // could otherwise steal focus from the next interaction.
    function close() {
      dialog.close();
      if (resume) window.__lenis.start();
      opener.focus({preventScroll:true});
    }
    find('close').onclick = close;
    dialog.addEventListener('cancel', e => {
      e.preventDefault();
      close();
    });
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) close();
    });
  }
})();
