/* Each room has its own sequence. Without dialog support the inline photos remain. */
(() => {
  const dialog = document.getElementById('gallery');
  if (!dialog || !dialog.showModal) return;
  const frame = dialog.querySelector('.gallery-frame');
  const status = dialog.querySelector('.gallery-count');
  const zoom = dialog.querySelector('.gallery-zoom');
  const title = dialog.querySelector('h2');
  const close = dialog.querySelector('.gallery-close');
  let photos, index, opener, resume, touch;

  function setZoom(on) {
    zoom.setAttribute('aria-pressed', String(on));
    zoom.textContent = on ? '−' : '+';
    frame.classList.toggle('magnified', on);
    frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
    frame.scrollTop = (frame.scrollHeight - frame.clientHeight) / 2;
  }

  function show(next) {
    index = (next + photos.length) % photos.length;
    const source = photos[index];
    const picture = source.closest('picture').cloneNode(true);
    const img = picture.querySelector('img');
    img.classList.remove('lz', 'ld');
    picture.querySelectorAll('source').forEach(el => { el.sizes = '100vw'; });
    img.loading = 'eager';
    img.addEventListener('load', () => {
      if (frame.contains(img)) picture.classList.add('ready');
    });
    img.addEventListener('error', () => picture.classList.add('ready'));
    frame.replaceChildren(picture);
    status.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(photos.length).padStart(2, '0');
    setZoom(false);
  }

  document.querySelectorAll('.room-entry').forEach(room => {
    const images = Array.from(room.querySelectorAll('.room-shot img'));
    images.forEach((img, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'gallery-open';
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-label', dialog.dataset.open + ' · ' + room.querySelector('h2').textContent + ' · ' + (i + 1));
      img.closest('figure').append(button);
      button.addEventListener('click', () => {
        opener = button;
        photos = images;
        title.textContent = room.querySelector('h2').textContent;
        resume = window.__lenis && !window.__lenis.isStopped;
        if (resume) window.__lenis.stop();
        dialog.showModal();
        show(i);
        close.focus({preventScroll:true});
      });
    });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    frame.replaceChildren();
    touch = null;
    if (resume) window.__lenis.start();
    opener.focus({preventScroll:true});
  });
  dialog.querySelector('.gallery-prev').addEventListener('click', () => show(index - 1));
  dialog.querySelector('.gallery-next').addEventListener('click', () => show(index + 1));
  zoom.addEventListener('click', () => setZoom(!frame.classList.contains('magnified')));
  dialog.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || frame.classList.contains('magnified')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      show(index + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  frame.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 && !frame.classList.contains('magnified') ? e.touches[0] : null;
  }, {passive:true});
  frame.addEventListener('touchcancel', () => { touch = null; });
  frame.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) show(index + (dx < 0 ? 1 : -1));
  });
})();
