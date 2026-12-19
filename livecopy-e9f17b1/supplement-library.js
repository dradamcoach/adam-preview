/*
 * ADAM — مكتبة المكملات الغذائية والفيتامينات
 *
 * ⚠️ مهم جدًا:
 * المكتبة دي مرجع تعليمي للمدرب والمتخصص — مش وصفة طبية. الجرعات
 * المكتوبة هي المدى الشائع في المراجع الرياضية للبالغ السليم، وأي حد
 * عنده حالة مرضية أو بياخد دوا أو حامل/مرضعة لازم يرجع لطبيب أو أخصائي
 * تغذية إكلينيكي قبل أي مكمل.
 *
 * القاعدة اللي المفروض تتقال للعميل: الأكل الأول، والمكمل بيسدّ نقص
 * مش بيبني برنامج. مفيش مكمل بيعوّض تمرين وحش أو نوم قليل.
 *
 * cat   = التصنيف
 * dose  = الجرعة الشائعة
 * when  = التوقيت
 * use   = بيستخدم ليه
 * care  = تحذيرات وملاحظات
 * grade = قوة الدليل العلمي: strong / moderate / limited
 */

export const SUPPLEMENT_CATEGORIES = {
  protein:     { ar: 'بروتينات',            en: 'Proteins' },
  performance: { ar: 'أداء وقوة',           en: 'Performance & strength' },
  vitamin:     { ar: 'فيتامينات',           en: 'Vitamins' },
  mineral:     { ar: 'معادن',               en: 'Minerals' },
  fat:         { ar: 'دهون صحية',           en: 'Healthy fats' },
  joint:       { ar: 'مفاصل وأوتار',        en: 'Joints & tendons' },
  recovery:    { ar: 'استشفاء ونوم',        en: 'Recovery & sleep' },
  gut:         { ar: 'هضم',                 en: 'Digestion' },
  weight:      { ar: 'تحكم في الوزن',       en: 'Weight management' },
  hydration:   { ar: 'ترطيب وأملاح',        en: 'Hydration & electrolytes' }
};

export const EVIDENCE_GRADES = {
  strong:   { ar: 'دليل قوي',      en: 'Strong evidence' },
  moderate: { ar: 'دليل متوسط',    en: 'Moderate evidence' },
  limited:  { ar: 'دليل محدود',    en: 'Limited evidence' }
};

export const SUPPLEMENT_LIBRARY = [

  /* ---------------- بروتينات ---------------- */
  {
    id: 'sup_whey', cat: 'protein', icon: '🥤', grade: 'strong',
    ar: 'واي بروتين (مركّز/معزول)', en: 'Whey protein (concentrate / isolate)',
    dose: { ar: '20–40 جم للجرعة', en: '20–40 g per serving' },
    when: { ar: 'بعد التمرين أو في أي وقت لسد احتياج البروتين اليومي', en: 'After training, or any time to hit the daily protein target' },
    use: { ar: 'أسهل طريقة لرفع البروتين اليومي عندما لا يكفي الطعام — يُمتص بسرعة وغني بالليوسين', en: 'The simplest way to raise daily protein when food falls short — fast absorbing and high in leucine' },
    care: { ar: 'من لديه حساسية من اللاكتوز يستعمل الأيزوليت. ليس أفضل من الطعام، لكنه أسهل.', en: 'Use isolate if lactose-intolerant. Not better than food, just more convenient.' }
  },
  {
    id: 'sup_casein', cat: 'protein', icon: '🥛', grade: 'moderate',
    ar: 'كازين', en: 'Casein protein',
    dose: { ar: '25–40 جم', en: '25–40 g' },
    when: { ar: 'قبل النوم أو في فترة طويلة دون أكل', en: 'Before bed, or across a long gap without food' },
    use: { ar: 'بروتين بطيء الهضم يمدّ الجسم بالأحماض الأمينية على مدى ساعات', en: 'Slow-digesting protein giving a steady amino-acid release for hours' },
    care: { ar: 'الزبادي اليوناني والجبن القريش يؤدّيان الغرض نفسه من طعام حقيقي.', en: 'Greek yoghurt and cottage cheese give the same effect from real food.' }
  },
  {
    id: 'sup_plant_protein', cat: 'protein', icon: '🌱', grade: 'moderate',
    ar: 'بروتين نباتي (بازلاء/أرز)', en: 'Plant protein (pea / rice)',
    dose: { ar: '25–40 جم', en: '25–40 g' },
    when: { ar: 'مثل الواي', en: 'Same as whey' },
    use: {
      ar: 'بديل للنباتيين ولمن لديه حساسية من الألبان. مع تمارين المقاومة للمبتدئين، أعطى بروتين الصويا والبازلاء تحسنًا في الكتلة العضلية ودهون الجسم مقاربًا للواي (تحليل تجميعي لـ 5 دراسات، 2026). وفي من تجاوزوا الخمسين، كان أثر البروتين النباتي والحيواني متشابهًا على الكتلة العضلية وقوة القبضة ومعظم مؤشرات الدم (29 تجربة، معظمها صويا مقابل ألبان، 2026).',
      en: 'An option for vegetarians or anyone reacting to dairy. With resistance training in beginners, soy and pea protein gave lean-mass and body-fat changes similar to whey (meta-analysis of 5 studies, 2026). In adults over 50, plant and animal protein had similar effects on lean mass, grip strength and most blood markers (29 trials, mostly soy versus dairy, 2026).'
    },
    care: {
      ar: 'الخلطات (بازلاء + أرز) أفضل من نوع واحد لكي تكتمل الأحماض الأمينية. ملاحظة للأخصائي: معظم الأدلة على مساحيق معزولة (صويا وبازلاء) لا على أطعمة نباتية كاملة، وبروتين الشيا لم يُظهر فائدة في الدراسة الوحيدة المتاحة. المصادر: Callegari وآخرون، J Int Soc Sports Nutr 2026؛ Foscolou وآخرون، Clin Nutr ESPEN 2026.',
      en: 'Blends (pea + rice) beat a single source for a complete amino profile. Note for the specialist: most evidence is on isolated powders (soy, pea), not whole plant foods, and chia protein showed no benefit in the only study available. Sources: Callegari et al., J Int Soc Sports Nutr 2026; Foscolou et al., Clin Nutr ESPEN 2026.'
    }
  },
  {
    id: 'sup_mass_gainer', cat: 'protein', icon: '🍶', grade: 'limited',
    ar: 'ماس جينر', en: 'Mass gainer',
    dose: { ar: 'حسب فرق السعرات المطلوب', en: 'Scaled to the calorie gap' },
    when: { ar: 'بين الوجبات', en: 'Between meals' },
    use: { ar: 'للنحيف جدًا الذي لا يستطيع تناول سعرات كافية', en: 'For a very lean client who cannot eat enough calories' },
    care: { ar: 'معظمه سكر غالي الثمن — الحليب مع الموز والشوفان وزبدة الفول السوداني يؤدي الغرض نفسه بربع الثمن.', en: 'Mostly expensive sugar — milk with banana, oats and peanut butter does the same for a quarter of the price.' }
  },

  /* ---------------- أداء وقوة ---------------- */
  {
    id: 'sup_creatine', cat: 'performance', icon: '💪', grade: 'strong',
    ar: 'كرياتين مونوهيدرات', en: 'Creatine monohydrate',
    dose: { ar: '3–5 جم يوميًا (لا تلزم مرحلة تحميل)', en: '3–5 g daily (no loading phase needed)' },
    when: { ar: 'أي وقت في اليوم، المهم الانتظام', en: 'Any time of day — consistency is what matters' },
    use: { ar: 'أكثر مكمل مدروس في الرياضة: يزيد القوة والقدرة على التكرار وحجم العضلة', en: 'The most researched sports supplement: more strength, more reps, more muscle size' },
    care: { ar: 'يزيد الماء داخل العضلة فيرتفع الوزن 1–2 كجم في البداية — وهذه ليست دهونًا. اشرب ماءً كافيًا.', en: 'It pulls water into muscle so the scale rises 1–2 kg early on — that is not fat. Drink enough water.' }
  },
  {
    id: 'sup_caffeine', cat: 'performance', icon: '☕', grade: 'strong',
    ar: 'كافيين', en: 'Caffeine',
    dose: { ar: '3–6 مجم لكل كيلو من الوزن', en: '3–6 mg per kg of body weight' },
    when: { ar: 'قبل التمرين بـ 45–60 دقيقة', en: '45–60 minutes before training' },
    use: { ar: 'يقلل الإحساس بالمجهود ويحسّن التركيز والأداء في التحمّل والقوة', en: 'Lowers perceived effort and improves focus, endurance and strength output' },
    care: { ar: 'تجنّبه قبل النوم بـ 8 ساعات. من لديه ارتفاع ضغط أو قلق يقلّل الجرعة.', en: 'Avoid within 8 hours of bed. Anyone with hypertension or anxiety should use a lower dose.' }
  },
  {
    id: 'sup_beta_alanine', cat: 'performance', icon: '⚡', grade: 'strong',
    ar: 'بيتا ألانين', en: 'Beta-alanine',
    dose: { ar: '3–5 جم يوميًا مقسّمة', en: '3–5 g daily, split into doses' },
    when: { ar: 'أي وقت — المهم هو التراكم وليس التوقيت', en: 'Any time — accumulation matters, not timing' },
    use: { ar: 'يحسّن الأداء في المجهود الذي يستمر من دقيقة إلى 4 دقائق (السباحة، وعدو 400 و800 متر، والكروس فيت)', en: 'Improves performance in efforts lasting 1–4 minutes (swimming, 400 m and 800 m, CrossFit)' },
    care: { ar: 'يسبب وخزًا خفيفًا في الجلد — عرض طبيعي وغير ضار، وتقسيم الجرعة يقلّله.', en: 'Causes skin tingling — harmless; splitting the dose reduces it.' }
  },
  {
    id: 'sup_citrulline', cat: 'performance', icon: '🍉', grade: 'moderate',
    ar: 'سيترولين مالات', en: 'Citrulline malate',
    dose: { ar: '6–8 جم', en: '6–8 g' },
    when: { ar: 'قبل التمرين بساعة', en: 'One hour before training' },
    use: { ar: 'يزيد تدفق الدم والتحمّل العضلي خلال الحصة التدريبية', en: 'Raises blood flow and muscular endurance within the session' },
    care: { ar: 'تأثيره أوضح في التمارين عالية الحجم منه في الرفعات الثقيلة.', en: 'The effect shows more in high-volume work than in heavy singles.' }
  },
  {
    id: 'sup_bcaa', cat: 'performance', icon: '💊', grade: 'limited',
    ar: 'بي سي إيه إيه (BCAA)', en: 'BCAAs',
    dose: { ar: '5–10 جم', en: '5–10 g' },
    when: { ar: 'حول التمرين', en: 'Around training' },
    use: { ar: 'يُباع على أنه يقلل الهدم العضلي', en: 'Marketed as reducing muscle breakdown' },
    care: { ar: 'إذا كان بروتينك اليومي كافيًا فلا فائدة إضافية تقريبًا — والأفضل إنفاق ثمنه على واي بروتين أو طعام.', en: 'If daily protein is adequate there is almost no added benefit — that money is better spent on whey or food.' }
  },
  {
    id: 'sup_hmb', cat: 'performance', icon: '🧪', grade: 'limited',
    ar: 'إتش إم بي (HMB)', en: 'HMB',
    dose: { ar: '3 جم يوميًا', en: '3 g daily' },
    when: { ar: 'مقسّمة على اليوم', en: 'Split through the day' },
    use: { ar: 'قد يساعد في تقليل فقد العضلة في فترات الراحة أو الإصابة، وعند كبار السن (65+) المصابين بضمور عضلي أو قلة البروتين. وأفضل نتيجة عند كبار السن تأتي مع واي بروتين وتمرين مقاومة، لا وحده.', en: 'May help limit muscle loss during layoffs or injury, and in older adults (65+) with muscle loss (sarcopenia) or low protein intake. In older adults it works best combined with whey protein and resistance training, not on its own.' },
    care: { ar: 'فائدته شبه معدومة للمتدرب المتقدم الذي يتناول بروتينًا كافيًا. لكبار السن: الأساس بروتين كافٍ يوميًا (يحدد الطبيب أو أخصائي التغذية الكمية) مع تمرين مقاومة، والواي وHMB إضافة لا بديل. ومن لديه مرض في الكلى أو الكبد أو يتناول أدوية مزمنة فلا بد من موافقة الطبيب قبل الواي أو HMB. ولا يضيفهما المدرب إلى خطة عميل كبير في السن إلا بعد موافقة الطبيب أو الأخصائي.', en: 'Close to useless for a trained client already eating enough protein. For older adults the foundation is enough daily protein (amount set by the doctor or dietitian) plus resistance training; whey and HMB are add-ons, not substitutes. Anyone with kidney or liver disease or on long-term medication needs a doctor\'s approval before whey or HMB. Coaches should add it to an older client\'s plan only after a doctor or specialist approves.' }
  },
  {
    id: 'sup_nitrate', cat: 'performance', icon: '🥬', grade: 'moderate',
    ar: 'نترات (عصير بنجر)', en: 'Dietary nitrate (beetroot juice)',
    dose: { ar: '300–600 مجم نترات', en: '300–600 mg nitrate' },
    when: { ar: 'قبل السباق بـ 2–3 ساعات', en: '2–3 hours before the race' },
    use: { ar: 'يقلل استهلاك الأكسجين ويحسّن أداء التحمّل', en: 'Lowers oxygen cost and improves endurance performance' },
    care: { ar: 'غسول الفم المطهّر يقلل تأثيره — تجنّبه قبله.', en: 'Antibacterial mouthwash blunts the effect — skip it beforehand.' }
  },

  /* ---------------- فيتامينات ---------------- */
  {
    id: 'sup_vit_d', cat: 'vitamin', icon: '☀️', grade: 'strong',
    ar: 'فيتامين د3', en: 'Vitamin D3',
    dose: { ar: '1000–2000 وحدة يوميًا للمحافظة', en: '1000–2000 IU daily for maintenance' },
    when: { ar: 'مع وجبة فيها دهون', en: 'With a meal containing fat' },
    use: { ar: 'مهم لصحة العظام والعضلات والمناعة — ونقصه منتشر جدًا رغم الشمس', en: 'Key for bone, muscle and immune health — deficiency is very common despite the sun' },
    care: { ar: 'الجرعات العالية (50 ألف وحدة) تكون بتحليل وبقرار من الطبيب، لا باجتهاد شخصي.', en: 'High doses (50,000 IU) need a blood test and a doctor\'s decision, not self-prescription.' }
  },
  {
    id: 'sup_vit_c', cat: 'vitamin', icon: '🍊', grade: 'moderate',
    ar: 'فيتامين سي', en: 'Vitamin C',
    dose: { ar: '200–500 مجم يوميًا', en: '200–500 mg daily' },
    when: { ar: 'مع الطعام', en: 'With food' },
    use: { ar: 'مضاد أكسدة ويساعد في تكوين الكولاجين والمناعة', en: 'An antioxidant that supports collagen formation and immunity' },
    care: { ar: 'الجرعات الضخمة بعد التمرين قد تقلل تكيّف الجسم مع التدريب — التزم بالمدى الطبيعي.', en: 'Mega-doses right after training may blunt training adaptation — stay in the normal range.' }
  },
  {
    id: 'sup_b_complex', cat: 'vitamin', icon: '🅱️', grade: 'moderate',
    ar: 'فيتامينات ب المركّبة', en: 'B-complex vitamins',
    dose: { ar: 'جرعة يومية واحدة', en: 'One daily dose' },
    when: { ar: 'صباحًا مع الفطور', en: 'In the morning with breakfast' },
    use: { ar: 'تعمل في إنتاج الطاقة من الطعام — مهمة للنباتيين ولمن يتناول سعرات قليلة', en: 'Involved in turning food into energy — important for vegetarians and low-calorie diets' },
    care: { ar: 'ب12 تحديدًا ضروري للنباتي الكامل. يصبح لون البول أصفر فاقعًا، وهذا طبيعي.', en: 'B12 specifically is essential for a full vegan. Bright yellow urine is normal.' }
  },
  {
    id: 'sup_vit_b12', cat: 'vitamin', icon: '💉', grade: 'strong',
    ar: 'فيتامين ب12', en: 'Vitamin B12',
    dose: { ar: '250–1000 ميكروجرام', en: '250–1000 mcg' },
    when: { ar: 'صباحًا', en: 'Morning' },
    use: { ar: 'ضروري للدم والأعصاب — ومصدره حيواني فقط', en: 'Essential for blood and nerves — found only in animal foods' },
    care: { ar: 'النباتي الكامل يحتاجه حتمًا، وليس اختياريًا.', en: 'For a full vegan this is mandatory, not optional.' }
  },
  {
    id: 'sup_multivitamin', cat: 'vitamin', icon: '🧃', grade: 'limited',
    ar: 'ملتي فيتامين', en: 'Multivitamin',
    dose: { ar: 'قرص واحد يوميًا', en: 'One tablet daily' },
    when: { ar: 'مع أكبر وجبة', en: 'With the largest meal' },
    use: { ar: 'شبكة أمان لمن طعامه محدود أو يتبع حمية قاسية', en: 'A safety net for a limited diet or an aggressive cut' },
    care: { ar: 'ليس بديلًا عن الخضار والفاكهة، ولا يزيد الأداء إن لم يكن هناك نقص أصلًا.', en: 'Not a substitute for vegetables and fruit, and no performance gain without an actual deficiency.' }
  },

  /* ---------------- معادن ---------------- */
  {
    id: 'sup_magnesium', cat: 'mineral', icon: '🌙', grade: 'moderate',
    ar: 'ماغنيسيوم', en: 'Magnesium',
    dose: { ar: '200–400 مجم', en: '200–400 mg' },
    when: { ar: 'ليلًا قبل النوم', en: 'At night before bed' },
    use: { ar: 'يسهم في انقباض العضلة وفي النوم، ونقصه شائع مع كثرة العرق', en: 'Involved in muscle contraction and sleep; deficiency is common with heavy sweating' },
    care: { ar: 'نوعا السيترات والجلايسينات ألطف على المعدة من الأكسيد.', en: 'Citrate and glycinate sit easier on the stomach than oxide.' }
  },
  {
    id: 'sup_zinc', cat: 'mineral', icon: '🛡️', grade: 'moderate',
    ar: 'زنك', en: 'Zinc',
    dose: { ar: '15–30 مجم', en: '15–30 mg' },
    when: { ar: 'مع الطعام', en: 'With food' },
    use: { ar: 'مهم للمناعة ولالتئام الجروح', en: 'Important for immunity and wound healing' },
    care: { ar: 'الجرعة العالية لفترة طويلة تقلل امتصاص النحاس — لمدة محدودة فقط.', en: 'High doses long-term reduce copper absorption — use for limited periods only.' }
  },
  {
    id: 'sup_iron', cat: 'mineral', icon: '🩸', grade: 'strong',
    ar: 'حديد', en: 'Iron',
    dose: { ar: 'حسب نتيجة التحليل', en: 'Based on blood-test results' },
    when: { ar: 'على معدة فارغة مع فيتامين سي', en: 'On an empty stomach with vitamin C' },
    use: { ar: 'نقصه يضعف أداء التحمّل بوضوح، وهو شائع عند النساء والعدّائين', en: 'A deficiency clearly damages endurance performance; common in women and runners' },
    care: { ar: '⚠️ لا يؤخذ دون تحليل — فالزيادة ضارة فعلًا. القهوة والشاي يقللان امتصاصه.', en: '⚠️ Never take without a blood test — excess is genuinely harmful. Tea and coffee block absorption.' }
  },
  {
    id: 'sup_calcium', cat: 'mineral', icon: '🦴', grade: 'moderate',
    ar: 'كالسيوم', en: 'Calcium',
    dose: { ar: '500–1000 مجم إذا لم يكفِ الطعام', en: '500–1000 mg if diet falls short' },
    when: { ar: 'مقسّمًا على اليوم مع الطعام', en: 'Split through the day with food' },
    use: { ar: 'لصحة العظام، خصوصًا مع رياضات الالتحام وانخفاض الوزن', en: 'For bone health, especially in contact sports and low body weight' },
    care: { ar: 'تناوله بعيدًا عن الحديد بساعتين حتى لا يعيق امتصاصه.', en: 'Take it two hours away from iron so it does not block absorption.' }
  },
  {
    id: 'sup_sodium_bicarb', cat: 'mineral', icon: '🧂', grade: 'moderate',
    ar: 'بيكربونات الصوديوم', en: 'Sodium bicarbonate',
    dose: { ar: '0.2–0.3 جم لكل كيلو', en: '0.2–0.3 g per kg' },
    when: { ar: 'قبل المنافسة بـ 60–150 دقيقة', en: '60–150 minutes before competition' },
    use: { ar: 'يقاوم الحموضة في المجهود العالي من 1–10 دقائق', en: 'Buffers acidity in high-intensity efforts of 1–10 minutes' },
    care: { ar: '⚠️ يسبب اضطرابًا شديدًا في المعدة لدى كثيرين — جرّبه في التمرين أولًا، ولا تجرّبه أبدًا يوم المنافسة.', en: '⚠️ Causes serious gut upset in many people — trial it in training, never on competition day.' }
  },

  /* ---------------- دهون صحية ---------------- */
  {
    id: 'sup_omega3', cat: 'fat', icon: '🐟', grade: 'strong',
    ar: 'أوميجا 3 (زيت سمك)', en: 'Omega-3 (fish oil)',
    dose: { ar: '1–3 جم EPA+DHA', en: '1–3 g combined EPA + DHA' },
    when: { ar: 'مع وجبة', en: 'With a meal' },
    use: { ar: 'يقلل الالتهاب ويدعم صحة القلب والمفاصل والمخ', en: 'Lowers inflammation and supports heart, joint and brain health' },
    care: { ar: '⚠️ من يتناول مسيّلات الدم يستشير طبيبه. اقرأ كمية EPA وDHA وليس حجم الكبسولة.', en: '⚠️ Anyone on blood thinners must ask their doctor. Read the EPA and DHA content, not the capsule size.' }
  },
  {
    id: 'sup_omega3_vegan', cat: 'fat', icon: '🌿', grade: 'moderate',
    ar: 'أوميجا 3 من الطحالب', en: 'Algae omega-3',
    dose: { ar: '1–2 جم', en: '1–2 g' },
    when: { ar: 'مع وجبة', en: 'With a meal' },
    use: { ar: 'بديل نباتي كامل لزيت السمك', en: 'A fully plant-based alternative to fish oil' },
    care: { ar: 'أغلى ثمنًا، لكنه المصدر النباتي الوحيد الذي يعطي DHA فعلًا.', en: 'More expensive, but the only plant source that actually delivers DHA.' }
  },
  {
    id: 'sup_mct', cat: 'fat', icon: '🥥', grade: 'limited',
    ar: 'زيت إم سي تي', en: 'MCT oil',
    dose: { ar: '5–15 مل', en: '5–15 ml' },
    when: { ar: 'صباحًا أو قبل مجهود طويل', en: 'Morning, or before a long effort' },
    use: { ar: 'دهون سريعة الامتصاص، تُستخدم في الأنظمة الكيتونية', en: 'Rapidly absorbed fat, used in ketogenic diets' },
    care: { ar: 'الجرعة الكبيرة تسبب مغصًا وإسهالًا — ابدأ بجرعة صغيرة.', en: 'A large dose causes cramping and diarrhoea — start small.' }
  },

  /* ---------------- مفاصل وأوتار ---------------- */
  {
    id: 'sup_collagen', cat: 'joint', icon: '🦵', grade: 'moderate',
    ar: 'كولاجين + فيتامين سي', en: 'Collagen + vitamin C',
    dose: { ar: '15 جم كولاجين مع 50 مجم فيتامين سي', en: '15 g collagen with 50 mg vitamin C' },
    when: { ar: 'قبل تمرين التأهيل بـ 30–60 دقيقة', en: '30–60 minutes before the rehab session' },
    use: { ar: 'يدعم الأوتار والأربطة، ومفيد في تأهيل إصابات الوتر', en: 'Supports tendon and ligament tissue; useful in tendon rehab' },
    care: { ar: 'التوقيت مهم هنا — قبل التحميل بقليل لكي يصل إلى الوتر وهو تحت الحمل.', en: 'Timing matters here — shortly before loading, so it reaches the tendon while it is loaded.' }
  },
  {
    id: 'sup_glucosamine', cat: 'joint', icon: '🔗', grade: 'limited',
    ar: 'جلوكوزامين وكوندرويتين', en: 'Glucosamine & chondroitin',
    dose: { ar: '1500 مجم جلوكوزامين', en: '1500 mg glucosamine' },
    when: { ar: 'يوميًا مع الطعام', en: 'Daily with food' },
    use: { ar: 'يُستخدم في خشونة المفاصل', en: 'Used for joint osteoarthritis' },
    care: { ar: 'النتائج متضاربة، والتأثير إن وُجد يظهر بعد شهور. وهذا قرار طبي لا تدريبي.', en: 'Results are mixed and any effect takes months. This is a medical decision, not a coaching one.' }
  },
  {
    id: 'sup_curcumin', cat: 'joint', icon: '🟡', grade: 'moderate',
    ar: 'كركمين', en: 'Curcumin',
    dose: { ar: '500–1000 مجم مع بيبرين', en: '500–1000 mg with piperine' },
    when: { ar: 'مع الطعام', en: 'With food' },
    use: { ar: 'يقلل الالتهاب وألم العضلات بعد التمرين', en: 'Reduces inflammation and post-exercise muscle soreness' },
    care: { ar: '⚠️ يتعارض مع مسيّلات الدم. والكركم العادي في الطعام امتصاصه ضعيف.', en: '⚠️ Interacts with blood thinners. Plain dietary turmeric is poorly absorbed.' }
  },

  /* ---------------- استشفاء ونوم ---------------- */
  {
    id: 'sup_tart_cherry', cat: 'recovery', icon: '🍒', grade: 'moderate',
    ar: 'كرز حامض (Tart cherry)', en: 'Tart cherry',
    dose: { ar: '30 مل مركّز مرتين يوميًا', en: '30 ml concentrate twice daily' },
    when: { ar: 'قبل وبعد المنافسات المتقاربة', en: 'Around closely spaced competitions' },
    use: { ar: 'يقلل ألم العضلات ويحسّن النوم', en: 'Reduces muscle soreness and improves sleep' },
    care: { ar: 'أنفع في أيام المنافسات المتلاحقة منه كاستخدام يومي دائم.', en: 'More useful across congested competition days than as a permanent daily habit.' }
  },
  {
    id: 'sup_ashwagandha', cat: 'recovery', icon: '🌾', grade: 'moderate',
    ar: 'أشواجاندا', en: 'Ashwagandha',
    dose: { ar: '300–600 مجم', en: '300–600 mg' },
    when: { ar: 'ليلًا', en: 'At night' },
    use: {
      ar: 'يساعد في التعامل مع الضغط النفسي وتحسين جودة النوم. أما القوة والحجم العضلي: فقد وجد تحليل تجميعي عام 2026 (3 تجارب، 161 مشاركًا مع تمارين مقاومة) زيادة صغيرة محتملة في القوة القصوى ومحيط الصدر، لكن الدليل ضعيف إلى ضعيف جدًا وغير ثابت إحصائيًا، ولم يُثبت أنه يحسّن نتائج التمرين فعلًا، ولا أثر واضح له على دهون الجسم (Lee وHeo، Nutrients 2026).',
      en: 'Helps with stress load and sleep quality. For strength and muscle size: a 2026 meta-analysis (3 trials, 161 people doing resistance training) found a possible small gain in maximal strength and chest girth, but the evidence is low to very low certainty and statistically fragile; it does not establish a real training benefit, and showed no clear effect on body fat (Lee and Heo, Nutrients 2026).'
    },
    care: {
      ar: 'تحذير: ممنوع تمامًا أثناء الحمل (قد يزيد خطر الإجهاض)، ولأي امرأة تخطط للحمل، وأثناء الرضاعة. ومن لديه مشكلة في الغدة الدرقية أو مرض مناعي أو مرض في الكبد، أو يتناول مهدئات أو أدوية نوم أو أدوية للغدة أو السكر أو الضغط أو مثبطات مناعة، فلا يبدأ إلا بموافقة الطبيب المتابع. ويُوقف قبل أي عملية بأسبوعين، ويُوقف فورًا مع مراجعة الطبيب إذا ظهر اصفرار في العين أو صار لون البول داكنًا.',
      en: 'Warning: not to be used at all in pregnancy (it may raise the risk of miscarriage), when trying to conceive, or while breastfeeding. Anyone with a thyroid condition, an autoimmune disease or liver disease, or taking sedatives, sleep medication, thyroid, diabetes or blood-pressure medication, or immunosuppressants, should only start with the supervising doctor\'s approval. Stop two weeks before any surgery, and stop at once and call the doctor if the eyes turn yellow or the urine turns dark.'
    }
  },
  {
    id: 'sup_melatonin', cat: 'recovery', icon: '😴', grade: 'moderate',
    ar: 'ميلاتونين', en: 'Melatonin',
    dose: { ar: '0.5–3 مجم', en: '0.5–3 mg' },
    when: { ar: 'قبل النوم بـ 30–60 دقيقة', en: '30–60 minutes before bed' },
    use: { ar: 'يساعد في ضبط النوم بعد السفر أو تغيير مواعيد التمرين', en: 'Helps reset sleep after travel or a change in training times' },
    care: { ar: 'الجرعة الصغيرة أنفع من الكبيرة. وليس حلًا دائمًا لقلة النوم — الحل هو ضبط المواعيد.', en: 'A small dose works better than a large one. Not a permanent fix for poor sleep — fix the schedule.' }
  },

  /* ---------------- هضم ---------------- */
  {
    id: 'sup_probiotic', cat: 'gut', icon: '🦠', grade: 'moderate',
    ar: 'بروبيوتيك', en: 'Probiotics',
    dose: { ar: '1–10 مليار وحدة', en: '1–10 billion CFU' },
    when: { ar: 'يوميًا', en: 'Daily' },
    use: { ar: 'يدعم صحة الجهاز الهضمي، ومفيد بعد مضاد حيوي أو في السفر', en: 'Supports gut health; useful after antibiotics or while travelling' },
    care: { ar: 'الزبادي والمخللات الطبيعية مصدر رخيص وجيد.', en: 'Yoghurt and naturally fermented pickles are a cheap, good source.' }
  },
  {
    id: 'sup_fiber', cat: 'gut', icon: '🌾', grade: 'moderate',
    ar: 'ألياف (سيليوم)', en: 'Fibre (psyllium)',
    dose: { ar: '5–10 جم', en: '5–10 g' },
    when: { ar: 'مع كمية كبيرة من الماء', en: 'With plenty of water' },
    use: { ar: 'يساعد في علاج الإمساك وفي الإحساس بالشبع أثناء الحمية', en: 'Helps with constipation and with fullness during a cut' },
    care: { ar: 'دون ماء كافٍ يحدث العكس. أبعده عن مواعيد الأدوية.', en: 'Without enough water it makes things worse. Keep it away from medication times.' }
  },
  {
    id: 'sup_digestive_enzymes', cat: 'gut', icon: '⚗️', grade: 'limited',
    ar: 'إنزيمات هضمية', en: 'Digestive enzymes',
    dose: { ar: 'حسب المنتج', en: 'As per product' },
    when: { ar: 'مع الوجبة', en: 'With the meal' },
    use: { ar: 'تُستخدم عند الانتفاخ أو صعوبة الهضم', en: 'Used for bloating or difficult digestion' },
    care: { ar: 'الانتفاخ المتكرر يحتاج إلى تشخيص لا إلى مكمل — حوّل العميل إلى طبيب.', en: 'Recurring bloating needs a diagnosis, not a supplement — refer to a doctor.' }
  },

  /* ---------------- تحكم في الوزن ---------------- */
  {
    id: 'sup_green_tea', cat: 'weight', icon: '🍵', grade: 'limited',
    ar: 'مستخلص الشاي الأخضر', en: 'Green tea extract',
    dose: { ar: '250–500 مجم', en: '250–500 mg' },
    when: { ar: 'صباحًا', en: 'Morning' },
    use: { ar: 'يُباع كحارق دهون', en: 'Sold as a fat burner' },
    care: { ar: '⚠️ رُصد أذى للكبد مع الجرعات العالية. وتأثيره على الوزن ضعيف جدًا مقارنة بالعجز في السعرات.', en: '⚠️ Liver injury has been reported with high doses. The weight effect is tiny next to a calorie deficit.' }
  },
  {
    id: 'sup_fat_burner', cat: 'weight', icon: '🔥', grade: 'limited',
    ar: 'حارقات الدهون التجارية', en: 'Commercial fat burners',
    dose: { ar: '—', en: '—' },
    when: { ar: '—', en: '—' },
    use: { ar: 'خلطات تعتمد أساسًا على الكافيين', en: 'Blends that mostly rely on caffeine' },
    care: { ar: '⚠️ كثير منها لا يذكر مكوناته بصدق، وبعضها ممنوع في الرياضة. ولا يحرق أي منها الدهون دون عجز في السعرات.', en: '⚠️ Many are mislabelled and some contain banned substances. None burns fat without a calorie deficit.' }
  },
  {
    id: 'sup_l_carnitine', cat: 'weight', icon: '🧬', grade: 'limited',
    ar: 'إل كارنيتين', en: 'L-carnitine',
    dose: { ar: '2 جم', en: '2 g' },
    when: { ar: 'مع وجبة فيها كربوهيدرات', en: 'With a carb-containing meal' },
    use: { ar: 'يُباع لحرق الدهون وتحسين الاستشفاء', en: 'Sold for fat burning and recovery' },
    care: { ar: 'الدليل على الحرق ضعيف جدًا. وإن استعملته فأثره على الاستشفاء أرجح من أثره على الحرق.', en: 'The fat-loss evidence is very weak. If used at all, recovery is a likelier benefit than fat loss.' }
  },

  /* ---------------- ترطيب وأملاح ---------------- */
  {
    id: 'sup_electrolytes', cat: 'hydration', icon: '🧂', grade: 'strong',
    ar: 'أملاح (إلكتروليتس)', en: 'Electrolytes',
    dose: { ar: '300–700 مجم صوديوم لكل لتر', en: '300–700 mg sodium per litre' },
    when: { ar: 'أثناء المجهود الطويل أو في الحر', en: 'During long efforts or in the heat' },
    use: { ar: 'تعوّض الصوديوم الذي يخرج مع العرق وتقي من التقلصات والإجهاد الحراري', en: 'Replaces sodium lost in sweat and helps prevent cramps and heat strain' },
    care: { ar: 'من يعرق كثيرًا أو يتمرن في الشمس يحتاجها فعلًا — فهي ليست رفاهية في الصيف المصري.', en: 'A heavy sweater training in the sun genuinely needs this — not a luxury in Egyptian summer.' }
  },
  {
    id: 'sup_sports_drink', cat: 'hydration', icon: '🥤', grade: 'strong',
    ar: 'مشروب رياضي (كارب + أملاح)', en: 'Sports drink (carbs + electrolytes)',
    dose: { ar: '30–60 جم كارب في الساعة', en: '30–60 g carbs per hour' },
    when: { ar: 'أثناء المجهود الذي يتجاوز 60–90 دقيقة', en: 'During efforts longer than 60–90 minutes' },
    use: { ar: 'يحافظ على الأداء في التحمّل الطويل', en: 'Maintains performance in long endurance work' },
    care: { ar: 'لا حاجة إليه في تمرين مدته 45 دقيقة في الصالة الرياضية — مجرد سعرات زائدة.', en: 'Pointless in a 45-minute gym session — just extra calories.' }
  },
  {
    id: 'sup_ors', cat: 'hydration', icon: '💧', grade: 'strong',
    ar: 'محلول معالجة الجفاف', en: 'Oral rehydration solution',
    dose: { ar: 'كيس واحد في لتر ماء', en: 'One sachet per litre of water' },
    when: { ar: 'بعد جفاف شديد أو نزلة معوية', en: 'After heavy dehydration or a stomach bug' },
    use: { ar: 'أسرع طريقة لتعويض السوائل والأملاح', en: 'The fastest way to replace fluid and salts' },
    care: { ar: 'إذا كان الجفاف شديدًا أو مصحوبًا بقيء متكرر فهذا موقف طبي لا تدريبي.', en: 'Severe dehydration or repeated vomiting is a medical situation, not a coaching one.' }
  }
];
