/* ============================================================
   ADAM v6 — قطع لوحة المدرب الناقصة (نسخة تجريبية)
   ------------------------------------------------------------
   أربع شاشات جديدة بلغة v6، وكل حقل من الشاشات القديمة محفوظ:
   1) physio-history  «سجل التقييمات» — تقييمات العلاج الطبيعي بالتاريخ
      (الألم الحالي/الأسوأ، المنطقة، مدى الحركة، القوة، الاختبارات، الوظيفي)
      + تقييم جديد بنفس الحقول.
   2) modality-library «مكتبة الوسائل» — الأجهزة/الوسائل والبروتوكولات
      (عدد الجلسات والتكرار) وإضافة وسيلة لخطة العميل.
   3) rehab-upload   «صور التأهيل» — رفع صورة من الكاميرا أو المعرض،
      مع وصف وتاريخ وربط بتمرين، ومعاينة وحذف.
   4) week-dial      «قرص الأسبوع» — دايرة ٧ أيام بعدد تمارين كل يوم،
      فتح يوم، وحفظ اليوم كقالب باسم.
   كل الأرقام والأسماء بتيجي من بيانات التطبيق وقت الفتح، مفيش عيّنة مخترعة.
   الأرقام لاتينية وأسماء الشهور عربية (مثال: 7 ديسمبر 2026).
   ============================================================ */
(function () {
  'use strict';
  var R = window.ADAMV6_SCREENS || (window.ADAMV6_SCREENS = {});
  var CHEV = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>';

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function go(k) {
    try { if (window.AdamV6Router && window.AdamV6Router.open(k)) return; } catch (e) {}
    try { if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go(k); } catch (e2) {}
  }
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function dText(iso) {
    if (!iso) return '';
    var p = String(iso).split('-');
    if (p.length !== 3) return iso;
    return Number(p[2]) + ' ' + (MONTHS[Number(p[1]) - 1] || '') + ' ' + p[0];
  }
  function css(id, lines) {
    var old = document.getElementById(id);
    if (old) old.remove();
    var st = document.createElement('style');
    st.id = id;
    st.textContent = lines.join('');
    (document.head || document.documentElement).appendChild(st);
  }
  var BASE = [
    '.cx{direction:rtl;padding:0 0 92px}',
    '.cx-top{padding:18px 18px 8px}',
    '.cx-toprow{display:flex;align-items:center;gap:10px}',
    '.cx-toprow h1{margin:0;font-size:24px;font-weight:800;letter-spacing:-.4px;flex:1 1 auto;text-align:start}',
    '.cx-top p{margin:6px 0 0;font-size:12px;opacity:.62}',
    '.cx-sample{display:inline-block;padding:1px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-size:10.5px;opacity:.8}',
    '.cx-back{appearance:none;background:none;border:0;color:inherit;padding:2px;margin-inline-start:-4px;cursor:pointer;opacity:.72;display:inline-flex;align-items:center;flex:0 0 auto}',
    '.cx-sec{padding:6px 18px 4px}',
    '.cx-sec h2{margin:0 0 8px;font-size:13px;font-weight:700;opacity:.75}',
    '.cx-card{padding:14px 16px;border-radius:16px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);margin:0 18px 10px}',
    '.cx-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:13px}',
    '.cx-row:last-child{border-bottom:0}',
    '.cx-row b{font-weight:700}',
    '.cx-row span{opacity:.66;font-size:12px}',
    '.cx-pill{display:inline-block;font-size:10.5px;padding:3px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.16);white-space:nowrap}',
    '.cx-pill.ok{background:rgba(60,232,132,.16);border-color:rgba(60,232,132,.45);color:#8df0b6}',
    '.cx-pill.bad{background:rgba(255,96,110,.14);border-color:rgba(255,96,110,.4);color:#ffb3ba}',
    '.cx-btn{appearance:none;font:inherit;font-size:13px;font-weight:700;padding:11px 16px;border-radius:12px;border:1px solid rgba(60,232,132,.5);background:rgba(60,232,132,.16);color:#8df0b6;cursor:pointer}',
    '.cx-btn.ghost{border-color:rgba(255,255,255,.14);background:transparent;color:inherit;font-weight:600;opacity:.85}',
    '.cx-in{width:100%;box-sizing:border-box;font:inherit;font-size:13px;padding:10px 12px;border-radius:11px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:inherit}',
    '.cx-in:focus{outline:2px solid rgba(60,232,132,.4);outline-offset:1px}',
    '.cx-lab{display:block;font-size:11.5px;opacity:.6;margin:10px 0 5px}',
    '.cx-msg{margin:12px 18px 0;font-size:12px;opacity:.8;min-height:16px}',
    '.cx-empty{padding:24px 18px;text-align:center;font-size:13px;opacity:.6}'
  ].join('');

  /* ================= ١) سجل التقييمات ================= */
  var PH_ROM = ['الكتف — ثني', 'الكتف — تبعيد', 'الكوع — ثني', 'الحوض — ثني', 'الركبة — ثني', 'الكاحل، ثني إلى أعلى'];
  var PH_TESTS = ['Lachman', 'McMurray', 'Neer', 'SLR', 'Thompson', 'Phalen'];
  /* تقييمات العلاج الطبيعي بتيجي من مستند rehab بتاع العميل — مفيش تقييمات مخترعة */
  var A0 = [];
  /* مريض/تشخيص/أهداف بيتحطوا من بيانات حقيقية — مفيش حالة تأهيل مخترعة */
  var PH = { client: '', diagnosis: '', goals: '', totalSessions: 0, perWeek: 0, rows: [], mode: 'list', draft: null, msg: '' };

  function romText(a) {
    if (!a.rom || !a.rom.length) return '';
    return a.rom.map(function (r) { return r.mv + (r.side ? ' (' + (r.side === 'R' ? 'يمين' : 'شمال') + ')' : '') + ': ' + r.deg + '°'; }).join(' · ');
  }
  function strText(a) {
    if (!a.strength || !a.strength.length) return '';
    return a.strength.map(function (r) { return r.muscle + ' ' + r.grade + '/5'; }).join(' · ');
  }
  function tstText(a) {
    if (!a.tests || !a.tests.length) return '';
    return a.tests.map(function (r) { return r.name + ': ' + (r.result === 'pos' ? 'موجب' : 'سالب'); }).join(' · ');
  }
  function aCard(a) {
    return '<li class="cx-card ph-a">' +
      '<div class="ph-ahead"><b>' + dText(a.date) + '</b>' +
        '<span class="cx-pill ' + (a.painNow >= 6 ? 'bad' : 'ok') + '">ألم ' + a.painNow + '/10</span></div>' +
      '<p class="ph-sub">' + esc(a.area) + ' · الأسوأ ' + a.painWorst + '/10</p>' +
      (romText(a) ? '<p class="ph-line"><span>مدى الحركة</span>' + esc(romText(a)) + '</p>' : '') +
      (strText(a) ? '<p class="ph-line"><span>القوة</span>' + esc(strText(a)) + '</p>' : '') +
      (tstText(a) ? '<p class="ph-line"><span>اختبارات</span>' + esc(tstText(a)) + '</p>' : '') +
      (a.functional ? '<p class="ph-func">' + esc(a.functional) + '</p>' : '') +
    '</li>';
  }
  function phForm() {
    var d = PH.draft;
    var romOpts = PH_ROM.map(function (m) { return '<option' + (d.rom[0].mv === m ? ' selected' : '') + '>' + m + '</option>'; }).join('');
    var tstOpts = ['<option value="">— اختبار —</option>'].concat(PH_TESTS.map(function (m) { return '<option' + (d.tests[0].name === m ? ' selected' : '') + '>' + m + '</option>'; })).join('');
    return '<div class="cx-card ph-form">' +
      '<label class="cx-lab">تاريخ التقييم</label>' +
      '<button type="button" class="cx-in cx-date" data-ph="dateBtn"><span>' + dText(d.date) + '</span><span class="cx-dchev">' + CHEV + '</span></button>' +
      '<label class="cx-lab">المنطقة</label><input class="cx-in" data-ph="area" value="' + esc(d.area) + '" placeholder="مثال: الركبة اليمين">' +
      '<div class="ph-two">' +
        '<div><label class="cx-lab">الألم الحالي <span dir="ltr">(0-10)</span></label><input class="cx-in" type="number" min="0" max="10" data-ph="painNow" value="' + d.painNow + '"></div>' +
        '<div><label class="cx-lab">أسوأ ألم <span dir="ltr">(0-10)</span></label><input class="cx-in" type="number" min="0" max="10" data-ph="painWorst" value="' + d.painWorst + '"></div>' +
      '</div>' +
      '<label class="cx-lab">مدى الحركة</label>' +
      '<div class="ph-two"><select class="cx-in" data-ph="romMv">' + romOpts + '</select>' +
        '<input class="cx-in" type="number" data-ph="romDeg" value="' + d.rom[0].deg + '" placeholder="درجة"></div>' +
      '<label class="cx-lab">القوة <span dir="ltr">(0-5)</span></label>' +
      '<div class="ph-two"><input class="cx-in" data-ph="muscle" value="' + esc(d.strength[0].muscle) + '" placeholder="العضلة">' +
        '<input class="cx-in" type="number" min="0" max="5" data-ph="grade" value="' + esc(d.strength[0].grade) + '"></div>' +
      '<label class="cx-lab">اختبار خاص</label>' +
      '<div class="ph-two"><select class="cx-in" data-ph="tstName">' + tstOpts + '</select>' +
        '<select class="cx-in" data-ph="tstRes"><option value="">—</option><option value="pos"' + (d.tests[0].result === 'pos' ? ' selected' : '') + '>موجب</option><option value="neg"' + (d.tests[0].result === 'neg' ? ' selected' : '') + '>سالب</option></select></div>' +
      '<label class="cx-lab">الوظيفي</label><textarea class="cx-in" rows="3" data-ph="functional" placeholder="بيعمل إيه وصعب عليه إيه">' + esc(d.functional) + '</textarea>' +
      '<div class="ph-actions"><button type="button" class="cx-btn" data-ph="save">احفظ التقييم</button>' +
        '<button type="button" class="cx-btn ghost" data-ph="cancel">إلغاء</button></div>' +
    '</div>';
  }
  function phView() {
    var body;
    if (PH.mode === 'new') body = phForm();
    else if (!PH.rows.length) body = '<p class="cx-empty">مفيش تقييمات مسجّلة للعميل ده.</p>';
    else body = '<ul class="ph-list">' + PH.rows.map(aCard).join('') + '</ul>';
    return '<div class="v6-body cx ph">' +
      '<div class="cx-top"><div class="cx-toprow">' +
        '<button type="button" class="cx-back" data-ph="back" aria-label="رجوع">' + CHEV + '</button>' +
        '<h1>سجل التقييمات</h1></div>' +
        '<p>' + esc(PH.client) + ' · ' + esc(PH.diagnosis) + '</p>' +
      '</div>' +
      '<div class="cx-card ph-sum">' +
        '<div class="cx-row"><span>الجلسات المخططة</span><b>' + PH.totalSessions + ' جلسة · ' + PH.perWeek + ' في الأسبوع</b></div>' +
        '<div class="cx-row"><span>عدد التقييمات</span><b>' + PH.rows.length + '</b></div>' +
        '<div class="cx-row"><span>الأهداف</span><b class="ph-goals">' + esc(PH.goals) + '</b></div>' +
      '</div>' +
      (PH.mode === 'list' ? '<div class="ph-new"><button type="button" class="cx-btn" data-ph="new">+ تقييم جديد</button></div>' : '') +
      body +
      '<p class="cx-msg">' + esc(PH.msg) + '</p></div>';
  }
  function phWire(root) {
    function repaint() { root.innerHTML = phView(); phWire(root); }
    var b = root.querySelector('[data-ph="back"]');
    if (b) b.addEventListener('click', function () { if (PH.mode === 'new') { PH.mode = 'list'; PH.msg = ''; repaint(); } else go('coach-clients'); });
    var nb = root.querySelector('[data-ph="new"]');
    if (nb) nb.addEventListener('click', function () {
      PH.draft = { date: '2026-12-08', area: '', painNow: 0, painWorst: 0, rom: [{ mv: PH_ROM[0], side: 'R', deg: '' }], strength: [{ muscle: '', side: 'R', grade: '' }], tests: [{ name: '', side: 'R', result: '' }], functional: '' };
      PH.mode = 'new'; repaint();
    });
    var cn = root.querySelector('[data-ph="cancel"]');
    if (cn) cn.addEventListener('click', function () { PH.mode = 'list'; PH.msg = ''; repaint(); });
    function captureDraft() {
      if (!PH.draft) return;
      var q = function (k) { var e = root.querySelector('[data-ph="' + k + '"]'); return e ? e.value : ''; };
      PH.draft.area = q('area');
      PH.draft.painNow = q('painNow') === '' ? 0 : Number(q('painNow'));
      PH.draft.painWorst = q('painWorst') === '' ? 0 : Number(q('painWorst'));
      PH.draft.rom[0].mv = q('romMv');
      PH.draft.rom[0].deg = q('romDeg');
      PH.draft.strength[0].muscle = q('muscle');
      PH.draft.strength[0].grade = q('grade');
      PH.draft.tests[0].name = q('tstName');
      PH.draft.tests[0].result = q('tstRes');
      PH.draft.functional = q('functional');
    }
    var db = root.querySelector('[data-ph="dateBtn"]');
    if (db) db.addEventListener('click', function () {
      captureDraft();
      dpOpen(PH.draft.date, function (iso) { captureDraft(); PH.draft.date = iso; PH.mode = 'new'; PH.msg = ''; repaint(); });
    });
    var sv = root.querySelector('[data-ph="save"]');
    if (sv) sv.addEventListener('click', function () {
      var q = function (k) { var e = root.querySelector('[data-ph="' + k + '"]'); return e ? e.value : ''; };
      var row = {
        id: 'a' + (PH.rows.length + 1), date: (PH.draft && PH.draft.date) || '', area: q('area') || 'غير محدد',
        painNow: Number(q('painNow')) || 0, painWorst: Number(q('painWorst')) || 0,
        rom: q('romDeg') === '' ? [] : [{ mv: q('romMv'), side: 'R', deg: Number(q('romDeg')) }],
        strength: q('muscle') ? [{ muscle: q('muscle'), side: 'R', grade: q('grade') }] : [],
        tests: q('tstName') ? [{ name: q('tstName'), side: 'R', result: q('tstRes') }] : [],
        functional: q('functional')
      };
      PH.rows.unshift(row); PH.mode = 'list';
      PH.msg = 'مش متحفظ: التقييم بتاريخ ' + dText(row.date) + ' معروض للمعاينة بس — الحفظ لسه في الشاشة القديمة.';
      repaint();
    });
  }
  R['physio-history'] = {
    nav: '', ar: 'سجل التقييمات', en: 'Assessment history', cta: false,
    render: function () { css('cx-css', [BASE]); css('cx-dp-css', [DP_CSS]); css('cx-ph-css', ['.ph-list{list-style:none;margin:0;padding:0}',
      '.ph-ahead{display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.ph-ahead b{font-size:14.5px}', '.ph-sub{margin:6px 0 0;font-size:12px;opacity:.66}',
      '.ph-line{margin:7px 0 0;font-size:12px;opacity:.78;line-height:1.6}',
      '.ph-line span{display:inline-block;min-width:64px;opacity:.5;font-size:11px}',
      '.ph-func{margin:9px 0 0;font-size:12px;line-height:1.75;opacity:.6;border-inline-start:2px solid rgba(60,232,132,.4);padding-inline-start:9px}',
      '.ph-new{padding:0 18px 12px}', '.ph-two{display:flex;gap:8px}', '.ph-two>*{flex:1 1 0;min-width:0}',
      '.ph-actions{display:flex;gap:8px;margin-top:14px}', '.ph-goals{font-size:12px;max-width:62%;text-align:end}',
      '.ph-sum .cx-row b{font-weight:700}']); return phView(); },
    onMount: function (root) { phWire(root); }
  };

  /* ================= ٢) مكتبة الوسائل ================= */
  var MODS = [
    { id: 'tens', ar: 'تنبيه كهربي (TENS)', en: 'TENS', cat: 'كهربي' },
    { id: 'us', ar: 'موجات فوق صوتية', en: 'Ultrasound', cat: 'كهربي' },
    { id: 'laser', ar: 'ليزر منخفض الشدة', en: 'Low-level laser', cat: 'ضوئي' },
    { id: 'shock', ar: 'موجات تصادمية', en: 'Shockwave', cat: 'ميكانيكي' },
    { id: 'ice', ar: 'كمادات باردة', en: 'Cold pack', cat: 'حرارة' },
    { id: 'heat', ar: 'كمادات ساخنة', en: 'Hot pack', cat: 'حرارة' },
    { id: 'traction', ar: 'شد فقري', en: 'Traction', cat: 'ميكانيكي' },
    { id: 'cupping', ar: 'أكواب هوائية', en: 'Cupping', cat: 'يدوي' }
  ];
  var PROTOS = [
    { id: 'p1', modality: 'tens', ar: 'TENS تقليدي — ألم حاد', en: 'Conventional TENS — acute', sessions: 10, frequency: 'مرة يوميًا' },
    { id: 'p2', modality: 'tens', ar: 'TENS — ألم مزمن', en: 'TENS — chronic', sessions: 20, frequency: '5 مرات أسبوعيًا' },
    { id: 'p3', modality: 'us', ar: 'ألتراساوند مستمر 1 واط/سم²', en: 'Continuous US 1 W/cm²', sessions: 12, frequency: '3 مرات أسبوعيًا' },
    { id: 'p4', modality: 'laser', ar: 'ليزر 8 جول/سم²', en: 'Laser 8 J/cm²', sessions: 9, frequency: '3 مرات أسبوعيًا' },
    { id: 'p5', modality: 'shock', ar: 'موجات تصادمية 2000 نبضة', en: 'Shockwave 2000 pulses', sessions: 4, frequency: 'مرة أسبوعيًا' },
    { id: 'p6', modality: 'ice', ar: 'تبريد 15 دقيقة', en: 'Cold 15 min', sessions: 0, frequency: 'بعد كل جلسة' },
    { id: 'p7', modality: 'heat', ar: 'تسخين 20 دقيقة', en: 'Heat 20 min', sessions: 0, frequency: 'قبل التمرين' },
    { id: 'p8', modality: 'traction', ar: 'شد فقري 15 دقيقة', en: 'Lumbar traction 15 min', sessions: 15, frequency: '3 مرات أسبوعيًا' },
    { id: 'p9', modality: 'cupping', ar: 'أكواب ثابتة 10 دقايق', en: 'Static cupping 10 min', sessions: 6, frequency: 'مرتين أسبوعيًا' }
  ];
  var ML = { q: '', open: 'tens', added: [], msg: '' };

  function modName(id) { var m = MODS.filter(function (x) { return x.id === id; })[0]; return m ? m.ar : id; }
  function mlView() {
    var q = ML.q.trim();
    var mods = MODS.filter(function (m) {
      if (!q) return true;
      if ((m.ar + ' ' + m.en + ' ' + m.cat).toLowerCase().indexOf(q.toLowerCase()) !== -1) return true;
      return PROTOS.some(function (p) { return p.modality === m.id && (p.ar + ' ' + p.en).toLowerCase().indexOf(q.toLowerCase()) !== -1; });
    });
    var list = mods.map(function (m) {
      var ps = PROTOS.filter(function (p) { return p.modality === m.id; });
      var open = ML.open === m.id;
      var prows = open ? ps.map(function (p) {
        var on = ML.added.indexOf(p.id) !== -1;
        return '<div class="ml-proto"><div class="ml-ptop"><b>' + esc(p.ar) + '</b>' +
          '<button type="button" class="ml-add' + (on ? ' on' : '') + '" data-ml-add="' + p.id + '">' + (on ? 'مضاف ✓' : '+ للخطة') + '</button></div>' +
          '<p class="ml-pmeta">' + p.sessions + ' جلسة · ' + esc(p.frequency) + '</p></div>';
      }).join('') : '';
      return '<li class="cx-card ml-mod' + (open ? ' open' : '') + '">' +
        '<button type="button" class="ml-mhead" data-ml-open="' + m.id + '">' +
          '<span class="ml-mname">' + esc(m.ar) + '</span>' +
          '<span class="cx-pill">' + esc(m.cat) + '</span>' +
          '<span class="ml-count">' + ps.length + '</span>' +
        '</button>' + prows + '</li>';
    }).join('');
    return '<div class="v6-body cx ml">' +
      '<div class="cx-top"><div class="cx-toprow">' +
        '<button type="button" class="cx-back" data-ml="back" aria-label="رجوع">' + CHEV + '</button>' +
        '<h1>مكتبة الوسائل</h1></div>' +
        '<p>الأجهزة والبروتوكولات</p></div>' +
      '<div class="ml-search"><input class="cx-in" data-ml="q" value="' + esc(ML.q) + '" placeholder="دوّر على وسيلة أو بروتوكول"></div>' +
      '<div class="ml-bar"><span><b>' + mods.length + '</b> وسيلة</span><span><b>' + ML.added.length + '</b> في خطة العميل</span></div>' +
      '<ul class="ml-list">' + (list || '<li class="cx-empty">مفيش نتايج للبحث ده.</li>') + '</ul>' +
      '<p class="cx-msg">' + esc(ML.msg) + '</p></div>';
  }
  function mlWire(root) {
    function repaint() { root.innerHTML = mlView(); mlWire(root); }
    var b = root.querySelector('[data-ml="back"]');
    if (b) b.addEventListener('click', function () { go('coach-program-edit'); });
    var q = root.querySelector('[data-ml="q"]');
    if (q) q.addEventListener('input', function () {
      ML.q = q.value;
      var list = root.querySelector('.ml-list');
      var tmp = document.createElement('div'); tmp.innerHTML = mlView();
      list.innerHTML = tmp.querySelector('.ml-list').innerHTML;
      mlWire(root);
      var nq = root.querySelector('[data-ml="q"]'); if (nq) nq.focus();
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-ml-open]'), function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-ml-open');
        ML.open = (ML.open === id) ? '' : id; repaint();
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-ml-add]'), function (el) {
      el.addEventListener('click', function () {
        var id = el.getAttribute('data-ml-add');
        var i = ML.added.indexOf(id);
        if (i === -1) { ML.added.push(id); ML.msg = 'مش متحفظ: «' + modName(PROTOS.filter(function (p) { return p.id === id; })[0].modality) + '» معروض في خطة العميل للمعاينة بس.'; }
        else { ML.added.splice(i, 1); ML.msg = 'مش متحفظ: الشيل من الخطة معروض للمعاينة بس.'; }
        repaint();
      });
    });
  }
  R['modality-library'] = {
    nav: '', ar: 'مكتبة الوسائل', en: 'Modality library', cta: false,
    render: function () { css('cx-css', [BASE]); css('cx-ml-css', [
      '.ml-search{padding:2px 18px 8px}', '.ml-bar{display:flex;gap:16px;padding:0 18px 10px;font-size:11.5px;opacity:.62}',
      '.ml-bar b{opacity:1;font-weight:800;color:#3ce884}',
      '.ml-list{list-style:none;margin:0;padding:0}',
      '.ml-mhead{appearance:none;width:100%;box-sizing:border-box;display:flex;align-items:center;gap:9px;background:none;border:0;color:inherit;font:inherit;padding:0;cursor:pointer;text-align:start}',
      '.ml-mname{flex:1 1 auto;font-size:14px;font-weight:700}',
      '.ml-count{font-size:11px;opacity:.5;min-width:16px;text-align:end}',
      '.ml-proto{margin-top:11px;padding-top:11px;border-top:1px solid rgba(255,255,255,.07)}',
      '.ml-ptop{display:flex;align-items:center;gap:10px}', '.ml-ptop b{flex:1 1 auto;font-size:12.5px;font-weight:600}',
      '.ml-add{appearance:none;font:inherit;font-size:11px;padding:6px 11px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:transparent;color:inherit;cursor:pointer;white-space:nowrap}',
      '.ml-add.on{border-color:rgba(60,232,132,.5);background:rgba(60,232,132,.16);color:#8df0b6;font-weight:700}',
      '.ml-pmeta{margin:5px 0 0;font-size:11.5px;opacity:.55}']); return mlView(); },
    onMount: function (root) { mlWire(root); }
  };

  /* ================= ٣) صور التأهيل ================= */
  var EXES = ['قرفصاء بوزن الجسم', 'رفع الساق مستقيمة', 'ضغط الركبة على الكرة', 'توازن على رجل واحدة', 'خطوة على صندوق'];
  var UP = { client: '', rows: [], caption: '', date: '', ex: '', msg: '', err: '' };

  function upCard(p, i) {
    return '<li class="cx-card up-item">' +
      '<div class="up-thumb"><img src="' + p.src + '" alt="' + esc(p.caption || 'صورة تأهيل') + '"></div>' +
      '<div class="up-meta"><b>' + esc(p.caption || 'بدون وصف') + '</b>' +
        '<p>' + dText(p.date) + (p.ex ? ' · ' + esc(p.ex) : '') + '</p></div>' +
      '<button type="button" class="up-del" data-up-del="' + i + '" aria-label="حذف الصورة">×</button>' +
    '</li>';
  }
  function upView() {
    var list = UP.rows.length ? '<ul class="up-list">' + UP.rows.map(upCard).join('') + '</ul>'
      : '<p class="cx-empty">مفيش صور مرفوعة للعميل ده. ابدأ برفع صورة من الكاميرا أو من المعرض.</p>';
    var exOpts = ['<option value="">— اربطها بتمرين (اختياري) —</option>'].concat(EXES.map(function (e) {
      return '<option' + (UP.ex === e ? ' selected' : '') + '>' + e + '</option>';
    })).join('');
    return '<div class="v6-body cx up">' +
      '<div class="cx-top"><div class="cx-toprow">' +
        '<button type="button" class="cx-back" data-up="back" aria-label="رجوع">' + CHEV + '</button>' +
        '<h1>صور التأهيل</h1></div>' +
        '<p>' + esc(UP.client) + '</p></div>' +
      '<div class="cx-card up-form">' +
        '<label class="up-drop" for="up-file"><span class="up-plus">+</span><span>ارفع صورة من الكاميرا أو المعرض</span>' +
          '<input id="up-file" type="file" accept="image/*" data-up="file" hidden></label>' +
        '<label class="cx-lab">وصف الصورة</label>' +
        '<input class="cx-in" data-up="caption" value="' + esc(UP.caption) + '" placeholder="مثال: تورم بعد الجلسة — أسبوع 3">' +
        '<label class="cx-lab">التاريخ</label>' +
        '<button type="button" class="cx-in cx-date" data-up="dateBtn"><span>' + dText(UP.date) + '</span><span class="cx-dchev">' + CHEV + '</span></button>' +
        '<label class="cx-lab">التمرين المرتبط</label>' +
        '<select class="cx-in" data-up="ex">' + exOpts + '</select>' +
        '<div class="up-actions"><button type="button" class="cx-btn" data-up="add">أضف الصورة</button></div>' +
        '<p class="up-err">' + esc(UP.err) + '</p>' +
      '</div>' +
      '<div class="up-count"><b>' + UP.rows.length + '</b><span>صورة</span></div>' +
      list +
      '<p class="cx-msg">' + esc(UP.msg) + '</p></div>';
  }
  function upWire(root) {
    function repaint() { root.innerHTML = upView(); upWire(root); }
    var b = root.querySelector('[data-up="back"]');
    if (b) b.addEventListener('click', function () { go('coach-program-edit'); });
    var cap = root.querySelector('[data-up="caption"]');
    if (cap) cap.addEventListener('input', function () { UP.caption = cap.value; });
    var db = root.querySelector('[data-up="dateBtn"]');
    if (db) db.addEventListener('click', function () {
      dpOpen(UP.date, function (iso) { UP.date = iso; repaint(); });
    });
    var ex = root.querySelector('[data-up="ex"]');
    if (ex) ex.addEventListener('change', function () { UP.ex = ex.value; });
    var f = root.querySelector('[data-up="file"]');
    if (f) f.addEventListener('change', function () {
      var file = f.files && f.files[0];
      if (!file) return;
      if (!/^image\//.test(file.type)) { UP.err = 'الملف مش صورة.'; repaint(); return; }
      if (file.size > 8 * 1024 * 1024) { UP.err = 'الصورة أكبر من 8 ميجا — صغّرها الأول.'; repaint(); return; }
      var fr = new FileReader();
      fr.onload = function () {
        UP.pending = fr.result;
        UP.err = '';
        UP.msg = 'الصورة اتجهّزت (' + Math.round(file.size / 1024) + ' كيلوبايت) — اكتب وصف واضغط «أضف الصورة».';
        repaint();
      };
      fr.readAsDataURL(file);
    });
    var add = root.querySelector('[data-up="add"]');
    if (add) add.addEventListener('click', function () {
      if (!UP.pending) { UP.err = 'اختار صورة الأول.'; repaint(); return; }
      UP.rows.unshift({ src: UP.pending, caption: UP.caption, date: UP.date, ex: UP.ex });
      UP.pending = null; UP.caption = ''; UP.ex = ''; UP.err = '';
      UP.msg = 'اتضافت الصورة (عيّنة — مش مرفوعة على السيرفر).';
      repaint();
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-up-del]'), function (el) {
      el.addEventListener('click', function () {
        UP.rows.splice(Number(el.getAttribute('data-up-del')), 1);
        UP.msg = 'مش متحفظ: مسح الصورة معروض للمعاينة بس.'; repaint();
      });
    });
  }
  R['rehab-upload'] = {
    nav: '', ar: 'صور التأهيل', en: 'Rehab photos', cta: false,
    render: function () { css('cx-css', [BASE]); css('cx-dp-css', [DP_CSS]); css('cx-up-css', [
      '.up-drop{display:flex;align-items:center;justify-content:center;gap:9px;padding:20px 12px;border-radius:13px;border:1px dashed rgba(255,255,255,.22);font-size:12.5px;opacity:.8;cursor:pointer;margin-bottom:4px}',
      '.up-plus{font-size:19px;line-height:1;color:#3ce884}',
      '.up-actions{margin-top:14px}', '.up-err{margin:8px 0 0;font-size:11.5px;color:#ffb3ba;min-height:14px}',
      '.up-count{display:flex;align-items:baseline;gap:8px;padding:4px 18px 8px}',
      '.up-count b{font-size:30px;font-weight:800;letter-spacing:-1px;color:#3ce884}', '.up-count span{font-size:12px;opacity:.6}',
      '.up-list{list-style:none;margin:0;padding:0}',
      '.up-item{display:flex;align-items:center;gap:12px}',
      '.up-thumb{width:62px;height:62px;border-radius:11px;overflow:hidden;flex:0 0 auto;background:rgba(255,255,255,.06)}',
      '.up-thumb img{width:100%;height:100%;object-fit:cover;display:block}',
      '.up-meta{flex:1 1 auto;min-width:0}', '.up-meta b{font-size:13px;font-weight:700;display:block}',
      '.up-meta p{margin:5px 0 0;font-size:11.5px;opacity:.55}',
      '.up-del{appearance:none;background:none;border:1px solid rgba(255,255,255,.14);color:inherit;width:26px;height:26px;border-radius:50%;font-size:15px;line-height:1;opacity:.6;cursor:pointer;flex:0 0 auto}']); return upView(); },
    onMount: function (root) { upWire(root); }
  };

  /* ================= ٤) قرص الأسبوع + حفظ اليوم كقالب ================= */
  var DAYS = [
    { k: 'sat', ar: 'السبت', ex: [
      { n: 'قرفصاء بوزن الجسم', s: '3 × 12' }, { n: 'رفع الساق مستقيمة', s: '3 × 15' }, { n: 'بلانك', s: '3 × 40 ثانية' }] },
    { k: 'sun', ar: 'الأحد', ex: [
      { n: 'ضغط الركبة على الكرة', s: '3 × 15' }, { n: 'توازن على رجل واحدة', s: '3 × 30 ثانية' }] },
    { k: 'mon', ar: 'الاثنين', ex: [] },
    { k: 'tue', ar: 'الثلاثاء', ex: [
      { n: 'خطوة على صندوق', s: '3 × 10' }, { n: 'قرفصاء بوزن الجسم', s: '3 × 12' }] },
    { k: 'wed', ar: 'الأربعاء', ex: [{ n: 'بلانك', s: '3 × 40 ثانية' }] },
    { k: 'thu', ar: 'الخميس', ex: [
      { n: 'رفع الساق مستقيمة', s: '3 × 15' }, { n: 'توازن على رجل واحدة', s: '3 × 30 ثانية' },
      { n: 'ضغط الركبة على الكرة', s: '3 × 15' }, { n: 'مشي', s: '15 دقيقة' }] },
    { k: 'fri', ar: 'الجمعة', ex: [] }
  ];
  var WD = { open: 'sat', /* مفيش تمارين مخترعة: الأيام بتظهر فاضية لحد ما تتغذّى من برنامج العميل */
    rows: DAYS.map(function (d) { return { k: d.k, ar: d.ar, ex: [] }; }), tpls: [], name: '', msg: '', err: '' };

  function polar(cx, cy, r, deg) { var a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function wedge(cx, cy, r1, r2, a0, a1) {
    var p0 = polar(cx, cy, r2, a0), p1 = polar(cx, cy, r2, a1), p2 = polar(cx, cy, r1, a1), p3 = polar(cx, cy, r1, a0);
    var big = (a1 - a0) > 180 ? 1 : 0;
    return 'M' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) + ' A' + r2 + ' ' + r2 + ' 0 ' + big + ' 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) +
      ' L' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2) + ' A' + r1 + ' ' + r1 + ' 0 ' + big + ' 0 ' + p3[0].toFixed(2) + ' ' + p3[1].toFixed(2) + ' Z';
  }
  function dial() {
    var cx = 100, cy = 100, seg = 360 / 7, gap = 2.2;
    var total = WD.rows.reduce(function (n, d) { return n + d.ex.length; }, 0);
    var paths = WD.rows.map(function (d, i) {
      var a0 = i * seg + gap / 2, a1 = (i + 1) * seg - gap / 2;
      var on = WD.open === d.k, empty = !d.ex.length;
      var cls = 'wd-seg' + (on ? ' on' : '') + (empty ? ' empty' : '');
      var mid = polar(cx, cy, 74, (a0 + a1) / 2);
      return '<g class="' + cls + '" data-wd-day="' + d.k + '" role="button" tabindex="0">' +
        '<path d="' + wedge(cx, cy, 56, 92, a0, a1) + '"></path>' +
        '<text x="' + mid[0].toFixed(1) + '" y="' + (mid[1] + 4).toFixed(1) + '" class="wd-n">' + d.ex.length + '</text></g>';
    }).join('');
    return '<div class="wd-wrap"><svg class="wd-svg" viewBox="0 0 200 200" width="230" height="230" aria-label="قرص الأسبوع">' +
      paths +
      '<text x="100" y="96" class="wd-c1">' + total + '</text>' +
      '<text x="100" y="116" class="wd-c2">تمرين في الأسبوع</text></svg></div>' +
      '<div class="wd-legend">' + WD.rows.map(function (d) {
        return '<button type="button" class="wd-lg' + (WD.open === d.k ? ' on' : '') + '" data-wd-day="' + d.k + '">' + d.ar + '</button>';
      }).join('') + '</div>';
  }
  function wdView() {
    var day = WD.rows.filter(function (d) { return d.k === WD.open; })[0] || WD.rows[0];
    var exs = day.ex.length ? '<ul class="wd-exs">' + day.ex.map(function (e) {
      return '<li><span class="wd-exn">' + esc(e.n) + '</span><span class="wd-exs2" dir="ltr">' + esc(e.s) + '</span></li>';
    }).join('') + '</ul>' : '<p class="cx-empty">اليوم ده فاضي. ضيف تمارين الأول قبل ما تحفظه كقالب.</p>';
    var tpls = WD.tpls.length ? '<div class="wd-tpls">' + WD.tpls.map(function (t, i) {
      return '<div class="wd-tpl"><b>' + esc(t.name) + '</b><span>' + t.count + ' تمرين</span>' +
        '<button type="button" class="wd-tdel" data-wd-del="' + i + '">احذف</button></div>';
    }).join('') + '</div>' : '';
    return '<div class="v6-body cx wd">' +
      '<div class="cx-top"><div class="cx-toprow">' +
        '<button type="button" class="cx-back" data-wd="back" aria-label="رجوع">' + CHEV + '</button>' +
        '<h1>قرص الأسبوع</h1></div>' +
        '<p>توزيع التمارين على أيام الأسبوع</p></div>' +
      dial() +
      '<div class="cx-card wd-day">' +
        '<div class="wd-dhead"><b>' + day.ar + '</b><span class="cx-pill">' + day.ex.length + ' تمرين</span></div>' +
        exs +
      '</div>' +
      '<div class="cx-card wd-save">' +
        '<label class="cx-lab">احفظ «' + day.ar + '» كقالب</label>' +
        '<input class="cx-in" data-wd="name" value="' + esc(WD.name) + '" placeholder="اسم القالب (مثال: يوم دفع للاعبي كرة القدم)">' +
        '<div class="wd-actions"><button type="button" class="cx-btn" data-wd="save">حفظ القالب</button></div>' +
        '<p class="wd-hint">يُحفظ القالب باسمك ويظهر لك عند أي عميل، ويمكن للمتخصصين الآخرين استخدامه.</p>' +
        '<p class="up-err">' + esc(WD.err) + '</p>' +
      '</div>' +
      (tpls ? '<div class="cx-sec"><h2>قوالبي</h2></div>' + tpls : '') +
      '<p class="cx-msg">' + esc(WD.msg) + '</p></div>';
  }
  function wdWire(root) {
    function repaint() { root.innerHTML = wdView(); wdWire(root); }
    var b = root.querySelector('[data-wd="back"]');
    if (b) b.addEventListener('click', function () { go('coach-program-edit'); });
    Array.prototype.forEach.call(root.querySelectorAll('[data-wd-day]'), function (el) {
      el.addEventListener('click', function () { WD.open = el.getAttribute('data-wd-day'); WD.msg = ''; WD.err = ''; repaint(); });
    });
    var nm = root.querySelector('[data-wd="name"]');
    if (nm) nm.addEventListener('input', function () { WD.name = nm.value; });
    var sv = root.querySelector('[data-wd="save"]');
    if (sv) sv.addEventListener('click', function () {
      var day = WD.rows.filter(function (d) { return d.k === WD.open; })[0];
      if (!day.ex.length) { WD.err = 'اليوم ده فاضي — ضيف تمارين الأول.'; repaint(); return; }
      if (!WD.name.trim()) { WD.err = 'اكتب اسم للقالب.'; repaint(); return; }
      WD.tpls.unshift({ name: WD.name.trim(), count: day.ex.length, day: day.ar });
      WD.msg = 'اتحفظ القالب «' + WD.name.trim() + '» (' + day.ex.length + ' تمرين) — عيّنة، مش محفوظ على السيرفر.';
      WD.name = ''; WD.err = ''; repaint();
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-wd-del]'), function (el) {
      el.addEventListener('click', function () {
        var t = WD.tpls.splice(Number(el.getAttribute('data-wd-del')), 1)[0];
        WD.msg = 'مش متحفظ: حذف القالب «' + t.name + '» معروض للمعاينة بس.'; repaint();
      });
    });
  }
  R['week-dial'] = {
    nav: '', ar: 'قرص الأسبوع', en: 'Week dial', cta: false,
    render: function () { css('cx-css', [BASE]); css('cx-wd-css', [
      '.wd-wrap{display:flex;justify-content:center;padding:4px 0 6px}',
      '.wd-svg{display:block;overflow:visible}',
      '.wd-seg path{fill:rgba(255,255,255,.07);stroke:rgba(255,255,255,.10);stroke-width:1;cursor:pointer;transition:fill .15s}',
      '.wd-seg.empty path{fill:rgba(255,255,255,.035)}',
      '.wd-seg.on path{fill:rgba(60,232,132,.20);stroke:rgba(60,232,132,.55)}',
      '.wd-seg text{pointer-events:none;text-anchor:middle;font-size:13px;font-weight:700;fill:currentColor;opacity:.8}',
      '.wd-seg.on text{fill:#8df0b6;opacity:1}',
      '.wd-c1{text-anchor:middle;font-size:26px;font-weight:800;fill:#3ce884}',
      '.wd-c2{text-anchor:middle;font-size:9.5px;fill:currentColor;opacity:.55}',
      '.wd-legend{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;padding:2px 18px 12px}',
      '.wd-lg{appearance:none;font:inherit;font-size:11.5px;padding:6px 11px;border-radius:999px;border:1px solid rgba(255,255,255,.13);background:transparent;color:inherit;cursor:pointer}',
      '.wd-lg.on{border-color:rgba(60,232,132,.5);background:rgba(60,232,132,.14);color:#8df0b6;font-weight:700}',
      '.wd-dhead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}',
      '.wd-dhead b{font-size:15px}', '.wd-exs{list-style:none;margin:0;padding:0}',
      '.wd-exs li{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:12.5px}',
      '.wd-exn{flex:1 1 auto}', '.wd-exs2{font-size:11.5px;opacity:.6;white-space:nowrap;font-variant-numeric:tabular-nums}',
      '.wd-exs li:last-child{border-bottom:0}',
      '.wd-actions{margin-top:12px}', '.wd-hint{margin:9px 0 0;font-size:11px;line-height:1.6;opacity:.5}',
      '.wd-tpls{padding:0 18px}', '.wd-tpl{display:flex;align-items:center;gap:10px;padding:11px 14px;border-radius:13px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);margin-bottom:8px}',
      '.wd-tpl b{flex:1 1 auto;font-size:12.5px;font-weight:700}', '.wd-tpl span{font-size:11px;opacity:.55}',
      '.wd-tdel{appearance:none;background:none;border:0;color:inherit;font:inherit;font-size:11px;opacity:.55;cursor:pointer;text-decoration:underline}']); return wdView(); },
    onMount: function (root) { wdWire(root); }
  };


  /* ---------- منتقي تاريخ موحّد (بديل <input type="date">) ---------- */
  var WDAYS = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  var DPM = { y: 2026, m: 11, sel: '', cb: null };

  function isoOf(y, m, d) { return y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
  function daysIn(y, m) { return new Date(y, m + 1, 0).getDate(); }

  function dpBuild() {
    var first = new Date(DPM.y, DPM.m, 1, 12);
    var lead = first.getDay();               /* 0 = الأحد */
    var total = daysIn(DPM.y, DPM.m);
    var todayIso = isoOf(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
    var cells = [];
    for (var i = 0; i < lead; i++) cells.push('<span class="dp-pad"></span>');
    for (var d = 1; d <= total; d++) {
      var iso = isoOf(DPM.y, DPM.m, d);
      var cls = 'dp-day' + (iso === DPM.sel ? ' sel' : '') + (iso === todayIso ? ' today' : '');
      cells.push('<button type="button" class="' + cls + '" data-dp-day="' + iso + '">' + d + '</button>');
    }
    var head = WDAYS.map(function (w) { return '<span class="dp-w">' + w + '</span>'; }).join('');
    return '<div class="dp-backdrop" data-dp="bg"></div>' +
      '<div class="dp-sheet" role="dialog" aria-label="اختيار التاريخ">' +
        '<div class="dp-grab"></div>' +
        '<div class="dp-head">' +
          '<button type="button" class="dp-nav" data-dp="next" aria-label="الشهر اللي بعده">' + CHEV + '</button>' +
          '<b class="dp-title">' + MONTHS[DPM.m] + ' ' + DPM.y + '</b>' +
          '<button type="button" class="dp-nav prev" data-dp="prev" aria-label="الشهر اللي فات">' + CHEV + '</button>' +
        '</div>' +
        '<div class="dp-grid dp-wrow">' + head + '</div>' +
        '<div class="dp-grid">' + cells.join('') + '</div>' +
        '<div class="dp-foot"><button type="button" class="cx-btn ghost" data-dp="today">النهارده</button>' +
          '<button type="button" class="cx-btn" data-dp="close">إلغاء</button></div>' +
      '</div>';
  }

  function dpPaint() {
    var host = document.getElementById('cx-dp');
    if (!host) return;
    host.innerHTML = dpBuild();
    host.querySelector('[data-dp="bg"]').addEventListener('click', dpClose);
    host.querySelector('[data-dp="close"]').addEventListener('click', dpClose);
    host.querySelector('[data-dp="prev"]').addEventListener('click', function () {
      DPM.m--; if (DPM.m < 0) { DPM.m = 11; DPM.y--; } dpPaint();
    });
    host.querySelector('[data-dp="next"]').addEventListener('click', function () {
      DPM.m++; if (DPM.m > 11) { DPM.m = 0; DPM.y++; } dpPaint();
    });
    host.querySelector('[data-dp="today"]').addEventListener('click', function () {
      var n = new Date(); DPM.y = n.getFullYear(); DPM.m = n.getMonth(); dpPaint();
    });
    Array.prototype.forEach.call(host.querySelectorAll('[data-dp-day]'), function (b) {
      b.addEventListener('click', function () {
        var iso = b.getAttribute('data-dp-day');
        var cb = DPM.cb;
        dpClose();
        if (cb) cb(iso);
      });
    });
  }

  function dpOpen(iso, cb) {
    var y, m;
    var mt = /^(\d{4})-(\d{2})/.exec(String(iso || ''));
    if (mt) { y = Number(mt[1]); m = Number(mt[2]) - 1; }
    else { var n = new Date(); y = n.getFullYear(); m = n.getMonth(); }
    DPM.y = y; DPM.m = m; DPM.sel = iso || ''; DPM.cb = cb;
    var host = document.getElementById('cx-dp');
    if (!host) { host = document.createElement('div'); host.id = 'cx-dp'; document.body.appendChild(host); }
    host.classList.add('on');
    dpPaint();
  }

  function dpClose() {
    var host = document.getElementById('cx-dp');
    if (host) { host.classList.remove('on'); host.innerHTML = ''; }
    DPM.cb = null;
  }

  var DP_CSS = [
    '#cx-dp{position:fixed;inset:0;z-index:9500;display:none;direction:rtl}',
    '#cx-dp.on{display:block}',
    '.dp-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.55)}',
    '.dp-sheet{position:absolute;inset-inline:0;bottom:0;background:#14161a;border-radius:22px 22px 0 0;padding:10px 14px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(0,0,0,.5)}',
    '.dp-grab{width:38px;height:4px;border-radius:999px;background:rgba(255,255,255,.18);margin:2px auto 12px}',
    '.dp-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 2px 10px}',
    '.dp-title{font-size:15px;font-weight:800}',
    '.dp-nav{appearance:none;background:none;border:0;color:inherit;padding:6px;cursor:pointer;opacity:.75;display:inline-flex}',
    '.dp-nav.prev svg{transform:rotate(180deg)}',
    '.dp-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}',
    '.dp-wrow{margin-bottom:4px}',
    '.dp-w{text-align:center;font-size:10.5px;opacity:.45;padding:2px 0}',
    '.dp-pad{display:block}',
    '.dp-day{appearance:none;font:inherit;font-size:12.5px;color:inherit;background:transparent;border:1px solid transparent;border-radius:10px;padding:9px 0;cursor:pointer;font-variant-numeric:tabular-nums}',
    '.dp-day.today{border-color:rgba(255,255,255,.22)}',
    '.dp-day.sel{background:rgba(60,232,132,.2);border-color:rgba(60,232,132,.55);color:#8df0b6;font-weight:800}',
    '.dp-foot{display:flex;gap:8px;justify-content:flex-end;padding:12px 2px 0}',
    '.cx-date{display:flex;align-items:center;justify-content:space-between;gap:8px;cursor:pointer;text-align:start;font-variant-numeric:tabular-nums}',
    '.cx-date .cx-dchev{opacity:.45;display:inline-flex;transform:rotate(90deg)}'
  ].join('');

  /* ================= B10: توصيل شاشات المدرب ببيانات حقيقية =================
     كل اللي تحت ده إضافة — مفيش سطر من الشاشات اللي فوق اتغيّر.
     القراءة من نفس الجسر اللي adam-coach.js بيعرضه: window.AdamCoach.data.
     مفيش عميل مخترع: يا عميل حقيقي مختار، يا شاشة اختيار من العملاء الحقيقيين،
     يا حالة فاضية بتقول الحقيقة.
  */
  var CX = { sel: '', q: '', state: {}, err: {} };
  var CX_CSS = [
    '.cx-list{list-style:none;margin:0;padding:0 18px 14px}',
    '.cx-list li{margin-bottom:8px}',
    '.cx-pick{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:start;cursor:pointer;font:inherit;color:inherit;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);border-radius:14px;padding:13px 15px}',
    '.cx-pick b{font-size:13.5px;font-weight:700}',
    '.cx-pick:active{background:rgba(255,255,255,.08)}'
  ].join('');

  function cxD() { return (window.AdamCoach && window.AdamCoach.data) || null; }

  function cxClients() {
    var d = cxD();
    if (!d || typeof d.clients !== 'function') return [];
    try { return d.clients() || []; } catch (e) { return []; }
  }

  function cxName(email) {
    var list = cxClients(), em = String(email || '');
    for (var i = 0; i < list.length; i++) if (String(list[i].email || '') === em) return list[i].name || em;
    return em;
  }

  function cxFromParams() {
    try {
      var p = (window.AdamCoach && window.AdamCoach.state && window.AdamCoach.state.params) || {};
      return String(p.email || p.client || p.clientEmail || '');
    } catch (e) { return ''; }
  }

  function cxHead(title, sub) {
    return '<div class="cx-top"><div class="cx-toprow">' +
      '<button type="button" class="cx-back" data-cx="back" aria-label="رجوع">' + CHEV + '</button>' +
      '<h1>' + esc(title) + '</h1></div>' +
      (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>';
  }

  function cxPicker(title, note) {
    var all = cxClients();
    var q = CX.q.trim().toLowerCase();
    var list = all.filter(function (c) {
      if (!q) return true;
      return (String(c.name || '') + ' ' + String(c.email || '') + ' ' + String(c.sport || '')).toLowerCase().indexOf(q) !== -1;
    });
    var rows = list.map(function (c) {
      return '<li><button type="button" class="cx-pick" data-cx-pick="' + esc(c.email || '') + '">' +
        '<b>' + esc(c.name || c.email || '') + '</b>' +
        '<span class="cx-pill">' + esc(c.sport || '') + '</span></button></li>';
    }).join('');
    var empty = all.length ? 'مفيش عميل بالاسم ده.' : 'مفيش عملاء عندك لسه.';
    return '<div class="v6-body cx">' + cxHead(title, note || 'اختار عميل عشان تشوف بياناته الحقيقية') +
      '<div class="ml-search"><input class="cx-in" data-cx="q" value="' + esc(CX.q) + '" placeholder="دوّر على عميل بالاسم أو الإيميل"></div>' +
      '<ul class="cx-list">' + (rows || '<li class="cx-empty">' + esc(empty) + '</li>') + '</ul></div>';
  }

  function cxRepaint(root, key) {
    var sc = R[key];
    if (!sc) return;
    root.innerHTML = sc.render();
    if (sc.onMount) sc.onMount(root);
  }

  function cxWirePicker(root, key) {
    var b = root.querySelector('[data-cx="back"]');
    if (b) b.addEventListener('click', function () { go('coach-clients'); });
    var q = root.querySelector('[data-cx="q"]');
    if (q) q.addEventListener('input', function () {
      CX.q = q.value;
      var pos = q.selectionStart;
      cxRepaint(root, key);
      var nq = root.querySelector('[data-cx="q"]');
      if (nq) { nq.focus(); try { nq.setSelectionRange(pos, pos); } catch (e) {} }
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-cx-pick]'), function (el) {
      el.addEventListener('click', function () {
        CX.sel = el.getAttribute('data-cx-pick');
        CX.q = '';
        CX.state[key] = 'loading';
        CX.err[key] = '';
        cxRepaint(root, key);
      });
    });
  }

  /* بيلفّ الشاشة: بيختار عميل، بيحمّل بياناته، وبعدين بيسلّم الشاشة الأصلية
     ترسم بنفسها — نفس التصميم، بيانات حقيقية. */
  function cxWrap(sc, key, load) {
    if (!sc || sc.__cxConnected) return;
    if (!sc.ar) sc.ar = 'باني البرنامج';
    var oRender = sc.render, oMount = sc.onMount;
    sc.render = function () {
      if (!CX.sel) { css('cx-b10-css', [CX_CSS]); return cxPicker(sc.ar || '', CX.err[key] || ''); }
      if (CX.state[key] === 'ready') return oRender.apply(this, arguments);
      css('cx-b10-css', [CX_CSS]);
      return '<div class="v6-body cx">' + cxHead(sc.ar || '', cxName(CX.sel)) +
        '<p class="cx-empty">' + esc(CX.err[key] || ('بيتحمّل بيانات ' + cxName(CX.sel) + '…')) + '</p></div>';
    };
    sc.onMount = function (root) {
      if (CX.state[key] === 'ready') { oMount.call(this, root); return; }
      if (CX.state[key] === 'error' || CX.state[key] === 'loading') return;
      if (!CX.sel) {
        var pe = cxFromParams(), list = cxClients(), ok = false;
        for (var i = 0; i < list.length; i++) if (pe && String(list[i].email || '') === pe) ok = true;
        if (ok) { CX.sel = pe; CX.state[key] = 'loading'; cxRepaint(root, key); return; }
        cxWirePicker(root, key);
        return;
      }
      CX.state[key] = 'loading';
      Promise.resolve().then(load).then(function () {
        CX.state[key] = 'ready';
        if (document.contains(root)) cxRepaint(root, key);
      }, function (e) {
        CX.state[key] = 'error';
        CX.err[key] = (e && e.message === 'no-bridge')
          ? 'قراءة بيانات المدرب مش متاحة دلوقتي — افتح لوحة المدرب وجرّب تاني.'
          : 'تعذّر تحميل بيانات العميل — جرّب تاني.';
        if (document.contains(root)) cxRepaint(root, key);
      });
    };
    sc.__cxConnected = true;
  }

  function cxConnect(key, load) { cxWrap(R[key], key, load); }

  function cxLoadPhysio() {
    var d = cxD(), em = CX.sel;
    if (!d || typeof d.loadProgram !== 'function') return Promise.reject(new Error('no-bridge'));
    return Promise.resolve(d.loadProgram(em)).then(function (prog) {
      var p = (prog && prog.physio) || {};
      PH.client = cxName(em);
      PH.diagnosis = p.diagnosis || '';
      PH.goals = p.goals || '';
      PH.totalSessions = Number(p.totalSessions || 0);
      PH.perWeek = Number(p.perWeek || 0);
      PH.rows = (Array.isArray(p.assessments) ? p.assessments.slice() : []).sort(function (a, b) {
        return String((b && b.date) || '').localeCompare(String((a && a.date) || ''));
      });
      PH.mode = 'list';
      PH.msg = '';
    });
  }

  function cxLoadModality() {
    return import('./library/modalities-extra.js').then(function (mod) {
      var extra = (mod && mod.MODALITIES_EXTRA) || [];
      var have = {};
      MODS.forEach(function (m) { have[m.id] = true; });
      var added = 0;
      extra.forEach(function (m) {
        if (!m || !m.id || have[m.id]) return;
        have[m.id] = true;
        MODS.push({ id: m.id, ar: m.ar || m.en || m.id, en: m.en || m.id, cat: 'مرجع إضافي' });
        added++;
      });
      ML.msg = added
        ? ('اتضاف ' + added + ' وسيلة من مكتبة التطبيق المرجعية.')
        : 'المكتبة المرجعية متحمّلة — مفيش وسائل زيادة.';
    });
  }

  cxConnect('physio-history', cxLoadPhysio);

  /* قرص الأسبوع: نفس برنامج العميل المحفوظ (workouts.week) — اليوم والمجموعات
     من بياناته هو، والأيام اللي مشغولة بتظهر بعددها الحقيقي. */
  function cxLoadWeek() {
    var d = cxD(), em = CX.sel;
    if (!d || typeof d.loadProgram !== 'function') return Promise.reject(new Error('no-bridge'));
    return Promise.resolve(d.loadProgram(em)).then(function (prog) {
      var week = (prog && prog.workouts && Array.isArray(prog.workouts.week)) ? prog.workouts.week : null;
      var ORDER = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
      var SEC = ['warmup', 'main', 'cardio', 'mobility', 'flexibility'];
      WD.rows = DAYS.map(function (dd) {
        var i = ORDER.indexOf(dd.k);
        var day = (week && i >= 0) ? week[i] : null;
        var ex = [];
        if (day && !day.rest && day.sections) {
          SEC.forEach(function (k) {
            (Array.isArray(day.sections[k]) ? day.sections[k] : []).forEach(function (x) {
              var nm = (x && x.name && typeof x.name === 'object') ? (x.name.ar || x.name.en) : ((x && x.name) || '');
              var bits = [];
              if (x && x.sets) bits.push(x.sets);
              if (x && x.reps) bits.push('× ' + x.reps);
              else if (x && x.time) bits.push(x.time);
              ex.push({ n: String(nm || 'تمرين'), s: bits.join(' ') });
            });
          });
        }
        return { k: dd.k, ar: dd.ar, ex: ex };
      });
      WD.tpls = [];
      WD.name = '';
      WD.err = '';
      WD.msg = week ? '' : 'مفيش برنامج محفوظ — الأسبوع فاضي';
      try { WD.open = ORDER[new Date().getDay()] || WD.open; } catch (e) {}
    });
  }

  cxConnect('week-dial', cxLoadWeek);

  /* مكتبة الوسائل: مرجع، مالوش عميل — بنزوّد وسائل المكتبة المرجعية بتاعة التطبيق */
  (function () {
    var sc = R['modality-library'];
    if (!sc || sc.__cxConnected) return;
    var oMount = sc.onMount;
    sc.onMount = function (root) {
      oMount.call(this, root);
      if (CX.state.ml === 'ready' || CX.state.ml === 'loading') return;
      CX.state.ml = 'loading';
      cxLoadModality().then(function () {
        CX.state.ml = 'ready';
        if (document.contains(root)) cxRepaint(root, 'modality-library');
      }, function () {
        CX.state.ml = 'error';
        ML.msg = 'مكتبة الوسائل مش متاحة دلوقتي.';
        if (document.contains(root)) cxRepaint(root, 'modality-library');
      });
    };
    sc.__cxConnected = true;
  })();

  window.AdamV6CoachExtras = {
    keys: ['physio-history', 'modality-library', 'rehab-upload', 'week-dial'],
    /* عشان باني البرنامج (موديول تاني) يستخدم نفس منتقي العملاء ونفس التحميل */
    wrap: cxWrap,
    selected: function () { return CX.sel; }
  };
})();
