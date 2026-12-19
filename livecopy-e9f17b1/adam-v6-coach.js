/* ============================================================
   ADAM v6 — شاشة «برنامج العميل» (شاشة المدرب) — المفتاح: coach-program-edit
   (المفتاح القديم 'coach' محجوز لشاشة «بروفايل المتخصص» في التطبيق الحالي)
   كل حقل في القديم موجود:
   رجوع · 6 روابط سريعة (الحاسبات، المتابعة، كلّمه، طباعة/تصدير،
   المخطط الموسمي، ملخص اليوم) · كارت الحالة الصحية (أسماء + بوابة
   طلب إذن + ملاحظة + اطلّع على الاحتياطات) · سطر ظروف العميل ·
   6 تبويبات: تمرين / تأهيل / علاج طبيعي / تغذية / استشارة / إصابات.
   تمرين: قايمة أغاني · رياضة · عضلة · عنوان اليوم · يوم راحة · أقسام
   وتمارين (مجموعات/تكرارات/راحة/حمل/RPE/تمبو) · إضافة تمرين · حفظ.
   تأهيل: إصابة · شرح · مرحلة حالية · مراحل وتمارين · إضافة مرحلة · حفظ.
   علاج طبيعي: تشخيص · أهداف · عدد الجلسات · جلسات/أسبوع · سجل جلسات ·
   تمارين البيت · حفظ.
   تغذية: أهداف يومية (سعرات/بروتين/كارب/دهون/مياه) · وجبات · إضافة
   للوجبة · مكملات · حفظ.  استشارة: طلبات + ملاحظات.  إصابات: بلاغات.
   البيانات بتقرا من نفس مصدر بيانات لوحة المدرب.
   ============================================================ */
(function () {
  'use strict';
  var R = window.ADAMV6_SCREENS || (window.ADAMV6_SCREENS = {});

  var CHEV = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>';
  var X = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function dateAr(v) {
    if (!v) return '';
    var m = String(v).slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return String(v);
    return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ltr(v) { return '<span dir="ltr" style="unicode-bidi:isolate;display:inline-block">' + esc(v) + '</span>'; }
  function num(v) { return Number(v) || 0; }

  var LINKS = [
    { k: 'calc', t: 'الحاسبات' },
    { k: 'progress', t: 'المتابعة' },
    { k: 'chat', t: 'كلّمه' },
    { k: 'print', t: 'طباعة / تصدير البرنامج' },
    { k: 'plan', t: 'المخطط الموسمي' },
    { k: 'daysum', t: 'ملخص اليوم' }
  ];

  var TABS = [
    { k: 'training', t: 'تمرين' },
    { k: 'rehab', t: 'تأهيل' },
    { k: 'physio', t: 'علاج طبيعي' },
    { k: 'nutrition', t: 'تغذية' },
    { k: 'consult', t: 'استشارة', badge: 1 },
    { k: 'injuries', t: 'إصابات', badge: 2 }
  ];

  var S = {
    tab: 'training',
    msg: '',
    linkMsg: '',
    /* العميل والحالة الصحية بيتقروا من بيانات لوحة المدرب — مفيش اسم أو إذن مخترع */
    client: { name: '', sport: '', program: '' },
    health: { names: [], cleared: false, until: '', note: '', gate: true },
    basics: [],
    training: {
      day: 'يوم 3 · دفع',
      title: 'Chest & Triceps',
      rest: false,
      playlist: 'https://open.spotify.com/playlist/sample',
      sport: 'كورة قدم',
      muscle: 'الصدر',
      sections: [
        { id: 's1', name: 'إحماء', ex: [{ id: 'x1', name: 'Jump rope', sets: '3', reps: '60ث', rest: '30ث', load: '—', rpe: '5', tempo: '—' }] },
        { id: 's2', name: 'أساسي', ex: [
          { id: 'x2', name: 'Bench press', sets: '4', reps: '8', rest: '90ث', load: '60 كجم', rpe: '7', tempo: '3-1-1' },
          { id: 'x3', name: 'Incline dumbbell press', sets: '3', reps: '10', rest: '75ث', load: '22 كجم', rpe: '7', tempo: '3-1-1' }
        ] }
      ]
    },
    rehab: {
      injury: 'إصابة رباط صليبي',
      about: 'قطع جزئي في الرباط الصليبي الأمامي — تأهيل تدريجي بدون قفز أو تغيير اتجاه.',
      phase: 'المرحلة 2',
      phases: [
        { id: 'p1', name: 'المرحلة 1', ex: [{ id: 'r1', name: 'Quad set', sets: '3', reps: '15', rest: '45ث', load: '—', rpe: '4', tempo: '2-1-2' }] },
        { id: 'p2', name: 'المرحلة 2', ex: [{ id: 'r2', name: 'Leg press خفيف', sets: '3', reps: '12', rest: '60ث', load: '40 كجم', rpe: '5', tempo: '3-1-1' }] }
      ]
    },
    physio: {
      diagnosis: 'ضعف عضلة الفخذ الأمامي بعد إصابة الرباط',
      goals: 'رجوع كامل للجري بدون ألم خلال 8 أسابيع.',
      total: 12,
      perWeek: 3,
      done: 5,
      sessions: [
        { id: 'ph1', date: '2026-12-02', note: 'جلسة 5 — تحسّن في المدى الحركي.' },
        { id: 'ph2', date: '2026-11-29', note: 'جلسة 4 — ألم أقل في آخر 10 درجات.' }
      ],
      home: [
        { id: 'h1', name: 'Straight leg raise', sets: '3', reps: '12', hold: '0', times: '2', note: 'قبل النوم' }
      ]
    },
    nutrition: {
      targets: { kcal: '2400', protein: '160', carbs: '260', fat: '70', water: '10' },
      meals: [
        { id: 'm1', name: 'الفطار', items: [{ id: 'i1', name: 'بيض مسلوق', kcal: '140' }, { id: 'i2', name: 'شوفان 60 جم', kcal: '230' }] },
        { id: 'm2', name: 'الغدا', items: [{ id: 'i3', name: 'صدور فراخ 200 جم', kcal: '330' }] }
      ],
      supps: [
        { id: 'sp1', name: 'فيتامين د', dose: '1000 IU يوميًا' },
        { id: 'sp2', name: 'أوميجا 3', dose: '2 جم مع الغدا' }
      ]
    },
    consult: {
      notes: 'العميل بيسأل عن أفضل وقت للمكملات قبل التمرين، ومحتاج خطة نوم ثابتة.',
      requests: [
        { id: 'q1', date: '2026-12-03', text: 'سؤال عن المكملات قبل التمرين' },
        { id: 'q2', date: '2026-11-30', text: 'طلب تعديل مواعيد التمرين' }
      ]
    },
    injuries: [
      { id: 'j1', date: '2026-12-01', area: 'الركبة اليسرى', text: 'ألم بعد تمرين القرفصاء، درجة 4/10.', state: 'مفتوح' },
      { id: 'j2', date: '2026-11-22', area: 'أسفل الظهر', text: 'شد بسيط بعد الرفعة الميتة، خف في يومين.', state: 'مغلق' }
    ]
  };

  /* ---------------- الهيدر + الحالة الصحية + ظروف العميل ---------------- */
  function header() {
    return '<div class="cv-head">' +
        '<div class="cv-toprow">' +
          '<button type="button" class="cv-back" data-ch="back" aria-label="رجوع">' + CHEV + '</button>' +
          '<h1>' + esc(S.client.name) + '</h1>' +
        '</div>' +
        '<p>' + esc(S.client.sport) + ' · ' + esc(S.client.program) + '</p>' +
      '</div>' +
      '<div class="cv-links">' +
        LINKS.map(function (l) {
          return '<button type="button" class="cv-link" data-cv-link="' + l.k + '">' + esc(l.t) + '</button>';
        }).join('') +
      '</div>';
  }

  function healthCard() {
    var h = S.health;
    var chips = h.names.map(function (x) { return '<i>' + esc(x) + '</i>'; }).join('');
    var gate = h.gate
      ? '<div class="cv-gate"><b>محتاج إذن طبيب</b>' +
          '<p>العميل عنده حالة صحية محتاجة موافقة قبل تمرين المقاومة.</p>' +
          '<button type="button" class="cv-btn" data-ch="ask">اطلب إذن من الطبيب</button></div>'
      : '';
    var note = h.cleared
      ? '<p class="cv-note">إذن الطبيب ساري لحد ' + dateAr(h.until) + ' · ' + esc(h.note) + '</p>'
      : '';
    return '<div class="cv-health">' +
        '<div class="cv-hhead"><span class="cv-pill ' + (h.cleared ? 'ok' : 'warn') + '">' +
          (h.cleared ? 'مصرّح طبيًا' : 'محتاج إذن') + '</span>' +
          '<span class="cv-hnames">' + chips + '</span></div>' +
        gate + note +
        '<button type="button" class="cv-open" data-ch="prec">اطّلع على الاحتياطات وعلامات التوقف ›</button>' +
      '</div>';
  }

  function basicsLine() {
    return '<div class="cv-basics">' + S.basics.map(function (b) {
      return '<span>' + esc(b) + '</span>';
    }).join('') + '</div>';
  }

  function tabsBar() {
    return '<div class="cv-tabs">' + TABS.map(function (t) {
      var badge = t.badge ? '<span class="cv-tbadge">' + t.badge + '</span>' : '';
      return '<button type="button" class="cv-tab' + (S.tab === t.k ? ' on' : '') + '" data-cv-tab="' + t.k + '">' + esc(t.t) + badge + '</button>';
    }).join('') + '</div>';
  }

  function exRow(e, kind, owner) {
    var l1 = ltr(e.sets) + '×' + ltr(e.reps) + (e.rest && e.rest !== '—' ? ' · راحة ' + ltr(e.rest) : '');
    var bits = [];
    if (e.load && e.load !== '—') bits.push(ltr(e.load));
    if (e.rpe) bits.push('RPE ' + ltr(e.rpe));
    if (e.tempo && e.tempo !== '—') bits.push('تمبو ' + ltr(e.tempo));
    return '<li class="cv-ex">' +
      '<span class="cv-exname">' + esc(e.name) + '</span>' +
      '<span class="cv-exmeta"><b>' + l1 + '</b>' + (bits.length ? '<em>' + bits.join(' · ') + '</em>' : '') + '</span>' +
      '<button type="button" class="cv-x" data-cv-delex="' + kind + '|' + owner + '|' + esc(e.id) + '" aria-label="احذف التمرين">' + X + '</button>' +
    '</li>';
  }

  /* ---------------- تمرين ---------------- */
  function trainingPanel() {
    var t = S.training;
    var sections = t.sections.map(function (sec) {
      var rows = sec.ex.length ? sec.ex.map(function (e) { return exRow(e, 'tr', sec.id); }).join('') : '<li class="cv-empty">مفيش تمارين في القسم ده.</li>';
      return '<div class="cv-sec"><h3>' + esc(sec.name) + '</h3><ul class="cv-list">' + rows + '</ul></div>';
    }).join('');

    return '<div class="cv-panel">' +
      '<div class="cv-daybar">' +
        '<div><b>' + esc(t.day) + '</b><span>' + esc(t.title) + '</span></div>' +
        '<button type="button" class="cv-mini" data-ch="rest">' + (t.rest ? 'يوم راحة ✓' : 'يوم راحة') + '</button>' +
      '</div>' +

      '<div class="cv-box">' +
        '<h3>إعدادات اليوم</h3>' +
        '<label class="cv-field"><span>قايمة أغاني للتمرين (اختياري)</span>' +
          '<input data-cv-in="playlist" dir="ltr" value="' + esc(t.playlist) + '" placeholder="Spotify / YouTube / Anghami"></label>' +
        '<div class="cv-two">' +
          '<label class="cv-field"><span>رياضة العميل</span><select data-cv-in="sport">' +
            ['كورة قدم', 'سباحة', 'جري', 'رفع أثقال'].map(function (o) {
              return '<option' + (t.sport === o ? ' selected' : '') + '>' + o + '</option>';
            }).join('') + '</select></label>' +
          '<label class="cv-field"><span>العضلة المستهدفة</span><select data-cv-in="muscle">' +
            ['الصدر', 'الظهر', 'الأرجل', 'الكتف'].map(function (o) {
              return '<option' + (t.muscle === o ? ' selected' : '') + '>' + o + '</option>';
            }).join('') + '</select></label>' +
        '</div>' +
        '<label class="cv-field"><span>عنوان اليوم</span>' +
          '<input data-cv-in="title" value="' + esc(t.title) + '" placeholder="Chest & Triceps"></label>' +
        '<p class="cv-hint">القالب بيتحمّل على اليوم المفتوح — راجعه وعدّله قبل الحفظ.</p>' +
      '</div>' +

      sections +

      '<div class="cv-box">' +
        '<h3>إضافة تمرين</h3>' +
        '<div class="cv-two">' +
          '<label class="cv-field"><span>إلى قسم</span><select data-cv-in="section">' +
            t.sections.map(function (sec) { return '<option value="' + esc(sec.id) + '">' + esc(sec.name) + '</option>'; }).join('') +
          '</select></label>' +
          '<label class="cv-field"><span>اسم التمرين</span><input data-cv-in="exName" placeholder="اسم التمرين"></label>' +
        '</div>' +
        '<div class="cv-four">' +
          '<label class="cv-field"><span>مجموعات</span><input data-cv-in="exSets" inputmode="numeric" placeholder="4"></label>' +
          '<label class="cv-field"><span>تكرارات</span><input data-cv-in="exReps" placeholder="8"></label>' +
          '<label class="cv-field"><span>راحة</span><input data-cv-in="exRest" placeholder="90ث"></label>' +
          '<label class="cv-field"><span>حمل</span><input data-cv-in="exLoad" placeholder="60 كجم"></label>' +
        '</div>' +
        '<div class="cv-four">' +
          '<label class="cv-field"><span>RPE</span><input data-cv-in="exRpe" placeholder="7"></label>' +
          '<label class="cv-field"><span>تمبو</span><input data-cv-in="exTempo" placeholder="3-1-1"></label>' +
        '</div>' +
        '<div class="cv-actions">' +
          '<button type="button" class="cv-btn ghost" data-ch="lib">المكتبة</button>' +
          '<button type="button" class="cv-btn ghost" data-ch="mylib">مكتبتي</button>' +
          '<button type="button" class="cv-btn" data-ch="addex">+ إضافة تمرين</button>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="cv-save" data-ch="save-training">حفظ برنامج التمرين</button>' +
    '</div>';
  }

  /* ---------------- تأهيل ---------------- */
  function rehabPanel() {
    var r = S.rehab;
    var phases = r.phases.map(function (p) {
      var rows = p.ex.length ? p.ex.map(function (e) { return exRow(e, 'rh', p.id); }).join('') : '<li class="cv-empty">مفيش تمارين في المرحلة دي.</li>';
      return '<div class="cv-sec"><h3>' + esc(p.name) + (r.phase === p.name ? ' <span class="cv-tag">الحالية</span>' : '') + '</h3>' +
        '<ul class="cv-list">' + rows + '</ul></div>';
    }).join('');

    return '<div class="cv-panel">' +
      '<div class="cv-box">' +
        '<h3>برنامج التأهيل</h3>' +
        '<div class="cv-two">' +
          '<label class="cv-field"><span>عضو/إصابة</span><input data-cv-in="injury" value="' + esc(r.injury) + '"></label>' +
          '<label class="cv-field"><span>المرحلة الحالية</span><select data-cv-in="phase">' +
            r.phases.map(function (p) { return '<option' + (r.phase === p.name ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') +
          '</select></label>' +
        '</div>' +
        '<label class="cv-field"><span>شرح الإصابة (يقراه العميل)</span>' +
          '<textarea rows="3" data-cv-in="about">' + esc(r.about) + '</textarea></label>' +
        '<p class="cv-hint">القوالب مسودة مبدئية — راجعها وعدّلها قبل ما تسندها لعميل.</p>' +
      '</div>' +
      phases +
      '<div class="cv-box">' +
        '<h3>إضافة تمرين لمرحلة</h3>' +
        '<div class="cv-two">' +
          '<label class="cv-field"><span>إلى مرحلة</span><select data-cv-in="phaseTarget">' +
            r.phases.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>'; }).join('') +
          '</select></label>' +
          '<label class="cv-field"><span>اسم التمرين</span><input data-cv-in="rhName" placeholder="اسم التمرين"></label>' +
        '</div>' +
        '<div class="cv-four">' +
          '<label class="cv-field"><span>مجموعات</span><input data-cv-in="rhSets" placeholder="3"></label>' +
          '<label class="cv-field"><span>تكرارات</span><input data-cv-in="rhReps" placeholder="12"></label>' +
          '<label class="cv-field"><span>راحة</span><input data-cv-in="rhRest" placeholder="45ث"></label>' +
          '<label class="cv-field"><span>حمل</span><input data-cv-in="rhLoad" placeholder="—"></label>' +
        '</div>' +
        '<div class="cv-actions">' +
          '<button type="button" class="cv-btn ghost" data-ch="rhaddphase">+ إضافة مرحلة</button>' +
          '<button type="button" class="cv-btn" data-ch="rhaddex">+ إضافة تمرين</button>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="cv-save" data-ch="save-rehab">حفظ برنامج التأهيل</button>' +
    '</div>';
  }

  /* ---------------- علاج طبيعي ---------------- */
  function physioPanel() {
    var p = S.physio;
    var pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
    var sessions = p.sessions.length ? p.sessions.map(function (s) {
      return '<li class="cv-row"><span class="cv-rowname">' + dateAr(s.date) + '</span>' +
        '<span class="cv-rowmeta">' + esc(s.note) + '</span>' +
        '<button type="button" class="cv-x" data-cv-delph="' + esc(s.id) + '" aria-label="احذف الجلسة">' + X + '</button></li>';
    }).join('') : '<li class="cv-empty">مفيش جلسات مسجّلة.</li>';
    var home = p.home.length ? p.home.map(function (h) {
      return '<li class="cv-row"><span class="cv-rowname">' + esc(h.name) + '</span>' +
        '<span class="cv-rowmeta">' + ltr(h.sets) + '×' + ltr(h.reps) +
          (num(h.hold) ? ' · ثبات ' + ltr(h.hold) + 'ث' : '') +
          (num(h.times) ? ' · ' + ltr(h.times) + ' مرة/يوم' : '') +
          (h.note ? ' · ' + esc(h.note) : '') + '</span>' +
        '<button type="button" class="cv-x" data-cv-delhome="' + esc(h.id) + '" aria-label="احذف التمرين">' + X + '</button></li>';
    }).join('') : '<li class="cv-empty">مفيش تمارين للبيت.</li>';

    return '<div class="cv-panel">' +
      '<div class="cv-box">' +
        '<h3>خطة العلاج</h3>' +
        '<label class="cv-field"><span>التشخيص الوظيفي</span><input data-cv-in="diagnosis" value="' + esc(p.diagnosis) + '"></label>' +
        '<label class="cv-field"><span>أهداف العلاج (يقراها العميل)</span><textarea rows="2" data-cv-in="goals">' + esc(p.goals) + '</textarea></label>' +
        '<div class="cv-two">' +
          '<label class="cv-field"><span>عدد الجلسات</span><input data-cv-in="total" inputmode="numeric" value="' + esc(p.total) + '"></label>' +
          '<label class="cv-field"><span>جلسات في الأسبوع</span><input data-cv-in="perWeek" inputmode="numeric" value="' + esc(p.perWeek) + '"></label>' +
        '</div>' +
        '<div class="cv-prog"><div class="cv-progbar"><i style="width:' + pct + '%"></i></div>' +
          '<span>' + p.done + ' من ' + p.total + ' جلسة</span></div>' +
      '</div>' +
      '<div class="cv-box"><h3>سجل الجلسات</h3>' +
        '<ul class="cv-list">' + sessions + '</ul>' +
        '<div class="cv-actions"><button type="button" class="cv-btn" data-ch="phaddsession">+ سجّل جلسة</button></div>' +
      '</div>' +
      '<div class="cv-box"><h3>تمارين للبيت</h3>' +
        '<p class="cv-hint">تمارين بسيطة يعملها العميل بين الجلسات.</p>' +
        '<ul class="cv-list">' + home + '</ul>' +
        '<div class="cv-two">' +
          '<label class="cv-field"><span>اسم التمرين</span><input data-cv-in="phName" placeholder="اسم التمرين"></label>' +
          '<label class="cv-field"><span>ملاحظة</span><input data-cv-in="phNote" placeholder="اختياري"></label>' +
        '</div>' +
        '<div class="cv-four">' +
          '<label class="cv-field"><span>مجموعات</span><input data-cv-in="phSets" placeholder="3"></label>' +
          '<label class="cv-field"><span>تكرارات</span><input data-cv-in="phReps" placeholder="12"></label>' +
          '<label class="cv-field"><span>ثبات (ث)</span><input data-cv-in="phHold" placeholder="0"></label>' +
          '<label class="cv-field"><span>مرات/يوم</span><input data-cv-in="phTimes" placeholder="2"></label>' +
        '</div>' +
        '<div class="cv-actions"><button type="button" class="cv-btn" data-ch="phaddhome">+ إضافة تمرين</button></div>' +
      '</div>' +
      '<button type="button" class="cv-save" data-ch="save-physio">حفظ العلاج الطبيعي</button>' +
    '</div>';
  }

  /* ---------------- تغذية ---------------- */
  function nutritionPanel() {
    var nu = S.nutrition;
    var meals = nu.meals.map(function (m) {
      var items = m.items.length ? m.items.map(function (i) {
        return '<li class="cv-row"><span class="cv-rowname">' + esc(i.name) + '</span>' +
          '<span class="cv-rowmeta">' + ltr(i.kcal) + ' كالوري</span>' +
          '<button type="button" class="cv-x" data-cv-delfood="' + esc(m.id) + '|' + esc(i.id) + '" aria-label="احذف الصنف">' + X + '</button></li>';
      }).join('') : '<li class="cv-empty">مفيش أصناف في الوجبة دي.</li>';
      return '<div class="cv-sec"><h3>' + esc(m.name) + '</h3><ul class="cv-list">' + items + '</ul></div>';
    }).join('');
    var supps = nu.supps.length ? nu.supps.map(function (s) {
      return '<li class="cv-row"><span class="cv-rowname">' + esc(s.name) + '</span>' +
        '<span class="cv-rowmeta">' + esc(s.dose) + '</span>' +
        '<button type="button" class="cv-x" data-cv-delsupp="' + esc(s.id) + '" aria-label="احذف المكمل">' + X + '</button></li>';
    }).join('') : '<li class="cv-empty">لا توجد مكملات في الخطة — افتح المكتبة واختر ما تحتاجه</li>';

    return '<div class="cv-panel">' +
      '<div class="cv-box">' +
        '<h3>الأهداف اليومية</h3>' +
        '<div class="cv-four">' +
          '<label class="cv-field"><span>سعرات</span><input data-cv-in="kcal" inputmode="numeric" value="' + esc(nu.targets.kcal) + '"></label>' +
          '<label class="cv-field"><span>بروتين</span><input data-cv-in="protein" inputmode="numeric" value="' + esc(nu.targets.protein) + '"></label>' +
          '<label class="cv-field"><span>كارب</span><input data-cv-in="carbs" inputmode="numeric" value="' + esc(nu.targets.carbs) + '"></label>' +
          '<label class="cv-field"><span>دهون</span><input data-cv-in="fat" inputmode="numeric" value="' + esc(nu.targets.fat) + '"></label>' +
        '</div>' +
        '<label class="cv-field"><span>مياه (كوب)</span><input data-cv-in="water" inputmode="numeric" value="' + esc(nu.targets.water) + '"></label>' +
      '</div>' +
      meals +
      '<div class="cv-box">' +
        '<h3>إضافة إلى وجبة</h3>' +
        '<div class="cv-two">' +
          '<label class="cv-field"><span>الوجبة</span><select data-cv-in="mealTarget">' +
            nu.meals.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.name) + '</option>'; }).join('') +
          '</select></label>' +
          '<label class="cv-field"><span>الصنف</span><input data-cv-in="foodName" placeholder="Food name"></label>' +
        '</div>' +
        '<div class="cv-actions">' +
          '<button type="button" class="cv-btn ghost" data-ch="foodlib">مكتبة الأغذية</button>' +
          '<button type="button" class="cv-btn" data-ch="addfood">+ إضافة صنف</button>' +
        '</div>' +
      '</div>' +
      '<div class="cv-box">' +
        '<h3>المكملات والفيتامينات</h3>' +
        '<ul class="cv-list">' + supps + '</ul>' +
        '<div class="cv-actions">' +
          '<button type="button" class="cv-btn ghost" data-ch="supplib">مكتبة المكملات</button>' +
          '<button type="button" class="cv-btn" data-ch="addsupp">+ إضافة مكمل</button>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="cv-save" data-ch="save-nutrition">حفظ برنامج التغذية</button>' +
    '</div>';
  }

  /* ---------------- استشارة + إصابات ---------------- */
  function consultPanel() {
    var c = S.consult;
    var reqs = c.requests.length ? c.requests.map(function (q) {
      return '<li class="cv-row"><span class="cv-rowname">' + dateAr(q.date) + '</span>' +
        '<span class="cv-rowmeta">' + esc(q.text) + '</span></li>';
    }).join('') : '<li class="cv-empty">مفيش طلبات استشارة.</li>';
    return '<div class="cv-panel">' +
      '<div class="cv-box"><h3>طلبات استشارة من العميل</h3><ul class="cv-list">' + reqs + '</ul></div>' +
      '<div class="cv-box">' +
        '<h3>ملاحظات وتوصيات</h3>' +
        '<p class="cv-hint">دوّن هنا ملاحظاتك وتوصياتك لهذا العميل — هتفضل محفوظة وتقدر تعدّلها في أي وقت.</p>' +
        '<textarea class="cv-area" rows="8" data-cv-in="notes">' + esc(c.notes) + '</textarea>' +
        '<div class="cv-actions"><button type="button" class="cv-btn" data-ch="save-consult">حفظ الملاحظات</button></div>' +
      '</div>' +
    '</div>';
  }

  function injuriesPanel() {
    var rows = S.injuries.length ? S.injuries.map(function (j) {
      return '<li class="cv-inj"><div class="cv-injhead"><b>' + esc(j.area) + '</b>' +
        '<span class="cv-pill ' + (j.state === 'مفتوح' ? 'warn' : 'ok') + '">' + esc(j.state) + '</span></div>' +
        '<p>' + esc(j.text) + '</p><i>' + dateAr(j.date) + '</i></li>';
    }).join('') : '<li class="cv-empty">مفيش بلاغات إصابة.</li>';
    return '<div class="cv-panel"><div class="cv-box"><h3>بلاغات الإصابة</h3><ul class="cv-list">' + rows + '</ul></div></div>';
  }

  function panel() {
    if (S.tab === 'rehab') return rehabPanel();
    if (S.tab === 'physio') return physioPanel();
    if (S.tab === 'nutrition') return nutritionPanel();
    if (S.tab === 'consult') return consultPanel();
    if (S.tab === 'injuries') return injuriesPanel();
    return trainingPanel();
  }

  function view() {
    return '<div class="v6-body cv">' + header() + healthCard() + basicsLine() + tabsBar() + panel() +
      '<p class="cv-msg">' + esc(S.msg || S.linkMsg) + '</p></div>';
  }

  /* ---------------- الربط والأحداث ---------------- */
  function go(k) {
    try { if (window.AdamV6Router && window.AdamV6Router.open(k)) return; } catch (e) {}
    try { if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go(k); } catch (e2) {}
  }
  function uid(p) { return p + Date.now() + Math.floor(Math.random() * 90 + 10); }

  /* الحقول اللي بتتحفظ في الحالة أول ما تتغيّر (مش محتاجة زرار) */
  function applyInput(key, val) {
    var t = S.training, r = S.rehab, p = S.physio, nu = S.nutrition, c = S.consult;
    if (key === 'playlist') t.playlist = val;
    else if (key === 'title') t.title = val;
    else if (key === 'sport') t.sport = val;
    else if (key === 'muscle') t.muscle = val;
    else if (key === 'injury') r.injury = val;
    else if (key === 'about') r.about = val;
    else if (key === 'phase') r.phase = val;
    else if (key === 'diagnosis') p.diagnosis = val;
    else if (key === 'goals') p.goals = val;
    else if (key === 'total') p.total = val;
    else if (key === 'perWeek') p.perWeek = val;
    else if (key === 'kcal') nu.targets.kcal = val;
    else if (key === 'protein') nu.targets.protein = val;
    else if (key === 'carbs') nu.targets.carbs = val;
    else if (key === 'fat') nu.targets.fat = val;
    else if (key === 'water') nu.targets.water = val;
    else if (key === 'notes') c.notes = val;
  }

  function wire(root) {
    function repaint() { root.innerHTML = view(); wire(root); }
    function q(sel) { return root.querySelector(sel); }
    function val(sel) { var e = q(sel); return e ? String(e.value || '').trim() : ''; }

    var back = q('[data-ch="back"]');
    if (back) back.addEventListener('click', function () { go('clients'); });

    Array.prototype.forEach.call(root.querySelectorAll('[data-cv-link]'), function (b) {
      b.addEventListener('click', function () {
        var map = { calc: 'الحاسبات', progress: 'المتابعة', chat: 'المحادثة', print: 'طباعة / تصدير البرنامج', plan: 'المخطط الموسمي', daysum: 'ملخص اليوم' };
        S.linkMsg = '«' + (map[b.getAttribute('data-cv-link')] || '') + '» لسه مش موصّل في التصميم الجديد — مفيش تنقّل من هنا، بيفتح من الشاشة القديمة.';
        S.msg = '';
        repaint();
      });
    });

    var ask = q('[data-ch="ask"]');
    if (ask) ask.addEventListener('click', function () { S.msg = 'مش متبعت: طلب إذن الطبيب معروض للمعاينة بس — الإرسال لسه من الشاشة القديمة.'; repaint(); });

    var prec = q('[data-ch="prec"]');
    if (prec) prec.addEventListener('click', function () { S.msg = 'الاحتياطات وعلامات التوقف معروضة للمعاينة بس — مش بتفتح شاشة.'; repaint(); });

    Array.prototype.forEach.call(root.querySelectorAll('[data-cv-tab]'), function (b) {
      b.addEventListener('click', function () { S.tab = b.getAttribute('data-cv-tab'); S.msg = ''; S.linkMsg = ''; repaint(); });
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-cv-in]'), function (e) {
      var k = e.getAttribute('data-cv-in');
      var ev = e.tagName === 'SELECT' ? 'change' : 'input';
      e.addEventListener(ev, function () { applyInput(k, String(e.value || '')); });
    });

    var rest = q('[data-ch="rest"]');
    if (rest) rest.addEventListener('click', function () {
      S.training.rest = !S.training.rest;
      S.msg = S.training.rest ? 'اليوم ده اتعلّم يوم راحة (معروض بس — مش محفوظ).' : 'اتشال علامة يوم الراحة (معروض بس — مش محفوظ).';
      repaint();
    });

    /* --- تمرين: إضافة/حذف --- */
    var addEx = q('[data-ch="addex"]');
    if (addEx) addEx.addEventListener('click', function () {
      var name = val('[data-cv-in="exName"]');
      if (!name) { S.msg = 'اكتب اسم التمرين الأول.'; repaint(); return; }
      var secId = val('[data-cv-in="section"]') || (S.training.sections[0] || {}).id;
      var sec = S.training.sections.filter(function (s) { return s.id === secId; })[0];
      if (!sec) return;
      sec.ex.push({
        id: uid('x'), name: name,
        sets: val('[data-cv-in="exSets"]') || '3',
        reps: val('[data-cv-in="exReps"]') || '10',
        rest: val('[data-cv-in="exRest"]') || '—',
        load: val('[data-cv-in="exLoad"]') || '—',
        rpe: val('[data-cv-in="exRpe"]') || '',
        tempo: val('[data-cv-in="exTempo"]') || '—'
      });
      S.msg = 'اتضاف «' + name + '» (معروض بس — الحفظ لسه من الشاشة القديمة).';
      repaint();
    });

    ['lib', 'mylib'].forEach(function (k) {
      var b = q('[data-ch="' + k + '"]');
      if (b) b.addEventListener('click', function () {
        S.msg = k === 'lib' ? 'بتفتح مكتبة التمارين مفلترة على العضلة المستهدفة (شاشة المكتبة).' : 'بتفتح مكتبتك الشخصية (شاشة مكتبتي).';
        repaint();
      });
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-cv-delex]'), function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-cv-delex').split('|');
        var kind = parts[0], owner = parts[1], id = parts[2];
        if (kind === 'tr') {
          S.training.sections.forEach(function (s) {
            if (s.id === owner) s.ex = s.ex.filter(function (e) { return e.id !== id; });
          });
        } else {
          S.rehab.phases.forEach(function (s) {
            if (s.id === owner) s.ex = s.ex.filter(function (e) { return e.id !== id; });
          });
        }
        S.msg = 'اتشال التمرين (معروض بس — مش محفوظ).';
        repaint();
      });
    });

    /* --- تأهيل --- */
    var addPhase = q('[data-ch="rhaddphase"]');
    if (addPhase) addPhase.addEventListener('click', function () {
      var name = 'المرحلة ' + (S.rehab.phases.length + 1);
      S.rehab.phases.push({ id: uid('p'), name: name, ex: [] });
      S.msg = 'اتضافت «' + name + '» (معروض بس — مش محفوظ).';
      repaint();
    });

    var addRh = q('[data-ch="rhaddex"]');
    if (addRh) addRh.addEventListener('click', function () {
      var name = val('[data-cv-in="rhName"]');
      if (!name) { S.msg = 'اكتب اسم التمرين الأول.'; repaint(); return; }
      var pid = val('[data-cv-in="phaseTarget"]') || (S.rehab.phases[0] || {}).id;
      var ph = S.rehab.phases.filter(function (p) { return p.id === pid; })[0];
      if (!ph) return;
      ph.ex.push({
        id: uid('r'), name: name,
        sets: val('[data-cv-in="rhSets"]') || '3',
        reps: val('[data-cv-in="rhReps"]') || '12',
        rest: val('[data-cv-in="rhRest"]') || '—',
        load: val('[data-cv-in="rhLoad"]') || '—',
        rpe: '', tempo: '—'
      });
      S.msg = 'اتضاف «' + name + '» للمرحلة (معروض بس — مش محفوظ).';
      repaint();
    });

    /* --- علاج طبيعي --- */
    var addSession = q('[data-ch="phaddsession"]');
    if (addSession) addSession.addEventListener('click', function () {
      S.physio.sessions.unshift({ id: uid('ph'), date: '2026-12-08', note: 'جلسة جديدة — معروض بس.' });
      S.physio.done = Math.min(num(S.physio.total), num(S.physio.done) + 1);
      S.msg = 'اتسجلت جلسة (معروض بس — الحفظ لسه من الشاشة القديمة).';
      repaint();
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-cv-delph]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-cv-delph');
        S.physio.sessions = S.physio.sessions.filter(function (s) { return s.id !== id; });
        S.msg = 'اتشالت الجلسة (معروض بس — مش محفوظ).';
        repaint();
      });
    });

    var addHome = q('[data-ch="phaddhome"]');
    if (addHome) addHome.addEventListener('click', function () {
      var name = val('[data-cv-in="phName"]');
      if (!name) { S.msg = 'اكتب اسم التمرين الأول.'; repaint(); return; }
      S.physio.home.push({
        id: uid('h'), name: name,
        sets: val('[data-cv-in="phSets"]') || '3',
        reps: val('[data-cv-in="phReps"]') || '12',
        hold: val('[data-cv-in="phHold"]') || '0',
        times: val('[data-cv-in="phTimes"]') || '2',
        note: val('[data-cv-in="phNote"]')
      });
      S.msg = 'اتضاف تمرين البيت (معروض بس — مش محفوظ).';
      repaint();
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-cv-delhome]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-cv-delhome');
        S.physio.home = S.physio.home.filter(function (h) { return h.id !== id; });
        S.msg = 'اتشال تمرين البيت (معروض بس — مش محفوظ).';
        repaint();
      });
    });

    /* --- تغذية --- */
    var addFood = q('[data-ch="addfood"]');
    if (addFood) addFood.addEventListener('click', function () {
      var name = val('[data-cv-in="foodName"]');
      if (!name) { S.msg = 'اكتب اسم الصنف الأول.'; repaint(); return; }
      var mid = val('[data-cv-in="mealTarget"]') || (S.nutrition.meals[0] || {}).id;
      var meal = S.nutrition.meals.filter(function (m) { return m.id === mid; })[0];
      if (!meal) return;
      meal.items.push({ id: uid('i'), name: name, kcal: '—' });
      S.msg = 'اتضاف «' + name + '» للوجبة (معروض بس — مش محفوظ).';
      repaint();
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-cv-delfood]'), function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-cv-delfood').split('|');
        S.nutrition.meals.forEach(function (m) {
          if (m.id === parts[0]) m.items = m.items.filter(function (i) { return i.id !== parts[1]; });
        });
        S.msg = 'اتشال الصنف (معروض بس — مش محفوظ).';
        repaint();
      });
    });

    var addSupp = q('[data-ch="addsupp"]');
    if (addSupp) addSupp.addEventListener('click', function () {
      S.nutrition.supps.push({ id: uid('sp'), name: 'مكمل جديد (معروض بس — مش محفوظ)', dose: 'حسب المكتبة' });
      S.msg = 'اتضاف مكمل للخطة (معروض بس — مش محفوظ).';
      repaint();
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-cv-delsupp]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-cv-delsupp');
        S.nutrition.supps = S.nutrition.supps.filter(function (s) { return s.id !== id; });
        S.msg = 'اتشال المكمل (معروض بس — مش محفوظ).';
        repaint();
      });
    });

    ['foodlib', 'supplib'].forEach(function (k) {
      var b = q('[data-ch="' + k + '"]');
      if (b) b.addEventListener('click', function () {
        S.msg = k === 'foodlib' ? 'مكتبة الأغذية مش بتفتح من هنا — من الشاشة القديمة.' : 'مكتبة المكملات مش بتفتح من هنا — من الشاشة القديمة.';
        repaint();
      });
    });

    /* --- الحفظ --- */
    [['save-training', 'برنامج التمرين'], ['save-rehab', 'برنامج التأهيل'], ['save-physio', 'العلاج الطبيعي'], ['save-nutrition', 'برنامج التغذية'], ['save-consult', 'الملاحظات']].forEach(function (pair) {
      var b = q('[data-ch="' + pair[0] + '"]');
      if (b) b.addEventListener('click', function () {
        S.msg = 'مش متحفظ: ' + pair[1] + ' معروض للمعاينة بس — الحفظ لسه في الشاشة القديمة.';
        repaint();
      });
    });
  }

  /* ---------------- الستايل ---------------- */
  function css() {
    var old = document.getElementById('cv-css');
    if (old) old.remove();
    var st = document.createElement('style');
    st.id = 'cv-css';
    st.textContent = [
      '.cv{direction:rtl;padding:0 0 30px}',
      '.cv-head{padding:18px 18px 4px}',
      '.cv-toprow{display:flex;align-items:center;gap:10px}',
      '.cv-back{appearance:none;background:none;border:0;color:inherit;padding:2px;margin-inline-start:-4px;cursor:pointer;opacity:.72;display:inline-flex;align-items:center;flex:0 0 auto}',
      '.cv-toprow h1{margin:0;font-size:22px;font-weight:800;letter-spacing:-.4px;flex:1 1 auto;text-align:start}',
      '.cv-head p{margin:6px 0 0;font-size:12px;opacity:.62}',
      '.cv-sample{display:inline-block;padding:1px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-size:10.5px;opacity:.8}',
      '.cv-links{display:flex;flex-wrap:wrap;gap:6px;padding:12px 18px 0}',
      '.cv-link{appearance:none;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1);color:inherit;font:inherit;font-size:11.5px;padding:8px 11px;border-radius:999px;cursor:pointer}',
      '.cv-health{margin:12px 18px 0;padding:14px;border-radius:18px;background:rgba(60,232,132,.06);border:1px solid rgba(60,232,132,.22)}',
      '.cv-hhead{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.cv-pill{font-size:10.5px;padding:4px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.16)}',
      '.cv-pill.ok{background:rgba(60,232,132,.16);border-color:rgba(60,232,132,.45);color:#8df0b6}',
      '.cv-pill.warn{background:rgba(255,196,84,.14);border-color:rgba(255,196,84,.4);color:#ffd79a}',
      '.cv-hnames{display:flex;gap:6px;flex-wrap:wrap}',
      '.cv-hnames i{font-style:normal;font-size:11px;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.07)}',
      '.cv-gate{margin-top:10px;padding:11px 12px;border-radius:14px;background:rgba(255,196,84,.08);border:1px solid rgba(255,196,84,.28)}',
      '.cv-gate b{font-size:12.5px}',
      '.cv-gate p{margin:6px 0 9px;font-size:11.5px;line-height:1.7;opacity:.75}',
      '.cv-note{margin:10px 0 0;font-size:11.5px;line-height:1.7;opacity:.72}',
      '.cv-open{margin-top:10px;appearance:none;background:none;border:0;color:#8df0b6;font:inherit;font-size:11.5px;padding:0;cursor:pointer}',
      '.cv-basics{display:flex;flex-wrap:wrap;gap:6px;padding:12px 18px 0}',
      '.cv-basics span{font-size:11px;padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.05);opacity:.85}',
      '.cv-tabs{display:flex;flex-wrap:wrap;gap:6px;padding:14px 18px 4px}',
      
      '.cv-tab{appearance:none;background:transparent;border:1px solid rgba(255,255,255,.13);color:inherit;font:inherit;font-size:12px;padding:8px 13px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;gap:5px}',
      '.cv-tab.on{background:rgba(60,232,132,.16);border-color:rgba(60,232,132,.5);color:#8df0b6}',
      '.cv-tbadge{font-size:9.5px;min-width:15px;height:15px;border-radius:999px;background:rgba(255,96,110,.85);color:#fff;display:inline-flex;align-items:center;justify-content:center;padding:0 3px}',
      '.cv-panel{padding-top:6px}',
      '.cv-daybar{display:flex;align-items:center;gap:10px;margin:10px 18px 0;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08)}',
      '.cv-daybar b{font-size:13px;display:block}',
      '.cv-daybar span{font-size:11px;opacity:.55;display:block;margin-top:2px}',
      '.cv-daybar>div{flex:1 1 auto;min-width:0}',
      '.cv-mini{appearance:none;background:none;border:1px solid rgba(255,255,255,.16);color:inherit;font:inherit;font-size:11px;padding:7px 11px;border-radius:999px;cursor:pointer;flex:0 0 auto}',
      '.cv-box{margin:14px 18px 0;padding:14px 14px 12px;border-radius:18px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07)}',
      '.cv-box h3{margin:0 0 10px;font-size:13px;font-weight:700;opacity:.92}',
      '.cv-field{display:block;margin:0 0 10px}',
      '.cv-field>span{display:block;font-size:11px;opacity:.55;margin-bottom:5px}',
      '.cv-field input,.cv-field select,.cv-field textarea,.cv-area{direction:rtl;text-align:start;width:100%;box-sizing:border-box;background:rgba(255,255,255,.05);color:inherit;border:1px solid rgba(255,255,255,.13);border-radius:12px;padding:9px 11px;font:inherit;font-size:12.5px}',
      '.cv-field textarea,.cv-area{resize:none;line-height:1.7}',
      '.cv-two{display:flex;gap:8px}',
      '.cv-two>*{flex:1 1 0;min-width:0}',
      '.cv-four{display:flex;gap:8px;flex-wrap:wrap}',
      '.cv-four>*{flex:1 1 40%;min-width:0}',
      '.cv-hint{margin:0 0 8px;font-size:11px;line-height:1.7;opacity:.5}',
      '.cv-sec{margin:14px 18px 0;padding:12px 14px 6px;border-radius:18px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06)}',
      '.cv-sec h3{margin:0 0 4px;font-size:12.5px;font-weight:700;opacity:.9}',
      '.cv-tag{font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(60,232,132,.16);color:#8df0b6;font-weight:600}',
      '.cv-list{list-style:none;margin:0;padding:0}',
      '.cv-ex,.cv-row{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px solid rgba(255,255,255,.06)}',
      '.cv-ex:first-child,.cv-row:first-child{border-top:0}',
      '.cv-exname,.cv-rowname{font-size:12.5px;font-weight:600;flex:0 0 auto;max-width:46%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.cv-exmeta,.cv-rowmeta{font-size:10.5px;opacity:.5;flex:1 1 auto;text-align:end;line-height:1.6;word-break:break-word}',
      '.cv-exmeta b{display:block;font-weight:500}',
      '.cv-exmeta em{display:block;font-style:normal;opacity:.8}',
      '.cv-x{appearance:none;background:none;border:0;color:inherit;opacity:.35;padding:3px;cursor:pointer;display:inline-flex;flex:0 0 auto}',
      '.cv-empty{list-style:none;padding:12px 0;text-align:center;font-size:11.5px;opacity:.45}',
      '.cv-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}',
      '.cv-btn{appearance:none;background:rgba(60,232,132,.16);border:1px solid rgba(60,232,132,.45);color:#8df0b6;font:inherit;font-weight:700;font-size:12px;padding:10px 13px;border-radius:12px;cursor:pointer;flex:1 1 auto}',
      '.cv-btn.ghost{background:none;border-color:rgba(255,255,255,.16);color:inherit;font-weight:600}',
      '.cv-save{display:block;width:calc(100% - 36px);margin:16px 18px 0;appearance:none;background:#3ce884;border:1px solid #3ce884;color:#06210f;font:inherit;font-weight:800;font-size:13px;padding:13px;border-radius:14px;cursor:pointer}',
      '.cv-prog{margin-top:6px}',
      '.cv-progbar{height:6px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}',
      '.cv-progbar i{display:block;height:100%;background:#3ce884}',
      '.cv-prog span{display:block;margin-top:6px;font-size:10.5px;opacity:.55}',
      '.cv-inj{list-style:none;padding:12px 0;border-top:1px solid rgba(255,255,255,.06)}',
      '.cv-inj:first-child{border-top:0}',
      '.cv-injhead{display:flex;align-items:center;gap:8px;justify-content:space-between}',
      '.cv-injhead b{font-size:13px}',
      '.cv-inj p{margin:6px 0 4px;font-size:12px;line-height:1.7;opacity:.78}',
      '.cv-inj i{font-style:normal;font-size:10.5px;opacity:.4}',
      '.cv-msg{margin:14px 18px 0;font-size:12px;opacity:.75;min-height:16px}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  R['coach-program-edit'] = {
    nav: '', ar: 'برنامج العميل', en: 'Client program', cta: false,
    render: function () { css(); return view(); },
    onMount: function (root) {
      css(); wire(root);
      var D = window.AdamCoach && window.AdamCoach.data;
      if (!D) return;
      var pick = (window.ADAMV6_PICK && window.ADAMV6_PICK.client) || '';
      var list = (typeof D.clients === 'function') ? (D.clients() || []) : [];
      var c = null;
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].email) === String(pick)) { c = list[i]; break; }
      }
      if (!c && list.length) c = list[0];
      if (!c) return;
      S.client = { name: String(c.name || c.email || ''), sport: String(c.sport || ''), program: '' };
      if (!root || !root.isConnected) return;
      root.innerHTML = view();
      wire(root);
    }
  };
  window.AdamV6Coach = { open: function () { go('coach-program-edit'); } };

  /* ================= B10: برنامج العميل — بيانات حقيقية =================
     إضافة: مفيش سطر من الشاشة اتغيّر. الشاشة هي اللي بترسم، وإحنا بنملّي
     حالتها من مستندات العميل الحقيقية قبل الرسم. أي حاجة ملهاش مصدر بتتفرّغ
     بدل ما تفضل عيّنة مخترعة.
  */
  (function () {
    var X = window.AdamV6CoachExtras, sc = R['coach-program-edit'];
    if (!X || !X.wrap || !sc) return;
    var SEC_AR = { warmup: 'إحماء', main: 'أساسي', cardio: 'كارديو', mobility: 'حركة', flexibility: 'مرونة' };
    function nameOf(x) {
      if (!x) return '';
      if (x.name && typeof x.name === 'object') return String(x.name.ar || x.name.en || '');
      return String(x.name || x.en || '');
    }
    function fillTraining(week) {
      var idx = 0;
      try { idx = new Date().getDay(); } catch (e) { idx = 0; }
      var day = (week && week[idx]) || null;
      var sections = [];
      if (day && !day.rest && day.sections) {
        Object.keys(SEC_AR).forEach(function (k) {
          var arr = Array.isArray(day.sections[k]) ? day.sections[k] : [];
          if (!arr.length) return;
          sections.push({
            id: 's_' + k, name: SEC_AR[k],
            ex: arr.map(function (x, i) {
              return {
                id: 'x_' + k + '_' + i,
                name: nameOf(x),
                sets: (x && x.sets != null) ? String(x.sets) : '',
                reps: (x && x.reps != null) ? String(x.reps) : ((x && x.time != null) ? String(x.time) : ''),
                rest: (x && x.rest != null) ? String(x.rest) : '',
                load: (x && x.load != null) ? String(x.load) : '',
                rpe: (x && x.rpe != null) ? String(x.rpe) : '',
                tempo: (x && x.tempo != null) ? String(x.tempo) : ''
              };
            })
          });
        });
      }
      S.training.day = day ? String(day.title || '') : '';
      S.training.title = day ? String(day.title || '') : '';
      S.training.rest = !!(day && day.rest);
      S.training.playlist = '';
      S.training.sections = sections;
    }
    function fillPhysio(p) {
      p = p || {};
      S.physio.diagnosis = String(p.diagnosis || '');
      S.physio.goals = String(p.goals || '');
      S.physio.total = Number(p.totalSessions || 0);
      S.physio.perWeek = Number(p.perWeek || 0);
      S.physio.done = Array.isArray(p.sessions) ? p.sessions.length : 0;
      S.physio.sessions = (Array.isArray(p.sessions) ? p.sessions : []).map(function (x, i) {
        return { id: 'ph' + i, date: String((x && x.date) || ''), note: String((x && (x.note || x.notes)) || '') };
      });
      S.physio.home = (Array.isArray(p.homeEx) ? p.homeEx : []).map(function (x, i) {
        return {
          id: 'h' + i, name: nameOf(x),
          sets: String((x && x.sets) || ''), reps: String((x && x.reps) || ''),
          hold: String((x && x.hold) || ''), times: String((x && x.times) || ''),
          note: String((x && x.note) || '')
        };
      });
    }
    /* التأهيل: نفس مستند rehab اللي الشاشة القديمة بتقراه
       ({injury, bodyPart, about, currentPhase, phases:[{name, goal, criteria, exercises}]}) */
    function fillRehab(r) {
      r = r || {};
      var phases = Array.isArray(r.phases) ? r.phases : [];
      S.rehab = {
        injury: String(r.injury || ''),
        about: String(r.about || ''),
        phase: (typeof r.currentPhase === 'number') ? ('المرحلة ' + (r.currentPhase + 1)) : '',
        phases: phases.map(function (ph, i) {
          ph = ph || {};
          return {
            id: 'p' + i,
            name: String(ph.name || ('المرحلة ' + (i + 1))),
            ex: (Array.isArray(ph.exercises) ? ph.exercises : []).map(function (x, j) {
              return {
                id: 'r' + i + '_' + j, name: nameOf(x),
                sets: (x && x.sets != null) ? String(x.sets) : '',
                reps: (x && x.reps != null) ? String(x.reps) : '',
                rest: (x && x.rest != null) ? String(x.rest) : '',
                load: (x && x.load != null) ? String(x.load) : '',
                rpe: (x && x.rpe != null) ? String(x.rpe) : '',
                tempo: (x && x.tempo != null) ? String(x.tempo) : ''
              };
            })
          };
        })
      };
    }

    /* التغذية: نفس مستند nutrition ({targets, week:[7×{meals:{breakfast,lunch,dinner,snack}}], supplements}) */
    var MEALS = [['breakfast', 'الفطار'], ['lunch', 'الغدا'], ['dinner', 'العشا'], ['snack', 'سناك']];
    function fillNutr(n) {
      n = n || {};
      var t = n.targets || {};
      var week = Array.isArray(n.week) ? n.week : [];
      var idx = 0;
      try { idx = new Date().getDay(); } catch (e) { idx = 0; }
      var day = (week.length === 7 && week[idx]) ? week[idx] : (week[0] || null);
      var meals = [];
      MEALS.forEach(function (m, mi) {
        var list = (day && day.meals && Array.isArray(day.meals[m[0]])) ? day.meals[m[0]] : [];
        if (!list.length) return;
        meals.push({
          id: 'm' + mi, name: m[1],
          items: list.map(function (it, ii) {
            it = it || {};
            var kcal = (it.kcal != null) ? it.kcal
              : ((it.c100 != null && it.grams != null) ? Math.round((Number(it.c100) * Number(it.grams)) / 100) : '');
            return {
              id: 'i' + mi + '_' + ii,
              name: String(it.name || it.foodId || ''),
              kcal: (kcal === '' || kcal == null) ? '' : String(kcal)
            };
          })
        });
      });
      S.nutrition = {
        targets: {
          kcal: (t.kcal != null ? String(t.kcal) : ''),
          protein: (t.protein != null ? String(t.protein) : ''),
          carbs: (t.carbs != null ? String(t.carbs) : ''),
          fat: (t.fat != null ? String(t.fat) : ''),
          water: (t.water != null ? String(t.water) : '')
        },
        meals: meals,
        supps: (Array.isArray(n.supplements) ? n.supplements : []).map(function (x, i) {
          x = x || {};
          return { id: 'sp' + i, name: String(x.name || x.supId || ''), dose: String(x.dose || '') };
        })
      };
    }

    X.wrap(sc, 'coach-program', function () {
      var d = (window.AdamCoach && window.AdamCoach.data) || null;
      var em = X.selected();
      if (!d || typeof d.loadProgram !== 'function') return Promise.reject(new Error('no-bridge'));
      return Promise.resolve(d.loadProgram(em)).then(function (prog) {
        var week = (prog && prog.workouts && Array.isArray(prog.workouts.week)) ? prog.workouts.week : null;
        try { window.ADAMV6_PICK = Object.assign({}, window.ADAMV6_PICK || {}, { client: em }); } catch (e) {}
        fillTraining(week);
        fillPhysio(prog && prog.physio);
        fillRehab(prog && prog.rehab);
        fillNutr(prog && prog.nutrition);
        /* الإصابات والاستشارات: الشاشة القديمة بتقرا مستندات injuryReports
           وconsultRequests من غير خريطة حقول، فمفيش شكل مؤكد أبنيه عليه —
           بنفرّغهم بدل ما نعرض أسماء مخترعة. */
        S.injuries = [];
        S.consult = { notes: '', requests: [] };
        S.basics = [];
        S.health = { names: [], cleared: false, until: '', note: '', gate: true };
      });
    });
  })();
})();
