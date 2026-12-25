/* Internship data + works pages: reveal, count-up, filter, details dialog */
(function () {
  'use strict';
  var root = document.getElementById('ix'); if (!root) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function count(el) { var n = +el.dataset.n, t0; if (!n) return; requestAnimationFrame(function f(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(f); }); }
  if ('IntersectionObserver' in window && !reduce) {
    root.classList.add('js');
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (!x.isIntersecting) return; x.target.classList.add('go'); io.unobserve(x.target); x.target.querySelectorAll('[data-n]').forEach(count); }); }, { rootMargin: '0px 0px -8% 0px' });
    root.querySelectorAll('[data-rv]').forEach(function (x) { io.observe(x); });
  }
  var fl = root.querySelector('.ix-fl'); if (!fl) return;
  var items = [].slice.call(root.querySelectorAll('.ix-w>li')), live = root.querySelector('.ix-live');
  fl.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var n = 0;
    fl.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    items.forEach(function (li) { var on = !b.dataset.f || li.dataset.t === b.dataset.f; li.hidden = !on; if (on) { li.style.setProperty('--i', n++ % 3); if (!reduce && li.animate) li.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' }); } });
    live.textContent = 'แสดง ' + n + ' ผลงาน';
  });
  var dlg = document.getElementById('ix-dlg');
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open]'); if (!b) return; var a = b.closest('article');
    dlg.querySelector('figure').innerHTML = a.querySelector('figure').innerHTML; var box = dlg.querySelector('.ix-db'); box.textContent = ''; box.appendChild(a.querySelector('template').content.cloneNode(true)); dlg.showModal();
  });
  dlg.querySelector('.ix-x').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
})();
