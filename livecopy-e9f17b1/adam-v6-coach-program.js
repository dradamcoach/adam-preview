/* ADAM — باني البرنامج (ناحية الكوتش).
 * موديول مستقل: بيرسم شاشاته بنفسه، وما بيعدّلش adam-v6.js ولا index.html.
 * التسجيل في الراوتر بيتم من برّه بسطر واحد، والتنقل بأي عنصر عليه data-coach.
 */
(function () {
  'use strict';

  var S = {
    /* الفريق واللاعب بيتحطوا من بيانات حقيقية عند الفتح — مفيش لاعب أو إصابة مخترعة */
    team: '',
    player: {
      id: '',
      name: '',
      pos: '',
      img: '',
      week: 0,
      of: 0,
      stats: [],
      rows: []
    }
  };

  /* الأرقام لاتينية 0-9 في التطبيق كله (قرار مركزي): الصفر العربي بيترسم نقطة فبيبان بوليت. */
  function ar(n) {
    return String(n);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  var chevR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6l-6 6"/></svg>';

  /* ---------------- الشاشة 1: ملف اللاعب، مدخل باني البرنامج ---------------- */
  function screenCoachPlayer() {
    var p = S.player;
    var stats = (p.stats || []).map(function (s) {
      return '<div class="co-stat"><b>' + esc(s.v) + '</b><span>' + esc(s.l) + '</span></div>';
    }).join('');
    var rows = (p.rows || []).map(function (r) {
      return '<div class="co-row' + (r.out ? ' is-out' : '') + '"><b>' + esc(r.k) + '</b><span>' + esc(r.v) + '</span></div>';
    }).join('');

    return '' +
      '<div class="co-screen">' +
        '<div class="v6-head">' +
          '<div class="v6-hl"><small>' + esc(S.team) + '</small></div>' +
          '<button type="button" class="v6-back" data-back="team" aria-label="رجوع">' + chevR + '</button>' +
        '</div>' +
        '<div class="co-shot"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '"></div>' +
        '<div class="co-name">' + esc(p.name) + '</div>' +
        '<div class="co-line">' + esc(p.pos) + '</div>' +
        ((p.week && p.of) ? '<div class="co-week">الأسبوع ' + ar(p.week) + ' في برنامج من ' + ar(p.of) + ' أسابيع</div>' : '') +
        '<div class="co-stats">' + stats + '</div>' +
        '<div class="co-rows">' + rows + '</div>' +
        '<button type="button" class="co-cta" data-coach="build:' + esc(p.id) + '">ابنِ برنامجه</button>' +
      '</div>';
  }


  /* ---------------- المكتبة: الأسماء والمسارات من الكتالوج نفسه ---------------- */
  var LIB = { byId: {}, ready: false, tried: false };

  function seedLibrary(arr) {
    if (!arr || !arr.length) return;
    if (window.ADAM_NAME_OVERRIDES && window.ADAM_NAME_OVERRIDES.apply) window.ADAM_NAME_OVERRIDES.apply(arr);
    for (var i = 0; i < arr.length; i++) {
      var e = arr[i];
      if (e && e.id) LIB.byId[e.id] = { ar: e.ar, en: e.en, img: e.imgPath || '', pm: e.pm || [], eq: e.eq || '' };
    }
    LIB.ready = true;
  }

  function loadLibrary() {
    if (LIB.tried) return;
    LIB.tried = true;
    if (typeof fetch !== 'function') return;
    fetch('library/exercises-unified.js', { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        var arr = null;
        try { arr = JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1)); } catch (e) { return; }
        seedLibrary(arr);
        if (API.onLibrary) API.onLibrary();
      })
      .catch(function () {});
  }


  /* العضلة والأداة بالعربي — السطر التاني تحت اسم التمرين عربي دايمًا. */
  var MUS = {
    quadriceps: 'الكوادريسبس', quads: 'الكوادريسبس', hamstrings: 'الهامسترينج', glutes: 'الجلوتس',
    calves: 'السمانة', chest: 'الصدر', shoulders: 'الكتف', triceps: 'الترايسبس', biceps: 'البايسبس',
    back: 'الظهر', 'middle back': 'وسط الظهر', lats: 'اللاتس', abdominals: 'البطن', abductors: 'المبعدة',
    adductors: 'الضامة', traps: 'الترابيس', forearms: 'الساعد', 'lower back': 'أسفل الظهر',
    obliques: 'الجانبية', neck: 'الرقبة', 'hip flexors': 'قابضات الورك', 'full body': 'الجسم كله'
  };
  var EQP = {
    barbell: 'بار', dumbbell: 'دمبل', cable: 'كابل', machine: 'جهاز', 'body only': 'وزن الجسم',
    bodyweight: 'وزن الجسم', kettlebells: 'كيتل بل', kettlebell: 'كيتل بل', bands: 'أستك', band: 'أستك',
    'medicine ball': 'كرة طبية', 'ez bar': 'بار متعرج', smith: 'سميث', trx: 'حبال تعليق',
    treadmill: 'مشاية', bike: 'دراجة', rower: 'تجذيف', sled: 'مزلجة', box: 'صندوق', cones: 'أقماع',
    rope: 'حبل', plate: 'قرص', 'swiss ball': 'كرة سويسرية', 'ab wheel': 'عجلة بطن',
    'foam roller': 'أسطوانة', sandbag: 'شنطة رمل', other: 'أخرى', none: 'وزن الجسم'
  };
  function exLabel(x) {
    var m = (x.pm && x.pm.length) ? (MUS[x.pm[0]] || '') : '';
    var e = EQP[x.eq] || '';
    if (!m) return e;
    return e ? m + ' · ' + e : m;
  }
  function repsLabel(n) { return ar(n) + ((n >= 3 && n <= 10) ? ' تكرارات' : ' تكرار'); }

  /* ---------------- صورة التمرين: الـresolver الرسمي، وإلا placeholder ---------------- */
  /* أيقونة دمبل ورا الصورة دايمًا: لو مفيش صورة (أو الصورة فشلت) تبان هي، مش مربع مكسور ولا فراغ. */
  var NOIMG = '<svg class="co-noimg-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2.5 9.5v5M5.5 7.5v9M18.5 7.5v9M21.5 9.5v5M5.5 12h13"/></svg>';

  /* window.ADAM_EX_IMG بيجي من adam-v6.js ومسجّل قبل ملفات الشاشات.
     بيرجع {src, ok} ومش بيرمي استثناء ومش بيرجّع null، ويرفض .svg.
     لو مش موجود (نسخة قديمة من adam-v6.js) بنرجع للمسار المخزّن وبنرفض svg بنفس القاعدة. */
  function exShot(ex) {
    var src = '', ok = false, r = null;
    if (typeof window.ADAM_EX_IMG === 'function') {
      try { r = window.ADAM_EX_IMG({ id: ex.id, en: ex.en, name: ex.en, imgPath: ex.img }); } catch (e) { r = null; }
      if (r && typeof r === 'object') { ok = !!r.ok && !!r.src; src = ok ? String(r.src) : ''; }
    } else {
      src = ex.img || '';
      ok = !!src && !/\.svg(\?|#|$)/i.test(src);
      if (!ok) src = '';
    }
    return { src: src, ok: ok };
  }

  /* الصورة نفسها؛ onerror احتياط لو المسار بقى قديم بعد توليد الكتالوج. */
  function shot(ex) {
    var s = exShot(ex);
    if (!s.ok) return '';
    return '<img src="' + esc(s.src) + '" alt="" onerror="this.style.display=\'none\'">';
  }

  function exInfo(row) {
    var rec = LIB.byId[row.id];
    return {
      id: row.id,
      ar: (rec && rec.ar) || row.ar || row.id,
      en: (rec && rec.en) || row.en || '',
      img: (rec && rec.img) || row.img || '',
      pm: (rec && rec.pm) || row.pm || [],
      eq: (rec && rec.eq) || row.eq || ''
    };
  }

  /* ---------------- بيانات اليوم اللي الكوتش بيبنيه ---------------- */
  S.day = {
    player: S.player.name,
    week: 3, of: 8, weekday: 'الأربعاء',
    name: 'يوم الأرجل',
    sections: [
      { key: 'warmup', label: 'إحماء', open: true, rows: [
        { id: 'ex_band_pull_apart', ar: 'فتح الشريط المطاطي للجانبين', en: 'Band pull apart', img: 'gifs/band-pull-apart.webp', sets: 2, reps: 15, rest: 45 },
        { id: 'ex_band_external_rotation', ar: 'دوران خارجي بالشريط المطاطي', en: 'Band external rotation', img: 'gifs/band-external-rotation.webp', sets: 2, reps: 15, rest: 45 }
      ] },
      { key: 'main', label: 'أساسي', open: true, rows: [
        { id: 'ex_romanian_deadlift', ar: 'الديدلفت الروماني', en: 'Romanian deadlift', img: 'gifs/romanian-deadlift.webp', sets: 4, reps: 6, rest: 120 },
        { id: 'wg_hack_squat', ar: 'سكوات الهاك', en: 'Hack squat', img: 'gifs/hack-squat.webp', sets: 4, reps: 8, rest: 120 },
        { id: 'ek_rear_lunges_with_barbell', ar: 'لانج عكسي بالبار', en: 'Barbell reverse lunge', img: 'gifs/barbell-reverse-lunge.webp', sets: 3, reps: 10, rest: 90 },
        { id: 'wg_calf_raise', ar: 'رفع السمانة واقفًا', en: 'Calf raise', img: 'gifs/calf-raise.webp', sets: 3, reps: 12, rest: 60 }
      ] },
      { key: 'cardio', label: 'كارديو', open: true, unit: 'time', rows: [
        { id: 'wg_assault_bike', ar: 'أسولت بايك', en: 'Assault bike', img: 'gifs/assault-bike.webp', min: 12 }
      ] }
    ]
  };

  function secTotals(sec) {
    var sets = 0, mins = 0;
    (sec.rows || []).forEach(function (r) {
      if (sec.unit === 'time') mins += (r.min || 0); else sets += (r.sets || 0);
    });
    return { sets: sets, mins: mins, n: (sec.rows || []).length };
  }
  function dayTotals() {
    var ex = 0, sets = 0, mins = 0;
    S.day.sections.forEach(function (s) {
      var t = secTotals(s);
      ex += t.n; sets += t.sets; mins += t.mins;
    });
    return { ex: ex, sets: sets, mins: mins };
  }

  var dots = '<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>';
  var chevD = '<svg class="co-chev" viewBox="0 0 24 24"><path d="M6 9l6 6l6 -6"/></svg>';
  var plusI = '<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>';

  /* ---------------- الشاشة 2: بناء اليوم (المحرر) ---------------- */
  function screenCoachBuild() {
    var d = S.day, tot = dayTotals();

    var list = d.sections.map(function (sec) {
      var t = secTotals(sec);
      var count = sec.unit === 'time'
        ? ar(t.n) + (t.n === 1 ? ' تمرين' : ' تمارين')
        : ar(t.n) + (t.n === 1 ? ' تمرين' : ' تمارين');
      var extra = sec.unit === 'time'
        ? '<span class="co-c">' + ar(t.mins) + ' دقيقة</span>'
        : '<span class="co-c">' + ar(t.sets) + ' مجموعات</span>';

      if (!sec.open) {
        return '<button type="button" class="co-mini" data-coach="open:' + sec.key + '">' +
            '<b>' + esc(sec.label) + '</b><span class="co-c">' + count + '</span>' + extra + chevD +
          '</button>';
      }

      var rows = sec.rows.map(function (r, i) {
        var x = exInfo(r);
        var lift = sec.key === 'main' && i === 1;
        var drop = lift ? '<div class="co-drop"><i>إلى الموضع 2</i></div>' : '';
        return drop +
          '<div class="co-row' + (lift ? ' lift' : '') + '">' +
            '<span class="co-th">' + NOIMG + shot(x) + '</span>' +
            '<div class="co-txt"><b>' + esc(x.ar) + '</b><span>' + esc(exLabel(x)) + '</span></div>' +
            '<div class="co-sets">' + (sec.unit === 'time'
              ? '<b>' + ar(r.min) + ' دقيقة</b>'
              : '<b>' + ar(r.sets) + ' مجموعات</b><small>' + repsLabel(r.reps) + ' · راحة ' + ar(r.rest) + ' ثانية</small>') + '</div>' +
            '<span class="co-handle">' + dots + '</span>' +
          '</div>';
      }).join('');

      return '<div class="co-sec-h">' +
          '<b>' + esc(sec.label) + '</b><span class="co-c">' + count + '</span>' +
          '<button type="button" class="co-add" data-coach="pick:' + sec.key + '">' + plusI + 'أضف</button>' +
        '</div>' +
        '<div class="co-rows">' + rows + '</div>';
    }).join('');

    return '' +
      '<div class="co-screen co-build">' +
        '<div class="v6-head">' +
          '<div class="v6-hl"><small>' + esc(d.player) + ' · الأسبوع ' + ar(d.week) + ' من ' + ar(d.of) + '</small><h1>' + esc(d.name) + '</h1></div>' +
          '<button type="button" class="v6-back" data-coach="back" aria-label="رجوع">' + chevR + '</button>' +
        '</div>' +
        '<div class="co-oneline"><span>' + esc(d.weekday) + '</span>' +
          '<span><b>' + ar(tot.ex) + '</b> تمارين · <b>' + ar(tot.sets) + '</b> مجموعة</span></div>' +
        '<div class="co-list">' + list + '</div>' +
        '<div class="co-ctarow">' +
          '<button type="button" class="co-cta" data-coach="save">حفظ اليوم</button>' +
          '<button type="button" class="co-ghost" data-coach="preview">معاينة</button>' +
        '</div>' +
      '</div>';
  }


  /* ---------------- الشاشة 3: المنتقي (إضافة تمارين للقسم) ---------------- */
  S.pick = {
    total: 222,
    filters: ['الأرجل', 'متوسط'],
    rows: [
      { id: 'wg_hack_squat', inday: true },
      { id: 'ek_lying_leg_curl_machine' },
      { id: 'ex_walking_lunge', on: true },
      { id: 'ex_sumo_deadlift', on: true },
      { id: 'rt_seated_calf_raise', on: true },
      { id: 'ad_walking_lunge_with_twist' },
      { id: 'ad_single_arm_kettlebell_swing' },
      { id: 'ad_american_kettlebell_swing' },
      { id: 'ad_sprint_to_backpedal' }
    ]
  };

  var tick = '<svg viewBox="0 0 24 24"><path d="M5 12l5 5l9-9"/></svg>';
  var magI = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4.5-4.5"/></svg>';

  function screenCoachPick() {
    var p = S.pick, d = S.day;
    var sel = p.rows.filter(function (r) { return r.on; }).length;

    var chips = p.filters.map(function (f) {
      return '<span class="co-f">' + esc(f) + '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></span>';
    }).join('');

    var cards = p.rows.map(function (r) {
      var x = exInfo(r);
      return '<div class="co-card' + (r.on ? ' on' : '') + (r.inday ? ' inday' : '') + '" data-coach="tog:' + esc(r.id) + '">' +
          '<div class="co-card-img">' + NOIMG + shot(x) +
            '<span class="co-card-chk">' + tick + '</span>' +
            (r.inday ? '<span class="co-card-tag">في اليوم</span>' : '') +
          '</div>' +
          '<b class="co-card-n">' + esc(x.ar) + '</b>' +
        '</div>';
    }).join('');

    return '' +
      '<div class="co-screen co-pick">' +
        '<div class="v6-head">' +
          '<div class="v6-hl"><small>' + esc(d.name) + ' · القسم الأساسي</small><h1>أضف تمارين</h1></div>' +
          '<button type="button" class="v6-back" data-coach="back" aria-label="رجوع">' + chevR + '</button>' +
        '</div>' +
        '<div class="co-search">' + magI + '<span>ابحث باسم التمرين أو الأداة</span></div>' +
        '<div class="co-filters">' + chips + '</div>' +
        '<div class="co-oneline"><span><b>' + ar(p.total) + '</b> تمرينًا مطابقًا</span><span>الأكثر استخدامًا في برنامجك</span></div>' +
        '<div class="co-grid">' + cards + '</div>' +
        '<button type="button" class="co-cta" data-coach="add">أضف ' + ar(sel) + ' تمارين</button>' +
      '</div>';
  }

  /* ---------------- الشاشة 4: المراجعة قبل الحفظ ---------------- */
  function screenCoachSave() {
    var d = S.day, tot = dayTotals();

    var list = d.sections.map(function (sec) {
      var tt = secTotals(sec);
      var head = '<div class="co-sec-h co-sec-h-plain"><b>' + esc(sec.label) + '</b>' +
        '<span class="co-c">' + (sec.unit === 'time'
          ? ar(tt.n) + ' تمرين · ' + ar(tt.mins) + ' دقيقة'
          : ar(tt.n) + ' تمارين · ' + ar(tt.sets) + ' مجموعات') + '</span></div>';
      var rows = sec.rows.map(function (r) {
        var x = exInfo(r);
        return '<div class="co-row co-srow">' +
            '<span class="co-th co-th-s">' + NOIMG + shot(x) + '</span>' +
            '<div class="co-txt"><b>' + esc(x.ar) + '</b><span>' + esc(exLabel(x)) + '</span></div>' +
            '<div class="co-sets">' + (sec.unit === 'time'
              ? '<b>' + ar(r.min) + ' دقيقة</b>'
              : '<b>' + ar(r.sets) + ' مجموعات</b><small>' + repsLabel(r.reps) + '</small>') + '</div>' +
          '</div>';
      }).join('');
      return head + rows;
    }).join('');

    return '' +
      '<div class="co-screen co-save">' +
        '<div class="v6-head">' +
          '<div class="v6-hl"><small>' + esc(d.player) + ' · الأسبوع ' + ar(d.week) + ' من ' + ar(d.of) + '</small><h1>مراجعة اليوم</h1></div>' +
          '<button type="button" class="v6-back" data-coach="back" aria-label="رجوع">' + chevR + '</button>' +
        '</div>' +
        '<div class="co-oneline"><span>' + esc(d.name) + ' · ' + esc(d.weekday) + '</span>' +
          '<span><b>' + ar(tot.ex) + '</b> تمارين · <b>' + ar(tot.sets) + '</b> مجموعة</span></div>' +
        '<div class="co-list co-list-save">' + list + '</div>' +
        '<div class="co-ctarow">' +
          '<button type="button" class="co-cta" data-coach="confirm">تأكيد الحفظ</button>' +
          '<button type="button" class="co-ghost" data-coach="edit">رجوع للتعديل</button>' +
        '</div>' +
      '</div>';
  }


  /* ---------------- الأسبوع: 7 أيام، صفوفها من المكتبة الحقيقية ---------------- */
  /* sets/reps/rest هي خطة الكوتش؛ التمارين والمجموعات والدقايق كلها بتتحسب من الصفوف. */
  S.week = {
    name: 'الأسبوع 3',
    player: S.player.name,
    week: 3,
    of: 8,
    days: [
      { key: 'sat', label: 'السبت', name: 'يوم الصدر والكتف', rows: [
        { id: 'ex_barbell_bench_press', sets: 4, reps: 8, rest: 120 },
        { id: 'ex_incline_dumbbell_press', sets: 3, reps: 10, rest: 120 },
        { id: 'ex_dumbbell_shoulder_press', sets: 3, reps: 10, rest: 120 },
        { id: 'wg_cable_fly', sets: 2, reps: 12, rest: 90 },
        { id: 'wg_cable_lateral_raise', sets: 2, reps: 12, rest: 90 },
        { id: 'ek_triceps_pushdown_with_rope_and_cable', sets: 2, reps: 15, rest: 90 },
        { id: 'wg_pec_deck', sets: 2, reps: 12, rest: 90 },
        { id: 'ek_triceps_pushdown_with_cable', sets: 3, reps: 10, rest: 90 }
      ] },
      { key: 'sun', label: 'الأحد', name: 'يوم الظهر والباي', rows: [
        { id: 'wg_barbell_row', sets: 4, reps: 8, rest: 120 },
        { id: 'wg_chest_supported_row', sets: 3, reps: 10, rest: 120 },
        { id: 'wg_banded_lat_pulldown', sets: 3, reps: 12, rest: 120 },
        { id: 'ex_face_pull', sets: 3, reps: 15, rest: 90 },
        { id: 'ek_hammer_curls_with_rope_and_cable', sets: 2, reps: 15, rest: 120 }
      ] },
      { key: 'mon', label: 'الاثنين', name: 'يوم الأرجل', today: true, rows: [
        { id: 'wg_hack_squat', sets: 4, reps: 8, rest: 180 },
        { id: 'ex_romanian_deadlift', sets: 4, reps: 5, rest: 180 },
        { id: 'ek_rear_lunges_with_barbell', sets: 3, reps: 10, rest: 120 },
        { id: 'ek_lying_leg_curl_machine', sets: 3, reps: 12, rest: 120 }
      ] },
      { key: 'tue', label: 'الثلاثاء', rest: true },
      { key: 'wed', label: 'الأربعاء', name: 'يوم الصدر والكتف', rows: [
        { id: 'ex_barbell_bench_press', sets: 4, reps: 8, rest: 150 },
        { id: 'ex_incline_dumbbell_press', sets: 3, reps: 10, rest: 120 },
        { id: 'ex_dumbbell_shoulder_press', sets: 3, reps: 10, rest: 120 },
        { id: 'wg_cable_lateral_raise', sets: 3, reps: 12, rest: 90 },
        { id: 'ek_triceps_pushdown_with_rope_and_cable', sets: 2, reps: 15, rest: 90 },
        { id: 'wg_pec_deck', sets: 2, reps: 15, rest: 90 }
      ] },
      { key: 'thu', label: 'الخميس', name: 'يوم الظهر والباي', rows: [
        { id: 'wg_barbell_row', sets: 4, reps: 8, rest: 135 },
        { id: 'ek_rear_deltoid_row_barbell', sets: 3, reps: 10, rest: 120 },
        { id: 'wg_banded_lat_pulldown', sets: 3, reps: 12, rest: 120 },
        { id: 'ek_biceps_curls_with_barbell', sets: 2, reps: 15, rest: 90 },
        { id: 'ek_hammer_curls_with_rope_and_cable', sets: 2, reps: 15, rest: 90 }
      ] },
      { key: 'fri', label: 'الجمعة', rest: true }
    ]
  };

  /* دقايق اليوم من خطته: شغل (3 ثواني لكل تكرار) + راحة + دقيقة انتقال لكل تمرين. */
  function weekDayTotals(day) {
    var ex = 0, sets = 0, sec = 0;
    (day.rows || []).forEach(function (r) {
      ex += 1; sets += (r.sets || 0);
      sec += (r.sets || 0) * ((r.rest || 0) + (r.reps || 0) * 3) + 60;
    });
    return { ex: ex, sets: sets, mins: Math.round(sec / 60) };
  }
  function weekTotals() {
    var t = { ex: 0, sets: 0, mins: 0, train: 0, rest: 0 };
    S.week.days.forEach(function (d) {
      if (d.rest) { t.rest += 1; return; }
      t.train += 1;
      var x = weekDayTotals(d);
      t.ex += x.ex; t.sets += x.sets; t.mins += x.mins;
    });
    return t;
  }

  /* المحرر بيفتح على اليوم اللي اتلمس: بنبني S.day من صفوف اليوم نفسه. */
  function openWeekDay(key) {
    var day = null;
    S.week.days.forEach(function (d) { if (d.key === key) day = d; });
    if (!day) return;
    var rows = (day.rows || []).slice();
    S.day = {
      player: S.week.player,
      week: S.week.week, of: S.week.of,
      weekday: day.label,
      name: day.name || 'يوم جديد',
      sections: [
        { key: 'main', label: 'أساسي', open: true, rows: rows }
      ]
    };
    if (API.onOpenDay) API.onOpenDay(key); else if (API.rerender) API.rerender();
  }


  /* ---------------- سحب الأيام: pointer events (بيشتغل باللمس) ---------------- */
  /* كل الحسابات بإحداثيات الشاشة (getBoundingClientRect) عشان تبقى مستقلة عن offsetParent. */
  var DRAG = null;

  function wkStart(ev, li) {
    var ul = li.parentNode;
    if (!ul || DRAG) return;
    var rows = Array.prototype.slice.call(ul.children);
    var idx = rows.indexOf(li);
    if (idx < 0) return;

    var ulTop = ul.getBoundingClientRect().top;
    var tops = [], hs = [], offs = [];
    rows.forEach(function (r) {
      var b = r.getBoundingClientRect();
      tops.push(b.top); hs.push(b.height); offs.push(b.top - ulTop);
    });
    var gap = parseFloat(getComputedStyle(ul).rowGap) || 0;
    var total = 0;
    rows.forEach(function (r, i) { total = Math.max(total, offs[i] + hs[i]); });

    ul.style.height = total + 'px';
    ul.classList.add('is-dragging');
    rows.forEach(function (r, i) {
      r.style.position = 'absolute';
      r.style.insetInline = '0';
      r.style.top = offs[i] + 'px';
    });
    li.classList.add('is-drag');

    DRAG = { ul: ul, li: li, rows: rows, idx: idx, to: idx, tops: tops, hs: hs, gap: gap,
             startY: ev.clientY, pid: ev.pointerId };
    try { li.querySelector('.co-wk-handle').setPointerCapture(ev.pointerId); } catch (e) {}
    ev.preventDefault();
  }

  /* الصف المسحوب بينزل في المكان المحجوز له بالظبط (مش بيلزق في الإصبع),
     عشان ولا كارت يغطي كارت ولا عنوان يتقص وهو بيتسحب. */
  function wkMove(ev) {
    if (!DRAG) return;
    var d = DRAG, dy = ev.clientY - d.startY;
    var center = d.tops[d.idx] + dy + d.hs[d.idx] / 2, k = 0, i;
    for (i = 0; i < d.rows.length; i++) {
      if (i === d.idx) continue;
      if (center > d.tops[i] + d.hs[i] / 2) k++;
    }

    var order = [];
    for (i = 0; i < d.rows.length; i++) if (i !== d.idx) order.push(i);
    order.splice(k, 0, d.idx);

    var cum = 0, newTop = {};
    order.forEach(function (ri) { newTop[ri] = cum; cum += d.hs[ri] + d.gap; });
    var base = d.tops[0];
    d.rows.forEach(function (r, j) {
      r.style.transform = 'translateY(' + (newTop[j] - (d.tops[j] - base)) + 'px)';
    });
    d.to = k;
  }

  function wkEnd() {
    if (!DRAG) return;
    var d = DRAG;
    DRAG = null;

    var changed = d.to !== d.idx, i;
    if (changed) {
      var order = [];
      for (i = 0; i < d.rows.length; i++) if (i !== d.idx) order.push(i);
      order.splice(d.to, 0, d.idx);
      var days = S.week.days, next = order.map(function (ri) { return days[ri]; });
      for (i = 0; i < next.length; i++) days[i] = next[i];
    }

    d.ul.classList.remove('is-dragging');
    d.ul.style.height = '';
    d.rows.forEach(function (r) {
      r.style.position = ''; r.style.insetInline = ''; r.style.top = '';
      r.style.transform = ''; r.style.transition = '';
    });
    d.li.classList.remove('is-drag');

    if (changed) {
      if (API.onReorder) API.onReorder(); else if (API.rerender) API.rerender();
    }
  }

  document.addEventListener('pointerdown', function (ev) {
    var h = ev.target && ev.target.closest ? ev.target.closest('.co-wk-handle') : null;
    if (!h) return;
    var li = h.closest('.co-wk-row');
    if (li) wkStart(ev, li);
  });
  document.addEventListener('pointermove', function (ev) { if (DRAG) wkMove(ev); });
  document.addEventListener('pointerup', wkEnd);
  document.addEventListener('pointercancel', wkEnd);

  /* ---------------- الشاشة 5: الأسبوع ---------------- */
  function screenCoachWeek() {
    var w = S.week, t = weekTotals();

    var list = w.days.map(function (day) {
      var dayCol = '<div class="co-wk-day' + (day.today ? ' today' : '') + '">' +
          '<b>' + esc(day.label) + '</b>' +
          (day.today ? '<span class="co-wk-now">اليوم</span>' : '') +
        '</div>';

      var card;
      if (day.rest) {
        card = '<div class="co-wk-card rest">' +
            '<div class="co-wk-txt"><b>يوم راحة</b><span class="co-wk-meta"><i>لا توجد تمارين</i></span></div>' +
            '<button type="button" class="co-wk-mk" data-coach="mk:' + day.key + '">' + plusI + 'اجعله تمرينًا</button>' +
          '</div>';
      } else {
        var x = weekDayTotals(day);
        var thumbs = day.rows.slice(0, 3).map(function (r) {
          return '<span class="co-wk-th">' + NOIMG + shot(exInfo(r)) + '</span>';
        }).join('');
        card = '<button type="button" class="co-wk-card" data-coach="week:' + day.key + '">' +
            '<div class="co-wk-thumbs">' + thumbs + '</div>' +
            '<div class="co-wk-txt"><b>' + esc(day.name) + '</b>' +
              '<span class="co-wk-meta"><i>' + ar(x.ex) + ' تمارين</i><i>' + ar(x.sets) + ' مجموعة</i><i>' + ar(x.mins) + ' دقيقة</i></span>' +
            '</div>' +
          '</button>';
      }

      return '<li class="co-wk-row"><span class="co-wk-handle" aria-label="اسحب لتغيير الترتيب">' + dots + '</span>' + dayCol + card + '</li>';
    }).join('');

    return '' +
      '<div class="co-screen co-week">' +
        '<div class="v6-head">' +
          '<div class="v6-hl"><small>برنامج ' + esc(w.player) + ' · من ' + ar(w.of) + ' أسابيع</small><h1>' + esc(w.name) + '</h1></div>' +
          '<button type="button" class="v6-back" data-coach="back" aria-label="رجوع">' + chevR + '</button>' +
        '</div>' +
        '<div class="co-oneline"><span>' + ar(t.train) + ' أيام تمرين · ' + ar(t.rest) + ' راحة</span>' +
          '<span><b>' + ar(t.ex) + '</b> تمرينًا · <b>' + ar(t.sets) + '</b> مجموعة</span></div>' +
        '<p class="co-wk-hint">اسحب اليوم من المقبض لتغيير ترتيبه</p>' +
        '<ul class="co-wk-list">' + list + '</ul>' +
        '<div class="co-ctarow">' +
          '<button type="button" class="co-cta" data-coach="weekSave">حفظ الأسبوع</button>' +
          '<button type="button" class="co-ghost" data-coach="preview">معاينة</button>' +
        '</div>' +
      '</div>';
  }

  var SCREENS = { coachPlayer: screenCoachPlayer, coachWeek: screenCoachWeek, coachBuild: screenCoachBuild, coachPick: screenCoachPick, coachSave: screenCoachSave };

  var API = {
    screens: SCREENS,
    has: function (name) { return Object.prototype.hasOwnProperty.call(SCREENS, name); },
    render: function (name) { if (name === 'coachWeek' || name === 'coachBuild' || name === 'coachPick' || name === 'coachSave') loadLibrary(); return SCREENS[name] ? SCREENS[name]() : ''; },
    weekTotals: weekTotals,
    weekDayTotals: weekDayTotals,
    weekOrder: function () { return S.week.days.map(function (d) { return d.key; }); },
    seedLibrary: seedLibrary,
    library: LIB,
    dayTotals: dayTotals,
    state: S
  };

  /* التنقل: أي عنصر عليه data-coach بيتصرف هنا، فمش محتاجين نلمس wire() بتاعة التطبيق. */
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-coach]') : null;
    if (!el) return;
    var act = el.getAttribute('data-coach') || '';
    if (act.indexOf('week:') === 0) openWeekDay(act.slice(5));
    else if (act.indexOf('mk:') === 0) openWeekDay(act.slice(3));
    else if (act === 'weekSave' && API.onWeekSave) API.onWeekSave();
    else if (act.indexOf('build:') === 0 && API.onBuild) API.onBuild(act.slice(6));
    else if (act === 'back' && API.onBack) API.onBack();
    else if (act.indexOf('pick:') === 0 && API.onPick) API.onPick(act.slice(5));
    else if (act === 'save' && API.onSave) API.onSave();
    else if (act === 'preview' && API.onPreview) API.onPreview();
    else if (act === 'confirm' && API.onConfirm) API.onConfirm();
    else if (act === 'edit' && API.onEdit) API.onEdit();
    else if (act.indexOf('tog:') === 0) {
      var pid = act.slice(4);
      S.pick.rows.forEach(function (r) { if (r.id === pid && !r.inday) r.on = !r.on; });
      if (API.onToggle) API.onToggle(pid); else if (API.rerender) API.rerender();
    }
  });

  window.ADAM_COACH = API;
})();
