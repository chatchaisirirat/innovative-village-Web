/* Spaces page top: category tabs (sliding indicator, scroll spy, sticky), office reveal + count-up, mobile dots & CTA */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = document.querySelector('.st-tabs'), row = bar && bar.querySelector('.st-tabrow'), ind = row && row.querySelector('.st-ind');
  var tabs = row ? [].slice.call(row.querySelectorAll('.st-tab[href^="#"]')) : [];
  var hero = document.querySelector('.st-hero'), mcta = document.querySelector('.st-mcta');

  function place(t, instant) {
    if (!ind || !t) return;
    if (instant) { ind.style.transition = 'none'; }
    ind.style.left = t.offsetLeft + 'px'; ind.style.width = t.offsetWidth + 'px';
    if (instant) { ind.offsetWidth; ind.style.transition = ''; }
  }
  function setOn(t, center) {
    tabs.forEach(function (x) { var on = x === t; x.classList.toggle('is-on', on); if (on) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
    place(t);
    if (center && row.scrollWidth > row.clientWidth) row.scrollTo({ left: t.offsetLeft - (row.clientWidth - t.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  }
  if (row && tabs.length) {
    row.classList.add('has-ind');
    var start = tabs.filter(function (t) { return t.classList.contains('is-on'); })[0] || tabs[0];
    setTimeout(function () { place(start, true); }, reduce ? 0 : 1150);
    window.addEventListener('resize', function () { place(row.querySelector('.st-tab.is-on')); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(row.querySelector('.st-tab.is-on'), true); });
    var lock = 0;
    tabs.forEach(function (t) {
      t.addEventListener('click', function (e) {
        var sec = document.querySelector(t.getAttribute('href')); if (!sec) return;
        e.preventDefault(); lock = Date.now() + 1200; setOn(t, true);
        sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        history.replaceState(null, '', t.getAttribute('href'));
        sec.classList.remove('is-flash'); void sec.offsetWidth; setTimeout(function () { sec.classList.add('is-flash'); }, reduce ? 0 : 700);
        setTimeout(function () { sec.classList.remove('is-flash'); }, 2200);
      });
    });
    if ('IntersectionObserver' in window) {
      var map = {};
      tabs.forEach(function (t) { var s = document.querySelector(t.getAttribute('href')); if (s) map[s.id] = t; });
      var spy = new IntersectionObserver(function (es) {
        if (Date.now() < lock) return;
        es.forEach(function (e) { if (e.isIntersecting && map[e.target.id]) setOn(map[e.target.id], true); });
      }, { rootMargin: '-40% 0px -55% 0px' });
      Object.keys(map).forEach(function (id) { spy.observe(document.getElementById(id)); });
    }
  }
  /* sticky glass state + mobile CTA after the hero scrolls away */
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var gone = !es[0].isIntersecting;
      if (bar) bar.classList.toggle('is-stuck', gone);
      if (mcta) mcta.classList.toggle('is-show', gone);
      setTimeout(function () { place(row && row.querySelector('.st-tab.is-on')); }, 320);
    }, { rootMargin: '-140px 0px 0px 0px' }).observe(hero);
  }
  var hd = document.querySelector('.site-header');
  if (hd && bar && 'MutationObserver' in window) {
    var sync = function () { bar.classList.toggle('hd-up', hd.classList.contains('hd-hide')); };
    new MutationObserver(sync).observe(hd, { attributes: true, attributeFilter: ['class'] }); sync();
  }
  var foot = document.querySelector('footer');
  if (mcta && foot && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) mcta.classList.remove('is-show'); }).observe(foot);
  }

  /* office reveal + count-up */
  [].forEach.call(document.querySelectorAll('.st-office'), function (off) {
    var nums = [].slice.call(off.querySelectorAll('.st-num'));
    var count = function () {
      nums.forEach(function (el, i) {
        var to = +el.dataset.to, isChip = !!el.closest('.st-chip'), delay = isChip ? 850 : 1150 + (i - 1) * 110, t0 = null;
        el.textContent = '0';
        setTimeout(function () {
          requestAnimationFrame(function step(t) {
            if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3);
            el.textContent = Math.round(to * e).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(step);
          });
        }, delay);
      });
    };
    var on = function () { if (off.classList.contains('st-on')) return; off.classList.add('st-on'); if (!reduce) count(); };
    if (reduce || !('IntersectionObserver' in window)) on();
    else { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { on(); io.disconnect(); } }, { rootMargin: '0px 0px -18% 0px' }); io.observe(off); }

    var cards = off.querySelector('.st-cards'), dots = [].slice.call(off.querySelectorAll('.st-sdots span'));
    if (cards && dots.length) cards.addEventListener('scroll', function () {
      var c = cards.querySelector('.st-card'); if (!c) return;
      var n = Math.min(dots.length - 1, Math.round(cards.scrollLeft / (c.getBoundingClientRect().width + 14)));
      dots.forEach(function (d, i) { d.classList.toggle('on', i === n); });
    }, { passive: true });
  });
})();

/* Cowork section reveal */
(function () {
  'use strict';
  var sec = document.querySelector('.sc'); if (!sec) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { sec.classList.add('sc-on'); return; }
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { sec.classList.add('sc-on'); io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' });
  io.observe(sec);
})();
