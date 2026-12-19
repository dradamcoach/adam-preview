/* ============================================================
   ADAM+ v6 — شاشات العميل بالشكل الجديد (موك أب 6 ديسمبر 2026)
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
    chevR: '<path d="M9.5 5 16.5 12l-7 7"/>',
    star: '<path d="M12 3.6l2.6 5.3 5.8.9-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.9z"/>',
    pin: '<path d="M12 21s6.4-6 6.4-10.4A6.4 6.4 0 0 0 5.6 10.6C5.6 15 12 21 12 21z"/><circle cx="12" cy="10.4" r="2.4"/>'
  };
  function ico(n, cls) { return '<svg class="v6-ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }

  /* ---------------- العضلات (16) ----------------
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
    { id: 'general', g: 'general', ar: 'لياقة عامة', img: 'assets/v6/sp/general.jpg' },
    { id: 'running', g: 'endurance', ar: 'جري', img: 'assets/v6/sp/running.jpg' },
    { id: 'trail_running', g: 'endurance', ar: 'جري الطرق الوعرة', img: 'assets/v6/sp/trail_running.jpg' },
    { id: 'marathon', g: 'endurance', ar: 'ماراثون', img: 'assets/v6/sp/marathon.jpg' },
    { id: 'cycling', g: 'endurance', ar: 'دراجات', img: 'assets/v6/sp/cycling.jpg' },
    { id: 'triathlon', g: 'endurance', ar: 'ترايثلون', img: 'assets/v6/sp/triathlon.jpg' },
    { id: 'rowing', g: 'endurance', ar: 'تجديف', img: 'assets/v6/sp/rowing.jpg' },
    { id: 'walking', g: 'endurance', ar: 'مشي', img: 'assets/v6/sp/walking.jpg' },
    { id: 'swimming', g: 'water', ar: 'سباحة', img: 'assets/v6/sp/swimming.jpg' },
    { id: 'water_polo', g: 'water', ar: 'كرة ماء', img: 'assets/v6/sp/water_polo.jpg' },
    { id: 'diving', g: 'water', ar: 'غطس', img: 'assets/v6/sp/diving.jpg' },
    { id: 'surfing', g: 'water', ar: 'ركوب الأمواج', img: 'assets/v6/sp/surfing.jpg' },
    { id: 'football', g: 'team', ar: 'كرة قدم', img: 'assets/v6/sp/football.jpg' },
    { id: 'basketball', g: 'team', ar: 'كرة سلة', img: 'assets/v6/sp/basketball.jpg' },
    { id: 'handball', g: 'team', ar: 'كرة يد', img: 'assets/v6/sp/handball.jpg' },
    { id: 'volleyball', g: 'team', ar: 'كرة طائرة', img: 'assets/v6/sp/volleyball.jpg' },
    { id: 'rugby', g: 'team', ar: 'رجبي', img: 'assets/v6/sp/rugby.jpg' },
    { id: 'baseball', g: 'team', ar: 'بيسبول', img: 'assets/v6/sp/baseball.jpg' },
    { id: 'hockey', g: 'team', ar: 'هوكي', img: 'assets/v6/sp/hockey.jpg' },
    { id: 'futsal', g: 'team', ar: 'خماسي', img: 'assets/v6/sp/futsal.jpg' },
    { id: 'tennis', g: 'racket', ar: 'تنس', img: 'assets/v6/sp/tennis.jpg' },
    { id: 'table_tennis', g: 'racket', ar: 'تنس طاولة', img: 'assets/v6/sp/table_tennis.jpg' },
    { id: 'squash', g: 'racket', ar: 'اسكواش', img: 'assets/v6/sp/squash.jpg' },
    { id: 'badminton', g: 'racket', ar: 'ريشة طائرة', img: 'assets/v6/sp/badminton.jpg' },
    { id: 'padel', g: 'racket', ar: 'بادل', img: 'assets/v6/sp/padel.jpg' },
    { id: 'boxing', g: 'combat', ar: 'ملاكمة', img: 'assets/v6/sp/boxing.jpg' },
    { id: 'kickboxing', g: 'combat', ar: 'كيك بوكسينج', img: 'assets/v6/sp/kickboxing.jpg' },
    { id: 'mma', g: 'combat', ar: 'فنون قتالية مختلطة', img: 'assets/v6/sp/mma.jpg' },
    { id: 'judo', g: 'combat', ar: 'جودو', img: 'assets/v6/sp/judo.jpg' },
    { id: 'karate', g: 'combat', ar: 'كاراتيه', img: 'assets/v6/sp/karate.jpg' },
    { id: 'taekwondo', g: 'combat', ar: 'تايكوندو', img: 'assets/v6/sp/taekwondo.jpg' },
    { id: 'wrestling', g: 'combat', ar: 'مصارعة', img: 'assets/v6/sp/wrestling.jpg' },
    { id: 'fencing', g: 'combat', ar: 'مبارزة', img: 'assets/v6/sp/fencing.jpg' },
    { id: 'bodybuilding', g: 'strength', ar: 'كمال أجسام', img: 'assets/v6/sp/bodybuilding.jpg' },
    { id: 'powerlifting', g: 'strength', ar: 'باورليفتنج', img: 'assets/v6/sp/powerlifting.jpg' },
    { id: 'weightlifting', g: 'strength', ar: 'رفع أثقال أولمبي', img: 'assets/v6/sp/weightlifting.jpg' },
    { id: 'crossfit', g: 'strength', ar: 'كروسفت', img: 'assets/v6/sp/crossfit.jpg' },
    { id: 'hyrox', g: 'strength', ar: 'هايروكس', img: 'assets/v6/sp/hyrox.jpg' },
    { id: 'strongman', g: 'strength', ar: 'سترونجمان', img: 'assets/v6/sp/strongman.jpg' },
    { id: 'calisthenics', g: 'strength', ar: 'كاليسثينكس', img: 'assets/v6/sp/calisthenics.jpg' },
    { id: 'sprint', g: 'athletics', ar: 'عدو سريع', img: 'assets/v6/sp/sprint.jpg' },
    { id: 'middle_dist', g: 'athletics', ar: 'مسافات متوسطة', img: 'assets/v6/sp/middle_dist.jpg' },
    { id: 'long_jump', g: 'athletics', ar: 'وثب طويل', img: 'assets/v6/sp/long_jump.jpg' },
    { id: 'high_jump', g: 'athletics', ar: 'وثب عالي', img: 'assets/v6/sp/high_jump.jpg' },
    { id: 'shot_put', g: 'athletics', ar: 'دفع الجلة', img: 'assets/v6/sp/shot_put.jpg' },
    { id: 'javelin', g: 'athletics', ar: 'رمي الرمح', img: 'assets/v6/sp/javelin.jpg' },
    { id: 'hurdles', g: 'athletics', ar: 'حواجز', img: 'assets/v6/sp/hurdles.jpg' },
    { id: 'gymnastics', g: 'gymnastic', ar: 'جمباز', img: 'assets/v6/sp/gymnastics.jpg' },
    { id: 'yoga', g: 'gymnastic', ar: 'يوجا', img: 'assets/v6/sp/yoga.jpg' },
    { id: 'pilates', g: 'gymnastic', ar: 'بيلاتس', img: 'assets/v6/sp/pilates.jpg' },
    { id: 'dance', g: 'gymnastic', ar: 'رقص', img: 'assets/v6/sp/dance.jpg' },
    { id: 'cheerleading', g: 'gymnastic', ar: 'تشجيع استعراضي', img: 'assets/v6/sp/cheerleading.jpg' },
    { id: 'skiing', g: 'winter', ar: 'تزلج على الثلوج', img: 'assets/v6/sp/skiing.jpg' },
    { id: 'ice_skating', g: 'winter', ar: 'تزلج على الجليد', img: 'assets/v6/sp/ice_skating.jpg' },
    { id: 'golf', g: 'other', ar: 'جولف', img: 'assets/v6/sp/golf.jpg' },
    { id: 'climbing', g: 'other', ar: 'تسلق', img: 'assets/v6/sp/climbing.jpg' },
    { id: 'equestrian', g: 'other', ar: 'فروسية', img: 'assets/v6/sp/equestrian.jpg' },
    { id: 'archery', g: 'other', ar: 'رماية بالسهام', img: 'assets/v6/sp/archery.jpg' },
    { id: 'shooting', g: 'other', ar: 'رماية', img: 'assets/v6/sp/shooting.jpg' },
    { id: 'skating', g: 'other', ar: 'تزلج بالعجلات', img: 'assets/v6/sp/skating.jpg' },
    { id: 'parkour', g: 'other', ar: 'باركور', img: 'assets/v6/sp/parkour.jpg' },
    { id: 'kungfu', g: 'combat', ar: 'كونغ فو', img: 'assets/v6/sp/kungfu.jpg' },
    { id: 'muaythai', g: 'combat', ar: 'مواي تاي', img: 'assets/v6/sp/muaythai.jpg' },
    { id: 'bjj', g: 'combat', ar: 'جوجيتسو برازيلي', img: 'assets/v6/sp/bjj.jpg' },
    { id: 'wushu', g: 'combat', ar: 'ووشو', img: 'assets/v6/sp/wushu.jpg' },
    { id: 'beach_volley', g: 'team', ar: 'كرة طائرة شاطئية', img: 'assets/v6/sp/beach_volley.jpg' },
    { id: 'cricket', g: 'team', ar: 'كريكيت', img: 'assets/v6/sp/cricket.jpg' },
    { id: 'kitesurf', g: 'water', ar: 'كايت سيرف', img: 'assets/v6/sp/kitesurf.jpg' },
    { id: 'freediving', g: 'water', ar: 'غطس حر', img: 'assets/v6/sp/freediving.jpg' },
    { id: 'snooker', g: 'other', ar: 'سنوكر وبلياردو', img: 'assets/v6/sp/snooker.jpg' },
    { id: 'bowling', g: 'other', ar: 'بولينج', img: 'assets/v6/sp/bowling.jpg' },
    { id: 'para_sports', g: 'para', ar: 'رياضات ذوي الهمم', img: 'assets/v6/sp/para_sports.jpg' },
    { id: 'kids_sports', g: 'para', ar: 'رياضات الأطفال', img: 'assets/v6/sp/kids_sports.jpg' },
    { id: 'other_sport', g: 'other', ar: 'رياضة أخرى', img: 'assets/v6/sp/other_sport.jpg' }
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
    { id: 'wall-ball', ar: 'وول بول', img: 'assets/v6/eq/medicine-ball.jpg' },
    { id: 'discs', ar: 'أطباق', img: 'assets/v6/eq/plate.jpg' },
    { id: 'rings', ar: 'حلقات', img: '' },
    { id: 'parachute', ar: 'باراشوت', img: '' },
    { id: 'assault-bike', ar: 'أسولت بايك', img: 'assets/v6/eq/bike.jpg' },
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
      { key: 'train', ar: 'مجموعات', en: 'Sets', icon: 'dumbbell', done: 0, total: 0, color: '#3ce884' },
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

    /* ---- الأسئلة (onboarding) — نفس مفاتيح الاستمارة القديمة ---- */
    tabId: '',
    ob: {
      step: 0, name: '', phone: '', gender: '', dobD: '', dobM: '', dobY: '',
      weight: '', height: '', bodyType: '', activity: '',
      goals: [], focus: [], sport: '', trainingDays: '', workNature: '',
      sleepTime: '', wakeTime: '', sleepQuality: '', sleepHours: '', sleepBlocks: '',
      mealsPerDay: '', firstMeal: '', lastMeal: '', foodLikes: '', foodDislikes: '',
      conditions: [], pregnancy: false, pregnancyWeek: '', postpartum: false,
      cycle: false, cycleLast: '', cycleLen: '', healthNote: '',
      painFlag: false, painNote: '', consent: false,
      msg: '', saving: false, done: false
    },
    /* ---- المدربون والأخصائيون ---- */
    coaches: { list: [], specs: {}, sessionTypes: {}, sessionsBySpecialty: {}, loaded: false, loading: false, error: null, q: '', spec: '' },
    coach: { email: '', data: null, loaded: false, loading: false, error: null, booking: { type: '', day: '', month: '', year: '', note: '' }, sending: false, msg: '', sent: false },
    teamPick: { list: [], specs: {}, sessionTypes: {}, team: {}, before: {}, loaded: false, loading: false, error: null, touched: false, saving: false, msg: '', saved: false, confirm: null },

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
      sub: 'روتين 5 دقائق', subEn: '5-minute routine',
      seg: [{ id: 'after', ar: 'بعد التمرين', en: 'After' }, { id: 'before', ar: 'قبل التمرين', en: 'Before' }],
      active: 'after',
      hero: { title: 'روتين بعد التمرين', titleEn: 'After-workout routine', line: '7 حركات · 5 دقائق · من غير أدوات', lineEn: '7 moves · 5 min · no equipment', min: 5 },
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
  var NAV_SCREEN = { today: 'home', train: 'muscle2', progress: 'progress2', food: 'nutrition', team: 'soc-team' };

  /* شاشة مسجّلة في سجل الشاشات الخارجية؟ التنقل وقتها لازم يعدي على الراوتر
     اللي بيرسمها، مش على الشاشة الداخلية القديمة. */
  function extScreen(id) {
    var REG = window.ADAMV6_SCREENS || {};
    return !!(id && REG[id] && window.AdamV6 && typeof window.AdamV6.go === 'function');
  }
  /* أسماء قديمة لسه اللينكات بتنادي بيها → الشاشة المسجّلة الجديدة */
  var EXT_ALIAS = { muscle: 'muscle2', progress: 'progress2', food: 'nutrition',
    complete: 'done', team: 'soc-team' };
  function goExt(id, nav) {
    if (!id) return false;
    var t = extScreen(id) ? id : (EXT_ALIAS[id] && extScreen(EXT_ALIAS[id]) ? EXT_ALIAS[id] : '');
    if (!t) return false;
    try { window.AdamV6.go(t, nav); return true; } catch (e) { return false; }
  }

  var state = JSON.parse(JSON.stringify(DEFAULTS));

  /* أي صورة تمرين بتفشل في التحميل (ملف ناقص) بتتحول placeholder بنفس المقاس
     بدل ما تفضل مربع مكسور. مفيش صورة من غير بديل. */
  document.addEventListener('error', function (e) {
    var im = e.target;
    if (!im || im.tagName !== 'IMG') return;
    var hero = im.closest && im.closest('.v6-hero');
    if (hero) {
      var ph = document.createElement('span');
      ph.className = 'v6-hero-ph';
      ph.setAttribute('aria-hidden', 'true');
      ph.innerHTML = ico('dumbbell');
      im.replaceWith(ph);
      return;
    }
    if (im.classList && im.classList.contains('v6-thumb')) {
      var t = document.createElement('span');
      t.className = 'v6-thumb v6-thumb-ph';
      t.setAttribute('aria-hidden', 'true');
      t.innerHTML = ico('dumbbell');
      im.replaceWith(t);
    }
  }, true);
  var host = null;          // العنصر اللي بنرسم جواه
  var opts = { status: false };

  function L(ar, en) { return state.lang === 'en' ? en : ar; }
  function pct(a, b) { return b ? Math.max(0, Math.min(100, (a / b) * 100)) : 0; }

  /* ---------------- سجلّ الشاشات (ADAMV6_SCREENS) ----------------
     أي شاشة جديدة بتتسجل هنا بدل ما حد يلمس دالة الرسم. العقد:
       window.ADAMV6_SCREENS['plan'] = {
         nav: 'today',            // تبويب الشريط السفلي اللي ينوّر (اختياري)
         cta: true,               // لو الشاشة فيها زر ثابت تحت (اختياري)
         ar: 'خطتك', en: 'Plan',  // الاسم (اختياري، للفهرس)
         render: function (ctx) { return '<div>…</div>'; },
         onMount: function (root, ctx) {}
       };
     ctx = { data, state, L, ico, go(screen, nav), refresh() } — data هو
     نفس كائن الحالة اللي الشاشات الداخلية بتقرا منه.
     الشاشة المسجّلة بتترسم بس لو اسمها مش من الشاشات المعروفة فوق. */
  function extScreens() {
    var r = window.ADAMV6_SCREENS;
    return (r && typeof r === 'object') ? r : {};
  }
  function extDef(id) {
    var d = extScreens()[id];
    return (d && typeof d.render === 'function') ? d : null;
  }
  function screenCtx() {
    return {
      data: state,
      state: state,
      L: L,
      ico: ico,
      go: function (screen, nav) { state.screen = screen; if (nav) state.nav = nav; render(); return API; },
      refresh: function () { render(); }
    };
  }

  /* ---------------- هيكل التطبيق ---------------- */
  function statusBar() {
    if (!opts.status) return '';
    return '<div class="v6-status"><span>9:41</span><span class="v6-sig">' +
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 17h3v4H2zM7.5 13h3v8h-3zM13 9h3v12h-3zM18.5 5h3v16h-3z"/></svg>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="7.5" width="17" height="9" rx="2.4"/><rect x="4" y="9.5" width="12.5" height="5" rx="1.2" fill="currentColor" stroke="none"/><path d="M21 10.5v3"/></svg>' +
      '</span></div>';
  }

  function navBar(active) {
    /* active === '' يعني شاشة مش تبويب: مفيش تبويب مضيء */
    var act = (active === undefined) ? state.nav : active;
    var items = NAV.map(function (n) {
      var on = act === n.id;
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

  /* جمع عربي بسيط: 1 · 2 · 3-10 · 11+ */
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
        '<div class="v6-card-h"><b>' + L('لا توجد بيانات بعد', 'No data yet') + '</b></div>' +
        '<p class="v6-hint">' + L('اختر عضلاتك وأدواتك وهدفك، وعند بدء أول تمرين أو تسجيل أول وجبة ستجد أرقامك هنا.',
          'Pick your muscles, equipment and goal. Once you start training or log food, your numbers show up here.') + '</p>' +
        '<button type="button" class="v6-btn block" data-go="muscle2">' + L('اختر عضلاتك', 'Pick your muscles') + ico('chevR') + '</button></section>';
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
        '<p class="v6-hint">' + L('اضغط على الكوباية التي شربتها', 'Tap the cup you just drank') + '</p></section>';
    }
    if (hasDays) {
      out += '<section class="v6-card"><div class="v6-card-h"><b>' + ico('calendar') + ' ' + L('كام يوم تمرن؟', 'How many days do you train?') + '</b>' +
        '<span class="v6-metric">' + L(arDays(days.target) + ' في الأسبوع', arDays(days.target) + ' a week') + '</span></div>' +
        '<div class="v6-days">' + daysHtml() + '</div>' +
        '<p class="v6-hint">' + L('اضغط على عدد الأيام المناسب لك (تفضيل، وليس سجلًا)', 'Tap the number of days that suits you (a preference, not a log)') + '</p></section>';
    }
    if (hasWorkout) {
      var wImg = t.img || sessionImg();
      out += '<section class="v6-card v6-today">' +
        '<button type="button" class="v6-btn-go" data-start="1">' + L('ابدأ', 'Start') + ico('play') + '</button>' +
        (wImg ? '<img class="v6-thumb" src="' + wImg + '" alt="">'
          : '<span class="v6-thumb v6-thumb-ph" aria-hidden="true">' + ico('dumbbell') + '</span>') +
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
        '<div class="v6-hl"><small>' + L('اضغط على ما يناسبك', 'Tap what fits you') + '</small>' +
        '<h1>' + L('اختر العضلة', 'Pick the muscle') + '</h1></div>' +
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
      '<button type="button" class="v6-back" data-back="1">' + ico('chevR') + '</button></div>' +
      steps(what === L('الرياضة', 'Sport') ? 'sport' : 'tools') +
      '<div class="v6-soon"><b>' + L('هذه الشاشة في الدور القادم', 'This screen is next in line') + '</b>' +
      '<span>' + L('بنبنيها بنفس الشكل بعد ما تشوف العضلة والرئيسية.', 'We build it in the same style once you have seen the home and muscle screens.') + '</span></div>';
  }

  /* ---------------- اختيار الرياضة / الأدوات ----------------
     الرياضة بتتعرض مجمّعة بفئات زي كتالوج sports.js نفسه (SPORT_GROUPS)،
     بترتيب آدم: أثقال وقوة، ألعاب قوى، تحمّل وجري، مائية، قتالية، مضرب،
     جماعية، جمباز ومرونة، شتوية، أخرى، ثم رياضات ذوي الهمم والأطفال.
     أي رياضة مش مربوطة بفئة بتنزل في «رياضات أخرى» — مش بتختفي من الشاشة. */
  var SPORT_CATS = [
    { id: 'general',   ar: 'لياقة عامة',                en: 'General fitness' },
    { id: 'strength',  ar: 'أثقال وقوة',                en: 'Strength & lifting' },
    { id: 'athletics', ar: 'ألعاب قوى',                 en: 'Athletics' },
    { id: 'endurance', ar: 'تحمّل وجري',                en: 'Endurance & running' },
    { id: 'water',     ar: 'رياضات مائية',              en: 'Water sports' },
    { id: 'combat',    ar: 'رياضات قتالية',             en: 'Combat sports' },
    { id: 'racket',    ar: 'رياضات المضرب',             en: 'Racket sports' },
    { id: 'team',      ar: 'رياضات جماعية',             en: 'Team sports' },
    { id: 'gymnastic', ar: 'جمباز ومرونة',              en: 'Gymnastics & flexibility' },
    { id: 'winter',    ar: 'رياضات شتوية',              en: 'Winter sports' },
    { id: 'other',     ar: 'رياضات أخرى',               en: 'Other sports' },
    { id: 'para',      ar: 'رياضات ذوي الهمم والأطفال', en: 'Para & kids sports' }
  ];

  function sportGroups() {
    var by = {};
    SPORT_CATS.forEach(function (c) { by[c.id] = []; });
    SPORTS.forEach(function (s) { (by[s.g] || by.other).push(s); });
    return SPORT_CATS.map(function (c) { return { cat: c, items: by[c.id] }; })
      .filter(function (g) { return g.items.length > 0; });
  }

  function pickTile(t, kind, picked) {
    var on = picked.indexOf(t.id) !== -1;
    return '<button type="button" class="v6-tile' + (on ? ' on' : '') + '" data-' + (kind === 'sport' ? 'sp' : 'eq') + '="' + t.id + '" aria-pressed="' + on + '">' +
      (t.img ? '<img src="' + t.img + '" alt="' + t.ar + '" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '') +
      '<span class="v6-lbl">' + t.ar + '</span>' +
      '<span class="v6-chk">' + ico('check') + '</span></button>';
  }

  function pickedIn(items, picked) {
    return items.filter(function (t) { return picked.indexOf(t.id) !== -1; }).length;
  }

  /* عدد الرياضات بكلام واضح — الرقم لوحده جنب العنوان بيتلخبط مع علامة ترقيم */
  function sportCount(n) {
    if (state.lang === 'en') return n + (n === 1 ? ' sport' : ' sports');
    if (n === 1) return 'رياضة واحدة';
    if (n === 2) return 'رياضتان';
    if (n <= 10) return n + ' رياضات';
    return n + ' رياضة';
  }

  function screenPick(kind) {
    var isSport = kind === 'sport';
    var picked = isSport ? state.sports : state.tools;
    var grid;
    if (isSport) {
      var groups = sportGroups();
      grid = '<div class="v6-jump"><div class="v6-chips v6-chips-cat">' + groups.map(function (g) {
        return '<button type="button" data-cat="' + g.cat.id + '"' + (pickedIn(g.items, picked) ? ' class="on"' : '') + '>' +
          L(g.cat.ar, g.cat.en) + '</button>';
      }).join('') + '</div></div>' +
        groups.map(function (g) {
          var n = pickedIn(g.items, picked);
          return '<section class="v6-cat' + (n ? ' on' : '') + '" id="v6-cat-' + g.cat.id + '">' +
              '<h2>' + L(g.cat.ar, g.cat.en) + '</h2>' +
              '<span class="v6-cat-line"></span></section>' +
            '<div class="v6-grid">' + g.items.map(function (t) { return pickTile(t, kind, picked); }).join('') + '</div>';
        }).join('');
    } else {
      grid = '<div class="v6-grid">' + TOOLS.map(function (t) { return pickTile(t, kind, picked); }).join('') + '</div>';
    }
    var next = isSport ? 'tools' : 'workout';
    return '<div class="v6-head">' +
        '<div class="v6-hl"><small>' + L('اضغط على ما يناسبك', 'Tap what fits you') + '</small>' +
        '<h1>' + (isSport ? L('اختر الرياضة', 'Pick the sport') : L('اختر الأدوات', 'Pick the equipment')) + '</h1></div>' +
        '<span class="v6-count"><b>' + picked.length + '</b> ' + L('مختارة', 'picked') + '</span>' +
      '</div>' +
      steps(kind) +
      '' +
      grid +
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
    var hr = it ? exImg(it) : { src: (gif && !isSvgPath(gif) ? gif : ''), ok: !!(gif && !isSvgPath(gif)) };
    s.heroSrc = hr.src;
    s.heroOk = !!hr.ok;
    s.heroSvg = !!hr.svg;
    s.heroCrop = !!hr.crop;
    s.musclePhoto = photo || '';
    s.demo = hr.ok ? [{ img: hr.src, ar: L('التمرين', 'Exercise'), ex: 1 }] : [];
    s.demoOne = true;
    s.demoNone = !hr.ok;
    s.idx = Number(s.idx) || 0;
    s.total = Number(s.total) || 0;
    /* حجم الشغل = الوزن × التكرار لكل مجموعة، مضروب في 2 لو الرقم المكتوب
       هو وزن الدمبل الواحد (الشغل بيتحسب بالدمبلين). */
    var perHand = /للدمبل الواحد|per dumbbell/i.test(String(s.eqNote || '')) ? 2 : 1;
    s.planVolume = s.sets.reduce(function (sum, x) {
      return sum + ((Number(x.kg) || 0) * (Number(x.reps) || 0));
    }, 0) * perHand;
    /* الرقم اللي في شاشة التمرين = شغل المجموعات اللي خلصت فعلاً،
       مش شغل الخطة كلها. الخطة كلها بتظهر في شاشة الإنهاء. */
    var doneSets = Math.max(0, Math.min(s.sets.length, Number(s.cur) || 0));
    s.loadKg = s.sets.slice(0, doneSets).reduce(function (sum, x) {
      return sum + ((Number(x.kg) || 0) * (Number(x.reps) || 0));
    }, 0) * perHand;
    s.loadNote = L('حمل التمرين', 'Exercise load');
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
        '<div class="v6-card-h"><b>' + (isW ? L('لا يوجد تمرين بعد', 'No workout yet') : L('لا يوجد تمرين مكتمل بعد', 'No completed session yet')) + '</b></div>' +
        '<p class="v6-hint">' + (isW
          ? L('اختر عضلاتك وأدواتك، وعند وصول برنامج من المدرب ستجد تمرين اليوم هنا.',
              'Pick your muscles and equipment. Once your coach sends a plan, today\'s workout shows up here.')
          : L('أول ما تخلص تمرين، هتلاقي هنا وقته وحمله ومجموعاته.', 'Finish a workout and its time, load and sets show up here.')) + '</p>' +
        '<button type="button" class="v6-btn block" data-go="' + (isW ? 'muscle' : 'home') + '">' +
          (isW ? L('اختر عضلاتك', 'Pick your muscles') : L('رجوع للرئيسية', 'Back to home')) + ico('chevR') + '</button>' +
      '</section></div>';
  }

  function screenWorkout() {
    var s = ensureSession();
    if (!s) return emptySession('workout');
    var demo = heroFigure(s, true);
    var chips = s.sets.map(function (x, i) {
      var cls = i < s.cur ? 'done' : (i === s.cur ? 'now' : 'todo');
      var kg = i === s.cur ? s.weight : x.kg;
      var rp = i === s.cur ? s.reps : x.reps;
      return '<button type="button" class="v6-setchip ' + cls + '" data-set="' + i + '">' +
        '<b dir="ltr"><bdi>' + kg + '</bdi><i>×</i><bdi>' + rp + '</bdi></b><span>' + L('المجموعة ' + (i + 1), 'Set ' + (i + 1)) + '</span></button>';
    }).join('');
    var rest = s.restOpts.map(function (r) {
      return '<button type="button" class="' + (r === s.rest ? 'on' : '') + '" data-rest="' + r + '">' +
        ico('clock') + r + '</button>';
    }).join('');
    return '<div class="v6-wh">' +
        '<button type="button" class="v6-fin" data-next="done">' + L('خلّص التمرين', 'Finish') + ico('check') + '</button>' +
        '<div class="v6-wh-t"><small>' + (s.idx && s.total ? L('التمرين ' + s.idx + ' من ' + s.total, 'Exercise ' + s.idx + ' of ' + s.total) : L('تمرين النهاردة', "Today's workout")) + '</small>' +
          '<h1>' + s.name + '</h1></div>' +
        '<button type="button" class="v6-icbtn" data-back="tools" aria-label="' + L('رجوع', 'Back') + '">' + ico('chevR') + '</button>' +
      '</div>' +
      '<div class="v6-wbody">' +
      '<div class="v6-hero-wrap">' + demo + '</div>' +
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
      '<div class="v6-log"><h4>' + L('المجموعات التي أكملتها', 'Sets done') +
        '<em>' + L('من ' + arSets(s.sets.length), 'of ' + arSets(s.sets.length)) + '</em></h4>' +
        (s.cur > 0 ? '<ul>' + s.sets.slice(0, s.cur).map(function (x, i) {
          return '<li><b>' + L('المجموعة ' + (i + 1), 'Set ' + (i + 1)) + '</b>' +
            '<span class="v6-log-k" dir="ltr">' + x.kg + ' ' + L('كجم', 'kg') + ' × ' + x.reps + ' ' + L('مرة', 'reps') + '</span>' +
            ico('check') + '</li>';
        }).join('') + '</ul>'
        : '<p>' + L('لا توجد مجموعة مسجّلة بعد. اضغط «تم المجموعة» بعد أول مجموعة.', 'No sets logged yet.') + '</p>') +
      '</div>' +
      '</div>' +
      '<div class="v6-cta"><div class="v6-cta-row">' +
        '<button type="button" class="v6-btn-next" data-setdone="1">' + L('تم المجموعة', 'Set done') + ico('check') + '</button>' +
        '<button type="button" class="v6-btn-pain" data-pain="1">' + L('ألم؟', 'Pain?') + ico('warn') + '</button>' +
      '</div></div>';
  }

  /* حجم الشغل في شاشة الإنهاء = مجموع (كجم × تكرار) للصفوف المعروضة نفسها.
     القيمة المخزّنة (c.loadKg) fallback بس لو مفيش صفوف خالص. */
  function completeVolume(s, c) {
    if (s && Array.isArray(s.sets) && s.sets.length) {
      var perHand = /للدمبل الواحد|per dumbbell/i.test(String(s.eqNote || '')) ? 2 : 1;
      return s.sets.reduce(function (sum, x) {
        return sum + ((Number(x.kg) || 0) * (Number(x.reps) || 0));
      }, 0) * perHand;
    }
    var stored = c && c.loadKg;
    return stored == null || stored === '' ? 0 : Number(stored);
  }

  function screenComplete() {
    var s = ensureSession();
    var c = state.complete || {};
    if (!s || !Number(c.sets)) return emptySession('complete');
    var demo = heroFigure(s, false);
    var chips = s.sets.map(function (x, i) {
      return '<button type="button" class="v6-setchip done" data-set="' + i + '">' +
        '<b dir="ltr"><bdi>' + x.kg + '</bdi><i>×</i><bdi>' + x.reps + '</bdi></b><span>' + L('المجموعة ' + (i + 1), 'Set ' + (i + 1)) + '</span></button>';
    }).join('');
    var last = s.idx && s.total && s.idx >= s.total;
    return '<div class="v6-cmp-body">' +
      '<div class="v6-cmp-h"><div>' +
        '<small>' + (s.idx && s.total ? L('التمرين ' + s.idx + ' من ' + s.total, 'Exercise ' + s.idx + ' of ' + s.total) : L('آخر جلسة', 'Last session')) + '</small>' +
        '<h1>' + ico('check') + L('خلّصت التمرين', 'Exercise complete') + '</h1></div>' +
        '</div>' +
      '<div class="v6-hero-wrap">' + demo + '</div>' +
      '<div class="v6-wstats3">' +
        '<div><span>' + L('الوقت', 'Time') + '</span><b>' + (c.elapsed || c.duration || s.elapsed || '—') + '</b></div>' +
        '<div><span>' + L('حجم الشغل (كجم)', 'Work volume (kg)') + '</span><b>' + completeVolume(s, c) + '</b></div>' +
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
    var head = '<div class="v6-head"><div class="v6-hl"><small class="v6-n13">' + L(p.sub, p.subEn) + '</small>' +
      '<h1>' + L('تقدّمي', 'Progress') + '</h1></div></div>';
    if (!p.kpis.length) {
      return head + '<div class="v6-seg">' + seg + '</div>' +
        '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' + L('لا توجد بيانات بعد', 'No data yet') + '</b></div>' +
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
        return '<div class="v6-prow"><div class="v6-prow-h"><span>' + m.ar + '</span><b dir="ltr" style="unicode-bidi:isolate">' + m.v + '%</b></div>' +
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
        '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' + L('لا توجد بيانات بعد', 'No data yet') + '</b></div>' +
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
        return '<button type="button" class="v6-empty v6-empty-row" data-meal="' + m.id + '" disabled title="' + L('تسجيل الوجبات لسه مش مفعّل', 'Meal logging is not available yet') + '">' +
          '<span>' + ico('apple') + '<b>' + L(m.ar, m.en) + '</b></span>' +
          '<span class="v6-add">' + L('قريبًا', 'Soon') + '</span></button>';
      }
      return '<button type="button" class="v6-row" data-meal="' + m.id + '" disabled title="' + L('تفاصيل الوجبة لسه مش مفعّلة', 'Meal details are not available yet') + '">' +
        '<span class="v6-av">' + m.n + '</span>' +
        '<span class="v6-rt"><b>' + L(m.ar, m.en) + '</b><small>' + m.items + '</small></span>' +
        '<span class="v6-rv">' + m.kcal + '<i style="font-style:normal;font-size:13px;color:#8fa8b6">' + L(' كال', ' kcal') + '</i></span></button>';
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
        '<button type="button" class="v6-btn sm" disabled title="' + L('إضافة صنف لسه مش مفعّلة', 'Adding food is not available yet') + '">' + L('أضف صنف (لسه مش مفعّل)', 'Add food (not yet)') + '</button></div>' +
      '<div class="v6-list">' + meals + '</div>' +
      '<div class="v6-split" style="margin-top:12px">' +
        '<button type="button" class="v6-btn" disabled title="' + L('تصوير الأكل لسه مش مفعّل', 'Photo logging is not available yet') + '">' + ico('play') + L('صوّر الأكل (لسه مش مفعّل)', 'Photo (not yet)') + '</button>' +
        '<button type="button" class="v6-btn" data-go="recipes">' + ico('apple') + L('الوصفات', 'Recipes') + '</button></div>';
  }

  /* ---------------- شاشة فريقي ---------------- */
  function screenTeam() {
    var t = Object.assign({}, DEFAULTS.team, state.team || {});
    var head = '<div class="v6-head"><div class="v6-hl"><small>' + L(t.week || '', t.weekEn || '') + '</small>' +
      '<h1>' + L('فريقي', 'My team') + '</h1></div>' +
      (t.members ? '<span class="v6-count">' + L('مركز ' + t.rank + ' من ' + t.of, '#' + t.rank + ' of ' + t.of) + '</span>' : '') + '</div>';
    /* أبواب شاشات المتابعة (تسجيلات الحضور والقياسات) — الشاشات مسجّلة،
       ومحدش كان بيوصلها. */
    var extra = '<div class="v6-sec"><h2>' + L('المتابعة', 'Tracking') + '</h2></div>' +
      '<div class="v6-list">' +
      '<button type="button" class="v6-row" data-go="checkins"><span class="v6-rt"><b>' + L('تسجيلات الحضور', 'Check-ins') + '</b></span><span class="v6-rv">' + ico('chevR') + '</span></button>' +
      '<button type="button" class="v6-row" data-go="measure"><span class="v6-rt"><b>' + L('القياسات', 'Measurements') + '</b></span><span class="v6-rv">' + ico('chevR') + '</span></button>' +
      '</div>';
    if (!t.members) {
      return head + '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' + L('لا يوجد فريق بعد', 'No team yet') + '</b></div>' +
        '<p class="v6-hint">' + L('لما تنضم لفريق، هتلاقي هنا ترتيب الأسبوع وتحدي الفريق ونقاطك.',
          'Once you join a team, the weekly board, team challenge and your points show up here.') + '</p></section>' + extra;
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
    return out + extra;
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
      ['الأجهزة والساعة', 'Devices and watch', 'devices', 'go'],
      ['تسجيلات الحضور', 'Check-ins', 'checkins', 'go'],
      ['القياسات', 'Measurements', 'measure', 'go'],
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
      var attr = (r[3] === 'go') ? 'data-go="' + r[2] + '"' : 'data-old="' + r[2] + '"';
      return '<button type="button" class="v6-row" ' + attr + '>' +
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
  /* ---------------- صورة التمرين: resolver واحد لكل الشاشات ----------------
     الترتيب: adam-media WebP (صورة حقيقية) → imgPath من الكتالوج.
     أي .svg مرفوض (بيطلع مستطيل أبيض على الغامق) → placeholder.
     المسارات الميتة (adam-media-missing) بتتخطى. */
  var IMG = { gm: {}, am: {}, dead: {} };

  function isSvgPath(p) { return /\.svg($|\?)/i.test(String(p || '')); }

  function exImg(ex) {
    if (!ex) return { src: '', ok: false, svg: false };
    var id = String(ex.id || ex.libId || '');
    var en = ex.en || ex.name || '';
    var st = String(ex.img || '');
    var src = '';
    if (id && IMG.am[id] && !IMG.dead[id] && !IMG.dead['media-adam/' + IMG.am[id]]) src = 'media-adam/' + IMG.am[id];
    if (!src) src = IMG.gm[v6Norm(en)] || '';
    if (!src) {
      var ip = String(ex.imgPath || '');
      if (ip && st !== 'broken' && st !== 'none') src = ip;
    }
    if (!src && /^(assets|media-adam|library|media)\//.test(st) && st !== 'broken' && st !== 'none') src = st;
    if (src && IMG.dead[src]) src = '';
    return { src: src, ok: !!src, svg: isSvgPath(src), crop: /^media-adam\//.test(src) && !isSvgPath(src) };
  }
  window.ADAM_EX_IMG = exImg;

  /* صورة بطل 3/2 بعرض الشاشة، وبنفس المقاس placeholder لو مفيش صورة. */
  function heroFigure(s, withCap) {
    var inner = s && s.heroOk
      ? '<img class="' + (s.heroSvg ? 'ex-svg' : (s.heroCrop ? 'ex-crop' : '')) + '" src="' + h(s.heroSrc) + '" alt="">'
      : '<span class="v6-hero-ph" aria-hidden="true">' + ico('dumbbell') + '</span>';
    return '<figure class="v6-hero">' + inner +
      (s && s.muscle ? '<span class="v6-mu">' + h(s.muscle) + '</span>' : '') +
      (withCap && s && s.name ? '<figcaption class="v6-exname">' + h(s.name) + '</figcaption>' : '') +
      '</figure>';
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
      fetch('library/adam-media.js', { cache: 'no-store' }).then(function (r) { return r.text(); }),
      fetch('library/adam-media-missing.js', { cache: 'no-store' }).then(function (r) { return r.text(); }).catch(function () { return ''; })
    ]).then(function (t) {
      var arr = null;
      try { arr = JSON.parse(t[0].slice(t[0].indexOf('['), t[0].lastIndexOf(']') + 1)); } catch (e) { return; }
      if (!arr || !arr.length) return;
      var gm = IMG.gm, am = IMG.am, m, re = /"([^"]+)"\s*:\s*"([^"]+)"/g;
      while ((m = re.exec(t[1]))) gm[m[1]] = m[2];
      re.lastIndex = 0;
      while ((m = re.exec(t[2]))) am[m[1]] = m[2];
      /* مسارات ميتة: adam-media.js بيشاور على ملفات مش موجودة في الريبو —
         بنتخطاها بدل ما تطلع صورة مكسورة، وننزل للرسمة/الصورة اللي بعدها. */
      var dead = IMG.dead;
      (String(t[3] || '').match(/"[^"]+"/g) || []).forEach(function (q) { dead[q.slice(1, -1)] = 1; });
      var built = arr.map(function (e) {
        var pm = (e.pm && e.pm[0]) || '';
        var key = String(pm).toLowerCase().replace(/[^a-z]/g, '');
        /* نفس ترتيب libMediaUrl: GIF_MAP بالاسم → ADAM_MEDIA بالـid → SVG */
        var p = e.imgPath || '';
        /* مسار الملف بيتستخدم لو التمرين مش موسوم broken/none (يعني المفروض الملف موجود) */
        var hasFile = p && e.img !== 'broken' && e.img !== 'none';
        var img = exImg({ id: e.id, en: e.en, imgPath: e.imgPath, img: e.img }).src;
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
    return '<div class="v6-head"><div class="v6-hl"><small class="v6-n13">' + sub + '</small><h1>' + title + '</h1></div>' +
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
      return '<button type="button" class="v6-row" data-ex="1" disabled title="' + L('تفاصيل التمرين لسه مش مفعّلة', 'Exercise details are not available yet') + '">' +
        (function () {
          var r = exImg(x);
          if (r.ok) return '<img class="v6-thumb' + (r.svg ? ' ex-svg' : (r.crop ? ' ex-crop' : '')) + '" loading="lazy" src="' + h(r.src) + '" alt="">';
          if (x.photo) return '<img class="v6-thumb" loading="lazy" data-letter="' + x.letter + '" src="' + x.photo + '" alt="">';
          return '<span class="v6-thumb v6-thumb-ph" aria-hidden="true">' + x.letter + '</span>';
        })() +
        '<span class="v6-rt"><b>' + L(x.ar, x.en) + '</b><small>' + x.muscle + (x.eq ? ' · ' + x.eq : '') + '</small></span>' +
        '<span class="v6-rv"><span class="v6-tag v6-n13">' + L('قريبًا', 'Soon') + '</span></span></button>';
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
      return '<button type="button" class="v6-rc" data-rc="' + x.id + '" disabled title="' + L('تفاصيل الوصفة لسه مش مفعّلة', 'Recipe details are not available yet') + '">' +
        '<img src="' + x.img + '" alt="">' +
        '<span class="v6-rcb"><b>' + L(x.ar, x.en) + '</b>' +
        '<small class="v6-n13">' + ico('clock') + x.min + L(' دقيقة', ' min') + '</small>' +
        '<small class="v6-n13">' + L('قريبًا', 'Soon') + '</small></span></button>';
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
      return '<button type="button" class="v6-row" data-st="1" disabled title="' + L('تفاصيل الحركة لسه مش مفعّلة', 'Move details are not available yet') + '">' +
        '<span class="v6-av">' + ico('play') + '</span>' +
        '<span class="v6-rt"><b>' + L(x.ar, x.en) + '</b>' +
        '<small class="v6-n13">' + x.sec + L(' ثانية', ' sec') + (x.side ? L(' · لكل ناحية', ' · each side') : '') + '</small></span>' +
        '<span class="v6-rv"><span class="v6-tag v6-n13">' + L('قريبًا', 'Soon') + '</span></span></button>';
    }).join('');
    return headBack(L('إطالة', 'Stretch'), L(t.sub, t.subEn), '') +
      '<div class="v6-seg">' + seg + '</div>' +
      '<section class="v6-card v6-hero-txt"><div class="v6-hero-b">' +
        '<div class="v6-hero-t"><b>' + L(t.hero.title, t.hero.titleEn) + '</b>' +
        '<span class="v6-tag v6-n13">' + t.hero.min + L(' دقائق', ' min') + '</span></div>' +
        '<p class="v6-n13">' + L(t.hero.line, t.hero.lineEn) + '</p>' +
        '<button type="button" class="v6-btn block" style="margin-top:0" disabled title="' + L('بدء روتين الإطالة لسه مش مفعّل', 'Starting the stretch routine is not available yet') + '">' + ico('play') + L('ابدأ الروتين (لسه مش مفعّل)', 'Start routine (not yet)') + '</button>' +
      '</div></section>' +
      '<div class="v6-sec"><h2>' + L('الحركات', 'Moves') + '</h2><span class="v6-tag">' + L(t.items.length + ' حركات', t.items.length + ' moves') + '</span></div>' +
      '<div class="v6-list">' + rows + '</div>';
  }

  /* ============================================================
     الأسئلة (onboarding) · المدربون والأخصائيون
     ------------------------------------------------------------
     الشاشتين دول مسجّلين في window.ADAMV6_SCREENS تحت. البيانات كلها
     من جسر adam-v6-data.js (Firestore) — مفيش رقم مكتوب في الملف.
     مفاتيح الحفظ في الأسئلة هي نفس مفاتيح الاستمارة القديمة في app.js
     بالحرف، عشان بيانات العميل ما تتفرقش بين الشاشتين.
     شاشة «اختار فريقك» القديمة (team-screen) شاشة مستقلة، مش جزء من
     قايمة المتخصصين دي.
     ============================================================ */

  function h(s) {
    return latDigits(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* مفاتيح الاستمارة القديمة — app.js: GENDER_KEYS, BODY_TYPES,
     ACTIVITY_LEVELS, GOAL_KEYS, FOCUS_KEYS, WORK_NATURE_KEYS,
     TRAINING_DAYS_KEYS, MEALS_PER_DAY_KEYS, SLEEP_*_KEYS, HEALTH_CONDITIONS */
  var OB_GENDER = [['male', 'ذكر'], ['female', 'أنثى']];
  /* صورة حقيقية لكل هدف — WebP متحرك من media-adam أو gifs، مش أيقونة خط */
  var GOAL_IMG = {
    lose_weight: 'media-adam/CARDIO-1040.webp',
    build_muscle: 'media-adam/LEGS-0272.webp',
    general_fitness: 'media-adam/CARDIO-0998.webp',
    performance: 'media-adam/LEGS-0218.webp',
    rehab_recovery: 'gifs/butterfly-stretch.webp'
  };

  var OB_BODY = [['ecto', 'نحيف'], ['meso', 'متوسط'], ['endo', 'ممتلئ']];
  var OB_ACTIVITY = [['sedentary', 'قليل الحركة'], ['light', 'نشاط خفيف'], ['moderate', 'نشاط متوسط'], ['active', 'نشاط عالٍ'], ['very_active', 'نشاط عالٍ جدًا']];
  var OB_GOALS = [['lose_weight', 'خسارة وزن'], ['build_muscle', 'بناء عضل'], ['general_fitness', 'لياقة عامة'], ['performance', 'أداء رياضي'], ['rehab_recovery', 'تأهيل وتعافٍ']];
  var OB_FOCUS = [['training', 'التدريب'], ['nutrition', 'التغذية'], ['rehab', 'التأهيل'], ['medical', 'المتابعة الطبية']];
  var OB_WORK = [['desk', 'مكتبي'], ['physical', 'مجهود بدني'], ['shift', 'ورديات'], ['student', 'طالب'], ['other', 'أخرى']];
  var OB_DAYS = [['1', 'يوم'], ['2', 'يومان'], ['3', '3 أيام'], ['4', '4 أيام'], ['5', '5 أيام'], ['6', '6 أيام'], ['7', 'كل يوم']];
  var OB_MEALS = [['1', 'وجبة'], ['2', 'وجبتان'], ['3', '3 وجبات'], ['4', '4 وجبات'], ['5', '5 وجبات'], ['6', '6 وجبات']];
  var OB_SLEEPQ = [['solid', 'متصل'], ['broken', 'متقطع'], ['short', 'قصير'], ['shifts', 'يتغيّر مع الشغل']];
  var OB_SLEEPH = [['lt5', 'أقل من 5'], ['5_6', '5 إلى 6'], ['6_7', '6 إلى 7'], ['7_8', '7 إلى 8'], ['8_9', '8 إلى 9'], ['gt9', 'أكثر من 9']];
  var OB_SLEEPB = [['1', 'مرة واحدة'], ['2', 'مرتين'], ['3plus', '3 مرات أو أكثر']];
  var OB_CONDITIONS = [
    ['diabetes_t1', 'سكري نوع 1'], ['diabetes_t2', 'سكري نوع 2'], ['hypertension', 'ضغط مرتفع'],
    ['heart', 'مشكلة في القلب'], ['asthma', 'ربو'], ['pcos', 'تكيس المبايض'],
    ['thyroid', 'الغدة الدرقية'], ['kidney', 'مشكلة في الكلى'], ['liver', 'كبد دهني'],
    ['disc', 'انزلاق غضروفي'], ['arthritis', 'خشونة مفاصل'], ['osteoporosis', 'هشاشة عظام'],
    ['anemia', 'أنيميا'], ['ibs', 'قولون عصبي'], ['gout', 'نقرس'], ['epilepsy', 'صرع']
  ];
  var OB_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  /* تدفق أول مرة: 5 أسئلة → اختيار الفريق → برنامجك جاهز = 7 خطوات */
  var OB_STEPS = ['هدفي', 'مستواي', 'أيام الأسبوع', 'الأدوات المتاحة', 'مقاسات الجسم'];
  var OB_FLOW = 7;
  /* الأدوات: نفس مفاتيح EQUIPMENT في app.js بالحرف — مفيش أداة مخترعة */
  /* كل أداة في التطبيق (36) مقسومة مجموعات — مفاتيح TOOLS بالشُرَط */
  var OB_EQUIP_GROUPS = [
    ['بار', ['barbell', 'e-z-curl-bar', 'smith-machine', 'landmine', 'plate']],
    ['دمبل وأوزان', ['dumbbell', 'kettlebells', 'medicine-ball', 'weight-vest', 'sandbag']],
    ['كابل وأستك', ['cable', 'bands', 'mini-band']],
    ['أجهزة', ['machine', 'bench', 'treadmill', 'bike', 'assault-bike', 'rower', 'skierg', 'step']],
    ['وزن الجسم', ['body-only', 'pullup-bar', 'rings', 'wall', 'box', 'suspension']],
    ['أدوات', ['exercise-ball', 'bosu', 'balance-board', 'foam-roll', 'jump-rope', 'battle-rope', 'cones', 'discs', 'hurdles', 'ladder', 'parachute', 'sled', 'wall-ball', 'other']]
  ];

  var OB_EQUIP = [
    ['body only', 'وزن الجسم'], ['dumbbell', 'دمبل'], ['barbell', 'بار حديد'],
    ['bands', 'أستك مقاومة'], ['machine', 'جهاز'], ['cable', 'كابل'],
    ['kettlebells', 'كيتل بيل'], ['bench', 'بنش'], ['pullup bar', 'عقلة'],
    ['medicine ball', 'كرة طبية'], ['exercise ball', 'كرة سويسرية'], ['foam roll', 'أسطوانة تدليك']
  ];

  /* ---------- أدوات بناء الحقول ---------- */
  function obField(label, inner, hint) {
    return '<div class="v6-field"><label>' + label + '</label>' + inner +
      (hint ? '<p class="v6-hintline">' + hint + '</p>' : '') + '</div>';
  }

  function obInput(key, o) {
    o = o || {};
    return '<input class="v6-in" data-ob="' + key + '" type="' + (o.type || 'text') + '" value="' + h(o.value) + '"' +
      (o.ph ? ' placeholder="' + h(o.ph) + '"' : '') +
      (o.mode ? ' inputmode="' + o.mode + '"' : '') +
      (o.min ? ' min="' + o.min + '"' : '') + (o.max ? ' max="' + o.max + '"' : '') + '>';
  }

  function obSelect(key, list, value, ph) {
    return '<select class="v6-in" data-ob="' + key + '">' +
      (ph ? '<option value="">' + h(ph) + '</option>' : '') +
      list.map(function (o) {
        return '<option value="' + h(o[0]) + '"' + (String(o[0]) === String(value) ? ' selected' : '') + '>' + h(o[1]) + '</option>';
      }).join('') + '</select>';
  }

  function obOpts(kind, list, current, multi, full) {
    return '<div class="v6-chips v6-chips-wrap' + (full ? ' v6-chips-col' : '') + '">' + list.map(function (o) {
      var on = multi ? (current || []).indexOf(o[0]) !== -1 : String(current) === String(o[0]);
      return '<button type="button"' + (on ? ' class="on"' : '') + ' data-obopt="' + kind + '" data-obval="' + h(o[0]) + '" aria-pressed="' + on + '">' + h(o[1]) + '</button>';
    }).join('') + '</div>';
  }

  function obToggle(kind, on, label) {
    return '<button type="button" class="v6-opt v6-opt-toggle' + (on ? ' on' : '') + '" data-obopt="' + kind + '" data-obtoggle="1" aria-pressed="' + !!on + '">' +
      '<span>' + label + '</span></button>';
  }

  function obDob(o) {
    var days = [], years = [];
    for (var d = 1; d <= 31; d++) days.push([String(d), String(d)]);
    var y = new Date().getFullYear();
    for (var yy = y - 10; yy >= 1930; yy--) years.push([String(yy), String(yy)]);
    return '<div class="v6-three">' +
      obSelect('dobD', days, o.dobD, 'اليوم') +
      obSelect('dobM', OB_MONTHS.map(function (m, i) { return [String(i + 1), m]; }), o.dobM, 'الشهر') +
      obSelect('dobY', years, o.dobY, 'السنة') +
      '</div>';
  }

  function obSportSelect(value) {
    return '<select class="v6-in" data-ob="sport"><option value="">— اختر رياضتك —</option>' +
      sportGroups().map(function (g) {
        return '<optgroup label="' + h(g.cat.ar) + '">' + g.items.map(function (t) {
          return '<option value="' + h(t.id) + '"' + (value === t.id ? ' selected' : '') + '>' + h(t.ar) + '</option>';
        }).join('') + '</optgroup>';
      }).join('') + '</select>';
  }

  function obAge(o) {
    var d = Number(o.dobD), m = Number(o.dobM), y = Number(o.dobY);
    if (!d || !m || !y) return 0;
    var now = new Date();
    var age = now.getFullYear() - y;
    if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age -= 1;
    return age > 0 && age < 120 ? age : 0;
  }

  function obValidate(step) {
    var o = state.ob;
    if (step === 0 && !(o.goals || []).length) return 'اختر هدفك الأساسي.';
    if (step === 1 && !o.activity) return 'اختر مستواك.';
    if (step === 2 && !o.trainingDays) return 'اختر عدد أيام التمرين.';
    if (step === 3 && !(o.equipment || []).length) return 'اختر أداة واحدة على الأقل، أو «وزن الجسم».';
    if (step === 4) {
      if (!o.bodyType) return 'اختر الأقرب إلى شكل جسمك.';
      if (!Number(o.weight)) return 'اكتب وزنك.';
      if (!Number(o.height)) return 'اكتب طولك.';
    }
    return '';
  }

  /* ---------- شاشة الأسئلة ---------- */
  /* ---------- رسومات الأسئلة (SVG بهوية v6 — مفيش صور خارجية) ---------- */
  function obArt(kind) {
    var A = {
      you: {
        cap: 'من أنت، وقياساتك',
        svg: '<circle cx="86" cy="46" r="15"/><path d="M86 61v34M86 70l-13 9M86 70l13 9M86 95l-9 20M86 95l9 20"/>' +
             '<path d="M126 34h10M126 34v72M126 106h10" stroke-dasharray="3 4"/>' +
             '<path d="M136 52h14M136 70h10M136 88h14" />' +
             '<circle cx="222" cy="70" r="26"/><path d="M222 70l-9-14"/><circle cx="222" cy="70" r="3"/>' +
             '<path d="M258 44a26 26 0 0 1 0 52" stroke-dasharray="3 5"/>'
      },
      goal: {
        cap: 'هدفك وخطتك',
        svg: '<g transform="translate(28,8) scale(1.12)">' + figSvg('rest', '') + '</g>' +
             '<circle cx="244" cy="70" r="40" stroke="#4fe08c" stroke-width="4" fill="none" opacity=".9"/>' +
             '<circle cx="244" cy="70" r="26" stroke="#9fb8c4" stroke-width="3" fill="none" opacity=".55"/>' +
             '<circle cx="244" cy="70" r="10" stroke="#4fe08c" stroke-width="4" fill="none"/>' +
             '<path d="M244 70L196 56" stroke="#e2efe9" stroke-width="4" stroke-linecap="round"/>' +
             '<path d="M196 56l-8-2 4-6" stroke="#e2efe9" stroke-width="4" stroke-linecap="round" fill="none"/>' +
             '<path d="M60 116h200" stroke="#4fe08c" stroke-width="4" stroke-linecap="round" opacity=".55"/>'
      },
      activity: {
        cap: 'حركتك في يومك',
        svg: '<circle cx="52" cy="40" r="12"/><path d="M52 52v22l-9 14M52 74l9 12M52 60l-13 8M52 60l14 6"/>' +
             '<circle cx="150" cy="44" r="11"/><path d="M150 55v18l-8 12M150 73l8 10M150 62l-12 6M150 62l12 4"/>' +
             '<circle cx="236" cy="64" r="22"/><path d="M236 48v16l11 7"/>' +
             '<path d="M282 40c0 16-10 24-10 34a10 10 0 0 0 20 0c0-10-10-18-10-34z"/>'
      },
      day: {
        cap: 'يومك ونومك وأكلك',
        svg: '<path d="M40 96a52 52 0 0 1 104 0" stroke-dasharray="4 5"/><circle cx="92" cy="60" r="13"/>' +
             '<path d="M92 40v-6M112 48l4-4M72 48l-4-4"/>' +
             '<circle cx="182" cy="76" r="24"/><circle cx="182" cy="76" r="14"/>' +
             '<path d="M232 50v46M244 50v46M238 50v20"/>' +
             '<path d="M262 96c10-8 16-8 26 0" />'
      },
      health: {
        cap: 'صحتك وحدودك',
        svg: '<path d="M96 34l34 12v28c0 22-16 34-34 42-18-8-34-20-34-42V46z"/>' +
             '<path d="M76 72h12l6-12 8 24 6-12h12"/>' +
             '<circle cx="204" cy="66" r="30" stroke-dasharray="3 5"/><path d="M204 51v18l12 8"/>'
      }
    };
    var a = A[kind];
    if (!a) return '';
    return '<figure class="v6-obfig">' +
      '<svg viewBox="0 0 320 130" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<defs><linearGradient id="obg-' + kind + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#3ce884" stop-opacity=".18"/>' +
          '<stop offset="1" stop-color="#3ce884" stop-opacity="0"/>' +
        '</linearGradient></defs>' +
        '<rect x="1" y="1" width="318" height="128" rx="18" fill="url(#obg-' + kind + ')" ' +
          'stroke="rgba(140,180,200,.18)" stroke-width="1.4"/>' +
        '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + a.svg + '</g>' +
      '</svg>' +
      '<figcaption>' + h(a.cap) + '</figcaption></figure>';
  }

  /* ---------- بطاقات الاختيار بالصورة: الصورة فوق والكلمة تحتها ---------- */
  /* ============================================================
     شخصية ADAM: شخص واحد، أوضاع مختلفة.
     جسم ممتلئ بلون واحد، أطراف مستديرة، من غير خطوط خارجية
     ومن غير ملامح وجه. نفس الشخصية تخدم كل الاختيارات.
     ============================================================ */
  var FIG_INK = '#e2efe9';

  function figTorso(kind) {
    if (kind === 'thin') return 'M55 28 Q60 25 65 28 L64 56 Q60 58 56 56 Z';
    if (kind === 'full') return 'M47 30 Q60 24 73 30 L70 59 Q60 63 50 59 Z';
    return 'M52 28 Q60 24 68 28 L66 56 Q60 59 54 56 Z';
  }

  /* كل وضع: رأس + جذع + أطراف (خطوط سميكة بنفس اللون = جسم ممتلئ) */
  var FIG_POSES = {
    rest: { hx: 60, hy: 18, body: 'mid', limbs: [[54, 32, 47, 51, 7], [66, 32, 73, 51, 7], [57, 56, 55, 86, 8.5], [63, 56, 65, 86, 8.5]] },
    light: { hx: 61, hy: 18, body: 'mid', limbs: [[54, 32, 49, 50, 7], [66, 32, 72, 47, 7], [57, 56, 47, 84, 8.5], [63, 56, 71, 82, 8.5]] },
    moderate: {
      hx: 63, hy: 18, body: 'mid',
      limbs: [[54, 32, 48, 46, 7], [66, 32, 74, 40, 7], [57, 56, 49, 68, 8.5], [49, 68, 55, 84, 7.5], [63, 56, 68, 68, 8.5], [68, 68, 62, 82, 7.5]]
    },
    high: {
      hx: 66, hy: 19, body: 'mid',
      limbs: [[54, 32, 45, 42, 7], [66, 32, 76, 34, 7], [57, 56, 46, 66, 8.5], [46, 66, 54, 80, 7.5], [63, 56, 72, 62, 8.5], [72, 62, 66, 80, 7.5]]
    },
    max: {
      hx: 69, hy: 20, body: 'mid',
      limbs: [[54, 32, 42, 38, 7], [66, 32, 79, 30, 7], [57, 56, 43, 62, 8.5], [43, 62, 52, 78, 7.5], [63, 56, 75, 56, 8.5], [75, 56, 70, 78, 7.5]]
    },
    press: {
      hx: 60, hy: 20, body: 'mid',
      limbs: [[54, 32, 45, 16, 7], [66, 32, 75, 16, 7], [57, 56, 54, 86, 8.5], [63, 56, 66, 86, 8.5]]
    },
    scale: {
      hx: 60, hy: 18, body: 'mid',
      limbs: [[54, 32, 50, 50, 7], [66, 32, 70, 50, 7], [57, 56, 55, 72, 8.5], [63, 56, 65, 72, 8.5]]
    },
    lie: {
      hx: 84, hy: 50, body: 'lie',
      limbs: [[40, 52, 26, 46, 7], [40, 52, 26, 58, 7], [62, 54, 58, 64, 8], [58, 64, 50, 70, 7]]
    },
    thin: { hx: 60, hy: 18, body: 'thin', limbs: [[55, 32, 50, 51, 5.5], [65, 32, 70, 51, 5.5], [58, 56, 57, 86, 6.5], [62, 56, 63, 86, 6.5]] },
    mid: { hx: 60, hy: 18, body: 'mid', limbs: [[54, 32, 47, 51, 7], [66, 32, 73, 51, 7], [57, 56, 55, 86, 8.5], [63, 56, 65, 86, 8.5]] },
    full: { hx: 60, hy: 18, body: 'full', limbs: [[51, 33, 43, 52, 9], [69, 33, 77, 52, 9], [56, 58, 53, 86, 10], [64, 58, 67, 86, 10]] }
  };

  function figBody(pose) {
    if (pose === 'lie') return 'M30 54 Q42 46 58 50 Q64 52 62 58 Q50 60 32 60 Z';
    return figTorso(FIG_POSES[pose].body);
  }

  function figSvg(pose, extra) {
    var p = FIG_POSES[pose];
    if (!p) return '';
    var limbs = p.limbs.map(function (l) {
      return '<path d="M' + l[0] + ' ' + l[1] + 'L' + l[2] + ' ' + l[3] + '" stroke-width="' + l[4] + '"/>';
    }).join('');
    return '<g fill="' + FIG_INK + '" stroke="' + FIG_INK + '" stroke-linecap="round" stroke-linejoin="round">' +
      '<circle cx="' + p.hx + '" cy="' + p.hy + '" r="8" stroke="none"/>' +
      '<path d="' + figBody(pose) + '" stroke="none"/>' +
      limbs + (extra || '') + '</g>';
  }

  function figArt(pose, extra) {
    return '<svg class="v6-pick-art" viewBox="0 0 120 96" aria-hidden="true">' + figSvg(pose, extra) + '</svg>';
  }

  /* قطع المعدات: نفس لون الشخصية، وخط أخضر رفيع يوضّح الفعل */
  var GEAR = {
    bar: '<g stroke="#4fe08c" stroke-width="5" stroke-linecap="round" fill="none"><path d="M30 13h60"/><path d="M30 6v14M90 6v14"/></g>',
    floor: '<g stroke="#4fe08c" stroke-width="4" stroke-linecap="round" fill="none" opacity=".75"><path d="M30 88h60"/></g>',
    scale: '<g fill="#4fe08c" opacity=".9"><rect x="34" y="74" width="52" height="12" rx="6"/></g>' +
      '<g fill="#07141b"><circle cx="60" cy="80" r="2.6"/></g>',
    table: '<g fill="#4fe08c" opacity=".9"><rect x="18" y="60" width="84" height="9" rx="4.5"/></g>' +
      '<g stroke="#4fe08c" stroke-width="4" stroke-linecap="round" fill="none"><path d="M28 69v16M92 69v16"/></g>',
    watch: '<g stroke="#4fe08c" stroke-width="4" fill="none" stroke-linecap="round"><circle cx="97" cy="26" r="10"/><path d="M97 21v6l4 3"/></g>',
    speed: '<g stroke="#4fe08c" stroke-width="3.4" stroke-linecap="round" fill="none" opacity=".8"><path d="M14 44h16M10 54h12M18 34h10"/></g>'
  };

  var OPT_ART = {
    /* الهدف — كل رسمة فيها شخص بيعمل الفعل نفسه */
    lose_weight: '<circle cx="60" cy="18" r="9"/><path d="M60 27v26"/><path d="M60 36l-13 9M60 36l13 9"/>' +
      '<path d="M60 53l-9 20M60 53l9 20"/><rect x="32" y="74" width="56" height="10" rx="4"/>' +
      '<path d="M60 74v-6"/><path d="M46 79h8"/>',
    build_muscle: '<circle cx="60" cy="24" r="9"/><path d="M60 33v26"/><path d="M60 40l-15-14M60 40l15-14"/>' +
      '<path d="M60 59l-9 22M60 59l9 22"/><path d="M28 26h64"/><path d="M28 18v16M92 18v16"/>',
    general_fitness: '<circle cx="66" cy="18" r="9"/><path d="M64 27l-10 22"/><path d="M54 49l14 8 2 20"/>' +
      '<path d="M54 49l-14 8 2 20"/><path d="M62 32l12 10M60 38l-12 4"/>',
    performance: '<circle cx="58" cy="18" r="9"/><path d="M56 27l-8 22"/><path d="M48 49l16 8 4 20"/>' +
      '<path d="M48 49l-16 6-2 20"/><path d="M54 32l14 8"/><circle cx="94" cy="30" r="12"/>' +
      '<path d="M94 24v7l5 3"/>',
    rehab_recovery: '<rect x="18" y="56" width="84" height="9" rx="4"/><path d="M30 56V70M90 56V70"/>' +
      '<path d="M34 44h34"/><circle cx="80" cy="40" r="9"/><path d="M34 44l-6 12M68 44l-8 12"/>' +
      '<path d="M42 44l-2-8M56 44l2-8"/>',
    /* النشاط */
    low: '<rect x="22" y="30" width="52" height="26" rx="8"/><path d="M34 30v-8h28v8"/><path d="M30 64h36"/>',
    light: '<circle cx="40" cy="26" r="7"/><path d="M40 34v18l-8 14M40 52l10 12M40 44l-10 4M40 44l12 2"/>',
    moderate: '<circle cx="26" cy="50" r="10"/><circle cx="70" cy="50" r="10"/><path d="M26 50l12-12h20l12 12M38 38l10-6 10 6"/>',
    high: '<circle cx="44" cy="22" r="7"/><path d="M44 30v16l-10 10M44 46l12 12M44 38l-12 6M44 38l14 4"/>',
    very_high: '<path d="M48 14c4 12 18 18 18 32a18 18 0 0 1-36 0c0-8 4-10 6-14 0 6 4 8 4 8 0-10 4-18 8-26z"/>',
    /* نوع الجسم */
    thin: '<circle cx="48" cy="22" r="8"/><path d="M48 30v22M48 52l-8 18M48 52l8 18M48 36l-12 8M48 36l12 8"/>',
    mid: '<circle cx="48" cy="22" r="8"/><path d="M48 30v22M48 52l-9 18M48 52l9 18M48 36l-14 10M48 36l14 10"/>',
    full: '<circle cx="48" cy="22" r="8"/><path d="M48 30v22M48 52l-10 18M48 52l10 18M48 36l-16 12M48 36l16 12"/>',
    /* طبيعة العمل */
    desk: '<rect x="18" y="30" width="44" height="28" rx="4"/><path d="M26 58h28M40 58v8M34 66h12"/><path d="M66 24v40M70 24h10v10"/>',
    physical: '<path d="M22 54h20v-14l10-6 10 8v12h10"/><path d="M34 34l-4-8M58 30l6-6"/>',
    shifts: '<circle cx="48" cy="40" r="22"/><path d="M48 26v14l10 6"/><path d="M24 24l-4-4M72 24l4-4"/>',
    student: '<path d="M20 34l28-12 28 12-28 12z"/><path d="M30 42v12c0 4 8 8 18 8s18-4 18-8V42"/>',
    other: '<circle cx="32" cy="40" r="5"/><circle cx="48" cy="40" r="5"/><circle cx="64" cy="40" r="5"/>',
    /* النوم */
    deep: '<path d="M60 18a24 24 0 1 0 0 44 26 26 0 0 1 0-44z"/><path d="M24 28h10l-10 10h10M24 46h10l-10 10h10"/>',
    light_sleep: '<path d="M60 18a24 24 0 1 0 0 44 26 26 0 0 1 0-44z"/><path d="M22 34h12M22 44h8M22 54h12"/>',
    broken: '<path d="M60 18a24 24 0 1 0 0 44 26 26 0 0 1 0-44z"/><path d="M20 40h10l4-8 5 16 4-8h5"/>',
    /* الأكل */
    meals: '<circle cx="48" cy="42" r="22"/><circle cx="48" cy="42" r="12"/><path d="M14 26v32M70 26v12c0 4-4 6-4 6v14"/>'
  };

  /* الاختيارات اللي بقت شخصية ADAM في وضع معيّن */
  var OPT_POSE = {
    lose_weight: ['scale', GEAR.scale],
    build_muscle: ['press', GEAR.bar],
    general_fitness: ['moderate', GEAR.floor],
    performance: ['high', GEAR.watch],
    rehab_recovery: ['lie', GEAR.table],
    sedentary: ['rest', GEAR.floor],
    light: ['light', GEAR.floor],
    moderate: ['moderate', GEAR.floor],
    active: ['high', GEAR.floor],
    very_active: ['max', GEAR.speed],
    ecto: ['thin', GEAR.floor],
    meso: ['mid', GEAR.floor],
    endo: ['full', GEAR.floor]
  };

  var OPT_ART_ALIAS = {
    sedentary: 'low', light: 'light', moderate: 'moderate', active: 'high', very_active: 'very_high',
    ecto: 'thin', meso: 'mid', endo: 'full',
    shift: 'shifts',
    solid: 'deep', broken: 'broken', short: 'light_sleep', shifts: 'shifts'
  };

  function optArt(key) {
    var pp = OPT_POSE[key];
    if (pp) return figArt(pp[0], pp[1]);
    var a = OPT_ART[key] || OPT_ART[OPT_ART_ALIAS[key] || ''];
    if (!a) return '';
    return '<svg class="v6-pick-art" viewBox="0 0 120 96" aria-hidden="true"><g fill="none" stroke="currentColor" ' +
      'stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + a + '</g></svg>';
  }

  function obPick(kind, list, current, multi, cols) {
    return '<div class="v6-pickgrid' + (cols === 2 ? ' v6-pickgrid-2' : '') + '">' + list.map(function (o) {
      var on = multi ? (current || []).indexOf(o[0]) !== -1 : String(current) === String(o[0]);
      return '<button type="button" class="v6-pickcard' + (on ? ' on' : '') + '" data-obopt="' + kind +
        '" data-obval="' + h(o[0]) + '" aria-pressed="' + on + '">' +
        optArt(o[0]) + '<b>' + h(o[1]) + '</b></button>';
    }).join('') + '</div>';
  }

  function obCoachLine(text) {
    return '<p class="v6-coachline">' + h(text) + '</p>';
  }

  /* ---------- هيدر الخطوة: رجوع + رقم الخطوة + شريط التقدم ---------- */
  function obHead(step, title, withBack, backAct) {
    var pct = Math.round(((step + 1) / OB_FLOW) * 100);
    return (withBack ? '<div class="v6-obtop"><button type="button" class="v6-obback" data-obaction="' + (backAct || 'back') + '">' +
        ico('chevR') + '<span>رجوع</span></button></div>' : '') +
      '<div class="v6-head">' +
        '<div class="v6-hl"><small>خطوة ' + (step + 1) + ' من ' + OB_FLOW + '</small>' +
          '<h1>' + h(title) + '</h1></div>' +
        '<span class="v6-count"><b>' + String(pct) + '</b>%</span>' +
      '</div>' +
      '<div class="v6-obbar"><i style="width:' + pct + '%"></i></div>';
  }

  /* ---------- رسومات الخطوات: أشياء، لا أشخاص ----------
     كل خطوة سؤال واحد، والرسمة رمز للشيء الذي يتحدث عنه السؤال:
     ميزان للوزن، حديد للعضل، ساعة للأداء، قلب لللياقة. لا شخص في أي رسمة. */
  function objWrap(inner, cls) {
    return '<svg class="v6-pick-art ' + (cls || '') + '" viewBox="0 0 120 96" aria-hidden="true">' +
      '<g fill="none" stroke="#e2efe9" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">' +
      inner + '</g></svg>';
  }

  var OBJ_GOAL = {
    /* خسارة وزن — ميزان بشاشة */
    lose_weight: '<rect x="24" y="26" width="72" height="56" rx="13"/>' +
      '<circle cx="60" cy="48" r="14"/>' +
      '<path d="M60 48l8-7" stroke="#4fe08c" stroke-width="5"/>' +
      '<path d="M40 72h40" stroke="#4fe08c" opacity=".55"/>' +
      '<path d="M24 90h72" stroke="#4fe08c" opacity=".4"/>',
    /* بناء عضل — بار بأثقال */
    build_muscle: '<path d="M18 48h84"/>' +
      '<rect x="26" y="24" width="10" height="48" rx="4" fill="#4fe08c" stroke="none"/>' +
      '<rect x="84" y="24" width="10" height="48" rx="4" fill="#4fe08c" stroke="none"/>' +
      '<rect x="41" y="34" width="8" height="28" rx="3"/>' +
      '<rect x="71" y="34" width="8" height="28" rx="3"/>',
    /* لياقة عامة — قلب ونبض */
    general_fitness: '<path d="M60 78C44 66 28 56 28 43a15 15 0 0 1 32-6 15 15 0 0 1 32 6c0 13-16 23-32 35z"/>' +
      '<path d="M40 46h9l6-10 7 20 5-10h13" stroke="#4fe08c"/>',
    /* أداء رياضي — ساعة إيقاف */
    performance: '<circle cx="60" cy="54" r="25"/>' +
      '<rect x="53" y="15" width="14" height="10" rx="3"/>' +
      '<path d="M60 54V36" stroke="#4fe08c"/><path d="M78 30l7-7" stroke="#4fe08c"/>',
    /* تأهيل وتعافٍ — لوح وعلامة إضافة */
    rehab_recovery: '<rect x="30" y="24" width="60" height="54" rx="13"/>' +
      '<path d="M60 38v26M47 51h26" stroke="#4fe08c"/>'
  };

  /* المستوى — خمسة أعمدة صاعدة، الممتلئ منها بعدد المستوى */
  function obLvlArt(n) {
    var bars = '', xs = [24, 43, 62, 81, 100], hs = [18, 28, 38, 48, 58];
    for (var i = 0; i < 5; i++) {
      bars += '<rect x="' + xs[i] + '" y="' + (80 - hs[i]) + '" width="14" height="' + hs[i] + '" rx="4" ' +
        (i < n ? 'fill="#4fe08c" stroke="none"' : 'fill="none" stroke="rgba(160,190,200,.42)" stroke-width="2.4"') + '/>';
    }
    return bars;
  }

  /* الأيام — سبعة أعمدة، الممتلئ منها بعدد الأيام */
  function obDayArt(n) {
    var s = '', w = 10, gap = 4, x0 = (120 - (7 * w + 6 * gap)) / 2;
    for (var i = 0; i < 7; i++) {
      s += '<rect x="' + (x0 + i * (w + gap)) + '" y="30" width="' + w + '" height="36" rx="5" ' +
        (i < n ? 'fill="#4fe08c" stroke="none"' : 'fill="none" stroke="rgba(160,190,200,.42)" stroke-width="2.4"') + '/>';
    }
    return s;
  }

  /* أدوات — كل أداة مرسومة وحدها، بدون شخص */
  var EQ_OBJ = {
    'body only': '<path d="M26 80h68" stroke="#4fe08c" opacity=".6"/>' +
      '<path d="M60 66V26" stroke="#4fe08c"/><path d="M46 40l14-14 14 14" stroke="#4fe08c"/>',
    'dumbbell': '<path d="M36 48h48"/>' +
      '<rect x="22" y="32" width="10" height="32" rx="4" fill="#4fe08c" stroke="none"/>' +
      '<rect x="88" y="32" width="10" height="32" rx="4" fill="#4fe08c" stroke="none"/>' +
      '<rect x="35" y="38" width="7" height="20" rx="3"/><rect x="78" y="38" width="7" height="20" rx="3"/>',
    'barbell': '<path d="M12 48h96"/>' +
      '<rect x="20" y="24" width="9" height="48" rx="4" fill="#4fe08c" stroke="none"/>' +
      '<rect x="91" y="24" width="9" height="48" rx="4" fill="#4fe08c" stroke="none"/>' +
      '<rect x="33" y="33" width="7" height="30" rx="3"/><rect x="80" y="33" width="7" height="30" rx="3"/>',
    'bands': '<path d="M32 46c14 12 42 12 56 0" stroke="#4fe08c" stroke-width="5"/>' +
      '<path d="M32 58c14 12 42 12 56 0" opacity=".45"/>' +
      '<rect x="16" y="34" width="15" height="28" rx="7"/>' +
      '<rect x="89" y="34" width="15" height="28" rx="7"/>',
    'machine': '<rect x="30" y="16" width="60" height="64" rx="8"/>' +
      '<path d="M30 36h60M30 50h60M30 64h60" stroke="#4fe08c" opacity=".8"/>' +
      '<path d="M60 16V6"/>',
    'cable': '<circle cx="60" cy="26" r="10"/>' +
      '<path d="M60 36v22" stroke="#4fe08c"/>' +
      '<path d="M46 58h28"/><path d="M46 58v10M74 58v10"/>' +
      '<path d="M60 6v10" opacity=".5"/>',
    'kettlebells': '<circle cx="60" cy="60" r="20" fill="#4fe08c" stroke="none" opacity=".85"/>' +
      '<path d="M46 42c3-16 25-16 28 0"/>' +
      '<path d="M26 84h68" stroke="#4fe08c" opacity=".5"/>',
    'bench': '<rect x="20" y="50" width="80" height="10" rx="5" fill="#4fe08c" stroke="none" opacity=".85"/>' +
      '<path d="M34 60v20M86 60v20M34 72h52" opacity=".8"/>',
    'pullup bar': '<path d="M16 30h88" stroke="#4fe08c"/>' +
      '<path d="M16 30v16M104 30v16"/>' +
      '<path d="M52 30v8M68 30v8" opacity=".7"/>',
    'medicine ball': '<circle cx="60" cy="54" r="26"/>' +
      '<path d="M34 54h52" stroke="#4fe08c" opacity=".85"/>' +
      '<path d="M38 36c12 10 32 10 44 0" opacity=".5"/>' +
      '<path d="M26 84h68" stroke="#4fe08c" opacity=".4"/>',
    'exercise ball': '<circle cx="60" cy="48" r="28"/>' +
      '<path d="M42 30c10 12 26 12 36 0" stroke="#4fe08c" opacity=".85"/>' +
      '<path d="M26 84h68" stroke="#4fe08c" opacity=".4"/>',
    'foam roll': '<rect x="18" y="38" width="84" height="24" rx="12"/>' +
      '<ellipse cx="30" cy="50" rx="6" ry="12" fill="#4fe08c" stroke="none" opacity=".85"/>' +
      '<path d="M18 82h84" opacity=".4"/>'
  };

  function obEquipArt(key) { return objWrap(EQ_OBJ[key] || ''); }

  /* شكل الجسم — شريط قياس بعرض مختلف، بلا جسد */
  var OBJ_BODY_W = { ecto: [48, 26], meso: [37, 46], endo: [26, 66] };
  function obBodyArt(key) {
    var w = OBJ_BODY_W[key] || OBJ_BODY_W.meso;
    return objWrap('<rect x="12" y="42" width="96" height="30" rx="9"/>' +
      '<path d="M22 42v8M34 42v8M46 42v8M58 42v8M70 42v8M82 42v8M94 42v8" opacity=".45" stroke-width="3"/>' +
      '<rect x="' + w[0] + '" y="56" width="' + w[1] + '" height="12" rx="6" fill="#4fe08c" stroke="none"/>');
  }

  /* الأداة الكبيرة أعلى كل خطوة — أيقونة واحدة، مش مشهد */
  function objG(inner, x, y, k) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + (k || 1) + ')" fill="none" ' +
      'stroke="#e2efe9" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">' + inner + '</g>';
  }
  function obHeroSvg(kind) {
    if (kind === 'goal') return objG(OBJ_GOAL.build_muscle, 100, 16, 1);
    if (kind === 'activity') return objG(obLvlArt(3), 100, 16, 1);
    if (kind === 'days') {
      var week = '';
      for (var i = 0; i < 7; i++) {
        week += '<rect x="' + (24 + i * 40) + '" y="30" width="32" height="36" rx="9" ' +
          (i < 4 ? 'fill="rgba(60,232,132,.2)" stroke="#4fe08c" stroke-width="2.6"' : 'fill="none" stroke="rgba(160,190,200,.35)" stroke-width="2"') + '/>';
        if (i < 4) week += '<path d="M33 ' + (49 + i * 0) + 'l7 7 11-12" stroke="#4fe08c" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(' + (i * 40) + ',0)"/>';
      }
      return week;
    }
    if (kind === 'gear') {
      return objG(EQ_OBJ['dumbbell'], 8, 30, .82) + objG(EQ_OBJ['barbell'], 108, 30, .82) +
        objG(EQ_OBJ['exercise ball'], 208, 30, .82);
    }
    if (kind === 'body') {
      return objG(OBJ_GOAL.lose_weight, 60, 16, 1) +
        objG('<path d="M60 12v72"/><path d="M48 12h24M48 84h24"/>' +
          '<path d="M60 26h16M60 42h24M60 58h16M60 74h24" stroke="#4fe08c" opacity=".85"/>', 168, 16, 1);
    }
    return '';
  }

  var OB_CAP = {
    goal: 'هدفك أولًا', activity: 'مستواك اليوم', days: 'أيام الأسبوع',
    gear: 'الأدوات المتاحة', body: 'قياساتك'
  };

  function obArt2(kind) {
    return '<figure class="v6-obfig">' +
      '<svg viewBox="0 0 320 130" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
        '<defs><linearGradient id="obg-' + kind + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#3ce884" stop-opacity=".18"/>' +
          '<stop offset="1" stop-color="#3ce884" stop-opacity="0"/>' +
        '</linearGradient></defs>' +
        '<rect x="1" y="1" width="318" height="128" rx="18" fill="url(#obg-' + kind + ')" ' +
          'stroke="rgba(140,180,200,.18)" stroke-width="1.4"/>' +
        '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + obHeroSvg(kind) + '</g>' +
      '</svg>' +
      '<figcaption>' + h(OB_CAP[kind] || '') + '</figcaption></figure>';
  }

  function obPickArt(kind, list, current, multi, cols, artFn, cls) {
    return '<div class="v6-pickgrid v6-pickgrid-c' + (cols || 2) + (cls ? ' ' + cls : '') + '">' + list.map(function (o) {
      var on = multi ? (current || []).indexOf(o[0]) !== -1 : String(current) === String(o[0]);
      return '<button type="button" class="v6-pickcard' + (on ? ' on' : '') + '" data-obopt="' + kind +
        '" data-obval="' + h(o[0]) + '" aria-pressed="' + on + '">' +
        (artFn ? artFn(o[0]) : optArt(o[0])) + '<b>' + h(o[1]) + '</b></button>';
    }).join('') + '</div>';
  }

  /* ---------- شاشة الأسئلة ---------- */
  function screenOnboarding() {
    var o = state.ob;
    var step = o.step || 0;
    var body = '';

    if (step === 0) {
      /* أرضية واحدة: صورة واحدة كبيرة للاختيار المختار، والباقي صفوف نص نضيفة.
         مفيش كروت ولا مربعات ولا حدود، والتحديد هو الوحيد الأخضر في الشاشة. */
      var selGoal = (o.goals || [])[0] || '';
      /* الشخصية هي الصورة الكبيرة — مفيش كابشن إنجليزي، وبتذوب في الأرضية */
      var heroImg = 'assets/v6/' + (o.gender === 'female' ? 'char-f' : 'char-m') + '.jpg';
      body = '<p class="v6-q">ما الذي تريد الوصول إليه؟</p>' +
        '<div class="v6-goal-hero">' +
          (heroImg ? '<img src="' + h(heroImg) + '" alt="">' : '') +
        '</div>' +
        '<div class="v6-goal-rows">' + OB_GOALS.map(function (g) {
          var on = selGoal === g[0];
          return '<button type="button" class="v6-grow' + (on ? ' on' : '') + '" data-obopt="goals"' +
            ' data-obval="' + h(g[0]) + '" aria-pressed="' + on + '">' +
            '<span>' + h(g[1]) + '</span>' +
            (on ? '<i class="v6-grow-chk">' + ico('check') + '</i>' : '') + '</button>';
        }).join('') + '</div>';
    } else if (step === 1) {
      body = obCoachLine('مستواك اليوم ليس حكمًا عليك، بل نقطة البداية التي نبني منها.') +
        obPickArt('activity', OB_ACTIVITY, o.activity, false, 3, function (k) {
          var i = 0;
          OB_ACTIVITY.forEach(function (x, j) { if (x[0] === k) i = j; });
          return objWrap(obLvlArt(i + 1));
        }, 'v6-pickgrid-bal32');
    } else if (step === 2) {
      body = obCoachLine('كم يومًا تستطيع الالتزام في الأسبوع؟ الصدق أهم من الرقم الكبير.') +
        obPickArt('trainingDays', OB_DAYS, o.trainingDays, false, 2, function (k) { return objWrap(obDayArt(Number(k))); }, 'v6-pickgrid-bal43');
    } else if (step === 3) {
      /* كل الأدوات الـ36 اللي التطبيق يعرفها، مقسومة مجموعات —
         الاختيار بيفضل بنفس المفاتيح اللي EQUIPMENT_KEYS بتاعت adam-progress بتقراها. */
      var byToolId = {};
      TOOLS.forEach(function (t) { byToolId[t.id] = t; });
      var picked = o.equipment || [];
      body = obCoachLine('اختر الأدوات التي لديك فعلًا، فالبرنامج يُبنى عليها.') +
        OB_EQUIP_GROUPS.map(function (g) {
          return '<div class="v6-eqgroup"><h3 class="v6-eqgroup-h">' + h(g[0]) + '</h3>' +
            '<div class="v6-pickgrid v6-pickgrid-c3">' + g[1].map(function (id) {
              var t = byToolId[id];
              if (!t) return '';
              var key = id.replace(/-/g, ' ');
              var on = picked.indexOf(key) !== -1;
              return '<button type="button" class="v6-pickcard' + (on ? ' on' : '') + '" data-obopt="equipment"' +
                ' data-obval="' + h(key) + '" aria-pressed="' + on + '">' +
                '<img class="v6-pick-photo" src="' + h(t.img) + '" alt="" loading="lazy">' +
                '<b>' + h(t.ar) + '</b></button>';
            }).join('') + '</div></div>';
        }).join('') +
        '<p class="v6-edithint">' + ico('refresh') + ' لديك أداة غير موجودة؟ يمكنك إضافتها لاحقًا من ملفك.</p>';
    } else {
      body = obCoachLine('شكلك الحالي ليس حكمًا، بل نقطة بداية.') +
        '<div class="v6-two">' +
          obField('الوزن (كجم)', obInput('weight', { value: o.weight, type: 'text', mode: 'decimal', ph: '70' })) +
          obField('الطول (سم)', obInput('height', { value: o.height, type: 'text', mode: 'decimal', ph: '175' })) +
        '</div>' +
        obField('الأقرب إلى شكلك', obPickArt('bodyType', OB_BODY, o.bodyType, false, 3, obBodyArt));
    }

    var last = step === OB_STEPS.length - 1;
    var quietCta = (step === 0);
    var cta = '<div class="v6-cta v6-cta-dock"><div class="v6-cta-row">' +
      '<button type="button" class="' + (quietCta ? 'v6-btn ghost block' : 'v6-btn-next') + '" data-obaction="next"' + (o.saving ? ' disabled' : '') + '>' +
        (o.saving ? 'جارٍ الحفظ…' : (last ? 'التالي' : 'التالي')) + ico('chev') +
      '</button></div></div>';

    return obHead(step, OB_STEPS[step], step > 0) +
      (step === 0 ? body : '<section class="v6-card v6-ob-compact">' + body + '</section>') +
      (o.msg ? '<p class="v6-note v6-note-warn">' + h(o.msg) + '</p>' : '') +
      cta;
  }

  /* ---------- الحفظ ---------- */
  function obSave() {
    var o = state.ob;
    var payload = {
      goals: o.goals || [],
      goal: (o.goals || [])[0] || '',
      activity: o.activity || '',
      trainingDaysPref: o.trainingDays || '',
      equipment: o.equipment || [],
      weight: Number(o.weight) || 0,
      height: Number(o.height) || 0,
      bodyType: o.bodyType || ''
    };
    if (!window.AdamV6Data || !window.AdamV6Data.saveOnboarding) {
      o.msg = 'الحفظ يتطلب تسجيل الدخول. سجّل دخولك ثم حاول مرة أخرى.';
      render();
      return;
    }
    o.saving = true; o.msg = '';
    render();
    window.AdamV6Data.saveOnboarding(payload).then(function (res) {
      o.saving = false;
      if (!res || !res.ok) {
        o.msg = 'تعذّر حفظ إجاباتك. تحقّق من الاتصال ثم حاول مرة أخرى.';
        render();
        return;
      }
      o.done = true;
      /* زي المسار القديم: بعد الأسئلة يختار العميل فريقه */
      state.teamPick.loaded = false;
      state.screen = 'team-pick';
      render();
    }).catch(function () {
      o.saving = false;
      o.msg = 'تعذّر حفظ إجاباتك. تحقّق من الاتصال ثم حاول مرة أخرى.';
      render();
    });
  }

  /* ---------- الشاشة الأخيرة: برنامجك جاهز ---------- */
  function obChipLabel(list, val) {
    var hit = (list || []).filter(function (x) { return String(x[0]) === String(val); })[0];
    return hit ? hit[1] : '';
  }

  function screenReady() {
    var o = state.ob;
    var t = state.teamPick;
    var chips = [];
    var goal = obChipLabel(OB_GOALS, (o.goals || [])[0]);
    if (goal) chips.push([ico('star'), 'هدفك', goal]);
    var lvl = obChipLabel(OB_ACTIVITY, o.activity);
    if (lvl) chips.push([ico('trend'), 'مستواك', lvl]);
    var days = obChipLabel(OB_DAYS, o.trainingDays);
    if (days) chips.push([ico('calendar'), 'أيامك', days]);
    var eq = (o.equipment || []).map(function (k) { return obChipLabel(OB_EQUIP, k); }).filter(Boolean);
    if (eq.length) chips.push([ico('dumbbell'), 'أدواتك', eq.slice(0, 3).join('، ') + (eq.length > 3 ? ' و' + (eq.length - 3) + ' غيرها' : '')]);
    var teamNames = Object.keys(t.team || {}).map(function (k) {
      var p = (t.list || []).filter(function (x) { return x.email === t.team[k]; })[0];
      return p ? displayName(String(p.name || '').split(/\s+/)[0] || '') : '';
    }).filter(Boolean);
    if (teamNames.length) chips.push([ico('users'), 'فريقك', teamNames.slice(0, 3).join('، ') + (teamNames.length > 3 ? ' و' + (teamNames.length - 3) + ' غيرهم' : '')]);

    var hero = '<div class="v6-ready-top">' +
      '<span class="v6-ready-chk">' + ico('check') + '</span>' +
      '<h2 class="v6-ready-h">كل شيء جاهز</h2>' +
      '</div>';

    var body = hero +
      '<p class="v6-ready-p">هذه إجاباتك التي سيبني عليها فريقك برنامجك، ويمكنك تعديلها لاحقًا من ملفك.</p>' +
      '<div class="v6-ready-chips">' + chips.map(function (c) {
        return '<div class="v6-ready-chip"><span class="v6-rc-i">' + c[0] + '</span>' +
          '<span class="v6-rc-t"><small>' + h(c[1]) + '</small><b>' + h(c[2]) + '</b></span></div>';
      }).join('') + '</div>';

    var cta = '<div class="v6-cta v6-cta-dock"><div class="v6-cta-row">' +
      '<button type="button" class="v6-btn-next" data-obaction="start">' + L('لنبدأ', 'Let\'s start') + ico('chev') + '</button>' +
      '</div></div>';

    return obHead(6, 'برنامجك جاهز', true, 'back-team') +
      '<section class="v6-card v6-ready">' + body + '</section>' +
      cta;
  }

  function wireOnboarding(root) {
    var q = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    q('[data-ob]').forEach(function (el) {
      var key = el.dataset.ob;
      var set = function () {
        if (el.type === 'checkbox') { state.ob[key] = el.checked; return; }
        var v = latDigits(el.value);
        state.ob[key] = v;
        if (/[0-9]/.test(v) && el.value !== arDigits(v)) el.value = arDigits(v);
      };
      el.addEventListener('input', set);
      el.addEventListener('change', set);
    });
    q('[data-obmore]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.ob.equipMore = !state.ob.equipMore;
        render();
      });
    });
    q('[data-obopt]').forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.dataset.obopt, val = b.dataset.obval;
        if (b.dataset.obtoggle === '1') {
          state.ob[key] = !state.ob[key];
        } else if (['goals', 'focus', 'conditions'].indexOf(key) !== -1) {
          var arr = state.ob[key] || (state.ob[key] = []);
          var i = arr.indexOf(val);
          if (i === -1) arr.push(val); else arr.splice(i, 1);
        } else {
          state.ob[key] = val;
        }
        state.ob.msg = '';
        render();
      });
    });
    q('[data-obaction]').forEach(function (b) {
      b.addEventListener('click', function () {
        var act = b.dataset.obaction;
        if (act === 'back') {
          state.ob.step = Math.max(0, (state.ob.step || 0) - 1);
          state.ob.msg = '';
          render();
          return;
        }
        if (act === 'start') {
          state.screen = 'home';
          render();
          return;
        }
        if (act === 'back-team') {
          state.screen = 'team-pick';
          render();
          return;
        }
        if (act === 'skip') {
          state.ob.conditions = [];
          state.ob.pregnancy = false;
          state.ob.postpartum = false;
          state.ob.cycle = false;
          state.ob.painFlag = false;
          state.ob.healthNote = '';
          state.ob.step = OB_STEPS.length - 1;
          state.ob.msg = '';
          render();
          return;
        }
        if (act === 'next') {
          var err = obValidate(state.ob.step || 0);
          if (err) { state.ob.msg = err; render(); return; }
          if ((state.ob.step || 0) < OB_STEPS.length - 1) {
            state.ob.step = (state.ob.step || 0) + 1;
            state.ob.msg = '';
            render();
            return;
          }
          obSave();
        }
      });
    });
  }

  /* ---------- المدربون والأخصائيون ---------- */
  function withDefaults(cur, defs) {
    var o = cur || {};
    Object.keys(defs).forEach(function (k) { if (o[k] === undefined) o[k] = defs[k]; });
    return o;
  }

  /* حروف الأفاتار: محسوبة من القايمة نفسها، مش من ترتيب الرسم — عشان نفس
     الشخص يطلع بنفس الحرفين في كل الشاشات. لو اتنين ليهم نفس الحرفين
     (Doaa Ahmed و Desoky.A → DA)، كل واحد فيهم بياخد أول حرفين من اسمه
     الأول: Do و De. */
  var avMap = {};
  function buildAvMap(names) {
    avMap = {};
    var byBase = {};
    names.forEach(function (nm) {
      var b = initials(nm);
      (byBase[b] = byBase[b] || []).push(nm);
    });
    Object.keys(byBase).forEach(function (b) {
      var arr = byBase[b];
      if (arr.length === 1) { avMap[arr[0]] = b; return; }
      var seen = {};
      arr.forEach(function (nm) {
        var first = String(nm || '').trim().split(/[\s.\-_]+/).filter(Boolean)[0] || '';
        var k = 2, out = '';
        do { out = (first.charAt(0) + first.substr(1, k - 1)).toUpperCase(); k++; }
        while (seen[out] && k <= first.length + 1);
        seen[out] = 1; avMap[nm] = out;
      });
    });
  }
  function initialsFor(name) { return avMap[String(name || '')] || initials(name); }

  function avatarHtml(photo, name, cls) {
    var ok = typeof photo === 'string' && /^(data:image\/|https:\/\/)/.test(photo);
    return '<span class="v6-av ' + (cls || '') + '">' +
      (ok ? '<img src="' + h(photo) + '" alt="">' : h(initialsFor(name))) + '</span>';
  }

  /* مين مايظهرش للعميل في القايمة:
     • isAdminTeam   = صلاحية إدارية كاملة (حقل على مستند المتخصص نفسه)
     • hidden        = متخصص مخفي إداريًا
     • accessOverride.blocked = الوصول موقوف
     • حساب المنصة صاحبه COACH_EMAIL (نفس ثابت التطبيق القديم)
     • الحسابات التجريبية اللي بتعملها أدوات الدعم: support+...@adamxfit.com */
  /* مفتاح واحد: خلّيه true لو عايزين مستند صاحب المنصة (آدم نفسه كمدرب)
     يظهر في قايمة المتخصصين والفريق. الحسابات التجريبية بتفضل مستبعدة. */
  var SHOW_OWNER_IN_LIST = false;
  var OWNER_EMAIL = 'dra3nany@gmail.com';
  function isHiddenProvider(p) {
    if (!p || !p.email) return true;
    var e = String(p.email).toLowerCase().trim();
    if (p.isAdminTeam === true || p.hidden === true) return true;
    if (p.accessOverride && p.accessOverride.blocked) return true;
    if (!SHOW_OWNER_IN_LIST && e === OWNER_EMAIL) return true;
    if (/^support\+[^@]*@adamxfit\.com$/.test(e)) return true;
    return false;
  }

  function visibleProviders(list) {
    var seen = {};
    var out = [];
    (list || []).forEach(function (p) {
      if (isHiddenProvider(p)) return;
      var key = String(p.name || p.email || '').toLowerCase().replace(/[\s._-]+/g, '');
      var prev = seen[key];
      if (!prev) { seen[key] = p; out.push(p); return; }
      var prevPhoto = /^(data:image\/|https:\/\/)/.test(prev.photo || '');
      var curPhoto = /^(data:image\/|https:\/\/)/.test(p.photo || '');
      if (curPhoto && !prevPhoto) {
        var i = out.indexOf(prev);
        if (i !== -1) out[i] = p;
        seen[key] = p;
      }
    });
    return out;
  }

  function providerPrimary(p) {
    var list = (p && p.specialties) || [];
    if (p && p.specialty && list.indexOf(p.specialty) !== -1) return p.specialty;
    return list[0] || '';
  }

  function specName(key, specs) {
    var s = specs && specs[key];
    return (s && (s.ar || s.en)) || String(key || '').replace(/_/g, ' ');
  }

  function displayName(name) {
    var raw = String(name || '');
    if (!/[A-Za-z]/.test(raw)) return raw;
    if (raw === raw.toUpperCase()) return raw; /* ADAM تفضل زي ما هي */
    return raw.replace(/(^|[\s.\-])([a-z])/g, function (m, sep, ch) { return sep + ch.toUpperCase(); });
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/[\s.\-_]+/).filter(Boolean);
    if (!parts.length) return '·';
    /* الحرفين من نفس الأبجدية: عربي + لاتيني في دايرة واحدة بيطلع «عA» */
    var ar = /[\u0600-\u06FF]/.test(parts[0].charAt(0));
    var same = parts.filter(function (p) { return /[\u0600-\u06FF]/.test(p.charAt(0)) === ar; });
    if (!same.length) same = parts;
    return (same[0].charAt(0) + (same[1] ? '\u2009' + same[1].charAt(0) : '')).toUpperCase();
  }

  function loadCoaches() {
    var c = state.coaches;
    if (c.loading) return;
    if (!window.AdamV6Data || !window.AdamV6Data.loadProviders) {
      c.loaded = true; c.error = 'offline'; c.list = [];
      return;
    }
    c.loading = true; c.error = null;
    render();
    var jobs = [window.AdamV6Data.loadProviders()];
    if (window.AdamV6Data.specialties) jobs.push(window.AdamV6Data.specialties().catch(function () { return null; }));
    Promise.all(jobs).then(function (res) {
      var out = res[0] || {};
      var sp = res[1] || null;
      c.list = out.list || [];
      c.error = out.error ? 'read' : null;
      if (sp) {
        c.specs = sp.list || {};
        c.sessionTypes = sp.sessionTypes || {};
        c.sessionsBySpecialty = sp.sessionsBySpecialty || {};
        c.bookingStatus = sp.bookingStatus || {};
      }
      c.loading = false; c.loaded = true;
      render();
    }).catch(function () {
      c.loading = false; c.loaded = true; c.error = 'read';
      render();
    });
  }

  function screenCoaches() {
    var c = state.coaches = withDefaults(state.coaches, {
      list: [], specs: {}, sessionTypes: {}, sessionsBySpecialty: {},
      loaded: false, loading: false, error: null, q: '', spec: ''
    });
    var list = visibleProviders(c.list);
    buildAvMap(list.map(function (p) { return displayName(p.name); }));
    var specs = c.specs || {};
    var term = String(c.q || '').trim().toLowerCase();
    var spec = c.spec || '';
    var shown = list.filter(function (p) {
      if (spec && p.specialties.indexOf(spec) === -1) return false;
      if (!term) return true;
      var hay = p.name + ' ' + p.specialties.map(function (k) { return specName(k, specs); }).join(' ');
      return hay.toLowerCase().indexOf(term) !== -1;
    });

    var specKeys = [];
    list.forEach(function (p) {
      p.specialties.forEach(function (k) { if (specKeys.indexOf(k) === -1) specKeys.push(k); });
    });
    var chips = '';
    if (list.length) {
      chips = '<div class="v6-chips">' +
        '<button type="button" data-cspec=""' + (spec ? '' : ' class="on"') + '>الكل</button>' +
        specKeys.map(function (k) {
          return '<button type="button" data-cspec="' + h(k) + '"' + (spec === k ? ' class="on"' : '') + '>' +
            h(specName(k, specs)) + '</button>';
        }).join('') + '</div>';
    }

    var rows = shown.map(function (p) {
      var rating = p.rating && p.rating.count
        ? '<span class="v6-rate">' + ico('star') + p.rating.avg.toFixed(1) + '</span>'
        : '';
      return '<button type="button" class="v6-row" data-coach="' + h(p.email) + '">' +
        avatarHtml(p.photo, displayName(p.name)) +
        '<span class="v6-rt"><b>' + h(displayName(p.name)) + '</b><small>' +
          h(specName(providerPrimary(p), specs)) + '</small></span>' +
        '<span class="v6-rv">' + rating + ico('chevR') + '</span></button>';
    }).join('');

    var empty = '';
    if (c.loading) {
      empty = '<div class="v6-card v6-empty-card"><span class="v6-empty-ico">' + ico('refresh') + '</span><div class="v6-card-h"><b>جارٍ تجهيز القائمة…</b></div>' +
        '<p class="v6-hint">لحظة واحدة، نقرأ المتخصصين المتاحين.</p></div>';
    } else if (c.error === 'offline') {
      empty = '<div class="v6-card v6-empty-card"><span class="v6-empty-ico">' + ico('users') + '</span><div class="v6-card-h"><b>يلزم تسجيل الدخول</b></div>' +
        '<p class="v6-hint">تظهر قائمة المتخصصين بعد تسجيل الدخول.</p></div>';
    } else if (c.error) {
      empty = '<div class="v6-card v6-empty-card"><span class="v6-empty-ico">' + ico('warn') + '</span><div class="v6-card-h"><b>تعذّر قراءة القائمة</b></div>' +
        '<p class="v6-hint">غالبًا انقطع الاتصال. حاول مرة أخرى.</p>' +
        '<button type="button" class="v6-btn block" data-creload="1">حاول مرة أخرى</button></div>';
    } else if (!list.length) {
      empty = '<div class="v6-card v6-empty-card"><span class="v6-empty-ico">' + ico('users') + '</span><div class="v6-card-h"><b>لا يوجد متخصصون متاحون بعد</b></div>' +
        '<p class="v6-hint">سيظهر هنا أول مدرب أو أخصائي ينضم.</p></div>';
    } else if (!shown.length) {
      empty = '<div class="v6-card v6-empty-card"><span class="v6-empty-ico">' + ico('star') + '</span><div class="v6-card-h"><b>لا يوجد أحد بهذا الاسم أو التخصص</b></div>' +
        '<p class="v6-hint">جرّب كلمة أخرى أو اختر «الكل».</p></div>';
    }

    return '<div class="v6-head">' +
        '<div class="v6-hl"><small>' + L('فريقك المتخصص', 'Your specialists') + '</small>' +
        '<h1>' + L('المدربون والأخصائيون', 'Coaches & specialists') + '</h1></div>' +
        (list.length ? '<span class="v6-count"><b>' + shown.length + '</b> ' + L('متاح', 'shown') + '</span>' : '') +
      '</div>' +
      (list.length ? '<input class="v6-in v6-search" data-coachq="1" type="search" value="' + h(c.q) + '" placeholder="ابحث بالاسم أو التخصص">' : '') +
      chips +
      (rows ? '<div class="v6-list">' + rows + '</div>' : empty);
  }

  function openCoach(email) {
    var k = state.coach;
    k.email = email;
    k.data = null; k.loaded = false; k.loading = false; k.error = null;
    k.booking = { type: '', day: '', month: '', year: '', note: '' };
    k.sent = false; k.msg = '';
    state.screen = 'coach';
    loadCoach();
    render();
  }

  function loadCoach() {
    var k = state.coach;
    var c = state.coaches = withDefaults(state.coaches, { list: [], specs: {}, sessionTypes: {}, sessionsBySpecialty: {}, loaded: false });
    if (!k.email) return;
    if (!window.AdamV6Data || !window.AdamV6Data.loadProviders) {
      k.loaded = true; k.error = 'offline';
      return;
    }
    var haveList = !!(c.loaded && c.list && c.list.length);
    var needSpecs = !c.specs || !Object.keys(c.specs).length;
    var jobs = [haveList ? Promise.resolve({ list: c.list }) : window.AdamV6Data.loadProviders()];
    if (needSpecs && window.AdamV6Data.specialties) {
      jobs.push(window.AdamV6Data.specialties().catch(function () { return null; }));
    }
    k.loading = true;
    Promise.all(jobs).then(function (res) {
      var list = (res[0] && res[0].list) || [];
      var sp = res[1] || null;
      if (sp) {
        c.specs = sp.list || {};
        c.sessionTypes = sp.sessionTypes || {};
        c.sessionsBySpecialty = sp.sessionsBySpecialty || {};
        c.bookingStatus = sp.bookingStatus || {};
      }
      if (list.length) { c.list = list; c.loaded = true; }
      k.data = list.filter(function (p) { return p.email === k.email; })[0] || k.data || null;
      k.loaded = true; k.loading = false;
      k.error = k.data ? null : 'missing';
      render();
    }).catch(function () {
      k.loaded = true; k.loading = false; k.error = 'read';
      render();
    });
  }

  function bookDayOpts(cur) {
    var out = '';
    for (var d = 1; d <= 31; d++) {
      out += '<option value="' + d + '"' + (String(cur) === String(d) ? ' selected' : '') + '>' + d + '</option>';
    }
    return out;
  }

  function bookMonthOpts(cur) {
    return OB_MONTHS.map(function (m, i) {
      var v = i + 1;
      return '<option value="' + v + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + h(m) + '</option>';
    }).join('');
  }

  function bookYearOpts(cur) {
    var out = '', now = new Date().getFullYear();
    for (var y = now; y <= now + 2; y++) {
      out += '<option value="' + y + '"' + (String(cur) === String(y) ? ' selected' : '') + '>' + y + '</option>';
    }
    return out;
  }

  function bookDateISO(b) {
    var d = Number(b.day), m = Number(b.month), y = Number(b.year);
    if (!d || !m || !y) return '';
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return y + '-' + pad(m) + '-' + pad(d);
  }

  function coachSessionTypes(p) {
    var c = state.coaches;
    var out = [];
    (p.specialties || []).forEach(function (k) {
      var types = (c.sessionsBySpecialty || {})[k] || [];
      types.forEach(function (t) { if (out.indexOf(t) === -1) out.push(t); });
    });
    return out;
  }

  function screenCoach() {
    var k = state.coach = withDefaults(state.coach, {
      email: '', data: null, loaded: false, loading: false, error: null,
      booking: { type: '', day: '', month: '', year: '', note: '' }, sending: false, msg: '', sent: false
    });
    if (!k.booking) k.booking = { type: '', day: '', month: '', year: '', note: '' };
    var c = state.coaches || {};
    var specs = c.specs || {};
    var p = k.data;
    var back = '<button type="button" class="v6-back" data-go="coaches">' + ico('chevR') + '</button>';

    if (!p) {
      var msg = k.loading ? 'جارٍ تجهيز الملف…'
        : (k.error === 'offline' ? 'يظهر الملف بعد تسجيل الدخول.'
          : (k.error === 'missing' ? 'هذا المتخصص غير متاح الآن.' : 'تعذّر قراءة الملف. حاول مرة أخرى.'));
      return '<div class="v6-head"><div class="v6-hl"><small>' + L('المتخصص', 'Specialist') + '</small><h1>الملف الشخصي</h1></div>' + back + '</div>' +
        '<div class="v6-card v6-empty-card"><span class="v6-empty-ico">' + ico('warn') + '</span><p class="v6-hint">' + h(msg) + '</p>' +
        (k.error && k.error !== 'offline' ? '<button type="button" class="v6-btn block" data-creload="1">حاول مرة أخرى</button>' : '') + '</div>';
    }

    var rating = p.rating && p.rating.count
      ? '<span class="v6-rate">' + ico('star') + p.rating.avg.toFixed(1) + ' <em>(' + p.rating.count + ')</em></span>'
      : '<span class="v6-rate v6-rate-none">لا يوجد تقييم بعد</span>';

    var nClients = Number(p.clients) || 0;
    var nRatings = (p.rating && Number(p.rating.count)) || 0;
    var numbers = (nClients > 0 || nRatings > 0)
      ? '<div class="v6-nums">' +
        (nClients > 0 ? '<div class="v6-num"><strong>' + nClients + '</strong><span>عميل</span></div>' : '') +
        (nRatings > 0 ? '<div class="v6-num"><strong>' + nRatings + '</strong><span>تقييم</span></div>' +
          '<div class="v6-num"><strong>' + p.rating.avg.toFixed(1) + '</strong><span>المتوسط</span></div>' : '') +
        '</div>'
      : '';

    var work = p.work && (p.work.place || p.work.gov || p.work.type)
      ? '<section class="v6-card"><div class="v6-card-h"><b>' + ico('pin') + ' مكان العمل</b></div>' +
        '<p class="v6-bio">' + h([p.work.place, p.work.gov].filter(Boolean).join(' — ') || 'غير محدد') + '</p></section>'
      : '';

    var bio = p.bio || p.bioEn
      ? '<section class="v6-card"><div class="v6-card-h"><b>نبذة</b></div><p class="v6-bio">' + h(p.bio || p.bioEn) + '</p></section>'
      : '';

    var certs = p.certs
      ? '<section class="v6-card"><div class="v6-card-h"><b>شهادات وإنجازات</b></div><p class="v6-bio">' + h(p.certs) + '</p></section>'
      : '';

    var reviews = (p.reviews && p.reviews.length)
      ? '<section class="v6-card"><div class="v6-card-h"><b>تقييمات العملاء</b></div><div class="v6-list">' +
        p.reviews.slice(0, 4).map(function (r) {
          return '<div class="v6-rev"><div class="v6-rev-h">' + avatarHtml(r.photo || r.clientPhoto, r.name || 'عميل') +
            '<b>' + h(displayName(r.name) || 'عميل') + '</b>' +
            '<span class="v6-rate">' + ico('star') + r.rating + '</span></div>' +
            '<p>' + h(r.comment) + '</p></div>';
        }).join('') + '</div></section>'
      : '';

    var types = coachSessionTypes(p);
    var booking = '';
    if (!types.length) {
      booking = '<section class="v6-card v6-book"><div class="v6-card-h"><b>' + ico('calendar') + ' الحجز</b></div>' +
        '<p class="v6-hint">لا توجد جلسات متاحة للحجز الآن. يمكنك التواصل مع المتخصص مباشرة.</p>' +
        (p.email
          ? '<a class="v6-btn block" href="mailto:' + h(p.email) + '">' + ico('users') + ' تواصل مع المتخصص</a>'
          : '') +
        '</section>';
    }
    if (types.length) {
      var opts = types.map(function (t) {
        var st = (c.sessionTypes || {})[t] || {};
        var label = (st.ar || t) + (st.minutes ? ' — ' + st.minutes + ' دقيقة' : '');
        return '<option value="' + h(t) + '"' + (k.booking.type === t ? ' selected' : '') + '>' + h(label) + '</option>';
      }).join('');
      booking = '<section class="v6-card v6-book">' +
        '<div class="v6-card-h"><b>' + ico('calendar') + ' احجز جلسة</b></div>' +
        (k.sent
          ? '<p class="v6-ok">' + ico('check') + ' وصل طلب الحجز. سيؤكده المتخصص معك.</p>'
          : '<div class="v6-field"><label>نوع الجلسة</label><select class="v6-in" data-book="type"><option value="">— اختر —</option>' + opts + '</select></div>' +
            '<div class="v6-field"><label>التاريخ</label><div class="v6-three">' +
              '<select class="v6-in" data-book="day"><option value="">اليوم</option>' + bookDayOpts(k.booking.day) + '</select>' +
              '<select class="v6-in" data-book="month"><option value="">الشهر</option>' + bookMonthOpts(k.booking.month) + '</select>' +
              '<select class="v6-in" data-book="year"><option value="">السنة</option>' + bookYearOpts(k.booking.year) + '</select>' +
            '</div></div>' +
            '<div class="v6-field"><label>ملاحظة (اختياري)</label><textarea class="v6-in" data-book="note" rows="2">' + h(k.booking.note) + '</textarea></div>' +
            (k.msg ? '<p class="v6-note v6-note-warn">' + h(k.msg) + '</p>' : '') +
            '<button type="button" class="v6-btn block" data-booksubmit="1"' + (k.sending ? ' disabled' : '') + '>' +
              (k.sending ? 'جارٍ الإرسال…' : 'أرسل طلب الحجز') + '</button>') +
        '</section>';
    }

    /* لو اللي فاتح الملف هو صاحبه (المدرب) → مدخل لوحة الالتزام. العميل مش بيشوفه. */
    var meEmail = (window.AdamV6Data && window.AdamV6Data.email) ? String(window.AdamV6Data.email() || '').toLowerCase() : '';
    var dashBtn = (meEmail && p.email && meEmail === String(p.email).toLowerCase())
      ? '<button type="button" class="v6-btn block v6-dash" data-go="adherence">' + ico('trend') + ' لوحة الالتزام</button>'
      : '';
    return '<div class="v6-head">' +
        '<div class="v6-hl"><small>' + L('المتخصص', 'Specialist') + '</small>' +
        '<h1>' + h(displayName(p.name)) + '</h1></div>' + back + '</div>' +
      dashBtn + '<section class="v6-card v6-coach-head">' +
        avatarHtml(p.photo, p.name, 'v6-av-lg') +
        '<div class="v6-coach-t"><div class="v6-spec-chips">' +
          '<span class="v6-spec">' + h(specName(providerPrimary(p), specs)) + '</span>' +
        '</div>' + rating + '</div>' +
      '</section>' +
      numbers + bio + work + certs + booking + reviews;
  }

  function wireCoaches(root) {
    var q = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    q('[data-coach]').forEach(function (b) {
      b.addEventListener('click', function () { openCoach(b.dataset.coach); });
    });
    q('[data-cspec]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.coaches.spec = b.dataset.cspec || '';
        render();
      });
    });
    q('[data-coachq]').forEach(function (el) {
      el.addEventListener('input', function () { state.coaches.q = el.value; });
      el.addEventListener('change', function () { state.coaches.q = el.value; render(); });
    });
    q('[data-creload]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (state.screen === 'coach') { state.coach.loaded = false; loadCoach(); render(); }
        else { state.coaches.loaded = false; loadCoaches(); }
      });
    });
    q('[data-book]').forEach(function (el) {
      var key = el.dataset.book;
      var set = function () { state.coach.booking[key] = el.value; };
      el.addEventListener('input', set);
      el.addEventListener('change', set);
    });
    q('[data-booksubmit]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = state.coach, p = k.data;
        if (!p) return;
        var iso = bookDateISO(k.booking);
        if (!k.booking.type || !iso) { k.msg = 'اختر نوع الجلسة والتاريخ.'; render(); return; }
        if (!window.AdamV6Data || !window.AdamV6Data.book) { k.msg = 'الحجز يتطلب تسجيل الدخول.'; render(); return; }
        k.sending = true; k.msg = '';
        render();
        window.AdamV6Data.book({
          providerEmail: p.email,
          specialty: p.specialties[0] || '',
          sessionType: k.booking.type,
          date: iso,
          note: k.booking.note
        }).then(function (res) {
          k.sending = false;
          if (res && res.ok) { k.sent = true; k.msg = ''; } else { k.msg = 'تعذّر إرسال الطلب. حاول مرة أخرى.'; }
          render();
        }).catch(function () {
          k.sending = false; k.msg = 'تعذّر إرسال الطلب. حاول مرة أخرى.';
          render();
        });
      });
    });
  }

  /* ---------- اختار فريقك (شاشة مستقلة) ----------
     نفس مكان الحفظ القديم: clients/{email} {team, teamEmails, coachEmail}
     المتخصصون من نفس مصدر قايمة المدربين، والتخصصات من providers.js */
  function loadTeamPick() {
    var t = state.teamPick;
    if (t.loading) return;
    if (!window.AdamV6Data || !window.AdamV6Data.loadProviders) {
      t.loaded = true; t.error = 'offline';
      return;
    }
    t.loading = true; t.error = null;
    render();
    var jobs = [window.AdamV6Data.loadProviders()];
    if (window.AdamV6Data.specialties) jobs.push(window.AdamV6Data.specialties().catch(function () { return null; }));
    Promise.all(jobs).then(function (res) {
      var out = res[0] || {};
      var sp = res[1] || null;
      t.list = out.list || [];
      t.error = out.error ? 'read' : null;
      if (sp) {
        t.specs = sp.list || {};
        t.sessionTypes = sp.sessionTypes || {};
      }
      var saved = (window.AdamV6Data && window.AdamV6Data.client && window.AdamV6Data.client.team) || {};
      if (!t.touched && saved && typeof saved === 'object') {
        t.team = Object.assign({}, saved);
        t.before = Object.assign({}, saved);
      }
      t.loading = false; t.loaded = true;
      render();
    }).catch(function () {
      t.loading = false; t.loaded = true; t.error = 'read';
      render();
    });
  }

  /* سطر واحد يقول الدور بيعمل إيه للعميل */
  var SPEC_LINE = {
    coach: 'يبني برنامجك ويعدّله على نتائجك.',
    nutritionist: 'يظبط أكلك وسعراتك حسب هدفك.',
    rehab: 'يرجّعك للتمرين بعد إصابة، ويعدّل البرنامج.',
    physio: 'جلسات علاج طبيعي وتقييم للإصابة.',
    ortho: 'طبيب عظام للفحص والإذن بالتمرين.',
    radiology: 'أشعة وتصوير لتشخيص الإصابة.',
    sports_medicine: 'طب رياضي للفحص والمتابعة.',
    psychologist: 'دعم نفسي للالتزام والضغط.',
    massage: 'جلسات مساج واستشفاء.',
    pharmacist: 'مراجعة الأدوية والمكمّلات.',
    doctor: 'استشارة طبية عامة.'
  };

  /* الاقتراح من إجابات العميل نفسها. مفيش إجابة واضحة = مفيش اقتراح. */
  function teamSuggestions(list, specs) {
    var cl = (window.AdamV6Data && window.AdamV6Data.client) || null;
    if (!cl) return [];
    var goals = cl.goals || [];
    var focus = cl.focus || [];
    var conds = cl.conditions || [];
    var pain = !!cl.painFlag;
    var has = function (k) {
      return (list || []).some(function (p) { return providerPrimary(p) === k; });
    };
    var used = {};
    var best = function (k) {
      var people = (list || []).filter(function (p) {
        return providerPrimary(p) === k && !used[String(p.email).toLowerCase()];
      });
      people.sort(function (a, b) {
        var pa = /^(data:image\/|https:\/\/)/.test(a.photo || '') ? 1 : 0;
        var pb = /^(data:image\/|https:\/\/)/.test(b.photo || '') ? 1 : 0;
        if (pb !== pa) return pb - pa;
        var ra = (a.rating && a.rating.count) ? a.rating.avg : 0;
        var rb = (b.rating && b.rating.count) ? b.rating.avg : 0;
        if (rb !== ra) return rb - ra;
        return (Number(b.clients) || 0) - (Number(a.clients) || 0);
      });
      if (people[0]) used[String(people[0].email).toLowerCase()] = true;
      return people[0] || null;
    };
    var out = [];
    if (pain && has('rehab')) {
      out.push({ key: 'rehab', p: best('rehab'), why: 'لأنك ذكرت ألمًا يمنعك من التمرين الآن.' });
    } else if (conds.length && has('rehab')) {
      out.push({ key: 'rehab', p: best('rehab'), why: 'لأن لديك حالة صحية ذكرتها في إجاباتك.' });
    } else if (goals.indexOf('rehab_recovery') !== -1 && has('rehab')) {
      out.push({ key: 'rehab', p: best('rehab'), why: 'لأن هدفك التأهيل والتعافي.' });
    }
    if (goals.indexOf('lose_weight') !== -1 && has('nutritionist')) {
      out.push({ key: 'nutritionist', p: best('nutritionist'), why: 'لأن هدفك خسارة الوزن.' });
    } else if (focus.indexOf('nutrition') !== -1 && has('nutritionist')) {
      out.push({ key: 'nutritionist', p: best('nutritionist'), why: 'لأنك اخترت العمل على التغذية.' });
    }
    if (goals.indexOf('build_muscle') !== -1 && has('coach')) {
      out.push({ key: 'coach', p: best('coach'), why: 'لأن هدفك بناء العضل.' });
    } else if (goals.indexOf('performance') !== -1 && has('coach')) {
      out.push({ key: 'coach', p: best('coach'), why: 'لأن هدفك الأداء الرياضي.' });
    } else if (focus.indexOf('training') !== -1 && has('coach')) {
      out.push({ key: 'coach', p: best('coach'), why: 'لأنك اخترت العمل على التدريب.' });
    }
    return out.filter(function (x) { return !!x.p; }).slice(0, 3);
  }

  function teamPickCount(t) {
    return Object.keys(t.team || {}).filter(function (k) { return !!t.team[k]; }).length;
  }

  /* ---------- اختيار الفريق: شاشة قرار واحدة + شاشة اختيار منفصلة ---------- */
  function teamPickState() {
    var t = state.teamPick = withDefaults(state.teamPick, {
      list: [], specs: {}, sessionTypes: {}, team: {}, before: {},
      loaded: false, loading: false, error: null, touched: false, saving: false, msg: '', saved: false, confirm: null
    });
    var list = visibleProviders(t.list);
    buildAvMap(list.map(function (p) { return displayName(p.name); }));
    var specs = t.specs || {};
    var bySpec = {}, byEmail = {};
    list.forEach(function (p) {
      var k = providerPrimary(p);
      if (k) { if (!bySpec[k]) bySpec[k] = []; bySpec[k].push(p); }
      byEmail[String(p.email || '').toLowerCase()] = p;
    });
    var order = Object.keys(specs).length ? Object.keys(specs) : Object.keys(bySpec);
    return { t: t, list: list, specs: specs, bySpec: bySpec, byEmail: byEmail, order: order,
      sug: teamSuggestions(list, specs) };
  }

  function teamShortName(p) {
    return displayName(String((p && p.name) || '').split(/\s+/).slice(0, 2).join(' ')).trim();
  }

  function teamHead(step, title, backAttr) {
    var t = state.teamPick;
    var picked = teamPickCount(t);
    var list = visibleProviders(t.list);
    return '<div class="v6-obtop"><button type="button" class="v6-obback" ' + backAttr + '>' +
        ico('chevR') + '<span>رجوع</span></button></div>' +
      '<div class="v6-head">' +
        '<div class="v6-hl"><small>خطوة 6 من 7</small><h1>' + L(title, 'Pick your team') + '</h1></div>' +
      '</div>' +
      '<div class="v6-obbar"><i style="width:' + Math.round((6 / 7) * 100) + '%"></i></div>';
  }

  function teamEmptyCard(t, list) {
    var msg, icon;
    if (t.loading) { msg = 'جارٍ تجهيز القائمة…'; icon = 'refresh'; }
    else if (t.error === 'offline') { msg = 'يلزم تسجيل الدخول لعرض المتخصصين.'; icon = 'users'; }
    else if (t.error) { msg = 'تعذّر قراءة قائمة المتخصصين. حاول مرة أخرى.'; icon = 'warn'; }
    else { msg = 'لا يوجد متخصصون متاحون بعد. سيظهرون هنا فور انضمامهم.'; icon = 'users'; }
    return '<div class="v6-card v6-empty-card"><span class="v6-empty-ico">' + ico(icon) + '</span>' +
      '<div class="v6-card-h"><b>' + L('فريقك', 'Your team') + '</b></div>' +
      '<p class="v6-hint">' + h(msg) + '</p>' +
      (t.error && t.error !== 'offline' ? '<button type="button" class="v6-btn block" data-treload="1">حاول مرة أخرى</button>' : '') +
      '</div>';
  }

  function teamSaveCta(t) {
    return '<div class="v6-cta v6-cta-dock"><div class="v6-cta-row">' +
      '<button type="button" class="v6-btn-next" data-tsave="1"' + (t.saving ? ' disabled' : '') + '>' +
        (t.saving ? 'جارٍ الحفظ…' : (t.saved ? 'تم الحفظ' : 'احفظ فريقي')) + ico('check') +
      '</button>' +
      '<button type="button" class="v6-btn ghost" data-tskip="1">' + L('تخطّي الآن', 'Skip for now') + '</button>' +
      '</div>' +
      (t.msg ? '<p class="v6-note v6-note-warn">' + h(t.msg) + '</p>' : '') + '</div>';
  }

  function teamConfirmBox(t, specs, byEmail) {
    if (!t.confirm) return '';
    var c = t.confirm;
    var fromName = teamShortName(byEmail[String(c.fromEmail || '').toLowerCase()]);
    return '<div class="v6-conf"><div class="v6-conf-card">' +
      '<b>استبدال المتخصص؟</b>' +
      '<p>قسم «' + h(specName(c.key, specs)) + '» يضم ' + h(fromName || 'شخصًا آخر') + ' بالفعل. ' +
        'إذا أضفت ' + h(c.name) + ' فسيحل محلّه في فريقك.</p>' +
      '<div class="v6-conf-row">' +
        '<button type="button" class="v6-btn-next" data-tconfyes="1">استبدل</button>' +
        '<button type="button" class="v6-btn ghost" data-tconfno="1">إلغاء</button>' +
      '</div></div></div>';
  }

  /* الشاشة اللي القرار فيها: فريقك المقترح + زر واحد */
  function screenTeamPick() {
    var S = teamPickState();
    var t = S.t, list = S.list, specs = S.specs, byEmail = S.byEmail;
    var head = teamHead(6, 'اختر فريقك', 'data-tback="1"');
    if (t.loading || !list.length) return head + teamEmptyCard(t, list);

    var sugBy = {};
    S.sug.forEach(function (x) { sugBy[x.key] = x; });
    var rows = S.order.map(function (key) {
      var chosen = t.team[key];
      var p = chosen ? byEmail[String(chosen).toLowerCase()] : null;
      var fromSug = false;
      if (!p && sugBy[key]) { p = sugBy[key].p; fromSug = true; }
      if (!p) return '';
      var why = (sugBy[key] && sugBy[key].p.email === p.email) ? sugBy[key].why : '';
      return '<div class="v6-sugrow on">' + avatarHtml(p.photo, displayName(p.name)) +
        '<div class="v6-sugt"><b>' + h(displayName(p.name)) + '</b>' +
          '<small>' + h(specName(key, specs)) + '</small>' +
          (why ? '<em>' + h(why) + '</em>' : '') + '</div></div>';
    }).join('');

    var body = '<section class="v6-card">' +
        '<div class="v6-card-h"><b>' + ico('users') + ' ' + L('فريقك المقترح', 'Your suggested team') + '</b></div>' +
        (rows || '<p class="v6-hint">لم نجد اقتراحًا مناسبًا بعد. اختر بنفسك من قائمة المتخصصين.</p>') +
      '</section>' +
      '<button type="button" class="v6-btn ghost block" data-tedit="1">' +
        (rows ? 'غيّر أو أضف أعضاء' : 'اختر بنفسك') + '</button>';

    return head + body + teamSaveCta(t) + teamConfirmBox(t, specs, byEmail);
  }

  /* شاشة الاختيار: الأقسام والكروت — بتتفتح من «غيّر» */
  function screenTeamEdit() {
    var S = teamPickState();
    var t = S.t, list = S.list, specs = S.specs, byEmail = S.byEmail;
    var head = teamHead(6, 'اختر فريقك', 'data-tdone="1"');
    if (t.loading || !list.length) return head + teamEmptyCard(t, list);

    var sections = S.order.filter(function (k) { return (S.bySpec[k] || []).length; }).map(function (key) {
      var people = S.bySpec[key];
      var cards = people.map(function (p) {
        var on = t.team[key] === p.email;
        var rating = (p.rating && p.rating.count)
          ? '<span class="v6-rate">' + ico('star') + p.rating.avg.toFixed(1) + '</span>'
          : '';
        return '<div class="v6-pick' + (on ? ' on' : '') + '">' +
          '<button type="button" class="v6-pick-b" data-tpick="' + h(key) + '" data-temail="' + h(p.email) + '" data-tname="' + h(displayName(p.name)) + '" aria-pressed="' + on + '">' +
            '<span class="v6-pick-avw">' + avatarHtml(p.photo, p.name, 'v6-av-pick') +
              (on ? '<i class="v6-pick-chk">' + ico('check') + '</i>' : '') + '</span>' +
            '<b>' + h(teamShortName(p)) + '</b>' +
            (rating || '') +
          '</button>' +
          '<button type="button" class="v6-pick-i" data-topen="' + h(p.email) + '">الملف</button>' +
        '</div>';
      }).join('');
      return '<div class="v6-cat"><h2>' + h(specName(key, specs)) + '</h2>' +
          '<span class="v6-cat-line"></span></div>' +
        (SPEC_LINE[key] ? '<p class="v6-specline">' + h(SPEC_LINE[key]) + '</p>' : '') +
        '<div class="v6-picks">' + cards + '</div>';
    }).join('');

    var chosen = S.order.filter(function (k) { return !!t.team[k]; });
    var summary = '';
    if (chosen.length) {
      summary = '<section class="v6-card v6-team-sum"><div class="v6-card-h"><b>' + ico('users') + ' ' +
          L('فريقك المختار', 'Your picked team') + '</b></div>' +
        '<div class="v6-sum-chips">' + chosen.map(function (k) {
          var p = byEmail[String(t.team[k]).toLowerCase()];
          if (!p) return '';
          return '<span class="v6-sum-chip">' + avatarHtml(p.photo, displayName(p.name)) +
            '<i>' + h(displayName(p.name)) + '</i><em>' + h(specName(k, specs)) + '</em></span>';
        }).join('') + '</div></section>';
    }

    var cta = '<div class="v6-cta v6-cta-dock"><div class="v6-cta-row">' +
      '<button type="button" class="v6-btn-next" data-tdone="1">تم' + ico('check') + '</button></div></div>';

    return head + sections + summary + cta + teamConfirmBox(t, specs, byEmail);
  }

  function wireTeamPick(root) {
    var q = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    var t = state.teamPick;
    q('[data-tedit]').forEach(function (b) {
      b.addEventListener('click', function () { state.screen = 'team-edit'; render(); });
    });
    q('[data-tdone]').forEach(function (b) {
      b.addEventListener('click', function () { state.screen = 'team-pick'; render(); });
    });
    q('[data-tpick]').forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.dataset.tpick, email = b.dataset.temail;
        t.touched = true;
        if (t.team[key] === email) {
          /* نفس الشخص → نشيله */
          delete t.team[key];
          t.confirm = null;
        } else if (t.team[key]) {
          /* الدور متملي بشخص تاني → مفيش استبدال من غير ما العميل يوافق */
          t.confirm = { key: key, email: email, name: b.dataset.tname || '', fromEmail: t.team[key] };
        } else {
          t.team[key] = email;
        }
        render();
      });
    });
    q('[data-tconfyes]').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = t.confirm;
        if (!c) return;
        t.touched = true;
        t.team[c.key] = c.email;
        t.confirm = null;
        render();
      });
    });
    q('[data-tconfno]').forEach(function (b) {
      b.addEventListener('click', function () { t.confirm = null; render(); });
    });
    q('[data-tback]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.ob.step = OB_STEPS.length - 1;
        state.ob.msg = '';
        state.screen = 'onboarding';
        render();
      });
    });
    q('[data-topen]').forEach(function (b) {
      b.addEventListener('click', function () { openCoach(b.dataset.topen); });
    });
    q('[data-treload]').forEach(function (b) {
      b.addEventListener('click', function () { t.loaded = false; loadTeamPick(); });
    });
    q('[data-tsave]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!window.AdamV6Data || !window.AdamV6Data.saveTeam) { t.msg = 'الحفظ يتطلب تسجيل الدخول.'; render(); return; }
        t.saving = true; t.msg = '';
        render();
        window.AdamV6Data.saveTeam({ team: t.team, before: t.before }).then(function (res) {
          t.saving = false;
          if (res && res.ok) {
            t.saved = true; t.before = Object.assign({}, t.team); t.msg = '';
            state.screen = 'ready';
          }
          else { t.msg = 'تعذّر حفظ فريقك. حاول مرة أخرى.'; }
          render();
        }).catch(function () {
          t.saving = false; t.msg = 'تعذّر حفظ فريقك. حاول مرة أخرى.';
          render();
        });
      });
    });
    q('[data-tskip]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!window.AdamV6Data || !window.AdamV6Data.saveTeam) { t.msg = 'الحفظ يتطلب تسجيل الدخول.'; render(); return; }
        t.saving = true; render();
        window.AdamV6Data.saveTeam({ team: {}, before: t.before, onboarded: true }).then(function () {
          t.saving = false; t.msg = ''; t.team = {};
          state.screen = 'ready';
          render();
        }).catch(function () { t.saving = false; render(); });
      });
    });
  }

  /* ---------------- الرسم ---------------- */
  function render() {
    if (!host) return;
    var body = '';
    if (state.screen === 'home') body = screenHome();
    else if (state.screen === 'muscle') body = screenMuscle();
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
    /* مش من الشاشات المعروفة → دور في شاشات الوكلا (window.ADAMV6_SCREENS) */
    var ext = extDef(state.screen);
    if (ext) body = ext.render(screenCtx());
    var hasCta = ['muscle', 'sport', 'tools', 'workout', 'complete'].indexOf(state.screen) !== -1 || !!(ext && ext.cta);
    host.className = 'v6-app' + (hasCta ? ' has-cta' : '');
    host.setAttribute('dir', state.lang === 'ar' ? 'rtl' : 'ltr');
    var extNav = ext ? ((ext.nav && state.tabId === ext.nav) ? ext.nav : '') : undefined;
    host.innerHTML = statusBar() + '<div class="v6-body">' + body + '</div>' + navBar(extNav);
    wire();
    /* الأرقام لاتينية 0-9 — مفيش لفّ للشجرة بعد الرندر (قرار 7 ديسمبر) */
    placeGlow(host);
    /* onMount بعد placeGlow: الشاشة الخارجية بتلاقي الهيكل جاهز ومحدد */
    if (ext && typeof ext.onMount === 'function') {
      try { ext.onMount(host.querySelector('.v6-body') || host, screenCtx()); }
      catch (e) { if (window.console) console.error('ADAMV6_SCREENS[' + state.screen + '].onMount', e); }
    }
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
        var target = b.dataset.go;
        /* لوحة الالتزام: بنجيب صفوف العملاء من Firestore قبل ما نرسم */
        if (target === 'adherence' && window.AdamV6Data && window.AdamV6Data.loadAdherence) {
          if (!state.adhClients) state.adhClients = [];
          window.AdamV6Data.loadAdherence().then(function (rows) {
            state.adhClients = rows || [];
            if (state.screen === 'adherence') render();
          }).catch(function () { /* الشاشة هتفضل فاضية بدل ما تقع */ });
        }
        state.screen = target; state.nav = b.dataset.nav || ''; render();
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
    q('[data-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        var el = host.querySelector('#v6-cat-' + b.dataset.cat);
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
        var nt = b.dataset.next;
        if (goExt(nt, 'train')) {
          if (typeof opts.onNext === 'function') opts.onNext(state.picked.slice(), state.sex);
          if (typeof opts.onScreen === 'function') opts.onScreen(nt);
          return;
        }
        state.screen = nt; state.nav = 'train'; render();
        if (typeof opts.onNext === 'function') opts.onNext(state.picked.slice(), state.sex);
        if (typeof opts.onScreen === 'function') opts.onScreen(state.screen);
      });
    });
    q('[data-back]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.dataset.back;
        if (t === 'home') { state.screen = 'home'; state.nav = 'today'; render(); return; }
        var back = (t === 'sport') ? 'sport' : (t === 'tools' ? 'tools' : 'muscle2');
        if (goExt(back, 'train')) return;
        state.screen = (t === 'sport') ? 'sport' : (t === 'tools' ? 'tools' : 'muscle');
        render();
      });
    });
    q('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        var gt = b.dataset.go || 'home';
        if (goExt(gt)) { if (typeof opts.onScreen === 'function') opts.onScreen(gt); return; }
        state.screen = gt; render();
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
        /* التبويبات اللي بقت على شاشات مسجّلة (تمرين/تقدّمي/أكلي/فريقي)
           بتروح للشاشة الجديدة من الراوتر. */
        if (goExt(NAV_SCREEN[id] || 'home', id)) {
          if (typeof opts.onScreen === 'function') opts.onScreen(NAV_SCREEN[id]);
          return;
        }
        /* «فريقي» في التطبيق القديم = محادثة الفريق والمساعد الذكي، مش لوحة نقاط.
           بنفتح المحادثة نفسها بدل ما نعرض لوحة v6. */
        if (id === 'team' && window.__adamV6Old) { window.__adamV6Old('teamchat'); return; }
        /* «اليوم» = الرئيسية. goExt بترجع false لأن home مش شاشة مسجّلة، فكانت
           بتوقع على شاشة التطبيق القديم (البوكينجز). بنرسم الرئيسية هنا. */
        if (id === 'today') {
          state.nav = 'today'; state.tabId = 'today'; state.screen = 'home'; render();
          if (typeof opts.onScreen === 'function') opts.onScreen('home');
          return;
        }
        if (typeof opts.onNav === 'function' && opts.onNav(id) === false) return;
        state.nav = id;
        state.tabId = id;
        state.screen = NAV_SCREEN[id] || 'home';
        render();
        if (typeof opts.onScreen === 'function') opts.onScreen(state.screen);
      });
    });
  }

  /* الأرقام لاتينية 0-9 في التطبيق كله (قرار 7 ديسمبر) — مفيش أي محوّل أرقام. */
  /* شبكة أمان: أي رقم عربي-هندي جاي من الداتا (Firestore) بيتحوّل لاتيني قبل الرسم.
     النطاق مبني من أكواد الحروف — مفيش حرف رقم عربي-هندي مكتوب في الملف. */
  var AR_INDIC_RE = new RegExp('[' + String.fromCharCode(0x0660) + '-' + String.fromCharCode(0x0669) + ']', 'g');
  function latDigits(s) {
    return String(s == null ? '' : s).replace(AR_INDIC_RE, function (ch) {
      return String(ch.charCodeAt(0) - 0x0660);
    });
  }

  /* ---------------- الواجهة العامة ---------------- */
  var API = {
    mount: function (el, o) {
      host = el; opts = Object.assign({ status: false }, o || {});
      /* صور المكتبة: لو الصورة ناقصة، بدّلها بمربع حرف بدل أيقونة مكسورة.
         حدث error مش بيطلع لفوق، فالـcapture إجباري. بيتسجّل مرة واحدة بس
         على الـhost عشان ما يتراكمش مع كل render. */
      if (host && !host.__v6ImgFallback && host.addEventListener) {
        host.__v6ImgFallback = true;
        host.addEventListener('error', function (e) {
          var img = e.target;
          if (!img || img.tagName !== 'IMG' || img.dataset.phDone) return;
          img.dataset.phDone = '1';
          /* الصورة ممكن تكون اتحمّلت بعد الخطأ (الـonerror بيصلّح الـsrc)، فبنستنى
             دورة واحدة ونشوف naturalWidth قبل ما نستبدلها — ما نضيّعش صورة سليمة. */
          setTimeout(function () {
          if (img.naturalWidth > 0) { img.dataset.phDone = ''; return; }
          var label = (img.getAttribute('alt') || '').trim().charAt(0) || '·';
          var r = img.getBoundingClientRect ? img.getBoundingClientRect() : { width: 0, height: 0 };
          var w = Math.round(r.width || 0), h = Math.round(r.height || 0);
          /* صورة مقاسها صفر = مش ظاهرة أصلاً؛ سيبها في حالها */
          if (!w) return;
          var ph = document.createElement('span');
          /* الصور الكبيرة (صورة التمرين) بتاخد الكلاس الممتد، والصغيرة
             (أفاتار/مصغّرة) بتاخد مقاسها هي — عشان ما توسّعش الصف */
          ph.className = 'v6-thumb v6-thumb-ph' + (w >= 120 ? ' v6-ph-fill' : '');
          ph.setAttribute('aria-hidden', 'true');
          if (w < 120) { ph.style.width = w + 'px'; ph.style.height = (h || w) + 'px'; ph.style.minHeight = '0'; }
          ph.style.maxWidth = '100%';
          ph.textContent = (w >= 120 ? '' : label); /* الكبيرة: مساحة فاضية بدل نقطة غريبة */
          /* بنخفي الصورة وبنحط البديل جنبها بدل ما نشيلها من الـDOM —
             كود تاني ممكن يكون ماسك نفس العنصر ويقع لو اتشال */
          if (img.parentNode) {
            img.style.display = 'none';
            img.parentNode.insertBefore(ph, img.nextSibling);
          }
          }, 60);
        }, true);
      }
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
      /* الرسم البياني: حجم كل يوم من آخر 7 أيام — من progress.week اللي بيحسبه buildV6Data */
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

  /* ---------------- شاشات مسجّلة -------------
     الشاشات الجديدة بتتسجل من هنا. شاشة الرياضة نفسها مسجّلة بالطريقة
     دي (مسار واحد للشاشات الجديدة كلها) — بترسم screenPick('sport')
     وبتستفيد من نفس wire() وزر «التالي» وعداد المختار. */
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.onboarding = {
    cta: true,
    ar: 'الأسئلة', en: 'Onboarding',
    render: function () { return screenOnboarding(); },
    onMount: function (root) { wireOnboarding(root); }
  };

  window.ADAMV6_SCREENS['team-pick'] = {
    title: 'اختر فريقك',
    cta: true,
    render: function () { return screenTeamPick(); },
    onMount: function (bodyEl, ctx) {
      wireTeamPick(bodyEl);
      var t = state.teamPick;
      if (!t.loaded && !t.loading) loadTeamPick();
    }
  };

  window.ADAMV6_SCREENS['team-edit'] = {
    title: 'اختر فريقك',
    cta: true,
    render: function () { return screenTeamEdit(); },
    onMount: function (bodyEl) {
      wireTeamPick(bodyEl);
      var t = state.teamPick;
      if (!t.loaded && !t.loading) loadTeamPick();
    }
  };

  window.ADAMV6_SCREENS.ready = {
    title: 'برنامجك جاهز',
    cta: true,
    render: function () { return screenReady(); },
    onMount: function (bodyEl) {
      wireOnboarding(bodyEl);
      var t = state.teamPick;
      if (!t.loaded && !t.loading) loadTeamPick();
    }
  };

  window.ADAMV6_SCREENS.coaches = {
    ar: 'المدربون والأخصائيون', en: 'Coaches & specialists',
    render: function () { return screenCoaches(); },
    onMount: function (root) {
      wireCoaches(root);
      if (!state.coaches.loaded && !state.coaches.loading) loadCoaches();
    }
  };

  window.ADAMV6_SCREENS.coach = {
    ar: 'بروفايل المتخصص', en: 'Specialist profile',
    render: function () { return screenCoach(); },
    onMount: function (root) {
      wireCoaches(root);
      if (state.coach.email && !state.coach.loaded && !state.coach.loading) loadCoach();
    }
  };

  window.ADAMV6_SCREENS.sport = {
    nav: 'train',
    cta: true,
    ar: 'الرياضة', en: 'Sport',
    render: function () { return screenPick('sport'); },
    /* الشاشة بترسم بعد ما الكور عمل wire، فبنوصل شرايحها هنا.
       الاختيار بيتحفظ في state وبعدها بنعيد رسم الشاشة من الراوتر. */
    onMount: function (root) {
      var repaint = function () {
        if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go('sport');
      };
      Array.prototype.forEach.call(root.querySelectorAll('[data-sp]'), function (b) {
        b.addEventListener('click', function () {
          var id = b.dataset.sp, i = state.sports.indexOf(id);
          if (i === -1) state.sports.push(id); else state.sports.splice(i, 1);
          repaint();
        });
      });
      Array.prototype.forEach.call(root.querySelectorAll('[data-cat]'), function (b) {
        b.addEventListener('click', function () {
          var el = root.querySelector('#v6-cat-' + b.dataset.cat);
          if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    }
  };
})();
