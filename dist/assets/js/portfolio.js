/* Portfolio template: reveal, number count-up, copy contact */
(function () {
  'use strict';
  var root = document.getElementById('pf'); if (!root) return;
  var toast = document.getElementById('pf-toast'), t;
  root.addEventListener('click', function (e) {
    var a = e.target.closest('[data-copy]'); if (!a || !navigator.clipboard || !matchMedia('(hover:hover) and (pointer:fine)').matches) return; e.preventDefault();
    navigator.clipboard.writeText(a.dataset.copy).then(function () { toast.textContent = 'คัดลอกแล้ว'; toast.classList.add('on'); clearTimeout(t); t = setTimeout(function () { toast.classList.remove('on'); }, 1800); }, function () { location.href = a.href; });
  });

  /* ---------- photo slots: the company drops in its own pictures; kept in this browser only ---------- */
  function key(s) { return 'iv_pf_' + root.dataset.company + '_' + s.dataset.slot; }
  function show(s, src) { var i = s.querySelector('img'); i.src = src || ''; if (!src) i.removeAttribute('src'); i.hidden = !src; s.querySelector('label').hidden = !!src; s.querySelector('.pf-sa').hidden = !src; s.classList.toggle('full', !!src); }
  function msg(s, x) { var m = s.querySelector('.pf-sm'); m.textContent = x || ''; clearTimeout(m._t); if (x) m._t = setTimeout(function () { m.textContent = ''; }, 6000); }
  function take(s, f) {
    msg(s); if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { msg(s, 'ใช้ได้เฉพาะไฟล์ JPG, PNG หรือ WebP'); return; }
    if (f.size > 15e6) { msg(s, 'ไฟล์ใหญ่เกิน 15 MB'); return; }
    var u = URL.createObjectURL(f), i = new Image();
    i.onerror = function () { URL.revokeObjectURL(u); msg(s, 'เปิดไฟล์นี้ไม่ได้ ลองรูปอื่น'); };
    i.onload = function () {
      var k = Math.min(1, 1400 / i.naturalWidth), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      var d = c.toDataURL('image/jpeg', .82), small = i.naturalWidth < +s.dataset.min; show(s, d);
      var kept = true; try { localStorage.setItem(key(s), d); } catch (e) { kept = false; }
      msg(s, small ? 'รูปกว้าง ' + i.naturalWidth + 'px เล็กกว่าที่แนะนำ อาจไม่คม' : kept ? '' : 'รูปนี้จะหายเมื่อปิดหน้า');
    };
    i.src = u;
  }
  root.querySelectorAll('.pf-slot').forEach(function (s) {
    var inp = s.querySelector('input'); try { var old = localStorage.getItem(key(s)); if (old) show(s, old); } catch (e) { /* storage blocked */ }
    inp.addEventListener('change', function () { take(s, inp.files[0]); inp.value = ''; });
    s.querySelector('[data-change]').addEventListener('click', function () { inp.click(); });
    s.querySelector('[data-remove]').addEventListener('click', function () { show(s, ''); msg(s); try { localStorage.removeItem(key(s)); } catch (e) { /* storage blocked */ } inp.focus(); });
    ['dragenter', 'dragover'].forEach(function (n) { s.addEventListener(n, function (e) { e.preventDefault(); s.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (n) { s.addEventListener(n, function (e) { e.preventDefault(); s.classList.remove('over'); }); });
    s.addEventListener('drop', function (e) { take(s, e.dataTransfer.files[0]); });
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
