/* Spaces page: use-case filter dropdown, jump-bar scroll spy, mobile card dots */
(function () {
  'use strict';
  var drop = document.querySelector('.s4-drop'), menu = document.getElementById('s4-list'),
      cards = document.querySelector('.s4-cards'), clear = document.querySelector('.s4-clear'),
      chip = document.querySelector('.s4-chip'), live = document.getElementById('s4-live');
  if (drop && menu && cards) {
    var label = drop.querySelector('.s4-dl'), base = label.textContent, opts = [].slice.call(menu.querySelectorAll('[role="option"]')),
        list = [].slice.call(cards.querySelectorAll('.s4-card'));
    var open = function (v) { menu.hidden = !v; drop.setAttribute('aria-expanded', v ? 'true' : 'false'); if (v) (menu.querySelector('[aria-selected="true"]') || opts[0]).focus(); };
    var pick = function (k) {
      opts.forEach(function (o) { o.setAttribute('aria-selected', o.dataset.k === String(k) ? 'true' : 'false'); });
      list.forEach(function (c, i) { c.classList.toggle('is-match', i === k); });
      cards.classList.toggle('is-filtered', k !== null);
      label.textContent = k === null ? base : opts[k].textContent;
      if (clear) clear.hidden = k === null;
      if (chip) chip.setAttribute('aria-pressed', k === null ? 'true' : 'false');
      if (live) live.textContent = k === null ? 'แสดงพื้นที่ทั้ง 4 แบบ' : 'แนะนำ: ' + opts[k].textContent;
      if (k !== null && window.matchMedia('(max-width: 640px)').matches) list[k].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    };
    drop.addEventListener('click', function () { open(menu.hidden); });
    opts.forEach(function (o, i) {
      o.addEventListener('click', function () { pick(i); open(false); drop.focus(); });
      o.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); opts[(i + 1) % opts.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); opts[(i + opts.length - 1) % opts.length].focus(); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); open(false); drop.focus(); }
        else if (e.key === 'Escape') { open(false); drop.focus(); }
      });
    });
    document.addEventListener('click', function (e) { if (!menu.hidden && !e.target.closest('.s4-dd')) open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { open(false); drop.focus(); } });
    if (clear) clear.addEventListener('click', function () { pick(null); });
    if (chip) chip.addEventListener('click', function () { pick(null); });
  }

  /* jump bar: highlight the section in view */
  var links = [].slice.call(document.querySelectorAll('.s2-jumpin a[href^="#"]'));
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) map[t.id] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (a) { a.classList.remove('is-on'); }); map[e.target.id].classList.add('is-on'); } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
  }

  /* mobile: dots follow the card carousel */
  var dots = [].slice.call(document.querySelectorAll('.s4-dots span'));
  if (cards && dots.length) {
    var tk = false;
    cards.addEventListener('scroll', function () {
      if (tk) return; tk = true;
      requestAnimationFrame(function () {
        tk = false;
        var w = cards.firstElementChild ? cards.firstElementChild.getBoundingClientRect().width + 14 : 1,
            n = Math.min(dots.length - 1, Math.round(cards.scrollLeft / w));
        dots.forEach(function (d, i) { d.classList.toggle('on', i === n); });
      });
    }, { passive: true });
  }
})();
