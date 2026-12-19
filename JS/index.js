(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  /*  Typed role line  */
  var phrases = ['Backend & Data Engineer', 'Automation Engineer', 'FullStack Engineer', 'API Systems Engineer', 'Systems Architect', 'Pipeline Builder'];
  var typedEl = $('#typed-text');
  if (typedEl) {
    if (reduceMotion) {
      typedEl.textContent = phrases[0];
    } else {
      var pi = 0, ci = 0, deleting = false;
      (function type() {
        var cur = phrases[pi];
        if (!deleting) {
          typedEl.textContent = cur.slice(0, ++ci);
          if (ci === cur.length) { deleting = true; return setTimeout(type, 1600); }
        } else {
          typedEl.textContent = cur.slice(0, --ci);
          if (ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; }
        }
        setTimeout(type, deleting ? 40 : 75);
      })();
    }
  }

  /*  Hero console: a quiet stream of the kind of work these systems do  */
  var logBox = $('[data-log]');
  if (logBox) {
    var logLines = [
      ['POST', '/bookings', '201', '38ms'],
      ['TASK', 'send_whatsapp_update', 'ok', ''],
      ['GET', '/api/odds/live', '200', '12ms'],
      ['CACHE', 'redis hit match:1832', 'hit', '0.4ms'],
      ['WS', 'odds stream reconnected', 'ok', ''],
      ['POST', '/api/v1/orders', '201', '41ms'],
      ['CHECK', 'duplicate bet blocked', 'skip', ''],
      ['TASK', 'reply_to_enquiry', 'ok', '1.2s'],
      ['GET', '/api/docs', '200', '9ms'],
      ['LLM', 'draft_reply confidence 0.91', 'ok', ''],
      ['CRON', 'sync_sheet_log', 'ok', '']
    ];
    var stamp = function () { return new Date().toTimeString().slice(0, 8); };
    var logRow = function (l) {
      var p = el('p');
      p.appendChild(el('time', '', stamp()));
      p.appendChild(el('span', 'm', l[0]));
      p.appendChild(document.createTextNode(' ' + l[1] + ' '));
      p.appendChild(el('span', 's', l[2]));
      if (l[3]) { p.appendChild(document.createTextNode(' ')); p.appendChild(el('span', 't', l[3])); }
      return p;
    };
    $$('time', logBox).forEach(function (t) { t.textContent = stamp(); });
    if (!reduceMotion) {
      var li = 3;
      setInterval(function () {
        if (document.hidden) return;
        var row = logRow(logLines[li++ % logLines.length]);
        row.className = 'is-new';
        logBox.appendChild(row);
        while (logBox.children.length > 3) logBox.removeChild(logBox.firstElementChild);
      }, 2400);
    }
  }

  /*  Theme toggle  */
  var themeBtn = $('#theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /*  Nav: scrolled state + mobile menu  */
  var nav = $('#nav');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var toggle = $('#nav-toggle');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  $$('#nav-menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width: 1061px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });

  /*  Scroll-spy  */
  var links = $$('.nav__links a');
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('active'); a.removeAttribute('aria-current'); });
        var a = map[en.target.id];
        if (a) { a.classList.add('active'); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /*  Scroll reveal  */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var sibs = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
        var i = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = Math.min(i, 6) * 70 + 'ms';
        el.classList.add('visible');
        obs.unobserve(el);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { obs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /*  Accessible tabs (projects + social)  */
  $$('[data-tabs]').forEach(function (root) {
    var tabs = $$('[role="tab"]', root);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });

    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (panels[j]) panels[j].hidden = !on;
      });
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
  });

  /*  Project sections: show the first 3 cards, reveal the rest on request
      (a section with 3 or fewer projects gets no button; without JS everything stays visible)  */
  var PROJECT_LIMIT = 3;
  $$('[data-tabs="projects"] .tabs__panel').forEach(function (panel) {
    var cards = $$('.card', panel);
    if (cards.length <= PROJECT_LIMIT) return;
    var extra = cards.slice(PROJECT_LIMIT);
    var wrap = el('div', 'projects-more');
    var btn = el('button', 'btn btn--ghost projects-more__btn');
    var label = el('span');
    btn.type = 'button';
    btn.setAttribute('data-track', 'projects_view_all');
    btn.setAttribute('data-track-label', panel.id.replace('panel-', ''));
    btn.appendChild(label);
    btn.appendChild(svg('i-down'));
    wrap.appendChild(btn);
    panel.appendChild(wrap);

    function render(open, byUser) {
      extra.forEach(function (c) {
        c.classList.toggle('is-collapsed', !open);
        if (open && byUser && !reduceMotion) {
          c.classList.add('card--enter');
          c.addEventListener('animationend', function done() { c.classList.remove('card--enter'); c.removeEventListener('animationend', done); });
        }
      });
      btn.setAttribute('aria-expanded', String(open));
      wrap.classList.toggle('is-open', open);
      label.textContent = open ? 'Show fewer projects' : 'View all ' + cards.length + ' projects';
    }
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      render(open, true);
      if (!open) { // keep the section in view after it shrinks
        var top = panel.getBoundingClientRect().top;
        if (top < 0) panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
    render(false, false);
  });

  /*  Social posts renderer  */
  var data = window.SOCIAL_CONTENT || {};
var icons = { linkedin: 'i-linkedin', x: 'i-x', medium: 'i-medium', instagram: 'i-instagram' };

  function svg(id) {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('class', 'ico');
    var u = document.createElementNS(ns, 'use');
    u.setAttribute('href', '#' + id);
    s.appendChild(u);
    return s;
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }
  function profileLink(cfg) {
    if (!safeUrl(cfg.profile)) return null;
    var wrap = el('div', 'posts__profile');
    var a = el('a', 'btn btn--ghost', 'Follow on ' + cfg.label + ' ');
    a.href = cfg.profile; a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('data-track', 'social_profile_click');
    a.setAttribute('data-track-label', cfg.label);
    a.appendChild(svg('i-ext'));
    wrap.appendChild(a);
    return wrap;
  }

  $$('[data-social]').forEach(function (box) {
    var key = box.getAttribute('data-social');
    var cfg = data[key];
    if (!cfg) return;
    var posts = (cfg.posts || []).filter(function (p) { return safeUrl(p.url); });

    if (posts.length) {
      posts.forEach(function (p) {
        var a = el('a', 'post');
        a.href = safeUrl(p.url); a.target = '_blank'; a.rel = 'noopener';
        a.setAttribute('data-track', 'social_post_click');
        a.setAttribute('data-track-label', cfg.label + ': ' + (p.title || ''));
        var meta = el('div', 'post__meta');
        meta.appendChild(el('span', '', p.date || cfg.label));
        meta.appendChild(svg(icons[key]));
        a.appendChild(meta);
        a.appendChild(el('h3', 'post__title', p.title || 'View post'));
        if (p.note) a.appendChild(el('p', 'post__note', p.note));
        var l = el('span', 'link link--main', 'View on ' + cfg.label + ' ');
        l.appendChild(svg('i-ext'));
        a.appendChild(l);
        box.appendChild(a);
      });
      var pl = profileLink(cfg);
      if (pl) box.appendChild(pl);
      return;
    }

    // Empty state: no fabricated content, just a profile link.
    var empty = el('div', 'posts__empty');
    var txt = el('p');
    var strong = el('strong', '', 'Featured ' + cfg.label + ' posts coming soon');
    txt.appendChild(strong);
    txt.appendChild(document.createTextNode(safeUrl(cfg.profile)
      ? 'In the meantime, follow along on my ' + cfg.label + ' profile.'
      : 'My ' + cfg.label + ' profile link will be added here.'));
    empty.appendChild(txt);
    if (safeUrl(cfg.profile)) {
      var btn = el('a', 'btn btn--ghost', 'Visit ' + cfg.label + ' ');
      btn.href = cfg.profile; btn.target = '_blank'; btn.rel = 'noopener';
      btn.appendChild(svg('i-ext'));
      empty.appendChild(btn);
    }
    box.appendChild(empty);
  });

  /*  Testimonial card deck  */
  $$('[data-deck]').forEach(function (deck) {
    var stage = $('.deck__stage', deck);
    var cards = $$('.testi', stage);
    var n = cards.length;
    if (!n) return;

    var dotsBox = $('[data-deck-dots]', deck);
    var curEl = $('[data-deck-current]', deck);
    var totEl = $('[data-deck-total]', deck);
    var active = 0;
    var half = Math.floor(n / 2);
    var VISIBLE = 2; // how many cards are shown on each side

    if (totEl) totEl.textContent = n;
    var dots = cards.map(function (_, i) {
      var d = el('button', 'deck__dot');
      d.type = 'button';
      d.setAttribute('aria-label', 'Show testimonial ' + (i + 1));
      d.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(d);
      return d;
    });

    cards.forEach(function (c, i) {
      c.setAttribute('role', 'group');
      c.setAttribute('aria-roledescription', 'slide');
      c.setAttribute('aria-label', (i + 1) + ' of ' + n);
      c.addEventListener('click', function () {
        if (dragged) return;
        if (i === active) go(active + 1); else go(i);
      });
    });

    // Signed shortest distance around the loop, so the deck wraps continuously.
    function offset(i) {
      var o = ((i - active) % n + n) % n;          // 0..n-1
      return o > half ? o - n : o;
    }

    function render() {
      cards.forEach(function (c, i) {
        var o = offset(i), a = Math.abs(o);
        c.style.setProperty('--o', o);
        c.style.setProperty('--a', Math.min(a, VISIBLE + 1));
        c.classList.toggle('is-active', o === 0);
        c.classList.toggle('is-far', a > VISIBLE);
        c.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
      });
      dots.forEach(function (d, i) {
        if (i === active) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      if (curEl) curEl.textContent = active + 1;
    }

    function go(i) { active = ((i % n) + n) % n; render(); }

    $('[data-deck-next]', deck).addEventListener('click', function () { go(active + 1); });
    $('[data-deck-prev]', deck).addEventListener('click', function () { go(active - 1); });

    deck.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
      else if (e.key === 'Enter' || e.key === ' ') {
        if (e.target === deck) { e.preventDefault(); go(active + 1); }
      }
    });

    // Swipe / drag (touch, pen and mouse). Short movements stay clicks.
    var startX = 0, startY = 0, tracking = false, dragged = false;
    stage.addEventListener('pointerdown', function (e) {
      tracking = true; dragged = false; startX = e.clientX; startY = e.clientY;
    });
    stage.addEventListener('pointermove', function (e) {
      if (!tracking) return;
      if (Math.abs(e.clientX - startX) > 12 && Math.abs(e.clientX - startX) > Math.abs(e.clientY - startY)) dragged = true;
    });
    function endDrag(e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - startX;
      if (dragged && Math.abs(dx) > 45) go(active + (dx < 0 ? 1 : -1));
      setTimeout(function () { dragged = false; }, 0);
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', function () { tracking = false; dragged = false; });
    stage.addEventListener('pointerleave', function (e) { if (tracking && e.pointerType === 'mouse') endDrag(e); });

    render();
  });
})();