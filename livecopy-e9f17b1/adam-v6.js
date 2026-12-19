/* ============================================================
   ADAM+ v6 — شاشات العميل بالشكل الجديد (موك أب ٦ ديسمبر ٢٠٢٦)
   ------------------------------------------------------------
   ملف مستقل بيبني الشاشات في أي عنصر بنديله. مابيلمسش app.js ولا
   الشاشات القديمة: لو الكود ده مش متحمّل، التطبيق شغال زي ما هو.
   للتركيب في التطبيق: AdamV6.mount(el, {screen:'home'}) وبعدها
   AdamV6.setData({...}) لو البيانات جاية من التطبيق.
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- الأيقونات ---------------- */
  var IC = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/>',
    dumbbell: '<path d="M3 10.5v3M5.6 8v8M18.4 8v8M21 10.5v3"/><path d="M8.6 6.2v11.6M15.4 6.2v11.6M8.6 12h6.8"/>',
    trend: '<path d="M3 17.5 9.2 11l3.6 3.4L21 6.2"/><path d="M15.4 6.2H21v5.4"/>',
    apple: '<path d="M12 8.6c-2.6-1.7-6.4-.6-6.4 4.2 0 4.2 2.6 8.2 4.7 8.2.9 0 1.1-.4 1.7-.4s.8.4 1.7.4c2.1 0 4.7-4 4.7-8.2 0-4.8-3.8-5.9-6.4-4.2z"/><path d="M12 8.6c0-2.1 1-3.6 3.1-4.2"/>',
    users: '<circle cx="9" cy="8.2" r="3.2"/><path d="M2.8 19.6c.9-3.4 3.4-5.2 6.2-5.2s5.3 1.8 6.2 5.2"/><path d="M16.2 5.6a3 3 0 0 1 0 5.6M17.6 14.9c2.1.5 3.6 2.1 4.2 4.7"/>',
    droplet: '<path d="M12 3.2c3.4 4 5.6 6.6 5.6 9.6a5.6 5.6 0 0 1-11.2 0c0-3 2.2-5.6 5.6-9.6z"/>',
    heart: '<path d="M12 20.2s-7.6-4.6-7.6-10A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.8c0 5.4-7.6 10-7.6 10z"/>',
    calendar: '<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2.6"/><path d="M8 3v4M16 3v4M3.4 10.4h17.2"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    chev: '<path d="M14.5 5 7.5 12l7 7"/>',
    play: '<path d="M7 4.6 19 12 7 19.4z"/>',
    muscle: '<path d="M6.5 20c-.6-2.6-.3-5 .9-7.2 1.3-2.4 3.6-3.6 6.2-3.6 2.2 0 3.7.9 4.6 2.6.6 1.2.8 2.6.8 4.1 0 1.6-.5 3-1.4 4.1"/><path d="M9.2 4.6c1.4-1 3.4-1.2 4.9-.3 1.2.7 1.8 1.9 1.7 3.3"/>',
    sport: '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6c2.6 2.2 4 5.1 4 8.4s-1.4 6.2-4 8.4c-2.6-2.2-4-5.1-4-8.4s1.4-6.2 4-8.4z"/><path d="M3.8 9.6h16.4M3.8 14.4h16.4"/>',
    tools: '<path d="M14.2 6.2a3.6 3.6 0 0 0 4.8 4.8l-8 8a2.6 2.6 0 1 1-3.6-3.6z"/><path d="M5.2 4.4 8 7.2M3.6 9.2 6.4 6.4"/>',
    flame: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2 1 2 0-3 1-5 2-8z"/>',
    warn: '<path d="M12 4.4 21 19.6H3z"/><path d="M12 9.8v4.2M12 16.6v.1"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
    refresh: '<path d="M20.2 12a8.2 8.2 0 1 1-2.5-5.9"/><path d="M20.2 4.2v4.6h-4.6"/>',
    chevR: '<path d="M9.5 5 16.5 12l-7 7"/>'
  };
  function ico(n, cls) { return '<svg class="v6-ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }

  /* ---------------- العضلات (١٦) ----------------
     الأسماء دي هي المعتمدة من آدم في muscle-map/regions.json
     (مسمّى يومي مصري، والاسم التشريحي بيظهر بس كسطر تفاصيل جوه العضلة).
     كل عضلة لها صورتين: ذكر (m-) وأنثى (f-)، والعضلة نفسها بتنوّر
     أخضر جوه حدودها التشريحية — من غير أي دواير أو علامات. */
  var MUSCLES = [
    /* أمامي علوي + الذراع */
    { id: 'chest', ar: 'الصدر', en: 'Chest' },
    { id: 'shoulders', ar: 'الكتف', en: 'Shoulders' },
    { id: 'biceps', ar: 'البايسبس', en: 'Biceps' },
    { id: 'triceps', ar: 'الترايسبس', en: 'Triceps' },
    { id: 'forearms', ar: 'الساعد', en: 'Forearm' },
    /* أمامي وسط */
    { id: 'abdominals', ar: 'البطن', en: 'Abs' },
    { id: 'obliques', ar: 'الجوانب', en: 'Sides', extra: true },
    { id: 'neck', ar: 'الرقبة', en: 'Neck' },
    /* ظهر */
    { id: 'lats', ar: 'اللاتس', en: 'Lats' },
    { id: 'traps', ar: 'الترابيس', en: 'Traps' },
    { id: 'middleback', ar: 'منتصف الظهر', en: 'Mid back' },
    { id: 'lowerback', ar: 'أسفل الظهر', en: 'Lower back' },
    /* رجل */
    { id: 'glutes', ar: 'الأرداف', en: 'Glutes' },
    { id: 'quadriceps', ar: 'الفخذ الأمامي', en: 'Front thigh' },
    { id: 'hamstrings', ar: 'الفخذ الخلفي', en: 'Back of thigh' },
    { id: 'adductors', ar: 'الضامة', en: 'Inner thigh' },
    { id: 'calves', ar: 'السمانة', en: 'Calves' },
    { id: 'tibialis', ar: 'مقدمة الساق', en: 'Front shin', extra: true }
  ];

  var SPORTS = [
    { id: 'general', ar: 'لياقة عامة', img: 'assets/v6/sp/general.jpg' },
    { id: 'running', ar: 'جري', img: 'assets/v6/sp/running.jpg' },
    { id: 'trail_running', ar: 'جري الطرق الوعرة', img: 'assets/v6/sp/trail_running.jpg' },
    { id: 'marathon', ar: 'ماراثون', img: 'assets/v6/sp/marathon.jpg' },
    { id: 'cycling', ar: 'دراجات', img: 'assets/v6/sp/cycling.jpg' },
    { id: 'triathlon', ar: 'ترايثلون', img: 'assets/v6/sp/triathlon.jpg' },
    { id: 'rowing', ar: 'تجديف', img: 'assets/v6/sp/rowing.jpg' },
    { id: 'walking', ar: 'مشي', img: 'assets/v6/sp/walking.jpg' },
    { id: 'swimming', ar: 'سباحة', img: 'assets/v6/sp/swimming.jpg' },
    { id: 'water_polo', ar: 'كرة ماء', img: 'assets/v6/sp/water_polo.jpg' },
    { id: 'diving', ar: 'غطس', img: 'assets/v6/sp/diving.jpg' },
    { id: 'surfing', ar: 'ركوب الأمواج', img: 'assets/v6/sp/surfing.jpg' },
    { id: 'football', ar: 'كرة قدم', img: 'assets/v6/sp/football.jpg' },
    { id: 'basketball', ar: 'كرة سلة', img: 'assets/v6/sp/basketball.jpg' },
    { id: 'handball', ar: 'كرة يد', img: 'assets/v6/sp/handball.jpg' },
    { id: 'volleyball', ar: 'كرة طائرة', img: 'assets/v6/sp/volleyball.jpg' },
    { id: 'rugby', ar: 'رجبي', img: 'assets/v6/sp/rugby.jpg' },
    { id: 'baseball', ar: 'بيسبول', img: 'assets/v6/sp/baseball.jpg' },
    { id: 'hockey', ar: 'هوكي', img: 'assets/v6/sp/hockey.jpg' },
    { id: 'futsal', ar: 'خماسي', img: 'assets/v6/sp/futsal.jpg' },
    { id: 'tennis', ar: 'تنس', img: 'assets/v6/sp/tennis.jpg' },
    { id: 'table_tennis', ar: 'تنس طاولة', img: 'assets/v6/sp/table_tennis.jpg' },
    { id: 'squash', ar: 'اسكواش', img: 'assets/v6/sp/squash.jpg' },
    { id: 'badminton', ar: 'ريشة طائرة', img: 'assets/v6/sp/badminton.jpg' },
    { id: 'padel', ar: 'بادل', img: 'assets/v6/sp/padel.jpg' },
    { id: 'boxing', ar: 'ملاكمة', img: 'assets/v6/sp/boxing.jpg' },
    { id: 'kickboxing', ar: 'كيك بوكسينج', img: 'assets/v6/sp/kickboxing.jpg' },
    { id: 'mma', ar: 'فنون قتالية مختلطة', img: 'assets/v6/sp/mma.jpg' },
    { id: 'judo', ar: 'جودو', img: 'assets/v6/sp/judo.jpg' },
    { id: 'karate', ar: 'كاراتيه', img: 'assets/v6/sp/karate.jpg' },
    { id: 'taekwondo', ar: 'تايكوندو', img: 'assets/v6/sp/taekwondo.jpg' },
    { id: 'wrestling', ar: 'مصارعة', img: 'assets/v6/sp/wrestling.jpg' },
    { id: 'fencing', ar: 'مبارزة', img: 'assets/v6/sp/fencing.jpg' },
    { id: 'bodybuilding', ar: 'كمال أجسام', img: 'assets/v6/sp/bodybuilding.jpg' },
    { id: 'powerlifting', ar: 'باورليفتنج', img: 'assets/v6/sp/powerlifting.jpg' },
    { id: 'weightlifting', ar: 'رفع أثقال أولمبي', img: 'assets/v6/sp/weightlifting.jpg' },
    { id: 'crossfit', ar: 'كروسفت', img: 'assets/v6/sp/crossfit.jpg' },
    { id: 'hyrox', ar: 'هايروكس', img: 'assets/v6/sp/hyrox.jpg' },
    { id: 'strongman', ar: 'سترونجمان', img: 'assets/v6/sp/strongman.jpg' },
    { id: 'calisthenics', ar: 'كاليسثينكس', img: 'assets/v6/sp/calisthenics.jpg' },
    { id: 'sprint', ar: 'عدو سريع', img: 'assets/v6/sp/sprint.jpg' },
    { id: 'middle_dist', ar: 'مسافات متوسطة', img: 'assets/v6/sp/middle_dist.jpg' },
    { id: 'long_jump', ar: 'وثب طويل', img: 'assets/v6/sp/long_jump.jpg' },
    { id: 'high_jump', ar: 'وثب عالي', img: 'assets/v6/sp/high_jump.jpg' },
    { id: 'shot_put', ar: 'دفع الجلة', img: 'assets/v6/sp/shot_put.jpg' },
    { id: 'javelin', ar: 'رمي الرمح', img: 'assets/v6/sp/javelin.jpg' },
    { id: 'hurdles', ar: 'حواجز', img: 'assets/v6/sp/hurdles.jpg' },
    { id: 'gymnastics', ar: 'جمباز', img: 'assets/v6/sp/gymnastics.jpg' },
    { id: 'yoga', ar: 'يوجا', img: 'assets/v6/sp/yoga.jpg' },
    { id: 'pilates', ar: 'بيلاتس', img: 'assets/v6/sp/pilates.jpg' },
    { id: 'dance', ar: 'رقص', img: 'assets/v6/sp/dance.jpg' },
    { id: 'cheerleading', ar: 'تشجيع استعراضي', img: 'assets/v6/sp/cheerleading.jpg' },
    { id: 'skiing', ar: 'تزلج على الثلوج', img: 'assets/v6/sp/skiing.jpg' },
    { id: 'ice_skating', ar: 'تزلج على الجليد', img: 'assets/v6/sp/ice_skating.jpg' },
    { id: 'golf', ar: 'جولف', img: 'assets/v6/sp/golf.jpg' },
    { id: 'climbing', ar: 'تسلق', img: 'assets/v6/sp/climbing.jpg' },
    { id: 'equestrian', ar: 'فروسية', img: 'assets/v6/sp/equestrian.jpg' },
    { id: 'archery', ar: 'رماية بالسهام', img: 'assets/v6/sp/archery.jpg' },
    { id: 'shooting', ar: 'رماية', img: 'assets/v6/sp/shooting.jpg' },
    { id: 'skating', ar: 'تزلج بالعجلات', img: 'assets/v6/sp/skating.jpg' },
    { id: 'parkour', ar: 'باركور', img: 'assets/v6/sp/parkour.jpg' },
    { id: 'kungfu', ar: 'كونغ فو', img: 'assets/v6/sp/kungfu.jpg' },
    { id: 'muaythai', ar: 'مواي تاي', img: 'assets/v6/sp/muaythai.jpg' },
    { id: 'bjj', ar: 'جوجيتسو برازيلي', img: 'assets/v6/sp/bjj.jpg' },
    { id: 'wushu', ar: 'ووشو', img: 'assets/v6/sp/wushu.jpg' },
    { id: 'beach_volley', ar: 'كرة طائرة شاطئية', img: 'assets/v6/sp/beach_volley.jpg' },
    { id: 'cricket', ar: 'كريكيت', img: 'assets/v6/sp/cricket.jpg' },
    { id: 'kitesurf', ar: 'كايت سيرف', img: 'assets/v6/sp/kitesurf.jpg' },
    { id: 'freediving', ar: 'غطس حر', img: 'assets/v6/sp/freediving.jpg' },
    { id: 'snooker', ar: 'سنوكر وبلياردو', img: 'assets/v6/sp/snooker.jpg' },
    { id: 'bowling', ar: 'بولينج', img: 'assets/v6/sp/bowling.jpg' },
    { id: 'para_sports', ar: 'رياضات ذوي الهمم', img: 'assets/v6/sp/para_sports.jpg' },
    { id: 'kids_sports', ar: 'رياضات الأطفال', img: 'assets/v6/sp/kids_sports.jpg' },
    { id: 'other_sport', ar: 'رياضة أخرى', img: 'assets/v6/sp/other_sport.jpg' }
  ];

  var TOOLS = [
    { id: 'body-only', ar: 'وزن الجسم', img: 'assets/v6/eq/body-only.jpg' },
    { id: 'dumbbell', ar: 'دمبل', img: 'assets/v6/eq/dumbbell.jpg' },
    { id: 'barbell', ar: 'بار', img: 'assets/v6/eq/barbell.jpg' },
    { id: 'cable', ar: 'كابل', img: 'assets/v6/eq/cable.jpg' },
    { id: 'machine', ar: 'جهاز', img: 'assets/v6/eq/machine.jpg' },
    { id: 'bands', ar: 'أستك مقاومة', img: 'assets/v6/eq/bands.jpg' },
    { id: 'kettlebells', ar: 'كيتل بيل', img: 'assets/v6/eq/kettlebells.jpg' },
    { id: 'medicine-ball', ar: 'كرة طبية', img: 'assets/v6/eq/medicine-ball.jpg' },
    { id: 'exercise-ball', ar: 'كرة سويسرية', img: 'assets/v6/eq/exercise-ball.jpg' },
    { id: 'foam-roll', ar: 'فوم رول', img: 'assets/v6/eq/foam-roll.jpg' },
    { id: 'e-z-curl-bar', ar: 'بار متعرج', img: 'assets/v6/eq/e-z-curl-bar.jpg' },
    { id: 'wall', ar: 'حيطة', img: 'assets/v6/eq/wall.jpg' },
    { id: 'pullup-bar', ar: 'عقلة', img: 'assets/v6/eq/pullup-bar.jpg' },
    { id: 'cones', ar: 'أقماع', img: 'assets/v6/eq/cones.jpg' },
    { id: 'smith-machine', ar: 'سميث', img: 'assets/v6/eq/smith-machine.jpg' },
    { id: 'bench', ar: 'بنش', img: 'assets/v6/eq/bench.jpg' },
    { id: 'mini-band', ar: 'أستك صغير', img: 'assets/v6/eq/mini-band.jpg' },
    { id: 'box', ar: 'بوكس', img: 'assets/v6/eq/box.jpg' },
    { id: 'plate', ar: 'طارة', img: 'assets/v6/eq/plate.jpg' },
    { id: 'bike', ar: 'عجلة', img: 'assets/v6/eq/bike.jpg' },
    { id: 'landmine', ar: 'لاند ماين', img: 'assets/v6/eq/landmine.jpg' },
    { id: 'ladder', ar: 'سلم رشاقة', img: 'assets/v6/eq/ladder.jpg' },
    { id: 'sled', ar: 'سلد', img: 'assets/v6/eq/sled.jpg' },
    { id: 'step', ar: 'استيب', img: 'assets/v6/eq/step.jpg' },
    { id: 'skierg', ar: 'جهاز سكي إرج', img: 'assets/v6/eq/skierg.jpg' },
    { id: 'sandbag', ar: 'ساند باج', img: 'assets/v6/eq/sandbag.jpg' },
    { id: 'rower', ar: 'جهاز تجديف', img: 'assets/v6/eq/rower.jpg' },
    { id: 'jump-rope', ar: 'حبل نط', img: 'assets/v6/eq/jump-rope.jpg' },
    { id: 'bosu', ar: 'بوسو', img: 'assets/v6/eq/bosu.jpg' },
    { id: 'weight-vest', ar: 'سترة أوزان', img: 'assets/v6/eq/weight-vest.jpg' },
    { id: 'battle-rope', ar: 'حبال باتل', img: 'assets/v6/eq/battle-rope.jpg' },
    { id: 'balance-board', ar: 'لوح اتزان', img: 'assets/v6/eq/balance-board.jpg' },
    { id: 'treadmill', ar: 'مشاية', img: 'assets/v6/eq/treadmill.jpg' },
    { id: 'suspension', ar: 'حبال تعليق', img: 'assets/v6/eq/suspension.jpg' },
    { id: 'hurdles', ar: 'حواجز', img: 'assets/v6/eq/hurdles.jpg' },
    { id: 'other', ar: 'أخرى', img: 'assets/v6/eq/other.jpg' }
  ];

  var NAV = [
    { id: 'today', ar: 'اليوم', en: 'Today', icon: 'sun' },
    { id: 'train', ar: 'تمرين', en: 'Train', icon: 'dumbbell' },
    { id: 'progress', ar: 'تقدّمي', en: 'Progress', icon: 'trend' },
    { id: 'food', ar: 'أكلي', en: 'Food', icon: 'apple' },
    { id: 'team', ar: 'فريقي', en: 'Team', icon: 'users', dot: true }
  ];

  /* ---------------- البيانات ---------------- */
  var DEFAULTS = {
    lang: 'ar',
    name: 'آدم',
    greet: 'صباح الخير',
    avatar: 'assets/v6/adam-avatar.jpg',
    /* الحلقات: التمرين (مجموعات) · الوجبات · المياه */
    rings: [
      { key: 'train', ar: 'مجموعات', en: 'Sets', icon: 'dumbbell', done: 0, total: 0, color: '#33e07c' },
      { key: 'food', ar: 'وجبات', en: 'Meals', icon: 'heart', done: 0, total: 0, color: '#ffb03a' },
      { key: 'water', ar: 'مياه', en: 'Water', icon: 'droplet', done: 0, total: 0, color: '#4aa8ff' }
    ],
    water: { done: 0, total: 0 },
    days: { target: 0, max: 7 },
    workout: { title: '', minutes: 0, count: 0, img: '', done: false },
    avatarChar: 'assets/v6/char-m-card.jpg',
    /* مفيش جلسة ولا أرقام مكتوبة: الشاشات بتملا من buildV6Data وقت ما البيانات توصل */
    complete: { idx: 0, total: 0, elapsed: '', loadKg: 0, sets: 0, pain: '', next: '', line: '' },
    session: null,
    sex: 'm',
    painOpen: false,
    painArea: '',
    painLevel: 0,
    grid: 16,
    picked: ['chest', 'shoulders'],
    sports: [],
    tools: [],
    screen: 'home',
    nav: 'today',

    /* ---- شاشة تقدّمي (فاضية لحد ما تتوصل ببيانات adam-progress.js) ---- */
    progress: {
      sub: 'آخر 4 أسابيع', subEn: 'Last 4 weeks',
      range: 'month',
      ranges: [{ id: 'week', ar: 'أسبوع', en: 'Week' }, { id: 'month', ar: 'شهر', en: 'Month' }, { id: 'quarter', ar: '3 شهور', en: '3 months' }],
      kpis: [],
      chart: null,
      muscles: [],
      pr: null
    },

    /* ---- شاشة أكلي ---- */
    food: {
      day: 'النهاردة', dayEn: 'Today',
      kcal: { done: 0, total: 0 },
      macros: [],
      water: { done: 0, total: 0 },
      meals: []
    },

    /* ---- شاشة فريقي ---- */
    team: {
      name: '', members: 0, rank: 0, of: 0, points: 0, mine: 0,
      week: '', weekEn: '',
      challenge: null,
      board: []
    },
    library: {
      sub: 'مكتبة التمارين', subEn: 'Exercise library',
      filters: [{ id: 'all', ar: 'الكل', en: 'All' }, { id: 'chest', ar: 'صدر', en: 'Chest' }, { id: 'back', ar: 'ظهر', en: 'Back' }, { id: 'legs', ar: 'رجل', en: 'Legs' }, { id: 'shoulders', ar: 'كتف', en: 'Shoulders' }, { id: 'arms', ar: 'ذراع', en: 'Arms' }],
      active: 'all',
      items: [
        { ar: 'بنش برس بالدمبل', en: 'Dumbbell bench press', muscle: 'الصدر', eq: 'دمبل', img: 'assets/v6/mu/m-chest.jpg' },
        { ar: 'سحب أمامي بالكابل', en: 'Cable lat pulldown', muscle: 'اللاتس', eq: 'كابل', img: 'assets/v6/mu/m-lats.jpg' },
        { ar: 'سكوات بالبار', en: 'Barbell squat', muscle: 'الفخذ الأمامي', eq: 'بار', img: 'assets/v6/mu/m-quadriceps.jpg' },
        { ar: 'ضغط كتف بالدمبل', en: 'Dumbbell shoulder press', muscle: 'الكتف', eq: 'دمبل', img: 'assets/v6/mu/m-shoulders.jpg' },
        { ar: 'مرجحة بايسبس', en: 'Biceps curl', muscle: 'البايسبس', eq: 'دمبل', img: 'assets/v6/mu/m-biceps.jpg' },
        { ar: 'رفعة رومانية', en: 'Romanian deadlift', muscle: 'الفخذ الخلفي', eq: 'بار', img: 'assets/v6/mu/m-hamstrings.jpg' }
      ]
    },

    recipes: {
      sub: '67 وصفة', subEn: '67 recipes',
      filters: [{ id: 'all', ar: 'الكل', en: 'All' }, { id: 'breakfast', ar: 'فطار', en: 'Breakfast' }, { id: 'lunch', ar: 'غدا', en: 'Lunch' }, { id: 'dinner', ar: 'عشا', en: 'Dinner' }, { id: 'snack', ar: 'سناك', en: 'Snack' }],
      active: 'all',
      items: [
        { id: 'r_oats_banana', ar: 'شوفان بالموز والقرفة', meal: 'breakfast', min: 8, serv: 1, img: 'media-recipes/r_oats_banana.jpg' },
        { id: 'r_foul_light', ar: 'فول مدمس بالليمون والطماطم', meal: 'breakfast', min: 10, serv: 1, img: 'media-recipes/r_foul_light.jpg' },
        { id: 'r_spinach_eggah', ar: 'عجة بالسبانخ والجبنة', meal: 'breakfast', min: 12, serv: 1, img: 'media-recipes/r_spinach_eggah.jpg' },
        { id: 'r_greek_bowl', ar: 'زبادي يوناني بالفراولة واللوز', meal: 'breakfast', min: 5, serv: 1, img: 'media-recipes/r_greek_bowl.jpg' },
        { id: 'r_shakshouka_light', ar: 'شكشوكة بالبيض والفلفل', meal: 'breakfast', min: 15, serv: 1, img: 'media-recipes/r_shakshouka_light.jpg' },
        { id: 'r_oat_pancakes', ar: 'بان كيك الشوفان بالموز', meal: 'breakfast', min: 12, serv: 1, img: 'media-recipes/r_oat_pancakes.jpg' },
        { id: 'r_avocado_toast', ar: 'توست أفوكادو وبيض', meal: 'breakfast', min: 8, serv: 1, img: 'media-recipes/r_avocado_toast.jpg' },
        { id: 'r_hummus_plate', ar: 'حمص بالطحينة', meal: 'breakfast', min: 10, serv: 1, img: 'media-recipes/r_hummus_plate.jpg' },
        { id: 'r_chicken_brown_rice', ar: 'فراخ مشوية مع رز بني وسلطة', meal: 'lunch', min: 30, serv: 1, img: 'media-recipes/r_chicken_brown_rice.jpg' },
        { id: 'r_chicken_kofta_oven', ar: 'كفتة فراخ بالفرن مع خضار', meal: 'lunch', min: 35, serv: 1, img: 'media-recipes/r_chicken_kofta_oven.jpg' },
        { id: 'r_fish_veg', ar: 'سمك بلطي مشوي مع بطاطا وخضار', meal: 'lunch', min: 30, serv: 1, img: 'media-recipes/r_fish_veg.jpg' },
        { id: 'r_tuna_pasta', ar: 'مكرونة بالتونة والخضار', meal: 'lunch', min: 15, serv: 1, img: 'media-recipes/r_tuna_pasta.jpg' },
        { id: 'r_molokhia_chicken', ar: 'ملوخية خفيفة بالفراخ مع رز بني', meal: 'lunch', min: 40, serv: 1, img: 'media-recipes/r_molokhia_chicken.jpg' },
        { id: 'r_lentil_stew', ar: 'طاجن عدس بالخضار', meal: 'lunch', min: 30, serv: 1, img: 'media-recipes/r_lentil_stew.jpg' },
        { id: 'r_koshari_light', ar: 'كشري صحي', meal: 'lunch', min: 40, serv: 1, img: 'media-recipes/r_koshari_light.jpg' },
        { id: 'r_chicken_potato_tray', ar: 'صينية فراخ وبطاطس بالفرن', meal: 'lunch', min: 45, serv: 1, img: 'media-recipes/r_chicken_potato_tray.jpg' },
        { id: 'r_okra_meat', ar: 'بامية باللحمة المفرومة مع رز', meal: 'lunch', min: 40, serv: 1, img: 'media-recipes/r_okra_meat.jpg' },
        { id: 'r_chicken_shawarma_wrap', ar: 'لفة شاورما فراخ بيتي', meal: 'lunch', min: 20, serv: 1, img: 'media-recipes/r_chicken_shawarma_wrap.jpg' },
        { id: 'r_veg_chicken_soup', ar: 'شوربة خضار بالدجاج', meal: 'dinner', min: 35, serv: 1, img: 'media-recipes/r_veg_chicken_soup.jpg' },
        { id: 'r_cottage_veg', ar: 'جبنة قريش بالخضار وعيش أسمر', meal: 'dinner', min: 8, serv: 1, img: 'media-recipes/r_cottage_veg.jpg' },
        { id: 'r_sweet_potato_tuna', ar: 'بطاطا مشوية بالتونة', meal: 'dinner', min: 25, serv: 1, img: 'media-recipes/r_sweet_potato_tuna.jpg' },
        { id: 'r_af_chicken_breast', ar: 'صدور فراخ بالإيرفراير', meal: 'lunch', min: 25, serv: 1, img: 'media-recipes/r_af_chicken_breast.jpg' },
        { id: 'r_af_wings', ar: 'أجنحة فراخ مقرمشة إيرفراير', meal: 'dinner', min: 30, serv: 1, img: 'media-recipes/r_af_wings.jpg' },
        { id: 'r_af_fish', ar: 'سمك بلطي بالليمون إيرفراير', meal: 'dinner', min: 20, serv: 1, img: 'media-recipes/r_af_fish.jpg' },
        { id: 'r_af_kofta', ar: 'كفتة إيرفراير', meal: 'lunch', min: 25, serv: 1, img: 'media-recipes/r_af_kofta.jpg' },
        { id: 'r_af_nuggets', ar: 'ناجتس فراخ بيتي', meal: 'snack', min: 25, serv: 1, img: 'media-recipes/r_af_nuggets.jpg' },
        { id: 'r_af_shrimp', ar: 'جمبري بالثوم والليمون', meal: 'dinner', min: 15, serv: 1, img: 'media-recipes/r_af_shrimp.jpg' },
        { id: 'r_af_wedges', ar: 'بطاطس ويدجز إيرفراير', meal: 'snack', min: 30, serv: 1, img: 'media-recipes/r_af_wedges.jpg' },
        { id: 'r_af_sweetpotato', ar: 'بطاطا مقرمشة إيرفراير', meal: 'snack', min: 25, serv: 1, img: 'media-recipes/r_af_sweetpotato.jpg' },
        { id: 'r_af_veg', ar: 'خضار مشوي إيرفراير', meal: 'lunch', min: 20, serv: 1, img: 'media-recipes/r_af_veg.jpg' },
        { id: 'r_af_eggplant', ar: 'باذنجان بالزعتر إيرفراير', meal: 'dinner', min: 25, serv: 1, img: 'media-recipes/r_af_eggplant.jpg' },
        { id: 'r_af_falafel', ar: 'فلافل (طعمية) إيرفراير', meal: 'lunch', min: 30, serv: 1, img: 'media-recipes/r_af_falafel.jpg' },
        { id: 'r_dt_orange', ar: 'مية بالبرتقال والقرفة', meal: 'drink', min: 5, serv: 1, img: 'media-recipes/r_dt_orange.jpg' },
        { id: 'r_dr_green_avocado', ar: 'سموذي أخضر بالأفوكادو', meal: 'drink', min: 5, serv: 1, img: 'media-recipes/r_dr_green_avocado.jpg' }
      ]
    },

    stretch: {
      sub: 'روتين 5 دقايق', subEn: '5-minute routine',
      seg: [{ id: 'after', ar: 'بعد التمرين', en: 'After' }, { id: 'before', ar: 'قبل التمرين', en: 'Before' }],
      active: 'after',
      hero: { title: 'روتين بعد التمرين', titleEn: 'After-workout routine', line: '7 حركات · 5 دقايق · من غير أدوات', lineEn: '7 moves · 5 min · no equipment', min: 5 },
      items: [
        { ar: 'إطالة الرقبة', en: 'Neck stretch', sec: 30, side: false },
        { ar: 'إطالة الكتف', en: 'Shoulder stretch', sec: 45, side: true },
        { ar: 'إطالة الصدر على الباب', en: 'Doorway chest stretch', sec: 45, side: true },
        { ar: 'إطالة اللاتس', en: 'Lat stretch', sec: 40, side: true },
        { ar: 'إطالة الفخذ الأمامي', en: 'Quad stretch', sec: 45, side: true },
        { ar: 'إطالة الفخذ الخلفي', en: 'Hamstring stretch', sec: 40, side: false },
        { ar: 'إطالة السمانة', en: 'Calf stretch', sec: 30, side: true }
      ]
    }
  };

  /* شريط التنقّل → الشاشة */
  var NAV_SCREEN = { today: 'home', train: 'muscle', progress: 'progress', food: 'food', team: 'team' };

  var state = JSON.parse(JSON.stringify(DEFAULTS));
  var host = null;          // العنصر اللي بنرسم جواه
  var opts = { status: false };

  function L(ar, en) { return state.lang === 'en' ? en : ar; }
  function pct(a, b) { return b ? Math.max(0, Math.min(100, (a / b) * 100)) : 0; }

  /* ---------------- هيكل التطبيق ---------------- */
  function statusBar() {
    if (!opts.status) return '';
    return '<div class="v6-status"><span>9:41</span><span class="v6-sig">' +
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 17h3v4H2zM7.5 13h3v8h-3zM13 9h3v12h-3zM18.5 5h3v16h-3z"/></svg>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="7.5" width="17" height="9" rx="2.4"/><rect x="4" y="9.5" width="12.5" height="5" rx="1.2" fill="currentColor" stroke="none"/><path d="M21 10.5v3"/></svg>' +
      '</span></div>';
  }

  function navBar() {
    var items = NAV.map(function (n) {
      var on = state.nav === n.id;
      return '<button type="button" class="v6-nav-item' + (on ? ' on' : '') + '" data-nav="' + n.id + '">' +
        (n.dot ? '<i class="v6-dot"></i>' : '') + ico(n.icon) + '<b>' + L(n.ar, n.en) + '</b></button>';
    }).join('');
    return '<nav class="v6-nav"><div class="v6-nav-in"><i class="v6-nav-glow"></i>' + items + '</div></nav>';
  }

  function placeGlow(root) {
    var bar = root.querySelector('.v6-nav-in'); if (!bar) return;
    var on = bar.querySelector('.v6-nav-item.on'); var glow = bar.querySelector('.v6-nav-glow');
    if (!glow) return;
    /* شاشة مش تاب (زي حسابي): مفيش تبويب مفعّل، فالفتحة المتوهجة تتشال */
    if (!on) { glow.style.display = 'none'; return; }
    glow.style.display = '';
    var r = on.getBoundingClientRect(), br = bar.getBoundingClientRect();
    glow.style.left = (r.left - br.left + r.width / 2 - 43) + 'px';
  }

  /* ---------------- شاشة اليوم ---------------- */
  /* أشرطة لكل بند لوحده — مفيش نسبة واحدة بتجمع وحدات مختلفة */
  function ringsBars() {
    return '<ul class="v6-bars">' + (state.rings || []).map(function (it) {
      var tot = Math.max(0, Number(it.total) || 0), dn = Math.min(tot, Math.max(0, Number(it.done) || 0));
      var p = pct(dn, tot);
      return '<li class="v6-bar" style="--c:' + it.color + '">' +
        '<span class="v6-bar-ic">' + ico(it.icon) + '</span>' +
        '<span class="v6-bar-t">' + L(it.ar, it.en) + '</span>' +
        '<span class="v6-bar-v">' + (tot ? dn + ' / ' + tot : '—') + '</span>' +
        '<span class="v6-bar-tr"><i style="width:' + p.toFixed(1) + '%"></i></span></li>';
    }).join('') + '</ul>';
  }

  /* جمع عربي بسيط: ١ · ٢ · ٣-١٠ · ١١+ */
  function arCount(n, one, two, few, many) {
    n = Math.max(0, Math.round(Number(n) || 0));
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + few;
    return n + ' ' + many;
  }
  function arSets(n) { return L(arCount(n, 'مجموعة واحدة', 'مجموعتين', 'مجموعات', 'مجموعة'), arCount(n, '1 set', '2 sets', 'sets', 'sets')); }
  function arExercises(n) { return L(arCount(n, 'تمرين واحد', 'تمرينين', 'تمارين', 'تمرين'), arCount(n, '1 exercise', '2 exercises', 'exercises', 'exercises')); }
  function arWorkouts(n) { return L(arCount(n, 'تمرين واحد', 'تمرينين', 'تمارين', 'تمرين'), arCount(n, '1 workout', '2 workouts', 'workouts', 'workouts')); }
  function arDays(n) { return L(arCount(n, 'يوم واحد', 'يومين', 'أيام', 'يوم'), arCount(n, '1 day', '2 days', 'days', 'days')); }
  function arCups(n) { return L(arCount(n, 'كوب واحد', 'كوبين', 'أكواب', 'كوب'), arCount(n, '1 cup', '2 cups', 'cups', 'cups')); }
  function arMeals(n) { return L(arCount(n, 'وجبة واحدة', 'وجبتين', 'وجبات', 'وجبة'), arCount(n, '1 meal', '2 meals', 'meals', 'meals')); }
  function ringLeft(key, n) {
    if (key === 'food') return arMeals(n);
    if (key === 'water') return arCups(n);
    return arSets(n); /* حلقة التمرين بتعدّ مجموعات */
  }
  function arMembers(n) { return L(arCount(n, 'عضو واحد', 'عضوين', 'أعضاء', 'عضو'), arCount(n, '1 member', '2 members', 'members', 'members')); }

  function cupsHtml() {
    var w = state.water, out = '';
    var shape = 'M2.8 3.2h20.4l-2.3 27.3a2.2 2.2 0 0 1-2.2 2H7.3a2.2 2.2 0 0 1-2.2-2z';
    for (var i = 0; i < w.total; i++) {
      var on = i < w.done;
      out += '<button type="button" class="v6-cup' + (on ? ' on' : '') + '" data-cup="' + (i + 1) + '" aria-label="' + (i + 1) + '">' +
        '<svg viewBox="0 0 26 34" preserveAspectRatio="none">' +
        '<defs><linearGradient id="v6wg' + i + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#9ce4ff"/><stop offset="1" stop-color="#3f9ee6"/></linearGradient>' +
        '<clipPath id="v6cc' + i + '"><path d="' + shape + '"/></clipPath></defs>' +
        '<path class="v6-cup-stroke" d="' + shape + '" fill="none" stroke="rgba(150,196,216,.40)" stroke-width="1.4" vector-effect="non-scaling-stroke"/>' +
        '<g clip-path="url(#v6cc' + i + ')"><g class="v6-fill" style="transform:translateY(' + (on ? '0' : '38px') + ')">' +
        '<rect x="0" y="0" width="26" height="34" fill="url(#v6wg' + i + ')"/></g></g>' +
        '</svg></button>';
    }
    return out;
  }

  function daysHtml() {
    var out = '';
    var dd = state.days || { target: 0, max: 7 };
    for (var n = dd.max; n >= 1; n--) {
      out += '<button type="button" class="v6-day' + (n === dd.target ? ' on' : '') + '" data-day="' + n + '">' +
        '<span>' + ico('dumbbell') + '</span><b>' + n + '</b></button>';
    }
    return out;
  }

  /* صورة كارت تمرين اليوم: صورة التمرين نفسه من المكتبة، وبعدها صورة العضلة */
  function sessionImg() {
    var s = state.session;
    if (!s) return '';
    var it = libItem(s.libId);
    if (it) {
      if (it.img && !/\.svg($|\?)/i.test(it.img)) return it.img;
      if (it.photo) return it.photo;
      if (it.img) return it.img;
      return '';
    }
    /* مش في الكتالوج → مفيش صورة عضلة مخمّنة */
    return '';
  }

  function screenHome() {
    var w = state.water || { done: 0, total: 0 }, t = state.workout || {};
    var rings = state.rings || [], days = state.days || { target: 0, max: 7 };
    var hasRings = rings.some(function (g) { return g.total > 0; });
    var hasWater = w.total > 0, hasDays = days.target > 0, hasWorkout = !!t.title;
    var goals = rings.map(function (g) {
      var left = Math.max(0, g.total - g.done);
      return '<li class="' + (left === 0 ? 'is-done' : '') + '">' + ico(g.icon) +
        '<span class="v6-gl">' + L(g.ar, g.en) + '</span>' +
        '<em class="v6-gv">' + (left === 0 ? L('خلص', 'Done') : L('باقي ', '') + ringLeft(g.key, left)) + '</em></li>';
    }).join('');
    var out = '<div class="v6-hello">' +
        '<button type="button" class="v6-avatar" data-go="profile" aria-label="' + L('حسابي', 'My account') + '"><img src="' + state.avatar + '" alt=""></button>' +
        '<div class="v6-hi"><small>' + L(state.greet, 'Good morning') + '</small><h1>' +
        L('يلا نبدأ يومك يا ' + state.name, "Let's start your day, " + state.name) + '</h1></div>' +
      '</div>';
    if (!hasRings && !hasWater && !hasDays && !hasWorkout) {
      return out + '<section class="v6-card v6-empty-card">' +
        '<div class="v6-card-h"><b>' + L('لسه مفيش بيانات', 'No data yet') + '</b></div>' +
        '<p class="v6-hint">' + L('اختار عضلاتك وأدواتك وهدفك، وأول ما تبدأ تمرين أو تسجل أكلك هتلاقي أرقامك هنا.',
          'Pick your muscles, equipment and goal. Once you start training or log food, your numbers show up here.') + '</p>' +
        '<button type="button" class="v6-btn block" data-go="muscle">' + L('اختار عضلاتك', 'Pick your muscles') + ico('chevR') + '</button></section>';
    }
    if (hasRings) {
      out += '<section class="v6-card v6-rings">' +
        '<div class="v6-card-h"><b>' + L('اليوم', 'Today') + '</b></div>' +
        '<div class="v6-rings-body">' + ringsBars() + '</div></section>';
    }
    if (hasWater) {
      out += '<section class="v6-card"><div class="v6-card-h"><b>' + ico('droplet') + ' ' + L('مياه', 'Water') + '</b>' +
        '<span class="v6-metric"><b>' + w.done + '</b> ' + L('من ' + arCups(w.total), 'of ' + arCups(w.total)) + '</span></div>' +
        '<div class="v6-cups">' + cupsHtml() + '</div>' +
        '<p class="v6-hint">' + L('اضغط على الكوباية اللي شربتها', 'Tap the cup you just drank') + '</p></section>';
    }
    if (hasDays) {
      out += '<section class="v6-card"><div class="v6-card-h"><b>' + ico('calendar') + ' ' + L('كام يوم تمرن؟', 'How many days do you train?') + '</b>' +
        '<span class="v6-metric">' + L(arDays(days.target) + ' في الأسبوع', arDays(days.target) + ' a week') + '</span></div>' +
        '<div class="v6-days">' + daysHtml() + '</div>' +
        '<p class="v6-hint">' + L('اضغط على عدد الأيام اللي تناسبك (تفضيل، مش سجل)', 'Tap the number of days that suits you (a preference, not a log)') + '</p></section>';
    }
    if (hasWorkout) {
      var wImg = t.img || sessionImg();
      out += '<section class="v6-card v6-today">' +
        '<button type="button" class="v6-btn-go" data-start="1">' + L('ابدأ', 'Start') + ico('play') + '</button>' +
        (wImg ? '<img class="v6-thumb" src="' + wImg + '" alt="">' : '') +
        '<div class="v6-tt"><b>' + t.title + '</b><small>' + L(t.minutes + ' د · ' + arExercises(t.count), t.minutes + ' min · ' + arExercises(t.count)) + '</small></div></section>';
    }
    /* مداخل سريعة للشاشات اللي لسه في التطبيق القديم — الشات والحجوزات أول حاجة */
    out += '<section class="v6-quick">' +
      '<button type="button" class="v6-quick-b" data-old="chat">' + ico('users') + '<span>' + L('الشات', 'Chat') + '</span></button>' +
      '<button type="button" class="v6-quick-b" data-old="notif">' + ico('clock') + '<span>' + L('الإشعارات', 'Notifications') + '</span></button>' +
      '<button type="button" class="v6-quick-b" data-old="more">' + ico('tools') + '<span>' + L('المزيد', 'More') + '</span></button>' +
      '</section>';
    return out;
  }

  /* ---------------- شاشة العضلة ---------------- */
  function steps(active) {
    var s = [['muscle', L('عضلة', 'Muscle'), 'muscle'], ['sport', L('رياضة', 'Sport'), 'sport'], ['tools', L('أدوات', 'Equipment'), 'tools']];
    return '<div class="v6-steps">' + s.map(function (x, i) {
      var cls = x[0] === active ? ' on' : (i < ['muscle', 'sport', 'tools'].indexOf(active) ? ' done' : '');
      return '<div class="' + cls + '">' + ico(x[2]) + x[1] + '</div>';
    }).join('') + '</div>';
  }

  function screenMuscle() {
    var sex = state.sex;
    var list = MUSCLES.filter(function (m) { return state.grid === 18 || !m.extra; });
    var tiles = list.map(function (m) {
      var on = state.picked.indexOf(m.id) !== -1;
      return '<button type="button" class="v6-tile' + (on ? ' on' : '') + '" data-mu="' + m.id + '" aria-pressed="' + on + '">' +
        '<img src="assets/v6/mu/' + sex + '-' + m.id + '.jpg" alt="' + L(m.ar, m.en) + '" loading="lazy">' +
        '<span class="v6-lbl">' + L(m.ar, m.en) + '</span>' +
        '<span class="v6-chk">' + ico('check') + '</span></button>';
    }).join('');
    return '<div class="v6-head">' +
        '<div class="v6-hl"><small>' + L('اضغط على اللي يناسبك', 'Tap what fits you') + '</small>' +
        '<h1>' + L('اختار العضلة', 'Pick the muscle') + '</h1></div>' +
        '<span class="v6-count"><b>' + state.picked.length + '</b> ' + L('مختارة', 'picked') + '</span>' +
      '</div>' +
      steps('muscle') +
      '<div class="v6-sex">' +
        '<button type="button" class="' + (sex === 'm' ? 'on' : '') + '" data-sex="m">' + L('ذكر', 'Male') + '</button>' +
        '<button type="button" class="' + (sex === 'f' ? 'on' : '') + '" data-sex="f">' + L('أنثى', 'Female') + '</button>' +
      '</div>' +
      '<p class="v6-note">' + L('الاختيار للشكل بس، العضلات نفسها للجنسين.', 'The choice is only for the figure — the muscles are the same for both.') + '</p>' +
      '<div class="v6-grid">' + tiles + '</div>' +
      '<div class="v6-cta"><button type="button" class="v6-btn-next" data-next="sport"' +
        (state.picked.length ? '' : ' disabled') + '>' + L('التالي: الرياضة', 'Next: sport') + ico('chev') + '</button></div>';
  }

  function screenSoon(what) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + L('خطوة', 'Step') + '</small><h1>' + what + '</h1></div>' +
      '<button type="button" class="v6-back" data-back="1">' + ico('chev') + '</button></div>' +
      steps(what === L('الرياضة', 'Sport') ? 'sport' : 'tools') +
      '<div class="v6-soon"><b>' + L('الشاشة دي في الدور الجاي', 'This screen is next in line') + '</b>' +
      '<span>' + L('بنبنيها بنفس الشكل بعد ما تشوف العضلة والرئيسية.', 'We build it in the same style once you have seen the home and muscle screens.') + '</span></div>';
  }

  /* ---------------- اختيار الرياضة / الأدوات ---------------- */
  function screenPick(kind) {
    var isSport = kind === 'sport';
    var list = isSport ? SPORTS : TOOLS;
    var picked = isSport ? state.sports : state.tools;
    var tiles = list.map(function (t) {
      var on = picked.indexOf(t.id) !== -1;
      return '<button type="button" class="v6-tile' + (on ? ' on' : '') + '" data-' + (isSport ? 'sp' : 'eq') + '="' + t.id + '" aria-pressed="' + on + '">' +
        '<img src="' + t.img + '" alt="' + t.ar + '" loading="lazy">' +
        '<span class="v6-lbl">' + t.ar + '</span>' +
        '<span class="v6-chk">' + ico('check') + '</span></button>';
    }).join('');
    var next = isSport ? 'tools' : 'workout';
    return '<div class="v6-head">' +
        '<div class="v6-hl"><small>' + L('اضغط على اللي يناسبك', 'Tap what fits you') + '</small>' +
        '<h1>' + (isSport ? L('اختار الرياضة', 'Pick the sport') : L('اختار الأدوات', 'Pick the equipment')) + '</h1></div>' +
        '<span class="v6-count"><b>' + picked.length + '</b> ' + L('مختارة', 'picked') + '</span>' +
      '</div>' +
      steps(kind) +
      '<div class="v6-grid">' + tiles + '</div>' +
      '<div class="v6-cta"><button type="button" class="v6-btn-next" data-next="' + next + '"' + (picked.length ? '' : ' disabled') + '>' +
        (isSport ? L('التالي: الأدوات', 'Next: equipment') : L('ابدأ التمرين', 'Start workout')) + ico('chev') + '</button></div>';
  }

  /* ---------------- تسجيل التمرين ---------------- */
  function stepper(kind, value, unit, label, sub, icon) {
    return '<div class="v6-step">' +
        '<div class="v6-stp-l">' + ico(icon) + '<span>' + label + '<em>' + sub + '</em></span></div>' +
        '<div class="v6-stp-c">' +
          '<button type="button" data-' + kind + '="1" aria-label="' + L('زود', 'Increase') + '">+</button>' +
          '<b>' + value + '<i>' + unit + '</i></b>' +
          '<button type="button" data-' + kind + '="-1" aria-label="' + L('قلل', 'Decrease') + '">−</button>' +
        '</div></div>';
  }

  /* ملخص "آخر مرة" من سجل الجلسات الحقيقي: 24×10 · 26×8 (2026-12-04) */
  function lastTimeText(last) {
    if (!last || !last.sets || !last.sets.length) return '';
    var parts = last.sets.map(function (p) { return p[0] + '×' + p[1]; });
    return parts.join(' · ') + (last.date ? ' (' + last.date + ')' : '');
  }

  /* شيت الألم: العضو + الشدة، وبيتحفظ مع الجلسة */
  function painSheet() {
    var areas = state.picked.length ? state.picked : ['chest'];
    var chips = areas.map(function (id) {
      var m = MUSCLES.filter(function (x) { return x.id === id; })[0] || { ar: id, en: id };
      return '<button type="button" class="v6-setchip' + (state.painArea === id ? ' now' : '') + '" data-parea="' + id + '">' +
        '<b>' + L(m.ar, m.en) + '</b><span>' + L('العضو', 'Area') + '</span></button>';
    }).join('');
    var levels = [[2, L('خفيف', 'Mild')], [5, L('متوسط', 'Moderate')], [8, L('شديد', 'Severe')]].map(function (lv) {
      return '<button type="button" class="v6-setchip' + (state.painLevel === lv[0] ? ' now' : '') + '" data-plevel="' + lv[0] + '">' +
        '<b>' + lv[1] + '</b><span>' + lv[0] + '/10</span></button>';
    }).join('');
    return '<div class="v6-card v6-pain">' +
        '<div class="v6-card-h"><b>' + ico('warn') + ' ' + L('ألم فين؟', 'Where does it hurt?') + '</b></div>' +
        '<div class="v6-setchips">' + chips + '</div>' +
        '<div class="v6-setchips">' + levels + '</div>' +
        '<div class="v6-cta-row">' +
          '<button type="button" class="v6-btn-next" data-paindone="1">' + L('تم', 'Save') + ico('check') + '</button>' +
          '<button type="button" class="v6-btn-pain" data-paincancel="1">' + L('إلغاء', 'Cancel') + '</button>' +
        '</div>' +
      '</div>';
  }

  function painText(pain) {
    if (!pain) return '';
    if (typeof pain === 'string') return pain;
    var m = MUSCLES.filter(function (x) { return x.id === pain.area; })[0];
    var area = m ? L(m.ar, m.en) : (pain.area || '');
    return L('سجلت ألم ' + pain.level + '/10 في ' + area + '، هيظهر للمدرب.',
             'Logged pain ' + pain.level + '/10 in ' + (area || 'the area') + '. Your coach will see it.');
  }

  /* ---------------- عرض الجلسة: من بيانات الجلسة الحقيقية بس ----------------
     buildV6Data بيرجّع {name, libId, muscle, sets[{kg,reps,rest}], cur, slot, idx, total, lastTime}
     وهنا بنكمّل اللي الشاشة محتاجاه من كتالوج المكتبة نفسه (صورة/رسمة/عضلة)، من غير أي رقم مكتوب. */
  function libItem(libId) {
    var items = state.library.items || [];
    for (var i = 0; i < items.length; i++) { if (items[i].id === libId) return items[i]; }
    return null;
  }
  function exPhoto(key) {
    var k = String(key || '').toLowerCase().replace(/[^a-z]/g, '');
    return MUSCLE_PHOTOS[k] ? ('assets/v6/mu/m-' + k + '.jpg') : '';
  }
  function restNum(v) {
    var n = parseInt(String(v || '').replace(/[^0-9]/g, ''), 10);
    return n > 0 ? n : 0;
  }
  /* وحدة الوزن تتبع الأداة، مش نص ثابت: بار = البار + الأثقال، دمبل = للدمبل الواحد،
     ماكينة/كابل = «الوزن» بس من غير أي إضافة. لو الأداة مش معروفة مانخمّنش. */
  function unitNote(eq, name) {
    var e = String(eq || '').toLowerCase();
    var n = String(name || '');
    var bar = /barbell|olympic|ez[- ]?bar|\bbar\b|smith/.test(e) || (!e && /بار|باربل/.test(n));
    var dum = /dumbbell|dumbell/.test(e) || (!e && /دمبل/.test(n));
    if (bar) return L('البار + الأثقال', 'bar + plates');
    if (dum) return L('للدمبل الواحد', 'per dumbbell');
    return '';
  }
  function ensureSession() {
    var s = state.session;
    if (!s || !Array.isArray(s.sets) || !s.sets.length) return null;
    if (s.__view) return s;
    /* العضلة والصورة من الكتالوج بالـlibId وبس. لو التمرين مش في الكتالوج،
       مابنخمّنش: بنقبل مفتاح عضلة صريح من الجلسة لو هو مفتاح معروف، وإلا سيبها فاضية. */
    var it = libItem(s.libId);
    var raw = String(s.muscle || '').toLowerCase().replace(/[^a-z]/g, '');
    var key = it ? it.muscleKey : (MUSCLE_PHOTOS[raw] ? raw : '');
    var photo = it ? (it.photo || '') : exPhoto(key);
    var gif = it ? (it.img || '') : '';
    s.muscle = it ? (it.muscle || muscleLabel(key)) : (MUSCLE_PHOTOS[raw] ? muscleLabel(raw) : '');
    s.eqNote = unitNote((it && it.eq) || s.eq || '', s.name);
    var isSvg = /\.svg($|\?)/i.test(gif);
    var demo = [];
    if (gif && !isSvg) demo.push({ img: gif, ar: L('التمرين', 'Exercise'), ex: 1 });
    if (photo && photo !== gif) demo.push({ img: photo, ar: L('العضلة', 'Muscle') });
    s.demo = demo;
    s.demoOne = demo.length === 1;
    s.demoNone = demo.length === 0;
    s.idx = Number(s.idx) || 0;
    s.total = Number(s.total) || 0;
    /* حجم الشغل المخطّط = مجموع (الوزن × التكرار) لكل مجموعة — مش مجموع الأوزان */
    s.planVolume = s.sets.reduce(function (sum, x) {
      return sum + ((Number(x.kg) || 0) * (Number(x.reps) || 0));
    }, 0);
    s.loadKg = s.planVolume;
    s.loadNote = L('حجم الشغل المخطّط', 'Planned volume');
    var cur = Math.max(0, Math.min(s.sets.length - 1, Number(s.cur) || 0));
    s.cur = cur;
    s.weight = Number(s.sets[cur].kg) || 0;
    s.reps = Number(s.sets[cur].reps) || 0;
    var r = restNum(s.sets[cur].rest);
    s.restOpts = [60, 90, 120];
    s.rest = r || 90;
    if (s.restOpts.indexOf(s.rest) < 0) { s.restOpts.push(s.rest); s.restOpts.sort(function (a, b) { return a - b; }); }
    s.elapsed = s.elapsed && s.elapsed !== '—' ? s.elapsed : '';
    s.__view = 1;
    return s;
  }
  function emptySession(kind) {
    var isW = kind === 'workout';
    return '<div class="v6-wh"><div class="v6-wh-t"><small>' + (isW ? L('تمرين النهاردة', "Today's workout") : L('آخر جلسة', 'Last session')) + '</small>' +
        '<h1>' + (isW ? L('التمرين', 'Workout') : L('خلّصت التمرين', 'Exercise complete')) + '</h1></div></div>' +
      '<div class="v6-wbody"><section class="v6-card v6-empty-card">' +
        '<div class="v6-card-h"><b>' + (isW ? L('لسه مفيش تمرين', 'No workout yet') : L('لسه مفيش تمرين مكتمل', 'No completed session yet')) + '</b></div>' +
        '<p class="v6-hint">' + (isW
          ? L('اختار عضلاتك وأدواتك، وأول ما يوصلك برنامج من المدرب هتلاقي تمرين النهاردة هنا.',
              'Pick your muscles and equipment. Once your coach sends a plan, today\'s workout shows up here.')
          : L('أول ما تخلص تمرين، هتلاقي هنا وقته وحمله ومجموعاته.', 'Finish a workout and its time, load and sets show up here.')) + '</p>' +
        '<button type="button" class="v6-btn block" data-go="' + (isW ? 'muscle' : 'home') + '">' +
          (isW ? L('اختار عضلاتك', 'Pick your muscles') : L('رجوع للرئيسية', 'Back to home')) + ico('chevR') + '</button>' +
      '</section></div>';
  }

  function screenWorkout() {
    var s = ensureSession();
    if (!s) return emptySession('workout');
    var demo = s.demo.map(function (d, i) {
      return '<figure' + (d.ex ? ' class="ex"' : '') + '><img src="' + d.img + '" alt="' + (d.ar || '') + '">' +
        (i === 0 ? '<span class="v6-mu">' + s.muscle + '</span>' : '') +
        '<figcaption>' + (d.ar || '') + '</figcaption></figure>';
    }).join('');
    var chips = s.sets.map(function (x, i) {
      var cls = i < s.cur ? 'done' : (i === s.cur ? 'now' : 'todo');
      var kg = i === s.cur ? s.weight : x.kg;
      var rp = i === s.cur ? s.reps : x.reps;
      return '<button type="button" class="v6-setchip ' + cls + '" data-set="' + i + '">' +
        '<b dir="ltr">' + kg + '×' + rp + '</b><span>' + L('المجموعة ' + (i + 1), 'Set ' + (i + 1)) + '</span></button>';
    }).join('');
    var rest = s.restOpts.map(function (r) {
      return '<button type="button" class="' + (r === s.rest ? 'on' : '') + '" data-rest="' + r + '">' +
        ico('clock') + r + '</button>';
    }).join('');
    return '<div class="v6-wh">' +
        '<button type="button" class="v6-fin" data-next="complete">' + L('خلّص التمرين', 'Finish') + ico('check') + '</button>' +
        '<div class="v6-wh-t"><small>' + (s.idx && s.total ? L('التمرين ' + s.idx + ' من ' + s.total, 'Exercise ' + s.idx + ' of ' + s.total) : L('تمرين النهاردة', "Today's workout")) + '</small>' +
          '<h1>' + s.name + '</h1></div>' +
        '<button type="button" class="v6-icbtn" data-back="tools" aria-label="' + L('رجوع', 'Back') + '">' + ico('chevR') + '</button>' +
      '</div>' +
      '<div class="v6-wbody">' +
      (s.demoNone
        ? '<div class="v6-demo none"><div class="v6-demo-ph">' + ico('dumbbell') + '<span>' + L('مفيش صورة للتمرين ده', 'No image for this exercise') + '</span></div></div>'
        : '<div class="v6-demo' + (s.demoOne ? ' one' : '') + '">' + demo + '</div>') +
      '<div class="v6-wstats' + (s.elapsed ? '' : ' one') + '">' +
        (s.elapsed ? '<div><span>' + L('وقت التمرين', 'Exercise time') + '</span><b>' + s.elapsed + '</b></div>' : '') +
        '<div class="l"><span>' + s.loadNote + '</span><b>' + s.loadKg + '<i>' + L('كجم', 'kg') + '</i></b></div>' +
      '</div>' +
      '<div class="v6-setchips">' + chips + '</div>' +
      (s.lastTime ? '<p class="v6-hint v6-last">' + L('آخر مرة: ', 'Last time: ') + lastTimeText(s.lastTime) + '</p>' : '') +
      (state.painOpen ? painSheet() : '') +
      stepper('w', s.weight, L('كجم', 'kg'), L('الوزن', 'Weight'), s.eqNote || '', 'dumbbell') +
      stepper('r', s.reps, L('مرة', 'reps'), L('التكرار', 'Reps'), '', 'refresh') +
      '<div class="v6-rest"><div class="v6-rest-l">' + ico('clock') + L('الراحة', 'Rest') + '</div>' +
        '<div class="v6-rest-o">' + rest + '</div></div>' +
      '<div class="v6-log"><h4>' + L('المجموعات اللي خلصتها', 'Sets done') +
        '<em>' + L('من ' + arSets(s.sets.length), 'of ' + arSets(s.sets.length)) + '</em></h4>' +
        (s.cur > 0 ? '<ul>' + s.sets.slice(0, s.cur).map(function (x, i) {
          return '<li><b>' + L('المجموعة ' + (i + 1), 'Set ' + (i + 1)) + '</b>' +
            '<span class="v6-log-k" dir="ltr">' + x.kg + ' ' + L('كجم', 'kg') + ' × ' + x.reps + ' ' + L('مرة', 'reps') + '</span>' +
            ico('check') + '</li>';
        }).join('') + '</ul>'
        : '<p>' + L('لسه مفيش مجموعة مسجلة. اضغط «تم المجموعة» بعد أول مجموعة.', 'No sets logged yet.') + '</p>') +
      '</div>' +
      '</div>' +
      '<div class="v6-cta"><div class="v6-cta-row">' +
        '<button type="button" class="v6-btn-next" data-setdone="1">' + L('تم المجموعة', 'Set done') + ico('check') + '</button>' +
        '<button type="button" class="v6-btn-pain" data-pain="1">' + L('ألم؟', 'Pain?') + ico('warn') + '</button>' +
      '</div></div>';
  }

  function screenComplete() {
    var s = ensureSession();
    var c = state.complete || {};
    if (!s || !Number(c.sets)) return emptySession('complete');
    var demo = s.demo.map(function (d, i) {
      return '<figure><img src="' + d.img + '" alt="">' +
        (i === 0 ? '<span class="v6-mu">' + s.muscle + '</span>' : '') +
        (i === 0 ? '<figcaption class="v6-exname">' + s.name + '</figcaption>' : '') + '</figure>';
    }).join('');
    var chips = s.sets.map(function (x, i) {
      return '<button type="button" class="v6-setchip done" data-set="' + i + '">' +
        '<b dir="ltr">' + x.kg + '×' + x.reps + '</b><span>' + L('المجموعة ' + (i + 1), 'Set ' + (i + 1)) + '</span></button>';
    }).join('');
    var last = s.idx && s.total && s.idx >= s.total;
    return '<div class="v6-cmp-body">' +
      '<div class="v6-cmp-h"><div>' +
        '<small>' + (s.idx && s.total ? L('التمرين ' + s.idx + ' من ' + s.total, 'Exercise ' + s.idx + ' of ' + s.total) : L('آخر جلسة', 'Last session')) + '</small>' +
        '<h1>' + ico('check') + L('خلّصت التمرين', 'Exercise complete') + '</h1></div>' +
        '</div>' +
      (s.demoNone
        ? '<div class="v6-demo none"><div class="v6-demo-ph">' + ico('dumbbell') + '<span>' + L('مفيش صورة للتمرين ده', 'No image for this exercise') + '</span></div></div>'
        : '<div class="v6-demo' + (s.demoOne ? ' one' : '') + '">' + demo + '</div>') +
      '<div class="v6-wstats3">' +
        '<div><span>' + L('الوقت', 'Time') + '</span><b>' + (c.elapsed || c.duration || s.elapsed || '—') + '</b></div>' +
        '<div><span>' + L('حجم الشغل (كجم)', 'Work volume (kg)') + '</span><b>' + (Number(c.loadKg) || s.planVolume || 0) + '</b></div>' +
        '<div><span>' + L('المجموعات', 'Sets') + '</span><b>' + Number(c.sets) + '</b></div>' +
      '</div>' +
      '<div class="v6-setchips">' + chips + '</div>' +
      (c.pain ? '<div class="v6-warn">' + ico('warn') + '<span>' + painText(c.pain) + '</span></div>' : '') +
      (c.note ? '<div class="v6-coach"><img src="' + state.avatarChar + '" alt="">' +
        '<div class="v6-coach-t"><small>ADAM</small><p>' + c.note + '</p></div></div>' : '') +
      '<div class="v6-cta"><div class="v6-cta-row">' +
        '<button type="button" class="v6-btn-next" data-next="home">' +
          (last ? L('خلصت التمرين كله', 'Whole workout done') : L('رجوع للرئيسية', 'Back to home')) + ico('chev') + '</button>' +
      '</div></div>' +
      '</div>';
  }

  /* ---------------- شاشة تقدّمي ---------------- */
  function screenProgress() {
    var p = Object.assign({}, DEFAULTS.progress, state.progress || {});
    var seg = p.ranges.map(function (r) {
      return '<button type="button" data-range="' + r.id + '" class="' + (p.range === r.id ? 'on' : '') + '">' + L(r.ar, r.en) + '</button>';
    }).join('');
    var head = '<div class="v6-head"><div class="v6-hl"><small>' + L(p.sub, p.subEn) + '</small>' +
      '<h1>' + L('تقدّمي', 'Progress') + '</h1></div></div>';
    if (!p.kpis.length) {
      return head + '<div class="v6-seg">' + seg + '</div>' +
        '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' + L('لسه مفيش بيانات', 'No data yet') + '</b></div>' +
        '<p class="v6-hint">' + L('أول ما تخلص أول تمرين، هتلاقي هنا عدد تمارينك وحجم شغلك وآخر تمرين.',
          'Finish your first workout and your sessions, volume and last session show up here.') + '</p></section>';
    }
    var kpis = p.kpis.map(function (k) {
      return '<div class="v6-kpi"><span>' + L(k.ar, k.en) + '</span><b>' + k.v +
        (k.u ? '<i>' + L(k.u, k.uen) + '</i>' : '') + '</b>' + (k.d ? '<em>' + k.d + '</em>' : '') + '</div>';
    }).join('');
    var out = head + '<div class="v6-seg">' + seg + '</div><div class="v6-kpis">' + kpis + '</div>';
    if (p.chart && p.chart.bars && p.chart.bars.length) {
      var max = 0;
      p.chart.bars.forEach(function (b) { if (b.v > max) max = b.v; });
      var bars = p.chart.bars.map(function (b) {
        var h = Math.max(6, Math.round((b.v / (max || 1)) * 100));
        return '<div class="v6-bcol' + (b.v ? '' : ' off') + (b.now ? ' now' : '') + '"><i style="height:' + h + '%"></i><b>' + b.l + '</b></div>';
      }).join('');
      out += '<section class="v6-card"><div class="v6-card-h"><b>' + L(p.chart.title, p.chart.titleEn) + '</b>' +
        '<span class="v6-tag">' + L(p.chart.unit, p.chart.unitEn) + '</span></div>' +
        '<div class="v6-chart">' + bars + '</div></section>';
    }
    if (p.muscles && p.muscles.length) {
      var rows = p.muscles.map(function (m) {
        return '<div class="v6-prow"><div class="v6-prow-h"><span>' + m.ar + '</span><b dir="ltr" style="unicode-bidi:isolate">' + m.v + '\u066A</b></div>' +
          '<div class="v6-track"><i style="width:' + m.v + '%"></i></div></div>';
      }).join('');
      out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('توزيع العضلات', 'Muscle split') + '</b></div>' +
        '<div class="v6-prog">' + rows + '</div></section>';
    }
    if (p.pr) {
      out += '<section class="v6-card v6-rings"><div class="v6-card-h"><b>' + L('أفضل رقم', 'Personal best') + '</b>' +
        '<span class="v6-tag">' + p.pr.when + '</span></div>' +
        '<div class="v6-row" style="background:none;border:0;padding:0">' +
        '<span class="v6-rt"><b>' + p.pr.name + '</b><small>' + L('أعلى حمل مسجل', 'Highest load logged') + '</small></span>' +
        '<span class="v6-rv">' + p.pr.v + '</span></div></section>';
    }
    return out;
  }

  /* ---------------- شاشة أكلي ---------------- */
  function screenFood() {
    var f = state.food;
    if (!f.kcal.total) {
      return '<div class="v6-head"><div class="v6-hl"><small>' + L(f.day, f.dayEn) + '</small>' +
        '<h1>' + L('أكلي', 'Food') + '</h1></div></div>' +
        '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' + L('لسه مفيش بيانات', 'No data yet') + '</b></div>' +
        '<p class="v6-hint">' + L('أول ما تسجل أكلك أو تفتح خطة تغذية، السعرات والماكروز هيظهروا هنا.',
          'Once you log food or open a nutrition plan, calories and macros show up here.') + '</p></section>';
    }
    var kcalPct = Math.round((f.kcal.done / f.kcal.total) * 100);
    var left = Math.max(0, f.kcal.total - f.kcal.done);
    var macros = f.macros.map(function (m) {
      return '<div class="v6-prow"><div class="v6-prow-h"><span>' + L(m.ar, m.en) + '</span>' +
        '<b>' + m.done + ' / ' + m.total + L(' جم', ' g') + '</b></div>' +
        '<div class="v6-track"><i style="width:' + Math.round((m.done / m.total) * 100) + '%;background:' + m.color + '"></i></div></div>';
    }).join('');
    var drops = '';
    for (var i = 1; i <= f.water.total; i++) drops += '<i class="' + (i <= f.water.done ? 'on' : '') + '"></i>';
    var meals = f.meals.map(function (m) {
      if (!m.n) {
        return '<button type="button" class="v6-empty v6-empty-row" data-meal="' + m.id + '">' +
          '<span>' + ico('apple') + '<b>' + L(m.ar, m.en) + '</b></span>' +
          '<span class="v6-add">' + L('أضف', 'Add') + '</span></button>';
      }
      return '<button type="button" class="v6-row" data-meal="' + m.id + '">' +
        '<span class="v6-av">' + m.n + '</span>' +
        '<span class="v6-rt"><b>' + L(m.ar, m.en) + '</b><small>' + m.items + '</small></span>' +
        '<span class="v6-rv">' + m.kcal + '<i style="font-style:normal;font-size:11.5px;color:#8fa8b6">' + L(' كال', ' kcal') + '</i>' + ico('chevR') + '</span></button>';
    }).join('');
    return '<div class="v6-head"><div class="v6-hl"><small>' + L(f.day, f.dayEn) + '</small>' +
        '<h1>' + L('أكلي', 'Food') + '</h1></div></div>' +
      '<section class="v6-card v6-rings"><div class="v6-card-h"><b>' + L('سعرات النهاردة', 'Today calories') + '</b>' +
        '<span class="v6-tag">' + L('باقي ' + left + ' كال', left + ' kcal left') + '</span></div>' +
        '<div class="v6-kcalrow"><b>' + f.kcal.done + '</b><span>/ ' + f.kcal.total + L(' كال', ' kcal') + '</span></div>' +
        '<div class="v6-track v6-track-lg"><i style="width:' + kcalPct + '%"></i></div>' +
        '<div class="v6-prog">' + macros + '</div></section>' +
      '<section class="v6-card"><div class="v6-card-h"><b>' + ico('droplet') + ' ' + L('مياه', 'Water') + '</b>' +
        '<span class="v6-metric"><b>' + f.water.done + '</b> / ' + f.water.total + '</span></div>' +
        '<div class="v6-waterline"><div class="v6-drops">' + drops + '</div>' +
        '<button type="button" class="v6-btn sm ghost" data-drop="1">' + L('+ كوباية', '+ Glass') + '</button></div></section>' +
      '<div class="v6-sec"><h2>' + L('وجبات النهاردة', 'Today meals') + '</h2>' +
        '<button type="button" class="v6-btn sm">' + L('أضف صنف', 'Add food') + '</button></div>' +
      '<div class="v6-list">' + meals + '</div>' +
      '<div class="v6-split" style="margin-top:12px">' +
        '<button type="button" class="v6-btn">' + ico('play') + L('صوّر الأكل', 'Photo') + '</button>' +
        '<button type="button" class="v6-btn" data-go="recipes">' + ico('apple') + L('الوصفات', 'Recipes') + '</button></div>';
  }

  /* ---------------- شاشة فريقي ---------------- */
  function screenTeam() {
    var t = Object.assign({}, DEFAULTS.team, state.team || {});
    var head = '<div class="v6-head"><div class="v6-hl"><small>' + L(t.week || '', t.weekEn || '') + '</small>' +
      '<h1>' + L('فريقي', 'My team') + '</h1></div>' +
      (t.members ? '<span class="v6-count">' + L('مركز ' + t.rank + ' من ' + t.of, '#' + t.rank + ' of ' + t.of) + '</span>' : '') + '</div>';
    if (!t.members) {
      return head + '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' + L('لسه مفيش فريق', 'No team yet') + '</b></div>' +
        '<p class="v6-hint">' + L('لما تنضم لفريق، هتلاقي هنا ترتيب الأسبوع وتحدي الفريق ونقاطك.',
          'Once you join a team, the weekly board, team challenge and your points show up here.') + '</p></section>';
    }
    var ch = t.challenge;
    var board = (t.board || []).map(function (m, i) {
      return '<div class="v6-row' + (m.me ? ' on' : '') + '">' +
        '<span class="v6-badge' + (i === 0 ? ' top' : '') + '">' + (i + 1) + '</span>' +
        '<span class="v6-av">' + m.n.charAt(0) + '</span>' +
        '<span class="v6-rt"><b>' + (m.me ? L('أنت', 'You') : m.n) + '</b><small>' + arWorkouts(m.sets) + '</small></span>' +
        '<span class="v6-rv">' + m.p + '</span></div>';
    }).join('');
    var out = head + '<section class="v6-card v6-rings"><div class="v6-card-h"><b>' + t.name + '</b>' +
      '<span class="v6-tag">' + arMembers(t.members) + '</span></div>' +
      '<div class="v6-wstats3">' +
      '<div><span>' + L('نقاط الفريق', 'Team points') + '</span><b>' + t.points + '</b></div>' +
      '<div><span>' + L('مركزك', 'Your rank') + '</span><b>' + t.rank + '</b></div>' +
      '<div><span>' + L('تمارينك', 'Your workouts') + '</span><b>' + t.mine + '</b></div></div>';
    if (ch && ch.target) {
      out += '<div class="v6-prog" style="margin-top:12px"><div class="v6-prow">' +
        '<div class="v6-prow-h"><span>' + L(ch.title, ch.titleEn) + '</span><b>' + ch.mine + ' / ' + ch.target + '</b></div>' +
        '<div class="v6-track"><i style="width:' + Math.round((ch.mine / ch.target) * 100) + '%"></i></div></div></div>' +
        '<p class="v6-hint">' + ch.days + '</p>';
    }
    out += '</section>';
    if (board) {
      out += '<div class="v6-sec"><h2>' + L('ترتيب الأسبوع', 'Weekly board') + '</h2>' +
        '<span class="v6-tag">' + L('نقاط', 'pts') + '</span></div><div class="v6-list">' + board + '</div>';
    }
    return out;
  }

  /* ---------------- أعداد محسوبة من ملفات التطبيق، مش أرقام مكتوبة ---------------- */
  var COUNTS = { lib: 0, rc: 0, rcImg: 0, tried: false, rcTried: false, libTried: false };
  function loadCounts() {
    if (COUNTS.tried) return;
    COUNTS.tried = true;
    try {
      /* العدد من كتالوج المكتبة الموحّد نفسه — مفيش رقم مكتوب في الكود */
      fetch('library/exercises-unified.js', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
        var seen = {}, m, re = /"id":"([^"]+)"/g, n = 0;
        while ((m = re.exec(t))) { if (!seen[m[1]]) { seen[m[1]] = 1; n++; } }
        if (!n && window.ADAM_LIB && window.ADAM_LIB.unique) n = window.ADAM_LIB.unique;
        if (n) { COUNTS.lib = n; if (state.screen === 'library') render(); }
      }).catch(function () {});
      fetch('library/recipe-images.js', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
        var all = t.match(/'[a-z0-9_]+':/g) || [];
        var imgs = t.match(/'[a-z0-9_]+':\s*'[^']+\.jpg'/g) || [];
        if (all.length) { COUNTS.rc = all.length; COUNTS.rcImg = imgs.length; if (state.screen === 'recipes') render(); }
      }).catch(function () {});
    } catch (e) { /* الأرقام تفضل مخفية بدل ما تبان غلط */ }
  }

  /* ---------------- الوصفات: القايمة كلها من ملفات التطبيق، مش من قايمة مكتوبة ---------------- */
  function loadRecipes() {
    if (COUNTS.rcTried) return;
    COUNTS.rcTried = true;
    Promise.all([
      fetch('library/recipe-images.js', { cache: 'no-store' }).then(function (r) { return r.text(); }),
      fetch('adam-plus-data2.js', { cache: 'no-store' }).then(function (r) { return r.text(); }),
      fetch('adam-plus-recipes2.js', { cache: 'no-store' }).then(function (r) { return r.text(); })
    ]).then(function (t) {
      var files = {}, m;
      var re1 = /'([a-z0-9_]+)':\s*(null|'[^']+')/g;
      while ((m = re1.exec(t[0]))) { if (m[2] !== 'null') files[m[1]] = m[2].replace(/'/g, ''); }
      var meta = {};
      var re2 = /id:\s*'(r_[a-z0-9_]+)',\s*meal:\s*'([a-z]+)',[^\n]*?min:\s*(\d+)[\s\S]{0,150}?ar:\s*'([^']+)'/g;
      while ((m = re2.exec(t[1]))) meta[m[1]] = { meal: m[2], min: +m[3], ar: m[4] };
      var re3 = /R\('(r_[a-z0-9_]+)',\s*'([a-z]+)',\s*\[[^\]]*\],\s*(\d+),\s*(\d+),\s*\n?\s*'([^']+)'/g;
      while ((m = re3.exec(t[2]))) { if (!meta[m[1]]) meta[m[1]] = { meal: m[2], min: +m[3], ar: m[5] }; }
      var ids = Object.keys(files);
      if (!ids.length) return;
      var built = ids.map(function (id) {
        var x = meta[id] || {};
        return { id: id, ar: x.ar || id, en: '', meal: x.meal || 'lunch', min: x.min || 10, serv: 1, img: 'media-recipes/' + files[id] };
      });
      state.recipes.items = built;
      COUNTS.rc = built.length;
      COUNTS.rcImg = built.length;
      if (state.screen === 'recipes') render();
    }).catch(function () {});
  }


  /* ---------------- حسابي ---------------- */
  function screenProfile() {
    var p = state.profile || {};
    function val(v, unit) { return (v === 0 || v) ? (v + (unit || '')) : '—'; }
    var stats = [
      { ar: 'الوزن', en: 'Weight', v: val(p.weight, ' كجم') },
      { ar: 'الطول', en: 'Height', v: val(p.height, ' سم') },
      { ar: 'العمر', en: 'Age', v: val(p.age, ' سنة') }
    ].map(function (x) {
      return '<div><span>' + L(x.ar, x.en) + '</span><b>' + x.v + '</b></div>';
    }).join('');
    var rows = [
      ['بياناتي', 'My details', 'profile'],
      ['هدفي وخطتي', 'My goal and plan', 'profile'],
      ['الشات', 'Chat', 'chat'],
      ['الاشتراك', 'Subscription', 'subscription'],
      ['المكتبة الطبية', 'Medical library', 'medlib'],
      ['الحصص', 'Classes', 'classes'],
      ['التأهيل', 'Rehab', 'rehab'],
      ['العلاج الطبيعي', 'Physio', 'physio'],
      ['الاستشارة', 'Consultation', 'consult'],
      ['النشاط', 'Activity', 'activity'],
      ['المتجر', 'Store', 'store'],
      ['مكتبتي', 'My library', 'mylib'],
      ['الحاسبات', 'Calculators', 'calc'],
      ['الشكاوى', 'Complaints', 'complaints'],
      ['الإشعارات', 'Notifications', 'notif'],
      ['الإصابات', 'Injuries', 'injury'],
      ['الفريق', 'Team', 'team'],
      ['اللغة', 'Language', 'lang'],
      ['تسجيل خروج', 'Sign out', 'signout']
    ].map(function (r) {
      return '<button type="button" class="v6-row" data-old="' + r[2] + '">' +
        '<span class="v6-rt"><b>' + L(r[0], r[1]) + '</b></span>' +
        '<span class="v6-rv">' + ico('chevR') + '</span></button>';
    }).join('');
    return '<div class="v6-head"><div class="v6-hl"><small>' + L('حسابك', 'Your account') + '</small>' +
        '<h1>' + L('حسابي', 'My account') + '</h1></div>' +
        '<button type="button" class="v6-back" data-back="home" aria-label="' + L('رجوع', 'Back') + '">' + ico('chevR') + '</button></div>' +
      '<section class="v6-card"><div class="v6-rings-body" style="align-items:center;gap:14px">' +
        '<div class="v6-avatar" style="width:64px;height:64px"><img src="' + state.avatar + '" alt=""></div>' +
        '<div class="v6-hi"><h1 style="font-size:20px;margin:0">' + state.name + '</h1>' +
        '<small>' + L(p.goal || 'عدّل بياناتك وهدفك', p.goalEn || 'Set your goal') + '</small></div></div>' +
        '<div class="v6-wstats3" style="margin-top:14px">' + stats + '</div></section>' +
      '<div class="v6-sec"><h2>' + L('الإعدادات', 'Settings') + '</h2></div>' +
      '<div class="v6-list v6-settings">' + rows + '</div>';
  }


  /* ---------------- المكتبة: الكتالوج الحقيقي + نفس سلسلة صور التطبيق ---------------- */
  /* صور العضلات الموجودة فعلاً في assets/v6/mu — آخر حل لما التمرين ملوش أي صورة */
  var MUSCLE_PHOTOS = {abdominals: 1, adductors: 1, biceps: 1, calves: 1, chest: 1, forearms: 1, glutes: 1, hamstrings: 1, lats: 1, lowerback: 1, middleback: 1, neck: 1, obliques: 1, quadriceps: 1, shoulders: 1, tibialis: 1, traps: 1, triceps: 1};
  var FILTER_OF = {
    chest: ['chest'],
    back: ['lats', 'middleback', 'lowerback', 'traps'],
    legs: ['quadriceps', 'hamstrings', 'glutes', 'calves', 'abductors', 'adductors'],
    shoulders: ['shoulders'],
    arms: ['biceps', 'triceps', 'forearms']
  };
  function v6Norm(t) {
    return String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
      .split(' ').map(function (w) { return (w.length > 3 && w.slice(-1) === 's') ? w.slice(0, -1) : w; }).join(' ');
  }
  function muscleLabel(key) {
    var k = String(key || '').toLowerCase().replace(/[^a-z]/g, '');
    var m = MUSCLES.filter(function (x) { return x.id === k; })[0];
    return m ? m.ar : (key || '');
  }
  function loadLibrary() {
    if (COUNTS.libTried) return;
    COUNTS.libTried = true;
    Promise.all([
      fetch('library/exercises-unified.js', { cache: 'no-store' }).then(function (r) { return r.text(); }),
      fetch('library/gif-map.js', { cache: 'no-store' }).then(function (r) { return r.text(); }),
      fetch('library/adam-media.js', { cache: 'no-store' }).then(function (r) { return r.text(); })
    ]).then(function (t) {
      var arr = null;
      try { arr = JSON.parse(t[0].slice(t[0].indexOf('['), t[0].lastIndexOf(']') + 1)); } catch (e) { return; }
      if (!arr || !arr.length) return;
      var gm = {}, am = {}, m, re = /"([^"]+)"\s*:\s*"([^"]+)"/g;
      while ((m = re.exec(t[1]))) gm[m[1]] = m[2];
      re.lastIndex = 0;
      while ((m = re.exec(t[2]))) am[m[1]] = m[2];
      var built = arr.map(function (e) {
        var pm = (e.pm && e.pm[0]) || '';
        var key = String(pm).toLowerCase().replace(/[^a-z]/g, '');
        /* نفس ترتيب libMediaUrl: GIF_MAP بالاسم → ADAM_MEDIA بالـid → SVG */
        var p = e.imgPath || '';
        /* مسار الملف بيتستخدم لو التمرين مش موسوم broken/none (يعني المفروض الملف موجود) */
        var hasFile = p && e.img !== 'broken' && e.img !== 'none';
        var img = gm[v6Norm(e.en)] || (am[e.id] ? 'media-adam/' + am[e.id] : '') || (hasFile ? p : '');
        return { id: e.id, ar: e.ar, en: e.en, muscleKey: key, muscle: muscleLabel(pm), eq: e.eq || '', img: img,
          photo: MUSCLE_PHOTOS[key] ? ('assets/v6/mu/m-' + key + '.jpg') : '', letter: (muscleLabel(pm) || '·').charAt(0) };
      });
      state.library.items = built;
      COUNTS.lib = built.length;
      if (state.screen === 'library' || state.screen === 'home' || state.screen === 'workout' || state.screen === 'complete') render();
    }).catch(function () {});
  }

  /* ---------------- المكتبة ---------------- */
  function headBack(title, sub, pill) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + sub + '</small><h1>' + title + '</h1></div>' +
      (pill ? '<span class="v6-count">' + pill + '</span>' : '') +
      '<button type="button" class="v6-back" data-back="home" aria-label="' + L('رجوع', 'Back') + '">' + ico('chevR') + '</button></div>';
  }
  function chips(list, active) {
    return '<div class="v6-chips">' + list.map(function (f) {
      return '<button type="button" data-chip="' + f.id + '" class="' + (active === f.id ? 'on' : '') + '">' + L(f.ar, f.en) + '</button>';
    }).join('') + '</div>';
  }

  function screenLibrary() {
    var l = state.library;
    var keys = FILTER_OF[l.active];
    var items = l.items.filter(function (x) {
      return !keys || keys.indexOf(x.muscleKey) !== -1;
    }).map(function (x) {
      return '<button type="button" class="v6-row" data-ex="1">' +
        (x.img ? '<img class="v6-thumb" loading="lazy" src="' + x.img + '" alt="">'
          : (x.photo ? '<img class="v6-thumb" loading="lazy" data-letter="' + x.letter + '" src="' + x.photo + '" alt="">'
            : '<span class="v6-thumb v6-thumb-ph" aria-hidden="true">' + x.letter + '</span>')) +
        '<span class="v6-rt"><b>' + L(x.ar, x.en) + '</b><small>' + x.muscle + (x.eq ? ' · ' + x.eq : '') + '</small></span>' +
        '<span class="v6-rv">' + ico('chevR') + '</span></button>';
    }).join('');
    return headBack(L('المكتبة', 'Library'), arExercises(l.items.length), '') +
      '<div class="v6-search">' + ico('refresh') + '<span>' + L('دوّر على تمرين أو عضلة', 'Search exercises or muscles') + '</span></div>' +
      chips(l.filters, l.active) +
      '<div class="v6-list">' + items + '</div>';
  }

  /* ---------------- الوصفات ---------------- */
  function screenRecipes() {
    var r = state.recipes;
    var items = r.items.filter(function (x) { return r.active === 'all' || x.meal === r.active; }).map(function (x) {
      return '<button type="button" class="v6-rc" data-rc="' + x.id + '">' +
        '<img src="' + x.img + '" alt="">' +
        '<span class="v6-rcb"><b>' + L(x.ar, x.en) + '</b>' +
        '<small>' + ico('clock') + x.min + L(' دقيقة', ' min') + '</small></span></button>';
    }).join('');
    return headBack(L('الوصفات', 'Recipes'), L(arCount(r.items.length, 'وصفة واحدة', 'وصفتين', 'وصفات', 'وصفة'), arCount(r.items.length, '1 recipe', '2 recipes', 'recipes', 'recipes')), '') +
      chips(r.filters, r.active) +
      '<div class="v6-rcgrid">' + items + '</div>';
  }

  /* ---------------- إطالة ---------------- */
  function screenStretch() {
    var t = state.stretch;
    var seg = t.seg.map(function (x) {
      return '<button type="button" data-stretch="' + x.id + '" class="' + (t.active === x.id ? 'on' : '') + '">' + L(x.ar, x.en) + '</button>';
    }).join('');
    var rows = t.items.map(function (x) {
      return '<button type="button" class="v6-row" data-st="1">' +
        '<span class="v6-av">' + ico('play') + '</span>' +
        '<span class="v6-rt"><b>' + L(x.ar, x.en) + '</b>' +
        '<small>' + x.sec + L(' ثانية', ' sec') + (x.side ? L(' · لكل ناحية', ' · each side') : '') + '</small></span>' +
        '<span class="v6-rv">' + ico('chevR') + '</span></button>';
    }).join('');
    return headBack(L('إطالة', 'Stretch'), L(t.sub, t.subEn), '') +
      '<div class="v6-seg">' + seg + '</div>' +
      '<section class="v6-card v6-hero"><div class="v6-hero-b">' +
        '<div class="v6-hero-t"><b>' + L(t.hero.title, t.hero.titleEn) + '</b>' +
        '<span class="v6-tag">' + t.hero.min + L(' دقايق', ' min') + '</span></div>' +
        '<p>' + L(t.hero.line, t.hero.lineEn) + '</p>' +
        '<button type="button" class="v6-btn block" style="margin-top:0">' + ico('play') + L('ابدأ الروتين', 'Start routine') + '</button>' +
      '</div></section>' +
      '<div class="v6-sec"><h2>' + L('الحركات', 'Moves') + '</h2><span class="v6-tag">' + L(t.items.length + ' حركات', t.items.length + ' moves') + '</span></div>' +
      '<div class="v6-list">' + rows + '</div>';
  }

  /* ---------------- الرسم ---------------- */
  function render() {
    if (!host) return;
    var body = '';
    if (state.screen === 'home') body = screenHome();
    else if (state.screen === 'muscle') body = screenMuscle();
    else if (state.screen === 'sport') body = screenPick('sport');
    else if (state.screen === 'tools') body = screenPick('tools');
    else if (state.screen === 'workout') body = screenWorkout();
    else if (state.screen === 'complete') body = screenComplete();
    else if (state.screen === 'progress') body = screenProgress();
    else if (state.screen === 'food') body = screenFood();
    else if (state.screen === 'team') body = screenTeam();
    else if (state.screen === 'profile') body = screenProfile();
    else if (state.screen === 'library') body = screenLibrary();
    else if (state.screen === 'recipes') body = screenRecipes();
    else if (state.screen === 'stretch') body = screenStretch();
    var hasCta = ['muscle', 'sport', 'tools', 'workout', 'complete'].indexOf(state.screen) !== -1;
    host.className = 'v6-app' + (hasCta ? ' has-cta' : '');
    host.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    host.innerHTML = statusBar() + '<div class="v6-body">' + body + '</div>' + navBar();
    if (state.lang === 'ar') arabicDigits(host);
    wire();
    placeGlow(host);
    window.requestAnimationFrame(function () { placeGlow(host); });
  }

  function wire() {
    var q = function (s) { return Array.prototype.slice.call(host.querySelectorAll(s)); };
    q('[data-cup]').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = Number(b.dataset.cup);
        state.water.done = (state.water.done === n) ? n - 1 : n;
        var wr = state.rings.filter(function (r) { return r.key === 'water'; })[0];
        if (wr) wr.done = state.water.done;
        render();
        if (typeof opts.onWater === 'function') opts.onWater(state.water.done);
      });
    });
    q('[data-day]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.days.target = Number(b.dataset.day); render();
        if (typeof opts.onDays === 'function') opts.onDays(state.days.target);
      });
    });
    q('[data-chip]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (state.screen === 'library') state.library.active = b.dataset.chip;
        else if (state.screen === 'recipes') state.recipes.active = b.dataset.chip;
        render();
      });
    });
    q('[data-stretch]').forEach(function (b) {
      b.addEventListener('click', function () { state.stretch.active = b.dataset.stretch; render(); });
    });
    host.addEventListener('error', function (ev) {
      var t = ev.target;
      if (!t || t.tagName !== 'IMG' || !t.classList.contains('v6-thumb')) return;
      var sp = document.createElement('span');
      sp.className = 'v6-thumb v6-thumb-ph';
      sp.setAttribute('aria-hidden', 'true');
      sp.textContent = t.getAttribute('data-letter') || '·';
      if (t.parentNode) t.parentNode.replaceChild(sp, t);
    }, true);
    /* مداخل الشاشات القديمة: اللغة بتتقلب جوه v6، والباقي بيفتح شاشة التطبيق */
    q('[data-old]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.old;
        if (k === 'lang') { state.lang = (state.lang === 'en') ? 'ar' : 'en'; render(); return; }
        if (k === 'more') { state.screen = 'profile'; state.nav = ''; render(); return; }
        if (window.__adamV6Old) window.__adamV6Old(k);
      });
    });
    q('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.screen = b.dataset.go; state.nav = b.dataset.nav || ''; render();
      });
    });
    q('[data-range]').forEach(function (b) {
      b.addEventListener('click', function () { state.progress.range = b.dataset.range; render(); });
    });
    q('[data-drop]').forEach(function (b) {
      b.addEventListener('click', function () {
        var w = state.food.water;
        w.done = w.done >= w.total ? 0 : w.done + 1;
        render();
      });
    });
    q('[data-sex]').forEach(function (b) {
      b.addEventListener('click', function () { state.sex = b.dataset.sex; render(); });
    });
    q('[data-mu]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.mu, i = state.picked.indexOf(id);
        if (i === -1) state.picked.push(id); else state.picked.splice(i, 1);
        render();
        if (typeof opts.onPick === 'function') opts.onPick('muscles', state.picked.slice());
      });
    });
    q('[data-sp]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.sp, i = state.sports.indexOf(id);
        if (i === -1) state.sports.push(id); else state.sports.splice(i, 1);
        render();
        if (typeof opts.onPick === 'function') opts.onPick('sports', state.sports.slice());
      });
    });
    q('[data-eq]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.eq, i = state.tools.indexOf(id);
        if (i === -1) state.tools.push(id); else state.tools.splice(i, 1);
        render();
        if (typeof opts.onPick === 'function') opts.onPick('equipment', state.tools.slice());
      });
    });
    q('[data-w]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = Number(b.dataset.w);
        state.session.weight = Math.max(0, state.session.weight + d * 2);
        render();
      });
    });
    q('[data-r]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = Number(b.dataset.r);
        state.session.reps = Math.max(1, state.session.reps + d);
        render();
      });
    });
    q('[data-rest]').forEach(function (b) {
      b.addEventListener('click', function () { state.session.rest = Number(b.dataset.rest); render(); });
    });
    q('[data-set]').forEach(function (b) {
      b.addEventListener('click', function () { state.session.cur = Number(b.dataset.set); render(); });
    });
    q('[data-pain]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.painOpen = !state.painOpen;
        if (state.painOpen && !state.painArea) state.painArea = (state.picked[0] || '');
        render();
      });
    });
    q('[data-parea]').forEach(function (b) {
      b.addEventListener('click', function () { state.painArea = b.dataset.parea; render(); });
    });
    q('[data-plevel]').forEach(function (b) {
      b.addEventListener('click', function () { state.painLevel = Number(b.dataset.plevel); render(); });
    });
    q('[data-paincancel]').forEach(function (b) {
      b.addEventListener('click', function () { state.painOpen = false; state.painLevel = 0; render(); });
    });
    q('[data-paindone]').forEach(function (b) {
      b.addEventListener('click', function () {
        var pain = { area: state.painArea, level: state.painLevel || 5, note: '', k: (state.session && state.session.slot) || '' };
        state.painOpen = false;
        render();
        if (typeof opts.onPain === 'function') opts.onPain(pain);
      });
    });
    q('[data-setdone]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = state.session;
        s.sets[s.cur] = { kg: s.weight, reps: s.reps };
        if (s.cur < s.sets.length - 1) s.cur += 1;
        render();
        if (typeof opts.onSetDone === 'function') opts.onSetDone(s, s.cur - 1);
      });
    });
    q('[data-next]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.disabled) return;
        state.screen = b.dataset.next; state.nav = 'train'; render();
        if (typeof opts.onNext === 'function') opts.onNext(state.picked.slice(), state.sex);
        if (typeof opts.onScreen === 'function') opts.onScreen(state.screen);
      });
    });
    q('[data-back]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.dataset.back;
        if (t === 'home') { state.screen = 'home'; state.nav = 'today'; }
        else state.screen = (t === 'sport') ? 'sport' : (t === 'tools' ? 'tools' : 'muscle');
        render();
      });
    });
    q('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.screen = b.dataset.go || 'home'; render();
        if (typeof opts.onScreen === 'function') opts.onScreen(state.screen);
      });
    });
    q('[data-start]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.screen = 'muscle'; state.nav = 'train'; render();
        if (typeof opts.onStart === 'function') opts.onStart();
        if (typeof opts.onScreen === 'function') opts.onScreen(state.screen);
      });
    });
    q('[data-nav]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.nav;
        /* «فريقي» في التطبيق القديم = محادثة الفريق والمساعد الذكي، مش لوحة نقاط.
           بنفتح المحادثة نفسها بدل ما نعرض لوحة v6. */
        if (id === 'team' && window.__adamV6Old) { window.__adamV6Old('teamchat'); return; }
        if (typeof opts.onNav === 'function' && opts.onNav(id) === false) return;
        state.nav = id;
        state.screen = NAV_SCREEN[id] || 'home';
        render();
        if (typeof opts.onScreen === 'function') opts.onScreen(state.screen);
      });
    });
  }

  /* أرقام عربية-هندية في كل الشاشات لما اللغة عربي — نظام أرقام واحد */
  var AR_D = ['\u0660','\u0661','\u0662','\u0663','\u0664','\u0665','\u0666','\u0667','\u0668','\u0669'];
  function arabicDigits(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      var t = n.nodeValue;
      if (!/[0-9]/.test(t)) continue;
      n.nodeValue = t.replace(/[0-9]/g, function (d) { return AR_D[+d]; });
    }
  }

  /* ---------------- الواجهة العامة ---------------- */
  var API = {
    mount: function (el, o) {
      host = el; opts = Object.assign({ status: false }, o || {});
      loadCounts();
      loadRecipes();
      loadLibrary();
      if (opts.data) Object.assign(state, opts.data);
      if (opts.data) applyData(opts.data);
      if (opts.screen) state.screen = opts.screen;
      if (opts.nav !== undefined) state.nav = opts.nav;
      if (opts.grid) state.grid = opts.grid;
      render();
      return API;
    },
    setData: function (d) { applyData(d || {}); render(); return API; },
    setGrid: function (n) { state.grid = n === 18 ? 18 : 16; render(); return API; },
    go: function (screen, nav) { state.screen = screen; if (nav) state.nav = nav; render(); return API; },
    get state() { return state; },
    MUSCLES: MUSCLES
  };
  /* ---------------- توحيد الشكل: بيانات adam-progress.js → شكل الشاشات ----------------
     buildV6Data بيرجّع حلقات بمفاتيح بس (key/done/total) وملخص تقدّم،
     فبنجيب الاسم والأيقونة واللون من الافتراضي، وبنحوّل الملخص لأرقام الشاشة. */
  function applyData(d) {
    if (!d || typeof d !== 'object') return;
    var patch = Object.assign({}, d);
    if (Array.isArray(d.rings) && d.rings.length) {
      patch.rings = d.rings.map(function (r) {
        var def = DEFAULTS.rings.filter(function (x) { return x.key === r.key; })[0] || DEFAULTS.rings[0];
        return Object.assign({}, def, r);
      });
    }
    if (patch.name === '') delete patch.name;
    if (d.session) delete d.session.__view;
    if (d.progress && typeof d.progress.sessions === 'number' && !Array.isArray(d.progress.kpis)) {
      var rs = d.progress, ld = String(rs.lastDate || '');
      var dm = /^(\d{4})-(\d{2})-(\d{2})/.exec(ld);
      if (dm) ld = dm[3] + '/' + dm[2];
      var pv = Object.assign({}, DEFAULTS.progress, {
        kpis: [
          { ar: 'التمارين', en: 'Workouts', v: String(rs.sessions), u: 'آخر 7 أيام', uen: 'last 7 days', d: '' },
          { ar: 'آخر حجم', en: 'Last volume', v: rs.lastVolume ? String(Math.round(rs.lastVolume)) : '—', u: 'كجم', uen: 'kg', d: '' },
          { ar: 'آخر تمرين', en: 'Last session', v: ld || '—', u: '', uen: '', d: '' }
        ],
        chart: null, muscles: [], pr: null
      });
      /* الرسم البياني: حجم كل يوم من آخر ٧ أيام — من progress.week اللي بيحسبه buildV6Data */
      if (Array.isArray(rs.week) && rs.week.length) {
        var wl = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
        var today = String(rs.week[rs.week.length - 1].date || '');
        var bars = rs.week.map(function (w) {
          var dt = new Date(String(w.date) + 'T12:00:00');
          return {
            l: isNaN(dt.getTime()) ? '' : wl[dt.getDay()],
            v: Number(w.vol) || 0,
            now: String(w.date) === today
          };
        });
        if (bars.some(function (b) { return b.v > 0; })) {
          pv.chart = { title: 'حجم الشغل', titleEn: 'Work volume', unit: 'كجم', unitEn: 'kg', bars: bars };
        }
      }
      /* توزيع العضلات: من نفس التمارين المسجلة (progress.libs) + كتالوج المكتبة */
      if (Array.isArray(rs.libs) && rs.libs.length) {
        var byM = {}, tot = 0;
        rs.libs.forEach(function (x) {
          var it = libItem(x.lib);
          var k = (it && it.muscleKey) || '';
          var v = Number(x.vol) || 0;
          if (!k || !v) return;
          byM[k] = (byM[k] || 0) + v; tot += v;
        });
        var arr = Object.keys(byM).map(function (k) {
          return { ar: muscleLabel(k), v: Math.round((byM[k] / (tot || 1)) * 100) };
        }).sort(function (a, b) { return b.v - a.v; }).slice(0, 5);
        if (arr.length) pv.muscles = arr;
      }
      patch.progress = pv;
    }
    Object.assign(state, patch);
  }

  window.AdamV6 = API;
})();
