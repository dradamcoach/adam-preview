/* ============================================================
   ADAM+ v6 — 17 تاب طبقة ADAM+ بالشكل الجديد
   ------------------------------------------------------------
   ملف مستقل: مابيلمسش adam-v6.js ولا app.js ولا أي ملف تاني.
   بيسجّل الشاشات في window.ADAMV6_SCREENS بالعقد المتفق عليه:
     { nav, cta, ar, en, render(ctx), onMount(root, ctx) }
   ctx = { data, state, L, ico, go(screen, nav), refresh() }
   البيانات الحقيقية من نفس اللي التابات القديمة كانت بتقراه:
     checkins/{email}.plus   (حالة ADAM+ كلها)
     clients/{email}         (الاسم والصورة والبيانات)
     events + events/{id}/joins   (الطلعات)
     providerPublic          (المتخصصين)
   والمحتوى من مكتبات المشروع نفسها (مكتبة التمارين الموحّدة، الأغذية،
   الرحلات، التحديات، الوصفات، الإطالة، المحطات، الاختبارات، الميكانيكا).
   ============================================================ */
(function () {
  'use strict';

  var R = window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  var C = null;                 /* الـctx الحالي وقت الرسم */
  var el = (typeof document !== 'undefined') ? document.documentElement : null;

  /* ---------------- أدوات ---------------- */
  function L(ar, en) {
    if (C && typeof C.L === 'function') return C.L(ar, en);
    return (el && el.lang === 'en') ? en : ar;
  }
  function ico(n, cls) { return (C && typeof C.ico === 'function') ? C.ico(n, cls) : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function refresh() { if (C && typeof C.refresh === 'function') C.refresh(); }
  function go(screen, nav) { if (C && typeof C.go === 'function') C.go(screen, nav); }
  function stamp(d) {
    d = d || new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function addDays(s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return stamp(d); }
  function daysBetween(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000); }
  var WD_AR = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  var WD_EN = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  var WD_SHORT_AR = ['سبت', 'حد', 'اثنين', 'ثلاث', 'أربع', 'خميس', 'جمعة'];
  function dayIdx(d) { return (d.getDay() + 1) % 7; }   /* السبت = 0 */
  function wdName(i, short) {
    if (L('ar', 'en') === 'en') return short ? WD_EN[i].slice(0, 3) : WD_EN[i];
    return short ? WD_SHORT_AR[i] : WD_AR[i];
  }
  function n2(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function r5(v) { return Math.round(n2(v) * 2) / 2; }

  /* ---------------- رسومات ADAM للحالات الفاضية ----------------
     كلها SVG مرسومة هنا: لا يوجد صور مؤقتة ولا مربعات رمادية. */
  var ART = {
    /* شخصية ADAM الرياضية بوضعية جري */
    run: '<svg viewBox="0 0 132 110" fill="none"><circle cx="66" cy="52" r="40" stroke="rgba(60,232,132,.18)" stroke-width="1.5"/>' +
      '<circle cx="74" cy="24" r="8" fill="#12222c" stroke="#3ce884" stroke-width="2"/>' +
      '<path d="M72 34c-5 3-8 8-9 14l-3 10" stroke="#3ce884" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M60 58l-2 12 8 10 4 12" stroke="#3ce884" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M58 70l12-4 8 8 10 4" stroke="#3ce884" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M30 88h72" stroke="rgba(140,180,200,.35)" stroke-width="2" stroke-dasharray="4 6"/>' +
      '<path d="M96 40h8M100 36v8" stroke="#3ce884" stroke-width="2.4" stroke-linecap="round"/></svg>',
    /* طبق وأكل */
    food: '<svg viewBox="0 0 132 110" fill="none"><ellipse cx="66" cy="74" rx="40" ry="12" fill="rgba(60,232,132,.10)" stroke="rgba(60,232,132,.35)" stroke-width="1.6"/>' +
      '<path d="M44 66c4-14 18-22 22-22s18 8 22 22" stroke="#3ce884" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="60" cy="56" r="5" fill="#3ce884" opacity=".85"/><circle cx="74" cy="52" r="4" fill="#ffb03a" opacity=".85"/>' +
      '<path d="M92 30v18M88 30c0 6 8 6 8 0" stroke="rgba(140,180,200,.6)" stroke-width="2" stroke-linecap="round"/></svg>',
    /* موقع/طلعة */
    event: '<svg viewBox="0 0 132 110" fill="none"><path d="M66 22c-14 0-24 10-24 23 0 16 24 33 24 33s24-17 24-33c0-13-10-23-24-23z" fill="rgba(60,232,132,.12)" stroke="#3ce884" stroke-width="2.4"/>' +
      '<circle cx="66" cy="45" r="8" fill="none" stroke="#3ce884" stroke-width="2.4"/>' +
      '<path d="M28 88h76" stroke="rgba(140,180,200,.35)" stroke-width="2" stroke-dasharray="4 6"/></svg>',
    /* رسم بياني */
    chart: '<svg viewBox="0 0 132 110" fill="none"><path d="M26 84V28M26 84h84" stroke="rgba(140,180,200,.35)" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="38" y="62" width="12" height="22" rx="4" fill="rgba(60,232,132,.35)"/>' +
      '<rect x="58" y="48" width="12" height="36" rx="4" fill="rgba(60,232,132,.55)"/>' +
      '<rect x="78" y="36" width="12" height="48" rx="4" fill="#3ce884"/>' +
      '<path d="M34 44l22-8 18 6 22-14" stroke="#3ce884" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 5"/></svg>',
    /* إصابة/تنعميل */
    care: '<svg viewBox="0 0 132 110" fill="none"><path d="M66 26c11 8 22 18 22 32 0 12-10 22-22 22s-22-10-22-22c0-14 11-24 22-32z" fill="rgba(60,232,132,.10)" stroke="#3ce884" stroke-width="2.4"/>' +
      '<path d="M56 56h20M66 46v20" stroke="#3ce884" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M30 88h72" stroke="rgba(140,180,200,.35)" stroke-width="2" stroke-dasharray="4 6"/></svg>',
    /* بحث */
    search: '<svg viewBox="0 0 132 110" fill="none"><circle cx="60" cy="50" r="24" stroke="#3ce884" stroke-width="2.6"/>' +
      '<path d="M78 68l16 16" stroke="#3ce884" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M50 50h20M60 40v20" stroke="rgba(140,180,200,.55)" stroke-width="2" stroke-linecap="round"/></svg>',
    /* موسيقى */
    music: '<svg viewBox="0 0 132 110" fill="none"><circle cx="52" cy="70" r="10" fill="rgba(60,232,132,.2)" stroke="#3ce884" stroke-width="2.4"/>' +
      '<circle cx="86" cy="62" r="10" fill="rgba(60,232,132,.2)" stroke="#3ce884" stroke-width="2.4"/>' +
      '<path d="M62 70V38l34-8v32" stroke="#3ce884" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M62 46l34-8" stroke="rgba(140,180,200,.5)" stroke-width="2"/></svg>',
    /* تايمر/محطات */
    timer: '<svg viewBox="0 0 132 110" fill="none"><circle cx="66" cy="58" r="26" stroke="#3ce884" stroke-width="2.6"/>' +
      '<path d="M66 44v14l9 6" stroke="#3ce884" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M56 24h20M66 24v8" stroke="rgba(140,180,200,.6)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M30 88h72" stroke="rgba(140,180,200,.35)" stroke-width="2" stroke-dasharray="4 6"/></svg>',
    /* رحلة/طريق */
    path: '<svg viewBox="0 0 132 110" fill="none"><path d="M34 86c0-16 14-18 20-30s-2-24 12-30 26 0 30 10" stroke="#3ce884" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="6 7"/>' +
      '<circle cx="34" cy="88" r="5" fill="#3ce884"/><circle cx="96" cy="36" r="5" fill="#3ce884"/>' +
      '<path d="M84 30l12 6-12 6z" fill="rgba(60,232,132,.5)"/></svg>',
    /* ملف شخصي */
    person: '<svg viewBox="0 0 132 110" fill="none"><circle cx="66" cy="44" r="15" fill="#12222c" stroke="#3ce884" stroke-width="2.4"/>' +
      '<path d="M38 88c4-16 14-24 28-24s24 8 28 24" stroke="#3ce884" stroke-width="2.8" stroke-linecap="round"/>' +
      '<circle cx="66" cy="58" r="40" stroke="rgba(60,232,132,.12)" stroke-width="1.4"/></svg>'
  };
  function artBox(kind, w) {
    return '<div class="v6p-art" style="' + (w ? 'width:' + w + 'px;' : '') + '">' + (ART[kind] || ART.person) + '</div>';
  }
  /* حالة فاضية: رسمة + عنوان + سطر + زرار اختياري */
  function emptyBox(kind, title, line, action) {
    return '<div class="v6p-empty">' + artBox(kind) + '<b>' + esc(title) + '</b>' +
      (line ? '<p>' + esc(line) + '</p>' : '') + (action || '') + '</div>';
  }
  /* صورة الشخص في دايرة جنب الاسم — الحرف الأول لو لا يوجد صورة */
  function av(name, photo, size) {
    var cls = 'v6p-av' + (size ? ' ' + size : '');
    var letter = String(name || '').trim().charAt(0) || '·';
    if (photo) return '<span class="' + cls + '"><img src="' + esc(photo) + '" alt="' + esc(name || '') + '" loading="lazy"></span>';
    return '<span class="' + cls + '" aria-hidden="true">' + esc(letter) + '</span>';
  }
  function who(name, photo, sub, size) {
    return '<span class="v6p-who">' + av(name, photo, size) + '<span class="v6p-wn"><b>' + esc(name || '') + '</b>' +
      (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></span>';
  }
  /* أي رقم أو رمز لاتيني بيتعرض لوحده في اتجاه LTR عشان الترتيب ما يتقلبش */
  function nb(v) { return '<bdi dir="ltr" class="v6p-nb">' + esc(String(v)) + '</bdi>'; }
  /* الوحدة معزولة لوحدها جنب الرقم — ما تتقلبش ولا تلزق فيه */
  function un(a, b) { return '<span class="unit">' + L(a, b) + '</span>'; }
  // Wrap any Latin/digit/symbol run that would scramble inside RTL prose.
  function iso(t) {
    var re = /([A-Za-z]{2,})[ \u00a0](\+?[0-9\u0660-\u0669][0-9\u0660-\u0669+\-\u2013.\/%]*)|\+?[A-Za-z0-9\u0660-\u0669][A-Za-z0-9\u0660-\u0669+\-\u2013.\/%]*/g;
    return String(t).replace(re, function (m, w, num) {
      if (w && num) return '<bdi dir="ltr" class="v6p-nb">' + w + ' ' + num + '</bdi>';
      var lat = /[A-Za-z]/.test(m), dig = /[0-9\u0660-\u0669]/.test(m), sym = /[+\-\u2013.\/%]/.test(m);
      if ((lat && dig) || (dig && sym) || (lat && sym)) return '<bdi dir="ltr" class="v6p-nb">' + m + '</bdi>';
      return m;
    });
  }
  function headBack(title, sub, pill, back) {
    return '<div class="v6p-head"><div class="v6p-hl">' + (sub ? '<small>' + esc(sub) + '</small>' : '') +
      '<h1>' + esc(title) + '</h1></div>' +
      (pill || '') + (back ? '<button type="button" class="v6-back" data-v6p-back="' + esc(back) + '">' + ico('chev') + '</button>' : '') + '</div>';
  }

  /* ============================================================
     البيانات: نفس المستندات اللي التابات القديمة كانت بتقراها
     ============================================================ */
  var FB = {
    app: 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js',
    fs: 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js',
    auth: 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js'
  };
  var fbx = null;
  function fb() {
    if (fbx) return fbx;
    fbx = (async function () {
      var A = await import(FB.app), F = await import(FB.fs), U = await import(FB.auth);
      var app = A.getApp();
      var db = F.getFirestore(app);
      var u = null;
      try { u = U.getAuth(app).currentUser; } catch (e) { u = null; }
      return { F: F, db: db, email: (u && u.email) ? String(u.email).toLowerCase() : '' };
    })();
    return fbx;
  }

  /* الحالة: {ready, err, s(plus), client, email} */
  var ST = { ready: false, err: null, s: blankState(), client: null, email: '', painted: false };
  /* جسر بديل للتجربة (ديمو): لو الصفحة حطّت window.ADAMV6PLUS_BRIDGE بنستخدمه
     بدل فايربيس. التطبيق نفسه مابيشوفش الحاجة دي. */
  var BR = null;

  function blankState() {
    return { v: 1, ts: 0, profile: null, set: null, journey: null, train: null, nutri: null,
      checkins: {}, habits: null, pain: [], foodq: {}, fast: null, fastDone: 0,
      ramadan: false, travel: false, goal: '', chals: {}, weekly: null, weeksDone: 0,
      sessions: [], fav: {}, rswap: {}, cart: {}, grocery: {}, stretch: { days: {} },
      circ: { list: [] }, ctests: [], music: null, watch: null, skipProfile: false };
  }
  function mergeState(s) {
    var out = blankState();
    if (s && typeof s === 'object') Object.keys(s).forEach(function (k) { out[k] = s[k]; });
    if (!out.checkins || typeof out.checkins !== 'object') out.checkins = {};
    if (!out.chals || typeof out.chals !== 'object') out.chals = {};
    if (!out.fav || typeof out.fav !== 'object') out.fav = {};
    if (!out.rswap || typeof out.rswap !== 'object') out.rswap = {};
    if (!out.cart || typeof out.cart !== 'object') out.cart = {};
    if (!out.grocery || typeof out.grocery !== 'object') out.grocery = {};
    if (!out.foodq || typeof out.foodq !== 'object') out.foodq = {};
    if (!Array.isArray(out.sessions)) out.sessions = [];
    if (!Array.isArray(out.pain)) out.pain = [];
    if (!Array.isArray(out.ctests)) out.ctests = [];
    if (!out.stretch || typeof out.stretch !== 'object') out.stretch = { days: {} };
    if (!out.stretch.days || typeof out.stretch.days !== 'object') out.stretch.days = {};
    if (!out.circ || typeof out.circ !== 'object') out.circ = { list: [] };
    if (!Array.isArray(out.circ.list)) out.circ.list = [];
    return out;
  }

  function settle() {
    if (ST.painted) return;
    ST.painted = true;
    refresh();
  }
  var loading = null;
  function loadUser(force) {
    if (loading && !force) return loading;
    if (ST.ready && !force) return Promise.resolve(ST);
    loading = (async function () {
      var src = BR || window.ADAMV6PLUS_BRIDGE;
      if (src && typeof src.load === 'function') {
        var r = await src.load();
        ST.email = (r && r.email) || '';
        ST.s = mergeState(r && r.state);
        ST.client = (r && r.client) || null;
        ST.ready = true; ST.err = null; settle();
        return ST;
      }
      var c = await fb();
      if (!c.email) { ST.err = 'no-user'; ST.ready = true; ST.s = mergeState(null); settle(); return ST; }
      ST.email = c.email;
      var F = c.F, db = c.db;
      var res = await Promise.all([
        F.getDoc(F.doc(db, 'checkins', c.email)).then(function (sn) { return sn.exists() ? sn.data() : null; }).catch(function () { return undefined; }),
        F.getDoc(F.doc(db, 'clients', c.email)).then(function (sn) { return sn.exists() ? sn.data() : null; }).catch(function () { return undefined; })
      ]);
      var ck = res[0], cl = res[1];
      if (ck === undefined && cl === undefined) { ST.err = 'read'; ST.ready = true; ST.s = mergeState(null); settle(); return ST; }
      ST.s = mergeState(ck && ck.plus);
      ST.client = cl || null;
      ST.ready = true; ST.err = null; settle();
      return ST;
    })().catch(function (e) { ST.err = 'load'; ST.ready = true; if (!ST.s) ST.s = mergeState(null); settle(); return ST; });
    return loading;
  }
  /* حفظ: دمج على نفس المستند (زي القديم بالظبط) */
  var saveTimer = null;
  function save(patch) {
    if (patch) Object.assign(ST.s, patch);
    ST.s.ts = Date.now();
    var src = BR || window.ADAMV6PLUS_BRIDGE;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        if (src && typeof src.save === 'function') { src.save(ST.s); return; }
        fb().then(function (c) {
          if (!c.email) return;
          var F = c.F;
          return F.setDoc(F.doc(c.db, 'checkins', c.email), { plus: ST.s }, { merge: true });
        }).catch(function () { /* الحفظ المحلي كفاية دلوقتي */ });
      } catch (e) { /* تجاهل */ }
    }, 900);
  }
  function profile() {
    var p = ST.s && ST.s.profile ? ST.s.profile : {};
    var cl = ST.client || {};
    var name = p.name || cl.name || cl.fullName || (ST.email ? ST.email.split('@')[0] : '');
    var photo = p.photo || cl.photo || cl.photoURL || cl.avatar || '';
    var age = n2(p.age) || n2(cl.age) || 0;
    var sex = p.sex || cl.sex || cl.gender || 'm';
    var weight = n2(p.weight) || n2(cl.weight) || 0;
    var height = n2(p.height) || n2(cl.height) || 0;
    var act = n2(p.act) || 1.375;
    var goal = p.goal || cl.goal || 'maintain';
    return { name: name, photo: photo, age: age, sex: sex, weight: weight, height: height, act: act, goal: goal, phone: p.phone || cl.phone || '' };
  }

  /* ============================================================
     المحتوى: مكتبات المشروع (بتحمّل مرة واحدة)
     ============================================================ */
  var MOD = {}, MODP = {};
  function mod(name) {
    if (MOD[name]) return Promise.resolve(MOD[name]);
    if (MODP[name]) return MODP[name];
    var p = (async function () {
      if (name === 'ex') {
        try { var u = await import('./library/exercises-unified.js'); MOD.ex = u.UNIFIED_EXERCISES || []; }
        catch (e) { var b = await import('./exercise-library.js'); MOD.ex = (b.EXERCISE_LIBRARY || []).map(function (x) {
          return { id: x.id, ar: x.name && x.name.ar, en: x.name && x.name.en, cat: x.category, pm: x.primaryMuscles || [], sm: x.secondaryMuscles || [], eq: x.equipment, level: 0, img: '', imgPath: '', how: x.howTo || null };
        }); }
        return MOD.ex;
      }
      if (name === 'food') {
        var f = await import('./food-library.js');
        var list = (f.FOOD_LIBRARY || []).slice();
        try { var fe = await import('./library/food-extra.js'); (fe.FOOD_LIBRARY_EXTRA || []).forEach(function (x) { list.push(x); }); } catch (e2) { /* اختياري */ }
        MOD.food = list; MOD.fcat = f.FOOD_CATEGORIES || {}; MOD.fserv = f.FOOD_SERVINGS || {};
        try { var fe2 = await import('./library/food-extra.js'); if (fe2.FOOD_SERVINGS_EXTRA) MOD.fserv = Object.assign({}, MOD.fserv, fe2.FOOD_SERVINGS_EXTRA); } catch (e3) { /* اختياري */ }
        return list;
      }
      if (name === 'music') { var m1 = await import('./adam-plus-music2.js'); MOD.music = m1; return MOD.music; }
      if (name === 'tests') { var t1 = await import('./adam-plus-tests2.js'); MOD.tests = t1; return MOD.tests; }
      if (name === 'circ') {
        var c1 = await import('./adam-plus-circuits2.js');
        MOD.circ = ST_BASE.concat(c1.CIRC_EXTRA || []); return MOD.circ;
      }
      if (name === 'progs') { var n1 = await import('./nutrition-programs.js'); MOD.progs = n1.NUTRITION_PROGRAMS || []; return MOD.progs; }
      if (name === 'pdata') { var d1 = await import('./adam-plus-data.js'); MOD.pdata = d1; return d1; }
      if (name === 'pdata2') { var d2 = await import('./adam-plus-data2.js'); MOD.pdata2 = d2; return d2; }
      if (name === 'recipes') {
        var r1 = await import('./adam-plus-data2.js'); var r2 = await import('./adam-plus-recipes2.js');
        MOD.recipes = (r1.RECIPES || []).concat(r2.RECIPES_EXTRA || []); return MOD.recipes;
      }
      if (name === 'rehab') {
        var h1 = await import('./rehab-templates.js'); var h2 = await import('./rehab-extra.js');
        MOD.rehab = (h1.REHAB_TEMPLATES || []).concat(h2.REHAB_TEMPLATES_EXTRA || []);
        return MOD.rehab;
      }
      if (name === 'stretch') {
        var s1 = await import('./adam-plus-data2.js'); var s2 = await import('./adam-plus-stretch2.js');
        MOD.stretch = {
          moves: Object.assign({}, s1.STRETCH_MOVES || {}, s2.STRETCH_MOVES_EXTRA || {}),
          routines: (s1.STRETCH_ROUTINES || []).concat(s2.STRETCH_ROUTINES_EXTRA || [])
        };
        return MOD.stretch;
      }
      if (name === 'circuits') { var c1 = await import('./adam-plus-circuits2.js'); MOD.circuits = c1.CIRC_EXTRA || []; return MOD.circuits; }
      if (name === 'music') { var m1 = await import('./adam-plus-music2.js'); MOD.music = { lists: m1.MUSIC_LISTS || [], moods: m1.MUSIC_MOODS || [] }; return MOD.music; }
      if (name === 'tests') { var t1 = await import('./adam-plus-tests2.js'); MOD.tests = t1; return t1; }
      if (name === 'bio') { var b1 = await import('./adam-biomech.js'); MOD.bio = b1; return b1; }
      if (name === 'tpl') {
        var sp2 = await import('./sports.js');
        var out = (sp2.SPORT_TEMPLATES || []).slice();
        var extra = await Promise.all(['templates-extra', 'templates-sports-a', 'templates-sports-b'].map(function (n) {
          return import('./library/' + n + '.js').catch(function () { return {}; });
        }));
        extra.forEach(function (m) {
          Object.keys(m).forEach(function (k) {
            if (!Array.isArray(m[k])) return;
            m[k].forEach(function (t) { if (t && t.id && !out.some(function (x) { return x.id === t.id; })) out.push(t); });
          });
        });
        MOD.tpl = out; return out;
      }
      if (name === 'sport') { var sp = await import('./sports.js'); MOD.sport = sp; return sp; }
      if (name === 'rimg') { var ri = await import('./library/recipe-images.js'); MOD.rimg = ri; return ri; }
      if (name === 'fart') { var fa = await import('./food-art.js'); MOD.fart = fa; return fa; }
      return null;
    })();
    MODP[name] = p;
    p.then(function () { refresh(); }).catch(function () { /* الشاشة بتعرض حالتها */ });
    return p;
  }
  /* تحميل أول للي محتاجينه الشاشة، وبعدين إعادة رسم */
  function want(list) { list.forEach(function (n) { mod(n); }); }

  /* ============================================================
     تسجيل الشاشات
     ============================================================ */
  function reg(id, def) {
    def.render = def.render;
    R[id] = def;
  }
  function screenNav(id) { var d = R[id]; return d ? d.nav : ''; }
  function body(el2) { return '<div class="v6p">' + el2 + '</div>'; }

  /* ============================================================
     ملفي — بياناتك وخططك وإعداداتك
     ============================================================ */
  var ACT = [[1.2, 'قليل الحركة', 'Sedentary'], [1.375, 'نشاط خفيف', 'Light'], [1.55, 'نشاط متوسط', 'Moderate'], [1.725, 'نشاط عالي', 'High']];
  var GOALS = [['lose', 'تنزيل وزن', 'Lose weight'], ['maintain', 'تثبيت', 'Maintain'], ['gain', 'زيادة وزن', 'Gain weight']];
  function bmiOf(p) { if (!p.weight || !p.height) return 0; var m = p.height / 100; return p.weight / (m * m); }
  function kcalTarget(p) {
    if (!p.weight || !p.height || !p.age) return 0;
    var bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'f' ? -161 : 5);
    var tdee = bmr * (p.act || 1.375);
    if (p.goal === 'lose') return Math.round(tdee - 400);
    if (p.goal === 'gain') return Math.round(tdee + 300);
    return Math.round(tdee);
  }
  function cfg() {
    var s = ST.s; if (!s.set || typeof s.set !== 'object') s.set = {};
    var d = { sound: 'chime', vib: true, rest: 60, warm: true };
    Object.keys(d).forEach(function (k) { if (s.set[k] === undefined) s.set[k] = d[k]; });
    return s.set;
  }

  function screenMe() {
    var p = profile(), c = cfg(), s = ST.s;
    var bmi = bmiOf(p), kcal = kcalTarget(p);
    var sess = (s.sessions || []).slice().reverse();
    var h = headBack(L('ملفي', 'My profile'), L('بياناتك وخططك وإعداداتك', 'Your details, plans and settings'),
      '<span class="v6p-pill">' + (sess.length ? '<b>' + sess.length + '</b> ' + L('جلسة', 'sessions') : L('عميل جديد', 'New')) + '</span>');

    /* كارت الشخص */
    h += '<div class="v6p-card" style="display:flex;gap:13px;align-items:center">' +
      av(p.name, p.photo, 'lg') +
      '<div style="flex:1;min-width:0">' +
        '<b style="display:block;font-size:18px;font-weight:700">' + esc(p.name || L('من غير اسم', 'No name yet')) + '</b>' +
        '<small style="display:block;color:var(--v6-mut);font-size:12.5px;margin-top:2px">' +
          esc([p.phone || '', p.age ? p.age + ' ' + L('سنة', 'y') : '', p.height ? p.height + ' ' + L('سم', 'cm') : '', p.weight ? p.weight + ' ' + un('كجم', 'kg') : ''].filter(Boolean).join(' · ') || L('كمّل بياناتك تحت', 'Fill your details below')) + '</small>' +
        '<div class="v6p-meta" style="margin-top:8px">' +
          '<i>' + esc(p.sex === 'f' ? L('أنثى', 'Female') : L('ذكر', 'Male')) + '</i>' +
          '<i>' + esc(goalName(p.goal)) + '</i>' +
          (p.phone ? '' : '<i>' + esc(L('من غير رقم', 'No phone')) + '</i>') +
        '</div>' +
      '</div></div>';

    /* الأرقام */
    if (bmi || kcal) {
      h += '<div class="v6p-kv">' +
        '<div><span>BMI</span><b>' + (bmi ? bmi.toFixed(1) : '—') + '</b></div>' +
        '<div><span>' + L('سعرات هدفك', 'Target kcal') + '</span><b>' + (kcal ? kcal : '—') + '</b></div>' +
        '<div><span>' + L('جلسات', 'Sessions') + '</span><b>' + sess.length + '</b></div>' +
      '</div>';
    }

    /* بياناتك */
    h += '<div class="v6-sec"><h2>' + L('بياناتك', 'Your details') + '</h2></div>' +
      '<div class="v6p-card">' +
      '<label class="v6p-field"><span>' + L('الاسم', 'Name') + '</span><input class="v6p-input" data-me="name" maxlength="40" value="' + esc(p.name) + '"></label>' +
      '<label class="v6p-field"><span>' + L('رقم التليفون (اختياري)', 'Phone (optional)') + '</span><input class="v6p-input" data-me="phone" type="tel" inputmode="tel" dir="ltr" maxlength="20" value="' + esc(p.phone) + '"></label>' +
      '<div class="v6p-two">' +
        '<label class="v6p-field"><span>' + L('السن', 'Age') + '</span><input class="v6p-input" data-me="age" type="number" min="10" max="90" value="' + (p.age || '') + '"></label>' +
        '<label class="v6p-field"><span>' + L('الطول (سم)', 'Height (cm)') + '</span><input class="v6p-input" data-me="height" type="number" min="120" max="220" value="' + (p.height || '') + '"></label>' +
      '</div>' +
      '<label class="v6p-field"><span>' + L('الوزن (كجم)', 'Weight (kg)') + '</span><input class="v6p-input" data-me="weight" type="number" min="30" max="250" step="0.1" value="' + (p.weight || '') + '"></label>' +
      '<div class="v6p-field"><span>' + L('الجنس', 'Sex') + '</span>' + chips([['m', L('ذكر', 'Male')], ['f', L('أنثى', 'Female')]], p.sex, 'mes', 1) + '</div>' +
      '<div class="v6p-field"><span>' + L('مستوى النشاط', 'Activity level') + '</span>' + chips(ACT.map(function (a) { return [a[0], L(a[1], a[2])]; }), p.act, 'mea', 1) + '</div>' +
      '<div class="v6p-field" style="margin-bottom:0"><span>' + L('هدفك', 'Your goal') + '</span>' + chips(GOALS.map(function (g) { return [g[0], L(g[1], g[2])]; }), p.goal, 'meg', 1) + '</div>' +
      '</div>';

    /* إعدادات التمرين */
    h += '<div class="v6-sec"><h2>' + L('الصوت والاهتزاز', 'Sound and vibration') + '</h2></div>' +
      '<div class="v6p-card pad0">' +
      '<div style="padding:10px 0 2px"><span style="font-size:12px;color:var(--v6-mut)">' + L('أثناء التمرين', 'During workouts') + '</span>' +
      chips([['chime', L('نغمة', 'Chime')], ['voice', L('نغمة وصوت', 'Chime and voice')], ['off', L('مقفول', 'Off')]], c.sound, 'msnd', 1) + '</div>' +
      '<div class="v6p-switch"><span>' + L('الاهتزاز', 'Vibration') + '</span><button type="button" data-mvib="1" class="' + (c.vib ? 'on' : '') + '"><i></i></button></div>' +
      '<div class="v6p-switch"><span>' + L('إحماء قبل كل تمرين', 'Warm-up before every workout') + '</span><button type="button" data-mwarm="1" class="' + (c.warm ? 'on' : '') + '"><i></i></button></div>' +
      '<div style="padding:10px 0 4px"><span style="font-size:12px;color:var(--v6-mut)">' + L('راحة بين السيتات', 'Rest between sets') + '</span>' +
      chips([30, 45, 60, 90, 120].map(function (n) { return [n, n + L(' ث', 's')]; }), c.rest, 'mrest', 1) + '</div>' +
      '</div>';

    /* سجل الجلسات */
    h += '<div class="v6-sec"><h2>' + L('آخر جلساتك', 'Recent sessions') + '</h2>' +
      (sess.length > 5 ? '<span style="font-size:12.5px;color:var(--v6-mut)">' + sess.length + '</span>' : '') + '</div>';
    if (!sess.length) {
      h += emptyBox('chart', L('لا توجد جلسات مسجّلة بعد', 'No sessions logged yet'),
        L('أول ما تخلّص تمرين من «تمرين» أو من خطتك، هيتسجل هنا بأرقامه.', 'Finish a workout from Train or from your plan and it lands here with its numbers.'));
    } else {
      h += '<div class="v6-list">' + sess.slice(0, 8).map(function (x) {
        var d = x.date || x.d || '';
        var nm = x.title || x.name || L('جلسة تمرين', 'Workout');
        var vol = n2(x.vol || x.volume || 0);
        var sets = n2(x.sets || 0);
        return '<div class="v6-row"><span class="v6-av">' + ico('dumbbell') + '</span>' +
          '<span class="v6-rt"><b>' + esc(nm) + '</b><small>' + esc([d, sets ? sets + ' ' + un('مجموعة', 'sets') : ''].filter(Boolean).join(' · ')) + '</small></span>' +
          '<span class="v6-rv">' + (vol ? Math.round(vol) + ' <i style="font-style:normal;font-size:11px;color:var(--v6-mut)">' + un('كجم', 'kg') + '</i>' : '') + '</span></div>';
      }).join('') + '</div>';
    }
    h += '<p class="v6-hint">' + L('تُحفظ بياناتك في حسابك على ADAM وتبقى كما هي على أي جهاز.', 'Your details save to your ADAM account and follow you across devices.') + '</p>';
    return h;
  }

  function chipsRail(list, active, attr) {
    return chips(list, active, attr).replace('class="v6p-chips"', 'class="v6p-chips rail"');
  }
  function chips(list, active, attr, wrap) {
    return '<div class="v6p-chips' + (wrap ? ' wrap' : '') + '">' + list.map(function (f) {
      return '<button type="button" data-' + attr + '="' + esc(f[0]) + '" class="' + (String(f[0]) === String(active) ? 'on' : '') + '">' + esc(f[1]) + '</button>';
    }).join('') + '</div>';
  }
  function goalName(g) { var x = GOALS.filter(function (a) { return a[0] === g; })[0]; return x ? L(x[1], x[2]) : ''; }

  function mountMe(root) {
    var p = profile();
    function setProfile(k, v) {
      var s = ST.s;
      if (!s.profile) s.profile = { name: p.name, sex: p.sex, age: p.age, weight: p.weight, height: p.height, act: p.act, goal: p.goal };
      s.profile[k] = v;
      save();
    }
    root.querySelectorAll('[data-me]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var k = inp.getAttribute('data-me');
        var v = inp.value.trim();
        if (k === 'age' || k === 'weight' || k === 'height') v = n2(v);
        setProfile(k, v);
        refresh();
      });
    });
    root.querySelectorAll('[data-mes]').forEach(function (b) {
      b.addEventListener('click', function () { setProfile('sex', b.getAttribute('data-mes')); refresh(); });
    });
    root.querySelectorAll('[data-mea]').forEach(function (b) {
      b.addEventListener('click', function () { setProfile('act', n2(b.getAttribute('data-mea'))); refresh(); });
    });
    root.querySelectorAll('[data-meg]').forEach(function (b) {
      b.addEventListener('click', function () { setProfile('goal', b.getAttribute('data-meg')); refresh(); });
    });
    root.querySelectorAll('[data-msnd]').forEach(function (b) {
      b.addEventListener('click', function () { cfg().sound = b.getAttribute('data-msnd'); save(); refresh(); });
    });
    root.querySelectorAll('[data-mrest]').forEach(function (b) {
      b.addEventListener('click', function () { cfg().rest = n2(b.getAttribute('data-mrest')); save(); refresh(); });
    });
    var vib = root.querySelector('[data-mvib]');
    if (vib) vib.addEventListener('click', function () { cfg().vib = !cfg().vib; save(); refresh(); });
    var wm = root.querySelector('[data-mwarm]');
    if (wm) wm.addEventListener('click', function () { cfg().warm = !cfg().warm; save(); refresh(); });
  }
  reg('plus-me', {
    nav: 'today', cta: false, ar: 'ملفي', en: 'My profile',
    render: function (ctx) { C = ctx; want([]); loadUser(); return screenMe(); },
    onMount: function (root, ctx) { C = ctx; mountMe(root); }
  });


  /* ============================================================
     الرحلات — برامج متعددة الأسابيع مع متابعة يومية
     ============================================================ */
  var JU = { facet: 'all', val: '', open: '', picking: false };
  function jData() { return MOD.pdata || {}; }
  function jList() { return jData().JOURNEYS || []; }
  function jById(id) { return jList().filter(function (j) { return j.id === id; })[0] || null; }
  function jGoals() { return jData().GOALS || []; }
  function jGoalName(g) { var x = jGoals().filter(function (a) { return a[0] === g; })[0]; return x ? L(x[1], x[2]) : ''; }
  function curWeek(jn, j) { return Math.min(j.weeks, Math.max(1, Math.floor(daysBetween(jn.start, stamp()) / 7) + 1)); }
  function curStep(j, w) { var k = 0; (j.steps || []).forEach(function (s, i) { if (s.w <= w) k = i; }); return k; }
  function jPct(jn, j) {
    var total = 0;
    (j.steps || []).forEach(function (s) { total += (s.tasks || []).length; });
    total = total || 1;
    return Math.min(100, Math.round(Object.keys(jn.done || {}).length / total * 100));
  }
  function pick(o) { if (!o) return ''; return (L('ar', 'en') === 'en') ? (o.en || o.ar) : (o.ar || o.en); }
  var JIC = {
    run: '<circle cx="17" cy="5" r="2.6"/><path d="M14.5 9.5 11 12l1.6 4.4L9 22"/><path d="M14.5 9.5l4 2.2 1.4 3.4"/><path d="M11 12 7 14.4"/>',
    bike: '<circle cx="6.5" cy="17" r="3.4"/><circle cx="18" cy="17" r="3.4"/><path d="M9 17l3.4-6.6h3.2L18 17"/><path d="M12.4 10.4 11 7h3"/>',
    muscle: '<path d="M4.5 19c-.5-2.2-.2-4.2.8-6 1.1-2 3-3 5.2-3 1.8 0 3.1.8 3.8 2.2.5 1 .7 2.2.7 3.4 0 1.4-.4 2.5-1.2 3.4"/><path d="M6.6 6.2c1.2-.8 2.8-1 4.1-.2 1 .6 1.5 1.6 1.4 2.8"/>',
    care: '<path d="M12 20c-5-3.4-8-6.6-8-10a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 3.4-3 6.6-8 10z"/><path d="M9 11.5h6M12 8.5v6"/>',
    food: '<ellipse cx="12" cy="16.5" rx="8" ry="2.6"/><path d="M6 14c1.2-4 3.4-6 6-6s4.8 2 6 6"/><path d="M12 8V5.4"/>',
    swim: '<circle cx="15" cy="9.6" r="2.4"/><path d="M13.4 12.2c-2.6 1.4-4.8 1.4-7 .4"/><path d="M6.4 12.6 3.4 10.8"/><path d="M2.4 17.4c1.6-1.2 3.2 1.2 4.8 0s3.2 1.2 4.8 0 3.2 1.2 4.8 0"/><path d="M2.4 20.8c1.6-1.2 3.2 1.2 4.8 0s3.2 1.2 4.8 0 3.2 1.2 4.8 0" stroke-opacity=".5"/>',
    pull: '<path d="M3 6h18" stroke-width="2"/><path d="M5.6 6V2.8M18.4 6V2.8"/><circle cx="12" cy="10.4" r="2.4"/><path d="M12 12.8v5"/><path d="M9.4 7l2.6 3.4M14.6 7 12 10.4"/><path d="M12 17.8 9.6 22M12 17.8 14.4 22"/>',
    body: '<circle cx="4.6" cy="10" r="2.2"/><path d="M6.8 11h7.4"/><path d="M6.8 11v5.6M9 11.6v5"/><path d="M14.2 11l4.2 3.2 2 2.4"/><path d="M2 19h20" stroke-opacity=".5"/>',
    ball: '<circle cx="12" cy="12" r="8.6"/><path d="M12 8.4l3.4 2.4-1.3 4h-4.2l-1.3-4z"/>',
    glove: '<path d="M9 4.4h5c2.4 0 3.8 1.8 3.8 4v2c0 2.4-1.4 3.8-3.8 3.8h-4c-1.4 0-2.4-1-2.4-2.4V7c0-2 0-2.6 .8-2.6z"/><path d="M8 8.4c-1.8.2-2.8 1.4-2.8 2.6s1 2.4 2.8 2.4"/><path d="M8.6 14.2v2.2h7.6v-2.2"/>',
    bell: '<path d="M9 8h6l1.6 4c0 2.4-2.4 3.4-4.6 3.4S7.4 14.4 7.4 12z"/><path d="M9.8 8c0-3.4 1-5 2.2-5s2.2 1.6 2.2 5"/>',
    yoga: '<circle cx="12" cy="4.4" r="2.2"/><path d="M12 6.6v4"/><path d="M12 10.6c-3.2 1-4.6 2.4-4.6 3.6h9.2c0-1.2-1.4-2.6-4.6-3.6z"/><path d="M2 18.6h20" stroke-opacity=".5"/>',
    scale: '<rect x="4.4" y="8" width="15.2" height="6.6" rx="2.4"/><circle cx="12" cy="5.6" r="2.8"/><path d="M12 5.6l1.6-1.4"/>',
    path: '<path d="M4 20c0-4 3.5-4.5 5-7.5S9 6.5 12.5 5s6.5 0 7.5 2.5"/><circle cx="4" cy="20" r="1.6"/><circle cx="19" cy="7.5" r="1.6"/>'
  };
  /* الرسم بيتطابق مع اسم الرحلة ووحدتها — مش مع ترتيبها في الليستة */
  function jIconKind(j) {
    var id = String(j.id || ''), sp = String(j.sport || ''), g = String(j.goal || '');
    var byId = {
      swim1k: 'swim', pullup8: 'pull', home6: 'body', strength4: 'body',
      football6: 'ball', boxing6: 'glove', cf6: 'bell', yoga30: 'yoga', fatloss8: 'scale'
    };
    if (byId[id]) return byId[id];
    if (/swim/.test(sp)) return 'swim';
    if (/cycl|bike|triathlon/.test(sp)) return 'bike';
    if (/running|marathon|trail|sprint|walking/.test(sp)) return 'run';
    if (/football|soccer/.test(sp)) return 'ball';
    if (/box/.test(sp)) return 'glove';
    if (/crossfit/.test(sp)) return 'bell';
    if (/yoga|stretch|mobility/.test(sp)) return 'yoga';
    if (j.spec === 'rehab' || /injur|rehab|pain/.test(g + sp)) return 'care';
    if (/diet|nutrition|weight/.test(g)) return 'food';
    if (/muscle|strength|power/.test(g)) return 'muscle';
    if (/calisthenics|bodyweight/.test(sp)) return 'body';
    return 'path';
  }
  function jFam(j) {
    var k = jIconKind(j);
    if (k === 'run' || k === 'bike' || k === 'swim') return 'dist';
    if (k === 'muscle' || k === 'pull' || k === 'body' || k === 'bell') return 'strength';
    if (k === 'ball' || k === 'glove') return 'sport';
    if (k === 'care') return 'rehab';
    return 'body';
  }
  /* السطر التعريفي: من 200 متر لكيلو واحد — مش «لكيلو» لوحدها */
  function jSub(j) {
    var s = String(pick(j.sub) || '');
    if (L('ar', 'en') !== 'en') s = s.replace(/لكيلو(?!\s*واحد)/g, 'لكيلو واحد');
    return esc(s).replace(/[0-9\u0660-\u0669]+/g, function (d) { return '<b class="v6p-jnum">' + d + '</b>'; });
  }
  var JTINT = { run: '#15493a', muscle: '#17614a', fat: '#134638', fitness: '#164f45',
    performance: '#12514b', rehab: '#1a4b41', nutrition: '#14483a' };
  function jTint(j) { return JTINT[j.goal] || '#15493a'; }
  function jCard(j, tag) {
    return '<button type="button" class="v6p-tile" data-j="' + esc(j.id) + '" style="--c:' + esc(jTint(j)) + '">' +
      '<span class="v6p-tb"><span class="v6p-jic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (JIC[jIconKind(j)] || JIC.path) + '</svg></span>' +
      '<b class="v6p-tt">' + esc(pick(j.title)) + '</b>' +
      '<small class="v6p-ts">' + jSub(j) + '</small>' +
      '<span class="v6p-meta"><i>' + esc(j.weeks + ' ' + L('أسبوع', 'weeks')) + '</i>' +
      '<i>' + esc(jGoalName(j.goal)) + '</i>' + (tag ? '<i class="hot">' + esc(tag) + '</i>' : '') + '</span></span></button>';
  }
  function loadingBox(msg) {
    return '<div class="v6p-empty" style="border-style:solid"><div class="v6p-art">' +
      '<svg viewBox="0 0 132 110" fill="none"><circle cx="66" cy="55" r="26" stroke="rgba(60,232,132,.25)" stroke-width="3"/>' +
      '<path d="M66 29a26 26 0 0 1 26 26" stroke="#3ce884" stroke-width="3" stroke-linecap="round"/></svg></div>' +
      '<p>' + esc(msg) + '</p></div>';
  }


  /* ============================================================
     طبقة العلم: كل رحلة ليها مراحل، تحميل محسوب، ومصادر
     الأرقام كلها من ACSM، Zourdos، Schoenfeld،
     Helgerud، Mujika — أو من مكتبات المشروع نفسه.
     ============================================================ */
  var SRC = {
    acsm: { k: 'ACSM', y: '2009',
      ar: 'نماذج التقدّم في تدريب المقاومة — بيان موقف الكلية الأمريكية للطب الرياضي',
      ref: 'Ratamess NA, et al. Progression Models in Resistance Training for Healthy Adults. Med Sci Sports Exerc. 2009;41(3):687-708.',
      u: 'https://journals.lww.com/acsm-msse/Fulltext/2009/03000/Progression_Models_in_Resistance_Training_for.26.aspx' },
    rir: { k: 'Zourdos', y: '2016',
      ar: 'مقياس مجهود خاص بتدريب المقاومة بيقيس التكرارات الاحتياطية',
      ref: 'Zourdos MC, et al. Novel Resistance Training-Specific Rating of Perceived Exertion Scale Measuring Repetitions in Reserve. J Strength Cond Res. 2016;30(1):267-275.',
      u: 'https://journals.lww.com/nsca-jscr/fulltext/2016/01000/Novel_Resistance_Training_Specific_Rating_of.31.aspx' },
    sch: { k: 'Schoenfeld', y: '2017',
      ar: 'علاقة الجرعة بالاستجابة بين حجم التدريب الأسبوعي وزيادة كتلة العضل',
      ref: 'Schoenfeld BJ, Ogborn D, Krieger JW. Dose-response relationship between weekly resistance training volume and increases in muscle mass. J Sports Sci. 2017;35(11):1073-1082.',
      u: 'https://www.tandfonline.com/doi/full/10.1080/02640414.2016.1210197' },
    hel: { k: 'Helgerud', y: '2007',
      ar: 'الفترات عالية الشدة بتحسّن VO2max أكتر من التدريب المتوسط',
      ref: 'Helgerud J, et al. Aerobic High-Intensity Intervals Improve VO2max More Than Moderate Training. Med Sci Sports Exerc. 2007;39(4):665-671.',
      u: 'https://pubmed.ncbi.nlm.nih.gov/17414804/' },
    muj: { k: 'Mujika', y: '2000',
      ar: 'فقدان التأقلمات البدنية والأداء عند التوقف عن التدريب',
      ref: 'Mujika I, Padilla S. Detraining: Loss of Training-Induced Physiological and Performance Adaptations. Part I. Sports Med. 2000;30(2):79-87.',
      u: 'https://link.springer.com/article/10.2165/00007256-200030020-00002' }
  };
  function wkRanges(total, fracs) {
    var out = [], acc = 0;
    fracs.forEach(function (f, i) {
      var n = Math.max(1, Math.round(total * f));
      var a = acc + 1, b = Math.min(total, acc + n);
      if (i === fracs.length - 1) b = total;
      out.push([a, b]); acc = b;
      if (acc >= total) { fracs.length = i + 1; }
    });
    return out;
  }
  function wkLbl(r) { return r[0] === r[1] ? L('أسبوع ', 'W') + nb(r[0]) : L('أسابيع ', 'W') + nb(r[0] + '–' + r[1]); }
  function setsFor(j) { return j.level === 'advanced' ? 4 : j.level === 'intermediate' ? 3 : 2; }

  var FAM = {
    endurance: function (j) {
      var r = wkRanges(j.weeks, [0.4, 0.4, 0.2]);
      return {
        idea: L('برنامج جري يبني القاعدة الهوائية أولًا ثم يضيف شدة واحدة في الأسبوع، حتى يتأقلم القلب والعضلة والمفاصل بالترتيب نفسه. الأرقام مستمدة من جرعة الفترات التي جُرّبت في Helgerud وقاعدة التقدّم التدريجي.',
          'A running programme that builds the aerobic base first, then adds one hard session a week, so heart, muscle and joints adapt in that order. The interval dose comes from Helgerud.'),
        sess: L('3 حصص في الأسبوع + يوم مشي', '3 sessions a week plus a walk day'),
        suits: [L('عندك 3 أيام في الأسبوع على الأقل', 'You have at least 3 days a week'),
          L('تستطيع المشي 30 دقيقة دون توقف', 'You can walk 30 minutes without stopping'),
          L('لا يوجد وجع نشط في الركبة أو الكعب', 'No active knee or heel pain')],
        no: [L('وجع صدر أو ضيق نفس عند المجهود — لازم كشف قلب الأول', 'Chest pain or breathlessness on effort: get a cardiac check first'),
          L('إصابة حديثة في وتر العرقوب أو الشين سبلينتس', 'Recent Achilles or shin-splint injury'),
          L('أنيميا غير متابعة أو ضغط غير منتظم', 'Untreated anaemia or uncontrolled blood pressure')],
        phases: [
          { r: r[0], n: L('تأسيس القاعدة', 'Base'), load: L('3 جريات سهلين · RPE 4–5 من 10 (تقدر تتكلم بجُمل كاملة) · مسافة ثابتة الأسبوع الأول وبعدها +5 لـ10 دقائق كل أسبوع',
            '3 easy runs · RPE 4-5/10 (full sentences possible) · same distance week one, then +5-10 min a week'),
            phys: L('الشعيرات الدموية وإنزيمات الميتوكوندريا تزيد قبل أن يتحسّن القلب، والأوتار والعظم يستغرقان وقتًا أطول — لذلك فإن زيادة السرعة هنا خطأ.',
              'Capillaries and mitochondrial enzymes rise before the heart and tendons adapt, which is why speed work now is a mistake.') },
          { r: r[1], n: L('بناء الشدة', 'Build'), load: L('جريتان سهلين + حصة فترات: 4 × 4 دقائق بشدة 90–95% من أقصى نبض مع 3 دقائق راحة نشطة بينهم (Helgerud: 3 مرات/أسبوع لمدة 8 أسابيع زوّدت VO2max بـ7.2%)',
            'Two easy runs + intervals: 4 × 4 min at 90-95% HRmax with 3 min active recovery (Helgerud: 3x/wk for 8 weeks raised VO2max 7.2%)'),
            phys: L('حجم الضربة في القلب وVO2max هما ما يتحسّن هنا. الراحة النشطة بين التكرارات جزء من الجرعة، وليست رفاهية.',
              'Stroke volume and VO2max improve here. Active recovery between reps is part of the dose, not a luxury.') },
          { r: r[2], n: L('تثبيت وتخفيف', 'Sharpen and taper'), load: L('نفس شدة الفترات، والحجم أقل 30–40% · آخر 3 أيام راحة أو مشي خفيف',
            'Same interval intensity, volume down 30-40% · last 3 days rest or easy walking'),
            phys: L('الحجم يقل والشدة تبقى، فتثبت اللياقة ويعوّض الجسم (supercompensation) قبل يوم الاختبار.',
              'Volume drops, intensity stays: fitness holds while the body supercompensates before test day.') }
        ],
        rules: [
          { t: L('زوّد شيئًا واحدًا في الأسبوع: إما المسافة أو الشدة، لا الاثنين.', 'Change one thing a week: distance or intensity, not both.'), s: 'acsm' },
          { t: L('الجري السهل يجب أن يظل سهلًا فعلًا. إذا كان RPE أعلى من 6 في الجري السهل، فالسرعة عالية، ويتحوّل البرنامج إلى تدريب متوسط الشدة ولا يُحقّق النتيجة نفسها.', 'Easy runs must be genuinely easy. If easy RPE climbs above 6 you are training moderate, which the intervals beat for VO2max.'), s: 'hel' },
          { t: L('إذا توقفت أسبوعين، تنزل اللياقة الهوائية أسرع من القوة — ارجع بـ50–70% من الحجم لأسبوعين.', 'After two weeks off, aerobic fitness drops faster than strength: return at 50-70% of volume for two weeks.'), s: 'muj' }
        ],
        src: ['hel', 'acsm', 'muj']
      };
    },
    hyper: function (j) {
      var r = wkRanges(j.weeks, [0.25, 0.5, 0.25]);
      var st = setsFor(j);
      return {
        idea: L('برنامج تضخيم يقسّم الحمل على مراحل: حركة صحيحة أولًا، ثم حجم متزايد، ثم تحميل زائد، ثم تخفيف. الحجم الأسبوعي هو المتغير الذي يحرّك العضل، والشدة هي التي تحافظ على القوة.',
          'A hypertrophy programme in phases: technique first, then rising volume, then overload, then a deload. Weekly volume drives muscle; intensity keeps strength.'),
        sess: L(st + ' حصص في الأسبوع · كل مجموعة بتتسجل بالـ RIR', st + ' sessions a week · every set logged by RIR'),
        suits: [L('عندك وصول لدمبل أو بار أو أجهزة', 'You have access to dumbbells, a bar or machines'),
          L('نوم 7 ساعات أو أكتر في المتوسط', 'You average 7+ hours of sleep'),
          L('مستعد لزيادة الأكل من أجل البناء', 'Willing to eat enough to build')],
        no: [L('وجع مفصل نشط أو إصابة ما تزال في مرحلة العلاج', 'Active joint pain or an injury still being treated'),
          L('ضغط دم غير منتظم أو مشكلة قلب غير متابَعة', 'Uncontrolled blood pressure or an unmanaged heart condition'),
          L('أسبوع فيه سفر ونوم متقطع — البداية تضيع', 'A week of travel and broken sleep: the start will be wasted')],
        phases: [
          { r: r[0], n: L('تأسيس حركي', 'Movement base'), load: L(st + ' مجموعات × 8–12 تكرار (8–12RM) · RPE 7 (3 تكرارات احتياطية) · راحة 1–2 دقيقة · حركة بطيئة متحكم فيها (ACSM)',
            st + ' sets × 8-12 reps (8-12RM) · RPE 7 (3 RIR) · 1-2 min rest · controlled tempo (ACSM)'),
            phys: L('المكسب هنا عصبي في الأساس: الدماغ يتعلّم تجنيد وحدات حركية أكثر. أما زيادة حجم العضل فما تزال بسيطة.',
              'Gains here are mostly neural: the brain learns to recruit more motor units. Muscle gain is still small.') },
          { r: r[1], n: L('تراكم الحجم', 'Volume accumulation'), load: L('زوّد مجموعة كل أسبوع لحد 10–20 مجموعة لكل عضلة في الأسبوع · 6–12RM · RPE 8 (2 احتياطي) · راحة 1–2 دقيقة',
            'Add a set a week up to 10-20 weekly sets per muscle · 6-12RM · RPE 8 (2 RIR) · 1-2 min rest'),
            phys: L('الحجم الأسبوعي هو المتغير المرتبط بزيادة كتلة العضل في تحليل Schoenfeld — الزيادة التدريجية هي التي تُحدث الفرق، لا جلسة واحدة استثنائية.',
              'Weekly volume is the variable tied to muscle gain in Schoenfeld — the gradual climb matters, not one heroic session.') },
          { r: r[2], n: L('تحميل زائد وتخفيف', 'Overload then deload'), load: L('أسبوع تحميل: نفس الحجم بـRPE 9 (تكرار احتياطي واحد) · بعدها أسبوع تخفيف: نص الحجم وRPE 6',
            'Overload week at RPE 9 (1 RIR), then a deload at half the volume and RPE 6'),
            phys: L('التخفيف ليس راحة سلبية: يسمح للالتهاب والجهاز العصبي بالعودة، ويظهر التأقلم بعده.',
              'A deload is not passive rest: it lets inflammation and the nervous system reset, and adaptation shows up after it.') }
        ],
        rules: [
          { t: L('زد الوزن 2–10% عند أداء التكرارات المستهدفة مع تبقّي 1–2 تكرار في جلستين متتاليتين (أقل نسبة للعضلات الصغيرة).', 'Add 2-10% load once you hit the target reps with 1-2 in reserve on two sessions in a row (lower end for small muscles).'), s: 'acsm' },
          { t: L('RPE هنا تعني التكرارات الاحتياطية: RPE 10 = صفر احتياطي، RPE 8 = 2 احتياطي. إذا لم تكن قادرًا على تحديدها، سجّل الوزن والتكرارات وابنِ عليها.', 'RPE here means reps in reserve: RPE 10 = 0 left, RPE 8 = 2 left. If you cannot judge it, log load and reps and progress from those.'), s: 'rir' },
          { t: L('الراحة 1–2 دقيقة كافية للتضخيم، و2–3 دقائق للقوة القصوى. لا تقصّرها لأجل الشعور بالحرق.', 'Rest 1-2 min serves hypertrophy, 2-3 min serves maximal strength. Do not shorten it for the burn.'), s: 'acsm' }
        ],
        src: ['acsm', 'rir', 'sch']
      };
    },
    strength: function (j) {
      var r = wkRanges(j.weeks, [0.3, 0.45, 0.25]);
      return {
        idea: L('برنامج قوة يعمل على الحمل الثقيل والتكرارات القليلة مع راحة أطول، ويقدّم الوزن بقاعدة واضحة بدل الإحساس. الهدف قوة على حركة معينة، لا تعب.',
          'A strength programme built on heavy loads, low reps and longer rest, progressing load by a fixed rule rather than by feel.'),
        sess: L('3 حصص في الأسبوع · 2–3 دقائق راحة بين المجموعات الثقيلة', '3 sessions a week · 2-3 min rest between heavy sets'),
        suits: [L('عندك بار أو أجهزة وأوزان متاحة', 'You have a bar or machines and plates'),
          L('تدرّبت من قبل 6 أشهر على الأقل', 'At least 6 months of training behind you'),
          L('مفاصلك سليمة ومستعد تتعلم الحركة صح', 'Healthy joints and willing to learn the technique')],
        no: [L('مبتدئ تمامًا — ابدأ ببرنامج التأسيس الأول', 'Complete beginner: start with the movement-base programme'),
          L('إصابة عمود فقري أو فتق غير متابع', 'Unmanaged spinal injury or hernia'),
          L('بتتمرن لوحدك من غير قوائم أمان على السكوات', 'Training alone without safety pins on squats')],
        phases: [
          { r: r[0], n: L('حركة وتحمّل', 'Technique and tolerance'), load: L('3 مجموعات × 6–8 تكرار · RPE 7 · راحة 2 دقيقة · أوزان 60–70% من أقصى تكرار',
            '3 sets × 6-8 reps · RPE 7 · 2 min rest · 60-70% of 1RM'),
            phys: L('الجهاز العصبي بيتعلم مسار الحركة، والأوتار بتتحمل الحمل تدريجيًا قبل ما الوزن يزيد.',
              'The nervous system learns the pattern and tendons take load gradually before weight climbs.') },
          { r: r[1], n: L('قوة قصوى', 'Maximal strength'), load: L('4–5 مجموعات × 3–6 تكرار · RPE 8 · راحة 2–3 دقائق · الحركات الأساسية الأول وبعدها المساعدة (ACSM)',
            '4-5 sets × 3-6 reps · RPE 8 · 2-3 min rest · main lifts first, assistance after (ACSM)'),
            phys: L('التجنيد العصبي يصل إلى أقصاه، والزيادة تأتي من القدرة على إنتاج قوة أكبر، لا من حجم العضلة.',
              'Neural recruitment peaks; gains come from producing more force rather than more muscle.') },
          { r: r[2], n: L('تثبيت واختبار', 'Consolidate and test'), load: L('أسبوع تخفيف: نص المجموعات بنفس الشدة · بعدها اختبار 3RM أو 5RM',
            'Deload week at half the sets and the same intensity, then a 3RM or 5RM test'),
            phys: L('التخفيف بيرجّع الجهاز العصبي، والاختبار بيقيس القوة الحقيقية بدل الإحساس.',
              'The deload restores the nervous system; the test measures real strength, not feel.') }
        ],
        rules: [
          { t: L('الحركات الكبيرة الأول (سكوات، دفع، سحب) وبعدها المساعدة، وبعده الشدة العالية قبل المنخفضة.', 'Sequence big lifts first, assistance after, higher intensity before lower.'), s: 'acsm' },
          { t: L('زد 2–10% عند أداء التكرارات المستهدفة مع تبقّي 1–2 في جلستين متتاليتين.', 'Add 2-10% once the target reps come with 1-2 in reserve on two consecutive sessions.'), s: 'acsm' },
          { t: L('الفشل العضلي غير مطلوب في تدريب القوة: RPE 8 كافٍ، والفشل يزيد التعب دون مكسب.', 'Muscle failure is not needed for strength: RPE 8 is enough, and failure adds fatigue without gain.'), s: 'rir' }
        ],
        src: ['acsm', 'rir']
      };
    },
    fat: function (j) {
      var r = wkRanges(j.weeks, [0.25, 0.5, 0.25]);
      return {
        idea: L('برنامج تنزيل دهون يحافظ على العضلة: مقاومة حتى يحتفظ الجسم بالكتلة، وكارديو لأجل العجز، وسعرات من برنامج التغذية الخاص بك لا رقم مخترع.',
          'A fat-loss programme that protects muscle: resistance to keep the tissue, cardio for the deficit, and calories taken from your own nutrition programme.'),
        sess: L('2–3 حصص مقاومة + 2 كارديو في الأسبوع', '2-3 resistance sessions plus 2 cardio sessions a week'),
        suits: [L('تريد أن تنزل دهونًا وتحافظ على شكل جسمك', 'You want to lose fat and keep your shape'),
          L('تقدر تسجل أكلك يوميًا', 'You can log your food daily'),
          L('نوم منتظم', 'Regular sleep')],
        no: [L('تاريخ اضطراب أكل — هذا يحتاج متخصصًا لا برنامجًا', 'A history of disordered eating: this needs a specialist, not a programme'),
          L('حمل أو رضاعة من غير متابعة طبية', 'Pregnancy or breastfeeding without medical supervision'),
          L('سكر أو ضغط غير منتظم', 'Uncontrolled diabetes or blood pressure')],
        phases: [
          { r: r[0], n: L('تثبيت العادة', 'Habit base'), load: L('2 مقاومة + 2 كارديو متوسط · 40–60% من أقصى تكرار × أكتر من 15 تكرار وراحة أقل من 90 ثانية (ACSM للتحمّل العضلي)',
            '2 resistance + 2 moderate cardio · 40-60% 1RM × 15+ reps with under 90 s rest (ACSM local endurance)'),
            phys: L('الهدف هنا الالتزام لا الحرق: العضلة تحافظ على نفسها، والحمل يظل قابلًا للتكرار.',
              'The goal is adherence, not burn: muscle holds on and the load stays repeatable.') },
          { r: r[1], n: L('عجز وحمل', 'Deficit and load'), load: L('3 مقاومة (6–12 تكرار، RPE 8) + 2 كارديو · السعرات من برنامج التغذية في تاب خطتي',
            '3 resistance (6-12 reps, RPE 8) + 2 cardio · calories from the nutrition programme in Plan'),
            phys: L('العجز هو الذي يُنزل الوزن، والمقاومة هي التي توجّه الجسم إلى حرق دهون لا عضلًا.',
              'The deficit drives weight loss; resistance tells the body to burn fat, not muscle.') },
          { r: r[2], n: L('تثبيت النتيجة', 'Hold the result'), load: L('نفس التدريب، والسعرات ترجع لمستوى الثبات تدريجيًا',
            'Same training, calories stepped back up to maintenance'),
            phys: L('هذه المرحلة تمنع الاستعادة السريعة، وتُبقي النتيجة.',
              'This phase prevents fast regain and makes the result stick.') }
        ],
        rules: [
          { t: L('الميزان وحده ليس مقياسًا: قِس الوسط كل أسبوع وبنفس الظروف.', 'The scale alone is not the measure: track waist weekly under the same conditions.'), s: 'acsm' },
          { t: L('لا تُجرِ كارديو عالي الشدة كل يوم — يرفع التعب ويقلل الالتزام والمقاومة التي تحمي العضلة.', 'Do not run high-intensity cardio daily: it raises fatigue and cuts the adherence and lifting that protect muscle.'), s: 'hel' },
          { t: L('لو نزلت أكتر من 1% من وزنك في الأسبوع، العجز كبير — قلله.', 'If you lose more than 1% of bodyweight a week, the deficit is too big: reduce it.'), s: 'acsm' }
        ],
        src: ['acsm', 'hel']
      };
    },
    sport: function (j) {
      var r = wkRanges(j.weeks, [0.35, 0.4, 0.25]);
      return {
        idea: L('برنامج رياضي بيبني القدرة العامة الأول، بعدها الحركة الخاصة باللعبة، وبعدها الأداء تحت التعب. الحصص جاية من قوالب الرياضة في المكتبة، والشدة بتتحكم بالـ RPE.',
          'A sport programme: general capacity first, then game-specific movement, then performance under fatigue. Sessions come from the sport templates in the library.'),
        sess: L('3–4 حصص في الأسبوع · حصة منهم خاصة باللعبة', '3-4 sessions a week, one of them sport-specific'),
        suits: [L('تمارس هذه الرياضة أسبوعيًا', 'You play this sport weekly'),
          L('لا توجد إصابة نشطة', 'No active injury'),
          L('مستعد للعمل على حركة لا على لياقة فقط', 'Ready to work on movement, not just fitness')],
        no: [L('إصابة ما تزال في مرحلة التنعميل', 'An injury still in rehab'),
          L('أسبوع مسابقات كل أسبوع — هذا موسم لا برنامج', 'You compete every week: that is a season, not a programme'),
          L('وجع مستمر في نفس المفصل', 'Persistent pain in the same joint')],
        phases: [
          { r: r[0], n: L('قاعدة عامة', 'General base'), load: L('قوة أساسية 3 مجموعات × 8–10 · كارديو سهل · RPE 6–7',
            'Base strength 3 sets × 8-10 · easy cardio · RPE 6-7'),
            phys: L('القدرة الهوائية والقوة العامة هما الأساس الذي يُبنى عليه الأداء الخاص.',
              'Aerobic capacity and general strength are the floor the specific work is built on.') },
          { r: r[1], n: L('حركة خاصة', 'Sport-specific'), load: L('قوالب اللعبة من المكتبة + فترات 4×4 بشدة 90–95% (Helgerud) · RPE 8',
            'Sport templates from the library + 4×4 intervals at 90-95% (Helgerud) · RPE 8'),
            phys: L('الجسم بيبدأ يتأقلم على نمط الحركة نفسه، والقلب بيوصل لأقصى حجم ضربة.',
              'The body adapts to the movement pattern itself and stroke volume peaks.') },
          { r: r[2], n: L('أداء تحت التعب', 'Under fatigue'), load: L('حجم أقل 30% · شدة اللعبة كاملة · راحة أقصر بين المجموعات',
            'Volume down 30% · full game intensity · shorter rest between sets'),
            phys: L('التقليل مع الحفاظ على الشدة بيدي أفضلية يوم المنافسة.',
              'Cutting volume while keeping intensity gives the edge on match day.') }
        ],
        rules: [
          { t: L('الحصة الخاصة باللعبة ليست بديلًا عن القوة — الاثنان يجب أن يبقيا في الأسبوع.', 'The sport-specific session does not replace strength: both belong in the week.'), s: 'acsm' },
          { t: L('الشدة العالية مرة أو مرتين في الأسبوع كافية لتحسين VO2max.', 'One or two high-intensity sessions a week is enough to raise VO2max.'), s: 'hel' },
          { t: L('أسبوع التخفيف قبل المنافسة بيحافظ على الشدة ويقلل الحجم.', 'A taper week before competition keeps intensity and cuts volume.'), s: 'muj' }
        ],
        src: ['hel', 'acsm', 'muj']
      };
    },
    mobility: function (j) {
      var r = wkRanges(j.weeks, [0.4, 0.4, 0.2]);
      return {
        idea: L('برنامج حركة يومي قصير: مدى الحركة يكبر بالتكرار المنتظم لا بالتمدد العنيف، والتنفس البطيء جزء من التمرين.',
          'A short daily mobility programme: range grows through regular practice, not aggressive stretching, and slow breathing is part of the drill.'),
        sess: L('يوميًا · 10–15 دقيقة', 'Daily · 10-15 minutes'),
        suits: [L('قعدة طويلة أو مكتب', 'Long sitting or desk work'),
          L('تيبّس صباحي', 'Morning stiffness'),
          L('تريد أن تبدأ بحركة قبل التمرين', 'You want movement before training')],
        no: [L('وجع حاد أو تنميل بينزل في الرجل', 'Sharp pain or numbness running down the leg'),
          L('إصابة حديثة في الفقرات أو المفصل', 'A recent spinal or joint injury'),
          L('دوخة مع تغيير الوضع', 'Dizziness on changing position')],
        phases: [
          { r: r[0], n: L('فتح الحركة', 'Open range'), load: L('6–8 حركات · كل وضع 30–45 ثانية · تنفس بطيء · بدون ألم',
            '6-8 drills · 30-45 s per position · slow breathing · no pain'),
            phys: L('التحسّن هنا عصبي في الأساس: الجسم يتعلّم السماح بمدى أكبر، لا أن الأنسجة تتمطّط إلى الأبد.',
              'The gain is mostly neural: the body learns to allow more range rather than tissue stretching permanently.') },
          { r: r[1], n: L('تثبيت المدى', 'Hold the range'), load: L('نفس الحركات + تمرين قوة في المدى الجديد (3 × 6–8) · RPE 6',
            'Same drills plus strength in the new range (3 × 6-8) · RPE 6'),
            phys: L('القوة في المدى الجديد هي التي تُبقي المدى، لا التمدد وحده.',
              'Strength in the new range is what keeps it, not stretching alone.') },
          { r: r[2], n: L('روتين قصير', 'Short routine'), load: L('4–5 حركات يوميًا كصيانة',
            '4-5 drills daily as maintenance'),
            phys: L('الجرعة الصغيرة اليومية أفضل من حصة طويلة كل أسبوعين.',
              'A small daily dose beats one long session every two weeks.') }
        ],
        rules: [
          { t: L('التمدد العنيف قبل التمرين بيقلل القوة مؤقتًا — استخدم حركة نشطة قبل التمرين، والتمدد بعدين.', 'Aggressive stretching before training temporarily lowers force: use active movement before, stretch after.'), s: 'acsm' },
          { t: L('30–45 ثانية في الوضع كافية، والتنفس البطيء شرط.', '30-45 seconds per position is enough, and slow breathing is required.'), s: 'rir' }
        ],
        src: ['acsm']
      };
    },
    rehab: function (j) {
      var r = wkRanges(j.weeks, [0.3, 0.4, 0.3]);
      return {
        idea: L('برنامج تنعميل يقسّم الرجوع إلى أربع مراحل: تحكم في الألم، ثم مدى حركة، ثم قوة، ثم رجوع للحركة الكاملة. التقدّم يقيس الألم لا الشجاعة.',
          'A rehab programme in four steps: pain control, range, strength, return to full movement. Progress is measured by pain, not courage.'),
        sess: L('3–4 مرات في الأسبوع · تمارين قصيرة', '3-4 times a week, short sessions'),
        suits: [L('وجع مستمر أسبوعين أو أكثر وغير حاد', 'Pain lasting two weeks or more, not sharp'),
          L('دخلت مرحلة إنك تقدر تتحرك', 'You are past the acute stage'),
          L('متابعة مع متخصص في نفس الوقت', 'You are also seen by a specialist')],
        no: [L('تورم واضح أو احمرار أو سخونة في المفصل', 'Obvious swelling, redness or heat in the joint'),
          L('تنميل أو ضعف في العضلة', 'Numbness or muscle weakness'),
          L('وجع يوقظك بالليل', 'Pain that wakes you at night')],
        phases: [
          { r: r[0], n: L('تحكم في الألم', 'Pain control'), load: L('حركة بمدى مريح · بدون حمل · الألم أثناء التمرين 3 من 10 أو أقل',
            'Comfortable range only · no load · pain during exercise 3/10 or less'),
            phys: L('الهدف تقليل التهيّج لا بناء القوة. الحركة الخفيفة تغذّي المفصل وتساعد الالتهاب على الهدوء.',
              'The goal is calming irritation, not building strength. Light movement feeds the joint and lets inflammation settle.') },
          { r: r[1], n: L('مدى وقوة', 'Range and strength'), load: L('3 مجموعات × 10–15 بشدة خفيفة · RPE 5–6 · الألم نفسه لا يزيد في اليوم التالي',
            '3 sets × 10-15 light · RPE 5-6 · pain no worse the next day'),
            phys: L('الأوتار والعضلة بيبتدوا يتحملوا حمل، والقاعدة إن الألم بعد التمرين يرجع لمستواه في 24 ساعة.',
              'Tendon and muscle start taking load; the rule is pain returns to baseline within 24 hours.') },
          { r: r[2], n: L('رجوع للحركة', 'Return to movement'), load: L('تمارين مركبة + حركة الرياضة · RPE 7 · الألم 2 من 10 أو أقل',
            'Compound work plus sport movement · RPE 7 · pain 2/10 or less'),
            phys: L('الجسم يترجم القوة إلى حركة، والرجوع تدريجي حتى لا يتخطى الحمل الكامل التأقلم.',
              'Strength turns into movement, and the return is gradual so full load does not outrun adaptation.') }
        ],
        rules: [
          { t: L('قاعدة الـ24 ساعة: لو الألم زاد بعد التمرين ورجع بعد يوم، الحمل عالي — قلله.', 'The 24-hour rule: if pain rises after a session and takes more than a day to settle, the load is too high.'), s: 'muj' },
          { t: L('وجع شديد أو متزايد، تنميل، ضعف أو تورم واضح = طبيب لا برنامج.', 'Severe or worsening pain, numbness, weakness or obvious swelling means a doctor, not a programme.'), s: 'acsm' },
          { t: L('القوة بترجع أسرع من تحمّل الأنسجة، فمتعتمدش على إحساس القوة لوحده.', 'Strength returns faster than tissue tolerance, so do not trust strength alone.'), s: 'muj' }
        ],
        src: ['muj', 'acsm']
      };
    },
    nutrition: function (j) {
      var r = wkRanges(j.weeks, [0.3, 0.4, 0.3]);
      return {
        idea: L('برنامج تغذية مبني على برنامج من مكتبتنا: السعرات والماكروز محسوبة من وزنك وهدفك، والتغيير أسبوعي لا يومي، والتمرين جزء من الخطة لا بديل عنها.',
          'A nutrition programme from our library: calories and macros computed from your weight and goal, changes reviewed weekly, training part of the plan.'),
        sess: L('متابعة أسبوعية · تسجيل يومي', 'Weekly review · daily logging'),
        suits: [L('تريد نظامًا واضحًا لا دايتًا مؤقتًا', 'You want a clear system, not a temporary diet'),
          L('تقدر توزن نفسك مرة في الأسبوع', 'You can weigh yourself once a week'),
          L('مستعد تسجل 3 أيام على الأقل', 'Willing to log at least 3 days')],
        no: [L('تاريخ اضطراب أكل', 'A history of disordered eating'),
          L('حمل أو رضاعة من غير متابعة', 'Pregnancy or breastfeeding without supervision'),
          L('أمراض كلى أو كبد أو سكر من غير متابعة', 'Unmanaged kidney, liver or diabetic disease')],
        phases: [
          { r: r[0], n: L('قياس وبداية', 'Measure and start'), load: L('أسبوع تثبيت: نفس سعراتك الحالية مع تسجيل 3 أيام كاملة',
            'Settling week: current calories with 3 full days logged'),
            phys: L('نقيس ما تفعله فعلًا قبل أن نغيّر شيئًا، حتى يكون التغيير مبنيًا على واقع.',
              'We measure what you actually do before changing anything, so changes rest on reality.') },
          { r: r[1], n: L('تطبيق الخطة', 'Run the plan'), load: L('سعرات وبروتين من برنامج التغذية · مراجعة أسبوعية للوزن والوسط',
            'Calories and protein from the nutrition programme · weekly weight and waist review'),
            phys: L('الجسم يتأقلم على كمية الأكل، والتغيير يظهر في المتوسط الأسبوعي لا في يوم واحد.',
              'The body adapts to intake, and change shows in the weekly average, not a single day.') },
          { r: r[2], n: L('تثبيت', 'Hold'), load: L('تعديل السعرات على أساس الاتجاه · تثبيت العادة',
            'Adjust calories to the trend · lock the habit'),
            phys: L('الثبات هو الذي يمنع الاستعادة، والمراجعة الأسبوعية هي التي تجعله ممكنًا.',
              'Maintenance prevents regain, and the weekly review is what makes it possible.') }
        ],
        rules: [
          { t: L('قِس الوزن في الوقت نفسه وبنفس الظروف، وقارن المتوسط لا الرقم.', 'Weigh at the same time under the same conditions and compare averages, not single readings.'), s: 'acsm' },
          { t: L('التمرين يمنع نزول العضلة في العجز — لا تُلغِ القوة لأجل أكل أقل.', 'Training protects muscle in a deficit: do not drop lifting to eat less.'), s: 'sch' },
          { t: L('الالتزام نعمم من الدقة: خطة 80% بتتنفذ أحسن من خطة مثالية بتتوقف.', 'Adherence beats precision: an 80% plan you follow beats a perfect one you abandon.'), s: 'muj' }
        ],
        src: ['acsm', 'sch']
      };
    }
  };

  var LEAD = {};
  [['تأسيس القاعدة','بناء الأساس الهوائي قبل أي شدة','Build the aerobic base before any intensity'],
   ['بناء الشدة','حصة شدة واحدة في الأسبوع','One hard session a week'],
   ['تثبيت وتخفيف','نفس الشدة، حجم أقل قبل الاختبار','Same intensity, less volume before test day'],
   ['تأسيس حركي','حركة صح وحمل قابل للتكرار','Right movement, repeatable load'],
   ['تراكم الحجم','الحجم الأسبوعي هو المحرّك','Weekly volume is the driver'],
   ['تحميل زائد وتخفيف','قمة الحمل بعدها استرجاع','Peak load, then recovery'],
   ['حركة وتحمّل','مسار الحركة والأوتار الأول','Pattern and tendons first'],
   ['قوة قصوى','أوزان تقيلة وتكرارات قليلة','Heavy loads, low reps'],
   ['تثبيت واختبار','تخفيف بعدها قياس حقيقي','Deload, then a real measurement'],
   ['تثبيت العادة','الالتزام قبل الحرق','Adherence before burn'],
   ['عجز وحمل','عجز مع مقاومة تحمي العضلة','A deficit with lifting that protects muscle'],
   ['تثبيت النتيجة','السعرات ترجع للثبات تدريجيًا','Calories step back to maintenance'],
   ['قاعدة عامة','قدرة عامة تشيل الأداء','General capacity to carry performance'],
   ['حركة خاصة','نمط اللعبة نفسه','The game pattern itself'],
   ['أداء تحت التعب','نفس الشدة، حجم أقل','Same intensity, less volume'],
   ['فتح الحركة','مدى أكبر من غير ألم','More range without pain'],
   ['تثبيت المدى','قوة في المدى الجديد','Strength in the new range'],
   ['روتين قصير','جرعة صغيرة كل يوم','A small daily dose'],
   ['تحكم في الألم','تهدئة قبل أي حمل','Calm it before loading it'],
   ['مدى وقوة','حمل خفيف بحد أمان للألم','Light load with a pain ceiling'],
   ['رجوع للحركة','القوة تتحول لحركة','Strength turned into movement'],
   ['قياس وبداية','نقيس قبل ما نغيّر','Measure before changing'],
   ['تطبيق الخطة','سعرات ومراجعة أسبوعية','Calories and a weekly review'],
   ['تثبيت','تعديل على الاتجاه لا على يوم واحد','Adjust to the trend, not a day']
  ].forEach(function (x) { LEAD[x[0]] = x[1]; LEAD[x[2]] = x[2]; });
  function phaseLead(ph) { return LEAD[ph.n] || ''; }

  function progOf(j) {
    var g = String(j.goal || ''), id = j.id;
    if (g === 'rehab') return FAM.rehab(j);
    if (g === 'nutrition') return FAM.nutrition(j);
    if (id === 'yoga30') return FAM.mobility(j);
    if (id === 'fatloss8') return FAM.fat(j);
    if (id === 'build8' || id === 'pullup8') return FAM.hyper(j);
    if (g === 'run' || id === 'swim1k' || id === 'cycle50') return FAM.endurance(j);
    if (id === 'football6' || id === 'boxing6' || id === 'cf6' || id === 'sprint6') return FAM.sport(j);
    return FAM.strength(j);
  }
  function progHTML(j) {
    var p = progOf(j);
    var h = '';
    h += '<div class="v6p-idea"><small>' + L('الفكرة', 'The idea') + '</small><p>' + iso(esc(p.idea)) + '</p>' +
      '<div class="v6p-idea-meta">' + ico('clock') + '<span>' + iso(esc(p.sess)) + '</span></div></div>';
    h += '<div class="v6p-fit"><div class="ok"><b>' + L('لمين مناسب', 'Suits') + '</b>' +
      p.suits.map(function (x) { return '<span>' + ico('check') + iso(esc(x)) + '</span>'; }).join('') + '</div>' +
      '<div class="no"><b>' + L('لمن غير مناسب', 'Does not suit') + '</b>' +
      p.no.map(function (x) { return '<span>' + '<svg class="v6-ico" viewBox="0 0 24 24" fill="none" stroke="#ff8f8f" stroke-width="2" stroke-linecap="round"><path d="M7 7l10 10M17 7 7 17"/></svg>' + iso(esc(x)) + '</span>'; }).join('') + '</div></div>';
    h += '<div class="v6-sec"><h2>' + L('المراحل والتحميل', 'Phases and loading') + '</h2></div>';
    p.phases.forEach(function (ph, i) {
      h += '<div class="v6p-ph"><div class="v6p-ph-h"><span class="v6p-ph-n">' + (i + 1) + '</span>' +
        '<b>' + esc(ph.n) + '</b><i>' + wkLbl(ph.r) + '</i></div>' +
        (phaseLead(ph) ? '<p class="v6p-ph-lead">' + iso(esc(phaseLead(ph))) + '</p>' : '') +
        '<div class="v6p-ph-load">' + iso(esc(ph.load)) + '</div>' +
        '<div class="v6p-ph-phys"><b>' + L('ما الذي يحدث في الجسم', 'What happens in the body') + '</b>' + iso(esc(ph.phys)) + '</div></div>';
    });
    h += '<div class="v6-sec"><h2>' + L('قواعد التقدّم', 'Progression rules') + '</h2></div><div class="v6p-card">' +
      p.rules.map(function (r) {
        var s = SRC[r.s];
        return '<div class="v6p-rule"><span>' + iso(esc(r.t)) + '</span><a href="' + esc(s.u) + '" target="_blank" rel="noopener" class="v6p-ref">' + esc(s.k) + ' <i class="v6p-yr" data-y="' + esc(s.y) + '"></i></a></div>';
      }).join('') + '</div>';
    h += '<div class="v6-sec"><h2>' + L('المصادر', 'Sources') + '</h2></div><div class="v6p-card v6p-src">' +
      p.src.map(function (k) { var s = SRC[k]; return '<a href="' + esc(s.u) + '" target="_blank" rel="noopener"><b>' + esc(s.k) + ' <i class="v6p-yr" data-y="' + esc(s.y) + '"></i></b><span>' + iso(esc(s.ar)) + '</span><em class="v6p-cite" dir="ltr" data-ref="' + esc(s.ref) + '"></em></a>'; }).join('') +
      '</div>';
    return h;
  }

  function screenJourneys() {
    want(['pdata']);
    var p = jData();
    if (!p.JOURNEYS) return loadingBox(L('بنحمّل الرحلات...', 'Loading journeys...'));
    var ui0 = window.ADAMV6PLUS_UI || {};
    if (ui0.journey && !JU.open) JU.open = ui0.journey;
    if (JU.open) return screenJourneyDetail(jById(JU.open));
    var s = ST.s, active = s.journey && jById(s.journey.id);
    if (jvMode() === 6) {
      var cl = jList();
      var conly = String(ui0.only || '').split(',').filter(function (x) { return !!x; });
      if (conly.length) cl = cl.filter(function (j) { return conly.indexOf(j.id) !== -1; });
      return '<div class="v6p-cmpsheet">' + jCmp(cl) + '</div>';
    }
    var h = headBack(L('الرحلات', 'Journeys'), L('برامج متعددة المراحل بتحميل محسوب ومصادر', 'Multi-phase programmes with calculated loading and sources'),
      '<span class="v6p-pill"><b>' + jList().length + '</b> ' + L('رحلة', 'journeys') + '</span>');

    if (active && jvMode() < 2) {
      var w = curWeek(s.journey, active);
      h += '<button type="button" class="v6p-card" data-jopen="' + esc(active.id) + '" style="display:block;text-align:start;width:100%;border-color:rgba(60,232,132,.35);background:linear-gradient(140deg,rgba(31,187,99,.16),rgba(255,255,255,.03) 60%)">' +
        '<small style="color:var(--v6-mut);font-size:12px">' + L('رحلتك الآن', 'Your journey now') + '</small>' +
        '<b style="display:block;font-size:17px;margin-top:3px">' + jTitleHTML(active) + '</b>' +
        '<small style="display:block;color:var(--v6-mut);font-size:12px;margin-top:2px">' +
          esc(L('الأسبوع ', 'Week ') + w + L(' من ', ' of ') + active.weeks) +
          (s.journey.coachName ? ' · ' + s.journey.coachName : '') + '</small>' +
        '<div class="v6p-bar"><i style="width:' + jPct(s.journey, active) + '%"></i></div>' +
        '<small style="display:block;color:var(--v6-green);font-size:12px;margin-top:7px">' + jPct(s.journey, active) + '% ' + L('خلصت', 'done') + '</small></button>';
    }

    h += '<div class="v6p-card" style="padding:12px">' +
      '<label class="v6p-field" style="margin:0"><span>' + L('اكتب هدفك ونقترح عليك رحلة', 'Type your goal and we suggest a journey') + '</span>' +
      '<div style="display:flex;gap:8px"><input class="v6p-input" id="v6p-goal" maxlength="80" placeholder="' +
      esc(L('اجري 10 كم، ابني عضل، ارجع بعد إصابة...', 'Run 10K, build muscle, back after injury...')) + '" value="' + esc(s.goal || '') + '">' +
      '<button type="button" class="v6p-btn sm" id="v6p-goalgo" style="flex:0 0 auto">' + esc(L('اقترح', 'Suggest')) + '</button></div></label>' +
      '<div id="v6p-goalres"></div></div>';

    var facets = [['all', L('الكل', 'All')], ['goal', L('هدف', 'Goal')], ['sport', L('رياضة', 'Sport')], ['injury', L('إصابة', 'Injury')], ['diet', L('نظام أكل', 'Diet')]];
    h += chips(facets, JU.facet, 'jf');
    if (JU.facet === 'goal') h += chips(jGoals().map(function (g) { return [g[0], L(g[1], g[2])]; }), JU.val, 'jv');
    if (JU.facet === 'injury') h += chips((p.INJURY_AREAS || []).map(function (g) { return [g[0], L(g[1], g[2])]; }), JU.val, 'jv');
    if (JU.facet === 'diet') h += chips((p.DIETS || []).map(function (g) { return [g[0], L(g[1], g[2])]; }), JU.val, 'jv');
    if (JU.facet === 'sport') {
      var sp = (MOD.sport && MOD.sport.SPORTS) || [];
      var groups = (MOD.sport && MOD.sport.SPORT_GROUPS) || {};
      if (!sp.length) want(['sport']);
      var opts = Object.keys(groups).map(function (g) {
        return '<optgroup label="' + esc(pick(groups[g])) + '">' + sp.filter(function (x) { return x.group === g; }).map(function (x) {
          return '<option value="' + esc(x.id) + '"' + (JU.val === x.id ? ' selected' : '') + '>' + esc(pick(x)) + '</option>';
        }).join('') + '</optgroup>';
      }).join('');
      h += '<select class="v6p-select" id="v6p-jsport" style="margin-bottom:12px"><option value="">' + L('كل الرياضات', 'All sports') + '</option>' + opts + '</select>';
    }

    var list = jList().filter(function (j) {
      if (JU.facet === 'all' || !JU.val) return true;
      return j[JU.facet] === JU.val;
    });
    var only = String(ui0.only || '').split(',').filter(function (x) { return !!x; });
    if (only.length) list = list.filter(function (j) { return only.indexOf(j.id) !== -1; });
    var _v = jvMode();
    if (list.length) {
      var _rest = _v === 1 ? list.filter(function (j) { return !(active && active.id === j.id); }) : list;
      if (_v === 1) h += _rest.map(function (j) { return jCardBig(j); }).join('');
      else if (_v === 2) h += _rest.map(function (j) { return jCardRich(j, active && active.id === j.id ? active : null); }).join('');
      else if (_v === 3) h += jListV3(list, active);
      else if (_v === 4) h += jListV4(list, active);
      else if (_v === 5) h += jListV5(list, active);
      else if (_v === 6) h += jCmp(list);
      else if (_v === 7) h += jListV7(list, active);
      else h += list.map(function (j) { return jCard(j); }).join('');
    } else {
      h += emptyBox('path', L('لا توجد رحلة جاهزة لهذا الاختيار بعد', 'No ready journey for this choice yet'),
        L('الرحلات بتتضاف مع متخصص لكل رياضة. يمكنك إعداد خطتك بنفسك من تبويب خطتي.', 'Journeys arrive with a specialist for each sport. You can build your own from Plan.'),
        '<button type="button" class="v6p-btn sm" data-jplan="1">' + L('اعمل خطتك بنفسك', 'Build your own plan') + '</button>');
    }
    h += '<p class="v6-hint">' + L('الرحلات إرشادية للّياقة العامة، ولو عندك إصابة استخدم رحلة تنعميل أو كلّم متخصص.', 'Journeys are general fitness guidance. With an injury, use a rehab journey or talk to a specialist.') + '</p>';
    return h;
  }

  function screenJourneyDetail(j) {
    if (!j) { JU.open = ''; return screenJourneys(); }
    var s = ST.s, mine = s.journey && s.journey.id === j.id ? s.journey : null;
    var w = mine ? curWeek(mine, j) : 0, cs = mine ? curStep(j, w) : -1;
    var h = headBack(jTitleHTML(j), L('رحلة', 'Journey') + ' · ' + j.weeks + ' ' + L('أسبوع', 'weeks'), '', 'back');
    h += '<div class="v6p-tile" style="--c:' + esc(jTint(j)) + '"><span class="v6p-tb" style="padding:16px 15px">' +
      '<span class="v6p-jic" style="width:52px;height:52px;top:14px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (JIC[jIconKind(j)] || JIC.path) + '</svg></span>' +
      '<b class="v6p-tt" style="font-size:19px">' + jTitleHTML(j) + '</b>' +
      '<small class="v6p-ts">' + jSub(j) + '</small>' +
      '<span class="v6p-meta"><i>' + esc(j.weeks + ' ' + L('أسبوع', 'weeks')) + '</i><i>' + esc(jGoalName(j.goal)) + '</i></span></span></div>';
    if (j.note) h += '<div class="v6p-note">' + ico('warn') + '<span>' + esc(pick(j.note)) + '</span></div>';
    h += fastProg(j, progOf(j));
    if (mine) {
      h += '<div class="v6p-card"><div style="display:flex;justify-content:space-between;align-items:baseline">' +
        '<b style="font-size:15px">' + L('تقدمك', 'Your progress') + '</b><span style="font-weight:700;color:var(--v6-green)">' + jPct(mine, j) + '%</span></div>' +
        '<div class="v6p-bar"><i style="width:' + jPct(mine, j) + '%"></i></div>' +
        '<small style="display:block;color:var(--v6-mut);font-size:12px;margin-top:8px">' +
          esc(L('الأسبوع ', 'Week ') + w + L(' من ', ' of ') + j.weeks + (mine.coachName ? ' · ' + L('الكابتن ', 'Coach ') + mine.coachName : '')) + '</small></div>';
    }
    h += '<div class="v6-sec"><h2>' + L('الترتيب أسبوع بأسبوع', 'Week by week') + '</h2></div><div class="v6p-card">';
    (j.steps || []).forEach(function (st, i) {
      var now = mine && i === cs;
      h += '<div style="padding:10px 0' + (i ? ';border-top:1px solid rgba(255,255,255,.06)' : '') + '">' +
        '<div style="display:flex;gap:10px;align-items:flex-start">' +
        '<span class="v6p-tag' + (now ? '' : ' gray') + '" style="flex:0 0 auto">' + L('أسبوع ', 'W') + st.w + '</span>' +
        '<b style="flex:1;font-size:14px;line-height:1.5' + (now ? ';color:#d6f7e6' : '') + '">' + esc(pick(st.t)) + '</b></div>';
      (st.tasks || []).forEach(function (tk, k) {
        var key = st.w + '_' + k;
        var done = mine && mine.done && mine.done[key];
        h += mine
          ? '<label class="v6p-task' + (done ? ' done' : '') + '"><input type="checkbox" data-jtask="' + key + '"' + (done ? ' checked' : '') + '><span>' + esc(pick(tk)) + '</span></label>'
          : '<div class="v6p-task" style="padding-inline-start:0"><span style="color:var(--v6-mut);font-size:13px">· ' + esc(pick(tk)) + '</span></div>';
      });
      h += '</div>';
    });
    h += '</div>';
    h += '<div class="v6p-actions">';
    if (!mine) h += '<button type="button" class="v6p-btn" data-jstart="' + esc(j.id) + '">' + L('ابدأ الرحلة', 'Start journey') + '</button>';
    h += '<button type="button" class="v6p-btn ghost" data-jplantrain="1">' + L('جدول تمرين', 'Training plan') + '</button></div>';
    h += '<div class="v6p-actions"><button type="button" class="v6p-btn ghost" data-jask="1">' + L('اسأل المتخصص', 'Ask a specialist') + '</button>' +
      (mine ? '<button type="button" class="v6p-btn danger" data-jquit="1">' + L('اترك الرحلة', 'Leave') + '</button>' : '') + '</div>';
    return h;
  }

  /* اختيار الكابتن قبل بداية الرحلة — بنفس صور المتخصصين الحقيقية */
  function screenCoachPick(j) {
    var provs = ST.provs || [];
    var want2 = j.spec === 'rehab' ? ['rehab', 'physio', 'doctor'] : j.spec === 'nutritionist' ? ['nutritionist'] : ['coach'];
    var cands = provs.filter(function (p) {
      var sp = p.specialties || [p.specialty] || [];
      return sp.some(function (x) { return want2.indexOf(x) !== -1; });
    });
    if (!cands.length) cands = provs.slice(0, 6);
    var h = headBack(L('اختر مدربك', 'Choose your coach'), L('يمكنك تغييره في أي وقت', 'You can change it any time'), '', 'back');
    if (!provs.length) {
      h += emptyBox('person', L('لا يوجد متخصصون متاحون لهذا الحساب بعد', 'No specialists available for this account yet'),
        L('يمكنك بدء الرحلة دون كابتن الآن، وربط واحد بعد ذلك.', 'You can start the journey without a coach and link one later.'));
    } else {
      h += '<div class="v6-list">' + cands.slice(0, 8).map(function (p, i) {
        return '<button type="button" class="v6-row" data-jcoach="' + i + '">' +
          av(p.name, p.photo || p.photoURL, '') +
          '<span class="v6-rt"><b>' + esc(p.name) + '</b><small>' + esc(p.specialty || (p.specialties || []).join(' · ') || L('متخصص', 'Specialist')) + '</small></span>' +
          '<span class="v6-rv">' + ico('chevR') + '</span></button>';
      }).join('') + '</div>';
    }
    h += '<button type="button" class="v6p-btn ghost" data-jcoach="-1" style="margin-top:10px">' + L('بدون كابتن الآن', 'No coach for now') + '</button>';
    return h;
  }

  function startJourney(j, prov) {
    ST.s.journey = { id: j.id, start: stamp(), coach: prov ? (prov.email || '') : '', coachName: prov ? (prov.name || '') : '', done: {} };
    save();
    JU.picking = false; JU.open = j.id;
    refresh();
  }
  function mountJourneys(root) {
    root.querySelectorAll('[data-j]').forEach(function (b) {
      b.addEventListener('click', function () { JU.open = b.getAttribute('data-j'); JU.picking = false; refresh(); });
    });
    root.querySelectorAll('[data-jopen]').forEach(function (b) {
      b.addEventListener('click', function () { JU.open = b.getAttribute('data-jopen'); JU.picking = false; refresh(); });
    });
    root.querySelectorAll('[data-jf]').forEach(function (b) {
      b.addEventListener('click', function () { JU.facet = b.getAttribute('data-jf'); JU.val = ''; refresh(); });
    });
    root.querySelectorAll('[data-jv]').forEach(function (b) {
      b.addEventListener('click', function () { JU.val = b.getAttribute('data-jv'); refresh(); });
    });
    var sp = root.querySelector('#v6p-jsport');
    if (sp) sp.addEventListener('change', function () { JU.val = sp.value; refresh(); });
    var gg = root.querySelector('#v6p-goalgo');
    if (gg) gg.addEventListener('click', function () {
      var inp = root.querySelector('#v6p-goal');
      var v = inp ? inp.value.trim() : '';
      ST.s.goal = v; save();
      var hit = (jData().GOAL_KEYWORDS || []).filter(function (k) { return k[0].test(v); })[0];
      var j = hit ? jById(hit[1]) : null;
      var box = root.querySelector('#v6p-goalres');
      if (!box) return;
      box.innerHTML = j
        ? '<div style="margin-top:10px"><small style="color:var(--v6-mut);font-size:12px">' + L('الأنسب ليك', 'Best match') + '</small>' +
          jCard(j, L('اقتراح', 'Suggested')) + '</div>'
        : (v ? emptyBox('search', L('لا توجد رحلة مطابقة', 'No matching journey'), L('استخدم كلمة أخرى أو اختر من عوامل التصفية.', 'Try another word or use the filters.')) : '');
      box.querySelectorAll('[data-j]').forEach(function (b) {
        b.addEventListener('click', function () { JU.open = b.getAttribute('data-j'); refresh(); });
      });
    });
    root.querySelectorAll('[data-jtask]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var key = cb.getAttribute('data-jtask');
        if (!ST.s.journey) return;
        ST.s.journey.done = ST.s.journey.done || {};
        if (cb.checked) ST.s.journey.done[key] = 1; else delete ST.s.journey.done[key];
        save(); refresh();
      });
    });
    root.querySelectorAll('[data-jstart]').forEach(function (b) {
      b.addEventListener('click', function () {
        var j = jById(b.getAttribute('data-jstart'));
        if (!j) return;
        JU.picking = true; JU.open = j.id;
        if (!ST.provs) { loadProvs(); }
        refresh();
      });
    });
    root.querySelectorAll('[data-jcoach]').forEach(function (b) {
      b.addEventListener('click', function () {
        var j = jById(JU.open);
        var idx = Number(b.getAttribute('data-jcoach'));
        var prov = idx >= 0 ? (ST.provs || []).filter(function (p) { return true; })[idx] : null;
        if (j) startJourney(j, prov);
      });
    });
    root.querySelectorAll('[data-jquit]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!window.confirm(L('هل تترك هذه الرحلة؟', 'Leave this journey?'))) return;
        ST.s.journey = null; save(); JU.open = ''; refresh();
      });
    });
    root.querySelectorAll('[data-jask]').forEach(function (b) {
      b.addEventListener('click', function () { askSpecialist(); });
    });
    root.querySelectorAll('[data-jplantrain]').forEach(function (b) {
      b.addEventListener('click', function () { go('plus-plan', 'train'); });
    });
    root.querySelectorAll('[data-jplan]').forEach(function (b) {
      b.addEventListener('click', function () { go('plus-plan', 'train'); });
    });
    var back = root.querySelector('[data-v6p-back]');
    if (back) back.addEventListener('click', function () { JU.open = ''; JU.picking = false; refresh(); });
  }
  function askSpecialist() {
    /* الاستشارة شاشة v6 — مفيش طبقة فوق القديم */
    go('consult');
  }
  function loadProvs() {
    var src = BR || window.ADAMV6PLUS_BRIDGE;
    var p = (src && typeof src.providers === 'function')
      ? Promise.resolve(src.providers())
      : fb().then(function (c) {
          if (!c.email) return [];
          var F = c.F;
          return F.getDocs(F.collection(c.db, 'providerPublic')).then(function (sn) {
            return sn.docs.map(function (d) { var o = d.data() || {}; o.email = d.id; return o; }).filter(function (o) { return o.name; });
          });
        }).catch(function () { return []; });
    p.then(function (list) { ST.provs = list || []; refresh(); });
  }
  reg('plus-journeys', {
    nav: '', cta: false, ar: 'الرحلات', en: 'Journeys',
    render: function (ctx) {
      C = ctx; loadUser();
      if (JU.picking && JU.open) { var j = jById(JU.open); if (j) return screenCoachPick(j); }
      return screenJourneys();
    },
    onMount: function (root, ctx) { C = ctx; mountJourneys(root); }
  });


  /* ============================================================
     الطلعات — فعاليات حقيقية من مجموعة events
     ============================================================ */
  var EV = { ready: false, err: false, list: null, f: { type: '', gov: '', sport: '' }, open: '', form: false, draft: {} };
  var EV_COL = { marathon: '#1d5a8a', group_run: '#17614a', workout: '#6b4527', class: '#553a76', match: '#7a3340', hike: '#2c5f5a', other: '#3b4a5c' };
  function evLoad(force) {
    if (EV.list && !force) return;
    if (EV.pending) return;
    var src = BR || window.ADAMV6PLUS_BRIDGE;
    var p = (src && typeof src.events === 'function')
      ? Promise.resolve(src.events())
      : fb().then(function (c) {
          if (!c.email) return [];
          var F = c.F;
          return F.getDocs(F.collection(c.db, 'events')).then(function (sn) {
            var list = sn.docs.map(function (d) { var o = d.data() || {}; o.id = d.id; return o; });
            return Promise.all(list.slice(0, 60).map(function (ev) {
              return F.getCountFromServer(F.collection(c.db, 'events', ev.id, 'joins')).then(function (x) { ev.joinCount = x.data().count; return ev; }).catch(function () { ev.joinCount = 0; return ev; });
            }));
          });
        }).catch(function () { EV.err = true; return []; });
    EV.pending = p.then(function (list) { EV.list = list || []; EV.ready = true; EV.pending = null; refresh(); });
  }
  function typeName(id) {
    var x = ((MOD.pdata || {}).EVENT_TYPES || []).filter(function (t) { return t[0] === id; })[0];
    return x ? L(x[1], x[2]) : id;
  }
  function govName(id) {
    var g = ((MOD.pdata || {}).GOVERNORATES || []).filter(function (x) { return x[0] === id; })[0];
    return g ? L(g[1], g[2]) : '';
  }
  function fmtDate(d) {
    if (!d) return '';
    var dt = new Date(d + 'T12:00:00');
    try { return dt.toLocaleDateString(L('ar', 'en') === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }); }
    catch (e) { return d; }
  }
  function monthShort(d) {
    var m = n2(String(d || '').slice(5, 7));
    var ar = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return (L('ar', 'en') === 'en' ? en : ar)[Math.max(0, Math.min(11, m - 1))] || '';
  }
  function evCard(ev) {
    var col = EV_COL[ev.type] || EV_COL.other;
    var day = String(ev.date || '').slice(8, 10);
    return '<button type="button" class="v6p-tile" data-ev="' + esc(ev.id) + '" style="--c:' + col + '">' +
      '<span class="v6p-tb"><span class="v6p-date">' + esc(day) + '<i>' + esc(monthShort(ev.date)) + '</i></span>' +
      '<b class="v6p-tt">' + esc(ev.title) + '</b>' +
      '<small class="v6p-ts">' + esc(fmtDate(ev.date) + (ev.time ? ' · ' + ev.time : '') + (ev.place ? ' · ' + ev.place : '')) + '</small>' +
      '<span class="v6p-meta"><i>' + esc(typeName(ev.type)) + '</i>' +
      (ev.gov ? '<i>' + esc(govName(ev.gov)) + '</i>' : '') +
      '<i>' + esc((ev.joinCount || 0) + ' ' + L('مشترك', 'joined')) + '</i></span></span></button>';
  }

  function screenEvents() {
    want(['pdata', 'sport']);
    if (!EV.ready) evLoad();
    if (EV.open) return screenEventDetail();
    if (EV.form) return screenEventForm();
    var today = stamp();
    var f = EV.f;
    var list = (EV.list || []).filter(function (e) {
      return e.date && e.date >= today && (!f.type || e.type === f.type) && (!f.gov || e.gov === f.gov) && (!f.sport || e.sport === f.sport);
    }).sort(function (a, b) { return (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')); });

    var h = headBack(L('الطلعات', 'Events'), L('اطلع واتمرن مع ناس', 'Get out and train with people'),
      '<span class="v6p-pill"><b>' + list.length + '</b> ' + L('طلعة', 'upcoming') + '</span>');
    h += '<button type="button" class="v6p-btn" data-evnew="1" style="margin-bottom:12px">' + ico('calendar') + L('نظّم طلعة', 'Organise an event') + '</button>';
    h += chips([['', L('الكل', 'All')]].concat(((MOD.pdata || {}).EVENT_TYPES || []).map(function (t) { return [t[0], L(t[1], t[2])]; })), f.type, 'evt', 1);
    h += '<div class="v6p-two" style="margin-bottom:12px">' +
      '<select class="v6p-select" data-evgov="1"><option value="">' + L('كل المحافظات', 'All governorates') + '</option>' +
      ((MOD.pdata || {}).GOVERNORATES || []).map(function (g) { return '<option value="' + g[0] + '"' + (f.gov === g[0] ? ' selected' : '') + '>' + esc(L(g[1], g[2])) + '</option>'; }).join('') + '</select>' +
      '<select class="v6p-select" data-evsport="1"><option value="">' + L('كل الرياضات', 'All sports') + '</option>' +
      ((MOD.sport && MOD.sport.SPORTS) || []).map(function (s) { return '<option value="' + s.id + '"' + (f.sport === s.id ? ' selected' : '') + '>' + esc(pick(s)) + '</option>'; }).join('') + '</select></div>';

    if (EV.err) h += '<div class="v6p-note">' + ico('warn') + '<span>' + L('الطلعات غير مفعّلة على هذا الحساب بعد، وستعمل بمجرد ضبط الصلاحيات.', 'Events are not enabled for this account yet; they work once permissions are set up.') + '</span></div>';
    if (!EV.ready) h += loadingBox(L('بنجيب الطلعات...', 'Loading events...'));
    else if (!list.length) {
      h += emptyBox('event', L('لا توجد طلعات قادمة بهذه الفلاتر', 'No upcoming events for these filters'),
        L('كن أول واحد ينظّم طلعة في محافظتك، والناس هتلاقيها هنا.', 'Be the first to organise one in your governorate and people will find it here.'),
        '<button type="button" class="v6p-btn sm" data-evnew="1">' + L('نظّم طلعة', 'Organise one') + '</button>');
    } else {
      h += list.map(evCard).join('');
    }
    return h;
  }

  function screenEventDetail() {
    var ev = (EV.list || []).filter(function (e) { return e.id === EV.open; })[0];
    if (!ev) { EV.open = ''; return screenEvents(); }
    var me = ST.email && ev.organizerEmail === ST.email;
    var h = headBack(ev.title, typeName(ev.type) + ' · ' + fmtDate(ev.date), '', 'back');
    h += '<div class="v6p-card">' +
      '<div class="v6p-line"><span>' + L('المكان', 'Place') + '</span><b>' + esc(ev.place || '—') + '</b></div>' +
      '<div class="v6p-line"><span>' + L('المحافظة', 'Governorate') + '</span><b>' + esc(govName(ev.gov) || '—') + '</b></div>' +
      '<div class="v6p-line"><span>' + L('الموعد', 'When') + '</span><b>' + esc(fmtDate(ev.date) + (ev.time ? ' · ' + ev.time : '')) + '</b></div>' +
      '<div class="v6p-line"><span>' + L('المشتركون', 'Joined') + '</span><b>' + (ev.joinCount || 0) + '</b></div>' +
      '</div>';
    if (ev.organizerName) {
      h += '<div class="v6p-card" style="display:flex;align-items:center;gap:10px">' +
        who(ev.organizerName, ev.organizerPhoto || '', L('المنظّم', 'Organiser'), '') + '</div>';
    }
    if (ev.desc) h += '<div class="v6p-card"><p style="margin:0;font-size:13.5px;line-height:1.7;color:#dbe9e4">' + esc(ev.desc) + '</p></div>';
    var joined = (EV.mine || {})[ev.id];
    h += '<div class="v6p-actions"><button type="button" class="v6p-btn' + (joined ? ' ghost' : '') + '" data-evjoin="' + esc(ev.id) + '">' +
      (joined ? L('الغي الانضمام', 'Leave') : L('انضم', 'Join')) + '</button>' +
      '<button type="button" class="v6p-btn ghost" data-evshare="' + esc(ev.id) + '">' + L('شارك', 'Share') + '</button></div>';
    if (me) h += '<div class="v6p-actions"><button type="button" class="v6p-btn danger" data-evdel="' + esc(ev.id) + '">' + L('امسح الطلعة', 'Delete') + '</button></div>';
    return h;
  }

  function screenEventForm() {
    var d = EV.draft || {};
    var h = headBack(L('نظّم طلعة', 'Organise an event'), L('بتظهر لكل مستخدمي ADAM', 'Visible to all ADAM users'), '', 'back');
    h += '<div class="v6p-card">' +
      '<label class="v6p-field"><span>' + L('العنوان', 'Title') + '</span><input class="v6p-input" data-evf="title" maxlength="80" value="' + esc(d.title || '') + '"></label>' +
      '<label class="v6p-field"><span>' + L('النوع', 'Type') + '</span><select class="v6p-select" data-evf="type">' +
      ((MOD.pdata || {}).EVENT_TYPES || []).map(function (t) { return '<option value="' + t[0] + '"' + (d.type === t[0] ? ' selected' : '') + '>' + esc(L(t[1], t[2])) + '</option>'; }).join('') + '</select></label>' +
      '<label class="v6p-field"><span>' + L('الرياضة', 'Sport') + '</span><select class="v6p-select" data-evf="sport"><option value="">' + L('اختر الرياضة', 'Choose sport') + '</option>' +
      ((MOD.sport && MOD.sport.SPORTS) || []).map(function (s) { return '<option value="' + s.id + '"' + (d.sport === s.id ? ' selected' : '') + '>' + esc(pick(s)) + '</option>'; }).join('') + '</select></label>' +
      '<label class="v6p-field"><span>' + L('المحافظة', 'Governorate') + '</span><select class="v6p-select" data-evf="gov"><option value="">' + L('اختر المحافظة', 'Choose governorate') + '</option>' +
      ((MOD.pdata || {}).GOVERNORATES || []).map(function (g) { return '<option value="' + g[0] + '"' + (d.gov === g[0] ? ' selected' : '') + '>' + esc(L(g[1], g[2])) + '</option>'; }).join('') + '</select></label>' +
      '<label class="v6p-field"><span>' + L('المكان', 'Place') + '</span><input class="v6p-input" data-evf="place" maxlength="100" value="' + esc(d.place || '') + '"></label>' +
      '<div class="v6p-two"><label class="v6p-field"><span>' + L('التاريخ', 'Date') + '</span><input class="v6p-input" data-evf="date" type="date" min="' + stamp() + '" value="' + esc(d.date || '') + '"></label>' +
      '<label class="v6p-field"><span>' + L('الساعة', 'Time') + '</span><input class="v6p-input" data-evf="time" type="time" value="' + esc(d.time || '') + '"></label></div>' +
      '<label class="v6p-field" style="margin-bottom:0"><span>' + L('تفاصيل (اختياري)', 'Details (optional)') + '</span><textarea class="v6p-input" data-evf="desc" rows="3" maxlength="400">' + esc(d.desc || '') + '</textarea></label>' +
      '</div>';
    h += '<button type="button" class="v6p-btn" data-evpub="1">' + L('انشر الطلعة', 'Publish') + '</button>';
    h += '<p class="v6-hint">' + L('لا تكتب بيانات شخصية حساسة، فالطلعة مرئية لكل مستخدمي ADAM.', 'Do not post sensitive personal data; every ADAM user can see the event.') + '</p>';
    return h;
  }


  function mountEvents(root) {
    root.querySelectorAll('[data-evnew]').forEach(function (b) {
      b.addEventListener('click', function () { EV.form = true; EV.draft = {}; refresh(); });
    });
    root.querySelectorAll('[data-evt]').forEach(function (b) {
      b.addEventListener('click', function () { EV.f.type = b.getAttribute('data-evt'); refresh(); });
    });
    var gv = root.querySelector('[data-evgov]');
    if (gv) gv.addEventListener('change', function () { EV.f.gov = gv.value; refresh(); });
    var sp = root.querySelector('[data-evsport]');
    if (sp) sp.addEventListener('change', function () { EV.f.sport = sp.value; refresh(); });
    root.querySelectorAll('[data-ev]').forEach(function (b) {
      b.addEventListener('click', function () { EV.open = b.getAttribute('data-ev'); loadJoins(EV.open); refresh(); });
    });
    root.querySelectorAll('[data-evf]').forEach(function (inp) {
      var ev = function () { EV.draft[inp.getAttribute('data-evf')] = inp.value; };
      inp.addEventListener('change', ev);
      inp.addEventListener('input', ev);
    });
    root.querySelectorAll('[data-evpub]').forEach(function (b) {
      b.addEventListener('click', function () { publishEvent(); });
    });
    root.querySelectorAll('[data-evjoin]').forEach(function (b) {
      b.addEventListener('click', function () { joinToggle(b.getAttribute('data-evjoin')); });
    });
    root.querySelectorAll('[data-evshare]').forEach(function (b) {
      b.addEventListener('click', function () {
        var ev = (EV.list || []).filter(function (e) { return e.id === b.getAttribute('data-evshare'); })[0];
        if (!ev) return;
        var text = ev.title + ' — ' + fmtDate(ev.date) + (ev.time ? ' ' + ev.time : '') + (ev.place ? ' — ' + ev.place : '') + ' (ADAM)';
        try {
          if (navigator.share) navigator.share({ title: ev.title, text: text, url: location.origin });
          else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + location.origin);
        } catch (e) { /* المستخدم قفل */ }
      });
    });
    root.querySelectorAll('[data-evdel]').forEach(function (b) {
      b.addEventListener('click', function () { delEvent(b.getAttribute('data-evdel')); });
    });
    var back = root.querySelector('[data-v6p-back]');
    if (back) back.addEventListener('click', function () { EV.open = ''; EV.form = false; refresh(); });
  }
  function evApi(name, args) {
    var src = BR || window.ADAMV6PLUS_BRIDGE;
    if (src && typeof src[name] === 'function') return Promise.resolve(src[name].apply(src, args));
    return fb().then(function (c) {
      if (!c.email) throw new Error('no-user');
      var F = c.F, db = c.db;
      if (name === 'createEvent') return F.addDoc(F.collection(db, 'events'), args[0]).then(function (r) { return r.id; });
      if (name === 'deleteEvent') return F.deleteDoc(F.doc(db, 'events', args[0]));
      if (name === 'join') return F.setDoc(F.doc(db, 'events', args[0], 'joins', c.email), { email: c.email, name: args[1] || '', at: new Date().toISOString() });
      if (name === 'leave') return F.deleteDoc(F.doc(db, 'events', args[0], 'joins', c.email));
      if (name === 'joins') return F.getDocs(F.collection(db, 'events', args[0], 'joins')).then(function (sn) { return sn.docs.map(function (d) { return d.id; }); });
      return null;
    });
  }
  function loadJoins(id) {
    evApi('joins', [id]).then(function (list) {
      EV.mine = EV.mine || {};
      EV.mine[id] = (list || []).indexOf(ST.email) !== -1;
      var ev = (EV.list || []).filter(function (e) { return e.id === id; })[0];
      if (ev) ev.joinCount = (list || []).length;
      refresh();
    }).catch(function () { /* بدون عدّاد */ });
  }
  function publishEvent() {
    var d = EV.draft || {};
    if (!d.title || !d.date || !d.gov) { alertBox(L('اكتب العنوان والتاريخ واختر المحافظة', 'Enter a title, date and governorate')); return; }
    var ev = Object.assign({}, d, {
      organizerEmail: ST.email, organizerName: profile().name, organizerPhoto: profile().photo,
      createdAt: new Date().toISOString()
    });
    evApi('createEvent', [ev]).then(function (id) {
      ev.id = id; EV.list = (EV.list || []).concat([ev]); ev.joinCount = 1;
      EV.form = false; EV.draft = {}; refresh();
    }).catch(function () { alertBox(L('لم أستطع نشر الطلعة. الصلاحيات غير مفعّلة بعد.', 'Could not publish. Permissions are not enabled yet.')); });
  }
  function joinToggle(id) {
    var ev = (EV.list || []).filter(function (e) { return e.id === id; })[0];
    if (!ev) return;
    var mine = (EV.mine || {})[id];
    var p = mine ? evApi('leave', [id]) : evApi('join', [id, profile().name]);
    p.then(function () {
      EV.mine = EV.mine || {}; EV.mine[id] = !mine;
      ev.joinCount = Math.max(0, n2(ev.joinCount) + (mine ? -1 : 1));
      refresh();
    }).catch(function () { alertBox(L('لم أستطع التنفيذ. الصلاحيات غير مفعّلة بعد.', 'Could not complete. Permissions are not enabled yet.')); });
  }
  function delEvent(id) {
    if (!window.confirm(L('تمسح الطلعة؟', 'Delete this event?'))) return;
    evApi('deleteEvent', [id]).then(function () {
      EV.list = (EV.list || []).filter(function (x) { return x.id !== id; });
      EV.open = ''; refresh();
    }).catch(function () { /* تجاهل */ });
  }
  function alertBox(msg) {
    /* تنبيه بسيط بالشكل الجديد بدل window.alert الافتراضي */
    var old = document.getElementById('v6p-alert');
    if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'v6p-alert'; d.className = 'v6p-sheet';
    d.innerHTML = '<div class="v6p-note" style="margin:0">' + ico('warn') + '<span>' + esc(msg) + '</span></div>' +
      '<button type="button" class="v6p-btn" style="margin-top:10px">' + L('حسنًا', 'OK') + '</button>';
    document.body.appendChild(d);
    d.querySelector('button').addEventListener('click', function () { d.remove(); });
  }
  /* شيت الفلتر: كل حاجة غير الجزء الأساسي بتتخبى هنا */
  /* ستة أنواع بس في الفلتر - الالمتبقي مش بيتعرض */
  var LIB6 = ['strength', 'core', 'conditioning', 'plyometrics', 'mobility', 'rehab'];
  function openLibFilter() {
    var old = document.getElementById('v6p-lbf');
    if (old) old.remove();
    var d = document.createElement('div');
    d.id = 'v6p-lbf'; d.className = 'v6p-sheet';
    function paint() {
      d.innerHTML = '<button type="button" class="v6p-x" data-lbfx="1" aria-label="' + L('اقفل', 'Close') + '"><span style="font-size:19px;line-height:1;color:#cfe3dc">×</span></button>' +
        '<h3>' + L('فلتر', 'Filter') + '</h3>' +
        '<div class="v6p-sheet-g"><small>' + L('النوع', 'Type') + '</small>' +
          chips(CATS.filter(function (m) { return LIB6.indexOf(m[0]) !== -1; }).map(function (m) { return [m[0], L(m[1], m[2])]; }), LB.xcat, 'lbxc') + '</div>' +
        '<div class="v6p-sheet-g"><small>' + L('الأداة', 'Gear') + '</small>' +
          chips(EQ_CHIPS.map(function (m) { return [m[0], L(m[1], m[2])]; }), LB.eq, 'lbeq') + '</div>' +
        '<div class="v6p-sheet-a"><button type="button" class="v6p-btn" data-lbfok="1">' + L('تم', 'Done') + '</button>' +
        '<button type="button" class="v6p-btn ghost" data-lbfr="1">' + L('امسح', 'Clear') + '</button></div>';
      d.querySelectorAll('[data-lbxc]').forEach(function (b) { b.addEventListener('click', function () { LB.xcat = b.getAttribute('data-lbxc'); paint(); refresh(); }); });
      d.querySelectorAll('[data-lbeq]').forEach(function (b) { b.addEventListener('click', function () { LB.eq = b.getAttribute('data-lbeq'); paint(); refresh(); }); });
      d.querySelector('[data-lbfx]').addEventListener('click', function () { d.remove(); });
      d.querySelector('[data-lbfok]').addEventListener('click', function () { d.remove(); });
      d.querySelector('[data-lbfr]').addEventListener('click', function () { LB.xcat = ''; LB.eq = ''; paint(); refresh(); });
    }
    paint();
    document.body.appendChild(d);
  }
  reg('plus-events', {
    nav: 'today', cta: false, ar: 'الطلعات', en: 'Events',
    render: function (ctx) { C = ctx; loadUser(); return screenEvents(); },
    onMount: function (root, ctx) { C = ctx; mountEvents(root); }
  });


  /* ============================================================
     سؤال اليوم — جاهزية في دقيقة + عادات + آخر 7 أيام
     ============================================================ */
  var CHECK_Q = [
    { k: 'sleep', q: ['كم ساعة نمت؟', 'How many hours did you sleep?'], o: [['أقل من 5', 'Under 5', 25], ['5 إلى 6', '5 to 6', 55], ['7 إلى 8', '7 to 8', 100], ['أكتر من 8', 'Over 8', 90]], w: 0.16 },
    { k: 'sleepq', q: ['كيف كان نومك؟', 'How was your sleep quality?'], o: [['سيّئ', 'Poor', 30], ['متقطّع', 'Broken', 55], ['جيد', 'Good', 85], ['عميق ومريح', 'Deep and restful', 100]], w: 0.1 },
    { k: 'sore', q: ['مستوى الوجع في عضلاتك؟', 'Muscle soreness?'], o: [['لا يوجد', 'None', 100], ['خفيف', 'Mild', 80], ['متوسط', 'Moderate', 55], ['شديد', 'Severe', 30]], w: 0.12 },
    { k: 'joint', q: ['في ألم في مفاصلك؟', 'Any joint pain?'], o: [['لا يوجد', 'None', 100], ['خفيف', 'Mild', 75], ['متوسط', 'Moderate', 45], ['شديد', 'Severe', 20]], w: 0.1 },
    { k: 'water', q: ['شربت مياهًا كافية أمس؟', 'Did you drink enough water yesterday?'], o: [['لأ', 'No', 40], ['قليلًا', 'A bit', 70], ['نعم', 'Yes', 100]], w: 0.08 },
    { k: 'food', q: ['كيف كان أكلك أمس؟', 'How was your eating yesterday?'], o: [['غير منتظم', 'Irregular', 40], ['عادي', 'Okay', 70], ['جيد ومتوازن', 'Good and balanced', 100]], w: 0.08 },
    { k: 'energy', q: ['طاقتك اليوم؟', 'Your energy today?'], o: [['ضعيفة', 'Low', 35], ['عادية', 'Normal', 70], ['عالية', 'High', 100]], w: 0.12 },
    { k: 'stress', q: ['مستوى التوتر؟', 'Stress level?'], o: [['مرتفع', 'High', 35], ['متوسط', 'Moderate', 65], ['هادئ', 'Low', 100]], w: 0.07 },
    { k: 'mood', q: ['مزاجك اليوم؟', 'Your mood today?'], o: [['سيّئ', 'Low', 35], ['عادي', 'Okay', 70], ['جيد', 'Good', 100]], w: 0.07 },
    { k: 'drive', q: ['هل ترغب في التمرين اليوم؟', 'Do you feel like training today?'], o: [['لا، إطلاقًا', 'Not at all', 35], ['ليس كثيرًا', 'Not really', 60], ['نعم', 'Yes', 85], ['جداً', 'Very much', 100]], w: 0.1 }
  ];
  var HABITS = [
    ['sleep7', 'نوم 7 ساعات أو أكتر', 'Sleep 7+ hours'],
    ['steps', '8000 خطوة', '8,000 steps'],
    ['stretch', 'إطالة 10 دقائق', '10 minutes of stretching'],
    ['veg', 'خضار في وجبتين', 'Vegetables in two meals'],
    ['nosugar', 'من غير سكريات ولا مياه غازية', 'No sweets or soft drinks'],
    ['outside', 'مشي في الخارج 15 دقيقة', '15-minute walk outside'],
    ['screens', 'من غير موبايل قبل النوم بنص ساعة', 'No phone 30 minutes before bed'],
    ['protein', 'بروتين في كل وجبة', 'Protein at every meal']
  ];
  var HABIT_MAX = 5;
  var TD = { edit: false };

  function readiness(c) {
    var sum = 0, w = 0;
    CHECK_Q.forEach(function (q) { if (c[q.k] != null && q.o[c[q.k]]) { sum += q.o[c[q.k]][2] * q.w; w += q.w; } });
    return w ? Math.round(sum / w) : null;
  }
  function advice(score, c) {
    var a;
    if (score >= 80) a = [L('جسمك جاهز. تدرّب بشكل معتاد، ويمكنك زيادة الشدة قليلًا.', 'You are ready. Train as planned, and you can push a little harder.')];
    else if (score >= 60) a = [L('جاهزية جيدة. تدرّب بشكل معتاد دون زيادة في الحمل.', 'Good readiness. Train as planned without adding load.')];
    else if (score >= 40) a = [L('خفّف اليوم: مشي أو تمرين خفيف ومرونة.', 'Go lighter today: a walk, light training and mobility.')];
    else a = [L('ارتاح اليوم أو اعمل إطالات خفيفة، وركّز على النوم والمياه.', 'Rest today or do gentle stretching, and focus on sleep and water.')];
    if (c && (c.sore === 3 || c.joint >= 2)) a.push(L('لو الوجع في مفصل أو بيزيد، كلّم متخصص قبل ما تتمرن.', 'If the pain is in a joint or getting worse, talk to a specialist before training.'));
    if (ST.s.ramadan) a.push(L('في رمضان: تمرين خفيف قبل الفطار أو بعده بساعة، والمياه والسحور مهمين.', 'In Ramadan: train lightly before iftar or an hour after, and keep water and suhoor in check.'));
    if (ST.s.travel) a.push(L('وضع السفر: 20 دقيقة وزن جسم تكفي، واشرب مياهًا وامشِ كثيرًا.', 'Travel mode: 20 minutes of bodyweight is enough, and keep water and walking up.'));
    return a;
  }
  function checkStreak() {
    var s = ST.s, n = 0, d = stamp();
    if (!s.checkins[d]) d = addDays(d, -1);
    while (s.checkins[d]) { n++; d = addDays(d, -1); }
    return n;
  }
  function habitState() {
    var s = ST.s;
    if (!s.habits || typeof s.habits !== 'object') s.habits = { on: ['sleep7', 'steps', 'stretch'], log: {} };
    if (!Array.isArray(s.habits.on)) s.habits.on = [];
    if (!s.habits.log || typeof s.habits.log !== 'object') s.habits.log = {};
    return s.habits;
  }
  function habitStreak(id, today) {
    var st = habitState(), n = 0, d = today;
    if ((st.log[d] || []).indexOf(id) === -1) d = addDays(d, -1);
    while ((st.log[d] || []).indexOf(id) !== -1) { n++; d = addDays(d, -1); }
    return n;
  }
  function habitName(id) { var x = HABITS.filter(function (h) { return h[0] === id; })[0]; return x ? L(x[1], x[2]) : id; }


  function screenToday() {
    var s = ST.s, today = stamp(), c = s.checkins[today] || {};
    var score = c.score != null ? c.score : readiness(c);
    var h = headBack(L('سؤال اليوم', 'Daily check-in'), L('دقيقة وتعرف جاهزيتك اليوم', 'One minute to know your readiness'),
      '<span class="v6p-pill">' + ico('flame') + ' <b>' + checkStreak() + '</b></span>');

    h += '<div class="v6p-actions">' +
      '<button type="button" class="v6-btn' + (s.ramadan ? '' : ' ghost') + '" data-tmode="ramadan">' + L('وضع رمضان', 'Ramadan mode') + '</button>' +
      '<button type="button" class="v6-btn' + (s.travel ? '' : ' ghost') + '" data-tmode="travel">' + L('وضع السفر', 'Travel mode') + '</button></div>';

    if (score != null) {
      var col = score >= 70 ? 'var(--v6-green)' : score >= 45 ? '#ffab5c' : '#ff6b78';
      h += '<div class="v6p-card" style="text-align:center;background:linear-gradient(150deg,rgba(31,187,99,.14),rgba(255,255,255,.03) 60%)">' +
        '<small style="color:var(--v6-mut);font-size:12px">' + L('جاهزيتك اليوم', 'Your readiness today') + '</small>' +
        '<div style="font-size:54px;font-weight:800;line-height:1.1;color:' + col + '">' + score + '</div>' +
        advice(score, c).map(function (t) { return '<p style="margin:6px 0 0;font-size:13px;line-height:1.65;color:#dbe9e4">' + esc(t) + '</p>'; }).join('') +
        '</div>';
    }

    var answered = Object.keys(c).filter(function (k) { return k !== 'score' && k !== 'd'; }).length;
    h += '<div class="v6-sec"><h2>' + L('الأسئلة', 'The questions') + '</h2><span style="font-size:12.5px;color:var(--v6-mut)">' +
      L(answered + ' من ' + CHECK_Q.length, answered + ' of ' + CHECK_Q.length) + '</span></div>';
    h += '<div class="v6p-card">' + CHECK_Q.map(function (q) {
      return '<div style="padding:9px 0;border-top:1px solid rgba(255,255,255,.06)">' +
        '<b style="display:block;font-size:13.5px;margin-bottom:6px;color:#e6f6ef">' + esc(L(q.q[0], q.q[1])) + '</b>' +
        '<div class="v6p-chips wrap" style="padding:0">' + q.o.map(function (o, i) {
          return '<button type="button" data-tq="' + q.k + '" data-ti="' + i + '" class="' + (c[q.k] === i ? 'on' : '') + '">' + esc(L(o[0], o[1])) + '</button>';
        }).join('') + '</div></div>';
    }).join('') + '</div>';

    var days = [];
    for (var i = 6; i >= 0; i--) { var d = addDays(today, -i); days.push([d, s.checkins[d] ? s.checkins[d].score : null]); }
    h += '<div class="v6-sec"><h2>' + L('آخر 7 أيام', 'Last 7 days') + '</h2><span style="font-size:12.5px;color:var(--v6-mut)">' +
      L('سلسلة ', 'Streak ') + checkStreak() + '</span></div>';
    h += '<div class="v6p-card"><div class="v6p-c7">' + days.map(function (x) {
      var dt = new Date(x[0] + 'T12:00:00');
      var hgt = x[1] == null ? 5 : Math.max(7, Math.round(x[1]));
      return '<div class="v6p-c7c' + (x[1] == null ? ' off' : '') + (x[0] === today ? ' now' : '') + '">' +
        '<span class="v6p-c7v">' + (x[1] == null ? '\u2014' : nb(x[1])) + '</span>' +
        '<span class="v6p-c7b"><i style="height:' + hgt + '%"></i></span>' +
        '<span class="v6p-c7d">' + esc(WD_SHORT_AR[dayIdx(dt)]) + '</span></div>';
    }).join('') + '</div><div class="v6p-c7ax">' + L('الدرجة من 100', 'Score out of 100') + '</div></div>';

    var hs = habitState(), done = hs.log[today] || [];
    var active = hs.on.filter(function (id) { return HABITS.some(function (x) { return x[0] === id; }); });
    h += '<div class="v6-sec"><h2>' + L('عاداتي اليومية', 'My daily habits') + '</h2><span style="font-size:12.5px;color:var(--v6-mut)">' +
      L(done.filter(function (x) { return active.indexOf(x) !== -1; }).length + ' من ' + active.length,
        done.filter(function (x) { return active.indexOf(x) !== -1; }).length + ' of ' + active.length) + '</span></div>';
    if (TD.edit) {
      h += '<div class="v6p-card"><p style="margin:0 0 8px;font-size:12.5px;color:var(--v6-mut)">' +
        esc(L('اختر حتى ' + HABIT_MAX + ' عادات صغيرة تلتزم بها كل يوم.', 'Pick up to ' + HABIT_MAX + ' small habits to keep every day.')) + '</p>' +
        '<div class="v6p-chips wrap">' + HABITS.map(function (x) {
          return '<button type="button" data-thpick="' + x[0] + '" class="' + (hs.on.indexOf(x[0]) !== -1 ? 'on' : '') + '">' + esc(L(x[1], x[2])) + '</button>';
        }).join('') + '</div>' +
        '<button type="button" class="v6p-btn sm" data-thdone="1" style="margin-top:6px">' + L('تم', 'Done') + '</button></div>';
    } else if (!active.length) {
      h += emptyBox('chart', L('لا يوجد عادات متختارة', 'No habits picked yet'),
        L('اختر حتى 5 عادات صغيرة، ونحسب لك سلسلة لكل عادة.', 'Pick up to five small habits and we track a streak for each.'),
        '<button type="button" class="v6p-btn sm" data-thpick-edit="1">' + L('اختر عاداتك', 'Pick your habits') + '</button>');
    } else {
      h += '<div class="v6p-card">' + active.map(function (id) {
        var on = done.indexOf(id) !== -1, sk = habitStreak(id, today);
        return '<label class="v6p-task' + (on ? ' done' : '') + '"><input type="checkbox" data-thabit="' + id + '"' + (on ? ' checked' : '') + '>' +
          '<span>' + esc(habitName(id)) + (sk > 1 ? ' <small style="color:var(--v6-green);font-size:11.5px">' + (sk === 2 ? esc(L('يومان متتاليان', '2 days in a row'))
            : esc(L('متتالية ', 'in a row ')) + nb(sk) + esc(L(' أيام', ' days'))) + '</small>' : '') + '</span></label>';
      }).join('') +
      '<button type="button" class="v6p-btn ghost sm" data-thpick-edit="1" style="margin-top:8px">' + L('عدّل عاداتي', 'Edit my habits') + '</button></div>';
    }
    return h;
  }

  function mountToday(root) {
    root.querySelectorAll('[data-tmode]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-tmode');
        ST.s[k] = !ST.s[k]; save(); refresh();
      });
    });
    root.querySelectorAll('[data-tq]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-tq'), i = n2(b.getAttribute('data-ti'));
        var today = stamp();
        var c = ST.s.checkins[today] || {};
        c[k] = i; c.d = today;
        var sc = readiness(c); if (sc != null) c.score = sc;
        ST.s.checkins[today] = c;
        var keys = Object.keys(ST.s.checkins).sort();
        while (keys.length > 120) delete ST.s.checkins[keys.shift()];
        save(); refresh();
      });
    });
    root.querySelectorAll('[data-thabit]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var today = stamp(), st = habitState();
        var list = (st.log[today] || []).filter(function (x) { return x !== cb.getAttribute('data-thabit'); });
        if (cb.checked) list.push(cb.getAttribute('data-thabit'));
        st.log[today] = list;
        var keys = Object.keys(st.log).sort();
        while (keys.length > 60) delete st.log[keys.shift()];
        save(); refresh();
      });
    });
    root.querySelectorAll('[data-thpick-edit]').forEach(function (b) {
      b.addEventListener('click', function () { TD.edit = true; refresh(); });
    });
    root.querySelectorAll('[data-thdone]').forEach(function (b) {
      b.addEventListener('click', function () { TD.edit = false; save(); refresh(); });
    });
    root.querySelectorAll('[data-thpick]').forEach(function (b) {
      b.addEventListener('click', function () {
        var st = habitState(), id = b.getAttribute('data-thpick');
        if (st.on.indexOf(id) !== -1) st.on = st.on.filter(function (x) { return x !== id; });
        else if (st.on.length < HABIT_MAX) st.on.push(id);
        save(); refresh();
      });
    });
  }
  reg('plus-today', {
    nav: 'today', cta: false, ar: 'سؤال اليوم', en: 'Daily check-in',
    render: function (ctx) { C = ctx; loadUser(); return screenToday(); },
    onMount: function (root, ctx) { C = ctx; mountToday(root); }
  });


  /* ============================================================
     خطتي — تمرين وتغذية، من المكتبة نفسها
     ============================================================ */
  var PL = { tab: 'train', edit: false, draft: null, manual: null, mpos: 'end', q: '', mealDay: 0, nutri: null, grocery: false };
  var SPLITS = { 2: ['full', 'full'], 3: ['full', 'full', 'full'], 4: ['upper', 'lower', 'upper', 'lower'], 5: ['push', 'pull', 'legs', 'upper', 'lower'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] };
  var SLOTS = {
    push: ['chest', 'chest', 'shoulders', 'triceps'], pull: ['lats', 'middle back', 'biceps', 'lower back'],
    legs: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'abdominals'],
    upper: ['chest', 'lats', 'shoulders', 'middle back', 'biceps', 'triceps'],
    lower: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'abdominals'],
    full: ['chest', 'lats', 'quadriceps', 'hamstrings', 'shoulders', 'abdominals']
  };
  var SPLIT_NAME = { push: ['دفع', 'Push'], pull: ['سحب', 'Pull'], legs: ['رجلين', 'Legs'], upper: ['جزء علوي', 'Upper'], lower: ['جزء سفلي', 'Lower'], full: ['جسم كامل', 'Full body'], custom: ['تمريني أنا', 'My workout'] };
  var WD_SET = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 3, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
  var SR = { muscle: [4, '8-12'], strength: [5, '4-6'], fat: [3, '12-15'], fitness: [3, '10-12'] };
  var PGOAL = [['muscle', 'زيادة عضل', 'Build muscle'], ['fat', 'حرق دهون', 'Fat loss'], ['strength', 'قوة', 'Strength'], ['fitness', 'لياقة عامة', 'General fitness']];
  var PEQUIP = [['gym', 'جيم', 'Gym'], ['home', 'بيت (دمبل وشرايط)', 'Home (dumbbells, bands)'], ['bodyweight', 'وزن الجسم', 'Bodyweight']];
  var EQUIP_OK = { gym: null, home: ['body only', 'dumbbell', 'bands', 'kettlebells', 'bodyweight'], bodyweight: ['body only', 'bands', 'bodyweight'] };

  function exById(id) { return (MOD.ex || []).filter(function (e) { return e.id === id; })[0] || null; }
  function exName(e) { return e ? (L('ar', 'en') === 'en' ? (e.en || e.ar) : (e.ar || e.en)) : ''; }
  function genDays(p, seed) {
    var ok = EQUIP_OK[p.equip || 'gym'];
    var pool = (MOD.ex || []).filter(function (e) {
      if (e.cat && e.cat !== 'strength') return false;
      if (!ok) return true;
      return ok.indexOf(e.eq) !== -1;
    });
    var used = {};
    return (SPLITS[p.days || 3] || SPLITS[3]).map(function (kind, di) {
      var items = [];
      (SLOTS[kind] || []).forEach(function (m, si) {
        var cand = pool.filter(function (e) { return (e.pm || []).indexOf(m) !== -1 && !used[e.id + '_' + di]; });
        if (!cand.length) return;
        var off = (di + si + (seed || 0)) % Math.min(cand.length, 4);
        var e = cand[off];
        if (items.some(function (x) { return x.id === e.id; })) return;
        items.push({ id: e.id, sets: SR[p.goal || 'fitness'][0] - (m === 'abdominals' || m === 'calves' ? 1 : 0), reps: SR[p.goal || 'fitness'][1] });
      });
      return { kind: kind, wd: WD_SET[p.days || 3][di], items: items };
    });
  }

  function screenPlan() {
    want(['ex', 'progs', 'food']);
    var h = headBack(L('خطتي', 'My plan'), L('تمرين وتغذية مبنية على مكتبتنا', 'Training and nutrition from our library'),
      '<span class="v6p-pill">' + L('مخصص ليك', 'Personal') + '</span>');
    h += '<div class="v6p-idea" style="margin-top:0"><small>' + L('الفكرة', 'The idea') + '</small><p>' +
      esc(L('خطتك بتتبني من مكتبة التمارين بقواعد محسوبة: الحجم الأسبوعي لكل عضلة، شدة كل أسبوع بالـ RPE، وقاعدة زيادة ثابتة بدل الإحساس.',
        'Your plan is built from the exercise library by calculated rules: weekly volume per muscle, weekly RPE, and a fixed progression rule instead of feel.')) + '</p></div>';
    h += '<div class="v6p-sub"><button type="button" data-ptab="train" class="' + (PL.tab === 'train' ? 'on' : '') + '">' + L('تمرين', 'Training') + '</button>' +
      '<button type="button" data-ptab="nutri" class="' + (PL.tab === 'nutri' ? 'on' : '') + '">' + L('أكل', 'Nutrition') + '</button></div>';
    h += PL.tab === 'train' ? planTrain() : planNutri();
    return h;
  }

  function muscleVolume(t) {
    var vol = {};
    (t.days || []).forEach(function (d) {
      (d.items || []).forEach(function (it) {
        if (it.blk) return;
        var e = exById(it.id); if (!e) return;
        var sets = n2(it.sets) || 0;
        var m = (e.pm || [])[0]; if (!m) return;
        vol[m] = (vol[m] || 0) + sets;
        // compound work also loads its secondary muscles; count each at half a set
        (e.sm || []).forEach(function (s2) { if (s2 && s2 !== m) vol[s2] = (vol[s2] || 0) + sets * 0.5; });
      });
    });
    return vol;
  }
  var SPLIT_WHY = {
    full: ['جسم كامل يوزّع الحجم على كل عضلة مرتين في الأسبوع، وهذا ما يجعل المبتدئ يتقدم بسرعة دون أن يستهلك يوم واحد العضلة.', 'Full body spreads volume over each muscle twice a week, which is why a beginner progresses without one day exhausting a muscle.'],
    upper: ['تقسيم علوي/سفلي بيدي كل مجموعة عضلية حصتين في الأسبوع مع راحة كافية بينهم.', 'An upper/lower split gives each muscle group two sessions a week with enough recovery between them.'],
    lower: ['تقسيم علوي/سفلي بيدي كل مجموعة عضلية حصتين في الأسبوع مع راحة كافية بينهم.', 'An upper/lower split gives each muscle group two sessions a week with enough recovery between them.'],
    push: ['دفع/سحب/رجلين يسمح بحجم أعلى لكل عضلة في الحصة، ويفصل العضلات التي تعمل معًا.', 'Push/pull/legs allows more volume per session and separates muscles that work together.'],
    pull: ['دفع/سحب/رجلين يسمح بحجم أعلى لكل عضلة في الحصة، ويفصل العضلات التي تعمل معًا.', 'Push/pull/legs allows more volume per session and separates muscles that work together.'],
    legs: ['دفع/سحب/رجلين يسمح بحجم أعلى لكل عضلة في الحصة، ويفصل العضلات التي تعمل معًا.', 'Push/pull/legs allows more volume per session and separates muscles that work together.'],
    custom: ['هذه الجلسة بنيتها بنفسك، والقواعد أدناه هي التي تحكم التقدّم.', 'You built this session; the rules below govern its progression.']
  };
  function planScience(t) {
    var vol = muscleVolume(t);
    var keys = Object.keys(vol).sort(function (a, b) { return vol[b] - vol[a]; }).slice(0, 6);
    var low = keys.filter(function (k) { return vol[k] < 10; });
    var high = keys.filter(function (k) { return vol[k] > 20; });
    var h = '<div class="v6-sec"><h2>' + L('الحجم الأسبوعي لكل عضلة', 'Weekly volume per muscle') + '</h2>' +
      '<span class="v6p-ref" style="cursor:default">Schoenfeld <i class="v6p-yr" data-y="2017"></i></span></div>';
    h += '<div class="v6p-card">';
    if (!keys.length) {
      h += '<p class="v6-hint" style="margin:0">' + L('أضف تمارين إلى الجدول حتى نحسب الحجم.', 'Add exercises to the schedule and the volume appears here.') + '</p>';
    } else {
      keys.forEach(function (k) {
        var v = vol[k];
        var pct = Math.min(100, Math.round(v / 20 * 100));
        h += '<div class="v6p-vol"><div class="v6p-vol-h"><span>' + esc(muscleName(k)) + '</span><b>' + nb(Math.round(v * 10) / 10) + ' ' + un('مجموعة', 'sets') + '</b></div>' +
          '<div class="v6p-vol-bar"><i style="width:' + pct + '%"></i><u class="a"></u><u class="b"></u></div></div>';
      });
      h += '<p class="v6-hint" style="margin:10px 0 0">' +
        iso(esc(L('الشريط من 0 إلى 20 مجموعة. المدى المرتبط بأكبر زيادة في كتلة العضل هو 10–20 مجموعة لكل عضلة في الأسبوع، والزيادة التدريجية هي التي تُحدث الفرق. التمرين المركّب يُحسب للعضلة الأساسية كاملًا، وللعضلات المساعدة بنصف مجموعة.',
          'The bar runs 0 to 20 sets. The range tied to the largest muscle gains is 10-20 weekly sets per muscle, and the gradual climb is what matters. A compound lift counts in full for its primary muscle and half a set for each secondary muscle.'))) + '</p>';
      if (low.length) h += '<div class="v6p-note" style="margin-top:10px">' + ico('warn') + '<span>' +
        esc(L('في عضلات تحت 10 مجموعات: ' + low.map(muscleName).join(' · ') + '. زوّد تمرين أو مجموعة في الأسبوع.', 'Below 10 sets: ' + low.map(muscleName).join(', ') + '. Add an exercise or a set.') ) + '</span></div>';
      if (high.length) h += '<div class="v6p-note ok" style="margin-top:10px">' + ico('check') + '<span>' +
        esc(L('فوق 20 مجموعة: ' + high.map(muscleName).join(' · ') + ' — ليس لازمًا أكثر، فالتعب يزيد قبل المكسب.', 'Above 20 sets: ' + high.map(muscleName).join(', ') + ' — no need for more, fatigue rises before the gain.')) + '</span></div>';
    }
    h += '</div>';
    var kind = (t.days && t.days[0] && t.days[0].kind) || 'custom';
    var why = SPLIT_WHY[kind] || SPLIT_WHY.custom;
    h += '<div class="v6p-idea"><small>' + L('لماذا هذا التقسيم', 'Why this split') + '</small><p>' + esc(L(why[0], why[1])) + '</p></div>';
    h += '<div class="v6-sec"><h2>' + L('دورة التقدّم', 'Progression cycle') + '</h2></div><div class="v6p-card">' +
      '<div class="v6p-cycle">' +
        [['1', L('شدة 7 من 10 — 3 تكرارات احتياطية', 'Intensity 7/10 — 3 reps in reserve')],
         ['2', L('شدة 8 من 10 — 2 احتياطي، وزوّد مجموعة لو الحجم تحت المدى', 'Intensity 8/10 — 2 in reserve, add a set if volume is under the band')],
         ['3', L('شدة 8–9 من 10 — 1 احتياطي في آخر مجموعة', 'Intensity 8-9/10 — 1 in reserve on the last set')],
         ['4', L('تخفيف: نص الحجم وشدة 6 من 10، وبعدها الدورة تبدأ بأوزان أعلى', 'Deload: half the volume at 6/10, then the cycle restarts heavier')]]
          .map(function (w) { return '<div class="v6p-cycle-row"><span class="v6p-ph-n" style="width:20px;height:20px;font-size:11px">' + w[0] + '</span><span>' + iso(esc(w[1])) + '</span></div>'; }).join('') + '</div>' +
      '<div class="v6p-rule"><span>' + iso(esc(L('زد الوزن 2–10% عند أداء التكرارات المستهدفة مع تبقّي 1–2 تكرار في جلستين متتاليتين.', 'Add 2-10% load once the target reps come with 1-2 in reserve on two consecutive sessions.'))) +
        '</span><a href="' + SRC.acsm.u + '" target="_blank" rel="noopener" class="v6p-ref">ACSM <i class="v6p-yr" data-y="2009"></i></a></div>' +
      '<div class="v6p-rule"><span>' + iso(esc(L('الشدة هنا تعني التكرارات الاحتياطية: 10 من 10 تعني عدم وجود تكرار متبقٍّ، و8 من 10 تعني تبقّي 2.', 'Intensity here means reps in reserve: 10/10 is none left, 8/10 means two left.'))) +
        '</span><a href="' + SRC.rir.u + '" target="_blank" rel="noopener" class="v6p-ref">Zourdos <i class="v6p-yr" data-y="2016"></i></a></div>' +
      '</div>';
    return h;
  }
  function planTrain() {
    var s = ST.s;
    if (!(MOD.ex || []).length) return loadingBox(L('بنحمّل مكتبة التمارين...', 'Loading the exercise library...'));
    if (PL.manual) return planManual();
    var t = s.train;
    var h = '';
    if (t && t.days && t.days.length && !PL.edit) {
      h += '<div class="v6-sec"><h2>' + L('جدولك', 'Your schedule') + '</h2>' +
        '<button type="button" class="v6-btn sm ghost" data-pedit="1">' + L('غيّر', 'Change') + '</button></div>';
      t.days.forEach(function (day) {
        h += '<div class="v6p-card"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px">' +
          '<b style="font-size:15px">' + esc(wdName(day.wd)) + '</b>' +
          '<span class="v6p-tag gray">' + esc(L((SPLIT_NAME[day.kind] || SPLIT_NAME.custom)[0], (SPLIT_NAME[day.kind] || SPLIT_NAME.custom)[1])) + '</span></div>' +
          ((day.items || []).filter(function (it) { return it.blk || exById(it.id); }).length ? '' : '<div class="v6p-line"><span style="color:var(--v6-mut)">' + L('يوم راحة', 'Rest day') + '</span><b style="font-size:12.5px;color:var(--v6-mut)">—</b></div>') +
          (day.items || []).map(function (it) {
            if (it.blk) return '<div class="v6p-line"><span>' + esc(it.blk === 'warm' ? L('إحماء', 'Warm-up') : L('إطالة ختام', 'Cool-down')) + '</span></div>';
            var e = exById(it.id);
            if (!e) return '';
            return '<button type="button" class="v6p-line" data-pex="' + esc(e.id) + '" style="width:100%;background:none;border:0;border-top:1px solid rgba(255,255,255,.06);text-align:start">' +
              '<span style="color:#dbe9e4">' + esc(exName(e)) + '</span><b>' + nb(it.sets) + ' ' + un('مجموعات', 'sets') + ' · ' + nb(String(it.reps).replace('-', '–')) + ' ' + un('تكرار', 'reps') + '</b></button>';
          }).join('') +
          '<div class="v6p-actions" style="margin:10px 0 0"><button type="button" class="v6p-btn sm" data-prun="' + day.wd + '">' + L('ابدأ التمرين', 'Start') + '</button>' +
          '<button type="button" class="v6p-btn sm ghost" data-pmanual="' + day.wd + '">' + L('رتّب وعدّل', 'Edit') + '</button></div></div>';
      });
      h += planScience(t);
      if (t.params && t.params.goal === 'fat') h += '<div class="v6p-note ok">' + ico('check') + '<span>' + L('أضف 15 إلى 20 دقيقة كارديو خفيف بعد كل تمرين.', 'Add 15 to 20 minutes of easy cardio after each session.') + '</span></div>';
      h += '<p class="v6-hint">' + L('ابدأ بأوزان تقدر تتحكم فيها وزود تدريجيًا. لو عندك إصابة استشر متخصص الأول.', 'Start with weights you control and progress gradually. With an injury, ask a specialist first.') + '</p>';
      return h;
    }
    var d = PL.draft || (t && t.params) || { goal: 'muscle', days: 3, equip: 'gym' };
    h += '<div class="v6p-card">' +
      '<div class="v6p-field"><span>' + L('1. هدفك', '1. Your goal') + '</span>' + chips(PGOAL.map(function (g) { return [g[0], L(g[1], g[2])]; }), d.goal, 'ptg', 1) + '</div>' +
      '<div class="v6p-field"><span>' + L('2. عدد أيام التمرين', '2. Days per week') + '</span>' + chips([2, 3, 4, 5, 6].map(function (n) { return [n, String(n)]; }), d.days, 'ptd', 1) + '</div>' +
      '<div class="v6p-field" style="margin-bottom:0"><span>' + L('3. المعدات', '3. Equipment') + '</span>' + chips(PEQUIP.map(function (g) { return [g[0], L(g[1], g[2])]; }), d.equip, 'pte', 1) + '</div>' +
      '</div>';
    h += '<button type="button" class="v6p-btn" data-pgen="1">' + L('جهّز لي الجدول', 'Create my schedule') + '</button>';
    h += '<div class="v6-sec" style="margin-top:16px"><h2>' + L('أو اعمل تمرينك بنفسك', 'Or build your own') + '</h2></div>' +
      '<div class="v6p-card"><p style="margin:0 0 10px;font-size:12.5px;color:var(--v6-mut);line-height:1.6">' +
      esc(L('اختر الأيام وأضف التمارين من المكتبة، وحدد المجموعات والتكرارات.', 'Pick your days, add exercises from the library, set sets and reps.')) + '</p>' +
      '<button type="button" class="v6p-btn ghost" data-pown="1">' + L('ابنِ جدولي بنفسي', 'Build my own schedule') + '</button></div>';
    return h;
  }

  function planManual() {
    var s = ST.s, wd = PL.manual.wd;
    if (!s.train) s.train = { params: { goal: 'fitness', days: 0, equip: 'gym' }, days: [], seed: 0, created: stamp(), custom: true };
    var cur = (s.train.days || []).filter(function (x) { return x.wd === wd; })[0];
    var items = cur ? cur.items : [];
    var h = headBack(L('تمريني', 'My workout'), L('يُحفظ تلقائيًا', 'Saves automatically'), '', 'back');
    h += chips(WD_AR.map(function (w, i) { return [i, (cur && i === wd ? '' : '') + wdName(i)]; }), wd, 'pmwd', 1);
    h += '<div class="v6p-card">';
    if (!items.length) h += '<p style="margin:0;font-size:12.5px;color:var(--v6-mut)">' + L('هذا اليوم فارغ. أضف أول تمرين من الأسفل.', 'This day is empty. Add your first exercise below.') + '</p>';
    items.forEach(function (it, i) {
      var nm = it.blk ? (it.blk === 'warm' ? L('إحماء 5 دقائق', 'Warm-up (5 min)') : L('إطالة ختام', 'Cool-down')) : exName(exById(it.id));
      h += '<div class="v6p-line" style="gap:8px;align-items:center">' +
        '<span style="flex:1;min-width:0;color:#dbe9e4;font-size:13px">' + esc(nm || it.id) + '</span>' +
        (it.blk ? '' : '<input class="v6p-input" data-pms="' + i + '" type="number" min="1" max="10" value="' + it.sets + '" style="width:52px;padding:7px;text-align:center">' +
          '<span style="color:var(--v6-mut)">×</span>' +
          '<input class="v6p-input" data-pmr="' + i + '" value="' + esc(it.reps) + '" style="width:64px;padding:7px;text-align:center">') +
        '<button type="button" class="v6-btn sm ghost" data-pmup="' + i + '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" class="v6-btn sm ghost" data-pmdel="' + i + '">×</button></div>';
    });
    h += '</div>';
    h += '<div class="v6p-actions"><button type="button" class="v6p-btn ghost sm" data-pmwarm="1">+ ' + L('إحماء', 'Warm-up') + '</button>' +
      '<button type="button" class="v6p-btn ghost sm" data-pmcool="1">+ ' + L('إطالة ختام', 'Cool-down') + '</button></div>';
    h += '<label class="v6p-field"><span>' + L('ضيف تمرين من المكتبة', 'Add an exercise from the library') + '</span>' +
      '<input class="v6p-input" data-pmq="1" placeholder="' + L('ابحث باسم التمرين أو العضلة', 'Search by exercise or muscle') + '" value="' + esc(PL.q) + '"></label>';
    var q = (PL.q || '').trim().toLowerCase();
    var list = (MOD.ex || []).filter(function (e) {
      if (!q) return true;
      return (String(e.ar) + ' ' + String(e.en) + ' ' + (e.pm || []).join(' ')).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 24);
    h += '<div class="v6-list">' + list.map(function (e) {
      var on = items.some(function (x) { return x.id === e.id; });
      return '<button type="button" class="v6-row" data-pmadd="' + esc(e.id) + '">' +
        '<span class="v6-rt"><b>' + esc(exName(e)) + '</b><small>' + esc((e.pm || []).join(' · ')) + '</small></span>' +
        '<span class="v6-rv">' + (on ? ico('check') : '+') + '</span></button>';
    }).join('') + '</div>';
    h += '<div class="v6p-actions" style="margin-top:12px"><button type="button" class="v6p-btn" data-pmrun="1">' + L('ابدأ التمرين', 'Start workout') + '</button></div>';
    h += '<div class="v6p-actions"><button type="button" class="v6p-btn danger sm" data-pmclear="1">' + L('امسح هذا اليوم', 'Clear this day') + '</button>' +
      '<button type="button" class="v6p-btn ghost sm" data-pmdone="1">' + L('تم', 'Done') + '</button></div>';
    return h;
  }


  /* ---------- تغذية ---------- */
  function foodById(id) { return (MOD.food || []).filter(function (f) { return f.id === id; })[0] || null; }
  function foodName(id) { var f = foodById(id); return f ? (L('ar', 'en') === 'en' ? (f.en || f.ar) : (f.ar || f.en)) : id; }
  function mealItems(day) {
    var out = [];
    Object.keys(day || {}).forEach(function (m) { (day[m] || []).forEach(function (it) { out.push(Array.isArray(it) ? { m: m, id: it[0], g: it[1] } : { m: m, id: it.id, g: it.g }); }); });
    return out;
  }
  function dayMacros(day, factor) {
    var t = { kcal: 0, p: 0, c: 0, f: 0 };
    mealItems(day).forEach(function (it) {
      var f = foodById(it.id); if (!f) return;
      var k = n2(it.g) * (factor || 1) / 100;
      t.kcal += n2(f.c) * k; t.p += n2(f.p) * k; t.c += n2(f.cb) * k; t.f += n2(f.f) * k;
    });
    return t;
  }
  function progKcal(p) {
    if (p.targets && p.targets.kcal) return p.targets.kcal;
    var d = (p.days || []); if (!d.length) return 0;
    return Math.round(d.reduce(function (a, x) { return a + dayMacros(x, 1).kcal; }, 0) / d.length);
  }
  function kcalTargetFull(p) { return kcalTarget(p); }
  var MEAL_NAME = { breakfast: ['فطار', 'Breakfast'], lunch: ['غدا', 'Lunch'], dinner: ['عشا', 'Dinner'], snack: ['سناك', 'Snack'], snacks: ['سناك', 'Snack'] };
  function mealName(k) { var x = MEAL_NAME[k]; return x ? L(x[0], x[1]) : k; }

  function planNutri() {
    var s = ST.s, progs = MOD.progs || [];
    if (!progs.length) return loadingBox(L('بنحمّل برامج التغذية...', 'Loading nutrition programmes...'));
    var n = s.nutri;
    if (n && n.prog) {
      var pr = progs.filter(function (p) { return p.id === n.prog; })[0];
      if (pr) return showNutri(pr, n);
    }
    var p = profile();
    var d = PL.nutri || { sex: p.sex, age: p.age || 28, weight: p.weight || 80, height: p.height || 175, act: p.act || 1.375, goal: p.goal || 'maintain', pref: '' };
    var h = '<div class="v6p-card">' +
      '<div class="v6p-field"><span>' + L('الجنس', 'Sex') + '</span>' + chips([['m', L('ذكر', 'Male')], ['f', L('أنثى', 'Female')]], d.sex, 'pns', 1) + '</div>' +
      '<div class="v6p-three">' +
        '<label class="v6p-field"><span>' + L('السن', 'Age') + '</span><input class="v6p-input" data-pn="age" type="number" min="14" max="80" value="' + d.age + '"></label>' +
        '<label class="v6p-field"><span>' + L('الوزن', 'Weight') + '</span><input class="v6p-input" data-pn="weight" type="number" min="35" max="250" value="' + d.weight + '"></label>' +
        '<label class="v6p-field"><span>' + L('الطول', 'Height') + '</span><input class="v6p-input" data-pn="height" type="number" min="120" max="220" value="' + d.height + '"></label>' +
      '</div>' +
      '<div class="v6p-field"><span>' + L('مستوى النشاط', 'Activity') + '</span>' + chips(ACT.map(function (a) { return [a[0], L(a[1], a[2])]; }), d.act, 'pna', 1) + '</div>' +
      '<div class="v6p-field" style="margin-bottom:0"><span>' + L('هدفك', 'Goal') + '</span>' + chips(GOALS.map(function (g) { return [g[0], L(g[1], g[2])]; }), d.goal, 'png', 1) + '</div>' +
      '</div>';
    var tgt = kcalTarget({ sex: d.sex, age: n2(d.age), weight: n2(d.weight), height: n2(d.height), act: n2(d.act), goal: d.goal });
    if (tgt) h += '<div class="v6p-kv"><div><span>' + L('سعرات هدفك', 'Your target') + '</span><b>' + tgt + '</b></div>' +
      '<div><span>BMI</span><b>' + (n2(d.weight) && n2(d.height) ? (n2(d.weight) / Math.pow(n2(d.height) / 100, 2)).toFixed(1) : '—') + '</b></div>' +
      '<div><span>' + L('برامج متاحة', 'Programmes') + '</span><b>' + progs.length + '</b></div></div>';
    h += '<button type="button" class="v6p-btn" data-pngen="1">' + L('جهّز خطتي', 'Create my plan') + '</button>';
    h += '<p class="v6-hint">' + L('الأرقام تقديرية للّياقة العامة. لو عندك حالة صحية أو حساسية، راجع أخصائي تغذية.', 'Numbers are estimates for general fitness. With a health condition or allergy, check with a nutritionist.') + '</p>';
    return h;
  }

  function showNutri(pr, n) {
    var f = n.factor || 1, di = PL.mealDay || 0;
    var days = pr.days || [];
    var day = days[Math.min(di, days.length - 1)] || {};
    var t = dayMacros(day, f);
    var h = '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px">' +
      '<b style="font-size:16px">' + esc(L(pr.ar, pr.en)) + '</b>' +
      '<button type="button" class="v6-btn sm ghost" data-pnreset="1">' + L('غيّر', 'Change') + '</button></div>';
    h += '<div class="v6p-kv">' +
      '<div><span>' + un('سعرة', 'kcal') + '</span><b>' + Math.round(t.kcal) + '</b></div>' +
      '<div><span>' + L('بروتين', 'Protein') + '</span><b>' + Math.round(t.p) + '<i>ج</i></b></div>' +
      '<div><span>' + L('كارب', 'Carbs') + '</span><b>' + Math.round(t.c) + '<i>ج</i></b></div></div>';
    h += '<div class="v6p-kv" style="grid-template-columns:1fr 1fr"><div><span>' + L('دهون', 'Fat') + '</span><b>' + Math.round(t.f) + '<i>ج</i></b></div>' +
      '<div><span>' + L('هدفك', 'Target') + '</span><b>' + (n.target || progKcal(pr)) + '<i>kcal</i></b></div></div>';
    h += chips(days.map(function (_, i) { return [i, L('يوم ', 'Day ') + (i + 1)]; }), di, 'pnd', 1);
    var meals = {};
    mealItems(day).forEach(function (it) { (meals[it.m] = meals[it.m] || []).push(it); });
    Object.keys(meals).forEach(function (m) {
      var mt = dayMacros((function () { var o = {}; o[m] = (day[m] || []); return o; })(), f);
      h += '<div class="v6p-card"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px">' +
        '<b style="font-size:14.5px">' + esc(mealName(m)) + '</b><small style="color:var(--v6-mut);font-size:12px">' + Math.round(mt.kcal) + ' ' + un('سعرة', 'kcal') + '</small></div>' +
        meals[m].map(function (it) {
          var f2 = foodById(it.id);
          return '<div class="v6p-line"><span>' + esc(foodName(it.id)) + '</span><b>' + Math.round(n2(it.g) * f) + ' <i style="font-style:normal;font-size:11px;color:var(--v6-mut)">' + un('جم', 'g') + '</i></b></div>';
        }).join('') + '</div>';
    });
    h += '<div class="v6p-actions"><button type="button" class="v6p-btn ghost" data-pngroc="1">' + L('قائمة المشتريات', 'Grocery list') + '</button>' +
      '<button type="button" class="v6p-btn" data-pnlog="1">' + L('سجّل في أكلي', 'Log in my food') + '</button></div>';
    if (PL.grocery) {
      var rows = groceryRows(pr, f);
      h += '<div class="v6p-card"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px">' +
        '<b style="font-size:14.5px">' + L('مشتريات الأسبوع', 'Weekly groceries') + '</b><small style="color:var(--v6-mut);font-size:12px">' + rows.length + '</small></div>' +
        rows.map(function (r) {
          var done = (ST.s.grocery || {})[r.id];
          return '<label class="v6p-task' + (done ? ' done' : '') + '"><input type="checkbox" data-png="' + esc(r.id) + '"' + (done ? ' checked' : '') + '>' +
            '<span>' + esc(foodName(r.id)) + '</span><b style="margin-inline-start:auto;font-size:12.5px;color:var(--v6-mut)">' +
            (r.g >= 1000 ? (Math.round(r.g / 100) / 10) + ' ' + un('كجم', 'kg') : Math.round(r.g) + ' ' + un('جم', 'g')) + '</b></label>';
        }).join('') + '</div>';
    }
    h += '<p class="v6-hint">' + L('خطة إرشادية للّياقة العامة. لو عندك حالة صحية أو حساسية، استشر أخصائي تغذية.', 'A guideline plan for general fitness. With a health condition or allergy, see a nutritionist.') + '</p>';
    return h;
  }
  function groceryRows(pr, f) {
    var acc = {};
    (pr.days || []).forEach(function (day) {
      mealItems(day).forEach(function (it) { acc[it.id] = (acc[it.id] || 0) + n2(it.g) * (f || 1); });
    });
    return Object.keys(acc).map(function (id) { return { id: id, g: acc[id] }; }).sort(function (a, b) { return b.g - a.g; });
  }


  function startWorkout(day) {
    /* التمرين نفسه بيتسجل في شاشة التمرين الجديدة (v6) لو موجودة */
    var st = window.AdamV6 && window.AdamV6.state;
    if (st && C && typeof C.go === 'function') {
      try { C.go('workout', 'train'); return; } catch (e) { /* كمّل بالبديل */ }
    }
    alertBox(L('شاشة التمرين تُفتح من تبويب «تمرين» في الشريط السفلي.', 'The workout screen opens from Train in the bottom bar.'));
  }
  function mountPlan(root) {
    root.querySelectorAll('[data-ptab]').forEach(function (b) {
      b.addEventListener('click', function () { PL.tab = b.getAttribute('data-ptab'); refresh(); });
    });
    /* --- تمرين --- */
    root.querySelectorAll('[data-ptg]').forEach(function (b) {
      b.addEventListener('click', function () { PL.draft = Object.assign({ goal: 'muscle', days: 3, equip: 'gym' }, PL.draft, { goal: b.getAttribute('data-ptg') }); refresh(); });
    });
    root.querySelectorAll('[data-ptd]').forEach(function (b) {
      b.addEventListener('click', function () { PL.draft = Object.assign({ goal: 'muscle', days: 3, equip: 'gym' }, PL.draft, { days: n2(b.getAttribute('data-ptd')) }); refresh(); });
    });
    root.querySelectorAll('[data-pte]').forEach(function (b) {
      b.addEventListener('click', function () { PL.draft = Object.assign({ goal: 'muscle', days: 3, equip: 'gym' }, PL.draft, { equip: b.getAttribute('data-pte') }); refresh(); });
    });
    root.querySelectorAll('[data-pgen]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = Object.assign({ goal: 'muscle', days: 3, equip: 'gym' }, PL.draft || {});
        var seed = ((ST.s.train && ST.s.train.seed) || 0) + 1;
        ST.s.train = { params: p, days: genDays(p, seed), seed: seed, created: stamp() };
        PL.draft = null; PL.edit = false;
        save(); refresh();
      });
    });
    root.querySelectorAll('[data-pedit]').forEach(function (b) {
      b.addEventListener('click', function () { PL.edit = true; PL.draft = null; refresh(); });
    });
    root.querySelectorAll('[data-pown]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!ST.s.train) ST.s.train = { params: { goal: 'fitness', days: 0, equip: 'gym' }, days: [], seed: 0, created: stamp(), custom: true };
        PL.manual = { wd: dayIdx(new Date()) }; refresh();
      });
    });
    root.querySelectorAll('[data-pex]').forEach(function (b) {
      b.addEventListener('click', function () {
        window.ADAMV6PLUS_SET = Object.assign(window.ADAMV6PLUS_SET || {}, { ex: b.getAttribute('data-pex') });
        go('plus-ex');
      });
    });
    root.querySelectorAll('[data-prun]').forEach(function (b) {
      b.addEventListener('click', function () {
        var wd = n2(b.getAttribute('data-prun'));
        var day = (ST.s.train.days || []).filter(function (x) { return x.wd === wd; })[0];
        startWorkout(day);
      });
    });
    root.querySelectorAll('[data-pmanual]').forEach(function (b) {
      b.addEventListener('click', function () { PL.manual = { wd: n2(b.getAttribute('data-pmanual')) }; refresh(); });
    });
    root.querySelectorAll('[data-pmwd]').forEach(function (b) {
      b.addEventListener('click', function () { PL.manual.wd = n2(b.getAttribute('data-pmwd')); PL.q = ''; refresh(); });
    });
    function dayOf() {
      var wd = PL.manual.wd;
      var t = ST.s.train;
      return (t.days || []).filter(function (x) { return x.wd === wd; })[0] || null;
    }
    function ensureDay() {
      var wd = PL.manual.wd, t = ST.s.train;
      var d = dayOf();
      if (!d) { d = { kind: 'custom', wd: wd, items: [] }; t.days = (t.days || []).concat([d]); t.days.sort(function (a, b) { return a.wd - b.wd; }); }
      return d;
    }
    root.querySelectorAll('[data-pms]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var i = n2(inp.getAttribute('data-pms')), d = dayOf();
        if (d && d.items[i]) { d.items[i].sets = Math.max(1, Math.min(10, n2(inp.value) || 3)); save(); }
      });
    });
    root.querySelectorAll('[data-pmr]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var i = n2(inp.getAttribute('data-pmr')), d = dayOf();
        if (d && d.items[i]) { d.items[i].reps = inp.value || '10'; save(); }
      });
    });
    root.querySelectorAll('[data-pmup]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = n2(b.getAttribute('data-pmup')), d = dayOf();
        if (!d || i < 1) return;
        var t = d.items[i]; d.items[i] = d.items[i - 1]; d.items[i - 1] = t;
        save(); refresh();
      });
    });
    root.querySelectorAll('[data-pmdel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = n2(b.getAttribute('data-pmdel')), d = dayOf();
        if (!d) return;
        d.items.splice(i, 1);
        save(); refresh();
      });
    });
    root.querySelectorAll('[data-pmwarm]').forEach(function (b) {
      b.addEventListener('click', function () { var d = ensureDay(); d.items.unshift({ blk: 'warm' }); save(); refresh(); });
    });
    root.querySelectorAll('[data-pmcool]').forEach(function (b) {
      b.addEventListener('click', function () { var d = ensureDay(); d.items.push({ blk: 'cool' }); save(); refresh(); });
    });
    root.querySelectorAll('[data-pmadd]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-pmadd'), d = ensureDay();
        if (d.items.some(function (x) { return x.id === id; })) { alertBox(L('هذا التمرين موجود في اليوم', 'Already in this day')); return; }
        d.items.push({ id: id, sets: 3, reps: '10' });
        save(); refresh();
      });
    });
    var mq = root.querySelector('[data-pmq]');
    if (mq) mq.addEventListener('input', function () { PL.q = mq.value; refresh(); });
    root.querySelectorAll('[data-pmclear]').forEach(function (b) {
      b.addEventListener('click', function () { var d = dayOf(); if (d) { d.items = []; save(); refresh(); } });
    });
    root.querySelectorAll('[data-pmdone]').forEach(function (b) {
      b.addEventListener('click', function () {
        ST.s.train.days = (ST.s.train.days || []).filter(function (x) { return (x.items || []).length; });
        PL.manual = null; save(); refresh();
      });
    });
    root.querySelectorAll('[data-pmrun]').forEach(function (b) {
      b.addEventListener('click', function () { startWorkout(dayOf()); });
    });
    /* --- تغذية --- */
    root.querySelectorAll('[data-pns]').forEach(function (b) {
      b.addEventListener('click', function () { PL.nutri = Object.assign(nutriDraft(), { sex: b.getAttribute('data-pns') }); refresh(); });
    });
    root.querySelectorAll('[data-pna]').forEach(function (b) {
      b.addEventListener('click', function () { PL.nutri = Object.assign(nutriDraft(), { act: n2(b.getAttribute('data-pna')) }); refresh(); });
    });
    root.querySelectorAll('[data-png]').forEach(function (b) {
      b.addEventListener('click', function () { PL.nutri = Object.assign(nutriDraft(), { goal: b.getAttribute('data-png') }); refresh(); });
    });
    root.querySelectorAll('[data-pn]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var o = nutriDraft(); o[inp.getAttribute('data-pn')] = n2(inp.value);
        PL.nutri = o; refresh();
      });
    });
    root.querySelectorAll('[data-pngen]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = nutriDraft();
        if (!(p.age >= 14 && p.weight >= 35 && p.height >= 120)) { alertBox(L('راجع السن والوزن والطول', 'Check age, weight and height')); return; }
        var progs = MOD.progs || [];
        var wantGoal = p.goal === 'lose' ? 'lose_weight' : p.goal === 'gain' ? 'muscle_gain' : 'fitness';
        var pr = progs.filter(function (x) { return x.goal === wantGoal; })[0] || progs[0];
        if (!pr) { alertBox(L('لا يوجد برنامج تغذية متاح الآن', 'No nutrition programme available right now')); return; }
        var target = kcalTarget(p);
        ST.s.nutri = { params: p, prog: pr.id, factor: Math.min(1.4, Math.max(0.7, target / (progKcal(pr) || target))), target: target };
        save(); refresh();
      });
    });
    root.querySelectorAll('[data-pnd]').forEach(function (b) {
      b.addEventListener('click', function () { PL.mealDay = n2(b.getAttribute('data-pnd')); refresh(); });
    });
    root.querySelectorAll('[data-pnreset]').forEach(function (b) {
      b.addEventListener('click', function () { ST.s.nutri = null; PL.grocery = false; save(); refresh(); });
    });
    root.querySelectorAll('[data-pngroc]').forEach(function (b) {
      b.addEventListener('click', function () { PL.grocery = !PL.grocery; refresh(); });
    });
    root.querySelectorAll('[data-png]').forEach(function () {});
    root.querySelectorAll('input[data-png]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        ST.s.grocery = ST.s.grocery || {};
        if (cb.checked) ST.s.grocery[cb.getAttribute('data-png')] = 1;
        else delete ST.s.grocery[cb.getAttribute('data-png')];
        save(); refresh();
      });
    });
    root.querySelectorAll('[data-pnlog]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = ST.s.nutri; if (!n) return;
        var pr = (MOD.progs || []).filter(function (x) { return x.id === n.prog; })[0]; if (!pr) return;
        var day = (pr.days || [])[PL.mealDay || 0] || {};
        var today = stamp();
        var log = ST.s.foodq[today] || [];
        mealItems(day).forEach(function (it) {
          var f = foodById(it.id); if (!f) return;
          var g = n2(it.g) * (n.factor || 1), k = g / 100;
          log.push({ id: it.id, name: foodName(it.id), g: Math.round(g), kcal: n2(f.c) * k, p: n2(f.p) * k, c: n2(f.cb) * k, f: n2(f.f) * k });
        });
        ST.s.foodq[today] = log;
        save(); refresh();
        alertBox(L('تم التسجيل في أكلي', 'Logged in your food'));
      });
    });
    var back = root.querySelector('[data-v6p-back]');
    if (back) back.addEventListener('click', function () { PL.manual = null; PL.edit = false; refresh(); });
  }
  function nutriDraft() {
    var p = profile();
    return PL.nutri || { sex: p.sex, age: p.age || 28, weight: p.weight || 80, height: p.height || 175, act: p.act || 1.375, goal: p.goal || 'maintain', pref: '' };
  }
  reg('plus-plan', {
    nav: 'train', cta: false, ar: 'خطتي', en: 'My plan',
    render: function (ctx) { C = ctx; loadUser(); return screenPlan(); },
    onMount: function (root, ctx) { C = ctx; mountPlan(root); }
  });


  /* ============================================================
     المكتبة — تمارين وقوالب وأكل وبرامج
     ============================================================ */
  var LB = { lt: 'ex', q: '', muscle: '', eq: '', open: '', n: 30, grp: '', openT: '', openP: '', cat: '', xcat: '', musAll: false };
  var CATS = [['', 'الكل', 'All'], ['strength', 'قوة', 'Strength'], ['core', 'بطن وكور', 'Core'], ['conditioning', 'لياقة', 'Conditioning'],
    ['athletic', 'رياضي', 'Athletic'], ['plyometrics', 'قفز', 'Plyo'], ['mobility', 'حركة', 'Mobility'], ['stretching', 'إطالة', 'Stretch'],
    ['rehab', 'تنعميل', 'Rehab'], ['speed', 'سرعة', 'Speed'], ['agility', 'رشاقة', 'Agility'], ['testing', 'اختبار', 'Testing'],
    ['tactical', 'تكتيكي', 'Tactical'], ['warmup', 'تسخين', 'Warm-up'], ['cardio', 'كارديو', 'Cardio'], ['functional', 'وظيفي', 'Functional']];
  var MUSCLE_CHIPS = [['', 'الكل', 'All'], ['chest', 'صدر', 'Chest'], ['lats', 'ظهر', 'Lats'], ['shoulders', 'كتف', 'Shoulders'],
    ['biceps', 'بايسبس', 'Biceps'], ['triceps', 'ترايسبس', 'Triceps'], ['quadriceps', 'فخذ أمامي', 'Quads'],
    ['hamstrings', 'فخذ خلفي', 'Hamstrings'], ['glutes', 'أرداف', 'Glutes'], ['abdominals', 'بطن', 'Abs'], ['calves', 'سمانة', 'Calves']];
  var EQ_CHIPS = [['', 'كل الأدوات', 'All gear'], ['body only', 'وزن الجسم', 'Bodyweight'], ['dumbbell', 'دمبل', 'Dumbbell'],
    ['barbell', 'بار', 'Barbell'], ['cable', 'كابل', 'Cable'], ['machine', 'جهاز', 'Machine'], ['bands', 'أستك', 'Bands']];

  var MUS_AR = { 'middle back': 'وسط الظهر', 'lower back': 'أسفل الظهر', abductors: 'جانب الفخذ', adductors: 'داخل الفخذ',
    traps: 'ترابيس', forearms: 'ساعد', neck: 'رقبة', chest: 'صدر', lats: 'ظهر', shoulders: 'كتف', biceps: 'بايسبس',
    triceps: 'ترايسبس', quadriceps: 'فخذ أمامي', hamstrings: 'فخذ خلفي', glutes: 'أرداف', abdominals: 'بطن', calves: 'سمانة' };
  var EQ_AR = { 'body only': 'وزن الجسم', other: 'أدوات متنوعة', dumbbell: 'دمبل', barbell: 'بار', cable: 'كابل',
    machine: 'جهاز', kettlebells: 'كيتل بل', bands: 'أستك', cones: 'أقماع', 'smith machine': 'سميث', 'pullup bar': 'عقلة',
    wall: 'حيطة', bench: 'بنش', 'exercise ball': 'كرة سويسرية', 'mini band': 'أستك صغير', sled: 'زلاجة',
    'medicine ball': 'كرة طبية', box: 'بوكس', plate: 'قرص', ladder: 'سلم رشاقة', hurdles: 'حواجز', landmine: 'لاندماين',
    suspension: 'أشرطة معلقة', bike: 'دراجة', 'jump rope': 'حبل', rower: 'تجديف', 'e-z curl bar': 'بار متعرج',
    sandbag: 'كيس رمل', step: 'ستيب', 'battle rope': 'حبال', rings: 'حلق', skierg: 'سكي إرج', 'wall ball': 'وول بول',
    parachute: 'باراشوت', discs: 'أطباق', 'pull-up bar': 'عقلة', 'foam roller': 'فوم رولر' };
  function muscleName(id) {
    var m = (window.AdamV6 && window.AdamV6.MUSCLES) || [];
    var x = m.filter(function (y) { return y.id === id; })[0];
    if (x) return L(x.ar, x.en);
    var f = MUSCLE_CHIPS.filter(function (y) { return y[0] === id; })[0];
    if (f) return L(f[1], f[2]);
    return L(MUS_AR[id] || id, id);
  }
  function eqName(id) {
    var f = EQ_CHIPS.filter(function (y) { return y[0] === id; })[0];
    if (f) return L(f[1], f[2]);
    return L(EQ_AR[id] || id, id);
  }
  /* مسارات مش موجودة في الريبو: الصف بيتعرض نصي من غير صورة ولا رسمة */
  var NOIMG = {
    'media-adam/NEW-1609.webp': 1,
    'media-adam/SHOULDER-0664.webp': 1,
    'media-adam/SHOULDER-0668.webp': 1,
    'media-adam/SHOULDER-0710.webp': 1,
    'media-adam/SHOULDER-0714.webp': 1,
    'media-adam/SHOULDER-0725.webp': 1,
    'media-adam/SHOULDER-0726.webp': 1,
    'media-adam/ex_band_assisted_pull_up.webp': 1,
    'media-adam/ex_board_press.webp': 1,
    'media-adam/ex_cable_one_arm_tricep_extension.webp': 1,
    'media-adam/ex_calf_machine_shoulder_shrug.webp': 1,
    'media-adam/ex_car_drivers.webp': 1,
    'media-adam/ex_deficit_deadlift.webp': 1,
    'media-adam/ex_deficit_push_up.webp': 1,
    'media-adam/ex_dumbbell_one_arm_triceps_extension.webp': 1,
    'media-adam/ex_kipping_muscle_up.webp': 1,
    'media-adam/ex_london_bridges.webp': 1,
    'media-adam/ex_low_cable_triceps_extension.webp': 1,
    'media-adam/ex_muscle_up.webp': 1,
    'media-adam/ex_one_arm_chin_up.webp': 1,
    'media-adam/ex_one_arm_floor_press.webp': 1,
    'media-adam/ex_reverse_band_box_squat.webp': 1,
    'media-adam/ex_reverse_band_power_squat.webp': 1,
    'media-adam/ex_rocking_standing_calf_raise.webp': 1,
    'media-adam/ex_rocky_pull_ups_pulldowns.webp': 1,
    'media-adam/ex_sled_overhead_triceps_extension.webp': 1,
    'media-adam/ex_smith_machine_bent_over_row.webp': 1,
    'media-adam/ex_standing_towel_triceps_extension.webp': 1,
    'media-adam/ex_weighted_ball_hyperextension.webp': 1,
  };
  /* صورة التمرين: الـresolver الرسمي أولًا، ولو ok:false نعرض placeholder بنفس مقاس الصندوق */
  function exImgSrc(e) {
    if (typeof window.ADAM_EX_IMG === 'function') {
      try { var r = window.ADAM_EX_IMG(e); return (r && r.ok && r.src) ? r.src : ''; } catch (err) { return ''; }
    }
    var p = (e && e.imgPath) || '';
    return (/\.webp$/i.test(p) && !NOIMG[p]) ? p : '';
  }
  function exHasImg(e) { return !!exImgSrc(e); }
  /* صور العضلات التشريحية الموجودة في الريبو */
  var MU_IMG = { abdominals: 1, adductors: 1, biceps: 1, calves: 1, chest: 1, forearms: 1, glutes: 1, hamstrings: 1,
    lats: 1, lowerback: 1, middleback: 1, neck: 1, obliques: 1, quadriceps: 1, shoulders: 1, tibialis: 1, traps: 1, triceps: 1 };
  function exPh(e, cls) {
    var m = (e && e.pm && e.pm.length) ? e.pm[0] : '';
    var nm = m ? muscleName(m) : '';
    var sex = (typeof profile === 'function' && profile().sex === 'f') ? 'f' : 'm';
    var bg = MU_IMG[m] ? ' style="background-image:url(assets/v6/mu/' + sex + '-' + m + '.jpg)"' : '';
    return '<span class="v6p-ni' + (bg ? ' has' : '') + (cls ? ' ' + cls : '') + '"' + bg + '><b>' + esc(nm || '—') + '</b></span>';
  }
  function exThumb(e) {
    var src = exImgSrc(e);
    return src ? '<span class="v6p-exth"><img src="' + esc(src) + '" alt="" loading="lazy"></span>' : exPh(e);
  }
  /* عزل أي مقطع لاتيني جوه اسم عربي عشان الحروف ما تتقلبش */
  function isoLatin(txt) {
    return String(txt).replace(/[A-Za-z][A-Za-z0-9+\-._\/ ]*/g, function (m) {
      return '<bdi dir="ltr">' + m.replace(/\s+$/, '') + '</bdi>' + (/\s$/.test(m) ? ' ' : '');
    });
  }
  function exRow(e) {
    var has = exHasImg(e);
    return '<button type="button" class="v6-row' + (has ? '' : ' noimg') + '" data-lbex="' + esc(e.id) + '">' +
      exThumb(e) +
      '<span class="v6-rt"><b>' + isoLatin(esc(exName(e))) + '</b><small>' + isoLatin(esc(((e.pm || []).slice(0, 2).map(muscleName).join(' · ')) +
      (e.eq ? ' · ' + eqName(e.eq) : ''))) + '</small></span>' +
      '<span class="v6-rv">' + ico('chevR') + '</span></button>';
  }

  function screenLib() {
    want(['ex', 'food', 'progs']);
    var ui = window.ADAMV6PLUS_UI || {};
    if (ui.libTab) LB.lt = ui.libTab;
    var h = headBack(L('المكتبة', 'Library'), '', '');
    h += '<div class="v6p-sub">' +
      [['ex', L('التمارين', 'Exercises')], ['tpl', L('قوالب التمرين', 'Templates')], ['food', L('الأكل', 'Foods')], ['prog', L('البرامج', 'Programmes')]]
        .map(function (t) { return '<button type="button" data-lbt="' + t[0] + '" class="' + (LB.lt === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (LB.lt === 'ex') h += libEx();
    else if (LB.lt === 'tpl') h += libTpl();
    else if (LB.lt === 'food') h += libFood();
    else h += libProg();
    h += '<div style="height:96px"></div>';
    return h;
  }

  function libEx() {
    if (LB.open) return libExDetail();
    var all = MOD.ex || [];
    if (!all.length) return loadingBox(L('بنحمّل مكتبة التمارين...', 'Loading the exercise library...'));
    var q = (LB.q || '').trim().toLowerCase();
    var order = CATS.map(function (c) { return c[0]; });
    all = all.slice().sort(function (a, b) {
      var ia = exHasImg(a) ? 0 : 1, ib = exHasImg(b) ? 0 : 1;
      if (ia !== ib) return ia - ib;
      return order.indexOf(a.cat) - order.indexOf(b.cat);
    });
    var list = all.filter(function (e) {
      if (LB.muscle && (e.pm || []).indexOf(LB.muscle) === -1) return false;
      if (LB.eq && e.eq !== LB.eq) return false;
      if (LB.xcat && e.cat !== LB.xcat) return false;
      if (!q) return true;
      return (String(e.ar) + ' ' + String(e.en) + ' ' + (e.pm || []).join(' ')).toLowerCase().indexOf(q) !== -1;
    });
    var h = '<input class="v6p-input" data-lbq="1" placeholder="' + L('دوّر على تمرين أو عضلة', 'Search exercises or muscles') + '" value="' + esc(LB.q) + '" style="margin-bottom:10px">';
    var musAll = MUSCLE_CHIPS.map(function (m) { return [m[0], L(m[1], m[2])]; });
    var musShown = LB.musAll ? musAll : musAll.slice(0, 10);
    h += chips(musShown, LB.muscle, 'lbm', 1);
    if (musAll.length > 10) {
      h += '<button type="button" class="v6p-btn ghost sm" data-lbmusmore="1" style="margin:-4px 0 10px">' +
        (LB.musAll ? L('أقل', 'Less') : L('المزيد', 'More')) + '</button>';
    }
    var nf = (LB.xcat ? 1 : 0) + (LB.eq ? 1 : 0);
    h += '<div class="v6p-sec-row"><h2><span>' + L('التمارين', 'Exercises') + '</span><i class="v6p-cnt">' + nb(list.length) + '</i></h2>' +
      '<button type="button" class="v6p-fbtn' + (nf ? ' on' : '') + '" data-lbfilter="1">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>' +
      L('فلتر', 'Filter') + (nf ? '<i>' + nb(nf) + '</i>' : '') + '</button></div>';
    if (!list.length) {
      return h + emptyBox('search', L('لا يوجد تمرين بهذه الفلاتر', 'No exercise with these filters'),
        L('ابحث عن عضلة أو أداة أخرى، أو امسح البحث.', 'Try another muscle or piece of gear, or clear the search.'));
    }
    h += '<div class="v6-list">' + list.slice(0, LB.n).map(exRow).join('') + '</div>';
    if (list.length > LB.n) {
      h += '<button type="button" class="v6p-btn ghost" data-lbmore="1" style="margin-top:10px">' +
        L('عرض المزيد (' + (list.length - LB.n) + ')', 'Show more (' + (list.length - LB.n) + ')') + '</button>';
    }
    return h;
  }
  function libExDetail() {
    var e = exById(LB.open);
    if (!e) { LB.open = ''; return libEx(); }
    var h = headBack(exName(e), ((e.pm || []).map(muscleName).join(' · ')), '', 'back');
    var libSrc = exImgSrc(e);
    h += '<div class="v6p-card" style="padding:0;overflow:hidden">' + (libSrc
      ? '<img src="' + esc(libSrc) + '" alt="" style="width:100%;max-height:260px;object-fit:contain;background:#08151c">'
      : exPh(e, 'lg')) + '</div>';
    h += '<div class="v6p-kv"><div><span>' + L('الأداة', 'Gear') + '</span><b style="font-size:13px">' + esc(eqName(e.eq) || '—') + '</b></div>' +
      '<div><span>' + L('المستوى', 'Level') + '</span><b style="font-size:13px">' + esc(e.level ? (e.level === 1 ? L('مبتدئ', 'Beginner') : e.level === 2 ? L('متوسط', 'Intermediate') : L('متقدم', 'Advanced')) : '—') + '</b></div>' +
      '<div><span>' + L('النوع', 'Type') + '</span><b style="font-size:13px">' + esc(e.cat || '—') + '</b></div></div>';
    var how = e.how ? (L('ar', 'en') === 'en' ? e.how.en : e.how.ar) : '';
    if (how) h += '<div class="v6p-card"><b style="display:block;font-size:14px;margin-bottom:6px">' + L('طريقة الأداء', 'How to do it') + '</b>' +
      '<p style="margin:0;font-size:13.5px;line-height:1.75;color:#dbe9e4">' + esc(how) + '</p></div>';
    if ((e.sm || []).length) h += '<div class="v6p-card"><b style="display:block;font-size:14px;margin-bottom:6px">' + L('عضلات مساعدة', 'Secondary muscles') + '</b>' +
      '<div class="v6p-meta">' + e.sm.map(function (m) { return '<i>' + esc(muscleName(m)) + '</i>'; }).join('') + '</div></div>';
    h += '<div class="v6p-actions"><button type="button" class="v6p-btn" data-lbadd="' + esc(e.id) + '">' + L('ضيفه لخطتي', 'Add to my plan') + '</button>' +
      '<button type="button" class="v6p-btn ghost" data-lbvid="' + esc(e.id) + '">' + L('افتح في التمرين', 'Open in workout') + '</button></div>';
    return h;
  }

  function libFood() {
    var all = MOD.food || [];
    if (!all.length) return loadingBox(L('بنحمّل مكتبة الأكل...', 'Loading the food library...'));
    var q = (LB.q || '').trim().toLowerCase();
    var cats = [];
    all.forEach(function (f) { if (f.cat && cats.indexOf(f.cat) === -1) cats.push(f.cat); });
    var list = all.filter(function (f) {
      if (LB.cat && f.cat !== LB.cat) return false;
      if (!q) return true;
      return (String(f.ar) + ' ' + String(f.en)).toLowerCase().indexOf(q) !== -1;
    });
    var h = '<input class="v6p-input" data-lbq="1" placeholder="' + L('دوّر في القايمة: فراخ، رز، تفاح...', 'Search: chicken, rice, apple...') + '" value="' + esc(LB.q) + '" style="margin-bottom:10px">';
    h += chips([['', L('الكل', 'All')]].concat(cats.map(function (c) { return [c, c]; })), LB.cat, 'lbcat');
    h += '<div class="v6-sec"><h2>' + L('الأكل', 'Foods') + '</h2><span style="font-size:12.5px;color:var(--v6-mut)">' + nb(list.length) + '</span></div>';
    if (!list.length) return h + emptyBox('food', L('لا يوجد صنف بهذا الاسم', 'No food with that name'), L('استخدم اسمًا آخر أو اختر «الكل».', 'Try another name or pick All.'));
    h += '<div class="v6-list">' + list.slice(0, LB.n).map(function (f) {
      return '<button type="button" class="v6-row" data-lbfood="' + esc(f.id) + '">' +
        '<span class="v6-av" style="background:rgba(60,232,132,.14);color:#d6f7e6">' + esc(f.icon || '') + '</span>' +
        '<span class="v6-rt"><b>' + esc(L('ar', 'en') === 'en' ? (f.en || f.ar) : (f.ar || f.en)) + '</b>' +
        '<small>' + L('بروتين ', 'P ') + Math.round(n2(f.p)) + ' · ' + L('كارب ', 'C ') + Math.round(n2(f.cb)) + ' · ' + L('دهون ', 'F ') + Math.round(n2(f.f)) + '</small></span>' +
        '<span class="v6-rv">' + Math.round(n2(f.c)) + '<i style="font-style:normal;font-size:10.5px;color:var(--v6-mut);margin-inline-start:3px">/100</i></span></button>';
    }).join('') + '</div>';
    if (list.length > LB.n) h += '<button type="button" class="v6p-btn ghost" data-lbmore="1" style="margin-top:10px">' + L('عرض المزيد', 'Show more') + '</button>';
    return h;
  }


  function tplName(t) { return L('ar', 'en') === 'en' ? (t.en || t.ar) : (t.ar || t.en); }
  function libTpl() {
    var all = MOD.tpl || [];
    if (LB.openT) {
      var t = all.filter(function (x) { return x.id === LB.openT; })[0];
      if (!t) { LB.openT = ''; return libTpl(); }
      var h = headBack(tplName(t), L('قالب تمرين', 'Workout template'), '', 'back');
      if (t.note) h += '<div class="v6p-note ok">' + ico('check') + '<span>' + esc(L('ar', 'en') === 'en' ? (t.note.en || t.note.ar) : (t.note.ar || t.note.en)) + '</span></div>';
      h += '<div class="v6p-card">' + (t.items || []).map(function (it) {
        var e = exById(it.libId || it.id) || (it.en ? (MOD.ex || []).filter(function (x) { return String(x.en || '').toLowerCase() === String(it.en).toLowerCase(); })[0] : null);
        var nm = e ? exName(e) : (it.ar || it.en || '');
        return '<div class="v6p-line"><span>' + esc(nm) + '</span><b>' + esc((it.sets || '') + (it.reps ? ' × ' + it.reps : '')) + '</b></div>';
      }).join('') + '</div>';
      h += '<div class="v6p-actions"><button type="button" class="v6p-btn" data-lbtpluse="' + esc(t.id) + '">' + L('استخدمه في خطتي', 'Use in my plan') + '</button></div>';
      return h;
    }
    if (!all.length) { want(['tpl']); return loadingBox(L('بنحمّل القوالب...', 'Loading templates...')); }
    var q = (LB.q || '').trim().toLowerCase();
    var groups = {};
    all.forEach(function (t) { if (t.group) groups[t.group] = (groups[t.group] || 0) + 1; });
    var list = all.filter(function (t) {
      if (LB.grp && t.group !== LB.grp) return false;
      if (!q) return true;
      return (String(t.ar) + ' ' + String(t.en)).toLowerCase().indexOf(q) !== -1;
    });
    var h = '<input class="v6p-input" data-lbq="1" placeholder="' + L('دوّر في القوالب', 'Search templates') + '" value="' + esc(LB.q) + '" style="margin-bottom:10px">';
    h += chips([['', L('الكل', 'All')]].concat(Object.keys(groups).map(function (g) {
      var grp = ((MOD.sport && MOD.sport.SPORT_GROUPS) || {})[g];
      return [g, grp ? pick(grp) : g];
    })), LB.grp, 'lbgrp');
    h += '<div class="v6-sec"><h2>' + L('قوالب التمرين', 'Templates') + '</h2><span style="font-size:12.5px;color:var(--v6-mut)">' + nb(list.length) + '</span></div>';
    if (!list.length) return h + emptyBox('timer', L('لا يوجد قالب مطابق', 'No matching template'), L('استخدم كلمة أخرى أو اختر مجموعة أخرى.', 'Try another word or group.'));
    h += '<div class="v6-list">' + list.slice(0, LB.n).map(function (t) {
      return '<button type="button" class="v6-row" data-lbtpl="' + esc(t.id) + '">' +
        '<span class="v6-av" style="background:rgba(60,232,132,.14);color:#d6f7e6">' + ico('dumbbell') + '</span>' +
        '<span class="v6-rt"><b>' + esc(tplName(t)) + '</b><small>' + esc((t.items || []).length + ' ' + L('تمرين', 'exercises')) + '</small></span>' +
        '<span class="v6-rv">' + ico('chevR') + '</span></button>';
    }).join('') + '</div>';
    if (list.length > LB.n) h += '<button type="button" class="v6p-btn ghost" data-lbmore="1" style="margin-top:10px">' + L('عرض المزيد', 'Show more') + '</button>';
    return h;
  }

  function libProg() {
    var progs = MOD.progs || [];
    if (LB.openP) {
      var pr = progs.filter(function (x) { return x.id === LB.openP; })[0];
      if (!pr) { LB.openP = ''; return libProg(); }
      var h = headBack(L(pr.ar, pr.en), L('برنامج تغذية', 'Nutrition programme'), '', 'back');
      var kcal = progKcal(pr);
      h += '<div class="v6p-kv"><div><span>' + L('أيام', 'Days') + '</span><b>' + (pr.days || []).length + '</b></div>' +
        '<div><span>' + un('سعرات', 'kcal') + '</span><b>' + (kcal ?? '—') + '</b></div>' +
        '<div><span>' + L('هدف', 'Goal') + '</span><b style="font-size:13px">' + esc(pr.goal === 'lose_weight' ? L('تنزيل', 'Lose') : pr.goal === 'muscle_gain' ? L('زيادة', 'Gain') : L('لياقة', 'Fitness')) + '</b></div></div>';
      var day = (pr.days || [])[0] || {};
      var meals = {};
      mealItems(day).forEach(function (it) { (meals[it.m] = meals[it.m] || []).push(it); });
      Object.keys(meals).forEach(function (m) {
        h += '<div class="v6p-card"><b style="display:block;font-size:14px;margin-bottom:6px">' + esc(mealName(m)) + '</b>' +
          meals[m].map(function (it) {
            return '<div class="v6p-line"><span>' + esc(foodName(it.id)) + '</span><b>' + Math.round(n2(it.g)) + ' <i style="font-style:normal;font-size:11px;color:var(--v6-mut)">' + un('جم', 'g') + '</i></b></div>';
          }).join('') + '</div>';
      });
      h += '<div class="v6p-actions"><button type="button" class="v6p-btn" data-lbproguse="' + esc(pr.id) + '">' + L('استخدم البرنامج', 'Use this programme') + '</button></div>';
      return h;
    }
    if (!progs.length) { want(['progs']); return loadingBox(L('بنحمّل البرامج...', 'Loading programmes...')); }
    var q = (LB.q || '').trim().toLowerCase();
    var list = progs.filter(function (p) { return !q || (String(p.ar) + ' ' + String(p.en)).toLowerCase().indexOf(q) !== -1; });
    var h = '<input class="v6p-input" data-lbq="1" placeholder="' + L('دوّر في البرامج', 'Search programmes') + '" value="' + esc(LB.q) + '" style="margin-bottom:10px">';
    h += '<div class="v6-sec"><h2>' + L('برامج التغذية', 'Nutrition programmes') + '</h2><span style="font-size:12.5px;color:var(--v6-mut)">' + nb(list.length) + '</span></div>';
    if (!list.length) return h + emptyBox('food', L('لا يوجد برنامج بهذا الاسم', 'No programme with that name'), L('استخدم كلمة أخرى.', 'Try another word.'));
    h += '<div class="v6-list">' + list.slice(0, LB.n).map(function (p) {
      var k = progKcal(p);
      return '<button type="button" class="v6-row" data-lbprog="' + esc(p.id) + '">' +
        '<span class="v6-av" style="background:rgba(60,232,132,.14);color:#d6f7e6">' + ico('apple') + '</span>' +
        '<span class="v6-rt"><b>' + esc(L(p.ar, p.en)) + '</b><small>' + esc((p.days || []).length + ' ' + L('يوم', 'days') + (k ? ' · ' + k + ' kcal' : '')) + '</small></span>' +
        '<span class="v6-rv">' + ico('chevR') + '</span></button>';
    }).join('') + '</div>';
    return h;
  }

  function mountLib(root) {
    root.querySelectorAll('[data-lbt]').forEach(function (b) {
      b.addEventListener('click', function () { LB.lt = b.getAttribute('data-lbt'); LB.open = ''; LB.openT = ''; LB.openP = ''; LB.q = ''; refresh(); });
    });
    var q = root.querySelector('[data-lbq]');
    if (q) {
      var t = null;
      q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { LB.q = q.value; refresh(); }, 220); });
    }
    root.querySelectorAll('[data-lbfilter]').forEach(function (b) { b.addEventListener('click', openLibFilter); });
    if ((window.ADAMV6PLUS_UI || {}).lbf) openLibFilter();
    root.querySelectorAll('[data-lbxc]').forEach(function (b) { b.addEventListener('click', function () { LB.xcat = b.getAttribute('data-lbxc'); refresh(); }); });
    root.querySelectorAll('[data-lbm]').forEach(function (b) { b.addEventListener('click', function () { LB.muscle = b.getAttribute('data-lbm'); refresh(); }); });
    root.querySelectorAll('[data-lbeq]').forEach(function (b) { b.addEventListener('click', function () { LB.eq = b.getAttribute('data-lbeq'); refresh(); }); });
    root.querySelectorAll('[data-lbcat]').forEach(function (b) { b.addEventListener('click', function () { LB.cat = b.getAttribute('data-lbcat'); refresh(); }); });
    root.querySelectorAll('[data-lbgrp]').forEach(function (b) { b.addEventListener('click', function () { LB.grp = b.getAttribute('data-lbgrp'); refresh(); }); });
    root.querySelectorAll('[data-lbmore]').forEach(function (b) { b.addEventListener('click', function () { LB.n += 30; refresh(); }); });
    root.querySelectorAll('[data-lbmusmore]').forEach(function (b) { b.addEventListener('click', function () { LB.musAll = !LB.musAll; refresh(); }); });
    root.querySelectorAll('[data-lbex]').forEach(function (b) { b.addEventListener('click', function () { LB.open = b.getAttribute('data-lbex'); refresh(); }); });
    root.querySelectorAll('[data-lbtpl]').forEach(function (b) { b.addEventListener('click', function () { LB.openT = b.getAttribute('data-lbtpl'); refresh(); }); });
    root.querySelectorAll('[data-lbprog]').forEach(function (b) { b.addEventListener('click', function () { LB.openP = b.getAttribute('data-lbprog'); refresh(); }); });
    root.querySelectorAll('[data-lbadd]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-lbadd');
        if (!ST.s.train) ST.s.train = { params: { goal: 'fitness', days: 0, equip: 'gym' }, days: [], seed: 0, created: stamp(), custom: true };
        var wd = dayIdx(new Date());
        var day = (ST.s.train.days || []).filter(function (x) { return x.wd === wd; })[0];
        if (!day) { day = { kind: 'custom', wd: wd, items: [] }; ST.s.train.days.push(day); }
        if (day.items.some(function (x) { return x.id === id; })) { alertBox(L('هذا التمرين موجود في تمرين اليوم', 'Already in today\'s workout')); return; }
        day.items.push({ id: id, sets: 3, reps: '10' });
        save(); alertBox(L('أُضيف إلى تمرين اليوم', 'Added to today\'s workout'));
      });
    });
    root.querySelectorAll('[data-lbvid]').forEach(function (b) {
      b.addEventListener('click', function () { startWorkout(null); });
    });
    root.querySelectorAll('[data-lbtpluse]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = (MOD.tpl || []).filter(function (x) { return x.id === b.getAttribute('data-lbtpluse'); })[0];
        if (!t) return;
        if (!ST.s.train) ST.s.train = { params: { goal: 'fitness', days: 0, equip: 'gym' }, days: [], seed: 0, created: stamp(), custom: true };
        var items = (t.items || []).map(function (it) {
          var e = exById(it.libId || it.id);
          return e ? { id: e.id, sets: n2(it.sets) || 3, reps: it.reps || '10' } : null;
        }).filter(Boolean);
        if (!items.length) { alertBox(L('لم أستطع مطابقة تمارين هذا القالب مع المكتبة', 'Could not match this template\'s exercises to the library')); return; }
        ST.s.train.days.push({ kind: 'custom', wd: dayIdx(new Date()), items: items });
        save(); alertBox(L('أُضيف القالب إلى خطتك', 'Template added to your plan'));
      });
    });
    root.querySelectorAll('[data-lbproguse]').forEach(function (b) {
      b.addEventListener('click', function () {
        var pr = (MOD.progs || []).filter(function (x) { return x.id === b.getAttribute('data-lbproguse'); })[0];
        if (!pr) return;
        var p = profile();
        var target = kcalTarget(p) || progKcal(pr);
        ST.s.nutri = { params: { sex: p.sex, age: p.age, weight: p.weight, height: p.height, act: p.act, goal: p.goal }, prog: pr.id, factor: Math.min(1.4, Math.max(0.7, target / (progKcal(pr) || target))), target: target };
        save(); go('plus-plan', 'train');
      });
    });
    root.querySelectorAll('[data-lbfood]').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = foodById(b.getAttribute('data-lbfood'));
        if (!f) return;
        var today = stamp();
        var log = ST.s.foodq[today] || [];
        var g = 100, k = 1;
        log.push({ id: f.id, name: foodName(f.id), g: g, kcal: n2(f.c) * k, p: n2(f.p) * k, c: n2(f.cb) * k, f: n2(f.f) * k });
        ST.s.foodq[today] = log;
        save(); alertBox(L('أُضيف إلى سجل أكلي اليوم (100 جم)', 'Added to today\'s food (100 g)'));
      });
    });
    var back = root.querySelector('[data-v6p-back]');
    if (back) back.addEventListener('click', function () { LB.open = ''; LB.openT = ''; LB.openP = ''; refresh(); });
  }
  /* شاشة تفاصيل الوصفة — متسجلة لوحدها */
  function screenRecipe() {
    var list = MOD.recipes || [];
    var r = list.filter(function (x) { return x.id === RC.open; })[0];
    if (!r) return emptyBox('food', L('الوصفة غير موجودة', 'Recipe not found'), L('ارجع للوصفات واختار واحدة.', 'Go back and pick one.'));
    var h = '<div style="display:flex;align-items:center;gap:10px;margin:2px 0 12px">' +
      '<button type="button" data-exback="1" style="background:none;border:0;padding:0;color:#3ce884;font:inherit;font-size:13px;cursor:pointer">' +
      L('رجوع', 'Back') + '</button></div>';
    h += '<h1 style="margin:0 0 4px;font-size:22px;color:#fff">' + esc(L('ar', 'en') === 'en' ? (r.en || r.ar) : (r.ar || r.en)) + '</h1>';
    h += '<p style="margin:0 0 16px;font-size:13px;color:#8ba3a0">' +
      nb(r.min || 0) + L(' دقيقة · ', ' min · ') + nb(r.serv || 1) + L(' شخص', ' serving') + '</p>';
    var ing = (r.ing || []);
    if (ing.length) {
      h += '<div class="v6-list">' + ing.map(function (x) {
        var f = foodById(x[0]);
        var nm = f ? L(f.ar || f.en, f.en || f.ar) : x[0];
        return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + esc(nm) + '</b></span>' +
          '<span class="v6-rv">' + nb(x[1]) + ' ' + un('جم', 'g') + '</span></div>';
      }).join('') + '</div>';
    }
    var steps = r.st ? (L('ar', 'en') === 'en' ? r.st.en : r.st.ar) : [];
    if (steps && steps.length) {
      h += '<div class="v6p-sec-row" style="margin-top:22px"><h2>' + L('الخطوات', 'Steps') + '</h2></div>';
      h += steps.map(function (t, i) {
        return '<div style="display:flex;gap:10px;padding:10px 0;border-top:' + (i ? '1px solid rgba(255,255,255,.06)' : '0') + '">' +
          '<b style="color:#3ce884;font-size:13px;flex:0 0 auto">' + nb(i + 1) + '</b>' +
          '<span style="font-size:13.5px;line-height:1.8;color:#dbe9e4">' + esc(t) + '</span></div>';
      }).join('');
    }
    var kc = 0, pr = 0;
    (r.ing || []).forEach(function (x) {
      var f = foodById(x[0]); if (!f) return;
      var k = (Number(x[1]) || 0) / 100;
      kc += n2(f.c) * k; pr += n2(f.p) * k;
    });
    if (kc) {
      h += '<div class="v6-list" style="margin-top:20px">' +
        '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('السعرات', 'Calories') + '</b></span><span class="v6-rv">' + nb(Math.round(kc)) + ' ' + un('سعرة', 'kcal') + '</span></div>' +
        '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('البروتين', 'Protein') + '</b></span><span class="v6-rv">' + nb(Math.round(pr)) + ' ' + un('جم', 'g') + '</span></div>' +
        '</div>';
    }
    var more = (MOD.recipes || []).filter(function (x) { return x.id !== r.id && x.meal === r.meal; }).slice(0, 3);
    if (more.length) {
      h += '<div class="v6p-sec-row" style="margin-top:22px"><h2>' + L('وصفات تانية زيها', 'More like this') + '</h2></div>';
      h += '<div class="v6-list">' + more.map(function (x) {
        return '<button type="button" class="v6-row" data-rcopen="' + esc(x.id) + '"><span class="v6-rt"><b>' +
          esc(L('ar', 'en') === 'en' ? (x.en || x.ar) : (x.ar || x.en)) + '</b><small>' + nb(x.min || 0) + ' ' + un('دقيقة', 'min') +
          '</small></span><span class="v6-rv" style="color:#3ce884">' + L('افتح', 'Open') + '</span></button>';
      }).join('') + '</div>';
    }
    h += '<div style="height:96px"></div>';
    return h;
  }
  var RC = { open: '' };
  /* قائمة الوصفات — الشاشة اللي زرار «رجوع» في تفاصيل الوصفة بيرجع لها */
  function screenRecipes() {
    var list = (MOD.recipes || []).slice();
    var h = headBack(L('الوصفات', 'Recipes'), L('اختر وصفة وافتح مقاديرها وخطواتها', 'Pick a recipe for ingredients and steps'),
      '<span class="v6p-pill"><b>' + nb(list.length) + '</b> ' + L('وصفة', 'recipes') + '</span>');
    if (!list.length) {
      return h + '<div style="height:14px"></div>' +
        loadingBox(L('الوصفات بتتحمّل', 'Loading the recipes'));
    }
    h += '<div class="v6-list">' + list.map(function (x) {
      return '<button type="button" class="v6-row" data-rcopen="' + esc(x.id) + '"><span class="v6-rt"><b>' +
        esc(L('ar', 'en') === 'en' ? (x.en || x.ar) : (x.ar || x.en)) + '</b><small>' +
        nb(x.min || 0) + ' ' + un('دقيقة', 'min') + ' · ' + nb(x.serv || 1) + L(' شخص', ' serving') +
        '</small></span><span class="v6-rv" style="color:#3ce884">' + L('افتح', 'Open') + '</span></button>';
    }).join('') + '</div>';
    h += '<div style="height:96px"></div>';
    return h;
  }
  reg('plus-recipes', {
    nav: 'food', cta: false, ar: 'الوصفات', en: 'Recipes',
    render: function (ctx) {
      C = ctx; loadUser(); want(['recipes', 'food']);
      /* لو الموديول كان بيتحمّل من شاشة تانية، مفيش refresh جاي بعده —
         فبنطلبه هنا ونرسم تاني بس لو العدد اتغيّر (مفيش لفّة لا نهائية). */
      var n = (MOD.recipes || []).length;
      mod('recipes').then(function () {
        if ((MOD.recipes || []).length !== n) refresh();
      }).catch(function () {});
      return screenRecipes();
    },
    onMount: function (root, ctx) {
      C = ctx;
      root.querySelectorAll('[data-rcopen]').forEach(function (b) {
        b.addEventListener('click', function () {
          RC.open = b.getAttribute('data-rcopen');
          if (C && C.go) C.go('plus-recipe', 'food'); else refresh();
        });
      });
    }
  });
  reg('plus-recipe', {
    nav: '', cta: false, ar: 'الوصفة', en: 'Recipe',
    render: function (ctx) {
      C = ctx; loadUser(); want(['recipes', 'food']);
      var set = window.ADAMV6PLUS_SET || {}, ui = window.ADAMV6PLUS_UI || {};
      if (set.recipe) RC.open = set.recipe; else if (ui.recipe) RC.open = ui.recipe;
      return screenRecipe();
    },
    onMount: function (root, ctx) {
      C = ctx;
      root.querySelectorAll('[data-exback]').forEach(function (b) {
        b.addEventListener('click', function () { if (C && C.go) C.go('plus-recipes', 'food'); else refresh(); });
      });
      root.querySelectorAll('[data-rcopen]').forEach(function (b) {
        b.addEventListener('click', function () { RC.open = b.getAttribute('data-rcopen'); refresh(); });
      });
    }
  });
  /* شاشة تفاصيل التمرين — متسجلة لوحدها عشان أي صف في التطبيق يقدر يفتحها */
  function screenEx() {
    var e = exById(LB.open);
    if (!e) return emptyBox('search', L('التمرين غير موجود', 'Exercise not found'),
      L('ارجع للمكتبة واختار تمرين.', 'Go back to the library and pick an exercise.'));
    var h = '<div style="display:flex;align-items:center;gap:10px;margin:2px 0 12px">' +
      '<button type="button" data-exback="1" style="background:none;border:0;padding:0;color:#3ce884;font:inherit;font-size:13px;cursor:pointer">' +
      L('رجوع', 'Back') + '</button></div>';
    var exSrc = exImgSrc(e);
    h += '<div style="border-radius:14px;overflow:hidden;background:#0b1a16;margin-bottom:14px">' + (exSrc
      ? '<img src="' + esc(exSrc) + '" alt="" style="width:100%;display:block">'
      : exPh(e, 'lg')) + '</div>';
    h += '<h1 style="margin:0 0 4px;font-size:22px;color:#fff">' + isoLatin(esc(exName(e))) + '</h1>';
    h += '<p style="margin:0 0 14px;font-size:13px;color:#8ba3a0">' +
      isoLatin(esc((e.pm || []).map(muscleName).join(' · '))) + '</p>';
    h += '<div class="v6-list">' +
      '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('الأداة', 'Gear') + '</b></span><span class="v6-rv">' + esc(eqName(e.eq) || '—') + '</span></div>' +
      '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('المستوى', 'Level') + '</b></span><span class="v6-rv">' +
        esc(e.level === 1 ? L('مبتدئ', 'Beginner') : e.level === 2 ? L('متوسط', 'Intermediate') : e.level === 3 ? L('متقدم', 'Advanced') : '—') + '</span></div>' +
      ((e.sm || []).length ? '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('عضلات مساعدة', 'Secondary') + '</b></span><span class="v6-rv">' +
        isoLatin(esc((e.sm || []).map(muscleName).join(' · '))) + '</span></div>' : '') +
      exPlanRow(e) +
      '</div>';
    h += '<div class="v6p-actions" style="margin-top:14px"><button type="button" class="v6p-btn" data-lbadd="' + esc(e.id) + '">' +
      L('ضيفه لخطتي', 'Add to my plan') + '</button></div>';
    h += exSameMuscle(e);
    if (e.how) {
      var how = (L('ar', 'en') === 'en' ? e.how.en : e.how.ar) || '';
      if (how) h += '<p style="margin:14px 0 0;font-size:13.5px;line-height:1.8;color:#dbe9e4">' + esc(how) + '</p>';
    }
    h += '<div style="height:96px"></div>';
    return h;
  }
  /* نفس العضلة الأساسية: 3 تمارين حقيقية بصورهم، بتفتح نفس الشاشة */
  function exSameMuscle(e) {
    var m = (e.pm || [])[0];
    if (!m) return '';
    var list = (MOD.ex || []).filter(function (x) {
      return x.id !== e.id && (x.pm || []).indexOf(m) !== -1 && exHasImg(x);
    }).sort(function (a, b) {
      var ca = a.cat === e.cat ? 0 : 1, cb = b.cat === e.cat ? 0 : 1;
      if (ca !== cb) return ca - cb;
      var ea = a.eq && a.eq === e.eq ? 0 : 1, eb = b.eq && b.eq === e.eq ? 0 : 1;
      if (ea !== eb) return ea - eb;
      return String(a.id) < String(b.id) ? -1 : 1;
    }).slice(0, 3);
    if (!list.length) return '';
    var h = '<div class="v6p-sec-row" style="margin-top:22px"><h2>' +
      L('تمارين بتشتغل ' + muscleName(m), 'Also works ' + muscleName(m)) + '</h2></div>';
    h += '<div class="v6-list">' + list.map(function (x) {
      return '<button type="button" class="v6-row" data-exopen="' + esc(x.id) + '">' +
        exThumb(x) +
        '<span class="v6-rt"><b>' + isoLatin(esc(exName(x))) + '</b><small>' +
        isoLatin(esc((x.pm || []).slice(0, 2).map(muscleName).join(' · '))) + '</small></span></button>';
    }).join('') + '</div>';
    return h;
  }
  /* صف «خطتي» — من خطة العميل نفسها، ولو لا يوجد سطر صريح بدل فراغ */
  function exPlanRow(e) {
    var days = (((ST.s || {}).train || {}).days) || [];
    var sets = 0, seen = 0;
    days.forEach(function (d) {
      (d.items || []).forEach(function (it) {
        if (it.id === e.id) { sets += Number(it.sets) || 0; seen++; }
      });
    });
    if (!seen) return '';
    return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('في خطتك', 'In your plan') + '</b></span><span class="v6-rv">' +
      nb(sets) + ' ' + L('مجموعة في ', 'sets over ') + nb(seen) + ' ' + L('يوم', 'days') + '</span></div>';
  }
  reg('plus-ex', {
    nav: '', cta: false, ar: 'تفاصيل التمرين', en: 'Exercise',
    render: function (ctx) {
      C = ctx; loadUser(); want(['ex']);
      var ui = window.ADAMV6PLUS_UI || {}, set = window.ADAMV6PLUS_SET || {};
      if (set.ex) LB.open = set.ex;
      else if (ui.ex) LB.open = ui.ex;
      return screenEx();
    },
    onMount: function (root, ctx) {
      C = ctx;
      root.querySelectorAll('[data-exback]').forEach(function (b) {
        b.addEventListener('click', function () { if (C && C.go) C.go('plus-lib', 'train'); else refresh(); });
      });
      root.querySelectorAll('[data-exopen]').forEach(function (b) {
        b.addEventListener('click', function () { LB.open = b.getAttribute('data-exopen'); refresh(); });
      });
      root.querySelectorAll('[data-lbadd]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-lbadd');
          var it = (((ST.s || {}).train || {}).days || []);
          if (!it.length) { try { C.go('plus-plan', 'train'); } catch (e) { refresh(); } return; }
          b.textContent = L('أُضيف', 'Added');
        });
      });
    }
  });
  reg('plus-lib', {
    nav: 'train', cta: false, ar: 'المكتبة', en: 'Library',
    render: function (ctx) { C = ctx; loadUser(); return screenLib(); },
    onMount: function (root, ctx) { C = ctx; mountLib(root); }
  });


  /* ============================================================
     أكلي — سجل الأكل والصيام
     ============================================================ */
  var FD = { tab: 'log', day: '', q: '', cat: '', timer: null };
  var FAST_PLANS = [['12:12', 12], ['14:10', 14], ['16:8', 16], ['18:6', 18], ['20:4', 20]];
  function normAr(s) {
    return String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').trim();
  }
  function foodLog(d) { if (!ST.s.foodq) ST.s.foodq = {}; return ST.s.foodq[d] || (ST.s.foodq[d] = []); }
  function logTotals(d) {
    var t = { kcal: 0, p: 0, c: 0, f: 0 };
    (ST.s.foodq && ST.s.foodq[d] ? ST.s.foodq[d] : []).forEach(function (x) {
      t.kcal += n2(x.kcal); t.p += n2(x.p); t.c += n2(x.c); t.f += n2(x.f);
    });
    return t;
  }
  function macroTargets(target, p) {
    var w = n2(p && p.weight) || 75;
    var prot = Math.round(w * 1.8);
    var fat = Math.round((target || 2000) * 0.27 / 9);
    var carb = Math.max(0, Math.round(((target || 2000) - prot * 4 - fat * 9) / 4));
    return { p: prot, c: carb, f: fat };
  }
  function dayChipLabel(d) {
    var t = stamp();
    if (d === t) return L('اليوم', 'Today');
    if (d === addDays(t, -1)) return L('أمس', 'Yesterday');
    var dt = new Date(d + 'T12:00:00');
    var full = [L('الأحد', 'Sun'), L('الاتنين', 'Mon'), L('التلات', 'Tue'), L('الأربع', 'Wed'),
      L('الخميس', 'Thu'), L('الجمعة', 'Fri'), L('السبت', 'Sat')];
    return full[dayIdx(dt)];
  }

  function screenFood() {
    want(['food', 'progs']);
    var ui = window.ADAMV6PLUS_UI || {};
    if (ui.foodTab) FD.tab = ui.foodTab;
    if (FD.timer) { clearInterval(FD.timer); FD.timer = null; }
    if (!FD.day) FD.day = stamp();
    var s = ST.s;
    var target = (s.nutri && s.nutri.target) || kcalTarget(profile());
    var tot = logTotals(FD.day);
    var h = headBack(L('أكلي', 'My food'), L('سجل اليوم والصيام', 'Today\'s log and fasting'), '');
    h += '<div class="v6p-sub"><button type="button" data-fdtab="log" class="' + (FD.tab === 'log' ? 'on' : '') + '">' + L('سجل الأكل', 'Food log') + '</button>' +
      '<button type="button" data-fdtab="fast" class="' + (FD.tab === 'fast' ? 'on' : '') + '">' + L('الصيام', 'Fasting') + '</button></div>';
    h += FD.tab === 'log' ? foodLogView(target, tot) : foodFastView();
    return h;
  }

  function foodLogView(target, tot) {
    var p = profile();
    var mt = macroTargets(target, p);
    var pct = Math.min(1, tot.kcal / (target || 2000));
    var off = 276 - 276 * pct;
    var left = Math.max(0, Math.round((target || 0) - tot.kcal));
    var h = '<div class="v6p-chips wrap" style="margin-bottom:10px">' +
      [0, 1, 2, 3, 4, 5, 6].map(function (i) { var d = addDays(stamp(), -i); return '<button type="button" class="v6p-daychip' + (FD.day === d ? ' on' : '') + '" data-fday="' + d + '">' + esc(dayChipLabel(d)) + '</button>'; }).join('') + '</div>';
    h += '<div class="v6p-card"><div class="v6p-ring"><svg viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="44"></circle>' +
      '<circle class="v" cx="50" cy="50" r="44" stroke-dasharray="276" stroke-dashoffset="' + off.toFixed(1) + '"></circle></svg>' +
      '<div class="v6p-rc"><b>' + nb(left) + '</b><small>' + L('سعرة متبقية', 'kcal left') + '</small></div></div>';
    h += '<div class="v6p-macro">' +
      macroRow(L('بروتين', 'Protein'), tot.p, mt.p, '') +
      macroRow(L('كارب', 'Carbs'), tot.c, mt.c, 'c') +
      macroRow(L('دهون', 'Fat'), tot.f, mt.f, 'f') + '</div>';
    h += '<p class="v6-hint" style="margin:10px 0 0;text-align:center">' + L('هدفك ', 'Target ') + nb(Math.round(target || 0)) + L(' سعرة اليوم', ' kcal today') + '</p></div>';
    h += '<button type="button" class="v6p-btn" data-fopen="1" style="margin:12px 0 4px">' + L('ضيف أكل', 'Add food') + '</button>';
    h += '<div class="v6p-sec-row"><h2><span>' + L('ما تناولته', 'Eaten') + '</span><i class="v6p-cnt">' + nb(foodLog(FD.day).length) + ' ' + L('أصناف', 'items') + '</i></h2></div>';
    var items = foodLog(FD.day);
    if (!items.length) {
      h += emptyBox('food', L('لا يوجد شيء مسجّل بعد', 'Nothing logged yet'), L('ابحث أدناه وأضف أول ما تناولته اليوم.', 'Search below and add your first food of the day.'));
    } else {
      h += '<div class="v6-list">' + items.map(function (x, i) {
        return '<div class="v6-row" style="cursor:default"><span class="v6-av" style="background:rgba(60,232,132,.12);color:#d6f7e6">' + ico('apple') + '</span>' +
          '<span class="v6-rt"><b>' + esc(x.name || foodName(x.id)) + '</b><small>' + nb(Math.round(n2(x.g))) + ' ' + un('جم · ب', 'g · P') + ' ' + nb(Math.round(n2(x.p))) + '</small></span>' +
          '<span class="v6-rv" style="display:flex;align-items:center;gap:8px"><b style="color:#fff">' + nb(Math.round(n2(x.kcal))) + '</b>' +
          '<button type="button" class="v6-btn sm ghost" data-fdel="' + i + '">×</button></span></div>';
      }).join('') + '</div>';
    }
    /* تحت الصفوف: أصناف من أيام سابقة بترجع بضغطة، ولو مفيش تاريخ نعرض أعلى بروتين في المكتبة */
    var prev = [], seen = {}, prevTitle = '';
    Object.keys(ST.s.foodq || {}).sort().reverse().forEach(function (d) {
      if (d === FD.day) return;
      (ST.s.foodq[d] || []).forEach(function (x) {
        var k = x.id + '|' + x.g;
        if (seen[k] || prev.length >= 5) return;
        seen[k] = 1; prev.push({ id: x.id, name: x.name || foodName(x.id), g: x.g, kcal: n2(x.kcal) });
      });
    });
    if (prev.length) { prevTitle = L('آخر ما سجلته', 'Logged before'); }
    else {
      prev = (MOD.food || []).filter(function (f) { return n2(f.p) >= 15; })
        .sort(function (a, b) { return n2(b.p) - n2(a.p); }).slice(0, 5)
        .map(function (f) { return { id: f.id, name: foodName(f.id), g: 100, kcal: n2(f.c), p: n2(f.p) }; });
      prevTitle = L('أعلى بروتين في المكتبة', 'Highest protein in the library');
    }
    if (prev.length) {
      FD.prev = prev;
      h += '<div class="v6p-sec-row" style="margin-top:18px"><h2><span>' + prevTitle + '</span></h2></div>' +
        '<div class="v6-list">' + prev.map(function (x, i) {
          return '<button type="button" class="v6-row" data-fagain="' + i + '">' +
            '<span class="v6-av" style="background:rgba(60,232,132,.12);color:#d6f7e6">' + ico('apple') + '</span>' +
            '<span class="v6-rt"><b>' + esc(x.name) + '</b><small>' +
              (x.p ? nb(Math.round(x.p)) + L(' جم بروتين · ', ' g protein · ') : '') +
              nb(Math.round(x.g)) + ' ' + un('جم', 'g') + '</small></span>' +
            '<span class="v6-rv" style="gap:8px">' + nb(Math.round(x.kcal)) + ico('chevR') + '</span></button>';
        }).join('') + '</div>';
    }
    return h;
  }
  function addFoodToDay(id, g) {
    var f = foodById(id); if (!f) return;
    var k = (Number(g) || 100) / 100;
    foodLog(FD.day).push({ id: f.id, name: L(f.ar || f.en, f.en || f.ar), g: Number(g) || 100,
      kcal: n2(f.c) * k, p: n2(f.p) * k, c: n2(f.cb) * k, f: n2(f.f) * k });
    save(); refresh();
  }
  /* شيت إضافة الأكل: البحث والقايمة بره الشاشة */
  function openFoodSheet() {
    var old = document.getElementById('v6p-fds'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'v6p-fds'; d.className = 'v6p-sheet';
    var cats = MOD.fcat || {};
    function wire(box) {
      box.querySelectorAll('[data-fadd]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.getAttribute('data-fadd');
          var inp = box.querySelector('[data-fg="' + id + '"]');
          addFoodToDay(id, inp && inp.value);
        });
      });
    }
    function paint() {
      d.innerHTML = '<button type="button" class="v6p-x" data-fsx="1" aria-label="' + L('اقفل', 'Close') + '"><span style="font-size:19px;line-height:1;color:#cfe3dc">×</span></button>' +
        '<h3>' + L('ضيف أكل', 'Add food') + '</h3>' +
        '<input class="v6p-input" data-fsq="1" placeholder="' + L('دوّر: فراخ، رز، تفاح...', 'Search: chicken, rice, apple...') + '" value="' + esc(FD.q) + '" style="margin-bottom:8px">' +
        chipsRail([['', L('الكل', 'All')]].concat(Object.keys(cats).map(function (k) { return [k, L(cats[k].ar || cats[k], cats[k].en || cats[k])]; })), FD.cat, 'fscat') +
        '<div data-fslist="1" style="max-height:46vh;overflow:auto;margin-top:8px">' + foodResults() + '</div>';
      d.querySelector('[data-fsx]').addEventListener('click', function () { d.remove(); });
      var q = d.querySelector('[data-fsq]');
      var t = null;
      q.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          FD.q = q.value;
          var box = d.querySelector('[data-fslist]');
          box.innerHTML = foodResults(); wire(box);
        }, 200);
      });
      d.querySelectorAll('[data-fscat]').forEach(function (b) {
        b.addEventListener('click', function () {
          FD.cat = b.getAttribute('data-fscat');
          var box = d.querySelector('[data-fslist]');
          d.querySelectorAll('[data-fscat]').forEach(function (x) { x.classList.toggle('on', x === b); });
          box.innerHTML = foodResults(); wire(box);
        });
      });
      wire(d.querySelector('[data-fslist]'));
    }
    paint();
    document.body.appendChild(d);
  }
  function macroRow(label, val, tgt, cls) {
    var pct = Math.min(100, Math.round(val / (tgt || 1) * 100));
    return '<div><div class="row"><span>' + esc(label) + '</span><b style="color:#fff">' +
      nb(Math.round(val)) + ' ' + L('من', 'of') + ' ' + nb(Math.round(tgt)) + ' ' + un('جم', 'g') + '</b></div>' +
      '<div class="bar ' + cls + '"><i style="width:' + pct + '%"></i></div></div>';
  }
  function foodResults() {
    var all = MOD.food || [];
    if (!all.length) return loadingBox(L('بنحمّل مكتبة الأكل...', 'Loading the food library...'));
    var q = normAr(FD.q);
    var list = all.filter(function (f) {
      if (FD.cat && f.cat !== FD.cat) return false;
      if (!q) return true;
      return normAr(f.ar).indexOf(q) !== -1 || normAr(f.en).indexOf(q) !== -1;
    });
    if (!list.length) return emptyBox('search', L('لم أجد هذا الصنف', 'No such food'), L('استخدم اسمًا آخر أو اختر «الكل».', 'Try another name or pick All.'));
    return '<div class="v6-list">' + list.slice(0, 20).map(function (f) {
      var sv = (MOD.fserv || {})[f.id] || [];
      var g = sv.length ? sv[0][1] : 100;
      return '<div class="v6-row" style="cursor:default"><span class="v6-av" style="background:rgba(60,232,132,.12);color:#d6f7e6">' + esc(f.icon || '') + '</span>' +
        '<span class="v6-rt"><b>' + esc(L(f.ar || f.en, f.en || f.ar)) + '</b><small>' + nb(Math.round(n2(f.c))) + L(' سعرة/100جم', ' kcal/100g') + '</small></span>' +
        '<span class="v6-rv" style="display:flex;align-items:center;gap:6px">' +
        '<input class="v6p-input" data-fg="' + esc(f.id) + '" type="number" min="5" max="2000" value="' + Math.round(g) + '" style="width:62px;padding:6px;text-align:center;font-size:12.5px">' +
        '<button type="button" class="v6-btn sm" data-fadd="' + esc(f.id) + '">+</button></span></div>';
    }).join('') + '</div>';
  }

  function foodFastView() {
    var s = ST.s, fs = s.fast;
    var h = '';
    if (s.ramadan) h += '<div class="v6p-note">' + ico('clock') + '<span>' + L('وضع رمضان مفعّل: الصيام من الفجر إلى المغرب، والفطار أول وجبة. هذا المؤقت للأيام العادية.', 'Ramadan mode is on: fasting runs dawn to sunset. This timer is for regular days.') + '</span></div>';
    if (fs && fs.start) {
      var hrs = (Date.now() - fs.start) / 3600000;
      var pct = Math.min(1, hrs / (fs.hours || 16));
      h += '<div class="v6p-card"><div class="v6p-ring"><svg viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="44"></circle>' +
        '<circle class="v" id="v6p-fring" cx="50" cy="50" r="44" stroke-dasharray="276" stroke-dashoffset="' + (276 - 276 * pct).toFixed(1) + '"></circle></svg>' +
        '<div class="v6p-rc"><b id="v6p-fclock">' + Math.floor(hrs) + ':' + String(Math.floor((hrs % 1) * 60)).padStart(2, '0') + '</b>' +
        '<small>' + L('من ', 'of ') + nb(fs.hours || 16) + L(' ساعة', ' h') + '</small></div></div>' +
        '<p class="v6-hint" id="v6p-fmsg" style="text-align:center;margin:8px 0 0">' + (hrs >= (fs.hours || 16) ?
          L('وصلت لهدفك. تقدر تفطر.', 'Goal reached. You can break your fast.') :
          L('المتبقي ', 'Left ') + (Math.ceil(((fs.hours || 16) - hrs) * 10) / 10) + L(' ساعة. اشرب مياه.', ' h. Drink water.')) + '</p>' +
        '<div class="v6p-actions" style="margin:12px 0 0"><button type="button" class="v6p-btn" data-fend="1">' + L('افطر الآن', 'Break fast') + '</button></div></div>';
    } else {
      h += '<div class="v6p-card"><b style="display:block;font-size:14px;margin-bottom:8px">' + L('اختر نظام الصيام', 'Choose a fasting plan') + '</b>' +
        chips(FAST_PLANS.map(function (f) { return [f[0], f[0]]; }), FD.fp || '16:8', 'fplan') +
        '<button type="button" class="v6p-btn" data-fstart="1">' + L('ابدأ الصيام الآن', 'Start fasting now') + '</button>' +
        '<p class="v6-hint" style="margin:10px 0 0">' + L('الصيام المتقطع غير مناسب للجميع (حمل، سكر، أدوية، تاريخ اضطرابات أكل). استشر متخصصًا إذا كانت لديك أي حالة.', 'Intermittent fasting is not for everyone (pregnancy, diabetes, medication, eating-disorder history). Ask a specialist if you have any condition.') + '</p></div>';
    }
    h += '<div class="v6p-kv"><div><span>' + L('صيامات خلصتها', 'Fasts completed') + '</span><b>' + (s.fastDone || 0) + '</b></div>' +
      '<div><span>' + L('النظام', 'Plan') + '</span><b style="font-size:14px">' + esc(FD.fp || (fs && fs.proto) || '16:8') + '</b></div></div>';
    return h;
  }

  function mountFood(root) {
    root.querySelectorAll('[data-fdtab]').forEach(function (b) { b.addEventListener('click', function () { FD.tab = b.getAttribute('data-fdtab'); refresh(); }); });
    root.querySelectorAll('[data-fday]').forEach(function (b) { b.addEventListener('click', function () { FD.day = b.getAttribute('data-fday'); refresh(); }); });
    root.querySelectorAll('[data-fcat]').forEach(function (b) { b.addEventListener('click', function () { FD.cat = b.getAttribute('data-fcat'); refresh(); }); });
    var q = root.querySelector('[data-fq]');
    if (q) { var t = null; q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { FD.q = q.value; refresh(); }, 220); }); }
    root.querySelectorAll('[data-fopen]').forEach(function (b) { b.addEventListener('click', openFoodSheet); });
    if ((window.ADAMV6PLUS_UI || {}).fopen) openFoodSheet();
    root.querySelectorAll('[data-fadd]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-fadd');
        var inp = root.querySelector('[data-fg="' + id + '"]');
        addFoodToDay(id, inp && inp.value);
      });
    });
    root.querySelectorAll('[data-fdel]').forEach(function (b) {
      b.addEventListener('click', function () { foodLog(FD.day).splice(Number(b.getAttribute('data-fdel')), 1); save(); refresh(); });
    });
    root.querySelectorAll('[data-fagain]').forEach(function (b) {
      b.addEventListener('click', function () {
        var x = (FD.prev || [])[Number(b.getAttribute('data-fagain'))];
        if (x) addFoodToDay(x.id, x.g);
      });
    });
    root.querySelectorAll('[data-fplan]').forEach(function (b) { b.addEventListener('click', function () { FD.fp = b.getAttribute('data-fplan'); refresh(); }); });
    var st = root.querySelector('[data-fstart]');
    if (st) st.addEventListener('click', function () {
      var pl = FD.fp || '16:8';
      var f = FAST_PLANS.filter(function (x) { return x[0] === pl; })[0] || FAST_PLANS[2];
      ST.s.fast = { proto: f[0], hours: f[1], start: Date.now() };
      save(); refresh();
    });
    var en = root.querySelector('[data-fend]');
    if (en) en.addEventListener('click', function () {
      var fs = ST.s.fast;
      if (!fs) return;
      var done = (Date.now() - fs.start) / 3600000 >= (fs.hours || 16);
      if (done) ST.s.fastDone = (ST.s.fastDone || 0) + 1;
      ST.s.fast = null; save(); refresh();
      alertBox(done ? L('أحسنت! خلصت الصيام.', 'Well done, fast complete.') : L('أُغلق الصيام.', 'Fast ended.'));
    });
    var fs2 = ST.s.fast;
    if (fs2 && fs2.start) {
      FD.timer = setInterval(function () {
        var cl = root.querySelector('#v6p-fclock'), ring = root.querySelector('#v6p-fring'), msg = root.querySelector('#v6p-fmsg');
        if (!cl || !cl.isConnected) { clearInterval(FD.timer); FD.timer = null; return; }
        var hrs = (Date.now() - fs2.start) / 3600000;
        cl.textContent = Math.floor(hrs) + ':' + String(Math.floor((hrs % 1) * 60)).padStart(2, '0');
        if (ring) ring.setAttribute('stroke-dashoffset', String(276 - 276 * Math.min(1, hrs / (fs2.hours || 16))));
        if (msg) msg.textContent = hrs >= (fs2.hours || 16) ? L('وصلت لهدفك. تقدر تفطر.', 'Goal reached. You can break your fast.')
          : L('المتبقي ', 'Left ') + (Math.ceil(((fs2.hours || 16) - hrs) * 10) / 10) + L(' ساعة. اشرب مياه.', ' h. Drink water.');
      }, 20000);
    }
  }
  /* ============================================================
     إطالة — روتينات جاهزة من مكتبة الإطالة، بوقت وثبات محددين
     ============================================================ */
  var SR = { open: '' };
  function ensureStretch() {
    if (MOD.stretch || MODP.stretch) return;
    MODP.stretch = mod('stretch').then(function () { refresh(); }).catch(function () { MODP.stretch = null; });
  }
  function stMoves() { return (MOD.stretch && MOD.stretch.moves) || {}; }
  function stRoutines() { return (MOD.stretch && MOD.stretch.routines) || []; }
  function stDone(d) { return !!(ST.s.stretch && ST.s.stretch.days && ST.s.stretch.days[d]); }
  function stSecs(r) {
    var mv = stMoves(), t = 0;
    (r.moves || []).forEach(function (k) { var x = mv[k]; if (x) t += (r.hold || 30) * (x.sides ? 2 : 1); });
    return t;
  }
  function stMin(r) { return (r && r.min) ? r.min : Math.max(1, Math.round(stSecs(r) / 60)); }
  /* 3–10 جمع، وما بعدها مفرد */
  function stMins(n) { return (n >= 3 && n <= 10) ? L(' دقائق', ' min') : ' ' + un('دقيقة', 'min'); }
  /* نص الوصف جاي من مكتبة الإطالة وفيه كلمات عامية — بنعرضه فصحى */
  function stFix(t) { return String(t == null ? '' : t).replace(/دقايق/g, 'دقائق'); }
  function stSub(r) {
    var t = L((r.sub && r.sub.ar) || '', (r.sub && r.sub.en) || '');
    return stFix(t).replace(/\s*·?\s*حوالي\s*[0-90-9]+\s*دقائق?/g, '').replace(/\s*·?\s*about\s*[0-9]+\s*min(ute)?s?/gi, '').trim();
  }
  function stPick(list) {
    var hr = new Date().getHours();
    var want = hr < 11 ? /صبح|morning/i : (hr >= 19 ? /نوم|bed/i : /ضهر|back/i);
    return list.filter(function (r) { return want.test((r.ar || '') + ' ' + (r.en || '')); })[0] || list[0];
  }
  function screenStretch() {
    ensureStretch();
    var list = stRoutines();
    if (!list.length) return body(headBack(L('إطالة', 'Stretching'), L('روتينات جاهزة', 'Ready routines'), '') +
      loadingBox(L('بنحمّل روتينات الإطالة...', 'Loading stretch routines...')));
    var today = stamp(), done = stDone(today);
    if (SR.open) return stDetail(SR.open);
    var pick = stPick(list);
    var h = headBack(L('إطالة', 'Stretching'), L('روتينات جاهزة بوقت وثبات', 'Timed routines'), '');
    h += '<button type="button" class="v6p-tile" data-stopen="' + esc(pick.id) + '" style="--c:#1f6b4d">' +
      '<span class="v6p-tb" style="padding:16px 15px">' +
      '<span class="v6p-meta" style="margin:0 0 8px"><i>' + (done ? L('أنجزت اليوم', 'Done today') : L('الأنسب الآن', 'Best right now')) + '</i></span>' +
      '<b class="v6p-tt">' + esc(L(pick.ar, pick.en)) + '</b>' +
      '<small class="v6p-ts">' + nb((pick.moves || []).length) + L(' حركات', ' moves') + L(' · ', ' · ') +
      nb(pick.hold || 30) + L(' ثانية ثبات', ' s hold') + '</small>' +
      '<span class="v6p-meta"><i>' + nb(stMin(pick)) + stMins(stMin(pick)) + '</i></span></span></button>';
    h += '<div class="v6p-sec-row"><h2><span>' + L('كل الروتينات', 'All routines') + '</span></h2></div>';
    h += '<div class="v6-list">' + list.map(function (r) {
      return '<button type="button" class="v6-row" data-stopen="' + esc(r.id) + '">' +
        '<span class="v6-rt"><b>' + esc(L(r.ar, r.en)) + '</b><small>' +
        esc(stSub(r)) + '</small></span>' +
        '<span class="v6-rv" style="gap:8px">' + nb(stMin(r)) + stMins(stMin(r)) + ico('chevR') + '</span></button>';
    }).join('') + '</div>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function stDetail(id) {
    var r = stRoutines().filter(function (x) { return x.id === id; })[0];
    if (!r) { SR.open = ''; return screenStretch(); }
    var mv = stMoves(), today = stamp(), done = stDone(today);
    var rows = (r.moves || []).filter(function (k) { return !!mv[k]; });
    var h = headBack(L(r.ar, r.en), L(rows.length + ' حركات · ' + (r.hold || 30) + ' ثانية ثبات',
      rows.length + ' moves · ' + (r.hold || 30) + ' s hold'), '', 'back');
    h += '<div class="v6p-sec-row"><h2><span>' + L('الحركات', 'The moves') + '</span><i class="v6p-cnt">' +
      nb(rows.length) + L(' حركات', ' moves') + '</i></h2></div>';
    h += '<div class="v6-list">' + rows.map(function (k, i) {
      var x = mv[k]; if (!x) return '';
      return '<div class="v6-row" style="cursor:default">' +
        '<span class="v6-av" style="background:rgba(60,232,132,.12);color:#d6f7e6">' + nb(i + 1) + '</span>' +
        '<span class="v6-rt"><b>' + esc(L(x.ar, x.en)) + '</b><small>' +
        esc(L((x.area && x.area.ar) || '', (x.area && x.area.en) || '')) + L(' · ', ' · ') +
        nb(r.hold || 30) + ' ' + un('ثانية', 's') + (x.sides ? L(' لكل ناحية', ' each side') : '') + '</small>' +
        (x.cue ? '<small style="color:#8ba3a0;margin-top:3px">' + esc(L(x.cue.ar, x.cue.en)) + '</small>' : '') +
        '</span></div>';
    }).join('') + '</div>';
    h += '<div class="v6p-actions" style="margin-top:14px"><button type="button" class="v6p-btn' + (done ? ' ghost' : '') + '" data-stdone="1">' +
      (done ? L('تم اليوم', 'Done today') : L('خلّصت الروتين', 'Finished the routine')) + '</button></div>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function mountStretch(root) {
    root.querySelectorAll('[data-stopen]').forEach(function (b) {
      b.addEventListener('click', function () { SR.open = b.getAttribute('data-stopen'); refresh(); });
    });
    root.querySelectorAll('[data-stdone]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!ST.s.stretch) ST.s.stretch = { days: {} };
        if (!ST.s.stretch.days) ST.s.stretch.days = {};
        ST.s.stretch.days[stamp()] = 1; save(); refresh();
      });
    });
  }
  reg('plus-stretch', {
    nav: 'stretch', cta: false, ar: 'إطالة', en: 'Stretching',
    render: function (ctx) { C = ctx; loadUser(); return screenStretch(); },
    onMount: function (root, ctx) { C = ctx; mountStretch(root); }
  });

  /* ============================================================
     تأهيلي — قوالب التأهيل من مكتبة المشروع، بمراحلها وتمارينها
     ============================================================ */
  var RH = { open: '' };
  var RH_PARTS = { shoulder: ['الكتف', 'Shoulder'], neck: ['الرقبة', 'Neck'], lower_back: ['أسفل الظهر', 'Lower back'],
    back: ['الظهر', 'Back'], elbow: ['الكوع', 'Elbow'], wrist: ['الرسغ', 'Wrist'], hip: ['الحوض', 'Hip'],
    knee: ['الركبة', 'Knee'], ankle: ['الكاحل', 'Ankle'], foot: ['القدم', 'Foot'], other: ['أخرى', 'Other'] };
  function ensureRehab() {
    if (MOD.rehab || MODP.rehab) return;
    MODP.rehab = mod('rehab').then(function () { refresh(); }).catch(function () { MODP.rehab = null; });
  }
  function rhList() { return MOD.rehab || []; }
  /* كلمات عامية واضحة بس — أي جملة فيها معنى طبي بنسيبها زي ما هي */
  function rhFix(t) {
    return String(t == null ? '' : t)
      .replace(/بيبان/g, 'يظهر')
      .replace(/وبعدين/g, 'وبعد ذلك')
      .replace(/كده/g, 'كذلك')
      .replace(/(^|[^\u0621-\u064A])اللي([^\u0621-\u064A]|$)/g, '$1الذي$2');
  }
  function rhPart(id) { var p = RH_PARTS[id]; return p ? L(p[0], p[1]) : id; }
  function rhExCount(t) {
    var n = 0; (t.phases || []).forEach(function (p) { n += (p.exercises || []).length; }); return n;
  }
  function screenRehab() {
    ensureRehab();
    var list = rhList();
    if (!list.length) return body(headBack(L('تأهيلي', 'My rehab'), L('قوالب من مكتبة التأهيل', 'From the rehab library'), '') +
      loadingBox(L('بنحمّل قوالب التأهيل...', 'Loading rehab templates...')));
    if (RH.open) return rhDetail(RH.open);
    var h = headBack(L('تأهيلي', 'My rehab'), L('قوالب من مكتبة التأهيل', 'From the rehab library'), '');
    h += '<p class="v6-hint" style="margin:2px 0 12px">' +
      L('قوالب مبدئية للتأهيل، تُراجع مع مختص قبل الاستخدام.', 'Starting-point rehab templates, reviewed with a professional before use.') + '</p>';
    var order = ['knee', 'shoulder', 'lower_back', 'hip', 'ankle', 'wrist', 'neck', 'elbow', 'foot', 'back', 'other'];
    var groups = {};
    list.forEach(function (t) { (groups[t.bodyPart] = groups[t.bodyPart] || []).push(t); });
    order.forEach(function (k) {
      var g = groups[k]; if (!g || !g.length) return;
      h += '<div class="v6p-sec-row"><h2><span>' + esc(rhPart(k)) + '</span><i class="v6p-cnt">' +
        nb(g.length) + L(' قوالب', ' templates') + '</i></h2></div>';
      h += '<div class="v6-list">' + g.map(function (t) {
        return '<button type="button" class="v6-row" data-rhopen="' + esc(t.id) + '">' +
          '<span class="v6-rt"><b>' + esc(L(t.name.ar, t.name.en)) + '</b><small>' +
          nb((t.phases || []).length) + L(' مراحل · ', ' phases · ') + nb(rhExCount(t)) + L(' تمرين', ' exercises') +
          '</small></span><span class="v6-rv">' + ico('chevR') + '</span></button>';
      }).join('') + '</div>';
    });
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function rhDetail(id) {
    var t = rhList().filter(function (x) { return x.id === id; })[0];
    if (!t) { RH.open = ''; return screenRehab(); }
    var h = headBack(L(t.name.ar, t.name.en), rhPart(t.bodyPart) + L(' · ', ' · ') +
      (t.phases || []).length + L(' مراحل', ' phases'), '', 'back');
    h += '<p class="v6-hint" style="margin:2px 0 12px">' +
      L('قالب مبدئي، يُراجع مع مختص قبل الاستخدام.', 'Starting-point template, reviewed with a professional before use.') + '</p>';
    if (t.about) {
      String(L(t.about.ar, t.about.en)).split('\n\n').forEach(function (par) {
        if (par.trim()) h += '<p style="margin:0 0 10px;font-size:13.5px;line-height:1.85;color:#dbe9e4">' + esc(rhFix(par.trim())) + '</p>';
      });
    }
    (t.phases || []).forEach(function (p, pi) {
      h += '<div class="v6p-sec-row" style="margin-top:18px"><h2><span>' + nb(pi + 1) + L('. ', '. ') +
        esc(L(p.name.ar, p.name.en)) + '</span><i class="v6p-cnt">' + nb((p.exercises || []).length) + L(' تمارين', ' moves') + '</i></h2></div>';
      if (p.goal) h += '<p style="margin:0 0 6px;font-size:13px;color:#cfe3dc">' + esc(rhFix(L(p.goal.ar, p.goal.en))) + '</p>';
      if (p.criteria) h += '<p style="margin:0 0 8px;font-size:12.5px;color:#8ba3a0">' +
        L('الانتقال: ', 'Move on when: ') + esc(rhFix(L(p.criteria.ar, p.criteria.en))) + '</p>';
      h += '<div class="v6-list">' + (p.exercises || []).map(function (x) {
        return '<div class="v6-row" style="cursor:default">' +
          '<span class="v6-rt"><b>' + esc(L(x.name.ar, x.name.en)) + '</b><small>' +
          nb(x.sets || 1) + L(' مجموعات · ', ' sets · ') + esc(L(String(x.reps || ''), String(x.reps || ''))) + '</small>' +
          (x.injuryBenefit ? '<small style="color:#8ba3a0;margin-top:3px">' + esc(rhFix(L(x.injuryBenefit.ar, x.injuryBenefit.en))) + '</small>' : '') +
          '</span></div>';
      }).join('') + '</div>';
    });
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function mountRehab(root) {
    root.querySelectorAll('[data-rhopen]').forEach(function (b) {
      b.addEventListener('click', function () { RH.open = b.getAttribute('data-rhopen'); refresh(); });
    });
  }
  reg('plus-rehab', {
    nav: 'rehab', cta: false, ar: 'تأهيلي', en: 'My rehab',
    render: function (ctx) { C = ctx; loadUser(); return screenRehab(); },
    onMount: function (root, ctx) { C = ctx; mountRehab(root); }
  });

  /* ============================================================
     أدوات — حاسبة الأقراص · حاسبة السرعة والتوقعات · سجل الأوزان
     ============================================================ */
  var TL = { sec: 'menu', unit: 'kg', bar: 20, target: '', dist: '5', mins: '25', secs: '0', ex: '', w: '', r: '' };
  var TL_PLATES = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] };
  var TL_BARS = { kg: [20, 15, 10, 40], lb: [45, 35] };
  var TL_RACES = [[5, '5 كم', '5 km'], [10, '10 كم', '10 km'], [21.1, 'نصف ماراثون', 'Half'], [42.2, 'ماراثون', 'Marathon']];
  function tlNum(v) { var n = Number(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : NaN; }
  function tlClock(sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s).padStart(2, '0');
  }
  function tlPlates(target, bar, unit) {
    var side = (target - bar) / 2;
    if (!(side >= 0)) return null;
    var left = Math.round(side * 1000) / 1000, out = [];
    TL_PLATES[unit].forEach(function (p) {
      var n = 0;
      while (left + 1e-9 >= p) { left = Math.round((left - p) * 1000) / 1000; n++; }
      if (n) out.push([p, n]);
    });
    return { side: side, plates: out, left: Math.round(left * 1000) / 1000 };
  }
  function tlLifts() {
    if (!ST.s) return [];
    if (!ST.s.tools) ST.s.tools = { lifts: [] };
    if (!ST.s.tools.lifts) ST.s.tools.lifts = [];
    return ST.s.tools.lifts;
  }
  function screenTools() {
    if (TL.sec === 'plate') return tlPlate();
    if (TL.sec === 'pace') return tlPace();
    if (TL.sec === 'lift') return tlLift();
    var h = headBack(L('أدوات', 'Tools'), L('حاسبات وسجل، على جهازك', 'Calculators and a log, on your device'), '');
    var rows = [
      ['plate', L('حاسبة الأقراص', 'Plate calculator'), L('الأطباق على كل جنب من البار', 'Plates on each side of the bar')],
      ['pace', L('السرعة وتوقع المسابقة', 'Pace and race predictor'), L('من وقتك: سرعتك وكل كيلو وتوقع المسافات', 'pace, splits and predicted race times')],
      ['lift', L('سجل الأوزان', 'Lift log'), L('أفضل رقم وأقصى تكرار واحد محسوب', 'best set and estimated 1RM')]
    ];
    h += '<div class="v6-list">' + rows.map(function (r) {
      return '<button type="button" class="v6-row" data-tlgo="' + r[0] + '">' +
        '<span class="v6-rt"><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small></span>' +
        '<span class="v6-rv">' + ico('chevR') + '</span></button>';
    }).join('') + '</div>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function tlHead(title) {
    return '<div style="display:flex;align-items:center;gap:10px;margin:2px 0 12px">' +
      '<button type="button" data-tlback="1" style="background:none;border:0;padding:0;color:#3ce884;font:inherit;font-size:13px;cursor:pointer">' +
      L('رجوع', 'Back') + '</button></div><h1 style="margin:0 0 12px;font-size:22px;color:#fff">' + esc(title) + '</h1>';
  }
  function tlPlate() {
    var h = tlHead(L('حاسبة الأقراص', 'Plate calculator'));
    h += '<div class="v6p-chips">' + ['kg', 'lb'].map(function (u) {
      return '<button type="button" data-tlu="' + u + '" class="' + (TL.unit === u ? 'on' : '') + '">' + u + '</button>';
    }).join('') + '</div>';
    h += '<div class="v6p-chips">' + TL_BARS[TL.unit].map(function (b) {
      return '<button type="button" data-tlb="' + b + '" class="' + (TL.bar === b ? 'on' : '') + '">' + L('بار ', 'Bar ') + nb(b) + '</button>';
    }).join('') + '</div>';
    h += '<label class="v6p-field"><span>' + L('الوزن الكامل المطلوب', 'Total target weight') + ' (' + TL.unit + ')</span>' +
      '<input class="v6p-input" data-tlt="1" type="number" inputmode="decimal" min="0" step="0.5" value="' + esc(TL.target) + '"></label>';
    var t = tlNum(TL.target), res = isFinite(t) ? tlPlates(t, TL.bar, TL.unit) : null;
    if (res && res.plates.length) {
      h += '<div class="v6p-sec-row"><h2><span>' + L('على كل جنب', 'Each side') + '</span><i class="v6p-cnt">' + nb(res.side) + ' ' + TL.unit + '</i></h2></div>';
      h += '<div class="v6-list">' + res.plates.map(function (p) {
        return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + nb(p[0]) + ' ' + TL.unit + '</b></span>' +
          '<span class="v6-rv">' + nb(p[1]) + L(' قرص', ' plates') + '</span></div>';
      }).join('') + '</div>';
      var sum = res.plates.reduce(function (a, p) { return a + p[0] * p[1]; }, 0);
      h += '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('مجموع الأقراص على كل جنب', 'Plates per side') + '</b></span>' +
        '<span class="v6-rv">' + nb(Math.round(sum * 100) / 100) + ' ' + TL.unit + '</span></div>';
      h += '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('المطلوب على كل جنب', 'Target per side') + '</b></span>' +
        '<span class="v6-rv">' + nb(res.side) + ' ' + TL.unit + '</span></div>';
      if (res.left > 0) h += '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('الباقي', 'Left over') + '</b></span>' +
        '<span class="v6-rv">' + nb(res.left) + ' ' + TL.unit + '</span></div>';
    } else if (isFinite(t) && t > 0) {
      h += '<p class="v6-hint" style="margin-top:10px">' + L('الوزن أقل من البار.', 'The weight is under the bar.') + '</p>';
    }
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function tlPace() {
    var h = tlHead(L('السرعة وتوقع المسابقة', 'Pace and race predictor'));
    h += '<label class="v6p-field"><span>' + L('المسافة (كم)', 'Distance (km)') + '</span>' +
      '<input class="v6p-input" data-tld="1" type="number" inputmode="decimal" min="0" step="0.1" value="' + esc(TL.dist) + '"></label>';
    h += '<div class="v6p-two"><label class="v6p-field"><span>' + L('الدقائق', 'Minutes') + '</span>' +
      '<input class="v6p-input" data-tlm="1" type="number" inputmode="numeric" min="0" value="' + esc(TL.mins) + '"></label>' +
      '<label class="v6p-field"><span>' + L('الثواني', 'Seconds') + '</span>' +
      '<input class="v6p-input" data-tls="1" type="number" inputmode="numeric" min="0" max="59" value="' + esc(TL.secs) + '"></label></div>';
    var d = tlNum(TL.dist), m = tlNum(TL.mins), s2 = tlNum(TL.secs);
    var total = (isFinite(m) ? m : 0) * 60 + (isFinite(s2) ? s2 : 0);
    if (d > 0 && total > 0) {
      h += '<div class="v6p-kv"><div><span>' + L('السرعة', 'Pace') + '</span><b>' + nb(tlClock(total / d)) + ' /km</b></div>' +
        '<div><span>' + L('الوقت', 'Time') + '</span><b>' + nb(tlClock(total)) + '</b></div>' +
        '<div><span>' + L('المسافة', 'Distance') + '</span><b>' + nb(d) + ' km</b></div></div>';
      h += '<div class="v6p-sec-row"><h2><span>' + L('كل كيلو', 'Splits') + '</span></h2></div>';
      h += '<div class="v6-list">' + [1, 2, 3, 4, 5].filter(function (k) { return k <= d + 0.001; }).map(function (k) {
        return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('كيلو ', 'Km ') + nb(k) + '</b></span>' +
          '<span class="v6-rv">' + nb(tlClock(total / d * k)) + '</span></div>';
      }).join('') + '</div>';
      h += '<div class="v6p-sec-row" style="margin-top:18px"><h2><span>' + L('توقع المسافات', 'Predicted races') + '</span></h2></div>';
      h += '<div class="v6-list">' + TL_RACES.map(function (rc) {
        var tt = total * Math.pow(rc[0] / d, 1.06);
        return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + esc(L(rc[1], rc[2])) + '</b></span>' +
          '<span class="v6-rv">' + nb(tlClock(tt)) + '</span></div>';
      }).join('') + '</div>';
      h += '<p class="v6-hint" style="margin-top:10px">' + L('تقدير بمعادلة Riegel، وبيعتمد على تدريب كافي للمسافة.', 'Riegel estimate, assumes enough training for the distance.') + '</p>';
    }
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function tlLift() {
    var lifts = tlLifts();
    var h = tlHead(L('سجل الأوزان', 'Lift log'));
    h += '<div class="v6p-two"><label class="v6p-field"><span>' + L('التمرين', 'Exercise') + '</span>' +
      '<input class="v6p-input" data-tlx="1" placeholder="' + L('مثال: بنش برس', 'e.g. Bench press') + '" value="' + esc(TL.ex) + '"></label>' +
      '<label class="v6p-field"><span>' + L('الوزن (كجم)', 'Weight (kg)') + '</span>' +
      '<input class="v6p-input" data-tlw="1" type="number" inputmode="decimal" min="0" step="0.5" value="' + esc(TL.w) + '"></label></div>';
    h += '<label class="v6p-field"><span>' + L('التكرارات', 'Reps') + '</span>' +
      '<input class="v6p-input" data-tlr="1" type="number" inputmode="numeric" min="1" max="30" value="' + esc(TL.r) + '"></label>';
    h += '<div class="v6p-actions"><button type="button" class="v6p-btn" data-tladd="1">' + L('سجّل المجموعة', 'Log the set') + '</button></div>';
    if (!lifts.length) {
      h += emptyBox('chart', L('لا توجد مجموعات مسجّلة', 'No sets logged yet'),
        L('سجّل أول مجموعة ونحسب لك أقصى تكرار واحد.', 'Log your first set and we estimate your 1RM.'), '');
    } else {
      var by = {}, order = [];
      lifts.slice().reverse().forEach(function (x) {
        var k = x.ex;
        if (!by[k]) { by[k] = []; order.push(k); }
        by[k].push(x);
      });
      h += '<div class="v6p-sec-row"><h2><span>' + L('أفضل رقم لكل تمرين', 'Best per exercise') + '</span></h2></div>';
      h += '<div class="v6-list">' + order.map(function (k) {
        var best = by[k].reduce(function (a, b) { return b.e1rm > a.e1rm ? b : a; });
        return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + esc(k) + '</b><small>' +
          L('أفضل مجموعة ', 'Best set ') + nb(best.w) + ' × ' + nb(best.r) + '</small></span>' +
          '<span class="v6-rv">' + nb(Math.round(best.e1rm * 10) / 10) + L(' كجم 1RM', ' kg 1RM') + '</span></div>';
      }).join('') + '</div>';
    }
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function mountTools(root) {
    root.querySelectorAll('[data-tlgo]').forEach(function (b) {
      b.addEventListener('click', function () { TL.sec = b.getAttribute('data-tlgo'); refresh(); });
    });
    root.querySelectorAll('[data-tlback]').forEach(function (b) {
      b.addEventListener('click', function () { TL.sec = 'menu'; refresh(); });
    });
    root.querySelectorAll('[data-tlu]').forEach(function (b) {
      b.addEventListener('click', function () { TL.unit = b.getAttribute('data-tlu'); TL.bar = TL_BARS[TL.unit][0]; refresh(); });
    });
    root.querySelectorAll('[data-tlb]').forEach(function (b) {
      b.addEventListener('click', function () { TL.bar = tlNum(b.getAttribute('data-tlb')); refresh(); });
    });
    var bind = function (sel, key, num) {
      var i = root.querySelector(sel); if (!i) return;
      i.addEventListener('input', function () { TL[key] = num ? String(i.value) : i.value; refresh(); });
    };
    bind('[data-tlt]', 'target', true); bind('[data-tld]', 'dist', true);
    bind('[data-tlm]', 'mins', true); bind('[data-tls]', 'secs', true);
    bind('[data-tlx]', 'ex'); bind('[data-tlw]', 'w', true); bind('[data-tlr]', 'r', true);
    root.querySelectorAll('[data-tladd]').forEach(function (b) {
      b.addEventListener('click', function () {
        var w = tlNum(TL.w), r = tlNum(TL.r), ex = String(TL.ex || '').trim();
        if (!ex || !(w > 0) || !(r > 0)) return;
        tlLifts().push({ ex: ex, w: w, r: r, e1rm: w * (1 + r / 30), d: stamp() });
        TL.w = ''; TL.r = ''; save(); refresh();
      });
    });
  }
  reg('plus-tools', {
    nav: 'tools', cta: false, ar: 'أدوات', en: 'Tools',
    render: function (ctx) { C = ctx; loadUser(); return screenTools(); },
    onMount: function (root, ctx) { C = ctx; mountTools(root); }
  });

  /* ============================================================
     محطات وجروب — نفس محطات ADAM+ القديمة (CIRC_PRE في adam-plus.js
     + CIRC_EXTRA في adam-plus-circuits2.js)، بوقت شغل وراحة وجولات
     ============================================================ */
  var ST2 = { open: '' };
  /* التلات محطات الأساسية موجودة في adam-plus.js (مش موديول) — منسوخة هنا
     بنفس الأسماء والأرقام عشان التاب يفضل 17 زي القديم */
  var ST_BASE = [
    { id: 'p_full', name: { ar: 'محطات جسم كامل (وزن الجسم)', en: 'Full-body stations (bodyweight)' }, work: 40, rest: 20, rounds: 3, rrest: 60,
      st: [{ n: { ar: 'سكوات', en: 'Squats' } }, { n: { ar: 'ضغط', en: 'Push-ups' } }, { n: { ar: 'نط جاك', en: 'Jumping jacks' } }, { n: { ar: 'اندفاع بالتبادل', en: 'Alternating lunges' } }, { n: { ar: 'بلانك', en: 'Plank' } }, { n: { ar: 'تسلق الجبل', en: 'Mountain climbers' } }, { n: { ar: 'جسر الأرداف', en: 'Glute bridge' } }, { n: { ar: 'بيربي', en: 'Burpees' } }] },
    { id: 'p_cardio', name: { ar: 'كارديو جماعي', en: 'Group cardio' }, work: 45, rest: 15, rounds: 4, rrest: 60,
      st: [{ n: { ar: 'ركبة عالية', en: 'High knees' } }, { n: { ar: 'ركل الأرداف', en: 'Butt kicks' } }, { n: { ar: 'نط جانبي (سكيتر)', en: 'Skater jumps' } }, { n: { ar: 'ملاكمة في الهواء', en: 'Shadow boxing' } }, { n: { ar: 'نط الحبل', en: 'Jump rope' } }, { n: { ar: 'خطوات سريعة', en: 'Fast feet' } }] },
    { id: 'p_gym', name: { ar: 'محطات جيم', en: 'Gym stations' }, work: 45, rest: 15, rounds: 3, rrest: 90,
      st: [{ n: { ar: 'ضغط دمبل', en: 'Dumbbell press' } }, { n: { ar: 'سحب كابل', en: 'Cable row' } }, { n: { ar: 'سكوات جوبلت', en: 'Goblet squat' } }, { n: { ar: 'رفرفة جانبي', en: 'Lateral raise' } }, { n: { ar: 'رومانيان ديدلفت', en: 'Romanian deadlift' } }, { n: { ar: 'تجديف ماكينة', en: 'Rowing machine' } }] }
  ];
  function stList() { return MOD.circ || MODP.circ || ST_BASE; }
  function stById(id) { return stList().filter(function (c) { return c.id === id; })[0] || null; }
  function stName(c) { return c && c.name ? L(c.name.ar, c.name.en) : ''; }
  function stStationName(st) { return st && st.n ? (typeof st.n === 'object' ? L(st.n.ar, st.n.en) : st.n) : ''; }
  function stTotal(c) {
    var w = Math.max(5, Number(c.work) || 40), r = Math.max(0, Number(c.rest) || 0);
    var rd = Math.max(1, Number(c.rounds) || 1), rr = Math.max(0, Number(c.rrest) || 0);
    var perRound = (c.st || []).length * (w + r);
    return perRound * rd + Math.max(0, rd - 1) * rr;
  }
  function stMins(sec) { return Math.max(1, Math.round(sec / 60)); }
  /* الجمع مع الرقم ظاهر: 1 محطة · 2 محطة · 3-10 محطات · 11+ محطة */
  function stPlural(n, one, few) {
    var k = Math.abs(Number(n) || 0);
    return (k >= 3 && k <= 10) ? few : one;
  }
  function stInfo(c) {
    var nSt = (c.st || []).length;
    return nb(nSt) + ' ' + un(stPlural(nSt, 'محطة', 'محطات'), stPlural(nSt, 'station', 'stations')) + ' · ' +
      nb(c.work) + un('ث شغل', 's work') + ' / ' + nb(c.rest) + un('ث راحة', 's rest') + ' · ' +
      nb(c.rounds) + ' ' + un(stPlural(c.rounds, 'جولة', 'جولات'), stPlural(c.rounds, 'round', 'rounds')) + ' · ~' +
      nb(stMins(stTotal(c))) + ' ' + un(stPlural(stMins(stTotal(c)), 'دقيقة', 'دقائق'), stPlural(stMins(stTotal(c)), 'min', 'min'));
  }
  function screenStations() {
    if (ST2.open) return stDetail(stById(ST2.open));
    want(['circ']);
    var h = headBack(L('محطات وجروب', 'Stations and group'), L('شغل وراحة بالوقت، جولات جاهزة', 'Timed work and rest, ready rounds'), '');
    h += '<div class="v6p-idea" style="margin-top:0"><small>' + L('الفكرة', 'The idea') + '</small><p>' +
      esc(L('كل محطة ليها وقت شغل ووقت راحة، وبتتكرر جولات، وبين الجولات راحة أطول. نفس محطات ADAM+ القديمة بأرقامها.',
        'Each station has a work and rest time, repeated in rounds, with a longer rest between rounds. Same stations and numbers as ADAM+ before.')) + '</p></div>';
    var list = stList();
    if (!list.length) { h += emptyBox('timer', L('مفيش محطات متاحة', 'No stations available'), L('جرّب تفتح التاب تاني', 'Try opening the tab again')); return body(h); }
    h += '<div class="v6p-sec-row"><h2><span>' + L('المحطات', 'Stations') + '</span><i class="v6p-cnt">' + nb(list.length) + '</i></h2></div>';
    h += '<div class="v6-list">' + list.map(function (c) {
      return '<button type="button" class="v6-row" data-stop="' + esc(c.id) + '">' +
        '<span class="v6-rt"><b>' + esc(stName(c)) + '</b><small>' + stInfo(c) + '</small></span>' +
        '<span class="v6-rv">' + ico('chevR') + '</span></button>';
    }).join('') + '</div>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function stDetail(c) {
    if (!c) { ST2.open = ''; return screenStations(); }
    var h = headBack(stName(c), L('محطات وجروب', 'Stations and group'), '', 'back');
    h += '<div class="v6p-kv">' +
      '<div><span>' + L('شغل', 'Work') + '</span><b>' + nb(c.work) + un('ث', 's') + '</b></div>' +
      '<div><span>' + L('راحة', 'Rest') + '</span><b>' + nb(c.rest) + un('ث', 's') + '</b></div>' +
      '<div><span>' + L('جولات', 'Rounds') + '</span><b>' + nb(c.rounds) + '</b></div>' +
      '<div><span>' + L('بين الجولات', 'Between rounds') + '</span><b>' + nb(c.rrest) + un('ث', 's') + '</b></div>' +
      '</div>';
    h += '<p class="v6p-hint">' + L('الوقت الكامل حوالي ', 'Full time about ') + nb(stMins(stTotal(c))) + ' ' + un('دقيقة', 'min') + '</p>';
    /* المؤقت: شغل / راحة / جولة — نفس منطق circSteps في القديم */
    var first = (c.st || [])[0];
    h += '<div class="v6p-card" id="st-timer" data-stid="' + esc(c.id) + '">' +
      '<div style="display:flex;justify-content:space-between;align-items:baseline">' +
        '<b id="st-phase" style="font-size:13px;color:var(--v6-mut)">' + L('جاهز', 'Ready') + '</b>' +
        '<span id="st-round" style="font-size:12.5px;color:var(--v6-mut2)">' + L('جولة ', 'Round ') + nb(1) + ' / ' + nb(c.rounds) + '</span>' +
      '</div>' +
      '<div id="st-time" style="font-size:40px;font-weight:800;line-height:1.15;margin:6px 0 2px;font-variant-numeric:tabular-nums">' + nb(c.work) + '</div>' +
      '<div id="st-name" style="font-size:15px;font-weight:700;margin-bottom:10px">' + esc(first ? stStationName(first) : '') + '</div>' +
      '<div style="display:flex;gap:8px">' +
        '<button type="button" class="v6p-btn" data-ststart="1" style="flex:1">' + L('ابدأ', 'Start') + '</button>' +
        '<button type="button" class="v6p-btn ghost" data-streset="1">' + L('تصفير', 'Reset') + '</button>' +
      '</div></div>';
    h += '<div class="v6p-sec-row"><h2><span>' + L('المحطات', 'Stations') + '</span><i class="v6p-cnt">' + nb((c.st || []).length) + '</i></h2></div>';
    h += '<div class="v6-list">' + (c.st || []).map(function (st, i) {
      return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + nb(i + 1) + '. ' + esc(stStationName(st)) + '</b>' +
        '<small>' + nb(c.work) + un('ث شغل', 's work') + ' · ' + nb(c.rest) + un('ث راحة', 's rest') + '</small></span></div>';
    }).join('') + '</div>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  /* مؤقت المحطات: بيحدّث الدوم مباشرة عشان ما يعملش repaint كل ثانية */
  var ST2_TICK = null;
  function stStopTick() { if (ST2_TICK) { clearInterval(ST2_TICK); ST2_TICK = null; } }
  function stStartTimer(root, c) {
    stStopTick();
    var i = 0, phase = 'work', round = 1;
    var w = Math.max(5, Number(c.work) || 40), r = Math.max(0, Number(c.rest) || 0);
    var rr = Math.max(0, Number(c.rrest) || 0), rounds = Math.max(1, Number(c.rounds) || 1);
    var list = c.st || [];
    var left = w;
    var paint = function () {
      var ph = root.querySelector('#st-phase'), tm = root.querySelector('#st-time'),
        nm = root.querySelector('#st-name'), rd = root.querySelector('#st-round');
      if (!tm) { stStopTick(); return; }
      if (ph) ph.textContent = phase === 'work' ? L('شغل', 'Work') : (phase === 'rest' ? L('راحة', 'Rest') : L('راحة بين الجولات', 'Rest between rounds'));
      tm.textContent = tlClock(left);
      if (nm) nm.textContent = phase === 'work' ? stStationName(list[i]) : (list[i + 1] ? L('بعدها: ', 'Next: ') + stStationName(list[i + 1]) : L('آخر محطة', 'Last station'));
      if (rd) rd.textContent = L('جولة ', 'Round ') + round + ' / ' + rounds;
    };
    paint();
    ST2_TICK = setInterval(function () {
      left -= 1;
      if (left > 0) { paint(); return; }
      if (phase === 'work') {
        if (r > 0) { phase = 'rest'; left = r; }
        else if (i + 1 < list.length) { i++; left = w; }
        else if (round < rounds) { round++; i = 0; phase = rr > 0 ? 'rrest' : 'work'; left = rr > 0 ? rr : w; }
        else { stStopTick(); left = 0; paint(); return; }
      } else if (phase === 'rest') {
        if (i + 1 < list.length) { i++; phase = 'work'; left = w; }
        else if (round < rounds) { round++; i = 0; phase = rr > 0 ? 'rrest' : 'work'; left = rr > 0 ? rr : w; }
        else { stStopTick(); left = 0; paint(); return; }
      } else {
        phase = 'work'; i = 0; left = w;
      }
      paint();
    }, 1000);
  }
  function mountStations(root) {
    root.querySelectorAll('[data-ststart]').forEach(function (b) {
      b.addEventListener('click', function () {
        var box = root.querySelector('#st-timer');
        var c = box ? stById(box.getAttribute('data-stid')) : null;
        if (!c) return;
        if (ST2_TICK) { stStopTick(); b.textContent = L('ابدأ', 'Start'); return; }
        b.textContent = L('إيقاف', 'Stop');
        stStartTimer(root, c);
      });
    });
    root.querySelectorAll('[data-streset]').forEach(function (b) {
      b.addEventListener('click', function () {
        stStopTick();
        var box = root.querySelector('#st-timer');
        var c = box ? stById(box.getAttribute('data-stid')) : null;
        if (!c) return;
        var tm = root.querySelector('#st-time'), ph = root.querySelector('#st-phase'),
          nm = root.querySelector('#st-name'), rd = root.querySelector('#st-round'),
          st = root.querySelector('[data-ststart]');
        if (tm) tm.textContent = String(c.work);
        if (ph) ph.textContent = L('جاهز', 'Ready');
        if (nm) nm.textContent = stStationName((c.st || [])[0]);
        if (rd) rd.textContent = L('جولة ', 'Round ') + '1 / ' + c.rounds;
        if (st) st.textContent = L('ابدأ', 'Start');
      });
    });
    root.querySelectorAll('[data-stop]').forEach(function (b) {
      b.addEventListener('click', function () { ST2.open = b.getAttribute('data-stop'); refresh(); });
    });
    root.querySelectorAll('[data-stback]').forEach(function (b) {
      b.addEventListener('click', function () { ST2.open = ''; refresh(); });
    });
  }
  reg('plus-stations', {
    nav: 'training', cta: false, ar: 'محطات وجروب', en: 'Stations',
    render: function (ctx) { C = ctx; loadUser(); return screenStations(); },
    onMount: function (root, ctx) { C = ctx; mountStations(root); }
  });

  /* ============================================================
     اختبارات — كتالوج ADAM+ (adam-plus-tests2.js): 50 اختبار في 9
     فئات (مع «الكل») + بطاريات عسكرية/شرطية. النتايج تقديرية بمعادلات منشورة.
     ============================================================ */
  var TS = { cat: 'all', open: '', val: '', flash: '' };
  function tsD() { return MOD.tests || MODP.tests || null; }
  function tsList() { var d = tsD(); return d ? (d.TESTS || []) : []; }
  function tsTest(k) { return tsList().filter(function (t) { return t.k === k; })[0] || null; }
  function tsCats() { var d = tsD(); return d ? (d.TEST_CATS || []) : [['all', 'الكل', 'All']]; }
  function tsUnitName(u) {
    var m = { rep: ['تكرار', 'reps'], m: ['متر', 'm'], s: ['زمن', 'time'], sec: ['ثانية', 's'], shut: ['مستوى', 'level'], kmh: ['كم/س', 'km/h'], kg: ['كجم', 'kg'], cm: ['سم', 'cm'], x: ['', ''] };
    var x = m[u] || ['', ''];
    return un(x[0], x[1]);
  }
  function tsHist() {
    if (!ST.s) return [];
    if (!Array.isArray(ST.s.tests)) ST.s.tests = [];
    return ST.s.tests;
  }
  function tsVo2Cooper(m) { return Math.max(0, Math.round(((Number(m) - 504.9) / 44.73) * 10) / 10); }
  function tsRating(vo2) {
    var p = (ST.s && ST.s.profile) || {};
    var age = Number(p.age) || 0, sex = p.sex === 'f' ? 'f' : 'm';
    var d = tsD();
    if (!d || !d.VO2_NORMS || !(age >= 20 && age < 80)) return '';
    var row = d.VO2_NORMS[sex][Math.min(5, Math.floor((age - 20) / 10))];
    var lab = d.VO2_LABELS || [];
    var i = 0;
    while (i < row.length && vo2 >= row[i]) i++;
    return lab[i] ? L(lab[i][0], lab[i][1]) : '';
  }
  function screenTests() {
    if (TS.open) return tsDetail(tsTest(TS.open));
    want(['tests']);
    var h = headBack(L('اختبارات', 'Tests'), L('قدراتك باختبارات معروفة، والنتيجة بتتحفظ', 'Known tests, results saved'), '');
    var cats = tsCats(), list = tsList();
    if (!list.length) { h += emptyBox('timer', L('بنحمل الاختبارات...', 'Loading tests...'), ''); return body(h); }
    h += '<div class="v6p-chips wrap" style="margin-bottom:8px">' + cats.map(function (c) {
      return '<button type="button" class="' + (TS.cat === c[0] ? 'on' : '') + '" data-tscat="' + esc(c[0]) + '">' + esc(L(c[1], c[2])) + '</button>';
    }).join('') + '</div>';
    var rows = list.filter(function (t) { return TS.cat === 'all' || t.cat === TS.cat; });
    h += '<div class="v6p-sec-row"><h2><span>' + nb(rows.length) + ' ' + un(stPlural(rows.length, 'اختبار', 'اختبارات'), stPlural(rows.length, 'test', 'tests')) + '</span></h2></div>';
    h += '<div class="v6-list">' + rows.map(function (t) {
      return '<button type="button" class="v6-row" data-tsopen="' + esc(t.k) + '">' +
        '<span class="v6-rt"><b>' + esc(L(t.ar, t.en)) + '</b><small>' + tsUnitName(t.u) + '</small></span>' +
        '<span class="v6-rv">' + ico('chevR') + '</span></button>';
    }).join('') + '</div>';
    var hist = tsHist().slice(0, 5);
    if (hist.length) {
      h += '<div class="v6p-sec-row" style="margin-top:18px"><h2><span>' + L('آخر نتايجك', 'Your last results') + '</span></h2></div>';
      h += '<div class="v6-list">' + hist.map(function (e) {
        var t = tsTest(e.k);
        return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + esc(t ? L(t.ar, t.en) : e.k) + '</b>' +
          '<small>' + esc(e.d || '') + '</small></span><span class="v6-rv">' + nb(e.v) + ' ' + tsUnitName(t ? t.u : 'x') + '</span></div>';
      }).join('') + '</div>';
    }
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function tsDetail(t) {
    if (!t) { TS.open = ''; return screenTests(); }
    var h = headBack(L(t.ar, t.en), L('اختبارات', 'Tests'), '', 'back');
    if (TS.flash) h += '<p class="v6p-hint" style="color:#3ce884">' + esc(TS.flash) + '</p>';
    var desc = L(t.ar2 || '', t.en2 || '');
    if (desc) h += '<div class="v6p-idea" style="margin-top:0"><small>' + L('إيه ده', 'What it is') + '</small><p>' + esc(desc) + '</p></div>';
    h += '<div class="v6p-kv"><div><span>' + L('الوحدة', 'Unit') + '</span><b>' + tsUnitName(t.u) + '</b></div>' +
      '<div><span>' + L('الأفضل', 'Better') + '</span><b>' + (t.hi ? L('أعلى', 'Higher') : L('أقل', 'Lower')) + '</b></div></div>';
    h += '<label class="v6p-field"><span>' + L('نتيجتك', 'Your result') + ' (' + tsUnitName(t.u) + ')</span>' +
      '<input class="v6p-input" data-tsval="1" type="number" inputmode="decimal" min="0" value="' + esc(TS.val) + '"></label>';
    h += '<div style="display:flex;gap:8px;margin:6px 0 4px"><button type="button" class="v6p-btn" data-tssave="1" style="flex:1">' + L('احفظ النتيجة', 'Save the result') + '</button></div>';
    var v = tlNum(TS.val);
    if (isFinite(v) && v > 0 && t.k === 'cooper') {
      var vo2 = tsVo2Cooper(v), rate = tsRating(vo2);
      h += '<div class="v6p-card"><div style="display:flex;justify-content:space-between;align-items:baseline">' +
        '<span>' + L('VO2max التقديري', 'Estimated VO2max') + '</span><b>' + nb(vo2) + un(' مل/كجم/د', ' ml/kg/min') + '</b></div>' +
        (rate ? '<small style="color:var(--v6-mut)">' + L('التصنيف: ', 'Rating: ') + esc(rate) + '</small>' : '') +
        '<p class="v6p-hint">' + L('(المسافة بالمتر − 504.9) ÷ 44.73 — معادلة كوبر.', '(distance m − 504.9) / 44.73 — Cooper formula.') + '</p></div>';
    }
    h += '<p class="v6p-hint" style="margin-top:10px">' + L('النتايج تقديرية بمعادلات منشورة، مش تقييم طبي. لو عندك مرض قلب أو ضغط أو إصابة، استشر دكتورك قبل أي اختبار مجهود أقصى.',
      'Results are estimates from published formulas, not a medical assessment. With a heart, blood-pressure or injury issue, ask your doctor before a maximal-effort test.') + '</p>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function mountTests(root) {
    root.querySelectorAll('[data-tscat]').forEach(function (b) {
      b.addEventListener('click', function () { TS.cat = b.getAttribute('data-tscat'); refresh(); });
    });
    root.querySelectorAll('[data-tsopen]').forEach(function (b) {
      b.addEventListener('click', function () { TS.open = b.getAttribute('data-tsopen'); TS.val = ''; TS.flash = ''; refresh(); });
    });
    root.querySelectorAll('[data-tsback]').forEach(function (b) {
      b.addEventListener('click', function () { TS.open = ''; refresh(); });
    });
    var inp = root.querySelector('[data-tsval]');
    if (inp) {
      inp.addEventListener('input', function () { TS.val = inp.value; });
      inp.addEventListener('change', function () { TS.val = inp.value; refresh(); });
    }
    root.querySelectorAll('[data-tssave]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = tsTest(TS.open); var v = tlNum(TS.val);
        if (!t || !isFinite(v) || v <= 0) { TS.flash = L('اكتب نتيجة صحيحة الأول', 'Enter a valid result first'); refresh(); return; }
        var hist = tsHist();
        hist.unshift({ k: t.k, v: v, d: stamp() });
        if (ST.s) ST.s.tests = hist.slice(0, 80);
        save();
        TS.flash = L('اتحفظت النتيجة', 'Result saved');
        refresh();
      });
    });
  }
  reg('plus-tests', {
    nav: 'progress', cta: false, ar: 'اختبارات', en: 'Tests',
    render: function (ctx) { C = ctx; loadUser(); return screenTests(); },
    onMount: function (root, ctx) { C = ctx; mountTests(root); }
  });

  /* ============================================================
     أغاني — قوايم عامة بلينكات بس (ADAM مش بيخزن أغاني)، من
     adam-plus-music2.js. كل قايمة بتتفتح في المتصفح على سبوتيفاي/يوتيوب.
     ============================================================ */
  var MU = { mood: 'all' };
  function muD() { return MOD.music || MODP.music || null; }
  function muLists() { var d = muD(); return d ? (d.MUSIC_LISTS || []) : []; }
  function muMoods() { var d = muD(); return d ? (d.MUSIC_MOODS || [['all', 'الكل', 'All']]) : [['all', 'الكل', 'All']]; }
  function muHost(url) { return /youtube|youtu\.be/.test(url) ? L('يوتيوب', 'YouTube') : L('سبوتيفاي', 'Spotify'); }
  function screenMusic() {
    want(['music']);
    var h = headBack(L('أغاني', 'Music'), L('قوايم جاهزة لكل تمرين', 'Ready playlists for every workout'), '');
    var lists = muLists(), moods = muMoods();
    if (!lists.length) { h += emptyBox('timer', L('بنحمل القوايم...', 'Loading playlists...'), ''); return body(h); }
    h += '<div class="v6p-chips wrap" style="margin-bottom:8px">' + moods.map(function (m) {
      return '<button type="button" class="' + (MU.mood === m[0] ? 'on' : '') + '" data-mumood="' + esc(m[0]) + '">' + esc(L(m[1], m[2])) + '</button>';
    }).join('') + '</div>';
    var rows = lists.filter(function (x) { return MU.mood === 'all' || x.mood === MU.mood; });
    h += '<div class="v6p-sec-row"><h2><span>' + nb(rows.length) + ' ' + un(stPlural(rows.length, 'قائمة', 'قوائم'), stPlural(rows.length, 'playlist', 'playlists')) + '</span></h2></div>';
    h += '<div class="v6-list">' + rows.map(function (x) {
      return '<button type="button" class="v6-row" data-muopen="' + esc(x.url) + '">' +
        '<span class="v6-rt"><b>' + esc(L(x.ar, x.en)) + '</b><small>' + muHost(x.url) + '</small></span>' +
        '<span class="v6-rv">' + ico('chevR') + '</span></button>';
    }).join('') + '</div>';
    h += '<p class="v6-hint" style="margin-top:12px">' + L('القوايم بتفتح على سبوتيفاي أو يوتيوب. ADAM مش بيخزن أغاني ولا بيعمل حساب عندك.',
      'Playlists open on Spotify or YouTube. ADAM stores no songs and makes no account for you.') + '</p>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function mountMusic(root) {
    root.querySelectorAll('[data-muopen]').forEach(function (b) {
      b.addEventListener('click', function () {
        var u = b.getAttribute('data-muopen') || '';
        if (/^https:\/\//.test(u)) window.open(u, '_blank', 'noopener');
      });
    });
    root.querySelectorAll('[data-mumood]').forEach(function (b) {
      b.addEventListener('click', function () { MU.mood = b.getAttribute('data-mumood'); refresh(); });
    });
  }
  reg('plus-music', {
    nav: 'training', cta: false, ar: 'أغاني', en: 'Music',
    render: function (ctx) { C = ctx; loadUser(); return screenMusic(); },
    onMount: function (root, ctx) { C = ctx; mountMusic(root); }
  });

  reg('plus-food', {
    nav: 'food', cta: false, ar: 'أكلي', en: 'My food',
    render: function (ctx) { C = ctx; loadUser(); return screenFood(); },
    onMount: function (root, ctx) { C = ctx; mountFood(root); }
  });


  /* ============================================================
     تحديات — 30 يوم بهدف يومي متدرّج
     ============================================================ */
  var CH = { open: '' };
  function chList() { return (MOD.pdata2 && MOD.pdata2.CHALLENGES) || []; }
  function chById(id) { return chList().filter(function (c) { return c.id === id; })[0] || null; }
  function chSt(id) { return (ST.s.chals && ST.s.chals[id]) || null; }
  function chDayNo(st) { return Math.max(1, Math.floor(daysBetween(st.start, stamp())) + 1); }
  function chNoRest(c) { return !!(c.noRest || c.stretch || c.routine); }
  function chRest(c, d) { return !chNoRest(c) && d % 7 === 0 && d < 30; }
  function chTarget(c, d) {
    if (chRest(c, d) || c.routine) return 0;
    var raw = c.from + (c.to - c.from) * (d - 1) / 29;
    var st = c.step || 1;
    return Math.min(c.to, Math.max(c.from, Math.round(raw / st) * st));
  }
  function chUnit(c) {
    var u = { sec: ['ثانية', 'sec'], reps: ['تكرار', 'reps'], jumps: ['نطة', 'jumps'], steps: ['خطوة', 'steps'] }[c.unit];
    return u ? L(u[0], u[1]) : '';
  }
  function chStats(c, st) {
    var day = chDayNo(st), last = Math.min(30, day), active = 0, done = 0, streak = 0, broke = false;
    for (var d = 1; d <= 30; d++) { if (chRest(c, d)) continue; active++; if (st.done && st.done[d]) done++; }
    for (var k = last; k >= 1; k--) {
      if (chRest(c, k)) continue;
      if (st.done && st.done[k]) { if (!broke) streak++; } else if (k !== day) broke = true;
    }
    return { day: day, active: active, done: done, pct: Math.round(done / (active || 1) * 100), streak: streak, over: day > 30 };
  }
  function chTile(c) {
    var st = chSt(c.id), s = st ? chStats(c, st) : null;
    return '<button type="button" class="v6p-tile" data-ch="' + esc(c.id) + '" style="--c:#15493a">' +
      '<span class="v6p-tb"><span class="v6p-jic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2 1 2 0-3 1-5 2-8z"/></svg></span>' +
      '<b class="v6p-tt">' + esc(L(c.ar, c.en)) + '</b>' +
      '<small class="v6p-ts">' + esc(pick(c.sub)) + '</small>' +
      '<span class="v6p-meta"><i>' + L('30 يوم', '30 days') + '</i>' +
      (s ? '<i class="hot">' + esc(s.over ? L('خلص', 'Done') : L('اليوم ', 'Day ') + Math.min(30, s.day)) + '</i>' : '') + '</span>' +
      (s ? '<span class="v6p-bar" style="margin-top:10px"><i style="width:' + s.pct + '%"></i></span>' : '') + '</span></button>';
  }

  function screenChal() {
    want(['pdata2']);
    if (!chList().length) return loadingBox(L('بنحمّل التحديات...', 'Loading challenges...'));
    if (CH.open) return chalDetail(chById(CH.open));
    var h = headBack(L('تحديات', 'Challenges'), L('30 يوم، هدف يومي متدرّج', '30 days, a target that climbs'),
      '<span class="v6p-pill"><b>' + chList().length + '</b> ' + L('تحدي', 'challenges') + '</span>');
    h += '<div class="v6p-idea" style="margin-top:0"><small>' + L('الفكرة', 'The idea') + '</small><p>' +
      esc(L('التحدي ليس شعارًا: رقم يومي محسوب يزيد تدريجيًا من أول يوم إلى آخر يوم، ويوم راحة كل 7 أيام. التدرّج في البيانات نفسها، والالتزام يُقاس بالسلسلة لا بالإحساس.',
        'A challenge here is not a slogan: a calculated daily number that climbs from day one to day thirty, with a rest day every seven. The progression lives in the data, and adherence is measured by the streak.')) + '</p></div>';
    var act = chList().filter(function (c) { return chSt(c.id); });
    if (act.length) {
      h += '<div class="v6-sec"><h2>' + L('مفعّل الآن', 'Running now') + '</h2></div>';
      h += act.map(chTile).join('');
    }
    h += '<div class="v6-sec"><h2>' + L('كل التحديات', 'All challenges') + '</h2></div>';
    h += chList().map(chTile).join('');
    return h;
  }

  function chalDetail(c) {
    if (!c) { CH.open = ''; return screenChal(); }
    var st = chSt(c.id), s = st ? chStats(c, st) : null;
    var day = s ? Math.min(30, s.day) : 1;
    var target = chTarget(c, day);
    var doneToday = !!(st && st.done && st.done[day]);
    var h = headBack(L(c.ar, c.en), pick(c.sub), '', 'back');
    h += '<div class="v6p-idea"><small>' + L('الفكرة', 'The idea') + '</small><p>' +
      esc(L('هدف اليوم محسوب من تدرّج التحدي: يبدأ من ' + chTarget(c, 1) + ' ويوصل لـ ' + c.to + ' في اليوم 30، وكل يوم سابع راحة مقصودة.',
        'Today\'s target comes from the challenge\'s own ramp: it starts at ' + chTarget(c, 1) + ' and reaches ' + c.to + ' on day 30, with every seventh day a planned rest.')) + '</p></div>';
    if (!st) {
      h += '<div class="v6p-actions"><button type="button" class="v6p-btn" data-chstart="' + esc(c.id) + '">' + L('ابدأ التحدي اليوم', 'Start today') + '</button></div>';
    } else {
      h += '<div class="v6p-card"><div style="display:flex;justify-content:space-between;align-items:baseline">' +
        '<small style="color:var(--v6-mut);font-size:12px">' + L('اليوم ', 'Day ') + day + L(' من 30', ' of 30') + '</small>' +
        '<small style="color:var(--v6-green);font-size:12px;font-weight:700">' + s.pct + '%</small></div>' +
        '<div class="v6p-big" style="margin:6px 0 2px">' + (target ? target : L('راحة', 'Rest')) + '</div>' +
        '<div style="text-align:center;font-size:12.5px;color:var(--v6-mut)">' + esc(target ? chUnit(c) + ' ' + L('اليوم', 'today') : L('يوم راحة مقصود — المشي الخفيف كافٍ', 'A planned rest day — easy walking is enough')) + '</div>' +
        '<div class="v6p-actions" style="margin:12px 0 0">' +
        (target ? '<button type="button" class="v6p-btn' + (doneToday ? ' ghost' : '') + '" data-chdone="1">' + (doneToday ? L('تمّ ✓ — اضغط للتراجع', 'Done ✓ — tap to undo') : L('أنهيت اليوم', 'Mark today done')) + '</button>' : '') +
        '</div>' +
        '<div class="v6p-kv" style="margin-top:12px"><div><span>' + L('السلسلة', 'Streak') + '</span><b>' + s.streak + '</b></div>' +
        '<div><span>' + L('أيام خلصت', 'Days done') + '</span><b>' + s.done + '/' + s.active + '</b></div>' +
        '<div><span>' + L('البداية', 'Started') + '</span><b style="font-size:13px">' + esc(st.start) + '</b></div></div></div>';
      var grid = '';
      for (var d = 1; d <= 30; d++) {
        var rest = chRest(c, d), ok = st.done && st.done[d], now = d === day;
        grid += '<span class="v6p-cday' + (rest ? ' rest' : '') + (ok ? ' ok' : '') + (now ? ' now' : '') + '">' + d + '</span>';
      }
      h += '<div class="v6-sec"><h2>' + L('خريطة الثلاثين يوم', 'The 30-day map') + '</h2></div><div class="v6p-cgrid">' + grid + '</div>';
      h += '<div class="v6p-actions" style="margin-top:12px"><button type="button" class="v6p-btn ghost sm" data-chshare="1">' + L('اعزم حد معاك', 'Invite someone') + '</button>' +
        '<button type="button" class="v6p-btn danger sm" data-chquit="1">' + L('اترك التحدي', 'Leave') + '</button></div>';
    }
    h += '<div class="v6p-rule"><span>' + esc(L('التدرّج اليومي محسوب من بيانات التحدي، ويوم الراحة كل 7 أيام جزء من التصميم لا كسل.',
      'The daily step is computed from the challenge\'s own data, and the seventh-day rest is part of the design.')) + '</span></div>';
    return h;
  }

  function mountChal(root) {
    root.querySelectorAll('[data-ch]').forEach(function (b) { b.addEventListener('click', function () { CH.open = b.getAttribute('data-ch'); refresh(); }); });
    var st = root.querySelector('[data-chstart]');
    if (st) st.addEventListener('click', function () {
      var id = st.getAttribute('data-chstart');
      ST.s.chals = ST.s.chals || {};
      ST.s.chals[id] = { start: stamp(), done: {} };
      save(); CH.open = id; refresh();
    });
    var dn = root.querySelector('[data-chdone]');
    if (dn) dn.addEventListener('click', function () {
      var c = chById(CH.open); if (!c) return;
      var s2 = ST.s.chals[CH.open]; var day = Math.min(30, chDayNo(s2));
      s2.done = s2.done || {};
      if (s2.done[day]) delete s2.done[day]; else s2.done[day] = 1;
      save(); refresh();
    });
    var sh = root.querySelector('[data-chshare]');
    if (sh) sh.addEventListener('click', function () {
      var c = chById(CH.open); if (!c) return;
      var txt = L('لنبدأ ' + c.ar + ' 30 يوم سوا على ADAM', 'Join me for the ' + c.en + ' 30-day challenge on ADAM');
      try { if (navigator.share) navigator.share({ title: 'ADAM', text: txt }).catch(function () { }); else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { alertBox(L('تم نسخ الدعوة', 'Invite copied')); }); }
      catch (e) { /* المستخدم قفل */ }
    });
    var qt = root.querySelector('[data-chquit]');
    if (qt) qt.addEventListener('click', function () { delete ST.s.chals[CH.open]; save(); CH.open = ''; refresh(); });
    var bk = root.querySelector('[data-v6p-back]');
    if (bk) bk.addEventListener('click', function () { CH.open = ''; refresh(); });
  }
  reg('plus-chal', {
    nav: 'today', cta: false, ar: 'تحديات', en: 'Challenges',
    render: function (ctx) { C = ctx; loadUser(); return screenChal(); },
    onMount: function (root, ctx) { C = ctx; mountChal(root); }
  });


  /* ============================================================
     قائمة الرحلات — ثلاثة اتجاهات بصرية على نفس البيانات
     ============================================================ */
  var JART = {
    run: '<path d="M10 66c14 0 18-16 30-16s14 12 26 12 20-14 30-22" stroke-dasharray="0"/><circle cx="10" cy="66" r="4" fill="currentColor" stroke="none"/><path d="M96 40V18l14 5-14 5"/><path d="M4 74h112" stroke-opacity=".45"/>',
    swim: '<circle cx="76" cy="30" r="7"/><path d="M69 35c-9 5-17 5-25 1"/><path d="M44 36 26 28"/><path d="M10 56c8-6 16 6 24 0s16 6 24 0 16 6 24 0 16 6 24 0"/><path d="M10 70c8-6 16 6 24 0s16 6 24 0 16 6 24 0 16 6 24 0" stroke-opacity=".45"/>',
    pull: '<path d="M16 22h88" stroke-width="3.2"/><path d="M24 22V9M96 22V9"/><circle cx="60" cy="40" r="7"/><path d="M60 47v18"/><path d="M48 25l9 11M72 25l-9 11"/><path d="M60 65l-8 14M60 65l8 14"/>',
    body: '<circle cx="24" cy="36" r="7"/><path d="M31 40h32"/><path d="M31 40v22M39 43v19"/><path d="M63 40l18 11 8 11"/><path d="M8 62h104" stroke-opacity=".45"/>',
    ball: '<circle cx="60" cy="42" r="25"/><path d="M60 30l10 7-4 12H54l-4-12z"/>',
    glove: '<path d="M44 24h24c10 0 16 7 16 16v7c0 10-6 16-16 16H50c-6 0-10-4-10-10V38c0-9 1-14 4-14z"/><path d="M40 40c-8 1-12 6-12 11s4 10 12 10"/><path d="M42 64v9h34v-9"/>',
    bell: '<path d="M46 36h28l7 17c0 10-10 15-21 15s-21-5-21-15z"/><path d="M50 36c0-14 4-20 10-20s10 6 10 20"/>',
    yoga: '<circle cx="60" cy="18" r="7"/><path d="M60 25v16"/><path d="M60 41c-13 4-19 10-19 15h38c0-5-6-11-19-15z"/><path d="M8 74h104" stroke-opacity=".45"/>',
    scale: '<rect x="24" y="34" width="72" height="26" rx="9"/><circle cx="60" cy="22" r="11"/><path d="M60 22l6-6"/><path d="M42 66h36" stroke-opacity=".45"/>',
    bike: '<circle cx="26" cy="58" r="15"/><circle cx="94" cy="58" r="15"/><path d="M26 58l18-26h20l14 26"/><path d="M44 32l-6-10h14"/><path d="M70 32h18"/>',
    muscle: '<path d="M22 42h76" stroke-width="3"/><rect x="10" y="30" width="9" height="24" rx="3"/><rect x="20" y="26" width="9" height="32" rx="3"/><rect x="91" y="26" width="9" height="32" rx="3"/><rect x="101" y="30" width="9" height="24" rx="3"/><path d="M6 74h108" stroke-opacity=".45"/>',
    care: '<path d="M22 62c10 0 14-10 22-10s10 10 20 10 14-12 26-12"/><circle cx="60" cy="40" r="14" stroke-opacity=".5"/><path d="M60 32v16M52 40h16"/>',
    food: '<ellipse cx="60" cy="58" rx="34" ry="11"/><path d="M34 52c4-14 12-22 26-22s22 8 26 22"/><path d="M60 30V16"/><path d="M60 20c8-6 16-6 20-2-6 6-14 8-20 6z"/>',
    path: '<path d="M12 70c8-16 4-26 16-34s18 2 28-8 20-10 30-6"/><circle cx="12" cy="70" r="4" fill="currentColor" stroke="none"/><circle cx="106" cy="22" r="4" fill="currentColor" stroke="none"/>'
  };
  function jArt(kind, cls) {
    return '<svg class="' + cls + '" viewBox="0 0 120 84" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (JART[kind] || JART.path) + '</svg>';
  }
  function lvlName(l) {
    var ar = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' };
    var en = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
    return L(ar[l] || 'كل المستويات', en[l] || 'All levels');
  }
  function jvMode() { var u = window.ADAMV6PLUS_UI || {}; var n = parseInt(u.journeyV || '0', 10); return n >= 1 && n <= 7 ? n : 0; }
  function jPhases(j) { var p = progOf(j); return (p && p.phases ? p.phases.length : 0); }

  /* 1 — الطابع القديم بحجم أكبر: صورة الرحلة هي البطاقة نفسها */
  function jCardBig(j) {
    return '<button type="button" class="v6p-jbig" data-j="' + esc(j.id) + '" style="--c:' + esc(jTint(j)) + '">' +
      jArt(jIconKind(j), 'v6p-jbig-art') +
      '<span class="v6p-jbig-b">' +
        '<b class="v6p-jbig-t">' + esc(pick(j.title)) + '</b>' +
        '<small class="v6p-jbig-s">' + jSub(j) + '</small>' +
        '<span class="v6p-jbig-n"><b>' + nb(j.weeks) + '</b><i>' + L('أسبوع', 'weeks') + '</i>' +
          (j.big ? '<em class="v6p-lat">' + esc(j.big) + '</em>' : '') + '</span>' +
      '</span></button>';
  }

  /* 2 — كارت غني: شريط صورة بتدرّج، أرقام كبيرة، تقدم لو الرحلة شغالة */
  function jCardRich(j, active) {
    var pct = active ? jPct(ST.s.journey, j) : 0;
    var k = jIconKind(j);
    return '<button type="button" class="v6p-jrich" data-j="' + esc(j.id) + '" style="--c:' + esc(jTint(j)) + '">' +
      '<span class="v6p-jrich-band">' + jArt(k, 'v6p-jrich-art') +
        (j.big ? '<span class="v6p-jrich-big"><b class="v6p-lat">' + esc(j.big) + '</b></span>' : '') +
        (active ? '<span class="v6p-jrich-live">' + L('شغالة', 'Active') + '</span>' : '') +
      '</span>' +
      '<span class="v6p-jrich-b">' +
        '<b class="v6p-jrich-t">' + esc(pick(j.title)) + '</b>' +
        '<small class="v6p-jrich-s">' + jSub(j) + '</small>' +
        '<span class="v6p-jrich-stats">' +
          '<span><b>' + nb(j.weeks) + '</b><i>' + L('أسبوع', 'weeks') + '</i></span>' +
          '<span><b>' + nb(jPhases(j)) + '</b><i>' + L('مرحلة', 'phases') + '</i></span>' +
          '<span><b>' + esc(lvlName(j.level)) + '</b><i>' + L('المستوى', 'level') + '</i></span>' +
        '</span>' +
        (active ? '<span class="v6p-jrich-prog"><i style="width:' + pct + '%"></i></span><small class="v6p-jrich-pct">' + nb(pct) + '% ' + L('خلصت', 'done') + '</small>' : '') +
      '</span></button>';
  }

  /* 3 — الاتجاه الأقوى: رحلة شغالة كمسار بيتحرك، والالمتبقي أرفف حسب الهدف */
  function jHeroRoute(active) {
    if (!active) return '';
    var pct = jPct(ST.s.journey, active);
    var w = Math.max(1, Math.min(active.weeks, Math.ceil(pct / 100 * active.weeks)));
    return '<button type="button" class="v6p-jhero" data-j="' + esc(active.id) + '" style="--c:' + esc(jTint(active)) + ';--p:' + pct + '%">' +
      '<span class="v6p-jhero-top"><small>' + L('رحلتك الآن', 'Your journey now') + '</small><span class="v6p-jhero-wk">' + iso(esc(L('الأسبوع ', 'Week ') + w + L(' من ', ' of ') + active.weeks)) + '</span></span>' +
      '<b class="v6p-jhero-t">' + jTitleHTML(active) + '</b>' +
      '<span class="v6p-jhero-track"><span class="v6p-jhero-fill"></span><span class="v6p-jhero-dot"></span></span>' +
      '<span class="v6p-jhero-foot"><span>' + nb(pct) + '% ' + L('خلصت', 'done') + '</span><span>' + jSub(active) + '</span></span>' +
      '</button>';
  }
  function jRail(title, items, active) {
    if (!items.length) return '';
    return '<div class="v6p-jrail"><div class="v6p-jrail-h"><h3>' + esc(title) + '</h3></div>' +
      '<div class="v6p-jrail-list">' + items.map(function (j) { return jRailCard(j, active); }).join('') + '</div></div>';
  }
  function jRailCard(j, active) {
    var k = jIconKind(j);
    return '<button type="button" class="v6p-jrc" data-j="' + esc(j.id) + '" style="--c:' + esc(jTint(j)) + '">' +
      '<span class="v6p-jrc-art">' + jArt(k, 'v6p-jrc-svg') + '</span>' +
      '<span class="v6p-jrc-b"><b>' + esc(pick(j.title)) + '</b><small>' + (j.big ? '<span class="v6p-lat">' + esc(j.big) + '</span> · ' : '') + nb(j.weeks) + ' ' + L('أسبوع', 'weeks') + '</small></span>' +
      (active && active.id === j.id ? '<span class="v6p-jrc-on">' + L('شغالة', 'Active') + '</span>' : '') +
      '</button>';
  }
  function jGroups() {
    return [
      ['dist', L('تحديات مسافة', 'Distance challenges')],
      ['strength', L('قوة وبناء عضل', 'Strength and muscle')],
      ['sport', L('رياضات ولعب', 'Sports')],
      ['rehab', L('تنعميل ورجوع', 'Rehab and return')],
      ['body', L('جسم وصحة', 'Body and health')]
    ];
  }
  /* A · من غير رسم: الرقم هو البطل، وتوهّج خفيف وراه يدّي عمق من غير أي أوبجكت */
  /* وحدة الرقم لما تكون من الرحلة نفسها، عشان الرقم ميقفش عريان */
  var JUNIT = { yoga30: ['يوم', 'days'], pullup8: ['عقلة', 'rep'], strength4: ['أسابيع', 'weeks'] };
  function jNumParts(j) {
    var b = String(j.big || '');
    var m = b.match(/^(\d+(?:\.\d+)?)\s*(k|km|m|kg)$/i);
    if (m) {
      var u = m[2].toLowerCase();
      return { n: m[1], u: u === 'm' ? un('م', 'm') : (u === 'kg' ? un('كجم', 'kg') : un('كم', 'km')) };
    }
    if (/^\d+w$/i.test(b)) return { n: b.replace(/w$/i, ''), u: L('أسبوع', 'weeks') };
    if (/^\d+:\d+$/.test(b)) return { n: b, u: '' };
    if (/^\d+$/.test(b)) {
      var ju = JUNIT[j && j.id];
      return ju ? { n: b, u: L(ju[0], ju[1]) } : { n: b, u: '' };
    }
    return { n: '', u: '', w: b };
  }
  function jNumHTML(q, cls) {
    return q.n
      ? '<span class="' + cls + '"><b>' + esc(q.n) + '</b>' + (q.u ? '<i>' + esc(q.u) + '</i>' : '') + '</span>'
      : '<span class="' + cls + ' word"><b>' + esc(q.w) + '</b></span>';
  }
  function jStatsHTML(j, cls) {
    return '<span class="' + cls + '">' +
      '<span><b>' + nb(j.weeks) + '</b><i>' + L('أسبوع', 'weeks') + '</i></span>' +
      '<span><b>' + nb(jPhases(j)) + '</b><i>' + L('مرحلة', 'phases') + '</i></span>' +
      '<span><b>' + esc(lvlName(j.level)) + '</b><i>' + L('المستوى', 'level') + '</i></span>' +
      '</span>';
  }
  /* أ · الرقم في شريط بلونه، والتوهّج وراه */
  function jCardNum(j) {
    var q = jNumParts(j);
    return '<button type="button" class="v6p-jn" data-j="' + esc(j.id) + '" style="--c:' + esc(jTint(j)) + '">' +
      '<span class="v6p-jn-band"><span class="v6p-jn-glow"></span>' + jNumHTML(q, 'v6p-jn-num') + '</span>' +
      '<span class="v6p-jn-b">' +
        '<b class="v6p-jn-t">' + esc(pick(j.title)) + '</b>' +
        '<small class="v6p-jn-s">' + jSub(j) + '</small>' +
        jStatsHTML(j, 'v6p-jn-stats') +
      '</span></button>';
  }
  /* الاسم المقترح لما الرقم بقى هو البطل: الاسم يقول العميل بيبقى إيه في الآخر */
  var JPROP = {
    r5k: { t: { ar: 'اجري 5 كم من غير توقف', en: 'Run 5K without stopping' } },
    r10k: { t: { ar: 'تخلص سباقك الأول', en: 'Finish your first race' } },
    swim1k: { t: { ar: 'تسبح من غير ما تقف', en: 'Swim without stopping' },
              s: { ar: 'من 200 متر · 6 أسابيع', en: 'From 200 m · 6 weeks' } },
    cycle50: { t: { ar: 'تطلع رحلة طويلة', en: 'Ride a long day' } },
    yoga30: { t: { ar: 'ابدأ اليوجا', en: 'Start yoga' } },
    diet_fasting: { t: { ar: 'صيام متقطع', en: 'Intermittent fasting' } }
  };
  /* رحلة ملهاش رقم بطل: الاسم هو اللي بيشيلها */
  var JNOBIG = { build8: 1, r5k: 1 };
  function jProp(j) { return JPROP[j.id] || null; }
  /* الاسم، وأي رقم مركّب جوّاه معزول LTR عشان ميتقلبش في العربي */
  function jTitleHTML(j) {
    var pr = jProp(j), t = pr ? pick(pr.t) : pick(j.title);
    return esc(t).replace(/([0-9\u0660-\u0669]+)\s*([::])\s*([0-9\u0660-\u0669]+)/g,
      '<bdi dir="ltr">$1$2$3</bdi>');
  }
  /* ب · من غير شريط: الرقم جنب الاسم فوق، والكارت نص وأرقام بس */
  function jCardFlat(j) {
    var q = jNumParts(j), pr = jProp(j);
    var sub = pr && pr.s ? esc(pick(pr.s)) : jSub(j);
    return '<button type="button" class="v6p-jt' + (JNOBIG[j.id] ? ' nobig' : '') + '" data-j="' + esc(j.id) + '">' +
      '<span class="v6p-jt-top">' + (JNOBIG[j.id] ? '' : jNumHTML(q, 'v6p-jt-num')) +
        '<span class="v6p-jt-nm"><b class="v6p-jt-t">' + jTitleHTML(j) + '</b>' +
        '<small class="v6p-jt-s">' + sub + '</small></span>' +
      '</span>' + jStatsHTML(j, 'v6p-jt-stats') + '</button>';
  }
  /* ج · قوس المسافة: عنصر واحد مملوك للتطبيق حوالين الرقم، طوله نسبة من الهدف */
  function jArcVal(j) {
    var b = String(j.big || ''), m = b.match(/^(\d+(?:\.\d+)?)\s*(k|km|m|kg)$/i);
    if (m) {
      var v = parseFloat(m[1]), u = m[2].toLowerCase();
      if (u === 'k' || u === 'km') return { k: 'dist', v: v * 1000 };
      if (u === 'm') return { k: 'dist', v: v };
      return { k: 'weight', v: v };
    }
    if (/^\d+(\.\d+)?$/.test(b)) return { k: 'count', v: parseFloat(b) };
    return { k: 'time', v: Number(j.weeks) || 4 };
  }
  function jArcFrac(j) {
    var a = jArcVal(j), max = a.v || 1;
    jList().forEach(function (x) { var b = jArcVal(x); if (b.k === a.k && b.v > max) max = b.v; });
    var f = Math.max(0, Math.min(1, a.v / max));
    return 0.15 + 0.85 * Math.sqrt(f);
  }
  function jCardArc(j) {
    var q = jNumParts(j), pr = jProp(j);
    var sub = pr && pr.s ? esc(pick(pr.s)) : jSub(j);
    var C = 2 * Math.PI * 47, d = (jArcFrac(j) * C).toFixed(1);
    var hero = JNOBIG[j.id] ? '' :
      '<span class="v6p-jarc">' +
        '<svg viewBox="0 0 108 108" aria-hidden="true">' +
          '<circle class="tr" cx="54" cy="54" r="47"/>' +
          '<circle class="ar" cx="54" cy="54" r="47" stroke-dasharray="' + d + ' ' + C.toFixed(1) + '" transform="rotate(90 54 54)"/>' +
        '</svg>' + jNumHTML(q, 'v6p-jarc-num') + '</span>';
    return '<button type="button" class="v6p-jt' + (JNOBIG[j.id] ? ' nobig' : '') + '" data-j="' + esc(j.id) + '">' +
      '<span class="v6p-jt-top">' + hero +
        '<span class="v6p-jt-nm"><b class="v6p-jt-t">' + jTitleHTML(j) + '</b>' +
        '<small class="v6p-jt-s">' + sub + '</small></span>' +
      '</span>' + jStatsHTML(j, 'v6p-jt-stats') + '</button>';
  }
  function jCmp(list) {
    return '<div class="v6p-cmpwrap">' +
      '<div class="v6p-cmph"><span>' + L('1 — الرقم لوحده', '1 — number alone') + '</span>' +
      '<span>' + L('2 — الرقم والقوس', '2 — number and arc') + '</span></div>' +
      '<div class="v6p-cmp">' +
        list.map(function (j) { return jCardFlat(j) + jCardArc(j); }).join('') +
      '</div></div>';
  }
  function jLbl(ar, en) { return '<div class="v6p-jlbl">' + esc(L(ar, en)) + '</div>'; }
  function jListV5(list, active) {
    var ui = window.ADAMV6PLUS_UI || {}, both = !!ui.both;
    var out = jHeroRoute(active);
    jGroups().forEach(function (g) {
      var items = list.filter(function (j) { return jFam(j) === g[0] && !(active && active.id === j.id); });
      if (!items.length) return;
      out += '<div class="v6p-jrail"><div class="v6p-jrail-h"><h3>' + esc(g[1]) + '</h3></div>' +
        items.map(function (j) {
          if (!both) return jCardFlat(j);
          return jLbl('أ — رقم كبير في شريط', 'A — big number in a band') + jCardNum(j) +
                 jLbl('ب — الرقم جنب الاسم، من غير شريط', 'B — number beside the name, no band') + jCardFlat(j);
        }).join('') + '</div>';
    });
    return out;
  }
  function jListV7(list, active) {
    var out = jHeroRoute(active);
    jGroups().forEach(function (g) {
      var items = list.filter(function (j) { return jFam(j) === g[0] && !(active && active.id === j.id); });
      if (!items.length) return;
      out += '<div class="v6p-jrail"><div class="v6p-jrail-h"><h3>' + esc(g[1]) + '</h3></div>' +
        items.map(function (j) { return jCardArc(j); }).join('') + '</div>';
    });
    return out;
  }
  function jListV4(list, active) {
    var out = jHeroRoute(active);
    jGroups().forEach(function (g) {
      var items = list.filter(function (j) { return jFam(j) === g[0] && !(active && active.id === j.id); });
      if (!items.length) return;
      out += '<div class="v6p-jrail"><div class="v6p-jrail-h"><h3>' + esc(g[1]) + '</h3></div>' +
        items.map(function (j) { return jCardRich(j, null); }).join('') + '</div>';
    });
    return out;
  }
  function jListV3(list, active) {
    var out = jHeroRoute(active);
    jGroups().forEach(function (g) {
      var items = list.filter(function (j) { return jFam(j) === g[0] && !(active && active.id === j.id); });
      if (!items.length) return;
      out += jRail(g[1], items, active);
    });
    return out;
  }


  /* ============================================================
     الشاشة السريعة: الرحلة في 30 ثانية، وكل مرحلة كارت
     ============================================================ */
  var CHANGE = {
    endurance: ['القلب والرئة بيقووا الأول', 'Heart and lungs adapt first'],
    hyper: ['الحجم بيزيد والعضلة بتكبر', 'Volume rises and muscle grows'],
    strength: ['العصب بيتعلم يشيل أثقل', 'The nervous system learns heavier loads'],
    fat: ['الحركة اليومية والسعرات الأول', 'Daily movement and calories first'],
    sport: ['الحركة الخاصة باللعبة', 'The movements your sport demands'],
    mobility: ['المدى الحركي والمفصل', 'Range of motion and the joint'],
    rehab: ['الألم بيقل والحركة بترجع', 'Pain drops and movement returns'],
    nutrition: ['السعرات والبروتين', 'Calories and protein']
  };
  function famKey(j) {
    var g = String(j.goal || ''), id = String(j.id || '');
    if (g === 'rehab' || /^rehab_/.test(id)) return 'rehab';
    if (g === 'diet' || /^diet_/.test(id)) return 'nutrition';
    if (id === 'yoga30') return 'mobility';
    if (id === 'fatloss8') return 'fat';
    if (g === 'run' || id === 'swim1k' || id === 'cycle50') return 'endurance';
    if (id === 'football6' || id === 'boxing6' || id === 'cf6' || id === 'sprint6') return 'sport';
    if (g === 'muscle') return 'hyper';
    return 'strength';
  }
  function oneLine(t, max) {
    var parts = String(t || '').split(/[.؟!]\s*/);
    for (var i = 0; i < parts.length; i++) {
      var s = parts[i].trim();
      if (s && s.length <= (max || 58)) return s;
    }
    var f = (parts[0] || '').trim();
    return f.length > (max || 58) ? f.slice(0, (max || 58) - 1).trim() + '…' : f;
  }
  function strips(load) {
    var raw = String(load || '').replace(/\s*\([^)]*\)/g, '').split('·');
    var out = [];
    raw.forEach(function (seg) {
      seg = seg.trim();
      while (seg.length > 30) {
        var cut = seg.lastIndexOf(' ', 30);
        if (cut < 12) cut = 30;
        out.push(seg.slice(0, cut).trim());
        seg = seg.slice(cut).trim();
      }
      if (seg) out.push(seg);
    });
    return out.filter(function (x) { return x; }).slice(0, 3);
  }
  function thirtyCard(j, p) {
    var ch = CHANGE[famKey(j)] || CHANGE.strength;
    var sess = oneLine(p.sess, 40);
    var out = j.big ? L('تنتهي بـ ', 'Ends at ') + '<span class="v6p-lat">' + esc(j.big) + '</span>' : L('برنامج ', 'Programme ') + nb(j.weeks) + L(' أسبوع', ' weeks');
    out = out.replace(/&lt;/g, '<').replace(/&gt;/g, '>');
    return '<div class="v6p-fast">' +
      '<div class="v6p-fast-h"><small>' + L('الرحلة في 30 ثانية', 'The journey in 30 seconds') + '</small>' +
        '<span class="v6p-fast-wk">' + nb(j.weeks) + ' ' + L('أسبوع', 'weeks') + '</span></div>' +
      '<div class="v6p-fast-row">' +
        '<span class="v6p-fast-chr">' + charSVG('moderate') + '</span>' +
        '<span class="v6p-fast-lines">' +
        '<div class="v6p-fast-l">' + ico('clock') + '<span>' + iso(esc(sess)) + '</span></div>' +
        '<div class="v6p-fast-l">' + ico('heart') + '<span>' + esc(L(ch[0], ch[1])) + '</span></div>' +
        '<div class="v6p-fast-l">' + ico('check') + '<span>' + out + '</span></div>' +
        '</span></div>' +
      '</div>';
  }
  function phaseCard(ph, i, total) {
    var lead = phaseLead(ph);
    var body = String(ph.phys || '').split(/(?<=[.؟!])\s/)[0];
    var st = strips(ph.load);
    return '<div class="v6p-fc">' +
      '<div class="v6p-fc-h"><span class="v6p-fc-n">' + nb(i + 1) + '</span>' +
        '<b>' + esc(ph.n) + '</b><i class="v6p-fc-w">' + wkLbl(ph.r) + '</i>' +
        '<span class="v6p-fc-chr">' + charSVG(['light', 'high', 'moderate', 'max'][i] || 'light') + '</span></div>' +
      (lead ? '<p class="v6p-fc-lead">' + iso(esc(String(lead).split(/(?<=[.؟!])\s/)[0])) + '</p>' : '') +
      '<div class="v6p-fc-strips">' + st.map(function (x, k) {
        return '<span class="v6p-fc-st' + (k === 0 ? ' main' : '') + '">' + iso(esc(oneLine(x, 34))) + '</span>';
      }).join('') + '</div>' +
      (body ? '<div class="v6p-fc-body">' + ico('muscle') + '<span>' + iso(esc(body)) + '</span></div>' : '') +
      '</div>';
  }
  function fastProg(j, p) {
    var h = thirtyCard(j, p);
    h += '<div class="v6p-sec"><h2>' + L('المراحل', 'Phases') + '</h2><span class="v6p-ref" style="cursor:default">ACSM <i class="v6p-yr" data-y="2009"></i></span></div>';
    p.phases.forEach(function (ph, i) { h += phaseCard(ph, i, p.phases.length); });
    h += '<details class="v6p-more"><summary>' + L('من أين هذه الأرقام؟', 'Where do these numbers come from?') + '</summary>' +
      '<div class="v6p-more-b">' +
      '<p class="v6p-more-idea">' + iso(esc(p.idea)) + '</p>' +
      p.rules.map(function (r) {
        var s = SRC[r.s];
        return '<div class="v6p-rule"><span>' + iso(esc(r.t)) + '</span><a href="' + esc(s.u) + '" target="_blank" rel="noopener" class="v6p-ref">' + esc(s.k) + ' <i class="v6p-yr" data-y="' + esc(s.y) + '"></i></a></div>';
      }).join('') +
      '<div class="v6p-src" style="margin-top:6px">' + p.src.map(function (k) {
        var s = SRC[k];
        return '<a href="' + esc(s.u) + '" target="_blank" rel="noopener"><b>' + esc(s.k) + ' <i class="v6p-yr" data-y="' + esc(s.y) + '"></i></b><span>' + esc(s.ar) + '</span><em class="v6p-cite" dir="ltr" data-ref="' + esc(s.ref) + '"></em></a>';
      }).join('') + '</div></div></details>';
    return h;
  }

  var CH = {
    rest: '<g fill="#e2efe9" stroke="#e2efe9" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="18" r="8" stroke="none"/><path d="M52 28 Q60 24 68 28 L66 56 Q60 59 54 56 Z" stroke="none"/><path d="M54 32L47 51" stroke-width="7"/><path d="M66 32L73 51" stroke-width="7"/><path d="M57 56L55 86" stroke-width="8.5"/><path d="M63 56L65 86" stroke-width="8.5"/></g>',
    light: '<g fill="#e2efe9" stroke="#e2efe9" stroke-linecap="round" stroke-linejoin="round"><circle cx="61" cy="18" r="8" stroke="none"/><path d="M52 28 Q60 24 68 28 L66 56 Q60 59 54 56 Z" stroke="none"/><path d="M54 32L49 50" stroke-width="7"/><path d="M66 32L72 47" stroke-width="7"/><path d="M57 56L47 84" stroke-width="8.5"/><path d="M63 56L71 82" stroke-width="8.5"/></g>',
    moderate: '<g fill="#e2efe9" stroke="#e2efe9" stroke-linecap="round" stroke-linejoin="round"><circle cx="63" cy="18" r="8" stroke="none"/><path d="M52 28 Q60 24 68 28 L66 56 Q60 59 54 56 Z" stroke="none"/><path d="M54 32L48 46" stroke-width="7"/><path d="M66 32L74 40" stroke-width="7"/><path d="M57 56L49 68" stroke-width="8.5"/><path d="M49 68L55 84" stroke-width="7.5"/><path d="M63 56L68 68" stroke-width="8.5"/><path d="M68 68L62 82" stroke-width="7.5"/></g>',
    high: '<g fill="#e2efe9" stroke="#e2efe9" stroke-linecap="round" stroke-linejoin="round"><circle cx="66" cy="19" r="8" stroke="none"/><path d="M52 28 Q60 24 68 28 L66 56 Q60 59 54 56 Z" stroke="none"/><path d="M54 32L45 42" stroke-width="7"/><path d="M66 32L76 34" stroke-width="7"/><path d="M57 56L46 66" stroke-width="8.5"/><path d="M46 66L54 80" stroke-width="7.5"/><path d="M63 56L72 62" stroke-width="8.5"/><path d="M72 62L66 80" stroke-width="7.5"/></g>',
    max: '<g fill="#e2efe9" stroke="#e2efe9" stroke-linecap="round" stroke-linejoin="round"><circle cx="69" cy="20" r="8" stroke="none"/><path d="M52 28 Q60 24 68 28 L66 56 Q60 59 54 56 Z" stroke="none"/><path d="M54 32L42 38" stroke-width="7"/><path d="M66 32L79 30" stroke-width="7"/><path d="M57 56L43 62" stroke-width="8.5"/><path d="M43 62L52 78" stroke-width="7.5"/><path d="M63 56L75 56" stroke-width="8.5"/><path d="M75 56L70 78" stroke-width="7.5"/></g>'
  };
  function charSVG(pose, cls) {
    return '<svg class="' + (cls || 'v6p-chr') + '" viewBox="0 0 120 104" aria-hidden="true">' + (CH[pose] || CH.light) + '</svg>';
  }

})();
