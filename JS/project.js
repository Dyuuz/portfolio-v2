/* ==========================================================
   project.js: behaviour shared by every generated project page
   (Full-Stack, Backend Services and Data Engineering templates).
   Loaded by tools/templates/shared.mjs -> chromeBottom().
   Keep the theme logic in step with JS/index.js: same storage key
   ("theme") and same values ("light" | "dark"), so one choice follows
   the visitor across the homepage and every project page.
   ========================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var body = document.body;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /*  Analytics (safe if gtag is blocked)  */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (!el || typeof window.gtag !== 'function') return;
    window.gtag('event', el.getAttribute('data-track'), {
      event_category: 'engagement',
      event_label: el.getAttribute('data-track-label') || '',
      transport_type: 'beacon'
    });
  });

  /*  Theme  */
  var THEME_KEY = 'theme';
  var themeBtn = $('#theme-toggle');

  function savedTheme() {
    try { var t = localStorage.getItem(THEME_KEY); return t === 'dark' || t === 'light' ? t : null; }
    catch (e) { return null; }
  }
  function paintTheme(t) {
    root.setAttribute('data-theme', t);
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
    }
  }
  paintTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      paintTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }
  // Another tab changed the theme: follow it.
  window.addEventListener('storage', function (e) {
    if (e.key === THEME_KEY && (e.newValue === 'dark' || e.newValue === 'light')) paintTheme(e.newValue);
  });
  // Until the visitor picks a theme themselves, follow the operating system.
  var scheme = window.matchMedia('(prefers-color-scheme: dark)');
  var onScheme = function (e) { if (!savedTheme()) paintTheme(e.matches ? 'dark' : 'light'); };
  if (scheme.addEventListener) scheme.addEventListener('change', onScheme);
  else if (scheme.addListener) scheme.addListener(onScheme);

  /*  Nav: scrolled state + reading-progress bar  */
  var nav = $('#nav');
  var bar = $('#pj-progress');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset || 0;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    if (bar) {
      var max = root.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /*  Mobile menu  */
  var toggle = $('#nav-toggle');
  function setMenu(open) {
    if (!toggle) return;
    body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
    $$('#nav-menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('menu-open')) { setMenu(false); toggle.focus(); }
    });
    var desktop = window.matchMedia('(min-width: 1061px)');
    var onDesktop = function (m) { if (m.matches) setMenu(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onDesktop);
    else if (desktop.addListener) desktop.addListener(onDesktop);
  }

  /*  "On this page": highlight the section being read  */
  var tocLinks = $$('.pa-toc a, .pd-toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var link = byId[en.target.id];
        if (!link) return;
        tocLinks.forEach(function (a) { a.classList.remove('is-current'); a.removeAttribute('aria-current'); });
        link.classList.add('is-current');
        link.setAttribute('aria-current', 'location');
        // Keep the active chip visible in the horizontally scrolling data-page bar.
        var strip = link.closest('.pd-toc');
        if (strip) strip.scrollLeft = link.offsetLeft - (strip.clientWidth - link.offsetWidth) / 2;
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /*  Accessible tabs (data pages: pipeline stages + output samples)  */
  function initTabs(rootEl) {
    var tabs = $$('[role="tab"]', rootEl);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (panels[j]) panels[j].hidden = !on;
      });
      var rail = tabs[i].parentElement;
      if (rail && rail.scrollWidth > rail.clientWidth) {
        rail.scrollLeft = tabs[i].offsetLeft - (rail.clientWidth - tabs[i].offsetWidth) / 2;
      }
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, k = e.key, to = null;
        if (k === 'ArrowRight') to = (i + 1) % n;
        else if (k === 'ArrowLeft') to = (i - 1 + n) % n;
        else if (k === 'Home') to = 0;
        else if (k === 'End') to = n - 1;
        if (to !== null) { e.preventDefault(); select(to, true); }
      });
    });
  }
  $$('[data-pipe], [data-samples]').forEach(initTabs);

  /*  Depth control (data pages): Plain English / Both / Engineering  */
  var depthBtns = $$('.pd-depth [data-depth]');
  depthBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      body.setAttribute('data-depth', b.getAttribute('data-depth'));
      depthBtns.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
    });
  });

  /*  Image lightbox for the User Interface pictures and diagrams.
      Pictures are plain links to the full image, so without JS they still open on their own.  */
  var galleries = $$('.pa-gallery');
  if (galleries.length) {
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Image viewer');
    lb.hidden = true;
    lb.innerHTML =
      '<div class="lb__backdrop" data-lb="close"></div>' +
      '<button class="lb__btn lb__close" type="button" data-lb="close" aria-label="Close">&times;</button>' +
      '<button class="lb__btn lb__nav lb__prev" type="button" data-lb="prev" aria-label="Previous image">&#8592;</button>' +
      '<button class="lb__btn lb__nav lb__next" type="button" data-lb="next" aria-label="Next image">&#8594;</button>' +
      '<figure class="lb__fig"><div class="lb__stage"><img class="lb__img" alt=""></div>' +
      '<figcaption class="lb__cap"><span class="lb__title"></span><span class="lb__count"></span></figcaption></figure>';
    document.body.appendChild(lb);

    var lbImg = $('.lb__img', lb), lbTitle = $('.lb__title', lb), lbCount = $('.lb__count', lb);
    var items = [], idx = 0, opener = null;

    var show = function (i) {
      idx = (i + items.length) % items.length;
      var it = items[idx];
      lb.classList.add('is-loading');
      lbImg.onload = function () { lb.classList.remove('is-loading'); };
      lbImg.src = it.src; lbImg.alt = it.alt;
      lbTitle.textContent = it.title;
      lbCount.textContent = (idx + 1) + ' / ' + items.length;
      lb.classList.toggle('lb--single', items.length < 2);
      [idx - 1, idx + 1].forEach(function (n) { var o = items[(n + items.length) % items.length]; if (o) new Image().src = o.src; });
    };
    var openLb = function (group, link) {
      items = $$('.pa-shot__frame', group).map(function (a) {
        var img = $('img', a), cap = $('figcaption', a.parentNode);
        return { src: a.getAttribute('href'), alt: img ? img.getAttribute('alt') || '' : '', title: cap ? cap.textContent : (img ? img.getAttribute('alt') : '') };
      });
      opener = link;
      lb.hidden = false;
      document.body.classList.add('lb-open');
      show($$('.pa-shot__frame', group).indexOf(link));
      $('.lb__close', lb).focus();
    };
    var closeLb = function () {
      lb.hidden = true;
      document.body.classList.remove('lb-open');
      lbImg.removeAttribute('src');
      if (opener) opener.focus();
    };

    galleries.forEach(function (g) {
      g.addEventListener('click', function (e) {
        var a = e.target.closest('.pa-shot__frame');
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        openLb(g, a);
      });
    });
    lb.addEventListener('click', function (e) {
      var act = e.target.closest('[data-lb]');
      if (!act) return;
      var k = act.getAttribute('data-lb');
      if (k === 'close') closeLb(); else if (k === 'prev') show(idx - 1); else if (k === 'next') show(idx + 1);
    });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'Tab') { // keep focus inside the viewer
        var f = $$('button', lb).filter(function (b) { return b.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // swipe left / right on touch screens
    // var sx = null;
    // lb.addEventListener('touchstart', function (e) { sx = e.changedTouches[0].clientX; }, { passive: true });
    // lb.addEventListener('touchend', function (e) {
    //   if (sx === null) return;
    //   var dx = e.changedTouches[0].clientX - sx; sx = null;
    //   if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    // }, { passive: true });
  }

  /*  Copy buttons on code samples  */
  $$('[data-copy]').forEach(function (btn) {
    var label = $('span', btn);
    btn.addEventListener('click', function () {
      var code = $('pre code', btn.closest('.pd-sample'));
      if (!code) return;
      var text = code.textContent;
      var done = function () {
        btn.classList.add('is-done');
        if (label) label.textContent = 'Copied';
        setTimeout(function () { btn.classList.remove('is-done'); if (label) label.textContent = 'Copy'; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });
})();
