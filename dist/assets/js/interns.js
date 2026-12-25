/* Internship application: form -> logic quiz -> send to management */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, root = $('apply'), form = $('intern-form'); if (!form) return;
  var F = form.elements, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, KEY = 'iv_intern_draft';
  var fw = function (n) { return form.querySelector('[data-f="' + n + '"]'); };
  var REQ = ['name', 'email', 'university', 'start', 'end'], ALL = REQ.concat(['major', 'portfolio']);
  var TEAMS = ['ยังไม่แน่ใจ', 'ทีม Innovative Village', 'iAgency CNX', 'Innergy Lab', 'Herbal Studio', 'CAS Cogniser Thailand', 'Recharge Health', 'CNX FinTech', 'Crenovative Content', 'Black Cat Agency', 'Minterax Studio'];

  /* ---------- dates ---------- */
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var MAX = new Date(today.getFullYear() + 2, today.getMonth(), today.getDate());
  var pd = function (n) { return (n < 10 ? '0' : '') + n; }, iso = function (d) { return d.getFullYear() + '-' + pd(d.getMonth() + 1) + '-' + pd(d.getDate()); };
  var parse = function (s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); }, plus = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  var thai = function (d) { return IV.WD[d.getDay()] + ' ' + d.getDate() + ' ' + IV.MO[d.getMonth()] + ' ' + (d.getFullYear() + 543); };

  /* ---------- validation ---------- */
  var RULE = {
    name: function (v) { return v ? '' : 'กรุณากรอกชื่อ-นามสกุล'; },
    email: function (v) { return !v ? 'กรุณากรอกอีเมล' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'รูปแบบอีเมลไม่ถูกต้อง เช่น name@email.com'; },
    university: function (v) { return v ? '' : 'กรุณากรอกชื่อมหาวิทยาลัย'; },
    start: function (v) { return !v ? 'กรุณาเลือกวันเริ่มฝึกงาน' : parse(v) < today ? 'วันเริ่มฝึกงานต้องไม่ใช่วันที่ผ่านมาแล้ว' : ''; },
    end: function (v) { return !v ? 'กรุณาเลือกวันสิ้นสุด' : F.start.value && v <= F.start.value ? 'วันสิ้นสุดต้องอยู่หลังวันเริ่มฝึกงาน' : ''; },
    major: function () { return ''; },
    portfolio: function (v) { return !v || /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(v) ? '' : 'ลิงก์ต้องขึ้นต้นด้วย https://'; }
  };
  var val = function (n) { return F[n].value.trim(); }, good = function (n) { return !!val(n) && !RULE[n](val(n)); };
  function check(n, shake) {
    var m = RULE[n](val(n)), w = fw(n), ctl = $('a-' + n); $('ae-' + n).textContent = m; w.classList.toggle('bad', !!m); w.classList.toggle('ok', good(n)); ctl.setAttribute('aria-invalid', m ? 'true' : 'false');
    if (m && shake && !reduce) { w.classList.remove('shk'); void w.offsetWidth; w.classList.add('shk'); } return !m;
  }
  function soft(n) { if (fw(n).classList.contains('bad')) check(n); else fw(n).classList.toggle('ok', good(n)); }
  function upd() {
    var k = REQ.filter(good).length, c = $('ap-cnt'), all = k === REQ.length && !RULE.portfolio(val('portfolio'));
    c.hidden = !k; c.innerHTML = 'กรอกแล้ว <b>' + k + '/' + REQ.length + '</b>'; root.querySelector('.ap-pills li').style.setProperty('--k', k / REQ.length); $('ap-next').classList.toggle('ready', all);
    var d = $('ap-dur'); if (good('start') && good('end')) { var n = Math.round((parse(F.end.value) - parse(F.start.value)) / 864e5), w = Math.round(n / 7); d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>ระยะเวลาฝึกงานประมาณ ' + (w ? w + ' สัปดาห์ (' + n + ' วัน)' : n + ' วัน'); d.hidden = false; } else d.hidden = true;
    try { sessionStorage.setItem(KEY, JSON.stringify(IV.values(form))); } catch (e) { /* storage blocked */ }
  }
  ['name', 'email', 'university', 'major', 'portfolio'].forEach(function (n) {
    F[n].addEventListener('input', function () { soft(n); upd(); });
    F[n].addEventListener('blur', function () { if (n === 'portfolio' && val(n) && !/^https?:/i.test(val(n)) && /^[\w-]+(\.[\w-]+)+/.test(val(n))) F[n].value = 'https://' + val(n); if (val(n) || F[n].dataset.t) check(n); F[n].dataset.t = 1; upd(); });
  });

  /* ---------- popovers ---------- */
  var openN = '';
  function setV(n, t, empty) { var v = $('av-' + n); v.textContent = t; v.classList.toggle('empty', !!empty); if (!reduce) { v.classList.remove('in'); void v.offsetWidth; v.classList.add('in'); } }
  function anim(n, c) { if (reduce) return; var w = fw(n); w.classList.remove(c); void w.offsetWidth; w.classList.add(c); }
  function close(focus) { if (!openN) return; var n = openN, b = $('a-' + n); openN = ''; $('ap-' + n).hidden = true; fw(n).classList.remove('open'); b.setAttribute('aria-expanded', 'false'); b.removeAttribute('aria-activedescendant'); if (focus) b.focus(); }
  function open(n) { close(); openN = n; $('ap-' + n).hidden = false; fw(n).classList.add('open'); $('a-' + n).setAttribute('aria-expanded', 'true'); if (innerWidth > 640) $('ap-' + n).scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
  document.addEventListener('pointerdown', function (e) { if (openN && !fw(openN).querySelector('.ap-rw').contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openN) close(true); });

  var tb = $('a-team'), tp = $('ap-team'), ti = 0; tp.setAttribute('role', 'listbox'); tp.setAttribute('aria-labelledby', 'al-team');
  function cur(i) { ti = i; [].forEach.call(tp.children, function (x, k) { x.classList.toggle('cur', k === i); }); tp.children[i].scrollIntoView({ block: 'nearest' }); tb.setAttribute('aria-activedescendant', tp.children[i].id); }
  function showT() { tp.innerHTML = TEAMS.map(function (t, i) { return '<div role="option" id="at-' + i + '" style="--o:' + i + '" aria-selected="' + (F.team.value === t) + '">' + IV.esc(t) + '</div>'; }).join(''); open('team'); cur(Math.max(0, TEAMS.indexOf(F.team.value))); }
  function pickT(i) { F.team.value = TEAMS[i]; setV('team', TEAMS[i]); fw('team').classList.toggle('ok', i > 0); close(true); anim('team', 'wig'); upd(); }
  tb.addEventListener('click', function () { openN === 'team' ? close() : showT(); });
  tb.addEventListener('keydown', function (e) {
    var L = TEAMS.length, k = e.key; if (openN !== 'team') { if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); showT(); } return; }
    if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); cur((ti + (k === 'ArrowDown' ? 1 : -1) + L) % L); } else if (k === 'Home' || k === 'End') { e.preventDefault(); cur(k === 'Home' ? 0 : L - 1); } else if (k === 'Enter' || k === ' ') { e.preventDefault(); pickT(ti); } else if (k === 'Tab') close();
  });
  tp.addEventListener('click', function (e) { var o = e.target.closest('[role=option]'); if (o) pickT([].indexOf.call(tp.children, o)); });

  var view;
  function ar(d) { return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  ['start', 'end'].forEach(function (n) {
    var dp = $('ap-' + n), btn = $('a-' + n); dp.setAttribute('role', 'dialog'); dp.setAttribute('aria-label', n === 'start' ? 'เลือกวันเริ่มฝึกงาน' : 'เลือกวันสิ้นสุด');
    var min = function () { return n === 'end' && good('start') ? plus(parse(F.start.value), 1) : today; };
    function cal(months) {
      var y = view.getFullYear(), m = view.getMonth(), lo = min(), h = '<div class="bk-calhd"><button type="button" class="bk-cnav" data-m="-1" aria-label="เดือนก่อนหน้า"' + (view <= lo ? ' disabled' : '') + '>' + ar('M10 3L5 8l5 5') + '</button><button type="button" class="bk-calt" data-mm aria-expanded="' + !!months + '">' + IV.MONTHS[m] + ' ' + (y + 543) + ar('M4 6l4 4 4-4') + '</button><button type="button" class="bk-cnav" data-m="1" aria-label="เดือนถัดไป"' + (new Date(y, m + 1, 1) > MAX ? ' disabled' : '') + '>' + ar('M6 3l5 5-5 5') + '</button></div><div class="bk-calwd" aria-hidden="true">' + ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><div class="bk-calgrid">';
      for (var k = 0; k < new Date(y, m, 1).getDay(); k++) h += '<span></span>';
      for (var d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) { var t = new Date(y, m, d), s = iso(t); h += '<button type="button" class="bk-calday' + (+t === +today ? ' today' : '') + (F.start.value && F.end.value && s > F.start.value && s < F.end.value ? ' mid' : '') + '" data-d="' + s + '"' + (t < lo || t > MAX ? ' disabled' : '') + ' aria-pressed="' + (F[n].value === s) + '" aria-label="' + thai(t) + '">' + d + '</button>'; }
      h += '</div>'; if (months) { h += '<div class="bk-mpop"><p class="bk-my">เลือกเดือน</p><div class="bk-mgrid">'; for (var q = new Date(lo.getFullYear(), lo.getMonth(), 1); q <= MAX; q = new Date(q.getFullYear(), q.getMonth() + 1, 1)) h += '<button type="button" class="bk-mo" data-v="' + iso(q) + '"' + (+q === +view ? ' aria-current="true"' : '') + '><b>' + IV.MO[q.getMonth()] + '</b><small>' + (q.getFullYear() + 543) + '</small></button>'; h += '</div></div>'; }
      dp.innerHTML = h;
    }
    function day() { var b = dp.querySelector('[aria-pressed="true"]') || dp.querySelector('.bk-calday:not(:disabled)'); if (b) b.focus({ preventScroll: true }); }
    btn.addEventListener('click', function () { if (openN === n) { close(); return; } var d = F[n].value ? parse(F[n].value) : min(); view = new Date(d.getFullYear(), d.getMonth(), 1); cal(); open(n); day(); });
    dp.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) { view = new Date(view.getFullYear(), view.getMonth() + +b.dataset.m, 1); cal(); (dp.querySelector('[data-m="' + b.dataset.m + '"]:not(:disabled)') || dp.querySelector('[data-mm]')).focus(); }
      else if (b.dataset.mm !== undefined) { cal(!dp.querySelector('.bk-mpop')); (dp.querySelector('.bk-mo[aria-current]') || dp.querySelector('[data-mm]')).focus({ preventScroll: true }); }
      else if (b.dataset.v) { view = parse(b.dataset.v); cal(); day(); }
      else if (b.dataset.d) { F[n].value = b.dataset.d; setV(n, thai(parse(b.dataset.d))); close(true); check(n); if (n === 'start' && F.end.value) check('end'); anim(n, 'flip'); upd(); }
    });
    dp.addEventListener('keydown', function (e) {
      var a = document.activeElement, k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!k || !a.dataset.d) return; e.preventDefault();
      var d = plus(parse(a.dataset.d), k); if (d < min() || d > MAX) return; if (d.getMonth() !== view.getMonth()) { view = new Date(d.getFullYear(), d.getMonth(), 1); cal(); } dp.querySelector('[data-d="' + iso(d) + '"]').focus();
    });
  });

  /* ---------- steps ---------- */
  var now = 1, panels = [form, $('quiz'), $('intern-done')];
  function marks(n) {
    [].forEach.call(root.querySelectorAll('.ap-list,.ap-pills'), function (ol) {
      var ind = ol.querySelector('.ap-ind'), a = ind.getBoundingClientRect(), li = ol.children[n - 1]; li.insertBefore(ind, li.firstChild);
      [].forEach.call(ol.children, function (x, i) { x.classList.toggle('on', i + 1 === n && n < 3); x.classList.toggle('ok', i + 1 < n || n === 3); if (ol.className === 'ap-pills') { if (i + 1 === n) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); } });
      ind.hidden = n === 3 && ol.className === 'ap-pills';
      var b = ind.getBoundingClientRect(); if (!reduce && a.width && b.width) ind.animate([{ transform: 'translate(' + (a.left + a.width / 2 - b.left - b.width / 2) + 'px,' + (a.top - b.top) + 'px) scaleX(' + a.width / b.width + ')' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.3,1.25,.5,1)' });
    });
  }
  function step(n, quiet) {
    if (n === now) return; var back = n < now, box = $('ap-stage'), h0 = box.offsetHeight, p = panels[n - 1]; now = n; root.classList.add('moved'); close();
    marks(n); panels.forEach(function (x) { x.hidden = x !== p; });
    if (!reduce) { var h1 = box.offsetHeight; box.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' }); p.animate([{ opacity: 0, transform: 'translateX(' + (back ? -40 : 40) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' }); }
    if (!quiet) { try { var u = new URL(location.href); u.searchParams.set('step', n); u.hash = 'apply'; history.pushState({ apply: n }, '', u); } catch (e) { /* sandboxed */ } }
    (n === 1 ? F.name : p).focus({ preventScroll: true }); var y = $('ap-card').getBoundingClientRect().top; if (y < 60 || y > innerHeight * .6) scrollTo({ top: y + scrollY - 100, behavior: reduce ? 'auto' : 'smooth' });
  }
  function valid() { return ALL.every(function (n) { return !RULE[n](val(n)); }); }
  addEventListener('popstate', function (e) { if (now === 3) return; var n = e.state && e.state.apply; step(n === 2 && valid() ? 2 : 1, true); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); close(); var bad = ALL.filter(function (n) { return !check(n, true); });
    if (bad.length) { bad.sort(function (a, b) { return fw(a).compareDocumentPosition(fw(b)) & 4 ? -1 : 1; }); $('a-' + bad[0]).focus({ preventScroll: true }); scrollTo({ top: fw(bad[0]).getBoundingClientRect().top + scrollY - 160, behavior: reduce ? 'auto' : 'smooth' }); return; }
    step(2);
  });
  $('quiz-back').addEventListener('click', function () { step(1); });
  $('quiz-submit').addEventListener('click', function () {
    var b = this; b.classList.add('busy'); $('ap-fail').textContent = '';
    IV.submit('intern', IV.values(form)).then(function (r) { b.classList.remove('busy'); if (r.failed) { $('ap-fail').textContent = 'ส่งไม่สำเร็จ ลองอีกครั้ง หรือโทร 094-750-0500'; return; } $('intern-ref').textContent = r.id; try { sessionStorage.removeItem(KEY); } catch (e) { /* storage blocked */ } step(3); });
  });

  /* ---------- start: draft, reveal ---------- */
  try {
    var d = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (d) { ['name', 'email', 'university', 'major', 'portfolio'].forEach(function (n) { F[n].value = d[n] || ''; }); ['start', 'end'].forEach(function (n) { if (d[n] && !RULE[n](d[n])) { F[n].value = d[n]; $('av-' + n).textContent = thai(parse(d[n])); $('av-' + n).classList.remove('empty'); } }); if (TEAMS.indexOf(d.team) > 0) { F.team.value = d.team; $('av-team').textContent = d.team; fw('team').classList.add('ok'); } ALL.forEach(soft); }
  } catch (e) { /* storage blocked */ }
  upd();
  if (!reduce && 'IntersectionObserver' in window) { root.classList.add('js'); var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); root.classList.add('go'); } }, { threshold: .08 }); io.observe(root); }
})();

/* Internship landing: reveal, magnetic CTA, lime wipe into the form, sticky mini CTA */
(function () {
  'use strict';
  var root = document.getElementById('intern-top'); if (!root) return;
  var go = document.getElementById('ig-go'), mini = document.getElementById('ig-mini'), form = document.getElementById('apply'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function jump() { scrollTo({ top: form.getBoundingClientRect().top + scrollY - 70, behavior: 'instant' }); try { history.replaceState(history.state, '', '#apply'); } catch (e) { /* sandboxed */ } var f = document.getElementById('a-name'); if (f && f.offsetParent) f.focus({ preventScroll: true }); }
  [go, mini].forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey) return; e.preventDefault(); if (reduce || !b.animate) { jump(); return; }
      var r = b.getBoundingClientRect(), at = ' at ' + (r.left + r.width / 2) + 'px ' + (r.top + r.height / 2) + 'px)', w = document.createElement('i'); w.className = 'ig-wipe'; document.body.appendChild(w);
      w.animate([{ clipPath: 'circle(0' + at }, { clipPath: 'circle(' + Math.hypot(innerWidth, innerHeight) + 'px' + at }], { duration: 600, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).onfinish = function () { jump(); w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { w.remove(); }; };
    });
  });
  if (!('IntersectionObserver' in window)) return;
  var seen = { go: true, form: false };
  function sync() { var on = !seen.go && !seen.form && go.getBoundingClientRect().bottom < 0 && form.getBoundingClientRect().top > 0; mini.classList.toggle('on', on); mini.tabIndex = on ? 0 : -1; mini.setAttribute('aria-hidden', on ? 'false' : 'true'); }
  new IntersectionObserver(function (e) { seen.go = e[0].isIntersecting; sync(); }).observe(go);
  new IntersectionObserver(function (e) { seen.form = e[0].isIntersecting; sync(); }, { rootMargin: '0px 0px -12% 0px' }).observe(form);
  if (reduce) return;
  root.classList.add('js');
  var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('go'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  root.querySelectorAll('[data-rv]').forEach(function (x) { io.observe(x); });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var box = go.parentNode; box.addEventListener('pointermove', function (e) { var r = box.getBoundingClientRect(); go.style.transform = 'translate(' + ((e.clientX - r.left) / r.width - .5) * 14 + 'px,' + ((e.clientY - r.top) / r.height - .5) * 10 + 'px)'; });
    box.addEventListener('pointerleave', function () { go.style.transform = ''; });
  }
})();
