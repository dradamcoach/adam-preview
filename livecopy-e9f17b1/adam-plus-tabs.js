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
          ([p.phone ? '<bdi dir="ltr">' + esc(p.phone) + '</bdi>' : '',
            p.age ? nb(p.age) + ' ' + esc(L('سنة', 'y')) : '',
            p.height ? nb(p.height) + ' ' + esc(L('سم', 'cm')) : '',
            p.weight ? nb(p.weight) + ' ' + esc(L('كجم', 'kg')) : ''].filter(Boolean).join(' · ') ||
            esc(L('كمّل بياناتك تحت', 'Fill your details below'))) + '</small>' +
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
      '<label class="v6p-field"><span>' + L('رقم الهاتف (اختياري)', 'Phone (optional)') + '</span><input class="v6p-input" data-me="phone" type="tel" inputmode="tel" dir="ltr" maxlength="20" value="' + esc(p.phone) + '"></label>' +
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
    s = s.replace(/\s*\u00b7\s*/g, '\u060c ').replace(/\s+\.\s*/g, '\u060c ');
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
            phys: L('حجم الضربة في القلب وقيمة VO2max هي ما تتحسّن هنا. الراحة النشطة بين التكرارات جزء من الجرعة، وليست رفاهية.',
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
          { r: r[2], n: L('تحميل زائد وتخفيف', 'Overload then deload'), load: L('أسبوع تحميل: نفس الحجم بـRPE 9 (تكرار احتياطي واحد) · بعدها أسبوع تخفيف: نص الحجم مع RPE 6',
            'Overload week at RPE 9 (1 RIR), then a deload at half the volume and RPE 6'),
            phys: L('التخفيف ليس راحة سلبية: يسمح للالتهاب والجهاز العصبي بالعودة، ويظهر التأقلم بعده.',
              'A deload is not passive rest: it lets inflammation and the nervous system reset, and adaptation shows up after it.') }
        ],
        rules: [
          { t: L('زد الوزن 2–10% عند أداء التكرارات المستهدفة مع تبقّي 1–2 تكرار في جلستين متتاليتين (أقل نسبة للعضلات الصغيرة).', 'Add 2-10% load once you hit the target reps with 1-2 in reserve on two sessions in a row (lower end for small muscles).'), s: 'acsm' },
          { t: L('RPE هنا تعني التكرارات الاحتياطية: RPE 10 = صفر احتياطي، RPE 8 = 2 احتياطي. إذا لم تكن قادرًا على تحديدها، سجّل الوزن والتكرارات وابنِ عليها.', 'RPE here means reps in reserve: RPE 10 = 0 left, RPE 8 = 2 left. If you cannot judge it, log load and reps and progress from those.'), s: 'rir' },
          { t: L('الراحة 1–2 دقيقة كافية للتضخيم، أما 2–3 دقائق فللقوة القصوى. لا تقصّرها لأجل الشعور بالحرق.', 'Rest 1-2 min serves hypertrophy, 2-3 min serves maximal strength. Do not shorten it for the burn.'), s: 'acsm' }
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
        '<small style="display:block;color:var(--v6-green);font-size:12px;margin-top:7px">' + L('خلصت ', 'done ') + jPct(s.journey, active) + '%' + '</small></button>';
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
    nav: 'train', cta: false, ar: 'الرحلات', en: 'Journeys',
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
      '<div class="v6p-rule"><span>' + iso(esc(L('الشدة هنا تعني التكرارات الاحتياطية: 10 من 10 تعني عدم وجود تكرار متبقٍّ، أما 8 من 10 فتعني تبقّي 2.', 'Intensity here means reps in reserve: 10/10 is none left, 8/10 means two left.'))) +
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
        var hasWork = (day.items || []).filter(function (it) { return it.blk || exById(it.id); }).length > 0;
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
          '<div class="v6p-actions" style="margin:10px 0 0">' + (hasWork
            ? '<button type="button" class="v6p-btn sm" data-prun="' + day.wd + '">' + L('ابدأ التمرين', 'Start') + '</button>'
            : '<button type="button" class="v6p-btn sm ghost" disabled>' + L('يوم راحة', 'Rest day') + '</button>') +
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
  /* مسارات صور غير موجودة في المستودع (فارغة بعد رفع الصورتين الناقصتين): يُعرض الصف نصيًّا بلا صورة */
  var NOIMG = {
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
    nav: 'food', cta: false, ar: 'الوصفة', en: 'Recipe',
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
    nav: 'train', cta: false, ar: 'تفاصيل التمرين', en: 'Exercise',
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
    nav: 'train', cta: false, ar: 'إطالة', en: 'Stretching',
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
    nav: 'train', cta: false, ar: 'تأهيلي', en: 'My rehab',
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
    if (TL.sec === 'run') return tlRun();
    if (TL.sec === 'video') return tlVideo();
    if (TL.sec === 'board') return tlBoard();
    var h = headBack(L('أدوات', 'Tools'), L('حاسبات وسجل، على جهازك', 'Calculators and a log, on your device'), '');
    var rows = [
      ['plate', L('حاسبة الأقراص', 'Plate calculator'), L('الأقراص على كل جانب من البار', 'Plates on each side of the bar')],
      ['pace', L('الإيقاع وتوقع المسابقة', 'Pace and race predictor'), L('من وقتك: إيقاعك وتقسيمات كل كيلومتر وتوقع المسافات', 'pace, splits and predicted race times')],
      ['lift', L('سجل الأوزان', 'Lift log'), L('أفضل رقم وأقصى تكرار واحد محسوب', 'best set and estimated 1RM')],
      ['run', L('تتبع الجري', 'Run tracker'), L('المسافة والإيقاع وتقسيمات كل كيلومتر عبر GPS', 'distance, pace and every split by GPS')],
      ['video', L('تحليل الفيديو', 'Video analysis'), L('عرض بطيء وإطار بإطار وخطوط وزوايا ومقارنة', 'slow motion, frame step, lines, angles, compare')],
      ['board', L('لوحة التكتيك', 'Tactics board'), L('ملعب ولاعبين وأسهم، وتصدير صورة', 'pitch, players, arrows, export an image')]
    ];
    h += '<div class="v6-list">' + rows.map(function (r) {
      return '<button type="button" class="v6-row" data-tlgo="' + r[0] + '">' +
        '<span class="v6-rt"><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small></span>' +
        '<span class="v6-rv">' + ico('chevR') + '</span></button>';
    }).join('') + '</div>';
    h += '<div style="height:120px"></div>';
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
      return '<button type="button" data-tlb="' + b + '" class="' + (TL.bar === b ? 'on' : '') + '">' + L('البار ', 'Bar ') + nb(b) + '</button>';
    }).join('') + '</div>';
    h += '<label class="v6p-field"><span>' + L('الوزن الكامل المطلوب', 'Total target weight') + ' (' + TL.unit + ')</span>' +
      '<input class="v6p-input" data-tlt="1" type="number" inputmode="decimal" min="0" step="0.5" value="' + esc(TL.target) + '"></label>';
    var t = tlNum(TL.target), res = isFinite(t) ? tlPlates(t, TL.bar, TL.unit) : null;
    if (res && res.plates.length) {
      h += '<div class="v6p-sec-row"><h2><span>' + L('على كل جانب', 'Each side') + '</span><i class="v6p-cnt">' + nb(res.side) + ' ' + TL.unit + '</i></h2></div>';
      h += '<div class="v6-list">' + res.plates.map(function (p) {
        return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + nb(p[0]) + ' ' + TL.unit + '</b></span>' +
          '<span class="v6-rv">' + nb(p[1]) + L(' أقراص', ' plates') + '</span></div>';
      }).join('') + '</div>';
      var sum = res.plates.reduce(function (a, p) { return a + p[0] * p[1]; }, 0);
      h += '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('مجموع الأقراص على كل جانب', 'Plates per side') + '</b></span>' +
        '<span class="v6-rv">' + nb(Math.round(sum * 100) / 100) + ' ' + TL.unit + '</span></div>';
      h += '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('المطلوب على كل جانب', 'Target per side') + '</b></span>' +
        '<span class="v6-rv">' + nb(res.side) + ' ' + TL.unit + '</span></div>';
      if (res.left > 0) h += '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('المتبقي', 'Left over') + '</b></span>' +
        '<span class="v6-rv">' + nb(res.left) + ' ' + TL.unit + '</span></div>';
    } else if (isFinite(t) && t > 0) {
      h += '<p class="v6-hint" style="margin-top:10px">' + L('الوزن أقل من وزن البار.', 'The weight is under the bar.') + '</p>';
    }
    h += '<div style="height:120px"></div>';
    return body(h);
  }
  function tlPace() {
    var h = tlHead(L('الإيقاع وتوقع المسابقة', 'Pace and race predictor'));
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
      h += '<div class="v6p-sec-row"><h2><span>' + L('كل كيلومتر', 'Splits') + '</span></h2></div>';
      h += '<div class="v6-list">' + [1, 2, 3, 4, 5].filter(function (k) { return k <= d + 0.001; }).map(function (k) {
        return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('الكيلومتر ', 'Km ') + nb(k) + '</b></span>' +
          '<span class="v6-rv">' + nb(tlClock(total / d * k)) + '</span></div>';
      }).join('') + '</div>';
      h += '<div class="v6p-sec-row" style="margin-top:18px"><h2><span>' + L('توقع المسافات', 'Predicted races') + '</span></h2></div>';
      h += '<div class="v6-list">' + TL_RACES.map(function (rc) {
        var tt = total * Math.pow(rc[0] / d, 1.06);
        return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + esc(L(rc[1], rc[2])) + '</b></span>' +
          '<span class="v6-rv">' + nb(tlClock(tt)) + '</span></div>';
      }).join('') + '</div>';
      h += '<p class="v6-hint" style="margin-top:10px">' + L('تقدير بمعادلة Riegel، ويعتمد على تدريب كافٍ للمسافة.', 'Riegel estimate, assumes enough training for the distance.') + '</p>';
    }
    h += '<div style="height:120px"></div>';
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
        L('سجّل أول مجموعة لنحسب أقصى تكرار واحد.', 'Log your first set and we estimate your 1RM.'), '');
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
    h += '<div style="height:120px"></div>';
    return body(h);
  }
  function mountTools(root) {
    mountToolsX(root);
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
  /* ============================================================
     أدوات إضافية: متتبع الجري GPS + تحليل الفيديو + لوحة التكتيك
     نفس وظائف أدوات ADAM+ القديمة (adam-plus-tools.js)، بنفس الواجهة
     الجديدة. كلها على الجهاز، ولا يُرفع أي فيديو إلى أي مكان.
     ============================================================ */
  function tlXCss() {
    if (document.getElementById('v6p-tools-xcss')) return;
    var st = document.createElement('style');
    st.id = 'v6p-tools-xcss';
    st.textContent =
      '.v6p-cv{width:100%;display:block;border-radius:14px;background:#0d1411;touch-action:none}' +
      '.v6p-vp{position:relative;margin:8px 0;border-radius:14px;overflow:hidden;background:#000}' +
      '.v6p-vp video{width:100%;height:auto;display:block}' +
      '.v6p-vp canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}' +
      '.v6p-kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}' +
      '.v6p-kpi div{background:rgba(255,255,255,.05);border-radius:14px;padding:10px 6px;text-align:center}' +
      '.v6p-kpi b{display:block;font-size:20px;font-weight:700;color:#fff;font-variant-numeric:tabular-nums}' +
      '.v6p-kpi small{color:#7d8995;font-size:11.5px}' +
      '.v6p-pick{display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}';
    document.head.appendChild(st);
  }

  /* ---------------- متتبع الجري GPS ---------------- */
  var RU = { st: 'idle', t0: 0, acc: 0, pts: [], dist: 0, splits: [], lastSplitAt: 0, nextKm: 1, watch: null, tick: null, err: '', lock: null };
  function ruRuns() {
    if (!ST.s) return [];
    if (!ST.s.tools) ST.s.tools = { lifts: [] };
    if (!ST.s.tools.runs) ST.s.tools.runs = [];
    return ST.s.tools.runs;
  }
  function ruHav(a, b) {
    var R0 = 6371000, rad = Math.PI / 180;
    var dLa = (b.lat - a.lat) * rad, dLo = (b.lon - a.lon) * rad;
    var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R0 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }
  function ruSec() { return (RU.acc + (RU.st === 'run' ? Date.now() - RU.t0 : 0)) / 1000; }
  function ruPace(sec, km) { return km > 0.01 ? sec / km : 0; }
  function ruPstr(p) { return (p > 0 && p < 3600) ? tlClock(p) : '--:--'; }
  function ruLockOn() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { RU.lock = w; }).catch(function () {}); } catch (e) {} }
  function ruLockOff() { try { if (RU.lock) RU.lock.release(); } catch (e) {} RU.lock = null; }
  function ruStopWatch() {
    if (RU.watch != null && navigator.geolocation) { try { navigator.geolocation.clearWatch(RU.watch); } catch (e) {} }
    RU.watch = null;
    if (RU.tick) { clearInterval(RU.tick); RU.tick = null; }
  }
  function ruOnPos(pos) {
    if (RU.st !== 'run') return;
    var q = pos.coords;
    if (!q || q.accuracy > 30) return;
    var pt = { lat: q.latitude, lon: q.longitude, t: pos.timestamp };
    var last = RU.pts[RU.pts.length - 1];
    if (last) {
      var d = ruHav(last, pt), dt = (pt.t - last.t) / 1000;
      if (d < 4) return;
      if (dt > 0 && d / dt > 12) return;
      RU.dist += d;
    }
    RU.pts.push(pt);
    while (RU.dist / 1000 >= RU.nextKm) {
      var now = ruSec(), sp = now - RU.lastSplitAt;
      RU.lastSplitAt = now;
      RU.splits.push(sp);
      RU.nextKm++;
    }
  }
  function ruOnErr(e) {
    RU.err = (e && e.code === 1) ? L('يجب السماح بالموقع من إعدادات المتصفح.', 'Allow location access in the browser settings.')
      : L('تعذّر قراءة الموقع. اخرج إلى مكان مفتوح وحاول مرة أخرى.', 'Cannot read the location. Go outdoors and try again.');
    RU.st = 'idle'; ruStopWatch(); ruLockOff(); refresh();
  }
  function ruStart() {
    if (!navigator.geolocation) { RU.err = L('المتصفح لا يدعم تحديد الموقع.', 'This browser has no location support.'); refresh(); return; }
    RU.err = ''; RU.st = 'run'; RU.t0 = Date.now(); RU.acc = 0; RU.pts = []; RU.dist = 0; RU.splits = []; RU.lastSplitAt = 0; RU.nextKm = 1;
    RU.watch = navigator.geolocation.watchPosition(ruOnPos, ruOnErr, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
    ruLockOn();
    RU.tick = setInterval(ruPaint, 1000);
    refresh();
  }
  function ruPause() {
    if (RU.st === 'run') { RU.acc += Date.now() - RU.t0; RU.st = 'pause'; }
    else if (RU.st === 'pause') { RU.t0 = Date.now(); RU.st = 'run'; }
    refresh();
  }
  function ruFinish() {
    var sec = ruSec(), km = RU.dist / 1000, pts = RU.pts;
    ruStopWatch(); ruLockOff(); RU.st = 'idle';
    if (km >= 0.05) {
      var step = Math.max(1, Math.ceil(pts.length / 120)), route = [], i;
      for (i = 0; i < pts.length; i += step) route.push([Math.round(pts[i].lat * 1e5) / 1e5, Math.round(pts[i].lon * 1e5) / 1e5]);
      var runs = ruRuns();
      runs.unshift({ d: stamp(), km: Math.round(km * 100) / 100, sec: Math.round(sec), sp: RU.splits.map(function (x) { return Math.round(x); }), rt: route });
      ST.s.tools.runs = runs.slice(0, 30);
      ST.s.tools.runs.forEach(function (x, k) { if (k >= 10) delete x.rt; });
      save();
    }
    RU.pts = []; RU.dist = 0; RU.splits = [];
    refresh();
  }
  function ruRouteSvg(route, w, h) {
    if (!route || route.length < 2) return '';
    var la = [], lo = [], i;
    for (i = 0; i < route.length; i++) { la.push(route[i][0]); lo.push(route[i][1]); }
    var mnA = Math.min.apply(null, la), mxA = Math.max.apply(null, la), mnO = Math.min.apply(null, lo), mxO = Math.max.apply(null, lo);
    var k = Math.cos(((mnA + mxA) / 2) * Math.PI / 180);
    var sx = (mxO - mnO) * k || 1e-6, sy = (mxA - mnA) || 1e-6, pad = 30;
    var sc = Math.min((w - pad * 2) / sx, (h - pad * 2) / sy);
    var ox = (w - sx * sc) / 2, oy = (h - sy * sc) / 2, pt = [];
    for (i = 0; i < route.length; i++) pt.push((ox + (route[i][1] - mnO) * k * sc).toFixed(1) + ',' + (oy + (mxA - route[i][0]) * sc).toFixed(1));
    var a0 = pt[0].split(','), a1 = pt[pt.length - 1].split(','), j, g = '';
    /* شبكة داكنة صريحة: الإطار رسم تخطيطي للمسار، ولا يدّعي أنه خريطة */
    for (j = 1; j < 8; j++) {
      var gx = (w * j / 8).toFixed(1), gy = (h * j / 8).toFixed(1);
      g += '<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="' + h + '"/>' + '<line x1="0" y1="' + gy + '" x2="' + w + '" y2="' + gy + '"/>';
    }
    /* مقياس مستدير: أطول مسافة تتركب في 56 إلى 130 بكسل */
    var mpp = 111320 / sc, cd = [50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 20000], sm = cd[0], sp = 56;
    for (j = 0; j < cd.length; j++) {
      var px = cd[j] / mpp;
      sm = cd[j]; sp = px;
      if (px >= 56 && px <= 130) break;
      if (px > 130) { sm = j ? cd[j - 1] : cd[0]; sp = j ? cd[j - 1] / mpp : px; break; }
    }
    var sTxt = sm >= 1000 ? nb((sm / 1000).toFixed(sm % 1000 ? 1 : 0)) + ' ' + un('كم', 'km') : nb(sm) + ' ' + un('م', 'm');
    return '<div class="v6p-map"><svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' +
      '<g stroke="rgba(140,180,200,.11)" stroke-width="1">' + g + '</g>' +
      '<polyline points="' + pt.join(' ') + '" fill="none" stroke="#3ce884" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<circle cx="' + a0[0] + '" cy="' + a0[1] + '" r="4.5" fill="#0b1210" stroke="#ffffff" stroke-width="2.5"/>' +
      '<circle cx="' + a1[0] + '" cy="' + a1[1] + '" r="4.5" fill="#e5484d"/>' +
      '</svg><span class="v6p-map-tag">' + L('رسم تخطيطي للمسار', 'Route sketch') + '</span>' +
      '<span class="v6p-map-sc"><i style="width:' + Math.round(sp) + 'px"></i><b>' + sTxt + '</b></span></div>';
  }
  function ruPaint() {
    var o = document.getElementById('ru-live');
    if (!o) return;
    var sec = ruSec(), km = RU.dist / 1000, cur = 0, n = RU.pts.length;
    if (n > 3) {
      var j = n - 1;
      while (j > 0 && (RU.pts[n - 1].t - RU.pts[j].t) < 30000) j--;
      var dd = ruHav(RU.pts[j], RU.pts[n - 1]), tt = (RU.pts[n - 1].t - RU.pts[j].t) / 1000;
      if (dd > 10 && tt > 5) cur = tt / (dd / 1000);
    }
    var h = '<div class="v6p-kpi"><div><b>' + nb(km.toFixed(2)) + '</b><small>' + L('كم', 'km') + '</small></div>' +
      '<div><b>' + nb(tlClock(sec)) + '</b><small>' + L('الوقت', 'Time') + '</small></div>' +
      '<div><b>' + nb(ruPstr(ruPace(sec, km))) + '</b><small>' + L('الإيقاع /كم', 'Pace /km') + '</small></div></div>';
    if (cur) h += '<p class="v6p-hint" style="text-align:center">' + L('الإيقاع الآن: ', 'Current pace: ') + nb(ruPstr(cur)) + ' /km</p>';
    if (RU.splits.length) {
      h += '<div class="v6-list">' + RU.splits.map(function (x, i) {
        return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + L('الكيلومتر ', 'Km ') + nb(i + 1) + '</b></span><span class="v6-rv">' + nb(tlClock(x)) + '</span></div>';
      }).join('') + '</div>';
    }
    if (RU.pts.length > 1) {
      h += '<div style="margin-top:10px">' + ruRouteSvg(RU.pts.map(function (q) { return [q.lat, q.lon]; }), 320, 200) + '</div>';
    }
    o.innerHTML = h;
  }
  function tlRun() {
    var runs = ruRuns();
    var h = tlHead(L('تتبع الجري', 'Run tracker'));
    if (RU.err) h += '<p class="v6p-hint" style="color:#e5484d">' + esc(RU.err) + '</p>';
    if (RU.st === 'idle') {
      h += '<div class="v6p-card"><p style="margin:0 0 8px">' + L('يعمل GPS ما دامت الشاشة مفتوحة، وهذا قيد المتصفح. اترك الصفحة مفتوحة أثناء الجري.',
        'GPS works while the screen is on, a browser limit. Keep the page open while you run.') + '</p>' +
        '<p class="v6p-hint" style="margin:0">' + L('يُحسب موقعك على جهازك، ويُحفظ المسار في حسابك فقط.',
        'Your location is computed on your device, and the route is saved only to your account.') + '</p></div>';
      h += '<div class="v6p-actions"><button type="button" class="v6p-btn" data-rustart="1">' + L('ابدأ الجري', 'Start run') + '</button></div>';
    } else {
      h += '<div class="v6p-card" id="ru-live"></div>';
      h += '<div class="v6p-actions"><button type="button" class="v6p-btn ghost" data-rupause="1">' +
        (RU.st === 'run' ? L('إيقاف مؤقت', 'Pause') : L('متابعة', 'Resume')) + '</button>' +
        '<button type="button" class="v6p-btn" data-rufinish="1">' + L('إنهاء وحفظ', 'Finish and save') + '</button></div>';
    }
    if (runs.length) {
      h += '<div class="v6p-sec-row"><h2><span>' + L('سجل الجري', 'My runs') + '</span><i class="v6p-cntchip">' + L(nb(runs.length) + ' ' + stPlural(runs.length, 'جولة', 'جولات'), runs.length + (runs.length === 1 ? ' run' : ' runs')) + '</i></h2></div>';
      h += '<div class="v6-list">' + runs.slice(0, 8).map(function (x, i) {
        return '<div class="v6-row" style="cursor:default;flex-direction:column;align-items:stretch">' +
          '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px">' +
          '<span class="v6-rt"><b>' + esc(x.d) + '</b><small><bdi dir="ltr">' + x.km + ' km · ' + tlClock(x.sec) + ' · ' + ruPstr(ruPace(x.sec, x.km)) + ' /km</bdi></small></span>' +
          '<button type="button" class="v6p-btn ghost" data-rudel="' + i + '" style="width:auto;padding:6px 12px;font-size:12.5px;flex:0 0 auto">' + L('حذف', 'Delete') + '</button></div>' +
          (x.rt ? '<div style="margin-top:8px">' + ruRouteSvg(x.rt, 320, 160) + '</div>' : '') + '</div>';
      }).join('') + '</div>';
    } else if (RU.st === 'idle') {
      h += emptyBox('run', L('لا توجد جولات جري مسجّلة', 'No runs yet'), L('عند أول جري تُسجَّل هنا المسافة والإيقاع وتقسيمات كل كيلومتر.', 'Your distance, pace and splits land here after your first run.'), '');
    }
    h += '<div style="height:120px"></div>';
    return body(h);
  }

  /* ---------------- تحليل الفيديو ---------------- */
  var VD = { panes: [], fps: 30, pin: false, tool: 'none' };
  function vdClean() {
    VD.panes.forEach(function (pn) { try { if (pn.url) URL.revokeObjectURL(pn.url); } catch (e) {} });
    VD.panes = [];
  }
  function vdAng(a, b, c2) {
    var v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c2[0] - b[0], c2[1] - b[1]];
    var m = Math.sqrt(v1[0] * v1[0] + v1[1] * v1[1]) * Math.sqrt(v2[0] * v2[0] + v2[1] * v2[1]);
    if (!m) return 0;
    return Math.round(Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / m))) * 180 / Math.PI * 10) / 10;
  }
  function vdDraw(pn) {
    var cv = pn.cv, v = pn.v;
    if (!cv || !v) return;
    var w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    var dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    var t = v.currentTime;
    var P2 = function (q) { return [q[0] * w, q[1] * h]; };
    var shown = pn.shapes.filter(function (s) { return !s.pin || Math.abs(s.t - t) < 0.04; });
    var cur = pn.draft ? shown.concat([pn.draft]) : shown;
    g.lineWidth = 2.5; g.font = '600 15px system-ui,Arial'; g.lineCap = 'round';
    cur.forEach(function (s) {
      g.strokeStyle = '#3ce884'; g.fillStyle = '#3ce884';
      if (s.k === 'line' && s.p.length >= 2) {
        var a = P2(s.p[0]), b = P2(s.p[1]);
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
        g.fillRect(a[0] - 3, a[1] - 3, 6, 6); g.fillRect(b[0] - 3, b[1] - 3, 6, 6);
        g.fillStyle = '#fff';
        var dg = Math.abs(Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI));
        g.fillText(String(dg > 90 ? 180 - dg : dg) + '° ' + L('عن الأفقي', 'from horizontal'), (a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 - 6);
      }
      if (s.k === 'angle') {
        var pts = s.p.map(P2);
        g.beginPath();
        pts.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
        g.stroke();
        pts.forEach(function (q) { g.fillRect(q[0] - 3, q[1] - 3, 6, 6); });
        if (pts.length === 3) { g.fillStyle = '#fff'; g.fillText(String(vdAng(pts[0], pts[1], pts[2])) + '°', pts[1][0] + 10, pts[1][1] - 10); }
      }
    });
  }
  function vdStep(pn, dir) {
    if (!pn.v || !pn.v.duration) return;
    pn.v.pause();
    pn.v.currentTime = Math.max(0, Math.min(pn.v.duration, pn.v.currentTime + dir / VD.fps));
  }
  function tlVideo() {
    tlXCss();
    if (!VD.panes.length) VD.panes = [{ id: 0, shapes: [] }];
    var h = tlHead(L('تحليل الفيديو', 'Video analysis'));
    h += '<p class="v6p-hint" style="margin-top:0">' + L('اختر فيديو من جهازك. يُفتح هنا فقط ولا يُرفع إلى أي مكان.',
      'Pick a video from your device. It opens here only and is never uploaded.') + '</p>';
    h += '<div class="v6p-chips">' + [['none', L('تشغيل', 'Play')], ['line', L('خط', 'Line')], ['angle', L('زاوية (3 نقط)', 'Angle (3 points)')]].map(function (t) {
      return '<button type="button" data-vt="' + t[0] + '" class="' + (VD.tool === t[0] ? 'on' : '') + '">' + esc(t[1]) + '</button>';
    }).join('') + '</div>';
    h += '<div class="v6p-chips">' + [24, 30, 60].map(function (f) {
      return '<button type="button" data-vfps="' + f + '" class="' + (VD.fps === f ? 'on' : '') + '"><bdi dir="ltr">' + nb(f) + ' fps</bdi></button>';
    }).join('') + '<button type="button" data-vpin="1" class="' + (VD.pin ? 'on' : '') + '">' + L('الرسم على هذه اللقطة فقط', 'This frame only') + '</button></div>';
    h += '<div id="vd-panes"></div>';
    h += '<div class="v6p-card"><div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="v6p-btn" data-vplay="1" style="flex:1;min-width:130px">' + L('تشغيل / إيقاف الكل', 'Play / pause all') + '</button>' +
      '<button type="button" class="v6p-btn ghost" data-vstep="-1">' + L('إطار للخلف', 'Frame back') + '</button>' +
      '<button type="button" class="v6p-btn ghost" data-vstep="1">' + L('إطار للأمام', 'Frame forward') + '</button></div>' +
      '<div class="v6p-chips" style="margin-top:8px">' + [0.1, 0.25, 0.5, 1].map(function (s) {
        return '<button type="button" data-vsp="' + s + '"><bdi dir="ltr">' + nb(s) + '×</bdi></button>';
      }).join('') + '</div>' +
      '<input type="range" id="vd-seek" min="0" max="1000" value="0" aria-label="' + L('تقديم وتأخير', 'Seek') + '" style="width:100%"></div>';
    h += '<div class="v6p-actions"><button type="button" class="v6p-btn ghost" data-vadd="1">' +
      (VD.panes.length < 2 ? L('+ فيديو ثانٍ للمقارنة', '+ Second video to compare') : L('إزالة الفيديو الثاني', 'Remove second video')) + '</button>' +
      '<button type="button" class="v6p-btn ghost" data-vclr="1">' + L('مسح الرسم', 'Clear drawings') + '</button>' +
      '<button type="button" class="v6p-btn" data-vsnap="1">' + L('حفظ لقطة', 'Save snapshot') + '</button></div>';
    h += '<div style="height:120px"></div>';
    var wrap = body(h);
    return wrap;
  }
  function vdMount(root) {
    var box = root.querySelector('#vd-panes');
    if (!box) return;
    VD.panes.forEach(function (pn, idx) {
      var card = document.createElement('div');
      card.className = 'v6p-card';
      card.style.padding = '8px';
      card.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">' +
        '<b style="color:#fff">' + (VD.panes.length > 1 ? (idx ? 'B' : 'A') : L('الفيديو', 'Video')) + '</b>' +
        '<label class="v6p-btn ghost v6p-pick" style="margin:0;flex:0 0 auto;padding:8px 14px;font-size:13px">' + L('اختر فيديو', 'Choose video') + '<input type="file" accept="video/*" hidden></label></div>' +
        '<div class="v6p-vp"' + (pn.url ? '' : ' style="min-height:120px"') + '></div>';
      box.appendChild(card);
      var vp = card.querySelector('.v6p-vp'), fi = card.querySelector('input');
      if (pn.url) {
        var v = document.createElement('video');
        v.src = pn.url; v.playsInline = true; v.muted = true; v.preload = 'auto';
        v.setAttribute('playsinline', '');
        var cv = document.createElement('canvas');
        vp.appendChild(v); vp.appendChild(cv);
        pn.v = v; pn.cv = cv;
        if (pn.time) v.addEventListener('loadedmetadata', function () { v.currentTime = pn.time; }, { once: true });
        ['timeupdate', 'seeked', 'loadedmetadata', 'play', 'pause'].forEach(function (ev) {
          v.addEventListener(ev, function () {
            pn.time = v.currentTime;
            vdDraw(pn);
            var r = root.querySelector('#vd-seek');
            if (r && idx === 0 && v.duration) r.value = Math.round(v.currentTime / v.duration * 1000);
          });
        });
        try { new ResizeObserver(function () { vdDraw(pn); }).observe(vp); } catch (e) {}
        cv.style.pointerEvents = VD.tool === 'none' ? 'none' : 'auto';
        (function (pane, canvas, video) {
          var pos = function (e) {
            var r = canvas.getBoundingClientRect();
            return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))];
          };
          canvas.addEventListener('pointerdown', function (e) {
            if (VD.tool === 'none') return;
            e.preventDefault(); video.pause();
            var q = pos(e);
            if (VD.tool === 'line') {
              pane.draft = { k: 'line', p: [q, q], t: video.currentTime, pin: VD.pin };
              try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
            } else {
              if (!pane.draft || pane.draft.k !== 'angle') pane.draft = { k: 'angle', p: [], t: video.currentTime, pin: VD.pin };
              pane.draft.p.push(q);
              if (pane.draft.p.length === 3) { pane.shapes.push(pane.draft); pane.draft = null; }
            }
            vdDraw(pane);
          });
          canvas.addEventListener('pointermove', function (e) {
            if (pane.draft && pane.draft.k === 'line' && e.buttons) { pane.draft.p[1] = pos(e); vdDraw(pane); }
          });
          canvas.addEventListener('pointerup', function () {
            if (pane.draft && pane.draft.k === 'line') {
              var d = pane.draft.p;
              if (Math.sqrt((d[1][0] - d[0][0]) * (d[1][0] - d[0][0]) + (d[1][1] - d[0][1]) * (d[1][1] - d[0][1])) > 0.01) pane.shapes.push(pane.draft);
              pane.draft = null;
              vdDraw(pane);
            }
          });
        })(pn, cv, v);
      }
      fi.addEventListener('change', function () {
        var f = fi.files && fi.files[0];
        if (!f) return;
        if (pn.url) { try { URL.revokeObjectURL(pn.url); } catch (e) {} }
        pn.url = URL.createObjectURL(f); pn.shapes = []; pn.draft = null; pn.time = 0;
        refresh();
      });
    });
    var all = function (fn) { VD.panes.forEach(function (pn) { if (pn.v) fn(pn); }); };
    root.querySelectorAll('[data-vt]').forEach(function (b) {
      b.addEventListener('click', function () { VD.tool = b.getAttribute('data-vt'); VD.panes.forEach(function (pn) { pn.draft = null; }); refresh(); });
    });
    root.querySelectorAll('[data-vfps]').forEach(function (b) {
      b.addEventListener('click', function () { VD.fps = Number(b.getAttribute('data-vfps')); refresh(); });
    });
    var pin = root.querySelector('[data-vpin]');
    if (pin) pin.addEventListener('click', function () { VD.pin = !VD.pin; refresh(); });
    var pl = root.querySelector('[data-vplay]');
    if (pl) pl.addEventListener('click', function () {
      var playing = false;
      VD.panes.forEach(function (pn) { if (pn.v && !pn.v.paused) playing = true; });
      all(function (pn) { if (playing) pn.v.pause(); else { try { pn.v.play(); } catch (e) {} } });
    });
    root.querySelectorAll('[data-vstep]').forEach(function (b) {
      b.addEventListener('click', function () { var d = Number(b.getAttribute('data-vstep')); all(function (pn) { vdStep(pn, d); }); });
    });
    root.querySelectorAll('[data-vsp]').forEach(function (b) {
      b.addEventListener('click', function () { var s = Number(b.getAttribute('data-vsp')); all(function (pn) { pn.v.playbackRate = s; }); });
    });
    var seek = root.querySelector('#vd-seek');
    if (seek) seek.addEventListener('input', function () {
      all(function (pn) { if (pn.v.duration) { pn.v.pause(); pn.v.currentTime = Number(seek.value) / 1000 * pn.v.duration; } });
    });
    var add = root.querySelector('[data-vadd]');
    if (add) add.addEventListener('click', function () {
      if (VD.panes.length < 2) VD.panes.push({ id: 1, shapes: [] });
      else { var x = VD.panes.pop(); if (x && x.url) { try { URL.revokeObjectURL(x.url); } catch (e) {} } }
      refresh();
    });
    var clr = root.querySelector('[data-vclr]');
    if (clr) clr.addEventListener('click', function () { VD.panes.forEach(function (pn) { pn.shapes = []; pn.draft = null; vdDraw(pn); }); });
    var sn = root.querySelector('[data-vsnap]');
    if (sn) sn.addEventListener('click', function () {
      var loaded = VD.panes.filter(function (pn) { return pn.v && pn.v.videoWidth; });
      if (!loaded.length) return;
      var W = loaded[0].v.videoWidth, H = loaded[0].v.videoHeight;
      var out = document.createElement('canvas');
      out.width = W * loaded.length; out.height = H;
      var g = out.getContext('2d');
      loaded.forEach(function (pn, i) {
        g.drawImage(pn.v, i * W, 0, W, H);
        if (pn.cv && pn.cv.width) g.drawImage(pn.cv, 0, 0, pn.cv.width, pn.cv.height, i * W, 0, W, H);
      });
      out.toBlob(function (blob) {
        if (!blob) return;
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'adam-frame.png';
        document.body.appendChild(a); a.click(); a.remove();
      }, 'image/png');
    });
  }

  /* ---------------- لوحة التكتيك ---------------- */
  var BD = { type: 'pitch', items: [], arrows: [], tool: 'move', drag: null, draft: null, hist: [], name: '', cv: null };
  var BD_FORM = {
    '4-4-2': [[0.5, 0.93, 'gk'], [0.15, 0.78], [0.38, 0.78], [0.62, 0.78], [0.85, 0.78], [0.15, 0.58], [0.38, 0.58], [0.62, 0.58], [0.85, 0.58], [0.38, 0.38], [0.62, 0.38]],
    '4-3-3': [[0.5, 0.93, 'gk'], [0.15, 0.78], [0.38, 0.78], [0.62, 0.78], [0.85, 0.78], [0.27, 0.58], [0.5, 0.58], [0.73, 0.58], [0.2, 0.36], [0.5, 0.34], [0.8, 0.36]],
    '3-5-2': [[0.5, 0.93, 'gk'], [0.25, 0.78], [0.5, 0.78], [0.75, 0.78], [0.1, 0.58], [0.3, 0.58], [0.5, 0.58], [0.7, 0.58], [0.9, 0.58], [0.38, 0.38], [0.62, 0.38]]
  };
  var BD_COL = { a: '#3b82f6', b: '#e5484d', gk: '#f5c542', cone: '#ff8a3d', ball: '#ffffff' };
  function bdBoards() {
    if (!ST.s) return [];
    if (!ST.s.tools) ST.s.tools = { lifts: [] };
    if (!ST.s.tools.boards) ST.s.tools.boards = [];
    return ST.s.tools.boards;
  }
  function bdSnap() { BD.hist.push(JSON.stringify({ i: BD.items, a: BD.arrows })); if (BD.hist.length > 30) BD.hist.shift(); }
  function bdDraw() {
    var cv = BD.cv;
    if (!cv) return;
    var w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    var dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#2e7d4f'; g.fillRect(0, 0, w, h);
    var i;
    for (i = 0; i < 8; i++) { if (i % 2) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, i * h / 8, w, h / 8); } }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2;
    if (BD.type === 'pitch') {
      var m = w * 0.04, x0 = m, y0 = m, x1 = w - m, y1 = h - m, pw = x1 - x0, ph = y1 - y0;
      g.strokeRect(x0, y0, pw, ph);
      g.beginPath(); g.moveTo(x0, h / 2); g.lineTo(x1, h / 2); g.stroke();
      g.beginPath(); g.arc(w / 2, h / 2, pw * 0.14, 0, Math.PI * 2); g.stroke();
      var bw = pw * 0.6, bh = ph * 0.16, sw = pw * 0.27, sh = ph * 0.06;
      g.strokeRect(w / 2 - bw / 2, y0, bw, bh); g.strokeRect(w / 2 - bw / 2, y1 - bh, bw, bh);
      g.strokeRect(w / 2 - sw / 2, y0, sw, sh); g.strokeRect(w / 2 - sw / 2, y1 - sh, sw, sh);
    } else {
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1;
      for (i = 1; i < 10; i++) { g.beginPath(); g.moveTo(i * w / 10, 0); g.lineTo(i * w / 10, h); g.stroke(); }
      for (i = 1; i < 14; i++) { g.beginPath(); g.moveTo(0, i * h / 14.5); g.lineTo(w, i * h / 14.5); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.strokeRect(2, 2, w - 4, h - 4);
    }
    var arrows = (BD.draft && BD.draft.k === 'arrow') ? BD.arrows.concat([BD.draft]) : BD.arrows;
    arrows.forEach(function (a) {
      var ax = a.x1 * w, ay = a.y1 * h, bx = a.x2 * w, by = a.y2 * h;
      var dx = bx - ax, dy = by - ay, L2 = Math.sqrt(dx * dx + dy * dy);
      if (L2 < 3) return;
      g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 3;
      g.setLineDash(a.dash ? [8, 6] : []);
      var ux = dx / L2, uy = dy / L2;
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx - ux * 8, by - uy * 8); g.stroke();
      g.setLineDash([]);
      g.beginPath(); g.moveTo(bx, by);
      g.lineTo(bx - ux * 14 - uy * 7, by - uy * 14 + ux * 7);
      g.lineTo(bx - ux * 14 + uy * 7, by - uy * 14 - ux * 7);
      g.closePath(); g.fill();
    });
    var R0 = Math.max(11, w * 0.035);
    BD.items.forEach(function (it) {
      var x = it.x * w, y = it.y * h;
      g.fillStyle = BD_COL[it.t] || '#fff'; g.strokeStyle = '#0b1210'; g.lineWidth = 2;
      if (it.t === 'cone') {
        g.beginPath(); g.moveTo(x, y - R0 * 0.8); g.lineTo(x + R0 * 0.8, y + R0 * 0.7); g.lineTo(x - R0 * 0.8, y + R0 * 0.7);
        g.closePath(); g.fill(); g.stroke();
      } else if (it.t === 'ball') {
        g.beginPath(); g.arc(x, y, R0 * 0.55, 0, Math.PI * 2); g.fill(); g.stroke();
      } else {
        g.beginPath(); g.arc(x, y, R0, 0, Math.PI * 2); g.fill(); g.stroke();
        if (it.n != null) {
          g.fillStyle = it.t === 'gk' ? '#1a1a1a' : '#fff';
          g.font = '700 ' + Math.round(R0 * 0.95) + 'px system-ui,Arial';
          g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(String(it.n), x, y + 1);
        }
      }
    });
  }
  function bdSegDist(px, py, a) {
    var dx = a.x2 - a.x1, dy = a.y2 - a.y1, l2 = dx * dx + dy * dy || 1e-9;
    var t = ((px - a.x1) * dx + (py - a.y1) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.sqrt((px - (a.x1 + t * dx)) * (px - (a.x1 + t * dx)) + (py - (a.y1 + t * dy)) * (py - (a.y1 + t * dy)));
  }
  function bdWire(cv) {
    var pos = function (e) {
      var r = cv.getBoundingClientRect();
      return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)), r];
    };
    var hit = function (x, y, r) {
      var rad = Math.max(14, r.width * 0.045), i;
      for (i = BD.items.length - 1; i >= 0; i--) {
        var dx = (BD.items[i].x - x) * r.width, dy = (BD.items[i].y - y) * r.height;
        if (Math.sqrt(dx * dx + dy * dy) <= rad) return i;
      }
      return -1;
    };
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var q = pos(e), r = q[2], x = q[0], y = q[1];
      try { cv.setPointerCapture(e.pointerId); } catch (er) {}
      if (BD.tool === 'move') {
        var i = hit(x, y, r);
        if (i >= 0) { bdSnap(); BD.drag = i; }
      } else if (BD.tool === 'arrow' || BD.tool === 'dash') {
        BD.draft = { k: 'arrow', x1: x, y1: y, x2: x, y2: y, dash: BD.tool === 'dash' };
      } else if (BD.tool === 'erase') {
        var k = hit(x, y, r);
        if (k >= 0) { bdSnap(); BD.items.splice(k, 1); }
        else {
          var j = -1;
          BD.arrows.forEach(function (a, idx2) {
            if (j >= 0) return;
            if (bdSegDist(x * r.width, y * r.height, { x1: a.x1 * r.width, y1: a.y1 * r.height, x2: a.x2 * r.width, y2: a.y2 * r.height }) < 14) j = idx2;
          });
          if (j >= 0) { bdSnap(); BD.arrows.splice(j, 1); }
        }
      } else {
        bdSnap();
        var t = BD.tool, it = { t: t, x: x, y: y };
        if (t === 'a' || t === 'b') it.n = BD.items.filter(function (z) { return z.t === t; }).length + 1;
        if (t === 'gk') it.n = 1;
        BD.items.push(it);
      }
      bdDraw();
    });
    cv.addEventListener('pointermove', function (e) {
      var q = pos(e);
      if (BD.drag != null && BD.items[BD.drag]) { BD.items[BD.drag].x = q[0]; BD.items[BD.drag].y = q[1]; bdDraw(); }
      else if (BD.draft) { BD.draft.x2 = q[0]; BD.draft.y2 = q[1]; bdDraw(); }
    });
    var up = function () {
      if (BD.draft) {
        var dx = BD.draft.x2 - BD.draft.x1, dy = BD.draft.y2 - BD.draft.y1;
        if (Math.sqrt(dx * dx + dy * dy) > 0.02) { bdSnap(); BD.arrows.push({ x1: BD.draft.x1, y1: BD.draft.y1, x2: BD.draft.x2, y2: BD.draft.y2, dash: BD.draft.dash }); }
        BD.draft = null;
      }
      BD.drag = null;
      bdDraw();
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
  }
  function tlBoard() {
    tlXCss();
    var boards = bdBoards();
    var tools = [['move', L('تحريك', 'Move')], ['a', L('لاعب أزرق', 'Blue player')], ['b', L('لاعب أحمر', 'Red player')],
      ['gk', L('حارس', 'GK')], ['cone', L('مخروط', 'Cone')], ['ball', L('كرة', 'Ball')],
      ['arrow', L('سهم', 'Arrow')], ['dash', L('سهم متقطع', 'Dashed')], ['erase', L('مسح عنصر', 'Erase')]];
    var h = tlHead(L('لوحة التكتيك', 'Tactics board'));
    h += '<div class="v6p-chips">' + [['pitch', L('ملعب كرة قدم', 'Football pitch')], ['plain', L('مساحة تدريب', 'Training area')]].map(function (t) {
      return '<button type="button" data-bdt="' + t[0] + '" class="' + (BD.type === t[0] ? 'on' : '') + '">' + esc(t[1]) + '</button>';
    }).join('') + '</div>';
    h += '<div class="v6p-chips">' + tools.map(function (t) {
      return '<button type="button" data-bdl="' + t[0] + '" class="' + (BD.tool === t[0] ? 'on' : '') + '">' + esc(t[1]) + '</button>';
    }).join('') + '</div>';
    h += '<canvas class="v6p-cv" id="bd-cv" style="aspect-ratio:' + (BD.type === 'pitch' ? '68 / 98' : '1 / 1.1') + '"></canvas>';
    h += '<div class="v6p-chips" style="margin-top:10px">' + Object.keys(BD_FORM).map(function (f) {
      return '<button type="button" data-bdf="' + f + '">' + esc(f) + '</button>';
    }).join('') + '<button type="button" data-bdundo="1">' + L('تراجع', 'Undo') + '</button>' +
      '<button type="button" data-bdclr="1">' + L('مسح الكل', 'Clear all') + '</button></div>';
    h += '<div class="v6p-card"><label class="v6p-field"><span>' + L('اسم الخطة أو التمرين', 'Play or drill name') + '</span>' +
      '<input class="v6p-input" id="bd-name" type="text" maxlength="40" value="' + esc(BD.name) + '"></label>' +
      '<div class="v6p-actions" style="margin-top:8px"><button type="button" class="v6p-btn" data-bdsave="1">' + L('حفظ', 'Save') + '</button>' +
      '<button type="button" class="v6p-btn ghost" data-bdexp="1">' + L('تصدير صورة', 'Export image') + '</button></div></div>';
    if (boards.length) {
      h += '<div class="v6p-sec-row"><h2><span>' + L('اللوحات المحفوظة', 'Saved boards') + '</span><i class="v6p-cntchip">' + L(nb(boards.length) + ' ' + stPlural(boards.length, 'لوحة', 'لوحات'), boards.length + (boards.length === 1 ? ' board' : ' boards')) + '</i></h2></div>';
      h += '<div class="v6-list">' + boards.map(function (b, i) {
        return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + esc(b.name) + '</b><small>' + esc(b.d) + '</small></span>' +
          '<button type="button" class="v6p-btn ghost" data-bdopen="' + i + '" style="width:auto;padding:6px 12px;font-size:12.5px;flex:0 0 auto">' + L('افتح', 'Open') + '</button>' +
          '<button type="button" class="v6p-btn ghost" data-bddel="' + i + '" style="width:auto;padding:6px 12px;font-size:12.5px;flex:0 0 auto">' + L('حذف', 'Delete') + '</button></div>';
      }).join('') + '</div>';
    }
    h += '<div style="height:120px"></div>';
    return body(h);
  }
  function bdMount(root) {
    var cv = root.querySelector('#bd-cv');
    if (!cv) return;
    BD.cv = cv;
    bdWire(cv);
    requestAnimationFrame(bdDraw);
    try { new ResizeObserver(bdDraw).observe(cv); } catch (e) {}
    root.querySelectorAll('[data-bdt]').forEach(function (b) {
      b.addEventListener('click', function () { BD.type = b.getAttribute('data-bdt'); refresh(); });
    });
    root.querySelectorAll('[data-bdl]').forEach(function (b) {
      b.addEventListener('click', function () { BD.tool = b.getAttribute('data-bdl'); refresh(); });
    });
    root.querySelectorAll('[data-bdf]').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-bdf');
        bdSnap();
        BD.type = 'pitch';
        BD.items = BD.items.filter(function (z) { return z.t !== 'a' && z.t !== 'gk'; });
        BD_FORM[f].forEach(function (q, i) {
          BD.items.push(q[2] === 'gk' ? { t: 'gk', x: q[0], y: q[1], n: 1 } : { t: 'a', x: q[0], y: q[1], n: i + 1 });
        });
        bdDraw();
      });
    });
    var un = root.querySelector('[data-bdundo]');
    if (un) un.addEventListener('click', function () {
      var s = BD.hist.pop();
      if (s) { var o = JSON.parse(s); BD.items = o.i; BD.arrows = o.a; bdDraw(); }
    });
    var cl = root.querySelector('[data-bdclr]');
    if (cl) cl.addEventListener('click', function () { bdSnap(); BD.items = []; BD.arrows = []; bdDraw(); });
    var nm = root.querySelector('#bd-name');
    if (nm) nm.addEventListener('input', function () { BD.name = nm.value; });
    var sv = root.querySelector('[data-bdsave]');
    if (sv) sv.addEventListener('click', function () {
      var name = (BD.name || '').trim().slice(0, 40) || L('لوحة', 'Board');
      var boards = bdBoards();
      boards.unshift({ id: 'b' + Date.now(), name: name, d: stamp(), type: BD.type, items: BD.items, arrows: BD.arrows });
      ST.s.tools.boards = boards.slice(0, 20);
      if (JSON.stringify(ST.s.tools.boards).length > 150000) {
        ST.s.tools.boards.pop();
        ST.s.tools.boards = ST.s.tools.boards;
      }
      save();
      refresh();
    });
    root.querySelectorAll('[data-bdopen]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = bdBoards()[Number(b.getAttribute('data-bdopen'))];
        if (!s) return;
        BD.type = s.type; BD.items = JSON.parse(JSON.stringify(s.items)); BD.arrows = JSON.parse(JSON.stringify(s.arrows));
        BD.name = s.name; BD.hist = [];
        refresh();
      });
    });
    root.querySelectorAll('[data-bddel]').forEach(function (b) {
      b.addEventListener('click', function () {
        ST.s.tools.boards.splice(Number(b.getAttribute('data-bddel')), 1);
        save(); refresh();
      });
    });
    var ex = root.querySelector('[data-bdexp]');
    if (ex) ex.addEventListener('click', function () {
      bdDraw();
      cv.toBlob(function (blob) {
        if (!blob) return;
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'adam-board.png';
        document.body.appendChild(a); a.click(); a.remove();
      }, 'image/png');
    });
  }

  /* ---------------- ربط الأزرار ---------------- */
  function mountToolsX(root) {
    if (TL.sec === 'run') {
      var s = root.querySelector('[data-rustart]');
      if (s) s.addEventListener('click', ruStart);
      var p = root.querySelector('[data-rupause]');
      if (p) p.addEventListener('click', ruPause);
      var f = root.querySelector('[data-rufinish]');
      if (f) f.addEventListener('click', ruFinish);
      root.querySelectorAll('[data-rudel]').forEach(function (b) {
        b.addEventListener('click', function () {
          ST.s.tools.runs.splice(Number(b.getAttribute('data-rudel')), 1);
          save(); refresh();
        });
      });
      if (RU.st !== 'idle') ruPaint();
    }
    if (TL.sec === 'video') vdMount(root);
    if (TL.sec === 'board') bdMount(root);
  }

  reg('plus-tools', {
    nav: 'progress', cta: false, ar: 'أدوات', en: 'Tools',
    render: function (ctx) { C = ctx; loadUser(); return screenTools(); },
    onMount: function (root, ctx) { C = ctx; mountTools(root); }
  });

  /* ============================================================
     محطات وجروب — نفس محطات ADAM+ القديمة (CIRC_PRE في adam-plus.js
     + CIRC_EXTRA في adam-plus-circuits2.js)، بوقت شغل وراحة وجولات
     ============================================================ */
  var ST2 = { open: '', edit: null, tm: null, share: null, join: '', gloss: '', pl: null, flash: '' };
  function stToast(msg) { ST2.flash = msg; refresh(); setTimeout(function () { ST2.flash = ''; try { refresh(); } catch (e) {} }, 2400); }
  function stFlash() {
    if (!ST2.flash) return '';
    return '<div class="v6p-note ok" style="margin:0 0 10px">' + ico('check') + '<span>' + esc(ST2.flash) + '</span></div>';
  }
  var ST_BASE = [
    { id: 'p_full', name: { ar: 'محطات جسم كامل (وزن الجسم)', en: 'Full-body stations (bodyweight)' }, work: 40, rest: 20, rounds: 3, rrest: 60,
      st: [{ n: { ar: 'سكوات', en: 'Squats' } }, { n: { ar: 'ضغط', en: 'Push-ups' } }, { n: { ar: 'قفز جاك', en: 'Jumping jacks' } }, { n: { ar: 'اندفاع بالتبادل', en: 'Alternating lunges' } }, { n: { ar: 'بلانك', en: 'Plank' } }, { n: { ar: 'تسلق الجبل', en: 'Mountain climbers' } }, { n: { ar: 'جسر الأرداف', en: 'Glute bridge' } }, { n: { ar: 'بيربي', en: 'Burpees' } }] },
    { id: 'p_cardio', name: { ar: 'كارديو جماعي', en: 'Group cardio' }, work: 45, rest: 15, rounds: 4, rrest: 60,
      st: [{ n: { ar: 'ركبة عالية', en: 'High knees' } }, { n: { ar: 'ركل الأرداف', en: 'Butt kicks' } }, { n: { ar: 'قفز جانبي (سكيتر)', en: 'Skater jumps' } }, { n: { ar: 'ملاكمة في الهواء', en: 'Shadow boxing' } }, { n: { ar: 'قفز الحبل', en: 'Jump rope' } }, { n: { ar: 'خطوات سريعة', en: 'Fast feet' } }] },
    { id: 'p_gym', name: { ar: 'محطات جيم', en: 'Gym stations' }, work: 45, rest: 15, rounds: 3, rrest: 90,
      st: [{ n: { ar: 'ضغط دمبل', en: 'Dumbbell press' } }, { n: { ar: 'سحب كابل', en: 'Cable row' } }, { n: { ar: 'سكوات جوبلت', en: 'Goblet squat' } }, { n: { ar: 'رفرفة جانبي', en: 'Lateral raise' } }, { n: { ar: 'رومانيان ديدلفت', en: 'Romanian deadlift' } }, { n: { ar: 'تجديف ماكينة', en: 'Rowing machine' } }] }
  ];
  function stList() { return MOD.circ || MODP.circ || ST_BASE; }
  function stMine() { ST.s.circ = ST.s.circ || { list: [] }; return ST.s.circ.list || (ST.s.circ.list = []); }
  function stSaveMine() { save({ circ: ST.s.circ }); }
  function stById(id) {
    var m = stMine().filter(function (c) { return c.id === id; })[0];
    return m || stList().filter(function (c) { return c.id === id; })[0] || null;
  }
  function stName(c) { return c && c.name ? (typeof c.name === 'object' ? L(c.name.ar, c.name.en) : c.name) : ''; }
  function stStationName(st) { return st && st.n ? (typeof st.n === 'object' ? L(st.n.ar, st.n.en) : st.n) : ''; }
  function stTotal(c) {
    var w = Math.max(5, Number(c.work) || 40), r = Math.max(0, Number(c.rest) || 0);
    var rd = Math.max(1, Number(c.rounds) || 1), rr = Math.max(0, Number(c.rrest) || 0);
    return (c.st || []).length * (w + r) * rd + Math.max(0, rd - 1) * rr;
  }
  function stMinsN(sec) { return Math.max(1, Math.round(sec / 60)); }
  /* مدة ككل: كلمات مش mm:ss */
  function stDurWords(sec) { var n = stMinsN(sec); return nb(n) + stMins(n); }
  function stPlural(n, one, few) {
    var k = Math.abs(Number(n) || 0);
    return (k >= 3 && k <= 10) ? few : one;
  }
  function stInfo(c) {
    var nSt = (c.st || []).length;
    return nb(nSt) + ' ' + un(stPlural(nSt, 'محطة', 'محطات'), stPlural(nSt, 'station', 'stations')) + ' · ' +
      nb(c.work) + ' ' + un('ث شغل', 's work') + ' / ' + nb(c.rest) + ' ' + un('ث راحة', 's rest') + ' · ' +
      nb(c.rounds) + ' ' + un(stPlural(c.rounds, 'جولة', 'جولات'), stPlural(c.rounds, 'round', 'rounds')) + ' · ' +
      nb('~' + stMinsN(stTotal(c))) + stMins(stMinsN(stTotal(c)));
  }
  function stSteps(c) {
    var out = [], list = c.st || [], n = list.length;
    var w = Math.max(5, Number(c.work) || 40), r = Math.max(0, Number(c.rest) || 0);
    var rounds = Math.max(1, Number(c.rounds) || 1), rr = Math.max(0, Number(c.rrest) || 0);
    for (var rd = 1; rd <= rounds; rd++) {
      for (var k = 0; k < n; k++) {
        var nx = k < n - 1 ? stStationName(list[k + 1]) : (rd < rounds ? stStationName(list[0]) : '');
        out.push({ kind: 'work', dur: w, name: stStationName(list[k]),
          label: L('جولة ', 'Round ') + rd + '/' + rounds + ' · ' + L('محطة ', 'Station ') + (k + 1) + '/' + n,
          cue: nx ? L('بعدها: ', 'Next: ') + nx : L('آخر محطة', 'Last station') });
        var last = k === n - 1;
        if (!last && r > 0) out.push({ kind: 'rest', dur: r, name: stStationName(list[k + 1]), label: L('راحة، المحطة التالية', 'Rest, next station') });
        if (last && rd < rounds && rr > 0) out.push({ kind: 'rest', dur: rr, name: stStationName(list[0]), label: L('راحة بين الجولات', 'Round break') });
      }
    }
    return out;
  }
  function stTmSteps(t) {
    var out = [], k = t.kind, txt = String(t.text || '').trim();
    if (k === 'tabata' || k === 'intervals') {
      var rounds = Math.max(1, Number(t.rounds) || 8), w = Math.max(5, Number(t.work) || 20), r = Math.max(0, Number(t.rest) || 10);
      for (var i = 1; i <= rounds; i++) {
        out.push({ kind: 'work', dur: w, name: txt || (k === 'tabata' ? 'Tabata' : L('شغل', 'Work')), label: L('جولة ', 'Round ') + i + '/' + rounds });
        if (r > 0 && i < rounds) out.push({ kind: 'rest', dur: r, name: txt || (k === 'tabata' ? 'Tabata' : L('راحة', 'Rest')), label: L('راحة', 'Rest') });
      }
    } else if (k === 'emom') {
      var mins = Math.max(1, Number(t.mins) || 10);
      for (var m = 1; m <= mins; m++) out.push({ kind: 'work', dur: 60, name: 'EMOM', label: L('الدقيقة ', 'Minute ') + m + '/' + mins, cue: txt });
    } else if (k === 'amrap') {
      var am = Math.max(1, Number(t.mins) || 12);
      out.push({ kind: 'work', dur: am * 60, up: true, name: 'AMRAP', label: L('أكبر عدد جولات في ', 'Max rounds in ') + am + L(' دقيقة', ' min'), cue: txt, count: true });
    } else if (k === 'fortime') {
      var cap = Math.max(0, Number(t.mins) || 0) * 60;
      out.push({ kind: 'work', dur: cap, up: true, manual: true, name: 'For Time', label: cap ? L('الحد الأقصى ', 'Time cap ') + tlClock(cap) : L('أسرع وقت', 'Fastest time'), cue: txt });
    }
    return out;
  }
  var ST2_AC = null;
  function stBeep(f, ms) {
    try {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ST2_AC = ST2_AC || new A(); if (ST2_AC.state === 'suspended' && ST2_AC.resume) ST2_AC.resume();
      var o = ST2_AC.createOscillator(), g = ST2_AC.createGain();
      o.type = 'sine'; o.frequency.value = f || 880; g.gain.value = 0.14;
      o.connect(g); g.connect(ST2_AC.destination);
      o.start(); o.stop(ST2_AC.currentTime + (ms || 0.14));
    } catch (e) { /* الصوت غير متاح */ }
  }
  var ST_GLOSS = [
    ['circuit', 'المحطات (Circuit)',
      'مجموعة محطات، كل محطة تمرين مختلف، تعمل في كل واحدة وقتًا محددًا ثم تنتقل إلى التالية. إتمام كل المحطات جولة واحدة.',
      'اختر المحطات، وحدد وقت الشغل والراحة وعدد الجولات، والمؤقت ينبهك عند تغيير المحطة.',
      '6 محطات، 40 ثانية شغل، ثم 20 ثانية راحة، 3 جولات.',
      'رتّب المحطات بحيث لا تعمل نفس العضلة مرتين متتاليتين (رجل ثم صدر ثم جذع).'],
    ['tabata', 'تاباتا (Tabata)',
      '20 ثانية بأقصى مجهود، ثم 10 ثوانٍ راحة، ثماني مرات، أي أربع دقائق.',
      'اختر حركة واحدة (سكوات أو بيربي أو حبل) وابدأ المؤقت. في العشرين ثانية اعمل بأسرع ما تقدر بشكل سليم، وفي العشر ارتاح وتنفّس.',
      '8 جولات سكوات: 20 ثانية شغل، ثم 10 ثوانٍ راحة.',
      'المجهود عالٍ، فإن كانت المرة الأولى فاختر حركة بسيطة وأبطئ قليلًا وأحمِ جيدًا قبل البدء.'],
    ['emom', 'كل دقيقة (EMOM)',
      'في أول كل دقيقة تعمل شغلًا محددًا، وباقي الدقيقة راحة حتى تبدأ الدقيقة التالية.',
      'حدد المدة والتمرين، وكلما بدأت دقيقة اعمل العدد المطلوب ثم ارتاح حتى تبدأ التي بعدها.',
      '10 دقائق: كل دقيقة 8 ضغط ثم 10 سكوات.',
      'اختر عددًا تنتهي منه في 30 إلى 40 ثانية لتحصل على راحة فعلية.'],
    ['amrap', 'أكبر عدد جولات (AMRAP)',
      'وقت ثابت تكرر فيه مجموعة تمارين أكبر عدد مرات ممكن.',
      'حدد الوقت وتمارين الجولة، وواصل جولة بعد جولة، وعُدّ كل جولة تنتهي منها. عند انتهاء الوقت سجّل الجولات والتكرارات.',
      '12 دقيقة: 5 سحب، ثم 10 ضغط، ثم 15 سكوات، تتكرر.',
      'ابدأ بإيقاع تصمد به إلى النهاية لا بأقصى سرعة من الدقيقة الأولى، وسجّل نتيجتك لتحاول تجاوزها.'],
    ['fortime', 'بأسرع وقت (For Time)',
      'شغل محدد بعدد تكرارات أو جولات، والهدف إنهاؤه في أقل وقت، والمؤقت يعد تصاعديًا حتى تضغط «خلّصت».',
      'اكتب التمرين وابدأ المؤقت وأنهِ كل التكرارات بالترتيب، واضغط «خلّصت» عند الانتهاء، ووقتك هو نتيجتك.',
      '3 جولات: 400 متر جري، ثم 21 كيتل بيل سوينج، ثم 12 سحب.',
      'الأسلوب السليم أهم من السرعة. هذا المؤقت لا يتزامن برابط لأن كل مشارك ينتهي في وقته.'],
    ['chipper', 'تشيبر (Chipper)',
      'قائمة طويلة تُنهي كل تمرين بعدد تكراراته مرة واحدة قبل الانتقال إلى الذي بعده.',
      'ابدأ بالتمرين الأول وأنهِ كل تكراراته ثم التالي حتى آخر القائمة، وغالبًا يُعمل بأسرع وقت.',
      '50 سكوات، 40 ضغط، 30 جلوس، 20 سحب، 10 بيربي.',
      'مناسب لمن لديه قاعدة لياقية، وللمبتدئ أن ينصف الأعداد.'],
    ['hyrox', 'هايروكس (HYROX)',
      'سباق لياقة: ثماني جولات، كل جولة كيلومتر جري ثم محطة وظيفية (مزلقة، سحب، حمل، اندفاع، كرات حائط).',
      'في ADAM يمكنك محاكاة مصغّرة بجولات أقل وأوزان أخف وحد زمني.',
      '4 جولات: 500 متر جري ثم محطة واحدة بوزن خفيف.',
      'إن كنت مبتدئًا فابدأ بنصف المسافات وراقب نبضك.'],
    ['intervals', 'فترات مخصصة',
      'أنت تحدد وقت الشغل والراحة وعدد الجولات، مثل تاباتا بأرقامك.',
      'اكتب وقت الشغل والراحة بالثواني وعدد الجولات، والمؤقت يبدل بينهما تلقائيًا وينبهك في النهاية.',
      '40 ثانية شغل، ثم 20 ثانية راحة، 6 جولات.',
      'ابدأ براحة تقارب ضعف الشغل (30 شغل، 60 راحة)، وقللها تدريجيًا مع تحسن لياقتك.'],
    ['group', 'الجلسة الجماعية',
      'المدرب ينشئ رابطًا بوقت بداية، وكل مشارك يفتحه على هاتفه فيعمل المؤقت عند الجميع في اللحظة نفسها.',
      'أنشئ المؤقت ثم اضغط «أرسل إلى المجموعة»، وحدد بعد كم دقيقة يبدأ، وشارك الرابط في مجموعتك.',
      'رابط على واتساب: «نبدأ بعد دقيقتين».',
      'لا شيء يُخزَّن على خادم، ومن معه الرابط فقط يشارك. وغير متاح مع For Time لأن كل مشارك ينتهي في وقته.']
  ];
  function stGloss() {
    var open = ST2.gloss;
    var h = '<div class="v6p-sec-row"><h2><span>' + L('دليل المصطلحات للمبتدئين', 'Beginner glossary') + '</span><i class="v6p-cnt">' + nb(ST_GLOSS.length) + '</i></h2></div>';
    h += '<p class="v6p-hint" style="margin:-2px 0 8px">' + L('اضغط على أي مصطلح لتقرأه.', 'Tap any term to read it.') + '</p>';
    h += '<div class="v6p-card" style="padding:0 12px">' + ST_GLOSS.map(function (g) {
      var on = open === g[0];
      return '<div style="border-top:1px solid rgba(255,255,255,.06)">' +
        '<button type="button" data-stg="' + g[0] + '" style="display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;padding:12px 0;text-align:start">' +
          '<b style="font-size:14px">' + esc(g[1]) + '</b><span style="color:var(--v6-mut2);font-size:18px;line-height:1">' + (on ? '\u2212' : '+') + '</span></button>' +
        (on ? '<div style="padding:0 0 12px">' +
          '<p style="margin:0 0 8px;font-size:13.5px;color:#dbe9e4">' + esc(g[2]) + '</p>' +
          '<p style="margin:0 0 6px;font-size:13px;color:var(--v6-mut)"><b style="color:#9fb5af">' + L('الطريقة: ', 'How: ') + '</b>' + esc(g[3]) + '</p>' +
          '<p style="margin:0 0 6px;font-size:13px;color:var(--v6-mut)"><b style="color:#9fb5af">' + L('مثال: ', 'Example: ') + '</b>' + esc(g[4]) + '</p>' +
          '<p style="margin:0;font-size:13px;color:var(--v6-green)">' + esc(g[5]) + '</p></div>' : '') + '</div>';
    }).join('') + '</div>';
    return h;
  }
  function screenStations() {
    if (ST2.pl) return stPlayerScreen();
    if (ST2.share) return stShareScreen();
    if (ST2.join) return stJoinScreen();
    if (ST2.tm) return stTmCfg();
    if (ST2.edit) return stEdit();
    if (ST2.open) return stDetail(stById(ST2.open));
    want(['circ']);
    var h = headBack(L('محطات وجروب', 'Stations and group'), L('شغل وراحة بوقت، وجولات جاهزة', 'Timed work and rest, ready rounds'), '');
    h += stFlash();
    h += '<div class="v6p-idea" style="margin-top:0"><small>' + L('الفكرة', 'The idea') + '</small><p>' +
      esc(L('كل محطة لها وقت شغل ووقت راحة، وتتكرر جولات، وبين الجولات راحة أطول. نفس محطات ADAM+ القديمة بأرقامها.',
        'Each station has a work and rest time, repeated in rounds, with a longer rest between rounds. Same stations and numbers as ADAM+ before.')).replace('ADAM+', '<bdi dir="ltr">ADAM+</bdi>') + '</p></div>';
    var mine = stMine(), list = stList();
    if (mine.length) {
      h += '<div class="v6p-sec-row"><h2><span>' + L('محطاتي', 'My stations') + '</span><i class="v6p-cnt">' + nb(mine.length) + '</i></h2></div>';
      h += '<div class="v6-list">' + mine.map(function (c) {
        return '<div class="v6-row" style="cursor:default;gap:8px">' +
          '<span class="v6-rt"><b>' + esc(stName(c)) + '</b><small>' + stInfo(c) + '</small></span>' +
          '<button type="button" class="v6p-btn sm" data-ststart="' + esc(c.id) + '" style="width:auto">' + L('ابدأ', 'Start') + '</button>' +
          '<button type="button" class="v6p-btn sm ghost" data-stedit="' + esc(c.id) + '" style="width:auto">' + L('عدّل', 'Edit') + '</button></div>';
      }).join('') + '</div>';
    }
    h += '<div class="v6p-sec-row"><h2><span>' + L('المحطات الجاهزة', 'Ready stations') + '</span><i class="v6p-cnt">' + nb(list.length) + '</i></h2></div>';
    if (!list.length) h += emptyBox('timer', L('لا توجد محطات متاحة', 'No stations available'), L('جرّب فتح التاب مرة أخرى', 'Try opening the tab again'));
    else h += '<div class="v6-list">' + list.map(function (c) {
      return '<button type="button" class="v6-row" data-stop="' + esc(c.id) + '">' +
        '<span class="v6-rt"><b>' + esc(stName(c)) + '</b><small>' + stInfo(c) + '</small></span>' +
        '<span class="v6-rv">' + ico('chevR') + '</span></button>';
    }).join('') + '</div>';
    h += '<div class="v6p-actions" style="margin-top:12px"><button type="button" class="v6p-btn" data-stnew="1">' + L('أنشئ محطات جديدة', 'Build new stations') + '</button></div>';
    h += '<div class="v6p-sec-row" style="margin-top:18px"><h2><span>' + L('مؤقتات المجموعة والكروس فيت', 'Group and CrossFit timers') + '</span></h2></div>';
    h += '<p class="v6p-hint" style="margin:-2px 0 8px">' + L('شاشة كبيرة تُقرأ من بعيد.', 'A big screen you can read from afar.') + '</p>';
    h += '<div class="v6p-grid2">' + [['tabata', 'Tabata', L('20 ثانية شغل، ثم 10 ثوانٍ راحة، ثماني مرات.', '20 s on, 10 s off, eight rounds.')],
      ['emom', 'EMOM', L('كل دقيقة على الدقيقة: شغل محدد في أولها، وراحة في بقيتها.', 'Work at the top of every minute, rest the remainder.')],
      ['amrap', 'AMRAP', L('أكبر عدد جولات ممكن في وقت ثابت.', 'Max rounds in a fixed time.')],
      ['fortime', 'For Time', L('شغل محدد بأسرع وقت، والمؤقت يعد تصاعديًا حتى تضغط «خلّصت».', 'Fixed work as fast as possible; the clock counts up until you tap Finished.')],
      ['intervals', L('فترات مخصصة', 'Custom intervals'), L('أنت تحدد وقت الشغل والراحة وعدد الجولات.', 'You set work, rest and rounds.')]
    ].map(function (t) {
      return '<button type="button" class="v6p-card" data-sttm="' + t[0] + '" style="text-align:start;padding:12px">' +
        '<b style="display:block;font-size:14px;margin-bottom:4px">' + esc(t[1]) + '</b>' +
        '<small style="font-size:12px;color:var(--v6-mut);line-height:1.5">' + esc(t[2]) + '</small></button>';
    }).join('') + '</div>';
    h += '<p class="v6p-hint" style="margin:8px 0 0">' + L('For Time لا يتزامن برابط لأن كل مشارك ينتهي في وقته.', 'For Time cannot be synced by link because every participant finishes at their own time.') + '</p>';
    h += stGloss();
    h += '<div class="v6p-actions" style="margin-top:12px"><button type="button" class="v6p-btn ghost" data-stjoin="1">' + L('معي رابط جلسة جماعية', 'I have a group session link') + '</button></div>';
    h += '<p class="v6p-hint" style="margin-top:10px">' + L('الجلسة الجماعية: ينشئ المدرب رابطًا بوقت بداية، ويفتحه كل مشارك على هاتفه فيعمل المؤقت عند الجميع في اللحظة نفسها. لا شيء يُخزَّن على خادم.',
      'Group session: the coach creates a link with a start time; everyone opens it and the timer runs in sync on every phone. Nothing is stored on a server.') + '</p>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function stDetail(c) {
    if (!c) { ST2.open = ''; return screenStations(); }
    var h = headBack(stName(c), L('محطات وجروب', 'Stations and group'), '', 'back');
    h += stFlash();
    h += '<div class="v6p-kv">' +
      '<div><span>' + L('شغل', 'Work') + '</span><b>' + nb(c.work) + un('ث', 's') + '</b></div>' +
      '<div><span>' + L('راحة', 'Rest') + '</span><b>' + nb(c.rest) + un('ث', 's') + '</b></div>' +
      '<div><span>' + L('جولات', 'Rounds') + '</span><b>' + nb(c.rounds) + '</b></div>' +
      '<div><span>' + L('بين الجولات', 'Between rounds') + '</span><b>' + nb(c.rrest) + un('ث', 's') + '</b></div>' +
      '</div>';
    h += '<p class="v6p-hint">' + L('الوقت الكامل حوالي ', 'Full time about ') + stDurWords(stTotal(c)) + '</p>';
    h += '<div class="v6p-actions"><button type="button" class="v6p-btn" data-ststart="' + esc(c.id) + '">' + L('ابدأ', 'Start') + '</button>' +
      '<button type="button" class="v6p-btn ghost" data-stcopy="' + esc(c.id) + '">' + L('انسخ وعدّل', 'Copy and edit') + '</button></div>';
    h += '<div class="v6p-actions"><button type="button" class="v6p-btn ghost" data-stsh="' + esc(c.id) + '">' + L('أرسل إلى المجموعة', 'Send to the group') + '</button></div>';
    h += '<div class="v6p-sec-row"><h2><span>' + L('المحطات', 'Stations') + '</span><i class="v6p-cnt">' + nb((c.st || []).length) + '</i></h2></div>';
    h += '<div class="v6-list">' + (c.st || []).map(function (st, i) {
      return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + nb(i + 1) + '. ' + esc(stStationName(st)) + '</b>' +
        '<small>' + nb(c.work) + un('ث شغل', 's work') + ' · ' + nb(c.rest) + un('ث راحة', 's rest') + '</small></span></div>';
    }).join('') + '</div>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function stEdit() {
    var c = ST2.edit, n = (c.st || []).length;
    var h = headBack(L('محطات جديدة', 'New stations'), L('اسم وأوقات ومحطات', 'Name, times and stations'), '', 'back');
    h += stFlash();
    h += '<div class="v6p-card">' +
      '<label class="v6p-field"><span>' + L('اسم التمرين', 'Workout name') + '</span>' +
        '<input class="v6p-input" id="ste-name" type="text" maxlength="50" value="' + esc(c.name || '') + '"></label>' +
      '<div style="display:flex;gap:8px">' +
        '<label class="v6p-field" style="flex:1"><span>' + L('شغل (ث)', 'Work (s)') + '</span><input class="v6p-input" id="ste-work" type="number" min="5" max="600" value="' + esc(c.work) + '"></label>' +
        '<label class="v6p-field" style="flex:1"><span>' + L('راحة (ث)', 'Rest (s)') + '</span><input class="v6p-input" id="ste-rest" type="number" min="0" max="300" value="' + esc(c.rest) + '"></label>' +
        '<label class="v6p-field" style="flex:1"><span>' + L('جولات', 'Rounds') + '</span><input class="v6p-input" id="ste-rounds" type="number" min="1" max="20" value="' + esc(c.rounds) + '"></label>' +
      '</div>' +
      '<label class="v6p-field" style="margin-bottom:0"><span>' + L('راحة بين الجولات (ث)', 'Rest between rounds (s)') + '</span>' +
        '<input class="v6p-input" id="ste-rrest" type="number" min="0" max="600" value="' + esc(c.rrest) + '"></label>' +
      '</div>';
    h += '<div class="v6p-sec-row"><h2><span>' + L('المحطات', 'Stations') + '</span><i class="v6p-cnt">' + nb(n) + '</i></h2></div>';
    h += '<div class="v6p-card" style="padding:6px 12px">';
    if (!n) h += '<p class="v6p-hint" style="margin:10px 0">' + L('أضف أول محطة من الأسفل.', 'Add your first station below.') + '</p>';
    (c.st || []).forEach(function (st, i) {
      h += '<div style="display:flex;align-items:center;gap:8px;padding:9px 0;border-top:' + (i ? '1px solid rgba(255,255,255,.06)' : '0') + '">' +
        '<span style="display:flex;flex-direction:column;gap:2px">' +
          '<button type="button" data-stup="' + i + '"' + (i === 0 ? ' disabled' : '') + ' style="background:none;border:0;color:' + (i === 0 ? '#42524f' : '#9fb5af') + ';font-size:11px;line-height:1;padding:2px">&#9650;</button>' +
          '<button type="button" data-stdn="' + i + '"' + (i === n - 1 ? ' disabled' : '') + ' style="background:none;border:0;color:' + (i === n - 1 ? '#42524f' : '#9fb5af') + ';font-size:11px;line-height:1;padding:2px">&#9660;</button>' +
        '</span>' +
        '<span style="flex:1;min-width:0;font-size:14px">' + nb(i + 1) + '. ' + esc(stStationName(st)) + '</span>' +
        '<button type="button" class="v6p-btn ghost sm" data-stdel="' + i + '" style="width:auto;padding:5px 10px">×</button></div>';
    });
    h += '</div>';
    h += '<div class="v6p-sec-row"><h2><span>' + L('أضف محطة', 'Add a station') + '</span></h2></div>';
    h += '<div class="v6p-card"><div style="display:flex;gap:8px">' +
      '<input class="v6p-input" id="ste-free" type="text" maxlength="40" placeholder="' + esc(L('اكتب اسم المحطة (مثال: تجديف)', 'Type a station name (e.g. Rowing)')) + '" style="margin:0">' +
      '<button type="button" class="v6p-btn sm" id="ste-addfree" style="flex:0 0 auto;width:auto">' + L('أضف', 'Add') + '</button></div>' +
      '<label class="v6p-field" style="margin:12px 0 0"><span>' + L('أو ابحث في مكتبة التمارين', 'Or search the exercise library') + '</span>' +
      '<input class="v6p-input" id="ste-search" type="text" placeholder="' + esc(L('ابحث بالاسم...', 'Search by name...')) + '"></label>' +
      '<div id="ste-res"></div></div>';
    h += '<div class="v6p-actions" style="margin-top:12px"><button type="button" class="v6p-btn" id="ste-save">' + L('احفظ', 'Save') + '</button>' +
      '<button type="button" class="v6p-btn ghost" id="ste-run">' + L('احفظ وابدأ', 'Save and start') + '</button></div>';
    if (!c.isNew) h += '<div class="v6p-actions"><button type="button" class="v6p-btn ghost" id="ste-del">' + L('احذف هذه المحطات', 'Delete these stations') + '</button></div>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function stTmCfg() {
    var t = ST2.tm, k = t.kind;
    var nm = k === 'intervals' ? L('فترات مخصصة', 'Custom intervals') : (k === 'fortime' ? 'For Time' : (k === 'amrap' ? 'AMRAP' : (k === 'emom' ? 'EMOM' : 'Tabata')));
    var h = headBack(nm, L('مؤقتات المجموعة', 'Group timers'), '', 'back');
    var g = ST_GLOSS.filter(function (x) { return x[0] === k; })[0];
    if (g) h += '<div class="v6p-idea" style="margin-top:0"><small>' + esc(g[1]) + '</small><p>' + esc(g[2]) + '</p></div>';
    h += '<div class="v6p-card">';
    if (k === 'tabata' || k === 'intervals') {
      h += '<div style="display:flex;gap:8px">' +
        '<label class="v6p-field" style="flex:1"><span>' + L('شغل (ث)', 'Work (s)') + '</span><input class="v6p-input" id="stm-work" type="number" min="5" max="600" value="' + esc(t.work) + '"></label>' +
        '<label class="v6p-field" style="flex:1"><span>' + L('راحة (ث)', 'Rest (s)') + '</span><input class="v6p-input" id="stm-rest" type="number" min="0" max="300" value="' + esc(t.rest) + '"></label>' +
        '<label class="v6p-field" style="flex:1"><span>' + L('جولات', 'Rounds') + '</span><input class="v6p-input" id="stm-rounds" type="number" min="1" max="60" value="' + esc(t.rounds) + '"></label></div>';
    }
    if (k === 'emom' || k === 'amrap') {
      h += '<label class="v6p-field"><span>' + L('المدة (دقيقة)', 'Duration (min)') + '</span><input class="v6p-input" id="stm-mins" type="number" min="1" max="90" value="' + esc(t.mins) + '"></label>';
    }
    if (k === 'fortime') {
      h += '<label class="v6p-field"><span>' + L('الحد الأقصى بالدقائق (0 بدون حد)', 'Time cap in minutes (0 for none)') + '</span><input class="v6p-input" id="stm-mins" type="number" min="0" max="90" value="' + esc(t.mins) + '"></label>';
    }
    h += '<label class="v6p-field" style="margin-bottom:0"><span>' + (k === 'tabata' || k === 'intervals' ? L('اسم التمرين (اختياري)', 'Movement name (optional)') : L('التمرين (اختياري)', 'Workout (optional)')) + '</span>' +
      '<textarea class="v6p-input" id="stm-text" rows="2" maxlength="200" style="height:auto;padding:10px;resize:none">' + esc(t.text || '') + '</textarea></label></div>';
    var tot = 0; stTmSteps(t).forEach(function (x) { tot += x.dur || 0; });
    h += '<p class="v6p-hint">' + (k === 'fortime' ? L('المؤقت يعد تصاعديًا حتى تضغط «خلّصت».', 'The clock counts up until you tap Finished.') : L('المدة الكلية حوالي ', 'Total about ') + stDurWords(tot)) + '</p>';
    if (k === 'fortime') h += '<div class="v6p-note"><span>' + L('For Time لا يتزامن برابط لأن كل مشارك ينتهي في وقته.', 'For Time cannot be synced by link because every participant finishes at their own time.') + '</span></div>';
    h += '<div class="v6p-actions" style="margin-top:12px"><button type="button" class="v6p-btn" id="stm-go">' + L('ابدأ', 'Start') + '</button>' +
      (k === 'fortime' ? '' : '<button type="button" class="v6p-btn ghost" id="stm-share">' + L('أرسل إلى المجموعة', 'Send to the group') + '</button>') + '</div>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function stPlayerScreen() {
    var p = ST2.pl, cur = p.steps[p.i] || {};
    var val = p.done ? (p.up ? tlClock(p.elapsed) : tlClock(0)) : (cur.up ? tlClock(p.elapsed) : tlClock(p.left));
    var h = headBack(p.title, cur.label || '', '', 'back');
    h += '<div class="v6p-card" style="text-align:center;padding:24px 16px;min-height:calc(100vh - 430px);display:flex;flex-direction:column;justify-content:center">' +
      '<b id="stp-phase" style="display:block;font-size:13px;font-weight:700;letter-spacing:0;color:' + (cur.kind === 'rest' ? '#8fa5a0' : 'var(--v6-green)') + '">' +
        (p.done ? L('انتهى', 'Done') : (cur.kind === 'rest' ? L('راحة', 'Rest') : L('شغل', 'Work'))) + '</b>' +
      '<div id="stp-time" class="v6p-resnum" style="margin:12px 0 8px">' + nb(val) + '</div>' +
      '<div id="stp-name" style="font-size:18px;font-weight:700">' + esc(p.done ? '' : (cur.name || '')) + '</div>' +
      '<div id="stp-cue" class="v6p-hint" style="margin-top:6px">' + esc(p.done ? L('أحسنت، انتهت الجلسة.', 'Well done, session complete.') : (cur.cue || '')) + '</div>' +
      (cur.count && !p.done ? '<div style="margin-top:14px"><button type="button" class="v6p-btn sm" data-plround="1" style="width:auto;margin:0 auto">' + L('جولة أُنجزت', 'Round done') + ' <b id="stp-rounds" style="margin-inline-start:4px">' + nb(p.rounds) + '</b></button></div>' : '') +
      '</div>';
    h += '<div class="v6p-actions">' +
      (p.done ? '<button type="button" class="v6p-btn" data-plagain="1">' + L('مرة أخرى', 'Again') + '</button>'
        : (cur.manual ? '<button type="button" class="v6p-btn" data-plfin="1">' + L('خلّصت', 'Finished') + '</button>'
          : '<button type="button" class="v6p-btn" data-plpause="1">' + (p.run ? L('إيقاف مؤقت', 'Pause') : L('استمرار', 'Resume')) + '</button>')) +
      '<button type="button" class="v6p-btn ghost" data-plstop="1">' + L('إنهاء', 'End') + '</button></div>';
    h += '<p class="v6p-hint" style="text-align:center">' + L('أبقِ الشاشة مفتوحة ليعمل المؤقت.', 'Keep the screen open for the timer to run.') + '</p>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function stEnc(steps, title, t0) {
    var o = { v: 1, n: String(title || '').slice(0, 60), t: t0, s: steps.map(function (x) {
      return [x.kind === 'work' ? 1 : 0, Math.round(x.dur || 1), String(x.name || '').slice(0, 50), String(x.label || '').slice(0, 70), String(x.cue || '').slice(0, 200), x.count ? 1 : 0];
    }) };
    return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function stDec(q) {
    try {
      var b = String(q || '').replace(/-/g, '+').replace(/_/g, '/');
      var o = JSON.parse(decodeURIComponent(escape(atob(b))));
      if (!o || o.v !== 1 || !Array.isArray(o.s) || !o.s.length || o.s.length > 400) return null;
      return { title: String(o.n || ''), t0: Number(o.t) || 0, steps: o.s.map(function (r) {
        return { kind: r[0] ? 'work' : 'rest', dur: Math.max(1, Math.min(7200, Number(r[1]) || 1)), name: String(r[2] || ''), label: String(r[3] || ''), cue: String(r[4] || ''), count: !!r[5] };
      }) };
    } catch (e) { return null; }
  }
  function stShareScreen() {
    var S = ST2.share, tot = 0;
    S.steps.forEach(function (x) { tot += x.dur || 0; });
    var h = headBack(L('جلسة جماعية', 'Group session'), S.title, '', 'back');
    h += '<div class="v6p-card"><p style="margin:0;font-size:14px">' + L('المدة الكلية حوالي ', 'Total about ') + stDurWords(tot) + '</p></div>';
    h += '<div class="v6p-card"><b style="font-size:13px;display:block;margin-bottom:8px">' + L('تبدأ بعد', 'Starts in') + '</b>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' + [1, 2, 5, 10, 15].map(function (m) {
        var on = S.mins === m;
        return '<button type="button" class="v6p-btn sm ' + (on ? '' : 'ghost') + '" data-stsm="' + m + '" style="width:auto">' + nb(m) + ' ' + L('د', 'min') + '</button>';
      }).join('') + '</div></div>';
    if (!S.link) h += '<div class="v6p-actions"><button type="button" class="v6p-btn" id="sts-make">' + L('أنشئ الرابط', 'Create the link') + '</button></div>';
    else {
      h += '<div class="v6p-card"><b style="font-size:13px;display:block;margin-bottom:8px">' + L('الرابط', 'The link') + '</b>' +
        '<input class="v6p-input" id="sts-link" type="text" readonly dir="ltr" value="' + esc(S.link) + '" style="font-size:12px;text-align:left">' +
        '<div class="v6p-actions" style="margin:10px 0 0"><button type="button" class="v6p-btn" id="sts-copy">' + L('انسخ الرابط', 'Copy the link') + '</button></div></div>';
      h += '<p class="v6p-hint">' + L('شارك الرابط في مجموعتك، ومن يفتحه ينتظر العد التنازلي ثم يبدأ المؤقت عنده في الوقت نفسه.', 'Share the link with your group; whoever opens it waits for the countdown, then the timer starts at the same moment.') + '</p>';
    }
    h += '<p class="v6p-hint">' + L('لا شيء يُخزَّن على خادم، والرابط يعمل عند من معه فقط.', 'Nothing is stored on a server; the link works only for those who have it.') + '</p>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function stJoinScreen() {
    var h = headBack(L('جلسة جماعية', 'Group session'), L('الصق الرابط الذي وصلك', 'Paste the link you received'), '', 'back');
    h += '<div class="v6p-card"><label class="v6p-field" style="margin:0"><span>' + L('الرابط', 'Link') + '</span>' +
      '<input class="v6p-input" id="stj-link" type="text" placeholder="https://..."></label>' +
      '<div class="v6p-actions" style="margin:12px 0 0"><button type="button" class="v6p-btn" id="stj-go">' + L('افتح الجلسة', 'Open the session') + '</button></div>' +
      '<p class="v6p-hint" style="margin:10px 0 0" id="stj-err"></p></div>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  var ST2_TICK = null;
  function stStopTick() { if (ST2_TICK) { clearInterval(ST2_TICK); ST2_TICK = null; } }
  function stPlPaint(root) {
    var p = ST2.pl; if (!p) return;
    var cur = p.steps[p.i] || {};
    var tm = root.querySelector('#stp-time'); if (!tm) { stStopTick(); return; }
    tm.textContent = p.done ? (p.up ? tlClock(p.elapsed) : tlClock(0)) : (cur.up ? tlClock(p.elapsed) : tlClock(p.left));
    var ph = root.querySelector('#stp-phase');
    if (ph) { ph.textContent = p.done ? L('انتهى', 'Done') : (cur.kind === 'rest' ? L('راحة', 'Rest') : L('شغل', 'Work')); ph.style.color = (cur.kind === 'rest' ? '#8fa5a0' : 'var(--v6-green)'); }
    var nm = root.querySelector('#stp-name'); if (nm) nm.textContent = p.done ? '' : (cur.name || '');
    var cue = root.querySelector('#stp-cue'); if (cue) cue.textContent = p.done ? L('أحسنت، انتهت الجلسة.', 'Well done, session complete.') : (cur.cue || '');
  }
  function stPlStart(root) {
    stStopTick();
    var p = ST2.pl; if (!p) return;
    p.run = true;
    ST2_TICK = setInterval(function () {
      var cur = p.steps[p.i];
      if (!cur) { p.done = true; p.run = false; stStopTick(); stPlPaint(root); return; }
      if (cur.up) {
        p.elapsed += 1;
        if (cur.dur && p.elapsed >= cur.dur) { p.done = true; p.run = false; stStopTick(); stBeep(660, .45); }
      } else {
        p.left -= 1;
        if (p.left > 0 && p.left <= 3) stBeep(880, .08);
        if (p.left <= 0) {
          p.i += 1;
          var nx = p.steps[p.i];
          if (!nx) { p.done = true; p.run = false; stStopTick(); stBeep(660, .45); stPlPaint(root); return; }
          stBeep(1180, .18);
          p.left = nx.dur || 0; p.elapsed = 0;
        }
      }
      stPlPaint(root);
    }, 1000);
  }
  function stOpenPlayer(steps, title) {
    stStopTick();
    if (!steps || !steps.length) { stToast(L('لا توجد خطوات في هذا المؤقت.', 'This timer has no steps.')); return; }
    ST2.pl = { steps: steps, i: 0, left: steps[0].dur || 0, elapsed: 0, up: !!steps[0].up, rounds: 0, done: false, run: false, title: title || '' };
    ST2.open = ''; ST2.tm = null; ST2.share = null; ST2.join = ''; ST2.edit = null;
    refresh();
  }
  function mountStations(root) {
    var q = function (s) { return root.querySelector(s); };
    var qa = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    qa('[data-stop]').forEach(function (b) { b.addEventListener('click', function () { ST2.open = b.getAttribute('data-stop'); refresh(); }); });
    qa('[data-stback]').forEach(function (b) { b.addEventListener('click', function () { ST2.open = ''; refresh(); }); });
    qa('[data-stnew]').forEach(function (b) { b.addEventListener('click', function () {
      ST2.edit = { id: 'c' + Date.now(), name: '', work: 40, rest: 20, rounds: 3, rrest: 60, st: [], isNew: true }; refresh();
    }); });
    qa('[data-stedit]').forEach(function (b) { b.addEventListener('click', function () {
      var c = stById(b.getAttribute('data-stedit')); if (!c) return;
      ST2.edit = { id: c.id, name: stName(c), work: c.work, rest: c.rest, rounds: c.rounds, rrest: c.rrest,
        st: (c.st || []).map(function (x) { return { id: x.id || '', n: stStationName(x) }; }), isNew: false };
      refresh();
    }); });
    qa('[data-stcopy]').forEach(function (b) { b.addEventListener('click', function () {
      var c = stById(b.getAttribute('data-stcopy')); if (!c) return;
      ST2.edit = { id: 'c' + Date.now(), name: stName(c) + ' — ' + L('نسخة', 'copy'), work: c.work, rest: c.rest, rounds: c.rounds, rrest: c.rrest,
        st: (c.st || []).map(function (x) { return { id: x.id || '', n: stStationName(x) }; }), isNew: true };
      refresh();
    }); });
    qa('[data-ststart]').forEach(function (b) { b.addEventListener('click', function () {
      var c = stById(b.getAttribute('data-ststart')); if (!c) return;
      stOpenPlayer(stSteps(c), stName(c));
    }); });
    qa('[data-stsh]').forEach(function (b) { b.addEventListener('click', function () {
      var c = stById(b.getAttribute('data-stsh')); if (!c) return;
      ST2.share = { steps: stSteps(c), title: stName(c), mins: 2, link: '' }; refresh();
    }); });
    qa('[data-stg]').forEach(function (b) { b.addEventListener('click', function () {
      var k = b.getAttribute('data-stg'); ST2.gloss = (ST2.gloss === k ? '' : k); refresh();
    }); });
    qa('[data-sttm]').forEach(function (b) { b.addEventListener('click', function () {
      var k = b.getAttribute('data-sttm');
      ST2.tm = { kind: k, work: k === 'tabata' ? 20 : 40, rest: k === 'tabata' ? 10 : 20, rounds: k === 'tabata' ? 8 : 5,
        mins: k === 'emom' ? 10 : (k === 'amrap' ? 12 : 0), text: '' }; refresh();
    }); });
    qa('[data-stjoin]').forEach(function (b) { b.addEventListener('click', function () { ST2.join = 'in'; refresh(); }); });
    if (ST2.edit) {
      var c = ST2.edit;
      var rd = function () {
        var v = function (id, d, lo, hi) { var e = q('#' + id); return e ? Math.max(lo, Math.min(hi, Number(e.value) || d)) : d; };
        var ne = q('#ste-name'); if (ne) c.name = String(ne.value || '').trim().slice(0, 50);
        c.work = v('ste-work', c.work, 5, 600); c.rest = v('ste-rest', c.rest, 0, 300);
        c.rounds = v('ste-rounds', c.rounds, 1, 20); c.rrest = v('ste-rrest', c.rrest, 0, 600);
      };
      var addSt = function (st) {
        if (c.st.length >= 30) { stToast(L('الحد الأقصى 30 محطة', 'Max 30 stations')); return; }
        rd(); c.st.push(st); refresh();
      };
      qa('[data-stup]').forEach(function (b) { b.addEventListener('click', function () {
        rd(); var i = Number(b.getAttribute('data-stup')); var t = c.st[i]; c.st[i] = c.st[i - 1]; c.st[i - 1] = t; refresh();
      }); });
      qa('[data-stdn]').forEach(function (b) { b.addEventListener('click', function () {
        rd(); var i = Number(b.getAttribute('data-stdn')); var t = c.st[i]; c.st[i] = c.st[i + 1]; c.st[i + 1] = t; refresh();
      }); });
      qa('[data-stdel]').forEach(function (b) { b.addEventListener('click', function () {
        rd(); c.st.splice(Number(b.getAttribute('data-stdel')), 1); refresh();
      }); });
      var af = q('#ste-addfree');
      if (af) af.addEventListener('click', function () {
        var e = q('#ste-free'); var v = e ? String(e.value || '').trim().slice(0, 40) : '';
        if (v) addSt({ id: '', n: v });
      });
      var se = q('#ste-search'), res = q('#ste-res');
      if (se && res) se.addEventListener('input', function () {
        var t = String(se.value || '').trim().toLowerCase();
        if (t.length < 2) { res.innerHTML = ''; return; }
        var hits = (MOD.ex || []).filter(function (e) { return String(exName(e)).toLowerCase().indexOf(t) !== -1; }).slice(0, 8);
        res.innerHTML = hits.length ? hits.map(function (e) {
          return '<button type="button" data-staddlib="' + esc(e.id) + '" style="display:flex;width:100%;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-top:1px solid rgba(255,255,255,.06);text-align:start">' +
            '<span style="font-size:13.5px">' + esc(exName(e)) + '</span><span style="color:var(--v6-green);font-size:12px">' + L('أضف', 'Add') + '</span></button>';
        }).join('') : '<p class="v6p-hint" style="margin:8px 0">' + L('لا نتائج.', 'No results.') + '</p>';
        Array.prototype.slice.call(res.querySelectorAll('[data-staddlib]')).forEach(function (b) {
          b.addEventListener('click', function () {
            var e2 = exById(b.getAttribute('data-staddlib'));
            addSt({ id: e2 ? e2.id : '', n: exName(e2) });
          });
        });
      });
      var sv = q('#ste-save'), sr = q('#ste-run'), sd = q('#ste-del');
      if (sv) sv.addEventListener('click', function () { rd(); stCommit(c, false); });
      if (sr) sr.addEventListener('click', function () { rd(); stCommit(c, true); });
      if (sd) sd.addEventListener('click', function () {
        var list = stMine(), k = -1;
        list.forEach(function (x, i) { if (x.id === c.id) k = i; });
        if (k >= 0) list.splice(k, 1);
        stSaveMine(); ST2.edit = null; stToast(L('حُذفت المحطات', 'Stations deleted'));
      });
    }
    if (ST2.tm) {
      var t = ST2.tm;
      var rdt = function () {
        var v = function (id, d, lo, hi) { var e = q('#' + id); return e ? Math.max(lo, Math.min(hi, Number(e.value) || d)) : d; };
        t.work = v('stm-work', t.work, 5, 600); t.rest = v('stm-rest', t.rest, 0, 300); t.rounds = v('stm-rounds', t.rounds, 1, 60);
        if (t.kind === 'fortime') { var e2 = q('#stm-mins'); t.mins = e2 ? Math.max(0, Math.min(90, Number(e2.value) || 0)) : 0; }
        else t.mins = v('stm-mins', t.mins, 1, 90);
        var te = q('#stm-text'); if (te) t.text = String(te.value || '').trim().slice(0, 200);
      };
      var go = q('#stm-go');
      if (go) go.addEventListener('click', function () {
        rdt();
        stOpenPlayer(stTmSteps(t), t.kind === 'intervals' ? L('فترات مخصصة', 'Custom intervals') : t.kind.toUpperCase());
      });
      var sh = q('#stm-share');
      if (sh) sh.addEventListener('click', function () {
        rdt();
        var nm = t.kind === 'intervals' ? L('فترات مخصصة', 'Custom intervals') : t.kind.toUpperCase();
        ST2.share = { steps: stTmSteps(t), title: nm, mins: 2, link: '' }; refresh();
      });
    }
    if (ST2.pl) {
      var p = ST2.pl;
      var pp = q('[data-plpause]');
      if (pp) pp.addEventListener('click', function () {
        if (p.run) { stStopTick(); p.run = false; refresh(); return; }
        stPlStart(root);
        pp.textContent = L('إيقاف مؤقت', 'Pause');
      });
      var pf = q('[data-plfin]');
      if (pf) pf.addEventListener('click', function () { stStopTick(); p.done = true; p.run = false; refresh(); });
      var ps = q('[data-plstop]');
      if (ps) ps.addEventListener('click', function () { stStopTick(); ST2.pl = null; refresh(); });
      var pg = q('[data-plagain]');
      if (pg) pg.addEventListener('click', function () { var st0 = p.steps, ti = p.title; ST2.pl = null; stOpenPlayer(st0, ti); });
      var pr = q('[data-plround]');
      if (pr) pr.addEventListener('click', function () {
        p.rounds += 1; var el = q('#stp-rounds'); if (el) el.textContent = String(p.rounds); stBeep(1000, .1);
      });
    }
    if (ST2.share) {
      var S = ST2.share;
      qa('[data-stsm]').forEach(function (b) { b.addEventListener('click', function () {
        S.mins = Number(b.getAttribute('data-stsm')) || 2; S.link = ''; refresh();
      }); });
      var mk = q('#sts-make');
      if (mk) mk.addEventListener('click', function () {
        var base = location.origin + location.pathname;
        var t0 = Date.now() + (S.mins || 2) * 60000;
        S.link = base + '?grp=' + stEnc(S.steps, S.title, t0); refresh();
      });
      var cp = q('#sts-copy');
      if (cp) cp.addEventListener('click', function () {
        var inp = q('#sts-link');
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(S.link);
          else if (inp) { inp.select(); document.execCommand('copy'); }
          stToast(L('تم نسخ الرابط', 'Link copied'));
        } catch (e) { if (inp) inp.select(); }
      });
    }
    if (ST2.join) {
      var jg = q('#stj-go');
      if (jg) jg.addEventListener('click', function () {
        var inp = q('#stj-link'), err = q('#stj-err');
        var v = inp ? String(inp.value || '').trim() : '';
        var code = '';
        try { code = new URL(v).searchParams.get('grp') || ''; } catch (e) { code = v; }
        var g = stDec(code);
        if (!g) { if (err) err.textContent = L('الرابط غير صحيح.', 'That link is not valid.'); return; }
        ST2.join = '';
        stOpenPlayer(g.steps, g.title);
      });
    }
  }
  function stCommit(c, run) {
    if (!String(c.name || '').trim()) { stToast(L('اكتب اسم التمرين أولًا.', 'Name the workout first.')); return; }
    if (!(c.st || []).length) { stToast(L('أضف محطة واحدة على الأقل.', 'Add at least one station.')); return; }
    var list = stMine(), k = -1;
    list.forEach(function (x, i) { if (x.id === c.id) k = i; });
    var rec = { id: c.id, name: String(c.name).slice(0, 50), work: c.work, rest: c.rest, rounds: c.rounds, rrest: c.rrest,
      st: (c.st || []).map(function (x) { return x.id ? { id: x.id, n: stStationName(x) } : { n: stStationName(x) }; }) };
    if (k >= 0) list[k] = rec; else list.push(rec);
    stSaveMine();
    ST2.edit = null;
    if (run) { stOpenPlayer(stSteps(rec), stName(rec)); return; }
    stToast(L('حُفظت المحطات', 'Stations saved'));
  }
  reg('plus-stations', {
    nav: 'train', cta: false, ar: 'محطات وجروب', en: 'Stations',
    render: function (ctx) { C = ctx; loadUser(); return screenStations(); },
    onMount: function (root, ctx) { C = ctx; mountStations(root); }
  });

  /* ============================================================
     اختبارات — كتالوج ADAM+ (adam-plus-tests2.js): 50 اختبار في 9
     فئات (مع «الكل») + بطاريات عسكرية/شرطية. النتايج تقديرية بمعادلات منشورة.
     ============================================================ */
  /* ============================================================
     محرك الاختبارات: صافرة البيب، يو-يو IR1/IR2، 30-15، عدّاد
     تنازلي، ساعة إيقاف، وبطاريات عسكرية. النتايج تقديرية بمعادلات
     منشورة وليست تقييماً طبياً.
     ============================================================ */
  var TS = { cat: 'all', open: '', phase: 'menu', age: '', wt: '', sex: 'm', val: '', flash: '', res: null, err: '' };
  var TS_IV = null, TS_BT = null, TS_WL = null, TS_ST = 0, TS_T0 = 0, TS_EV = [], TS_SCH = null, TS_AC = null, TS_L3 = 0;
  var TS_LV = [7, 8, 8, 9, 9, 10, 10, 11, 11, 11, 12, 12, 13, 13, 13, 14, 14, 15, 15, 16, 16];
  var TS_YY = {
    yoyo1: { rest: 10, b: [[10, 1], [12, 1], [13, 2], [13.5, 3], [14, 4], [14.5, 8], [15, 8], [15.5, 8], [16, 8], [16.5, 8], [17, 8], [17.5, 8], [18, 8], [18.5, 8], [19, 8]] },
    yoyo2: { rest: 10, b: [[13, 1], [15, 1], [16, 2], [16.5, 3], [17, 4], [17.5, 8], [18, 8], [18.5, 8], [19, 8], [19.5, 8], [20, 8], [20.5, 8], [21, 8], [21.5, 8], [22, 8]] }
  };
  /* وصف فصيح للاختبارات التي لها بروتوكول خاص؛ كتالوج ADAM+ القديم كان يكتبها بالعامية */
  var TS_BDESC = {
    acft: 'ديدلفت 3RM، ورمي كرة، وضغط برفع اليدين، وجري السحب والحمل، وبلانك، وجري ميلين. نسخة الجيش الحالية قد تختلف.'
  };
  var TS_BNAME = {
    apft: ['اختبار اللياقة البدنية القديم للجيش الأمريكي (APFT)', 'US Army Physical Fitness Test (legacy APFT)'],
    acft: ['اختبار اللياقة القتالية للجيش الأمريكي (ACFT)', 'US Army Combat Fitness Test (ACFT)'],
    navy: ['اختبار الجاهزية البدنية للبحرية الأمريكية (PRT)', 'US Navy Physical Readiness Test (PRT)'],
    usmc: ['اختبار اللياقة البدنية لمشاة البحرية الأمريكية (PFT)', 'US Marine Corps Physical Fitness Test (PFT)']
  };
  var TS_ARD = {
    beep: 'خطان على بعد 20 متراً. عند كل صافرة يجب الوصول إلى الخط المقابل. تتزايد السرعة كل مستوى حتى يتوقف الاختبار. النتيجة عدد الأشواط المكتملة، ويُقدَّر منها VO2max.',
    yoyo1: 'خطان على بعد 20 متراً، ومنطقة راحة على بعد 5 أمتار خلف خط البداية. جري 20 متراً والعودة (40 متراً) مع الصافرات، ثم 10 ثوانٍ مشي أو هرولة في منطقة الراحة. النتيجة المسافة المقطوعة.',
    yoyo2: 'مثل المستوى الأول بسرعة أعلى وراحة أقصر، وللاعبين المتقدمين. النتيجة المسافة المقطوعة.',
    ift: 'خطان على بعد 40 متراً. جري 30 ثانية مع صافرة عند كل عبور، ثم مشي 15 ثانية، والسرعة تبدأ من 8 كم/س وتزيد نصف كيلومتر كل مرحلة. النتيجة سرعة آخر مرحلة مكتملة (VIFT).',
    cooper: 'أبعد مسافة تُقطع في 12 دقيقة جرياً. تُدخل المسافة بالأمتار ويُقدَّر VO2max بمعادلة كوبر.',
    walk6: 'أبعد مسافة تُقطع في 6 دقائق مشياً بالسرعة المعتادة. مناسب لكبار السن وللتأهيل.',
    ttest: 'أربعة أقماع على شكل حرف T: 10 أمتار إلى الأمام، ثم 5 أمتار جانبياً إلى اليمين، ثم 5 أمتار إلى اليسار، ثم عودة. يُسجَّل الزمن بالثانية.',
    illinois: 'مسار 10 × 5 أمتار بأقماع في المنتصف، وركض متعرج بينها. يُسجَّل الزمن بالثانية.',
    p505: 'جري 10 أمتار، ثم دوران عند خط 15 متراً، ثم جري 5 أمتار في الاتجاه المعاكس. يُسجَّل الزمن بالثانية.',
    sh10x4: 'عشر مرات ذهاب وعودة بين خطين على بعد 4 أمتار. يُسجَّل الزمن الكلي بالثانية.',
    vjump: 'قياس أعلى نقطة تصلها واقفاً، ثم أعلى نقطة بعد القفز، والفرق هو ارتفاع القفزة. أفضل محاولة من ثلاث.',
    slj: 'قفز بالقدمين من الثبات دون جري. تُقاس المسافة من الخط إلى أقرب كعب. أفضل محاولة من ثلاث.',
    medball: 'رمي الكرة الطبية (3 كجم عادة) من فوق الرأس إلى الخلف لأبعد مسافة. تُدخل المسافة بالمتر.',
    sitreach: 'جلوس والرجلان ممدودتان على صندوق القياس، ومدّ الذراعين إلى أبعد نقطة. تُدخل السنتيمترات، وتكون سالبة إذا لم تصل إلى مشط القدم.',
    sdc: 'خمس لفات طول كل منها 50 متراً: عدو، ثم سحب زحافة، ثم جري جانبي، ثم حمل أوزان، ثم عدو. يُسجَّل الزمن الكلي بالثانية.',
    grip: 'بجهاز قياس القبضة: أفضل محاولة من ثلاث لكل يد. يُدخل أعلى رقم بالكيلوجرام.',
    dl3: 'أثقل وزن يُرفع ثلاث مرات بتقنية سليمة، بعد إحماء كامل وبمراقب. يُدخل الوزن بالكيلوجرام.',
    plank: 'ثبات على الساعدين والقدمين بجسم مستقيم لأطول مدة. الساعة تحسب الزمن.',
    wallsit: 'الظهر على الحائط والركبتان بزاوية 90 درجة لأطول مدة. الساعة تحسب الزمن.',
    hang: 'التعلق بالعقلة لأطول مدة. الساعة تحسب الزمن.',
    balance: 'الوقوف على رجل واحدة والعينان مغمضتان (أو مفتوحتان للمبتدئ). يتوقف الزمن عند لمس القدم الأخرى الأرض.',
    pullups: 'أكبر عدد عقلة كاملة دون تأرجح. يُدخل العدد.',
    pushups: 'أكبر عدد ضغط صحيح في 60 ثانية، وينزل الصدر حتى زاوية 90 درجة للكوع.',
    pushups2: 'أكبر عدد ضغط صحيح في دقيقتين، وينزل الصدر حتى زاوية 90 درجة للكوع.',
    hrpush: 'الضغط مع رفع اليدين: ينزل الصدر إلى الأرض، وتُرفع اليدان لحظة، ثم يُدفع لأعلى. أكبر عدد في دقيقتين.',
    rm1: 'مجموعة قريبة من الإرهاق بين تكرارين وعشرة، والحاسبة تقدّر أقصى وزن لمرة واحدة بمعادلتَي إبلي وبرزيكي.',
    css: 'سباحة 400 متر، ثم 200 متر، بأقصى مجهود، مع راحة من 10 إلى 15 دقيقة بينهما. تُحسب سرعة العتبة وزمن 100 متر المناسب للتدريب.',
    rock: 'مشي ميل بأسرع مشي ثابت، ثم قياس النبض في النهاية. يُقدَّر VO2max بمعادلة روكبورت.',
    run800: 'اجرِ 800 متر بأقصى سرعة على مضمار. سجّل الزمن بالساعة، أو أدخله يدوياً إذا وقّته غيرك.',
    run1500: 'اجرِ 1500 متر بأقصى سرعة. سجّل الزمن بالساعة، أو أدخله يدوياً إذا وقّته غيرك.',
    run1mi: 'اجرِ ميلاً واحداً (1609 أمتار) بأقصى سرعة. سجّل الزمن بالساعة، أو أدخله يدوياً إذا وقّته غيرك.',
    run15: 'اجرِ 2.4 كم (1.5 ميل) بأقصى سرعة. الساعة تحسب الزمن، ويُقدَّر منه VO2max بمعادلة المسافة.',
    run2mi: 'اجرِ ميلين (3.2 كم) بأقصى سرعة. سجّل الزمن بالساعة، أو أدخله يدوياً إذا وقّته غيرك.',
    run3mi: 'اجرِ ثلاثة أميال (4.8 كم) بأقصى سرعة. سجّل الزمن بالساعة، أو أدخله يدوياً إذا وقّته غيرك.',
    run5k: 'اجرِ 5 كم بأقصى سرعة. سجّل الزمن بالساعة، أو أدخله يدوياً إذا وقّته غيرك.',
    sp30: 'عدو 30 متراً من بداية ثابتة. الأدق أن يوقّت لك شخص آخر عند خط النهاية، وإلا فأدخل الزمن يدوياً.',
    sp60: 'عدو 60 متراً من بداية ثابتة. الأدق أن يوقّت لك شخص آخر عند خط النهاية، وإلا فأدخل الزمن يدوياً.',
    sp100: 'عدو 100 متر من بداية ثابتة. الأدق أن يوقّت لك شخص آخر عند خط النهاية، وإلا فأدخل الزمن يدوياً.',
    sp300: 'عدو 300 متر بأقصى سرعة، ويُستخدم في بطاريات الشرطة والأكاديميات. سجّل الزمن أو أدخله يدوياً.',
    sp400: 'دورة كاملة على المضمار (400 متر) بأقصى سرعة. سجّل الزمن أو أدخله يدوياً.',
    situps: 'أكبر عدد جلوس من الرقود في 60 ثانية، واليدان متشابكتان خلف الرأس والركبتان مثنيتان. العدّاد ينتهي بصافرة ثم تُدخل العدد.',
    situps2: 'أكبر عدد جلوس من الرقود في دقيقتين بالطريقة نفسها. العدّاد ينتهي بصافرة ثم تُدخل العدد.',
    squats: 'أكبر عدد سكوات بوزن الجسم إلى وضع التوازي، أي فخذ موازٍ للأرض، في 60 ثانية. ثم تُدخل العدد.',
    burpees: 'أكبر عدد بيربي كامل، وهو قرفصاء ثم دفع ثم قفز، في 60 ثانية. ثم تُدخل العدد.',
    chair: 'أكبر عدد وقوف وجلوس على كرسي بلا مسند للذراعين في 30 ثانية. مناسب لكبار السن وللتأهيل.',
    swim50: 'اسبح 50 متراً بأقصى سرعة. الأدق أن يوقّت لك شخص آخر، وإلا فأدخل الزمن يدوياً.',
    swim200: 'اسبح 200 متر بأقصى سرعة. سجّل الزمن أو أدخله يدوياً.',
    swim400: 'اسبح 400 متر بأقصى سرعة. سجّل الزمن أو أدخله يدوياً.',
    cswim: 'اسبح أبعد مسافة في 12 دقيقة. العدّاد ينتهي بصافرة ثم تُدخل المسافة بالأمتار.',
    row2k: 'على جهاز التجديف: 2000 متر بأقصى سرعة. أدخل زمن الجهاز إن كان أدق.'
  };

  function tsD() { return MOD.tests || MODP.tests || null; }
  function tsList() { var d = tsD(); return d ? (d.TESTS || []) : []; }
  function tsCats() { var d = tsD(); return d ? (d.TEST_CATS || []) : [['all', 'الكل', 'All']]; }
  function tsBats() { var d = tsD(); return d ? (d.BATTERIES || []) : []; }
  function tsCustoms() { if (!ST.s) return []; if (!Array.isArray(ST.s.ctests)) ST.s.ctests = []; return ST.s.ctests; }
  function tsAll() {
    return tsList().concat(tsCustoms().map(function (x) {
      return { k: x.k, cat: 'custom', ar: x.name, en: x.name, type: 'val', hi: x.hi ? 1 : 0, u: 'x', unit: x.unit || '', ar2: '', en2: '', custom: 1 };
    }));
  }
  function tsTest(k) { var l = tsAll(), i; for (i = 0; i < l.length; i++) if (l[i].k === k) return l[i]; return null; }
  function tsHist() { if (!ST.s) return []; if (!Array.isArray(ST.s.tests)) ST.s.tests = []; return ST.s.tests; }
  function tsSaveE(e) { var h = tsHist(); e.d = e.d || stamp(); h.unshift(e); if (ST.s) ST.s.tests = h.slice(0, 80); save(); }
  function tsUnitName(t) {
    if (!t) return '';
    if (t.custom || t.unit !== undefined) return t.unit ? un(t.unit, t.unit) : '';
    var m = { rep: ['تكرار', 'reps'], m: ['متر', 'm'], s: ['زمن', 'time'], sec: ['ثانية', 's'], shut: ['شوط', 'shuttle'], kmh: ['كم/س', 'km/h'], kg: ['كجم', 'kg'], cm: ['سم', 'cm'], x: ['', ''] };
    var x = m[t.u] || ['', ''];
    return x[0] ? un(x[0], x[1]) : '';
  }
  function tsValTxt(t, v) {
    if (!t) return nb(v);
    if (t.u === 's') return nb(tsMmss(v));
    if (t.u === 'sec') return nb(v) + ' ' + un('ثانية', 's');
    if (t.u === 'rep') return nb(v) + ' ' + un('تكرار', 'reps');
    if (t.u === 'm') return nb(v) + ' ' + un('متر', 'm');
    if (t.u === 'kg') return nb(v) + ' ' + un('كجم', 'kg');
    if (t.u === 'cm') return nb(v) + ' ' + un('سم', 'cm');
    if (t.u === 'kmh') return nb(v) + ' ' + un('كم/س', 'km/h');
    if (t.custom || t.unit !== undefined) return nb(v) + (t.unit ? ' ' + un(t.unit, t.unit) : '');
    return nb(v);
  }
  function tsEntryTxt(e) {
    var t = tsTest(e.k);
    if (e.k === 'beep') return L('المستوى ', 'Level ') + nb(e.lv) + L(' · الشوط ', ' · shuttle ') + nb(e.sh);
    if (e.k === 'css') return nb(tsMmss(e.v)) + ' ' + un('/ 100 م', '/100 m');
    if (e.k === 'rock') return 'VO2max ≈ ' + nb(e.v);
    return tsValTxt(t, e.v);
  }
  function tsDesc(t) {
    if (!t) return '';
    if (TS_ARD[t.k]) return L(TS_ARD[t.k], '');
    if (t.type === 'count') return L('أكبر عدد صحيح في ' + t.secs + ' ثانية. عدّاد تنازلي ينتهي بصافرة، ثم تُدخل العدد.', 'Max clean reps in ' + t.secs + ' s. A countdown ends with a beep, then you enter the count.');
    if (t.type === 'dist') return L('أبعد مسافة في ' + Math.round(t.secs / 60) + ' دقيقة. عدّاد تنازلي ينتهي بصافرة، ثم تُدخل المسافة بالأمتار.', 'Farthest distance in ' + Math.round(t.secs / 60) + ' min. A countdown ends with a beep, then you enter metres.');
    if (t.type === 'watch') return L('سجّل زمنك بساعة الإيقاف داخل الشاشة، أو أدخل الزمن يدوياً إذا وقّته غيرك. الأفضل أقل زمن.', 'Time yourself with the in-screen stopwatch, or enter the time if someone else timed you. Lower is better.');
    if (t.type === 'val') return L('قِس النتيجة وفق البروتوكول، ثم أدخل الرقم.', 'Measure it, then enter the number.');
    if (t.type === 'calc') return L('تُدخل الأرقام المطلوبة وتُحسب النتيجة.', 'Enter the inputs and the result is computed.');
    return L('اتبع البروتوكول ثم سجّل النتيجة.', 'Follow the protocol, then log the result.');
  }
  function tsMmss(sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  function tsSpd(lv) { return 8.5 + 0.5 * (lv - 1); }
  function tsLvOf(g) {
    var acc = 0, l;
    for (l = 1; l <= TS_LV.length; l++) { if (g <= acc + TS_LV[l - 1]) return { lv: l, sh: g - acc, of: TS_LV[l - 1] }; acc += TS_LV[l - 1]; }
    return { lv: TS_LV.length, sh: TS_LV[TS_LV.length - 1], of: TS_LV[TS_LV.length - 1] };
  }
  function tsRate(e) {
    var p = (ST.s && ST.s.profile) || {}, age = Number(p.age) || 0;
    var sx = p.sex === 'f' ? 'f' : (p.sex === 'm' ? 'm' : ''), d = tsD(), i = 0, row, lab;
    if (!d || !sx || !(age > 0)) return '';
    var who = L((sx === 'f' ? 'سيدة' : 'رجل') + '، ' + age + ' سنة', (sx === 'f' ? 'female' : 'male') + ', ' + age + 'y');
    var vo2 = e.k === 'rock' ? e.v : e.x;
    if (vo2 > 0 && d.VO2_NORMS && age >= 20 && age < 80) {
      row = d.VO2_NORMS[sx][Math.min(5, Math.floor((age - 20) / 10))]; lab = d.VO2_LABELS || [];
      while (i < row.length && vo2 >= row[i]) i++;
      return lab[i] ? L('تصنيف VO2max (' + who + '): ', 'VO2max rating (' + who + '): ') + L(lab[i][0], lab[i][1]) : '';
    }
    if ((e.k === 'pushups' || e.k === 'pushups2' || e.k === 'hrpush') && d.PUSH_NORMS && age >= 17) {
      var band = age < 20 ? 0 : (age >= 60 ? 5 : Math.floor(age / 10) - 1);
      row = d.PUSH_NORMS[sx][band]; lab = d.PUSH_LABELS || [];
      while (i < row.length && e.v >= row[i]) i++;
      return lab[i] ? L('تصنيف الضغط (' + who + '): ', 'Push-up rating (' + who + '): ') + L(lab[i][0], lab[i][1]) : '';
    }
    return '';
  }
  /* ---------- الصوت والاهتزاز ---------- */
  function tsACtx() {
    if (TS_AC) return TS_AC;
    try { var A = window.AudioContext || window.webkitAudioContext; if (A) TS_AC = new A(); } catch (e) { TS_AC = null; }
    return TS_AC;
  }
  function tsTone(f, ms, delay) {
    var c = tsACtx(); if (!c) return;
    try {
      if (c.state === 'suspended') c.resume();
      var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + ms / 1000 + 0.03);
    } catch (e) { /* لا صوت */ }
  }
  function tsBuzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* تجاهل */ } }
  function tsSay(txt) {
    try { if (window.sayCue) { window.sayCue(txt, false); return; } } catch (e) { /* تجاهل */ }
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(txt));
    } catch (e) { /* تجاهل */ }
  }
  function tsLock(on) {
    try {
      if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { TS_WL = w; }).catch(function () {});
      if (!on && TS_WL) { TS_WL.release(); TS_WL = null; }
    } catch (e) { /* تجاهل */ }
  }
  function tsStopAll() {
    if (TS_IV) { clearInterval(TS_IV); TS_IV = null; }
    if (TS_BT) { clearTimeout(TS_BT); TS_BT = null; }
    TS_SCH = null; TS_EV = []; TS_L3 = 0;
    tsLock(false);
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* تجاهل */ }
  }
  /* ---------- المعادلات ---------- */
  function tsBeepEvents() {
    var out = [], t = 0, g = 0;
    TS_LV.forEach(function (n, i) {
      var d = 20 / (tsSpd(i + 1) / 3.6), s;
      for (s = 1; s <= n; s++) { g++; t += d; out.push({ at: t * 1000, g: g, last: s === n }); }
    });
    return out;
  }
  function tsVo2Beep(c, age) {
    if (c < 1) return 0;
    var S_ = tsSpd(tsLvOf(c).lv), A = Number(age) || 28;
    var v = A >= 18 ? 5.857 * S_ - 19.458 : 31.025 + 3.238 * S_ - 3.248 * A + 0.1536 * S_ * A;
    return Math.max(0, Math.round(v * 10) / 10);
  }
  function tsVo2Yo(k, dist) { return dist > 0 ? Math.round((k === 'yoyo2' ? dist * 0.0136 + 45.3 : dist * 0.0084 + 36.4) * 10) / 10 : 0; }
  function tsVo2Ift(v, p) { if (!v || !p || !(p.a >= 8 && p.a <= 90 && p.w > 0)) return 0; return Math.round((28.3 - 2.15 * p.g - 0.741 * p.a - 0.0357 * p.w + 0.0586 * p.a * v + 1.03 * v) * 10) / 10; }
  function tsVo2Run(sec) { return sec > 0 ? Math.round((483 / (sec / 60) + 3.5) * 10) / 10 : 0; }
  function tsVo2Cooper(m) { return Math.max(0, Math.round(((Number(m) - 504.9) / 44.73) * 10) / 10); }
  function tsSched(k) {
    var e = [], sh = [], ts = 0, last = 0, s;
    if (k === 'ift') {
      for (s = 1; s <= 30; s++) {
        var st = (s - 1) * 45000, v = 8 + 0.5 * (s - 1), dd = 40 / (v / 3.6) * 1000, q;
        if (s > 1) e.push({ at: st, f: 900, d: 260, say: v.toFixed(1) + ' km/h' });
        for (q = 1; q * dd < 29800; q++) e.push({ at: st + q * dd, f: 800, d: 120 });
        e.push({ at: st + 30000, f: 1100, d: 240, dbl: 1, say: L('امشِ', 'Walk') });
        sh.push({ sp: v, ts: st, te: st + 30000 });
      }
      return { k: k, ev: e.sort(function (a, b) { return a.at - b.at; }), sh: sh, cycle: 45000 };
    }
    var Y = TS_YY[k], q2;
    Y.b.forEach(function (b) {
      for (q2 = 0; q2 < b[1]; q2++) { var d = 40 / (b[0] / 3.6) * 1000; sh.push({ sp: b[0], ts: ts, te: ts + d }); ts += d + Y.rest * 1000; }
    });
    sh.forEach(function (x, j) {
      if (j > 0) e.push({ at: x.ts, f: 900, d: 260, say: x.sp !== last ? x.sp + ' km/h' : '' });
      e.push({ at: x.ts + (x.te - x.ts) / 2, f: 800, d: 140 });
      e.push({ at: x.te, f: 1100, d: 240, dbl: 1 });
      last = x.sp;
    });
    return { k: k, ev: e, sh: sh, rest: Y.rest * 1000 };
  }
  /* ---------- أدوات الشاشة الحية ---------- */
  function tsSet(id, txt) { var e = document.getElementById(id); if (e && e.textContent !== txt) e.textContent = txt; }
  function tsBar(f) { var b = document.getElementById('tt-bar'); if (b) b.style.width = Math.round(Math.min(1, Math.max(0, f)) * 100) + '%'; }
  function tsLive() { return !!document.getElementById('tt-big'); }
  function tsCountdown(startAt, onGo) {
    function tick() {
      if (!tsLive()) { tsStopAll(); return; }
      var s = Math.ceil((startAt - Date.now()) / 1000);
      if (s > 0) {
        tsSet('tt-big', String(s));
        tsSet('tt-sub', L('استعد', 'Get ready'));
        if (TS_L3 !== s) { TS_L3 = s; tsTone(660, 90); }
      } else {
        if (TS_IV) { clearInterval(TS_IV); TS_IV = null; }
        onGo();
      }
    }
    if (TS_IV) clearInterval(TS_IV);
    TS_L3 = 0;
    TS_IV = setInterval(tick, 100);
    tick();
  }
  /* ---------- صافرة البيب ---------- */
  function tsStartBeep() {
    TS_EV = tsBeepEvents(); tsLock(true);
    TS.phase = 'run'; TS_T0 = Date.now() + 5000; TS.done = 0;
    refresh();
    tsCountdown(TS_T0, function () {
      tsTone(1000, 300); tsBuzz(80);
      tsRunBeep(0);
      TS_IV = setInterval(tsTickBeep, 100);
    });
  }
  function tsRunBeep(i) {
    if (i >= TS_EV.length) { TS_BT = setTimeout(function () { tsFinishBeep(1); }, 600); return; }
    TS_BT = setTimeout(function () {
      if (!tsLive()) { tsStopAll(); return; }
      var e = TS_EV[i];
      tsTone(e.last ? 1100 : 900, e.last ? 320 : 220);
      if (e.last) tsTone(1100, 220, 0.34);
      tsBuzz(60);
      if (e.last && i + 1 < TS_EV.length) tsSay(L('المستوى ', 'Level ') + tsLvOf(e.g + 1).lv);
      TS.done = e.g;
      tsRunBeep(i + 1);
    }, Math.max(0, TS_T0 + TS_EV[i].at - Date.now()));
  }
  function tsTickBeep() {
    if (!tsLive()) { tsStopAll(); return; }
    var now = Date.now() - TS_T0, n = 0;
    while (n < TS_EV.length && TS_EV[n].at <= now) n++;
    var cur = Math.min(n + 1, TS_EV.length), inf = tsLvOf(cur);
    tsSet('tt-big', L('المستوى ', 'Level ') + inf.lv);
    tsSet('tt-sub', L('الشوط ', 'Shuttle ') + inf.sh + ' / ' + inf.of + ' · ' + tsSpd(inf.lv).toFixed(1) + ' km/h');
    var a = n > 0 ? TS_EV[n - 1].at : 0, b = TS_EV[Math.min(n, TS_EV.length - 1)].at;
    tsBar((now - a) / Math.max(1, b - a));
    tsSet('tt-mini', L('الوقت ', 'Elapsed ') + tsMmss(now / 1000));
  }
  function tsFinishBeep(forceAll) {
    var now = Date.now() - TS_T0, n = 0;
    while (n < TS_EV.length && TS_EV[n].at <= now) n++;
    var c = forceAll ? TS_EV.length : n;
    tsStopAll();
    var inf = c ? tsLvOf(c) : { lv: 0, sh: 0 }, x = tsVo2Beep(c, TS.age);
    TS.phase = 'result';
    if (c) {
      TS.res = { h1: nb(c * 20), h2: un('متر', 'm'), sub: L('المستوى ', 'Level ') + nb(inf.lv) + L(' · الشوط ', ' · shuttle ') + nb(inf.sh), x: x, entry: { k: 'beep', v: c, lv: inf.lv, sh: inf.sh, x: x } };
    } else {
      TS.res = { h1: nb(0), h2: un('شوط', 'shuttle'), sub: L('لم يكتمل شوط واحد', 'No shuttle completed'), x: 0, entry: null };
    }
    refresh();
  }
  /* ---------- يو-يو و30-15 ---------- */
  function tsStartShuttle(k) {
    TS_SCH = tsSched(k); TS_EV = TS_SCH.ev; tsLock(true);
    TS.phase = 'run'; TS_T0 = Date.now() + 5000;
    refresh();
    tsCountdown(TS_T0, function () {
      tsTone(1000, 300); tsBuzz(80);
      tsRunEv(0);
      TS_IV = setInterval(tsTickShuttle, 100);
    });
  }
  function tsRunEv(i) {
    if (i >= TS_EV.length) { TS_BT = setTimeout(tsFinishShuttle, 800); return; }
    TS_BT = setTimeout(function () {
      if (!tsLive()) { tsStopAll(); return; }
      var e = TS_EV[i];
      tsTone(e.f, e.d);
      if (e.dbl) tsTone(e.f, 220, 0.34);
      tsBuzz(60);
      if (e.say) tsSay(e.say);
      tsRunEv(i + 1);
    }, Math.max(0, TS_T0 + TS_EV[i].at - Date.now()));
  }
  function tsTickShuttle() {
    if (!tsLive() || !TS_SCH) { tsStopAll(); return; }
    var now = Date.now() - TS_T0, sh = TS_SCH.sh, big = '', sub = '', f = 0, s, w, j = 0;
    if (TS_SCH.k === 'ift') {
      s = Math.min(sh.length, Math.floor(now / 45000) + 1);
      w = now - (s - 1) * 45000;
      if (w < 30000) {
        big = sh[s - 1].sp.toFixed(1) + ' km/h';
        sub = L('المرحلة ', 'Stage ') + s + L(' · جري ', ' · run ') + Math.ceil((30000 - w) / 1000) + ' s';
        f = w / 30000;
      } else {
        big = L('مشي ', 'Walk ') + Math.ceil((45000 - w) / 1000);
        sub = L('المرحلة ', 'Stage ') + s + L(' مكتملة', ' done');
        f = (w - 30000) / 15000;
      }
    } else {
      while (j < sh.length - 1 && sh[j].te <= now) j++;
      s = sh[j];
      if (now >= s.ts) {
        big = s.sp + ' km/h';
        sub = L('الشوط ', 'Shuttle ') + (j + 1) + ' · ' + (j * 40) + L(' م', ' m');
        f = (now - s.ts) / (s.te - s.ts);
      } else {
        big = L('راحة ', 'Rest ') + Math.ceil((s.ts - now) / 1000);
        sub = L('الشوط التالي ', 'Next shuttle ') + (j + 1) + ' · ' + (j * 40) + L(' م', ' m');
        f = 1 - (s.ts - now) / (TS_SCH.rest || 10000);
      }
    }
    tsSet('tt-big', big); tsSet('tt-sub', sub); tsBar(f);
    tsSet('tt-mini', L('الوقت ', 'Elapsed ') + tsMmss(now / 1000));
  }
  function tsFinishShuttle() {
    if (!TS_SCH) return;
    var now = Date.now() - TS_T0, k = TS_SCH.k, n = TS_SCH.sh.filter(function (x) { return x.te <= now; }).length;
    var v = n ? TS_SCH.sh[n - 1].sp : 0, dist = n * 40;
    tsStopAll();
    TS.phase = 'result';
    if (k === 'ift') {
      var x = tsVo2Ift(v, TS.prof);
      TS.res = v
        ? { h1: nb(v), h2: un('كم/س', 'km/h'), sub: L('المرحلة ', 'Stage ') + nb(n) + L(' · السرعة النهائية VIFT', ' · final speed VIFT'), x: x, entry: { k: k, v: v, x: x } }
        : { h1: nb(0), h2: un('كم/س', 'km/h'), sub: L('لم تكتمل مرحلة واحدة', 'No stage completed'), x: 0, entry: null };
    } else {
      var y = tsVo2Yo(k, dist);
      TS.res = n
        ? { h1: nb(dist), h2: un('متر', 'm'), sub: L('أشواط مكتملة ', 'Shuttles completed ') + nb(n) + L(' · آخر سرعة ', ' · last speed ') + nb(v) + ' ' + un('كم/س', 'km/h'), x: y, entry: { k: k, v: dist, x: y, sp: v } }
        : { h1: nb(0), h2: un('متر', 'm'), sub: L('لم يكتمل شوط واحد', 'No shuttle completed'), x: 0, entry: null };
    }
    refresh();
  }
  /* ---------- عدّاد تنازلي وساعة إيقاف ---------- */
  function tsStartCount(secs) {
    tsLock(true); TS.phase = 'run'; refresh();
    TS_T0 = Date.now() + 5000;
    tsCountdown(TS_T0, function () {
      tsTone(1000, 300); tsBuzz(80);
      var end = Date.now() + secs * 1000, lastMin = -1;
      TS_IV = setInterval(function () {
        if (!tsLive()) { tsStopAll(); return; }
        var left = Math.ceil((end - Date.now()) / 1000);
        tsSet('tt-big', tsMmss(left));
        tsSet('tt-sub', L('الوقت المتبقي', 'Time left'));
        tsBar(1 - Math.max(0, left) / secs);
        if (secs >= 120 && left > 0 && left % 60 === 0 && left !== lastMin) { lastMin = left; tsTone(700, 160); tsSay(L('بقي ', '') + (left / 60) + L(' دقيقة', ' min left')); }
        if (left <= 3 && left > 0 && TS_L3 !== left) { TS_L3 = left; tsTone(660, 90); }
        if (left <= 0) {
          tsStopAll();
          tsTone(660, 140); tsTone(880, 140, 0.16); tsTone(1100, 380, 0.32); tsBuzz([200, 100, 300]);
          TS.phase = 'enter'; TS.val = ''; refresh();
        }
      }, 200);
    });
  }
  function tsStartWatch(dec) {
    tsLock(true); TS.phase = 'run'; refresh();
    TS_T0 = Date.now() + 5000;
    tsCountdown(TS_T0, function () {
      tsTone(1000, 300); tsBuzz(80);
      TS_ST = Date.now();
      TS_IV = setInterval(function () {
        if (!tsLive()) { tsStopAll(); return; }
        var sec = (Date.now() - TS_ST) / 1000;
        tsSet('tt-big', dec ? sec.toFixed(dec === 2 ? 2 : 1) : tsMmss(sec));
        tsSet('tt-sub', L('ساعة إيقاف', 'Stopwatch'));
      }, dec ? 60 : 200);
    });
  }
  function tsStopWatch(t) {
    var ms = TS_ST ? Date.now() - TS_ST : 0, dec = t.dec || 0;
    tsStopAll();
    var sec = dec ? Math.round(ms / (dec === 2 ? 10 : 100)) / (dec === 2 ? 100 : 10) : Math.round(ms / 1000);
    tsShowTimed(t, sec);
  }
  function tsShowTimed(t, sec) {
    TS.phase = 'result';
    var x = t.vo2 === 'run' ? tsVo2Run(sec) : 0;
    TS.res = { h1: nb(t.u === 's' ? tsMmss(sec) : sec), h2: t.u === 's' ? '' : (tsUnitName(t) || ''), sub: L('الزمن', 'Time'), x: x, entry: { k: t.k, v: sec } };
    if (x) TS.res.entry.x = x;
    refresh();
  }
  /* ---------- الحاسبات ---------- */
  function tsParseTime(v) { v = String(v == null ? '' : v).trim().replace(',', '.'); if (!v) return NaN; if (v.indexOf(':') >= 0) { var p = v.split(':'); return Number(p[0]) * 60 + Number(p[1]); } return Number(v); }
  function tsDoCalc(t) {
    var g = function (id) { var e = document.getElementById('tt-in-' + id); return e ? Number(String(e.value).replace(',', '.')) : NaN; };
    var bad = function (ar, en) { TS.err = L(ar, en); refresh(); };
    TS.err = '';
    if (t.k === 'rm1') {
      var w = g('w'), r = g('r');
      if (!(w > 0 && w <= 500) || !(r >= 1 && r <= 10)) { bad('اكتب وزناً صحيحاً وعدد تكرارات من 1 إلى 10، فالتقدير موثوق في هذا المدى فقط.', 'Enter a valid weight and 1-10 reps; the estimate is only reliable in that range.'); return; }
      var ep = Math.round(w * (1 + r / 30) * 10) / 10, br = Math.round(w * 36 / (37 - r) * 10) / 10;
      TS.res = { h1: nb(ep), apx: 1, h2: un('كجم', 'kg'), lab: 'Epley', in: nb(w) + ' ' + un('كجم', 'kg') + L(' × ', ' × ') + nb(r) + ' ' + L(r <= 2 ? 'تكرار' : 'تكرارات', r <= 2 ? 'rep' : 'reps'), sub: 'Brzycki ≈ ' + nb(br) + ' ' + un('كجم', 'kg'), note: L('تقدير فقط، ولا تجرّب أقصى وزن دون مراقب.', 'An estimate only; do not test a true max without a spotter.'), entry: { k: t.k, v: ep } };
    } else if (t.k === 'css') {
      var a = g('a'), b = g('b');
      if (!(a > 0 && b > 0 && a > b)) { bad('زمن 400 متر يجب أن يكون أكبر من زمن 200 متر.', 'The 400 m time must be longer than the 200 m time.'); return; }
      var sp = 200 / (a - b), pace = Math.round(100 / sp);
      TS.res = { h1: nb(tsMmss(pace)), h2: un('لكل 100 م', 'per 100 m'), in: nb(tsMmss(b)) + L(' لمسافة 200 م', ' over 200 m') + L(' · ', ' · ') + nb(tsMmss(a)) + L(' لمسافة 400 م', ' over 400 m'), sub: L('السرعة الحرجة ', 'Critical speed ') + nb(sp.toFixed(2)) + ' ' + un('م/ث', 'm/s'), note: L('اسبح مجموعات العتبة قريباً من هذا الإيقاع.', 'Swim threshold sets close to this pace.'), entry: { k: t.k, v: pace } };
    } else if (t.k === 'rock') {
      var T = g('t'), hr = g('h'), A = g('a'), W = g('w'), G = g('g') >= 1 ? 1 : 0;
      if (!(T > 0 && hr > 0 && A > 0 && W > 0)) { bad('اكتب كل الخانات.', 'Fill in every field.'); return; }
      if (T < 5 || T > 40 || hr < 40 || hr > 220 || A < 10 || A > 100 || W < 25 || W > 300) { bad('راجع الأرقام: الزمن من 5 إلى 40 دقيقة، والنبض من 40 إلى 220، والسن من 10 إلى 100، والوزن من 25 إلى 300 كجم.', 'Check the numbers: time 5-40 min, heart rate 40-220, age 10-100, weight 25-300 kg.'); return; }
      var v = Math.round((132.853 - 0.0769 * W * 2.20462 - 0.3877 * A + 6.315 * G - 3.2649 * T - 0.1565 * hr) * 10) / 10;
      if (!(v >= 5 && v <= 90)) { bad('النتيجة خارج المدى المنطقي، فراجع الأرقام المدخلة.', 'The result is outside a plausible range; check the inputs.'); return; }
      TS.res = { h1: nb(v), apx: 1, ubelow: 1, h2: un('مل/كجم/د', 'ml/kg/min'), lab: 'Rockport', in: nb(T) + L(' دقيقة', ' min') + L(' · ', ' · ') + L('نبض ', 'HR ') + nb(hr) + L(' · ', ' · ') + L('وزن ', 'weight ') + nb(W) + ' ' + un('كجم', 'kg'), sub: L('تقدير من مشي ميل واحد', 'Estimated from a 1-mile walk'), entry: { k: t.k, v: v } };
    }
    TS.phase = 'result'; refresh();
  }
  /* ---------- الشاشات ---------- */
  function tsField(id, label, val, type, step) {
    return '<label class="v6p-field"><span>' + esc(label) + '</span><input class="v6p-input" id="' + id + '" type="' + (type || 'text') + '"' + (type === 'number' ? ' inputmode="decimal"' : '') + (step ? ' step="' + step + '"' : '') + ' value="' + esc(val == null ? '' : val) + '"></label>';
  }
  function tsHistRow(e, idx) {
    var t = tsTest(e.k), h = tsHist(), prev = null, i, arrow = '';
    for (i = idx + 1; i < h.length; i++) if (h[i].k === e.k) { prev = h[i]; break; }
    if (prev && typeof e.v === 'number' && typeof prev.v === 'number' && e.v !== prev.v) {
      var better = t && t.hi ? e.v > prev.v : e.v < prev.v;
      arrow = ' <span style="color:' + (better ? '#3ce884' : '#f0a92e') + '">' + (better ? '▲' : '▼') + '</span>';
    }
    var rate = idx === 0 ? tsRate(e) : '';
    return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + esc(t ? L(t.ar, t.en) : e.k) + '</b>' +
      '<small>' + esc(e.d || '') + (rate ? ' · ' + esc(rate) : '') + '</small></span>' +
      '<span class="v6-rv">' + tsEntryTxt(e) + arrow + '</span>' +
      '<button type="button" class="v6p-btn ghost" data-tsdel="' + esc((e.d || '') + '|' + e.k + '|' + e.v) + '" style="width:auto;flex:0 0 auto;padding:6px 11px;font-size:12px;margin-inline-start:6px">' + L('حذف', 'Delete') + '</button></div>';
  }
  function tsMenu() {
    var list = tsAll(), cats = tsCats(), bats = tsBats(), cs = tsCustoms();
    var h = headBack(L('اختبارات', 'Tests'), L('قِس، سجّل، وقارن بالمرة السابقة', 'Measure, log, compare with last time'), '');
    if (!list.length) { h += emptyBox('timer', L('يُحمَّل كتالوج الاختبارات', 'Loading the test catalogue'), L('إذا بقيت هذه الرسالة فالملف adam-plus-tests2.js لم يُحمَّل.', 'If this stays, adam-plus-tests2.js did not load.'), ''); return body(h); }
    var chips = cats.concat([['custom', 'اختباراتي', 'My tests']]);
    h += '<div class="v6p-chips wrap" style="margin-bottom:10px">' + chips.map(function (c) {
      return '<button type="button" class="' + (TS.cat === c[0] ? 'on' : '') + '" data-tscat="' + esc(c[0]) + '">' + esc(L(c[1], c[2])) + '</button>';
    }).join('') + '</div>';
    if ((TS.cat === 'all' || TS.cat === 'mil') && bats.length) {
      h += '<div class="v6p-sec-row"><h2><span>' + L('بطاريات عسكرية وشرطية', 'Military and police batteries') + '</span><i class="v6p-cntchip">' + L(nb(bats.length) + ' ' + stPlural(bats.length, 'بطارية', 'بطاريات'), bats.length + ' batteries') + '</i></h2></div>';
      h += bats.map(function (b) {
        var bnm = TS_BNAME[b.k] ? L(TS_BNAME[b.k][0], TS_BNAME[b.k][1]) : L(b.ar, b.en);
        return '<div class="v6p-card"><b>' + esc(bnm) + '</b><p class="v6p-hint" style="margin:6px 0 10px">' + esc(TS_BDESC[b.k] ? L(TS_BDESC[b.k], b.en2) : L(b.ar2, b.en2)) + '</p>' +
          '<div class="v6p-chips wrap">' + b.ev.map(function (k, i) {
            var t = tsTest(k);
            return '<button type="button" data-tsopen="' + esc(k) + '">' + nb(i + 1) + '. ' + esc(t ? L(t.ar, t.en) : k) + '</button>';
          }).join('') + '</div></div>';
      }).join('');
      h += '<p class="v6p-hint">' + L('كل حدث يُسجَّل في اختباره المستقل. لا توجد جداول درجات هنا عن قصد، لأن المعايير تختلف بين الجهات وبين السن والنوع وتتغير، فارجع إلى المعيار الرسمي الحالي لجهتك.', 'Each event logs on its own test. No scoring tables on purpose: standards differ by institution, age and sex and change over time, so check your institution current official standard.') + '</p>';
    }
    if (TS.cat === 'custom') {
      h += '<div class="v6p-card"><b>' + L('اختبار خاص بك', 'Your own test') + '</b>' +
        '<p class="v6p-hint" style="margin:6px 0 10px">' + L('اكتب الاسم والوحدة، وحدّد هل الأفضل أعلى أم أقل، ثم سجّل نتائجه وقارنها.', 'Name it, give a unit, say whether higher or lower is better, then log and compare.') + '</p>' +
        tsField('ts-cname', L('اسم الاختبار', 'Test name'), '') +
        tsField('ts-cunit', L('الوحدة', 'Unit'), '') +
        '<label class="v6p-field"><span>' + L('الأفضل', 'Better') + '</span><select class="v6p-input" id="ts-chi"><option value="1">' + L('الأعلى', 'Higher') + '</option><option value="0">' + L('الأقل', 'Lower') + '</option></select></label>' +
        '<div class="v6p-actions"><button type="button" class="v6p-btn" data-tscadd="1">' + L('أضف الاختبار', 'Add the test') + '</button></div></div>';
      if (cs.length) {
        h += '<div class="v6-list">' + cs.map(function (x) {
          return '<div class="v6-row" style="cursor:default"><span class="v6-rt"><b>' + esc(x.name) + '</b><small>' + esc(x.unit || '') + ' · ' + L(x.hi ? 'الأعلى أفضل' : 'الأقل أفضل', x.hi ? 'higher is better' : 'lower is better') + '</small></span>' +
            '<button type="button" class="v6p-btn ghost" data-tscdel="' + esc(x.k) + '" style="width:auto;flex:0 0 auto;padding:6px 11px;font-size:12px">' + L('حذف', 'Delete') + '</button></div>';
        }).join('') + '</div>';
      } else {
        h += '<p class="v6p-hint">' + L('لا توجد اختبارات خاصة بعد.', 'No custom tests yet.') + '</p>';
      }
    }
    var rows = list.filter(function (t) { return TS.cat === 'all' ? true : t.cat === TS.cat; });
    if (rows.length) {
      h += '<div class="v6p-sec-row"><h2><span>' + L('الاختبارات', 'Tests') + '</span><i class="v6p-cntchip">' + L(nb(rows.length) + ' ' + stPlural(rows.length, 'اختبار', 'اختبارات'), rows.length + (rows.length === 1 ? ' test' : ' tests')) + '</i></h2></div>';
      h += '<div class="v6-list">' + rows.map(function (t) {
        return '<button type="button" class="v6-row" data-tsopen="' + esc(t.k) + '"><span class="v6-rt"><b>' + esc(L(t.ar, t.en)) + '</b>' +
          '<small>' + tsUnitName(t) + (t.hi ? '' : ' · ' + L('الأقل أفضل', 'lower is better')) + '</small></span><span class="v6-rv">' + ico('chevR') + '</span></button>';
      }).join('') + '</div>';
    }
    var hist = tsHist().slice(0, 6);
    if (hist.length) {
      h += '<div class="v6p-sec-row" style="margin-top:18px"><h2><span>' + L('آخر النتائج', 'Last results') + '</span><i class="v6p-cntchip">' + L(nb(tsHist().length) + ' ' + stPlural(tsHist().length, 'نتيجة', 'نتائج'), tsHist().length + ' saved') + '</i></h2></div>';
      h += '<div class="v6-list">' + hist.map(function (e, i) { return tsHistRow(e, i); }).join('') + '</div>';
    }
    h += '<div class="v6p-card" style="margin-top:12px"><b>' + L('قبل اختبار المجهود الأقصى', 'Before a maximal-effort test') + '</b><p class="v6p-hint" style="margin:6px 0 0">' + L('النتائج تقديرية بمعادلات منشورة وليست تقييماً طبياً. إذا كان لديك مرض في القلب أو في ضغط الدم أو إصابة، فاستشر طبيبك قبل أي اختبار مجهود أقصى.', 'Results are estimates from published formulas, not a medical assessment. With a heart, blood-pressure or injury issue, ask your doctor before a maximal-effort test.') + '</p></div>';
    return body(h);
  }
  function tsReady(t) {
    var p = (ST.s && ST.s.profile) || {}, last = null, i, hh = tsHist();
    for (i = 0; i < hh.length; i++) if (hh[i].k === t.k) { last = hh[i]; break; }
    var h = headBack(L(t.ar, t.en), (tsUnitName(t) || L('اختبار', 'Test')) + (t.hi ? ' · ' + L('الأعلى أفضل', 'higher is better') : ' · ' + L('الأقل أفضل', 'lower is better')), '', 'back');
    if (TS.flash) h += '<p class="v6p-hint" style="color:#3ce884">' + esc(TS.flash) + '</p>';
    if (TS.err) h += '<p class="v6p-hint" style="color:#f0a92e">' + esc(TS.err) + '</p>';
    h += '<div class="v6p-idea" style="margin-top:0"><small>' + L('البروتوكول', 'Protocol') + '</small><p>' + esc(tsDesc(t)) + '</p></div>';
    if (last) h += '<div class="v6p-kv"><div><span>' + L('آخر نتيجة', 'Last result') + '</span><b>' + tsEntryTxt(last) + '</b></div><div><span>' + L('التاريخ', 'Date') + '</span><b>' + esc(last.d || '') + '</b></div></div>';
    if (t.type === 'beep') {
      h += tsField('ts-age', L('السن (لتقدير VO2max)', 'Age (for the VO2max estimate)'), TS.age || p.age || 28, 'number', '1');
    } else if (t.type === 'ift') {
      h += tsField('ts-age', L('السن', 'Age'), TS.age || p.age || 28, 'number', '1');
      h += tsField('ts-wt', L('الوزن بالكيلوجرام', 'Weight in kg'), TS.wt || '', 'number', '0.5');
      h += '<label class="v6p-field"><span>' + L('النوع', 'Sex') + '</span><select class="v6p-input" id="ts-sex"><option value="1">' + L('رجل', 'Male') + '</option><option value="2">' + L('سيدة', 'Female') + '</option></select></label>';
    } else if (t.type === 'watch') {
      h += '<div class="v6p-card"><b>' + L('وقّته غيرك؟', 'Someone else timed it?') + '</b><p class="v6p-hint" style="margin:6px 0 8px">' + L('أدخل الزمن بالدقيقة:الثانية أو بالثواني.', 'Enter the time as mm:ss or in seconds.') + '</p>' +
        '<div style="display:flex;gap:8px;align-items:flex-end"><div style="flex:1">' + tsField('ts-man', L('الزمن', 'Time'), '') + '</div>' +
        '<button type="button" class="v6p-btn ghost" data-tsmansave="1" style="width:auto;flex:0 0 auto;padding:0 14px;height:46px">' + L('احفظ الزمن', 'Save the time') + '</button></div></div>';
    } else if (t.type === 'val') {
      h += '<div class="v6p-card">' + tsField('ts-val', L('النتيجة', 'Result') + (t.unit ? ' (' + t.unit + ')' : ''), TS.val, 'number') +
        '<div class="v6p-actions"><button type="button" class="v6p-btn" data-tsvalsave="1">' + L('احفظ النتيجة', 'Save the result') + '</button></div></div>';
    } else if (t.type === 'calc') {
      h += '<div class="v6p-card">' + (t.inputs || []).map(function (q) { return tsField('tt-in-' + q[0], L(q[1], q[2]), q[3], 'number'); }).join('') +
        '<div class="v6p-actions"><button type="button" class="v6p-btn" data-tscalc="1">' + L('احسب', 'Calculate') + '</button></div></div>';
    }
    if (t.type === 'beep' || t.type === 'yoyo1' || t.type === 'yoyo2' || t.type === 'ift' || t.type === 'count' || t.type === 'dist' || t.type === 'watch') {
      h += '<div class="v6p-actions"><button type="button" class="v6p-btn" data-tsstart="1">' + L('ابدأ', 'Start') + '</button></div>';
    }
    return body(h);
  }
  function tsRun(t) {
    var stoppable = t.type === 'beep' || t.type === 'yoyo1' || t.type === 'yoyo2' || t.type === 'ift';
    var big = t.type === 'watch' ? '96px' : '84px';
    var h = headBack(L(t.ar, t.en), L('جارٍ الآن', 'Running'), '', '');
    h += '<div style="display:flex;flex-direction:column;min-height:calc(100vh - 200px)">';
    h += '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">';
    h += '<div id="tt-big" dir="auto" style="font-size:' + big + ';font-weight:800;line-height:1;letter-spacing:-1.5px">…</div>';
    h += '<div id="tt-sub" class="v6p-hint" style="margin-top:12px;font-size:14px;min-height:20px">' + (t.type === 'watch' ? L('ساعة إيقاف', 'Stopwatch') : '') + '</div>';
    if (t.type !== 'watch') h += '<div style="width:70%;height:8px;border-radius:6px;background:rgba(255,255,255,.09);margin-top:18px;overflow:hidden"><div id="tt-bar" style="height:100%;width:0;background:#3ce884"></div></div>';
    h += '<div id="tt-mini" class="v6p-hint" style="margin-top:10px"></div>';
    h += '</div>';
    h += '<div class="v6p-actions">' +
      (stoppable || t.type === 'watch' ? '<button type="button" class="v6p-btn" data-tsstop="1">' + L(stoppable ? 'توقفت' : 'إيقاف', stoppable ? 'I stopped' : 'Stop') + '</button>' : '') +
      '<button type="button" class="v6p-btn ghost" data-tscancel="1">' + L('إلغاء', 'Cancel') + '</button></div>';
    h += '<div class="v6p-card"><p class="v6p-hint" style="margin:0">' + esc(tsDesc(t)) + '</p></div>';
    h += '</div>';
    return body(h);
  }
  function tsEnter(t) {
    var h = headBack(L(t.ar, t.en), L('انتهى الوقت', 'Time is up'), '', 'back');
    h += '<div class="v6p-card"><p style="margin:0 0 8px">' + L('سجّل نتيجتك.', 'Enter your result.') + '</p>' +
      tsField('ts-val', L('النتيجة', 'Result') + (tsUnitName(t) ? ' (' + (t.u === 'm' ? L('متر', 'm') : L('تكرار', 'reps')) + ')' : ''), TS.val, 'number') +
      '<div class="v6p-actions"><button type="button" class="v6p-btn" data-tssave2="1">' + L('احفظ', 'Save') + '</button>' +
      '<button type="button" class="v6p-btn ghost" data-tscancel="1">' + L('إلغاء', 'Cancel') + '</button></div></div>';
    return body(h);
  }
  function tsResult(t) {
    var r = TS.res || {}, rate = r.entry ? tsRate(r.entry) : '';
    var h = headBack(L(t.ar, t.en), L('النتيجة', 'Result'), '', 'back');
    h += '<div style="display:flex;flex-direction:column;min-height:calc(100vh - 320px)">';
    h += '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">';
    if (r.in) h += '<div class="v6p-resin">' + r.in + '</div>';
    h += '<div class="v6p-resnum">' + (r.apx ? '<span class="v6p-resapx">\u2248</span>' : '') + (r.h1 == null ? '' : r.h1) +
      (!r.ubelow && r.h2 ? '<span class="v6p-resunit">' + r.h2 + '</span>' : '') + '</div>';
    if (r.ubelow && r.h2) h += '<div class="v6p-resunitb">' + r.h2 + '</div>';
    h += '<div class="v6p-reshr"></div>';
    if (r.lab) h += '<div class="v6p-reslab">' + esc(r.lab) + '</div>';
    if (r.sub) h += '<div class="v6p-resalt">' + r.sub + '</div>';
    if (r.x) h += '<div class="v6p-resalt">' + L('VO2max ≈ ', 'VO2max ≈ ') + nb(r.x) + ' ' + un('مل/كجم/د', 'ml/kg/min') + '</div>';
    if (rate) h += '<div class="v6p-resalt">' + esc(rate) + '</div>';
    h += '</div>';
    if (r.note) h += '<div class="v6p-hint" style="text-align:center;margin:0 0 12px;font-size:13px">' + esc(r.note) + '</div>';
    h += '<div class="v6p-actions">' + (r.entry ? '<button type="button" class="v6p-btn" data-tssave="1">' + L('احفظ النتيجة', 'Save the result') + '</button>' : '') +
      '<button type="button" class="v6p-btn ghost" data-tsback="1">' + L('رجوع', 'Back') + '</button></div>';
    h += '</div>';
    return body(h);
  }
  function screenTests() {
    var t = tsTest(TS.open);
    if (t && TS.phase === 'run') return tsRun(t);
    if (t && TS.phase === 'enter') return tsEnter(t);
    if (t && TS.phase === 'result') return tsResult(t);
    if (t) return tsReady(t);
    want(['tests']);
    return tsMenu();
  }
  function mountTests(root) {
    var q = function (s) { return root.querySelector(s); };
    var t = tsTest(TS.open);
    root.querySelectorAll('[data-tscat]').forEach(function (b) {
      b.addEventListener('click', function () { TS.cat = b.getAttribute('data-tscat'); TS.open = ''; TS.phase = 'menu'; refresh(); });
    });
    root.querySelectorAll('[data-tsopen]').forEach(function (b) {
      b.addEventListener('click', function () {
        TS.open = b.getAttribute('data-tsopen'); TS.phase = 'ready'; TS.val = ''; TS.flash = ''; TS.err = ''; TS.res = null;
        tsTone(1, 1);
        refresh();
      });
    });
    root.querySelectorAll('[data-tsback]').forEach(function (b) {
      b.addEventListener('click', function () { tsStopAll(); TS.open = ''; TS.phase = 'menu'; TS.res = null; refresh(); });
    });
    root.querySelectorAll('[data-tscancel]').forEach(function (b) {
      b.addEventListener('click', function () { tsStopAll(); TS.open = ''; TS.phase = 'menu'; TS.res = null; refresh(); });
    });
    var st = q('[data-tsstart]');
    if (st && t) st.addEventListener('click', function () {
      var a = q('#ts-age'), w = q('#ts-wt'), sx = q('#ts-sex');
      TS.age = a ? a.value : ''; TS.wt = w ? w.value : ''; TS.sex = sx ? sx.value : '1';
      tsTone(1, 1);
      if (t.type === 'beep') tsStartBeep();
      else if (t.type === 'yoyo1' || t.type === 'yoyo2') tsStartShuttle(t.type);
      else if (t.type === 'ift') { TS.prof = { a: Number(TS.age) || 0, w: Number(TS.wt) || 0, g: Number(TS.sex) === 2 ? 2 : 1 }; tsStartShuttle('ift'); }
      else if (t.type === 'count' || t.type === 'dist') tsStartCount(t.secs);
      else tsStartWatch(t.dec || 0);
    });
    var sp = q('[data-tsstop]');
    if (sp && t) sp.addEventListener('click', function () {
      if (t.type === 'beep') tsFinishBeep(0);
      else if (t.type === 'watch') tsStopWatch(t);
      else tsFinishShuttle();
    });
    var sv = q('[data-tssave]');
    if (sv) sv.addEventListener('click', function () {
      if (TS.res && TS.res.entry) { tsSaveE(TS.res.entry); TS.flash = L('حُفظت النتيجة', 'Result saved'); }
      TS.open = ''; TS.phase = 'menu'; TS.res = null; refresh();
    });
    var sv2 = q('[data-tssave2]');
    if (sv2 && t) sv2.addEventListener('click', function () {
      var el = q('#ts-val'), v = el ? tlNum(el.value) : NaN;
      if (!isFinite(v) || v < 0) { TS.flash = L('اكتب رقماً صحيحاً', 'Enter a valid number'); refresh(); return; }
      var e = { k: t.k, v: v };
      if (t.k === 'cooper') e.x = tsVo2Cooper(v);
      tsSaveE(e); TS.flash = L('حُفظت النتيجة', 'Result saved');
      TS.open = ''; TS.phase = 'menu'; refresh();
    });
    var vs = q('[data-tsvalsave]');
    if (vs && t) vs.addEventListener('click', function () {
      var el = q('#ts-val'), v = el ? tlNum(el.value) : NaN;
      if (!isFinite(v)) { TS.flash = L('اكتب رقماً صحيحاً', 'Enter a valid number'); refresh(); return; }
      tsSaveE({ k: t.k, v: v }); TS.flash = L('حُفظت النتيجة', 'Result saved');
      TS.open = ''; TS.phase = 'menu'; refresh();
    });
    var ms = q('[data-tsmansave]');
    if (ms && t) ms.addEventListener('click', function () {
      var el = q('#ts-man'), v = tsParseTime(el ? el.value : '');
      if (!(v > 0)) { TS.flash = L('اكتب زمناً صحيحاً', 'Enter a valid time'); refresh(); return; }
      tsShowTimed(t, Math.round(v * 100) / 100);
    });
    var cc = q('[data-tscalc]');
    if (cc && t) cc.addEventListener('click', function () { tsDoCalc(t); });
    root.querySelectorAll('[data-tsdel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p2 = (b.getAttribute('data-tsdel') || '').split('|'), h = tsHist(), i;
        for (i = h.length - 1; i >= 0; i--) if ((h[i].d || '') === p2[0] && h[i].k === p2[1] && String(h[i].v) === p2[2]) { h.splice(i, 1); break; }
        if (ST.s) ST.s.tests = h; save(); refresh();
      });
    });
    var ca = q('[data-tscadd]');
    if (ca) ca.addEventListener('click', function () {
      var nEl = q('#ts-cname'), uEl = q('#ts-cunit'), hEl = q('#ts-chi');
      var name = ((nEl && nEl.value) || '').trim();
      if (!name) { TS.flash = L('اكتب اسم الاختبار', 'Enter a test name'); refresh(); return; }
      tsCustoms().push({ k: 'c_' + Date.now().toString(36), name: name.slice(0, 40), unit: ((uEl && uEl.value) || '').trim().slice(0, 12), hi: (hEl && hEl.value) !== '0' });
      save(); refresh();
    });
    root.querySelectorAll('[data-tscdel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-tscdel'), l = tsCustoms(), i, h = tsHist(), j;
        for (i = 0; i < l.length; i++) if (l[i].k === k) { l.splice(i, 1); break; }
        for (j = h.length - 1; j >= 0; j--) if (h[j].k === k) h.splice(j, 1);
        if (ST.s) ST.s.tests = h; save(); refresh();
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
  var MU = { mood: 'all', svc: 'all', play: '', err: '' };
  var MU_SVC = [
    { id: 'spotify', n: 'Spotify', re: /spotify\.com/, open: 'https://open.spotify.com/', c: '#1db954' },
    { id: 'anghami', n: 'أنغامي', en: 'Anghami', re: /anghami\.com/, open: 'https://play.anghami.com/', c: '#7b2ff7' },
    { id: 'youtube', n: 'YouTube', re: /youtube\.com|youtu\.be/, open: 'https://www.youtube.com/', c: '#e62117' },
    { id: 'soundcloud', n: 'SoundCloud', re: /soundcloud\.com/, open: 'https://soundcloud.com/', c: '#ff5500' }
  ];
  var MU_HOSTS = /^(open\.spotify\.com|spotify\.link|(www\.|m\.|music\.)?youtube\.com|youtu\.be|(play\.)?anghami\.com|(on\.)?soundcloud\.com|music\.apple\.com)$/i;
  var MU_Q = { gym: 'gym workout', cardio: 'running cardio', hiit: 'hiit tabata', arabic: 'arabic workout', cf: 'crossfit', stations: 'circuit training', classes: 'zumba pilates spin', combat: 'boxing workout', team: 'football training', swim: 'swimming', calm: 'stretching relaxing' };
  function muClean(u) { try { var x = new URL(String(u || '').trim()); if (x.protocol !== 'https:' || !MU_HOSTS.test(x.hostname)) return ''; return x.href; } catch (e) { return ''; } }
  /* المشغّل جوه التطبيق: سبوتيفاي ويوتيوب وساوند كلاود بيدعموا التضمين */
  function muEmbed(u) {
    try {
      var x = new URL(u), h = x.hostname.replace(/^www\./, '');
      if (h === 'open.spotify.com') {
        var m = x.pathname.match(/\/(playlist|album|track|artist|show|episode)\/([A-Za-z0-9]+)/);
        if (m) return { src: 'https://open.spotify.com/embed/' + m[1] + '/' + m[2], h: 232, n: 'Spotify' };
      }
      if (/(^|\.)youtube\.com$/.test(h) || h === 'youtu.be') {
        var list = x.searchParams.get('list');
        if (list) return { src: 'https://www.youtube.com/embed/videoseries?list=' + encodeURIComponent(list), h: 200, n: 'YouTube' };
        var id = h === 'youtu.be' ? x.pathname.slice(1) : x.searchParams.get('v');
        if (id) return { src: 'https://www.youtube.com/embed/' + encodeURIComponent(id), h: 200, n: 'YouTube' };
      }
      if (/soundcloud\.com$/.test(h)) return { src: 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(u), h: 166, n: 'SoundCloud' };
    } catch (e) { /* تجاهل */ }
    return null;
  }
  function muD() { return MOD.music || MODP.music || null; }
  function muLists() { var d = muD(); return d ? (d.MUSIC_LISTS || []) : []; }
  function muMoods() { var d = muD(); return d ? (d.MUSIC_MOODS || [['all', 'الكل', 'All']]) : [['all', 'الكل', 'All']]; }
  function muSaved() { return muClean((ST.s.music && ST.s.music.link) || ''); }
  function muSvcOf(u) { for (var i = 0; i < MU_SVC.length; i++) { if (u && MU_SVC[i].re.test(u)) return MU_SVC[i]; } return null; }
  function muSvcName(x) { return x ? L(x.n, x.en || x.n) : ''; }
  function muSearch(svc, mood) {
    var q = encodeURIComponent(MU_Q[mood] || 'workout');
    var base = { spotify: 'https://open.spotify.com/search/', anghami: 'https://play.anghami.com/search/', youtube: 'https://www.youtube.com/results?search_query=', soundcloud: 'https://soundcloud.com/search?q=' }[svc.id] || '';
    return base ? base + q : '';
  }
  function muSaveLink(u) {
    var c = muClean(u);
    if (!c) { MU.err = L('اللينك ده مش مدعوم. استخدم سبوتيفاي أو أنغامي أو يوتيوب أو ساوند كلاود.', 'Unsupported link. Use Spotify, Anghami, YouTube or SoundCloud.'); refresh(); return; }
    MU.err = '';
    ST.s.music = { link: c };
    save({ music: ST.s.music });
    MU.play = c;
    refresh();
  }
  function screenMusic() {
    want(['music']);
    var lists = muLists(), moods = muMoods();
    var h = headBack(L('أغاني', 'Music'), L('قوائم جاهزة، والمشغّل جوه التطبيق', 'Ready playlists, playing inside the app'), '');
    if (!lists.length) { h += emptyBox('timer', L('بنحمّل القوائم...', 'Loading playlists...'), ''); return body(h); }
    var saved = muSaved(), savedSvc = muSvcOf(saved);
    var emb = MU.play ? muEmbed(MU.play) : null;
    if (MU.play) {
      h += '<div class="v6p-card" style="padding:0;overflow:hidden">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px">' +
        '<b style="font-size:13.5px">' + L('بيتشغّل الآن', 'Playing now') + '</b>' +
        '<button type="button" class="v6p-btn sm ghost" data-mustop="1" style="width:auto">' + L('إيقاف', 'Stop') + '</button></div>' +
        (emb ? '<iframe src="' + esc(emb.src) + '" height="' + emb.h + '" style="display:block;width:100%;max-width:100%;box-sizing:border-box;border:0;border-radius:14px;background:#0e1a20" allow="autoplay; encrypted-media; clipboard-write; fullscreen"></iframe>' +
               '<a target="_blank" rel="noopener" style="display:inline-block;margin:8px 0 0;font-size:12.5px;color:var(--v6-mut);text-decoration:none" href="' + esc(MU.play) + '">' + L('المشغّل مش ظاهر؟ افتح القائمة', 'Player not showing? Open the playlist') + ' ↗</a>'
             : '<p class="v6p-hint" style="margin:0 0 10px">' + L('الخدمة دي مش بتشتغل جوه التطبيق.', 'This service does not play inside the app.') + '</p>' +
               '<a class="v6p-btn ghost" style="width:auto" target="_blank" rel="noopener" href="' + esc(MU.play) + '">' + L('افتح القائمة', 'Open the playlist') + '</a>') +
        '</div>';
    }
    if (saved) {
      h += '<div class="v6p-card"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px">' +
        '<div><b style="font-size:13.5px;display:block">' + L('شغّال عندك', 'Now set') + '</b>' +
        '<small style="color:var(--v6-mut)">' + esc(muSvcName(savedSvc)) + '</small></div>' +
        '<div style="display:flex;gap:8px">' +
        '<button type="button" class="v6p-btn sm" data-muplaynow="' + esc(saved) + '" style="width:auto">' + L('شغّل', 'Play') + '</button>' +
        '<button type="button" class="v6p-btn sm ghost" data-muclear="1" style="width:auto">' + L('شيل', 'Remove') + '</button>' +
        '</div></div></div>';
    }
    h += '<div class="v6p-sec-row" style="margin-top:6px"><h2><span>' + L('بتسمع منين؟', 'Where do you listen?') + '</span></h2></div>';
    h += '<div class="v6p-chips wrap" style="margin-bottom:10px">' +
      ['all'].concat(MU_SVC.map(function (x) { return x.id; })).map(function (id) {
        var sv = id === 'all' ? null : MU_SVC.filter(function (x) { return x.id === id; })[0];
        return '<button type="button" class="' + (MU.svc === id ? 'on' : '') + '" data-musvc="' + esc(id) + '">' + esc(sv ? muSvcName(sv) : L('الكل', 'All')) + '</button>';
      }).join('') + '</div>';
    h += '<div class="v6p-sec-row"><h2><span>' + L('إنت بتتمرن إيه؟', 'What are you training?') + '</span></h2></div>';
    h += '<div class="v6p-chips wrap" style="margin-bottom:10px">' + moods.map(function (m) {
      return '<button type="button" class="' + (MU.mood === m[0] ? 'on' : '') + '" data-mumood="' + esc(m[0]) + '">' + esc(L(m[1], m[2])) + '</button>';
    }).join('') + '</div>';
    var svc = MU.svc === 'all' ? null : MU_SVC.filter(function (x) { return x.id === MU.svc; })[0];
    var rows = lists.filter(function (x) {
      if (MU.mood !== 'all' && x.mood !== MU.mood) return false;
      if (svc && !svc.re.test(x.url)) return false;
      return true;
    });
    h += '<div class="v6p-sec-row"><h2><span>' + nb(rows.length) + ' ' + un(stPlural(rows.length, 'قائمة', 'قوائم'), stPlural(rows.length, 'playlist', 'playlists')) + '</span></h2></div>';
    if (!rows.length) {
      h += emptyBox('timer', L('مفيش قوائم بالفلتر ده', 'No playlists with this filter'), L('غيّر الحالة أو الخدمة، أو الزق قائمتك تحت.', 'Change the mood or the service, or paste your own below.'));
    } else {
      h += '<div class="v6-list">' + rows.map(function (x) {
        var sv2 = muSvcOf(x.url), on = saved === muClean(x.url);
        return '<div class="v6-row" style="display:flex;align-items:center;gap:10px">' +
          '<span class="v6-rt" style="flex:1;min-width:0"><b>' + esc(L(x.ar, x.en)) + '</b><small>' + esc(muSvcName(sv2)) + (on ? ' · ' + L('المحفوظة', 'saved') : '') + '</small></span>' +
          '<button type="button" class="v6p-btn sm' + (on ? ' ghost' : '') + '" data-muplay="' + esc(x.id) + '" style="width:auto">' + L('شغّل', 'Play') + '</button></div>';
      }).join('') + '</div>';
    }
    if (svc) {
      var more = muSearch(svc, MU.mood === 'all' ? 'gym' : MU.mood);
      h += '<div class="v6p-actions" style="margin-top:10px">' +
        '<a class="v6p-btn ghost" style="width:auto;text-decoration:none" target="_blank" rel="noopener" href="' + esc(more) + '">' + L('قوائم أكتر في ' + svc.n, 'More playlists on ' + muSvcName(svc)) + ' ↗</a>' +
        '<a class="v6p-btn ghost" style="width:auto;text-decoration:none" target="_blank" rel="noopener" href="' + esc(svc.open) + '">' + L('افتح ' + svc.n, 'Open ' + muSvcName(svc)) + '</a></div>';
    }
    h += '<div class="v6p-card" style="margin-top:12px"><p class="v6p-hint" style="margin:0 0 8px">' +
      L('عندك قائمتك؟ افتح الخدمة، انسخ لينك القائمة، والزقه هنا.', 'Have your own? Open the service, copy the playlist link and paste it here.') + '</p>' +
      '<input class="v6p-input" id="mu-link" type="url" inputmode="url" dir="ltr" placeholder="https://" value="">' +
      (MU.err ? '<p class="v6p-hint" style="color:#ff9b8a;margin:8px 0 0">' + esc(MU.err) + '</p>' : '') +
      '<div class="v6p-actions" style="margin-top:10px"><button type="button" class="v6p-btn" id="mu-save">' + L('احفظ وشغّل', 'Save and play') + '</button></div></div>';
    h += '<p class="v6p-hint" style="margin-top:12px">' + L('الأغاني بتتشغّل من خدمتها نفسها (لازم حسابك فيها)، وADAM مش بيخزّن أي أغاني. أحيانًا الموبايل بيوقفها لما الشاشة تقفل.',
      'Songs play from their own service (you need an account there) and ADAM stores no songs. Your phone may pause them when the screen locks.') + '</p>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function mountMusic(root) {
    root.querySelectorAll('[data-musvc]').forEach(function (b) {
      b.addEventListener('click', function () { MU.svc = b.getAttribute('data-musvc') || 'all'; refresh(); });
    });
    root.querySelectorAll('[data-mumood]').forEach(function (b) {
      b.addEventListener('click', function () { MU.mood = b.getAttribute('data-mumood'); refresh(); });
    });
    root.querySelectorAll('[data-muplay]').forEach(function (b) {
      b.addEventListener('click', function () {
        var it = muLists().filter(function (m) { return m.id === b.getAttribute('data-muplay'); })[0];
        if (it) muSaveLink(it.url);
      });
    });
    root.querySelectorAll('[data-muplaynow]').forEach(function (b) {
      b.addEventListener('click', function () { MU.play = b.getAttribute('data-muplaynow') || ''; refresh(); });
    });
    var stop = root.querySelector('[data-mustop]');
    if (stop) stop.addEventListener('click', function () { MU.play = ''; refresh(); });
    var cl = root.querySelector('[data-muclear]');
    if (cl) cl.addEventListener('click', function () { ST.s.music = null; save({ music: null }); MU.play = ''; refresh(); });
    var sv = root.querySelector('#mu-save');
    if (sv) sv.addEventListener('click', function () {
      var inp = root.querySelector('#mu-link');
      muSaveLink(inp ? inp.value : '');
    });
  }
  reg('plus-music', {
    nav: 'train', cta: false, ar: 'أغاني', en: 'Music',
    render: function (ctx) { C = ctx; loadUser(); return screenMusic(); },
    onMount: function (root, ctx) { C = ctx; mountMusic(root); }
  });

  /* ============================================================
     ميكانيكا — من adam-biomech.js: المفاصل وأنماط الحركة والجري
     والوضعية وآليات الإصابة والمبادئ، مربوطة بالتمرين.
     ============================================================ */
  var BIO = { tab: 'joints', q: '', open: '' };
  function bioD() { return MOD.bio || MODP.bio || null; }
  function bioTabs() {
    return [['joints', L('المفاصل', 'Joints')], ['patterns', L('أنماط الحركة', 'Movement patterns')],
      ['gait', L('جري ومشي وسبرنت', 'Run, walk, sprint')], ['posture', L('الوضعية', 'Posture')],
      ['injury', L('آليات الإصابة', 'Injury mechanisms')], ['principles', L('مبادئ', 'Principles')]];
  }
  function bioPair(x) { return Array.isArray(x) ? L(x[0], x[1]) : String(x == null ? '' : x); }
  function bioLines(arr) {
    if (!arr || !arr.length) return '';
    return '<ul class="v6p-hint" style="margin:6px 0 0;padding-inline-start:18px;list-style:disc">' +
      arr.map(function (x) { return '<li style="margin-bottom:5px">' + esc(bioPair(x)) + '</li>'; }).join('') + '</ul>';
  }
  function muName(id) {
    var d = bioD(), m = d && d.MU ? d.MU[id] : null;
    if (!m) return id;
    if (Array.isArray(m)) return L(m[0], m[1]);
    return m.ar ? L(m.ar, m.en) : id;
  }
  function bioName(list, id) {
    var x = (list || []).filter(function (it) { return it.id === id; })[0];
    return x ? L(x.ar, x.en) : id;
  }
  function bioFind() {
    var d = bioD(), q = String(BIO.q || '').trim();
    if (!d || !q || q.length < 2) return [];
    var idx = (typeof d.bioIndex === 'function') ? d.bioIndex() : [];
    var toks = q.split(/\s+/).map(function (t) { return t.toLowerCase(); });
    return idx.filter(function (it) {
      var hay = String(it.ar + ' ' + it.en + ' ' + (it.kw || '')).toLowerCase();
      return toks.every(function (t) { return hay.indexOf(t) !== -1; });
    }).slice(0, 40);
  }
  var BIO_TL = { joint: ['مفصل', 'Joint'], move: ['حركة', 'Movement'], muscle: ['عضلة', 'Muscle'], pattern: ['نمط', 'Pattern'], gait: ['جري ومشي', 'Gait'], posture: ['وضعية', 'Posture'], injury: ['إصابة', 'Injury'], principle: ['مبدأ', 'Principle'] };
  function bioTypeName(t) { var x = BIO_TL[t]; return x ? L(x[0], x[1]) : ''; }
  function screenBio() {
    want(['bio']);
    var d = bioD();
    var h = headBack(L('ميكانيكا', 'Mechanics'), L('إزاي الجسم بيتحرك', 'How the body moves'), '');
    if (!d) { h += emptyBox('timer', L('بنحمّل ميكانيكا...', 'Loading mechanics...'), ''); return body(h); }
    h += '<p class="v6p-hint" style="margin:0 0 10px">' + L('المفاصل والعضلات وميكانيكا كل تمرين، مربوطة بالمكتبة والتشريح والتأهيل.',
      'Joints, muscles and the mechanics of each exercise, linked to the library, anatomy and rehab.') + '</p>';
    h += '<input class="v6p-input" id="bio-q" type="text" maxlength="60" placeholder="' + esc(L('ابحث: ركبة، سكوات، هامسترينج، سبرنت...', 'Search: knee, squat, hamstrings, sprint...')) + '" value="' + esc(BIO.q) + '">';
    var hits = bioFind();
    if (String(BIO.q || '').trim().length >= 2) {
      h += '<div class="v6p-sec-row"><h2><span>' + nb(hits.length) + ' ' + un(stPlural(hits.length, 'نتيجة', 'نتائج'), stPlural(hits.length, 'result', 'results')) + '</span></h2></div>';
      if (!hits.length) h += emptyBox('timer', L('مفيش نتيجة للبحث ده', 'No results for that search'), L('جرّب كلمة تانية: ركبة، سكوات، وتر أكيليس.', 'Try another word: knee, squat, Achilles.'));
      else h += '<div class="v6-list">' + hits.map(function (it, i) {
        return '<button type="button" class="v6-row" data-biohit="' + i + '">' +
          '<span class="v6-rt"><b>' + esc(L(it.ar, it.en)) + '</b><small>' + esc(bioTypeName(it.t)) + '</small></span>' +
          '<span class="v6-rv">' + ico('chevR') + '</span></button>';
      }).join('') + '</div>';
      h += '<div style="height:96px"></div>';
      return body(h);
    }
    h += '<div class="v6p-chips wrap" style="margin:10px 0">' + bioTabs().map(function (t) {
      return '<button type="button" class="' + (BIO.tab === t[0] ? 'on' : '') + '" data-biotab="' + esc(t[0]) + '">' + esc(t[1]) + '</button>';
    }).join('') + '</div>';
    var open = BIO.open;
    function acc(id, title, sub, inner) {
      var on = open === id;
      return '<div style="border-top:1px solid rgba(255,255,255,.06);padding:10px 0">' +
        '<button type="button" data-bioopen="' + esc(id) + '" style="display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;text-align:start">' +
        '<span><b style="font-size:14px">' + esc(title) + '</b>' + (sub ? '<small style="display:block;color:var(--v6-mut);margin-top:2px">' + esc(sub) + '</small>' : '') + '</span>' +
        '<span style="color:var(--v6-mut2);font-size:18px;line-height:1">' + (on ? '\u2212' : '+') + '</span></button>' +
        (on ? '<div style="margin-top:8px">' + inner + '</div>' : '') + '</div>';
    }
    var html = '';
    if (BIO.tab === 'joints') {
      html = (d.JOINTS || []).map(function (j) {
        var mv = (j.mv || []).map(function (m) { return L(m[1], m[2]); }).join('، ');
        return acc('j:' + j.id, L(j.ar, j.en), mv, '<p class="v6p-hint" style="margin:0 0 8px">' + esc(bioPair(j.type)) + '</p>' +
          '<b style="font-size:13px">' + L('الحركات', 'Movements') + '</b>' + bioLines((j.mv || []).map(function (m) { return [m[1], m[2]]; })));
      }).join('');
    } else if (BIO.tab === 'patterns') {
      html = (d.PATTERNS || []).map(function (p) {
        var jn = (p.joints || []).map(function (x) { return bioName(d.JOINTS, x[0]); }).join(' · ');
        return acc('p:' + p.id, L(p.ar, p.en), jn,
          '<b style="font-size:13px">' + L('المفاصل', 'Joints') + '</b>' + bioLines((p.joints || []).map(function (x) { return [x[1], x[2]]; })) +
          '<b style="font-size:13px;display:block;margin-top:8px">' + L('العضلات', 'Muscles') + '</b><p class="v6p-hint" style="margin:4px 0 0">' + esc((p.mus || []).map(muName).join(' · ')) + '</p>');
      }).join('');
    } else if (BIO.tab === 'gait') {
      html = (d.GAIT || []).map(function (g) {
        return acc('g:' + g.id, L(g.ar, g.en), '', bioLines(g.body));
      }).join('');
    } else if (BIO.tab === 'posture') {
      html = (d.POSTURE || []).map(function (x) {
        var sub = (x.tight && x.tight.length) ? L('مشدودة: ', 'Tight: ') + x.tight.map(muName).join('، ') : '';
        return acc('o:' + x.id, L(x.ar, x.en), sub,
          '<p class="v6p-hint" style="margin:0 0 8px">' + esc(bioPair(x.desc)) + '</p>' +
          ((x.weak && x.weak.length) ? '<b style="font-size:13px">' + L('ضعيفة غالبًا', 'Often weak') + '</b><p class="v6p-hint" style="margin:4px 0 8px">' + esc(x.weak.map(muName).join(' · ')) + '</p>' : '') +
          '<b style="font-size:13px">' + L('العلاج', 'What to do') + '</b>' + bioLines(x.fix));
      }).join('');
    } else if (BIO.tab === 'injury') {
      html = (d.INJURIES || []).map(function (x) {
        return acc('i:' + x.id, L(x.ar, x.en), '',
          '<b style="font-size:13px">' + L('إزاي بتحصل', 'Mechanism') + '</b>' + bioLines(x.mech) +
          '<b style="font-size:13px;display:block;margin-top:8px">' + L('عوامل الخطر', 'Risk factors') + '</b>' + bioLines(x.risk) +
          '<b style="font-size:13px;display:block;margin-top:8px">' + L('الوقاية', 'Prevention') + '</b>' + bioLines(x.prevent));
      }).join('');
    } else {
      html = (d.PRINCIPLES || []).map(function (x) {
        return acc('r:' + x.id, L(x.ar, x.en), '', bioLines(x.body));
      }).join('');
    }
    h += '<div class="v6p-card" style="padding:0 12px">' + (html || emptyBox('timer', L('مفيش محتوى', 'No content'), '')) + '</div>';
    h += '<p class="v6p-hint" style="margin-top:12px">' + L('محتوى تعليمي عام ومحتاج مراجعة متخصص قبل الاعتماد النهائي. القيم المرجعية لشخص سليم والأفراد بيختلفوا. لو عندك وجع أو إصابة اسأل أخصائي.',
      'General educational content, pending specialist review. Reference values are for a healthy person and vary between individuals. If you have pain or an injury, ask a specialist.') + '</p>';
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function mountBio(root) {
    var q = root.querySelector('#bio-q');
    if (q) {
      var t = null;
      q.addEventListener('input', function () {
        BIO.q = q.value;
        if (t) clearTimeout(t);
        t = setTimeout(function () { refresh(); }, 400);
      });
    }
    root.querySelectorAll('[data-biotab]').forEach(function (b) {
      b.addEventListener('click', function () { BIO.tab = b.getAttribute('data-biotab'); BIO.open = ''; refresh(); });
    });
    root.querySelectorAll('[data-bioopen]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-bioopen');
        BIO.open = BIO.open === id ? '' : id;
        refresh();
      });
    });
    root.querySelectorAll('[data-biohit]').forEach(function (b) {
      b.addEventListener('click', function () {
        var hits = bioFind(), it = hits[Number(b.getAttribute('data-biohit'))];
        if (!it) return;
        var map = { joint: 'joints', pattern: 'patterns', gait: 'gait', posture: 'posture', injury: 'injury', principle: 'principles' };
        BIO.tab = map[it.t] || 'joints';
        BIO.q = '';
        BIO.open = (it.t === 'joint' ? 'j:' : it.t === 'pattern' ? 'p:' : it.t === 'gait' ? 'g:' : it.t === 'posture' ? 'o:' : it.t === 'injury' ? 'i:' : 'r:') + it.id;
        refresh();
      });
    });
  }
  /* ============================================================
     البحث الشامل — بحث واحد في كل ADAM: الأقسام والمحطات والمصطلحات
     والرحلات والتحديات والوصفات والأغاني وميكانيكا الحركة.
     ============================================================ */
  var GS = { q: '' };
  var GS_GROUPS = [['sec', 'أقسام التطبيق', 'App sections'], ['sta', 'محطات ومؤقتات', 'Stations and timers'],
    ['glo', 'مصطلحات', 'Glossary'], ['bio', 'ميكانيكا الحركة', 'Movement mechanics'],
    ['jou', 'رحلات', 'Journeys'], ['cha', 'تحديات', 'Challenges'], ['rec', 'وصفات', 'Recipes'], ['mus', 'أغاني', 'Music']];
  function gsNorm(x) { return String(x == null ? '' : x).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, ''); }
  function gsIndex() {
    var g = [];
    function add(grp, ar, en, kw, run, sub) { g.push({ g: grp, ar: ar || '', en: en || '', kw: kw || '', run: run, sub: sub || '' }); }
    var regs = window.ADAMV6_SCREENS || {};
    Object.keys(regs).forEach(function (k) {
      if (k.indexOf('plus-') !== 0 || k === 'plus-search') return;
      var sc = regs[k] || {};
      add('sec', sc.ar || k, sc.en || '', k, function () { go(k); });
    });
    (stList() || []).forEach(function (c) {
      add('sta', stName(c), stName(c), (c.st || []).map(stStationName).join(' '), function () { ST2.open = c.id; go('plus-stations'); }, L('محطة جاهزة', 'Ready station'));
    });
    (ST_GLOSS || []).forEach(function (t) {
      add('glo', t[1], t[1], t[2] + ' ' + t[3] + ' ' + t[4], function () { ST2.gloss = t[0]; go('plus-stations'); }, L('مصطلح', 'Glossary term'));
    });
    var bd = bioD();
    if (bd && typeof bd.bioIndex === 'function') {
      bd.bioIndex().forEach(function (it) {
        add('bio', it.ar, it.en, it.kw || '', function () {
          var map = { joint: 'joints', pattern: 'patterns', gait: 'gait', posture: 'posture', injury: 'injury', principle: 'principles' };
          BIO.tab = map[it.t] || 'joints';
          BIO.q = '';
          BIO.open = (it.t === 'joint' ? 'j:' : it.t === 'pattern' ? 'p:' : it.t === 'gait' ? 'g:' : it.t === 'posture' ? 'o:' : it.t === 'injury' ? 'i:' : 'r:') + it.id;
          go('plus-bio');
        }, bioTypeName(it.t));
      });
    }
    (jList() || []).forEach(function (j) {
      var t = j.title ? pick(j.title) : (j.ar || '');
      add('jou', t, t, (j.sub ? pick(j.sub) : '') + ' ' + (j.ar || '') + ' ' + (j.en || ''), function () { go('plus-journeys'); }, j.sub ? pick(j.sub) : '');
    });
    (chList() || []).forEach(function (c) {
      add('cha', L(c.ar, c.en), c.en || '', c.sub ? pick(c.sub) : '', function () { CH.open = c.id; go('plus-chal'); }, c.sub ? pick(c.sub) : '');
    });
    (MOD.recipes || []).forEach(function (r) {
      var t = r.ar || (r.name && r.name.ar) || '';
      add('rec', t, r.en || (r.name && r.name.en) || '', t + ' ' + (r.en || ''), function () { go('plus-recipes'); }, '');
    });
    (muLists() || []).forEach(function (m) {
      add('mus', L(m.ar, m.en), m.en || '', m.ar + ' ' + (m.en || ''), function () { go('plus-music'); }, L('قائمة', 'Playlist'));
    });
    return g;
  }
  function gsHits() {
    var q = gsNorm(GS.q).trim();
    if (q.length < 2) return null;
    var toks = q.split(/\s+/);
    var out = {}, flat = [];
    gsIndex().forEach(function (it) {
      var hay = gsNorm(it.ar + ' ' + it.en + ' ' + it.kw);
      var ok = toks.every(function (t) { return hay.indexOf(t) !== -1; });
      if (!ok) return;
      it._n = flat.length;
      flat.push(it);
      (out[it.g] = out[it.g] || []).push(it);
    });
    window.__gsFlat = flat;
    return out;
  }
  function screenSearch() {
    want(['bio', 'music']);
    var h = headBack(L('البحث الشامل', 'Search everything'), L('بحث واحد في كل ADAM', 'One search across ADAM'), '');
    h += '<input class="v6p-input" id="gs-q" type="text" maxlength="60" autocomplete="off" placeholder="' +
      esc(L('ابحث في كل ADAM: تمرين، أكلة، مفصل، رحلة...', 'Search all of ADAM: exercise, food, joint, journey...')) + '" value="' + esc(GS.q) + '">';
    var hits = gsHits();
    if (!hits) {
      h += '<p class="v6p-hint" style="margin-top:12px">' + L('اكتب حرفين على الأقل. هتلاقي الأقسام والمحطات والمصطلحات والرحلات والتحديات والوصفات والأغاني ومفاصل وإصابات ومبادئ الحركة.',
        'Type at least two letters. You will find app sections, stations, glossary terms, journeys, challenges, recipes, playlists, joints, injuries and movement principles.') + '</p>';
      h += '<div style="height:96px"></div>';
      return body(h);
    }
    var total = 0;
    GS_GROUPS.forEach(function (gr) { if (hits[gr[0]]) total += hits[gr[0]].length; });
    h += '<div class="v6p-sec-row" style="margin-top:12px"><h2><span>' + nb(total) + ' ' + un(stPlural(total, 'نتيجة', 'نتائج'), stPlural(total, 'result', 'results')) + '</span></h2></div>';
    if (!total) { h += emptyBox('timer', L('مفيش نتيجة للبحث ده', 'No results for that search'), L('جرّب كلمة أقصر أو مختلفة.', 'Try a shorter or different word.')); }
    var rows = [];
    GS_GROUPS.forEach(function (gr) {
      var arr = hits[gr[0]];
      if (!arr || !arr.length) return;
      rows.push('<div class="v6p-sec-row" style="margin-top:10px"><h2><span>' + esc(L(gr[1], gr[2])) + '</span><i class="v6p-cnt">' + nb(arr.length) + '</i></h2></div>');
      rows.push('<div class="v6-list" style="margin:0">' + arr.map(function (it) {
        return '<button type="button" class="v6-row" data-gs="' + it._n + '">' +
          '<span class="v6-rt"><b>' + esc(it.ar) + '</b>' + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') + '</span>' +
          '<span class="v6-rv">' + ico('chevR') + '</span></button>';
      }).join('') + '</div>');
    });
    h += rows.join('');
    h += '<div style="height:96px"></div>';
    return body(h);
  }
  function mountSearch(root) {
    var q = root.querySelector('#gs-q');
    if (q) {
      var t = null;
      q.addEventListener('input', function () {
        GS.q = q.value;
        if (t) clearTimeout(t);
        t = setTimeout(function () {
          var pos = q.selectionStart;
          refresh();
          var nq = document.querySelector('#gs-q');
          if (nq) { nq.focus(); try { nq.setSelectionRange(pos, pos); } catch (e) { /* تجاهل */ } }
        }, 350);
      });
    }
    root.querySelectorAll('[data-gs]').forEach(function (b) {
      b.addEventListener('click', function () {
        var it = (window.__gsFlat || [])[Number(b.getAttribute('data-gs'))];
        if (it && typeof it.run === 'function') it.run();
      });
    });
  }
  reg('plus-search', {
    nav: 'train', cta: false, ar: 'البحث الشامل', en: 'Search',
    render: function (ctx) { C = ctx; loadUser(); return screenSearch(); },
    onMount: function (root, ctx) { C = ctx; mountSearch(root); }
  });

  reg('plus-bio', {
    nav: 'train', cta: false, ar: 'ميكانيكا', en: 'Mechanics',
    render: function (ctx) { C = ctx; loadUser(); return screenBio(); },
    onMount: function (root, ctx) { C = ctx; mountBio(root); }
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
