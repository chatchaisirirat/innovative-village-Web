/* Contact: map card, inquiry form with custom selects + Thai date picker */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var root = $('ct'); if (!root) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var form = $('ct-form'), F = form.elements, send = $('ct-send');
  var fw = function (n) { return form.querySelector('[data-f="' + n + '"]'); };
  var toastT, toast = $('ct-toast');
  function say(t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('on'); }, 2000); }
  function copy(t, fail) { if (!navigator.clipboard) { fail(); return; } navigator.clipboard.writeText(t).then(function () { say('คัดลอกแล้ว'); }, fail); }

  /* ---------- map: Google embed on top of the drawn fallback ---------- */
  var SRC = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1888.9!2d98.98051!3d18.745504!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30da304ff082b64f%3A0xbfb09a312d3f4e5a!2sInnovative%20Village!5e0!3m2!1sth!2sth!4v1766630000000!5m2!1sth!2sth';
  var map = $('ct-map'), blocked = false;
  document.addEventListener('securitypolicyviolation', function (e) { if (/frame-src|child-src|default-src/.test(e.violatedDirective) && /google/.test(e.blockedURI)) { blocked = true; map.classList.remove('live'); [].forEach.call(root.querySelectorAll('iframe'), function (f) { f.remove(); }); } });
  function frame() { var f = document.createElement('iframe'); f.title = 'แผนที่ Google Maps ของ Innovative Village'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.src = SRC; return f; }
  function loadMap() {
    if (navigator.onLine === false) return;
    var f = frame();
    f.addEventListener('load', function () { setTimeout(function () { if (!blocked) map.classList.add('live'); }, 400); });
    $('ct-mlive').appendChild(f);
  }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); setTimeout(loadMap, 600); } }, { rootMargin: '150px' }); io.observe(map); } else loadMap();

  var dlg = $('ct-dlg'), opener = null;
  function flip(back) {
    var a = map.getBoundingClientRect(), b = dlg.getBoundingClientRect();
    var from = 'translate(' + (a.left + a.width / 2 - b.left - b.width / 2) + 'px,' + (a.top + a.height / 2 - b.top - b.height / 2) + 'px) scale(' + a.width / b.width + ',' + a.height / b.height + ')';
    var k = [{ transform: from, opacity: .3 }, { transform: 'none', opacity: 1 }];
    return dlg.animate(back ? k.reverse() : k, { duration: back ? 320 : 600, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  function openMap() {
    if (!dlg.showModal) { window.open(root.querySelector('.ct-mpill').href, '_blank'); return; }
    dlg.showModal(); if (!blocked && !dlg.querySelector('iframe') && navigator.onLine !== false) $('ct-dmap').appendChild(frame());
    if (!reduce) flip(false);
  }
  function closeMap() { if (reduce) { dlg.close(); return; } flip(true).onfinish = function () { dlg.close(); }; }
  [].forEach.call(root.querySelectorAll('[data-map-open]'), function (b) { b.addEventListener('click', function () { opener = root.querySelector('.ct-fs'); openMap(); }); });
  $('ct-dx').addEventListener('click', closeMap);
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeMap(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeMap(); });
  dlg.addEventListener('close', function () { if (opener) opener.focus(); });
  $('ct-copy').addEventListener('click', function () { var b = this; copy($('ct-addr').textContent, function () { getSelection().selectAllChildren($('ct-addr')); }); b.textContent = 'คัดลอกแล้ว'; setTimeout(function () { b.textContent = 'คัดลอกที่อยู่'; }, 1800); });
  [].forEach.call(root.querySelectorAll('[data-copy]'), function (a) {
    a.addEventListener('click', function (e) { if (!matchMedia('(pointer:fine)').matches || !navigator.clipboard) return; e.preventDefault(); copy(a.dataset.copy, function () { location.href = a.href; }); });
  });

  /* ---------- custom selects ---------- */
  var I = function (d) { return '<svg class="ct-ic" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; };
  var OPT = {
    topic: [
      ['office', 'Office for Rent', '<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/>'], ['meeting', 'Meeting Room', '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>'],
      ['cowork', 'Cowork', '<rect x="3.5" y="8" width="17" height="11" rx="2"/><path d="M9 8V5h6v3M3.500 13h17"/>'], ['facilities', 'Facilities', '<path d="M12 4l2.400 5 5.600.700-4.100 3.800 1.100 5.500L12 16.300 7 19l1.100-5.500L4 9.700 9.600 9z"/>'],
      ['twin', 'Digital Twin', '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z"/><path d="M4 7.500l8 4.500 8-4.500M12 12v9"/>'], ['partner', 'Partner', '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 19c.500-3 2.500-5 5-5s4 1.500 4 1.500S13.500 14 16 14s4.500 2 5 5"/>'],
      ['intern', 'ฝึกงาน', '<path d="M12 5L2.500 9.500 12 14l9.500-4.500z"/><path d="M6.500 11.500V16c1.500 1.500 3.500 2 5.500 2s4-.500 5.500-2v-4.500"/>'], ['other', 'อื่น ๆ', '<path d="M6 12h0M12 12h0M18 12h0"/>']],
    slot: [['morning', 'ช่วงเช้า 09:00–12:00', '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>'], ['afternoon', 'ช่วงบ่าย 13:00–17:00', '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>']]
  };
  var label = function (n) { return OPT[n].filter(function (o) { return o[0] === F[n].value; })[0][1]; };
  var openN = '';
  function setVal(n, t, empty) { var v = $('cv-' + n); v.textContent = t; v.classList.toggle('empty', !!empty); v.classList.remove('in'); if (!reduce) { void v.offsetWidth; v.classList.add('in'); } }
  function close(focus) { if (!openN) return; var n = openN; openN = ''; $('cp-' + n).hidden = true; fw(n).classList.remove('open'); var b = $('c-' + n); b.setAttribute('aria-expanded', 'false'); b.removeAttribute('aria-activedescendant'); if (focus) b.focus(); }
  function open(n) { close(); openN = n; $('cp-' + n).hidden = false; fw(n).classList.add('open'); $('c-' + n).setAttribute('aria-expanded', 'true'); }
  function cur(n, i) { var it = $('cp-' + n).children; [].forEach.call(it, function (x, k) { x.classList.toggle('cur', k === i); }); if (it[i]) { it[i].scrollIntoView({ block: 'nearest' }); $('c-' + n).setAttribute('aria-activedescendant', it[i].id); } $('cp-' + n).dataset.i = i; }
  function choose(n, i) { F[n].value = OPT[n][i][0]; setVal(n, OPT[n][i][1]); close(true); if (n === 'topic') topicHint(true); }
  Object.keys(OPT).forEach(function (n) {
    var b = $('c-' + n), pop = $('cp-' + n); pop.setAttribute('role', 'listbox'); pop.setAttribute('aria-labelledby', 'cl-' + n); b.setAttribute('role', 'combobox'); b.setAttribute('aria-controls', pop.id);
    var show = function () {
      pop.innerHTML = OPT[n].map(function (o, k) { return '<div role="option" id="co-' + n + k + '" aria-selected="' + (F[n].value === o[0]) + '" style="--o:' + k + '">' + I(o[2]) + '<span>' + o[1] + '</span></div>'; }).join('');
      open(n); cur(n, OPT[n].map(function (o) { return o[0]; }).indexOf(F[n].value));
    };
    b.addEventListener('click', function () { openN === n ? close() : show(); });
    b.addEventListener('keydown', function (e) {
      var i = +pop.dataset.i || 0, L = OPT[n].length;
      if (openN !== n) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(); } return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur(n, (i + (e.key === 'ArrowDown' ? 1 : -1) + L) % L); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); cur(n, e.key === 'Home' ? 0 : L - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(n, i); }
      else if (e.key === 'Tab') close();
    });
    pop.addEventListener('click', function (e) { var o = e.target.closest('[role=option]'); if (o) choose(n, [].indexOf.call(pop.children, o)); });
  });
  document.addEventListener('pointerdown', function (e) { if (openN && !fw(openN).contains(e.target)) close(); if (!conf.hidden && !e.target.closest('.ct-rwrap')) askReset(false); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (openN) close(true); else if (!conf.hidden) { askReset(false); $('ct-reset').focus(); } });
  function topicHint(pulse) {
    var visit = /office|meeting|cowork/.test(F.topic.value); $('ch-date').textContent = visit ? '' : 'ไม่บังคับ';
    if (visit && pulse && !reduce) ['date', 'slot'].forEach(function (n) { var w = fw(n); w.classList.remove('sug'); void w.offsetWidth; w.classList.add('sug'); });
  }

  /* ---------- Thai date picker ---------- */
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var MAX = new Date(today.getFullYear(), today.getMonth() + 6, today.getDate()), view, pd = function (n) { return (n < 10 ? '0' : '') + n; };
  var iso = function (d) { return d.getFullYear() + '-' + pd(d.getMonth() + 1) + '-' + pd(d.getDate()); };
  var parse = function (s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); };
  var thai = function (d) { return IV.WD[d.getDay()] + ' ' + d.getDate() + ' ' + IV.MO[d.getMonth()] + ' ' + (d.getFullYear() + 543); };
  var dp = $('cp-date'); dp.setAttribute('role', 'dialog'); dp.setAttribute('aria-label', 'เลือกวันที่');
  function arrow(d) { return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function cal(months) {
    var y = view.getFullYear(), m = view.getMonth(), h = '<div class="bk-calhd"><button type="button" class="bk-cnav" data-m="-1" aria-label="เดือนก่อนหน้า"' + (view <= today ? ' disabled' : '') + '>' + arrow('M10 3L5 8l5 5') + '</button><button type="button" class="bk-calt" data-mm aria-expanded="' + !!months + '">' + IV.MONTHS[m] + ' ' + (y + 543) + arrow('M4 6l4 4 4-4') + '</button><button type="button" class="bk-cnav" data-m="1" aria-label="เดือนถัดไป"' + (new Date(y, m + 1, 1) > MAX ? ' disabled' : '') + '>' + arrow('M6 3l5 5-5 5') + '</button></div>';
    h += '<div class="bk-calwd" aria-hidden="true">' + ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><div class="bk-calgrid">';
    for (var k = 0; k < new Date(y, m, 1).getDay(); k++) h += '<span></span>';
    for (var d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) { var t = new Date(y, m, d); h += '<button type="button" class="bk-calday' + (+t === +today ? ' today' : '') + '" data-d="' + iso(t) + '"' + (t < today || t > MAX ? ' disabled' : '') + ' aria-pressed="' + (F.date.value === iso(t)) + '" aria-label="' + thai(t) + '">' + d + '</button>'; }
    h += '</div>' + (F.date.value ? '<button type="button" class="ct-clr" data-clr>ล้างวันที่</button>' : '');
    if (months) { h += '<div class="bk-mpop"><p class="bk-my">เลือกเดือน</p><div class="bk-mgrid">'; for (var q = new Date(today.getFullYear(), today.getMonth(), 1); q <= MAX; q = new Date(q.getFullYear(), q.getMonth() + 1, 1)) h += '<button type="button" class="bk-mo" data-v="' + iso(q) + '"' + (+q === +view ? ' aria-current="true"' : '') + '><b>' + IV.MO[q.getMonth()] + '</b><small>' + (q.getFullYear() + 543) + '</small></button>'; h += '</div></div>'; }
    dp.innerHTML = h;
  }
  function focusDay() { var b = dp.querySelector('[aria-pressed="true"]') || dp.querySelector('.bk-calday:not(:disabled)'); if (b) b.focus({ preventScroll: true }); }
  $('c-date').addEventListener('click', function () { if (openN === 'date') { close(); return; } var d = F.date.value ? parse(F.date.value) : today; view = new Date(d.getFullYear(), d.getMonth(), 1); cal(); open('date'); focusDay(); });
  dp.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) { return; }
    if (b.dataset.m) { view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.m, 1); cal(); (dp.querySelector('[data-m="' + b.dataset.m + '"]:not(:disabled)') || dp.querySelector('[data-mm]')).focus(); }
    else if (b.dataset.mm !== undefined) { cal(!dp.querySelector('.bk-mpop')); var c = dp.querySelector('.bk-mo[aria-current]') || dp.querySelector('[data-mm]'); c.focus(); }
    else if (b.dataset.v) { view = parse(b.dataset.v); cal(); focusDay(); }
    else if (b.dataset.clr !== undefined) { F.date.value = ''; setVal('date', 'เลือกวันที่', true); close(true); }
    else if (b.dataset.d) { F.date.value = b.dataset.d; setVal('date', thai(parse(b.dataset.d))); close(true); }
  });
  dp.addEventListener('keydown', function (e) {
    var a = document.activeElement, k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!k || !a.dataset.d) return; e.preventDefault();
    var d = parse(a.dataset.d); d.setDate(d.getDate() + k); if (d < today || d > MAX) return;
    if (d.getMonth() !== view.getMonth()) { view = new Date(d.getFullYear(), d.getMonth(), 1); cal(); }
    dp.querySelector('[data-d="' + iso(d) + '"]').focus();
  });

  /* ---------- validation ---------- */
  var digits = function (v) { return v.replace(/\D/g, ''); };
  function mask(v) { var d = digits(v), a = /^0[689]/.test(d) ? 3 : 2; d = d.slice(0, a === 3 ? 10 : 9); return d.length > a + 3 ? d.slice(0, a) + '-' + d.slice(a, a + 3) + '-' + d.slice(a + 3) : d.length > a ? d.slice(0, a) + '-' + d.slice(a) : d; }
  var RULE = {
    name: function (v) { return v ? '' : 'กรุณากรอกชื่อ-นามสกุล'; },
    phone: function (v, all) { return v ? (/^0\d{8,9}$/.test(digits(v)) ? '' : 'รูปแบบเบอร์โทรไม่ถูกต้อง (เช่น 081-234-5678)') : (all && !F.email.value.trim() ? 'กรุณากรอกเบอร์โทรหรืออีเมลอย่างน้อย 1 ช่องทาง' : ''); },
    email: function (v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'รูปแบบอีเมลไม่ถูกต้อง'; }
  };
  function shake(w) { if (reduce) return; w.classList.remove('shk'); void w.offsetWidth; w.classList.add('shk'); }
  function check(n, all) { var v = F[n].value.trim(), m = RULE[n](v, all), w = fw(n); $('ce-' + n).textContent = m; F[n].setAttribute('aria-invalid', m ? 'true' : 'false'); w.classList.toggle('bad', !!m); w.classList.toggle('ok', !m && !!v); if (m && all) shake(w); return !m; }
  function ready() { return Object.keys(RULE).every(function (n) { return !RULE[n](F[n].value.trim(), true); }) && F.consent.checked; }
  var was = false;
  function upd() { var r = ready(); send.setAttribute('aria-disabled', r ? 'false' : 'true'); if (r && !was) { send.classList.remove('awake'); void send.offsetWidth; send.classList.add('awake'); } was = r; }
  Object.keys(RULE).forEach(function (n) {
    F[n].addEventListener('input', function () {
      if (n === 'phone') { var m = mask(F.phone.value); if (m !== F.phone.value) F.phone.value = m; }
      var w = fw(n); if (w.classList.contains('bad')) check(n); else w.classList.toggle('ok', !!F[n].value.trim() && !RULE[n](F[n].value.trim()));
      if (n === 'email' && F.email.value.trim() && !F.phone.value) check('phone'); upd();
    });
    F[n].addEventListener('blur', function () { if (F[n].value.trim()) check(n); });
  });
  F.consent.addEventListener('change', function () { if (F.consent.checked) { $('ce-consent').textContent = ''; fw('consent').classList.remove('bad'); } upd(); });
  var msg = F.message;
  function size() { var n = msg.value.length, c = $('ct-cnt'); c.textContent = n + '/500'; c.classList.toggle('amber', n >= 450 && n < 500); c.classList.toggle('red', n >= 500); msg.style.height = 'auto'; msg.style.height = Math.max(130, msg.scrollHeight) + 'px'; }
  msg.addEventListener('input', size);

  /* ---------- send ---------- */
  function fly() {
    if (reduce) return; var r = send.querySelector('.ct-plane').getBoundingClientRect(), x = r.left + 13, y = r.top + 13, w = Math.min(innerWidth - x - 20, 420), up = Math.min(y - 20, 420);
    var d = 'M' + x + ' ' + y + 'q' + w * .7 + ' ' + -up * .1 + ' ' + w + ' ' + -up, s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'ct-fly');
    s.innerHTML = '<path class="t" d="' + d + '"/><g><path fill="#2E3330" transform="translate(-13 -13) rotate(12 13 13)" d="M21.500 2.500L2.500 10.300l6.300 2.600L18 6l-7 8v6.500l3.300-4.300 4 1.700z"/></g>'; root.appendChild(s);
    var p = s.firstChild, g = s.lastChild, L = p.getTotalLength(), t0 = performance.now();
    p.animate([{ opacity: 0 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: 900 });
    (function st(t) { var k = Math.max(0, Math.min(1, (t - t0) / 600)), q = p.getPointAtLength(L * k * k); g.setAttribute('transform', 'translate(' + q.x + ' ' + q.y + ')'); g.style.opacity = 1 - Math.pow(k, 4); if (k < 1) requestAnimationFrame(st); else setTimeout(function () { s.remove(); }, 320); })(t0);
  }
  function banner(t) { var b = $('ct-banner'); b.hidden = !t; b.textContent = t; }
  var lastSent = 0;
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (send.classList.contains('busy')) return; banner('');
    var bad = Object.keys(RULE).filter(function (n) { return !check(n, true); });
    if (!F.consent.checked) { $('ce-consent').textContent = 'กรุณายินยอมก่อนส่งข้อความ'; fw('consent').classList.add('bad'); shake(fw('consent')); bad.push('consent'); }
    if (bad.length) { var el = F[bad[0]]; el.focus({ preventScroll: true }); scrollTo({ top: fw(bad[0]).getBoundingClientRect().top + scrollY - 160, behavior: reduce ? 'auto' : 'smooth' }); return; }
    if (Date.now() - lastSent < 15000 && lastSent) { banner('เพิ่งส่งข้อความไป กรุณารอสักครู่แล้วลองอีกครั้ง'); return; }
    var data = IV.values(form), spam = !!data.website; delete data.website; data.consent = 'yes'; data.topicLabel = label('topic'); data.slotLabel = label('slot');
    send.classList.add('busy'); fly();
    Promise.all([spam ? { id: 'IV' } : IV.submit('contact', data), new Promise(function (r) { setTimeout(r, reduce ? 0 : 900); })]).then(function (a) {
      if (a[0].failed) { send.classList.remove('busy'); banner('ส่งไม่สำเร็จ ลองอีกครั้ง หรือโทร 094-750-0500'); return; }
      lastSent = Date.now(); send.classList.add('okd'); setTimeout(function () { finish(a[0]); }, reduce ? 0 : 700);
    });
  });
  function finish(r) {
    $('ct-ref').textContent = r.id;
    var rows = [['สนใจเรื่อง', label('topic')]]; if (F.date.value) rows.push(['วันที่', thai(parse(F.date.value))], ['ช่วงเวลา', label('slot')]);
    $('ct-sum').innerHTML = rows.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + IV.esc(x[1]) + '</dd>'; }).join('');
    $('ct-formbox').hidden = true; var d = $('ct-done'); d.hidden = false; d.classList.add('play'); d.focus({ preventScroll: true });
    var y = d.getBoundingClientRect().top + scrollY - 130; if (y < scrollY) scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    send.classList.remove('busy', 'okd'); var b = $('ct-burst'); b.innerHTML = ''; if (reduce) return;
    for (var k = 0; k < 10; k++) { var a = k / 10 * 6.28, l = document.createElement('i'); l.style.cssText = '--tx:' + Math.round(Math.cos(a) * 110) + 'px;--ty:' + Math.round(Math.sin(a) * 90 - 50) + 'px;--r:' + k * 40 + 'deg;--c:' + ['#BCD732', '#A3BF1E', '#D4E86A'][k % 3] + ';--dl:.3s'; b.appendChild(l); }
  }
  function clear() {
    form.reset(); F.topic.value = 'office'; F.slot.value = 'morning'; F.date.value = '';
    setVal('topic', label('topic')); setVal('slot', label('slot')); setVal('date', 'เลือกวันที่', true);
    [].forEach.call(form.querySelectorAll('.ok,.bad'), function (w) { w.classList.remove('ok', 'bad'); }); [].forEach.call(form.querySelectorAll('.ct-err'), function (x) { x.textContent = ''; });
    banner(''); size(); topicHint(); upd();
  }
  $('ct-again').addEventListener('click', function () { clear(); $('ct-done').hidden = true; $('ct-formbox').hidden = false; F.name.focus(); });
  var conf = $('ct-conf'), rb = $('ct-reset');
  function askReset(on) { conf.hidden = !on; rb.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on) conf.querySelector('[data-no]').focus(); }
  function dirty() { return ['name', 'phone', 'email', 'date', 'message'].some(function (n) { return F[n].value; }) || F.consent.checked || F.topic.value !== 'office' || F.slot.value !== 'morning'; }
  rb.addEventListener('click', function () { if (!conf.hidden) askReset(false); else if (dirty()) askReset(true); });
  conf.addEventListener('click', function (e) {
    if (e.target.closest('[data-no]')) { askReset(false); rb.focus(); }
    if (e.target.closest('[data-yes]')) { askReset(false); rb.classList.remove('spin'); void rb.offsetWidth; rb.classList.add('spin'); form.classList.add('clr'); setTimeout(function () { clear(); form.classList.remove('clr'); F.name.focus(); }, reduce ? 0 : 220); }
  });

  /* ---------- start ---------- */
  var q = IV.params.get('topic');
  if (q && OPT.topic.some(function (o) { return o[0] === q; })) { F.topic.value = q; $('cv-topic').textContent = label('topic'); root.classList.add('form-first'); }
  topicHint(); upd(); if (!reduce) root.classList.add('bk-in');
})();
