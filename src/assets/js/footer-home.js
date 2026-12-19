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
