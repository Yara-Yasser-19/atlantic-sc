/* Atlantic S.C. club app — no network calls, everything local. */
(function () {
  'use strict';

  var KEY = 'atlantic_sc_v2';
  var OLD_KEY = 'atlantic_sc_v1';
  var STAFF_CODE = '1234';

  var SPORTS = [
    {
      id: 'football', name: 'كرة قدم', short: 'أكاديمية كرة القدم',
      about: 'تدريب فني وبدني على مراحل، من أساسيات الكرة لحد المباريات التجريبية، بإشراف مدربين معتمدين.',
      ages: '5 – 17 سنة', place: 'ملاعب النادي',
      points: ['تدريب فني أسبوعي + إعداد بدني', 'مباريات تجريبية ودورات ودية', 'تقييم مستوى كل شهر'],
      sessions: [
        { id: 'fb-1', day: 'السبت والثلاثاء', time: '4:00 – 5:30 م', group: 'البراعم (5–9)' },
        { id: 'fb-2', day: 'الأحد والأربعاء', time: '5:30 – 7:00 م', group: 'الناشئين (10–13)' },
        { id: 'fb-3', day: 'الاثنين والخميس', time: '7:00 – 8:30 م', group: 'الفريق الأول (14–17)' }
      ]
    },
    {
      id: 'basketball', name: 'كرة سلة', short: 'أكاديمية كرة السلة',
      about: 'تصويب، تحرك بدون كرة، ودفاع جماعي — تدريبات على صالة مغطاة بمجموعات صغيرة.',
      ages: '6 – 18 سنة', place: 'الصالة المغطاة',
      points: ['تدريب على الصالة المغطاة', 'مجموعات صغيرة حسب السن والمستوى', 'بطولة داخلية كل فصل'],
      sessions: [
        { id: 'bb-1', day: 'السبت والثلاثاء', time: '5:00 – 6:30 م', group: 'مبتدئين (6–10)' },
        { id: 'bb-2', day: 'الأحد والأربعاء', time: '6:30 – 8:00 م', group: 'متوسط (11–14)' },
        { id: 'bb-3', day: 'الجمعة', time: '11:00 – 1:00 م', group: 'متقدم (15–18)' }
      ]
    },
    {
      id: 'handball', name: 'كرة يد', short: 'أكاديمية كرة اليد',
      about: 'أساسيات التمرير والتسديد وبناء الهجمة، مع تدريب حراس المرمى في مجموعة منفصلة.',
      ages: '7 – 18 سنة', place: 'صالة كرة اليد',
      points: ['تدريب حراس مرمى منفصل', 'بناء هجمة ودفاع منظم', 'مباريات أسبوعية'],
      sessions: [
        { id: 'hb-1', day: 'السبت والاثنين', time: '4:30 – 6:00 م', group: 'ناشئين (7–11)' },
        { id: 'hb-2', day: 'الأحد والخميس', time: '6:00 – 7:30 م', group: 'شباب (12–18)' }
      ]
    },
    {
      id: 'kickboxing', name: 'كيك بوكسينج', short: 'أكاديمية الكيك بوكسينج',
      about: 'لياقة، وزن وقوة، وتقنيات اللكم والركل — بحماية كاملة وتدريج في الحمل التدريبي.',
      ages: '8 – 20 سنة', place: 'قاعة الفنون القتالية',
      points: ['أدوات حماية كاملة', 'تدريب على اللياقة والتوازن', 'مستويات تُقاس باختبار كل 3 شهور'],
      sessions: [
        { id: 'kb-1', day: 'الأحد والثلاثاء', time: '6:00 – 7:15 م', group: 'مبتدئين' },
        { id: 'kb-2', day: 'السبت والأربعاء', time: '7:15 – 8:45 م', group: 'متقدمين' }
      ]
    },
    {
      id: 'swimming', name: 'سباحة', short: 'أكاديمية السباحة',
      about: 'من التعود على الماء للسباحة بأربع طرق، في مجموعات صغيرة مع مدرب لكل 6 أطفال.',
      ages: '4 – 18 سنة', place: 'حمام السباحة',
      points: ['مدرب لكل 6 أطفال', 'اختبار مستوى قبل الانضمام', 'سلامة وإنقاذ معتمد'],
      sessions: [
        { id: 'sw-1', day: 'السبت والثلاثاء', time: '10:00 – 11:00 ص', group: 'مبتدئين (4–8)' },
        { id: 'sw-2', day: 'الجمعة والاثنين', time: '11:30 – 12:30 م', group: 'متوسط (9–12)' },
        { id: 'sw-3', day: 'الأربعاء', time: '5:00 – 6:30 م', group: 'متقدم (13–18)' }
      ]
    }
  ];

  var BRANCHES = [
    { id: 'omran', name: 'العمران' },
    { id: 'modern', name: 'مودرن فيوتشر' },
    { id: 'newvision', name: 'نيوفيجن' }
  ];

  /* ---------------- state ---------------- */
  var state = { session: null, members: [], bookings: [], announcements: [] };

  function emptyState() { return { session: null, members: [], bookings: [], announcements: [] }; }

  function normaliseMember(m) {
    return {
      id: m.id || 'm' + Math.random().toString(36).slice(2, 9),
      name: String(m.name || '').slice(0, 40),
      age: m.age === null || m.age === undefined || m.age === '' ? null : Number(m.age),
      phone: m.phone ? String(m.phone).replace(/\D/g, '') : '',
      sportId: m.sportId || (SPORTS[0] && SPORTS[0].id) || 'football',
      branchId: m.branchId || (BRANCHES[0] && BRANCHES[0].id) || 'omran',
      plan: m.plan ? String(m.plan).slice(0, 40) : '',
      renew: m.renew && /^\d{4}-\d{2}-\d{2}$/.test(m.renew) ? m.renew : '',
      note: m.note ? String(m.note).slice(0, 120) : '',
      att: m.att && typeof m.att === 'object' ? m.att : {},
      pays: Array.isArray(m.pays) ? m.pays : []
    };
  }

  function load() {
    var data = null;
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) data = JSON.parse(raw);
    } catch (e) { data = null; }

    if (!data) {
      // migrate the earlier version, which kept a separate kids list
      try {
        var old = JSON.parse(localStorage.getItem(OLD_KEY) || 'null');
        if (old && typeof old === 'object') {
          var phone = old.session && old.session.phone ? String(old.session.phone) : '';
          data = {
            session: old.session && old.session.type ? old.session : null,
            members: (Array.isArray(old.kids) ? old.kids : []).map(function (k) {
              return normaliseMember({ name: k.name, age: k.age, sportId: k.sportId, phone: phone });
            }),
            bookings: Array.isArray(old.bookings) ? old.bookings : [],
            announcements: []
          };
        }
      } catch (e) { data = null; }
    }

    if (!data || typeof data !== 'object') { state = emptyState(); return; }
    state.session = data.session && data.session.type ? data.session : null;
    state.members = (Array.isArray(data.members) ? data.members : []).map(normaliseMember);
    state.bookings = Array.isArray(data.bookings) ? data.bookings : [];
    state.announcements = (Array.isArray(data.announcements) ? data.announcements : []).map(function (n) {
      return { id: n.id || 'n' + Math.random().toString(36).slice(2, 9), text: String(n.text || '').slice(0, 140), date: n.date || todayISO() };
    });
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* keep in memory */ }
  }

  /* ---------------- dom helpers ---------------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function isoNums(str) {
    return String(str).replace(/(\d[\d:.]*(?:\s*[\u2013\u2014-]\s*\d[\d:.]*)*)/g, '\u2066$1\u2069');
  }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function arabicCount(n) { return String(n); }

  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ---------------- dates ---------------- */
  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    if (m.length < 2) m = '0' + m;
    if (day.length < 2) day = '0' + day;
    return d.getFullYear() + '-' + m + '-' + day;
  }
  function parseISO(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    var p = iso.split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0);
  }
  function daysLeft(iso) {
    var d = parseISO(iso);
    if (!d) return null;
    var now = parseISO(todayISO());
    return Math.round((d.getTime() - now.getTime()) / 86400000);
  }
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function fmtDate(iso) {
    var d = parseISO(iso);
    if (!d) return 'لسه متحددش';
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function fmtShort(iso) {
    var d = parseISO(iso);
    if (!d) return '';
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()];
  }

  /* ---------------- lookups ---------------- */
  function sportById(id) {
    for (var i = 0; i < SPORTS.length; i++) if (SPORTS[i].id === id) return SPORTS[i];
    return SPORTS[0];
  }
  function branchById(id) {
    for (var i = 0; i < BRANCHES.length; i++) if (BRANCHES[i].id === id) return BRANCHES[i];
    return BRANCHES[0];
  }
  function memberById(id) {
    for (var i = 0; i < state.members.length; i++) if (state.members[i].id === id) return state.members[i];
    return null;
  }
  function isStaff() { return !!(state.session && state.session.type === 'staff'); }
  function myMembers() {
    if (!state.session) return [];
    if (isStaff()) return state.members.slice();
    return state.members.filter(function (m) { return m.phone && m.phone === state.session.phone; });
  }
  function dueMembers() {
    return state.members.filter(function (m) {
      var d = daysLeft(m.renew);
      return d !== null && d <= 7;
    }).sort(function (a, b) { return String(a.renew).localeCompare(String(b.renew)); });
  }
  function daysWord(n) {
    var k = Math.abs(n);
    if (k === 0) return 'النهاردة';
    if (k === 1) return 'يوم';
    if (k === 2) return 'يومين';
    if (k >= 3 && k <= 10) return arabicCount(k) + ' أيام';
    return arabicCount(k) + ' يوم';
  }
  function renewState(m) {
    var d = daysLeft(m.renew);
    if (d === null) return { text: 'مفيش تاريخ', cls: 'muted' };
    if (d < 0) return { text: 'متأخر ' + daysWord(d), cls: 'bad' };
    if (d === 0) return { text: 'بينتهي النهاردة', cls: 'bad' };
    if (d <= 7) return { text: 'باقي ' + daysWord(d), cls: 'warn' };
    return { text: 'باقي ' + daysWord(d), cls: 'ok' };
  }
  function attCounts(m) {
    var keys = Object.keys(m.att || {});
    var present = 0;
    keys.forEach(function (k) { if (m.att[k] === true) present++; });
    return { total: keys.length, present: present, days: keys.sort().reverse() };
  }
  function waLink(m) {
    var p = digits(m.phone);
    if (!p) return null;
    var full = p.charAt(0) === '0' ? '2' + p : p;
    var d = daysLeft(m.renew);
    var when = d === null ? '' : (d < 0 ? 'خلص يوم ' + fmtDate(m.renew) : 'هينتهي يوم ' + fmtDate(m.renew));
    var text = 'أهلاً، بنفكركم إن اشتراك ' + m.name + ' في Atlantic S.C. ' + when + '. للتواصل مع إدارة النادي.';
    return 'https://wa.me/' + full + '?text=' + encodeURIComponent(text);
  }

  /* ---------------- icons ---------------- */
  var ICONS = { football: 'i-football', basketball: 'i-basketball', handball: 'i-handball', kickboxing: 'i-kickboxing', swimming: 'i-swimming' };
  function svgIcon(sym, cls) {
    return '<svg class="' + (cls || 'ico') + '" aria-hidden="true"><use href="#' + sym + '"/></svg>';
  }
  function sportIcon(id) { return svgIcon(ICONS[id] || 'i-trophy'); }

  /* ---------------- routing ---------------- */
  var stack = [];
  var current = null;
  var VALID = ['login', 'home', 'kids', 'sports', 'sport', 'staff', 'members', 'member', 'memberform', 'renewals', 'attendance', 'announcements', 'backup'];

  function fallbackScreen() {
    if (!state.session) return 'login';
    return isStaff() ? 'staff' : 'home';
  }

  function show(name, opts) {
    if (VALID.indexOf(name) === -1 || !$('s-' + name)) name = fallbackScreen();
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) screens[i].classList.remove('active');
    $('s-' + name).classList.add('active');
    current = name;
    if (opts && opts.replace) { if (stack.length) stack[stack.length - 1] = name; else stack.push(name); }
    else if (stack[stack.length - 1] !== name) stack.push(name);
    if (history.replaceState) history.replaceState(null, '', '#' + name);
    window.scrollTo(0, 0);
    onEnter(name);
  }

  function back() {
    stack.pop();
    var prev = stack[stack.length - 1] || fallbackScreen();
    if (VALID.indexOf(prev) === -1) prev = fallbackScreen();
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) screens[i].classList.remove('active');
    $('s-' + prev).classList.add('active');
    current = prev;
    if (history.replaceState) history.replaceState(null, '', '#' + prev);
    window.scrollTo(0, 0);
    onEnter(prev);
  }

  function onEnter(name) {
    if (name === 'home') renderHome();
    if (name === 'kids') renderKids();
    if (name === 'sports') renderSports();
    if (name === 'staff') renderStaff();
    if (name === 'members') renderMembers();
    if (name === 'member') renderMember();
    if (name === 'renewals') renderRenewals();
    if (name === 'attendance') renderAttendance();
    if (name === 'announcements') renderNews();
    if (name === 'backup') renderBackup();
  }

  /* ---------------- login ---------------- */
  function bindLogin() {
    $('form-player').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = $('phone');
      var v = digits(input.value);
      var err = $('phone-err');
      if (v.length !== 11 || v.slice(0, 2) !== '01') {
        err.hidden = false;
        input.focus();
        return;
      }
      err.hidden = true;
      state.session = { type: 'player', phone: v, since: Date.now() };
      save();
      stack = [];
      show('home', { replace: true });
      toast('أهلاً بيك في Atlantic S.C.');
    });

    $('form-staff').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = $('staff');
      var v = (input.value || '').trim();
      var err = $('staff-err');
      if (v !== STAFF_CODE) {
        err.hidden = false;
        input.focus();
        return;
      }
      err.hidden = true;
      input.value = '';
      state.session = { type: 'staff', since: Date.now() };
      save();
      stack = [];
      show('staff', { replace: true });
      toast('تم الدخول كموظف النادي');
    });

    $('btn-logout').addEventListener('click', logout);
    $('btn-staff-logout').addEventListener('click', logout);
  }

  function logout() {
    state.session = null;
    save();
    stack = [];
    show('login', { replace: true });
    toast('تم تسجيل الخروج');
  }

  /* ---------------- home ---------------- */
  function renderHome() {
    if (!state.session || state.session.type !== 'player') { show('login', { replace: true }); return; }
    $('home-phone').textContent = state.session.phone;
    var mine = myMembers();
    $('kids-count').textContent = mine.length ? (mine.length === 1 ? 'عضو واحد' : arabicCount(mine.length) + ' أعضاء') : 'مفيش أعضاء';

    var nb = $('next-booking');
    if (state.bookings.length) {
      var b = state.bookings[state.bookings.length - 1];
      $('nb-value').textContent = isoNums(b.sportName + ' — ' + b.day + ' ' + b.time);
      nb.hidden = false;
    } else {
      nb.hidden = true;
    }

    var box = $('home-news');
    box.innerHTML = '';
    state.announcements.slice(0, 3).forEach(function (n) {
      var card = el('div', 'news-card');
      var head = el('div', 'news-head');
      head.appendChild(el('span', 'news-dot'));
      head.appendChild(el('span', 'news-date', fmtShort(n.date)));
      card.appendChild(head);
      card.appendChild(el('p', 'news-text', n.text));
      box.appendChild(card);
    });
  }

  /* ---------------- kids (parent) ---------------- */
  function renderKids() {
    var list = $('kids-list');
    list.innerHTML = '';
    var mine = myMembers();
    $('kids-empty').hidden = mine.length > 0;

    mine.forEach(function (m) {
      var li = el('li', 'item');
      var ico = el('span', 'item-ico');
      ico.innerHTML = sportIcon(m.sportId);
      li.appendChild(ico);
      var main = el('div', 'item-main');
      main.appendChild(el('div', 'item-title', m.name));
      var bits = [];
      if (m.age) bits.push(arabicCount(m.age) + ' سنة');
      bits.push(sportById(m.sportId).name);
      bits.push('فرع ' + branchById(m.branchId).name);
      main.appendChild(el('div', 'item-sub', isoNums(bits.join(' • '))));
      li.appendChild(main);
      var del = el('button', 'item-del', 'شيل');
      del.type = 'button';
      del.addEventListener('click', function () {
        state.members = state.members.filter(function (x) { return x.id !== m.id; });
        save();
        renderKids();
        toast('تم حذف العضو');
      });
      li.appendChild(del);
      list.appendChild(li);
    });

    fillSelect($('kid-sport'), SPORTS.map(function (s) { return { value: s.id, label: s.name }; }));
    fillSelect($('kid-branch'), BRANCHES.map(function (b) { return { value: b.id, label: b.name }; }));
  }

  function fillSelect(sel, items, allLabel) {
    if (!sel) return;
    var keep = sel.value;
    sel.innerHTML = '';
    if (allLabel) {
      var all = document.createElement('option');
      all.value = '';
      all.textContent = allLabel;
      sel.appendChild(all);
    }
    items.forEach(function (it) {
      var o = document.createElement('option');
      o.value = it.value;
      o.textContent = it.label;
      sel.appendChild(o);
    });
    if (keep && sel.querySelector('option[value="' + keep + '"]')) sel.value = keep;
  }

  function bindKids() {
    $('btn-add-open').addEventListener('click', function () {
      $('form-add').hidden = false;
      $('add-err').hidden = true;
      $('kid-name').focus();
    });
    $('btn-add-cancel').addEventListener('click', function () {
      $('form-add').hidden = true;
      $('form-add').reset();
      $('add-err').hidden = true;
    });
    $('form-add').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = ($('kid-name').value || '').trim();
      var age = parseInt($('kid-age').value, 10);
      if (name.length < 2 || !age || age < 3 || age > 60) {
        $('add-err').hidden = false;
        return;
      }
      $('add-err').hidden = true;
      state.members.push(normaliseMember({
        name: name,
        age: age,
        sportId: $('kid-sport').value,
        branchId: $('kid-branch').value,
        phone: state.session ? state.session.phone : ''
      }));
      save();
      $('form-add').reset();
      $('form-add').hidden = true;
      renderKids();
      toast('تمت إضافة ' + name);
    });
  }

  /* ---------------- sports ---------------- */
  function renderSports() {
    var list = $('sports-list');
    if (list.childNodes.length) return;
    SPORTS.forEach(function (sp) {
      var li = el('li');
      var b = el('button', 'item sport-row');
      b.type = 'button';
      var icoS = el('span', 'item-ico');
      icoS.innerHTML = svgIcon(ICONS[sp.id]);
      b.appendChild(icoS);
      var main = el('div', 'item-main');
      main.appendChild(el('div', 'item-title', sp.name));
      main.appendChild(el('div', 'item-sub', sp.short));
      b.appendChild(main);
      b.appendChild(el('span', 'item-btn', 'تفاصيل'));
      b.addEventListener('click', function () { openSport(sp.id); });
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  function openSport(id) {
    var sp = sportById(id);
    if (!sp) { toast('الرياضة غير متاحة'); return; }

    $('sp-icon').innerHTML = svgIcon(ICONS[sp.id], 'ico-lg');
    $('sp-title').textContent = sp.name;
    $('sp-about').textContent = sp.about;
    $('sp-ages').textContent = isoNums(sp.ages);
    $('sp-place').textContent = sp.place;

    var pts = $('sp-points');
    pts.innerHTML = '';
    sp.points.forEach(function (p) { pts.appendChild(el('li', null, isoNums(p))); });

    var list = $('sp-sessions');
    list.innerHTML = '';
    sp.sessions.forEach(function (ss) {
      var li = el('li', 'item');
      var main = el('div', 'item-main');
      main.appendChild(el('div', 'item-title', isoNums(ss.group)));
      main.appendChild(el('div', 'item-sub', isoNums(ss.day + ' • ' + ss.time)));
      li.appendChild(main);

      var booked = isBooked(sp.id, ss.id);
      var btn = el('button', 'item-btn' + (booked ? ' done' : ''), booked ? 'محجوز' : 'احجز');
      btn.type = 'button';
      if (!booked) {
        btn.addEventListener('click', function () {
          book(sp, ss);
          btn.textContent = 'محجوز';
          btn.classList.add('done');
        });
      }
      li.appendChild(btn);
      list.appendChild(li);
    });

    show('sport');
  }

  function isBooked(sportId, sessionId) {
    return state.bookings.some(function (b) { return b.sportId === sportId && b.sessionId === sessionId; });
  }

  function book(sp, ss) {
    if (!state.session || state.session.type !== 'player') { toast('سجّل دخول الأول'); return; }
    if (isBooked(sp.id, ss.id)) { toast('الحجز موجود بالفعل'); return; }
    state.bookings.push({
      id: 'b' + Date.now(),
      sportId: sp.id,
      sportName: sp.name,
      sessionId: ss.id,
      day: ss.day,
      time: ss.time,
      group: ss.group,
      phone: state.session.phone,
      at: Date.now()
    });
    save();
    toast('تم الحجز: ' + sp.name + ' — ' + ss.day);
  }

  /* ---------------- staff dashboard ---------------- */
  function renderStaff() {
    if (!isStaff()) { show(fallbackScreen(), { replace: true }); return; }
    var due = dueMembers();
    var today = todayISO();
    var present = 0;
    state.members.forEach(function (m) { if (m.att && m.att[today] === true) present++; });

    $('sum-members').textContent = arabicCount(state.members.length);
    $('sum-renewals').textContent = arabicCount(due.length);
    $('sum-att').textContent = arabicCount(present);
    $('sum-bookings').textContent = arabicCount(state.bookings.length);

    $('tile-members').textContent = state.members.length === 1 ? 'عضو واحد' : arabicCount(state.members.length) + ' عضو';
    $('tile-renewals').textContent = due.length ? arabicCount(due.length) + ' محتاج متابعة' : 'كله متجدد';
    $('tile-att').textContent = arabicCount(present) + ' حاضر النهاردة';
    $('tile-news').textContent = state.announcements.length ? arabicCount(state.announcements.length) + ' إعلان' : 'مفيش إعلانات';

    var list = $('staff-due');
    list.innerHTML = '';
    due.slice(0, 4).forEach(function (m) { list.appendChild(dueRow(m)); });
    $('staff-due-empty').hidden = due.length > 0;
  }

  function dueRow(m) {
    var li = el('li', 'item tappable');
    li.addEventListener('click', function () { openMember(m.id); });
    var ico = el('span', 'item-ico');
    ico.innerHTML = sportIcon(m.sportId);
    li.appendChild(ico);
    var main = el('div', 'item-main');
    var title = el('div', 'item-title');
    title.appendChild(el('span', null, m.name + ' '));
    var st = renewState(m);
    title.appendChild(el('span', 'badge ' + st.cls, st.text));
    main.appendChild(title);
    main.appendChild(el('div', 'item-sub', isoNums(sportById(m.sportId).name + ' • ' + fmtDate(m.renew))));
    li.appendChild(main);
    var link = waLink(m);
    if (link) {
      var a = el('a', 'item-wa');
      a.href = link;
      a.target = '_blank';
      a.rel = 'noopener';
      a.innerHTML = svgIcon('i-whatsapp', 'ico-xs') + '<span>واتساب</span>';
      a.addEventListener('click', function (e) { e.stopPropagation(); });
      li.appendChild(a);
    }
    return li;
  }

  /* ---------------- members ---------------- */
  var filtersReady = false;
  function renderMembers() {
    if (!isStaff()) { show(fallbackScreen(), { replace: true }); return; }
    if (!filtersReady) {
      fillSelect($('m-sport'), SPORTS.map(function (s) { return { value: s.id, label: s.name }; }), 'كل الرياضات');
      fillSelect($('m-branch'), BRANCHES.map(function (b) { return { value: b.id, label: b.name }; }), 'كل الفروع');
      filtersReady = true;
    }
    drawMemberList();
  }

  function drawMemberList() {
    var q = ($('m-q').value || '').trim();
    var fs = $('m-sport').value;
    var fb = $('m-branch').value;
    var list = $('members-list');
    list.innerHTML = '';
    var rows = state.members.filter(function (m) {
      if (q && (m.name + ' ' + m.phone).indexOf(q) === -1) return false;
      if (fs && m.sportId !== fs) return false;
      if (fb && m.branchId !== fb) return false;
      return true;
    });
    rows.forEach(function (m) {
      var li = el('li', 'item tappable');
      li.addEventListener('click', function () { openMember(m.id); });
      var ico = el('span', 'item-ico');
      ico.innerHTML = sportIcon(m.sportId);
      li.appendChild(ico);
      var main = el('div', 'item-main');
      var title = el('div', 'item-title');
      title.appendChild(el('span', null, m.name + ' '));
      if (m.renew) {
        var st = renewState(m);
        title.appendChild(el('span', 'badge ' + st.cls, st.text));
      }
      main.appendChild(title);
      main.appendChild(el('div', 'item-sub', isoNums(sportById(m.sportId).name + ' • ' + branchById(m.branchId).name)));
      li.appendChild(main);
      var arrow = el('span', 'item-arrow');
      arrow.innerHTML = svgIcon('i-arrow', 'ico-xs');
      li.appendChild(arrow);
      list.appendChild(li);
    });
    $('members-empty').hidden = rows.length > 0;
  }

  function bindMembers() {
    $('m-q').addEventListener('input', drawMemberList);
    $('m-sport').addEventListener('change', drawMemberList);
    $('m-branch').addEventListener('change', drawMemberList);
    $('btn-member-add').addEventListener('click', function () { openMemberForm(null); });
  }

  /* ---------------- member detail ---------------- */
  var currentMemberId = null;

  function openMember(id) {
    currentMemberId = id;
    show('member');
  }

  function renderMember() {
    var m = memberById(currentMemberId);
    if (!m) { show(isStaff() ? 'members' : 'kids', { replace: true }); return; }

    $('md-name').textContent = m.name;
    var st = renewState(m);
    $('md-sub').innerHTML = '';
    $('md-sub').appendChild(el('span', null, isoNums(sportById(m.sportId).name + ' • ' + branchById(m.branchId).name)));

    $('md-sport').textContent = sportById(m.sportId).name;
    $('md-branch').textContent = 'فرع ' + branchById(m.branchId).name;
    $('md-phone').textContent = m.phone ? m.phone : 'مش مسجل';
    $('md-plan').textContent = m.plan || 'لسه متسجلش';
    $('md-renew').innerHTML = '';
    $('md-renew').appendChild(el('span', null, fmtDate(m.renew) + ' '));
    $('md-renew').appendChild(el('span', 'badge ' + st.cls, st.text));
    $('md-note-row').hidden = !m.note;
    $('md-note').textContent = m.note || '';

    var wa = $('md-wa');
    var link = waLink(m);
    if (link) { wa.href = link; wa.classList.remove('disabled'); wa.removeAttribute('aria-disabled'); }
    else { wa.removeAttribute('href'); wa.classList.add('disabled'); wa.setAttribute('aria-disabled', 'true'); }

    $('pay-next').value = m.renew || '';
    $('pay-amount').value = '';
    $('pay-err').hidden = true;

    var pays = $('md-pays');
    pays.innerHTML = '';
    m.pays.forEach(function (p) {
      var li = el('li', 'row-line');
      li.appendChild(el('span', 'row-k', isoNums(arabicCount(p.amount) + ' ج')));
      li.appendChild(el('span', 'row-v', isoNums(fmtDate(p.date) + ' • إيصال ' + p.receipt)));
      pays.appendChild(li);
    });
    $('md-pays-empty').hidden = m.pays.length > 0;

    var c = attCounts(m);
    $('md-att').textContent = c.total ? ('حضر ' + arabicCount(c.present) + ' من ' + arabicCount(c.total)) : 'لسه مفيش تسجيل حضور';
    var attList = $('md-att-list');
    attList.innerHTML = '';
    c.days.slice(0, 5).forEach(function (d) {
      var li = el('li', 'row-line');
      li.appendChild(el('span', 'row-k', fmtDate(d)));
      li.appendChild(el('span', 'badge ' + (m.att[d] === true ? 'ok' : 'bad'), m.att[d] === true ? 'حاضر' : 'غايب'));
      attList.appendChild(li);
    });

    var del = $('btn-member-del');
    del.textContent = 'حذف العضو';
    del.classList.remove('armed');
    del.onclick = function () {
      if (!del.classList.contains('armed')) {
        del.classList.add('armed');
        del.textContent = 'دوس تاني للتأكيد';
        return;
      }
      state.members = state.members.filter(function (x) { return x.id !== m.id; });
      save();
      toast('تم حذف ' + m.name);
      stack = [isStaff() ? 'staff' : 'home'];
      show(isStaff() ? 'members' : 'kids');
    };
  }

  function bindMember() {
    $('md-edit').addEventListener('click', function () { openMemberForm(currentMemberId); });

    $('btn-pay').addEventListener('click', function () {
      var m = memberById(currentMemberId);
      if (!m) return;
      var amount = Number($('pay-amount').value);
      if (!(amount > 0)) { $('pay-err').hidden = false; return; }
      $('pay-err').hidden = true;
      m.pays.unshift({ amount: amount, date: todayISO(), receipt: String(Date.now()).slice(-6) });
      var next = $('pay-next').value;
      if (/^\d{4}-\d{2}-\d{2}$/.test(next)) m.renew = next;
      save();
      renderMember();
      toast('تم تسجيل الدفعة');
    });
  }

  /* ---------------- member form ---------------- */
  var editingId = null;

  function openMemberForm(id) {
    editingId = id;
    var m = id ? memberById(id) : null;
    $('mf-title').textContent = m ? 'تعديل بيانات العضو' : 'عضو جديد';
    $('mf-name').value = m ? m.name : '';
    $('mf-age').value = m && m.age ? m.age : '';
    $('mf-phone').value = m ? m.phone : (state.session && state.session.phone ? state.session.phone : '');
    fillSelect($('mf-sport'), SPORTS.map(function (s) { return { value: s.id, label: s.name }; }));
    fillSelect($('mf-branch'), BRANCHES.map(function (b) { return { value: b.id, label: b.name }; }));
    $('mf-sport').value = m ? m.sportId : SPORTS[0].id;
    $('mf-branch').value = m ? m.branchId : BRANCHES[0].id;
    $('mf-plan').value = m ? m.plan : 'اشتراك شهري';
    $('mf-renew').value = m ? m.renew : '';
    $('mf-note').value = m ? m.note : '';
    $('mf-err').hidden = true;
    show('memberform');
  }

  function bindMemberForm() {
    $('mf-cancel').addEventListener('click', back);
    $('form-member').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = ($('mf-name').value || '').trim();
      var ageRaw = $('mf-age').value;
      var age = ageRaw === '' ? null : parseInt(ageRaw, 10);
      var phone = digits($('mf-phone').value);
      var err = $('mf-err');
      if (name.length < 2 || (age !== null && (isNaN(age) || age < 3 || age > 60)) || (phone && (phone.length !== 11 || phone.slice(0, 2) !== '01'))) {
        err.hidden = false;
        return;
      }
      err.hidden = true;
      var payload = {
        name: name,
        age: age,
        phone: phone,
        sportId: $('mf-sport').value,
        branchId: $('mf-branch').value,
        plan: ($('mf-plan').value || '').trim(),
        renew: $('mf-renew').value,
        note: ($('mf-note').value || '').trim()
      };
      var backFrom = stack[stack.length - 2];
      stack.pop();
      if (stack[stack.length - 1] === 'member') stack.pop();
      if (editingId) {
        var m = memberById(editingId);
        if (m) { Object.assign(m, payload); save(); toast('تم حفظ التعديلات'); }
        currentMemberId = editingId;
        editingId = null;
        show('member');
      } else {
        var created = normaliseMember(payload);
        state.members.push(created);
        save();
        toast('تمت إضافة ' + created.name);
        currentMemberId = created.id;
        show('member');
      }
    });
  }

  /* ---------------- renewals ---------------- */
  function renderRenewals() {
    if (!isStaff()) { show(fallbackScreen(), { replace: true }); return; }
    var due = dueMembers();
    var list = $('due-list');
    list.innerHTML = '';
    due.forEach(function (m) { list.appendChild(dueRow(m)); });
    $('due-empty').hidden = due.length > 0;
  }

  /* ---------------- attendance ---------------- */
  var attReady = false;
  function renderAttendance() {
    if (!isStaff()) { show(fallbackScreen(), { replace: true }); return; }
    if (!attReady) {
      fillSelect($('at-sport'), SPORTS.map(function (s) { return { value: s.id, label: s.name }; }));
      fillSelect($('at-branch'), BRANCHES.map(function (b) { return { value: b.id, label: b.name }; }));
      $('at-date').value = todayISO();
      attReady = true;
    }
    if (!$('at-date').value) $('at-date').value = todayISO();
    drawAttendance();
  }

  function drawAttendance() {
    var sport = $('at-sport').value;
    var branch = $('at-branch').value;
    var date = $('at-date').value || todayISO();
    var rows = state.members.filter(function (m) { return m.sportId === sport && m.branchId === branch; });
    var list = $('att-list');
    list.innerHTML = '';
    var present = 0;
    rows.forEach(function (m) {
      var v = m.att[date];
      if (v === true) present++;
      var li = el('li', 'item');
      var main = el('div', 'item-main');
      main.appendChild(el('div', 'item-title', m.name));
      main.appendChild(el('div', 'item-sub', isoNums(branchById(m.branchId).name + ' • ' + fmtDate(date))));
      li.appendChild(main);
      var btn = el('button', 'att-btn ' + (v === true ? 'ok' : v === false ? 'bad' : ''), v === true ? 'حاضر' : v === false ? 'غايب' : 'سجّل');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        m.att[date] = !(m.att[date] === true);
        save();
        drawAttendance();
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
    $('att-count').textContent = 'حضر ' + arabicCount(present) + ' من ' + arabicCount(rows.length);
    $('att-empty').hidden = rows.length > 0;
  }

  function bindAttendance() {
    $('at-sport').addEventListener('change', drawAttendance);
    $('at-branch').addEventListener('change', drawAttendance);
    $('at-date').addEventListener('change', drawAttendance);
    $('btn-att-all').addEventListener('click', function () {
      var sport = $('at-sport').value;
      var branch = $('at-branch').value;
      var date = $('at-date').value || todayISO();
      state.members.forEach(function (m) {
        if (m.sportId === sport && m.branchId === branch) m.att[date] = true;
      });
      save();
      drawAttendance();
      toast('تم تسجيل الكل حاضر');
    });
  }

  /* ---------------- announcements ---------------- */
  function renderNews() {
    if (!isStaff()) { show(fallbackScreen(), { replace: true }); return; }
    var list = $('news-list');
    list.innerHTML = '';
    state.announcements.forEach(function (n) {
      var li = el('li', 'item');
      var main = el('div', 'item-main');
      main.appendChild(el('div', 'item-title', n.text));
      main.appendChild(el('div', 'item-sub', fmtDate(n.date)));
      li.appendChild(main);
      var del = el('button', 'item-del', 'حذف');
      del.type = 'button';
      del.addEventListener('click', function () {
        state.announcements = state.announcements.filter(function (x) { return x.id !== n.id; });
        save();
        renderNews();
        toast('تم حذف الإعلان');
      });
      li.appendChild(del);
      list.appendChild(li);
    });
    $('news-empty').hidden = state.announcements.length > 0;
  }

  function bindNews() {
    $('btn-news').addEventListener('click', function () {
      var text = ($('news-text').value || '').trim();
      if (!text) { toast('اكتب الإعلان الأول'); return; }
      state.announcements.unshift({ id: 'n' + Date.now(), text: text.slice(0, 140), date: todayISO() });
      save();
      $('news-text').value = '';
      renderNews();
      toast('تم نشر الإعلان');
    });
  }

  /* ---------------- backup ---------------- */
  function backupJSON() {
    return JSON.stringify({
      app: 'atlantic-sc', version: 2, exportedAt: new Date().toISOString(),
      members: state.members, bookings: state.bookings, announcements: state.announcements
    }, null, 2);
  }

  function setBackupStatus(msg, cls) {
    var n = $('backup-status');
    if (!n) return;
    n.textContent = msg || '';
    n.className = 'muted small' + (cls ? ' ' + cls : '');
  }

  function renderBackup() { setBackupStatus(''); }

  function bindBackup() {
    $('btn-export').addEventListener('click', function () {
      var data = backupJSON();
      try {
        var blob = new Blob([data], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'atlantic-backup-' + todayISO() + '.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
        setBackupStatus('تم تنزيل النسخة على جهازك.', 'ok-text');
      } catch (e) {
        setBackupStatus('التنزيل مش متاح هنا — استخدم "نسخ البيانات كنص".', 'bad-text');
      }
    });

    $('btn-copy').addEventListener('click', function () {
      var data = backupJSON();
      function fallbackCopy() {
        try {
          var ta = document.createElement('textarea');
          ta.value = data;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          setBackupStatus(ok ? 'تم نسخ البيانات — الصقها في ملاحظة أو رسالة.' : 'النسخ مش متاح على المتصفح ده.', ok ? 'ok-text' : 'bad-text');
        } catch (e) {
          setBackupStatus('النسخ مش متاح على المتصفح ده.', 'bad-text');
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(data).then(function () {
          setBackupStatus('تم نسخ البيانات — الصقها في ملاحظة أو رسالة.', 'ok-text');
        }).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    });

    $('restore-file').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var data;
        try { data = JSON.parse(String(reader.result)); } catch (err) { setBackupStatus('الملف مش صالح.', 'bad-text'); e.target.value = ''; return; }
        if (!data || !Array.isArray(data.members)) { setBackupStatus('الملف مش نسخة من التطبيق.', 'bad-text'); e.target.value = ''; return; }
        var ok = window.confirm('استرجاع ' + data.members.length + ' عضو؟ البيانات الحالية هتتستبدل.');
        if (!ok) { e.target.value = ''; return; }
        state.members = data.members.map(normaliseMember);
        state.bookings = Array.isArray(data.bookings) ? data.bookings : [];
        state.announcements = (Array.isArray(data.announcements) ? data.announcements : []).map(function (n) {
          return { id: n.id || 'n' + Math.random().toString(36).slice(2, 9), text: String(n.text || '').slice(0, 140), date: n.date || todayISO() };
        });
        save();
        setBackupStatus('تم استرجاع ' + state.members.length + ' عضو.', 'ok-text');
        toast('تم استرجاع النسخة');
        e.target.value = '';
        renderStaff();
      };
      reader.onerror = function () { setBackupStatus('مقدرناش نقرا الملف.', 'bad-text'); e.target.value = ''; };
      reader.readAsText(file);
    });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    load();
    bindLogin();
    bindKids();
    bindMembers();
    bindMember();
    bindMemberForm();
    bindAttendance();
    bindNews();
    bindBackup();

    document.querySelectorAll('[data-go]').forEach(function (n) {
      n.addEventListener('click', function () { show(n.getAttribute('data-go')); });
    });
    document.querySelectorAll('[data-back]').forEach(function (n) {
      n.addEventListener('click', back);
    });

    var hash = (location.hash || '').replace('#', '');
    if (VALID.indexOf(hash) === -1) hash = '';

    if (!state.session) { show('login', { replace: true }); return; }
    if (isStaff()) {
      if (['members', 'member', 'memberform', 'renewals', 'attendance', 'announcements', 'backup', 'sports', 'sport'].indexOf(hash) !== -1) {
        stack = ['staff'];
        show(hash);
      } else {
        show('staff', { replace: true });
      }
      return;
    }
    if (['kids', 'sports', 'sport', 'home'].indexOf(hash) !== -1) {
      stack = ['home'];
      show(hash);
    } else {
      show('home', { replace: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
