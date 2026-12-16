/* Home page: hero photo stack + motion layer (entrances, counters, hovers, page wipe) */
(function () {
  'use strict';
  var body = document.body;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var main = document.querySelector('main') || document;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || main).querySelectorAll(s)); };
  body.classList.add('home-page');

  /* ---------- hero photo stack: cards take turns coming to the front ---------- */
  (function () {
    var stack = document.getElementById('hero-stack');
    if (!stack) return;
    var cards = Array.prototype.slice.call(stack.querySelectorAll('.hero-card'));
    if (cards.length < 2) return;
    var order = cards.slice(), DELAY = 4200, paused = reduce, hovering = false, timer = null, busy = false;
    function layout() { order.forEach(function (c, i) { c.dataset.pos = String(i); c.setAttribute('aria-hidden', i === 0 ? 'false' : 'true'); }); }
    function next() {
      if (busy) return; busy = true;
      var front = order.shift();
      front.dataset.pos = 'out'; front.setAttribute('aria-hidden', 'true');
      order.push(front);
      order.forEach(function (c, i) { if (c !== front) c.dataset.pos = String(i); });
      order[0].setAttribute('aria-hidden', 'false');
      setTimeout(function () { front.dataset.pos = String(order.length - 1); busy = false; }, 950);
    }
    function schedule() { clearTimeout(timer); if (!paused && !hovering && !document.hidden) timer = setTimeout(function () { next(); schedule(); }, DELAY); }
    stack.addEventListener('click', function () { next(); schedule(); });
    stack.addEventListener('mouseenter', function () { hovering = true; schedule(); });
    stack.addEventListener('mouseleave', function () { hovering = false; schedule(); });
    stack.addEventListener('focusin', function () { hovering = true; schedule(); });
    stack.addEventListener('focusout', function () { hovering = false; schedule(); });
    document.addEventListener('visibilitychange', schedule);
    layout(); setTimeout(schedule, reduce ? 0 : 2200);
  })();

  /* ---------- text splitting ---------- */
  function splitWords(el, start) {
    var i = start || 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var o = document.createElement('span'); o.className = 'hm-w';
            var s = document.createElement('span'); s.textContent = w; o.appendChild(s);
            o.style.setProperty('--i', i++); frag.appendChild(o);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR' && n.tagName !== 'svg') walk(n);
      });
    })(el);
    return i;
  }
  function splitChars(el) {
    var i = 0;
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      var wrap = document.createElement('span'); wrap.className = 'hm-chs';
      wrap.setAttribute('aria-label', n.textContent.trim());
      n.textContent.trim().split('').forEach(function (c) {
        var s = document.createElement('span'); s.className = 'hm-ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = c; s.style.setProperty('--i', i++); wrap.appendChild(s);
      });
      n.parentNode.replaceChild(wrap, n);
    });
  }
  function prepDraw(svg) {
    svg.classList.add('hm-draw');
    Array.prototype.slice.call(svg.querySelectorAll('path,rect,circle')).forEach(function (p) {
      try { var L = Math.ceil(p.getTotalLength ? p.getTotalLength() : 200); p.style.setProperty('--len', L + 1); } catch (e) { p.style.setProperty('--len', 200); }
    });
  }

  /* hero copy */
  var kicker = document.querySelector('.hero-kicker');
  var h1 = document.querySelector('.hero h1');
  var th = document.querySelector('.hero-th');
  if (kicker) { var ks = kicker.querySelector('svg'); if (ks) prepDraw(ks); splitChars(kicker); kicker.style.setProperty('--d', '.15s'); kicker.classList.add('hm-hero-t'); }
  if (h1) { splitWords(h1); h1.style.setProperty('--d', '.35s'); h1.classList.add('hm-hero-t'); }
  if (th) {
    var t = th.textContent.trim(), m = t.match(/^\{\s*(.*?)\s*\}$/);
    if (m) th.innerHTML = '<span class="brace l">{</span> <span class="mid"></span> <span class="brace r">}</span>', th.querySelector('.mid').textContent = m[1];
  }
  $$('.hero .btns > *').forEach(function (b, i) { b.style.setProperty('--i', i); });

  /* section heads */
  $$('.head').forEach(function (head) {
    var eb = head.querySelector('.eyebrow'), h2 = head.querySelector('.h2, h2'), sub = head.querySelector('.sub');
    if (eb) { eb.classList.add('hm-eb'); splitChars(eb); }
    if (h2) { splitWords(h2); h2.style.setProperty('--d', '.18s'); }
    if (sub) sub.classList.add('hm-sub');
    head.classList.add('hm-t');
  });
  var cta = document.querySelector('.cta-band');
  if (cta) {
    var row = cta.querySelector('.row > .stack'); if (row) row.classList.add('hm-t');
    cta.insertAdjacentHTML('afterbegin', '<svg class="hm-roofs" viewBox="0 0 420 120" aria-hidden="true"><path d="M8 116 L20 52 L66 24 L112 52 L124 116"/><path d="M148 116 L160 52 L206 24 L252 52 L264 116"/><path d="M288 116 L300 52 L346 24 L392 52 L404 116"/></svg>');
  }

  /* reveal targets */
  var RV = [];
  function add(sel, cls) { $$(sel).forEach(function (el) { el.classList.add(cls); RV.push(el); }); }
  add('.head-row > .link, .twin-teaser > div > .twin-list li, .twin-teaser > div > .btn, .partner-strip, .cta-band .btns, .news, .review, .space-card .in', 'hm-rv');
  add('.feature, .fac, .logo-tile, .cta-band .btns > *', 'hm-pop');
  add('.vp-label', 'hm-rv');
  add('.lg-card', 'hm-lg');
  $$('.feature svg, .fac svg, .review > svg').forEach(prepDraw);
  $$('.twin-img').forEach(function (el) { el.classList.add('hm-twin'); RV.push(el); });
  $$('.space-card .ph').forEach(function (el) { el.classList.add('hm-rv'); RV.push(el); });
  $$('.deck').forEach(function (d) { $$('.card-photo', d).forEach(function (c, i) { c.style.setProperty('--c', i); }); RV.push(d); });
  $$('.promo-in').forEach(function (el) { RV.push(el); });
  $$('.hm-t').forEach(function (el) { RV.push(el); });
  // stagger siblings
  var seen = new Map();
  RV.forEach(function (el) {
    if (el.classList.contains('hm-t')) return;
    var p = el.parentNode, n = seen.get(p) || 0; seen.set(p, n + 1);
    el.style.setProperty('--d', (Math.min(n, 8) * 0.08) + 's');
  });

  /* price counters: "เริ่ม 3,500 บาท" counts up */
  var counters = [];
  $$('.space-card .price, .hero-tag').forEach(function (el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), node;
    while ((node = walker.nextNode())) {
      var mm = node.textContent.match(/(\d{1,3}(?:,\d{3})+|\d+)/);
      if (!mm) continue;
      var before = node.textContent.slice(0, mm.index), after = node.textContent.slice(mm.index + mm[0].length);
      var b = document.createElement('b'); b.className = 'hm-num'; b.textContent = mm[0]; b.dataset.to = mm[0].replace(/,/g, '');
      var frag = document.createDocumentFragment();
      frag.appendChild(document.createTextNode(before)); frag.appendChild(b); frag.appendChild(document.createTextNode(after));
      node.parentNode.replaceChild(frag, node);
      counters.push(b); break;
    }
  });
  function countUp(b, delay) {
    var to = +b.dataset.to; if (!to || reduce) return;
    var dur = 1100, t0 = null;
    setTimeout(function () {
      (function f(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3); b.textContent = Math.round(to * e).toLocaleString('en-US'); if (p < 1) requestAnimationFrame(f); })(performance.now());
    }, delay || 0);
  }

  /* ---------- run ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    body.classList.add('hm');
    // hero plays on load
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      body.classList.add('hm-go');
      $$('.hm-hero-t').forEach(function (el) { el.classList.add('hm-in'); });
      $$('.hero-tag .hm-num').forEach(function (b, i) { countUp(b, 1250 + i * 120); });
      setTimeout(function () { body.classList.add('hm-on'); }, 1900);
    }); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target; el.classList.add('hm-in'); io.unobserve(el);
        if (el.classList.contains('in') && el.parentNode.classList.contains('space-card')) $$('.hm-num', el).forEach(function (b) { countUp(b, 250); });
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: .12 });
    RV.forEach(function (el) { io.observe(el); });
  } else {
    RV.forEach(function (el) { el.classList.add('hm-in'); });
  }

  /* ---------- scroll progress ---------- */
  if (!reduce) {
    var bar = document.createElement('div'); bar.className = 'hm-progress'; bar.setAttribute('aria-hidden', 'true'); body.appendChild(bar);
    var tk = false;
    window.addEventListener('scroll', function () {
      if (tk) return; tk = true;
      requestAnimationFrame(function () { tk = false; var h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; });
    }, { passive: true });
  }

  /* ---------- hero tilt (desktop) ---------- */
  var visual = document.querySelector('.hero-visual');
  if (visual && fine && !reduce) {
    var stackEl = visual.querySelector('.hero-stack'), rq = null, rx = 0, ry = 0;
    visual.addEventListener('pointermove', function (e) {
      var r = visual.getBoundingClientRect(); rx = (e.clientY - r.top) / r.height - .5; ry = (e.clientX - r.left) / r.width - .5;
      if (rq) return;
      rq = requestAnimationFrame(function () { rq = null; if (stackEl && body.classList.contains('hm-on')) { stackEl.style.transition = 'transform .25s ease-out'; stackEl.style.transform = 'perspective(900px) rotateX(' + (-rx * 5).toFixed(2) + 'deg) rotateY(' + (ry * 6).toFixed(2) + 'deg)'; } });
    });
    visual.addEventListener('pointerleave', function () { if (stackEl) { stackEl.style.transition = 'transform .6s cubic-bezier(.34,1.56,.64,1)'; stackEl.style.transform = ''; } });
  }

  /* logo tiles: hover fill starts where the pointer enters */
  $$('.logo-tile').forEach(function (t) {
    t.addEventListener('pointerenter', function (e) { var r = t.getBoundingClientRect(); t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
  });

  /* ---------- page wipe on internal links ---------- */
  if (!reduce) {
    var wipe = document.createElement('div'); wipe.className = 'hm-wipe'; wipe.setAttribute('aria-hidden', 'true');
    wipe.innerHTML = '<svg viewBox="0 0 120 44"><path d="M4 42 L10 16 L32 4 L54 16 L60 42"/><path d="M34 42 L40 16 L62 4 L84 16 L90 42"/><path d="M64 42 L70 16 L92 4 L114 16 L120 42"/></svg>';
    body.appendChild(wipe);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target === '_blank' || a.hasAttribute('download')) return;
      var h = a.getAttribute('href');
      if (!h || /^(#|mailto:|tel:|https?:|javascript:)/.test(h) || a.getAttribute('aria-disabled') === 'true') return;
      e.preventDefault();
      wipe.style.setProperty('--cx', e.clientX + 'px'); wipe.style.setProperty('--cy', e.clientY + 'px');
      wipe.classList.add('on');
      setTimeout(function () { location.href = a.href; }, 560);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) wipe.classList.remove('on'); });
  }
})();

/* ---------- orbit carousel: Villagers & Partners ---------- */
(function () {
  'use strict';
  var orbit = document.getElementById('orbit');
  if (!orbit) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = Array.prototype.slice.call(orbit.querySelectorAll('.orbit-it'));
  var n = items.length, step = 360 / n, active = 0, angles = items.map(function (_, i) { return i * step; });
  var card = document.getElementById('orbit-card'), dotsBox = document.getElementById('orbit-dots');
  var img = document.getElementById('oc-img'), nm = document.getElementById('oc-name'), tg = document.getElementById('oc-tag'), ds = document.getElementById('oc-desc'), go = document.getElementById('oc-go');
  var dots = items.map(function (it, i) {
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', it.dataset.name);
    b.addEventListener('click', function () { set(i); restart(); }); dotsBox.appendChild(b); return b;
  });
  var prog = document.createElement('span'); prog.className = 'orbit-prog'; prog.innerHTML = '<i></i>'; dotsBox.parentNode.appendChild(prog);
  var bar = prog.firstChild;
  function layout(first) {
    items.forEach(function (it, i) {
      var target = (i - active) * step, prev = angles[i];
      // choose the equivalent angle closest to where the item is, so it travels the short way round
      var k = Math.round((prev - target) / 360); target += k * 360;
      angles[i] = target;
      var dist = Math.min(Math.abs(i - active), n - Math.abs(i - active));
      it.style.setProperty('--dl', first ? (i * 0.07) + 's' : (dist * 0.04) + 's');
      it.style.setProperty('--a', target + 'deg');
      it.classList.toggle('on', i === active);
      it.querySelector('button').setAttribute('aria-current', i === active ? 'true' : 'false');
    });
    dots.forEach(function (d, i) { d.setAttribute('aria-current', i === active ? 'true' : 'false'); });
  }
  function fill() {
    var it = items[active];
    img.src = 'assets/img/partner/' + it.dataset.logo + '.png';
    nm.textContent = it.dataset.name; tg.textContent = it.dataset.tag; ds.textContent = it.dataset.desc; go.href = it.dataset.href;
    go.setAttribute('aria-label', 'ดู Portfolio ของ ' + it.dataset.name);
  }
  function set(i) {
    i = (i + n) % n; if (i === active) return;
    active = i; layout(false);
    if (reduce) { fill(); return; }
    card.classList.remove('enter'); card.classList.add('out');
    setTimeout(function () { fill(); card.classList.remove('out'); void card.offsetWidth; card.classList.add('enter'); }, 220);
  }
  items.forEach(function (it, i) { it.querySelector('button').addEventListener('click', function () { set(i); restart(); }); });
  document.getElementById('oc-prev').addEventListener('click', function () { set(active - 1); restart(); });
  document.getElementById('oc-next').addEventListener('click', function () { set(active + 1); restart(); });
  orbit.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); set(active + 1); restart(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); set(active - 1); restart(); }
  });
  // auto-rotate every 5s; pauses on hover/focus and while off-screen
  var timer = null, hover = false, visible = false;
  function restart() {
    clearTimeout(timer); bar.classList.remove('run'); void bar.offsetWidth;
    if (reduce || hover || !visible || document.hidden) return;
    bar.classList.add('run');
    timer = setTimeout(function () { set(active + 1); restart(); }, 5000);
  }
  orbit.addEventListener('mouseenter', function () { hover = true; restart(); });
  orbit.addEventListener('mouseleave', function () { hover = false; restart(); });
  orbit.addEventListener('focusin', function () { hover = true; restart(); });
  orbit.addEventListener('focusout', function () { hover = false; restart(); });
  document.addEventListener('visibilitychange', restart);
  // swipe on touch
  var sx = null;
  orbit.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  orbit.addEventListener('touchend', function (e) { if (sx == null) return; var d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 40) { set(active + (d < 0 ? 1 : -1)); restart(); } });
  layout(true);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) orbit.classList.add('hm-in');
      restart();
    }, { threshold: .3 }).observe(orbit);
  } else { orbit.classList.add('hm-in'); visible = true; restart(); }
})();

/* ---------- FACILITIES: expanding gallery ---------- */
(function () {
  var gal = document.getElementById('fx-gal');
  if (!gal) return;
  var items = Array.prototype.slice.call(gal.querySelectorAll('.fx'));
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  function open(li) {
    items.forEach(function (x) {
      var on = x === li;
      x.classList.toggle('on', on);
      x.querySelector('.fx-b').setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }
  items.forEach(function (li, i) {
    var b = li.querySelector('.fx-b');
    // mouse: hover opens; touch / keyboard: tap or Enter opens
    if (fine) li.addEventListener('mouseenter', function () { open(li); });
    b.addEventListener('click', function () { open(li); });
    b.addEventListener('focus', function () { open(li); });
    b.addEventListener('keydown', function (e) {
      var n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!n) return;
      e.preventDefault();
      items[(i + n + items.length) % items.length].querySelector('.fx-b').focus();
    });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      gal.classList.add('fx-in'); io.disconnect();
    }, { threshold: .2 });
    io.observe(gal);
  } else gal.classList.add('fx-in');
})();

/* ---------- NEWS & ACTIVITIES: ticket tilt + entrance ---------- */
(function () {
  var grid = document.querySelector('.tk-grid');
  if (!grid) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduce) {
    Array.prototype.forEach.call(grid.querySelectorAll('.tk'), function (t) {
      var raf = null, ev = null;
      function apply() {
        raf = null;
        var r = t.getBoundingClientRect(), nx = (ev.clientX - r.left) / r.width - .5, ny = (ev.clientY - r.top) / r.height - .5;
        t.style.setProperty('--ry', (nx * 16).toFixed(2) + 'deg');
        t.style.setProperty('--rx', (-ny * 12).toFixed(2) + 'deg');
        t.style.setProperty('--px', (nx * -16).toFixed(1) + 'px');
        t.style.setProperty('--py', (ny * -12).toFixed(1) + 'px');
        t.style.setProperty('--gx', ((nx + .5) * 100).toFixed(1) + '%');
        t.style.setProperty('--gy', ((ny + .5) * 100).toFixed(1) + '%');
      }
      t.addEventListener('pointerenter', function () { t.classList.add('live'); });
      t.addEventListener('pointermove', function (e) { ev = e; if (!raf) raf = requestAnimationFrame(apply); });
      t.addEventListener('pointerleave', function () {
        t.classList.remove('live');
        ['--rx', '--ry', '--px', '--py'].forEach(function (k) { t.style.removeProperty(k); });
      });
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      grid.classList.add('tk-on'); io.disconnect();
    }, { threshold: .2 });
    io.observe(grid);
  } else grid.classList.add('tk-on');
})();

/* WHY section: mist reveal, card tilt + spotlight, mouse/scroll parallax, mobile carousel progress */
(function () {
  var sec = document.querySelector('.w2');
  if (!sec) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 701px)');
  var cards = Array.prototype.slice.call(sec.querySelectorAll('.w2-card'));
  function on() {
    if (sec.classList.contains('w2-on')) return;
    sec.classList.add('w2-on');
    cards.forEach(function (c, i) { setTimeout(function () { c.classList.add('w2-landed'); }, reduce ? 0 : 1700 + i * 150 + 1400); });
  }
  if (reduce || !('IntersectionObserver' in window)) on();
  else new IntersectionObserver(function (es, io) { if (es[0].isIntersecting) { on(); io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' }).observe(sec);

  // pause the ambient loops while the section is off screen
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    sec.style.setProperty('--w2-play', es[0].isIntersecting ? 'running' : 'paused');
    sec.classList.toggle('w2-off', !es[0].isIntersecting);
  }).observe(sec);

  // card hover: tilt (max 4deg) + spotlight + icon redraw
  cards.forEach(function (c) {
    c.addEventListener('pointerenter', function () {
      c.classList.remove('w2-redraw'); void c.offsetWidth; c.classList.add('w2-redraw');
    });
    if (reduce) return;
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (!fine.matches) return;
      c.style.setProperty('--ry', ((x - .5) * 8).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg');
    });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });

  // mouse parallax on the layers above the photo only (transforms set directly, no style recalc of the section)
  if (!reduce) {
    var layers = [[sec.querySelector('.w2-circles'), 16], [sec.querySelector('.w2-leaves'), 30]];
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    function tick() {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      layers.forEach(function (l) { if (l[0]) l[0].style.transform = 'translate3d(' + (cx * l[1]).toFixed(1) + 'px,' + (cy * l[1]).toFixed(1) + 'px,0)'; });
      raf = (Math.abs(tx - cx) > .002 || Math.abs(ty - cy) > .002) ? requestAnimationFrame(tick) : 0;
    }
    sec.addEventListener('pointermove', function (e) {
      if (!fine.matches) return;
      var r = sec.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2;
      if (!raf) raf = requestAnimationFrame(tick);
    });
    sec.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
  }

  // mobile carousel progress
  var grid = sec.querySelector('.w2-grid'), bar = sec.querySelector('.w2-progress span');
  if (grid && bar) grid.addEventListener('scroll', function () {
    var max = grid.scrollWidth - grid.clientWidth;
    bar.style.translate = (max > 0 ? grid.scrollLeft / max * 300 : 0) + '% 0';
  }, { passive: true });
})();

/* CTA band + home footer: reveals, wave morph, copy-to-clipboard, mobile accordion, sticky booking button, magnetic button */
(function () {
  var vc = document.querySelector('.vc'), vf = document.querySelector('.vf');
  if (!vc && !vf) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = 'IntersectionObserver' in window;
  function once(el, cls, margin, cb) {
    if (!el) return;
    if (reduce || !io) { el.classList.add(cls); if (cb) cb(); return; }
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { el.classList.add(cls); if (cb) cb(); o.disconnect(); } }, { rootMargin: margin }).observe(el);
  }
  // pause ambient loops off screen
  [[vc, 'vc-off'], [vf, 'vf-off']].forEach(function (p) {
    if (p[0] && io) new IntersectionObserver(function (es) { p[0].classList.toggle(p[1], !es[0].isIntersecting); }).observe(p[0]);
  });
  // wave: flat -> curve once (the dark footer rises behind it)
  function morphWave() {
    if (reduce || !vf) return;
    var paths = vf.querySelectorAll('.vf-wave path');
    var targets = [].map.call(paths, function (p) { return p.getAttribute('d'); });
    var nums = targets.map(function (d) { return d.match(/-?\d+(\.\d+)?/g).map(Number); });
    var t0 = performance.now(), D = 1200;
    function frame(t) {
      var k = Math.min(1, (t - t0) / D), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      paths.forEach(function (p, i) {
        var n = 0, base = nums[i];
        p.setAttribute('d', targets[i].replace(/-?\d+(\.\d+)?/g, function () {
          var v = base[n], odd = n % 2 === 1; n++;
          return odd ? (100 + (v - 100) * e).toFixed(1) : v; // y values ease from a flat line at y=100
        }));
      });
      if (k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  once(vc, 'vc-on', '0px 0px -25% 0px');
  once(vf, 'vf-on', '0px 0px -15% 0px');
  once(vf, 'vf-wave-go', '0px 0px 140px 0px', morphWave);

  if (!vf) return;
  // copy phone / email (links still work as tel:/mailto: on a normal click; copy on long-press or Alt/Ctrl click is overkill -> copy with a small toast, then follow)
  var toast = vf.querySelector('.vf-toast'), tt = 0;
  function say(msg) { if (!toast) return; toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 1600); }
  vf.querySelectorAll('[data-copy]').forEach(function (a) {
    a.addEventListener('click', function () {
      var v = a.getAttribute('data-copy');
      try { navigator.clipboard.writeText(v).then(function () { say('คัดลอกแล้ว · ' + v); }, function () {}); } catch (e) {}
    });
  });
  // mobile accordion for EXPLORE
  var acc = vf.querySelector('.vf-acc'), ex = vf.querySelector('.vf-explore');
  if (acc) acc.addEventListener('click', function () {
    var open = !ex.classList.contains('open');
    ex.classList.toggle('open', open); acc.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  // mobile: booking button sticks to the bottom of the screen while the footer is on screen
  var small = matchMedia('(max-width: 640px)');
  if (io) new IntersectionObserver(function (es) { vf.classList.toggle('vf-stick', small.matches && es[0].isIntersecting && es[0].intersectionRatio < .98); }, { threshold: [0, .5, .98] }).observe(vf);
  // magnetic primary button (desktop)
  var btn = vf.querySelector('.vx-primary'), fine = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 641px)');
  if (btn && !reduce) {
    vf.addEventListener('pointermove', function (e) {
      if (!fine.matches) return;
      var r = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy);
      var reach = r.width / 2 + 80;
      btn.style.transform = d < reach ? 'translate(' + (dx / reach * 8).toFixed(1) + 'px,' + (dy / reach * 8).toFixed(1) + 'px)' : '';
    });
    vf.addEventListener('pointerleave', function () { btn.style.transform = ''; });
  }
})();

/* ---------- HERO v2: intro loader, intro sequence, photo shuffle, counters, tilt, magnetic, parallax ---------- */
(function () {
  'use strict';
  var hx = document.getElementById('hero'); if (!hx || !hx.classList.contains('hx')) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var stack = document.getElementById('hero-stack');
  var cards = stack ? [].slice.call(stack.querySelectorAll('.hx-ph')) : [];

  function countUp() {
    [].forEach.call(hx.querySelectorAll('.hx-num'), function (b, i) {
      var to = +b.dataset.to; if (!to || reduce) return;
      setTimeout(function () {
        var t0 = null;
        (function f(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / 900), e = 1 - Math.pow(1 - p, 3); b.textContent = Math.round(to * e).toLocaleString('en-US'); if (p < 1) requestAnimationFrame(f); })(performance.now());
      }, 2400 + i * 120);
    });
  }
  function intro() {
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      hx.classList.add('hx-go'); countUp();
      setTimeout(function () { hx.classList.add('hx-on'); hx.classList.remove('hx-anim'); startShuffle(); }, reduce ? 0 : 3800);
    }); });
  }

  /* first visit: roofs draw, then the white screen wipes up */
  var seen = false; try { seen = sessionStorage.getItem('iv-intro') === '1'; sessionStorage.setItem('iv-intro', '1'); } catch (e) { seen = true; }
  if (!reduce && !seen && hx.classList.contains('hx-anim')) {
    var ld = document.createElement('div'); ld.className = 'hx-loader'; ld.setAttribute('aria-hidden', 'true');
    ld.innerHTML = '<div class="hx-loader-in"><svg viewBox="0 0 150 52"><path pathLength="1" stroke="#9aa09a" d="M6 48 L10 22 L26 8 L42 22 L46 48"/><path pathLength="1" stroke="#8DC63F" d="M52 48 L56 22 L72 8 L88 22 L92 48"/><path pathLength="1" stroke="#9aa09a" d="M98 48 L102 22 L118 8 L134 22 L138 48"/></svg><b>INNOVATIVE VILLAGE</b></div>';
    document.body.appendChild(ld);
    var done = false, finish = function () { if (done) return; done = true; ld.classList.add('out'); intro(); setTimeout(function () { ld.remove(); }, 850); };
    ld.addEventListener('click', finish); setTimeout(finish, 1200);
  } else intro();

  /* photo stack: front photo tucks behind every 5 s */
  var timer = null, hovering = false, busy = false;
  function order() { return cards.slice().sort(function (a, b) { return (+a.dataset.pos) - (+b.dataset.pos); }); }
  function next() {
    if (busy || cards.length < 2) return; busy = true;
    var o = order(), front = o.shift(); front.dataset.pos = 'out';
    o.forEach(function (c, i) { c.dataset.pos = String(i); });
    setTimeout(function () { front.dataset.pos = String(o.length); busy = false; }, 900);
    o[0].querySelector('img').removeAttribute('loading');
  }
  function schedule() { clearTimeout(timer); if (!reduce && !hovering && !document.hidden && hx.classList.contains('hx-on')) timer = setTimeout(function () { next(); schedule(); }, 5000); }
  function startShuffle() { schedule(); }
  if (stack) {
    stack.addEventListener('mouseenter', function () { hovering = true; schedule(); });
    stack.addEventListener('mouseleave', function () { hovering = false; schedule(); stack.style.transform = ''; });
    stack.addEventListener('click', function () { next(); schedule(); });
    document.addEventListener('visibilitychange', schedule);
    // swipe on touch
    var sx = null;
    stack.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    stack.addEventListener('touchend', function (e) { if (sx !== null && Math.abs(e.changedTouches[0].clientX - sx) > 40) { next(); schedule(); } sx = null; });
  }
  if (reduce || !fine || innerWidth < 1101) return;

  /* tilt follows the cursor (max 6deg) */
  if (stack) stack.addEventListener('pointermove', function (e) {
    var r = stack.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    stack.style.transform = 'perspective(1000px) rotateX(' + (-y * 6).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg)';
  });
  /* magnetic pull on the two lime pills */
  [].forEach.call(document.querySelectorAll('.header-cta'), function (el) {
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); el.style.transform = 'translate(' + Math.max(-8, Math.min(8, dx * .15)).toFixed(1) + 'px,' + Math.max(-8, Math.min(8, dy * .25)).toFixed(1) + 'px)'; });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });
  /* parallax + scroll-out */
  var par = [].slice.call(hx.querySelectorAll('.hx-par')), copy = hx.querySelector('.hx-copy'), vis = hx.querySelector('.hx-visual'), tk = false;
  function onScroll() {
    tk = false; var h = hx.offsetHeight, y = Math.min(window.scrollY, h);
    if (y >= h) return;
    par.forEach(function (el) { el.style.transform = 'translate3d(0,' + (y * (1 - (+el.dataset.par || 1))).toFixed(1) + 'px,0)'; });
    var p = Math.min(1, y / (h * .6));
    if (copy) { copy.style.opacity = (1 - p).toFixed(3); copy.style.transform = 'translateY(' + (-y * .18).toFixed(1) + 'px)'; }
    if (vis) { vis.style.transform = 'translateY(' + (y * .1).toFixed(1) + 'px) scale(' + (1 - p * .04).toFixed(3) + ')'; vis.style.filter = p > .02 ? 'blur(' + (p * 2).toFixed(2) + 'px)' : ''; }
  }
  window.addEventListener('scroll', function () { if (!tk) { tk = true; requestAnimationFrame(onScroll); } }, { passive: true });
})();

/* ---------- SPACES carousel: reveal, sizing, dots, autoplay with progress, loop, tilt, counters ---------- */
(function () {
  'use strict';
  var sec = document.getElementById('spaces'); if (!sec || !sec.classList.contains('sp')) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var car = sec.querySelector('.sp-car'), track = sec.querySelector('.sp-track'), head = sec.querySelector('.sp-head');
  var cards = [].slice.call(track.querySelectorAll('.sp-card')), dotsBox = sec.querySelector('.sp-dots'), pauseBtn = sec.querySelector('.sp-pause');
  var n = cards.length, cur = 0, timer = null, userPaused = false, held = false, inView = false;

  function size() {
    var w = head.getBoundingClientRect().width, gap = parseFloat(getComputedStyle(track).columnGap) || 24;
    var per = innerWidth <= 700 ? 0 : innerWidth <= 1100 ? 2.25 : 3;
    if (per) track.style.setProperty('--sp-cw', ((w - gap * (Math.ceil(per) - 1)) / per).toFixed(1) + 'px'); else track.style.removeProperty('--sp-cw');
  }
  size(); addEventListener('resize', function () { size(); peek(); });

  /* dots */
  var dots = cards.map(function (c, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sp-dot'; b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', 'สไลด์ ' + (i + 1) + ' จาก ' + n);
    b.addEventListener('click', function () { go(i, true); });
    dotsBox.appendChild(b); return b;
  });
  function left(i) { return cards[i].offsetLeft - cards[0].offsetLeft; }
  function maxIndex() { var mx = track.scrollWidth - track.clientWidth; for (var i = 0; i < n; i++) if (left(i) >= mx - 2) return i; return n - 1; }
  function setDot(i) { cur = i; dots.forEach(function (d, k) { d.classList.toggle('on', k === i); d.setAttribute('aria-selected', k === i ? 'true' : 'false'); }); restartProg(); }
  function restartProg() { var d = dots[cur]; if (!d) return; d.classList.remove('on'); void d.offsetWidth; d.classList.add('on'); }
  function go(i, user) {
    var last = maxIndex(); if (i > last) i = 0; if (i < 0) i = last;
    track.scrollTo({ left: left(i), behavior: reduce ? 'auto' : 'smooth' }); setDot(i);
    if (user) schedule();
  }
  /* which cards are fully visible: the rest peek at 40% */
  var seen = {};
  function peek() {
    var r = track.getBoundingClientRect(), padR = parseFloat(getComputedStyle(track).paddingRight) || 0, edge = r.right - padR + 4;
    cards.forEach(function (c, i) {
      var cr = c.getBoundingClientRect(), full = cr.right <= edge && cr.left >= r.left - 4;
      c.classList.toggle('peek', !full && innerWidth > 700);
      if (full && sec.classList.contains('sp-ready') && !seen[i] && !reduce) { c.classList.remove('wipe'); void c.offsetWidth; c.classList.add('wipe'); }
      seen[i] = full;
    });
  }
  var st = null;
  track.addEventListener('scroll', function () {
    clearTimeout(st); st = setTimeout(function () {
      var x = track.scrollLeft, best = 0, bd = 1e9;
      for (var i = 0; i < n; i++) { var d = Math.abs(left(i) - x); if (d < bd) { bd = d; best = i; } }
      if (best !== cur) setDot(best); peek();
    }, 90);
  }, { passive: true });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1, true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1, true); }
  });

  /* mouse drag to slide sideways, with inertia, then snap to the nearest card */
  (function () {
    var down = false, moved = false, sx = 0, sl = 0, lx = 0, lt = 0, v = 0, raf = 0;
    function nearest() { var x = track.scrollLeft, best = 0, bd = 1e9; for (var i = 0; i < n; i++) { var d = Math.abs(left(i) - x); if (d < bd) { bd = d; best = i; } } return best; }
    function settle() { track.classList.remove('sp-drag'); var i = nearest(); if (v < -0.4 && left(i) < track.scrollLeft - 4) i = Math.min(i + 1, n - 1); else if (v > 0.4 && left(i) > track.scrollLeft + 4) i = Math.max(i - 1, 0); go(i, true); }
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      cancelAnimationFrame(raf); down = true; moved = false; sx = lx = e.clientX; sl = track.scrollLeft; lt = performance.now(); v = 0;
    });
    addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add('sp-drag'); held = true; schedule(); }
      if (!moved) return;
      e.preventDefault();
      track.scrollLeft = sl - dx;
      var t = performance.now(); v = (e.clientX - lx) / Math.max(1, t - lt); lx = e.clientX; lt = t;
    });
    addEventListener('pointerup', function () {
      if (!down) return; down = false;
      if (!moved) return;
      setTimeout(function () { moved = false; }, 60);
      var vel = -v * 16, f = 0;
      (function glide() {
        if (Math.abs(vel) < 0.5 || f++ > 60) { settle(); return; }
        track.scrollLeft += vel; vel *= 0.92; raf = requestAnimationFrame(glide);
      })();
    });
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
  })();

  /* autoplay every 6 s; paused on hover, focus, touch/drag, off-screen, or by the pause button */
  var desktop = function () { return innerWidth > 700 && !reduce; };
  function schedule() {
    clearTimeout(timer);
    var run = desktop() && !userPaused && !held && inView && !document.hidden;
    car.classList.toggle('playing', run); car.classList.toggle('held', held);
    if (run) { restartProg(); timer = setTimeout(function () { go(cur + 1); schedule(); }, 6000); }
  }
  ['mouseenter', 'focusin', 'pointerdown'].forEach(function (ev) { car.addEventListener(ev, function () { held = true; schedule(); }); });
  car.addEventListener('mouseleave', function () { held = false; schedule(); });
  car.addEventListener('focusout', function (e) { if (!car.contains(e.relatedTarget)) { held = false; schedule(); } });
  document.addEventListener('visibilitychange', schedule);
  if (pauseBtn) pauseBtn.addEventListener('click', function () {
    userPaused = !userPaused; pauseBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
    pauseBtn.setAttribute('aria-label', userPaused ? 'เล่นเลื่อนอัตโนมัติ' : 'หยุดเลื่อนอัตโนมัติ'); schedule();
  });

  /* entrance + counters */
  cards.forEach(function (c, i) { c.style.setProperty('--k', Math.min(i, 3)); });
  function countUp() {
    if (reduce) return;
    [].forEach.call(sec.querySelectorAll('.sp-num'), function (b, i) {
      var to = +b.dataset.to; b.textContent = '0';
      setTimeout(function () { var t0 = null; (function f(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / 900), e = 1 - Math.pow(1 - p, 3); b.textContent = Math.round(to * e).toLocaleString('en-US'); if (p < 1) requestAnimationFrame(f); })(performance.now()); }, 1000 + Math.min(i, 3) * 140);
    });
  }
  var started = false;
  function start() { if (started) return; started = true; sec.classList.add('sp-on'); setDot(0); peek(); countUp(); setTimeout(function () { sec.classList.add('sp-ready'); }, 2200); }
  if (reduce || !('IntersectionObserver' in window)) { start(); sec.classList.add('sp-hon'); inView = true; }
  else {
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) start(); }); }, { rootMargin: '0px 0px -25% 0px' }).observe(sec);
    var spHead = sec.querySelector('.sp-head'), hio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { sec.classList.add('sp-hon'); hio.disconnect(); } }); }, { rootMargin: '0px 0px -30% 0px' }); if (spHead) hio.observe(spHead);
    new IntersectionObserver(function (es) { es.forEach(function (e) { inView = e.isIntersecting; schedule(); }); }, { threshold: .35 }).observe(car);
  }

  /* tilt + spotlight */
  if (fine && !reduce) cards.forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--ry', ((x - .5) * 8).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg');
      c.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
})();

/* ---------- DIGITAL TWIN teaser: reveal, counters, map pan/zoom, row ↔ map links, demo ---------- */
(function () {
  'use strict';
  var sec = document.getElementById('twin'); if (!sec || !sec.classList.contains('dt')) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var view = sec.querySelector('.dt-view'), map = sec.querySelector('.dt-map'), zl = sec.querySelector('.dt-zl');
  var frame = sec.querySelector('.dt-frame'), ping = sec.querySelector('.dt-ping'), ghost = sec.querySelector('.dt-ghost'), tip = sec.querySelector('.dt-tip');
  var s = 1, tx = 0, ty = 0, PX = 63.6, PY = 45.1; /* unit D1 on the plan, in % of the image */
  function clamp() { var w = view.clientWidth, h = view.clientHeight; tx = Math.min(0, Math.max(w - w * s, tx)); ty = Math.min(0, Math.max(h - h * s, ty)); }
  function apply(instant) {
    clamp(); if (instant) map.classList.add('instant');
    map.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s + ')';
    if (instant) { void map.offsetWidth; map.classList.remove('instant'); }
    zl.textContent = Math.round(s * 100) + '%';
    place();
  }
  function place() {
    var w = view.clientWidth, h = view.clientHeight, x = tx + s * w * PX / 100, y = ty + s * h * PY / 100;
    [ping, tip].forEach(function (el) { el.style.setProperty('--px', x.toFixed(1) + 'px'); el.style.setProperty('--py', y.toFixed(1) + 'px'); });
  }
  function zoomAt(ns, cx, cy, instant) { ns = Math.max(1, Math.min(3, ns)); tx = cx - (cx - tx) * (ns / s); ty = cy - (cy - ty) * (ns / s); s = ns; apply(instant); }
  [].forEach.call(sec.querySelectorAll('.dt-ctl'), function (b) {
    b.addEventListener('click', function () {
      var z = +b.dataset.z, w = view.clientWidth / 2, h = view.clientHeight / 2;
      if (z === 0) { s = 1; tx = ty = 0; apply(); } else zoomAt(s + z * .5, w, h);
    });
  });
  view.addEventListener('wheel', function (e) {
    if (!e.ctrlKey) return; e.preventDefault();
    var r = view.getBoundingClientRect(); zoomAt(s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top, true);
  }, { passive: false });
  view.addEventListener('dblclick', function (e) { var r = view.getBoundingClientRect(); zoomAt(s >= 3 ? 1 : s + 1, e.clientX - r.left, e.clientY - r.top); });
  var drag = null;
  view.addEventListener('pointerdown', function (e) { if (s <= 1 || e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty }; view.classList.add('dragging'); view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove', function (e) { if (!drag) return; tx = drag.tx + e.clientX - drag.x; ty = drag.ty + e.clientY - drag.y; apply(true); });
  function endDrag() { drag = null; view.classList.remove('dragging'); }
  view.addEventListener('pointerup', endDrag); view.addEventListener('pointercancel', endDrag);
  view.addEventListener('keydown', function (e) {
    var k = e.key, st = 60, w = view.clientWidth / 2, h = view.clientHeight / 2;
    if (k === '+' || k === '=') zoomAt(s + .5, w, h); else if (k === '-') zoomAt(s - .5, w, h);
    else if (k === 'ArrowLeft') { tx += st; apply(); } else if (k === 'ArrowRight') { tx -= st; apply(); }
    else if (k === 'ArrowUp') { ty += st; apply(); } else if (k === 'ArrowDown') { ty -= st; apply(); } else return;
    e.preventDefault();
  });
  addEventListener('resize', function () { apply(true); });

  function showUnit(on) {
    ping.classList.remove('go'); if (on) { void ping.offsetWidth; ping.classList.add('go'); }
    tip.classList.toggle('on', !!on);
  }
  var demoT = [];
  function clearDemo() { demoT.forEach(clearTimeout); demoT = []; ghost.classList.remove('on'); showUnit(false); }
  function at(ms, fn) { demoT.push(setTimeout(fn, reduce ? 0 : ms)); }
  function demo() {
    clearDemo(); s = 1; tx = ty = 0; apply();
    ghost.style.left = '28%'; ghost.style.top = '82%';
    at(50, function () { ghost.classList.add('on'); });
    at(350, function () { ghost.style.left = PX + '%'; ghost.style.top = (PY + 2) + '%'; });
    at(1450, function () { showUnit(true); });
    at(2300, function () { var w = view.clientWidth, h = view.clientHeight; ghost.classList.remove('on'); tip.classList.remove('on'); zoomAt(2, w * PX / 100, h * PY / 100); });
    at(3600, function () { showUnit(true); });
    at(5600, function () { showUnit(false); s = 1; tx = ty = 0; apply(); });
  }
  var play = sec.querySelector('.dt-play'); if (play) play.addEventListener('click', function () { view.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); demo(); });

  /* rows ↔ map */
  var btn = sec.querySelector('.dt-btn');
  [].forEach.call(sec.querySelectorAll('.dt-row'), function (row) {
    row.addEventListener('mouseenter', function () {
      var l = row.dataset.link;
      if (l === '1') { ghost.style.left = '40%'; ghost.style.top = '78%'; ghost.classList.add('on'); clearTimeout(row._t); row._t = setTimeout(function () { ghost.style.left = PX + '%'; ghost.style.top = (PY + 2) + '%'; setTimeout(function () { if (ghost.classList.contains('on')) showUnit(true); }, 1000); }, 30); }
      else if (l === '2') { btn.classList.remove('pulse'); void btn.offsetWidth; btn.classList.add('pulse'); }
      else if (l === '3') frame.classList.add('grow');
    });
    row.addEventListener('mouseleave', function () { clearTimeout(row._t); ghost.classList.remove('on'); showUnit(false); frame.classList.remove('grow'); });
  });

  /* entrance + 00 → 01 counters */
  function start() {
    sec.classList.add('dt-on');
    [].forEach.call(sec.querySelectorAll('.dt-no'), function (b, i) { setTimeout(function () { b.textContent = b.dataset.no; }, reduce ? 0 : 1000 + i * 120); });
    setTimeout(function () { sec.classList.add('dt-ready'); }, reduce ? 0 : 2600);
  }
  if (reduce || !('IntersectionObserver' in window)) start();
  else { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { start(); io.disconnect(); } }); }, { rootMargin: '0px 0px -30% 0px' }); io.observe(sec); }

  /* slight 3D tilt tied to scroll (desktop) */
  if (!reduce && innerWidth > 1100) {
    var tk = false;
    addEventListener('scroll', function () {
      if (tk) return; tk = true;
      requestAnimationFrame(function () {
        tk = false; var r = frame.getBoundingClientRect(), c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        if (Math.abs(c) < 1.2) frame.style.setProperty('--tilt', Math.max(0, Math.min(4, c * 8)).toFixed(2) + 'deg');
      });
    }, { passive: true });
  }
})();

/* ---------- FACILITIES accordion: hover intent, autoplay 5 s with progress, keys, chip flip ---------- */
(function () {
  'use strict';
  var sec = document.getElementById('facilities'); if (!sec || !sec.classList.contains('fc')) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var wrap = sec.querySelector('.fc-acc-wrap'), row = sec.querySelector('.fc-row'), items = [].slice.call(row.querySelectorAll('.fc-p'));
  var btns = items.map(function (li) { return li.querySelector('.fc-b'); }), cur = 0, n = items.length;
  var chip = sec.querySelector('.fc-cur'), pauseBtn = sec.querySelector('.fc-pause');
  var timer = null, intent = null, longT = null, held = false, userPaused = false, inView = false;
  var mobile = function () { return innerWidth <= 700; };
  function pad(i) { return (i < 9 ? '0' : '') + (i + 1); }
  var chipBox = sec.querySelector('.fc-chip');
  function setChip(i) { btns[i].appendChild(chipBox); chip.innerHTML = '<span>' + pad(i) + '</span>'; chip.classList.remove('flip'); void chip.offsetWidth; chip.classList.add('flip'); }
  btns[0].appendChild(chipBox);
  function activate(i, focus) {
    if (i === cur && items[i].classList.contains('on')) { if (focus) btns[i].focus(); return; }
    items[cur].classList.remove('on', 'long'); btns[cur].setAttribute('aria-expanded', 'false'); btns[cur].tabIndex = -1;
    cur = (i + n) % n;
    items[cur].classList.add('on'); btns[cur].setAttribute('aria-expanded', 'true'); btns[cur].tabIndex = 0;
    var im = items[cur].querySelector('img'); if (im) im.removeAttribute('loading');
    if (focus) btns[cur].focus({ preventScroll: true });
    setChip(cur);
    clearTimeout(longT); longT = setTimeout(function () { items[cur].classList.add('long'); }, 1200);
    if (innerWidth <= 1100 && !mobile()) items[cur].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    schedule();
  }
  items.forEach(function (li, i) {
    var b = btns[i];
    if (fine) {
      b.addEventListener('mouseenter', function () { clearTimeout(intent); intent = setTimeout(function () { activate(i); }, 120); });
      b.addEventListener('mouseleave', function () { clearTimeout(intent); });
    }
    b.addEventListener('click', function () {
      if (mobile() || items[i].classList.contains('on')) { location.href = 'spaces.html#facilities'; return; }
      clearTimeout(intent); activate(i);
    });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); activate(i + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); activate(i - 1, true); }
      else if (e.key === 'Home') { e.preventDefault(); activate(0, true); }
      else if (e.key === 'End') { e.preventDefault(); activate(n - 1, true); }
    });
  });
  /* mobile: the chip follows the snapped card */
  var st = null;
  row.addEventListener('scroll', function () {
    if (!mobile()) return; clearTimeout(st);
    st = setTimeout(function () { var x = row.scrollLeft, best = 0, bd = 1e9; items.forEach(function (li, k) { var d = Math.abs(li.offsetLeft - items[0].offsetLeft - x); if (d < bd) { bd = d; best = k; } }); if (best !== cur) { items[cur].classList.remove('on'); cur = best; items[cur].classList.add('on'); setChip(cur); } }, 90);
  }, { passive: true });
  function schedule() {
    clearTimeout(timer);
    var run = !reduce && !mobile() && !held && !userPaused && inView && !document.hidden;
    wrap.classList.toggle('playing', run); wrap.classList.toggle('held', held);
    if (run) { var p = items[cur].querySelector('.fc-prog'); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; timer = setTimeout(function () { activate(cur + 1); }, 5000); }
  }
  ['mouseenter', 'focusin'].forEach(function (ev) { wrap.addEventListener(ev, function () { held = true; schedule(); }); });
  wrap.addEventListener('mouseleave', function () { held = false; schedule(); });
  wrap.addEventListener('focusout', function (e) { if (!wrap.contains(e.relatedTarget)) { held = false; schedule(); } });
  document.addEventListener('visibilitychange', schedule);
  if (pauseBtn) pauseBtn.addEventListener('click', function () { userPaused = !userPaused; pauseBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false'); pauseBtn.setAttribute('aria-label', userPaused ? 'เล่นเลื่อนอัตโนมัติ' : 'หยุดเลื่อนอัตโนมัติ'); schedule(); });
  function start() { sec.classList.add('fc-on'); setTimeout(function () { items[cur].classList.add('long'); }, 2200); }
  if (reduce || !('IntersectionObserver' in window)) { start(); }
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { start(); io.disconnect(); } }); }, { rootMargin: '0px 0px -25% 0px' }); io.observe(sec);
    new IntersectionObserver(function (es) { es.forEach(function (e) { inView = e.isIntersecting; setTimeout(schedule, inView ? 2500 : 0); }); }, { threshold: .4 }).observe(wrap);
  }
  /* mouse parallax on the background only */
  if (fine && !reduce) {
    var ph = sec.querySelector('.fc-photo'), lv = [].slice.call(sec.querySelectorAll('.fc-leaf')), sk = sec.querySelector('.fc-sketch'), tk = false, mx = 0, my = 0;
    sec.addEventListener('pointermove', function (e) {
      var r = sec.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
      if (tk) return; tk = true;
      requestAnimationFrame(function () { tk = false; ph.style.translate = (mx * -20).toFixed(1) + 'px ' + (my * -20).toFixed(1) + 'px'; sk.style.translate = (mx * 12).toFixed(1) + 'px 0'; lv.forEach(function (l) { l.style.translate = (mx * 48).toFixed(1) + 'px ' + (my * 48).toFixed(1) + 'px'; }); });
    });
  }
})();

/* ---------- GROWING TOGETHER: sprout ripple, popovers, tilt, glints ---------- */
(function () {
  'use strict';
  var sec = document.getElementById('villagers'); if (!sec || !sec.classList.contains('gt')) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var groups = [].slice.call(sec.querySelectorAll('.gt-group')), tiles = [].slice.call(sec.querySelectorAll('.gt-tile'));
  var step = innerWidth <= 700 ? .04 : .06;
  /* ripple order: distance from the group's centre */
  function order(g) {
    var ts = [].slice.call(g.querySelectorAll('.gt-tile')), gr = g.querySelector('.gt-grid').getBoundingClientRect(), cx = gr.left + gr.width / 2, cy = gr.top + gr.height / 2;
    ts.map(function (t) { var r = t.getBoundingClientRect(); return { t: t, d: Math.hypot(r.left + r.width / 2 - cx, (r.top + r.height / 2 - cy) * 1.4) }; })
      .sort(function (a, b) { return a.d - b.d; })
      .forEach(function (o, i) { o.t.style.setProperty('--d', (.35 + i * step).toFixed(2) + 's'); });
  }
  function show(el, cls) { el.classList.add(cls); }
  if (reduce || !('IntersectionObserver' in window)) { sec.classList.add('gt-on', 'gt-fon', 'gt-ready'); groups.forEach(function (g) { g.classList.add('gt-gon'); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        if (e.target === sec) show(sec, 'gt-on');
        else if (e.target.classList.contains('gt-group')) { order(e.target); show(e.target, 'gt-gon'); }
        else show(sec, 'gt-fon');
      });
    }, { rootMargin: '0px 0px -22% 0px' });
    io.observe(sec); groups.forEach(function (g) { io.observe(g); }); io.observe(sec.querySelector('.gt-foot'));
    setTimeout(function wait() { if (groups.every(function (g) { return g.classList.contains('gt-gon'); })) setTimeout(function () { sec.classList.add('gt-ready'); }, 1800); else setTimeout(wait, 500); }, 500);
  }
  /* popovers after 400 ms hover, or at once on keyboard focus */
  tiles.forEach(function (t) {
    var cell = t.closest('.gt-cell'), tm = null;
    t.addEventListener('mouseenter', function () { clearTimeout(tm); tm = setTimeout(function () { cell.classList.add('pop'); }, 400); });
    t.addEventListener('mouseleave', function () { clearTimeout(tm); cell.classList.remove('pop'); });
    t.addEventListener('focus', function () { if (t.matches(':focus-visible')) cell.classList.add('pop'); });
    t.addEventListener('blur', function () { cell.classList.remove('pop'); });
    if (fine && !reduce) {
      t.addEventListener('pointermove', function (e) {
        var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        t.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg'); t.style.setProperty('--rx', ((.5 - y) * 10).toFixed(2) + 'deg');
        t.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); t.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      t.addEventListener('pointerleave', function () { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); });
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') [].forEach.call(sec.querySelectorAll('.gt-cell.pop'), function (c) { c.classList.remove('pop'); }); });
  /* a soft glint passes over one random tile every 3–4 s while the section is on screen */
  if (!reduce) {
    var vis = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: .2 }).observe(sec);
    (function glint() {
      setTimeout(function () {
        if (vis && !document.hidden && sec.classList.contains('gt-ready')) { var t = tiles[Math.floor(Math.random() * tiles.length)]; t.classList.remove('glint'); void t.offsetWidth; t.classList.add('glint'); }
        glint();
      }, 3000 + Math.random() * 1000);
    })();
  }
})();

/* ---------- unified lime pill buttons (.ivb): magnetic pull like the footer booking button ---------- */
(function () {
  'use strict';
  var bs = [].slice.call(document.querySelectorAll('.ivb')); if (!bs.length || !window.matchMedia) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fine = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 641px)'), x = 0, y = 0, tk = false;
  function run() {
    tk = false;
    bs.forEach(function (b) {
      var r = b.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) { if (b.style.transform) b.style.transform = ''; return; }
      var dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), reach = r.width / 2 + 80;
      b.style.transform = Math.hypot(dx, dy) < reach ? 'translate(' + (dx / reach * 8).toFixed(1) + 'px,' + (dy / reach * 8).toFixed(1) + 'px)' : '';
    });
  }
  document.addEventListener('pointermove', function (e) { if (!fine.matches) return; x = e.clientX; y = e.clientY; if (!tk) { tk = true; requestAnimationFrame(run); } }, { passive: true });
  document.addEventListener('pointerleave', function () { bs.forEach(function (b) { b.style.transform = ''; }); });
})();
