/* Partner directory: filter, search, company drawer, partner application */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, root = $('pt'); if (!root) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var all = function (s, r) { return [].slice.call((r || root).querySelectorAll(s)); };
  var D = JSON.parse($('pt-data').textContent), grid = $('pt-grid'), cards = all('.pt-card'), pill = $('pt-all'), q = $('pt-q');
  var small = matchMedia('(max-width:640px)'), kind = 'all', open = false, FEW = 5;

  var tT, toast = $('pt-toast');
  function say(t, host) { (host || root).appendChild(toast); toast.textContent = t; toast.classList.add('on'); clearTimeout(tT); tT = setTimeout(function () { toast.classList.remove('on'); }, 2000); }
  root.addEventListener('click', function (e) {
    var a = e.target.closest('[data-copy]'); if (!a || !fine || !navigator.clipboard) return; e.preventDefault();
    navigator.clipboard.writeText(a.dataset.copy).then(function () { say('คัดลอกแล้ว', a.closest('dialog')); }, function () { location.href = a.href; });
  });

  /* ---------- filter + search ---------- */
  function mark(el, text, w) { var i = w ? text.toLowerCase().indexOf(w) : -1; el.innerHTML = i < 0 ? IV.esc(text) : IV.esc(text.slice(0, i)) + '<mark>' + IV.esc(text.slice(i, i + w.length)) + '</mark>' + IV.esc(text.slice(i + w.length)); }
  function apply(quiet) {
    var w = q.value.trim().toLowerCase(), old = new Map(), n = 0, plain = kind === 'all' && !w;
    cards.forEach(function (c) { if (!c.hidden) old.set(c, c.getBoundingClientRect()); });
    var match = cards.filter(function (c) { var d = D[c.id]; return (kind === 'all' || c.dataset.g.split(' ').indexOf(kind) >= 0) && (!w || (d.n + ' ' + d.d + ' ' + d.s.join(' ')).toLowerCase().indexOf(w) >= 0); });
    var cut = small.matches && plain && !open;
    cards.forEach(function (c) { var on = match.indexOf(c) >= 0 && (!cut || n < FEW); if (on) n++; c.hidden = !on; mark(c.querySelector('h3'), D[c.id].n, w); mark(c.querySelector('.pt-d'), D[c.id].d, w); });
    $('pt-empty').hidden = n > 0; var rest = match.length - n; $('pt-more').hidden = !rest; $('pt-more').textContent = 'ดูอีก ' + rest + ' บริษัท';
    var up = small.matches && plain && open; pill.classList.toggle('up', up); pill.firstElementChild.textContent = up ? 'ย่อ' : 'ดูทั้งหมด';
    if (quiet) return; $('pt-live').textContent = 'แสดง ' + n + ' จาก ' + cards.length + ' บริษัท';
    if (reduce) { match.forEach(function (c) { c.classList.add('go'); }); return; }
    var k = 0; cards.forEach(function (c) {
      if (c.hidden) return; c.classList.add('go'); var a = old.get(c), b = c.getBoundingClientRect();
      if (a) { if (a.left !== b.left || a.top !== b.top) c.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,1.2,.5,1)' }); }
      else c.animate([{ opacity: 0, transform: 'translateY(20px) scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 50 * k++, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    });
  }
  function chip(k) { kind = k; all('.pt-chip').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k ? 'true' : 'false'); }); }
  all('.pt-chip').forEach(function (b) { b.addEventListener('click', function () { chip(b.dataset.k); apply(); if (small.matches) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }); });
  var qT; q.addEventListener('input', function () { clearTimeout(qT); qT = setTimeout(apply, 200); });
  function reset() { chip('all'); q.value = ''; }
  pill.addEventListener('click', function () {
    var plain = kind === 'all' && !q.value.trim(); if (plain && small.matches) open = !open; else { reset(); open = true; }
    apply(); if (plain && !small.matches) { cards[0].scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); if (!reduce) cards.forEach(function (c, i) { c.animate([{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], { duration: 450, delay: i * 45 }); }); }
  });
  $('pt-more').addEventListener('click', function () { open = true; apply(); cards[FEW].querySelector('.pt-link').focus({ preventScroll: true }); });
  $('pt-reset').addEventListener('click', function () { reset(); apply(); q.focus(); });
  if (small.addEventListener) small.addEventListener('change', function () { apply(true); });

  /* ---------- dialogs ---------- */
  var dw = $('pt-dw'), md = $('pt-md');
  function shut(d) { if (!d.open) return; if (d === dw && !reduce) { d.classList.add('out'); setTimeout(function () { d.classList.remove('out'); d.close(); }, 330); } else d.close(); }
  [dw, md].forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-x]')) shut(d); });
    d.addEventListener('cancel', function (e) { e.preventDefault(); shut(d); });
    d.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
  });
  function show(d) { d.showModal(); d.scrollTop = 0; document.documentElement.style.overflow = 'hidden'; }
  function profile(id) {
    var d = D[id], h = IV.esc, ar = '<svg class="pt-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    $('pt-db').innerHTML = '<div class="pt-top"><span class="pt-tile"><img src="assets/img/partner/' + d.logo + '.png" alt=""></span><h2 id="pt-dn">' + h(d.n) + '</h2></div><p style="--k:1">' + h(d.d) + '</p>' +
      '<h3 style="--k:2">บริการ / ความถนัด</h3><ul class="pt-sv" style="--k:2">' + d.s.map(function (s) { return '<li>' + h(s) + '</li>'; }).join('') + '</ul>' +
      '<h3 style="--k:3">ผลงานและบรรยากาศ</h3><div class="pt-ph" style="--k:3" tabindex="0" role="group" aria-label="รูปผลงาน เลื่อนซ้ายขวาได้">' + d.p.map(function (p) { return '<figure><img src="' + p[0] + '" alt="' + h(p[1]) + '" loading="lazy"><figcaption>' + h(p[1]) + '</figcaption></figure>'; }).join('') + '</div>' +
      '<h3 style="--k:4">ติดต่อ</h3><p class="pt-c" style="--k:4">' + d.ch + '</p><div class="pt-da" style="--k:5"><a class="pt-btn lime" href="' + d.url + '"><span>ดู Portfolio เต็ม</span>' + ar + '</a><a class="pt-btn" href="digital-twin.html"><span>ดูผังหมู่บ้านใน Digital Twin</span>' + ar + '</a></div>';
    show(dw);
  }
  grid.addEventListener('click', function (e) { var c = e.target.closest('.pt-card'); if (!c || e.target.closest('a') || String(getSelection())) return; profile(c.id); });
  if (fine && !reduce) cards.forEach(function (c) {
    c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%'); c.style.setProperty('--ry', (x - .5) * 5 + 'deg'); c.style.setProperty('--rx', (.5 - y) * 5 + 'deg'); });
    c.addEventListener('pointerleave', function () { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); });
  });

  /* ---------- partner application ---------- */
  var form = $('pt-form'), F = form.elements, btn = form.querySelector('[type=submit]');
  $('pt-apply').addEventListener('click', function (e) {
    if (!md.showModal || e.ctrlKey || e.metaKey) return; e.preventDefault(); form.hidden = false; $('pt-ok').hidden = true; show(md);
    var a = this.getBoundingClientRect(), r = md.getBoundingClientRect(); md.style.setProperty('--ox', a.left + a.width / 2 - r.left + 'px'); md.style.setProperty('--oy', a.top + a.height / 2 - r.top + 'px');
  });
  function err(n, t) { $('pe-' + n).textContent = t; form.querySelector('[data-f="' + n + '"]').classList.toggle('bad', !!t); F[n].setAttribute('aria-invalid', t ? 'true' : 'false'); return t ? n : ''; }
  form.addEventListener('input', function (e) { if (e.target.name && $('pe-' + e.target.name)) err(e.target.name, ''); if (/phone|email/.test(e.target.name)) err('phone', ''); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var ph = F.phone.value.replace(/\D/g, ''), em = F.email.value.trim(); $('pt-fail').textContent = '';
    var bad = [err('org', F.org.value.trim() ? '' : 'กรุณากรอกชื่อองค์กร'), err('name', F.name.value.trim() ? '' : 'กรุณากรอกชื่อผู้ติดต่อ'),
      err('phone', !ph && !em ? 'กรุณากรอกเบอร์โทรหรืออีเมลอย่างน้อย 1 ช่องทาง' : ph && !/^0\d{8,9}$/.test(ph) ? 'รูปแบบเบอร์โทรไม่ถูกต้อง' : ''), err('email', em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? 'รูปแบบอีเมลไม่ถูกต้อง' : ''),
      err('consent', F.consent.checked ? '' : 'กรุณายินยอมก่อนส่ง')].filter(Boolean);
    if (bad.length) { F[bad[0]].focus(); return; }
    var data = IV.values(form); data.consent = 'yes'; btn.classList.add('busy');
    IV.submit('partner', data).then(function (r) { btn.classList.remove('busy'); if (r.failed) { $('pt-fail').textContent = 'ส่งไม่สำเร็จ ลองอีกครั้ง หรือโทร 094-750-0500'; return; } $('pt-ref').textContent = r.id; form.reset(); form.hidden = true; $('pt-ok').hidden = false; $('pt-ok').focus(); });
  });

  /* ---------- start ---------- */
  apply(true);
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('js', 'bk-in');
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('go'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    all('[data-rv]').forEach(function (x) { io.observe(x); });
  }
  function hash() { var c = location.hash && $(decodeURIComponent(location.hash.slice(1))); if (!c || !c.classList.contains('pt-card')) return; reset(); open = true; apply(true); setTimeout(function () { c.scrollIntoView({ block: 'center' }); c.classList.add('hit'); setTimeout(function () { c.classList.remove('hit'); }, 2600); }, 300); }
  addEventListener('hashchange', hash); hash();
})();
