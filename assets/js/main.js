/* CareFirst Clinic — concept site by Ember Codes */
(function () {
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  d.documentElement.classList.remove('no-js');
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var inr = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
  var now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  var today = new Date(now); today.setHours(0, 0, 0, 0);
  var iso = function (dt) { return dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2); };
  var parse = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var DOCS = $('#doc-data') ? JSON.parse($('#doc-data').textContent) : [];
  var byId = {}; DOCS.forEach(function (x) { byId[x.id] = x; });

  // Menu
  var mb = $('.menu-btn'), nav = $('#nav');
  if (mb) mb.addEventListener('click', function () { var o = nav.classList.toggle('open-nav'); mb.setAttribute('aria-expanded', o); });

  // Reveal
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  // Open now: Mon–Sat 8 am – 8 pm, Sunday 9 am – 1 pm
  var dow = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
  var isOpen = dow === 0 ? mins >= 540 && mins < 780 : mins >= 480 && mins < 1200;
  $$('.open').forEach(function (o) { o.classList.toggle('is-open', isOpen); $('span', o).textContent = isOpen ? (dow === 0 ? 'Open now · until 1 pm' : 'Open now · until 8 pm') : (dow === 6 && mins >= 1200 ? 'Closed · opens Sunday 9 am' : 'Closed · opens ' + (mins < 480 && dow !== 0 ? 'today' : 'tomorrow') + ' ' + (dow === 6 && mins >= 1200 ? '9 am' : '8 am')); });
  $$('.hours tr[data-day]').forEach(function (tr) { if (tr.dataset.day.split(',').indexOf(String(dow)) > -1) tr.classList.add('today'); });

  // Slots: 10:00–12:40 and 16:00–18:40, every 20 minutes. Some are already taken.
  var TIMES = []; [600, 960].forEach(function (s) { for (var m = s; m < s + 180; m += 20) TIMES.push(m); });
  var hm = function (m) { var h = Math.floor(m / 60), mm = ('0' + m % 60).slice(-2); return (h > 12 ? h - 12 : h) + ':' + mm + (h >= 12 ? ' pm' : ' am'); };
  var hash = function (s) { var h = 11; for (var i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) % 10007; return h; };
  var works = function (doc, dt) { return doc.days.indexOf(dt.getDay()) > -1; };
  var slotsFor = function (doc, dt) {
    if (!works(doc, dt)) return [];
    var isToday = iso(dt) === iso(today);
    return TIMES.filter(function (m) { if (dt.getDay() === 0 && m >= 780) return false; return doc.sess === 'both' || (doc.sess === 'am' ? m < 960 : m >= 960); }).map(function (m) {
      return { m: m, label: hm(m), free: !(hash(doc.id + iso(dt) + m) % 4 === 0 || (isToday && m <= mins + 30)) };
    });
  };
  var nextFree = function (doc) {
    for (var i = 0; i < 21; i++) {
      var dt = new Date(today); dt.setDate(today.getDate() + i);
      var f = slotsFor(doc, dt).filter(function (s) { return s.free; })[0];
      if (f) return { date: dt, slot: f, text: (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DAY[dt.getDay()] + ' ' + dt.getDate() + ' ' + MON[dt.getMonth()]) + ', ' + f.label };
    }
    return null;
  };
  $$('[data-next]').forEach(function (el) { var n = nextFree(byId[el.dataset.next]); el.textContent = n ? 'Next free: ' + n.text : 'Fully booked for 3 weeks'; });

  // Site search with suggestions
  var fi = $('#finder');
  if (fi) {
    var list = JSON.parse($('#search-data').textContent), box = $('#suggest'), act = -1;
    var draw = function () {
      var q = fi.value.trim().toLowerCase(); act = -1;
      if (!q) { box.hidden = true; fi.setAttribute('aria-expanded', 'false'); return; }
      var hits = list.filter(function (x) { return (x.t + ' ' + x.k).toLowerCase().indexOf(q) > -1; }).slice(0, 7);
      box.innerHTML = hits.length ? hits.map(function (x, i) { return '<li role="option" id="sg' + i + '"><a href="' + x.u + '">' + x.t + '<small>' + x.s + '</small></a></li>'; }).join('') : '<li role="option" style="padding:12px 14px;color:var(--muted)">No match. Try “fever”, “child” or “teeth”.</li>';
      box.hidden = false; fi.setAttribute('aria-expanded', 'true');
    };
    fi.addEventListener('input', draw);
    fi.addEventListener('keydown', function (e) {
      var a = $$('a', box); if (!a.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach(function (x, i) { x.classList.toggle('active', i === act); }); fi.setAttribute('aria-activedescendant', 'sg' + act); }
      if (e.key === 'Enter' && act > -1) { e.preventDefault(); location.href = a[act].href; }
      if (e.key === 'Escape') { box.hidden = true; }
    });
    d.addEventListener('click', function (e) { if (!e.target.closest('.finder')) box.hidden = true; });
  }

  // Home: quick booking card
  var qb = $('#quickbook');
  if (qb) {
    var st = { spec: '', doc: '', date: '', time: '' };
    var specBtns = $$('[data-spec]', qb), pick = $('#q-docs'), daysEl = $('#q-days'), slotsEl = $('#q-slots'), go = $('#q-go');
    var drawSlots = function () {
      var doc = byId[st.doc]; if (!doc || !st.date) { slotsEl.innerHTML = '<p class="none">Pick a day first.</p>'; return; }
      var s = slotsFor(doc, parse(st.date));
      slotsEl.innerHTML = s.length ? s.map(function (x) { return '<button type="button" data-m="' + x.m + '"' + (x.free ? '' : ' disabled') + ' aria-pressed="false">' + x.label.replace(' am', '').replace(' pm', '') + '<span class="sr-only">' + (x.m >= 720 ? ' pm' : ' am') + (x.free ? '' : ', taken') + '</span></button>'; }).join('') : '<p class="none">Not available this day.</p>';
    };
    var drawDays = function () {
      var doc = byId[st.doc], html = '';
      for (var i = 0; i < 7; i++) {
        var dt = new Date(today); dt.setDate(today.getDate() + i);
        var ok = doc && slotsFor(doc, dt).some(function (s) { return s.free; });
        html += '<button type="button" data-date="' + iso(dt) + '"' + (ok ? '' : ' disabled') + ' aria-pressed="' + (st.date === iso(dt)) + '">' + (i === 0 ? 'Today' : DAY[dt.getDay()]) + '<b>' + dt.getDate() + '</b></button>';
      }
      daysEl.innerHTML = html;
    };
    var drawDocs = function () {
      var ds = DOCS.filter(function (x) { return !st.spec || x.spec === st.spec; });
      pick.innerHTML = ds.slice(0, 3).map(function (x) { return '<label><input type="radio" name="qdoc" value="' + x.id + '"' + (st.doc === x.id ? ' checked' : '') + '><span><b>' + x.name + '</b><small>' + x.specName + ' · ' + inr(x.fee) + '</small></span></label>'; }).join('');
    };
    var sync = function () {
      go.classList.toggle('disabled', !st.time);
      go.setAttribute('aria-disabled', !st.time);
      go.href = st.time ? 'book.html?doc=' + st.doc + '&date=' + st.date + '&time=' + st.time : 'book.html' + (st.doc ? '?doc=' + st.doc : '');
      go.textContent = st.time ? 'Book ' + hm(+st.time) + ' with ' + byId[st.doc].short : 'Choose a time';
    };
    specBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        st.spec = b.dataset.spec; specBtns.forEach(function (x) { x.setAttribute('aria-checked', x === b); });
        var first = DOCS.filter(function (x) { return x.spec === st.spec; })[0]; st.doc = first ? first.id : ''; st.date = ''; st.time = '';
        drawDocs(); drawDays(); var f = $('button:not(:disabled)', daysEl); if (f) { st.date = f.dataset.date; f.setAttribute('aria-pressed', 'true'); } drawSlots(); sync();
      });
    });
    pick.addEventListener('change', function (e) { st.doc = e.target.value; st.date = ''; st.time = ''; drawDays(); var f = $('button:not(:disabled)', daysEl); if (f) { st.date = f.dataset.date; f.setAttribute('aria-pressed', 'true'); } drawSlots(); sync(); });
    daysEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; st.date = b.dataset.date; st.time = ''; $$('button', daysEl).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); drawSlots(); sync(); });
    slotsEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; st.time = b.dataset.m; $$('button', slotsEl).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); sync(); });
    go.addEventListener('click', function (e) { if (!st.time) { e.preventDefault(); var f = $('button:not(:disabled)', slotsEl); if (f) f.focus(); } });
    specBtns[0].click();
  }

  // Home: which doctor should I see?
  var gd = $('#guide');
  if (gd) {
    var G = JSON.parse($('#guide-data').textContent), ans = $('#answer');
    $$('[data-concern]', gd).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-concern]', gd).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        var g = G[b.dataset.concern];
        ans.classList.toggle('urgent', !!g.urgent);
        ans.innerHTML = '<small>' + (g.urgent ? 'Please don’t wait' : 'We suggest') + '</small><h3>' + g.dept + '</h3><p>' + g.text + '</p>' +
          (g.urgent ? '' : '<a class="btn btn-white" href="doctors.html?spec=' + g.spec + '">See ' + g.dept.toLowerCase() + ' doctors</a>') +
          '<p class="note">This is a guide to the right department, not a diagnosis.' + (g.urgent ? '' : ' If symptoms are severe or sudden, call 108.') + '</p>';
      });
    });
  }

  // Doctors page filters
  var docGrid = $('.docs[data-filter]');
  if (docGrid) {
    var fs = { spec: '', lang: '', day: '', q: '' }, cards = $$('.doc', docGrid);
    var qs = new URLSearchParams(location.search);
    if (qs.get('spec')) { fs.spec = qs.get('spec'); $('#f-spec').value = fs.spec; }
    var apply = function () {
      var n = 0;
      cards.forEach(function (c) {
        var doc = byId[c.dataset.id];
        var ok = (!fs.spec || doc.spec === fs.spec) && (!fs.lang || doc.langs.indexOf(fs.lang) > -1) && (fs.day === '' || doc.days.indexOf(+fs.day) > -1) &&
          (!fs.q || (doc.name + ' ' + doc.specName + ' ' + doc.keys).toLowerCase().indexOf(fs.q) > -1);
        c.hidden = !ok; if (ok) n++;
      });
      $('#f-count').textContent = n + (n === 1 ? ' doctor' : ' doctors');
      $('.empty').hidden = n > 0;
    };
    $('#f-spec').addEventListener('change', function (e) { fs.spec = e.target.value; apply(); });
    $('#f-lang').addEventListener('change', function (e) { fs.lang = e.target.value; apply(); });
    $('#f-q').addEventListener('input', function (e) { fs.q = e.target.value.trim().toLowerCase(); apply(); });
    $$('[data-day]', $('.filters')).forEach(function (b) {
      b.addEventListener('click', function () { fs.day = b.dataset.day; $$('[data-day]', $('.filters')).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); apply(); });
    });
    apply();
  }

  // Booking page
  var bk = $('#booking');
  if (bk) {
    var q = new URLSearchParams(location.search), sel = { doc: q.get('doc') || '', date: q.get('date') || '', time: q.get('time') || '' };
    var bspec = $('#b-spec'), blist = $('#b-docs'), view = new Date(today.getFullYear(), today.getMonth(), 1), maxDay = new Date(today); maxDay.setDate(today.getDate() + 60);
    if (sel.doc && byId[sel.doc]) bspec.value = byId[sel.doc].spec;
    var drawList = function () {
      var ds = DOCS.filter(function (x) { return !bspec.value || x.spec === bspec.value; });
      if (ds.every(function (x) { return x.id !== sel.doc; })) { sel.doc = ''; sel.date = ''; sel.time = ''; }
      blist.innerHTML = ds.map(function (x) { return '<label><input type="radio" name="doc" value="' + x.id + '"' + (sel.doc === x.id ? ' checked' : '') + '><span class="avatar" style="background:' + x.color + '"><span>' + x.ini + '</span></span><span><b>' + x.name + '</b><small>' + x.specName + ' · ' + x.dayText + ' · ' + inr(x.fee) + '</small></span></label>'; }).join('');
    };
    var drawCal = function () {
      var doc = byId[sel.doc], y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
      $('#cal-title').textContent = MONTHS[m] + ' ' + y;
      $('#cal-prev').disabled = y === today.getFullYear() && m === today.getMonth();
      $('#cal-next').disabled = new Date(y, m + 1, 1) > maxDay;
      var html = DAY.map(function (x) { return '<div class="dow" aria-hidden="true">' + x.slice(0, 2) + '</div>'; }).join('');
      for (var i = 0; i < first; i++) html += '<span></span>';
      for (var dd = 1; dd <= days; dd++) {
        var dt = new Date(y, m, dd), ok = doc && dt >= today && dt <= maxDay && slotsFor(doc, dt).some(function (s) { return s.free; });
        html += '<button type="button" data-date="' + iso(dt) + '"' + (ok ? '' : ' disabled') + ' aria-pressed="' + (sel.date === iso(dt)) + '" class="' + (iso(dt) === iso(today) ? 'today' : '') + '" aria-label="' + DAY[dt.getDay()] + ' ' + dd + ' ' + MONTHS[m] + (ok ? '' : ', not available') + '">' + dd + '</button>';
      }
      $('#cal').innerHTML = html;
    };
    var drawTimes = function () {
      var doc = byId[sel.doc], el = $('#b-slots');
      if (!doc || !sel.date) { el.innerHTML = '<p class="none">Choose a date to see times.</p>'; return; }
      var s = slotsFor(doc, parse(sel.date));
      el.innerHTML = s.map(function (x) { return '<button type="button" data-m="' + x.m + '"' + (x.free ? '' : ' disabled') + ' aria-pressed="' + (String(x.m) === sel.time) + '">' + x.label + (x.free ? '' : '<span class="sr-only">, taken</span>') + '</button>'; }).join('');
    };
    var f = bk.elements;
    var summary = function () {
      var doc = byId[sel.doc];
      $('#s-who').innerHTML = doc ? '<span class="avatar" style="background:' + doc.color + '"><span>' + doc.ini + '</span></span><span><b>' + doc.name + '</b>' + doc.specName + '</span>' : '<span>No doctor chosen yet</span>';
      $('#s-date').textContent = sel.date ? (function (dt) { return DAY[dt.getDay()] + ', ' + dt.getDate() + ' ' + MON[dt.getMonth()]; })(parse(sel.date)) : '—';
      $('#s-time').textContent = sel.time ? hm(+sel.time) : '—';
      $('#s-patient').textContent = f.pname.value ? f.pname.value + (f.age.value ? ', ' + f.age.value : '') : '—';
      $('#s-fee').textContent = doc ? inr(doc.fee) + ' at the clinic' : '—';
      $$('.stage')[1].classList.toggle('locked', !doc); $$('.stage')[2].classList.toggle('locked', !sel.time);
      $$('.stage')[0].classList.toggle('done', !!doc); $$('.stage')[1].classList.toggle('done', !!sel.time);
      var ready = doc && sel.date && sel.time && f.pname.value.trim() && /^[0-9 +]{10,15}$/.test(f.phone.value.trim()) && f.age.value;
      $('#s-go').disabled = !ready; $$('.stage')[2].classList.toggle('done', !!ready);
    };
    bspec.addEventListener('change', function () { drawList(); drawCal(); drawTimes(); summary(); });
    blist.addEventListener('change', function (e) {
      sel.doc = e.target.value; sel.time = '';
      var n = nextFree(byId[sel.doc]); sel.date = n ? iso(n.date) : ''; if (n) view = new Date(n.date.getFullYear(), n.date.getMonth(), 1);
      drawCal(); drawTimes(); summary();
    });
    $('#cal').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; sel.date = b.dataset.date; sel.time = ''; drawCal(); drawTimes(); summary(); });
    $('#b-slots').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; sel.time = b.dataset.m; drawTimes(); summary(); });
    $('#cal-prev').addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); drawCal(); });
    $('#cal-next').addEventListener('click', function () { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); drawCal(); });
    bk.addEventListener('input', summary);
    $('#s-go').addEventListener('click', function () {
      var doc = byId[sel.doc], dt = parse(sel.date), token = 'CF-' + (1000 + hash(sel.doc + sel.date + sel.time + f.pname.value) % 9000);
      var start = new Date(dt); start.setHours(Math.floor(sel.time / 60), sel.time % 60);
      var end = new Date(start.getTime() + 20 * 60000), z = function (x) { return x.getFullYear() + ('0' + (x.getMonth() + 1)).slice(-2) + ('0' + x.getDate()).slice(-2) + 'T' + ('0' + x.getHours()).slice(-2) + ('0' + x.getMinutes()).slice(-2) + '00'; };
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CareFirst Clinic concept//EN', 'BEGIN:VEVENT', 'UID:' + token + '@carefirst-concept', 'DTSTAMP:' + z(new Date()), 'DTSTART;TZID=Asia/Kolkata:' + z(start), 'DTEND;TZID=Asia/Kolkata:' + z(end),
        'SUMMARY:Appointment with ' + doc.name + ' (' + token + ')', 'LOCATION:CareFirst Clinic (concept), Laitumkhrah, Shillong', 'DESCRIPTION:Sample booking from a concept website. Arrive 10 minutes early.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      $('.book').innerHTML = '<div class="stage confirm" style="grid-column:1/-1" role="status"><div class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg></div><h2 style="justify-content:center">You’re booked, ' + f.pname.value.split(' ')[0] + '</h2><p>' + doc.name + ' · ' + DAY[dt.getDay()] + ' ' + dt.getDate() + ' ' + MONTHS[dt.getMonth()] + ' at ' + hm(+sel.time) + '</p><div class="token">' + token + '</div><p>Show this token at reception. Please arrive 10 minutes early.<br>This is a concept website, so no real appointment was made.</p><div class="btns"><a class="btn" href="' + url + '" download="carefirst-' + token + '.ics">Add to my calendar</a><a class="btn btn-soft" href="index.html">Back to home</a></div></div>';
      $('.book h2').setAttribute('tabindex', '-1'); $('.book h2').focus();
    });
    drawList();
    if (sel.doc && !sel.date) { var n0 = nextFree(byId[sel.doc]); if (n0) sel.date = iso(n0.date); }
    if (sel.date) { var pd = parse(sel.date); view = new Date(pd.getFullYear(), pd.getMonth(), 1); }
    drawCal(); drawTimes(); summary();
  }

  // Packages: show all tests, family calculator
  $$('.pack .toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var more = $$('li.more', b.closest('.pack')), open = b.getAttribute('aria-expanded') === 'true';
      more.forEach(function (li) { li.hidden = open; }); b.setAttribute('aria-expanded', !open); b.textContent = open ? b.dataset.more : 'Show fewer';
    });
  });
  var fam = $('#family');
  if (fam) {
    var people = 2;
    var calc = function () {
      var o = fam.elements.pack.selectedOptions[0], price = +o.dataset.price, base = price * people, off = people >= 3 ? base * 0.1 : 0, home = fam.elements.home.checked ? 250 : 0;
      $('#p-out').value = people + (people === 1 ? ' person' : ' people');
      $('#b-base').textContent = inr(price) + ' × ' + people; $('#b-off').textContent = off ? '− ' + inr(off) : 'from 3 people';
      $('#b-home').textContent = home ? inr(home) : '—'; $('#b-tot').textContent = inr(base - off + home);
    };
    $$('[data-pick]').forEach(function (a) { a.addEventListener('click', function () { fam.elements.pack.value = a.dataset.pick; calc(); }); });
    $$('[data-p]', fam).forEach(function (b) { b.addEventListener('click', function () { people = Math.max(1, Math.min(8, people + +b.dataset.p)); calc(); }); });
    fam.addEventListener('change', calc); calc();
  }

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
