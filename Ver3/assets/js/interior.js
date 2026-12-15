// Lenis registers first during parsing. Run after its DOMContentLoaded handler.
document.addEventListener('DOMContentLoaded', function () {
  /* Shared GSAP reveals — heading rise + block fade-up, Lenis-synced, motion-safe.
     Hard-skips every zone the site already animates so nothing double-fires. */
  (function () {
    function init () {
      if (!window.gsap || !window.ScrollTrigger) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.registerPlugin(ScrollTrigger);
      if (window.__lenis && window.__lenis.on) window.__lenis.on('scroll', ScrollTrigger.update);

      var SKIP = '.stage, .intro-strip, .rooms-cinema, .plate, .reserve-plate, .logo-stage, .runlabel, footer, .neigh-map, .cursor, nav';
      function pick (sel) { return gsap.utils.toArray(sel).filter(function (el) { return !el.closest(SKIP); }); }

      pick('h1, h2, h3').forEach(function (el) {
        gsap.from(el, { scrollTrigger: { trigger: el, start: 'top 86%', once: true }, yPercent: 16, opacity: 0, duration: 0.9, ease: 'power3.out' });
      });

      var blocks = pick('.pcard, .trust-card, .faq-item, .bk-fact, .detail-row, .room-info, .room-specs, .directions, .contact-details, .contact-form-wrap, .neigh-grid .ix, figure');
      if (blocks.length) {
        gsap.set(blocks, { opacity: 0, y: 26 });
        ScrollTrigger.batch(blocks, {
          start: 'top 90%',
          onEnter: function (b) {
            // A jump down the page (a #link, the End key) enters everything it passed at once.
            // Those simply appear; the queue is for what is on screen, or it waits for seconds.
            var here = b.filter(function (el) { return el.getBoundingClientRect().bottom > 0; });
            var past = b.filter(function (el) { return here.indexOf(el) < 0; });
            if (past.length) gsap.set(past, { opacity: 1, y: 0, overwrite: true });
            if (here.length) gsap.to(here, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.09, overwrite: true });
          }
        });
      }
      window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }());

  /* Footer slide-up reveal — armed only when motion is allowed; no-JS keeps it visible. */
  (function () {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var f = document.querySelector('footer');
    if (!f) return;
    f.classList.add('foot-armed');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { f.classList.add('foot-revealed'); io.disconnect(); }
      });
    }, { threshold: 0.12 });
    io.observe(f);
  }());

  /* PREMIUM SHARED LAYER — page-sweep transitions + blur-up
     image loading. Mirrored on every Ver3 page (loader lives on index only). */
  (function () {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var root = document.documentElement;

    // ── Page sweep: exit panel, entry reveal, bfcache cleanup
    // Entry animation is pure CSS (see .page-sweep/.page-view @keyframes,
    // gated on html.pt-in alone) — no rAF/class-add race. Just clean up the
    // class once it's had time to finish so a later same-tab reload doesn't
    // start pre-covered again.
    if (root.classList.contains('pt-in')) {
      setTimeout(function () { root.classList.remove('pt-in'); }, 900);
    }
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) {
        document.body.classList.remove('page-leaving');
        root.classList.remove('pt-in');
      }
    });
    function transitable (a) {
      if (a.target && a.target !== '_self') return false;
      if (a.hasAttribute('download')) return false;
      var href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#') return false;
      if (/^(mailto|tel|javascript):/i.test(href)) return false;
      if (/^https?:/i.test(href) && a.origin !== location.origin) return false;
      if (a.pathname === location.pathname && a.hash) return false;
      return true;
    }
    if (!reduce) {
      document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest && e.target.closest('a[href]');
        if (!a || !transitable(a)) return;
        e.preventDefault();
        try { sessionStorage.setItem('pt', '1'); } catch (err) {}
        var href = a.href;
        document.body.classList.add('page-leaving');
        setTimeout(function () { location.href = href; }, 540);
      });

      // Prefetch on intent. The sweep panel runs 520ms before navigating, so a
      // page requested at hover/focus time is usually already in cache when the
      // navigation fires — the next page then paints instantly behind the panel.
      var prefetched = {};
      function prefetch (href) {
        if (prefetched[href]) return;
        prefetched[href] = 1;
        var l = document.createElement('link');
        l.rel = 'prefetch';
        l.href = href;
        document.head.appendChild(l);
      }
      ['mouseover', 'focusin', 'touchstart'].forEach(function (ev) {
        document.addEventListener(ev, function (e) {
          var a = e.target.closest && e.target.closest('a[href]');
          if (a && transitable(a)) prefetch(a.href);
        }, { passive: true, capture: true });
      });
    }


    function blurUp () {
      document.querySelectorAll('img').forEach(function (img) {
        if (img.closest('.rf, .neigh-map, .loader, nav, .logo-stage, .cursor')) return;
        if (img.complete && img.naturalWidth) return;
        img.classList.add('lz');
        function done () { img.classList.add('ld'); }
        img.addEventListener('load', done);
        img.addEventListener('error', done);
      });
    }
    if (!reduce) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', blurUp);
      else blurUp();
    }
  })();
}, {once:true});
