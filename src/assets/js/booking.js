/* Booking — 3-step wizard for meeting rooms and office viewings (state kept in the URL) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var root = $('bk'); if (!root) return;
  var WD = IV.WD, MO = IV.MO, MONTHS = IV.MONTHS;
  var WDF = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = function () { return window.matchMedia('(max-width:640px)').matches; };

  /* ---------- data ---------- */
  var TOOLS = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M20.5 4.6a6 6 0 0 0-6.8 8.1L5 21.4a2.4 2.4 0 0 0 3.4 3.4l8.7-8.7a6 6 0 0 0 8.1-6.8l-3.6 3.6-3.1-.6-.6-3.1z"/></svg>';
  var ROOMS = [
    { id: 'S', name: 'Meeting S', seats: 6, first: 150, next: 100 }, { id: 'M', name: 'Meeting M', seats: 12, first: 300, next: 200 },
    { id: 'L', name: 'Meeting L', seats: 18, first: 450, next: 300 }, { id: 'XL', name: 'Meeting XL', seats: 24, first: 600, next: 400 },
    { id: 'Workshop', name: 'Workshop', seats: 24, badge: TOOLS }
  ];
  var SIZES = [
    { id: 'S', name: 'Office S', dim: '2.5 × 3.7 เมตร', cap: '2–4 คน', price: 3500, img: 'assets/img/office-size/s-1.jpg' },
    { id: 'M', name: 'Office M', dim: '3.7 × 3.7 เมตร', cap: '4–6 คน', price: 5000, img: 'assets/img/office-size/m-1.jpg' },
    { id: 'L', name: 'Office L', dim: '5 × 3.7 เมตร', cap: '6–8 คน', price: 7000, img: 'assets/img/office-size/l-1.jpg' },
    { id: 'XL', name: 'Office XL', dim: '6.2 × 3.7 เมตร', cap: '8–10 คน', price: 10000, img: 'assets/img/office-size/xl-1.jpg' },
    { id: 'ยังไม่แน่ใจ', name: 'ยังไม่แน่ใจ', unsure: true }
  ];
  var TIMES = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
  var BOOKED = {}; /* filled from an availability service when one exists: { 'YYYY-MM-DD': ['10:00', …] } */
  var RATE = 150;

  var today = new Date(); today.setHours(0, 0, 0, 0);
  var MAXD = new Date(today.getFullYear(), today.getMonth() + 6, today.getDate());
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var isoOf = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  function mkDay(d) {
    var off = Math.round((d - today) / 864e5);
    return { date: d, off: off, iso: isoOf(d), wd: off === 0 ? 'วันนี้' : WD[d.getDay()], we: d.getDay() % 6 === 0,
      num: d.getDate(), mon: MO[d.getMonth()],
      short: WD[d.getDay()] + ' ' + d.getDate() + ' ' + MO[d.getMonth()],
      full: WD[d.getDay()] + ' ' + d.getDate() + ' ' + MO[d.getMonth()] + ' ' + (d.getFullYear() + 543),
      aria: WDF[d.getDay()] + 'ที่ ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + (off === 0 ? ' (วันนี้)' : '') };
  }
  var DAYS = []; for (var i = 0; i < 14; i++) DAYS.push(mkDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)));
  function dayFromIso(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]); return d >= today && d <= MAXD ? mkDay(d) : null;
  }
  var addH = function (t) { var h = +t.split(':')[0] + 1; return pad(h) + ':00'; };
  var fmt = function (n) { return n.toLocaleString('en-US'); };

  /* ---------- state (from the URL) ---------- */
  var p = IV.params;
  var S = { tab: 'meeting', step: 1, item: '', pick: null, time: '', people: '', done: false };
  function readUrl(q) {
    var t = q.get('tab') === 'visit' || q.get('unit') || q.get('size') ? 'visit' : 'meeting';
    var room = q.get('room') === 'W' ? 'Workshop' : q.get('room');
    var item = t === 'meeting' ? (ROOMS.some(function (r) { return r.id === room; }) ? room : '') : (SIZES.some(function (z) { return z.id === q.get('size'); }) ? q.get('size') : '');
    var pick = dayFromIso(q.get('date')), time = (q.get('time') || '').split(',')[0];
    if (TIMES.indexOf(time) < 0 || !pick) time = '';
    var step = +q.get('step') || 1;
    if (!q.get('step') && item && pick) step = 2;
    if (!item) step = 1; else if (step > 2 && !(pick && time)) step = 2;
    return { tab: t, step: Math.min(3, Math.max(1, step)), item: item, pick: pick, time: time, people: q.get('people') || '', done: false };
  }
  S = readUrl(p);
  var space = p.get('space') || '', unit = p.get('unit') || '';
  function writeUrl(push) {
    var q = new URLSearchParams();
    q.set('tab', S.tab);
    if (S.item) q.set(S.tab === 'meeting' ? 'room' : 'size', S.item);
    if (S.pick) q.set('date', S.pick.iso);
    if (S.time) q.set('time', S.time);
    if (S.step > 1) q.set('step', S.step);
    if (space) q.set('space', space); if (unit) q.set('unit', unit);
    try { history[push ? 'pushState' : 'replaceState']({ bk: 1 }, '', '?' + q.toString()); } catch (e) { /* preview frames may refuse */ }
  }
  window.addEventListener('popstate', function () {
    var n = readUrl(new URLSearchParams(location.search)), dir = n.step < S.step ? -1 : 1, tabChanged = n.tab !== S.tab;
    S = n; S.done = false; render({ dir: tabChanged ? 0 : dir, tab: tabChanged });
  });

  /* ---------- elements ---------- */
  var card = $('bk-card'), stage = $('bk-stage'), stepsEl = $('bk-steps'), opts = $('bk-opts'), daysEl = $('bk-days'), timesEl = $('bk-times');
  var other = $('bk-other'), obar = $('bk-obar'), calGrid = $('bk-calgrid'), next = $('bk-next'), back = $('bk-back');
  var form = $('bk-form'), pickChip = $('bk-pick'), live = $('bk-live'), toast = $('bk-toast');
  var panes = { 1: $('p1'), 2: $('p2'), 3: $('p3'), 4: $('p4') };
  var shown = 1;

  /* ---------- tabs ---------- */
  var tabs = [].slice.call(root.querySelectorAll('.bk-tab')), tabInd = root.querySelector('.bk-tab-ind');
  function placeTab() {
    var b = tabs.filter(function (t) { return t.dataset.tab === S.tab; })[0]; if (!b) return;
    var r = b.getBoundingClientRect(), pr = b.parentNode.getBoundingClientRect();
    tabInd.style.width = r.width + 'px'; tabInd.style.translate = (r.left - pr.left) + 'px 0';
  }
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.tab === S.tab && !S.done) return;
      var dir = b.dataset.tab === 'visit' ? 1 : -1;
      S = { tab: b.dataset.tab, step: 1, item: '', pick: null, time: '', people: '', done: false };
      writeUrl(true); render({ tab: dir });
    });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var o = tabs[(tabs.indexOf(b) + 1) % 2]; o.focus(); o.click();
    });
  });

  /* ---------- stepper ---------- */
  var stepInd = document.createElement('span'); stepInd.className = 'bk-step-ind'; stepInd.setAttribute('aria-hidden', 'true');
  var CHK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.5l2.6 2.5L12 5.5"/></svg>';
  var CHEV = '<svg class="bk-cv" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>';
  function labels() { return S.tab === 'meeting' ? ['เลือกห้อง', 'วัน / เวลา', 'ยืนยัน'] : ['เลือกขนาดออฟฟิศ', 'วัน / เวลา', 'ยืนยัน']; }
  var prevStep = 0;
  function buildSteps(pop) {
    var L = labels(), cur = S.done ? 4 : S.step;
    stepsEl.innerHTML = '';
    stepsEl.appendChild(stepInd);
    L.forEach(function (l, k) {
      var n = k + 1, li = document.createElement('li');
      li.className = n < cur ? 'done' : (n === cur ? 'cur' : '');
      if (n < cur && n >= prevStep && prevStep) li.className += ' flip';
      li.style.setProperty('--s', k);
      if (n === cur) li.setAttribute('aria-current', 'step');
      li.innerHTML = '<span class="bk-sn"><b>' + n + '</b>' + CHK + '</span><span>' + l + '</span>';
      if (n < cur && !S.done) { li.tabIndex = 0; li.setAttribute('role', 'button'); li.setAttribute('aria-label', 'กลับไปขั้นตอน ' + l); li.addEventListener('click', function () { go(n); }); li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(n); } }); }
      stepsEl.appendChild(li);
      if (k < 2) { var c = document.createElement('span'); c.innerHTML = CHEV; var sv = c.firstChild; if (n < cur) sv.classList.add('on'); stepsEl.appendChild(sv); }
    });
    var curLi = stepsEl.querySelector('li.cur');
    if (curLi) { stepInd.style.opacity = '1'; requestAnimationFrame(function () { stepInd.style.width = curLi.offsetWidth + 'px'; stepInd.style.translate = curLi.offsetLeft + 'px 0'; }); }
    else stepInd.style.opacity = '0';
    if (pop && !reduce) { stepsEl.classList.remove('pop'); void stepsEl.offsetWidth; stepsEl.classList.add('pop'); }
    $('bk-mstep-n').textContent = Math.min(cur, 3) + '/3';
    $('bk-mstep-t').textContent = S.done ? 'ส่งคำขอแล้ว' : L[cur - 1];
    $('bk-mbar').style.width = (S.done ? 100 : cur / 3 * 100) + '%';
    prevStep = cur;
  }

  /* ---------- step 1 ---------- */
  function buildOpts(pop) {
    var M = S.tab === 'meeting', list = M ? ROOMS : SIZES;
    $('p1-h').textContent = M ? 'เลือกห้องประชุม' : 'เลือกขนาดออฟฟิศ';
    $('p1-foot').innerHTML = M ? 'ห้องประชุมเริ่มต้น ' + RATE + ' บาท / ชั่วโมง (ชั่วโมงแรก) · รูปแต่ละห้องเร็วๆ นี้' : 'ราคาเช่าเริ่มต้นต่อเดือน · ทีมงานจะยืนยันยูนิตที่ว่างอีกครั้ง';
    opts.innerHTML = list.map(function (o, k) {
      var sel = S.item === o.id;
      if (o.unsure) return '<button type="button" class="bk-opt bk-opt-unsure" role="radio" data-id="' + IV.esc(o.id) + '" aria-checked="' + sel + '" style="--c:' + k + '"><span class="bk-chk">' + CHK.replace(' aria-hidden="true"', '') + '</span><b>ยังไม่แน่ใจ</b><span style="font-size:14px;color:var(--body)">ให้ทีมงานช่วยแนะนำขนาด</span></button>';
      var ph = M ? '<em>รูปจริงเร็วๆ นี้</em>' : '<img src="' + o.img + '" alt="" loading="lazy">';
      var info = M ? '<span>รองรับได้ ' + o.seats + ' คน</span><span class="bk-op">' + (o.first ? o.first + ' บาท ชม.แรก · ถัดไป ' + o.next : 'สอบถามราคา') + '</span>'
                   : '<span>' + o.dim + ' · ' + o.cap + '</span><span class="bk-op">' + fmt(o.price) + ' บาท / เดือน</span>';
      var lab = M ? o.name + ' รองรับได้ ' + o.seats + ' คน' : o.name + ' ' + o.dim + ' ' + fmt(o.price) + ' บาทต่อเดือน';
      return '<button type="button" class="bk-opt" role="radio" data-id="' + o.id + '" aria-checked="' + sel + '" aria-label="' + lab + '" style="--c:' + k + '"><span class="bk-chk">' + CHK + '</span><span class="bk-oph">' + ph + '<span class="bk-obadge">' + (o.badge || o.id) + '</span></span><span class="bk-ob"><b>' + o.name + '</b>' + info + '</span></button>';
    }).join('');
    roving(opts, '.bk-opt');
    var ctx = $('bk-ctx');
    ctx.hidden = !(M ? space : unit);
    ctx.textContent = M ? (space ? 'พื้นที่ที่สนใจ: ' + space : '') : (unit ? 'ยูนิตที่สนใจ: ' + unit + ' (จาก Digital Twin)' : '');
    if (pop && !reduce) { opts.classList.remove('pop'); void opts.offsetWidth; opts.classList.add('pop'); }
  }
  opts.addEventListener('click', function (e) {
    var b = e.target.closest('.bk-opt'); if (!b) return;
    ripple(b, e); S.item = b.dataset.id; writeUrl(false); syncRadios(opts, '.bk-opt', function (x) { return x.dataset.id === S.item; }); updateActions();
  });

  /* ---------- step 2 ---------- */
  function buildDays(pop) {
    daysEl.innerHTML = DAYS.map(function (d, k) {
      return '<button type="button" class="bk-day' + (d.we ? ' we' : '') + '" role="radio" data-iso="' + d.iso + '" aria-checked="false" aria-label="' + d.aria + '" style="--c:' + k + '"><span class="bk-chk">' + CHK + '</span><span class="wd">' + d.wd + '</span><span class="d">' + d.num + '</span><span class="m">' + d.mon + '</span></button>';
    }).join('');
    syncDays(); roving(daysEl, '.bk-day');
    if (pop && !reduce) { daysEl.classList.remove('pop'); void daysEl.offsetWidth; daysEl.classList.add('pop'); }
  }
  function syncDays() {
    syncRadios(daysEl, '.bk-day', function (x) { return !!S.pick && x.dataset.iso === S.pick.iso; });
    var far = !!S.pick && S.pick.off >= 14;
    other.classList.toggle('sel', far); obar.setAttribute('aria-pressed', far ? 'true' : 'false');
    $('bk-ot').textContent = far ? S.pick.full + ' (เลือกจากปฏิทิน)' : 'เลือกวันอื่น';
    if (S.pick && mobile()) {
      var b = daysEl.querySelector('[aria-checked="true"]');
      if (b) daysEl.scrollTo({ left: b.offsetLeft - daysEl.clientWidth / 2 + b.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  function slotState(t) {
    if (!S.pick) return '';
    if ((BOOKED[S.pick.iso] || []).indexOf(t) > -1) return 'booked';
    if (S.pick.off === 0) { var n = new Date(), h = +t.split(':')[0]; if (h <= n.getHours()) return 'past'; }
    return '';
  }
  var loadT;
  function buildTimes(load) {
    clearTimeout(loadT);
    var draw = function () {
      timesEl.innerHTML = TIMES.map(function (t, k) {
        var st = slotState(t), dis = !!st;
        return '<button type="button" class="bk-time' + (st ? ' ' + st : '') + '" role="radio" data-time="' + t + '" aria-checked="' + (S.time === t) + '"' + (dis ? ' aria-disabled="true"' : '') +
          ' aria-label="' + t + '–' + addH(t) + (st === 'booked' ? ' ถูกจองแล้ว' : st === 'past' ? ' ผ่านไปแล้ว' : '') + '"' + (st === 'booked' ? ' title="ถูกจองแล้ว"' : '') + ' style="--c:' + k + '"><span>' + t + '</span><span class="bk-tok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.5l2.6 2.5L12 5.5"/></svg></span></button>';
      }).join('');
      roving(timesEl, '.bk-time');
      var free = !S.pick || TIMES.some(function (t) { return !slotState(t); });
      $('bk-full').hidden = free;
      timesEl.classList.remove('loading');
      if (load && !reduce) { timesEl.classList.remove('enter'); void timesEl.offsetWidth; timesEl.classList.add('enter'); }
      fitStage();
    };
    if (load && !reduce) { timesEl.classList.add('loading'); loadT = setTimeout(draw, 380); } else draw();
  }
  daysEl.addEventListener('click', function (e) {
    var b = e.target.closest('.bk-day'); if (!b || b.getAttribute('aria-disabled') === 'true') return;
    ripple(b, e); setPick(dayFromIso(b.dataset.iso));
  });
  function setPick(d) {
    S.pick = d; if (S.time && slotState(S.time)) S.time = '';
    writeUrl(false); syncDays(); buildTimes(true); updateActions();
  }
  timesEl.addEventListener('click', function (e) {
    var b = e.target.closest('.bk-time'); if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true') { if (!reduce) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } if (b.classList.contains('booked')) showToast('ถูกจองแล้ว'); return; }
    if (!S.pick) { flash('h-day'); return; }
    ripple(b, e); S.time = b.dataset.time; writeUrl(false);
    syncRadios(timesEl, '.bk-time', function (x) { return x.dataset.time === S.time; }); updateActions();
  });

  /* month calendar (expands in place; bottom sheet on phones) */
  var view = new Date(today.getFullYear(), today.getMonth(), 1);
  function renderCal() {
    var y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(), h = '';
    $('bk-calt-t').textContent = MONTHS[m] + ' ' + (y + 543);
    for (var k = 0; k < first; k++) h += '<span></span>';
    for (var dd = 1; dd <= n; dd++) {
      var dt = new Date(y, m, dd), off = dt < today || dt > MAXD, iso = isoOf(dt);
      h += '<button type="button" class="bk-calday' + (+dt === +today ? ' today' : '') + '" data-iso="' + iso + '"' + (off ? ' disabled' : '') + ' aria-pressed="' + (!!S.pick && S.pick.iso === iso) + '" aria-label="' + mkDay(dt).aria + ' ' + (y + 543) + '">' + dd + '</button>';
    }
    calGrid.innerHTML = h;
    $('cal-prev').disabled = y === today.getFullYear() && m === today.getMonth();
    $('cal-next').disabled = new Date(y, m + 1, 1) > MAXD;
  }
  /* month picker popup: jump straight to any month in range */
  var mpop = $('bk-mpop'), calt = $('bk-calt'), calBox = $('bk-cal');
  function openMonths(on) {
    calBox.classList.toggle('mp', on); mpop.hidden = !on; calt.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (!on) return;
    var h = '<p class="bk-my">เลือกเดือน</p><div class="bk-mgrid">';
    for (var d = new Date(today.getFullYear(), today.getMonth(), 1); d <= MAXD; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
      var y = d.getFullYear(), m = d.getMonth();
      var cur = y === view.getFullYear() && m === view.getMonth(), has = S.pick && S.pick.date.getFullYear() === y && S.pick.date.getMonth() === m;
      h += '<button type="button" class="bk-mo' + (has ? ' has' : '') + '" data-y="' + y + '" data-m="' + m + '"' + (cur ? ' aria-current="true"' : '') + ' aria-label="' + MONTHS[m] + ' ' + (y + 543) + (has ? ' (มีวันที่เลือกไว้)' : '') + '"><b>' + MO[m] + '</b><small>' + (y + 543) + '</small></button>';
    }
    h += '</div>';
    mpop.innerHTML = h;
    var f = mpop.querySelector('[aria-current="true"]') || mpop.querySelector('.bk-mo:not(:disabled)'); if (f) f.focus();
  }
  calt.addEventListener('click', function () { openMonths(mpop.hidden); });
  calBox.addEventListener('click', function (e) { if (!mpop.hidden && !e.target.closest('#bk-mpop, #bk-calt')) openMonths(false); });
  mpop.addEventListener('click', function (e) {
    var b = e.target.closest('.bk-mo'); if (!b || b.disabled) return;
    view = new Date(+b.dataset.y, +b.dataset.m, 1); openMonths(false); renderCal();
    var d = calGrid.querySelector('.bk-calday:not(:disabled)'); if (d) d.focus();
  });
  mpop.addEventListener('keydown', function (e) {
    var k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }[e.key];
    if (e.key === 'Escape') { e.stopPropagation(); openMonths(false); calt.focus(); return; }
    if (!k) return;
    var all = [].slice.call(mpop.querySelectorAll('.bk-mo')), i = all.indexOf(document.activeElement); if (i < 0) return;
    var t = all[i + k]; if (t && !t.disabled) { e.preventDefault(); t.focus(); }
  });
  function openCal(on) {
    if (!on) openMonths(false);
    other.classList.toggle('open', on); obar.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) { view = S.pick ? new Date(S.pick.date.getFullYear(), S.pick.date.getMonth(), 1) : new Date(today.getFullYear(), today.getMonth(), 1); renderCal(); }
    setTimeout(fitStage, 470);
  }
  obar.addEventListener('click', function () { openCal(!other.classList.contains('open')); });
  $('bk-calx').addEventListener('click', function () { openCal(false); obar.focus(); });
  other.addEventListener('click', function (e) { if (e.target === other && other.classList.contains('open')) openCal(false); });
  $('cal-prev').addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCal(); });
  $('cal-next').addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCal(); });
  calGrid.addEventListener('click', function (e) {
    var b = e.target.closest('.bk-calday'); if (!b || b.disabled) return;
    setPick(dayFromIso(b.dataset.iso)); openCal(false); obar.focus();
  });
  calGrid.addEventListener('keydown', function (e) {
    var k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (!k) return;
    var all = [].slice.call(calGrid.querySelectorAll('.bk-calday')), i = all.indexOf(document.activeElement); if (i < 0) return;
    var t = all[i + k]; if (t && !t.disabled) { e.preventDefault(); t.focus(); }
  });
  other.addEventListener('keydown', function (e) { if (e.key === 'Escape' && other.classList.contains('open')) { openCal(false); obar.focus(); } });

  /* ---------- step 3 ---------- */
  function itemObj() { return (S.tab === 'meeting' ? ROOMS : SIZES).filter(function (o) { return o.id === S.item; })[0]; }
  function itemLabel() { var o = itemObj(); return o ? (S.tab === 'meeting' ? o.name : (o.unsure ? 'ยังไม่แน่ใจขนาด' : o.name)) : ''; }
  function priceLabel() {
    var o = itemObj(); if (!o) return '';
    return S.tab === 'meeting' ? (o.first ? o.first + ' บาท ชม.แรก · ชม.ถัดไป ' + o.next + ' บาท/ชม.' : 'สอบถามราคา') : (o.unsure ? 'ทีมงานแนะนำตามความต้องการ' : 'เริ่มต้น ' + fmt(o.price) + ' บาท / เดือน');
  }
  function summaryRows(edit) {
    var M = S.tab === 'meeting';
    var rows = [[M ? 'ห้อง' : 'ออฟฟิศ', itemLabel(), 1], ['วันที่', S.pick ? S.pick.full : '', 2], ['เวลา', S.time ? S.time + ' – ' + addH(S.time) : '', 2], ['ราคา', priceLabel(), 1]];
    return rows.map(function (r) {
      return '<dt>' + r[0] + '</dt><dd>' + IV.esc(r[1]) + '</dd>' + (edit ? '<dd class="bk-edit">' + (r[0] === 'ราคา' ? '' : '<button type="button" data-goto="' + r[2] + '">แก้ไข<span class="bk-sr"> ' + r[0] + '</span></button>') + '</dd>' : '');
    }).join('');
  }
  /* summary card (step 3) */
  var PENCIL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 2.5l3 3L6 13H3v-3z"/></svg>';
  var INFO = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 9v5M10 6.2v.1"/></svg>';
  var lastSum = {};
  function buildSummary(animate) {
    var M = S.tab === 'meeting', o = itemObj() || {}, scb = $('bk-scb');
    var cols = [
      { k: 'item', l: M ? 'ห้อง' : 'ออฟฟิศ', v: itemLabel(), g: 1 },
      { k: 'date', l: 'วันที่', v: S.pick ? S.pick.full : '', g: 2 },
      { k: 'time', l: 'เวลา', v: S.time ? S.time + ' - ' + addH(S.time) : '', g: 2 }
    ];
    var h = cols.map(function (c, k) {
      var sw = lastSum[c.k] !== undefined && lastSum[c.k] !== c.v ? ' swap' : '';
      return '<div class="bk-scc" style="--v:' + k + '"><span class="bk-scl">' + c.l + '</span><b class="bk-scv' + sw + '">' + IV.esc(c.v) + '</b>' +
        '<button type="button" class="bk-sce" data-goto="' + c.g + '">' + PENCIL + 'แก้ไข<span class="bk-sr"> ' + c.l + '</span></button></div>';
    }).join('');
    var price = M ? (o.first ? { pre: 'ชม.แรก', n: o.first, post: 'บาท · ถัดไป ' + o.next + ' บาท/ชม.' } : null) : (o.unsure ? null : { pre: 'เริ่มต้น', n: o.price || 0, post: 'บาท / เดือน' });
    h += '<div class="bk-scc bk-scc-price" style="--v:3"><span class="bk-scl">ราคา</span>' +
      (price ? '<span class="bk-scp">' + price.pre + ' <b class="bk-cntup" data-to="' + price.n + '">' + fmt(price.n) + '</b> ' + price.post + '</span>' : '<b class="bk-scv">' + (M ? 'สอบถามราคา' : 'ทีมงานแนะนำตามความต้องการ') + '</b>') +
      '<span class="bk-scn">(ทีมงานยืนยันราคาอีกครั้ง)<button type="button" aria-describedby="bk-ptip" aria-label="ข้อมูลราคา">' + INFO + '</button><span class="bk-tip" role="tooltip" id="bk-ptip">' + (M ? 'ราคาสุดท้ายขึ้นกับจำนวนชั่วโมงและอุปกรณ์เสริม' : 'ราคาสุดท้ายขึ้นกับยูนิตและระยะสัญญา') + '</span></span></div>';
    scb.innerHTML = h;
    $('bk-scline').textContent = cols.map(function (c) { return c.v; }).filter(Boolean).join(' · ');
    lastSum = { item: cols[0].v, date: cols[1].v, time: cols[2].v };
    if (animate && !reduce) {
      var n = scb.querySelector('.bk-cntup');
      if (n) { var to = +n.dataset.to, t0 = null; n.textContent = '0'; setTimeout(function () { requestAnimationFrame(function st(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3); n.textContent = fmt(Math.round(to * e)); if (k < 1) requestAnimationFrame(st); }); }, 750); }
    }
  }
  $('bk-scb').addEventListener('click', function (e) { var b = e.target.closest('[data-goto]'); if (b) go(+b.dataset.goto); });
  $('bk-sctog').addEventListener('click', function () { var on = this.getAttribute('aria-expanded') !== 'true'; this.setAttribute('aria-expanded', on); $('bk-sc').classList.toggle('open', on); });

  /* form: draft, mask, validation */
  var DKEY = 'iv-booking-draft', draftT;
  function saveDraft() {
    clearTimeout(draftT);
    draftT = setTimeout(function () {
      try { sessionStorage.setItem(DKEY, JSON.stringify({ name: form.elements.name.value, company: form.elements.company.value, phone: form.elements.phone.value, email: form.elements.email.value, line: form.elements.line.value, people: form.elements.people.value, note: form.elements.note.value })); } catch (e) { return; }
      var d = $('bk-draft'); d.textContent = 'บันทึกร่างแล้ว'; d.classList.add('on'); setTimeout(function () { d.classList.remove('on'); }, 1600);
    }, 1000);
  }
  function loadDraft() {
    var d = null; try { d = JSON.parse(sessionStorage.getItem(DKEY) || 'null'); } catch (e) { d = null; }
    if (!d) return;
    ['name', 'company', 'phone', 'email', 'line', 'people', 'note'].forEach(function (k) { if (d[k] && !form.elements[k].value) form.elements[k].value = d[k]; });
  }
  function cap() { var o = itemObj(); return S.tab === 'meeting' && o ? o.seats : 0; }
  var digits = function (v) { return (v || '').replace(/\D/g, ''); };
  function maskPhone(v) { var d = digits(v), mob = /^0[689]/.test(d), a = mob ? 3 : 2; d = d.slice(0, mob ? 10 : 9); return d.length > a + 3 ? d.slice(0, a) + '-' + d.slice(a, a + 3) + '-' + d.slice(a + 3) : d.length > a ? d.slice(0, a) + '-' + d.slice(a) : d; }
  var TYPO = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.con': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'yahooo.com': 'yahoo.com', 'yaho.com': 'yahoo.com', 'outlok.com': 'outlook.com', 'outlook.co': 'outlook.com', 'icloud.co': 'icloud.com' };
  var RULES = {
    name: function (v) { return v ? '' : 'กรุณากรอกชื่อ-นามสกุล'; },
    phone: function (v) { var d = digits(v); return !v ? 'กรุณากรอกเบอร์โทร' : (/^0\d{8,9}$/.test(d) ? '' : 'รูปแบบเบอร์โทรไม่ถูกต้อง (เช่น 081-234-5678)'); },
    email: function (v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'รูปแบบอีเมลไม่ถูกต้อง'; },
    people: function (v) { return !v || (+v >= 1 && +v <= 200) ? '' : 'กรุณาระบุ 1–200 คน'; }
  };
  function fw(n) { return form.querySelector('[data-f="' + n + '"]'); }
  function checkField(n, shake) {
    var el = form.elements[n], w = fw(n), v = el.value.trim(), msg = RULES[n](v), err = $('e-' + n);
    var was = w.classList.contains('bad');
    err.className = 'bk-ferr'; err.textContent = msg; el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    w.classList.toggle('bad', !!msg); w.classList.toggle('ok', !msg && !!v);
    if (msg && shake && !reduce) { w.classList.remove('shk'); void w.offsetWidth; w.classList.add('shk'); }
    if (!msg && n === 'email' && v) { var dom = v.split('@')[1], fix = dom && TYPO[dom.toLowerCase()]; if (fix) { err.className = 'bk-ferr hint'; err.innerHTML = 'หมายถึง <button type="button" data-fix="' + IV.esc(v.split('@')[0] + '@' + fix) + '">@' + fix + '</button> ใช่ไหม?'; } }
    if (!msg && n === 'people') capHint();
    if (was !== !!msg) updateActions();
    return !msg;
  }
  function capHint() {
    var c = cap(), v = +form.elements.people.value || 0, w = fw('people'), err = $('e-people');
    if (!c || v <= c) { w.classList.remove('warn'); if (err.classList.contains('hint')) { err.textContent = ''; err.className = 'bk-ferr'; } return; }
    var sug = ROOMS.filter(function (r) { return r.seats >= v; })[0];
    w.classList.add('warn'); err.className = 'bk-ferr hint';
    err.innerHTML = 'เกินความจุห้อง (' + c + ' คน)' + (sug ? ' แนะนำ ' + sug.name + ' (' + sug.seats + ' คน) — <button type="button" data-room="' + sug.id + '">เปลี่ยนห้อง</button>' : ' กรุณาติดต่อทีมงานสำหรับกลุ่มใหญ่');
  }
  form.addEventListener('click', function (e) {
    var f = e.target.closest('[data-fix]'); if (f) { form.elements.email.value = f.dataset.fix; checkField('email', false); saveDraft(); return; }
    var r = e.target.closest('[data-room]'); if (r) { S.item = r.dataset.room; go(1); return; }
    var st = e.target.closest('.bk-stp button'); if (st) {
      var el = form.elements.people, v = Math.max(1, Math.min(200, (+el.value || 0) + +st.dataset.d));
      el.value = v; if (!reduce) { el.classList.remove('roll'); void el.offsetWidth; el.classList.add('roll'); }
      checkField('people', false); capHint(); saveDraft();
    }
  });
  var phone = form.elements.phone;
  phone.addEventListener('input', function () {
    var raw = phone.value, m = maskPhone(raw);
    if (/[^\d\-\s]/.test(raw) && !reduce) { var w = fw('phone'); w.classList.remove('shk'); void w.offsetWidth; w.classList.add('shk'); setTimeout(function () { w.classList.remove('shk'); }, 320); }
    if (m !== raw) phone.value = m;
  });
  Object.keys(RULES).forEach(function (n) {
    var el = form.elements[n];
    el.addEventListener('blur', function () { if (el.value.trim() || fw(n).classList.contains('bad')) checkField(n, false); });
    el.addEventListener('input', function () {
      var v = el.value.trim();
      if (fw(n).classList.contains('bad') || ((n === 'name' || n === 'phone') && !RULES[n](v))) checkField(n, false);
      else if (n !== 'email') { fw(n).classList.toggle('ok', !!v && !RULES[n](v)); }
      if (n === 'people') capHint();
      saveDraft(); updateActions();
    });
  });
  ['company', 'line'].forEach(function (n) { form.elements[n].addEventListener('input', function () { fw(n).classList.toggle('ok', !!form.elements[n].value.trim()); saveDraft(); }); });
  var note = form.elements.note;
  function noteSize() {
    var c = $('c-note'), n = note.value.length; c.textContent = n + '/500'; c.classList.toggle('amber', n >= 450 && n < 500); c.classList.toggle('red', n >= 500);
    var min = mobile() ? 150 : 180; note.style.height = 'auto'; note.style.height = Math.max(min, note.scrollHeight + 2) + 'px';
  }
  note.addEventListener('input', function () { noteSize(); saveDraft(); });
  var consent = $('f-consent');
  consent.addEventListener('change', function () { if (consent.checked) { $('e-consent').textContent = ''; consent.closest('.bk-consent2').classList.remove('bad'); } updateActions(); });
  function reqOk() { return !RULES.name(form.elements.name.value.trim()) && !RULES.phone(form.elements.phone.value.trim()) && consent.checked; }
  function validForm() {
    var bad = [], names = { name: 'ชื่อ-นามสกุล', phone: 'เบอร์โทร', email: 'Email', people: 'จำนวนผู้เข้าร่วม' }, first = null;
    Object.keys(RULES).forEach(function (n) { if (!checkField(n, true)) { bad.push(names[n]); if (!first) first = form.elements[n]; } });
    var cw = consent.closest('.bk-consent2');
    if (!consent.checked) {
      $('e-consent').textContent = 'กรุณายินยอมก่อนส่งคำขอ'; cw.classList.add('bad');
      if (!reduce) { cw.classList.remove('shk'); void cw.offsetWidth; cw.classList.add('shk'); }
      bad.push('การยินยอม'); if (!first) first = consent;
    }
    var sum = $('bk-errsum'); sum.hidden = !bad.length; sum.textContent = bad.length ? 'กรุณาตรวจสอบ: ' + bad.join(', ') : '';
    if (first) {
      var y = first.closest('.bk-fw, .bk-consent2').getBoundingClientRect().top + scrollY - 160;
      scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); setTimeout(function () { first.focus({ preventScroll: true }); }, reduce ? 0 : 350);
    }
    return !first;
  }
  function buildForm(pop) {
    var M = S.tab === 'meeting';
    $('p3-h').textContent = M ? 'ยืนยันการจอง' : 'ยืนยันการนัดดูออฟฟิศ';
    $('p3-s').textContent = M ? 'กรุณากรอกข้อมูลเพื่อยืนยันการจองห้องประชุม' : 'กรุณากรอกข้อมูลเพื่อยืนยันการนัดดูออฟฟิศ';
    $('f-people-l').textContent = M ? 'จำนวนผู้เข้าร่วม' : 'จำนวนคนที่จะมาดู';
    var c = cap(); form.elements.people.max = c ? 200 : 200;
    loadDraft();
    if (S.people && !form.elements.people.value) form.elements.people.value = S.people;
    if (!form.elements.note.value) form.elements.note.value = M ? (space ? 'สนใจพื้นที่: ' + space : '') : (unit ? 'ยูนิตที่สนใจ: ' + unit : '');
    ['name', 'company', 'phone', 'email', 'line', 'people'].forEach(function (n) { var v = form.elements[n].value.trim(); fw(n).classList.toggle('ok', !!v && !(RULES[n] && RULES[n](v))); });
    capHint(); noteSize();
    [].forEach.call(form.querySelectorAll('.bk-fw'), function (f, k) { f.style.setProperty('--r', Math.floor(k / 2) * 2 + (k % 2)); });
    buildSummary(pop);
    $('bk-errsum').hidden = true;
    var p3 = panes[3];
    if (pop && !reduce) { p3.classList.remove('go'); void p3.offsetWidth; p3.classList.add('go'); }
  }

  /* ---------- actions ---------- */
  function ready() { return S.step === 1 ? !!S.item : S.step === 2 ? !!(S.pick && S.time) : reqOk(); }
  var wasReady = null;
  function updateActions() {
    var M = S.tab === 'meeting', r = ready();
    back.hidden = S.step === 1;
    $('bk-actions').classList.toggle('gone', S.done);
    $('bk-nl').textContent = S.step === 1 ? 'ถัดไป : เลือกวัน / เวลา' : S.step === 2 ? 'ถัดไป : ยืนยัน' : (M ? 'ยืนยันการจอง' : 'ยืนยันการนัดดู');
    next.classList.toggle('confirm', S.step === 3 && !S.done);
    if (S.step === 3 && r) $('bk-errsum').hidden = true;
    next.setAttribute('aria-disabled', r ? 'false' : 'true');
    if (r && wasReady === false && !reduce) { next.classList.remove('awake'); void next.offsetWidth; next.classList.add('awake'); }
    wasReady = r;
    var showPick = !S.done && S.step === 2 && S.pick && S.time;
    pickChip.hidden = !showPick;
    if (showPick) $('bk-pick-t').textContent = S.pick.short + ' · ' + S.time + ' – ' + addH(S.time) + ' · ' + itemLabel();
    $('bk-twin').href = 'digital-twin.html?filter=' + (M ? 'meeting' : 'office');
    var how = [].slice.call($('bk-how-list').children), at = S.done ? 3 : (S.step === 3 ? 1 : 0);
    how.forEach(function (li, k) { li.classList.toggle('fin', S.done || k < at); li.classList.toggle('now', !S.done && k === at); });
  }
  next.addEventListener('click', function () {
    if (next.classList.contains('busy')) return;
    if (!ready()) {
      if (S.step === 1) flash('p1-h', true); else if (S.step === 2) flash(!S.pick ? 'h-day' : 'h-time'); else validForm();
      return;
    }
    if (S.step < 3) go(S.step + 1); else submit();
  });
  back.addEventListener('click', function () { go(Math.max(1, S.step - 1)); });
  function flash(id, inner) {
    var h = $(id); if (inner) h = h.closest('.bk-bh');
    h.classList.remove('flash'); void h.offsetWidth; h.classList.add('flash');
    var y = h.getBoundingClientRect().top + scrollY - 140; if (Math.abs(y - scrollY) > 60) scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }

  function submit() {
    if (!validForm()) return;
    var M = S.tab === 'meeting', data = IV.values(form);
    data.consent = 'yes'; data.date = S.pick.iso; data.time = S.time + '-' + addH(S.time);
    if (M) { data.room = S.item; if (space) data.space = space; } else { data.size = S.item; if (unit) data.unit = unit; }
    next.classList.add('busy');
    var t0 = Date.now();
    IV.submit(M ? 'booking-meeting' : 'booking-visit', data).then(function (r) {
      setTimeout(function () {
        if (reduce) return finish(r);
        next.classList.add('shrink');
        setTimeout(function () { next.classList.add('okd'); setTimeout(function () { finish(r); }, 550); }, 420);
      }, Math.max(0, 700 - (Date.now() - t0)));
    });
  }
  function finish(r) {
    var M = S.tab === 'meeting';
    S.done = true; S.ref = r && r.id ? String(r.id) : '';
    $('done-title').textContent = M ? 'ส่งคำขอจองแล้ว' : 'ส่งคำขอนัดดูออฟฟิศแล้ว';
    $('done-text').textContent = M ? 'ทีม IV ได้รับแจ้งทาง LINE และ Email แล้ว และจะยืนยันการจองกลับทางเบอร์โทรหรืออีเมลที่ให้ไว้' : 'ทีม IV ได้รับแจ้งทาง LINE และ Email แล้ว และจะติดต่อกลับเพื่อยืนยันเวลานัด';
    $('done-sum').innerHTML = summaryRows(false);
    $('done-twin').href = 'digital-twin.html?filter=' + (M ? 'meeting' : 'office');
    try { sessionStorage.removeItem(DKEY); } catch (e) { /* ignore */ }
    calLinks();
    next.className = 'bk-next';
    render({ dir: 1 });
    var p4 = panes[4]; p4.classList.remove('play'); void p4.offsetWidth; p4.classList.add('play');
    scramble($('done-ref'), S.ref || '—'); burst();
    p4.focus({ preventScroll: true });
    var y = card.getBoundingClientRect().top + scrollY - 120; if (y < scrollY) scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  function calLinks() {
    var d = S.pick.iso.replace(/-/g, ''), st = S.time.replace(':', '') + '00', en = addH(S.time).replace(':', '') + '00';
    var title = (S.tab === 'meeting' ? 'จอง ' + itemLabel() : 'นัดดูออฟฟิศ ' + itemLabel()) + ' (รอยืนยัน) — Innovative Village';
    var loc = 'Innovative Village, 58/4 หมู่ 7 ถ.สมโภชเชียงใหม่ 700 ปี ต.ป่าแดด อ.เมือง จ.เชียงใหม่ 50100';
    var det = 'คำขอหมายเลข ' + (S.ref || '-') + ' · ทีม IV จะยืนยันกลับอีกครั้ง · โทร 094-750-0500';
    $('add-g').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + d + 'T' + st + '/' + d + 'T' + en + '&ctz=Asia/Bangkok&location=' + encodeURIComponent(loc) + '&details=' + encodeURIComponent(det);
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Innovative Village//Booking//TH', 'BEGIN:VEVENT', 'UID:' + (S.ref || Date.now()) + '@innovativevillage.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z', 'DTSTART;TZID=Asia/Bangkok:' + d + 'T' + st, 'DTEND;TZID=Asia/Bangkok:' + d + 'T' + en,
      'SUMMARY:' + title, 'LOCATION:' + loc.replace(/,/g, '\\,'), 'DESCRIPTION:' + det, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    $('add-i').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  }
  function scramble(el, text) {
    if (reduce) { el.textContent = text; return; }
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789', t0 = performance.now();
    (function step(t) {
      var k = Math.min(1, (t - t0) / 400), n = Math.floor(text.length * k);
      el.textContent = text.slice(0, n) + text.slice(n).replace(/[^\s-]/g, function () { return chars[Math.floor(Math.random() * chars.length)]; });
      if (k < 1) requestAnimationFrame(step); else el.textContent = text;
    })(t0);
  }
  function burst() {
    var b = $('bk-burst'); b.innerHTML = ''; if (reduce) return;
    var cols = ['#BCD732', '#A3BF1E', '#D4E86A', '#8CA622'];
    for (var k = 0; k < 12; k++) {
      var a = (k / 12) * Math.PI * 2 + Math.random() * .4, dist = 70 + Math.random() * 60, l = document.createElement('i');
      l.style.cssText = '--tx:' + Math.round(Math.cos(a) * dist) + 'px;--ty:' + Math.round(Math.sin(a) * dist - 50) + 'px;--r:' + Math.round(Math.random() * 360 - 180) + 'deg;--c:' + cols[k % 4] + ';--dl:' + (.25 + Math.random() * .15).toFixed(2) + 's';
      b.appendChild(l);
    }
  }
  $('bk-again').addEventListener('click', function () {
    var t = S.tab; form.reset(); [].forEach.call(form.querySelectorAll('.bk-fw'), function (f) { f.classList.remove('ok', 'bad', 'warn'); });
    S = { tab: t, step: 1, item: '', pick: null, time: '', people: '', done: false }; writeUrl(true); render({ dir: -1 });
  });

  /* ---------- step change ---------- */
  function go(n) { var dir = n < S.step ? -1 : 1; S.step = n; writeUrl(true); render({ dir: dir, focus: true }); }
  var animating = false;
  function fitStage() {
    var pane = panes[shown]; if (!pane || !animating) return;
    stage.style.height = pane.offsetHeight + 'px';
  }
  function render(o) {
    o = o || {};
    var want = S.done ? 4 : S.step, M = S.tab === 'meeting';
    tabs.forEach(function (b) { var on = b.dataset.tab === S.tab; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
    card.setAttribute('aria-labelledby', 'tab-' + S.tab);
    placeTab();
    buildSteps(!!o.tab || o.first);
    if (want === 1) buildOpts(!!o.tab || o.first || shown !== 1);
    if (want === 2) { buildDays(shown !== 2 || o.first); buildTimes(false); }
    if (want === 3) buildForm(shown !== 3);
    updateActions();
    if (o.tab) { card.classList.remove('tab-r', 'tab-l'); void card.offsetWidth; if (!reduce) card.classList.add(o.tab > 0 ? 'tab-r' : 'tab-l'); }
    var from = panes[shown], to = panes[want];
    var startH = stage.offsetHeight;
    if (from !== to) {
      if (o.dir && !o.tab && !reduce && !o.first) {
        animating = true; stage.style.height = startH + 'px';
        from.classList.add(o.dir > 0 ? 'out-l' : 'out-r');
        var f = from; shown = want;
        setTimeout(function () {
          f.hidden = true; f.classList.remove('out-l', 'out-r');
          to.hidden = false; to.classList.remove('in-r', 'in-l'); void to.offsetWidth; to.classList.add(o.dir > 0 ? 'in-r' : 'in-l');
          fitStage();
          setTimeout(function () { to.classList.remove('in-r', 'in-l'); animating = false; stage.style.height = 'auto'; }, 470);
          afterShow(o);
        }, 240);
      } else {
        from.hidden = true; to.hidden = false; shown = want; animating = false; stage.style.height = 'auto'; afterShow(o);
      }
    } else if (!animating) { stage.style.height = 'auto'; }
    live.textContent = S.done ? 'ส่งคำขอเรียบร้อย' : 'ขั้นตอนที่ ' + S.step + ' จาก 3: ' + (S.step === 1 ? (M ? 'เลือกห้อง' : 'เลือกขนาดออฟฟิศ') : S.step === 2 ? 'เลือกวันและเวลา' : (M ? 'ยืนยันการจอง' : 'ยืนยันการนัดดูออฟฟิศ'));
  }
  function afterShow(o) {
    if (o.focus && !S.done) {
      var h = shown === 3 ? form.elements.name : panes[shown].querySelector('.bk-bh');
      if (h) { if (shown === 3 && !reduce) setTimeout(function () { h.focus({ preventScroll: true }); }, 1100); else h.focus({ preventScroll: true }); }
      var y = card.getBoundingClientRect().top + scrollY - 110; if (y < scrollY) scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  /* ---------- helpers ---------- */
  function syncRadios(group, sel, fn) {
    var items = [].slice.call(group.querySelectorAll(sel)), any = false;
    items.forEach(function (x) { var on = fn(x); x.setAttribute('aria-checked', on ? 'true' : 'false'); if (on) any = true; x.tabIndex = on ? 0 : -1; });
    if (!any) { var f = items.filter(function (x) { return x.getAttribute('aria-disabled') !== 'true'; })[0]; if (f) f.tabIndex = 0; }
  }
  function roving(group, sel) {
    if (group.dataset.rov) { syncRadios(group, sel, function (x) { return x.getAttribute('aria-checked') === 'true'; }); return; }
    group.dataset.rov = '1';
    group.addEventListener('keydown', function (e) {
      var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return;
      var items = [].slice.call(group.querySelectorAll(sel)).filter(function (x) { return x.getAttribute('aria-disabled') !== 'true'; });
      var i = items.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); var t = items[(i + k + items.length) % items.length]; t.focus(); t.click();
    });
    syncRadios(group, sel, function (x) { return x.getAttribute('aria-checked') === 'true'; });
  }
  function ripple(el, e) {
    if (reduce) return;
    var r = el.getBoundingClientRect(), x = e.clientX ? e.clientX - r.left : r.width / 2, y = e.clientY ? e.clientY - r.top : r.height / 2;
    var s = document.createElement('span'); s.className = 'bk-rip'; s.style.setProperty('--x', x + 'px'); s.style.setProperty('--y', y + 'px');
    el.insertBefore(s, el.firstChild); setTimeout(function () { s.remove(); }, 400);
  }
  var toastT;
  function showToast(t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('on'); }, 1600); }
  [].forEach.call(root.querySelectorAll('[data-copy]'), function (a) {
    a.addEventListener('click', function (e) {
      if (!window.matchMedia('(pointer:fine)').matches || !navigator.clipboard) return;
      e.preventDefault();
      navigator.clipboard.writeText(a.dataset.copy).then(function () { showToast('คัดลอกแล้ว: ' + a.dataset.copy); }, function () { location.href = a.href; });
    });
  });
  /* sidebar cards: always open on wide screens, accordions on phones */
  var details = [].slice.call(root.querySelectorAll('.bk-scard'));
  details.forEach(function (d) { d.querySelector('summary').addEventListener('click', function (e) { if (!mobile()) e.preventDefault(); }); });
  var wasMobile = null;
  function sideMode() { var m = mobile(); if (m !== wasMobile) { details.forEach(function (d) { d.open = !m; }); wasMobile = m; } placeTab(); buildSteps(false); fitStage(); }
  window.addEventListener('resize', sideMode);

  /* ---------- start ---------- */
  Object.keys(panes).forEach(function (k) { panes[k].hidden = +k !== (S.done ? 4 : S.step); });
  shown = S.step;
  writeUrl(false);
  render({ first: true });
  sideMode();
  if (!reduce) root.classList.add('bk-in');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeTab(); buildSteps(false); });
})();
