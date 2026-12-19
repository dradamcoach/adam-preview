/* ============================================================
   ADAM v6 — جسر البيانات الحقيقية
   ------------------------------------------------------------
   الملف ده هو اللي بيخلّي شاشات v6 تتغذى من مستندات العميل الحقيقية
   بدل الأرقام التجريبية، وبيكتب اختياراته في مكانها الصح:

     يقرأ : clients · nutrition · workouts · progress · foodlog
     يكتب : clients.focusMuscles / clients.equipment / clients.sports
            foodlog.days[اليوم].water
            progress.sessions  (سجل جلسة لكل يوم تمرين)

   مابيغيّرش أي حقل قديم، ومابيعملش أي مستند جديد من الأول: كل كتابة
   merge على مستند موجود. ولو أي قراءة فشلت بيرجع صفر بدل ما الشاشة تقع.

   الاستخدام من adam-v6-launch.js:
     var data = await AdamV6Data.load();          // كائن جاهز لـ AdamV6.setData
     AdamV6Data.pick('muscles', ids)              // حفظ اختيار العميل
     AdamV6Data.water(6)                          // تسجيل أكواب المياه
     AdamV6Data.startSession()                    // بداية المؤقت
     AdamV6Data.finishSession({...})              // حفظ الجلسة
   ============================================================ */
(function () {
  'use strict';

  var FB_APP = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
  var FB_FS = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
  var FB_AUTH = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
  var CLOCK_PREFIX = 'adam.sessionclock:';

  var cache = { email: '', docs: null, loadedAt: 0, data: null };

  function P() {
    if (!window.AdamProgress) throw new Error('AdamProgress missing');
    return window.AdamProgress;
  }

  async function ctx() {
    var A = await import(FB_APP);
    var F = await import(FB_FS);
    var AU = await import(FB_AUTH);
    var app = A.getApp();
    var db = F.getFirestore(app);
    var user = AU.getAuth(app).currentUser;
    return { A: A, F: F, db: db, user: user };
  }

  function stamp(date) {
    var d = date ? new Date(date) : new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function weekdayIndex(date) {
    return (new Date(date || Date.now()).getDay() + 1) % 7; /* السبت = 0 */
  }

  /* بترجّع {data, error} — عشان نفرّق بين «مفيش مستند» (عميل جديد) و«القراءة فشلت».
     قبل كده كان الفشل بيرجع null زي المستند الغايب بالظبط، والفرق ده مهم للشاشة. */
  async function readDoc(F, db, coll, email) {
    try {
      var snap = await F.getDoc(F.doc(db, coll, email));
      return { data: snap.exists() ? snap.data() : null, error: null };
    } catch (e) {
      return { data: null, error: e || new Error('read failed') };
    }
  }

  /* ---------- القراءة ---------- */

  async function load(force) {
    var c = await ctx();
    if (!c.user || !c.user.email) throw new Error('not signed in');
    var email = String(c.user.email).toLowerCase();
    var fresh = cache.docs && cache.email === email && !force && (Date.now() - cache.loadedAt < 30000);
    if (!fresh) {
      var res = await Promise.all([
        readDoc(c.F, c.db, 'clients', email),
        readDoc(c.F, c.db, 'nutrition', email),
        readDoc(c.F, c.db, 'workouts', email),
        readDoc(c.F, c.db, 'progress', email),
        readDoc(c.F, c.db, 'foodlog', email),
        readDoc(c.F, c.db, 'activity', email)
      ]);
      var errors = res.filter(function (r) { return r.error; }).length;
      /* مستند العميل نفسه لو مقروءش، أو كل القراءات فشلت = التحميل فشل فعلاً.
         عميل جديد = كل المستندات مش موجودة من غير أي خطأ، وده مش فشل. */
      if (res[0].error || errors === res.length) {
        var err = new Error('data read failed');
        err.readErrors = errors;
        throw err;
      }
      if (errors) { try { console.warn('[adam-v6-data] قراءات فشلت: ' + errors + ' من ' + res.length); } catch (e0) {} }
      var docs = res.map(function (r) { return r.data; });
      cache = {
        email: email,
        loadedAt: Date.now(),
        docs: { client: docs[0], nutrition: docs[1], workout: docs[2], progress: docs[3], foodlog: docs[4], activity: docs[5] },
        data: null,
        errors: errors
      };
    }
    var today = stamp();
    cache.data = P().buildV6Data({
      client: cache.docs.client,
      nutrition: cache.docs.nutrition,
      workout: cache.docs.workout,
      progress: cache.docs.progress,
      foodlog: cache.docs.foodlog,
      activity: cache.docs.activity,
      today: today,
      todayIndex: weekdayIndex()
    });
    cache.data.email = cache.email;
    return cache.data;
  }

  /* ---------- اختيارات العميل (عضلات · رياضة · أدوات) ---------- */

  async function pick(kind, list) {
    var c = await ctx();
    if (!c.user || !c.user.email) return false;
    var email = String(c.user.email).toLowerCase();
    var patch = P().prefsPatch(kind, list);
    await c.F.setDoc(c.F.doc(c.db, 'clients', email), patch, { merge: true });
    if (cache.docs && cache.docs.client) Object.assign(cache.docs.client, patch);
    cache.loadedAt = 0;
    return true;
  }

  /* ---------- المياه ---------- */

  async function water(count) {
    var c = await ctx();
    if (!c.user || !c.user.email) return false;
    var email = String(c.user.email).toLowerCase();
    var today = stamp();
    var doc = await readDoc(c.F, c.db, 'foodlog', email);
    var days = (doc && doc.days) || {};
    var day = days[today] || { eaten: [], extra: [], water: 0 };
    day.water = Math.max(0, Math.round(Number(count) || 0));
    days[today] = day;
    await c.F.setDoc(c.F.doc(c.db, 'foodlog', email), { days: days }, { merge: true });
    if (cache.docs) cache.docs.foodlog = { days: days };
    cache.loadedAt = 0;
    return true;
  }

  /* ---------- مؤقت الجلسة ---------- */

  function clockKey(email) { return CLOCK_PREFIX + (email || ''); }

  function startSession(at) {
    var when = at ? new Date(at).getTime() : Date.now();
    try { localStorage.setItem(clockKey(cache.email), String(when)); } catch (e) { /* تجاهل */ }
    return when;
  }

  function sessionStartedAt() {
    try {
      var raw = localStorage.getItem(clockKey(cache.email));
      return raw ? Number(raw) : 0;
    } catch (e) {
      return 0;
    }
  }

  function clearSession() {
    try { localStorage.removeItem(clockKey(cache.email)); } catch (e) { /* تجاهل */ }
  }

  /* ---------- حفظ الجلسة ---------- */

  /*
   * setsByExercise = [{ lib, key, name, sets:[{weight,reps}] }]
   * pain          = { area, level, note, k } أو null
   * لو الجلسة اتحفظت قبل كده النهاردة بنستبدلها بنفس الـid بدل ما نكررها.
   */
  async function finishSession(input) {
    var c = await ctx();
    if (!c.user || !c.user.email) return null;
    var email = String(c.user.email).toLowerCase();
    var data = input || {};
    var startedAt = data.startedAt || sessionStartedAt() || Date.now();
    var endedAt = data.endedAt || Date.now();
    var progress = await readDoc(c.F, c.db, 'progress', email);
    var list = (progress && Array.isArray(progress.sessions)) ? progress.sessions : [];
    var entry = P().makeSession({
      id: data.id || ('ss_' + new Date(startedAt).getTime()),
      date: data.date || stamp(startedAt),
      day: data.day,
      session: data.session,
      title: data.title,
      startedAt: startedAt,
      endedAt: endedAt,
      durationSec: data.durationSec,
      setsByExercise: data.setsByExercise,
      pain: data.pain,
      src: data.src || 'v6'
    });
    if (!entry.ex.length) return null; /* مفيش ولا مجموعة = مفيش جلسة */
    var next = P().appendSession(list, entry);
    await c.F.setDoc(c.F.doc(c.db, 'progress', email), { sessions: next }, { merge: true });
    if (cache.docs) cache.docs.progress = Object.assign({}, cache.docs.progress || {}, { sessions: next });
    clearSession();
    cache.loadedAt = 0;
    return entry;
  }

  /* حفظ مجموعة واحدة في مكانها (نفس progress.actualSets اللي التطبيق بيستخدمه) */
  async function setActual(slot, index, kg, reps) {
    var c = await ctx();
    if (!c.user || !c.user.email || !slot) return false;
    var email = String(c.user.email).toLowerCase();
    var progress = await readDoc(c.F, c.db, 'progress', email);
    var actual = (progress && progress.actualSets) ? Object.assign({}, progress.actualSets) : {};
    var rows = Array.isArray(actual[slot]) ? actual[slot].slice() : [];
    while (rows.length <= index) rows.push({ weight: '', reps: '' });
    rows[index] = { weight: String(kg == null ? '' : kg), reps: String(reps == null ? '' : reps) };
    actual[slot] = rows;
    await c.F.setDoc(c.F.doc(c.db, 'progress', email), { date: stamp(), actualSets: actual }, { merge: true });
    if (cache.docs) cache.docs.progress = Object.assign({}, cache.docs.progress || {}, { actualSets: actual });
    cache.loadedAt = 0;
    return true;
  }

  /* ألم أو ملاحظة على آخر جلسة (من غير ما نكتب جلسة جديدة) */
  async function patchLatest(patch) {
    var c = await ctx();
    if (!c.user || !c.user.email) return false;
    var email = String(c.user.email).toLowerCase();
    var progress = await readDoc(c.F, c.db, 'progress', email);
    var list = (progress && Array.isArray(progress.sessions)) ? progress.sessions : [];
    if (!list.length) return false;
    var next = P().patchSession(list, list[0].id, patch);
    await c.F.setDoc(c.F.doc(c.db, 'progress', email), { sessions: next }, { merge: true });
    if (cache.docs) cache.docs.progress = Object.assign({}, cache.docs.progress || {}, { sessions: next });
    cache.loadedAt = 0;
    return true;
  }

  /* ---------------- لوحة الالتزام (المدرب) ----------------
     نفس حساب الطبقة القديمة بالحرف (adam-coach.js/adherenceFor):
       score = (أيام التمرين + أيام تسجيل الطعام) / (عدد الأيام × 2) × 100
       ساكت = آخر نشاط أقدم من 3 أيام · متعثر = أقل من 50 · وإلا منتظم */
  var ADH_DAYS = 7, ADH_SILENT = 3;
  var adhCache = { at: 0, rows: [] };

  function adhDates(n) {
    var out = [], now = new Date();
    for (var i = n - 1; i >= 0; i--) {
      var d = new Date(now.getTime() - i * 86400000);
      out.push(d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2));
    }
    return out;
  }

  function adhDaysAgo(stamp) {
    if (!stamp) return null;
    var t = new Date(String(stamp) + 'T00:00:00');
    if (isNaN(t.getTime())) return null;
    var now = new Date(); now.setHours(0, 0, 0, 0);
    return Math.round((now.getTime() - t.getTime()) / 86400000);
  }

  function adhRow(email, c, pr, fl, ck, dates) {
    var history = (pr && Array.isArray(pr.history)) ? pr.history : [];
    var days = (fl && fl.days) ? fl.days : {};
    var trained = 0, logged = 0, waterSum = 0, waterDays = 0, last = null;
    dates.forEach(function (st) {
      var didTrain = history.indexOf(st) !== -1;
      var e = days[st];
      var didLog = !!(e && ((e.eaten && e.eaten.length) || (e.extra && e.extra.length)));
      var didWater = !!(e && Number(e.water) > 0);
      if (didTrain) trained += 1;
      if (didLog) logged += 1;
      if (didWater) { waterSum += Number(e.water) || 0; waterDays += 1; }
      if (didTrain || didLog || didWater) last = st;
    });
    var silence = last ? adhDaysAgo(last) : null;
    var score = Math.round(((trained + logged) / (dates.length * 2)) * 100);
    var state = 'active';
    if (silence === null || silence > ADH_SILENT) state = 'silent';
    else if (score < 50) state = 'slipping';

    /* آخر تمرين من سجل الجلسات — بيستخدمه الكارت لو موجود */
    var lastEx = null;
    var sess = pr && pr.sessions;
    if (Array.isArray(sess) && sess.length) {
      var s = sess[sess.length - 1] || {};
      /* شكل الجلسة الحقيقي (makeSession في adam-progress.js): entry.ex = [{lib, k, n, s}]
         مفيش فيه eq ولا imgPath — فبنسيبه فاضي، والشاشة بتحط صورة «أدوات أخرى» بدل ما تخمّن. */
      var items = s.ex || s.items || [];
      if (items.length) {
        var it = items[0] || {};
        lastEx = { ar: it.n || it.ar || it.name || '', eq: '', imgPath: '' };
      }
    }
    var waiting = !!(ck && ck.plus && ck.plus.waiting);
    return {
      email: email,
      name: c.name || c.fullName || '',
      photo: c.photo || c.photoURL || '',
      sport: c.sport || '',
      trainedDays: trained,
      loggedDays: logged,
      waterMl: waterDays ? Math.round(waterSum / waterDays) : 0,
      silence: silence,
      waiting: waiting,
      unread: Number(c.unread) || 0,
      health: Array.isArray(c.health) ? c.health : [],
      score: score,
      state: state,
      last: lastEx
    };
  }

  async function loadAdherence(force) {
    if (!force && adhCache.at && (Date.now() - adhCache.at) < 120000) return adhCache.rows;
    var x = await ctx();
    if (!x.user) return [];
    var me = String(x.user.email || '').toLowerCase();
    if (!me) return [];
    var F = x.F, db = x.db, dates = adhDates(ADH_DAYS);
    var snap;
    try {
      snap = await F.getDocs(F.query(F.collection(db, 'clients'), F.where('coachEmail', '==', me)));
    } catch (e) { return []; }
    var rows = [];
    for (var i = 0; i < snap.docs.length; i++) {
      var d = snap.docs[i], c = d.data() || {}, email = d.id;
      var pr = null, fl = null, ck = null;
      try { var s1 = await F.getDoc(F.doc(db, 'progress', email)); pr = s1.exists() ? s1.data() : null; } catch (e1) {}
      try { var s2 = await F.getDoc(F.doc(db, 'foodlog', email)); fl = s2.exists() ? s2.data() : null; } catch (e2) {}
      try { var s3 = await F.getDoc(F.doc(db, 'checkins', email)); ck = s3.exists() ? s3.data() : null; } catch (e3) {}
      if (!pr && !fl) { rows.push(adhRow(email, c, pr, fl, ck, dates)); rows[rows.length - 1].state = 'unknown'; }
      else rows.push(adhRow(email, c, pr, fl, ck, dates));
    }
    var rank = { silent: 0, slipping: 1, unknown: 2, active: 3 };
    rows.sort(function (a, b) {
      var r = (rank[a.state] || 3) - (rank[b.state] || 3);
      if (r) return r;
      var s = (b.silence || 0) - (a.silence || 0);
      if (s) return s;
      return (a.score || 0) - (b.score || 0);
    });
    adhCache = { at: Date.now(), rows: rows };
    return rows;
  }

  window.AdamV6Data = {
    load: load,
    pick: pick,
    water: water,
    startSession: startSession,
    sessionStartedAt: sessionStartedAt,
    clearSession: clearSession,
    finishSession: finishSession,
    patchLatest: patchLatest,
    setActual: setActual,
    loadAdherence: loadAdherence,
    email: function () { return cache.email || ''; },
    get docs() { return cache.docs; }
  };
})();
