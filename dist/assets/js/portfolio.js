/* Portfolio template: reveal, number count-up, copy contact */
(function () {
  'use strict';
  var root = document.getElementById('pf'); if (!root) return;
  var toast = document.getElementById('pf-toast'), t;
  root.addEventListener('click', function (e) {
    var a = e.target.closest('[data-copy]'); if (!a || !navigator.clipboard || !matchMedia('(hover:hover) and (pointer:fine)').matches) return; e.preventDefault();
    navigator.clipboard.writeText(a.dataset.copy).then(function () { toast.textContent = 'คัดลอกแล้ว'; toast.classList.add('on'); clearTimeout(t); t = setTimeout(function () { toast.classList.remove('on'); }, 1800); }, function () { location.href = a.href; });
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  root.classList.add('js', 'bk-in');
  function count(b) {
    var m = b.dataset.n.match(/^(\d+)(.*)$/); if (!m) return; var s = performance.now();
    (function f(n) { var k = Math.max(0, Math.min(1, (n - s) / 900)); b.textContent = Math.round(m[1] * (1 - Math.pow(1 - k, 3))) + m[2]; if (k < 1) requestAnimationFrame(f); })(s);
  }
  var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (!x.isIntersecting) return; x.target.classList.add('go'); io.unobserve(x.target); x.target.querySelectorAll('b[data-n]').forEach(count); }); }, { rootMargin: '0px 0px -8% 0px' });
  root.querySelectorAll('[data-rv]').forEach(function (x) { io.observe(x); });
})();
