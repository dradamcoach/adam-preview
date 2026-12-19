/* ============================================================
   ADAM — مزامنة صحة Apple و Health Connect داخل تطبيق الموبايل
   ------------------------------------------------------------
   يعمل داخل تطبيق ADAM على الموبايل فقط (غلاف Capacitor مع إضافة
   Health). في المتصفح العادي لا يفعل شيئًا على الإطلاق.

   ما يفعله:
   - يضيف صندوق «صحة Apple / Health Connect» في تبويب «تمارين الساعة»
     للعميل نفسه فقط (يظهر ويختفي مع صندوق «نبض مباشر»).
   - يشرح بالفصحى ما الذي سيُقرأ ولماذا قبل نافذة الإذن.
   - يقرأ ملخصًا يوميًا: الخطوات، المسافة، السعرات النشطة، متوسط النبض،
     نبض الراحة، تقلّب نبض القلب، النوم، الوزن، نسبة الدهون، التمارين.
   - يحفظه في wearables/{email} داخل الحقل health فقط، فلا يلمس
     sessions التي يكتبها app.js.
   - يزامن عند فتح التطبيق وعند الرجوع إليه، وبزر «زامن الآن».
   - «جاهزيتك اليوم»: مقارنة بسيطة بمتوسطك أنت في الأيام السابقة،
     مع شرح طريقة الحساب وتنبيه أنها ليست تشخيصًا طبيًا.
   - «افصل واحذف بيانات الجهاز»: يمسح الحقل health من حسابك.

   الواجهة العامة: window.ADAM_HEALTH = { sync, status, deleteData }
   ============================================================ */
(function () {
  'use strict';

  var C = window.Capacitor;
  /* NATIVE: داخل تطبيق الموبايل ومعه إضافة Health. خارج التطبيق نعرض فقط
     البيانات المحفوظة (للمدرب، وللعميل من المتصفح) دون أي ربط أو قراءة. */
  var NATIVE = !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform() &&
    (C.PluginHeaders || []).some(function (h) { return h && h.name === 'Health'; }) &&
    typeof C.nativePromise === 'function');
  if (window.__adamHealthView) return;

  var FB_APP = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
  var FB_FS = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
  var FB_AUTH = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

  var READ_TYPES = ['steps', 'distance', 'calories', 'heartRate', 'restingHeartRate',
    'heartRateVariability', 'sleep', 'weight', 'bodyFat', 'workouts'];
  var FIRST_DAYS = 30;      /* أول مزامنة: آخر 30 يومًا */
  var OVERLAP_DAYS = 2;     /* الساعة قد ترسل بيانات متأخرة، فنعيد قراءة آخر يومين */
  var KEEP_DAYS = 90;       /* نحتفظ بآخر 90 يومًا فقط */
  var RESYNC_MS = 30 * 60 * 1000;
  var LS_KEY = 'adamHealthConnected';

  var platform = (C && typeof C.getPlatform === 'function' ? C.getPlatform() : '') === 'ios' ? 'ios' : 'android';
  var state = { email: '', health: null, busy: false, lastTry: 0, available: null, reason: '' };

  function isAr() { return (document.documentElement.lang || 'ar').slice(0, 2) !== 'en'; }
  function L(ar, en) { return isAr() ? ar : en; }
  function sourceName() { return platform === 'ios' ? L('صحة Apple', 'Apple Health') : 'Health Connect'; }
  function call(method, options) { return C.nativePromise('Health', method, options || {}); }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function startOfDay(d) { d = new Date(d); d.setHours(0, 0, 0, 0); return d; }
  function addDays(d, n) { d = new Date(d); d.setDate(d.getDate() + n); return d; }
  function round(v, p) { var m = Math.pow(10, p || 0); return Math.round(v * m) / m; }
  function fmt(v) { return Number(v).toLocaleString(isAr() ? 'ar-EG' : 'en-US'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------------- Firebase ---------------- */
  async function fb() {
    var A = await import(FB_APP);
    var F = await import(FB_FS);
    var AU = await import(FB_AUTH);
    var app = A.getApp();
    return { F: F, db: F.getFirestore(app), auth: AU.getAuth(app), AU: AU };
  }

  async function loadRemote() {
    var c = await fb();
    var u = c.auth.currentUser;
    if (!u || !u.email) return null;
    state.email = String(u.email).toLowerCase();
    var snap = await c.F.getDoc(c.F.doc(c.db, 'wearables', state.email));
    var h = snap.exists() ? (snap.data() || {}).health : null;
    state.health = h && typeof h === 'object' ? h : null;
    return state.health;
  }

  async function saveRemote(health) {
    var c = await fb();
    await c.F.setDoc(c.F.doc(c.db, 'wearables', state.email), { health: health }, { mergeFields: ['health'] });
    state.health = health;
  }

  /* ---------------- القراءة من الجهاز ---------------- */
  async function safe(p) { try { return await p; } catch (e) { return null; } }

  async function agg(type, aggregation, from, to) {
    var r = await safe(call('queryAggregated', { dataType: type, startDate: from.toISOString(), endDate: to.toISOString(), bucket: 'day', aggregation: aggregation }));
    var out = {};
    ((r && r.samples) || []).forEach(function (s) {
      if (s && typeof s.value === 'number' && isFinite(s.value)) out[dayKey(s.startDate)] = s.value;
    });
    return out;
  }

  async function samples(type, from, to, limit) {
    var r = await safe(call('readSamples', { dataType: type, startDate: from.toISOString(), endDate: to.toISOString(), limit: limit || 1000, ascending: true }));
    return (r && r.samples) || [];
  }

  /* النوم: نجمع فترات النوم الفعلي (بدون «في السرير» و«مستيقظ»)، وندمج
     الفترات المتداخلة حتى لا يُحسب النوم مرتين إذا سجّله الموبايل والساعة معًا.
     يُنسب النوم إلى يوم الاستيقاظ. */
  function sleepByDay(list) {
    var byDay = {};
    function add(s, e) {
      var a = new Date(s).getTime(), b = new Date(e).getTime();
      if (!(b > a)) return;
      var k = dayKey(b);
      (byDay[k] = byDay[k] || []).push([a, b]);
    }
    list.forEach(function (x) {
      if (x.stages && x.stages.length) {
        x.stages.forEach(function (st) { if (st.stage !== 'awake' && st.stage !== 'inBed') add(st.startDate, st.endDate); });
      } else if (x.sleepState !== 'awake' && x.sleepState !== 'inBed') {
        add(x.startDate, x.endDate);
      }
    });
    var out = {};
    Object.keys(byDay).forEach(function (k) {
      var iv = byDay[k].sort(function (p, q) { return p[0] - q[0]; });
      var total = 0, cs = iv[0][0], ce = iv[0][1];
      for (var i = 1; i < iv.length; i++) {
        if (iv[i][0] <= ce) { ce = Math.max(ce, iv[i][1]); } else { total += ce - cs; cs = iv[i][0]; ce = iv[i][1]; }
      }
      total += ce - cs;
      var min = Math.round(total / 60000);
      if (min >= 30 && min <= 20 * 60) out[k] = min;
    });
    return out;
  }

  function avgByDay(list) {
    var acc = {};
    list.forEach(function (x) {
      if (typeof x.value !== 'number' || !isFinite(x.value)) return;
      var k = dayKey(x.startDate);
      acc[k] = acc[k] || [0, 0];
      acc[k][0] += x.value; acc[k][1] += 1;
    });
    var out = {};
    Object.keys(acc).forEach(function (k) { out[k] = acc[k][0] / acc[k][1]; });
    return out;
  }

  function lastByDay(list) {
    var out = {};
    list.forEach(function (x) { if (typeof x.value === 'number' && isFinite(x.value)) out[dayKey(x.startDate)] = x.value; });
    return out;
  }

  async function workoutsByDay(from, to) {
    var out = {}, anchor, pages = 0;
    do {
      var opt = { startDate: from.toISOString(), endDate: to.toISOString(), limit: 100, ascending: true };
      if (anchor) opt.anchor = anchor;
      var r = await safe(call('queryWorkouts', opt));
      ((r && r.workouts) || []).forEach(function (w) {
        var k = dayKey(w.startDate);
        var item = { type: String(w.workoutType || 'other'), min: Math.round((Number(w.duration) || 0) / 60) };
        if (w.totalEnergyBurned) item.kcal = Math.round(w.totalEnergyBurned);
        if (w.totalDistance) item.km = round(w.totalDistance / 1000, 2);
        if (w.sourceName) item.src = String(w.sourceName).slice(0, 40);
        (out[k] = out[k] || []);
        if (out[k].length < 10) out[k].push(item);
      });
      anchor = r && r.anchor;
      pages++;
    } while (anchor && pages < 5);
    return out;
  }

  async function readRange(from, to) {
    var res = await Promise.all([
      agg('steps', 'sum', from, to),
      agg('distance', 'sum', from, to),
      agg('calories', 'sum', from, to),
      agg('heartRate', 'average', from, to),
      agg('restingHeartRate', 'average', from, to),
      agg('weight', 'average', from, to),
      samples('heartRateVariability', from, to, 2000),
      samples('sleep', addDays(from, -1), to, 2000),
      samples('bodyFat', from, to, 200),
      workoutsByDay(from, to)
    ]);
    var steps = res[0], dist = res[1], kcal = res[2], hr = res[3], rhr = res[4], wt = res[5];
    var hrv = avgByDay(res[6]), sleep = sleepByDay(res[7]), fat = lastByDay(res[8]), wo = res[9];
    var days = {};
    function put(k, field, v) { (days[k] = days[k] || {})[field] = v; }
    Object.keys(steps).forEach(function (k) { if (steps[k] > 0) put(k, 'steps', Math.round(steps[k])); });
    Object.keys(dist).forEach(function (k) { if (dist[k] > 0) put(k, 'km', round(dist[k] / 1000, 2)); });
    Object.keys(kcal).forEach(function (k) { if (kcal[k] > 0) put(k, 'kcal', Math.round(kcal[k])); });
    Object.keys(hr).forEach(function (k) { if (hr[k] > 0) put(k, 'hr', Math.round(hr[k])); });
    Object.keys(rhr).forEach(function (k) { if (rhr[k] > 0) put(k, 'rhr', Math.round(rhr[k])); });
    Object.keys(hrv).forEach(function (k) { if (hrv[k] > 0) put(k, 'hrv', Math.round(hrv[k])); });
    Object.keys(sleep).forEach(function (k) { put(k, 'sleepMin', sleep[k]); });
    Object.keys(wt).forEach(function (k) { if (wt[k] > 0) put(k, 'kg', round(wt[k], 1)); });
    Object.keys(fat).forEach(function (k) { if (fat[k] > 0) put(k, 'fat', round(fat[k], 1)); });
    Object.keys(wo).forEach(function (k) { if (wo[k].length) put(k, 'workouts', wo[k]); });
    var fromKey = dayKey(from);
    Object.keys(days).forEach(function (k) { if (k < fromKey) delete days[k]; });
    return days;
  }

  /* ---------------- الإذن والمزامنة ---------------- */
  async function checkAvailable() {
    var r = await safe(call('isAvailable'));
    state.available = !!(r && r.available);
    state.reason = (r && r.reason) || '';
    return state.available;
  }

  async function connect() {
    if (!state.email) await loadRemote().catch(function () {});
    if (!state.email) { msg(L('سجّل الدخول أولًا.', 'Please sign in first.'), true); return; }
    if (!(await checkAvailable())) { render(); return; }
    var st = await safe(call('requestAuthorization', { read: READ_TYPES, write: [] }));
    var granted = (st && st.readAuthorized) || [];
    if (!granted.length && platform === 'android') {
      msg(L('لم تمنح ADAM أي إذن. يمكنك تعديل الأذونات من إعدادات Health Connect.', 'No permission was granted. You can change it in Health Connect settings.'), true);
      return;
    }
    try { localStorage.setItem(LS_KEY, '1'); } catch (e) {}
    var h = Object.assign({}, state.health || {}, { source: platform, connected: true, connectedAt: (state.health && state.health.connectedAt) || new Date().toISOString() });
    if (!h.days) h.days = {};
    state.health = h;
    await sync(true);
  }

  async function sync(force) {
    if (state.busy) return state.health;
    if (!force && Date.now() - state.lastTry < RESYNC_MS) return state.health;
    state.busy = true; state.lastTry = Date.now();
    msg(L('جارٍ المزامنة…', 'Syncing…'));
    try {
      if (!state.email) await loadRemote();
      if (!state.email) throw new Error('signed-out');
      if (!state.health || !state.health.connected) { state.busy = false; render(); return null; }
      var now = new Date();
      var last = state.health.lastSync ? new Date(state.health.lastSync) : null;
      var from = last && !isNaN(last) ? startOfDay(addDays(last, -OVERLAP_DAYS)) : startOfDay(addDays(now, -FIRST_DAYS + 1));
      var minFrom = startOfDay(addDays(now, -FIRST_DAYS + 1));
      if (from < minFrom) from = minFrom;
      var fresh = await readRange(from, now);
      var days = Object.assign({}, state.health.days || {});
      var fromKey = dayKey(from);
      Object.keys(days).forEach(function (k) { if (k >= fromKey) delete days[k]; });
      Object.keys(fresh).forEach(function (k) { days[k] = fresh[k]; });
      var cut = dayKey(addDays(now, -KEEP_DAYS));
      Object.keys(days).forEach(function (k) { if (k < cut) delete days[k]; });
      var h = Object.assign({}, state.health, { source: platform, connected: true, lastSync: now.toISOString(), days: days });
      await saveRemote(h);
      msg('');
    } catch (e) {
      msg(L('تعذّرت المزامنة الآن. حاول مرة أخرى بعد قليل.', 'Sync failed. Please try again shortly.'), true);
    }
    state.busy = false;
    render();
    return state.health;
  }

  async function deleteData() {
    if (!state.email) await loadRemote();
    if (!state.email) return;
    var c = await fb();
    await c.F.setDoc(c.F.doc(c.db, 'wearables', state.email), { health: c.F.deleteField() }, { merge: true });
    state.health = null;
    try { localStorage.removeItem(LS_KEY); } catch (e) {}
    render();
  }

  /* ---------------- الجاهزية ---------------- */
  /* ثلاث إشارات، كل واحدة مقارنة بمتوسطك أنت في آخر 14 يومًا قبل اليوم:
     النوم ≥ 90٪ من المعتاد، ونبض الراحة لا يزيد أكثر من 5 نبضات،
     وتقلّب نبض القلب لا يقل أكثر من 10٪. نحتاج 4 أيام سابقة على الأقل. */
  function readiness(days) {
    var today = dayKey(new Date());
    var d = days[today] || {};
    var keys = Object.keys(days).filter(function (k) { return k < today; }).sort().slice(-14);
    function base(f) {
      var v = keys.map(function (k) { return days[k][f]; }).filter(function (x) { return typeof x === 'number'; });
      return v.length >= 4 ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null;
    }
    var checks = [];
    var bs = base('sleepMin'), br = base('rhr'), bh = base('hrv');
    if (bs && d.sleepMin) checks.push(d.sleepMin >= bs * 0.9);
    if (br && d.rhr) checks.push(d.rhr <= br + 5);
    if (bh && d.hrv) checks.push(d.hrv >= bh * 0.9);
    if (checks.length < 2) return null;
    var good = checks.filter(Boolean).length;
    var ratio = good / checks.length;
    if (ratio === 1) return { level: 'good', text: L('جاهز للتمرين كما هو مخطط', 'Ready to train as planned') };
    if (ratio >= 0.5) return { level: 'mid', text: L('جاهزية متوسطة: تمرين بشدة معتدلة', 'Moderate: train at moderate intensity') };
    return { level: 'low', text: L('البيانات تشير إلى الحاجة للراحة: تمرين أخف اليوم', 'The data points to rest: a lighter session today') };
  }

  /* ---------------- الواجهة ---------------- */
  var box = null;

  function msg(text, isError) {
    var m = box && box.querySelector('.ahs-msg');
    if (!m) return;
    m.textContent = text || '';
    m.className = 'message ahs-msg' + (isError ? ' error' : '');
  }

  function summaryHtml(h, coach) {
    var days = (h && h.days) || {};
    var keys = Object.keys(days).sort();
    if (!keys.length) return '<p class="hint-text has-adam-empty"><img class="adam-empty-img" alt="" loading="lazy" src="adam-icons/walk.webp">' + esc(L('لا توجد بيانات بعد. افتح تطبيق ساعتك ليرسل بياناته، ثم اضغط «زامن الآن».', 'No data yet. Open your watch app so it sends its data, then tap “Sync now”.')) + '</p>';
    var todayKey = dayKey(new Date());
    var shownKey = days[todayKey] ? todayKey : keys[keys.length - 1];
    var d = days[shownKey] || {};
    var last7 = keys.slice(-7);
    var avgSteps = Math.round(last7.reduce(function (a, k) { return a + (days[k].steps || 0); }, 0) / last7.length);
    var rows = [];
    if (d.steps != null) rows.push([L('الخطوات', 'Steps'), fmt(d.steps)]);
    if (d.sleepMin != null) rows.push([L('النوم', 'Sleep'), Math.floor(d.sleepMin / 60) + L(' س ', 'h ') + (d.sleepMin % 60) + L(' د', 'm')]);
    if (d.rhr != null) rows.push([L('نبض الراحة', 'Resting HR'), fmt(d.rhr) + L(' نبضة/د', ' bpm')]);
    if (d.hrv != null) rows.push([L('تقلّب نبض القلب', 'HRV'), fmt(d.hrv) + L(' ملّي ث', ' ms')]);
    if (d.kcal != null) rows.push([L('السعرات النشطة', 'Active calories'), fmt(d.kcal)]);
    if (d.kg != null) rows.push([L('الوزن', 'Weight'), fmt(d.kg) + L(' كجم', ' kg')]);
    if (d.workouts && d.workouts.length) rows.push([L('التمارين', 'Workouts'), fmt(d.workouts.length)]);
    rows.push([L('متوسط الخطوات (آخر 7 أيام)', 'Avg steps (last 7 days)'), fmt(avgSteps)]);
    var r = readiness(days);
    var html = '';
    if (shownKey !== todayKey) html += '<p class="hint-text">' + esc(L('أحدث بيانات متاحة: ', 'Latest data: ') + shownKey) + '</p>';
    if (r) {
      html += '<div class="ahs-ready ahs-' + r.level + '"><strong>' + esc(coach ? L('جاهزية العميل اليوم: ', 'Client readiness today: ') : L('جاهزيتك اليوم: ', 'Today’s readiness: ')) + '</strong>' + esc(r.text) + '</div>' +
        '<details class="wr-help"><summary>' + esc(L('كيف نحسبها؟', 'How is it calculated?')) + '</summary><p>' +
        esc(L('نقارن نوم الليلة الماضية ونبض الراحة وتقلّب نبض القلب اليوم ' + (coach ? 'بمتوسط العميل نفسه' : 'بمتوسطك أنت') + ' في آخر 14 يومًا. تكون الإشارة جيدة إذا كان النوم 90٪ أو أكثر من المعتاد، ونبض الراحة لا يزيد أكثر من 5 نبضات، وتقلّب النبض لا يقل أكثر من 10٪.\nهذه إرشادات تدريبية وليست تشخيصًا طبيًا. ' + (coach ? 'إذا ظهرت أعراض غير معتادة فيُنصح العميل بمراجعة الطبيب.' : 'إذا شعرت بأعراض غير معتادة فراجع طبيبك.'),
          'We compare last night’s sleep, today’s resting heart rate and HRV with your own average over the last 14 days. A signal is good if sleep is at least 90% of usual, resting heart rate is no more than 5 bpm higher, and HRV is no more than 10% lower.\nThis is training guidance, not a medical diagnosis. If you feel unusual symptoms, see your doctor.')) +
        '</p></details>';
    }
    html += '<ul class="ahs-list">' + rows.map(function (x) { return '<li><span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b></li>'; }).join('') + '</ul>';
    return html;
  }

  function render() {
    if (!box) return;
    var h = state.health;
    var on = !!(h && h.connected);
    var body = box.querySelector('.ahs-body');
    var html = '';
    if (state.available === false) {
      html += '<p class="hint-text">' + esc(platform === 'android'
        ? L('يحتاج الربط إلى تطبيق Health Connect من Google. ثبّته أو حدّثه ثم ارجع إلى هنا.', 'Linking needs Google’s Health Connect app. Install or update it, then come back here.')
        : L('صحة Apple غير متاحة على هذا الجهاز.', 'Apple Health is not available on this device.')) + '</p>';
      if (platform === 'android') html += '<button type="button" class="secondary" data-ahs="install">' + esc(L('افتح Health Connect', 'Open Health Connect')) + '</button>';
    } else if (!on) {
      html += '<p class="hint-text">' + esc(L(
        'عند الربط يقرأ ADAM من ' + sourceName() + ' ملخصًا يوميًا فقط: الخطوات والمسافة والسعرات النشطة والنبض ونبض الراحة وتقلّب نبض القلب والنوم والوزن ونسبة الدهون والتمارين. نستخدمها لنعرض لك جاهزيتك اليومية، وليرى مدربك نشاطك ونومك ويضبط برنامجك. لا نكتب أي شيء في ' + sourceName() + '، ولا نستخدم البيانات في الإعلانات، ولا نشاركها مع أحد غير مدربك. يمكنك الفصل وحذف البيانات في أي وقت.',
        'When linked, ADAM reads only a daily summary from ' + sourceName() + ': steps, distance, active calories, heart rate, resting heart rate, HRV, sleep, weight, body fat and workouts. We use it to show your daily readiness and so your coach can see your activity and sleep and adjust your plan. We write nothing to ' + sourceName() + ', never use the data for ads, and share it with no one but your coach. You can unlink and delete the data at any time.')) + '</p>' +
        '<button type="button" class="secondary" data-ahs="connect">' + esc(L('اربط ' + sourceName(), 'Link ' + sourceName())) + '</button>';
    } else {
      html += '<p class="wr-strava-ok"><span>' + esc(L(sourceName() + ' مربوط', sourceName() + ' linked')) + '</span></p>';
      if (h.lastSync) {
        var t = new Date(h.lastSync);
        html += '<p class="hint-text">' + esc(L('آخر مزامنة: ', 'Last sync: ') + t.toLocaleString(isAr() ? 'ar-EG' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })) + '</p>';
      }
      html += summaryHtml(h);
      html += '<div class="row">' +
        '<button type="button" class="secondary" data-ahs="sync">' + esc(L('زامن الآن', 'Sync now')) + '</button>' +
        '<button type="button" class="secondary" data-ahs="delete">' + esc(L('افصل واحذف بيانات الجهاز', 'Unlink and delete device data')) + '</button>' +
        '</div>';
    }
    body.innerHTML = html;
  }

  async function onClick(e) {
    var b = e.target.closest && e.target.closest('[data-ahs]');
    if (!b || !box.contains(b)) return;
    var act = b.getAttribute('data-ahs');
    b.disabled = true;
    try {
      if (act === 'connect') await connect();
      else if (act === 'sync') await sync(true);
      else if (act === 'install') { await safe(call('openHealthConnectSettings')); }
      else if (act === 'delete') {
        var ok = window.confirm(L('سيُحذف كل ما زامنه ADAM من ' + sourceName() + ' من حسابك. البيانات في ' + sourceName() + ' نفسه لن تتأثر. هل تريد المتابعة؟',
          'Everything ADAM synced from ' + sourceName() + ' will be deleted from your account. Data in ' + sourceName() + ' itself is not affected. Continue?'));
        if (ok) {
          await deleteData();
          msg(platform === 'android'
            ? L('حُذفت البيانات. لإلغاء الإذن نهائيًا افتح إعدادات Health Connect.', 'Data deleted. To remove the permission too, open Health Connect settings.')
            : L('حُذفت البيانات. لإلغاء الإذن نهائيًا افتح الإعدادات ثم الصحة ثم الوصول إلى البيانات ثم ADAM.', 'Data deleted. To remove the permission too, open Settings, Health, Data Access, ADAM.'));
        }
      }
    } catch (err) {
      msg(L('حدث خطأ. حاول مرة أخرى.', 'Something went wrong. Please try again.'), true);
    }
    b.disabled = false;
  }

  function injectStyle() {
    if (document.getElementById('ahs-style')) return;
    var s = document.createElement('style');
    s.id = 'ahs-style';
    s.textContent = '.ahs{margin-top:12px;border-top:1px solid var(--line);padding-top:10px}.ahs h4{margin:0 0 4px}' +
      '.ahs-list{list-style:none;margin:8px 0;padding:0}.ahs-list li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid var(--line);font-size:14px}' +
      '.ahs-ready{margin:8px 0 4px;padding:8px 10px;border-radius:10px;border:1px solid var(--line)}.ahs-good{border-color:#2e9d5b}.ahs-mid{border-color:#d9a12b}.ahs-low{border-color:#d9534f}' +
      '.ahs .row{display:flex;gap:8px;flex-wrap:wrap}';
    document.head.appendChild(s);
  }

  function mount() {
    if (box && document.body.contains(box)) return;
    var ble = document.getElementById('wr-ble-box');
    var panel = document.getElementById('progress-watch');
    if (!ble || !panel) return;
    injectStyle();
    box = document.createElement('div');
    box.className = 'ahs';
    box.id = 'wr-health-box';
    box.innerHTML = '<h4>' + esc(sourceName()) + '</h4><div class="ahs-body"></div><p class="message ahs-msg"></p>';
    var strava = document.getElementById('wr-strava-box');
    (strava && strava.parentNode ? strava.parentNode : ble.parentNode).insertBefore(box, strava || ble);
    box.addEventListener('click', onClick);
    /* يظهر للعميل نفسه فقط: نفس قاعدة صندوق «نبض مباشر» في app.js */
    function mirror() { box.classList.toggle('hidden', ble.classList.contains('hidden')); }
    new MutationObserver(mirror).observe(ble, { attributes: true, attributeFilter: ['class'] });
    mirror();
    render();
    loadRemote().then(function () { render(); }).catch(function () {});
  }

  /* ---------------- التشغيل ---------------- */
  async function boot() {
    new MutationObserver(function () { if (!box || !document.body.contains(box)) mount(); })
      .observe(document.body, { childList: true, subtree: true });
    mount();
    var c = await fb().catch(function () { return null; });
    if (!c) return;
    c.AU.onAuthStateChanged(c.auth, async function (u) {
      state.email = u && u.email ? String(u.email).toLowerCase() : '';
      state.health = null; state.lastTry = 0;
      if (!state.email) { render(); return; }
      await checkAvailable();
      await loadRemote().catch(function () {});
      render();
      if (state.health && state.health.connected && state.available) sync(false);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && state.health && state.health.connected && state.available) sync(false);
    });
  }

  /* ---------------- العرض فقط (المدرب، أو العميل من المتصفح) ----------------
     app.js يستدعيها من loadWearables بعد قراءة wearables/{email}. */
  function view(email, health, isSelf) {
    var panel = document.getElementById('progress-watch');
    if (!panel) return;
    var v = document.getElementById('wr-health-view');
    var hasData = !!(health && health.days && Object.keys(health.days).length);
    if ((NATIVE && isSelf) || !hasData) { if (v) v.classList.add('hidden'); return; }
    injectStyle();
    if (!v) {
      v = document.createElement('div');
      v.className = 'ahs';
      v.id = 'wr-health-view';
      var anchor = document.getElementById('wr-strava-box') || document.getElementById('wr-ble-box');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(v, anchor); else panel.appendChild(v);
    }
    var src = health.source === 'ios' ? L('صحة Apple', 'Apple Health') : 'Health Connect';
    var html = '<h4>' + esc(L('بيانات الساعة من ', 'Watch data from ') + src) + '</h4>';
    if (health.lastSync) {
      var t = new Date(health.lastSync);
      if (!isNaN(t)) html += '<p class="hint-text">' + esc(L('آخر مزامنة: ', 'Last sync: ') + t.toLocaleString(isAr() ? 'ar-EG' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })) + '</p>';
    }
    html += summaryHtml(health, !isSelf);
    if (isSelf) html += '<p class="hint-text">' + esc(L('الربط والمزامنة يتمّان من تطبيق ADAM على الموبايل.', 'Linking and syncing happen in the ADAM mobile app.')) + '</p>';
    v.innerHTML = html;
    v.classList.remove('hidden');
  }
  window.__adamHealthView = view;
  if (!NATIVE) return;

  window.ADAM_HEALTH = {
    sync: function () { return sync(true); },
    status: function () { return { platform: platform, available: state.available, connected: !!(state.health && state.health.connected), lastSync: state.health && state.health.lastSync }; },
    deleteData: deleteData
  };

  /* app.js يهيّئ Firebase أولًا؛ ننتظر حتى يصبح التطبيق جاهزًا */
  function waitApp(n) {
    import(FB_APP).then(function (A) {
      try { A.getApp(); boot(); } catch (e) { if (n < 60) setTimeout(function () { waitApp(n + 1); }, 500); }
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { waitApp(0); });
  else waitApp(0);
})();
