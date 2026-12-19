/* ============================================================
   ADAM+ v6 — خطتك · مكتبتي · الحاسبات
   ------------------------------------------------------------
   ملف واحد مستقل بيسجّل 3 شاشات في AdamV6 من غير ما يلمس
   adam-v6.js ولا adam-v6.css. كل الستايل الزيادة في adam-v6-plan.css.

     window.ADAMV6_SCREENS['plan']        — المخطط الموسمي (خطة العميل / بناء البرنامج)
     window.ADAMV6_SCREENS['mylib']       — مكتبتي الخاصة
     window.ADAMV6_SCREENS['calculators'] — الحاسبات (7 حاسبات)

   البيانات بتيجي من ctx.data اللي بتبعتها الشاشة الأب:
     data.plan  = { doc, ctx:{kind,id,name,lead,docId}, loaded, error }
     data.mylib = { items:[...], loaded, error, canDelete, me }
     data.calc  = { profile:{weight,height,age,sex,tdee} }
   ولو مفيش بيانات: الحالة الفاضية الحقيقية. مفيش أرقام تجريبية.
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- الأيقونات (نفس ستايل v6: 24×24 · stroke 1.8) ---------------- */
  var IC = {
    plus: '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
    minus: '<path d="M5.2 12h13.6"/>',
    back: '<path d="M14.5 5 7.5 12l7 7"/>',
    backR: '<path d="M9.5 5 16.5 12l-7 7"/>',
    down: '<path d="M6 9.6 12 15.6 18 9.6"/>',
    up: '<path d="M6 14.4 12 8.4 18 14.4"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    trash: '<path d="M4 7h16M9.6 7V4.8h4.8V7M6.4 7l.9 12.4h9.4L17.6 7"/><path d="M10.4 11v5M13.6 11v5"/>',
    copy: '<rect x="8.4" y="8.4" width="11.2" height="11.2" rx="2.2"/><path d="M15.6 5.6H6.6a2 2 0 0 0-2 2v9"/>',
    save: '<path d="M5 4.6h10.2l4.2 4.2v10.6H5z"/><path d="M8.6 4.6v5h6.4v-5M8.6 19.4v-5.2h6.8v5.2"/>',
    tpl: '<rect x="4" y="4.6" width="16" height="14.8" rx="2.4"/><path d="M4 9.4h16M9.4 9.4v10"/>',
    print: '<path d="M7 9V4.6h10V9"/><rect x="4" y="9" width="16" height="7.4" rx="2"/><path d="M7 16.4h10V20H7z"/>',
    chart: '<path d="M4 19.4h16"/><path d="M7.6 19.4v-8M12 19.4V6.6M16.4 19.4v-5"/>',
    cal: '<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2.6"/><path d="M8 3v4M16 3v4M3.4 10.4h17.2"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
    warn: '<path d="M12 4.4 21 19.6H3z"/><path d="M12 9.8v4.2M12 16.6v.1"/>',
    search: '<circle cx="10.6" cy="10.6" r="6.2"/><path d="M15.2 15.2 20.4 20.4"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    dumbbell: '<path d="M3 10.5v3M5.6 8v8M18.4 8v8M21 10.5v3"/><path d="M8.6 6.2v11.6M15.4 6.2v11.6M8.6 12h6.8"/>',
    play: '<path d="M7 4.6 19 12 7 19.4z"/>',
    book: '<path d="M4 5.4c2.6-1 5.4-1 8 .6 2.6-1.6 5.4-1.6 8-.6v13c-2.6-1-5.4-1-8 .6-2.6-1.6-5.4-1.6-8-.6z"/><path d="M12 6v13"/>',
    calc: '<rect x="5" y="3.6" width="14" height="16.8" rx="2.6"/><path d="M8.4 7.6h7.2M8.4 12h.1M12 12h.1M15.6 12h.1M8.4 15.6h.1M12 15.6h.1M15.6 15.6h.1"/>',
    info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.4M12 8.2v.1"/>',
    lock: '<rect x="5" y="10.4" width="14" height="9.2" rx="2.4"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4"/>',
    img: '<rect x="3.6" y="5" width="16.8" height="14" rx="2.4"/><circle cx="8.6" cy="10" r="1.7"/><path d="M4.4 17.4l5-5 3.4 3.4 2.6-2.4 4.2 4"/>',
    eye: '<path d="M2.6 12s3.4-6 9.4-6 9.4 6 9.4 6-3.4 6-9.4 6-9.4-6-9.4-6z"/><circle cx="12" cy="12" r="2.6"/>',
    folder: '<path d="M3.4 7.4a2 2 0 0 1 2-2h3.4l2 2.4h7.8a2 2 0 0 1 2 2v8.4a2 2 0 0 1-2 2H5.4a2 2 0 0 1-2-2z"/>',
    heart: '<path d="M12 20.2s-7.6-4.6-7.6-10A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.8c0 5.4-7.6 10-7.6 10z"/>',
    drop: '<path d="M12 3.2c3.4 4 5.6 6.6 5.6 9.6a5.6 5.6 0 0 1-11.2 0c0-3 2.2-5.6 5.6-9.6z"/>'
  };
  function ic(n, cls) { return '<svg class="v6-ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }

  /* ---------------- تعريفات المخطط الموسمي ----------------
     منقولة حرفيًا من library/plan-defs.js (نفس المصدر اللي app.js بيقرا منه)
     عشان الملف يشتغل لوحده من غير import. */
  var COMPONENTS = [
    { id: 'max_strength', g: 'strength', ar: 'قوة قصوى', en: 'Max strength' },
    { id: 'strength', g: 'strength', ar: 'قوة عضلية', en: 'Strength' },
    { id: 'hypertrophy', g: 'strength', ar: 'تضخيم', en: 'Hypertrophy' },
    { id: 'power', g: 'strength', ar: 'قدرة (قوة مميزة بالسرعة)', en: 'Power' },
    { id: 'muscular_endurance', g: 'strength', ar: 'تحمل عضلي', en: 'Muscular endurance' },
    { id: 'core', g: 'strength', ar: 'ثبات الجذع', en: 'Core stability' },
    { id: 'speed', g: 'speed', ar: 'سرعة', en: 'Speed' },
    { id: 'acceleration', g: 'speed', ar: 'تسارع', en: 'Acceleration' },
    { id: 'max_velocity', g: 'speed', ar: 'سرعة قصوى', en: 'Max velocity' },
    { id: 'speed_endurance', g: 'speed', ar: 'تحمل سرعة', en: 'Speed endurance' },
    { id: 'special_endurance', g: 'speed', ar: 'تحمل خاص', en: 'Special endurance' },
    { id: 'reaction', g: 'speed', ar: 'سرعة رد فعل', en: 'Reaction' },
    { id: 'agility', g: 'speed', ar: 'رشاقة وتغيير اتجاه', en: 'Agility and change of direction' },
    { id: 'aerobic', g: 'endurance', ar: 'تحمل هوائي', en: 'Aerobic endurance' },
    { id: 'threshold', g: 'endurance', ar: 'العتبة اللاهوائية', en: 'Threshold' },
    { id: 'vo2max', g: 'endurance', ar: 'الحد الأقصى للأكسجين', en: 'VO2max' },
    { id: 'anaerobic', g: 'endurance', ar: 'تحمل لاهوائي', en: 'Anaerobic capacity' },
    { id: 'mobility', g: 'movement', ar: 'مرونة ومدى حركي', en: 'Mobility and flexibility' },
    { id: 'coordination', g: 'movement', ar: 'توافق', en: 'Coordination' },
    { id: 'balance', g: 'movement', ar: 'توازن', en: 'Balance' },
    { id: 'technique', g: 'skill', ar: 'مهارة وتكنيك', en: 'Technique' },
    { id: 'tactics', g: 'skill', ar: 'خططي', en: 'Tactics' },
    { id: 'recovery', g: 'care', ar: 'استشفاء', en: 'Recovery' },
    { id: 'prevention', g: 'care', ar: 'وقاية من الإصابات', en: 'Injury prevention' },
    { id: 'mental', g: 'care', ar: 'إعداد نفسي', en: 'Mental prep' }
  ];
  var PERIOD_TYPES = [
    { id: 'gpp', ar: 'إعداد عام', en: 'General preparation', color: '#5cc2ff' },
    { id: 'spp', ar: 'إعداد خاص', en: 'Specific preparation', color: '#3df08a' },
    { id: 'precomp', ar: 'ما قبل المنافسات', en: 'Pre-competition', color: '#ffc94a' },
    { id: 'comp', ar: 'منافسات', en: 'Competition', color: '#ff7a7f' },
    { id: 'taper', ar: 'تهدئة قبل البطولة', en: 'Taper', color: '#b58cff' },
    { id: 'transition', ar: 'انتقالية (راحة إيجابية)', en: 'Transition', color: '#93a5bd' },
    { id: 'accumulation', ar: 'تراكم (بلوك)', en: 'Accumulation block', color: '#4fe3d2' },
    { id: 'transmutation', ar: 'تحويل (بلوك)', en: 'Transmutation block', color: '#ff9f43' },
    { id: 'realization', ar: 'تحقيق (بلوك)', en: 'Realization block', color: '#ff8cc6' },
    { id: 'rehab', ar: 'تأهيل ورجوع للملعب', en: 'Return to play', color: '#8fd3ff' }
  ];
  var WEEK_TYPES = [
    { id: 'load', ar: 'تحميل', en: 'Loading' },
    { id: 'shock', ar: 'صدمة (حمل عالي)', en: 'Shock' },
    { id: 'deload', ar: 'تخفيف واستشفاء', en: 'Deload' },
    { id: 'test', ar: 'اختبارات', en: 'Testing' },
    { id: 'comp', ar: 'منافسة', en: 'Competition' },
    { id: 'taper', ar: 'تهدئة', en: 'Taper' }
  ];
  var LOAD_LEVELS = [
    { max: 3, ar: 'خفيف', en: 'Light', color: '#5cc2ff' },
    { max: 5, ar: 'متوسط', en: 'Moderate', color: '#3df08a' },
    { max: 7, ar: 'عالي', en: 'High', color: '#ffc94a' },
    { max: 9, ar: 'أقل من الأقصى', en: 'Submaximal', color: '#ff9f43' },
    { max: 10, ar: 'أقصى', en: 'Maximal', color: '#ff5a5f' }
  ];
  var ITEM_KINDS = [
    { id: 'strength', ar: 'قوة وجيم', en: 'Strength and gym', fields: ['sets', 'reps', 'intensity', 'tempo', 'rest'] },
    { id: 'run', ar: 'جري ومضمار', en: 'Run and track', fields: ['sets', 'reps', 'distance', 'time', 'intensity', 'rest', 'restType', 'setRest'] },
    { id: 'swim', ar: 'سباحة', en: 'Swim', fields: ['sets', 'reps', 'distance', 'stroke', 'time', 'intensity', 'rest'] },
    { id: 'timed', ar: 'بالزمن وفترات', en: 'Timed and intervals', fields: ['sets', 'reps', 'duration', 'intensity', 'rest'] },
    { id: 'wod', ar: 'كروس فيت وهايروكس', en: 'CrossFit and HYROX', fields: ['format', 'duration', 'reps', 'distance', 'intensity', 'rest'] },
    { id: 'drill', ar: 'مهارة ودرل', en: 'Skill and drill', fields: ['sets', 'reps', 'duration', 'distance', 'rest'] },
    { id: 'warmup', ar: 'إحماء', en: 'Warm-up', fields: ['sets', 'reps', 'duration', 'distance'] },
    { id: 'mobility', ar: 'مرونة وتهدئة', en: 'Mobility and cool-down', fields: ['sets', 'reps', 'duration'] }
  ];
  var BASES = [
    { id: '1rm', ar: '% من أقصى وزن (1RM)', en: '% of 1RM', unit: '%' },
    { id: 'rpe', ar: 'المجهود RPE (1-10)', en: 'RPE (1-10)', unit: '' },
    { id: 'rir', ar: 'عدات متبقية RIR', en: 'Reps in reserve (RIR)', unit: '' },
    { id: 'vmax', ar: '% من أقصى سرعة', en: '% of max speed', unit: '%' },
    { id: 'best', ar: '% من أحسن زمن', en: '% of best time', unit: '%' },
    { id: 'hr', ar: 'منطقة النبض', en: 'Heart-rate zone', unit: '' },
    { id: 'pace', ar: 'سرعة (دقيقة/كم)', en: 'Pace (min/km)', unit: '' },
    { id: 'css', ar: 'سرعة السباحة الحرجة CSS', en: 'Critical swim speed (CSS)', unit: '' },
    { id: 'watts', ar: 'وات و% FTP', en: 'Watts and % FTP', unit: '' }
  ];
  var REST_TYPES = [
    { id: 'passive', ar: 'راحة سلبية', en: 'Passive' },
    { id: 'walk', ar: 'مشي', en: 'Walk back' },
    { id: 'jog', ar: 'جري خفيف', en: 'Easy jog' },
    { id: 'active', ar: 'راحة إيجابية', en: 'Active' }
  ];
  var WOD_FORMATS = [
    { id: 'fortime', ar: 'بأسرع وقت (For Time)', en: 'For time' },
    { id: 'amrap', ar: 'أكبر عدد جولات (AMRAP)', en: 'AMRAP' },
    { id: 'emom', ar: 'كل دقيقة (EMOM)', en: 'EMOM' },
    { id: 'tabata', ar: 'تاباتا', en: 'Tabata' },
    { id: 'intervals', ar: 'فترات شغل وراحة', en: 'Intervals' },
    { id: 'chipper', ar: 'تشيبر', en: 'Chipper' },
    { id: 'hyrox_sim', ar: 'محاكاة هايروكس', en: 'HYROX simulation' }
  ];
  var STROKES = [
    { id: 'free', ar: 'حرة', en: 'Freestyle' }, { id: 'back', ar: 'ظهر', en: 'Backstroke' },
    { id: 'breast', ar: 'صدر', en: 'Breaststroke' }, { id: 'fly', ar: 'فراشة', en: 'Butterfly' },
    { id: 'im', ar: 'متنوع', en: 'IM' }, { id: 'kick', ar: 'رجلين (كيك)', en: 'Kick' },
    { id: 'pull', ar: 'دراعات (بول)', en: 'Pull' }, { id: 'drill', ar: 'تكنيك', en: 'Drill' }
  ];
  var TRACK_DISTANCES = ['10m', '20m', '30m', '40m', '50m', '60m', '80m', '100m', '120m', '150m', '200m', '250m', '300m', '400m', '500m', '600m', '800m', '1000m', '1200m', '1500m', '2000m', '3000m', '5000m', '10km'];
  var SWIM_DISTANCES = ['25m', '50m', '75m', '100m', '150m', '200m', '300m', '400m', '800m', '1500m'];
  var GROUP_TYPES = [
    { id: 'superset', ar: 'مجموعة مزدوجة', en: 'Superset' },
    { id: 'triset', ar: 'مجموعة ثلاثية (3 تمارين)', en: 'Tri-set' },
    { id: 'giant', ar: 'مجموعة عملاقة', en: 'Giant set' },
    { id: 'circuit', ar: 'دائرة (سيركت)', en: 'Circuit' },
    { id: 'stations', ar: 'محطات', en: 'Stations' }
  ];
  var GROUP_LETTERS = 'ABCDEFGHIJKLMNOP'.split('');
  var MUSCLES = {
    'abdominals': { ar: 'البطن', en: 'Abdominals' }, 'abductors': { ar: 'المبعدة', en: 'Abductors' },
    'adductors': { ar: 'المقربة', en: 'Adductors' }, 'biceps': { ar: 'البايسبس', en: 'Biceps' },
    'calves': { ar: 'السمانة', en: 'Calves' }, 'chest': { ar: 'الصدر', en: 'Chest' },
    'forearms': { ar: 'الساعد', en: 'Forearms' }, 'glutes': { ar: 'الألوية', en: 'Glutes' },
    'hamstrings': { ar: 'أوتار الركبة', en: 'Hamstrings' }, 'lats': { ar: 'الظهر العريضة', en: 'Lats' },
    'lower back': { ar: 'أسفل الظهر', en: 'Lower back' }, 'middle back': { ar: 'وسط الظهر', en: 'Middle back' },
    'neck': { ar: 'الرقبة', en: 'Neck' }, 'quadriceps': { ar: 'الفخذ الأمامي', en: 'Quadriceps' },
    'shoulders': { ar: 'الكتف', en: 'Shoulders' }, 'traps': { ar: 'الترابيس', en: 'Traps' },
    'triceps': { ar: 'الترايسبس', en: 'Triceps' }
  };
  var EQUIP = {
    'body only': { ar: 'وزن الجسم', en: 'Bodyweight' }, 'dumbbell': { ar: 'دمبل', en: 'Dumbbell' },
    'barbell': { ar: 'بار', en: 'Barbell' }, 'bands': { ar: 'أستك مقاومة', en: 'Bands' },
    'machine': { ar: 'جهاز', en: 'Machine' }, 'cable': { ar: 'كابل', en: 'Cable' },
    'kettlebells': { ar: 'كيتل بيل', en: 'Kettlebell' }, 'medicine ball': { ar: 'كرة طبية', en: 'Medicine ball' },
    'exercise ball': { ar: 'كرة سويسرية', en: 'Exercise ball' }, 'foam roll': { ar: 'فوم رول', en: 'Foam roller' },
    'e-z curl bar': { ar: 'بار متعرج', en: 'EZ curl bar' }, 'other': { ar: 'أخرى', en: 'Other' },
    'cones': { ar: 'أقماع', en: 'Cones' }, 'discs': { ar: 'أطباق', en: 'Marker discs' },
    'hurdles': { ar: 'حواجز', en: 'Hurdles' }, 'ladder': { ar: 'سلم رشاقة', en: 'Agility ladder' },
    'sled': { ar: 'سليد', en: 'Sled' }, 'rower': { ar: 'روينج', en: 'Rower' },
    'ski erg': { ar: 'سكي إرج', en: 'SkiErg' }, 'assault bike': { ar: 'عجلة هوائية', en: 'Assault bike' },
    'wall ball': { ar: 'وول بول', en: 'Wall ball' }, 'sandbag': { ar: 'شنطة رمل', en: 'Sandbag' },
    'jump rope': { ar: 'حبل نط', en: 'Jump rope' }, 'box': { ar: 'بوكس', en: 'Plyo box' },
    'rings': { ar: 'حلق', en: 'Rings' }, 'pull-up bar': { ar: 'بار عقلة', en: 'Pull-up bar' },
    'battle rope': { ar: 'حبال قتالية', en: 'Battle ropes' }, 'parachute': { ar: 'باراشوت جري', en: 'Running parachute' }
  };
  var ACTIVITY = [
    { value: '1.2', ar: 'قليل الحركة (عمل مكتبي)', en: 'Sedentary (desk job)' },
    { value: '1.375', ar: 'نشاط خفيف (1-3 أيام/أسبوع)', en: 'Light (1-3 days/week)' },
    { value: '1.55', ar: 'نشاط متوسط (3-5 أيام/أسبوع)', en: 'Moderate (3-5 days/week)' },
    { value: '1.725', ar: 'نشاط عالي (6-7 أيام/أسبوع)', en: 'Active (6-7 days/week)' },
    { value: '1.9', ar: 'نشاط عالٍ جدًا (عمل بدني وتمرين)', en: 'Very active (physical job + training)' }
  ];
  var MACRO_GOALS = [
    { value: 'maintenance', ar: 'ثبات الوزن', en: 'Maintenance', factor: 1 },
    { value: 'cutting', ar: 'تنشيف', en: 'Cut', factor: 0.85 },
    { value: 'aggressive_cut', ar: 'تنشيف سريع', en: 'Aggressive cut', factor: 0.75 },
    { value: 'bulking', ar: 'تضخيم', en: 'Bulk', factor: 1.1 },
    { value: 'aggressive_bulk', ar: 'تضخيم سريع', en: 'Aggressive bulk', factor: 1.2 }
  ];
  var RM_PCT = [100, 95, 90, 85, 80, 75, 70, 65, 60];
  var RM_REPS = [1, 2, 4, 6, 8, 10, 12, 15, 20];
  var DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  var DAYS_EN = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  var DAYS_MINI = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];
  var AR_MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var EN_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function dfmt(v) {
    var p = String(v || '').split('-');
    if (p.length !== 3) return String(v || '');
    var dt = new Date(+p[0], +p[1] - 1, +p[2], 12, 0, 0, 0);
    if (isNaN(dt.getTime())) return String(v || '');
    return d(dt.getDate()) + ' ' + (M.lang === 'en' ? EN_MON[dt.getMonth()] : AR_MON[dt.getMonth()]) + ' ' + d(dt.getFullYear());
  }

  /* ---------------- الحالة ---------------- */
  var M = {
    lang: 'ar', sig: '', hasCtx: false,
    plan: null, pctx: null, loaded: false, error: '', dirty: false, msg: '', msgKind: '',
    view: 'home', shot: false, shotKind: '', sessionKey: '', daySel: null, selWeek: -1, openItem: -1, openWeek: -1,
    tpl: { list: null, loading: false, q: '', sport: '', err: '' },
    pick: { open: false, q: '', muscle: 'all', kind: '', replace: -1 },
    presets: null,
    lib: null, libTried: false, sports: null,
    mylib: {
      items: [], loaded: false, error: '', canDelete: false, me: '', formOpen: false, saving: false, msg: '', msgKind: '', img: '',
      form: { name: '', muscle: 'chest', equipment: 'dumbbell', notes: '', howTo: '', goal: '', primaryMuscles: '', secondaryMuscles: '', origin: '', insertion: '' }
    },
    calc: {
      tab: 'bmi', msg: '', out: null, tdee: null, bmr: null,
      bmi: { w: '', h: '' },
      bmr: { sex: 'male', age: '', w: '', h: '', act: '1.2' },
      rm: { w: '', r: '' },
      macro: { w: '', tdee: '', goal: 'maintenance' },
      hr: { age: '', rest: '' },
      water: { w: '', min: '' },
      unit: { kg: '', lb: '', cm: '', ft: '', in: '', km: '', mi: '' }
    }
  };

  /* ---------------- أدوات صغيرة ---------------- */
  function L(ar, en) { return M.lang === 'en' ? en : ar; }
  /* شبكة أمان: أرقام عربي-هندية جاية من الداتا بتتحوّل لاتيني قبل الرسم */
  var AR_INDIC_RE = new RegExp('[' + String.fromCharCode(0x0660) + '-' + String.fromCharCode(0x0669) + ']', 'g');
  function latDigits(s) {
    return String(s == null ? '' : s).replace(AR_INDIC_RE, function (ch) {
      return String(ch.charCodeAt(0) - 0x0660);
    });
  }
  function esc(v) {
    return latDigits(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* أرقام عربية-هندية في العربي — نفس نظام أرقام v6 */
  function d(v) {
    return latDigits(v); /* الأرقام لاتينية 0-9 */
  }
  function pv(v) {
    if (v && typeof v === 'object') return M.lang === 'en' ? (v.en || v.ar || '') : (v.ar || v.en || '');
    return v == null ? '' : v;
  }
  function pad2(v) { return String(v).padStart(2, '0'); }
  function stamp(dt) { return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate()); }
  function addDays(s, k) {
    var p = String(s || '').split('-').map(Number);
    var dt = new Date(p[0], (p[1] || 1) - 1, p[2] || 1, 12, 0, 0, 0);
    dt.setDate(dt.getDate() + (k || 0));
    return dt;
  }
  function daysAgo(s) {
    if (!s) return null;
    var p = String(s).split('-');
    if (p.length !== 3) return null;
    var then = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0, 0);
    var now = new Date(); now.setHours(12, 0, 0, 0);
    return Math.round((now - then) / 86400000);
  }
  var TODAY = stamp(new Date());
  /* عدّ عربي سليم: 1 تمرين واحد · 2 تمرينان · 3–10 تمارين · 11+ تمرينًا · 100+ تمرين */
  function exCount(n) {
    n = Number(n) || 0;
    if (M.lang === 'en') return d(n) + ' ' + (n === 1 ? 'exercise' : 'exercises');
    if (n === 0) return 'لا توجد تمارين';
    if (n === 1) return 'تمرين واحد';
    if (n === 2) return 'تمرينان';
    if (n <= 10) return d(n) + ' تمارين';
    if (n <= 99) return d(n) + ' تمرينًا';
    return d(n) + ' تمرين';
  }

  function mname(k) { return (MUSCLES[k] && MUSCLES[k][M.lang]) || (k ? '—' : ''); }
  function ename(k) { return (EQUIP[k] && EQUIP[k][M.lang]) || (k ? '—' : ''); }
  function pickDef(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function periodType(id) {
    var f = pickDef(PERIOD_TYPES, id);
    return f || (id ? { id: id, ar: id, en: id, color: '#8aa0b8' } : PERIOD_TYPES[0]);
  }
  function weekType(id) { var f = pickDef(WEEK_TYPES, id); return f || (id ? { id: id, ar: id, en: id } : null); }
  function loadLevel(v) {
    var x = Number(v) || 0;
    for (var i = 0; i < LOAD_LEVELS.length; i++) if (x <= LOAD_LEVELS[i].max) return LOAD_LEVELS[i];
    return LOAD_LEVELS[LOAD_LEVELS.length - 1];
  }
  function compName(id) { var c = pickDef(COMPONENTS, id); return c ? c[M.lang] : id; }
  function fill(tpl, vars) {
    return String(tpl || '').replace(/\{(\w+)\}/g, function (m, k) { return vars[k] == null ? m : vars[k]; });
  }

  /* ---------------- نموذج الموسم ---------------- */
  function newWeek() { return { load: 5, type: 'load', note: '', days: ['', '', '', '', '', '', ''] }; }
  function emptyPlan(start) {
    return {
      title: '', sport: '', goal: '', components: [], templateId: '', start: start || TODAY,
      periods: [{ type: 'gpp', goal: '', components: [], blocks: [{ name: '', goal: '', components: [], weeks: [newWeek()] }] }],
      sessions: {}
    };
  }
  function weeksFlat(plan) {
    var out = [];
    ((plan && plan.periods) || []).forEach(function (p, pi) {
      (p.blocks || []).forEach(function (b, bi) {
        (b.weeks || []).forEach(function (w, wi) {
          out.push({ week: w, period: p, block: b, pi: pi, bi: bi, wi: wi, n: out.length });
        });
      });
    });
    return out;
  }
  function weekStartDay() {
    if (!M.pctx || M.pctx.kind !== 'client') return 6;
    var v = M.plan && M.plan.weekStart;
    return (typeof v === 'number' && v >= 0 && v <= 6) ? v : 6;
  }
  function alignStart(plan) {
    if (!plan || !plan.start) return false;
    var want = weekStartDay();
    var dt = addDays(plan.start, 0);
    var diff = (dt.getDay() - want + 7) % 7;
    if (!diff) return false;
    plan.start = stamp(addDays(plan.start, -diff));
    return true;
  }
  function misaligned(plan) {
    if (!plan || !plan.start) return false;
    return ((addDays(plan.start, 0).getDay() - weekStartDay() + 7) % 7) !== 0;
  }
  function weekdayIndex(dt) { return (dt.getDay() + 1) % 7; }
  function locate(plan) {
    if (!plan || !plan.start) return null;
    var diff = daysAgo(plan.start);
    var flat = weeksFlat(plan);
    if (diff == null) return { flat: flat };
    if (diff < 0) return { before: true, days: -diff, flat: flat };
    var wn = Math.floor(diff / 7);
    if (wn >= flat.length) return { after: true, flat: flat };
    var e = flat[wn], slot = diff % 7, key = e.week.days[slot] || '';
    return { entry: e, slot: slot, key: key, session: key ? (plan.sessions || {})[key] || null : null, flat: flat, total: flat.length };
  }
  function usage(key) {
    var c = 0;
    weeksFlat(M.plan).forEach(function (e) { (e.week.days || []).forEach(function (k) { if (k === key) c++; }); });
    return c;
  }
  function newKey() {
    var k;
    do { k = 's' + Math.random().toString(36).slice(2, 7); } while (M.plan && M.plan.sessions[k]);
    return k;
  }
  function fromTemplate(tp, start) {
    var periods = (tp.periods || []).map(function (p) {
      return {
        type: p.type, goal: p.goal || '', components: (p.components || []).slice(),
        blocks: (p.blocks || []).map(function (b) {
          var prev = 0;
          return {
            name: b.name || '', goal: b.goal || '', components: (b.components || []).slice(),
            weeks: (b.loads || []).map(function (load, i) {
              var ty = (b.weekTypes && b.weekTypes[i]) || '';
              if (!ty) ty = (prev && load <= prev - 2) ? 'deload' : 'load';
              prev = load;
              var dd = (b.weekDays && b.weekDays[i]) ? b.weekDays[i] : (b.pattern || []);
              return { load: load, type: ty, note: '', days: dd.slice(0, 7) };
            })
          };
        })
      };
    });
    return {
      title: tp.title || '', sport: tp.sport || '', goal: tp.goal || '',
      components: (tp.components || []).slice(), templateId: tp.id, level: tp.level || '',
      start: start || TODAY, periods: periods,
      sessions: JSON.parse(JSON.stringify(tp.sessions || {}))
    };
  }
  function tplWeeks(tp) {
    return (tp.periods || []).reduce(function (s, p) {
      return s + (p.blocks || []).reduce(function (x, b) { return x + (b.loads || []).length; }, 0);
    }, 0);
  }

  /* ---------------- بند التمرين كنص ---------------- */
  function libItem(id) {
    if (!id || !M.lib) return null;
    return M.lib[id] || null;
  }
  function itemName(it) {
    if (it.name) return pv(it.name);
    var e = libItem(it.libId);
    return e ? (e[M.lang] || e.ar || e.en) : (it.libId || '');
  }
  /* صور التمارين: الـWebP المتحرك (المتحوّل من الـGIF) بدل الصورة الثابتة.
     الأنيميشن بيشتغل للصفوف الظاهرة بس — اللي برّه الشاشة بيتشال منه المصدر
     عشان قائمة فيها عشرات التمارين ما تتقلش. */
  var P6_BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  var p6IO = null;

  function mediaTag(src, cls, animated, fb, eager) {
    if (!src) return '';
    var a = ' class="' + cls + (animated ? ' p6-anim' : '') + '" loading="' + (eager ? 'eager' : 'lazy') + '" alt=""';
    if (animated) a += ' data-p6-src="' + esc(src) + '" src="' + (eager ? esc(src) : P6_BLANK) + '"';
    else a += ' src="' + esc(src) + '"';
    if (fb && fb !== src) a += ' data-p6-fb="' + esc(fb) + '"';
    return '<img' + a + '>';
  }

  function wireAnim(root) {
    var imgs = (root || document).querySelectorAll('img[data-p6-src]');
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(imgs, function (im) { im.src = im.getAttribute('data-p6-src'); });
      return;
    }
    if (p6IO) p6IO.disconnect();
    p6IO = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        var im = en.target, src = im.getAttribute('data-p6-src');
        if (en.isIntersecting) { if (src && im.getAttribute('src') !== src) im.src = src; }
        else if (im.getAttribute('src') !== P6_BLANK) { im.src = P6_BLANK; }
      });
    }, { rootMargin: '240px 0px', threshold: 0.01 });
    Array.prototype.forEach.call(imgs, function (im) { p6IO.observe(im); });
  }

  function itemMediaAnim(it) {
    var e = libItem(it.libId);
    return !!(e && e.anim);
  }

  function itemMediaFb(it) {
    var e = libItem(it.libId);
    return (e && e.fb) || '';
  }

  function itemMedia(it) {
    var e = libItem(it.libId);
    return e && e.img ? e.img : '';
  }
  function basisText(it) {
    if (!it.intensity) return '';
    var b = pickDef(BASES, it.basis);
    if (!b) return it.intensity;
    if (b.id === 'rpe') return 'RPE ' + it.intensity;
    if (b.id === 'rir') return 'RIR ' + it.intensity;
    if (b.unit === '%') {
      var of = { '1rm': L('من أقصى وزن', 'of 1RM'), vmax: L('من أقصى سرعة', 'of max speed'), best: L('من أفضل زمن', 'of best time') }[b.id] || '';
      return String(it.intensity).replace('%', '') + '% ' + of;
    }
    return it.intensity + ' (' + b[M.lang] + ')';
  }
  function itemParts(it) {
    var parts = [], vol = '';
    var sets = Number(it.sets) || 0;
    if (it.kind === 'wod' && it.format) {
      var f = pickDef(WOD_FORMATS, it.format);
      vol = (f ? f[M.lang] : it.format) + (it.duration ? ' ' + it.duration : '');
    } else {
      var reps = it.reps ? String(it.reps) : '', dist = it.distance ? String(it.distance) : '';
      if (sets > 1 && reps && dist) vol = sets + ' × ' + reps + ' × ' + dist;
      else if (reps && dist) vol = reps + ' × ' + dist;
      else if (sets && reps) vol = sets + ' × ' + reps;
      else if (dist) vol = (sets > 1 ? sets + ' × ' : '') + dist;
      else if (it.duration) vol = (sets > 1 ? sets + ' × ' : '') + it.duration;
      else if (sets) vol = sets + ' ' + L('مجموعات', 'sets');
      if (it.duration && vol.indexOf(it.duration) === -1 && (reps || dist)) vol += ' · ' + it.duration;
    }
    if (vol) parts.push(vol);
    if (it.stroke) { var s = pickDef(STROKES, it.stroke); parts.push(s ? s[M.lang] : it.stroke); }
    if (it.time) parts.push(L('المستهدف', 'Target') + ' ' + it.time);
    var ib = basisText(it);
    if (ib) parts.push(ib);
    if (it.tempo) parts.push(L('إيقاع', 'Tempo') + ' ' + it.tempo);
    if (it.rest) {
      var rt = it.restType ? pickDef(REST_TYPES, it.restType) : null;
      parts.push(L('راحة', 'Rest') + ' ' + it.rest + (rt ? ' ' + rt[M.lang] : ''));
    }
    if (it.setRest) parts.push(L('راحة بين المجموعات', 'Between sets') + ' ' + it.setRest);
    return parts;
  }
  function itemLine(it) { return itemParts(it).join(' · '); }
  function groupLabel(s, it) {
    if (!it || !it.grp || !s || !s.groups || !s.groups[it.grp]) return '';
    var k = 0;
    for (var i = 0; i < s.items.length; i++) { if (s.items[i].grp === it.grp) k++; if (s.items[i] === it) break; }
    return it.grp + k;
  }
  function groupSummary(s, letter) {
    var g = s.groups && s.groups[letter];
    if (!g) return '';
    var ty = pickDef(GROUP_TYPES, g.type) || GROUP_TYPES[0];
    var parts = [ty[M.lang]];
    if (g.rounds) parts.push(g.rounds + L(' جولات', ' rounds'));
    if (g.work) parts.push(L('عمل ', 'work ') + g.work);
    if (g.transition) parts.push(L('انتقال ', 'move ') + g.transition);
    if (g.rest) parts.push(L('راحة بين الجولات ', 'rest ') + g.rest);
    return letter + ' · ' + parts.join(' · ');
  }
  function normalizeGroups(s) {
    if (!s.groups) s.groups = {};
    var used = {};
    s.items.forEach(function (it) { if (it.grp && s.groups[it.grp]) used[it.grp] = true; else delete it.grp; });
    Object.keys(s.groups).forEach(function (k) { if (!used[k]) delete s.groups[k]; });
    var out = [], done = {};
    s.items.forEach(function (it) {
      if (!it.grp) { out.push(it); return; }
      if (done[it.grp]) return;
      done[it.grp] = true;
      s.items.filter(function (x) { return x.grp === it.grp; }).forEach(function (x) { out.push(x); });
    });
    s.items = out;
  }
  function touch() { M.dirty = true; }
  function say(text, kind) { M.msg = text || ''; M.msgKind = kind || ''; }

  /* ---------------- حقول النموذج (ستايل v6) ---------------- */
  function field(label, inner, cls) {
    return '<label class="p6-field' + (cls ? ' ' + cls : '') + '"><span>' + label + '</span>' + inner + '</label>';
  }
  function input(ref, key, value, o) {
    o = o || {};
    return '<input class="p6-in" type="' + (o.type || 'text') + '"' +
      (o.min != null ? ' min="' + o.min + '"' : '') + (o.max != null ? ' max="' + o.max + '"' : '') +
      (o.step != null ? ' step="' + o.step + '"' : '') +
      ' value="' + esc(pv(value)) + '"' +
      (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.disabled ? ' disabled' : '') +
      ' data-p6-set="' + key + '" data-p6-ref="' + ref + '"' + (o.num ? ' data-p6-num="1"' : '') + '>';
  }
  function area(ref, key, value, ph, rows) {
    return '<textarea class="p6-in p6-ta" rows="' + (rows || 2) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') +
      ' data-p6-set="' + key + '" data-p6-ref="' + ref + '">' + esc(pv(value)) + '</textarea>';
  }
  function select(ref, key, list, value, o) {
    o = o || {};
    var h = '<select class="p6-in p6-sel" data-p6-set="' + key + '" data-p6-ref="' + ref + '"' +
      ' data-p6-rerender="' + (o.rerender === false ? '0' : '1') + '"' + (o.disabled ? ' disabled' : '') + '>';
    if (o.empty) h += '<option value="">' + esc(o.empty) + '</option>';
    list.forEach(function (x) {
      h += '<option value="' + esc(x.id) + '"' + (String(value == null ? '' : value) === String(x.id) ? ' selected' : '') + '>' +
        esc(x[M.lang] || x.ar || x.id) + '</option>';
    });
    return h + '</select>';
  }
  function btn(label, act, o) {
    o = o || {};
    return '<button type="button" class="v6-btn' + (o.cls ? ' ' + o.cls : '') + '" data-p6-act="' + act + '"' +
      (o.n != null ? ' data-p6-n="' + o.n + '"' : '') + (o.v != null ? ' data-p6-v="' + esc(o.v) + '"' : '') + '>' +
      (o.icon ? ic(o.icon) : '') + label + '</button>';
  }
  function notice(icon, text, cls) {
    return '<div class="p6-notice' + (cls ? ' ' + cls : '') + '">' + ic(icon) + '<span>' + text + '</span></div>';
  }
  function emptyCard(icon, title, text, actions, art) {
    return '<div class="v6-empty">' + (art ? illus(art) : '<span>' + ic(icon) + '</span>') +
      '<b>' + title + '</b>' + (text ? '<p>' + text + '</p>' : '') + (actions || '') + '</div>';
  }

  /* رسومات الحالات الفارغة — بنفس هوية ADAM (أخضر زجاجي، خطوط رفيعة) */
  function illus(kind) {
    var G = '#3ce884', soft = 'rgba(60,232,132,.18)', line = 'rgba(160,200,215,.45)';
    var head = '<svg class="p6-illus" viewBox="0 0 220 150" fill="none" aria-hidden="true">' +
      '<defs><linearGradient id="p6g-' + kind + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + G + '" stop-opacity=".95"/><stop offset="1" stop-color="#1fbb63" stop-opacity=".55"/></linearGradient></defs>';
    if (kind === 'lib') {
      return head +
        '<ellipse cx="110" cy="128" rx="74" ry="9" fill="' + soft + '"/>' +
        '<rect x="46" y="52" width="26" height="66" rx="5" fill="url(#p6g-lib)" opacity=".9"/>' +
        '<rect x="76" y="40" width="26" height="78" rx="5" fill="#0d2a22" stroke="' + line + '"/>' +
        '<rect x="80" y="48" width="18" height="4" rx="2" fill="' + line + '"/>' +
        '<rect x="80" y="58" width="18" height="4" rx="2" fill="' + line + '"/>' +
        '<rect x="106" y="60" width="26" height="58" rx="5" fill="#0d2a22" stroke="' + line + '"/>' +
        '<rect x="110" y="68" width="18" height="4" rx="2" fill="' + line + '"/>' +
        '<g transform="rotate(14 152 92)"><rect x="140" y="56" width="24" height="62" rx="5" fill="url(#p6g-lib)" opacity=".55"/></g>' +
        '<rect x="40" y="118" width="140" height="7" rx="3.5" fill="' + line + '"/>' +
        '<circle cx="110" cy="24" r="13" stroke="' + G + '" stroke-opacity=".35" stroke-dasharray="3 4"/>' +
        '<path d="M104 24l4.5 4.5L118 19" stroke="' + G + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';
    }
    if (kind === 'tpl') {
      return head +
        '<rect x="52" y="30" width="116" height="88" rx="12" fill="#0d2a22" stroke="' + line + '"/>' +
        '<rect x="52" y="30" width="116" height="22" rx="11" fill="' + soft + '"/>' +
        '<circle cx="66" cy="41" r="3" fill="' + G + '"/><circle cx="78" cy="41" r="3" fill="' + G + '" opacity=".5"/>' +
        '<rect x="66" y="64" width="26" height="16" rx="4" fill="url(#p6g-tpl)" opacity=".85"/>' +
        '<rect x="98" y="64" width="26" height="16" rx="4" fill="' + line + '" opacity=".5"/>' +
        '<rect x="130" y="64" width="26" height="16" rx="4" fill="' + line + '" opacity=".5"/>' +
        '<rect x="66" y="86" width="26" height="16" rx="4" fill="' + line + '" opacity=".5"/>' +
        '<rect x="98" y="86" width="26" height="16" rx="4" fill="url(#p6g-tpl)" opacity=".6"/>' +
        '<rect x="130" y="86" width="26" height="16" rx="4" fill="' + line + '" opacity=".35"/>' +
        '<circle cx="176" cy="112" r="16" fill="#0d2a22" stroke="' + G + '" stroke-width="1.6"/>' +
        '<path d="M176 104v16M168 112h16" stroke="' + G + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '</svg>';
    }
    return head +
      '<ellipse cx="110" cy="128" rx="70" ry="9" fill="' + soft + '"/>' +
      '<circle cx="110" cy="66" r="34" fill="#0d2a22" stroke="' + line + '"/>' +
      '<path d="M110 48v20l13 8" stroke="' + G + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }
  /* 3 عناصر ظاهرة + «و7 غيرها» — الباقي يفتح بالطلب */
  function chipsList(ref, key, list, value, max) {
    max = max || 3;
    var on0 = value || [];
    var open = !!(M.openComp && M.openComp[ref]);
    var shown = [];
    list.forEach(function (x) { if (on0.indexOf(x.id) !== -1) shown.push(x); });
    list.forEach(function (x) { if (shown.length < max && shown.indexOf(x) === -1) shown.push(x); });
    if (open) shown = list;
    var h = '<div class="p6-chips">';
    shown.forEach(function (x) {
      var on = on0.indexOf(x.id) !== -1;
      h += '<button type="button" class="p6-chip' + (on ? ' on' : '') + '" data-p6-act="toggleComp" data-p6-ref="' + ref + '" data-p6-set="' + key + '" data-p6-v="' + esc(x.id) + '">' +
        esc(x[M.lang] || x.id) + (on ? '<i>' + ic('check') + '</i>' : '') + '</button>';
    });
    if (!open && list.length > max) {
      h += '<button type="button" class="p6-chip p6-chip-more" data-p6-act="moreComp" data-p6-ref="' + ref + '">' +
        L('و' + d(list.length - max) + ' غيرها', 'and ' + d(list.length - max) + ' more') + '</button>';
    }
    return h + '</div>';
  }

  /* ---------------- الهيدر ---------------- */
  function head(sub, title, pill, backAct) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + sub + '</small><h1>' + title + '</h1></div>' +
      (pill ? '<span class="v6-count">' + pill + '</span>' : '') +
      '<button type="button" class="v6-back" data-p6-act="' + (backAct || 'home') + '" aria-label="' + L('رجوع', 'Back') + '">' + ic('backR') + '</button></div>';
  }

  /* ============================================================
     شاشة الخطة
     ============================================================ */
  /* ============================================================
     البيت — أبسط شاشة في التطبيق
     صورة كبيرة + سطر واحد يفهمه العميل + «صوّر» في النص.
     التفاصيل كلها (الشارت، الفترات، البلوكات، الأسابيع، الطباعة)
     عايشة زي ما هي ورا مربع «برنامجي» — مفيش حاجة اتشالت.
     ============================================================ */
  function todayKey(plan) {
    if (!plan || !plan.sessions) return '';
    var loc = locate(plan);
    if (!loc || !loc.session) return '';
    var key = '';
    Object.keys(plan.sessions).forEach(function (k) { if (plan.sessions[k] === loc.session) key = k; });
    return key;
  }

  /* رسومات الشاشة — كلها SVG مرسوم في الكود، بنفس هوية ADAM */
  var P6G = '#3ce884', P6SOFT = 'rgba(60,232,132,.16)', P6L = 'rgba(160,200,215,.42)';

  /* ------------------------------------------------------------
     شخصية ADAM الرسمية (من صاحب الشخصية)
     pose sheet: rest · light · moderate · high · max — كل خلية 120×96
     القواعد: لون واحد #e2efe9، من غير خطوط خارجية ولا ملامح،
     والأخضر #4fe08c للشيء اللي الشكل بيتعامل معاه بس (البار/خط الأرض).
     لو محتاج وضع تاني: نطلبه من صاحب الشخصية، مش نرسم شكل جديد.
     ------------------------------------------------------------ */
  var ADAM_POSES = { rest: 0, light: 1, moderate: 2, high: 3, max: 4, run: 5, swim: 6, bike: 7 };
  var ADAM_CHAR = [
    /* rest */
    '<circle cx="60" cy="18" r="8" stroke="none"/><path d="M52 28 Q60 24 68 28 L66 56 Q60 59 54 56 Z" stroke="none"/>' +
    '<path d="M54 32L47 51" stroke-width="7"/><path d="M66 32L73 51" stroke-width="7"/>' +
    '<path d="M57 56L55 86" stroke-width="8.5"/><path d="M63 56L65 86" stroke-width="8.5"/>',
    /* light */
    '<circle cx="61" cy="18" r="8" stroke="none"/><path d="M52 28 Q60 24 68 28 L66 56 Q60 59 54 56 Z" stroke="none"/>' +
    '<path d="M54 32L49 50" stroke-width="7"/><path d="M66 32L72 47" stroke-width="7"/>' +
    '<path d="M57 56L47 84" stroke-width="8.5"/><path d="M63 56L71 82" stroke-width="8.5"/>',
    /* moderate */
    '<circle cx="63" cy="18" r="8" stroke="none"/><path d="M52 28 Q60 24 68 28 L66 56 Q60 59 54 56 Z" stroke="none"/>' +
    '<path d="M54 32L48 46" stroke-width="7"/><path d="M66 32L74 40" stroke-width="7"/>' +
    '<path d="M57 56L49 68" stroke-width="8.5"/><path d="M49 68L55 84" stroke-width="7.5"/>' +
    '<path d="M63 56L68 68" stroke-width="8.5"/><path d="M68 68L62 82" stroke-width="7.5"/>',
    /* high */
    '<circle cx="66" cy="19" r="8" stroke="none"/><path d="M52 28 Q60 24 68 28 L66 56 Q60 59 54 56 Z" stroke="none"/>' +
    '<path d="M54 32L45 42" stroke-width="7"/><path d="M66 32L76 34" stroke-width="7"/>' +
    '<path d="M57 56L46 66" stroke-width="8.5"/><path d="M46 66L54 80" stroke-width="7.5"/>' +
    '<path d="M63 56L72 62" stroke-width="8.5"/><path d="M72 62L66 80" stroke-width="7.5"/>',
    /* max */
    '<circle cx="69" cy="20" r="8" stroke="none"/><path d="M52 28 Q60 24 68 28 L66 56 Q60 59 54 56 Z" stroke="none"/>' +
    '<path d="M54 32L42 38" stroke-width="7"/><path d="M66 32L79 30" stroke-width="7"/>' +
    '<path d="M57 56L43 62" stroke-width="8.5"/><path d="M43 62L52 78" stroke-width="7.5"/>' +
    '<path d="M63 56L75 56" stroke-width="8.5"/><path d="M75 56L70 78" stroke-width="7.5"/>',
    /* run — جري: الجسم مايل للأمام، دراع قدام متني ودراع ورا، رجل قدام ورجل ممدودة ورا */
    '<path d="M18 88H102" stroke="#4fe08c" stroke-width="3" stroke-linecap="round" opacity=".75" fill="none"/>' +
    '<circle cx="62" cy="17" r="8" stroke="none"/><path d="M54 27 Q62 22 70 27 L68 54 Q62 57 56 54 Z" stroke="none"/>' +
    '<path d="M56 31L49 41L57 47" stroke-width="7"/><path d="M68 31L77 40" stroke-width="7"/>' +
    '<path d="M58 54L49 65" stroke-width="8.5"/><path d="M49 65L55 80" stroke-width="7.5"/>' +
    '<path d="M66 54L76 66" stroke-width="8.5"/><path d="M76 66L71 82" stroke-width="7.5"/>',
    /* swim — سباحة حرة: الجسم أفقي، دراع ممدود قدام، والخط الأخضر هو الماء */
    '<path d="M8 62Q26 57 44 60T78 58T112 62" stroke="#4fe08c" stroke-width="3.2" stroke-linecap="round" opacity=".8" fill="none"/>' +
    '<path d="M14 70Q30 66 46 69T80 67T108 70" stroke="#4fe08c" stroke-width="2.2" stroke-linecap="round" opacity=".4" fill="none"/>' +
    '<circle cx="30" cy="38" r="8" stroke="none"/><path d="M38 36 Q54 32 72 42 L70 52 Q52 50 38 48 Z" stroke="none"/>' +
    '<path d="M38 38L18 30" stroke-width="7"/><path d="M44 47L54 57" stroke-width="7"/>' +
    '<path d="M70 44L90 40" stroke-width="8.5"/><path d="M90 40L104 44" stroke-width="7.5"/>' +
    '<path d="M70 50L90 55" stroke-width="8.5"/><path d="M90 55L104 52" stroke-width="7.5"/>',
    /* bike — دراجة: العجل والفرام أخضر (الشيء اللي بيتعامل معاه)، والجسم أبيض */
    '<circle cx="46" cy="76" r="11" stroke="#4fe08c" stroke-width="3.4" fill="none" opacity=".85" stroke-opacity=".85"/>' +
    '<circle cx="92" cy="76" r="11" stroke="#4fe08c" stroke-width="3.4" fill="none" opacity=".85" stroke-opacity=".85"/>' +
    '<path d="M46 76L62 54L92 76M62 54L84 54" stroke="#4fe08c" stroke-width="3" fill="none" opacity=".7" stroke-opacity=".7"/>' +
    '<circle cx="34" cy="27" r="8" stroke="none"/><path d="M42 33 Q58 31 70 41 L66 51 Q52 43 40 43 Z" stroke="none"/>' +
    '<path d="M44 37L66 45" stroke-width="7"/>' +
    '<path d="M66 49L58 63" stroke-width="8.5"/><path d="M58 63L50 73" stroke-width="7.5"/>' +
    '<path d="M68 49L78 61" stroke-width="8.5"/><path d="M78 61L72 73" stroke-width="7.5"/>'
  ];
  /* بترسم الشخصية جوّه viewBox 390×190، رجليها على خط الأرض */
  function adamFigure(pose, fade) {
    var i = ADAM_POSES[pose];
    if (i == null) i = ADAM_POSES.high;
    var sc = 1.9, baseX = 60, baseY = 86;
    return '<g transform="translate(' + (195 - baseX * sc) + ' ' + (170 - baseY * sc) + ') scale(' + sc + ')"' + (fade || '') +
      ' fill="#e2efe9" stroke="#e2efe9" stroke-linecap="round" stroke-linejoin="round">' + ADAM_CHAR[i] + '</g>';
  }

  /* ------------------------------------------------------------
     كارت الرحلة — نسخة (ب)
     نفس الكارت، بس بدل الأيقونة الخطية الصغيرة: شخصية ADAM في
     الوضع اللي يخص الرحلة، بنفس نسب الـpose sheet.
     ------------------------------------------------------------ */
  function figureSvg(pose, h) {
    var i = ADAM_POSES[pose];
    if (i == null) i = ADAM_POSES.high;
    return '<svg class="p6j-fig" viewBox="0 0 120 96" width="' + Math.round(h * 120 / 96) + '" height="' + h +
      '" fill="none" aria-hidden="true"><g fill="#e2efe9" stroke="#e2efe9" stroke-linecap="round" stroke-linejoin="round"' +
      ' transform="translate(60 88) scale(1.26) translate(-60 -88)">' +
      ADAM_CHAR[i] + '</g></svg>';
  }

  function journeyCard(o) {
    return '<article class="v6-card p6j">' +
      '<div class="p6j-top">' +
      '<div class="p6j-txt"><b class="p6j-num">' + o.num + '</b>' +
      '<span class="p6j-name">' + esc(o.name) + '</span>' +
      '<small class="p6j-sub">' + esc(o.sub) + '</small></div>' +
      '<span class="p6j-art">' + figureSvg(o.pose, o.h || 96) + '</span>' +
      '</div>' +
      '<div class="p6j-stats">' + o.stats.map(function (x) {
        return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>';
      }).join('') + '</div></article>';
  }

  function journeyCards(h) {
    var cards = [
      { pose: 'run', num: d(10) + ' ' + L('كم', 'km'), name: L('رحلة الـ10 كم', 'The 10K journey'),
        sub: L('3 مراحل · 8 أسابيع', '3 phases · 8 weeks'),
        stats: [[d(3), L('مراحل', 'phases')], [d(24), L('حصة', 'sessions')], [L('مبتدئ', 'Beginner'), L('المستوى', 'level')]] },
      { pose: 'swim', num: d(1) + ' ' + L('كم', 'km'), name: L('اسبح كيلو كامل', 'Swim a full kilometre'),
        sub: L('3 مراحل · 6 أسابيع', '3 phases · 6 weeks'),
        stats: [[d(3), L('مراحل', 'phases')], [d(18), L('حصة', 'sessions')], [L('مبتدئ', 'Beginner'), L('المستوى', 'level')]] },
      { pose: 'bike', num: d(50) + ' ' + L('كم', 'km'), name: L('دراجة 50 كم', 'Ride 50 km'),
        sub: L('3 مراحل · 10 أسابيع', '3 phases · 10 weeks'),
        stats: [[d(3), L('مراحل', 'phases')], [d(30), L('حصة', 'sessions')], [L('متوسط', 'Intermediate'), L('المستوى', 'level')]] }
    ];
    var hh = h || 96;
    return '<div class="p6j-list">' + cards.map(function (c) { c.h = hh; return journeyCard(c); }).join('') + '</div>';
  }

  function heroArt(st) {
    var defs = '<defs>' +
      '<radialGradient id="p6h-glow" cx="50%" cy="38%" r="62%">' +
      '<stop offset="0" stop-color="#cfe8e0" stop-opacity=".12"/><stop offset="1" stop-color="#cfe8e0" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="p6h-body" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#1d5142"/><stop offset="1" stop-color="#0b1f19"/></linearGradient>' +
      '<linearGradient id="p6h-lime" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#7bfab4"/><stop offset="1" stop-color="#1fbb63"/></linearGradient>' +
      '</defs>';
    var open = '<svg viewBox="0 0 390 190" fill="none" aria-hidden="true">' + defs +
      '<rect width="390" height="190" fill="url(#p6h-glow)"/>' +
      '<path d="M126 172H264" stroke="' + P6G + '" stroke-width="3.6" stroke-linecap="round" opacity=".9"/>' +
      '<circle cx="272" cy="163" r="11" fill="none" stroke="' + P6G + '" stroke-width="3.4" opacity=".8"/>' +
      '<circle cx="272" cy="163" r="3.4" fill="' + P6G + '" opacity=".8"/>';

    if (st === 'error') {
      return open +
        '<path d="M195 34 253 138H137z" fill="#2a1f0d" stroke="#e2a83c" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<path d="M195 74v26" stroke="#f0c06a" stroke-width="4.4" stroke-linecap="round"/>' +
        '<circle cx="195" cy="114" r="3.8" fill="#f0c06a"/></svg>';
    }
    if (st === 'locked') {
      return open +
        '<rect x="165" y="82" width="60" height="50" rx="14" fill="#122f27" stroke="' + P6G + '" stroke-opacity=".6" stroke-width="2.6"/>' +
        '<path d="M177 82V66a18 18 0 0 1 36 0v16" stroke="' + P6G + '" stroke-opacity=".85" stroke-width="3.2" stroke-linecap="round"/>' +
        '<circle cx="195" cy="104" r="5" fill="' + P6G + '"/><path d="M195 109v9" stroke="' + P6G + '" stroke-width="3.2" stroke-linecap="round"/></svg>';
    }
    if (st === 'load') {
      return open +
        '<circle cx="195" cy="92" r="30" stroke="' + P6G + '" stroke-opacity=".22" stroke-width="3.2"/>' +
        '<path d="M195 62a30 30 0 0 1 30 30" stroke="' + P6G + '" stroke-width="3.2" stroke-linecap="round"/></svg>';
    }

    var fade = st === 'empty' ? ' opacity=".5"' : '';
    var fig = adamFigure('high', fade);
    if (st === 'empty') {
      return open + fig +
        '<circle cx="300" cy="62" r="21" fill="#0b1f19" stroke="url(#p6h-lime)" stroke-width="2.8"/>' +
        '<path d="M300 52v20M290 62h20" stroke="' + P6G + '" stroke-width="3.6" stroke-linecap="round"/></svg>';
    }
    return open + fig + '</svg>';
  }

  function tileArt(kind) {
    var o = '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true">' +
      '<defs><linearGradient id="p6t-' + kind + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#7bfab4"/><stop offset="1" stop-color="#1fbb63"/></linearGradient></defs>';
    var end = '</svg>';
    if (kind === 'cam') {
      return o +
        '<rect x="9" y="30" width="82" height="50" rx="15" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2.4"/>' +
        '<path d="M35 30l6-10h18l6 10" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<circle cx="50" cy="55" r="16" fill="#07160f" stroke="url(#p6t-cam)" stroke-width="3"/>' +
        '<circle cx="50" cy="55" r="6.5" fill="url(#p6t-cam)" opacity=".9"/>' +
        '<circle cx="77" cy="41" r="3.2" fill="' + P6G + '"/>' +
        '<path d="M18 18 12 12M82 18 88 12" stroke="' + P6G + '" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>' + end;
    }
    if (kind === 'food') {
      return o +
        '<path d="M20 52h60a30 30 0 0 1-60 0z" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M30 52c0-6 5-10 5-10M50 52c0-6 5-10 5-10M70 52c0-6 5-10 5-10" stroke="' + P6G + '" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M38 34c5-4 5-9 0-13M52 32c5-4 5-9 0-13M66 34c5-4 5-9 0-13" stroke="url(#p6t-food)" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="50" cy="86" rx="26" ry="4" fill="' + P6G + '" opacity=".12"/>' + end;
    }
    if (kind === 'gym') {
      return o +
        '<rect x="16" y="16" width="8" height="66" rx="4" fill="' + P6L + '" opacity=".55"/>' +
        '<rect x="24" y="46" width="28" height="36" rx="5" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2.2"/>' +
        '<path d="M30 56h16M30 64h16M30 72h16" stroke="' + P6G + '" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M24 26h34" stroke="' + P6L + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="60" cy="26" r="4.5" stroke="url(#p6t-gym)" stroke-width="2.6"/>' +
        '<path d="M64 31v18" stroke="' + P6G + '" stroke-opacity=".6" stroke-width="2.2" stroke-dasharray="3 3"/>' +
        '<rect x="54" y="50" width="22" height="9" rx="4.5" fill="url(#p6t-gym)"/>' + end;
    }
    if (kind === 'sheet') {
      return o +
        '<rect x="25" y="11" width="50" height="78" rx="9" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2.2"/>' +
        '<rect x="34" y="22" width="24" height="4.5" rx="2.2" fill="url(#p6t-sheet)"/>' +
        '<rect x="34" y="34" width="32" height="4" rx="2" fill="' + P6L + '" opacity=".5"/>' +
        '<rect x="34" y="44" width="26" height="4" rx="2" fill="' + P6L + '" opacity=".5"/>' +
        '<rect x="34" y="54" width="30" height="4" rx="2" fill="' + P6L + '" opacity=".5"/>' +
        '<rect x="34" y="64" width="20" height="4" rx="2" fill="' + P6L + '" opacity=".5"/>' +
        '<circle cx="72" cy="76" r="11" fill="#0b1f19" stroke="url(#p6t-sheet)" stroke-width="2.4"/>' +
        '<path d="M67 76l3.6 3.6L78 71" stroke="' + P6G + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' + end;
    }
    if (kind === 'lab') {
      return o +
        '<path d="M38 16v40a12 12 0 0 0 24 0V16z" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M38 44h24" stroke="' + P6L + '" stroke-width="2.2" opacity=".6"/>' +
        '<path d="M38 52a12 12 0 0 0 24 0v-2H38z" fill="url(#p6t-lab)" opacity=".75"/>' +
        '<rect x="34" y="9" width="32" height="7" rx="3.5" fill="' + P6L + '" opacity=".7"/>' +
        '<path d="M72 30c4.5 5.5 7 9 7 12a7 7 0 0 1-14 0c0-3 2.5-6.5 7-12z" fill="url(#p6t-lab)" opacity=".8"/>' + end;
    }
    if (kind === 'cal') {
      return o +
        '<rect x="16" y="20" width="68" height="64" rx="11" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2.2"/>' +
        '<rect x="16" y="20" width="68" height="18" rx="11" fill="' + P6SOFT + '"/>' +
        '<path d="M32 14v10M68 14v10" stroke="' + P6L + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<rect x="26" y="46" width="14" height="10" rx="3" fill="url(#p6t-cal)"/>' +
        '<rect x="44" y="46" width="14" height="10" rx="3" fill="' + P6L + '" opacity=".45"/>' +
        '<rect x="62" y="46" width="14" height="10" rx="3" fill="' + P6L + '" opacity=".45"/>' +
        '<rect x="26" y="62" width="14" height="10" rx="3" fill="' + P6L + '" opacity=".45"/>' +
        '<rect x="44" y="62" width="14" height="10" rx="3" fill="url(#p6t-cal)" opacity=".6"/>' +
        '<rect x="62" y="62" width="14" height="10" rx="3" fill="' + P6L + '" opacity=".3"/>' + end;
    }
    if (kind === 'lib') {
      return o +
        '<ellipse cx="50" cy="86" rx="30" ry="4" fill="' + P6SOFT + '"/>' +
        '<rect x="22" y="38" width="16" height="44" rx="4" fill="url(#p6t-lib)" opacity=".85"/>' +
        '<rect x="42" y="30" width="16" height="52" rx="4" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2"/>' +
        '<rect x="46" y="38" width="9" height="3" rx="1.5" fill="' + P6L + '"/>' +
        '<rect x="62" y="44" width="16" height="38" rx="4" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2"/>' +
        '<rect x="66" y="52" width="9" height="3" rx="1.5" fill="' + P6L + '"/>' +
        '<circle cx="50" cy="16" r="9" stroke="' + P6G + '" stroke-opacity=".4" stroke-width="2" stroke-dasharray="3 3"/>' +
        '<path d="M46 16l3 3 5-6" stroke="' + P6G + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' + end;
    }
    if (kind === 'calc') {
      return o +
        '<rect x="26" y="12" width="48" height="76" rx="11" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2.2"/>' +
        '<rect x="33" y="20" width="34" height="16" rx="5" fill="' + P6SOFT + '"/>' +
        '<rect x="38" y="27" width="20" height="3" rx="1.5" fill="' + P6G + '" opacity=".8"/>' +
        '<g fill="' + P6L + '" opacity=".55"><rect x="33" y="44" width="10" height="9" rx="3"/><rect x="45" y="44" width="10" height="9" rx="3"/>' +
        '<rect x="57" y="44" width="10" height="9" rx="3"/><rect x="33" y="57" width="10" height="9" rx="3"/>' +
        '<rect x="45" y="57" width="10" height="9" rx="3"/><rect x="33" y="70" width="10" height="9" rx="3"/></g>' +
        '<rect x="57" y="57" width="10" height="22" rx="3" fill="url(#p6t-calc)"/>' + end;
    }
    /* dumbbell + حركة */
    return o +
      '<rect x="20" y="44" width="60" height="9" rx="4.5" fill="' + P6L + '" opacity=".55"/>' +
      '<rect x="14" y="30" width="12" height="37" rx="5" fill="url(#p6t-run)"/>' +
      '<rect x="74" y="30" width="12" height="37" rx="5" fill="url(#p6t-run)"/>' +
      '<rect x="30" y="34" width="9" height="29" rx="4" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2"/>' +
      '<rect x="61" y="34" width="9" height="29" rx="4" fill="#0d2a22" stroke="' + P6L + '" stroke-width="2"/>' +
      '<path d="M22 18c4-4 10-4 14 0M64 18c4-4 10-4 14 0" stroke="' + P6G + '" stroke-opacity=".4" stroke-width="2.4" stroke-linecap="round"/>' + end;
  }

  function shotSheet() {
    var kinds = [
      { id: 'food', art: 'food', ar: 'أكل', en: 'Food' },
      { id: 'gym', art: 'gym', ar: 'جهاز جيم', en: 'Gym machine' },
      { id: 'sheet', art: 'sheet', ar: 'ورقة تمرين', en: 'Workout sheet' },
      { id: 'lab', art: 'lab', ar: 'تحليل', en: 'Lab report' }
    ];
    var h = '<div class="v6-card p6-sheet">' +
      '<div class="p6-sheet-h"><b>' + L('صوّر إيه؟', 'Snap what?') + '</b>' +
      '<button type="button" class="p6-x" data-p6-act="shotClose" aria-label="' + L('إغلاق', 'Close') + '">' + ic('x') + '</button></div>' +
      '<div class="p6-shots">';
    kinds.forEach(function (k) {
      h += '<button type="button" class="p6-shotk' + (M.shotKind === k.id ? ' on' : '') + '" data-p6-act="shotPick" data-p6-v="' + k.id + '">' +
        '<span class="p6-sk-art">' + tileArt(k.art) + '</span><b>' + esc(k[M.lang] || k.ar) + '</b></button>';
    });
    h += '</div>' +
      '<p class="p6-sheet-n">' + L('بيقرا الصورة، ويترجم لو إنجليزي، ويشرحها، ويحسب لك.', 'It reads the picture, translates it, explains it and does the numbers.') + '</p>' +
      '<button type="button" class="v6-btn block" disabled>' + ic('img') + L('صوّر', 'Snap') + '</button>' +
      '<p class="p6-sheet-why">' + L('القارئ قيد التجربة، وسنفعّله بمجرد اكتماله', 'The reader is still being tested — it opens as soon as it is ready') + '</p>' +
      '</div>';
    return h;
  }

  function homeView() {
    var plan = M.plan;
    var lead = !!(M.pctx && M.pctx.lead);
    var st = 'ready';
    if (M.pctx && M.pctx.denied) st = 'locked';
    else if (M.error) st = 'error';
    else if (!M.loaded && !plan) st = 'load';
    else if (!plan) st = 'empty';

    var line = '', act = 'toProg';
    if (st === 'load') {
      line = L('نجهّز خطتك…', 'Getting your plan ready…');
      act = '';
    } else if (st === 'error') {
      line = L('تعذّر تحميل خطتك', 'Could not load your plan');
      act = 'reload';
    } else if (st === 'locked') {
      line = L('هذه الخطة غير متاحة لحسابك', 'This plan is not on your account');
      act = '';
    } else if (st === 'empty') {
      line = L('لا توجد خطة بعد', 'No plan yet');
      act = 'templates';
    } else {
      var loc = locate(plan);
      var tk = todayKey(plan);
      if (loc && loc.entry) {
        line = fill(L('أسبوع {w} من {n}', 'Week {w} of {n}'), { w: d(loc.entry.n + 1), n: d(loc.total) }) +
          ' · ' + (tk ? L('تمرين اليوم جاهز', 'today’s workout is ready') : L('اليوم راحة', 'rest today'));
        act = tk ? 'toToday' : 'toProg';
      } else if (loc && loc.before) {
        line = fill(L('الموسم يبدأ بعد {n} يوم', 'Season starts in {n} days'), { n: d(loc.days) });
        act = 'toProg';
      } else if (loc && loc.after) {
        line = L('خلص الموسم', 'Season finished');
        act = 'toProg';
      } else {
        line = L('خطتك جاهزة', 'Your plan is ready');
        act = 'toProg';
      }
    }

    var h = '';
    h += '<' + (act ? 'button type="button" data-p6-act="' + act + '"' : 'div') + ' class="p6-hero2' + (act ? '' : ' is-static') + '">' +
      '<span class="p6-h2art">' + heroArt(st) + '</span>' +
      '<span class="p6-h2line">' + line + '</span>' +
      (act === 'reload' || act === 'templates' ? '<span class="p6-h2cta">' + (act === 'reload' ? L('حاول مرة أخرى', 'Try again') : L('اختر قالبًا', 'Pick a template')) + '</span>' : '') +
      '</' + (act ? 'button' : 'div') + '>';

    if (st !== 'load') {
      h += '<button type="button" class="p6-shot' + (M.shot ? ' on' : '') + '" data-p6-act="shot">' +
        '<span class="p6-shot-art">' + tileArt('cam') + '</span>' +
        '<span class="p6-shot-t"><b>' + L('صوّر', 'Snap') + '</b><small>' + L('أي شيء وسأقرأه', 'Anything, I read it') + '</small></span>' +
        '</button>';
      if (M.shot) h += shotSheet();
    }

    if (st !== 'load') {
      var tiles = [
        { act: (st === 'ready' && todayKey(plan)) ? 'toToday' : 'toProg', art: 'run', label: L('تمريني', 'My workout') },
        { act: 'toProg', art: 'cal', label: L('برنامجي', 'My programme') },
        { act: 'toLib', art: 'lib', label: L('المكتبة', 'Library') },
        { act: 'toCalc', art: 'calc', label: L('الحاسبات', 'Calculators') }
      ];
      h += '<div class="p6-biggrid">';
      tiles.forEach(function (t) {
        h += '<button type="button" class="p6-bigtile" data-p6-act="' + t.act + '">' +
          '<span class="p6-bt-art">' + tileArt(t.art) + '</span><b>' + t.label + '</b></button>';
      });
      h += '</div>';
    }
    if (M.msg) h += msgHtml();
    return h;
  }

  function planScreen() {
    if (M.view === 'home') return homeView();
    if (M.view === 'session') return sessionView();
    if (M.view === 'day') return dayView();
    if (M.view === 'templates') return templatesView();
    if (M.view === 'picker') return pickerView();
    if (M.view === 'presets') return presetsView();
    if (M.view === 'print') return printView();
    var hp = !!M.plan;
    if (M.view === 'musclemap') return mmScreen();
    if (hp && M.view === 'season') return seasonView();
    if (hp && M.view === 'weeks') return weeksView();
    if (hp && M.view === 'week') return weekView();
    if (hp && M.view === 'progress') return progressView();
    if (hp && M.view === 'bank') return bankView();
    return planMain();
  }

  function planMain() {
    var plan = M.plan;
    var h = head(L('المخطط الموسمي', 'Season plan'), L('برنامجي', 'My programme'),
      '', 'planHome');

    if (M.error) {
      return h + '<div class="v6-card">' + emptyCard('warn', L('تعذّر تحميل المخطط', 'Could not load the plan'),
        esc(M.error), btn(L('إعادة المحاولة', 'Try again'), 'reload', { cls: 'block' })) + '</div>';
    }
    if (!M.loaded && !plan) {
      return h + '<div class="v6-card p6-loading"><span class="p6-spin"></span>' + L('جارٍ تحميل المخطط…', 'Loading the plan…') + '</div>';
    }
    if (!plan) {
      return h + '<div class="v6-card">' + emptyCard('tpl', L('لا يوجد مخطط بعد', 'No plan yet'),
        L('اختر قالبًا جاهزًا أو ابدأ الكتابة بنفسك.', 'Pick a ready template or start writing your own.'),
        '<div class="p6-actions">' + btn(L('قوالب جاهزة', 'Ready templates'), 'templates', { icon: 'tpl' }) +
        btn(L('ابدأ من الصفر', 'Start blank'), 'blank', { cls: 'ghost', icon: 'plus' }) + '</div>', 'tpl') + '</div>' +
        (M.msg ? msgHtml() : '');
    }

    var lead = !!(M.pctx && M.pctx.lead);
    var flat = weeksFlat(plan);
    var h2 = '';

    if (!lead) {
      h2 += notice('lock', L('هذا المخطط للقراءة فقط · والتعديل للمدرب الرئيسي.', 'Read-only; only the lead coach can edit it.'), 'is-warn');
    }

    /* المزيد — لوح مفتوح فوق الكل */
    if (M.more) h2 += moreSheet(plan, lead);

    /* أرضية واحدة: رقم كبير + سطر + صورة اليوم + 3 صفوف */
    h2 += heroFlat(plan);

    h2 += '<div class="p6-flatrows">' +
      flatRow('goSeason', L('الموسم', 'Season'), seasonSub(plan)) +
      flatRow('goWeeks', L('الأسابيع والبلوكات', 'Weeks and blocks'),
        fill(L('{n} أسبوع في {p} فترة', '{n} weeks in {p} periods'), { n: d(flat.length), p: d(plan.periods.length) })) +
      flatRow('goProgress', L('التقدّم', 'Progress'), L('شدة الحمل على مدار الموسم', 'Load across the season')) +
      flatRow('moreSheet', L('المزيد', 'More'), L('بنك التمرينات · طباعة · قوالب · حفظ', 'Session bank · print · templates · save')) +
      '</div>';

    h2 += '<div class="p6-endpad"></div>';
    if (lead && M.dirty) {
      h2 += '<div class="p6-dirty">' + ic('warn') + '<span>' + L('توجد تعديلات غير محفوظة', 'Unsaved changes') + '</span>' +
        '<button type="button" class="p6-dirty-save" data-p6-act="save">' + L('احفظ', 'Save') + '</button></div>';
    }
    if (M.msg) h2 += msgHtml();
    return h + h2;
  }

  /* ---------------- برنامجي: أرضية واحدة ---------------- */
  function heroFlat(plan) {
    var loc = locate(plan);
    var flat = weeksFlat(plan);
    var h = '<section class="p6-flat">';
    if (!flat.length) {
      return h + '<div class="p6-big">0</div>' +
        '<p class="p6-bigsub">' + L('لا توجد أسابيع بعد', 'No weeks yet') + '</p>' +
        '<button type="button" class="p6-cta" data-p6-act="goWeeks">' + L('أضف أول أسبوع', 'Add the first week') + '</button></section>';
    }
    var big = '', sub = '', lab = L('باقي', 'left');
    if (loc && loc.entry) {
      big = d(Math.max(1, loc.total - loc.entry.n));
      sub = L('أسبوع', 'weeks') + ' · ' + fill(L('الأسبوع {n} من {t} · {p}', 'week {n} of {t} · {p}'), {
        n: d(loc.entry.n + 1), t: d(loc.total), p: esc(periodType(loc.entry.period.type)[M.lang])
      });
    } else if (loc && loc.before) {
      big = d(loc.days);
      lab = L('باقي', 'left');
      sub = L('يوم على بداية الموسم', 'days to the season start');
    } else {
      big = '—';
      sub = L('انتهى الموسم', 'Season finished');
    }
    h += '<div class="p6-biglab">' + lab + '</div><div class="p6-big">' + big + '</div><p class="p6-bigsub">' + sub + '</p>';
    h += statsRow(plan);

    var it = loc && loc.session && loc.session.items && loc.session.items[0];
    if (it) {
      if (!M.lib) ensureLib();
      var src = itemMedia(it);
      if (src) h += '<div class="p6-heroimg">' + mediaTag(src, 'p6-heroimg-i', itemMediaAnim(it), itemMediaFb(it), true) + '</div>';
    }
    var line = loc && loc.session ? (pv(loc.session.title) || '') : L('اليوم راحة', 'Rest today');
    h += '<p class="p6-todayline">' + esc(line) + '</p>';
    if (loc && loc.entry) {
      h += '<button type="button" class="p6-cta" data-p6-act="openWeekNow">' + L('افتح الأسبوع', 'Open the week') + ic('back') + '</button>';
    } else {
      h += '<button type="button" class="p6-cta" data-p6-act="goSeason">' + L('افتح الموسم', 'Open the season') + ic('back') + '</button>';
    }
    h += weekDaysList(plan, loc);
    return h + '</section>';
  }

  function statsRow(plan) {
    var items = [
      { v: d(weeksFlat(plan).length), k: L('أسبوع في الموسم', 'weeks in the season') },
      { v: d(plan.periods.length), k: L('فترة', 'periods') },
      { v: d(Object.keys(plan.sessions || {}).length), k: L('تمرينة', 'sessions') }
    ];
    return '<div class="p6-stats">' + items.map(function (x) {
      return '<div class="p6-stat"><b>' + x.v + '</b><span>' + x.k + '</span></div>';
    }).join('') + '</div>';
  }

  /* أيام الأسبوع الحالي — صفوف نصية على الأرضية، مش كروت */
  function weekDaysList(plan, loc) {
    if (!loc || !loc.entry) return '';
    var e = loc.entry, w = e.week;
    var h = '<div class="p6-dlist">';
    for (var k = 0; k < 7; k++) {
      var dt = addDays(plan.start, e.n * 7 + k);
      var key = (w.days || [])[k] || '';
      var sess = key ? (plan.sessions || {})[key] : null;
      var isToday = stamp(dt) === TODAY;
      h += '<button type="button" class="p6-drow' + (isToday ? ' is-today' : '') + '" data-p6-act="day" data-p6-n="' + e.n + ':' + k + '">' +
        '<span class="p6-dd">' + DAYS_MINI[weekdayIndex(dt)] + '</span>' +
        '<span class="p6-dn">' + d(dt.getDate()) + '</span>' +
        '<span class="p6-dt">' + esc(sess ? (pv(sess.title) || '•') : L('راحة', 'Rest')) + '</span>' +
        (isToday ? '<span class="p6-dnow">' + L('اليوم', 'Today') + '</span>' : '') + '</button>';
    }
    return h + '</div>';
  }

  function flatRow(act, title, sub) {
    return '<button type="button" class="p6-lrow" data-p6-act="' + act + '">' +
      '<span class="p6-lt"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' +
      ic('back') + '</button>';
  }

  /* صورة اليوم: أول تمرين في تمرينة اليوم، من مساره هو (WebP متحرك) */
  function heroTodayArt(sess) {
    var it = sess && sess.items && sess.items[0];
    if (!it) return ic('cal');
    if (!M.lib) ensureLib();
    var src = itemMedia(it);
    if (!src) return ic('cal');
    return mediaTag(src, 'p6-h2-img', itemMediaAnim(it), itemMediaFb(it));
  }

  function seasonSub(plan) {
    var t = esc(pv(plan.title) || L('بدون اسم', 'No name'));
    return t + ' · ' + d(weeksFlat(plan).length) + ' ' + L('أسبوع', 'weeks');
  }

  function menuRow(act, icon, title, sub) {
    return '<button type="button" class="p6-mrow" data-p6-act="' + act + '">' +
      '<span class="p6-mrow-i">' + ic(icon) + '</span>' +
      '<span class="p6-mrow-t"><b>' + title + '</b><small>' + sub + '</small></span>' +
      '<span class="p6-mrow-go">' + ic('back') + '</span></button>';
  }

  function moreSheet(plan, lead) {
    return '<div class="v6-card p6-sheet">' +
      '<div class="p6-sheet-h"><b>' + L('المزيد', 'More') + '</b>' +
      '<button type="button" class="p6-x" data-p6-act="moreClose" aria-label="' + L('إغلاق', 'Close') + '">' + ic('x') + '</button></div>' +
      '<div class="p6-morelist">' +
      menuRow('goBank', 'book', L('بنك التمرينات', 'Session bank'), fill(L('{n} تمرينة', '{n} sessions'), { n: d(Object.keys(plan.sessions || {}).length) })) +
      menuRow('print', 'print', L('طباعة وتصدير', 'Print and export'), L('ملف PDF · Word · Excel', 'PDF · Word · Excel file')) +
      menuRow('templates', 'tpl', L('قوالب جاهزة', 'Ready templates'), L('ابدأ من قالب واحفظ وقتك', 'Start from a template')) +
      (lead ? menuRow('saveTpl', 'copy', L('احفظ كقالب', 'Save as template'), L('احفظ هذا الموسم لاستخدامه مرة أخرى', 'Reuse this season later')) : '') +
      (lead ? menuRow('save', 'save', L('احفظ المخطط', 'Save plan'), L('يحفظ كل التعديلات', 'Saves all changes')) : '') +
      '</div></div>';
  }

  /* ---------------- شاشات لوحدها ---------------- */
  /* ملخص الموسم — يملأ الفراغ تحت الكارت بأرقام حقيقية من نفس المخطط */
  function seasonSummary(plan) {
    var flat = weeksFlat(plan);
    var loc = locate(plan);
    var rows = [];
    if (plan.start) rows.push([L('تاريخ البداية', 'Start'), dfmt(plan.start)]);
    if (plan.start && flat.length) rows.push([L('تاريخ النهاية', 'End'), dfmt(stamp(addDays(plan.start, flat.length * 7 - 1)))]);
    rows.push([L('إجمالي الأسابيع', 'Total weeks'), d(flat.length)]);
    if (loc && loc.entry) rows.push([L('الأسبوع الحالي', 'Current week'), fill(L('{n} من {m}', '{n} of {m}'), { n: d(loc.entry.n + 1), m: d(loc.total) })]);
    var sess = Object.keys(plan.sessions || {}).length;
    if (sess) rows.push([L('جلسات في البنك', 'Sessions in the bank'), d(sess)]);
    if (!rows.length) return '';
    return '<section class="v6-card p6-res"><div class="v6-card-h"><b>' + L('ملخص الموسم', 'Season summary') + '</b></div>' +
      rows.map(function (r) {
        return '<div class="p6-res-line"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>';
      }).join('') + '</section>';
  }

  /* اسم مختصر للشريط: الجزء اللي قبل «—» — العنوان الكامل في قايمة الجلسات تحت */
  function shortTitle(t) {
    var x = String(t == null ? '' : t).trim();
    if (!x) return '';
    var i = x.indexOf('—');
    if (i > 2) x = x.slice(0, i).trim();
    return x;
  }

  /* جلسات الأسبوع السبع — تحت شريط الأيام بدل الفراغ */
  function weekSessions(w, idx) {
    var plan = M.plan, out = '';
    for (var k = 0; k < 7; k++) {
      var dt = addDays(plan.start, idx * 7 + k);
      var key = (w.days || [])[k] || '';
      var sess = key ? (plan.sessions || {})[key] : null;
      var n = sess && sess.items ? sess.items.length : 0;
      var meta = sess ? (n ? d(n) + ' ' + (n === 1 ? L('تمرين', 'exercise') : (n === 2 ? L('تمرينان', 'two exercises') : (n >= 11 ? L('تمرينًا', 'exercises') : L('تمارين', 'exercises')))) : L('جلسة', 'Session'))
        : L('يوم راحة', 'Rest day');
      out += '<div class="p6-srow' + (sess ? '' : ' is-rest') + '">' +
        '<span class="p6-sd"><b>' + DAYS_MINI[weekdayIndex(dt)] + '</b>' + d(dt.getDate()) + ' ' + (M.lang === 'en' ? EN_MON : AR_MON)[dt.getMonth()] + '</span>' +
        '<span class="p6-st"><b>' + esc(sess ? (pv(sess.title) || L('جلسة', 'Session')) : L('راحة', 'Rest')) + '</b><small>' + esc(meta) + '</small></span>' +
        (sess ? '<button type="button" class="p6-sgo" data-p6-act="day" data-p6-n="' + idx + ':' + k + '" aria-label="' + esc(L('افتح اليوم', 'Open the day')) + '">' + ic('back') + '</button>' : '') +
        '</div>';
    }
    return '<section class="v6-card p6-slist"><div class="v6-card-h"><b>' + L('جلسات الأسبوع', 'Sessions this week') + '</b></div>' + out + '</section>';
  }

  function seasonView() {
    var h = head(L('المخطط الموسمي', 'Season plan'), L('الموسم', 'Season'), '', 'backToPlan');
    h += seasonCard(M.plan, !!(M.pctx && M.pctx.lead));
    h += seasonSummary(M.plan);
    if (M.msg) h += msgHtml();
    return h + '<div class="p6-endpad" style="height:16px" aria-hidden="true"></div>';
  }

  function weeksView() {
    var plan = M.plan, lead = !!(M.pctx && M.pctx.lead);
    var h = head(L('المخطط الموسمي', 'Season plan'), L('الأسابيع والبلوكات', 'Weeks and blocks'),
      '<b>' + d(weeksFlat(plan).length) + '</b> ' + L('أسبوع', 'weeks'), 'backToPlan');
    h += periodsHtml(plan, lead);
    if (lead) h += '<div class="p6-actions">' + btn(L('+ فترة جديدة', '+ New period'), 'addPeriod', { cls: 'ghost' }) + '</div>';
    if (M.msg) h += msgHtml();
    return h;
  }

  function weekView() {
    var plan = M.plan, lead = !!(M.pctx && M.pctx.lead);
    var flat = weeksFlat(plan);
    var idx = Math.max(0, Math.min(flat.length - 1, Number(M.weekIdx) || 0));
    if (!flat[idx]) { M.view = 'weeks'; return weeksView(); }
    var h = head(L('المخطط الموسمي', 'Season plan'), fill(L('أسبوع {n}', 'Week {n}'), { n: d(idx + 1) }), '', 'backToWeeks');
    h += weekCard(flat[idx].week, idx, lead);
    h += weekSessions(flat[idx].week, idx);
    if (M.msg) h += msgHtml();
    return h;
  }

  function progressView() {
    var h = head(L('المخطط الموسمي', 'Season plan'), L('التقدّم', 'Progress'), '', 'backToPlan');
    h += chartCard(M.plan);
    return h;
  }

  function bankView() {
    var plan = M.plan, lead = !!(M.pctx && M.pctx.lead);
    var h = head(L('المخطط الموسمي', 'Season plan'), L('بنك التمرينات', 'Session bank'), '', 'backToPlan');
    h += bankHtml(plan, lead, true);
    return h;
  }

  function msgHtml() {
    return '<p class="p6-msg' + (M.msgKind === 'error' ? ' is-error' : (M.msgKind === 'ok' ? ' is-ok' : '')) + '">' + esc(M.msg) + '</p>';
  }

  function seasonCard(plan, lead) {
    var h = '<section class="v6-card"><div class="v6-card-h"><b>' + L('الموسم', 'Season') + '</b></div>';
    h += field(L('اسم المخطط', 'Plan name'), lead
      ? area('plan', 'title', plan.title, L('مثلًا: موسم الجمهورية 2027', 'e.g. National season 2027'), 2)
      : '<div class="p6-in p6-in-ro p6-val"><bdi>' + esc(pv(plan.title) || '—') + '</bdi></div>');
    h += field(L('بداية الموسم', 'Season start'), '<div class="p6-in p6-in-ro"><bdi>' + esc(plan.start ? dfmt(plan.start) : '—') + '</bdi></div>');
    if (M.pctx && M.pctx.kind === 'client') {
      var days = DAYS.map(function (nm, i) { return { id: String((i + 6) % 7), ar: nm, en: DAYS_EN[i] }; });
      h += field(L('الأسبوع يبدأ يوم', 'Week starts on'), select('plan', 'weekStart', days, String(weekStartDay()), { disabled: !lead }));
    } else {
      h += '<p class="v6-hint">' + L('يبدأ أسبوع الفرق يوم السبت.', 'Team weeks start on Saturday.') + '</p>';
    }
    if (lead && misaligned(plan)) {
      var nm2 = DAYS[(weekStartDay() + 1) % 7];
      h += '<div class="p6-actions">' + btn(L('اضبط بداية الموسم على يوم ' + nm2, 'Align season start to ' + DAYS_EN[(weekStartDay() + 1) % 7]), 'align', { cls: 'sm ghost' }) + '</div>';
    }
    var gRows = Math.min(9, Math.max(3, Math.ceil(String(pv(plan.goal) || '').length / 36)));
    h += field(L('الهدف', 'Goal'), area('plan', 'goal', plan.goal, L('مثلًا: كسر 10.5 ث في 100م في بطولة الجمهورية', 'e.g. break 10.5s in the 100 m at the national championship'), gRows), 'p6-mt');
    h += '<div class="p6-sub">' + L('العناصر التي نعمل عليها', 'Components we train') + '</div>';
    h += chipsList('plan', 'components', COMPONENTS, plan.components);
    return h + '</section>';
  }

  function chartCard(plan) {
    var flat = weeksFlat(plan);
    if (!flat.length) return '';
    var loc = locate(plan), cur = loc && loc.entry ? loc.entry.n : -1;
    var N = flat.length, W = 320, H = 104, pad = 3, bw = (W - pad * 2) / N;
    var svg = '<svg viewBox="0 0 ' + W + ' ' + (H + 26) + '" class="p6-chart" role="img" aria-label="' + L('شدة الحمل', 'Training load') + '">';
    [3, 5, 7].forEach(function (lv) {
      var y = H - (lv / 10) * (H - 8);
      svg += '<line x1="0" x2="' + W + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(255,255,255,.10)" stroke-dasharray="3 3"/>';
    });
    flat.forEach(function (e, i) {
      var hh = Math.max(3, (Number(e.week.load) || 0) / 10 * (H - 8));
      var x = pad + i * bw + 0.8;
      var col = periodType(e.period.type).color;
      var sel = M.selWeek === i;
      svg += '<g data-p6-act="selWeek" data-p6-n="' + i + '" class="p6-bar-g">' +
        '<rect x="' + (x - 0.4).toFixed(1) + '" y="0" width="' + Math.max(3, bw).toFixed(1) + '" height="' + H + '" fill="transparent"/>' +
        '<rect x="' + x.toFixed(1) + '" y="' + (H - hh).toFixed(1) + '" width="' + Math.max(2, bw - 1.6).toFixed(1) + '" height="' + hh.toFixed(1) + '" rx="2" fill="' + col + '" opacity="' + (e.week.type === 'deload' ? '.5' : '.95') + '"' +
        (sel ? ' stroke="#eaf6f1" stroke-width="1.4"' : '') + '/>';
      if (i === cur) svg += '<circle cx="' + (x + bw / 2 - 0.8).toFixed(1) + '" cy="' + (H + 12) + '" r="2.6" fill="#eaf6f1"/>';
      else if (N <= 10 || i % 2 === 0) svg += '<text x="' + (x + bw / 2 - 0.8).toFixed(1) + '" y="' + (H + 17) + '" font-size="7.6" text-anchor="middle" fill="#93a5bd">' + d(i + 1) + '</text>';
      svg += '</g>';
    });
    svg += '</svg>';
    var seen = {}, leg = '';
    plan.periods.forEach(function (p) {
      if (seen[p.type]) return;
      seen[p.type] = 1;
      var pt = periodType(p.type);
      leg += '<span class="p6-leg"><i style="background:' + pt.color + '"></i>' + esc(pt[M.lang]) + '</span>';
    });
    return '<section class="v6-card"><div class="v6-card-h"><b>' + L('شدة الحمل على مدار الموسم', 'Load across the season') + '</b>' +
      '<span class="v6-tag">' + d(flat.length) + ' ' + L('أسبوع', 'weeks') + '</span></div>' +
      '<div class="p6-chartbox">' + svg + '</div><div class="p6-legend">' + leg + '</div>' +
      '<p class="v6-hint">' + L('اضغط على أي عمود للانتقال لأسبوعه.', 'Tap a bar to jump to its week.') + '</p></section>';
  }

  function nowCard(plan) {
    var loc = locate(plan);
    if (!loc) return '';
    var line = '', sub = '';
    if (loc.entry) {
      var e = loc.entry;
      line = fill(L('أسبوع {w} من {n} · {period} · {block}', 'Week {w} of {n} · {period} · {block}'), {
        w: d(e.n + 1), n: d(loc.total), period: periodType(e.period.type)[M.lang],
        block: esc(pv(e.block.name) || fill(L('بلوك {n}', 'Block {n}'), { n: d(e.bi + 1) }))
      });
      sub = loc.session ? (L('اليوم', 'Today') + ': ' + esc(pv(loc.session.title) || '')) : L('اليوم راحة', 'Rest today');
    } else if (loc.before) {
      line = fill(L('يبدأ الموسم بعد {n} يوم', 'Season starts in {n} days'), { n: d(loc.days) });
    } else if (loc.after) {
      line = L('انتهى الموسم', 'Season finished');
    }
    if (!line) return '';
    return '<section class="v6-card p6-now"><div class="p6-now-l">' + ic('cal') + '<div><b>' + line + '</b>' +
      (sub ? '<small>' + sub + '</small>' : '') + '</div></div></section>';
  }

  /* ---------------- الفترات ---------------- */
  function periodsHtml(plan, lead) {
    var out = '', wn = 0;
    plan.periods.forEach(function (p, pi) {
      var pt = periodType(p.type);
      var weeksIn = (p.blocks || []).reduce(function (s, b) { return s + (b.weeks || []).length; }, 0);
      var open = M.openPer && M.openPer[pi];
      out += '<details class="v6-card p6-period"' + (open ? ' open' : '') + ' data-p6-per="' + pi + '" style="border-inline-start-color:' + pt.color + '">' +
        '<summary class="p6-period-sum"><b>' + fill(L('الفترة {n}', 'Period {n}'), { n: d(pi + 1) }) + ' · ' + esc(pt[M.lang]) + '</b>' +
        '<span>' + fill(L('{n} أسبوع', '{n} weeks'), { n: d(weeksIn) }) + (pv(p.goal) ? ' · ' + esc(pv(p.goal)) : '') + '</span></summary>';
      out += '<div class="p6-period-b">';
      if (lead) {
        var types = PERIOD_TYPES.slice();
        if (!pickDef(PERIOD_TYPES, p.type) && p.type) types = types.concat([{ id: p.type, ar: p.type, en: p.type }]);
        out += field(L('نوع الفترة', 'Period type'), select('period:' + pi, 'type', types, p.type));
      }
      out += field(L('هدف المرحلة', 'Phase goal'), area('period:' + pi, 'goal', p.goal, '', 2), 'p6-mt');
      out += '<div class="p6-sub">' + L('العناصر التي نعمل عليها', 'Components we train') + '</div>';
      out += chipsList('period:' + pi, 'components', COMPONENTS, p.components);
      (p.blocks || []).forEach(function (b, bi) {
        out += '<div class="p6-block"><div class="p6-block-h">' + ic('folder') +
          '<b>' + fill(L('بلوك {n}', 'Block {n}'), { n: d(bi + 1) }) + (pv(b.name) ? ' — ' + esc(pv(b.name)) : '') + '</b></div>';
        if (lead) {
          out += '<div class="p6-row2">' +
            field(L('اسم البلوك (الشهر)', 'Block name (month)'), input('block:' + pi + ':' + bi, 'name', b.name, {})) +
            field(L('هدف البلوك', 'Block goal'), input('block:' + pi + ':' + bi, 'goal', b.goal, {})) + '</div>';
          out += '<div class="p6-sub">' + L('عناصر البلوك', 'Block components') + '</div>';
          out += chipsList('block:' + pi + ':' + bi, 'components', COMPONENTS, b.components);
        } else if (pv(b.goal)) {
          out += '<p class="v6-hint">' + esc(pv(b.goal)) + '</p>';
        }
        (b.weeks || []).forEach(function (w, wi) {
          out += weekCard(w, wn, lead);
          wn++;
        });
        if (lead) {
          out += '<div class="p6-actions">' +
            btn(L('+ أسبوع', '+ Week'), 'addWeek', { n: pi + ':' + bi, cls: 'sm ghost' }) +
            btn(L('+ بلوك', '+ Block'), 'addBlock', { n: pi + ':' + bi, cls: 'sm ghost' }) + '</div>';
        }
        out += '</div>';
      });
      if (lead) {
        out += '<div class="p6-actions">' + btn(L('احذف الفترة', 'Delete period'), 'delPeriod', { n: pi, cls: 'sm p6-danger' }) + '</div>';
      }
      out += '</div></details>';
    });
    return out;
  }

  function weekCard(w, idx, lead) {
    var plan = M.plan;
    var start = addDays(plan.start, idx * 7), end = addDays(plan.start, idx * 7 + 6);
    var lv = loadLevel(w.load);
    var open = M.openWeek === idx;
    var h = '<div class="p6-week' + (w.type === 'deload' ? ' is-deload' : '') + '" data-p6-week="' + idx + '">';
    h += '<div class="p6-week-h"><b>' + fill(L('أسبوع {n}', 'Week {n}'), { n: d(idx + 1) }) + '</b>' +
      '<span class="p6-dates">' + d(start.getDate()) + ' ' + (M.lang === 'en' ? EN_MON[start.getMonth()] : AR_MON[start.getMonth()]) +
      ' → ' + d(end.getDate()) + ' ' + (M.lang === 'en' ? EN_MON[end.getMonth()] : AR_MON[end.getMonth()]) + '</span>' +
      '<span class="p6-pill" style="background:' + lv.color + '">' + d(w.load) + '</span></div>';
    /* الحمل */
    if (lead) {
      h += '<div class="p6-load">' +
        '<input type="range" min="1" max="10" step="0.1" value="' + esc(w.load || 5) + '" data-p6-set="load" data-p6-ref="week:' + idx + '" data-p6-range="1">' +
        '<input type="number" class="p6-num" min="1" max="10" step="0.1" value="' + esc(w.load || 5) + '" data-p6-set="load" data-p6-ref="week:' + idx + '" data-p6-num="1">' +
        '<span class="p6-loadlab" style="color:' + lv.color + '">' + esc(lv[M.lang]) + ' · ' + d(w.load) + '/10</span></div>';
    }
    /* 7 أيام */
    h += '<div class="p6-days">';
    for (var k = 0; k < 7; k++) {
      var dt = addDays(plan.start, idx * 7 + k);
      var key = (w.days || [])[k] || '';
      var sess = key ? (plan.sessions || {})[key] : null;
      var isToday = stamp(dt) === TODAY;
      h += '<button type="button" class="p6-day' + (sess ? ' has' : '') + (isToday ? ' today' : '') + '" data-p6-act="day" data-p6-n="' + idx + ':' + k + '">' +
        '<i>' + DAYS_MINI[weekdayIndex(dt)] + '</i><b>' + d(dt.getDate()) + '</b>' +
        '<span>' + esc(sess ? (shortTitle(pv(sess.title)) || '•') : L('راحة', 'Rest')) + '</span></button>';
    }
    h += '</div>';
    /* تفاصيل الأسبوع */
    if (lead) {
      h += '<button type="button" class="p6-more" data-p6-act="weekMore" data-p6-n="' + idx + '">' +
        (open ? L('أخفِ التفاصيل', 'Hide details') : L('تفاصيل الأسبوع', 'Week details')) + ic(open ? 'up' : 'down') + '</button>';
      if (open) {
        var wts = WEEK_TYPES.slice();
        if (!pickDef(WEEK_TYPES, w.type) && w.type) wts = wts.concat([{ id: w.type, ar: w.type, en: w.type }]);
        h += '<div class="p6-week-b">' +
          '<div class="p6-row2">' +
          field(L('نوع الأسبوع', 'Week type'), select('week:' + idx, 'type', wts, w.type)) +
          field(L('ملاحظة الأسبوع', 'Week note'), input('week:' + idx, 'note', w.note, { ph: L('مثلًا: اختبار 30م', 'e.g. 30 m test') })) +
          '</div>' +
          '<div class="p6-actions">' +
          (M.pctx && M.pctx.kind === 'client' ? btn(L('انقل الأسبوع لبرنامج العميل', 'Push week to client'), 'pushWeek', { n: idx, cls: 'sm ghost' }) : '') +
          btn(L('كرّر الأسبوع', 'Duplicate week'), 'dupWeek', { n: idx, cls: 'sm ghost', icon: 'copy' }) +
          btn(L('احذف الأسبوع', 'Delete week'), 'delWeek', { n: idx, cls: 'sm p6-danger', icon: 'trash' }) +
          '</div></div>';
      }
    } else {
      h += '<p class="p6-week-meta">' + esc((weekType(w.type) || {})[M.lang] || '') + (pv(w.note) ? ' · ' + esc(pv(w.note)) : '') + '</p>';
    }
    return h + '</div>';
  }

  function bankHtml(plan, lead, plain) {
    var keys = Object.keys(plan.sessions || {});
    var open = M.openBank;
    var h = plain
      ? '<section class="v6-card p6-bank is-plain"><div class="p6-bank-sum2">' + ic('book') + '<b>' + fill(L('{n} تمرينة في البنك', '{n} sessions in the bank'), { n: d(keys.length) }) + '</b></div>'
      : '<details class="v6-card p6-bank"' + (open ? ' open' : '') + ' data-p6-bank="1">' +
        '<summary class="p6-bank-sum">' + ic('book') + '<b>' + fill(L('بنك التمرينات ({n})', 'Session bank ({n})'), { n: d(keys.length) }) + '</b>' + ic('down') + '</summary>';
    if (!keys.length) {
      h += '<p class="v6-hint">' + L('لا توجد تمرينات بعد. أنشئ تمرينة واربطها بأيام الأسبوع.', 'No sessions yet. Create one and link it to week days.') + '</p>';
    }
    keys.forEach(function (k) {
      var s = plan.sessions[k];
      h += '<button type="button" class="p6-bank-row" data-p6-act="openSession" data-p6-v="' + esc(k) + '">' +
        '<span class="p6-bank-t"><b>' + esc(pv(s.title) || k) + '</b>' +
        '<small>' + fill(L('مستخدمة {n} مرة', 'Used {n} times'), { n: d(usage(k)) }) + ' · ' + L('الجهد RPE ', 'Effort RPE ') + d(s.rpe || '-') + ' · ' + d((s.items || []).length) + ' ' + L('تمرين', 'items') + '</small></span>' +
        '<span class="p6-bank-go">' + ic('back') + '</span></button>';
    });
    if (lead) h += '<div class="p6-actions">' + btn(L('+ تمرينة جديدة', '+ New session'), 'newSession', { cls: 'sm ghost' }) + '</div>';
    return h + (plain ? '</section>' : '</details>');
  }

  /* ---------------- شاشة التمرينة ---------------- */
  function sessionView() {
    var plan = M.plan, s = plan && plan.sessions[M.sessionKey];
    if (!s) { M.view = 'plan'; return planMain(); }
    var lead = !!(M.pctx && M.pctx.lead);
    if (!Array.isArray(s.items)) s.items = [];
    if (!Array.isArray(s.components)) s.components = [];
    var key = M.sessionKey;
    var h = head(L('داخل المخطط', 'Inside the plan'), esc(pv(s.title) || L('تمرينة', 'Session')),
      d(s.items.length) + ' ' + L('تمرين', 'items'), 'backPlan');

    h += '<section class="v6-card">';
    h += '<div class="p6-row2">' +
      field(L('اسم التمرين', 'Session name'), input('sess:' + key, 'title', s.title, { disabled: !lead })) +
      field(L('المدة (دقيقة)', 'Duration (min)'), input('sess:' + key, 'duration', s.duration, { type: 'number', num: true, disabled: !lead })) +
      '</div>';
    h += field(L('هدف التمرين', 'Session goal'), area('sess:' + key, 'goal', s.goal, '', 2), 'p6-mt');
    h += '<div class="p6-sub">' + L('الشدة المتوقعة (RPE)', 'Expected intensity (RPE)') + '</div>';
    h += rpeSlider(s.rpe || 6, key, lead);
    h += '<div class="p6-sub">' + L('العناصر التي نعمل عليها', 'Components we train') + '</div>';
    h += chipsList('sess:' + key, 'components', COMPONENTS, s.components);
    h += '</section>';

    /* مجموعات مزدوجة ودوائر ومحطات */
    normalizeGroups(s);
    var gKeys = Object.keys(s.groups || {});
    if (gKeys.length || lead) {
      h += '<div class="v6-sec"><h2>' + L('مجموعات مزدوجة ودوائر ومحطات', 'Supersets, circuits & stations') + '</h2><span class="v6-tag">' + d(gKeys.length) + '</span></div>';
      if (!gKeys.length) h += '<p class="v6-hint">' + L('لتجميع التمارين في مجموعة مزدوجة أو دائرة أو محطات، افتح التمرين واختر «المجموعة».',
        'To group exercises into a superset, circuit or stations, open an exercise and pick its group.') + '</p>';
      gKeys.forEach(function (gl) {
        var g = s.groups[gl];
        h += '<div class="v6-card p6-group"><div class="v6-card-h"><b>' + esc(groupSummary(s, gl)) + '</b></div>';
        if (lead) {
          h += '<div class="p6-row3">' +
            field(L('النوع', 'Type'), select('group:' + key + ':' + gl, 'type', GROUP_TYPES, g.type)) +
            field(L('عدد الجولات', 'Rounds'), input('group:' + key + ':' + gl, 'rounds', g.rounds, { type: 'number', num: true })) +
            field(L('راحة بين الجولات', 'Rest between rounds'), input('group:' + key + ':' + gl, 'rest', g.rest, { ph: '90s' })) + '</div>';
          if (g.type === 'circuit' || g.type === 'stations') {
            h += '<div class="p6-row2">' +
              field(L('مدة العمل في المحطة', 'Work time per station'), input('group:' + key + ':' + gl, 'work', g.work, { ph: '40s' })) +
              field(L('زمن الانتقال', 'Transition'), input('group:' + key + ':' + gl, 'transition', g.transition, { ph: '20s' })) + '</div>';
          }
          h += '<div class="p6-actions">' + btn(L('فكّ المجموعة', 'Ungroup'), 'ungroup', { v: gl, cls: 'sm p6-danger' }) + '</div>';
        }
        h += '</div>';
      });
    }

    /* التمارين */
    h += '<div class="v6-sec"><h2>' + fill(L('التمارين ({n})', 'Exercises ({n})'), { n: d(s.items.length) }) + '</h2></div>';
    if (!s.items.length) {
      h += '<div class="v6-card">' + emptyCard('dumbbell', L('لا توجد تمارين بعد', 'No exercises yet'),
        lead ? L('أضف من المكتبة أو اكتب تمرينًا بنفسك.', 'Add from the library or write your own.') : '') + '</div>';
    }
    s.items.forEach(function (it, i) { h += itemCard(s, it, i, key, lead); });

    if (lead) {
      h += '<section class="v6-card p6-addbox"><div class="v6-card-h"><b>' + L('إضافة تمرين', 'Add an exercise') + '</b></div>' +
        '<div class="p6-actions">' + btn(L('+ من المكتبة', '+ From the library'), 'openPicker', { v: '', icon: 'search' }) + '</div>' +
        '<div class="p6-kindgrid">' +
        ITEM_KINDS.map(function (k) {
          return '<button type="button" class="p6-kind" data-p6-act="addKind" data-p6-v="' + k.id + '">+ ' + esc(k[M.lang]) + '</button>';
        }).join('') + '</div>' +
        '<div class="p6-actions">' + btn(L('+ تمرين فارغ (أكتبه بنفسي)', '+ Blank item (type my own)'), 'blankItem', { cls: 'sm ghost' }) + '</div>' +
        '</section>';
      h += '<div class="p6-actions">' + btn(L('احذف التمرين', 'Delete session'), 'delSession', { cls: 'p6-danger', icon: 'trash' }) + '</div>';
    }
    if (M.msg) h += msgHtml();
    return h;
  }

  function rpeSlider(v, key, lead) {
    var lv = loadLevel(v);
    return '<div class="p6-load">' +
      '<input type="range" min="1" max="10" step="0.5" value="' + esc(v) + '" data-p6-set="rpe" data-p6-ref="sess:' + key + '" data-p6-range="1"' + (lead ? '' : ' disabled') + '>' +
      '<input type="number" class="p6-num" min="1" max="10" step="0.5" value="' + esc(v) + '" data-p6-set="rpe" data-p6-ref="sess:' + key + '" data-p6-num="1"' + (lead ? '' : ' disabled') + '>' +
      '<span class="p6-loadlab" style="color:' + lv.color + '">' + esc(lv[M.lang]) + ' · ' + d(v) + '/10</span></div>';
  }

  var F_LABEL = {
    sets: [['مجموعات', 'Sets'], 1], reps: [['تكرارات', 'Reps'], 0], distance: [['المسافة', 'Distance'], 0],
    time: [['الزمن المستهدف', 'Target time'], 0], duration: [['المدة', 'Duration'], 0],
    tempo: [['الإيقاع', 'Tempo'], 0], rest: [['الراحة', 'Rest'], 0], setRest: [['راحة بين المجموعات', 'Between sets'], 0],
    intensity: [['الشدة', 'Intensity'], 0]
  };
  var F_PH = { time: '7.2s / 1:05', duration: '20min', tempo: '3-1-X-0', rest: '2min', setRest: '6min', intensity: '85 / 8 / Z2' };

  function itemCard(s, it, i, key, lead) {
    var ref = 'item:' + key + ':' + i;
    var kind = pickDef(ITEM_KINDS, it.kind);
    var media = itemMedia(it);
    var gl = groupLabel(s, it);
    var open = M.openItem === i;
    var h = '<details class="p6-item"' + (open ? ' open' : '') + ' data-p6-item="' + i + '">' +
      '<summary class="p6-item-sum">' +
      (media ? mediaTag(media, 'p6-thumb', itemMediaAnim(it), itemMediaFb(it))
        : '<span class="p6-thumb p6-thumb-ph">' + esc((itemName(it) || '·').charAt(0)) + '</span>') +
      '<span class="p6-item-t"><b>' + esc(itemName(it) || L('تمرين بلا اسم', 'Unnamed item')) + '</b>' +
      '<small>' + esc(itemLine(it)) + '</small>' +
      '<span class="p6-tags">' + (kind ? '<i>' + esc(kind[M.lang]) + '</i>' : '') +
      (it.component ? '<i class="comp">' + esc(compName(it.component)) + '</i>' : '') +
      (gl ? '<i class="grp">' + esc(gl) + '</i>' : '') + '</span>' +
      (pv(it.purpose) ? '<span class="p6-item-purpose">' + L('الغرض', 'Purpose') + ': ' + esc(pv(it.purpose)) + '</span>' : '') +
      '</span></summary>';

    if (!lead) {
      if (pv(it.note)) h += '<p class="v6-hint">' + esc(pv(it.note)) + '</p>';
      return h + '</details>';
    }

    var fields = kind ? kind.fields : ['sets', 'reps', 'rest'];
    h += '<div class="p6-item-b">';
    h += '<div class="p6-actions">' +
      (media ? btn(M.imgOpen === i ? L('أخفِ التمرين', 'Hide') : L('شاهد التمرين', 'View exercise'), 'img', { n: i, cls: 'sm ghost', icon: 'eye' }) : '') +
      btn(L('استبدل بتمرين آخر', 'Replace exercise'), 'replace', { n: i, cls: 'sm ghost', icon: 'copy' }) + '</div>';
    if (media && M.imgOpen === i) h += mediaTag(media, 'p6-bigimg', itemMediaAnim(it), itemMediaFb(it));

    var gsel = [{ id: '', ar: 'دون مجموعة', en: 'No group' }].concat(
      Object.keys(s.groups || {}).map(function (gl2) { return { id: gl2, ar: groupSummary(s, gl2), en: groupSummary(s, gl2) }; })
    ).concat([{ id: '__new', ar: '+ مجموعة جديدة (مزدوجة / دائرة / محطات)', en: '+ New group' }]);
    h += '<div class="p6-row2">' +
      field(L('المجموعة', 'Group'), select(ref, 'grp', gsel, it.grp || '')) +
      field(L('النوع', 'Type'), select(ref, 'kind', ITEM_KINDS, it.kind)) + '</div>';
    h += field(L(it.libId ? 'اسم آخر (اختياري)' : 'اسم التمرين', it.libId ? 'Name override (optional)' : 'Exercise name'),
      input(ref, 'name', it.name, { ph: it.libId ? itemName({ libId: it.libId }) : '' }), 'p6-mt');

    var grid = '';
    fields.forEach(function (f) {
      var lab = F_LABEL[f]; if (!lab) return;
      grid += field(L(lab[0][0], lab[0][1]), input(ref, f, it[f], { type: lab[1] ? 'number' : 'text', num: !!lab[1], ph: F_PH[f] || '' }));
    });
    h += '<div class="p6-row3">' + grid + '</div>';

    if ((it.kind === 'run' || it.kind === 'swim') && fields.indexOf('distance') !== -1) {
      h += '<div class="p6-chips p6-dist">' + (it.kind === 'swim' ? SWIM_DISTANCES : TRACK_DISTANCES).map(function (dd) {
        return '<button type="button" class="p6-chip' + (String(it.distance) === dd ? ' on' : '') + '" data-p6-act="setDist" data-p6-n="' + i + '" data-p6-v="' + dd + '">' + dd + '</button>';
      }).join('') + '</div>';
    }
    if (fields.indexOf('intensity') !== -1) {
      h += '<div class="p6-row2">' +
        field(L('الشدة', 'Intensity'), input(ref, 'intensity', it.intensity, { ph: '85 / 8 / Z2' })) +
        field(L('محسوبة على', 'Basis'), select(ref, 'basis', BASES, it.basis, { empty: '—' })) + '</div>';
    }
    var extra = '';
    if (fields.indexOf('restType') !== -1) extra += field(L('نوع الراحة', 'Rest type'), select(ref, 'restType', REST_TYPES, it.restType, { empty: '—' }));
    if (fields.indexOf('stroke') !== -1) extra += field(L('نوع السباحة', 'Stroke'), select(ref, 'stroke', STROKES, it.stroke, { empty: '—' }));
    if (fields.indexOf('format') !== -1) extra += field(L('شكل الـ WOD', 'WOD format'), select(ref, 'format', WOD_FORMATS, it.format, { empty: '—' }));
    extra += field(L('العنصر', 'Component'), select(ref, 'component', COMPONENTS, it.component, { empty: '—' }));
    h += '<div class="p6-row2">' + extra + '</div>';
    h += field(L('الغرض من التمرين', 'Purpose of the exercise'), area(ref, 'purpose', it.purpose, L('ما هدف هذا التمرين؟ مثلًا: تطوير مرحلة التسارع في أول 30م', 'What is this for? e.g. develop the acceleration phase over the first 30 m'), 2), 'p6-mt');
    h += field(L('ملاحظة للاعب', 'Note for the athlete'), input(ref, 'note', it.note, { ph: L('مثلًا: حافظ على الميل إلى الأمام في أول 10 خطوات', 'e.g. keep the forward lean for the first 10 steps') }), 'p6-mt');
    h += '<div class="p6-actions">' +
      btn(L('إلى أعلى', 'Up'), 'upItem', { n: i, cls: 'sm ghost', icon: 'up' }) +
      btn(L('إلى أسفل', 'Down'), 'downItem', { n: i, cls: 'sm ghost', icon: 'down' }) +
      btn(L('كرّر', 'Duplicate'), 'dupItem', { n: i, cls: 'sm ghost', icon: 'copy' }) +
      btn(L('احذف', 'Remove'), 'delItem', { n: i, cls: 'sm p6-danger', icon: 'trash' }) + '</div>';
    return h + '</div></details>';
  }

  /* ---------------- اختيار يوم ---------------- */
  function dayView() {
    var plan = M.plan, sel = M.daySel;
    if (!sel) { M.view = 'plan'; return planMain(); }
    var w = weeksFlat(plan)[sel.n];
    if (!w) { M.view = 'plan'; return planMain(); }
    var lead = !!(M.pctx && M.pctx.lead);
    var dt = addDays(plan.start, sel.n * 7 + sel.d);
    var key = (w.week.days || [])[sel.d] || '';
    var h = head(fill(L('أسبوع {n}', 'Week {n}'), { n: d(sel.n + 1) }),
      DAYS[weekdayIndex(dt)] + ' ' + d(dt.getDate()) + '/' + d(dt.getMonth() + 1), '', 'backPlan');

    if (!lead) {
      if (key && plan.sessions[key]) { M.view = 'session'; M.sessionKey = key; return sessionView(); }
      return h + '<div class="v6-card">' + emptyCard('cal', L('يوم راحة', 'Rest day'), '') + '</div>';
    }
    h += '<div class="p6-sub">' + L('اختر تمرين هذا اليوم', 'Pick this day’s session') + '</div>';
    h += '<div class="v6-list">';
    h += '<button type="button" class="v6-row' + (!key ? ' on' : '') + '" data-p6-act="pickDay" data-p6-v="">' +
      '<span class="v6-av">' + ic('cal') + '</span><span class="v6-rt"><b>' + L('راحة', 'Rest') + '</b></span>' +
      (!key ? '<span class="v6-rv">' + ic('check') + '</span>' : '') + '</button>';
    Object.keys(plan.sessions || {}).forEach(function (k) {
      var s = plan.sessions[k];
      h += '<button type="button" class="v6-row' + (k === key ? ' on' : '') + '" data-p6-act="pickDay" data-p6-v="' + esc(k) + '">' +
        '<span class="v6-av">' + ic('dumbbell') + '</span><span class="v6-rt"><b>' + esc(pv(s.title) || k) + '</b>' +
        '<small>RPE ' + d(s.rpe || '-') + ' · ' + d(s.duration || '-') + ' ' + L('د', 'min') + '</small></span>' +
        (k === key ? '<span class="v6-rv">' + ic('check') + '</span>' : '') + '</button>';
    });
    h += '</div>';
    h += '<div class="p6-actions">' + btn(L('+ تمرينة جديدة لهذا اليوم', '+ New session for this day'), 'newSessionHere', { cls: 'ghost', icon: 'plus' }) + '</div>';
    if (key && plan.sessions[key]) {
      h += '<div class="p6-actions">' + btn(L('عدّل هذا التمرين', 'Edit this session'), 'editHere', { cls: 'ghost' }) + '</div>';
    }
    return h;
  }

  /* ---------------- القوالب ---------------- */
  function templatesView() {
    var h = head(L('قوالب مواسم جاهزة', 'Ready season templates'), L('القوالب', 'Templates'), '', 'backPlan');
    if (!M.tpl.list && !M.tpl.err) ensureTemplates();
    if (M.tpl.err) return h + '<div class="v6-card">' + emptyCard('warn', L('تعذّر تحميل القوالب', 'Could not load templates'), esc(M.tpl.err)) + '</div>';
    if (!M.tpl.list) return h + '<div class="v6-card p6-loading"><span class="p6-spin"></span>' + L('جارٍ تحميل القوالب…', 'Loading templates…') + '</div>';

    var sports = [{ id: '', ar: 'كل الرياضات', en: 'All sports' }];
    var seen = {};
    M.tpl.list.forEach(function (tp) { if (tp.sport && !seen[tp.sport]) { seen[tp.sport] = 1; sports.push({ id: tp.sport, ar: sportName(tp.sport), en: sportName(tp.sport) }); } });
    h += '<div class="p6-row2">' + field(L('الرياضة', 'Sport'), select('tpl', 'sport', sports, M.tpl.sport, { rerender: true })) +
      field(L('ابحث عن قالب', 'Search templates'), input('tpl', 'q', M.tpl.q, { ph: L('اكتب اسم القالب…', 'Type a template name…') })) + '</div>';

    var q = String(M.tpl.q || '').trim().toLowerCase();
    var rows = M.tpl.list.filter(function (tp) {
      if (M.tpl.sport && tp.sport !== M.tpl.sport) return false;
      if (!q) return true;
      return (pv(tp.title) + ' ' + pv(tp.goal) + ' ' + sportName(tp.sport)).toLowerCase().indexOf(q) !== -1;
    });
    if (!rows.length) h += '<div class="v6-card">' + emptyCard('tpl', L('لا توجد قوالب مطابقة', 'No matching templates'), L('جرّب رياضة أخرى أو كلمة أبسط.', 'Try another sport or a simpler word.'), '', 'tpl') + '</div>';
    rows.forEach(function (tp) {
      var weeks = tplWeeks(tp);
      var phases = (tp.periods || []).map(function (p) {
        var w2 = (p.blocks || []).reduce(function (x, b) { return x + (b.loads || []).length; }, 0);
        var pt = periodType(p.type);
        return '<i style="flex:' + (w2 || 1) + ';background:' + pt.color + '" title="' + esc(pt[M.lang]) + '"></i>';
      }).join('');
      h += '<div class="v6-card p6-tpl"><div class="v6-card-h"><span class="v6-tag">' + d(weeks) + ' ' + L('أسبوع', 'weeks') + '</span></div>' +
        '<bdi class="p6-tpl-t">' + esc(pv(tp.title)) + '</bdi>' +
        '<p class="p6-tpl-meta">' + esc([sportName(tp.sport), L({ beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' }[tp.level] || '', { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' }[tp.level] || ''),
          fill(L('{n} تمرينات في الأسبوع', '{n} sessions/week'), { n: d(tp.sessionsPerWeek || '') })].filter(Boolean).join(' · ')) + '</p>' +
        '<p class="p6-tpl-goal">' + esc(pv(tp.goal)) + '</p>' +
        '<div class="p6-phases">' + phases + '</div>' +
        '<div class="p6-actions">' + btn(L('استخدم هذا القالب', 'Use this template'), 'useTpl', { v: tp.id, cls: 'sm p6-primary' }) + '</div></div>';
    });
    if (M.msg) h += msgHtml();
    return h;
  }

  /* ---------------- مكتبة الاختيار ---------------- */
  function pickerView() {
    var h = head(L('من مكتبة التمارين', 'From the exercise library'), L('اختر تمرينًا', 'Pick an exercise'), '', 'backSession');
    ensureLib();
    if (!M.lib) {
      return h + '<div class="v6-card p6-loading"><span class="p6-spin"></span>' + L('جارٍ تحميل المكتبة…', 'Loading the library…') + '</div>';
    }
    h += '<div class="p6-search">' + ic('search') + input('pick', 'q', M.pick.q, { ph: L('ابحث باسم التمرين أو العضلة', 'Search by exercise or muscle') }) + '</div>';
    var mk = [{ id: 'all', ar: 'كل العضلات', en: 'All muscles' }].concat(Object.keys(MUSCLES).map(function (k) { return { id: k, ar: MUSCLES[k].ar, en: MUSCLES[k].en }; }));
    h += '<div class="p6-chipwrap"><div class="v6-chips">' + mk.map(function (m) {
      return '<button type="button" class="' + (M.pick.muscle === m.id ? 'on' : '') + '" data-p6-act="pickMuscle" data-p6-v="' + esc(m.id) + '">' + esc(m[M.lang]) + '</button>';
    }).join('') + '</div></div>';

    var q = String(M.pick.q || '').trim().toLowerCase();
    var list = Object.keys(M.lib).map(function (id) { return M.lib[id]; }).filter(function (e) {
      if (M.pick.muscle !== 'all' && e.mk !== M.pick.muscle) return false;
      if (!q) return true;
      return ((e.ar || '') + ' ' + (e.en || '') + ' ' + (e.muscle || '')).toLowerCase().indexOf(q) !== -1;
    });
    h += '<div class="v6-sec"><h2>' + exCount(list.length) + '</h2></div>';
    /* شبكة: كارت = صورة + اسم عربي (عمودين موبايل، 3 تابلت، 4 ديسكتوب) */
    h += '<div class="ex-grid">' + list.slice(0, 60).map(function (e) {
      return '<button type="button" class="ex-card" data-p6-act="addLib" data-p6-v="' + esc(e.id) + '">' +
        '<span class="ex-card-img">' +
        (e.img ? mediaTag(e.img, 'ex-card-im', e.anim, e.fb)
          : '<span class="ex-ph">' + ic('dumbbell') + '</span>') +
        '</span><b>' + esc(e.ar || e.en) + '</b></button>';
    }).join('') + '</div>';
    if (list.length > 60) h += '<p class="v6-note">' + fill(L('يُعرض 60 من {n} — ضيّق البحث', 'Showing 60 of {n} — narrow the search'), { n: d(list.length) }) + '</p>';
    return h;
  }

  /* ---------------- تمارين جاهزة (جري / سباحة / فترات) ---------------- */
  function presetsView() {
    var kind = pickDef(ITEM_KINDS, M.pick.kind) || ITEM_KINDS[0];
    var list = (M.presets && M.presets[M.pick.kind]) || [];
    var h = head(L('تمارين جاهزة', 'Ready-made items'), esc(kind[M.lang]), '', 'backSession');
    h += '<p class="v6-note">' + L('اختر تمرينًا جاهزًا لإضافته مباشرة، ويمكنك تعديل أرقامه لاحقًا.', 'Pick a ready item; it is added right away and you can edit the numbers after.') + '</p>';
    if (!list.length) h += '<div class="v6-card">' + emptyCard('warn', L('تعذّر تحميل التمارين الجاهزة', 'Could not load ready items'), '') + '</div>';
    list.forEach(function (pr) {
      h += '<button type="button" class="v6-card p6-preset" data-p6-act="addPreset" data-p6-n="' + esc(pr.__i) + '">' +
        '<b>' + esc(pv(pr)) + '</b><small>' + esc(itemLine(Object.assign({ kind: M.pick.kind }, pr))) + '</small></button>';
    });
    h += '<div class="p6-actions">' +
      btn(L('أو اختر من مكتبة التمارين', 'Or pick from the exercise library'), 'openPicker', { v: M.pick.kind, cls: 'sm ghost' }) +
      btn(L('أو تمرين فارغ أكتبه بنفسي', 'Or a blank item'), 'blankItem', { cls: 'sm ghost' }) + '</div>';
    return h;
  }

  /* ---------------- تحميل البيانات الحقيقية ---------------- */
  function sportName(id) {
    if (!id) return '';
    if (M.sports) {
      for (var i = 0; i < M.sports.length; i++) if (M.sports[i].id === id) return M.sports[i][M.lang] || M.sports[i].ar || id;
    }
    return id;
  }
  function norm(t) {
    return String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
      .split(' ').map(function (w) { return (w.length > 3 && w.slice(-1) === 's') ? w.slice(0, -1) : w; }).join(' ');
  }
  /* كتالوج المكتبة: نفس ملفات app.js (exercises-unified + gif-map + adam-media) */
  function ensureLib() {
    if (M.libTried) return;
    M.libTried = true;
    var base = window.ADAM_V6_LIB_BASE || '';
    Promise.all([
      fetch(base + 'library/exercises-unified.js', { cache: 'no-store' }).then(function (r) { return r.text(); }),
      fetch(base + 'library/gif-map.js', { cache: 'no-store' }).then(function (r) { return r.text(); }),
      fetch(base + 'library/adam-media.js', { cache: 'no-store' }).then(function (r) { return r.text(); })
    ]).then(function (t) {
      var arr = null;
      try { arr = JSON.parse(t[0].slice(t[0].indexOf('['), t[0].lastIndexOf(']') + 1)); } catch (e) { return; }
      if (!arr || !arr.length) return;
      var gm = {}, am = {}, m, re = /"([^"]+)"\s*:\s*"([^"]+)"/g;
      while ((m = re.exec(t[1]))) gm[m[1]] = m[2];
      re.lastIndex = 0;
      while ((m = re.exec(t[2]))) am[m[1]] = m[2];
      var out = {};
      arr.forEach(function (e) {
        var pm = (e.pm && e.pm[0]) || '';
        var mk = String(pm).toLowerCase().replace(/[^a-z]/g, '');
        var path = e.imgPath || '';
        var hasFile = path && e.img !== 'broken' && e.img !== 'none';
        /* مسار التمرين من imgPath بتاعه هو الأول. الـWebP المتحرك مقدّم على
           الصورة الثابتة، ولو الملف مش موجود (دفعة لسه بتخلص) بيتنقل
           تلقائيًا للمصدر اللي بعده عن طريق data-p6-fb. */
        var abs = function (v) { return /^https?:/i.test(v) ? v : base + v; };
        var ip = e.imgPath ? abs(e.imgPath) : '';
        var amf = am[e.id] ? base + 'media-adam/' + am[e.id] : '';
        var gmp = gm[norm(e.en)] ? abs(gm[norm(e.en)]) : '';
        var img = '', anim = false, fb = '';
        /* المتحرك من gifs/ الأول، والستيل بديل مؤقت */
        if (gmp) { img = gmp; anim = true; fb = (/\.webp$/i.test(ip) ? ip : (amf || ip)); }
        else if (/\.webp$/i.test(ip)) { img = ip; anim = true; fb = amf; }
        else if (amf) { img = amf; anim = true; fb = ip; }
        else if (hasFile) { img = ip || path; }
        if (fb === img) fb = '';
        out[e.id] = { id: e.id, ar: e.ar, en: e.en, mk: mk, muscle: mname(pm), eq: e.eq || '', img: img, anim: anim, fb: fb };
      });
      M.lib = out;
      paint();
    }).catch(function () { M.lib = {}; paint(); });
  }
  function ensureSports() {
    if (M.sports) return;
    M.sports = [];
    import('./sports.js').then(function (m) {
      M.sports = m.SPORTS || [];
      paint();
    }).catch(function () {});
  }
  var TPL_FILES = ['run', 'field', 'gym', 'cf', 'swim', 'team', 'rc', 'other'];
  function ensureTemplates() {
    if (M.tpl.list) return Promise.resolve(M.tpl.list);
    if (M.tpl.p) return M.tpl.p;
    M.tpl.loading = true;
    M.tpl.err = '';
    M.tpl.p = Promise.all(TPL_FILES.map(function (nm) {
      return import('./library/plans-' + nm + '.js').catch(function () { return {}; });
    })).then(function (mods) {
      var all = [];
      mods.forEach(function (m) {
        var arr = Object.keys(m).map(function (k) { return m[k]; }).filter(Array.isArray)[0] || [];
        all = all.concat(arr);
      });
      M.tpl.list = all;
      M.tpl.loading = false;
      paint();
      return all;
    }).catch(function () {
      M.tpl.loading = false;
      M.tpl.err = L('لم تُحمّل ملفات القوالب.', 'Template files did not load.');
      paint();
      return [];
    });
    return M.tpl.p;
  }
  function ensurePresets() {
    if (M.presets) return Promise.resolve(M.presets);
    return import('./library/plan-presets.js').then(function (m) {
      M.presets = {};
      ['swim', 'run', 'timed'].forEach(function (k) {
        var src = m[{ swim: 'SWIM_PRESETS', run: 'RUN_PRESETS', timed: 'TIMED_PRESETS' }[k]] || [];
        M.presets[k] = src.map(function (p, i) { return Object.assign({ __i: i }, p); });
      });
      return M.presets;
    }).catch(function () { M.presets = { swim: [], run: [], timed: [] }; return M.presets; });
  }

  /* ---------------- أفعال شاشة الخطة ---------------- */
  function planAct(act, el) {
    var plan = M.plan;
    var lead = !!(M.pctx && M.pctx.lead);
    var nArg = el.getAttribute('data-p6-n');
    var vArg = el.getAttribute('data-p6-v');
    var flat = plan ? weeksFlat(plan) : [];

    switch (act) {
      case 'home':
        if (M.dirty && lead && !window.confirm(L('توجد تعديلات غير محفوظة. هل تريد الخروج دون حفظ؟', 'You have unsaved changes. Leave without saving?'))) return;
        if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go('home', 'today');
        return;

      case 'planHome':
        if (M.dirty && lead && !window.confirm(L('توجد تعديلات غير محفوظة. هل تريد الخروج دون حفظ؟', 'You have unsaved changes. Leave without saving?'))) return;
        M.view = 'home'; M.shot = false; M.msg = ''; paint(); return;

      case 'toProg':
        M.view = 'plan'; M.msg = ''; paint(); return;

      case 'toToday': {
        var tk = todayKey(M.plan);
        if (tk) { M.sessionKey = tk; M.view = 'session'; } else { M.view = 'plan'; }
        paint(); return;
      }

      case 'toLib':
        if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go('mylib', 'train');
        return;

      case 'toCalc':
        if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go('calculators', 'today');
        return;

      case 'goSeason': M.more = false; M.view = 'season'; M.msg = ''; paint(); return;
      case 'goWeeks': M.more = false; M.view = 'weeks'; M.msg = ''; paint(); return;
      case 'goProgress': M.more = false; M.view = 'progress'; M.msg = ''; paint(); return;
      case 'goBank': M.more = false; M.view = 'bank'; M.msg = ''; paint(); return;
      case 'backToPlan': M.more = false; M.view = 'plan'; M.msg = ''; paint(); return;
      case 'backToWeeks': M.more = false; M.view = 'weeks'; M.msg = ''; paint(); return;
      case 'moreSheet': M.more = true; paint(); var mb = document.querySelector('.v6-body'); if (mb) mb.scrollTop = 0; return;
      case 'moreClose': M.more = false; paint(); return;
      case 'moreComp': M.openComp = M.openComp || {}; M.openComp[el.getAttribute('data-p6-ref') || ''] = true; paint(); return;
      case 'openWeekNow': {
        var lw = locate(M.plan);
        M.weekIdx = lw && lw.entry ? lw.entry.n : 0; M.openWeek = M.weekIdx; M.more = false; M.view = 'week'; paint(); return;
      }
      case 'openWeekAt': M.weekIdx = Number(nArg) || 0; M.openWeek = M.weekIdx; M.view = 'week'; paint(); return;

      case 'shot':
        M.shot = true; M.shotKind = ''; paint(); return;

      case 'shotPick':
        M.shotKind = vArg || ''; paint(); return;

      case 'shotClose':
        M.shot = false; paint(); return;

      case 'reload':
        M.error = ''; M.loaded = false; M.msg = '';
        loadPlan(); paint(); return;

      case 'blank':
        M.plan = emptyPlan(TODAY); M.loaded = true; M.dirty = true;
        say(L('ابدأ بالاسم والهدف، ثم أضف الأسابيع والتمارين.', 'Start with the name and goal, then add weeks and sessions.'), 'ok');
        paint(); return;

      case 'templates':
        M.view = 'templates'; M.msg = ''; ensureTemplates(); paint(); return;

      case 'useTpl': {
        var tp = (M.tpl.list || []).filter(function (x) { return x.id === vArg; })[0];
        if (!tp) return;
        if (Object.keys((plan && plan.sessions) || {}).length &&
          !window.confirm(L('سيحل القالب محل المخطط الحالي. هل أنت متأكد؟', 'The template will replace the current plan. Continue?'))) return;
        var start = (plan && plan.start) || TODAY;
        M.plan = fromTemplate(tp, start);
        M.selWeek = -1; M.dirty = true; M.view = 'plan';
        say(L('طُبّق القالب. عدّل ما تريد واضغط على «احفظ المخطط».', 'Template applied. Edit what you need, then save.'), 'ok');
        paint(); return;
      }

      case 'save': {
        var res = savePlan();
        if (res && res.then) res.then(function () { paint(); });
        return;
      }

      case 'saveTpl': {
        if (!plan) return;
        if (!weeksFlat(plan).length || !Object.keys(plan.sessions || {}).length) {
          say(L('لا يمكن حفظ قالب فارغ: أضف أسابيع وتمرينات أولًا.', 'Cannot save an empty template: add weeks and sessions first.'), 'error');
          paint(); return;
        }
        var nm = window.prompt(L('اسم القالب', 'Template name'), pv(plan.title) || '');
        if (nm === null) return;
        if (window.AdamV6PlanData && window.AdamV6PlanData.saveTemplate) {
          window.AdamV6PlanData.saveTemplate(plan, nm.trim() || pv(plan.title)).then(function (ok) {
            say(ok ? L('أُرسل القالب للمراجعة.', 'Template sent for review.') : L('تعذّر إرسال القالب.', 'Could not send the template.'), ok ? 'ok' : 'error');
            paint();
          });
        } else {
          say(L('حفظ القوالب يعمل داخل التطبيق.', 'Saving templates runs inside the app.'), 'error');
          paint();
        }
        return;
      }

      case 'print':
        openPrint(); return;

      case 'align':
        alignStart(plan); touch(); paint(); return;

      case 'addPeriod':
        plan.periods.push({ type: 'spp', goal: '', components: [], blocks: [{ name: '', goal: '', components: [], weeks: [newWeek()] }] });
        touch(); paint(); return;

      case 'addWeek': {
        var ab = nArg.split(':').map(Number);
        plan.periods[ab[0]].blocks[ab[1]].weeks.push(newWeek());
        touch(); paint(); return;
      }

      case 'addBlock': {
        var ab2 = nArg.split(':').map(Number);
        plan.periods[ab2[0]].blocks.splice(ab2[1] + 1, 0, { name: '', goal: '', components: [], weeks: [newWeek()] });
        touch(); paint(); return;
      }

      case 'delPeriod': {
        if (!window.confirm(L('هل أنت متأكد أنك تريد الحذف؟', 'Delete this period?'))) return;
        plan.periods.splice(Number(nArg), 1);
        if (!plan.periods.length) plan.periods.push({ type: 'gpp', goal: '', components: [], blocks: [{ name: '', goal: '', components: [], weeks: [newWeek()] }] });
        touch(); paint(); return;
      }

      case 'selWeek': {
        M.selWeek = Number(nArg);
        paint();
        var row = document.querySelector('[data-p6-week="' + M.selWeek + '"]');
        if (row) {
          var det = row.closest('details');
          if (det && !det.open) { det.open = true; M.openPer[det.getAttribute('data-p6-per')] = true; }
          row.scrollIntoView({ behavior: 'smooth', block: 'center' });
          row.classList.add('is-flash');
          setTimeout(function () { row.classList.remove('is-flash'); }, 1200);
        }
        return;
      }

      case 'weekMore':
        M.openWeek = (M.openWeek === Number(nArg)) ? -1 : Number(nArg);
        paint(); return;

      case 'dupWeek': {
        var i1 = Number(nArg);
        var e1 = flat[i1]; if (!e1) return;
        e1.block.weeks.splice(e1.wi + 1, 0, JSON.parse(JSON.stringify(e1.week)));
        touch(); paint(); return;
      }

      case 'delWeek': {
        var i2 = Number(nArg);
        var e2 = flat[i2]; if (!e2) return;
        e2.block.weeks.splice(e2.wi, 1);
        if (!e2.block.weeks.length) e2.period.blocks.splice(e2.bi, 1);
        if (!e2.period.blocks.length) plan.periods.splice(e2.pi, 1);
        if (!plan.periods.length) plan.periods.push({ type: 'gpp', goal: '', components: [], blocks: [{ name: '', goal: '', components: [], weeks: [newWeek()] }] });
        touch(); paint(); return;
      }

      case 'pushWeek': {
        var i3 = Number(nArg);
        var e3 = flat[i3]; if (!e3) return;
        if (!window.confirm(fill(L('سننقل أسبوع {n} إلى برنامج العميل بدلًا من الأيام الحالية. هل تريد المتابعة؟', 'Week {n} will replace the client’s current days. Continue?'), { n: d(i3 + 1) }))) return;
        if (window.AdamV6PlanData && window.AdamV6PlanData.pushWeek) {
          window.AdamV6PlanData.pushWeek(M.pctx, plan, e3).then(function (r) {
            say(r.ok ? fill(L('نُقل أسبوع {n} إلى برنامج العميل', 'Week {n} pushed to the client'), { n: d(i3 + 1) }) : (r.error || L('تعذّر النقل.', 'Push failed.')), r.ok ? 'ok' : 'error');
            paint();
          });
        } else {
          say(L('النقل لبرنامج العميل يعمل داخل التطبيق.', 'Pushing to the client runs inside the app.'), 'error');
          paint();
        }
        return;
      }

      case 'day':
        var dd = nArg.split(':').map(Number);
        M.daySel = { n: dd[0], d: dd[1] }; M.view = 'day'; paint(); return;

      case 'pickDay': {
        var w = flat[M.daySel.n]; if (!w) return;
        w.week.days[M.daySel.d] = vArg || '';
        touch(); M.view = 'plan'; paint(); return;
      }

      case 'newSessionHere': {
        var k = newKey();
        plan.sessions[k] = { title: '', goal: '', components: [], rpe: 6, duration: 60, items: [] };
        var w2 = flat[M.daySel.n];
        if (w2) w2.week.days[M.daySel.d] = k;
        touch(); openSession(k); return;
      }

      case 'editHere': {
        var w3 = flat[M.daySel.n]; if (!w3) return;
        var k2 = (w3.week.days || [])[M.daySel.d] || '';
        if (!k2 || !plan.sessions[k2]) return;
        if (usage(k2) > 1) {
          if (window.confirm(fill(L('تُستخدم هذه الجلسة في {n} أيام. اضغط «موافق» لتطبيق التعديل على جميع الأيام، أو «إلغاء» لإنشاء نسخة لهذا اليوم فقط.', 'This session is used on {n} days. OK = change every day, Cancel = make a copy for this day only.'), { n: d(usage(k2)) }))) {
            openSession(k2);
          } else {
            var k3 = newKey();
            plan.sessions[k3] = JSON.parse(JSON.stringify(plan.sessions[k2]));
            w3.week.days[M.daySel.d] = k3;
            touch(); openSession(k3);
          }
          return;
        }
        openSession(k2); return;
      }

      case 'openSession': openSession(vArg); return;

      case 'newSession': {
        var kn = newKey();
        plan.sessions[kn] = { title: '', goal: '', components: [], rpe: 6, duration: 60, items: [] };
        touch(); openSession(kn); return;
      }

      case 'delSession': {
        if (!window.confirm(L('هل أنت متأكد أنك تريد الحذف؟', 'Delete this session?'))) return;
        var dk = M.sessionKey;
        delete plan.sessions[dk];
        weeksFlat(plan).forEach(function (e) { e.week.days = (e.week.days || []).map(function (x) { return x === dk ? '' : x; }); });
        touch(); M.view = 'plan'; paint(); return;
      }

      case 'backPlan': M.view = 'plan'; M.msg = ''; paint(); return;
      case 'backSession': M.view = 'session'; paint(); return;

      case 'openPicker': M.pick = { open: true, q: '', muscle: 'all', kind: vArg || '', replace: -1 }; M.view = 'picker'; ensureLib(); paint(); return;
      case 'replace': M.pick = { open: true, q: '', muscle: 'all', kind: '', replace: Number(nArg) }; M.view = 'picker'; ensureLib(); paint(); return;
      case 'pickMuscle': M.pick.muscle = vArg; paint(); return;

      case 'addKind': {
        if (M.presets === null && ['run', 'swim', 'timed'].indexOf(vArg) !== -1) {
          M.pick.kind = vArg; M.view = 'presets'; ensurePresets().then(paint); return;
        }
        M.pick = { open: true, q: '', muscle: 'all', kind: vArg, replace: -1 };
        M.view = 'picker'; ensureLib(); paint(); return;
      }

      case 'addPreset': {
        var s0 = plan.sessions[M.sessionKey];
        var pr = (M.presets[M.pick.kind] || [])[Number(nArg)];
        if (!s0 || !pr) return;
        var it0 = { kind: M.pick.kind, name: pv(pr) };
        ['sets', 'reps', 'distance', 'duration', 'stroke', 'rest', 'intensity', 'basis'].forEach(function (f) { if (pr[f] !== undefined && pr[f] !== '') it0[f] = pr[f]; });
        s0.items.push(it0);
        touch(); M.view = 'session'; M.openItem = s0.items.length - 1; paint(); return;
      }

      case 'addLib': {
        var s1 = plan.sessions[M.sessionKey];
        var e = M.lib && M.lib[vArg];
        if (!s1 || !e) return;
        var kind = (M.pick.kind === 'run' || M.pick.kind === 'timed') ? M.pick.kind : 'strength';
        var it = { kind: kind, libId: e.id, sets: 3 };
        if (kind === 'strength') { it.reps = '8'; it.rest = '2min'; }
        if (M.pick.replace >= 0 && s1.items[M.pick.replace]) {
          var old = s1.items[M.pick.replace];
          ['component', 'purpose', 'note', 'intensity', 'basis'].forEach(function (f) { if (old[f]) it[f] = old[f]; });
          s1.items[M.pick.replace] = it;
          M.openItem = M.pick.replace;
          M.pick.replace = -1;
          touch(); M.view = 'session'; paint(); return;
        }
        s1.items.push(it);
        touch(); M.openItem = s1.items.length - 1; M.view = 'session'; paint(); return;
      }

      case 'blankItem': {
        var s2 = plan.sessions[M.sessionKey];
        if (!s2) return;
        var kd = M.pick.kind || 'strength';
        var it2 = { kind: kd, name: '' };
        if (kd !== 'wod') it2.sets = 1;
        s2.items.push(it2);
        touch(); M.openItem = s2.items.length - 1; M.view = 'session'; paint(); return;
      }

      case 'setDist': {
        var s3 = plan.sessions[M.sessionKey];
        if (s3 && s3.items[Number(nArg)]) { s3.items[Number(nArg)].distance = vArg; touch(); paint(); }
        return;
      }

      case 'img':
        M.imgOpen = (M.imgOpen === Number(nArg)) ? -1 : Number(nArg);
        paint(); return;

      case 'upItem': {
        var s4 = plan.sessions[M.sessionKey], ii = Number(nArg);
        if (s4 && ii > 0) { s4.items.splice(ii - 1, 0, s4.items.splice(ii, 1)[0]); M.openItem = ii - 1; touch(); paint(); }
        return;
      }
      case 'downItem': {
        var s5 = plan.sessions[M.sessionKey], jj = Number(nArg);
        if (s5 && jj < s5.items.length - 1) { s5.items.splice(jj + 1, 0, s5.items.splice(jj, 1)[0]); M.openItem = jj + 1; touch(); paint(); }
        return;
      }
      case 'dupItem': {
        var s6 = plan.sessions[M.sessionKey], kk = Number(nArg);
        if (s6) { s6.items.splice(kk + 1, 0, JSON.parse(JSON.stringify(s6.items[kk]))); M.openItem = kk + 1; touch(); paint(); }
        return;
      }
      case 'delItem': {
        var s7 = plan.sessions[M.sessionKey], ll = Number(nArg);
        if (s7) { s7.items.splice(ll, 1); M.openItem = -1; touch(); paint(); }
        return;
      }
      case 'ungroup': {
        var s8 = plan.sessions[M.sessionKey];
        if (s8) { s8.items.forEach(function (x) { if (x.grp === vArg) delete x.grp; }); normalizeGroups(s8); touch(); paint(); }
        return;
      }
    }
  }

  function openSession(key) {
    M.sessionKey = key; M.view = 'session'; M.openItem = -1; M.msg = ''; paint();
  }

  /* ---------------- الحفظ ---------------- */
  function savePlan() {
    if (!M.plan) return;
    if (!(window.AdamV6PlanData && window.AdamV6PlanData.savePlan)) {
      M.dirty = false;
      say(L('حُفظ في هذه المعاينة فقط — الحفظ في قاعدة البيانات يعمل داخل التطبيق.', 'Saved in this preview only — the database save runs inside the app.'), 'error');
      return;
    }
    say(L('جارٍ الحفظ…', 'Saving…'), '');
    return window.AdamV6PlanData.savePlan(M.pctx, M.plan).then(function (r) {
      if (r && r.ok) { M.dirty = false; say(L('حُفظ المخطط', 'Plan saved'), 'ok'); }
      else say((r && r.error) || L('تعذّر الحفظ.', 'Could not save.'), 'error');
    }).catch(function (err) {
      say(String(err && err.message || err), 'error');
    });
  }
  function loadPlan() {
    if (!(window.AdamV6PlanData && window.AdamV6PlanData.loadPlan)) { M.loaded = true; return; }
    window.AdamV6PlanData.loadPlan(M.pctx).then(function (r) {
      M.loaded = true;
      if (r && r.error) { M.error = r.error; return; }
      if (r && r.doc) M.plan = r.doc;
      if (!M.plan) M.plan = null;
      if (r && r.ctx) M.pctx = Object.assign({}, M.pctx, r.ctx);
      paint();
    }).catch(function (err) { M.loaded = true; M.error = String(err && err.message || err); paint(); });
  }

  /* ---------------- الطباعة ---------------- */
  function openPrint() {
    var plan = M.plan;
    if (!plan) return;
    if (!window.ADAM_PRINT) {
      window.alert(L('لم يُحمّل محرك الطباعة بعد. حاول مجددًا.', 'The print engine is not loaded yet. Try again.'));
      return;
    }
    M.view = 'print'; M.msg = ''; paint();
  }
  function printView() {
    var plan = M.plan;
    var flat = weeksFlat(plan);
    var keys = Object.keys(plan.sessions || {});
    var h = head(L('طباعة وتصدير', 'Print & export'), L('ماذا تطبع؟', 'What to print'), '', 'backPlan');
    h += '<section class="v6-card">';
    h += field(L('المدى', 'Scope'), select('pr', 'scope', [
      { id: 'season', ar: 'الموسم كامل', en: 'Full season' },
      { id: 'week', ar: 'أسبوع واحد', en: 'One week' },
      { id: 'session', ar: 'وحدة تدريبية', en: 'One session' }
    ], M.pr.scope));
    if (M.pr.scope === 'week') {
      h += field(L('الأسبوع', 'Week'), select('pr', 'week', flat.map(function (e) { return { id: String(e.n), ar: fill(L('أسبوع {n}', 'Week {n}'), { n: d(e.n + 1) }), en: 'Week ' + (e.n + 1) }; }), M.pr.week));
    }
    if (M.pr.scope === 'session') {
      if (!keys.length) h += '<p class="v6-hint">' + L('لا توجد تمرينات بعد.', 'No sessions yet.') + '</p>';
      else h += field(L('التمرينة', 'Session'), select('pr', 'session', keys.map(function (k) { return { id: k, ar: pv(plan.sessions[k].title) || k, en: pv(plan.sessions[k].title) || k }; }), M.pr.session));
    }
    h += '<div class="p6-actions">' + btn(L('معاينة وطباعة', 'Preview & print'), 'doPrint', { cls: 'p6-primary', icon: 'print' }) + '</div></section>';
    return h;
  }
  function buildPrintDoc() {
    var plan = M.plan, ar = M.lang === 'ar';
    var flat = weeksFlat(plan);
    var title = plan.title || L('خطة الموسم', 'Season plan');
    var comps = (plan.components || []).map(compName).join('، ');
    var doc = { title: title, lang: M.lang, filename: title, blocks: [] };
    var head0 = [{ t: 'kv', rows: [
      [L('الرياضة', 'Sport'), sportName(plan.sport) || ''],
      [L('الهدف', 'Goal'), pv(plan.goal)],
      [L('بداية الموسم', 'Start'), dfmt(plan.start)],
      [L('عدد الأسابيع', 'Weeks'), flat.length],
      [L('المكونات', 'Components'), comps]
    ] }];
    var scope = M.pr.scope;
    if (scope === 'session') {
      var key = M.pr.session || Object.keys(plan.sessions || {})[0];
      if (!key || !plan.sessions[key]) return null;
      doc.subtitle = L('وحدة تدريبية', 'Training session');
      doc.blocks = head0.concat(sessionBlocks(key));
      doc.filename = title + '_' + (pv(plan.sessions[key].title) || key);
    } else if (scope === 'week') {
      var e = flat[Number(M.pr.week) || 0];
      if (!e) return null;
      doc.subtitle = fill(L('أسبوع {n}', 'Week {n}'), { n: e.n + 1 });
      doc.blocks = head0.concat(weekBlocks(e));
      var seen = {};
      (e.week.days || []).forEach(function (k) {
        if (!k || seen[k] || !plan.sessions[k]) return;
        seen[k] = 1;
        doc.blocks = doc.blocks.concat(sessionBlocks(k));
      });
      doc.filename = title + '_W' + (e.n + 1);
    } else {
      doc.subtitle = L('الموسم كامل', 'Full season');
      var legend = [], seenP = {};
      plan.periods.forEach(function (p) {
        if (seenP[p.type]) return;
        seenP[p.type] = 1;
        var pt = periodType(p.type);
        legend.push({ name: pt[M.lang], color: pt.color });
      });
      doc.blocks = head0.concat([
        { t: 'chart', kind: 'bars', title: L('شدة الحمل على مدار الموسم', 'Load across the season'), max: 10, legend: legend,
          labels: flat.map(function (e2) { return e2.n + 1; }),
          series: [{ name: L('مستوى الحمل', 'Load'), color: '#0b6b5c', colors: flat.map(function (e2) { return periodType(e2.period.type).color; }), values: flat.map(function (e2) { return Number(e2.week.load) || 0; }) }] },
        { t: 'table', title: L('جدول الأسابيع', 'Weeks table'),
          head: ['#', L('من', 'From'), L('الفترة', 'Period'), L('النوع', 'Type'), L('الحمل', 'Load')].concat(DAYS),
          rows: flat.map(function (e2) {
            var wt = weekType(e2.week.type);
            return [e2.n + 1, printDate(plan.start, e2.n * 7), periodType(e2.period.type)[M.lang], wt ? wt[M.lang] : '', e2.week.load]
              .concat([0, 1, 2, 3, 4, 5, 6].map(function (dd) {
                var k = (e2.week.days || [])[dd]; var s = k ? plan.sessions[k] : null;
                return s ? (pv(s.title) || k) : '—';
              }));
          }),
          colors: flat.map(function (e2) { return [periodType(e2.period.type).color + '33']; }) }
      ]);
      var used = {}, keys2 = [];
      flat.forEach(function (e2) { (e2.week.days || []).forEach(function (k) { if (k && plan.sessions[k] && !used[k]) { used[k] = 1; keys2.push(k); } }); });
      if (keys2.length) {
        doc.blocks.push({ t: 'break' });
        doc.blocks.push({ t: 'h', level: 1, text: L('تفاصيل الوحدات', 'Session details') });
        keys2.forEach(function (k) { doc.blocks = doc.blocks.concat(sessionBlocks(k)); });
      }
    }
    return doc;
  }
  function printDate(st, add) {
    var dt = addDays(st, add);
    return d(dt.getDate() + '/' + (dt.getMonth() + 1) + '/' + dt.getFullYear());
  }
  var KIND_COLORS = { strength: '#c0392b', run: '#2a6fdb', swim: '#17a2b8', timed: '#d68910', wod: '#8e44ad', drill: '#27ae60', warmup: '#95a5a6', mobility: '#16a085' };
  function sessionBlocks(key) {
    var s = M.plan.sessions[key];
    if (!s) return [];
    var ar = M.lang === 'ar';
    var comps = (s.components || []).map(compName).join('، ');
    var out = [{ t: 'h', level: 2, text: pv(s.title) || key }];
    out.push({ t: 'kv', rows: [
      [L('الهدف', 'Goal'), pv(s.goal)], [L('المكونات', 'Components'), comps],
      ['RPE', s.rpe || ''], [L('المدة (دقيقة)', 'Duration (min)'), s.duration || '']
    ] });
    var gk = Object.keys(s.groups || {});
    if (gk.length) out.push({ t: 'table', title: L('مجموعات التمارين (مزدوجة / دوائر / محطات)', 'Groups (supersets / circuits / stations)'),
      head: [L('المجموعة', 'Group'), L('التفاصيل', 'Details')], rows: gk.map(function (gl) { return [gl, groupSummary(s, gl)]; }) });
    var items = s.items || [];
    if (!items.length) return out;
    var kindName = function (it) { var k = pickDef(ITEM_KINDS, it.kind); return k ? k[M.lang] : (it.kind || ''); };
    var cols = [
      { h: '#', f: function (it, i) { return i + 1; } },
      { h: L('المجموعة', 'Group'), f: function (it) { return groupLabel(s, it); } },
      { h: L('القسم', 'Type'), f: function (it) { return kindName(it); } },
      { h: L('التمرين', 'Exercise'), f: function (it) { return itemName(it); } },
      { h: L('المجموعات', 'Sets'), f: function (it) { return it.kind === 'wod' ? '' : (it.sets || ''); } },
      { h: L('التكرار', 'Reps'), f: function (it) {
        if (it.kind === 'wod' && it.format) { var fm = pickDef(WOD_FORMATS, it.format); return (fm ? fm[M.lang] : it.format) + (it.reps ? ' · ' + it.reps : ''); }
        return it.reps || ''; } },
      { h: L('المسافة / المدة', 'Distance / time'), f: function (it) {
        var b = [];
        if (it.distance) b.push(String(it.distance));
        if (it.duration) b.push(String(it.duration));
        if (it.stroke) { var st = pickDef(STROKES, it.stroke); b.push(st ? st[M.lang] : it.stroke); }
        return b.join(' · '); } },
      { h: L('الزمن المستهدف', 'Target time'), f: function (it) { return it.time || ''; } },
      { h: L('الحمل / الشدة', 'Load / intensity'), f: function (it) { return basisText(it); } },
      { h: L('الإيقاع', 'Tempo'), f: function (it) { return it.tempo || ''; } },
      { h: L('الراحة', 'Rest'), f: function (it) {
        var rt = it.restType ? pickDef(REST_TYPES, it.restType) : null;
        var b = [];
        if (it.rest) b.push(it.rest + (rt ? ' ' + rt[M.lang] : ''));
        if (it.setRest) b.push(L('بين المجموعات ', 'between sets ') + it.setRest);
        return b.join(' · '); } },
      { h: L('الهدف', 'Purpose'), f: function (it) { return pv(it.purpose); } },
      { h: L('ملاحظة', 'Note'), f: function (it) { return pv(it.note); } }
    ];
    var rows = items.map(function (it, i) { return cols.map(function (c) { var v = c.f(it, i); return v == null ? '' : v; }); });
    var keep = cols.map(function (c, ci) { return ci < 4 ? true : rows.some(function (r) { return String(r[ci]) !== ''; }); });
    if (!rows.some(function (r) { return String(r[1]) !== ''; })) keep[1] = false;
    var pickc = function (arr) { return arr.filter(function (_, ci) { return keep[ci]; }); };
    var setsArr = items.map(function (it) { return it.kind === 'wod' ? 0 : (Number(it.sets) || 0); });
    if (setsArr.some(function (n2) { return n2 > 0; })) {
      var usedK = {}, leg = [];
      items.forEach(function (it) { if (!usedK[it.kind]) { usedK[it.kind] = 1; leg.push({ name: kindName(it), color: KIND_COLORS[it.kind] || '#0b6b5c' }); } });
      out.push({ t: 'chart', kind: 'bars', title: L('حجم الوحدة، عدد المجموعات لكل تمرين', 'Session volume — sets per exercise'), legend: leg,
        labels: items.map(function (it, i) { return i + 1; }),
        series: [{ name: L('مجموعات', 'Sets'), color: '#0b6b5c', colors: items.map(function (it) { return KIND_COLORS[it.kind] || '#0b6b5c'; }), values: setsArr }] });
    }
    out.push({ t: 'table', head: pickc(cols.map(function (c) { return c.h; })), rows: rows.map(pickc),
      colors: items.map(function (it) { return pickc(cols.map(function (c, ci) { return ci === 2 ? (KIND_COLORS[it.kind] || '') + '33' : ''; })); }) });
    return out;
  }
  function weekBlocks(e) {
    var plan = M.plan, ar = M.lang === 'ar';
    var wt = weekType(e.week.type);
    var out = [{ t: 'h', level: 2, text: fill(L('أسبوع {n}', 'Week {n}'), { n: e.n + 1 }) + ' · ' + printDate(plan.start, e.n * 7) + ' → ' + printDate(plan.start, e.n * 7 + 6) }];
    out.push({ t: 'kv', rows: [
      [L('الفترة', 'Period'), periodType(e.period.type)[M.lang]],
      [L('نوع الأسبوع', 'Week type'), wt ? wt[M.lang] : ''],
      [L('مستوى الحمل (من 10)', 'Load (of 10)'), e.week.load],
      [L('ملاحظة', 'Note'), pv(e.week.note)]
    ] });
    var rows = [];
    for (var i = 0; i < 7; i++) {
      var k = (e.week.days || [])[i] || '';
      var s = k ? plan.sessions[k] : null;
      rows.push([DAYS[i], printDate(plan.start, e.n * 7 + i), s ? (pv(s.title) || k) : L('راحة', 'Rest'),
        s ? 'RPE ' + (s.rpe || '-') + ' · ' + (s.duration || '-') + ' ' + L('د', 'min') : '']);
    }
    out.push({ t: 'table', head: [L('اليوم', 'Day'), L('التاريخ', 'Date'), L('الوحدة', 'Session'), L('الشدة والمدة', 'RPE · duration')], rows: rows });
    var dl = [0, 1, 2, 3, 4, 5, 6].map(function (i2) {
      var k2 = (e.week.days || [])[i2]; var sx = k2 ? plan.sessions[k2] : null;
      return sx ? Math.round((Number(sx.rpe) || 0) * (Number(sx.duration) || 0)) : 0;
    });
    if (dl.some(function (v) { return v > 0; })) {
      out.splice(out.length - 1, 0, { t: 'chart', kind: 'bars', title: L('حمل الأسبوع (RPE × المدة) لكل يوم', 'Weekly load (RPE × minutes) per day'),
        labels: DAYS, series: [{ name: L('وحدات حمل', 'Load units'), color: '#0b6b5c', values: dl }] });
    }
    return out;
  }
  function doPrint() {
    var doc = buildPrintDoc();
    if (!doc) return;
    window.ADAM_PRINT.open(doc);
  }


  /* ============================================================
     خريطة العضلات — صور الجسم + طبقات المناطق الجاهزة
     الأصول: muscle-map/{body-*,overlay-*}.{jpg,svg} · regions.json · exercise-regions.json
     ============================================================ */
  function ensureMuscleMap() {
    if (M.mm.tried) return;
    M.mm.tried = true;
    var base = window.ADAM_V6_LIB_BASE || '';
    Promise.all([
      fetch(base + 'muscle-map/regions.json', { cache: 'no-store' }).then(function (r) { return r.json(); }),
      fetch(base + 'muscle-map/exercise-regions.json', { cache: 'no-store' }).then(function (r) { return r.json(); })
    ]).then(function (res) {
      M.mm.regions = res[0];
      M.mm.ex = res[1] || [];
      M.mm.loaded = true;
      paint();
    }).catch(function () { M.mm.err = L('تعذّر تحميل خريطة العضلات', 'Could not load the muscle map'); paint(); });
  }

  function mmOverlay(view, sex) {
    var key = sex + '-' + view;
    if (M.mm.svg[key]) return M.mm.svg[key];
    fetch((window.ADAM_V6_LIB_BASE || '') + 'muscle-map/overlay-' + sex + '-' + view + '.svg', { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        M.mm.svg[key] = t.replace(/data-region="([^"]+)"/g, 'data-region="$1" data-p6-act="mmPick" data-p6-v="$1"');
        paint();
      }).catch(function () { M.mm.svg[key] = ''; paint(); });
    return '';
  }

  function mmMuscle(id) {
    var r = M.mm.regions;
    if (!r) return null;
    var all = (r.muscles || []).concat(r.deep || []);
    for (var i = 0; i < all.length; i++) if (all[i].id === id || all[i].svg_id === id) return all[i];
    return null;
  }

  function mmExercises(id) {
    if (!M.mm.ex || !id) return [];
    return M.mm.ex.filter(function (x) {
      return (x.primary || []).indexOf(id) !== -1 || (x.secondary || []).indexOf(id) !== -1;
    });
  }

  function mmStage() {
    var sex = M.mm.sex || 'male';
    var view = M.mm.view || 'front';
    var ov = mmOverlay(view, sex);
    if (ov && M.mm.sel) {
      ov = ov.replace('data-region="' + M.mm.sel + '"', 'class="on" data-region="' + M.mm.sel + '"');
    }
    var h = '<div class="mm-stage">' +
      '<img class="mm-body" src="' + (window.ADAM_V6_LIB_BASE || '') + 'muscle-map/body-' + sex + '-' + view + '.jpg" alt="">' +
      '<div class="mm-ov">' + ov + '</div></div>';
    return h;
  }

  function mmScreen() {
    ensureMuscleMap();
    if (!M.lib) ensureLib();
    var h = head(L('خريطة العضلات', 'Muscle map'), L('العضلات', 'Muscles'),
      M.mm.regions ? '<b>' + d((M.mm.regions.muscles || []).length) + '</b> ' + L('عضلة', 'muscles') : '', 'backToHome');
    if (M.mm.err) return h + '<p class="v6-note">' + esc(M.mm.err) + '</p>';
    if (!M.mm.loaded) return h + '<div class="v6-card p6-loading"><span class="p6-spin"></span>' + L('جارٍ تحميل الخريطة…', 'Loading the map…') + '</div>';

    /* الجسم + الطبقة */
    h += '<div class="mm-seg">' +
      '<button type="button" class="mm-sb' + (M.mm.view !== 'back' ? ' on' : '') + '" data-p6-act="mmView" data-p6-v="front">' + L('أمام', 'Front') + '</button>' +
      '<button type="button" class="mm-sb' + (M.mm.view === 'back' ? ' on' : '') + '" data-p6-act="mmView" data-p6-v="back">' + L('خلف', 'Back') + '</button>' +
      '<span class="mm-seg-x"></span>' +
      '<button type="button" class="mm-sb' + (M.mm.sex !== 'female' ? ' on' : '') + '" data-p6-act="mmSex" data-p6-v="male">' + L('رجال', 'Men') + '</button>' +
      '<button type="button" class="mm-sb' + (M.mm.sex === 'female' ? ' on' : '') + '" data-p6-act="mmSex" data-p6-v="female">' + L('نساء', 'Women') + '</button>' +
      '</div>';
    h += mmStage();

    var sel = M.mm.sel ? mmMuscle(M.mm.sel) : null;
    if (!sel) {
      h += '<p class="mm-hint">' + L('اضغط على أي عضلة على الجسم تشوف اسمها وتمارينها.', 'Tap a muscle on the body to see its name and exercises.') + '</p>';
      /* شبكة العضلات كصور مصغّرة */
      h += '<div class="mm-grid">';
      (M.mm.regions.muscles || []).forEach(function (m) {
        h += '<button type="button" class="mm-cell" data-p6-act="mmPick" data-p6-v="' + esc(m.svg_id || m.id) + '">' +
          '<img src="' + (window.ADAM_V6_LIB_BASE || '') + 'muscle-map/chips/' + esc(chipName(m)) + '" alt="" loading="lazy">' +
          '<b>' + esc(m.label_ar) + '</b></button>';
      });
      h += '</div>';
      return h;
    }

    var exs = mmExercises(sel.svg_id || sel.id);
    h += '<div class="mm-detail">' +
      '<h2 class="mm-dt">' + esc(sel.label_ar) + '</h2>' +
      '<p class="mm-dn">' + esc(sel.label_en) + (sel.detail_anatomical ? ' · ' + esc(sel.detail_anatomical) : '') + '</p>' +
      '<p class="mm-dc">' + (M.lang === 'en'
        ? exCount(exs.length) + ' work it · ' + d(exs.filter(function (x) { return (x.primary || []).indexOf(sel.svg_id || sel.id) !== -1; }).length) + ' primary'
        : exCount(exs.length) + ' بيشتغلوا عليها · منهم ' + d(exs.filter(function (x) { return (x.primary || []).indexOf(sel.svg_id || sel.id) !== -1; }).length) + ' أساسي') + '</p>' +
      '<button type="button" class="p6-cta" data-p6-act="mmClose">' + L('اقفل التفاصيل', 'Close') + ic('back') + '</button>' +
      '</div>';
    if (exs.length) {
      h += '<div class="ex-grid">';
      exs.slice(0, 24).forEach(function (x) {
        var lib = mmLibByName(x.name_en);
        h += '<div class="ex-card">' +
          '<span class="ex-card-img">' +
          (lib && lib.img ? mediaTag(lib.img, 'ex-card-im', lib.anim, lib.fb)
            : '<span class="ex-ph">' + esc((x.name_ar || x.name_en || '·').charAt(0)) + '</span>') +
          '</span><b>' + esc(x.name_ar || x.name_en || '') + '</b></div>';
      });
      h += '</div>';
      if (exs.length > 24) h += '<p class="v6-note">' + fill(L('يُعرض 24 من {n}', 'Showing 24 of {n}'), { n: d(exs.length) }) + '</p>';
    }
    return h;
  }

  function chipName(m) {
    var id = String(m.svg_id || m.id || '');
    var map = {
      'chest-upper': 'chest', 'chest-lower': 'chest', 'deltoid-front': 'shoulders', 'deltoid-side': 'shoulders',
      'deltoid-rear': 'shoulders', 'quads': 'quadriceps', 'hams': 'hamstrings'
    };
    return (map[id] || id) + '.jpg';
  }

  function mmLibByName(en) {
    if (!M.lib || !en) return null;
    var want = String(en).toLowerCase();
    var hit = null;
    Object.keys(M.lib).some(function (k) {
      var e = M.lib[k];
      if (e.en && String(e.en).toLowerCase() === want) { hit = e; return true; }
      return false;
    });
    return hit;
  }

  /* ============================================================
     شاشة مكتبتي
     ============================================================ */
  /* صورة تمرين شخصي: صورته المحفوظة، وإلا مطابقة بالاسم من المكتبة، وإلا مفيش صورة */
  function myExMedia(ex) {
    if (ex.imageUrl) return { src: ex.imageUrl, anim: /\.webp$/i.test(ex.imageUrl), fb: '' };
    if (!M.lib) { ensureLib(); return null; }
    var nm = String(ex.name || '').trim().toLowerCase();
    var ar = String(ex.name || '').trim();
    if (!nm) return null;
    var hit = null;
    Object.keys(M.lib).some(function (k) {
      var e = M.lib[k];
      if ((e.en && String(e.en).toLowerCase() === nm) || (e.ar && String(e.ar).trim() === ar)) { hit = e; return true; }
      return false;
    });
    if (!hit || !hit.img) return null;
    return { src: hit.img, anim: !!hit.anim, fb: hit.fb || '' };
  }

  /* تفاصيل تمرين من مكتبتي — بتفتح مكانها على الأرضية */
  function myExDetail(ex, ml) {
    var canDel = ml.admin || (ml.me && String(ex.createdBy || '').toLowerCase() === ml.me);
    var h = '<section class="p6-myexd">';
    var md2 = myExMedia(ex);
    if (md2) h += '<div class="p6-heroimg">' + mediaTag(md2.src, 'p6-heroimg-i', md2.anim, md2.fb, true) + '</div>';
    h += '<h2 class="p6-myd-t">' + esc(ex.name || '') + '</h2>';
    h += '<p class="p6-myd-m">' + esc(mname(ex.muscle) + ' · ' + ename(ex.equipment)) + '</p>';
    if (ex.notes) h += '<p class="p6-myd-n">' + esc(ex.notes) + '</p>';
    if (hasAnatomy(ex)) h += '<p class="p6-myd-an">' + ic('info') + L('توجد تفاصيل تشريحية محفوظة مع التمرين', 'This exercise has anatomy details saved') + '</p>';
    h += '<div class="p6-myd-acts">' +
      '<button type="button" class="p6-cta" data-p6-act="useMyEx" data-p6-v="' + esc(ex.id) + '">' + L('أضف لتمرين اليوم', 'Add to today') + ic('back') + '</button>' +
      (canDel ? '<button type="button" class="p6-myd-del" data-p6-act="delMyEx" data-p6-v="' + esc(ex.id) + '">' + L('احذف التمرين', 'Delete exercise') + '</button>' : '') +
      '<button type="button" class="p6-myd-x" data-p6-act="closeMyEx">' + L('إغلاق', 'Close') + '</button>' +
      '</div>';
    if (ml.msg) h += msgHtml();
    return h + '</section>';
  }

  function mylibScreen() {
    var ml = M.mylib;
    var h = head(L('مكتبة تمارينك', 'Your own library'), L('مكتبتي الخاصة', 'My library'),
      ml.items.length ? exCount(ml.items.length) : '');
    h += '<p class="v6-note">' + L('تظل التمارين التي تضيفها هنا محفوظة لك.', 'Exercises you add here stay saved for you.') + '</p>';

    if (ml.error) {
      h += '<div class="v6-card">' + emptyCard('warn', L('تعذّر تحميل مكتبتك', 'Could not load your library'), esc(ml.error),
        btn(L('إعادة المحاولة', 'Try again'), 'myReload', { cls: 'block' })) + '</div>';
      return h;
    }
    if (!ml.loaded) {
      return h + '<div class="v6-card p6-loading"><span class="p6-spin"></span>' + L('جارٍ تحميل مكتبتك…', 'Loading your library…') + '</div>';
    }

    if (!ml.items.length) {
      h += '<div class="v6-card">' + emptyCard('book', L('مكتبتك فارغة', 'Your library is empty'),
        L('أضف أول تمرين أدناه.', 'Add your first exercise below.'), '', 'lib') + '</div>';
    } else {
      h += '<div class="v6-list">';
      ml.items.forEach(function (ex) {
        var canDel = ml.admin || (ml.me && String(ex.createdBy || '').toLowerCase() === ml.me);
        h += '<div class="v6-row p6-myex' + (ml.open === ex.id ? ' is-open' : '') + '" data-p6-act="openMyEx" data-p6-v="' + esc(ex.id) + '">' +
          (function () {
            var md = myExMedia(ex);
            return md ? mediaTag(md.src, 'v6-thumb', md.anim, md.fb)
              : '<span class="v6-thumb p6-thumb-ph">' + esc((ex.name || '·').charAt(0)) + '</span>';
          })() +
          '<span class="v6-rt"><b>' + esc(ex.name || '') + '</b>' +
          '<small>' + esc(mname(ex.muscle) + ' · ' + ename(ex.equipment) + (hasAnatomy(ex) ? ' · ' + L('تفاصيل تشريحية', 'anatomy details') : '')) + '</small>' +
          (ex.notes ? '<span class="p6-myex-notes">' + esc(ex.notes) + '</span>' : '') + '</span>' +
          (canDel ? '<button type="button" class="p6-del" data-p6-act="delMyEx" data-p6-v="' + esc(ex.id) + '" aria-label="' + L('حذف', 'Delete') + '">' + ic('trash') + '</button>' : '') +
          '</div>';
        if (ml.open === ex.id) h += myExDetail(ex, ml);
      });
      h += '</div>';
    }

    /* إضافة تمرين جديد */
    var f = ml.form;
    h += '<section class="v6-card p6-addform">';
    h += '<button type="button" class="p6-addhead" data-p6-act="myForm"><span>' + ic(ml.formOpen ? 'minus' : 'plus') + '<b>' + L('إضافة تمرين جديد', 'Add a new exercise') + '</b></span>' + ic(ml.formOpen ? 'up' : 'down') + '</button>';
    if (ml.formOpen) {
      h += '<div class="p6-formb">';
      h += field(L('اسم التمرين', 'Exercise name'), input('mylib', 'name', f.name, { ph: L('مثلًا: سكوات بالدمبل', 'e.g. Dumbbell squat') }));
      h += '<div class="p6-row2">' +
        field(L('العضلة', 'Muscle'), select('mylib', 'muscle', Object.keys(MUSCLES).map(function (k) { return { id: k, ar: MUSCLES[k].ar, en: MUSCLES[k].en }; }), f.muscle)) +
        field(L('الأداة', 'Equipment'), select('mylib', 'equipment', Object.keys(EQUIP).map(function (k) { return { id: k, ar: EQUIP[k].ar, en: EQUIP[k].en }; }), f.equipment)) +
        '</div>';
      h += field(L('ملاحظات (اختياري)', 'Notes (optional)'), input('mylib', 'notes', f.notes, {}), 'p6-mt');
      h += '<div class="p6-sub">' + L('تفاصيل تشريحية (اختياري)', 'Anatomy details (optional)') + '</div>';
      h += field(L('طريقة الأداء', 'How to perform'), area('mylib', 'howTo', f.howTo, '', 2));
      h += field(L('الهدف من التمرين', 'Goal of the exercise'), input('mylib', 'goal', f.goal, {}), 'p6-mt');
      h += '<div class="p6-row2">' +
        field(L('العضلات الأساسية', 'Primary muscles'), input('mylib', 'primaryMuscles', f.primaryMuscles, {})) +
        field(L('العضلات المساعدة', 'Assisting muscles'), input('mylib', 'secondaryMuscles', f.secondaryMuscles, {})) + '</div>';
      h += '<div class="p6-row2">' +
        field(L('منشأ العضلة', 'Origin'), input('mylib', 'origin', f.origin, {})) +
        field(L('اندغام العضلة', 'Insertion'), input('mylib', 'insertion', f.insertion, {})) + '</div>';
      /* الصورة */
      h += '<div class="p6-imgpick">';
      if (ml.img) {
        h += '<div class="p6-preview"><img src="' + esc(ml.img) + '" alt=""><button type="button" class="p6-del" data-p6-act="myNoImg">' + ic('x') + '</button></div>';
      }
      h += '<label class="v6-btn ghost p6-filelabel">' + ic('img') + '<span>' + (ml.img ? L('تغيير الصورة', 'Change image') : L('اختر صورة (اختياري)', 'Choose an image (optional)')) + '</span>' +
        '<input type="file" accept="image/*" data-p6-file="1"></label>';
      h += '</div>';
      h += '<div class="p6-actions">' + btn(ml.saving ? L('جارٍ الحفظ…', 'Saving…') : L('+ حفظ في مكتبتي', '+ Save to my library'), 'mySave', { cls: 'p6-primary block', icon: 'save' }) + '</div>';
      h += '</div>';
    }
    h += '</section>';
    if (ml.msg) h += '<p class="p6-msg' + (ml.msgKind === 'error' ? ' is-error' : (ml.msgKind === 'ok' ? ' is-ok' : '')) + '">' + esc(ml.msg) + '</p>';
    return h;
  }

  function hasAnatomy(ex) {
    return !!(ex && (ex.goal || ex.primaryMuscles || ex.secondaryMuscles || ex.origin || ex.insertion || ex.howTo));
  }

  function myAct(act, el) {
    var ml = M.mylib;
    var v = el.getAttribute('data-p6-v');
    switch (act) {
      case 'openMyEx': ml.open = (ml.open === v ? '' : v); ml.msg = ''; paint(); return;
      case 'closeMyEx': ml.open = ''; ml.msg = ''; paint(); return;
      case 'mmView': M.mm.view = v || 'front'; M.mm.sel = ''; paint(); return;
      case 'mmSex': M.mm.sex = v || 'male'; M.mm.sel = ''; paint(); return;
      case 'mmPick': M.mm.sel = (M.mm.sel === v ? '' : v); paint(); return;
      case 'mmClose': M.mm.sel = ''; paint(); return;
      case 'backToHome': if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go('home', 'today'); return;
      case 'myForm': ml.formOpen = !ml.formOpen; ml.msg = ''; paint(); return;
      case 'myReload': ml.error = ''; ml.loaded = false; loadMyLib(); paint(); return;
      case 'myNoImg': ml.img = ''; paint(); return;

      case 'mySave': {
        var f = ml.form;
        var name = String(f.name || '').trim();
        if (!name) { ml.msg = L('اكتب اسم التمرين', 'Enter the exercise name'); ml.msgKind = 'error'; paint(); return; }
        ml.saving = true; ml.msg = L('جارٍ الحفظ…', 'Saving…'); ml.msgKind = '';
        paint();
        var body = {
          name: name, muscle: f.muscle, equipment: f.equipment,
          notes: String(f.notes || '').trim(), howTo: String(f.howTo || '').trim(), goal: String(f.goal || '').trim(),
          primaryMuscles: String(f.primaryMuscles || '').trim(), secondaryMuscles: String(f.secondaryMuscles || '').trim(),
          origin: String(f.origin || '').trim(), insertion: String(f.insertion || '').trim(),
          imageUrl: ml.img || ''
        };
        if (!(window.AdamV6PlanData && window.AdamV6PlanData.saveMyExercise)) {
          ml.saving = false;
          ml.msg = L('حفظ المكتبة يعمل داخل التطبيق — هذه معاينة فقط.', 'Saving the library runs inside the app — this is a preview only.');
          ml.msgKind = 'error';
          paint(); return;
        }
        window.AdamV6PlanData.saveMyExercise(body).then(function (r) {
          ml.saving = false;
          if (r && r.ok) {
            ml.items = [Object.assign({ id: r.id || ('ex_' + Date.now()), createdBy: ml.me }, body)].concat(ml.items);
            ml.form = { name: '', muscle: f.muscle, equipment: f.equipment, notes: '', howTo: '', goal: '', primaryMuscles: '', secondaryMuscles: '', origin: '', insertion: '' };
            ml.img = ''; ml.msg = L('حُفظ في مكتبتك', 'Saved to your library'); ml.msgKind = 'ok';
          } else {
            ml.msg = (r && r.error) || L('تعذّر الحفظ.', 'Could not save.'); ml.msgKind = 'error';
          }
          paint();
        }).catch(function (err) { ml.saving = false; ml.msg = String(err && err.message || err); ml.msgKind = 'error'; paint(); });
        return;
      }

      case 'delMyEx': {
        if (!window.confirm(L('هل تريد حذف هذا التمرين من مكتبتك؟', 'Delete this exercise from your library?'))) return;
        if (!(window.AdamV6PlanData && window.AdamV6PlanData.deleteMyExercise)) {
          ml.msg = L('الحذف يعمل داخل التطبيق — هذه معاينة فقط.', 'Delete runs inside the app — this is a preview only.');
          ml.msgKind = 'error'; paint(); return;
        }
        window.AdamV6PlanData.deleteMyExercise(v).then(function (r) {
          if (r && r.ok) { ml.items = ml.items.filter(function (x) { return x.id !== v; }); ml.msg = ''; }
          else { ml.msg = (r && r.error) || L('تعذّر الحذف.', 'Could not delete.'); ml.msgKind = 'error'; }
          paint();
        }).catch(function (err) { ml.msg = String(err && err.message || err); ml.msgKind = 'error'; paint(); });
        return;
      }

      case 'useMyEx': {
        var ex = ml.items.filter(function (x) { return x.id === v; })[0];
        if (!ex) return;
        if (window.AdamV6PlanData && window.AdamV6PlanData.addMyExerciseToDay) {
          window.AdamV6PlanData.addMyExerciseToDay(ex).then(function (r) {
            ml.msg = (r && r.ok) ? fill(L('أُضيف: {name}. عدّل المجموعات والتكرار إن رغبت', 'Added: {name}. Adjust sets and reps as you like'), { name: ex.name })
              : ((r && r.error) || L('تعذّرت الإضافة.', 'Could not add.'));
            ml.msgKind = (r && r.ok) ? 'ok' : 'error';
            paint();
          });
        } else {
          ml.msg = L('إضافة تمرين لبرنامجك تعمل داخل التطبيق — هذه معاينة فقط.', 'Adding to your program runs inside the app — this is a preview only.');
          ml.msgKind = 'error'; paint();
        }
        return;
      }
    }
  }

  function loadMyLib() {
    var ml = M.mylib;
    if (!(window.AdamV6PlanData && window.AdamV6PlanData.loadMyLib)) {
      ml.loaded = true; ml.items = []; return;
    }
    window.AdamV6PlanData.loadMyLib().then(function (r) {
      ml.loaded = true;
      if (r && r.error) { ml.error = r.error; paint(); return; }
      ml.items = (r && r.items) || [];
      ml.me = (r && r.me) || '';
      ml.admin = !!(r && r.admin);
      paint();
    }).catch(function (err) { ml.loaded = true; ml.error = String(err && err.message || err); paint(); });
  }

  /* صورة المكتبة: تصغير زي التطبيق القديم قبل الحفظ */
  function readImage(file, cb) {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { M.mylib.msg = L('الصورة كبيرة · اختر صورة أصغر من 3 ميجا', 'Image is too big — pick one under 3 MB'); M.mylib.msgKind = 'error'; paint(); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 900, w = img.width, h = img.height;
        if (w > max || h > max) { var r = Math.min(max / w, max / h); w = Math.round(w * r); h = Math.round(h * r); }
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        cb(cv.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = function () { M.mylib.msg = L('تعذّرت قراءة هذه الصورة · جرّب صورة أخرى', 'Could not read this image, try another'); M.mylib.msgKind = 'error'; paint(); };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  /* ============================================================
     شاشة الحاسبات
     ============================================================ */
  var CALC_TABS = [
    { id: 'bmi', ar: 'BMI', en: 'BMI' },
    { id: 'bmr', ar: 'BMR / TDEE', en: 'BMR / TDEE' },
    { id: 'rm', ar: 'الرفعة القصوى', en: '1RM' },
    { id: 'macro', ar: 'الماكروز', en: 'Macros' },
    { id: 'hr', ar: 'نبض القلب', en: 'Heart rate' },
    { id: 'water', ar: 'الماء', en: 'Water' },
    { id: 'unit', ar: 'تحويل وحدات', en: 'Unit converter' }
  ];

  function calcScreen() {
    var c = M.calc;
    var h = head(L('أدوات حسابية', 'Calculators'), L('الحاسبات', 'Calculators'), '', 'home');
    h += '<div class="v6-chips p6-calc-tabs">' + CALC_TABS.map(function (t) {
      return '<button type="button" class="' + (c.tab === t.id ? 'on' : '') + '" data-p6-act="calcTab" data-p6-v="' + t.id + '">' + esc(t[M.lang]) + '</button>';
    }).join('') + '</div>';

    var body = '';
    if (c.tab === 'bmi') body = calcBmi(c);
    else if (c.tab === 'bmr') body = calcBmr(c);
    else if (c.tab === 'rm') body = calcRm(c);
    else if (c.tab === 'macro') body = calcMacro(c);
    else if (c.tab === 'hr') body = calcHr(c);
    else if (c.tab === 'water') body = calcWater(c);
    else body = calcUnit(c);

    h += body;
    if (c.msg) h += '<p class="p6-msg is-error">' + esc(c.msg) + '</p>';
    return h;
  }

  function resCard(rows, title) {
    if (!rows || !rows.length) return '';
    return '<section class="v6-card p6-res"><div class="v6-card-h"><b>' + (title || L('النتيجة', 'Result')) + '</b></div>' +
      rows.map(function (r) {
        return '<div class="p6-res-line"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>';
      }).join('') + '</section>';
  }

  function calcBmi(c) {
    var h = '<section class="v6-card"><div class="v6-card-h"><b>' + L('مؤشر كتلة الجسم', 'Body mass index') + '</b></div>';
    h += '<div class="p6-row2">' +
      field(L('الوزن (كجم)', 'Weight (kg)'), input('calc:bmi', 'w', c.bmi.w, { type: 'number', num: true, ph: '70' })) +
      field(L('الطول (سم)', 'Height (cm)'), input('calc:bmi', 'h', c.bmi.h, { type: 'number', num: true, ph: '175' })) + '</div>';
    h += '<div class="p6-actions">' + btn(L('احسب', 'Calculate'), 'calcRun', { v: 'bmi', cls: 'p6-primary block' }) + '</div></section>';
    if (c.out && c.out.tab === 'bmi') h += resCard(c.out.rows);
    return h;
  }

  function calcBmr(c) {
    var h = '<section class="v6-card"><div class="v6-card-h"><b>' + L('معدل الأيض واحتياجك اليومي', 'Metabolism & daily need') + '</b></div>';
    h += '<div class="p6-row2">' +
      field(L('النوع', 'Sex'), select('calc:bmr', 'sex', [{ id: 'male', ar: 'ذكر', en: 'Male' }, { id: 'female', ar: 'أنثى', en: 'Female' }], c.bmr.sex, { rerender: false })) +
      field(L('العمر', 'Age'), input('calc:bmr', 'age', c.bmr.age, { type: 'number', num: true, ph: '30' })) + '</div>';
    h += '<div class="p6-row2">' +
      field(L('الوزن (كجم)', 'Weight (kg)'), input('calc:bmr', 'w', c.bmr.w, { type: 'number', num: true, ph: '70' })) +
      field(L('الطول (سم)', 'Height (cm)'), input('calc:bmr', 'h', c.bmr.h, { type: 'number', num: true, ph: '175' })) + '</div>';
    h += field(L('مستوى النشاط', 'Activity level'), select('calc:bmr', 'act', ACTIVITY.map(function (a) { return { id: a.value, ar: a.ar, en: a.en }; }), c.bmr.act, { rerender: false }), 'p6-mt');
    h += '<div class="p6-actions">' + btn(L('احسب', 'Calculate'), 'calcRun', { v: 'bmr', cls: 'p6-primary block' }) + '</div></section>';
    if (c.out && c.out.tab === 'bmr') h += resCard(c.out.rows);
    return h;
  }

  function calcRm(c) {
    var h = '<section class="v6-card"><div class="v6-card-h"><b>' + L('الرفعة القصوى التقديرية', 'Estimated one-rep max') + '</b></div>';
    h += '<div class="p6-row2">' +
      field(L('الوزن المرفوع', 'Weight lifted'), input('calc:rm', 'w', c.rm.w, { type: 'number', num: true, ph: '100' })) +
      field(L('عدد العدات', 'Reps done'), input('calc:rm', 'r', c.rm.r, { type: 'number', num: true, ph: '5' })) + '</div>';
    h += '<div class="p6-actions">' + btn(L('احسب', 'Calculate'), 'calcRun', { v: 'rm', cls: 'p6-primary block' }) + '</div></section>';
    if (c.out && c.out.tab === 'rm') {
      h += resCard(c.out.rows);
      h += '<section class="v6-card"><div class="v6-card-h"><b>' + L('جدول النسب والعدات', 'Percentage / reps table') + '</b></div>' +
        '<div class="p6-rmtable">' + c.out.table.map(function (row) {
          return '<div class="p6-res-line"><span>' + esc(row[0]) + '</span><b>' + esc(row[1]) + '</b></div>';
        }).join('') + '</div></section>';
    }
    return h;
  }

  function calcMacro(c) {
    var h = '<section class="v6-card"><div class="v6-card-h"><b>' + L('توزيع الماكروز', 'Macro split') + '</b></div>';
    h += '<div class="p6-row2">' +
      field(L('الوزن (كجم)', 'Weight (kg)'), input('calc:macro', 'w', c.macro.w, { type: 'number', num: true, ph: '70' })) +
      field(L('السعرات اليومية (TDEE)', 'Daily calories (TDEE)'), input('calc:macro', 'tdee', c.macro.tdee, { type: 'number', num: true, ph: c.tdee ? String(c.tdee) : '2500' })) + '</div>';
    h += '<p class="v6-hint">' + L('اترك حقل السعرات فارغًا لتُستخدم النتيجة تلقائيًا إذا حسبت BMR/TDEE.', 'Leave calories empty to use the BMR/TDEE result automatically.') + '</p>';
    h += field(L('الهدف', 'Goal'), select('calc:macro', 'goal', MACRO_GOALS.map(function (g) { return { id: g.value, ar: g.ar, en: g.en }; }), c.macro.goal, { rerender: false }), 'p6-mt');
    h += '<div class="p6-actions">' + btn(L('احسب', 'Calculate'), 'calcRun', { v: 'macro', cls: 'p6-primary block' }) + '</div></section>';
    if (c.out && c.out.tab === 'macro') h += resCard(c.out.rows);
    return h;
  }

  function calcHr(c) {
    var h = '<section class="v6-card"><div class="v6-card-h"><b>' + L('مناطق نبض القلب', 'Heart-rate zones') + '</b></div>';
    h += '<div class="p6-row2">' +
      field(L('العمر', 'Age'), input('calc:hr', 'age', c.hr.age, { type: 'number', num: true, ph: '30' })) +
      field(L('نبض الراحة (اختياري)', 'Resting HR (optional)'), input('calc:hr', 'rest', c.hr.rest, { type: 'number', num: true, ph: '60' })) + '</div>';
    h += '<div class="p6-actions">' + btn(L('احسب', 'Calculate'), 'calcRun', { v: 'hr', cls: 'p6-primary block' }) + '</div></section>';
    if (c.out && c.out.tab === 'hr') h += resCard(c.out.rows);
    return h;
  }

  function calcWater(c) {
    var h = '<section class="v6-card"><div class="v6-card-h"><b>' + L('احتياجك اليومي من الماء', 'Daily water need') + '</b></div>';
    h += '<div class="p6-row2">' +
      field(L('الوزن (كجم)', 'Weight (kg)'), input('calc:water', 'w', c.water.w, { type: 'number', num: true, ph: '70' })) +
      field(L('دقائق التمرين (اختياري)', 'Exercise minutes (optional)'), input('calc:water', 'min', c.water.min, { type: 'number', num: true, ph: '45' })) + '</div>';
    h += '<div class="p6-actions">' + btn(L('احسب', 'Calculate'), 'calcRun', { v: 'water', cls: 'p6-primary block' }) + '</div></section>';
    if (c.out && c.out.tab === 'water') h += resCard(c.out.rows);
    return h;
  }

  function calcUnit(c) {
    var u = c.unit;
    var h = '<section class="v6-card"><div class="v6-card-h"><b>' + L('تحويل الوحدات', 'Unit converter') + '</b></div>';
    h += '<div class="p6-sub">' + L('الوزن', 'Weight') + '</div><div class="p6-row2">' +
      field(L('كجم', 'kg'), input('calc:unit', 'kg', u.kg, { type: 'number', num: true })) +
      field(L('رطل (lb)', 'Pounds (lb)'), input('calc:unit', 'lb', u.lb, { type: 'number', num: true })) + '</div>';
    h += '<div class="p6-sub">' + L('الطول', 'Height') + '</div><div class="p6-row3">' +
      field(L('سم', 'cm'), input('calc:unit', 'cm', u.cm, { type: 'number', num: true })) +
      field(L('قدم', 'feet'), input('calc:unit', 'ft', u.ft, { type: 'number', num: true })) +
      field(L('بوصة', 'inch'), input('calc:unit', 'in', u.in, { type: 'number', num: true })) + '</div>';
    h += '<div class="p6-sub">' + L('المسافة', 'Distance') + '</div><div class="p6-row2">' +
      field(L('كم', 'km'), input('calc:unit', 'km', u.km, { type: 'number', num: true })) +
      field(L('ميل', 'miles'), input('calc:unit', 'mi', u.mi, { type: 'number', num: true })) + '</div>';
    h += '<p class="v6-hint">' + L('اكتب في أي خانة، والباقي يتحوّل تلقائيًا.', 'Type in any field and the rest convert automatically.') + '</p></section>';
    return h;
  }

  function calcAct(act, el) {
    var c = M.calc;
    if (act === 'calcTab') { c.tab = el.getAttribute('data-p6-v'); c.msg = ''; paint(); return; }
    if (act !== 'calcRun') return;
    var which = el.getAttribute('data-p6-v');
    c.msg = '';
    if (which === 'bmi') {
      var w = parseFloat(c.bmi.w), ht = parseFloat(c.bmi.h);
      if (!w || !ht) { c.msg = L('أدخل أرقامًا صحيحة', 'Enter valid numbers'); paint(); return; }
      var m = ht / 100, bmi = w / (m * m);
      var cat = bmi < 18.5 ? L('نقص في الوزن', 'Underweight') : (bmi < 25 ? L('وزن طبيعي', 'Normal weight') : (bmi < 30 ? L('زيادة في الوزن', 'Overweight') : L('سمنة', 'Obese')));
      c.out = { tab: 'bmi', rows: [[L('مؤشر كتلة الجسم', 'Body mass index'), d(bmi.toFixed(1)) + ' — ' + cat]] };
      paint(); return;
    }
    if (which === 'bmr') {
      var age = parseFloat(c.bmr.age), w2 = parseFloat(c.bmr.w), h2 = parseFloat(c.bmr.h);
      if (!age || !w2 || !h2) { c.msg = L('أدخل أرقامًا صحيحة', 'Enter valid numbers'); paint(); return; }
      var bmr = (10 * w2) + (6.25 * h2) - (5 * age) + (c.bmr.sex === 'male' ? 5 : -161);
      var tdee = bmr * (parseFloat(c.bmr.act) || 1.2);
      c.tdee = Math.round(tdee);
      c.bmrLast = Math.round(bmr);
      if (!c.macro.tdee) c.macro.tdee = String(c.tdee);
      c.out = { tab: 'bmr', rows: [
        [L('معدل الأيض الأساسي (BMR)', 'Basal metabolic rate (BMR)'), d(Math.round(bmr)) + ' ' + L('سعرة/يوم', 'kcal/day')],
        [L('احتياجك اليومي من السعرات (TDEE)', 'Daily calorie need (TDEE)'), d(c.tdee) + ' ' + L('سعرة/يوم', 'kcal/day')]
      ] };
      paint(); return;
    }
    if (which === 'rm') {
      var rw = parseFloat(c.rm.w), rr = parseFloat(c.rm.r);
      if (!rw || !rr) { c.msg = L('أدخل أرقامًا صحيحة', 'Enter valid numbers'); paint(); return; }
      var one = (rr <= 1) ? rw : rw * (1 + rr / 30);
      var table = RM_PCT.map(function (pct, i) {
        return [d(pct) + '% — ' + d(RM_REPS[i]) + ' ' + L('تكرار', 'reps'), d(Math.round(one * pct / 100)) + ' ' + L('كجم', 'kg')];
      });
      c.out = { tab: 'rm', rows: [[L('أقصى وزن لعدة واحدة (1RM) تقديريًا', 'Estimated one-rep max'), d(Math.round(one)) + ' ' + L('كجم', 'kg')]], table: table };
      paint(); return;
    }
    if (which === 'macro') {
      var mw = parseFloat(c.macro.w), manual = parseFloat(c.macro.tdee), td = manual || c.tdee;
      if (!mw || !td) { c.msg = L('أدخل أرقامًا صحيحة', 'Enter valid numbers'); paint(); return; }
      var goal = MACRO_GOALS.filter(function (g) { return g.value === c.macro.goal; })[0] || MACRO_GOALS[0];
      var cal = Math.round(td * goal.factor);
      var cut = goal.value === 'cutting' || goal.value === 'aggressive_cut';
      var pg = Math.round(mw * (cut ? 2.2 : 1.8));
      var pc = pg * 4;
      var fc = cal * 0.25, fg = Math.round(fc / 9);
      var cc = Math.max(0, cal - pc - fc), cg = Math.round(cc / 4);
      c.out = { tab: 'macro', rows: [
        [L('السعرات المستهدفة', 'Target calories'), d(cal) + ' ' + L('سعرة/يوم', 'kcal/day')],
        [L('بروتين', 'Protein'), d(pg) + ' ' + L('جم', 'g')],
        [L('كاربوهيدرات', 'Carbs'), d(cg) + ' ' + L('جم', 'g')],
        [L('دهون', 'Fat'), d(fg) + ' ' + L('جم', 'g')]
      ] };
      paint(); return;
    }
    if (which === 'hr') {
      var ha = parseFloat(c.hr.age);
      if (!ha) { c.msg = L('أدخل أرقامًا صحيحة', 'Enter valid numbers'); paint(); return; }
      var maxHr = 220 - ha;
      var rest = parseFloat(c.hr.rest) || 0;
      if (ha < 5 || ha > 100 || (String(c.hr.rest || '').trim() !== '' && (!(rest >= 20 && rest <= 200) || rest >= maxHr))) {
        c.out = null;
        c.msg = L('يجب أن يكون السن بين 5 و100 · ونبض الراحة بين 20 و200 وأقل من أقصى نبض.', 'Age must be 5–100, resting HR 20–200 and below max HR.');
        paint(); return;
      }
      var zoneHr = function (f) { return rest ? Math.round((maxHr - rest) * f + rest) : Math.round(maxHr * f); };
      var ranges = [[0.5, 0.6], [0.6, 0.7], [0.7, 0.8], [0.8, 0.9], [0.9, 1.0]];
      var znames = [
        [L('المنطقة 1 — تعافي خفيف', 'Zone 1 — easy recovery')],
        [L('المنطقة 2 — حرق دهون / إحماء', 'Zone 2 — fat burn / warm-up')],
        [L('المنطقة 3 — تحمل هوائي', 'Zone 3 — aerobic')],
        [L('المنطقة 4 — عتبة اللاكتات', 'Zone 4 — lactate threshold')],
        [L('المنطقة 5 — أقصى مجهود', 'Zone 5 — max effort')]
      ];
      var rows = [[L('أقصى معدل نبض تقديريًا', 'Estimated max HR'), d(Math.round(maxHr)) + ' ' + L('نبضة/دقيقة', 'bpm')]];
      ranges.forEach(function (rg, i) {
        rows.push([znames[i][0], d(zoneHr(rg[0])) + ' - ' + d(zoneHr(rg[1])) + ' ' + L('نبضة/دقيقة', 'bpm')]);
      });
      c.out = { tab: 'hr', rows: rows };
      paint(); return;
    }
    if (which === 'water') {
      var ww = parseFloat(c.water.w);
      if (!ww) { c.msg = L('أدخل أرقامًا صحيحة', 'Enter valid numbers'); paint(); return; }
      var mins = parseFloat(c.water.min) || 0;
      var total = (ww * 35 + (mins / 30) * 350) / 1000;
      c.out = { tab: 'water', rows: [[L('احتياجك اليومي من الماء', 'Daily water need'), d(total.toFixed(1)) + ' ' + L('لتر', 'litres')]] };
      paint(); return;
    }
  }

  /* تحويل الوحدات: بيتحوّل وانت بتكتب، من غير إعادة رسم عشان المؤشر يفضل مكانه */
  var KG_LB = 0.45359237, CM_IN = 2.54, KM_MI = 1.609344;
  function unitConvert(key, el) {
    var c = M.calc.unit;
    var root = el.closest('.v6-card');
    var setv = function (k, v) {
      c[k] = v === '' ? '' : String(v);
      var inp = root ? root.querySelector('[data-p6-ref="calc:unit"][data-p6-set="' + k + '"]') : null;
      if (inp) inp.value = c[k];
    };
    var val = function (k) { var v = parseFloat(c[k]); return isFinite(v) ? v : null; };
    var bad = String(c[key] || '') !== '' && !(parseFloat(c[key]) >= 0);
    if (bad) { M.calc.msg = L('اكتب رقم صفر أو أكبر.', 'Enter a number, zero or more.'); return true; }
    M.calc.msg = '';
    if (key === 'kg') { var kg = val('kg'); setv('lb', kg == null || kg === 0 ? '' : (kg / KG_LB).toFixed(1)); }
    else if (key === 'lb') { var lb = val('lb'); setv('kg', lb == null || lb === 0 ? '' : (lb * KG_LB).toFixed(1)); }
    else if (key === 'cm') {
      var cm = val('cm');
      if (cm == null || cm === 0) { setv('ft', ''); setv('in', ''); }
      else { var ti = cm / CM_IN; setv('ft', Math.floor(ti / 12)); setv('in', (ti % 12).toFixed(1)); }
    } else if (key === 'ft' || key === 'in') {
      var ft = val('ft') || 0, inch = val('in') || 0;
      if (!ft && !inch) setv('cm', ''); else setv('cm', Math.round((ft * 12 + inch) * CM_IN));
    } else if (key === 'km') { var km = val('km'); setv('mi', km == null || km === 0 ? '' : (km / KM_MI).toFixed(2)); }
    else if (key === 'mi') { var mi = val('mi'); setv('km', mi == null || mi === 0 ? '' : (mi * KM_MI).toFixed(2)); }
    return true;
  }

  /* ============================================================
     التوصيل: رسم · أحداث · تسجيل الشاشات
     ============================================================ */
  M.openPer = {}; M.openBank = false; M.imgOpen = -1;
  M.mm = { tried: false, loaded: false, err: '', regions: null, ex: null, svg: {}, view: 'front', sex: 'male', sel: '' };
  M.pr = { scope: 'season', week: '0', session: '' };

  var SCREENS = {};
  var wired = false;

  function v6state() { return (window.AdamV6 && window.AdamV6.state) || {}; }
  function curScreen() {
    var s = v6state().screen || '';
    return SCREENS[s] ? s : '';
  }
  function ctxNow() {
    var st = v6state();
    return { data: st.data || {}, state: st, L: L, ico: ic };
  }

  function adopt(ctx) {
    ctx = ctx || {};
    var st = ctx.state || v6state();
    var lang = st.lang === 'en' ? 'en' : 'ar';
    if (lang !== M.lang) { M.lang = lang; M.sig = ''; }
    var data = ctx.data || st.data || {};
    if (data === M.lastData && (!data.plan || data.plan.doc === M.lastDoc)) return;
    M.lastData = data;
    M.lastDoc = data.plan && data.plan.doc;
    if (data.plan) {
      var p = data.plan;
      if (p.doc !== undefined) {
        if (p.doc) M.plan = p.doc;
        if (p.loaded !== undefined) M.loaded = !!p.loaded;
        M.error = p.error || '';
        if (p.ctx) M.pctx = Object.assign({}, p.ctx);
      } else {
        M.plan = p; M.loaded = true;
      }
    }
    if (data.mylib) {
      var ml = data.mylib;
      M.mylib.items = ml.items || [];
      M.mylib.loaded = ml.loaded !== false;
      M.mylib.error = ml.error || '';
      M.mylib.canDelete = !!ml.canDelete;
      M.mylib.admin = !!ml.admin;
      M.mylib.me = String(ml.me || '').toLowerCase();
    }
    if (data.calc && data.calc.profile) {
      var pr = data.calc.profile, c = M.calc;
      if (!M.prefilled) {
        M.prefilled = true;
        if (pr.weight) { c.bmi.w = c.bmr.w = c.macro.w = c.water.w = String(pr.weight); }
        if (pr.height) { c.bmi.h = c.bmr.h = String(pr.height); }
        if (pr.age) { c.bmr.age = c.hr.age = String(pr.age); }
        if (pr.sex) c.bmr.sex = pr.sex === 'female' ? 'female' : 'male';
        if (pr.tdee) { c.tdee = Number(pr.tdee); c.macro.tdee = String(pr.tdee); }
      }
    }
  }

  /* إعادة الرسم عبر v6 (وبديل لو نسخة v6 مش عارفة الشاشة) */
  function paint() {
    wireOnce();
    var key0 = curScreen();
    if (key0 === 'plan' && !M.loaded && !M.triedAuto) { M.triedAuto = true; if (window.AdamV6PlanData && window.AdamV6PlanData.loadPlan) loadPlan(); else M.loaded = true; }
    if (key0 === 'mylib' && !M.mylib.loaded && !M.triedLib) { M.triedLib = true; loadMyLib(); }
    if (window.AdamV6 && window.AdamV6.setData) {
      try { window.AdamV6.setData({}); } catch (e) { /* لا شي */ }
    }
    fillIfEmpty();
  }
  function fillIfEmpty() {
    var body = document.querySelector('.v6-body');
    if (!body) return;
    var key = curScreen();
    if (!key) return;
    var html = SCREENS[key].render(ctxNow());
    var cur = body.querySelector('[data-p6-screen]');
    if (cur && cur.getAttribute('data-p6-hash') === hash(html)) return;
    var sc = body.scrollTop;
    body.innerHTML = '<div class="p6-screen" data-p6-screen="1" data-p6-hash="' + hash(html) + '">' + html + '</div>';
    wireAnim(body);
    if (sc) body.scrollTop = sc;
  }
  function hash(s) {
    var h = 5381, i = 0;
    for (; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36) + '_' + s.length;
  }

  function resolve(ref) {
    if (!ref) return null;
    if (ref === 'plan') return M.plan;
    if (ref === 'mylib') return M.mylib.form;
    if (ref === 'tpl') return M.tpl;
    if (ref === 'pick') return M.pick;
    if (ref === 'pr') return M.pr;
    var p = String(ref).split(':');
    if (p[0] === 'period') return M.plan && M.plan.periods[+p[1]];
    if (p[0] === 'block') return M.plan && M.plan.periods[+p[1]] && M.plan.periods[+p[1]].blocks[+p[2]];
    if (p[0] === 'week') { var e = weeksFlat(M.plan)[+p[1]]; return e ? e.week : null; }
    if (p[0] === 'sess') return M.plan && M.plan.sessions[p[1]];
    if (p[0] === 'item') { var s = M.plan && M.plan.sessions[p[1]]; return s ? s.items[+p[2]] : null; }
    if (p[0] === 'group') { var s2 = M.plan && M.plan.sessions[p[1]]; return s2 ? s2.groups[p[2]] : null; }
    if (p[0] === 'calc') return M.calc[p[1]];
    return null;
  }

  function isPlanRef(ref) {
    return ref === 'plan' || /^(period|block|week|sess|item|group):/.test(String(ref || ''));
  }

  function onClick(e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-p6-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-p6-act');
    if (act === 'toggleComp') { toggleComp(el); return; }
    if (act === 'doPrint') { doPrint(); return; }
    if (act.indexOf('calc') === 0) { e.preventDefault(); e.stopPropagation(); calcAct(act, el); return; }
    if (act.indexOf('my') === 0 || act === 'useMyEx' || act === 'delMyEx') { e.preventDefault(); e.stopPropagation(); myAct(act, el); return; }
    e.preventDefault();
    e.stopPropagation();
    planAct(act, el);
  }

  function toggleComp(el) {
    var ref = el.getAttribute('data-p6-ref');
    var key = el.getAttribute('data-p6-set');
    var id = el.getAttribute('data-p6-v');
    var o = resolve(ref);
    if (!o) return;
    var list = Array.isArray(o[key]) ? o[key] : [];
    var i = list.indexOf(id);
    if (i === -1) list.push(id); else list.splice(i, 1);
    o[key] = list;
    if (isPlanRef(ref)) touch();
    paint();
  }

  function onInput(e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    if (el.getAttribute('data-p6-file')) {
      readImage(el.files && el.files[0], function (url) { M.mylib.img = url; M.mylib.msg = ''; paint(); });
      return;
    }
    if (el.tagName === 'SELECT') return;
    var key = el.getAttribute('data-p6-set');
    if (!key) return;
    var ref = el.getAttribute('data-p6-ref');

    if (ref === 'calc:unit') {
      M.calc.unit[key] = el.value;
      var ok = unitConvert(key, el);
      var msgEl = document.querySelector('.p6-msg');
      if (!ok && !msgEl) {
        var sec = document.querySelector('.p6-calc-tabs');
        if (sec && sec.parentNode) {
          var p = document.createElement('p');
          p.className = 'p6-msg is-error';
          p.textContent = M.calc.msg;
          sec.parentNode.insertBefore(p, sec.nextSibling);
        }
      } else if (msgEl && msgEl.parentNode) {
        if (ok) msgEl.parentNode.removeChild(msgEl);
        else msgEl.textContent = M.calc.msg;
      }
      return;
    }

    var o = resolve(ref);
    if (!o) return;
    var v = el.value;
    if (el.getAttribute('data-p6-num')) { var nv = parseFloat(v); v = isFinite(nv) ? nv : ''; }
    o[key] = v;
    if (isPlanRef(ref)) touch();

    /* سلايدر الحمل / RPE: نحدّث الرقم واللون والقرص من غير إعادة رسم */
    if (el.type === 'range' || el.classList.contains('p6-num')) {
      var wrap = el.closest('.p6-load');
      if (wrap) {
        var num = parseFloat(el.value) || 1;
        var lv = loadLevel(num);
        var lab = wrap.querySelector('.p6-loadlab');
        if (lab) { lab.textContent = lv[M.lang] + ' · ' + d(num) + '/10'; lab.style.color = lv.color; }
        var rng = wrap.querySelector('input[type="range"]');
        var nm = wrap.querySelector('.p6-num');
        if (el.type === 'range' && nm) nm.value = el.value;
        if (el.type !== 'range' && rng) rng.value = el.value;
        var wk = el.closest('.p6-week');
        if (wk) {
          var pill = wk.querySelector('.p6-pill');
          if (pill) { pill.textContent = d(num); pill.style.background = lv.color; }
        }
      }
    }
  }

  function onChange(e) {
    var el = e.target;
    if (!el || el.tagName !== 'SELECT') return;
    var key = el.getAttribute('data-p6-set');
    if (!key) return;
    var ref = el.getAttribute('data-p6-ref');
    var o = resolve(ref);
    if (!o) return;
    if (key === 'grp' && el.value === '__new') {
      var s = M.plan.sessions[M.sessionKey];
      if (!s.groups) s.groups = {};
      var letter = GROUP_LETTERS.filter(function (x) { return !s.groups[x]; })[0] || 'Z';
      s.groups[letter] = { type: 'superset', rounds: 3, rest: '90s' };
      o.grp = letter;
      normalizeGroups(s);
      touch(); paint(); return;
    }
    o[key] = el.value;
    if (ref === 'plan' && key === 'start') alignStart(M.plan);
    if (isPlanRef(ref)) touch();
    if (el.getAttribute('data-p6-rerender') === '1') { paint(); return; }
    if (ref === 'calc:unit' || ref === 'calc:bmr' || ref === 'calc:macro') return;
  }

  function onToggle(e) {
    var d0 = e.target;
    if (!d0 || !d0.getAttribute) return;
    if (d0.hasAttribute('data-p6-per')) { M.openPer[d0.getAttribute('data-p6-per')] = d0.open; return; }
    if (d0.hasAttribute('data-p6-bank')) { M.openBank = d0.open; return; }
    if (d0.hasAttribute('data-p6-item')) {
      var i = +d0.getAttribute('data-p6-item');
      if (d0.open) M.openItem = i; else if (M.openItem === i) M.openItem = -1;
    }
  }

  /* صورة مش موجودة على السيرفر → نجرب المصدر اللي بعده، ولو مفيش نسيب المكان فاضي */
  function onMediaError(e) {
    var im = e.target;
    if (!im || im.tagName !== 'IMG') return;
    var fb = im.getAttribute('data-p6-fb');
    if (fb) {
      im.removeAttribute('data-p6-fb');
      im.src = fb;
      return;
    }
    im.removeAttribute('data-p6-src');
    im.style.visibility = 'hidden';
  }

  function wireOnce() {
    if (wired) return;
    wired = true;
    document.addEventListener('click', onClick, true);
    document.addEventListener('input', onInput, true);
    document.addEventListener('change', onChange, true);
    document.addEventListener('toggle', onToggle, true);
    document.addEventListener('error', onMediaError, true);
  }

  function mount(root, ctx) {
    adopt(ctx);
    wireOnce();
    var key = curScreen();
    if (key === 'plan' && !M.loaded && !M.triedAuto) { M.triedAuto = true; if (window.AdamV6PlanData) loadPlan(); else M.loaded = true; }
    if (key === 'mylib' && !M.mylib.loaded && !M.triedLib) { M.triedLib = true; loadMyLib(); }
  }

  /* ---------------- التسجيل في سجل الشاشات ---------------- */
  SCREENS.plan = {
    nav: 'today', ar: 'خطتك', en: 'Plan',
    render: function (ctx) { adopt(ctx); return planScreen(); },
    onMount: mount
  };
  SCREENS.musclemap = {
    nav: 'train', ar: 'العضلات', en: 'Muscles',
    render: function (ctx) { adopt(ctx); return mmScreen(); },
    onMount: mount
  };
  SCREENS.mylib = {
    nav: 'train', ar: 'مكتبتي', en: 'My library',
    render: function (ctx) { adopt(ctx); return mylibScreen(); },
    onMount: mount
  };
  SCREENS.calculators = {
    nav: 'today', ar: 'الحاسبات', en: 'Calculators',
    render: function (ctx) { adopt(ctx); return calcScreen(); },
    onMount: mount
  };
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  Object.keys(SCREENS).forEach(function (k) { window.ADAMV6_SCREENS[k] = SCREENS[k]; });

  /* واجهة صغيرة للمعاينة والتركيب */
  window.AdamV6Plan = {
    paint: paint,
    screens: SCREENS,
    state: M,
    load: function () { loadPlan(); },
    loadLib: function () { loadMyLib(); },
    adopt: adopt,
    setPlan: function (doc, c) { M.plan = doc; M.loaded = true; M.pctx = c || M.pctx; M.sig = ''; paint(); },
    setView: function (v) { M.view = v; paint(); },
    journeyCards: journeyCards,
    figures: function (h) { return ['run', 'swim', 'bike'].map(function (p) { return figureSvg(p, h || 96); }).join(''); },
    /* للمعاينة: يبني مخطط كامل من قالب حقيقي من library/plans-*.js */
    openTemplate: function (id) {
      return ensureTemplates().then(function (list) {
        var tp = (list || []).filter(function (x) { return x.id === id; })[0];
        if (!tp) return null;
        M.plan = fromTemplate(tp, TODAY);
        M.loaded = true;
        M.view = 'plan';
        M.selWeek = -1;
        paint();
        return tp;
      });
    }
  };

  /* ============================================================
     جسر البيانات الحقيقي (نفس مصادر app.js)
     seasonPlans/<c__email> · myExercises
     ============================================================ */
  var FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
  function fb() {
    return Promise.all([
      import(FB + 'firebase-app.js'), import(FB + 'firebase-firestore.js'), import(FB + 'firebase-auth.js')
    ]).then(function (m) {
      var A = m[0], F = m[1], AU = m[2];
      var app = A.getApp();
      return { A: A, F: F, AU: AU, db: F.getFirestore(app), user: AU.getAuth(app).currentUser };
    });
  }
  function meEmail(x) { return String((x.user && x.user.email) || '').toLowerCase(); }

  window.AdamV6PlanData = {
    loadPlan: function (ctx) {
      return fb().then(function (x) {
        var c = ctx || {};
        if (!c.id) return { error: '' };
        var docId = (c.kind === 'squad' ? 'sq__' : 'c__') + String(c.id).toLowerCase();
        return x.F.getDoc(x.F.doc(x.db, 'seasonPlans', docId)).then(function (snap) {
          return { doc: snap.exists() ? snap.data() : null, loaded: true, ctx: { docId: docId } };
        });
      }).catch(function (e) { return { error: String((e && e.message) || e) }; });
    },
    savePlan: function (ctx, plan) {
      return fb().then(function (x) {
        var c = ctx || {};
        if (!c.docId && !c.id) return { ok: false, error: 'no client' };
        var docId = c.docId || ((c.kind === 'squad' ? 'sq__' : 'c__') + String(c.id).toLowerCase());
        var body = Object.assign({}, plan, {
          ownerKind: c.kind,
          clientEmail: c.kind === 'client' ? c.id : '',
          squadId: c.kind === 'squad' ? c.id : '',
          updatedAt: new Date().toISOString(),
          updatedBy: meEmail(x)
        });
        return x.F.setDoc(x.F.doc(x.db, 'seasonPlans', docId), body).then(function () { return { ok: true }; });
      }).catch(function (e) { return { ok: false, error: String((e && e.message) || e) }; });
    },
    loadMyLib: function () {
      return fb().then(function (x) {
        return x.F.getDocs(x.F.collection(x.db, 'myExercises')).then(function (snap) {
          var items = snap.docs.map(function (it) { var d0 = it.data(); d0.id = it.id; return d0; });
          var me = meEmail(x);
          var admin = !!(window.ADAM_IS_ADMIN && window.ADAM_IS_ADMIN());
          return { items: items, me: me, admin: admin };
        });
      }).catch(function (e) { return { error: String((e && e.message) || e) }; });
    },
    saveMyExercise: function (body) {
      return fb().then(function (x) {
        var id = 'ex_' + Date.now();
        return x.F.setDoc(x.F.doc(x.db, 'myExercises', id), Object.assign({ createdBy: meEmail(x) }, body))
          .then(function () { return { ok: true, id: id }; });
      }).catch(function (e) { return { ok: false, error: String((e && e.message) || e) }; });
    },
    deleteMyExercise: function (id) {
      return fb().then(function (x) {
        return x.F.deleteDoc(x.F.doc(x.db, 'myExercises', id)).then(function () { return { ok: true }; });
      }).catch(function (e) { return { ok: false, error: String((e && e.message) || e) }; });
    },
    /* الكتابة في برنامج العميل (workouts) بتحصل بدالة التطبيق نفسها
       عشان الشكل يفضل واحد ومفيش مستند بيتكتب بشكل مختلف */
    pushWeek: function (ctx, plan, entry) {
      if (!window.ADAM_PLAN_PUSH_WEEK) return Promise.resolve({ ok: false, error: L('ربط «انقل الأسبوع» بدالة التطبيق لم يتم بعد.', 'Push-week is not wired to the app yet.') });
      try { return Promise.resolve(window.ADAM_PLAN_PUSH_WEEK(ctx, plan, entry)); }
      catch (e) { return Promise.resolve({ ok: false, error: String((e && e.message) || e) }); }
    },
    addMyExerciseToDay: function (ex) {
      if (!window.ADAM_MYLIB_ADD) return Promise.resolve({ ok: false, error: L('ربط «أضف لبرنامجي» بدالة التطبيق لم يتم بعد.', 'Add-to-program is not wired to the app yet.') });
      try { return Promise.resolve(window.ADAM_MYLIB_ADD(ex)); }
      catch (e) { return Promise.resolve({ ok: false, error: String((e && e.message) || e) }); }
    },
    saveTemplate: function (plan, name) {
      if (!window.ADAM_PLAN_SAVE_TEMPLATE) return Promise.resolve(false);
      try { return Promise.resolve(window.ADAM_PLAN_SAVE_TEMPLATE(plan, name)); }
      catch (e) { return Promise.resolve(false); }
    }
  };
})();
