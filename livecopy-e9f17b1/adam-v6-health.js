/* ============================================================
   ADAM+ v6 — الصحة ومكتباتها
   ------------------------------------------------------------
   خمس وحدات في ملف واحد، كل واحدة بتسجّل نفسها على
   window.ADAMV6_SCREENS:

     injury    · بلّغ عن إصابة — شاشة كاملة على نفس خريطة الجسم الحقيقية
     medlib    · المكتبة الطبية (+ medarticle لصفحة المقال)
     cycle     · كارت الدورة
     safety    · حالتك وبرنامجك (بانر الأمان وعلامات التوقّف)
     clearance · إذن طبي

   الملف مستقل: مابيلمسش adam-v6.js ولا adam-v6.css ولا index.html.
   البيانات من نفس مستندات التطبيق:
     health/{email} · clients/{email} · injuryReports · medLibrary · consultRequests
   المحتوى الطبي من ملفات التطبيق نفسها (health-conditions.js و providers.js)
   — مفيش نص طبي جديد مكتوب بالإيد هنا.
   ============================================================ */
(function () {
  'use strict';

  var S = window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  var FB_APP = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
  var FB_FS = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
  var FB_AUTH = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* مهلة للقراءة: الشاشة تروح لرسالة فشل بزرار «أعد المحاولة» بدل «جارٍ…» للأبد */
  function withTimeout(p, ms) {
    return new Promise(function (resolve, reject) {
      var t = setTimeout(function () { var e = new Error('timeout'); e.code = 'timeout'; reject(e); }, ms);
      Promise.resolve(p).then(function (v) { clearTimeout(t); resolve(v); }, function (e) { clearTimeout(t); reject(e); });
    });
  }

  /* ---------------- أدوات صغيرة ---------------- */
  /* الحالة: لو الشل بعت ctx.state نستخدمه، وإلا نرجع لحالة AdamV6 العامة */
  var CTX = null;
  function st() { return (CTX && CTX.state) || (window.AdamV6 && window.AdamV6.state) || {}; }
  function isAr() { return (st().lang || 'ar') !== 'en'; }
  function L(ar, en) { return isAr() ? ar : en; }
  function num(v) {
    var s = String(v == null ? '' : v);
    return s;
  }
  /* أرقام لاتينية دائمًا: نصوص المكتبات فيها أرقام عربية-هندية، فبنحوّلها عند العرض */
  function nd(s) {
    return String(s == null ? '' : s).replace(/[\u0660-\u0669]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0x0660 + 48);
    }).replace(/\u066A/g, '%');
  }
  /* الأرقام اللاتينية جوه نص عربي بتتقلب (1-2 تظهر 2-1)، فبنعزلها LTR */
  function bidi(s) {
    return s.replace(/[+\-\u2212]?[0-9]+(?:[.,:\/\u2013\u2014\u00d7xX*=±~-][0-9]+)*%?/g, function (m) { return '\u2066' + m + '\u2069'; });
  }
  function esc0(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function esc(v) {
    var s = nd(String(v == null ? '' : v));
    if (/[\u0600-\u06FF]/.test(s)) s = bidi(s);
    return s.replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  /* «6 من 9» بدل «6 / 9» — الشرطة بتتقلب في العربي وبتلبّس الرقمين */
  function of(a, b) { return num(a) + L(' من ', ' of ') + num(b); }
  function dayStamp(d) {
    var x = d ? new Date(d) : new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate());
  }
  function dateLabel(iso) {
    if (!iso) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso));
    if (!m) return '';
    var mi = Math.max(0, Math.min(11, Number(m[2]) - 1));
    return num(Number(m[3])) + ' ' + (isAr() ? MONTHS[mi] : MONTHS_EN[mi]) + ' ' + num(m[1]);
  }
  function daysAgo(iso) {
    if (!iso) return null;
    var d = new Date(String(iso) + 'T00:00:00');
    if (isNaN(d.getTime())) return null;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    return Math.round((today - d) / 86400000);
  }

  var IC = {
    back: '<path d="M9.5 5 16.5 12l-7 7"/>',
    chev: '<path d="M14.5 5 7.5 12l7 7"/>',
    shield: '<path d="M12 3l7 3v5.5c0 4.2-2.9 7.9-7 9-4.1-1.1-7-4.8-7-9V6z"/><polyline points="9 12 11 14 15 9.5"/>',
    warn: '<path d="M12 4.4 21 19.6H3z"/><path d="M12 9.8v4.2M12 16.6v.1"/>',
    book: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5c-.8 0-1.5-.7-1.5-1.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/>',
    drop: '<path d="M12 3.2c3.4 4 5.6 6.6 5.6 9.6a5.6 5.6 0 0 1-11.2 0c0-3 2.2-5.6 5.6-9.6z"/>',
    heart: '<path d="M12 20.2s-7.6-4.6-7.6-10A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.8c0 5.4-7.6 10-7.6 10z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    img: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.5" cy="10" r="1.7"/><path d="M4 17l5-5 3.5 3.5L16 12l4 5"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    stop: '<circle cx="12" cy="12" r="8.4"/><path d="M8 12h8"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20 20"/>',
    flag: '<path d="M6 4v16"/><path d="M6 5.6h11l-1.8 3.4L17 12.4H6"/>',
    target: '<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="3"/>',
    gear: '<path d="M4 9v6M2.5 9v6M20 9v6M21.5 9v6"/><path d="M7 7v10M17 7v10"/><path d="M7 12h10"/>'
  };
  function ico(n, cls) {
    return '<svg class="v6-ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>';
  }

  /* ---------------- الهيدر والهياكل المشتركة ---------------- */
  /* رجوع لمكان الوصول: الشاشة اللي فتحت من «حسابي» بترجع «حسابي» بدل «الرئيسية».
     العلم لمرة واحدة — بيتقرا في أول هيدر وبعدها بيتشال. */
  function accBack() {
    var st = (window.AdamV6 && window.AdamV6.state) || {};
    var to = st.accBack || '';
    if (to) st.accBack = '';   /* لمرة واحدة — بيتشال سواء استخدمناه أو لأ */
    return to;
  }
  function head(title, sub, opts) {
    opts = opts || {};
    return '<div class="v6-head"><div class="v6-hl"><small>' + esc(sub) + '</small><h1>' + esc(title) + '</h1></div>' +
      (opts.pill ? '<span class="v6-count">' + esc(opts.pill) + '</span>' : '') +
      '<button type="button" class="v6-back" data-vh-go="' + esc(accBack() || opts.back || 'home') + '" aria-label="' + L('رجوع', 'Back') + '">' + ico('back') + '</button></div>';
  }
  function loadingCard() {
    return '<section class="v6-card vh-load"><span class="vh-spin"></span><p class="v6-hint">' + L('جارٍ تحميل بياناتك…', 'Loading your data…') + '</p></section>';
  }
  function errorCard(err) {
    return '<section class="v6-card vh-warn"><div class="v6-card-h"><b>' + ico('warn') + ' ' + L('تعذّر تحميل البيانات', 'Could not load your data') + '</b></div>' +
      '<p class="v6-hint">' + L('تعذّر الاتصال بالخادم. بياناتك محفوظة كما هي، وأعد المحاولة بعد لحظة.', 'Could not reach the server. Your data is safe; try again in a moment.') + '</p>' +
      '<button type="button" class="v6-btn sm" data-vh-act="retry">' + L('أعد المحاولة', 'Try again') + '</button></section>';
  }
  function disclaim(text) {
    return '<p class="vh-disc">' + ico('shield') + '<span>' + esc(text) + '</span></p>';
  }
  var DISC_MED = 'هذه معلومات تثقيفية من فريقك الطبي، وليست تشخيصًا ولا خطة علاج، ولا بديلًا عن الفحص. أي قرار يخص الدواء أو الجرعة أو التحاليل هو قرار الطبيب وحده.';
  var DISC_MED_EN = 'This is general education from your medical team. It is not a diagnosis, a treatment plan, or a substitute for an examination. Any decision about medication, dose or tests belongs to your doctor alone.';
  function discMed() { return disclaim(L(DISC_MED, DISC_MED_EN)); }

  /* ---------------- البيانات ---------------- */
  var cache = { email: '', health: null, client: null, meta: null, at: 0, loading: null };
  var FIX = null; /* للمعاينة فقط — التطبيق مابيستخدمهاش */

  function blankHealth() {
    return {
      conditions: [], pregnancy: { active: false, week: 0 }, postpartum: false,
      cycle: { track: false, lastPeriod: '', length: 28 }, note: '',
      clearance: { status: 'none', by: '', at: '', note: '' }, loadFailed: false
    };
  }
  function normalizeHealth(data) {
    var clean = blankHealth();
    if (!data) return clean;
    if (Array.isArray(data.conditions)) clean.conditions = data.conditions.slice();
    if (data.pregnancy && typeof data.pregnancy === 'object') {
      clean.pregnancy.active = !!data.pregnancy.active;
      clean.pregnancy.week = Number(data.pregnancy.week) || 0;
    }
    clean.postpartum = !!data.postpartum;
    if (data.cycle && typeof data.cycle === 'object') {
      clean.cycle.track = !!data.cycle.track;
      clean.cycle.lastPeriod = String(data.cycle.lastPeriod || '');
      clean.cycle.length = Math.max(21, Math.min(40, Number(data.cycle.length) || 28));
    }
    clean.note = String(data.note || '');
    if (data.clearance && typeof data.clearance === 'object') {
      clean.clearance.status = String(data.clearance.status || 'none');
      clean.clearance.by = String(data.clearance.by || '');
      clean.clearance.at = String(data.clearance.at || '');
      clean.clearance.note = String(data.clearance.note || '');
    }
    return clean;
  }

  async function fb() {
    var A = await import(FB_APP);
    var F = await import(FB_FS);
    var AU = await import(FB_AUTH);
    var app = A.getApp();
    return { F: F, db: F.getFirestore(app), user: AU.getAuth(app).currentUser };
  }

  async function loadData(force) {
    if (FIX) { cache.email = FIX.email || 'preview@adam.local'; cache.health = normalizeHealth(FIX.health); cache.client = FIX.client || {}; return cache; }
    if (!force && cache.health && Date.now() - cache.at < 20000) return cache;
    if (cache.loading) return cache.loading;
    cache.loading = (async function () {
      var c = await fb();
      if (!c.user || !c.user.email) throw new Error(L('يجب تسجيل الدخول لعرض بياناتك الصحية.', 'Sign in to see your health data.'));
      var email = String(c.user.email).toLowerCase();
      var failed = false, hSnap = null, cSnap = null;
      try { hSnap = await c.F.getDoc(c.F.doc(c.db, 'health', email)); } catch (e) { failed = true; }
      try { cSnap = await c.F.getDoc(c.F.doc(c.db, 'clients', email)); } catch (e) { /* الاسم اختياري */ }
      cache.email = email;
      cache.health = normalizeHealth(hSnap && hSnap.exists() ? hSnap.data() : null);
      cache.health.loadFailed = failed;
      cache.client = cSnap && cSnap.exists() ? (cSnap.data() || {}) : {};
      cache.at = Date.now();
      return cache;
    })();
    try { return await cache.loading; } finally { cache.loading = null; }
  }

  async function meta() {
    if (cache.meta) return cache.meta;
    var h = await import('./health-conditions.js');
    var p = await import('./providers.js');
    cache.meta = { HC: h, PR: p };
    return cache.meta;
  }

  /* ---------------- نموذج الصحة (نفس منطق app.js) ---------------- */
  function activeItems(health, HC) {
    if (!health) return [];
    var out = [];
    (health.conditions || []).forEach(function (key) {
      if (HC.HEALTH_CONDITIONS[key]) out.push(Object.assign({ key: key }, HC.HEALTH_CONDITIONS[key]));
    });
    if (health.pregnancy.active) out.push(Object.assign({ key: 'pregnancy', week: health.pregnancy.week }, HC.PREGNANCY));
    if (health.postpartum) out.push(Object.assign({ key: 'postpartum' }, HC.POSTPARTUM));
    return out;
  }
  function itemName(item) { return (isAr() ? item.ar : (item.en || item.ar)) || item.key; }
  function itemCare(item) { var v = item.care || {}; return (isAr() ? v.ar : (v.en || v.ar)) || []; }
  function itemStop(item) { var v = item.stop || {}; return (isAr() ? v.ar : (v.en || v.ar)) || []; }
  function needsClearance(health, HC) { return activeItems(health, HC).some(function (i) { return !!i.clearance; }); }
  function clearanceStatus(health) { return (health && health.clearance && health.clearance.status) || 'none'; }
  function clearanceOk(health) { var s = clearanceStatus(health); return s === 'cleared' || s === 'restricted'; }
  function clearanceTitle(status) {
    if (status === 'cleared') return L('الطبيب وافق على البرنامج', 'Your doctor approved the program');
    if (status === 'restricted') return L('الطبيب وافق بشروط', 'Your doctor approved with conditions');
    if (status === 'denied') return L('الطبيب غير موافق حاليًا', 'Your doctor does not approve for now');
    if (status === 'requested') return L('الطلب وصل إلى الطبيب، بانتظار رده', 'Request sent, waiting for your doctor');
    return L('يلزم إذن طبي قبل بدء البرنامج', 'A doctor’s clearance is required before the program');
  }
  function clearanceText(status, note) {
    if (note) return note;
    if (status === 'cleared') return L('راجع طبيبك حالتك ووافق على البرنامج.', 'Your doctor reviewed your condition and approved the program.');
    if (status === 'restricted') return L('وافق طبيبك على التمرين بشروط، وسيعمل فريقك وفقها.', 'Your doctor approved training with conditions; your team will follow them.');
    if (status === 'denied') return L('رأى طبيبك أن التمرين غير مناسب حاليًا. سيتواصل معك فريقك.', 'Your doctor considers training unsuitable for now. Your team will contact you.');
    if (status === 'requested') return L('وصل الطلب، وهو بانتظار رد الطبيب. لا يلزمك إجراء.', 'Your request is with the doctor. Nothing for you to do now.');
    return L('حالتك تحتاج تقييم طبيب وتأكيدًا مكتوبًا بأن التمرين مناسب لك.', 'Your condition needs a doctor’s review and a written confirmation that training is suitable.');
  }
  function cycleDay(cycle) {
    if (!cycle || !cycle.track || !cycle.lastPeriod) return 0;
    var gone = daysAgo(cycle.lastPeriod);
    if (gone === null || gone < 0) return 0;
    var len = Math.max(21, Math.min(40, Number(cycle.length) || 28));
    return (gone % len) + 1;
  }
  function cyclePhaseKey(day, HC) {
    if (!day) return '';
    for (var i = 0; i < HC.CYCLE_ORDER.length; i++) {
      var key = HC.CYCLE_ORDER[i], r = HC.CYCLE_PHASES[key].days;
      if (day >= r[0] && day <= r[1]) return key;
    }
    return 'luteal';
  }
  function cycleActive(health) {
    return !!(health && health.cycle && health.cycle.track && health.cycle.lastPeriod && !(health.pregnancy && health.pregnancy.active));
  }
  function trimester(week) {
    var w = Number(week) || 0;
    if (!w) return '';
    if (w <= 13) return L('الثلث الأول', 'First trimester');
    if (w <= 27) return L('الثلث الثاني', 'Second trimester');
    return L('الثلث الثالث', 'Third trimester');
  }

  /* ---------------- التنقّل والربط ---------------- */
  var pick = {}; /* شاشة ← معرّف العنصر المفتوح فيها */

  function goScreen(key, arg) {
    if (key && arg) pick[key] = arg;
    var k = (!key || key === 'home' || !S[key]) ? 'home' : key;
    if (window.AdamV6Router && typeof window.AdamV6Router.open === 'function') { window.AdamV6Router.open(k); return; }
    if (window.AdamV6 && typeof window.AdamV6.go === 'function') { window.AdamV6.go(k, k === 'home' ? 'today' : undefined); return; }
    if (typeof window.__vhPreviewGo === 'function') window.__vhPreviewGo(k);
  }

  function ensureWire(box) {
    if (box.__vhWired) return;
    box.__vhWired = true;
    box.addEventListener('click', function (ev) {
      var el = ev.target.closest('[data-vh-go],[data-vh-act]');
      if (!el || !box.contains(el)) return;
      var go = el.getAttribute('data-vh-go');
      if (go) { ev.preventDefault(); goScreen(go, el.getAttribute('data-vh-arg') || ''); return; }
      var act = el.getAttribute('data-vh-act');
      var fn = box.__vhH && box.__vhH[act];
      if (typeof fn === 'function') { ev.preventDefault(); fn(el, ev); }
    });
    box.addEventListener('change', function (ev) {
      var el = ev.target;
      if (!el || !el.getAttribute) return;
      var key = el.getAttribute('data-vh-change');
      if (!key) return;
      var fn = box.__vhH && box.__vhH['on:' + key];
      if (typeof fn === 'function') fn(el, ev);
    });
    box.addEventListener('input', function (ev) {
      var el = ev.target;
      if (!el || !el.getAttribute) return;
      var key = el.getAttribute('data-vh-input');
      if (!key) return;
      var fn = box.__vhH && box.__vhH['in:' + key];
      if (typeof fn === 'function') fn(el, ev);
    });
  }
  function mountBody(root, key, paint) {
    var box = root.querySelector('[data-vh-body="' + key + '"]');
    if (!box) return;
    ensureWire(box);
    var again = function () { paint(box, again); };
    again();
  }
  function note(box, text, kind) {
    var el = box.querySelector('[data-vh-msg]');
    if (!el) return;
    el.className = 'vh-msg' + (kind ? ' ' + kind : '');
    el.textContent = text || '';
    el.hidden = !text;
  }
  function busy(btn, on) {
    if (!btn) return;
    btn.disabled = !!on;
    btn.classList.toggle('is-busy', !!on);
  }

  /* ============================================================
     1) حالتك وبرنامجك — بانر الأمان وعلامات التوقّف
     ============================================================ */
  S['safety'] = {
    nav: 'today', ar: 'حالتك وبرنامجك', en: 'Your condition & program',
    render: function (ctx) { if (ctx) CTX = ctx;
      return head(L('حالتك وبرنامجك', 'Your condition & program'), L('احتياطات وعلامات توقّف', 'Precautions and stop signs')) +
        '<div class="vh" data-vh-body="safety">' + loadingCard() + '</div>';
    },
    onMount: function (root, ctx) { if (ctx) CTX = ctx; mountBody(root, 'safety', paintSafety); }
  };

  function condBlock(item, HC) {
    var scope = item.scope && HC.HEALTH_SCOPES[item.scope] ? (isAr() ? HC.HEALTH_SCOPES[item.scope].ar : HC.HEALTH_SCOPES[item.scope].en) : '';
    var care = itemCare(item), stop = itemStop(item);
    var out = '<section class="v6-card vh-cond">' +
      '<div class="vh-cond-h"><span class="vh-cond-ic">' + ico(item.key === 'pregnancy' ? 'heart' : 'shield') + '</span>' +
      '<b>' + esc(itemName(item)) + '</b>' +
      (item.key === 'pregnancy' && item.week ? '<span class="v6-tag">' + L('الأسبوع ', 'Week ') + num(item.week) + '</span>' : '') +
      (scope ? '<span class="v6-tag">' + esc(scope) + '</span>' : '') + '</div>';
    if (item.key === 'pregnancy' && item.week && trimester(item.week)) {
      out += '<p class="v6-hint">' + esc(trimester(item.week)) + '</p>';
    }
    if (care.length) {
      out += '<div class="vh-list care"><div class="vh-list-t">' + ico('check') + L('احتياطات أثناء التمرين', 'Precautions during training') + '</div><ul>' +
        care.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    }
    if (stop.length) {
      out += '<div class="vh-list stop"><div class="vh-list-t">' + ico('stop') + L('توقّف فورًا واتصل بطبيبك إذا حدث:', 'Stop at once and call your doctor if:') + '</div><ul>' +
        stop.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    }
    return out + '</section>';
  }

  async function paintSafety(box, again) {
    box.__vhH = {
      retry: function () { box.innerHTML = loadingCard(); again(); }
    };
    try {
      var d = await loadData();
      var m = await meta();
      var HC = m.HC;
      var h = d.health;

      if (h.loadFailed) {
        box.innerHTML = '<section class="v6-card vh-warn"><div class="v6-card-h"><b>' + ico('warn') + ' ' + L('تعذّر قراءة ملفك الصحي', 'Your health file could not be read') + '</b></div>' +
          '<p class="v6-hint">' + L('أي أنه غير معروف إن كانت لديك حالة مسجّلة أم لا، وهذا لا يدل على عدم وجود حالات. حدِّث الصفحة، وإن استمر الأمر فتواصل مع فريقك قبل التمرين.',
            'That does not mean you have no conditions — it means we could not read the file. Reload, and if it stays like this talk to your team before training.') + '</p>' +
          '<button type="button" class="v6-btn sm" data-vh-act="retry">' + L('أعد المحاولة', 'Try again') + '</button></section>';
        return;
      }

      var items = activeItems(h, HC);
      var cyc = cycleActive(h);
      var out = '';

      /* علامات التوقّف العامة — بتظهر لكل عميل حتى اللي من غير حالات مسجّلة.
         النص حرفي من شاشة «الأمان والصحة» القديمة، مش معاد صياغته. */
      out += '<section class="v6-card vh-stopcard"><div class="v6-card-h"><b>' + ico('warn') + ' ' +
        L('علامات التوقّف', 'Stop signs') + '</b></div><div class="vh-list">' +
        [
          L('ألم في الصدر أو ضيق نفس', 'Chest pain or shortness of breath'),
          L('دوخة أو إغماء', 'Dizziness or fainting'),
          L('ألم مفصل حاد لا يزول', 'Sharp joint pain that does not settle'),
          L('تنميل أو ضعف في طرف', 'Numbness or weakness in a limb')
        ].map(function (x) {
          return '<div class="vh-row"><span class="vh-av s34" style="background:rgba(255,107,107,.16);color:#ffb3b3">' + ico('warn') + '</span><span class="vh-rt"><b style="white-space:normal">' + esc(x) + '</b></span></div>';
        }).join('') + '</div><p class="vh-note">' +
        L('إذا حدث أي من ذلك: أوقف التمرين وتواصل مع فريقك أو الطبيب.', 'If any of these happen: stop training and contact your team or doctor.') +
        '</p></section>';

      if (needsClearance(h, HC)) {
        var cs = clearanceStatus(h);
        out += '<button type="button" class="v6-card vh-gate ' + esc(cs) + '" data-vh-go="clearance">' +
          '<span class="vh-gate-ic">' + ico(clearanceOk(h) ? 'shield' : 'warn') + '</span>' +
          '<span class="vh-gate-t"><b>' + esc(clearanceTitle(cs)) + '</b>' +
          '<small>' + esc(clearanceOk(h) ? L('البرنامج جارٍ', 'The program is running') : L('البرنامج موقوف حتى الإذن', 'The program is paused until clearance')) + '</small></span>' +
          ico('chev') + '</button>';
      }

      if (cyc) {
        var day = cycleDay(h.cycle), key = cyclePhaseKey(day, HC), ph = HC.CYCLE_PHASES[key];
        out += '<button type="button" class="v6-card vh-cyc-row" data-vh-go="cycle">' +
          '<span class="vh-cyc-ic">' + ico('drop') + '</span>' +
          '<span class="vh-gate-t"><b>' + esc((isAr() ? ph.ar : (ph.en || ph.ar))) + '</b>' +
          '<small>' + L('اليوم ', 'Day ') + num(day) + L(' من الدورة', ' of your cycle') + '</small></span>' +
          ico('chev') + '</button>';
      }

      items.forEach(function (item) { out += condBlock(item, HC); });

      if (!items.length && !cyc) {
        out += '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' + L('لا توجد حالات مسجّلة', 'No conditions on file') + '</b></div>' +
          '<p class="v6-hint">' + L('إذا كان لديك مرض مزمن، أو حمل، أو مرحلة ما بعد الولادة، فسجّله ليُبنى برنامجك على أساسه.',
            'If you have a chronic condition, are pregnant, or postpartum, record it so your program is built around it.') + '</p>' +
          '<button type="button" class="v6-btn sm" data-vh-act="edit">' + L('سجّل حالتك', 'Record your condition') + '</button></section>';
      } else {
        out += '<div class="v6-split"><button type="button" class="v6-btn" data-vh-act="edit">' + L('تعديل بياناتي الصحية', 'Edit my health data') + '</button>' +
          '<button type="button" class="v6-btn" data-vh-go="clearance">' + L('الإذن الطبي', 'Doctor clearance') + '</button></div>';
      }

      out += discMed();
      box.innerHTML = out;
      box.__vhH.edit = function () {
        /* البروفايل بقى شاشة v6 باسم plus-me. لو الشاشة مش مسجّلة في البيلد
           منخرجش من v6 خالص — بنقول للمستخدم منين يعدّل بدل ما نرميه على شاشة فاضية. */
        var reg = window.ADAMV6_SCREENS || {};
        var app = window.AdamV6;
        if (reg['plus-me'] && app && typeof app.go === 'function') { app.go('plus-me'); return; }
        note(box, L('تعديل البيانات الصحية متاح من بروفايلك.', 'Health data can be edited from your profile.'), 'warn');
      };
    } catch (e) {
      box.innerHTML = errorCard(e);
      box.__vhH.retry = function () { box.innerHTML = loadingCard(); again(); };
    }
  }

  /* ============================================================
     2) كارت الدورة
     ============================================================ */
  S['cycle'] = {
    nav: 'today', ar: 'كارت الدورة', en: 'Cycle card',
    render: function (ctx) { if (ctx) CTX = ctx;
      return head(L('كارت الدورة', 'Cycle card'), L('فسيولوجيا طبيعية تؤثر على التدريب', 'Physiology that affects training')) +
        '<div class="vh" data-vh-body="cycle">' + loadingCard() + '</div>';
    },
    onMount: function (root, ctx) { if (ctx) CTX = ctx; mountBody(root, 'cycle', paintCycle); }
  };

  async function saveCycle(patch) {
    var d = await loadData(true);
    if (FIX) { Object.assign(d.health.cycle, patch); return; }
    var c = await fb();
    await c.F.setDoc(c.F.doc(c.db, 'health', d.email), { cycle: Object.assign({}, d.health.cycle, patch) }, { merge: true });
    cache.at = 0;
    await loadData(true);
  }

  async function paintCycle(box, again) {
    box.__vhH = { retry: function () { box.innerHTML = loadingCard(); again(); } };
    try {
      var d = await loadData();
      var m = await meta();
      var HC = m.HC;
      var h = d.health;

      if (h.loadFailed) { box.innerHTML = errorCard(new Error(L('تعذّر قراءة ملفك الصحي.', 'Your health file could not be read.'))); return; }

      if (h.pregnancy.active) {
        box.innerHTML = '<section class="v6-card"><div class="v6-card-h"><b>' + ico('heart') + ' ' + L('الحمل', 'Pregnancy') + '</b></div>' +
          '<p class="v6-hint">' + L('تتوقف متابعة الدورة أثناء الحمل، وتصبح الاحتياطات احتياطات الحمل.', 'Cycle tracking pauses during pregnancy; the pregnancy precautions apply instead.') + '</p>' +
          '<button type="button" class="v6-btn sm" data-vh-go="safety">' + L('احتياطات الحمل', 'Pregnancy precautions') + '</button></section>';
        return;
      }

      var tracking = !!(h.cycle.track && h.cycle.lastPeriod);
      var out = '';

      if (!tracking) {
        out += '<section class="v6-card"><div class="v6-card-h"><b>' + ico('drop') + ' ' + L('متابعة الدورة', 'Cycle tracking') + '</b></div>' +
          '<p class="v6-hint">' + L('يتغيّر الأداء عبر الشهر فعلًا. وعندما نعرف موضعك في الدورة، نفسّر أي هبوط على حقيقته بدل أن يُحسب كسلًا، ويعدّل المدرب الحمل بدل أن يوقف البرنامج.',
            'Performance really does shift across the month. Knowing where you are in the cycle means a dip is read correctly, and your coach adjusts the load instead of stopping the program.') + '</p>' +
          '<label class="vh-field"><span>' + L('أول يوم في آخر دورة', 'First day of your last period') + '</span>' +
          '<input type="date" data-vh-change="cycLast" value="' + esc0(h.cycle.lastPeriod || dayStamp()) + '" max="' + dayStamp() + '"></label>' +
          '<label class="vh-field"><span>' + L('طول الدورة بالأيام (المتوسط 28)', 'Cycle length in days (average 28)') + '</span>' +
          '<select data-vh-change="cycLen">' + (function () {
            var s = '';
            for (var i = 21; i <= 40; i++) s += '<option value="' + i + '"' + ((Number(h.cycle.length) || 28) === i ? ' selected' : '') + '>' + num(i) + '</option>';
            return s;
          })() + '</select></label>' +
          '<button type="button" class="v6-btn block" data-vh-act="start">' + L('ابدأ المتابعة', 'Start tracking') + '</button>' +
          '<p class="vh-msg" data-vh-msg hidden></p>' +
          '<p class="v6-hint">' + L('هذه الأرقام متوسطات، وكل امرأة مختلفة. أما الدورة غير المنتظمة أو المؤلمة جدًا فموضوع طبيب لا موضوع مدرب.',
            'These are averages and every woman differs. A very irregular or very painful cycle is a doctor’s matter, not a coach’s.') + '</p></section>';
        out += discMed();
        box.innerHTML = out;
        var draft = { last: h.cycle.lastPeriod || dayStamp(), len: Number(h.cycle.length) || 28 };
        box.__vhH['on:cycLast'] = function (el) { draft.last = el.value || dayStamp(); };
        box.__vhH['on:cycLen'] = function (el) { draft.len = Number(el.value) || 28; };
        box.__vhH.start = async function (btn) {
          busy(btn, true); note(box, L('جارٍ الحفظ…', 'Saving…'));
          try { await saveCycle({ track: true, lastPeriod: draft.last, length: draft.len }); again(); }
          catch (e) { busy(btn, false); note(box, L('لم يُحفظ. أعد المحاولة.', 'Could not save. Try again.'), 'bad'); }
        };
        return;
      }

      var day = cycleDay(h.cycle);
      var key = cyclePhaseKey(day, HC);
      var ph = HC.CYCLE_PHASES[key];
      var noteTxt = (isAr() ? ph.note.ar : (ph.note.en || ph.note.ar)) || '';
      var train = (isAr() ? ph.train.ar : (ph.train.en || ph.train.ar)) || [];
      var flags = isAr() ? HC.CYCLE_RED_FLAGS.ar : (HC.CYCLE_RED_FLAGS.en || HC.CYCLE_RED_FLAGS.ar);
      var segs = HC.CYCLE_ORDER.map(function (k) {
        var p = HC.CYCLE_PHASES[k];
        return '<span class="vh-seg' + (k === key ? ' on' : '') + '">' + esc(isAr() ? p.ar : (p.en || p.ar)) + '</span>';
      }).join('');

      out += '<section class="v6-card vh-cycle phase-' + esc(key) + '">' +
        '<div class="vh-cyc-top"><span class="vh-cyc-big">' + num(day) + '</span>' +
        '<div class="vh-cyc-meta"><b>' + esc(isAr() ? ph.ar : (ph.en || ph.ar)) + '</b>' +
        '<small>' + L('اليوم ', 'Day ') + num(day) + L(' من الدورة', ' of your cycle') + '</small>' +
        '<small>' + L('آخر دورة: ', 'Last period: ') + esc(dateLabel(h.cycle.lastPeriod)) + '</small></div></div>' +
        '<div class="vh-segs">' + segs + '</div>' +
        '<p class="vh-cyc-note">' + esc(noteTxt) + '</p></section>';

      out += '<section class="v6-card"><div class="v6-card-h"><b>' + ico('heart') + ' ' + L('التمرين في هذه الفترة', 'Training in this phase') + '</b></div>' +
        '<ul class="vh-ul care">' + train.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';

      out += '<section class="v6-card vh-warn"><div class="v6-card-h"><b>' + ico('stop') + ' ' + L('علامات تستدعي مراجعة الطبيب', 'Signs that need a doctor') + '</b></div>' +
        '<ul class="vh-ul stop">' + flags.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';

      out += '<button type="button" class="v6-btn block" data-vh-act="log">' + ico('drop') + L('بدأت دورتي اليوم', 'My period started today') + '</button>' +
        '<p class="vh-msg" data-vh-msg hidden></p>' +
        '<div class="v6-split"><button type="button" class="v6-btn" data-vh-act="edit">' + L('تعديل بيانات الدورة', 'Edit cycle data') + '</button>' +
        '<button type="button" class="v6-btn" data-vh-go="safety">' + L('الاحتياطات الكاملة', 'All precautions') + '</button></div>';
      out += discMed();
      box.innerHTML = out;

      box.__vhH.log = async function (btn) {
        busy(btn, true); note(box, L('جارٍ الحفظ…', 'Saving…'));
        try {
          await saveCycle({ lastPeriod: dayStamp() });
          again();
        } catch (e) { busy(btn, false); note(box, L('لم يُحفظ. أعد المحاولة.', 'Could not save. Try again.'), 'bad'); }
      };
      box.__vhH.edit = async function (btn) {
        busy(btn, true);
        try { await saveCycle({ track: false }); again(); }
        catch (e) { busy(btn, false); note(box, L('لم يُحفظ. أعد المحاولة.', 'Could not save. Try again.'), 'bad'); }
      };
    } catch (e) {
      box.innerHTML = errorCard(e);
      box.__vhH.retry = function () { box.innerHTML = loadingCard(); again(); };
    }
  }

  /* ============================================================
     3) إذن طبي
     ============================================================ */
  S['clearance'] = {
    nav: 'today', ar: 'إذن طبي', en: 'Doctor clearance',
    render: function (ctx) { if (ctx) CTX = ctx;
      return head(L('إذن طبي', 'Doctor clearance'), L('موافقة الطبيب قبل البرنامج', 'Your doctor before the program')) +
        '<div class="vh" data-vh-body="clearance">' + loadingCard() + '</div>';
    },
    onMount: function (root, ctx) { if (ctx) CTX = ctx; mountBody(root, 'clearance', paintClearance); }
  };

  function clientNameOf(d) {
    var c = (d && d.client) || {};
    return String(c.name || c.fullName || c.displayName || (d && d.email) || '');
  }

  async function requestClearance(box, again, btn) {
    busy(btn, true); note(box, L('جارٍ إرسال الطلب…', 'Sending…'));
    try {
      var d = await loadData(true);
      var m = await meta();
      var name = clientNameOf(d);
      var items = activeItems(d.health, m.HC).map(itemName).join(' · ');
      if (!FIX) {
        var c = await fb();
        await c.F.addDoc(c.F.collection(c.db, 'consultRequests'), {
          clientEmail: d.email, clientName: name, providerEmail: '', fromProvider: d.email,
          kind: 'clearance',
          text: L('طلب إذن طبي: ' + name + '. الحالة: ' + items + '. نحتاج إلى رأيك: هل التمرين مناسب؟ وهل توجد أنشطة ممنوعة؟',
            'Medical clearance request: ' + name + '. Condition: ' + items + '. We need your opinion: is training suitable, and are any activities forbidden?'),
          status: 'pending', createdAt: new Date().toISOString()
        });
        await c.F.setDoc(c.F.doc(c.db, 'health', d.email), { clearance: Object.assign({}, d.health.clearance, { status: 'requested' }) }, { merge: true });
        cache.at = 0;
      } else {
        d.health.clearance.status = 'requested';
      }
      await loadData(true);
      again();
    } catch (e) {
      busy(btn, false);
      note(box, L('لم نتمكن من إرسال الطلب. أعد المحاولة.', 'Could not send the request. Try again.'), 'bad');
    }
  }

  async function paintClearance(box, again) {
    box.__vhH = { retry: function () { box.innerHTML = loadingCard(); again(); } };
    try {
      var d = await loadData();
      var m = await meta();
      var h = d.health;
      if (h.loadFailed) { box.innerHTML = errorCard(new Error(L('تعذّر قراءة ملفك الصحي، فلا يُعرف إن كنت تحتاج إذنًا أم لا.', 'Your health file could not be read, so we cannot tell whether clearance is needed.'))); return; }

      var needs = needsClearance(h, m.HC);
      var status = clearanceStatus(h);
      var out = '';

      if (!needs) {
        out += '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' + ico('shield') + ' ' + L('لا توجد حالة تحتاج إذنًا طبيًا', 'No condition needs clearance') + '</b></div>' +
          '<p class="v6-hint">' + L('يُطلب الإذن الطبي لبعض الحالات فقط، مثل السكري وأمراض القلب والحمل وما بعد الولادة. وإذا تغيّرت حالتك، فسجّلها من بياناتك الصحية.',
            'Clearance is only required for some conditions, such as diabetes, heart conditions, pregnancy and postpartum. If your condition changes, record it in your health data.') + '</p>' +
          '<button type="button" class="v6-btn sm" data-vh-go="safety">' + L('اعرض حالتك وبرنامجك', 'See your condition and program') + '</button></section>';
        box.innerHTML = out + discMed();
        return;
      }

      var ic = clearanceOk(h) ? 'shield' : (status === 'requested' ? 'clock' : 'warn');
      out += '<section class="v6-card vh-gate-card ' + esc(status) + '">' +
        '<div class="vh-gate-h"><span class="vh-gate-ic">' + ico(ic) + '</span><b>' + esc(clearanceTitle(status)) + '</b></div>' +
        '<p class="vh-gate-p">' + esc(clearanceText(status, (h.clearance && h.clearance.note) || '')) + '</p>' +
        (h.clearance && h.clearance.at ? '<p class="v6-hint">' + L('قرار الطبيب: ', 'Doctor’s decision: ') + '<span class="vh-date">' + esc(dateLabel(h.clearance.at)) + '</span></p>' : '') +
        ((status === 'none' || status === 'denied') ?
          '<button type="button" class="v6-btn block" data-vh-act="ask">' + L('اطلب إذن من الطبيب', 'Request clearance from your doctor') + '</button>' : '') +
        '<p class="vh-msg" data-vh-msg hidden></p></section>';

      out += '<section class="v6-card"><div class="v6-card-h"><b>' + ico('heart') + ' ' + L('الحالات التي تحتاج إذنًا', 'Conditions that need clearance') + '</b></div>' +
        '<ul class="vh-ul plain">' + activeItems(h, m.HC).map(function (i) {
          return '<li>' + (i.clearance ? ico('check') : ico('x')) + '<span>' + esc(itemName(i)) + '</span>' +
            '<em>' + (i.clearance ? L('تحتاج إذنًا', 'Needs clearance') : L('لا تحتاج إذنًا', 'No clearance')) + '</em></li>';
        }).join('') + '</ul></section>';

      out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('كيف يتم', 'How it works') + '</b></div>' +
        '<ol class="vh-steps">' +
        '<li><b>' + L('ترسل الطلب', 'You send the request') + '</b><small>' + L('يصل إلى أي طبيب في المنصة، ولا يلزم أن يكون طبيبك الشخصي.', 'It reaches any doctor on the platform, not only your own.') + '</small></li>' +
        '<li><b>' + L('الطبيب يراجع حالتك', 'A doctor reviews your condition') + '</b><small>' + L('يراجع احتياطات حالتك ويكتب قراره وملاحظاته.', 'They see your condition’s precautions and write their decision and notes.') + '</small></li>' +
        '<li><b>' + L('القرار يوصلك فورًا', 'The decision reaches you at once') + '</b><small>' + L('ترى أنت ومدربك القرار نفسه، ويُفعَّل البرنامج على أساسه.', 'You and your coach see the same decision, and the program follows it.') + '</small></li>' +
        '</ol></section>';

      box.innerHTML = out + discMed();
      box.__vhH.ask = function (btn) { requestClearance(box, again, btn); };
    } catch (e) {
      box.innerHTML = errorCard(e);
      box.__vhH.retry = function () { box.innerHTML = loadingCard(); again(); };
    }
  }

  /* ============================================================
     4) المكتبة الطبية
     ============================================================ */
  var med = { items: null, at: 0, q: '', cat: '', author: false, newOpen: false, draft: null };

  async function loadMed(force) {
    if (FIX && FIX.med) { med.items = FIX.med.items || []; med.author = !!FIX.med.author; med.at = Date.now(); return med; }
    if (med.items && !force && Date.now() - med.at < 30000) return med;
    var c = await fb();
    if (!c.user || !c.user.email) throw new Error(L('يجب تسجيل الدخول.', 'Sign in required.'));
    var email = String(c.user.email).toLowerCase();
    var isAuthor = false;
    try {
      var pSnap = await withTimeout(c.F.getDoc(c.F.doc(c.db, 'providers', email)), 12000);
      if (pSnap.exists()) {
        var pd = pSnap.data() || {};
        var specs = Array.isArray(pd.specialties) && pd.specialties.length ? pd.specialties : (pd.specialty ? [pd.specialty] : []);
        var PR = (await meta()).PR;
        isAuthor = specs.some(function (k) { return !!(PR.SPECIALTIES[k] && PR.SPECIALTIES[k].medical); });
      }
    } catch (e) { isAuthor = false; }
    var snap = isAuthor
      ? await withTimeout(c.F.getDocs(c.F.collection(c.db, 'medLibrary')), 12000)
      : await withTimeout(c.F.getDocs(c.F.query(c.F.collection(c.db, 'medLibrary'), c.F.where('status', '==', 'approved'))), 12000);
    med.items = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
    med.author = isAuthor;
    med.at = Date.now();
    return med;
  }
  function medTitleOf(it) { return (isAr() ? (it.title || it.titleEn) : (it.titleEn || it.title)) || ''; }
  function medBodyOf(it) { return (isAr() ? (it.body || it.bodyEn) : (it.bodyEn || it.body)) || ''; }
  function medCatName(PR, key) {
    var c = PR.MED_CATEGORIES[key];
    return c ? (isAr() ? c.ar : (c.en || c.ar)) : String(key || '');
  }
  function medStatusName(PR, key) {
    var s = PR.MED_REVIEW[key || 'draft'];
    return s ? (isAr() ? s.ar : (s.en || s.ar)) : String(key || '');
  }

  S['medlib'] = {
    nav: 'today', ar: 'المكتبة الطبية', en: 'Medical library',
    render: function (ctx) { if (ctx) CTX = ctx;
      return head(L('المكتبة الطبية', 'Medical library'), L('من فريقك الطبي', 'From your medical team')) +
        '<div class="vh" data-vh-body="medlib">' + loadingCard() + '</div>';
    },
    onMount: function (root, ctx) { if (ctx) CTX = ctx; mountBody(root, 'medlib', paintMedlib); }
  };

  function medListHtml(m, PR) {
    var q = med.q.trim().toLowerCase();
    var items = (m.items || []).filter(function (it) {
      if (med.cat && it.category !== med.cat) return false;
      if (!q) return true;
      return (medTitleOf(it) + ' ' + medBodyOf(it)).toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });

    if (!items.length) {
      return '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' + L('لا توجد مقالات هنا بعد', 'No articles here yet') + '</b></div>' +
        '<p class="v6-hint">' + (med.q || med.cat
          ? L('لا توجد نتيجة لهذا البحث. اختر كلمة أخرى أو قسمًا آخر.', 'Nothing matches this search. Try another word or category.')
          : L('تظهر المقالات للعميل بعد أن يراجعها طبيب أو صيدلي مرخّص ويعتمدها. وحتى ذلك الحين، علامات الخطر أعلاه هي المرجع.',
            'Articles appear once a licensed doctor or pharmacist reviews and approves them. Until then, the red flags above are the reference.')) + '</p></section>';
    }
    return '<div class="v6-list">' + items.map(function (it) {
      return '<button type="button" class="v6-row" data-vh-go="medarticle" data-vh-arg="' + esc(it.id) + '">' +
        '<span class="vh-av">' + ico('book') + '</span>' +
        '<span class="v6-rt"><b>' + esc(medTitleOf(it)) + '</b>' +
        '<small>' + esc(medCatName(PR, it.category)) + (it.createdAt ? ' · ' + esc(dateLabel(it.createdAt)) : '') +
        (med.author ? ' · ' + esc(medStatusName(PR, it.status)) : '') + '</small></span>' +
        '<span class="v6-rv">' + ico('chev') + '</span></button>';
    }).join('') + '</div>';
  }

  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var max = 1000, w = img.width, h = img.height;
          if (w > h && w > max) { h = Math.round(h * max / w); w = max; }
          else if (h >= w && h > max) { w = Math.round(w * max / h); h = max; }
          var cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(cv.toDataURL('image/jpeg', 0.7));
        };
        img.onerror = function () { reject(new Error('image')); };
        img.src = reader.result;
      };
      reader.onerror = function () { reject(new Error('file')); };
      reader.readAsDataURL(file);
    });
  }

  async function saveArticle(box, again, status, btn) {
    var dr = med.draft || {};
    if (!dr.title || !dr.body || !dr.cat) { note(box, L('اكتب القسم والعنوان والنص الأول.', 'Choose a category, and write a title and the text.'), 'bad'); return; }
    busy(btn, true);
    note(box, L('جارٍ الحفظ…', 'Saving…'));
    try {
      if (!FIX) {
        var c = await fb();
        var email = String(c.user.email).toLowerCase();
        await c.F.setDoc(c.F.doc(c.db, 'medLibrary', 'med_' + Date.now()), {
          category: dr.cat, specialty: '', specialties: [],
          title: dr.title, body: dr.body, image: dr.image || '',
          authorEmail: email, authorName: clientNameOf(cache) || email,
          status: status, createdAt: new Date().toISOString()
        });
      }
      med.draft = null; med.newOpen = false; med.items = null; med.at = 0;
      await loadMed(true);
      again();
    } catch (e) {
      busy(btn, false);
      note(box, L('لم يُحفظ. أعد المحاولة.', 'Could not save. Try again.'), 'bad');
    }
  }

  async function paintMedlib(box, again) {
    box.__vhH = { retry: function () { box.innerHTML = loadingCard(); again(); } };
    try {
      var m = await loadMed();
      var PR = (await meta()).PR;
      var cats = Object.keys(PR.MED_CATEGORIES).filter(function (k) { return k !== 'redflag'; });

      var out = '';
      out += '<section class="v6-card vh-red"><div class="v6-card-h"><b>' + ico('warn') + ' ' + L('علامات خطر: توقف واذهب إلى طبيب فورًا', 'Red flags — stop and see a doctor now') + '</b></div>' +
        '<ul class="vh-ul stop">' + PR.DEFAULT_RED_FLAGS.map(function (f) { return '<li>' + esc(isAr() ? f.ar : (f.en || f.ar)) + '</li>'; }).join('') + '</ul></section>';

      out += '<div class="vh-searchwrap">' + ico('search') +
        '<input class="vh-search" type="search" data-vh-input="q" value="' + esc0(med.q) + '" placeholder="' + L('ابحث عن مقال', 'Search articles') + '">' +
        '<button type="button" class="vh-clear" data-vh-act="clearq" aria-label="' + L('مسح', 'Clear') + '"' + (med.q ? '' : ' hidden') + '>' + ico('x') + '</button></div>';

      out += '<div class="v6-chips" data-vh-chips>' + chipsHtml(cats, PR) + '</div>';

      if (m.author) {
        out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('أنت من الفريق الطبي', 'You are on the medical team') + '</b>' +
          '<button type="button" class="v6-btn sm" data-vh-act="toggleNew">' + (med.newOpen ? L('إغلاق', 'Close') : L('مقال جديد', 'New article')) + '</button></div>' +
          (med.newOpen ? newArticleHtml(cats, PR) : '<p class="v6-hint">' + L('يمكنك إضافة مقال كمسودة، أو إرساله للمراجعة، وتغيير حالة أي مقال من صفحته.', 'You can add an article as a draft or send it for review, and change any article’s status from its page.') + '</p>') +
          '</section>';
      }

      out += '<div data-vh-list>' + medListHtml(m, PR) + '</div>';
      out += discMed();
      box.innerHTML = out;

      var listEl = box.querySelector('[data-vh-list]');
      var chipsEl = box.querySelector('[data-vh-chips]');
      function repaintList() { if (listEl) listEl.innerHTML = medListHtml(m, PR); }
      function repaintChips() { if (chipsEl) chipsEl.innerHTML = chipsHtml(cats, PR); }

      box.__vhH['in:q'] = function (el) {
        med.q = el.value || '';
        repaintList();
        var clear = box.querySelector('.vh-clear');
        if (clear) clear.hidden = !med.q;
      };
      box.__vhH.clearq = function () { med.q = ''; again(); };
      box.__vhH.cat = function (el) { med.cat = el.getAttribute('data-cat') || ''; repaintChips(); repaintList(); };
      box.__vhH.toggleNew = function () { med.newOpen = !med.newOpen; if (!med.newOpen) med.draft = null; again(); };
      box.__vhH['on:newCat'] = function (el) { med.draft = Object.assign({ cat: cats[0] }, med.draft || {}, { cat: el.value }); };
      box.__vhH['in:newTitle'] = function (el) { med.draft = Object.assign({ cat: cats[0] }, med.draft || {}, { title: el.value }); };
      box.__vhH['in:newBody'] = function (el) { med.draft = Object.assign({ cat: cats[0] }, med.draft || {}, { body: el.value }); };
      box.__vhH['on:newImg'] = async function (el) {
        var f = el.files && el.files[0];
        if (!f) return;
        try {
          var data = await compressImage(f);
          med.draft = Object.assign({ cat: cats[0] }, med.draft || {}, { image: data });
          note(box, L('الصورة جاهزة مع المقال.', 'Image attached.'), 'ok');
        } catch (e) { note(box, L('تعذّر قراءة الصورة.', 'Could not read the image.'), 'bad'); }
      };
      box.__vhH.saveDraft = function (btn) { saveArticle(box, again, 'draft', btn); };
      box.__vhH.saveReview = function (btn) { saveArticle(box, again, 'review', btn); };
    } catch (e) {
      box.innerHTML = errorCard(e);
      box.__vhH.retry = function () { box.innerHTML = loadingCard(); again(); };
    }
  }

  function chipsHtml(cats, PR) {
    var out = '<button type="button" data-vh-act="cat" data-cat="" class="' + (med.cat ? '' : 'on') + '">' + L('الكل', 'All') + '</button>';
    cats.forEach(function (k) {
      out += '<button type="button" data-vh-act="cat" data-cat="' + esc(k) + '" class="' + (med.cat === k ? 'on' : '') + '">' + esc(medCatName(PR, k)) + '</button>';
    });
    return out;
  }

  function newArticleHtml(cats, PR) {
    var dr = med.draft || {};
    return '<div class="vh-new">' +
      '<label class="vh-field"><span>' + L('القسم', 'Category') + '</span><select data-vh-change="newCat">' +
      cats.map(function (k) { return '<option value="' + esc(k) + '"' + ((dr.cat || cats[0]) === k ? ' selected' : '') + '>' + esc(medCatName(PR, k)) + '</option>'; }).join('') +
      '</select></label>' +
      '<label class="vh-field"><span>' + L('العنوان', 'Title') + '</span><input data-vh-input="newTitle" value="' + esc0(dr.title || '') + '"></label>' +
      '<label class="vh-field"><span>' + L('النص', 'Text') + '</span><textarea rows="5" data-vh-input="newBody">' + esc(dr.body || '') + '</textarea></label>' +
      '<label class="vh-file"><span>' + ico('img') + L('صورة (اختياري)', 'Image (optional)') + '</span><input type="file" accept="image/*" data-vh-change="newImg"></label>' +
      '<div class="v6-split"><button type="button" class="v6-btn" data-vh-act="saveDraft">' + L('حفظ كمسودة', 'Save as draft') + '</button>' +
      '<button type="button" class="v6-btn" data-vh-act="saveReview">' + L('إرسال للمراجعة', 'Send for review') + '</button></div>' +
      '<p class="vh-msg" data-vh-msg hidden></p></div>';
  }

  /* ---------------- صفحة المقال ---------------- */
  S['medarticle'] = {
    nav: 'food', ar: 'مقال', en: 'Article',
    render: function (ctx) { if (ctx) CTX = ctx;
      return head(L('مقال', 'Article'), L('المكتبة الطبية', 'Medical library'), { back: 'medlib' }) +
        '<div class="vh" data-vh-body="medarticle">' + loadingCard() + '</div>';
    },
    onMount: function (root, ctx) { if (ctx) CTX = ctx; mountBody(root, 'medarticle', paintArticle); }
  };

  async function paintArticle(box, again) {
    box.__vhH = { retry: function () { box.innerHTML = loadingCard(); again(); } };
    try {
      var m = await loadMed();
      var PR = (await meta()).PR;
      var id = pick['medarticle'] || '';
      var it = (m.items || []).filter(function (x) { return x.id === id; })[0];
      if (!it) {
        box.innerHTML = '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' + L('المقال غير موجود', 'Article not found') + '</b></div>' +
          '<p class="v6-hint">' + L('قد يكون حُذف أو لم يُعتمد بعد. ارجع إلى المكتبة.', 'It may have been removed or is not approved yet.') + '</p>' +
          '<button type="button" class="v6-btn sm" data-vh-go="medlib">' + L('رجوع إلى المكتبة', 'Back to the library') + '</button></section>';
        return;
      }
      var author = String(it.authorName || it.authorEmail || '');
      var out = '<article class="vh-art">' +
        '<div class="v6-sec"><h2>' + esc(medCatName(PR, it.category)) + '</h2>' +
        (it.createdAt ? '<span class="v6-tag">' + esc(dateLabel(it.createdAt)) + '</span>' : '') + '</div>' +
        (it.image ? '<img class="vh-art-img" src="' + esc(it.image) + '" alt="">' : '') +
        '<h1 class="vh-art-h">' + esc(medTitleOf(it)) + '</h1>' +
        String(medBodyOf(it)).split(/\n{2,}/).map(function (p) { return '<p class="vh-art-p">' + esc(p) + '</p>'; }).join('') +
        (author ? '<p class="vh-art-by">' + ico('shield') + L('الكاتب: ', 'By ') + esc(author) + '</p>' : '') +
        '</article>';

      if (m.author) {
        out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('حالة المقال', 'Article status') + '</b>' +
          '<span class="v6-tag">' + esc(medStatusName(PR, it.status)) + '</span></div>' +
          '<label class="vh-field"><span>' + L('غيّر الحالة', 'Change status') + '</span><select data-vh-change="status">' +
          Object.keys(PR.MED_REVIEW).map(function (k) { return '<option value="' + esc(k) + '"' + ((it.status || 'draft') === k ? ' selected' : '') + '>' + esc(medStatusName(PR, k)) + '</option>'; }).join('') +
          '</select></label><p class="vh-msg" data-vh-msg hidden></p></section>';
      }
      box.innerHTML = out + discMed();

      box.__vhH['on:status'] = async function (el) {
        try {
          if (!FIX) {
            var c = await fb();
            await c.F.setDoc(c.F.doc(c.db, 'medLibrary', it.id), { status: el.value }, { merge: true });
          }
          it.status = el.value;
          med.items = null; med.at = 0;
          note(box, L('حُفظت الحالة.', 'Status saved.'), 'ok');
        } catch (e) { note(box, L('لم يُحفظ.', 'Could not save.'), 'bad'); }
      };
    } catch (e) {
      box.innerHTML = errorCard(e);
      box.__vhH.retry = function () { box.innerHTML = loadingCard(); again(); };
    }
  }

  /* ============================================================
     5) بلّغ عن إصابة — شاشة كاملة على نفس خريطة الجسم
     ============================================================ */
  S['injury'] = {
    nav: 'today', ar: 'بلّغ عن إصابة', en: 'Report an injury',
    render: function (ctx) { if (ctx) CTX = ctx;
      return head(L('بلّغ عن إصابة', 'Report an injury'), L('فريقك الطبي هو من يقرر', 'Your medical team decides'), { back: 'home' }) +
        '<div class="vh" data-vh-body="injury">' + loadingCard() + '</div>';
    },
    onMount: function (root, ctx) { if (ctx) CTX = ctx; mountBody(root, 'injury', paintInjury); }
  };

  var injuryApi = null, injuryBox = null, regionMod = null;

  /* مكوّن الخريطة محتاج ملف ستايله، وindex.html مش بيحمّله — بنحمّله مرة واحدة من هنا */
  function ensureInjCss() {
    if (document.querySelector('link[data-vh-injcss]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'injury-map/injury-map.css';
    l.setAttribute('data-vh-injcss', '1');
    document.head.appendChild(l);
  }

  /* اسم المنطقة بالعربي بدل المفتاح الخام (knee → الركبة) — من نفس ملفات الخريطة */
  function regionName(k) {
    var key = String(k == null ? '' : k);
    var all = (regionMod && regionMod.REGION_LABELS) || (window.INJURY_REGION_LABELS) || {};
    var it = all[key];
    var lbl = it && (isAr() ? (it.ar || it.en) : (it.en || it.ar));
    return lbl || key;
  }

  function statusLabel(s) {
    if (s === 'confirmed') return L('تحت المتابعة', 'Being followed up');
    if (s === 'done') return L('تمت المراجعة', 'Reviewed');
    return L('بانتظار المراجعة', 'Awaiting review');
  }
  function historyHtml(rows) {
    if (!rows.length) return '<p class="v6-hint">' + L('لم تقدّم أي بلاغ بعد.', 'No reports yet.') + '</p>';
    return '<div class="v6-list">' + rows.map(function (r) {
      var parts = (r.bodyParts || []).map(regionName).join(' · ');
      var desc = String(r.description || '').slice(0, 90);
      return '<div class="v6-row vh-hist"><span class="vh-av">' + ico('warn') + '</span>' +
        '<span class="v6-rt"><b>' + esc(parts || L('بلاغ', 'Report')) + '</b>' +
        (desc ? '<small>' + esc(desc) + '</small>' : '') + '</span>' +
        '<span class="v6-rv"><span class="vh-chip ' + esc(r.status || 'requested') + '">' + esc(statusLabel(r.status)) + '</span></span></div>';
    }).join('') + '</div>';
  }
  async function loadInjuryHistory(email) {
    if (FIX) return (FIX.reports || []).slice();
    var c = await fb();
    var snap = await c.F.getDocs(c.F.query(c.F.collection(c.db, 'injuryReports'), c.F.where('clientEmail', '==', email)));
    return snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  }

  async function submitInjury(report) {
    var d = await loadData();
    var name = clientNameOf(d);
    var parts = (report.bodyParts || []).slice();
    var description = [report.summary, report.note].filter(Boolean).join('\n');
    if (FIX) {
      FIX.reports = FIX.reports || [];
      FIX.reports.unshift({ id: 'inj_' + Date.now(), bodyParts: parts, description: description, status: 'requested', createdAt: new Date().toISOString() });
      refreshInjuryHistory(d.email);
      return;
    }
    var c = await fb();
    var staff = [];
    try {
      var cSnap = await c.F.getDoc(c.F.doc(c.db, 'clients', d.email));
      var cd = cSnap && cSnap.exists() ? (cSnap.data() || {}) : {};
      var team = cd.team || {};
      Object.keys(team).forEach(function (k) {
        var v = String(team[k] || '').toLowerCase().trim();
        if (v && staff.indexOf(v) === -1) staff.push(v);
      });
      var coach = String(cd.coachEmail || '').toLowerCase().trim();
      if (coach && staff.indexOf(coach) === -1) staff.push(coach);
      staff.sort();
    } catch (e) { /* الفريق اختياري — البلاغ نفسه أهم */ }

    await c.F.setDoc(c.F.doc(c.db, 'injuryReports', 'injury_' + Date.now()), {
      clientEmail: d.email, clientName: name, staff: staff, squadId: '', squadName: '',
      bodyParts: parts, description: description, scan: '', files: [], status: 'requested',
      createdAt: new Date().toISOString(),
      injuryMap: {
        regions: report.regions || [], place: report.place || '', placeLabel: report.placeLabel || {},
        answers: report.answers || {}, summary: report.summary || '', note: report.note || '', clinicalDecision: null
      }
    });

    /* إشعار لفريقك — إضافة، وفشلها مايوقفش البلاغ */
    var summary = String(report.summary || parts.join(' · ')).slice(0, 160);
    var text = { ar: { t: 'بلاغ إصابة من ' + name, b: summary }, en: { t: 'Injury report from ' + name, b: summary } };
    for (var i = 0; i < staff.length; i++) {
      if (staff[i] === d.email) continue;
      try {
        await c.F.addDoc(c.F.collection(c.db, 'notifications'), {
          to: staff[i], from: d.email, type: 'injury_new', text: text, target: 'client',
          about: d.email, aboutName: name, createdAt: new Date().toISOString(), read: false
        });
      } catch (e) { /* نكمّل */ }
    }
    refreshInjuryHistory(d.email);
  }

  async function refreshInjuryHistory(email) {
    if (!injuryBox) return;
    var host = injuryBox.querySelector('[data-vh-hist]');
    if (!host) return;
    try { host.innerHTML = historyHtml(await loadInjuryHistory(email)); } catch (e) { /* سيبها زي ما هي */ }
  }

  async function paintInjury(box, again) {
    box.__vhH = { retry: function () { box.innerHTML = loadingCard(); again(); } };
    injuryBox = box;
    try {
      var d = await loadData();
      var out = '<section class="v6-card vh-intro"><div class="v6-card-h"><b>' + ico('shield') + ' ' + L('قبل البدء', 'Before you start') + '</b></div>' +
        '<p class="v6-hint">' + L('سيراجع المدرب أو المختص بلاغك. هذا ليس تشخيصًا ولا خطة تأهيل تلقائية.', 'Your coach or specialist reviews the report. This is not a diagnosis or an automatic rehab plan.') + '</p></section>' +
        '<div class="vh-map" data-vh-map>' + loadingCard() + '</div>' +
        '<section class="v6-card"><div class="v6-card-h"><b>' + L('بلاغاتك السابقة', 'Your previous reports') + '</b></div><div data-vh-hist>' + loadingCard() + '</div></section>' +
        discMed();
      box.innerHTML = out;

      var mapHost = box.querySelector('[data-vh-map]');
      var labelsP = Promise.resolve();
      if (mapHost && !(injuryApi && injuryApi.__box === box)) {
        try {
          ensureInjCss();
          var mod = await import('./injury-map/injury-map.js');
          regionMod = mod;
          var sex = String((d.client && (d.client.gender || d.client.sex)) || '').toLowerCase();
          injuryApi = mod.mountInjuryMap(mapHost, {
            lang: isAr() ? 'ar' : 'en',
            sex: (sex === 'female' || sex === 'f') ? 'female' : 'male',
            onSubmit: submitInjury
          });
          injuryApi.__box = box;
          labelsP = injuryApi.ready.catch(function () { /* الرسالة جوه المكوّن نفسه */ });
        } catch (e) {
          mapHost.innerHTML = '<p class="v6-hint">' + L('تعذّر تحميل خريطة الجسم. أعد فتح الشاشة.', 'The body map could not load. Reopen the screen.') + '</p>';
        }
      }

      /* التاريخ بعد أسماء المناطق عشان يطلع «الركبة» مش knee */
      labelsP.then(function () { return loadInjuryHistory(d.email); }).then(function (rows) {
        var host = box.querySelector('[data-vh-hist]');
        if (host) host.innerHTML = historyHtml(rows);
      }).catch(function () {
        var host = box.querySelector('[data-vh-hist]');
        if (host) host.innerHTML = '<p class="v6-hint">' + L('تعذّر تحميل البلاغات السابقة.', 'Could not load previous reports.') + '</p>';
      });
    } catch (e) {
      box.innerHTML = errorCard(e);
      box.__vhH.retry = function () { box.innerHTML = loadingCard(); again(); };
    }
  }

  /* ---------------- للمعاينة والاختبار ---------------- */
  window.AdamV6Health = {
    screens: S,
    useFixture: function (f) {
      FIX = f || null;
      cache.health = null; cache.client = null; cache.at = 0;
      med.items = null; med.at = 0; injuryApi = null; injuryBox = null;
    },
    setPick: function (o) { Object.assign(pick, o || {}); },
    invalidate: function () { cache.at = 0; med.at = 0; }
  };
  /* ============================================================
     6) مكتبة الرياضة — القوانين والجمل والخطط
     7) المكملات والفيتامينات
     ------------------------------------------------------------
     البيانات من ملفات المكتبة نفسها، مفيش نص مخترع هنا:
       library/tactics.js + tactics-b.js           → الجمل والخطط
       library/sport-rules.js + -b.js + -c.js       → القوانين والمقاسات
       library/hub-defs.js                          → أسماء الأنواع والأقسام
       sports.js                                    → أسماء الرياضات
       supplement-library.js + supplements-extra.js → المكملات
     ============================================================ */
  var hub = { d: null, loading: null, kind: 'all', cat: '', q: '', id: '' };
  var supp = { d: null, loading: null, cat: '', q: '', id: '' };

  function tr(v) { return !v ? '' : (isAr() ? (v.ar || v.en || '') : (v.en || v.ar || '')); }
  var LVL = { beginner: ['مبتدئ', 'Beginner'], intermediate: ['متوسط', 'Intermediate'], advanced: ['متقدم', 'Advanced'] };
  function lvlWord(id) { var v = LVL[id]; return v ? L(v[0], v[1]) : ''; }
  function secsLabel(n) {
    var v = Number(n) || 0;
    if (v === 1) return L('قسم واحد', '1 section');
    if (v === 2) return L('قسمان', '2 sections');
    return num(v) + ' ' + L('أقسام', 'sections');
  }
  function libBig(n, label) {
    return '<div class="vh-big"><b>' + num(n) + '</b><span>' + esc(label) + '</span></div>';
  }
  function libFind(key, val, ph) {
    return '<div class="vh-findwrap">' + ico('search') +
      '<input class="vh-find" type="search" data-vh-input="' + key + '" value="' + esc0(val || '') + '" placeholder="' + esc(ph) + '">' +
      '<button type="button" class="vh-findx" data-vh-act="clearq" aria-label="' + L('مسح', 'Clear') + '"' + (val ? '' : ' hidden') + '>' + ico('x') + '</button></div>';
  }
  function libChips(list, active, act) {
    return '<div class="vh-chips">' + list.map(function (c) {
      return '<button type="button"' + (c[0] === active ? ' class="on"' : '') + ' data-vh-act="' + act + '" data-cat="' + esc(c[0]) + '">' + esc(c[1]) + '</button>';
    }).join('') + '</div>';
  }
  function libEmpty(title, text) {
    return '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' + ico('book') + ' ' + esc(title) + '</b></div>' +
      '<p class="v6-hint">' + esc(text) + '</p></section>';
  }

  async function loadHub() {
    if (hub.d) return hub.d;
    if (hub.loading) return hub.loading;
    hub.loading = Promise.all([
      import('./library/hub-defs.js'),
      import('./library/tactics.js'), import('./library/tactics-b.js'),
      import('./library/sport-rules.js'), import('./library/sport-rules-b.js'), import('./library/sport-rules-c.js'),
      import('./sports.js'),
      import('./library/tests-general.js'), import('./library/tests-sport.js'),
      import('./library/equipment.js')
    ]).then(function (r) {
      var defs = r[0] || {};
      var kinds = {}, secs = {}, sports = {};
      var testCats = {}, equipCats = {}, ratings = {};
      (defs.TACTIC_KINDS || []).forEach(function (k) { kinds[k.id] = k; });
      (defs.RULE_SECTIONS || []).forEach(function (k) { secs[k.id] = k; });
      (defs.TEST_CATEGORIES || []).forEach(function (c) { testCats[c.id] = c; });
      (defs.EQUIP_CATEGORIES || []).forEach(function (c) { equipCats[c.id] = c; });
      (defs.TEST_RATINGS || []).forEach(function (c) { ratings[c.id] = c; });
      ((r[6] && r[6].SPORTS) || []).forEach(function (s) { sports[s.id] = s; });
      hub.d = {
        kinds: kinds, secs: secs, sports: sports,
        testCats: testCats, equipCats: equipCats, ratings: ratings,
        tactics: [].concat((r[1] && r[1].SPORT_TACTICS) || [], (r[2] && r[2].SPORT_TACTICS_B) || []),
        rules: [].concat((r[3] && r[3].SPORT_RULES) || [], (r[4] && r[4].SPORT_RULES_B) || [], (r[5] && r[5].SPORT_RULES_C) || []),
        tests: [].concat((r[7] && r[7].SPORT_TESTS_GENERAL) || [], (r[8] && r[8].SPORT_TESTS_SPORT) || []),
        equipment: (r[9] && r[9].SPORT_EQUIPMENT) || []
      };
      hub.loading = null;
      return hub.d;
    }).catch(function (e) { hub.loading = null; throw e; });
    return hub.loading;
  }

  function hubSportName(d, id) { var s = d.sports[id]; return s ? (tr(s) || id) : (id || ''); }
  function hubKindName(d, id) { var k = d.kinds[id]; return k ? tr(k) : (id || ''); }

  function hubSportTag(d, list) {
    var arr = list || [];
    if (!arr.length || arr[0] === 'all') return L('كل الرياضات', 'All sports');
    return hubSportName(d, arr[0]);
  }

  function hubRows(d) {
    var q = hub.q.trim().toLowerCase();
    var rows = [];
    var k = hub.kind;
    function on(kk) { return k === 'all' || k === kk; }
    if (on('tactics')) {
      (d.tactics || []).forEach(function (t) {
        rows.push({
          id: t.id, name: tr(t.name), ic: 'target', k: 'tactics',
          meta: [hubSportName(d, t.sport), hubKindName(d, t.kind), lvlWord(t.level)].filter(Boolean).join(' · ')
        });
      });
    }
    if (on('rules')) {
      (d.rules || []).forEach(function (r) {
        rows.push({
          id: r.id, name: hubSportName(d, r.sport), ic: 'flag', k: 'rules',
          meta: L('قوانين ومقاسات', 'Rules & measurements') + ' · ' + secsLabel((r.sections || []).length)
        });
      });
    }
    if (on('tests')) {
      (d.tests || []).forEach(function (x) {
        if (hub.cat && x.category !== hub.cat) return;
        rows.push({
          id: x.id, name: tr(x.name), ic: 'check', k: 'tests',
          meta: [d.testCats && d.testCats[x.category] ? tr(d.testCats[x.category]) : '',
            hubSportTag(d, x.sports)].filter(Boolean).join(' · ')
        });
      });
    }
    if (on('equip')) {
      (d.equipment || []).forEach(function (x) {
        if (hub.cat && x.category !== hub.cat) return;
        rows.push({
          id: x.id, name: tr(x.name), ic: 'gear', k: 'equip',
          meta: [d.equipCats && d.equipCats[x.category] ? tr(d.equipCats[x.category]) : '', hubSportTag(d, x.sports)].filter(Boolean).join(' · ')
        });
      });
    }
    if (q) rows = rows.filter(function (x) { return (x.name + ' ' + x.meta).toLowerCase().indexOf(q) !== -1; });
    /* «الكل»: نخلط الأنواع والرياضات بدل سبع صفوف من نوع واحد */
    if (k === 'all') {
      var b = { tests: [], equip: [], rules: [], tactics: [] }, order = ['tests', 'equip', 'rules', 'tactics'];
      rows.forEach(function (r) { (b[r.k] || []).push(r); });
      var mix = [], go = true;
      while (go) { go = false; order.forEach(function (kk) { if (b[kk].length) { mix.push(b[kk].shift()); go = true; } }); }
      rows = mix;
    }
    return rows;
  }

  function hubListHtml(d) {
    var rows = hubRows(d);
    if (!rows.length) return libEmpty(L('لا توجد نتيجة', 'Nothing found'), L('اختر كلمة أخرى أو نوعًا آخر.', 'Try another word or another kind.'));
    return '<div class="v6-list">' + rows.map(function (x) {
      return '<button type="button" class="v6-row" data-vh-go="hubitem" data-vh-arg="' + esc(x.id) + '">' +
        '<span class="v6-av">' + ico(x.ic) + '</span>' +
        '<span class="v6-rt"><b>' + esc(x.name) + '</b><small>' + esc(x.meta) + '</small></span>' +
        '<span class="v6-rv">' + ico('chev') + '</span></button>';
    }).join('') + '</div>';
  }

  function hubCats(d) {
    return [['all', L('الكل', 'All')], ['tests', L('الاختبارات', 'Tests')], ['equip', L('الأدوات', 'Equipment')],
      ['rules', L('القوانين والمقاسات', 'Rules')], ['tactics', L('الجمل والخطط', 'Plays & tactics')]];
  }

  /* تصنيفات الاختبارات/الأدوات كتيرة (14–15)، فبتكون سطر واحد بيتسحب بالأفقي بدل ما تأخد 6 صفوف فوق القائمة. */
  function catChips(list, active, act) {
    return '<div class="vh-chips" style="flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:4px">' +
      list.map(function (c) {
        return '<button type="button" style="flex:0 0 auto;white-space:nowrap"' + (c[0] === active ? ' class="on"' : '') +
          ' data-vh-act="' + (act || 'cat') + '" data-cat="' + esc0(c[0]) + '">' + esc(c[1]) + '</button>';
      }).join('') + '</div>';
  }

  function hubCatChips(d) {
    if (hub.kind === 'tests') {
      var out = [['', L('كل التصنيفات', 'All categories')]];
      Object.keys(d.testCats || {}).forEach(function (k) {
        if ((d.tests || []).some(function (x) { return x.category === k; })) out.push([k, tr(d.testCats[k])]);
      });
      return out;
    }
    if (hub.kind === 'equip') {
      var o = [['', L('كل التصنيفات', 'All categories')]];
      Object.keys(d.equipCats || {}).forEach(function (k) {
        if ((d.equipment || []).some(function (x) { return x.category === k; })) o.push([k, tr(d.equipCats[k])]);
      });
      return o;
    }
    return [];
  }

  async function paintHub(box, again) {
    box.__vhH = { retry: function () { box.innerHTML = loadingCard(); again(); } };
    var d;
    try { d = await loadHub(); }
    catch (e) { box.innerHTML = errorCard(e); return; }

    var k0 = hub.kind, c0 = hub.cat;
    hub.kind = 'all'; hub.cat = '';
    var total = hubRows(d).length;
    hub.kind = k0; hub.cat = c0;
    var cats = hubCatChips(d);
    box.innerHTML =
      head(L('مكتبة الرياضة', 'Sport library'), L('التمارين', 'Exercises'), { back: 'home' }) +
      libBig(total, L('في المكتبة', 'in the library')) +
      catChips(hubCats(d), hub.kind, 'kind') +
      (cats.length ? catChips(cats, hub.cat) : '') +
      libFind('q', hub.q, L('ابحث بالاسم أو الرياضة', 'Search by name or sport')) +
      '<div data-vh-list>' + hubListHtml(d) + '</div>';

    var listEl = box.querySelector('[data-vh-list]');
    function repaint() { if (listEl) listEl.innerHTML = hubListHtml(d); }
    box.__vhH['in:q'] = function (el) {
      hub.q = el.value || '';
      repaint();
      var x = box.querySelector('.vh-findx');
      if (x) x.hidden = !hub.q;
    };
    box.__vhH.clearq = function () { hub.q = ''; again(); };
    box.__vhH.kind = function (el) { hub.kind = el.getAttribute('data-cat') || 'all'; hub.cat = ''; again(); };
    box.__vhH.cat = function (el) { hub.cat = el.getAttribute('data-cat') || ''; again(); };
  }

  S['hub'] = {
    nav: 'today', ar: 'مكتبة الرياضة', en: 'Sport library',
    render: function (ctx) { if (ctx) CTX = ctx;
      return '<div class="vh" data-vh-body="hub">' + loadingCard() + '</div>';
    },
    onMount: function (root, ctx) { if (ctx) CTX = ctx; mountBody(root, 'hub', paintHub); }
  };

  function kvRow(label, value) {
    if (!value) return '';
    return '<div class="vh-kv"><b>' + esc(label) + '</b><span>' + esc(value) + '</span></div>';
  }

  function ltr(v) {
    return '<span dir="ltr" style="unicode-bidi:isolate">' + esc0(v) + '</span>';
  }

  /* الخطوات المرقمة بتتقسم لقائمة حقيقية: الأقواس الملتصقة بالرقم كانت بتتقلب في العربي وتنفصل عنه. */
  function numberedParts(t) {
    var v = String(t || '').trim();
    if (!/^\s*\d{1,2}\)\s/.test(v)) return [];
    var parts = v.split(/\s*\d{1,2}\)\s*/).filter(function (x) { return x && x.trim(); });
    return parts.length >= 2 ? parts : [];
  }

  function stepsBlock(label, text) {
    var parts = numberedParts(text);
    if (!parts.length) return kvRow(label, text);
    return '<div class="v6-sec"><span>' + esc(label) + '</span></div><ol class="vh-steps">' +
      parts.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
  }

  function hubTestHtml(d, x) {
    var cat = d.testCats && d.testCats[x.category] ? tr(d.testCats[x.category]) : '';
    var out = head(tr(x.name), cat, { back: 'hub' });
    var tags = [];
    if (x.unit) tags.push(esc(L('الوحدة', 'Unit')) + ' ' + ltr(x.unit));
    if (x.better === 'lower') tags.push(esc(L('الأقل أفضل', 'Lower is better')));
    else if (x.better === 'higher') tags.push(esc(L('الأعلى أفضل', 'Higher is better')));
    if (tags.length) out += '<div class="vh-tags">' + tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>';
    out += '<div class="vh-kvs">' +
      kvRow(L('لمن', 'For'), tr(x.population)) +
      kvRow(L('بيقيس', 'Measures'), tr(x.measures)) +
      kvRow(L('الأدوات', 'Equipment'), (x.equipment || []).map(tr).filter(Boolean).join(' · ')) +
      '</div>' +
      stepsBlock(L('الخطوات', 'Protocol'), tr(x.protocol));
    (x.norms || []).forEach(function (n) {
      var sub = esc(tr(n.group));
      if (n.age) sub += ' · ' + ltr(n.age[0] + '–' + n.age[1]) + ' ' + esc(L('سنة', 'y'));
      if (n.sex && n.sex !== 'any') sub += ' · ' + esc(n.sex === 'male' ? L('رجال', 'Men') : L('نساء', 'Women'));
      out += '<div class="v6-sec"><span>' + sub + '</span></div><div class="vh-kvs">' +
        (n.bands || []).map(function (b) {
          var r = d.ratings && d.ratings[b.r];
          var range = (b.min != null && b.max != null) ? b.min + ' – ' + b.max : (b.min != null ? '≥ ' + b.min : '< ' + b.max);
          var dot = r ? '<i style="display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:6px;background:' + r.color + '"></i>' : '';
          return '<div class="vh-kv"><b>' + dot + esc(r ? tr(r) : b.r) + '</b><span>' + ltr(range) + '</span></div>';
        }).join('') + '</div>';
    });
    if (x.source) out += '<p class="vh-src">' + ico('book') + '<span>' + esc(x.source) + '</span></p>';
    if (tr(x.notes)) {
      var np = numberedParts(tr(x.notes));
      out += '<div class="v6-sec"><span>' + esc(L('ملاحظات', 'Notes')) + '</span></div>' +
        (np.length ? '<ol class="vh-steps">' + np.map(function (x2) { return '<li>' + esc(x2) + '</li>'; }).join('') + '</ol>'
          : '<p class="vh-p">' + esc(tr(x.notes)) + '</p>');
    }
    return out;
  }

  function hubEquipHtml(d, x) {
    var cat = d.equipCats && d.equipCats[x.category] ? tr(d.equipCats[x.category]) : '';
    var out = head(tr(x.name), cat, { back: 'hub' });
    var sports = (x.sports || []).map(function (s) { return s === 'all' ? L('كل الرياضات', 'All sports') : hubSportName(d, s); }).filter(Boolean);
    if (sports.length) out += '<div class="vh-tags">' + sports.map(function (s) { return '<span>' + esc(s) + '</span>'; }).join('') + '</div>';
    out += '<div class="vh-kvs">' +
      kvRow(L('الاستخدام', 'Use'), tr(x.use)) +
      kvRow(L('المقاسات والمواصفات', 'Specs'), tr(x.specs)) +
      kvRow(L('الأمان', 'Safety'), tr(x.safety)) +
      '</div>';
    return out;
  }

  function hubItemHtml(d, id) {
    var tx = (d.tests || []).filter(function (x) { return x.id === id; })[0];
    if (tx) return hubTestHtml(d, tx);
    var eq = (d.equipment || []).filter(function (x) { return x.id === id; })[0];
    if (eq) return hubEquipHtml(d, eq);
    var t = d.tactics.filter(function (x) { return x.id === id; })[0];
    if (t) {
      var out = head(tr(t.name), hubSportName(d, t.sport), { back: 'hub' });
      out += '<p class="vh-p">' + esc(tr(t.desc)) + '</p>';
      out += '<div class="vh-tags"><span>' + esc(hubKindName(d, t.kind)) + '</span><span>' + esc(lvlWord(t.level)) + '</span></div>';
      if (tr(t.when)) out += '<div class="v6-sec"><span>' + L('متى تستخدمه', 'When to use it') + '</span></div><p class="vh-p">' + esc(tr(t.when)) + '</p>';
      if ((t.steps || []).length) {
        out += '<div class="v6-sec"><span>' + L('الخطوات', 'Steps') + '</span></div><ol class="vh-steps">' +
          t.steps.map(function (s) { return '<li>' + esc(tr(s)) + '</li>'; }).join('') + '</ol>';
      }
      if ((t.cues || []).length) {
        out += '<div class="v6-sec"><span>' + L('نقاط تعليمية', 'Coaching cues') + '</span></div><div class="vh-cues">' +
          t.cues.map(function (s) { return '<p class="vh-cue">' + esc(tr(s)) + '</p>'; }).join('') + '</div>';
      }
      return out;
    }
    var r = d.rules.filter(function (x) { return x.id === id; })[0];
    if (!r) return head(L('العنصر غير موجود', 'Item not found'), L('مكتبة الرياضة', 'Sport library'), { back: 'hub' }) +
      libEmpty(L('العنصر غير موجود', 'Item not found'), L('ارجع إلى المكتبة واختر عنصرًا آخر.', 'Go back to the library and pick another item.'));
    var h = head(hubSportName(d, r.sport), L('قوانين ومقاسات', 'Rules & measurements'), { back: 'hub' });
    (r.sections || []).forEach(function (s) {
      var nm = d.secs[s.id] ? tr(d.secs[s.id]) : s.id;
      h += '<div class="v6-sec"><span>' + esc(nm) + '</span></div><div class="vh-kvs">' +
        (s.items || []).map(function (it) {
          return '<div class="vh-kv"><b>' + esc(tr(it.label)) + '</b><span>' + esc(tr(it.value)) + '</span></div>';
        }).join('') + '</div>';
    });
    if (r.source) h += '<p class="vh-src">' + ico('book') + '<span>' + esc(r.source) + '</span></p>';
    return h;
  }

  async function paintHubItem(box, again) {
    box.__vhH = { retry: function () { box.innerHTML = loadingCard(); again(); } };
    var d;
    try { d = await loadHub(); }
    catch (e) { box.innerHTML = errorCard(e); return; }
    box.innerHTML = hubItemHtml(d, pick.hubitem || hub.id);
  }

  S['hubitem'] = {
    nav: 'today', ar: 'قانون أو خطة', en: 'Rule or play',
    render: function (ctx) { if (ctx) CTX = ctx; return '<div class="vh" data-vh-body="hubitem">' + loadingCard() + '</div>'; },
    onMount: function (root, ctx) { if (ctx) CTX = ctx; mountBody(root, 'hubitem', paintHubItem); }
  };

  /* ---------------- 7) المكملات والفيتامينات ---------------- */
  var DISC_SUPP = 'هذه المكتبة مرجع تعليمي وليست وصفة طبية. من لديه حالة مرضية أو يتناول دواءً أو حامل أو مرضعة، فليعد إلى طبيب أو أخصائي تغذية إكلينيكي قبل أي مكمل. الطعام أولًا، والمكمل يسدّ نقصًا ولا يبني برنامجًا.';
  var DISC_SUPP_EN = 'This library is educational reference, not a prescription. Anyone with a medical condition, on medication, pregnant or breastfeeding should see a doctor or a clinical dietitian before any supplement. Food comes first; a supplement fills a gap, it does not build a program.';

  async function loadSupp() {
    if (supp.d) return supp.d;
    if (supp.loading) return supp.loading;
    supp.loading = Promise.all([import('./supplement-library.js'), import('./library/supplements-extra.js')])
      .then(function (r) {
        var base = (r[0] && r[0].SUPPLEMENT_LIBRARY) || [];
        var extra = (r[1] && r[1].SUPPLEMENT_LIBRARY_EXTRA) || [];
        supp.d = {
          cats: (r[0] && r[0].SUPPLEMENT_CATEGORIES) || {},
          grades: (r[0] && r[0].EVIDENCE_GRADES) || {},
          items: [].concat(base, extra)
        };
        supp.loading = null;
        return supp.d;
      }).catch(function (e) { supp.loading = null; throw e; });
    return supp.loading;
  }

  function suppCatName(d, id) { var c = d.cats[id]; return c ? tr(c) : (id || ''); }
  function suppGrade(d, id) { var g = d.grades[id]; return g ? tr(g) : ''; }
  function suppName(x) { return isAr() ? (x.ar || x.en || '') : (x.en || x.ar || ''); }

  function suppRows(d) {
    var q = supp.q.trim().toLowerCase();
    var list = d.items.filter(function (x) {
      if (supp.cat && x.cat !== supp.cat) return false;
      if (!q) return true;
      return (suppName(x) + ' ' + tr(x.use) + ' ' + suppCatName(d, x.cat)).toLowerCase().indexOf(q) !== -1;
    });
    /* «الكل»: نخلط التصنيفات بدل ما القايمة تبان كلها بروتينات */
    if (!supp.cat && !q) {
      var b = {}, order = Object.keys(d.cats || {});
      list.forEach(function (x) { (b[x.cat] = b[x.cat] || []).push(x); });
      var mix = [], go = true;
      while (go) { go = false; order.forEach(function (k) { if (b[k] && b[k].length) { mix.push(b[k].shift()); go = true; } }); }
      list = mix;
    }
    return list;
  }

  /* أرقام لاتينية معزولة جوّه نص عربي — نفس اللي بيحصل في باقي الشاشات */
  function isoNum(s) {
    return String(s).replace(/[0-9]+/g, function (d) { return '<span dir="ltr" style="unicode-bidi:isolate">' + d + '</span>'; });
  }

  function suppListHtml(d) {
    var rows = suppRows(d);
    if (!rows.length) return libEmpty(L('لا توجد نتيجة', 'Nothing found'), L('اختر كلمة أخرى أو تصنيفًا آخر.', 'Try another word or another category.'));
    return '<div class="v6-list">' + rows.map(function (x) {
      var g = suppGrade(d, x.grade);
      return '<button type="button" class="v6-row supp-plain" data-vh-go="suppitem" data-vh-arg="' + esc(x.id) + '">' +
        '<span class="v6-rt"><b>' + isoNum(esc(suppName(x))) + '</b><small>' + esc(suppCatName(d, x.cat) + (g ? ' · ' + g : '')) + '</small></span>' +
        '<span class="v6-rv">' + ico('chev') + '</span></button>';
    }).join('') + '</div>';
  }

  function suppCats(d) {
    var out = [['', L('الكل', 'All')]];
    Object.keys(d.cats).forEach(function (k) {
      var has = d.items.some(function (x) { return x.cat === k; });
      if (has) out.push([k, suppCatName(d, k)]);
    });
    return out;
  }

  async function paintSupp(box, again) {
    box.__vhH = { retry: function () { box.innerHTML = loadingCard(); again(); } };
    var d;
    try { d = await loadSupp(); }
    catch (e) { box.innerHTML = errorCard(e); return; }

    box.innerHTML =
      head(L('المكملات والفيتامينات', 'Supplements & vitamins'), L('مكتبة تعليمية', 'Educational library'), { back: 'home' }) +
      disclaim(L(DISC_SUPP, DISC_SUPP_EN)) +
      libBig(suppRows({ cats: d.cats, grades: d.grades, items: d.items }).length, L('في المكتبة', 'in the library')) +
      catChips(suppCats(d), supp.cat) +
      libFind('q', supp.q, L('ابحث عن مكمل أو فيتامين', 'Search a supplement or vitamin')) +
      '<div data-vh-list>' + suppListHtml(d) + '</div>';

    var listEl = box.querySelector('[data-vh-list]');
    function repaint() { if (listEl) listEl.innerHTML = suppListHtml(d); }
    box.__vhH['in:q'] = function (el) {
      supp.q = el.value || '';
      repaint();
      var x = box.querySelector('.vh-findx');
      if (x) x.hidden = !supp.q;
    };
    box.__vhH.clearq = function () { supp.q = ''; again(); };
    box.__vhH.cat = function (el) { supp.cat = el.getAttribute('data-cat') || ''; again(); };
  }

  S['supplements'] = {
    nav: 'food', ar: 'المكملات والفيتامينات', en: 'Supplements & vitamins',
    render: function (ctx) { if (ctx) CTX = ctx; return '<div class="vh" data-vh-body="supplements">' + loadingCard() + '</div>'; },
    onMount: function (root, ctx) { if (ctx) CTX = ctx; mountBody(root, 'supplements', paintSupp); }
  };

  async function paintSuppItem(box, again) {
    box.__vhH = { retry: function () { box.innerHTML = loadingCard(); again(); } };
    var d;
    try { d = await loadSupp(); }
    catch (e) { box.innerHTML = errorCard(e); return; }
    var x = d.items.filter(function (it) { return it.id === (pick.suppitem || supp.id); })[0];
    if (!x) {
      box.innerHTML = head(L('المكمل غير موجود', 'Supplement not found'), L('المكملات والفيتامينات', 'Supplements'), { back: 'supplements' }) +
        libEmpty(L('المكمل غير موجود', 'Supplement not found'), L('ارجع إلى المكتبة واختر مكملًا آخر.', 'Go back to the library and pick another supplement.'));
      return;
    }
    var g = suppGrade(d, x.grade);
    var out = head(suppName(x), suppCatName(d, x.cat), { back: 'supplements' });
    if (g) out += '<div class="vh-tags"><span class="vh-grade ' + esc(x.grade) + '">' + esc(g) + '</span></div>';
    out += '<div class="vh-kvs">';
    if (tr(x.dose)) out += '<div class="vh-kv"><b>' + L('الجرعة الشائعة', 'Common dose') + '</b><span>' + esc(tr(x.dose)) + '</span></div>';
    if (tr(x.when)) out += '<div class="vh-kv"><b>' + L('التوقيت', 'Timing') + '</b><span>' + esc(tr(x.when)) + '</span></div>';
    if (tr(x.use)) out += '<div class="vh-kv"><b>' + L('يُستخدم لـ', 'Used for') + '</b><span>' + esc(tr(x.use)) + '</span></div>';
    if (tr(x.care)) out += '<div class="vh-kv"><b>' + L('تحذيرات', 'Warnings') + '</b><span>' + esc(tr(x.care)) + '</span></div>';
    out += '</div>' + disclaim(L(DISC_SUPP, DISC_SUPP_EN));
    box.innerHTML = out;
  }

  S['suppitem'] = {
    nav: 'food', ar: 'مكمل', en: 'Supplement',
    render: function (ctx) { if (ctx) CTX = ctx; return '<div class="vh" data-vh-body="suppitem">' + loadingCard() + '</div>'; },
    onMount: function (root, ctx) { if (ctx) CTX = ctx; mountBody(root, 'suppitem', paintSuppItem); }
  };

})();

/* ===== حرس ضد السبينر الأبدي =====
   «جارٍ تحميل بياناتك…» كان ممكن يقعد للأبد لو وعد التحميل ماوصلش
   (حساب بلا برنامج/بلا بيانات). بعد 8 ثواني بنستبدله بحالة فاضية حقيقية
   فيها زرار إعادة محاولة، مش سبينر. */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__vhLoadWatch) return;
  window.__vhLoadWatch = true;
  function sweep() {
    try {
      var els = document.querySelectorAll('.v6-card.vh-load');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        /* اتأخر؟ بنكتب الحالة الفاضية جوه نفس العنصر (مش بنستبدله)، عشان لو
           البيانات وصلت متأخر وموديول الصحة كتب فيها، الكتابة بتغلب فورًا. */
        if (el.querySelector('.vh-spin')) {
          if (!el.__since) el.__since = Date.now();
          if (Date.now() - el.__since >= 8000 && !el.__slow) {
            el.__slow = true;
            var en = document.documentElement.lang === 'en';
            el.innerHTML = '<div class="v6-card-h"><b>' + (en ? 'Nothing yet' : 'لسه مفيش بيانات') + '</b></div>' +
              '<p class="v6-hint">' + (en
                ? 'Nothing to show yet. Once you have a program or measurements, they appear here.'
                : 'لسه مفيش بيانات كفاية نعرضها. لو عندك برنامج أو قياسات، هتظهر هنا أول ما تتسجل.') + '</p>';
          }
        } else {
          /* البيانات وصلت (أو الشاشة اترسمت من جديد): بنصفّر الحرس */
          el.__since = 0; el.__slow = false;
        }
      }
    } catch (e) {}
  }
  setInterval(sweep, 2000);
  try { setTimeout(sweep, 9000); } catch (e) {}
})();
