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
})();
