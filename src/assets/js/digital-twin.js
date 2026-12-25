/* Digital Twin — interactive village map. Unit data lives in units.js */
(function () {
  'use strict';
  /* 3D model for A3–A4: loaded only when the visitor asks for it */
  var room3d = (function () {
    var box = document.getElementById('p-3d'), api = null, loading = false;
    if (!box) return { show: function () {} };
    var openBtn = document.getElementById('r3d-open'), tools = box.querySelector('.r3d-tools'), hint = box.querySelector('.r3d-hint');
    function open() {
      if (api || loading) return;
      loading = true; openBtn.hidden = true;
      import('./room3d.js').then(function (m) {
        api = m.mountRoom3D(box, { src: '../models/a3a4.glb.js' });
        tools.hidden = false; hint.hidden = false;
      }).catch(function () {
        loading = false; openBtn.hidden = false;
        var st = box.querySelector('.r3d-status'); st.hidden = false; st.textContent = 'เปิดโมเดล 3D ไม่ได้ ตรวจการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่';
      });
    }
    openBtn.addEventListener('click', open);
    tools.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !api) return;
      var k = b.dataset.r3d;
      if (k === 'roof') b.setAttribute('aria-pressed', api.toggleRoof() ? 'true' : 'false');
      if (k === 'home') api.home();
    });
    var link = document.getElementById('p-3d-link');
    if (link) link.addEventListener('click', function () {
      box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      open();
    });
    return {
      show: function (on) {
        box.hidden = !on;
        var l = document.getElementById('p-3d-link'); if (l) l.hidden = !on;
        if (api) { if (on) api.start(); else api.stop(); }
      }
    };
  })();

  var $ = function (i) { return document.getElementById(i); }, esc = IV.esc, U = window.IV_UNITS, root = $('dt');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width:640px)');
  var TYPE = {
    tenant: { en: 'Tenant', th: 'ออฟฟิศให้เช่า', note: 'ออฟฟิศให้เช่าเริ่มต้น 3,500 บาท / เดือน', price: 'เริ่ม 3,500 บาท/เดือน', cta: 'นัดดูพื้นที่นี้', href: function (u) { return 'booking.html?tab=visit&unit=' + encodeURIComponent(u.code); } },
    cowork: { en: 'Cowork', th: 'พื้นที่ทำงานร่วม', note: 'สอบถามเงื่อนไขการจองกับทีมงาน', cta: 'จองพื้นที่นี้', href: function (u) { return 'booking.html?tab=meeting&space=' + encodeURIComponent(u.code + (u.use ? ' ' + u.use : '')); } },
    facility: { en: 'Facility', th: 'สิ่งอำนวยความสะดวก', note: 'สอบถามเวลาเปิดและเงื่อนไขกับทีมงาน', cta: 'ดูพื้นที่ทั้งหมด', href: function () { return 'spaces.html'; } },
    villager: { en: 'Villager', th: 'สมาชิกประจำ', note: 'สมาชิกของชุมชน Innovative Village', cta: 'ดู Villagers ทั้งหมด', href: function () { return 'partner.html'; } },
    common: { en: 'Common', th: 'พื้นที่ส่วนกลาง', note: 'พื้นที่ใช้ร่วมกันของคนในหมู่บ้าน', cta: 'ดูพื้นที่ทั้งหมด', href: function () { return 'spaces.html'; } }
  };
  var ico = function (d) { return '<i aria-hidden="true"><svg class="dt-l" viewBox="0 0 24 24">' + d + '</svg></i>'; };
  var IC = { status: '<path d="M12 3l9 4.500-9 4.500-9-4.500zM3 12l9 4.500 9-4.500M3 16.500L12 21l9-4.500"/>', sizeSqm: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', price: '<path d="M3 11.500V4a1 1 0 0 1 1-1h7.500L21 12.500 12.500 21zM7.500 7.500h.010"/>', seats: '<path d="M7 11V4h10v7M4 9v6h16V9M6 15v5M18 15v5"/>', equipment: '<path d="M12 2.500l8.500 4.700v9.600L12 21.500l-8.500-4.700V7.200zM3.500 7.200L12 12l8.500-4.800M12 12v9.500"/>', checkIn: '<path d="M10 4h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-8M3 12h11M10.500 8l4 4-4 4"/>', rules: '<path d="M6 2.500h8l5 5V21.500H6zM14 2.500v5h5M9.500 13h6M9.500 17h6"/>' };
  var WC = '<svg class="wc" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="4" r="2.200"/><path d="M4.500 7h3l2 7H7.800v7H4.200v-7H2.500z"/><circle cx="18" cy="4" r="2.200"/><path d="M15 7h6v7.500h-1.300V21h-3.400v-6.500H15zM11.300 2h1.400v20h-1.400z"/></svg>';
  var byId = {}; U.forEach(function (u) { u.code = u.code || u.id; byId[u.id] = u; });
  var name = function (u) { return u.use || TYPE[u.type].th; }, ALIAS = { office: 'tenant', meeting: 'cowork' };
  var p = IV.params, q0 = p.get('type') || p.get('filter') || ''; q0 = ALIAS[q0] || q0;
  var S = { id: byId[p.get('unit')] ? p.get('unit') : 'C5', f: TYPE[q0] ? q0 : 'all' };
  if (S.f !== 'all' && byId[S.id].type !== S.f) S.id = U.filter(function (u) { return u.type === S.f; })[0].id;

  var view = $('dt-view'), layer = $('dt-layer'), stage = $('dt-stage'), marks = $('dt-marks'), panel = $('panel'), tip = $('dt-tip'), M = {};
  U.forEach(function (u, n) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'dt-m' + (u.wide ? ' wide' : '') + (u.icon === 'p' ? ' sq' : ''); b.dataset.t = u.type; b.dataset.id = u.id;
    b.style.cssText = 'left:' + u.x + '%;top:' + u.y + '%;--n:' + n + ';--c:var(--' + u.type + ')';
    b.setAttribute('aria-label', u.code + ' ' + name(u) + (u.status ? ' สถานะ' + u.status : '')); b.innerHTML = '<span>' + (u.icon === 'wc' ? WC : esc(u.code)) + '</span>'; marks.appendChild(b); M[u.id] = b;
  });

  /* camera */
  var C = { s: 1, x: 0, y: 0 };
  function dim() { var w = view.clientWidth, h = view.clientHeight, lw = layer.offsetWidth, lh = layer.offsetHeight; return { w: w, h: h, lw: lw, lh: lh, min: Math.max(w / lw, h / lh) }; }
  function put(s, x, y, now) {
    var d = dim(); s = Math.min(Math.max(s, d.min), d.min * 4); x = Math.min(0, Math.max(d.w - d.lw * s, x)); y = Math.min(0, Math.max(d.h - d.lh * s, y)); C = { s: s, x: x, y: y };
    layer.classList.toggle('now', !!now); layer.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; layer.style.setProperty('--k', 1 / s); view.classList.toggle('z', s > d.min * 1.01); hideTip();
  }
  function cam(ms) { root.style.setProperty('--cam', (reduce ? 0 : ms) + 'ms'); }
  function zoomAt(k, px, py, now) { var d = dim(), s = Math.min(Math.max(C.s * k, d.min), d.min * 4); put(s, px - (px - C.x) * s / C.s, py - (py - C.y) * s / C.s, now); }
  function free() { var d = dim(), r = 0; if (stage.classList.contains('fs') && !phone.matches) r = panel.offsetWidth + 20; return { cx: (d.w - r) / 2, cy: phone.matches && stage.classList.contains('fs') ? d.h * .36 : d.h / 2, w: d.w - r, h: d.h }; }
  function fly(u, z) { var d = dim(), f = free(), s = Math.max(C.s, d.min * (z || 1.5)); cam(700); put(s, f.cx - u.x / 100 * d.lw * s, f.cy - u.y / 100 * d.lh * s); }
  function fit(list) {
    var d = dim(), f = free(); cam(700); if (!list) { put(phone.matches ? d.min : d.min, f.cx - d.lw * d.min * .42, 0); return; }
    var X = list.map(function (u) { return u.x / 100 * d.lw; }), Y = list.map(function (u) { return u.y / 100 * d.lh; }), a = Math.min.apply(0, X), b = Math.max.apply(0, X), c = Math.min.apply(0, Y), e = Math.max.apply(0, Y);
    var s = Math.min(f.w / (b - a + d.lw * .14), f.h / (e - c + d.lh * .2), d.min * 1.8); s = Math.max(s, d.min); put(s, f.cx - (a + b) / 2 * s, f.cy - (c + e) / 2 * s);
  }

  /* panel */
  function rows(u) {
    var t = TYPE[u.type], R = [];
    if (u.type === 'tenant') R.push(['status', 'สถานะ', u.status]);
    R.push(['sizeSqm', 'ขนาด', u.sizeSqm ? u.sizeSqm + ' ตร.ม.' : u.size ? 'ไซซ์ ' + u.size : '']);
    if (u.type !== 'villager') R.push(['price', 'ราคา', u.price || t.price]);
    if (u.icon) R = R.filter(function (r) { return r[2]; });
    else R.push(['seats', 'ที่นั่ง', u.seats], ['equipment', 'อุปกรณ์', [].concat(u.equipment || []).join(', ')], ['checkIn', 'วิธี Check-in', u.checkIn], ['rules', 'กติกา', u.rules]);
    if (u.type === 'villager') R = R.filter(function (r) { return r[2]; });
    return R.map(function (r, i) { return '<div style="--r:' + i + '">' + '<dt>' + ico(IC[r[0]]) + '<span>' + r[1] + '</span></dt><dd' + (r[2] ? '' : ' class="ask"') + '>' + (r[2] ? (r[0] === 'status' ? '<span class="dt-chip' + (r[2] === 'ว่าง' ? ' ok' : '') + '">' + esc(r[2]) + '</span>' : esc(r[2])) : 'สอบถามทีมงาน') + '</dd></div>'; }).join('');
  }
  function paint(dir) {
    var u = byId[S.id], t = TYPE[u.type], h = $('p-code');
    $('p-dot').className = 't-' + u.type; $('p-cat').textContent = t.en + ' • ' + t.th; h.className = /[ก-๙]/.test(u.code) ? 'th' : ''; h.innerHTML = '<span>' + esc(u.code === 'P' ? 'Parking' : u.code) + '</span>';
    $('p-title').textContent = name(u); $('p-note').textContent = u.icon ? 'ใช้ร่วมกัน' : t.note; $('p-dl').innerHTML = rows(u);
    var ph = $('p-photo'), old = ph.querySelector('img'); if (old) old.remove(); $('p-pht').textContent = 'ภาพ: ' + (u.code === 'P' ? 'ที่จอดรถ' : u.code); if (u.photo) { var im = new Image(); im.alt = 'ภาพ ' + u.code; im.src = u.photo; ph.insertBefore(im, $('p-3d-link')); }
    var a = $('p-cta'); a.querySelector('span').textContent = u.status === 'มีผู้เช่า' ? 'สอบถามเมื่อว่าง' : t.cta; a.href = u.status === 'มีผู้เช่า' ? 'contact.html' : t.href(u); a.firstElementChild.style.display = u.type === 'tenant' || u.type === 'cowork' ? '' : 'none';
    room3d.show(u.id === 'A3A4');
    panel.style.setProperty('--dir', dir || 1); panel.classList.remove('sw'); if (dir && !reduce) { void panel.offsetWidth; panel.classList.add('sw'); }
    U.forEach(function (v) { M[v.id].setAttribute('aria-pressed', v.id === S.id); });
    document.querySelectorAll('#groups button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === S.id); });
  }
  function url(push) { var q = new URLSearchParams(); q.set('unit', S.id); if (S.f !== 'all') q.set('type', S.f); try { history[push ? 'pushState' : 'replaceState']({ u: S.id, f: S.f }, '', '?' + q); } catch (e) { /* sandboxed */ } }
  var pool = function () { return U.filter(function (u) { return S.f === 'all' || u.type === S.f; }); };
  function select(id, o) {
    o = o || {}; var ch = id !== S.id, dir = o.dir || (U.indexOf(byId[id]) >= U.indexOf(byId[S.id]) ? 1 : -1); S.id = id; if (S.f !== 'all' && byId[id].type !== S.f) filter('all', true);
    paint(ch ? dir : 0); M[id].classList.remove('hit'); void M[id].offsetWidth; if (!reduce) M[id].classList.add('hit'); if (!o.still) fly(byId[id]); if (ch && !o.back) url(true); if (phone.matches && !o.back && !stage.classList.contains('fs')) view.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); if (phone.matches && !o.back) sheet(panel.classList.contains('full') ? 'full' : 'peek');
  }
  function step(n) { var L = pool(), i = L.indexOf(byId[S.id]); select(L[(i + n + L.length) % L.length].id, { dir: n }); }

  /* filters */
  var fl = $('dt-fl'), pill = fl.querySelector('.dt-pill');
  function movePill() { var b = fl.querySelector('[aria-pressed=true]'); pill.style.width = b.offsetWidth + 'px'; pill.style.height = b.offsetHeight + 'px'; pill.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)'; }
  function filter(f, quiet) {
    S.f = f; document.querySelectorAll('.dt [data-f]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === f); }); movePill(); var b = fl.querySelector('[data-f="' + f + '"]'); if (fl.scrollWidth > fl.clientWidth + 2) fl.scrollTo({ left: b.offsetLeft - (fl.clientWidth - b.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    var L = pool(); $('dt-found').textContent = f === 'all' ? '' : 'พบ ' + L.length + ' พื้นที่';
    U.forEach(function (u) { var m = M[u.id], on = L.indexOf(u) >= 0; m.classList.toggle('off', !on); m.tabIndex = on ? 0 : -1; m.classList.remove('wave'); if (on && f !== 'all' && !quiet && !reduce) { m.style.setProperty('--w', Math.hypot(u.x - 50, u.y - 45) * 6); void m.offsetWidth; m.classList.add('wave'); } });
    document.querySelectorAll('#groups>div').forEach(function (g) { g.hidden = f !== 'all' && g.dataset.t !== f; });
    if (quiet) return; if (L.indexOf(byId[S.id]) < 0) { var c = byId[S.id]; S.id = L.slice().sort(function (a, b) { return Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y); })[0].id; paint(1); } fit(f === 'all' ? null : L); url(true);
  }
  fl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) filter(b.dataset.f); });
  var lg = $('dt-lg'); lg.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) filter(S.f === b.dataset.f ? 'all' : b.dataset.f); });
  function lit(t) { U.forEach(function (u) { M[u.id].classList.toggle('lit', u.type === t); }); }
  lg.addEventListener('pointerover', function (e) { var b = e.target.closest('button'); lit(b && e.pointerType === 'mouse' ? b.dataset.f : ''); }); lg.addEventListener('pointerleave', function () { lit(''); });

  /* markers */
  var moved = false;
  marks.addEventListener('click', function (e) { var b = e.target.closest('.dt-m'); if (!b || moved) return; hideTip(); select(b.dataset.id); });
  function hideTip() { tip.classList.remove('on'); }
  function showTip(e) { var b = e.target.closest('.dt-m'); if (!b || b.classList.contains('off')) return; var u = byId[b.dataset.id], v = view.getBoundingClientRect(), r = b.getBoundingClientRect(); tip.innerHTML = '<b>' + esc(u.code) + '</b><small>' + esc(name(u) + ' · ' + TYPE[u.type].en + (u.status ? ' · ' + u.status : '')) + '</small>'; var x = r.left - v.left + r.width / 2 - tip.offsetWidth / 2, y = r.top - v.top - tip.offsetHeight - 12; if (y < 6) y = r.bottom - v.top + 12; tip.style.left = Math.max(6, Math.min(v.width - tip.offsetWidth - 6, x)) + 'px'; tip.style.top = y + 'px'; tip.classList.add('on'); }
  if (matchMedia('(hover:hover)').matches) { marks.addEventListener('mouseover', showTip); marks.addEventListener('mouseout', hideTip); } marks.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) showTip(e); }); marks.addEventListener('focusout', hideTip);
  view.addEventListener('scroll', function () { view.scrollTop = 0; view.scrollLeft = 0; });

  /* pan: mouse anywhere; one finger only in fullscreen; two fingers always */
  var dr = null, raf;
  view.addEventListener('pointerdown', function (e) { moved = false; if (e.button || e.pointerType === 'touch' || e.target.closest('.dt-ctl,.dt-lgm')) return; cancelAnimationFrame(raf); dr = { x: e.clientX, y: e.clientY, cx: C.x, cy: C.y, vx: 0, vy: 0, t: e.timeStamp, lx: e.clientX, ly: e.clientY }; });
  addEventListener('pointermove', function (e) { if (!dr) return; var dx = e.clientX - dr.x, dy = e.clientY - dr.y; if (!moved && Math.hypot(dx, dy) < 5) return; moved = true; view.classList.add('drag'); var dt = Math.max(1, e.timeStamp - dr.t); dr.vx = (e.clientX - dr.lx) / dt; dr.vy = (e.clientY - dr.ly) / dt; dr.t = e.timeStamp; dr.lx = e.clientX; dr.ly = e.clientY; put(C.s, dr.cx + dx, dr.cy + dy, true); });
  function glide(vx, vy) { if (reduce) return; (function f() { vx *= .93; vy *= .93; if (Math.hypot(vx, vy) < .02) return; put(C.s, C.x + vx * 16, C.y + vy * 16, true); raf = requestAnimationFrame(f); })(); }
  addEventListener('pointerup', function (e) { if (!dr) return; view.classList.remove('drag'); if (moved && e.timeStamp - dr.t < 60) glide(dr.vx, dr.vy); dr = null; setTimeout(function () { moved = false; }, 0); });
  var tc = null;
  function tstart(e) { cancelAnimationFrame(raf); var t = e.touches, v = view.getBoundingClientRect(); if (t.length === 2) tc = { d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), x: (t[0].clientX + t[1].clientX) / 2 - v.left, y: (t[0].clientY + t[1].clientY) / 2 - v.top, s: C.s, cx: C.x, cy: C.y }; else if (t.length === 1 && stage.classList.contains('fs')) tc = { one: 1, x: t[0].clientX, y: t[0].clientY, cx: C.x, cy: C.y }; else tc = null; }
  view.addEventListener('touchstart', tstart, { passive: true });
  view.addEventListener('touchmove', function (e) { if (!tc) return; e.preventDefault(); var t = e.touches, v = view.getBoundingClientRect(); if (tc.one) { if (Math.hypot(t[0].clientX - tc.x, t[0].clientY - tc.y) > 5) moved = true; if (moved) put(C.s, tc.cx + t[0].clientX - tc.x, tc.cy + t[0].clientY - tc.y, true); return; } if (t.length < 2) return; moved = true; var x = (t[0].clientX + t[1].clientX) / 2 - v.left, y = (t[0].clientY + t[1].clientY) / 2 - v.top, d = dim(), s = Math.min(Math.max(tc.s * Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) / tc.d, d.min), d.min * 4); put(s, x - (tc.x - tc.cx) * s / tc.s, y - (tc.y - tc.cy) * s / tc.s, true); }, { passive: false });
  view.addEventListener('touchend', function (e) { if (e.touches.length) tstart(e); else tc = null; });
  var ht; view.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey && !stage.classList.contains('fs')) { var h = $('dt-hint'); h.classList.add('on'); clearTimeout(ht); ht = setTimeout(function () { h.classList.remove('on'); }, 900); return; } e.preventDefault(); var v = view.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .006 : .0015)), e.clientX - v.left, e.clientY - v.top, true); }, { passive: false });
  view.addEventListener('dblclick', function (e) { if (e.target.closest('button,details')) return; var v = view.getBoundingClientRect(); cam(300); zoomAt(1.6, e.clientX - v.left, e.clientY - v.top); });
  view.addEventListener('click', function (e) { var b = e.target.closest('[data-z]'); if (!b) return; var f = free(); cam(300); zoomAt(b.dataset.z > 0 ? 1.4 : 1 / 1.4, f.cx, f.cy); });

  /* fullscreen */
  var full = $('dt-full');
  function fs(on) {
    if (on === stage.classList.contains('fs')) return; var r = $('dt-frame').getBoundingClientRect(); if (on) { stage.style.setProperty('--ot', Math.max(0, r.top) + 'px'); stage.style.setProperty('--ol', Math.max(0, r.left) + 'px'); stage.style.setProperty('--or', Math.max(0, innerWidth - r.right) + 'px'); stage.style.setProperty('--ob', Math.max(0, innerHeight - r.bottom) + 'px'); stage.style.height = ''; root.style.minHeight = root.offsetHeight + 'px'; }
    root.classList.remove('js', 'in', 'drop'); root.style.isolation = on ? 'auto' : ''; stage.classList.toggle('fs', on); stage.classList.toggle('opening', on && !reduce); document.body.classList.toggle('dt-lock', on); if (!on) root.style.minHeight = '';
    full.setAttribute('aria-pressed', on); full.setAttribute('aria-label', on ? 'ออกจากเต็มจอ' : 'ดูผังเต็มจอ'); C.s = 0.01; if (on) fly(byId[S.id], 1.15); else fit(S.f === 'all' ? null : pool()); full.focus({ preventScroll: true });
  }
  full.addEventListener('click', function () { fs(!stage.classList.contains('fs')); });
  $('p-exp').addEventListener('click', function () { if (stage.classList.contains('fs')) fly(byId[S.id], 2); else fs(true); if (phone.matches) sheet('peek'); });
  $('p-3d-link').addEventListener('click', function () { fs(false); sheet(''); }, true);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (stage.classList.contains('fs')) fs(false); else sheet(''); } if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target.closest && e.target.closest('#dt-view,#panel')) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); if (e.target.matches('.dt-m')) M[S.id].focus({ preventScroll: true }); } });
  $('p-prev').addEventListener('click', function () { step(-1); }); $('p-next').addEventListener('click', function () { step(1); });

  /* phone bottom sheet */
  function sheet(m) { panel.classList.remove('peek', 'full'); if (m) panel.classList.add(m); panel.style.setProperty('--drag', '0px'); }
  var g = null, grip = $('dt-grip'), skip = false; grip.addEventListener('click', function () { if (skip) { skip = false; return; } sheet(panel.classList.contains('full') ? 'peek' : 'full'); }); $('dt-close').addEventListener('click', function () { sheet(''); M[S.id].focus({ preventScroll: true }); });
  panel.addEventListener('touchstart', function (e) { g = phone.matches ? { x: e.touches[0].clientX, y: e.touches[0].clientY, h: !!e.target.closest('#dt-grip') || panel.classList.contains('peek') } : null; }, { passive: true });
  panel.addEventListener('touchmove', function (e) { if (!g) return; var dy = e.touches[0].clientY - g.y, dx = e.touches[0].clientX - g.x; if (g.h && Math.abs(dy) > Math.abs(dx)) { if (e.cancelable) e.preventDefault(); panel.classList.add('drag'); panel.style.setProperty('--drag', Math.max(-24, dy) + 'px'); } }, { passive: false });
  panel.addEventListener('touchend', function (e) { if (!g) return; var t = e.changedTouches[0], dx = t.clientX - g.x, dy = t.clientY - g.y, h = g.h; g = null; panel.classList.remove('drag'); panel.style.setProperty('--drag', '0px'); if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1); else if (h && dy < -40) { skip = true; sheet('full'); } else if (h && dy > 60) { skip = true; sheet(panel.classList.contains('full') ? 'peek' : ''); } setTimeout(function () { skip = false; }, 50); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (!e[0].isIntersecting && !stage.classList.contains('fs')) sheet(''); }).observe(view);

  /* list view */
  $('groups').innerHTML = ['tenant', 'cowork', 'facility', 'villager', 'common'].map(function (k) { return '<div data-t="' + k + '"><h3><i class="t-' + k + '" aria-hidden="true"></i>' + (k === 'tenant' || k === 'common' ? TYPE[k].th : TYPE[k].en) + '</h3><ul>' + U.filter(function (u) { return u.type === k; }).map(function (u) { var s = u.icon ? (u.icon === 'p' ? 'ที่จอดรถ' : '') : [u.size, u.use].filter(Boolean).join(' · '); return '<li><button type="button" data-id="' + u.id + '"><b>' + esc(u.code) + '</b>' + (s ? ' ' + esc(s) : '') + '</button></li>'; }).join('') + '</ul></div>'; }).join('');
  $('groups').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; select(b.dataset.id); view.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); });
  $('dt-lt').addEventListener('click', function () { var o = $('dt-groups').hidden; $('dt-groups').hidden = !o; this.setAttribute('aria-expanded', o); this.querySelector('span').textContent = o ? 'ซ่อนรายการ' : 'ดูแบบรายการ'; });

  /* start */
  addEventListener('popstate', function (e) { var s = e.state; if (!s || !byId[s.u]) return; S.id = s.u; filter(s.f || 'all', true); paint(1); if (s.f !== 'all') fit(pool()); else fly(byId[s.u]); });
  paint(0); filter(S.f, true); url(false); cam(0); if (S.f !== 'all') fit(pool()); else if (p.get('unit') || phone.matches) fly(byId[S.id], phone.matches ? 1.001 : 1.4); else fit(null);
  var rt; new ResizeObserver(function () { movePill(); clearTimeout(rt); rt = setTimeout(function () { put(C.s, C.x, C.y, true); }, 60); }).observe(view); if (document.fonts) document.fonts.ready.then(movePill);
  if (!reduce) { root.classList.add('js'); requestAnimationFrame(function () { root.classList.add('in', 'drop'); setTimeout(function () { root.classList.remove('js', 'in', 'drop'); }, 2400); }); }
})();
