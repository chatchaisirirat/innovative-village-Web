/* Booking — meeting room booking + office visit request */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var WD = IV.WD, MO = IV.MO;
  var ROOMS = ['S', 'M', 'L', 'XL', 'Workshop'];
  var SIZES = ['S', 'M', 'L', 'XL', 'ยังไม่แน่ใจ'];
  var TIMES = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

  var p = IV.params;
  function fresh() { return { step: 1, room: '', pick: null, time: '', size: '', done: false, ref: '' }; }
  var s = fresh();
  s.tab = p.get('tab') === 'visit' || p.get('unit') || p.get('size') ? 'visit' : 'meeting';
  var qRoom = p.get('room') === 'W' ? 'Workshop' : p.get('room');
  if (ROOMS.indexOf(qRoom) > -1) s.room = qRoom;
  if (SIZES.indexOf(p.get('size')) > -1) s.size = p.get('size');
  var space = p.get('space') || '';
  var unit = p.get('unit') || '';

  /* 14 days from today in a 7 × 2 strip; any later date (up to 6 months) from the month calendar */
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var MAXD = new Date(today.getFullYear(), today.getMonth() + 6, today.getDate());
  function mkDay(d) {
    var off = Math.round((d - today) / 864e5);
    return {
      date: d, off: off,
      wd: off === 0 ? 'วันนี้' : WD[d.getDay()],
      num: d.getDate(), mon: MO[d.getMonth()],
      aria: (off === 0 ? 'วันนี้ ' : '') + WD[d.getDay()] + ' ' + d.getDate() + ' ' + MO[d.getMonth()],
      full: WD[d.getDay()] + ' ' + d.getDate() + ' ' + MO[d.getMonth()] + ' ' + (d.getFullYear() + 543),
      iso: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    };
  }
  var days = [];
  for (var i = 0; i < 14; i++) days.push(mkDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)));
  var qd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.get('date') || '');
  if (qd) { var dq = new Date(+qd[1], +qd[2] - 1, +qd[3]); if (dq >= today && dq <= MAXD) s.pick = mkDay(dq); }
  var qt = (p.get('time') || '').split(',')[0];
  if (s.pick && TIMES.indexOf(qt) > -1) s.time = qt;
  if (s.tab === 'meeting' && s.room && s.pick) s.step = 2;

  function pastSlot(day, t) {
    if (!day || day.off !== 0) return false;
    var hm = t.split(':');
    var slot = new Date(today.getFullYear(), today.getMonth(), today.getDate(), +hm[0], +hm[1]);
    return slot <= new Date();
  }

  /* build pickers */
  $('rooms').innerHTML = ROOMS.map(function (n) {
    return '<button type="button" class="pick-room" data-room="' + n + '"><b>' + n + '</b><span>[—] ที่นั่ง · [—] บาท/ชม.</span></button>';
  }).join('');
  $('sizes').innerHTML = SIZES.map(function (n) {
    return '<button type="button" class="pick-size" data-size="' + IV.esc(n) + '">' + IV.esc(n) + '</button>';
  }).join('');
  $('days').innerHTML = days.map(function (d, i) {
    return '<button type="button" class="pick-day' + (d.date.getDay() % 6 === 0 ? ' is-wkend' : '') + '" data-day="' + i + '" aria-label="' + d.aria + '"><span class="wd">' + d.wd + '</span><span class="d">' + d.num + '</span><span class="m">' + d.mon + '</span></button>';
  }).join('');

  function renderTimes() {
    $('times').innerHTML = TIMES.map(function (t) {
      var past = pastSlot(s.pick, t);
      return '<button type="button" class="pick-time" data-time="' + t + '"' + (past ? ' disabled style="opacity:.35;cursor:not-allowed;text-decoration:line-through"' : '') + ' aria-pressed="' + (s.time === t) + '">' + t + '</button>';
    }).join('');
  }

  if (space) {
    $('space-note').hidden = false;
    $('space-note').textContent = 'พื้นที่ที่สนใจ: ' + space + ' — เลือกขนาดห้องที่ต้องการด้านบน แล้วระบุรายละเอียดเพิ่มเติมในหมายเหตุได้';
    $('m3-note').value = 'สนใจพื้นที่: ' + space;
  }
  if (unit) {
    $('unit-note').hidden = false;
    $('unit-note').textContent = 'ยูนิตที่สนใจ: ' + unit + ' (จาก Digital Twin)';
  }

  /* events */
  document.querySelectorAll('.tab').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.dataset.tab;
      if (t === s.tab && !s.done) return;
      var keep = s.tab === t ? {} : {};
      s = Object.assign(fresh(), { tab: t }, keep);
      render();
    });
  });
  $('rooms').addEventListener('click', function (e) { var b = e.target.closest('[data-room]'); if (b) { s.room = b.dataset.room; render(); } });
  $('sizes').addEventListener('click', function (e) { var b = e.target.closest('[data-size]'); if (b) { s.size = b.dataset.size; render(); } });
  $('days').addEventListener('click', function (e) {
    var b = e.target.closest('[data-day]'); if (!b) return;
    setPick(days[+b.dataset.day]);
  });
  function setPick(d) {
    s.pick = d;
    if (s.time && pastSlot(s.pick, s.time)) s.time = '';
    render();
  }

  /* month calendar */
  var calBtn = $('bkc-btn'), bkc = $('bkc'), calGrid = $('bkc-grid'), view = new Date(today.getFullYear(), today.getMonth(), 1);
  function renderCal() {
    var y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(), h = '';
    $('bkc-t').textContent = IV.MONTHS[m] + ' ' + (y + 543);
    for (var k = 0; k < first; k++) h += '<span class="bkc-pad"></span>';
    for (var dd = 1; dd <= n; dd++) {
      var dt = new Date(y, m, dd), off = dt < today || dt > MAXD, iso = mkDay(dt).iso;
      h += '<button type="button" class="bkc-day' + (+dt === +today ? ' is-today' : '') + '" data-iso="' + iso + '"' + (off ? ' disabled' : '') +
        ' aria-pressed="' + (s.pick && s.pick.iso === iso ? 'true' : 'false') + '" aria-label="' + WD[dt.getDay()] + ' ' + dd + ' ' + IV.MONTHS[m] + ' ' + (y + 543) + (+dt === +today ? ' (วันนี้)' : '') + '">' + dd + '</button>';
    }
    calGrid.innerHTML = h;
    $('cal-prev').disabled = y === today.getFullYear() && m === today.getMonth();
    $('cal-next').disabled = new Date(y, m + 1, 1) > MAXD;
  }
  function openCal(on) {
    bkc.hidden = !on; calBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) { if (s.pick) view = new Date(s.pick.date.getFullYear(), s.pick.date.getMonth(), 1); renderCal(); }
  }
  calBtn.addEventListener('click', function () { openCal(bkc.hidden); });
  $('cal-prev').addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCal(); });
  $('cal-next').addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCal(); });
  calGrid.addEventListener('click', function (e) {
    var b = e.target.closest('.bkc-day'); if (!b || b.disabled) return;
    var q = b.dataset.iso.split('-'); setPick(mkDay(new Date(+q[0], +q[1] - 1, +q[2])));
    openCal(false); calBtn.focus();
  });
  calGrid.addEventListener('keydown', function (e) {
    var k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key]; if (!k) return;
    var all = [].slice.call(calGrid.querySelectorAll('.bkc-day:not(:disabled)')), cur = document.activeElement;
    var idx = [].indexOf.call(calGrid.querySelectorAll('.bkc-day'), cur); if (idx < 0) return;
    var t = calGrid.querySelectorAll('.bkc-day')[idx + k]; if (t && !t.disabled) { e.preventDefault(); t.focus(); }
  });
  bkc.addEventListener('keydown', function (e) { if (e.key === 'Escape') { openCal(false); calBtn.focus(); } });
  $('times').addEventListener('click', function (e) { var b = e.target.closest('[data-time]'); if (b && !b.disabled) { s.time = b.dataset.time; render(); } });

  $('m1-next').addEventListener('click', function () { if (s.room) go(2); });
  $('v1-next').addEventListener('click', function () { if (IV.validate($('v1-form'))) go(2); });
  $('when-next').addEventListener('click', function () {
    if (!s.pick || !s.time) return;
    if (s.tab === 'meeting') go(3); else submitVisit();
  });
  document.querySelectorAll('[data-back]').forEach(function (b) {
    b.addEventListener('click', function () { go(Math.max(1, s.step - 1)); });
  });
  $('m3-submit').addEventListener('click', function () {
    if (!IV.validate($('m3-form'))) return;
    var data = IV.values($('m3-form'));
    data.room = s.room; data.date = s.pick.iso; data.time = s.time; if (space) data.space = space;
    busy($('m3-submit'), true);
    IV.submit('booking-meeting', data).then(function (r) { busy($('m3-submit'), false); s.ref = r.id; s.done = true; render(true); });
  });
  $('reset').addEventListener('click', function () { var t = s.tab; s = fresh(); s.tab = t; render(); });

  function submitVisit() {
    var data = IV.values($('v1-form'));
    data.size = s.size; data.date = s.pick.iso; data.time = s.time; if (unit) data.unit = unit;
    busy($('when-next'), true);
    IV.submit('booking-visit', data).then(function (r) { busy($('when-next'), false); s.ref = r.id; s.step = 3; s.done = true; render(true); });
  }
  function busy(btn, on) { btn.disabled = on; btn.dataset.label = btn.dataset.label || btn.textContent; btn.textContent = on ? 'กำลังส่ง…' : btn.dataset.label; if (!on) delete btn.dataset.label; }

  function go(step) {
    s.step = step;
    render(true);
  }

  function render(focus) {
    var M = s.tab === 'meeting';
    document.querySelectorAll('.tab').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === s.tab ? 'true' : 'false'); });

    /* steps */
    var labels = M ? ['เลือกห้อง', 'วัน / เวลา', 'ยืนยัน'] : ['ชื่อ / เบอร์', 'วัน / เวลา', 'ทีมติดต่อกลับ'];
    $('steps').hidden = s.done;
    $('steps').innerHTML = labels.map(function (l, i) {
      var n = i + 1, cls = n === s.step ? 'active' : (n < s.step ? 'done' : '');
      return '<li class="' + cls + '"' + (n === s.step ? ' aria-current="step"' : '') + '><span class="num">' + (n < s.step ? '✓' : n) + '</span><b>' + l + '</b></li>';
    }).join('');

    $('m1').hidden = !(M && !s.done && s.step === 1);
    $('v1').hidden = !(!M && !s.done && s.step === 1);
    $('when').hidden = !(!s.done && s.step === 2);
    $('m3').hidden = !(M && !s.done && s.step === 3);
    $('done').hidden = !s.done;

    setPressed('#rooms [data-room]', function (b) { return b.dataset.room === s.room; });
    setPressed('#sizes [data-size]', function (b) { return b.dataset.size === s.size; });
    setPressed('#days [data-day]', function (b) { return !!s.pick && days[+b.dataset.day].iso === s.pick.iso; });
    var far = !!s.pick && s.pick.off >= 14;
    calBtn.setAttribute('aria-pressed', far ? 'true' : 'false');
    $('cal-btn-t').textContent = far ? s.pick.full : 'เลือกวันอื่น';
    $('cal-btn-s').textContent = far ? 'เปลี่ยนวัน' : 'จองล่วงหน้าเกิน 14 วัน';
    if (!bkc.hidden) renderCal();
    renderTimes();

    $('m1-next').disabled = !s.room;
    var hasWhen = !!s.pick && s.time !== '';
    $('when-next').disabled = !hasWhen;
    $('when-next').textContent = M ? 'ถัดไป: ยืนยัน' : 'ส่งคำขอนัดดู';

    var dayLabel = s.pick ? s.pick.full : '';
    $('s-room').textContent = 'Meeting Room ' + s.room;
    $('s-day').textContent = dayLabel;
    $('s-time').textContent = s.time;

    if (s.done) {
      $('done-title').textContent = M ? 'ส่งคำขอจองห้องแล้ว' : 'ส่งคำขอนัดดูออฟฟิศแล้ว';
      $('done-text').textContent = M ? 'ทีม IV ได้รับแจ้งทาง LINE และ Email แล้ว และจะยืนยันการจองกลับโดยเร็ว' : 'ทีม IV ได้รับแจ้งทาง LINE และ Email แล้ว และจะติดต่อกลับเพื่อยืนยันเวลานัด';
      $('done-when').textContent = (M ? 'Meeting Room ' + s.room + ' · ' : (unit ? 'ยูนิต ' + unit + ' · ' : '')) + dayLabel + (s.time ? ' · ' + s.time : '');
      $('done-ref').textContent = s.ref ? 'หมายเลขคำขอ: ' + s.ref : '';
    }

    if (focus) {
      var target = s.done ? $('done') : $('steps');
      var top = target.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (s.done) $('done').focus({ preventScroll: true });
    }
  }
  function setPressed(sel, fn) {
    document.querySelectorAll(sel).forEach(function (b) { b.setAttribute('aria-pressed', fn(b) ? 'true' : 'false'); });
  }

  render();
})();
