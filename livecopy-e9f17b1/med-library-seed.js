/*
 * ADAM — بذرة محتوى المكتبة الطبية
 *
 * ⚠️ مهم جدًا: هذه مقالات مبدئية عامة (تثقيف صحي عام) تُحفظ كمسودات
 * (status: draft) فقط — غير معتمدة ولن تصل إلى أي عميل إلا إذا راجعها طبيب أو
 * صيدلي مرخّص فعلًا وعدّلها ووافق عليها من داخل التطبيق.
 * لا توجد فيها أي جرعات دوائية أو تشخيص لحالة بعينها — الهدف أن تكون
 * نقطة بداية توفّر على المتخصص وقت الكتابة، لا بديلًا عن مراجعته.
 *
 * IMPORTANT: these are general starting-point drafts (status: draft
 * only) — never shown to clients until a licensed doctor/pharmacist
 * reviews and approves them inside the app. No dosing or individual
 * diagnosis — just a head start that saves the specialist's time.
 */

export const MED_LIBRARY_SEED = [

  /* ==================== طبيب عظام ==================== */
  {
    specialty: 'ortho',
    category: 'condition',
    title: 'الفرق بين الشد والالتواء والكسر',
    titleEn: 'The difference between a strain, a sprain, and a fracture',
    body: 'الشد (Strain) إصابة في العضلة أو الوتر بسبب تمدد أو انقباض مفاجئ يتجاوز قدرتهما. الالتواء (Sprain) إصابة في الرباط الذي يربط بين عظمتين، ويحدث غالبًا بسبب حركة مفاجئة أو التواء في المفصل. الكسر إصابة في العظم نفسه، وقد يكون كسرًا كاملًا أو شعريًا (إجهاديًا).\n\nتشترك الثلاثة في الألم والتورم واحمرار محتمل، لكن درجة الخطورة وطريقة التعامل تختلفان تمامًا، ولهذا يُعد التقييم من طبيب العظام مهمًا قبل أن نقرر ما إذا كان العميل يستطيع العودة إلى التمرين أم لا.',
    bodyEn: 'A strain is an injury to a muscle or tendon caused by a sudden stretch or contraction beyond its capacity. A sprain is an injury to a ligament connecting two bones, usually from a sudden movement or a twist at the joint. A fracture is an injury to the bone itself, which can be a complete break or a hairline (stress) fracture.\n\nAll three can involve pain, swelling, and possible redness, but their severity and management differ completely — which is why an orthopedic evaluation matters before deciding whether a client is cleared to return to training.'
  },
  {
    specialty: 'ortho',
    category: 'condition',
    title: 'إصابة الرباط الصليبي الأمامي (ACL)',
    titleEn: 'Anterior cruciate ligament (ACL) injury',
    body: 'الرباط الصليبي الأمامي يثبّت مفصل الركبة، ويُصاب غالبًا في الرياضات التي تتضمن تغيير اتجاه مفاجئًا أو هبوطًا خاطئًا بعد قفزة. من علاماته الشائعة: صوت «طقّة» لحظة الإصابة، وتورم سريع خلال ساعات، والإحساس بعدم ثبات الركبة.\n\nيعتمد التعامل معه (تحفظيًا أو جراحيًا) على مستوى نشاط الرياضي ودرجة الإصابة، ويستغرق برنامج التأهيل بعد الإصابة أو الجراحة شهورًا مع زيادة التحميل تدريجيًا. ويجب أن يكون القرار النهائي والمتابعة مع طبيب العظام المسؤول عن الحالة.',
    bodyEn: 'The anterior cruciate ligament stabilizes the knee joint, and it is most often injured in sports involving a sudden change of direction or a bad landing after a jump. Common signs include a "pop" at the moment of injury, rapid swelling within hours, and a feeling of the knee giving way.\n\nManagement (conservative or surgical) depends on the athlete\'s activity level and the severity of the injury, and post-injury or post-surgery rehab takes months with a gradual increase in loading. The final decision and follow-up must stay with the orthopedic surgeon managing the case.'
  },
  {
    specialty: 'ortho',
    category: 'condition',
    title: 'كسور الإجهاد عند العدّائين',
    titleEn: 'Stress fractures in runners',
    body: 'كسر الإجهاد شرخ دقيق في العظم يحدث مع تكرار الحمل دون راحة كافية، وهو شائع في عظمة الساق والقدم لدى عدّائي المسافات والسرعة. من عوامل الخطورة: زيادة حجم التدريب أو شدته بسرعة، ونقص الطاقة المتاحة للجسم (Energy availability)، ونقص كثافة العظم.\n\nالعلامة المميزة أن الألم يبدأ موضعيًا ويزداد تدريجيًا مع الحمل ويتحسن بالراحة، على عكس آلام العضلات العادية. أي اشتباه في كسر إجهاد يحتاج إلى تقييم وأشعة قبل الاستمرار في التدريب، لأن الاستمرار من دونهما قد يحوّل الشرخ إلى كسر كامل.',
    bodyEn: 'A stress fracture is a tiny crack in the bone caused by repeated loading without enough recovery, common in the shin and foot bones of distance and sprint runners. Risk factors include rapidly increasing training volume or intensity, low energy availability, and low bone density.\n\nThe distinguishing sign is that the pain is localized, gradually worsens with loading, and improves with rest — unlike ordinary muscle soreness. Any suspicion of a stress fracture needs evaluation and imaging before continuing training, because continuing without one can turn the crack into a complete fracture.'
  },
  {
    specialty: 'ortho',
    category: 'condition',
    title: 'إصابات الكفة المدوّرة في الكتف',
    titleEn: 'Rotator cuff injuries of the shoulder',
    body: 'الكفة المدوّرة مجموعة من العضلات والأوتار تثبّت مفصل الكتف وتساعد في حركته، وتتعرض للإجهاد مع الحركات المتكررة فوق مستوى الكتف (مثل السباحة والرمي والرفع). وغالبًا ما يزداد الألم مع الرفع الجانبي أو النوم على الجانب المصاب.\n\nتستجيب معظم الحالات البسيطة والمتوسطة للتأهيل والعلاج الطبيعي دون تدخل جراحي، لكن التقييم من طبيب العظام مهم لاستبعاد تمزق كامل في الوتر يحتاج إلى تدخل مختلف.',
    bodyEn: 'The rotator cuff is a group of muscles and tendons that stabilize the shoulder joint and help it move; it is stressed by repeated overhead movements (swimming, throwing, lifting). Pain often worsens with a lateral raise or sleeping on the affected side.\n\nMost mild-to-moderate cases respond to rehab and physical therapy without surgery, but an orthopedic evaluation is important to rule out a full-thickness tendon tear, which needs a different approach.'
  },
  {
    specialty: 'ortho',
    category: 'education',
    title: 'متى يجب أن تذهب إلى طبيب العظام؟',
    titleEn: 'When should you see an orthopedic doctor?',
    body: 'ليس كل ألم عضلي يحتاج إلى طبيب عظام فورًا، لكن هناك علامات تستدعي تقييمًا متخصصًا: ألم مستمر أكثر من أسبوعين دون تحسن، أو تورم أو تغيّر واضح في شكل المفصل، أو إحساس بعدم الثبات أو «طقطقة» مؤلمة في المفصل، أو ألم يمنعك من تحمّل وزنك بشكل طبيعي.\n\nإذا ظهرت أي من علامات الخطر الموجودة أعلاه في المكتبة (مثل العجز الكامل عن تحمّل الوزن بعد إصابة مباشرة) فالأمر لا يحتاج إلى تفكير — اذهب فورًا.',
    bodyEn: 'Not every muscle ache needs an orthopedic doctor right away, but some signs are worth a specialist evaluation: pain lasting more than two weeks without improvement, visible swelling or a change in the joint\'s shape, a feeling of instability or a painful "clicking" in the joint, or pain that prevents normal weight-bearing.\n\nIf any of the red-flag signs elsewhere in this library appear (such as a complete inability to bear weight after a direct injury), there is no need to think it over — seek care immediately.'
  },

  /* ==================== طبيب أشعة ==================== */
  {
    specialty: 'radiology',
    category: 'imaging',
    title: 'الأشعة السينية (X-ray) — متى تُستخدم؟',
    titleEn: 'X-ray — when is it used?',
    body: 'الأشعة السينية أسرع وسيلة تصوير وأرخصها، وتظهر فيها العظام بوضوح، لذا فهي الخيار الأول عند الاشتباه في كسر. لكنها لا تُظهر تفاصيل الأنسجة الرخوة مثل الأربطة والأوتار والغضاريف بالوضوح نفسه.\n\nإذا جاءت نتيجة الأشعة السينية سليمة لكن الألم مستمر، فهذا لا يعني عدم وجود إصابة — فقد تكون هناك إصابة في نسيج رخو تحتاج إلى نوع آخر من التصوير مثل الرنين المغناطيسي.',
    bodyEn: 'X-ray is the fastest and cheapest imaging option and shows bone clearly, making it the first choice when a fracture is suspected. It does not show soft-tissue detail — ligaments, tendons, cartilage — with the same clarity.\n\nIf an X-ray comes back clear but the pain persists, that does not mean there is no injury — there may be a soft-tissue injury that needs a different imaging type, such as an MRI.'
  },
  {
    specialty: 'radiology',
    category: 'imaging',
    title: 'الرنين المغناطيسي (MRI) — متى يُطلب؟',
    titleEn: 'MRI — when is it needed?',
    body: 'يعطي الرنين المغناطيسي تفاصيل دقيقة جدًا عن الأنسجة الرخوة: الأربطة والأوتار والغضاريف والعضلات، ولهذا فهو الخيار الأساسي في إصابات مثل تمزق الرباط الصليبي أو مشكلات الكفة المدوّرة أو الغضروف الهلالي في الركبة.\n\nلا يستخدم أشعة مؤيّنة (بخلاف X-ray أو CT)، لكن الجلسة تستغرق وقتًا أطول، وقد لا يكون مناسبًا لبعض الحالات (مثل وجود أجسام معدنية معيّنة في الجسم) — ويُتخذ هذا القرار مع الطبيب المعالج.',
    bodyEn: 'MRI gives very detailed images of soft tissue: ligaments, tendons, cartilage, and muscle, which is why it is the primary choice for injuries such as an ACL tear, rotator cuff problems, or a torn meniscus in the knee.\n\nIt does not use ionizing radiation (unlike X-ray or CT), but the scan takes longer, and it may not be suitable for some cases (such as certain metal implants in the body) — that decision is made with the treating physician.'
  },
  {
    specialty: 'radiology',
    category: 'imaging',
    title: 'الأشعة المقطعية (CT) للعظام',
    titleEn: 'CT scan for bone injuries',
    body: 'تعطي الأشعة المقطعية صورًا مقطعية تفصيلية للعظام أوضح بكثير من الأشعة السينية العادية، وهي مفيدة جدًا في تقييم الكسور المعقدة أو الكسور القريبة من المفاصل قبل التخطيط لأي تدخل جراحي.\n\nتُستخدم فيها أشعة مؤيّنة بجرعة أعلى من الأشعة السينية العادية، لذا يُلجأ إليها بحرص حسب الحاجة الفعلية، ويعود قرار إجرائها إلى تقييم الطبيب المعالج.',
    bodyEn: 'CT provides detailed cross-sectional bone images that are much clearer than a plain X-ray, and it is very useful for assessing complex fractures or fractures near joints before planning any surgical intervention.\n\nIt uses a higher radiation dose than a plain X-ray, so it is ordered carefully based on actual need, and the decision to order one rests with the treating physician.'
  },
  {
    specialty: 'radiology',
    category: 'imaging',
    title: 'الموجات فوق الصوتية (السونار) في إصابات الملاعب',
    titleEn: 'Ultrasound in sports injuries',
    body: 'السونار وسيلة تصوير سريعة وآمنة (دون أي أشعة مؤيّنة) تُستخدم كثيرًا في تقييم إصابات العضلات والأوتار السطحية، وميزتها أنه يمكن إجراؤها أثناء تحريكك للمفصل لتقييم أدائه خلال الحركة نفسها.\n\nلا تصلح لتقييم العظام أو الإصابات العميقة داخل المفصل بدقة الرنين المغناطيسي نفسها، لذا تُستخدم غالبًا كخطوة أولى سريعة أو لمتابعة تطور إصابة معروفة.',
    bodyEn: 'Ultrasound is a fast, safe imaging method (no ionizing radiation) widely used to assess injuries of muscles and superficial tendons, and it has the advantage of being performed while moving the joint to assess it in motion.\n\nIt is not as suitable for assessing bone or deep injuries inside the joint with the same precision as MRI, so it is often used as a quick first step or to monitor the progress of a known injury.'
  },
  {
    specialty: 'radiology',
    category: 'education',
    title: 'قراءة تقرير الأشعة — مصطلحات شائعة',
    titleEn: 'Reading a radiology report — common terms',
    body: 'يصف تقرير الأشعة ما يراه طبيب الأشعة في الصورة، لكن التفسير الطبي الكامل وربطه بحالتك وأعراضك مسؤولية الطبيب المعالج، وليس التقرير وحده. من المصطلحات الشائعة التي قد تراها: «Edema» (تورم/احتقان في النسيج)، و«Effusion» (سائل زائد داخل المفصل)، و«Tendinopathy» (إجهاد مزمن في الوتر)، و«Partial tear» مقابل «Complete/Full-thickness tear» (تمزق جزئي مقابل تمزق كامل).\n\nمن المهم جدًا ألا يحاول العميل تشخيص حالته بنفسه من التقرير وحده دون الرجوع إلى الطبيب الذي طلب الأشعة.',
    bodyEn: 'A radiology report describes what the radiologist sees in the image, but the full medical interpretation and how it relates to your condition and symptoms is the treating physician\'s responsibility, not the report alone. Common terms you may see include "edema" (tissue swelling/congestion), "effusion" (excess fluid inside the joint), "tendinopathy" (chronic tendon strain), and "partial tear" versus "complete/full-thickness tear".\n\nIt is very important that a client not try to diagnose their own condition from the report alone without going back to the physician who ordered the imaging.'
  },

  /* ==================== صيدلي ==================== */
  {
    specialty: 'pharmacist',
    category: 'medication',
    title: 'مسكنات الألم الشائعة (NSAIDs) والرياضة',
    titleEn: 'Common pain relievers (NSAIDs) and sport',
    body: 'تُستخدم مضادات الالتهاب غير الستيرويدية (مثل الإيبوبروفين) كثيرًا لتسكين الألم والتورم بعد إصابات الملاعب، لكن استخدامها المتكرر أو لفترة طويلة دون إشراف قد يؤثر على المعدة والكلى، ولا تُؤخذ قبل مجهود بدني شديد لأنها تقلل الإحساس التحذيري بالألم وقد تخفي إصابة تتفاقم.\n\nأي قرار يخص نوع الدواء أو مدة استخدامه أو الجرعة المناسبة يجب أن يتخذه الصيدلي أو الطبيب المعالج حسب الحالة الصحية للعميل، وليس قرارًا شخصيًا من الرياضي أو المدرب.',
    bodyEn: 'Nonsteroidal anti-inflammatory drugs (such as ibuprofen) are widely used to relieve pain and swelling after sports injuries, but repeated or prolonged unsupervised use can affect the stomach and kidneys, and they should not be taken before intense physical effort because they dull the pain warning signal and can mask a worsening injury.\n\nAny decision about the type of medication, how long to use it, or the appropriate dose must be made by the pharmacist or treating physician based on the client\'s health status, not as a personal decision by the athlete or coach.'
  },
  {
    specialty: 'pharmacist',
    category: 'supplement',
    title: 'المكملات الشائعة عند الرياضيين: نظرة عامة',
    titleEn: 'Common supplements among athletes: an overview',
    body: 'من أكثر المكملات شيوعًا لدى الرياضيين: بروتين مصل اللبن (Whey)، والكرياتين، والكافيين. يساعد البروتين في تلبية احتياج الجسم اليومي إذا لم يكن النظام الغذائي كافيًا، والكرياتين من أكثر المكملات التي أُجريت عليها أبحاث لدعم القوة والأداء في التمارين القصيرة عالية الشدة، ويُستخدم الكافيين لتحسين التركيز والأداء قبل التمرين.\n\nلكل مكمّل اعتبارات صحية وتفاعلات محتملة مع حالات معينة أو أدوية أخرى، لذا يجب أن يمر قرار إضافة أي مكمّل على صيدلي أو أخصائي تغذية يعرف الحالة الصحية الكاملة للعميل.',
    bodyEn: 'Among the most common supplements for athletes are whey protein, creatine, and caffeine. Protein helps meet daily needs when diet alone falls short; creatine is one of the most heavily researched supplements for supporting strength and performance in short, high-intensity efforts; and caffeine is used to improve focus and performance before training.\n\nEvery supplement carries health considerations and possible interactions with certain conditions or other medications, so the decision to add any supplement must go through a pharmacist or nutrition specialist who knows the client\'s full health picture.'
  },
  {
    specialty: 'pharmacist',
    category: 'education',
    title: 'التداخل بين الأدوية والتمرين',
    titleEn: 'Medication and exercise interactions',
    body: 'بعض الأدوية الشائعة (مثل أدوية الضغط أو الحساسية أو حتى بعض المضادات الحيوية) قد يكون لها تأثير على الأداء الرياضي أو على استجابة الجسم للمجهود — سواء بخفض معدل ضربات القلب المتوقع، أو بالتأثير على التوازن والتركيز، أو بزيادة الحساسية للحرارة.\n\nمن المهم أن يبلّغ أي عميل يتناول دواءً بشكل مستمر فريقه الرياضي (المدرب والصيدلي) حتى يُصمَّم البرنامج التدريبي بشكل آمن حول هذا الدواء.',
    bodyEn: 'Some common medications (such as blood pressure or allergy medications, or even certain antibiotics) can affect athletic performance or the body\'s response to exertion — whether by lowering the expected heart rate, affecting balance and focus, or increasing heat sensitivity.\n\nIt is important that any client taking a medication regularly inform their sports team (coach and pharmacist) so the training program can be designed safely around that medication.'
  },
  {
    specialty: 'pharmacist',
    category: 'education',
    title: 'أهمية إبلاغ فريقك الطبي بكل ما تتناوله',
    titleEn: 'Why it matters to tell your medical team everything you take',
    body: 'يتناول كثير من الرياضيين أدوية أو مكملات دون أن يبلّغوا مدربهم أو الفريق الطبي المسؤول عنهم، ظنًّا منهم أنها شيء بسيط أو لا علاقة لها بالتمرين. لكن أي دواء أو مكمّل قد يؤثر على قرارات التأهيل، أو توقيت التمرين، أو حتى نتيجة فحص المنشطات إذا كان الرياضي يشارك في مسابقات رسمية.\n\nقاعدة بسيطة: أي شيء تتناوله بانتظام — دواء أو مكمّل أو حتى فيتامين — يجب أن يعرفه فريقك الطبي على المنصة.',
    bodyEn: 'Many athletes take medications or supplements without telling their coach or the medical team responsible for them, assuming it is minor or unrelated to training. But any medication or supplement can affect rehab decisions, training timing, or even a doping test result if the athlete competes in official events.\n\nSimple rule: anything you take regularly — medication, supplement, or even a vitamin — should be known to your medical team on the platform.'
  },

  /* ==================== أخصائي علاج طبيعي ==================== */
  {
    specialty: 'physio',
    category: 'protocol',
    title: 'مبادئ العلاج الطبيعي بعد الإصابة',
    titleEn: 'Principles of physical therapy after an injury',
    body: 'يعتمد العلاج الطبيعي الفعّال على مبدأ التحميل التدريجي: تقليل الحمل المؤلم في البداية دون التوقف الكامل عن الحركة، ثم استعادة المدى الطبيعي للحركة، ثم التقوية التدريجية، وأخيرًا تمارين تحاكي متطلبات الرياضة نفسها قبل العودة الكاملة.\n\nيكون الانتقال من مرحلة إلى التالية وفق معايير واضحة (مثل مستوى الألم أو القدرة على أداء حركة معينة دون تعويض) لا وفق عدد ثابت من الأيام، لأن كل حالة تختلف في سرعة استجابتها.',
    bodyEn: 'Effective physical therapy relies on the principle of gradual loading: reducing painful load early on without stopping movement completely, then restoring normal range of motion, then progressive strengthening, and finally exercises that mimic the demands of the sport itself before a full return.\n\nMoving from one stage to the next follows clear criteria (such as pain level or the ability to perform a movement without compensation), not a fixed number of days, because each case responds at a different pace.'
  },
  {
    specialty: 'physio',
    category: 'protocol',
    title: 'العلاج اليدوي والتحفيز الكهربائي — نظرة عامة',
    titleEn: 'Manual therapy and electrical stimulation — an overview',
    body: 'يشمل العلاج اليدوي (Manual therapy) تقنيات مثل التدليك العلاجي وتحريك المفصل يدويًا لتحسين مدى الحركة وتقليل التيبس. ويُستخدم التحفيز الكهربائي (مثل TENS) أحيانًا للمساعدة في تسكين الألم مؤقتًا.\n\nتكون هذه التقنيات أكثر فاعلية عندما تترافق مع برنامج تمارين تأهيلية فعّال، لا بديلًا عنه — فالتمرين نفسه هو الذي يبني القوة والتحمل على المدى الطويل.',
    bodyEn: 'Manual therapy includes techniques such as therapeutic massage and manually mobilizing the joint to improve range of motion and reduce stiffness. Electrical stimulation (such as TENS) is sometimes used to help relieve pain temporarily.\n\nThese techniques are more effective alongside an active rehab exercise program, not as a replacement for it — exercise itself is what builds strength and endurance over the long term.'
  },
  {
    specialty: 'physio',
    category: 'education',
    title: 'الإطالة مقابل التقوية — متى تحتاج إلى كلٍّ منهما؟',
    titleEn: 'Stretching versus strengthening — when do you need each?',
    body: 'تساعد الإطالة على تحسين مدى الحركة والمرونة، وهي مفيدة كجزء من الإحماء أو التهدئة، لكنها وحدها لا تكفي لعلاج ضعف عضلي أو لمنع إصابة متكررة. أما التقوية فهي التي تبني قدرة العضلة والوتر على تحمّل الحمل بمرور الوقت وتقلل خطر تكرار الإصابة.\n\nيجمع البرنامج المتوازن بين الاثنين حسب احتياج الحالة، لا نوعًا واحدًا فقط — والتقييم المهني هو الذي يحدد النسبة المناسبة لكل رياضي.',
    bodyEn: 'Stretching helps improve range of motion and flexibility and is useful as part of a warm-up or cool-down, but on its own it is not enough to treat muscle weakness or prevent a repeat injury. Strengthening is what builds the muscle and tendon\'s capacity to tolerate load over time and reduces the risk of re-injury.\n\nA balanced program combines both according to the case\'s needs, not just one — and a professional assessment is what determines the right mix for each athlete.'
  },
  {
    specialty: 'physio',
    category: 'protocol',
    title: 'مراحل العودة إلى الرياضة بعد الإصابة (Return to Sport)',
    titleEn: 'Stages of return to sport after an injury',
    body: 'تمر العودة الآمنة إلى الرياضة بعد الإصابة عادةً بمراحل: استعادة مدى الحركة الكامل دون ألم، ثم تقوية تدريجية تصل إلى مستوى قوة قريب من الجانب السليم، ثم تمارين تحمّل وظيفية (جري، قفز، تغيير اتجاه)، وأخيرًا تمارين رياضية محددة تحاكي طبيعة اللعبة قبل الرجوع إلى المنافسة الكاملة.\n\nالتعجّل في الرجوع قبل اكتمال هذه المراحل من أكبر أسباب تكرار الإصابة، ويجب أن يكون القرار النهائي بالرجوع بالاتفاق بين المدرب وأخصائي التأهيل.',
    bodyEn: 'A safe return to sport after an injury usually moves through stages: restoring full pain-free range of motion, then progressive strengthening up to a level close to the uninjured side, then functional load-bearing exercises (running, jumping, changing direction), and finally sport-specific drills that mimic the demands of the game before returning to full competition.\n\nRushing the return before these stages are complete is one of the biggest causes of re-injury, and the final return-to-play decision must be a joint agreement between the coach and the rehab specialist.'
  },

  /* ==================== أخصائي تأهيل ==================== */
  {
    specialty: 'rehab',
    category: 'condition',
    title: 'متلازمة الإفراط في التدريب (Overtraining Syndrome)',
    titleEn: 'Overtraining syndrome',
    body: 'تحدث متلازمة الإفراط في التدريب عندما يكون حمل التدريب أكبر من قدرة الجسم على التعافي منه لفترة طويلة، دون راحة أو تغذية كافية. من علاماتها: هبوط مستمر في الأداء رغم استمرار التدريب، وتعب عام وإرهاق لا يتحسنان بالراحة العادية، واضطراب في النوم، وتغيّر في المزاج أو زيادة سرعة الانفعال، وزيادة القابلية للإصابة أو المرض المتكرر.\n\nيحتاج التعامل معها إلى تقليل حمل التدريب فعليًا (لا مجرد يوم راحة أو يومين) لفترة كافية، مع تقييم النوم والتغذية والحمل النفسي، ومتابعة دقيقة لعلامات التعافي قبل العودة التدريجية إلى مستوى التدريب المعتاد.',
    bodyEn: 'Overtraining syndrome occurs when training load exceeds the body\'s capacity to recover from it over a long period, without adequate rest or nutrition. Signs include a persistent drop in performance despite continued training, general fatigue that does not improve with normal rest, disrupted sleep, mood changes or increased irritability, and greater susceptibility to injury or recurring illness.\n\nManaging it requires an actual reduction in training load (not just a day or two off) for a sufficient period, along with assessing sleep, nutrition, and psychological load, and closely tracking signs of recovery before gradually returning to the usual training level.'
  },
  {
    specialty: 'rehab',
    category: 'protocol',
    title: 'بروتوكول POLICE للإصابات الحادة',
    titleEn: 'The POLICE protocol for acute injuries',
    body: 'يرمز بروتوكول POLICE (تطوير حديث لبروتوكول RICE القديم) إلى: الحماية (Protection)، والتحميل الأمثل (Optimal Loading)، والثلج (Ice)، والضغط (Compression)، والرفع (Elevation). والفرق الأساسي عن RICE أن «التحميل الأمثل» حلّ محلّ الراحة الكاملة — أي حركة خفيفة ومتحكَّم فيها بدلًا من التوقف التام، لأن الحركة المبكرة المناسبة تساعد على التعافي.\n\nهذا بروتوكول للإسعافات الأولية في أول 48-72 ساعة بعد الإصابة الحادة، وبعدها يلزم الانتقال إلى خطة تأهيل منظمة تحت إشراف مختص.',
    bodyEn: 'The POLICE protocol (a modern update of the older RICE protocol) stands for Protection, Optimal Loading, Ice, Compression, and Elevation. The key difference from RICE is that complete rest is replaced with "optimal loading" — light, controlled movement instead of total immobilization, because appropriate early movement supports recovery.\n\nThis is a first-aid protocol for the first 48–72 hours after an acute injury, after which there must be a transition to a structured rehab plan under a specialist\'s supervision.'
  },
  {
    specialty: 'rehab',
    category: 'education',
    title: 'مراحل التأهيل بعد الإصابة — إطار عام',
    titleEn: 'Stages of rehab after an injury — a general framework',
    body: 'يمر برنامج التأهيل الجيد عادةً بأربع مراحل: تهدئة الالتهاب وحماية المنطقة المصابة، واستعادة المدى الطبيعي للحركة، وتقوية تدريجية للعضلات والأوتار المحيطة، وأخيرًا تمارين وظيفية تحاكي حركة الرياضة الفعلية. ولكل مرحلة معايير واضحة للانتقال إلى التي تليها، وليس مدة زمنية ثابتة.\n\nتخطي مرحلة أو التعجّل في التقدم من أكثر أسباب تكرار الإصابة أو إطالة مدة التعافي الفعلية.',
    bodyEn: 'A good rehab program usually moves through four stages: calming inflammation and protecting the injured area, restoring normal range of motion, progressively strengthening the surrounding muscles and tendons, and finally functional exercises that mimic the actual movement of the sport. Each stage has clear criteria for moving to the next, not a fixed time period.\n\nSkipping a stage or rushing progress is one of the leading causes of re-injury or of actually prolonging recovery time.'
  },
  {
    specialty: 'rehab',
    category: 'education',
    title: 'الوقاية من تكرار الإصابة',
    titleEn: 'Preventing repeat injuries',
    body: 'أكثر من نصف إصابات الرياضيين إصابات متكررة في المنطقة نفسها، وغالبًا ما يكون السبب العودة إلى التمرين مبكرًا قبل اكتمال القوة والتحكم الحركي الكامل. من أهم عوامل الوقاية: برنامج تقوية وقائي مستمر (وليس بعد الإصابة فقط)، وإحماء منظم قبل كل تمرين، وإدارة حمل التدريب تدريجيًا دون قفزات مفاجئة، والاهتمام بالنوم والتغذية كجزء أساسي من التعافي.\n\nتساعد المتابعة الدورية مع أخصائي التأهيل حتى بعد التعافي الكامل في اكتشاف أي ضعف متبقٍّ قبل أن يتحول إلى إصابة جديدة.',
    bodyEn: 'More than half of athletic injuries are repeat injuries to the same area, often because of returning to training early, before strength and full motor control are complete. Key prevention factors include an ongoing preventive strengthening program (not just after an injury), a structured warm-up before every session, gradually managing training load without sudden jumps, and treating sleep and nutrition as an essential part of recovery.\n\nRegular follow-up with a rehab specialist even after full recovery helps catch any remaining weakness before it turns into a new injury.'
  },

  /* ==================== طبيب طب رياضي ==================== */
  {
    specialty: 'sports_medicine',
    category: 'education',
    title: 'دور طبيب الطب الرياضي — متى نلجأ إليه تحديدًا؟',
    titleEn: 'The role of a sports medicine doctor — when exactly do you need one?',
    body: 'يتخصص طبيب الطب الرياضي في الحالات التي تحدث بسبب ممارسة الرياضة أو أثناءها، وينظر إلى الصورة الكاملة للرياضي: الإصابة، والحمل التدريبي، والأداء، والحالة العامة معًا — لا إلى المنطقة المصابة فقط مثل طبيب العظام، ولا إلى الجانب الحركي فقط مثل أخصائي التأهيل.\n\nيكون الخيار المناسب عندما يوجد أكثر من عامل مؤثر في الوقت نفسه — مثل رياضي يعاني من إصابات متكررة، أو هبوط في الأداء مع تعب عام، أو الحاجة إلى تقييم شامل قبل موسم أو مسابقة مهمة.',
    bodyEn: 'A sports medicine doctor specializes in conditions caused by or occurring during sport, and looks at the athlete\'s full picture together: the injury, training load, performance, and overall health — not just the injured area like an orthopedist, or just the movement side like a rehab specialist.\n\nThey are the right choice when more than one factor is at play at once — such as an athlete with recurring injuries, a performance drop combined with general fatigue, or a need for a comprehensive assessment before an important season or competition.'
  },
  {
    specialty: 'sports_medicine',
    category: 'protocol',
    title: 'الفحص الطبي الدوري قبل الموسم الرياضي (PPE)',
    titleEn: 'The pre-participation examination (PPE) before a sports season',
    body: 'الفحص الطبي قبل الموسم (Pre-participation Examination) فحص شامل يُجرى قبل أن يبدأ الرياضي موسمًا تدريبيًا أو تنافسيًا جديدًا، ويشمل عادةً: التاريخ المرضي والعائلي، وفحص القلب والأوعية الدموية، وفحص الجهاز الحركي (المفاصل والعضلات)، وأحيانًا تقييمًا للياقة العامة حسب نوع الرياضة.\n\nهدفه الأساسي اكتشاف أي عامل خطورة (مثل مشكلة قلبية غير معروفة أو ضعف عضلي غير متوازن) قبل أن يتحول إلى مشكلة أثناء المجهود الشديد، ويُفترض أن يتكرر بشكل دوري لا مرة واحدة فقط.',
    bodyEn: 'The pre-participation examination is a comprehensive check done before an athlete starts a new training or competitive season, and it usually includes personal and family medical history, a cardiovascular exam, a musculoskeletal exam (joints and muscles), and sometimes a general fitness assessment depending on the sport.\n\nIts main goal is to catch any risk factor (such as an undiagnosed heart issue or an imbalanced muscular weakness) before it turns into a problem during intense effort, and it should be repeated periodically, not done just once.'
  },
  {
    specialty: 'sports_medicine',
    category: 'condition',
    title: 'الإجهاد الحراري وضربة الشمس أثناء التمرين',
    titleEn: 'Heat illness and heatstroke during exercise',
    body: 'يحدث الإجهاد الحراري عندما يعجز الجسم عن تبريد نفسه بكفاءة أثناء المجهود في جو حار أو رطب، ويبدأ بأعراض مثل التعب الزائد والصداع والدوار والتقلصات العضلية، وقد يتطور إلى ضربة شمس (حالة طارئة) إذا ظهر اضطراب في التركيز أو ارتفاع شديد في حرارة الجسم أو توقف التعرّق.\n\nتعتمد الوقاية على الترطيب الكافي قبل التمرين وأثناءه وبعده، والتأقلم التدريجي مع الحر، وتجنب المجهود الشديد في أوقات الذروة الحرارية. أي علامة تدل على ضربة شمس محتملة (تشوّش ذهني، فقدان الوعي، حرارة مرتفعة جدًا) هي حالة طوارئ تستوجب تدخلًا طبيًا فوريًا.',
    bodyEn: 'Heat illness occurs when the body cannot cool itself efficiently during exertion in hot or humid conditions, starting with symptoms such as excessive fatigue, headache, dizziness, and muscle cramps, and it can progress to heatstroke (a medical emergency) if confusion, a sharp rise in body temperature, or a stop in sweating appears.\n\nPrevention relies on adequate hydration before, during, and after exercise, gradual heat acclimatization, and avoiding intense effort during peak heat hours. Any sign of possible heatstroke (mental confusion, loss of consciousness, very high temperature) is an emergency requiring immediate medical attention.'
  },
  {
    specialty: 'sports_medicine',
    category: 'condition',
    title: 'نقص التوافر الطاقي عند الرياضيين (RED-S)',
    titleEn: 'Relative Energy Deficiency in Sport (RED-S)',
    body: 'يحدث نقص التوافر الطاقي (Relative Energy Deficiency in Sport) عندما لا تكفي الطاقة التي يحصل عليها الرياضي من الطعام لتغطية احتياجات التمرين إلى جانب باقي وظائف الجسم الأساسية، سواء كان ذلك مقصودًا (تقييد الأكل) أو غير مقصود (زيادة حمل التدريب دون زيادة مناسبة في الأكل).\n\nتتعدى تأثيراته الأداء الرياضي لتشمل صحة العظام، والدورة الهرمونية، والمناعة، وتتشابه أعراضه أحيانًا مع الإفراط في التدريب. ويحتاج تقييمه والتعامل معه إلى فريق متكامل (طبيب طب رياضي وأخصائي تغذية، وأحيانًا أخصائي نفسي)، لا إلى حل غذائي بسيط فقط.',
    bodyEn: 'Relative Energy Deficiency in Sport happens when the energy an athlete takes in from food is not enough to cover training demands alongside the body\'s other essential functions, whether that is intentional (restricted eating) or unintentional (increased training load without a matching increase in food intake).\n\nIts effects go beyond athletic performance to include bone health, hormonal cycles, and immunity, and its symptoms sometimes resemble overtraining. Assessing and managing it needs an integrated team (a sports medicine doctor and a nutrition specialist, and sometimes a psychologist), not just a simple dietary fix.'
  },
  {
    specialty: 'sports_medicine',
    category: 'protocol',
    title: 'ارتجاج المخ في الرياضة — مبدأ «عند الشك، اخرج»',
    titleEn: 'Concussion in sport — the "if in doubt, sit out" principle',
    body: 'ارتجاج المخ إصابة في وظيفة المخ تحدث بسبب ضربة مباشرة أو غير مباشرة للرأس، وقد تظهر أعراضه (صداع، دوار، تشوّش، حساسية للضوء) فورًا أو بعد ساعات. القاعدة الأساسية عند أي اشتباه بارتجاج: يخرج الرياضي من الملعب فورًا ولا يعود في اليوم نفسه، حتى لو خفّت الأعراض بسرعة.\n\nتكون العودة إلى الرياضة بعد الارتجاج تدريجية على مراحل (راحة ذهنية وجسدية، ثم نشاط خفيف، ثم مجهود متزايد) وتحت إشراف طبي مباشر — والتعجّل في الرجوع بعد الارتجاج من أخطر القرارات التي يمكن اتخاذها في الطب الرياضي.',
    bodyEn: 'A concussion is an injury to brain function caused by a direct or indirect blow to the head, and its symptoms (headache, dizziness, confusion, light sensitivity) can appear immediately or hours later. The fundamental rule for any suspected concussion is that the athlete leaves the field immediately and does not return the same day, even if symptoms fade quickly.\n\nReturn to sport after a concussion is gradual and staged (mental and physical rest, then light activity, then increasing effort) and under direct medical supervision — rushing the return after a concussion is one of the most dangerous decisions that can be made in sports medicine.'
  },

  /* ==================== أخصائي نفسي رياضي ==================== */
  {
    specialty: 'psychologist',
    category: 'education',
    title: 'قلق ما قبل المنافسة — شيء طبيعي ويمكن التعامل معه',
    titleEn: 'Pre-competition anxiety — normal, and manageable',
    body: 'التوتر قبل المنافسة إحساس طبيعي جدًا يمر به معظم الرياضيين، بل قد يحسّن بدرجة معينة مستوى التركيز والانتباه. وتبدأ المشكلة عندما يصل القلق إلى درجة يؤثر فيها على الأداء أو النوم أو الاستمتاع بالرياضة نفسها.\n\nمن الأساليب العامة التي تساعد: روتين ثابت قبل المنافسة، وتمارين تنفس بسيطة، والتركيز على العملية (الأداء نفسه) بدلًا من النتيجة فقط. وإذا أصبح القلق مستمرًا ويؤثر بوضوح على حياة الرياضي اليومية لا يوم المنافسة فقط، فإن التقييم من أخصائي نفسي رياضي يساعد في تحديد السبب والأسلوب الأنسب للتعامل معه.',
    bodyEn: 'Pre-competition nervousness is a very normal feeling and most athletes experience it; at a certain level it can even improve focus and attention. The issue arises when anxiety reaches a level that affects performance, sleep, or enjoyment of the sport itself.\n\nGeneral approaches that help include a consistent pre-competition routine, simple breathing exercises, and focusing on the process (the performance itself) rather than only the outcome. If the anxiety becomes persistent and clearly affects the athlete\'s daily life, not just competition day, an assessment by a sports psychologist helps identify the cause and the most suitable approach for managing it.'
  },
  {
    specialty: 'psychologist',
    category: 'condition',
    title: 'الاحتراق النفسي الرياضي (Burnout)',
    titleEn: 'Athlete burnout',
    body: 'الاحتراق النفسي حالة من الإنهاك الجسدي والذهني تحدث مع استمرار ضغط التدريب والمنافسة لفترة طويلة دون توازن كافٍ، ومن علاماتها الشائعة: فقدان الحماس والدافع اللذين كانا موجودين من قبل، وإحساس دائم بالإرهاق لا يتحسن بالراحة العادية، وابتعاد تدريجي عن الرياضة نفسيًا حتى لو استمر فيها الرياضي جسديًا.\n\nتتشابه أحيانًا مع الإفراط في التدريب الجسدي، لكن جانبها النفسي يحتاج إلى تقييم منفصل. ويحتاج التعامل معها إلى مراجعة شاملة لحمل التدريب وللحياة المحيطة بالرياضة معًا، لا مجرد يوم راحة أو يومين.',
    bodyEn: 'Burnout is a state of physical and mental exhaustion that develops from sustained training and competition pressure over a long period without enough balance. Common signs include losing the enthusiasm and motivation that used to be there, a persistent sense of exhaustion that does not improve with normal rest, and gradually disengaging from the sport emotionally even while continuing to participate physically.\n\nIt sometimes resembles physical overtraining, but its psychological side needs a separate assessment. Managing it requires a comprehensive review of both training load and life around the sport together, not just a day or two of rest.'
  },
  {
    specialty: 'psychologist',
    category: 'education',
    title: 'الخوف من تكرار الإصابة بعد العودة للرياضة',
    titleEn: 'Fear of re-injury after returning to sport',
    body: 'يُكمل كثير من الرياضيين التعافي الجسدي بالكامل (قوة، مدى حركة، لياقة) لكن يبقى لديهم تردد أو خوف من تكرار الإصابة نفسها، خصوصًا في الحركات التي كانت سبب الإصابة الأولى. وهذا إحساس شائع جدًا ولا يعني ضعفًا أو مبالغة.\n\nتجاهل هذا الجانب والاعتماد على الجاهزية الجسدية فقط قد يؤثر على طريقة أداء الحركة أو يؤخّر بلوغ الثقة الكاملة في العودة إلى المستوى السابق. ودمج الجانب النفسي في خطة العودة إلى الرياضة (بالتنسيق بين أخصائي التأهيل والأخصائي النفسي) يساعد الرياضي على العودة بثقة كاملة، لا بجسم سليم فقط.',
    bodyEn: 'Many athletes complete their physical recovery fully (strength, range of motion, fitness) but are left with hesitation or fear of repeating the same injury, especially in the movements that caused the original injury. This is a very common feeling and does not mean weakness or exaggeration.\n\nIgnoring this side and relying on physical readiness alone can affect how a movement is performed or delay full confidence in returning to the previous level. Integrating the psychological side into the return-to-sport plan (coordinated between the rehab specialist and the psychologist) helps the athlete return with full confidence, not just a sound body.'
  },
  {
    specialty: 'psychologist',
    category: 'education',
    title: 'الجانب النفسي في التعافي من الإصابات الطويلة',
    titleEn: 'The psychological side of recovering from long-term injuries',
    body: 'الإصابة الطويلة ليست تحديًا جسديًا فقط — فغالبًا ما يصاحبها إحساس بالإحباط، وفقدان جزء من الهوية أو الروتين اليومي، وأحيانًا قلق على مستقبل الرياضي في رياضته. والتعامل مع هذا الجانب بوعي يحسّن التزام الرياضي ببرنامج التأهيل نفسه.\n\nالتواصل المستمر مع الفريق (المدرب والأخصائي والأخصائي النفسي) بشأن الحالة النفسية أثناء التعافي، لا التقدم الجسدي فقط، يساعد في اكتشاف أي صعوبة مبكرًا والتعامل معها قبل أن تؤثر على الالتزام بالبرنامج.',
    bodyEn: 'A long-term injury is not just a physical challenge — it often brings a sense of frustration, the loss of part of one\'s identity or daily routine, and sometimes worry about the athlete\'s future in the sport. Consciously addressing this side improves the athlete\'s commitment to the rehab program itself.\n\nOngoing communication with the team (coach, specialist, and psychologist) about the athlete\'s emotional state during recovery, not just physical progress, helps catch any difficulty early and address it before it affects adherence to the program.'
  }
];
