/* Spaces page top: category tabs (sliding indicator, scroll spy, sticky), office reveal + count-up, mobile dots & CTA */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = document.querySelector('.st-tabs'), row = bar && bar.querySelector('.st-tabrow'), ind = row && row.querySelector('.st-ind');
  var tabs = row ? [].slice.call(row.querySelectorAll('.st-tab[href^="#"]')) : [];
  var hero = document.querySelector('.st-hero'), mcta = document.querySelector('.st-mcta');

  function place(t, instant) {
    if (!ind || !t) return;
    if (instant) { ind.style.transition = 'none'; }
    ind.style.left = t.offsetLeft + 'px'; ind.style.width = t.offsetWidth + 'px';
    if (instant) { ind.offsetWidth; ind.style.transition = ''; }
  }
  function setOn(t, center) {
    tabs.forEach(function (x) { var on = x === t; x.classList.toggle('is-on', on); if (on) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
    place(t);
    if (center && row.scrollWidth > row.clientWidth) row.scrollTo({ left: t.offsetLeft - (row.clientWidth - t.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  }
  if (row && tabs.length) {
    row.classList.add('has-ind');
    var start = tabs.filter(function (t) { return t.classList.contains('is-on'); })[0] || tabs[0];
    setTimeout(function () { place(start, true); }, reduce ? 0 : 1150);
    window.addEventListener('resize', function () { place(row.querySelector('.st-tab.is-on')); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { place(row.querySelector('.st-tab.is-on'), true); });
    var lock = 0;
    tabs.forEach(function (t) {
      t.addEventListener('click', function (e) {
        var sec = document.querySelector(t.getAttribute('href')); if (!sec) return;
        e.preventDefault(); lock = Date.now() + 1200; setOn(t, true);
        sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        history.replaceState(null, '', t.getAttribute('href'));
        sec.classList.remove('is-flash'); void sec.offsetWidth; setTimeout(function () { sec.classList.add('is-flash'); }, reduce ? 0 : 700);
        setTimeout(function () { sec.classList.remove('is-flash'); }, 2200);
      });
    });
    if ('IntersectionObserver' in window) {
      var map = {};
      tabs.forEach(function (t) { var s = document.querySelector(t.getAttribute('href')); if (s) map[s.id] = t; });
      var spy = new IntersectionObserver(function (es) {
        if (Date.now() < lock) return;
        es.forEach(function (e) { if (e.isIntersecting && map[e.target.id]) setOn(map[e.target.id], true); });
      }, { rootMargin: '-40% 0px -55% 0px' });
      Object.keys(map).forEach(function (id) { spy.observe(document.getElementById(id)); });
    }
  }
  /* sticky glass state + mobile CTA after the hero scrolls away */
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var gone = !es[0].isIntersecting;
      if (bar) bar.classList.toggle('is-stuck', gone);
      if (mcta) mcta.classList.toggle('is-show', gone);
      setTimeout(function () { place(row && row.querySelector('.st-tab.is-on')); }, 320);
    }, { rootMargin: '-140px 0px 0px 0px' }).observe(hero);
  }
  var hd = document.querySelector('.site-header');
  if (hd && bar && 'MutationObserver' in window) {
    var sync = function () { bar.classList.toggle('hd-up', hd.classList.contains('hd-hide')); };
    new MutationObserver(sync).observe(hd, { attributes: true, attributeFilter: ['class'] }); sync();
  }
  var foot = document.querySelector('footer');
  if (mcta && foot && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) mcta.classList.remove('is-show'); }).observe(foot);
  }

  /* office reveal + count-up */
  [].forEach.call(document.querySelectorAll('.st-office'), function (off) {
    var nums = [].slice.call(off.querySelectorAll('.st-num'));
    var count = function () {
      nums.forEach(function (el, i) {
        var to = +el.dataset.to, isChip = !!el.closest('.st-chip'), delay = isChip ? 850 : 1150 + (i - 1) * 110, t0 = null;
        el.textContent = '0';
        setTimeout(function () {
          requestAnimationFrame(function step(t) {
            if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3);
            el.textContent = Math.round(to * e).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(step);
          });
        }, delay);
      });
    };
    var on = function () { if (off.classList.contains('st-on')) return; off.classList.add('st-on'); if (!reduce) count(); };
    if (reduce || !('IntersectionObserver' in window)) on();
    else { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { on(); io.disconnect(); } }, { rootMargin: '0px 0px -18% 0px' }); io.observe(off); }

    var cards = off.querySelector('.st-cards'), dots = [].slice.call(off.querySelectorAll('.st-sdots span'));
    if (cards && dots.length) cards.addEventListener('scroll', function () {
      var c = cards.querySelector('.st-card'); if (!c) return;
      var n = Math.min(dots.length - 1, Math.round(cards.scrollLeft / (c.getBoundingClientRect().width + 14)));
      dots.forEach(function (d, i) { d.classList.toggle('on', i === n); });
    }, { passive: true });
  });
})();

/* Cowork section reveal */
(function () {
  'use strict';
  var sec = document.querySelector('.sc'); if (!sec) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { sec.classList.add('sc-on'); return; }
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { sec.classList.add('sc-on'); io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' });
  io.observe(sec);
})();

/* Meeting Room: reveal, count-ups, mobile size dots, sticky CTA text, booking drawer */
(function () {
  'use strict';
  var sec = document.querySelector('.sm'); if (!sec) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nums = [].slice.call(sec.querySelectorAll('.sm-n'));
  var count = function () {
    nums.forEach(function (el) {
      var to = +el.dataset.to, card = el.closest('.sm-card'), delay = card ? 1450 + (+card.style.getPropertyValue('--i') || 0) * 100 : 850, t0 = null;
      el.textContent = '0';
      setTimeout(function () {
        requestAnimationFrame(function step(t) {
          if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3);
          el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(step);
        });
      }, delay);
    });
  };
  var on = function () { if (sec.classList.contains('sm-on')) return; sec.classList.add('sm-on'); if (!reduce) count(); };
  if (reduce || !('IntersectionObserver' in window)) on();
  else { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { on(); io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' }); io.observe(sec); }

  var cards = sec.querySelector('.sm-cards'), dots = [].slice.call(sec.querySelectorAll('.sm-dots span'));
  if (cards && dots.length) cards.addEventListener('scroll', function () {
    var c = cards.querySelector('.sm-card'); if (!c) return;
    var n = Math.min(dots.length - 1, Math.round(cards.scrollLeft / (c.getBoundingClientRect().width + 16)));
    dots.forEach(function (d, i) { d.classList.toggle('on', i === n); });
  }, { passive: true });

  /* mobile sticky CTA: "จองห้องประชุม" while the meeting section is on screen */
  var cta = document.querySelector('.st-mcta');
  if (cta && 'IntersectionObserver' in window) {
    var first = cta.firstChild, txt0 = first.nodeValue, href0 = cta.getAttribute('href');
    new IntersectionObserver(function (es) {
      var inMeet = es[0].isIntersecting;
      first.nodeValue = inMeet ? 'จองห้องประชุม' : txt0;
      cta.setAttribute('href', inMeet ? 'booking.html?tab=meeting' : href0);
      cta.dataset.room = inMeet ? 'M' : '';
    }, { rootMargin: '-45% 0px -45% 0px' }).observe(sec);
  }

  /* ---------- booking drawer ---------- */
  var dw = document.getElementById('sm-dw'), dataEl = document.getElementById('sm-data');
  if (!dw || !dataEl) return;
  var rooms = JSON.parse(dataEl.textContent), OPEN = 9, CLOSE = 18, $rate = document.getElementById('sm-rate');
  var panel = dw.querySelector('.sm-dw-panel'), form = dw.querySelector('form'), date = form.elements.date;
  var slotsEl = dw.querySelector('.sm-slots'), out = form.querySelector('output'), hint = dw.querySelector('.sm-hint');
  var step = dw.querySelector('.sm-step'), sum = dw.querySelector('.sm-sum'), go = dw.querySelector('.sm-go');
  var badge = dw.querySelector('.sm-dw-badge'), title = dw.querySelector('#sm-dw-t'), capEl = dw.querySelector('.sm-dw-cap');
  var room = rooms[0], ppl = 4, lastFocus = null, total = 0;
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var fit = function (n) { for (var i = 0; i < rooms.length - 1; i++) if (rooms[i].seats >= n) return rooms[i]; return null; };

  function buildSlots() {
    var sel = {}; [].forEach.call(slotsEl.querySelectorAll('[aria-pressed=true]'), function (b) { sel[b.dataset.h] = 1; });
    slotsEl.innerHTML = '';
    var now = new Date(), isToday = date.value === today();
    for (var h = OPEN; h < CLOSE; h++) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sm-slot'; b.dataset.h = h;
      b.textContent = pad(h) + ':00–' + pad(h + 1) + ':00';
      var past = isToday && h <= now.getHours();
      b.disabled = past; b.setAttribute('aria-pressed', !past && sel[h] ? 'true' : 'false');
      if (past) b.setAttribute('aria-label', b.textContent + ' (ผ่านไปแล้ว)');
      slotsEl.appendChild(b);
    }
    update();
  }
  function hours() { return slotsEl.querySelectorAll('[aria-pressed=true]').length; }
  function update() {
    var h = hours(), n = room.first ? (h ? room.first + (h - 1) * room.next : 0) : -1;
    if (n !== total) { total = n; sum.textContent = n < 0 ? 'สอบถาม' : n.toLocaleString('en-US'); sum.classList.remove('is-roll'); void sum.offsetWidth; if (!reduce) sum.classList.add('is-roll'); }
    go.disabled = !(hours() && date.value);
  }
  function setRoom(r) {
    room = r; title.textContent = r.title;
    $rate.textContent = r.first ? 'ชั่วโมงแรก ' + r.first + ' บาท · ชั่วโมงถัดไป ' + r.next + ' บาท/ชม. · ทีมงานยืนยันราคาอีกครั้ง' : 'Workshop: ทีมงานแจ้งราคาตามรูปแบบกิจกรรม';
    total = null; update(); capEl.textContent = 'รองรับได้ ' + r.seats + ' คน · ' + r.best;
    var src = sec.querySelector('.sm-card[data-room="' + r.id + '"] .sm-badge');
    badge.innerHTML = src ? src.innerHTML : r.id; badge.className = src ? src.className + ' sm-dw-badge' : 'sm-badge sm-dw-badge';
    badge.style.animation = 'none'; void badge.offsetWidth; badge.style.animation = '';
    checkPpl(false);
  }
  function checkPpl(shake) {
    out.value = ppl; out.textContent = ppl;
    hint.innerHTML = '';
    if (ppl > room.seats) {
      var best = fit(ppl);
      if (shake && !reduce) { step.classList.remove('is-over'); void step.offsetWidth; step.classList.add('is-over'); }
      if (best) {
        hint.textContent = 'เกินความจุของห้องนี้ แนะนำห้อง ' + best.id;
        var sw = document.createElement('button'); sw.type = 'button'; sw.textContent = 'เปลี่ยนเป็น ' + best.id;
        sw.addEventListener('click', function () { setRoom(best); });
        hint.appendChild(sw);
      } else hint.textContent = 'เกินความจุห้องที่ใหญ่ที่สุด (24 คน) กรุณาติดต่อทีมงาน';
    } else {
      var s = fit(ppl);
      if (s && s.id !== room.id && room.id !== 'W') hint.textContent = 'ห้อง ' + s.id + ' ก็รองรับ ' + ppl + ' คนได้พอดี';
    }
  }
  function open(id, from) {
    lastFocus = from || document.activeElement;
    var r = rooms.filter(function (x) { return x.id === id; })[0] || rooms[0];
    ppl = Math.min(r.seats, Math.max(ppl, 1));
    if (!date.value) date.value = today();
    date.min = today();
    setRoom(r); buildSlots();
    dw.hidden = false; document.documentElement.classList.add('sm-lock');
    requestAnimationFrame(function () { requestAnimationFrame(function () { dw.classList.add('is-open'); panel.focus(); }); });
  }
  function close() {
    dw.classList.remove('is-open'); document.documentElement.classList.remove('sm-lock');
    setTimeout(function () { dw.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }, reduce ? 0 : 550);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.sm-book, .st-mcta[data-room]');
    if (!a || (a.classList.contains('st-mcta') && !a.dataset.room)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); open(a.dataset.room, a);
  });
  dw.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });
  slotsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.sm-slot'); if (!b || b.disabled) return;
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    if (!reduce) { var r = b.getBoundingClientRect(), s = document.createElement('span'); s.className = 'sm-rip'; s.style.left = (e.clientX - r.left || r.width / 2) + 'px'; s.style.top = (e.clientY - r.top || r.height / 2) + 'px'; b.appendChild(s); setTimeout(function () { s.remove(); }, 520); }
    update();
  });
  slotsEl.addEventListener('keydown', function (e) {
    var k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key]; if (!k) return;
    var all = [].slice.call(slotsEl.querySelectorAll('.sm-slot')), i = all.indexOf(document.activeElement); if (i < 0) return;
    var t = all[Math.max(0, Math.min(all.length - 1, i + k))]; if (t) { e.preventDefault(); t.focus(); }
  });
  date.addEventListener('change', buildSlots);
  step.addEventListener('click', function (e) {
    var b = e.target.closest('[data-step]'); if (!b) return;
    ppl = Math.max(1, Math.min(40, ppl + +b.dataset.step)); checkPpl(+b.dataset.step > 0);
  });
  dw.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = [].slice.call(panel.querySelectorAll('button:not([disabled]),input,[href],[tabindex]:not([tabindex="-1"])')).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    var a = f[0], z = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === panel)) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (go.disabled) return;
    var hs = [].map.call(slotsEl.querySelectorAll('[aria-pressed=true]'), function (b) { return +b.dataset.h; });
    var q = 'tab=meeting&room=' + encodeURIComponent(room.id) + '&date=' + encodeURIComponent(date.value) +
      '&time=' + encodeURIComponent(hs.map(function (h) { return pad(h) + ':00'; }).join(',')) + '&people=' + ppl;
    location.href = 'booking.html?' + q;
  });
})();
