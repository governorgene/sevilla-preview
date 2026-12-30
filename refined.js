/* M.I. Sevilla Resort & Events Place: the "Refined" homepage.
   Every rate, capacity and contact detail is read from shared/data.js. Nothing here sends anything. */
(function () {
  'use strict';
  window.SEVILLA_UP = 1;

  var S = window.SEVILLA, root = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  var MOTION = root.classList.contains('m') && !!window.gsap && !!window.ScrollTrigger;
  if (MOTION) { gsap.registerPlugin(ScrollTrigger); } else { root.classList.remove('m'); root.classList.add('still'); }

  var PH = 'photos/';
  var peso = S.peso;
  function num(n) { return Number(n).toLocaleString('en-PH'); }
  function hallBy(id) { return S.halls.filter(function (h) { return h.id === id; })[0] || S.halls[0]; }
  function roomBy(id) { return S.rooms.filter(function (r) { return r.id === id; })[0] || null; }
  var ARROW = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* What the visitor has chosen so far. The quick bar, the hall and villa cards and the form all read and write this. */
  var state = { type: 'rooms', hall: S.halls[0].id, room: '', stay: 'overnight', arrive: '', leave: '', guests: '2' };

  /* ---------- facts written into the page ---------- */
  var facts = {
    checkin: S.checkIn, checkout: S.checkOut,
    av: peso(S.soundAndScreen),
    cater: peso(S.catering.min) + ' to ' + peso(S.catering.max),
    phone: S.phone, email: S.email,
    'villa-sleeps': S.villa.sleeps,
    'hall-min': num(Math.min.apply(null, S.halls.map(function (h) { return h.dinner; }))),
    'hall-max': num(Math.max.apply(null, S.halls.map(function (h) { return h.rows; })))
  };
  $$('[data-f]').forEach(function (e) { if (facts[e.dataset.f] != null) e.textContent = facts[e.dataset.f]; });

  /* ---------- ticker ---------- */
  (function () {
    var words = ['Weddings', 'Debuts', 'Conferences', 'Birthdays', 'Reunions', 'Day stays', 'Overnight stays'];
    var html = words.concat(words).map(function (w) {
      return '<span>' + w + '<svg viewBox="0 0 10 10"><path d="M5 0l5 5-5 5-5-5z" fill="#C29A5B"/></svg></span>';
    }).join('');
    $('#ticker').innerHTML = html;
  })();

  /* ---------- the sliding line under a row of tabs ---------- */
  function line(group) {
    var ln = $('.tabs__line', group), b = $('[aria-pressed="true"]', group);
    if (!ln || !b) return;
    ln.style.width = b.offsetWidth + 'px';
    ln.style.transform = 'translate(' + b.offsetLeft + 'px,' + (b.offsetTop + b.offsetHeight - 2) + 'px)';
  }

  function tweenNum(el, to, quiet) {
    var from = Number(el.dataset.v);
    el.dataset.v = to;
    if (!MOTION || quiet || !isFinite(from) || from === to) { el.textContent = num(to); return; }
    var o = { v: from };
    gsap.to(o, { v: to, duration: .75, ease: 'power2.out', overwrite: true, onUpdate: function () { el.textContent = num(Math.round(o.v)); } });
  }

  /* ---------- halls ---------- */
  var hallTabs = $('#hallTabs'), stage = $('#hallStage'), hallSel = $('#q-hall');
  var hallImg = {}, hallBtn = {}, shownHall = null, zTop = 2;
  S.halls.forEach(function (h, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'tab'; b.textContent = h.name; b.dataset.hall = h.id; b.setAttribute('aria-pressed', 'false');
    hallTabs.insertBefore(b, $('.tabs__line', hallTabs)); hallBtn[h.id] = b;

    var im = document.createElement('img'), big = h.widths[h.widths.length - 1];
    im.className = 'hall__img'; im.alt = h.alt; im.width = h.w; im.height = h.h; im.decoding = 'async'; im.draggable = false;
    if (i) im.loading = 'lazy';
    if (h.widths.length > 1) {
      im.sizes = '(min-width: 1244px) 1180px, 92vw';
      im.srcset = h.widths.map(function (w) { return PH + h.photo + '-' + w + '.jpg ' + w + 'w'; }).join(', ');
    }
    im.src = PH + h.photo + '-' + big + '.jpg';
    stage.insertBefore(im, stage.firstChild); hallImg[h.id] = im;

    var o = document.createElement('option'); o.value = h.id; o.textContent = h.name; hallSel.appendChild(o);
  });

  function setHall(id, quiet) {
    var h = hallBy(id); state.hall = h.id;
    S.halls.forEach(function (x) {
      hallBtn[x.id].setAttribute('aria-pressed', String(x.id === h.id));
      hallImg[x.id].setAttribute('aria-hidden', String(x.id !== h.id));
    });
    line(hallTabs);
    $('#hallName').textContent = h.name;
    tweenNum($('#nDinner'), h.dinner, quiet); tweenNum($('#nTables'), h.tables, quiet); tweenNum($('#nRows'), h.rows, quiet);
    $('#hallRate').textContent = peso(h.rate);
    if (hallSel.value !== h.id) hallSel.value = h.id;
    if (shownHall !== h.id) {
      var im = hallImg[h.id];
      if (MOTION && !quiet && shownHall) {
        im.style.zIndex = ++zTop;
        gsap.killTweensOf(im);
        gsap.fromTo(im, { opacity: 1, clipPath: 'inset(0% 0% 0% 100%)', scale: 1.12 }, {
          clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.05, ease: 'power3.inOut',
          onComplete: function () { S.halls.forEach(function (x) { if (x.id !== state.hall) hallImg[x.id].style.opacity = 0; }); }
        });
        gsap.fromTo('#hallName', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out', overwrite: true });
      } else {
        S.halls.forEach(function (x) { hallImg[x.id].style.opacity = x.id === h.id ? 1 : 0; });
      }
      shownHall = h.id;
    }
    hint();
  }
  hallTabs.addEventListener('click', function (e) {
    var b = e.target.closest('[data-hall]'); if (b) setHall(b.dataset.hall);
  });
  hallSel.addEventListener('change', function () { setHall(hallSel.value); });

  /* ---------- rooms ----------
     Which photograph belongs to which room is still to be confirmed by the resort. */
  var ROOM = {
    standard: { where: 'In Kristel', photo: 'room-2', widths: [640, 1200], w: 640, h: 853, alt: 'A white room with a double bed and a single bed, both with dark headboards' },
    deluxe: { where: 'In Stellar', photo: 'room-5', widths: [800], w: 800, h: 1068, alt: 'A white room with two beds and a wooden bench, seen from the doorway' },
    family: { where: 'In Abelardo, Miradeth and Paul', photo: 'room-3', widths: [640, 1200], w: 640, h: 853, alt: 'A larger room with a bed, a dining table and a television' },
    dorm: { where: 'In Kristel and Rafael', photo: 'room-4', widths: [640, 1200], w: 640, h: 853, alt: 'A room with its evening lights on' },
    vip: { where: 'In Rafael Down', photo: 'room-1', widths: [640, 1200], w: 640, h: 853, alt: 'A room with two rose velvet beds under a coffered ceiling' }
  };
  var rail = $('#rail'), roomSel = $('#q-room');
  S.rooms.forEach(function (r) {
    var x = ROOM[r.id], a = document.createElement('article');
    var set = x.widths.length > 1 ? ' srcset="' + x.widths.map(function (w) { return PH + x.photo + '-' + w + '.jpg ' + w + 'w'; }).join(', ') + '" sizes="260px"' : '';
    a.className = 'room';
    a.innerHTML =
      '<div class="room__pic"><img src="' + PH + x.photo + '-' + x.widths[0] + '.jpg"' + set + ' width="' + x.w + '" height="' + x.h + '" alt="' + x.alt + '" loading="lazy" decoding="async" draggable="false"></div>' +
      '<div class="room__body"><p class="room__who">' + r.sleeps + ' guests</p><h3 class="room__name">' + r.name + '</h3><p class="room__where">' + x.where + '</p>' +
      '<div class="room__foot"><p class="room__price"><span>' + (r.from ? 'From ' : '') + peso(r.price) + '</span> per night</p>' +
      '<a class="more" href="#inquire" data-room="' + r.id + '" aria-label="Ask about the ' + r.name + '">Ask about this room' + ARROW + '</a></div></div>';
    rail.appendChild(a);
    var o = document.createElement('option'); o.value = r.id; o.textContent = r.name; roomSel.appendChild(o);
  });
  rail.addEventListener('click', function (e) {
    var a = e.target.closest('[data-room]'); if (!a) return;
    state.type = 'rooms'; state.room = a.dataset.room; render();
  });
  roomSel.addEventListener('change', function () { state.room = roomSel.value; });

  /* the rail: arrows, a progress line and dragging with a mouse */
  var railCtl = $('#railCtl'), railBar = $('#railBar'), prev = $('#railPrev'), next = $('#railNext');
  function railStep() { var c = $('.room', rail); return c ? c.offsetWidth + 20 : 260; }
  function railSync() {
    var max = rail.scrollWidth - rail.clientWidth, on = max > 4;
    railCtl.classList.toggle('is-on', on);
    if (!on) return;
    var share = rail.clientWidth / rail.scrollWidth, at = Math.min(1, Math.max(0, rail.scrollLeft / max));
    railBar.style.width = (share * 100) + '%';
    railBar.style.transform = 'translateX(' + (at * (1 - share) / share * 100) + '%)';
    prev.disabled = at <= .01; next.disabled = at >= .99;
  }
  function railGo(dir) { rail.scrollBy({ left: dir * railStep(), behavior: MOTION ? 'smooth' : 'auto' }); }
  prev.addEventListener('click', function () { railGo(-1); });
  next.addEventListener('click', function () { railGo(1); });
  rail.addEventListener('scroll', function () { requestAnimationFrame(railSync); }, { passive: true });
  var drag = null, justDragged = false;
  rail.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, left: rail.scrollLeft, moved: false };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; rail.classList.add('is-drag'); }
    if (drag.moved) rail.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', function () {
    if (!drag) return;
    justDragged = drag.moved; drag = null; rail.classList.remove('is-drag');
    if (justDragged) setTimeout(function () { justDragged = false; }, 0);
  });
  rail.addEventListener('click', function (e) { if (justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);

  /* ---------- villa ---------- */
  var seg = $('#villaSeg'), staySel = $('#q-stay'), villaPrice = $('#villaPrice'), villaNote = $('#villaNote');
  function setStay(v, quiet) {
    state.stay = v === 'day' ? 'day' : 'overnight';
    var day = state.stay === 'day';
    $$('button', seg).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.stay === state.stay)); });
    var price = peso(day ? S.villa.day : S.villa.night), note = day ? 'for a day stay' : 'for an overnight stay';
    if (MOTION && !quiet && villaPrice.textContent !== price) {
      gsap.killTweensOf(villaPrice);
      gsap.timeline()
        .to(villaPrice, { yPercent: -115, duration: .26, ease: 'power2.in' })
        .add(function () { villaPrice.textContent = price; villaNote.textContent = note; })
        .fromTo(villaPrice, { yPercent: 115 }, { yPercent: 0, duration: .55, ease: 'power3.out' });
    } else { villaPrice.textContent = price; villaNote.textContent = note; if (MOTION) gsap.set(villaPrice, { yPercent: 0 }); }
    if (staySel.value !== state.stay) staySel.value = state.stay;
    render();
  }
  seg.addEventListener('click', function (e) { var b = e.target.closest('[data-stay]'); if (b) setStay(b.dataset.stay); });
  staySel.addEventListener('change', function () { setStay(staySel.value); });
  $('#villaAsk').addEventListener('click', function () { state.type = 'villa'; render(); });
  $('#hallAsk').addEventListener('click', function () { state.type = 'event'; render(); });

  /* ---------- the inquiry ---------- */
  var form = $('#ask'), done = $('#done'), askTabs = $('#askTabs');
  var F = { name: $('#q-name'), phone: $('#q-phone'), arrive: $('#q-arrive'), leave: $('#q-leave'), guests: $('#q-guests'), note: $('#q-note') };

  function twoDates() { return state.type === 'rooms' || (state.type === 'villa' && state.stay === 'overnight'); }

  function hint() {
    var el = $('#guestHint');
    if (!el) return;
    if (state.type !== 'event') { el.hidden = true; return; }
    var h = hallBy(state.hall), g = Number(state.guests) || 0, t;
    if (g > h.rows) {
      var fits = S.halls.filter(function (x) { return x.rows >= g; }).sort(function (a, b) { return a.rows - b.rows; })[0];
      t = fits ? 'That is more than ' + h.name + ' holds. ' + fits.name + ' seats ' + num(fits.rows) + ' in rows of chairs.'
        : 'That is more than our largest hall holds in one room. Tell us about your plan in the note below.';
    } else if (g > h.dinner) {
      t = 'For a seated dinner, ' + h.name + ' holds ' + num(h.dinner) + '. In rows of chairs it holds ' + num(h.rows) + '.';
    } else {
      t = h.name + ' seats ' + num(h.dinner) + ' at a seated dinner and ' + num(h.rows) + ' in rows of chairs.';
    }
    el.textContent = t; el.hidden = false;
  }

  function render() {
    var two = twoDates();
    var la = state.type === 'event' ? 'Event date' : state.type === 'rooms' ? 'Check-in' : two ? 'Arrival' : 'Date';
    var ll = state.type === 'rooms' ? 'Check-out' : 'Departure';
    $$('[data-type]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.type === state.type)); });
    $$('[data-l="arrive"]').forEach(function (e) { e.textContent = la; });
    $$('[data-l="leave"]').forEach(function (e) { e.textContent = ll; });
    $$('[data-leave]').forEach(function (e) { e.hidden = !two; });
    $('#fHall').hidden = state.type !== 'event';
    $('#fRoom').hidden = state.type !== 'rooms';
    $('#fStay').hidden = state.type !== 'villa';
    if (roomSel.value !== state.room) roomSel.value = state.room;
    $$('[data-k]').forEach(function (i) { if (i.value !== state[i.dataset.k]) i.value = state[i.dataset.k]; });
    $$('[data-k="leave"]').forEach(function (i) { i.min = state.arrive || today; });
    line(askTabs);
    hint();
  }

  var now = new Date();
  var today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  $$('[data-k="arrive"], [data-k="leave"]').forEach(function (i) { i.min = today; });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-type]'); if (!b) return;
    if (state.type === b.dataset.type) return;
    state.type = b.dataset.type; render();
    if (MOTION && form.contains(b)) {
      var shown = $$('#fHall, #fRoom, #fStay').filter(function (x) { return !x.hidden; });
      gsap.fromTo(shown, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5, ease: 'power3.out', clearProps: 'transform' });
    }
  });
  function onKey(e) {
    var i = e.target.closest('[data-k]'); if (!i) return;
    state[i.dataset.k] = i.value;
    $$('[data-k="' + i.dataset.k + '"]').forEach(function (o) { if (o !== i && o.value !== i.value) o.value = i.value; });
    if (i.dataset.k === 'arrive') $$('[data-k="leave"]').forEach(function (o) { o.min = state.arrive || today; });
    if (i.dataset.k === 'guests') hint();
  }
  document.addEventListener('input', onKey);
  document.addEventListener('change', onKey);

  $('#quick').addEventListener('submit', function (e) {
    e.preventDefault();
    $('#inquire').scrollIntoView({ behavior: MOTION ? 'smooth' : 'auto', block: 'start' });
    setTimeout(function () { F.name.focus({ preventScroll: true }); }, MOTION ? 900 : 0);
  });

  /* errors */
  function setErr(key, msg) {
    var el = $('#e-' + key), input = F[key];
    if (msg) { el.textContent = msg; el.hidden = false; input.setAttribute('aria-invalid', 'true'); }
    else { el.textContent = ''; el.hidden = true; input.removeAttribute('aria-invalid'); }
    return !msg;
  }
  ['name', 'phone', 'arrive', 'leave', 'guests'].forEach(function (k) {
    F[k].addEventListener('input', function () { if (F[k].getAttribute('aria-invalid')) setErr(k, ''); });
  });
  function validate() {
    var bad = [];
    function check(k, ok, msg) { if (!setErr(k, ok ? '' : msg)) bad.push(k); }
    check('name', F.name.value.trim().length >= 2, 'Please tell us your name.');
    check('phone', F.phone.value.replace(/\D/g, '').length >= 7, 'Please add a mobile number we can reach you on.');
    check('arrive', !!state.arrive, state.type === 'event' ? 'Please choose the date of your event.' : 'Please choose a date.');
    check('leave', !(twoDates() && state.leave && state.leave <= state.arrive), 'This should be after your first date.');
    check('guests', Number(state.guests) >= 1, 'Please tell us how many guests.');
    return bad;
  }
  function niceDate(v) {
    return new Date(v + 'T00:00:00').toLocaleDateString('en-PH', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' });
  }
  function summary() {
    var parts = [], g = Number(state.guests), r;
    if (state.type === 'event') { parts.push(hallBy(state.hall).name); }
    else if (state.type === 'villa') { parts.push('The villa, ' + (state.stay === 'day' ? 'day stay' : 'overnight')); }
    else { r = roomBy(state.room); parts.push(r ? r.name : 'Rooms'); }
    parts.push(twoDates() && state.leave ? niceDate(state.arrive) + ' to ' + niceDate(state.leave) : niceDate(state.arrive));
    parts.push(num(g) + (g === 1 ? ' guest' : ' guests'));
    return parts.join(' · ');
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = validate();
    if (bad.length) { F[bad[0]].focus(); return; }
    $('#doneSum').textContent = summary();
    if (MOTION) {
      gsap.to(form, { opacity: 0, y: -12, duration: .35, ease: 'power2.in', onComplete: function () {
        form.hidden = true; done.hidden = false; gsap.set(form, { clearProps: 'all' });
        gsap.fromTo(done.children, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .7, ease: 'power3.out', stagger: .07, clearProps: 'transform' });
        var tick = $('.done__tick', done), len = tick.getTotalLength();
        gsap.fromTo(tick, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: .7, delay: .25, ease: 'power2.out' });
        $('#doneH').focus({ preventScroll: true });
        /* the card is now much shorter than the form was, so bring it to the middle of the screen
           (with 'nearest' the page ended on the footer instead of the confirmation) */
        $('#askCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
      } });
    } else {
      form.hidden = true; done.hidden = false; $('#doneH').focus({ preventScroll: true });
      $('#askCard').scrollIntoView({ block: 'center' });
    }
  });
  $('#again').addEventListener('click', function () {
    done.hidden = true; form.hidden = false;
    F.name.value = ''; F.phone.value = ''; F.note.value = '';
    line(askTabs);
    F.name.focus();
  });

  /* ---------- header, menu and the phone dock ---------- */
  var head = $('#head'), strip = $('#top'), dock = $('#dock'), hero = $('.hero'), inquire = $('#inquire');
  var menu = $('#menu'), menuBtn = $('#menuBtn');
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
    if (open) menu.removeAttribute('inert'); else menu.setAttribute('inert', '');
  }
  setMenu(false);
  menuBtn.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
  });
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset, vh = window.innerHeight;
    head.classList.toggle('is-stuck', y > strip.offsetHeight + 4);
    var pastHero = hero.getBoundingClientRect().bottom < 60;
    var askTop = inquire.getBoundingClientRect().top;
    dock.classList.toggle('is-on', pastHero && askTop > vh * .7);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  function relayout() {
    line(hallTabs); line(askTabs); railSync(); onScroll();
    if (window.innerWidth > 860 && menu.classList.contains('is-open')) setMenu(false);
  }
  window.addEventListener('resize', relayout);

  /* ---------- first paint ---------- */
  setHall(state.hall, true);
  setStay(state.stay, true);
  render();
  relayout();
  requestAnimationFrame(function () { requestAnimationFrame(function () { $$('.tabs').forEach(function (t) { t.classList.add('is-ready'); }); }); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { relayout(); if (MOTION) ScrollTrigger.refresh(); });
  window.addEventListener('load', function () { relayout(); if (MOTION) ScrollTrigger.refresh(); });

  /* a small handle for tests and for the recording scripts */
  window.REFINED = { state: state, setHall: setHall, setStay: setStay, render: render, motion: MOTION };

  if (!MOTION) return;

  /* ---------- motion ---------- */
  /* headings that rise word by word: wrap each word, keeping the <em> */
  function split(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'), wi = document.createElement('span');
          w.className = 'w'; wi.className = 'wi'; wi.textContent = part; w.appendChild(wi); frag.appendChild(w);
        });
        node.replaceChild(frag, n);
      } else if (n.nodeType === 1) { split(n); }
    });
  }
  $$('[data-split]').forEach(function (h) {
    split(h);
    ScrollTrigger.create({ trigger: h, start: 'top 88%', once: true, onEnter: function () {
      h.classList.add('is-in');
      gsap.fromTo($$('.wi', h), { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: .04,
        onComplete: function () { h.classList.add('is-done'); } });
    } });
  });

  /* everything else rises as it enters */
  ScrollTrigger.batch('[data-r]', { start: 'top 90%', once: true, onEnter: function (els) {
    els.forEach(function (e) { e.classList.add('is-in'); });
    gsap.fromTo(els, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.05, ease: 'power3.out', stagger: .09, clearProps: 'transform' });
  } });

  /* the opening */
  var heroImg = $('.hero__img'), title = $('.hero__title');
  var introText = $$('.hero [data-i]'), lines = $$('.hero [data-t]'), quick = $('#quick');
  introText.concat(lines, [quick]).forEach(function (e) { e.classList.add('is-in'); });
  var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.fromTo(heroImg, { scale: 1.24 }, { scale: 1.06, duration: 2.6, ease: 'power2.out' }, 0)
    .fromTo('.hero__frame', { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 1.6 }, .15)
    .fromTo(introText[0], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .9 }, .35)
    .fromTo(lines, { yPercent: 115 }, { yPercent: 0, duration: 1.25, ease: 'power4.out', stagger: .14, onComplete: function () { title.classList.add('is-done'); } }, .45)
    .fromTo(introText.slice(1), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .95, stagger: .1 }, .95)
    .fromTo(quick, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1.1, clearProps: 'transform' }, 1.2)
    .add(function () {
      gsap.to(heroImg, { scale: 1.15, duration: 24, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });

  /* slow drifts tied to the scroll */
  gsap.fromTo('.hero__media', { yPercent: -4 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.villa__img', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.villa__media', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* the tour picture pans slowly while it is on screen */
  var pan = gsap.to('.tour__img', { xPercent: -37.5, duration: 30, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
  ScrollTrigger.create({ trigger: '.tour', start: 'top bottom', end: 'bottom top', onToggle: function (self) { if (self.isActive) pan.play(); else pan.pause(); } });
})();
