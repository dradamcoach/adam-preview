/*
 * ADAM: دليل مطاعم مصر (أفضل طلب لكل هدف: تنشيف، بناء عضلات، متوازن)
 *
 * - السلاسل: القيم من جداول السلسلة نفسها. ماكدونالدز من جداول ماكدونالدز مصر،
 *   والباقي من جداول السلسلة المنشورة في أسواق أخرى (المصدر مكتوب على كل مطعم).
 * - الأكل المصري (فول وطعمية، كشري، شاورما وكبدة، مشويات): لا توجد قيم منشورة،
 *   فهي تقديرات من ADAM محسوبة من مكونات الحصة، ومكتوب عليها «تقدير».
 * - زر «سجّل الطلب في أكلي» يستخدم window.__adamScan.addFood من app.js (للعميل فقط).
 * - يفتح من مربع «مطاعم مصر» في الرئيسية ومن زر في نافذة اختيار الأكل.
 *
 * لا يغيّر قواعد Firestore ولا يكتب إلا في سجل أكل العميل عبر app.js.
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------ المصادر */
  var SRC = {
    mcd: { kind: 'eg', ar: 'جداول القيم الغذائية الرسمية لماكدونالدز مصر', en: 'McDonald’s Egypt official nutrition tables', url: 'https://www.mcdonalds.eg/Cms_Data/Contents/En/Media/pdfs/Nutrition/Nutrition-Facts-A402.pdf' },
    kfc: { kind: 'brand', ar: 'قيم KFC المنشورة في بريطانيا وأمريكا', en: 'KFC’s published values (UK and US)', url: 'https://www.kfc.com/full-nutrition-guide' },
    hardees: { kind: 'brand', ar: 'قيم هارديز المنشورة في أمريكا', en: 'Hardee’s published values (US)', url: 'https://www.hardees.com/nutritional-info' },
    bk: { kind: 'brand', ar: 'قيم برجر كينج المنشورة في بريطانيا', en: 'Burger King’s published values (UK)', url: '' },
    dominos: { kind: 'brand', ar: 'قيم دومينوز المنشورة في بريطانيا (بيتزا وسط، 8 شرائح)', en: 'Domino’s published values (UK, medium pizza, 8 slices)', url: 'https://dominos.a.bigcontent.io/v1/static/nutrition_pizzas' },
    subway: { kind: 'brand', ar: 'قيم صب واي المنشورة لمنطقة البحر المتوسط (مارس 2026)', en: 'Subway’s published values for the Mediterranean region (March 2026)', url: 'https://www.subway.com/en-cy/-/media/Cyprus/Documents/Nutrition/MED-Nutritional-Information-C2-2026-ENG.pdf' },
    pizzahut: { kind: 'brand', ar: 'قيم بيتزا هت المنشورة في نيوزيلندا (2021)', en: 'Pizza Hut’s published values (New Zealand, 2021)', url: 'https://static.phdvasia.com/nz/tenant/content/upload_7ef6f7d5-2990-4d11-80bc-f248bf6834fa.pdf' },
    papajohns: { kind: 'brand', ar: 'قيم بابا جونز المنشورة في بريطانيا (نوفمبر 2026)', en: 'Papa John’s published values (UK, November 2026)', url: 'https://www.papajohns.co.uk/static/assets/pdfs/nutritional-information.pdf' },
    popeyes: { kind: 'brand', ar: 'قيم بوبايز المنشورة في بريطانيا', en: 'Popeyes’ published values (UK)', url: 'https://popeyesuk.com/nutrition' },
    starbucks: { kind: 'brand', ar: 'قيم ستاربكس المنشورة: الأكل من أمريكا واللاتيه من بريطانيا', en: 'Starbucks’ published values: food from the US, latte from the UK', url: 'https://www.starbucks.com/menu/product/371/single/nutrition' },
    costa: { kind: 'brand', ar: 'قيم كوستا المنشورة في بريطانيا', en: 'Costa’s published values (UK)', url: 'https://www.costa.co.uk/menu/chicken-fajita-wrap' },
    littlecaesars: { kind: 'brand', ar: 'قيم ليتل سيزرز المنشورة في كندا (البيتزا مقسومة على 8 شرائح)', en: 'Little Caesars’ published values (Canada, pizza divided into 8 slices)', url: 'https://littlecaesars.ca/static/canadiannutritionguide-enca.pdf' },
    sbarro: { kind: 'brand', ar: 'قيم سبارو المنشورة في أمريكا (2022)', en: 'Sbarro’s published values (US, 2022)', url: 'https://sbarro.com/wp-content/uploads/2022/10/Sbarro-Nutrition-and-Allergen-Info-10.12.22.pdf' },
    tgif: { kind: 'brand', ar: 'قيم تي جي آي فرايدايز المنشورة في أمريكا (فبراير 2026)', en: 'TGI Fridays’ published values (US, February 2026)', url: 'https://tgifridays.com/wp-content/uploads/2026/02/TGI-Fridays-SYSTEM-ANI-Document-Q1-2026-Rollout-post-02.17.2027v1.pdf' },
    dunkin: { kind: 'brand', ar: 'قيم دانكن المنشورة في أمريكا (نوفمبر 2026)', en: 'Dunkin’s published values (US, November 2026)', url: 'https://www.dunkindonuts.com/nutrition/' },
    texas: { kind: 'brand', ar: 'قيم تكساس تشيكن المنشورة في ماليزيا (سوق حلال)', en: 'Texas Chicken’s published values (Malaysia, halal market)', url: 'https://malaysia.texaschicken.com/nutritionalinformation.pdf' },
    calories: { kind: 'eg', ar: 'قائمة كالوريز الرسمية في مصر', en: 'Calories’ official Egypt menu', url: 'https://www.calories-eg.com/menu/' },
    cbtl: { kind: 'brand', ar: 'دليل مشروبات كوفي بين المنشور في قطر', en: 'Coffee Bean & Tea Leaf’s published drinks guide (Qatar)', url: 'https://coffeebean.qa/wp-content/uploads/2023/11/21COR_NutritionGuide_Beverage_Digital_v1.pdf' },
    cinnabon: { kind: 'brand', ar: 'قيم سينابون المنشورة في قبرص', en: 'Cinnabon’s published values (Cyprus)', url: 'https://cinnaboncyprus.com/wp-content/uploads/2018/10/nutrition.pdf' },
    krispy: { kind: 'brand', ar: 'قيم كريسبي كريم المنشورة في بريطانيا (2025)', en: 'Krispy Kreme’s published values (UK, 2025)', url: 'https://www.krispykreme.co.uk/media/wysiwyg/Allergens/2025_Allergen_Nutrition_Book_281125_UK__Christmas_v2_.pdf' },
    baskin: { kind: 'brand', ar: 'قيم باسكن روبنز المنشورة في أمريكا', en: 'Baskin-Robbins’ published values (US)', url: 'https://www.baskinrobbins.com/content/dam/br/pdf/BRNutrition.pdf' },
    label: { kind: 'label', ar: 'بيانات العبوات على صفحات المنتجات في كارفور مصر، ومن Open Food Facts لما لا تعرضه كارفور', en: 'Pack data on Carrefour Egypt product pages, and Open Food Facts where Carrefour shows none', url: 'https://www.carrefouregypt.com/' },
    est: { kind: 'est', ar: 'تقدير من ADAM محسوب من مكونات الحصة المعتادة', en: 'ADAM estimate, calculated from the usual portion’s ingredients', url: '' }
  };

  /* ------------------------------------------------------------ البيانات
     i: الأصناف { الاسم [عربي، إنجليزي]، k سعرات، p بروتين، c كارب، f دهون (جم)، g وزن تقريبي للسجل }
     o: الطلبات لكل هدف { items: [[صنف، عدد]]، tip: [عربي، إنجليزي] } */
  var R = [
    {
      id: 'mcd', type: 'chain', src: 'mcd', q: 'McDonald’s',
      name: ['ماكدونالدز', 'McDonald’s'],
      i: {
        caesar: { n: ['سلطة سيزر بالدجاج (بدون صلصة)', 'Chicken Caesar Salad (no dressing)'], k: 129, p: 18.3, c: 4.8, f: 4.7, g: 212 },
        vin: { n: ['صلصة الخل (فينيجريت)', 'Vinaigrette dressing'], k: 38, p: 0.3, c: 9, f: 0.1, g: 50 },
        beef: { n: ['بيف برجر', 'Beefburger'], k: 252, p: 14.1, c: 33.1, f: 9.4, g: 103 },
        mcdouble: { n: ['ماك دبل', 'McDouble'], k: 386, p: 25.5, c: 35.1, f: 21.1, g: 161 },
        gcp: { n: ['جراند تشيكن بريمير', 'Grand Chicken Premier'], k: 855, p: 47.1, c: 69.4, f: 44.1, g: 312 },
        fish: { n: ['فيليه أو فيش', 'Filet-O-Fish'], k: 392, p: 18.6, c: 40.7, f: 17, g: 152 }
      },
      o: {
        cut: { items: [['caesar', 1], ['vin', 1], ['beef', 1]], tip: ['اختر صلصة الخل بدل صلصة السيزر، فصلصة السيزر تضيف 184 سعرة. اطلب ماءً أو مشروبًا بلا سكر، واترك البطاطس.', 'Pick the vinaigrette instead of Caesar dressing, which adds 184 kcal. Drink water or a sugar-free drink, and skip the fries.'] },
        bal: { items: [['mcdouble', 1], ['caesar', 1], ['vin', 1]], tip: ['إذا احتجت كاربًا أكثر في يوم التمرين، فالبطاطس الصغيرة تضيف 351 سعرة.', 'If you need more carbs on a training day, small fries add 351 kcal.'] },
        bulk: { items: [['gcp', 1], ['caesar', 1]], tip: ['وجبة غنية بالبروتين. يمكنك بدلًا منها اختيار فيليه أو فيش مرتين.', 'A high-protein meal. You can swap it for two Filet-O-Fish.'] }
      }
    },
    {
      id: 'kfc', type: 'chain', src: 'kfc', q: 'KFC',
      name: ['كنتاكي', 'KFC'],
      i: {
        breast: { n: ['صدر أوريجينال (قطعة)', 'Original Recipe breast (1 piece)'], k: 390, p: 39, c: 11, f: 21, g: 160 },
        drum: { n: ['دبوس أوريجينال (قطعة)', 'Original Recipe drumstick (1 piece)'], k: 130, p: 12, c: 4, f: 8, g: 60 },
        zinger: { n: ['زنجر ساندويتش', 'Zinger sandwich'], k: 468, p: 23, c: 43, f: 22, g: 200 },
        twister: { n: ['تويستر', 'Twister'], k: 520, p: 28.4, c: 46.1, f: 24, g: 230 }
      },
      o: {
        cut: { items: [['breast', 1], ['drum', 1]], tip: ['اطلب أوريجينال لا كرسبي، وإزالة الجلد المقلي تقلل الدهون كثيرًا. سلطة الكول سلو تضيف 150 سعرة أغلبها دهون.', 'Order Original, not crispy; removing the fried skin cuts a lot of fat. Coleslaw adds 150 kcal, mostly fat.'] },
        bal: { items: [['twister', 1], ['drum', 1]], tip: ['اترك البطاطس والمشروب الغازي العادي.', 'Skip the fries and regular soft drink.'] },
        bulk: { items: [['zinger', 1], ['breast', 1]], tip: ['وجبة مناسبة بعد التمرين. الأرز أو البطاطس تزيد الكارب إن احتجت.', 'Good after training. Add rice or fries if you need more carbs.'] }
      }
    },
    {
      id: 'hardees', type: 'chain', src: 'hardees', q: 'Hardee’s',
      name: ['هارديز', 'Hardee’s'],
      i: {
        mush: { n: ['ماشروم آند سويس', 'Mushroom & Swiss'], k: 580, p: 31, c: 40, f: 38, g: 215 },
        famous: { n: ['فيمس ستار', 'Famous Star'], k: 580, p: 28, c: 43, f: 39, g: 254 },
        super: { n: ['سوبر ستار', 'Super Star'], k: 850, p: 49, c: 43, f: 60, g: 341 }
      },
      o: {
        cut: { items: [['mush', 1]], tip: ['لا يوجد خيار خفيف حقًا هنا، فاجعلها وجبتك الحرة. اطلبه بلا مايونيز، ولا تضف بطاطس.', 'There is no truly light option here, so make it your free meal. Order it without mayo and skip the fries.'] },
        bal: { items: [['famous', 1]], tip: ['اطلبه بلا مايونيز لتقليل الدهون، واشرب ماءً.', 'Order it without mayo to cut fat, and drink water.'] },
        bulk: { items: [['super', 1]], tip: ['بروتين عالٍ، لكن الدهون عالية أيضًا، فلا تجعلها عادة يومية.', 'High protein, but high fat too, so don’t make it a daily habit.'] }
      }
    },
    {
      id: 'bk', type: 'chain', src: 'bk', q: 'Burger King',
      name: ['برجر كينج', 'Burger King'],
      i: {
        jr: { n: ['ووبر جونيور', 'Whopper Jr'], k: 300, p: 14, c: 28, f: 15, g: 143 },
        whopper: { n: ['ووبر', 'Whopper'], k: 595, p: 29, c: 53, f: 30, g: 287 },
        royale: { n: ['تشيكن رويال', 'Chicken Royale'], k: 568, p: 23, c: 52, f: 29, g: 217 }
      },
      o: {
        cut: { items: [['jr', 1]], tip: ['وجبة صغيرة، فأكمل البروتين في وجبتك التالية. اطلبه بلا مايونيز.', 'A small meal, so top up protein at your next meal. Order it without mayo.'] },
        bal: { items: [['whopper', 1]], tip: ['اترك البطاطس، واشرب ماءً أو مشروبًا بلا سكر.', 'Skip the fries and drink water or a sugar-free drink.'] },
        bulk: { items: [['whopper', 1], ['jr', 1]], tip: ['الووبر أعلى بروتينًا من تشيكن رويال بسعرات قريبة.', 'The Whopper has more protein than the Chicken Royale for similar calories.'] }
      }
    },
    {
      id: 'dominos', type: 'chain', src: 'dominos', q: 'Domino’s Pizza',
      name: ['دومينوز بيتزا', 'Domino’s Pizza'],
      i: {
        thin: { n: ['شريحة مارجريتا رقيقة (وسط)', 'Margherita slice, thin crust (medium)'], k: 157, p: 7.1, c: 16.4, f: 6.9, g: 60 },
        classic: { n: ['شريحة مارجريتا عادية (وسط)', 'Margherita slice, classic crust (medium)'], k: 202, p: 8.4, c: 25.1, f: 7.5, g: 75 }
      },
      o: {
        cut: { items: [['thin', 2]], tip: ['العجينة الرقيقة أقل سعرات. إضافة الدجاج تزيد البروتين، وتجنب الصلصات الكريمية.', 'Thin crust has fewer calories. Adding chicken raises protein; avoid creamy sauces.'] },
        bal: { items: [['thin', 3]], tip: ['أضف سلطة خضراء إن وجدت.', 'Add a green salad if available.'] },
        bulk: { items: [['classic', 4]], tip: ['اختر إضافات بروتين مثل الدجاج بدل اللحوم المصنعة.', 'Choose protein toppings like chicken instead of processed meats.'] }
      }
    },
    {
      id: 'subway', type: 'chain', src: 'subway', q: 'Subway',
      name: ['صب واي', 'Subway'],
      i: {
        chicken: { n: ['صدر دجاج 15 سم', 'Chicken breast, 15 cm'], k: 280, p: 22, c: 41, f: 3, g: 213 },
        tuna: { n: ['تونة 15 سم', 'Tuna, 15 cm'], k: 363, p: 21, c: 42, f: 12, g: 231 },
        teri30: { n: ['دجاج ترياكي 30 سم', 'Chicken Teriyaki, 30 cm'], k: 598, p: 44, c: 88, f: 8, g: 462 }
      },
      o: {
        cut: { items: [['chicken', 1]], tip: ['خضار كثيرة، بلا جبن، وصوص خفيف مثل الخردل.', 'Lots of vegetables, no cheese, and a light sauce such as mustard.'] },
        bal: { items: [['tuna', 1]], tip: ['التونة أعلى دهونًا من الدجاج، فاختر صوصًا خفيفًا.', 'Tuna has more fat than chicken, so choose a light sauce.'] },
        bulk: { items: [['teri30', 1]], tip: ['ساندويتش 30 سم يساوي ضعف قيم 15 سم. اطلب لحمًا مضاعفًا لبروتين أعلى.', 'A 30 cm sub is double the 15 cm values. Ask for double meat for more protein.'] }
      }
    },
    {
      id: 'pizzahut', type: 'chain', src: 'pizzahut', q: 'Pizza Hut',
      name: ['بيتزا هت', 'Pizza Hut'],
      i: {
        tend: { n: ['ساوثرن ستايل تندرز (قطعة)', 'Southern Style Tenders (1 piece)'], k: 65.4, p: 5.5, c: 4.5, f: 2.8, g: 40 },
        bite: { n: ['تشيكن بايتس (قطعة)', 'Chicken bite (1 piece)'], k: 49.1, p: 4.8, c: 2.6, f: 2.1, g: 31.5 },
        thin: { n: ['شريحة تشيكن ديلوكس رقيقة (كبيرة)', 'Chicken Deluxe slice, thin & crispy (large)'], k: 148.1, p: 8.1, c: 14.9, f: 6, g: 57.6 },
        pan: { n: ['شريحة تشيكن ديلوكس بان (كبيرة)', 'Chicken Deluxe slice, deep pan (large)'], k: 166.9, p: 9.1, c: 19, f: 5.8, g: 70.4 }
      },
      o: {
        cut: { items: [['tend', 4], ['thin', 1]], tip: ['التندرز تعطي بروتينًا جيدًا بسعرات قليلة، وشريحة واحدة رقيقة تكفي لطعم البيتزا.', 'Tenders give good protein for few calories, and one thin slice is enough for the pizza taste.'] },
        bal: { items: [['thin', 3], ['tend', 3]], tip: ['العجينة الرقيقة أقل من البان بنحو 19 سعرة في الشريحة.', 'Thin crust has about 19 kcal less per slice than deep pan.'] },
        bulk: { items: [['pan', 4], ['bite', 6]], tip: ['أضف قطع دجاج بدل شريحة خامسة لترفع البروتين.', 'Add chicken bites instead of a fifth slice to raise protein.'] }
      }
    },
    {
      id: 'papajohns', type: 'chain', src: 'papajohns', q: 'Papa John’s Pizza',
      name: ['بابا جونز', 'Papa John’s'],
      i: {
        wings6: { n: ['أجنحة دجاج مشوية سادة (6 قطع)', 'Plain roasted chicken wings (6 pieces)'], k: 404, p: 48.1, c: 2, f: 22.4, g: 204 },
        wings3: { n: ['أجنحة دجاج مشوية سادة (3 قطع)', 'Plain roasted chicken wings (3 pieces)'], k: 202, p: 24.1, c: 1, f: 11.2, g: 102 },
        poppers: { n: ['تشيكن بوبرز سادة (5 قطع)', 'Plain chicken poppers (5 pieces)'], k: 196, p: 18.4, c: 14.3, f: 7.1, g: 100 },
        thin: { n: ['شريحة تشيكن رقيقة (وسط)', 'Chicken slice, thin crust (medium)'], k: 156, p: 8.1, c: 20.4, f: 4.3, g: 72 },
        bbq: { n: ['شريحة باربكيو تشيكن عادية (وسط)', 'BBQ Chicken slice, original crust (medium)'], k: 219, p: 10.6, c: 29.5, f: 6, g: 89 }
      },
      o: {
        cut: { items: [['wings6', 1]], tip: ['اطلب الأجنحة بلا صوص: نحو 48 جرامًا بروتين في 400 سعرة.', 'Order the wings without a dip: about 48 g protein in 400 kcal.'] },
        bal: { items: [['thin', 3], ['poppers', 1]], tip: ['العجينة الرقيقة توفر نحو 58 سعرة في الشريحة مقارنة بالعادية.', 'Thin crust saves about 58 kcal per slice compared with the original crust.'] },
        bulk: { items: [['bbq', 4], ['wings3', 1]], tip: ['نصف بيتزا وسط مع أجنحة. اترك صوص الثوم لأنه يضيف دهونًا كثيرة.', 'Half a medium pizza with wings. Skip the garlic dip, which adds a lot of fat.'] }
      }
    },
    {
      id: 'popeyes', type: 'chain', src: 'popeyes', q: 'Popeyes',
      name: ['بوبايز', 'Popeyes'],
      i: {
        tend5: { n: ['تندرز كلاسيك (5 قطع)', 'Classic Tenders (5 pieces)'], k: 375, p: 57.3, c: 7.5, f: 13.5, g: 200 },
        tend3: { n: ['تندرز كلاسيك (3 قطع)', 'Classic Tenders (3 pieces)'], k: 225, p: 34.4, c: 4.5, f: 8.1, g: 120 },
        salad: { n: ['سلطة جانبية صغيرة', 'Small side salad'], k: 10, p: 0.4, c: 1.3, f: 0.2, g: 60 },
        fries: { n: ['بطاطس (عادي)', 'Fries (regular)'], k: 328, p: 5.1, c: 38.1, f: 16.1, g: 115 },
        bbq: { n: ['صوص باربكيو', 'BBQ dip'], k: 71, p: 0.3, c: 17.4, f: 0.2, g: 30 },
        sig2: { n: ['دجاج سيجنتشر (قطعتان)', 'Signature chicken (2 pieces)'], k: 473, p: 70, c: 2.5, f: 19.9, g: 260 },
        sand: { n: ['تشيكن ساندويتش كلاسيك', 'Classic chicken sandwich'], k: 528, p: 36.6, c: 35, f: 26.3, g: 230 }
      },
      o: {
        cut: { items: [['tend5', 1], ['salad', 1]], tip: ['التندرز أفضل نسبة بروتين للسعرات في القائمة. اترك صوص المايونيز بالثوم.', 'Tenders have the best protein-to-calorie ratio on the menu. Skip the garlic mayo dip.'] },
        bal: { items: [['tend3', 1], ['fries', 1], ['bbq', 1]], tip: ['صوص الباربكيو يوفر نحو 150 سعرة مقارنة بصوص المايونيز بالثوم.', 'BBQ dip saves about 150 kcal compared with garlic mayo.'] },
        bulk: { items: [['sig2', 1], ['sand', 1]], tip: ['كل قطعة دجاج تعطي نحو 35 جرامًا بروتين. إزالة الجلد تقلل الدهون.', 'Each chicken piece gives about 35 g protein. Removing the skin cuts fat.'] }
      }
    },
    {
      id: 'littlecaesars', type: 'chain', src: 'littlecaesars', q: 'Little Caesars',
      name: ['ليتل سيزرز', 'Little Caesars'],
      i: {
        wings: { n: ['أجنحة مشوية في الفرن (8 قطع)', 'Oven-roasted wings (8 pieces)'], k: 560, p: 56, c: 2, f: 36, g: 280 },
        bbq: { n: ['شريحة باربكيو تشيكن (كبيرة)', 'BBQ Chicken slice (large)'], k: 264, p: 15, c: 31.5, f: 8.8, g: 110 }
      },
      o: {
        cut: { items: [['wings', 1]], tip: ['أجنحة بلا صوص: نحو 56 جرامًا بروتين. شريحتا جبن أقل سعرات لكن بروتينهما نحو 16 جرامًا فقط.', 'Wings without a dip: about 56 g protein. Two cheese slices have fewer calories but only about 16 g protein.'] },
        bal: { items: [['bbq', 2]], tip: ['باربكيو تشيكن أعلى بروتينًا بين البيتزا الكبيرة. أضف سلطة إن استطعت.', 'BBQ Chicken has the most protein of the large pizzas. Add a salad if you can.'] },
        bulk: { items: [['wings', 1], ['bbq', 2]], tip: ['الأجنحة للبروتين والبيتزا للكارب. اترك الكريزي بريد (790 سعرة لـ 8 قطع).', 'Wings for protein, pizza for carbs. Skip Crazy Bread (790 kcal for 8 pieces).'] }
      }
    },
    {
      id: 'sbarro', type: 'chain', src: 'sbarro', q: 'Sbarro', warn: ['بعض هذه الأصناف قد لا تكون في قائمة الفرع في مصر، فاختر أقرب صنف لها.', 'Some of these items may not be on the menu in Egypt, so pick the closest item.'],
      name: ['سبارو', 'Sbarro'],
      i: {
        parmS: { n: ['تشيكن بارميزان (ستيم)', 'Chicken Parmesan (steam)'], k: 320, p: 32, c: 14, f: 16, g: 183 },
        parm: { n: ['تشيكن بارميزان (وحده)', 'Chicken Parmesan (à la carte)'], k: 260, p: 27, c: 15, f: 11, g: 189 },
        salad: { n: ['سلطة خضراء جانبية', 'Garden side salad'], k: 25, p: 1, c: 5, f: 0, g: 132 },
        spag: { n: ['سباجيتي (طبق جانبي)', 'Spaghetti (side)'], k: 420, p: 10, c: 52, f: 20, g: 284 },
        ziti: { n: ['بيكد زيتي بالدجاج (طبق جانبي)', 'Baked ziti with chicken (side)'], k: 760, p: 48, c: 56, f: 38, g: 580 }
      },
      o: {
        cut: { items: [['parmS', 1], ['salad', 1]], tip: ['اطلب الصوص على جنب.', 'Ask for the dressing on the side.'] },
        bal: { items: [['parm', 1], ['spag', 1]], tip: ['اطلب السباجيتي طبقًا جانبيًا لا وجبة كاملة (850 سعرة).', 'Order spaghetti as a side, not the full entrée (850 kcal).'] },
        bulk: { items: [['ziti', 1], ['parm', 1]], tip: ['صنفان بالدجاج يعطيان نحو 75 جرامًا بروتين.', 'Two chicken items give about 75 g protein.'] }
      }
    },
    {
      id: 'tgif', type: 'chain', src: 'tgif', q: 'TGI Fridays', warn: ['بعض هذه الأصناف قد لا تكون في قائمة الفرع في مصر، فاختر أقرب صنف لها.', 'Some of these items may not be on the menu in Egypt, so pick the closest item.'],
      name: ['تي جي آي فرايدايز', 'TGI Fridays'],
      i: {
        wings: { n: ['أجنحة تقليدية (8 قطع) بصوص بافلو', 'Traditional wings (8 pieces) with Buffalo sauce'], k: 340, p: 48, c: 0, f: 15, g: 280 },
        broc: { n: ['بروكلي بالزبدة والثوم', 'Garlic-butter broccoli'], k: 110, p: 4, c: 8, f: 8, g: 120 },
        sir6: { n: ['ستيك سيرلوين 6 أونصات (وحده)', '6 oz sirloin steak (no sides)'], k: 240, p: 23, c: 3, f: 15, g: 170 },
        mash: { n: ['بطاطس مهروسة', 'Mashed potatoes'], k: 340, p: 5, c: 58, f: 10, g: 200 },
        sir8: { n: ['طبق سيرلوين 8 أونصات بالبطاطس والبروكلي', '8 oz sirloin plate with mashed potatoes and broccoli'], k: 780, p: 51, c: 69, f: 36, g: 550 },
        chick: { n: ['صدر دجاج مشوي (إضافة)', 'Grilled chicken breast (add-on)'], k: 130, p: 20, c: 1, f: 5, g: 120 }
      },
      o: {
        cut: { items: [['wings', 1], ['broc', 1]], tip: ['اختر الأجنحة التقليدية لا البونلس، وصوص بافلو لا الصوصات الكريمية أو الحلوة.', 'Pick traditional wings, not boneless, and Buffalo sauce instead of creamy or sweet sauces.'] },
        bal: { items: [['sir6', 1], ['mash', 1], ['broc', 1]], tip: ['تكوين الطبق من الأصناف الجانبية يبقيه أقل من 700 سعرة.', 'Building the plate from sides keeps it under 700 kcal.'] },
        bulk: { items: [['sir8', 1], ['chick', 1]], tip: ['ستيك مع صدر دجاج: نحو 71 جرامًا بروتين. اطلب الصوص على جنب.', 'Steak with a chicken breast: about 71 g protein. Ask for sauces on the side.'] }
      }
    },
    {
      id: 'texas', type: 'chain', src: 'texas', q: 'Texas Chicken',
      name: ['تكساس تشيكن', 'Texas Chicken'],
      i: {
        breast: { n: ['صدر أوريجينال (قطعة)', 'Original Recipe breast (1 piece)'], k: 387, p: 45, c: 16.1, f: 15.7, g: 185 },
        thigh: { n: ['ورك أوريجينال (قطعة)', 'Original Recipe thigh (1 piece)'], k: 370, p: 29.5, c: 10.5, f: 23.3, g: 138 },
        mashr: { n: ['بطاطس مهروسة صغيرة', 'Mashed potatoes, regular'], k: 48, p: 1, c: 9.9, f: 0.6, g: 83 },
        mashl: { n: ['بطاطس مهروسة كبيرة', 'Mashed potatoes, large'], k: 200, p: 4.1, c: 41.1, f: 2.4, g: 345 },
        rice: { n: ['أرز متبّل', 'Flavored rice'], k: 312, p: 5.8, c: 58.6, f: 6, g: 177 }
      },
      o: {
        cut: { items: [['breast', 1], ['mashr', 1]], tip: ['اطلب الصدر دائمًا، ففيه أكبر قدر من البروتين لسعراته. اترك البسكويت (199 سعرة) واشرب مشروبًا بلا سكر.', 'Always ask for the breast: it has the most protein for its calories. Skip the biscuit (199 kcal) and drink a sugar-free drink.'] },
        bal: { items: [['breast', 1], ['mashl', 1]], tip: ['البطاطس المهروسة الكبيرة بدل المقلية توفر الدهون، فالمقلية الصغيرة وحدها 222 سعرة و13 جم دهون.', 'Large mash instead of fries saves fat; small fries alone are 222 kcal and 13 g fat.'] },
        bulk: { items: [['breast', 1], ['thigh', 1], ['rice', 1]], tip: ['الأرز أنظف مصدر كارب هنا. اترك الصدر الحار، ففيه 461 سعرة ودهون أكثر.', 'Rice is the cleanest carb side here. Skip the spicy breast, which has 461 kcal and more fat.'] }
      }
    },
    {
      id: 'calories', type: 'chain', src: 'calories', q: 'Calories restaurant',
      name: ['كالوريز', 'Calories'],
      ex: ['وجبات صحية بقيم منشورة', 'Healthy meals with published values'],
      i: {
        salad: { n: ['سوبر تشيكن سيزر سلاد', 'Super Chicken Caesar Salad'], k: 350, p: 46, c: 15, f: 12, g: 350 },
        mush: { n: ['وجبة دجاج بالمشروم (أرز بسمتي وخضار)', 'Chicken Mushroom Meal (basmati rice and vegetables)'], k: 599, p: 43, c: 83, f: 10, g: 450 },
        double: { n: ['وجبة دجاج مشوي مضاعف عالية البروتين', 'High Protein Double Grilled Chicken Meal'], k: 583, p: 70, c: 51, f: 10, g: 450 }
      },
      o: {
        cut: { items: [['salad', 1]], tip: ['سلطة غنية بالبروتين وقليلة الكارب. اشرب معها مشروبًا بلا سكر.', 'A high-protein, low-carb salad. Drink something sugar-free with it.'] },
        bal: { items: [['mush', 1]], tip: ['وجبة كاملة بكارب من الأرز ودهون قليلة.', 'A full meal with carbs from rice and little fat.'] },
        bulk: { items: [['double', 1], ['salad', 1]], tip: ['بروتين عالٍ جدًا ودهون قليلة، ومناسبة بعد التمرين.', 'Very high protein with little fat, good after training.'] }
      }
    },
    {
      id: 'starbucks', type: 'cafe', src: 'starbucks', q: 'Starbucks', warn: ['بعض هذه الأصناف قد لا تكون في قائمة الفرع في مصر، فاختر أقرب صنف لها.', 'Some of these items may not be on the menu in Egypt, so pick the closest item.'],
      name: ['ستاربكس', 'Starbucks'],
      i: {
        wrap: { n: ['راب سبانخ وفيتا وبياض بيض', 'Spinach, feta & egg white wrap'], k: 290, p: 20, c: 34, f: 8, g: 159 },
        turkey: { n: ['ساندويتش تركي بيكون وشيدر وبياض بيض', 'Turkey bacon, cheddar & egg white sandwich'], k: 260, p: 17, c: 30, f: 9, g: 142 },
        bites: { n: ['إيج بايتس بياض بيض وفلفل أحمر (قطعتان)', 'Egg white & red pepper egg bites (2)'], k: 170, p: 12, c: 11, f: 8, g: 130 },
        pocket: { n: ['تشيكن بروتين بوكيت', 'Chicken protein pocket'], k: 310, p: 20, c: 29, f: 13, g: 124 },
        latteG: { n: ['لاتيه بحليب خالي الدسم (جراندي)', 'Skim milk latte (grande)'], k: 115, p: 10.9, c: 15.3, f: 1, g: 470 },
        latteV: { n: ['لاتيه بحليب خالي الدسم (فينتي)', 'Skim milk latte (venti)'], k: 156, p: 14.7, c: 20.7, f: 1.4, g: 590 }
      },
      o: {
        cut: { items: [['wrap', 1], ['latteG', 1]], tip: ['اللاتيه بالحليب خالي الدسم يضيف نحو 11 جرامًا بروتين. اطلبه بلا سيروب.', 'A skim latte adds about 11 g protein. Order it without syrup.'] },
        bal: { items: [['turkey', 1], ['bites', 1], ['latteG', 1]], tip: ['أصناف بياض البيض تبقي الدهون قليلة.', 'Egg-white items keep fat low.'] },
        bulk: { items: [['pocket', 1], ['wrap', 1], ['bites', 1], ['latteV', 1]], tip: ['اترك المخبوزات الحلوة، فسعراتها عالية وبروتينها قليل.', 'Skip sweet pastries: high in calories, low in protein.'] }
      }
    },
    {
      id: 'costa', type: 'cafe', src: 'costa', q: 'Costa Coffee', warn: ['بعض هذه الأصناف قد لا تكون في قائمة الفرع في مصر، فاختر أقرب صنف لها.', 'Some of these items may not be on the menu in Egypt, so pick the closest item.'],
      name: ['كوستا', 'Costa Coffee'],
      i: {
        fajita: { n: ['راب فاهيتا دجاج', 'Chicken fajita wrap'], k: 407, p: 23, c: 49, f: 13, g: 187 },
        yog: { n: ['زبادي يوناني بالتوت والجرانولا', 'Greek-style yogurt with berries & granola'], k: 206, p: 11, c: 24, f: 6.9, g: 215 },
        toastie: { n: ['توستي دجاج بالجبن والناتشوز', 'Nacho chilli cheese & chicken toastie'], k: 586, p: 32, c: 55, f: 26, g: 226 }
      },
      o: {
        cut: { items: [['fajita', 1]], tip: ['أعلى صنف مالح في البروتين مقارنة بسعراته. اشرب أمريكانو أو شايًا معه.', 'The savoury item with the most protein for its calories. Have an Americano or tea with it.'] },
        bal: { items: [['fajita', 1], ['yog', 1]], tip: ['الزبادي يضيف 11 جرامًا بروتين، والجرانولا أكثر ما فيه سكرًا.', 'The yogurt adds 11 g protein; the granola holds most of its sugar.'] },
        bulk: { items: [['toastie', 1], ['fajita', 1]], tip: ['صنفان بالدجاج يعطيان 55 جرامًا بروتين.', 'Two chicken items give 55 g protein.'] }
      }
    },
    {
      id: 'dunkin', type: 'cafe', src: 'dunkin', q: 'Dunkin', warn: ['بعض هذه الأصناف قد لا تكون في قائمة الفرع في مصر، فاختر أقرب صنف لها.', 'Some of these items may not be on the menu in Egypt, so pick the closest item.'],
      name: ['دانكن', 'Dunkin’'],
      i: {
        wrap: { n: ['ويك أب راب بالتركي سوسيج', 'Turkey sausage wake-up wrap'], k: 230, p: 11, c: 15, f: 15, g: 100 },
        sand: { n: ['ساندويتش تركي سوسيج في إنجلش مافن', 'Turkey sausage sandwich on English muffin'], k: 460, p: 22, c: 39, f: 24, g: 165 },
        latte: { n: ['لاتيه بحليب خالي الدسم (كبير)', 'Skim milk latte (large)'], k: 130, p: 12, c: 20, f: 0, g: 590 }
      },
      o: {
        cut: { items: [['wrap', 1], ['latte', 1]], tip: ['اللاتيه الكبير بالحليب خالي الدسم يعطي 12 جرامًا بروتين بلا دهون. اطلبه بلا سكر.', 'A large skim latte gives 12 g protein and no fat. Order it without sugar.'] },
        bal: { items: [['sand', 1], ['latte', 1]], tip: ['الإنجلش مافن أقل سعرات ودهونًا من الكرواسون والبيجل.', 'An English muffin has fewer calories and less fat than a croissant or bagel.'] },
        bulk: { items: [['sand', 1], ['wrap', 1], ['latte', 1]], tip: ['اترك الدوناتس، فكل قطعة تضيف 250 إلى 400 سعرة ببروتين قليل.', 'Skip donuts: each adds 250 to 400 kcal with little protein.'] }
      }
    },
    {
      id: 'cbtl', type: 'cafe', src: 'cbtl', q: 'Coffee Bean & Tea Leaf',
      name: ['كوفي بين آند تي ليف', 'Coffee Bean & Tea Leaf'],
      ex: ['مشروبات فقط', 'Drinks only'],
      i: {
        cold: { n: ['كولد برو لاتيه (12 أونصة)', 'Cold Brew Latte (12 oz)'], k: 60, p: 5, c: 9, f: 0, g: 355 },
        latte16: { n: ['كافيه لاتيه (16 أونصة)', 'Café Latte (16 oz)'], k: 280, p: 14, c: 23, f: 15, g: 473 },
        latte20: { n: ['كافيه لاتيه (20 أونصة)', 'Café Latte (20 oz)'], k: 340, p: 18, c: 28, f: 18, g: 591 }
      },
      o: {
        cut: { items: [['cold', 1]], tip: ['أو أمريكانو بأي حجم (5 إلى 10 سعرات). بلا شراب سكري.', 'Or an Americano in any size (5 to 10 kcal). No syrup.'] },
        bal: { items: [['latte16', 1]], tip: ['اطلبه بحليب خالي الدسم لتقل الدهون كثيرًا، فالقيم هنا بالحليب العادي.', 'Ask for skim milk to cut most of the fat; these values use regular milk.'] },
        bulk: { items: [['latte20', 1]], tip: ['مشروب مع وجبة، لا بديل عنها. بلا شراب سكري.', 'A drink alongside a meal, not instead of one. No syrup.'] }
      }
    },
    {
      id: 'cinnabon', type: 'cafe', src: 'cinnabon', q: 'Cinnabon', treat: true, 
      name: ['سينابون', 'Cinnabon'],
      i: {
        mini: { n: ['مينيبون', 'Minibon'], k: 318, p: 5, c: 46, f: 14, g: 88 },
        classic: { n: ['سينابون كلاسيك', 'Classic Cinnabon'], k: 722, p: 11, c: 104, f: 30, g: 220 },
        coffee: { n: ['قهوة سادة (12 أونصة)', 'Black coffee (12 oz)'], k: 5, p: 0, c: 0, f: 0, g: 355 },
        milk: { n: ['حليب خالي الدسم (12 أونصة)', 'Skim milk (12 oz)'], k: 120, p: 12, c: 17, f: 0, g: 355 }
      },
      o: {
        cut: { items: [['mini', 1], ['coffee', 1]], tip: ['في التنشيف اكتفِ بالمينيبون، وخذ البروتين من باقي يومك.', 'On a cut keep to the Minibon and get your protein from the rest of the day.'] },
        bal: { items: [['mini', 1], ['milk', 1]], tip: ['الحليب يضيف بعض البروتين. اترك كوب الكريمة الإضافي (210 سعرات).', 'The milk adds some protein. Skip the extra frosting cup (210 kcal).'] },
        bulk: { items: [['classic', 1], ['milk', 1]], tip: ['سعرات عالية وبروتين قليل، فاجعلها مكافأة لا وجبة يومية.', 'High calories and little protein, so keep it as a treat, not a daily meal.'] }
      }
    },
    {
      id: 'krispy', type: 'cafe', src: 'krispy', q: 'Krispy Kreme', treat: true, 
      name: ['كريسبي كريم', 'Krispy Kreme'],
      i: {
        mini: { n: ['ميني أوريجينال جليزد', 'Mini Original Glazed'], k: 100, p: 1.6, c: 14, f: 4.1, g: 26 },
        orig: { n: ['أوريجينال جليزد', 'Original Glazed'], k: 195, p: 3, c: 27, f: 7.9, g: 51 }
      },
      o: {
        cut: { items: [['mini', 1]], tip: ['قطعة صغيرة واحدة تكفي لو اشتهيتها.', 'One mini is enough if you have a craving.'] },
        bal: { items: [['orig', 1]], tip: ['الأوريجينال أخف دونات كاملة الحجم، والمحشوة والمغطاة بين 255 و385 سعرة.', 'The Original Glazed is the lightest full-size doughnut; filled and topped ones run 255 to 385 kcal.'] },
        bulk: { items: [['orig', 2]], tip: ['بروتين قليل جدًا، فاجعلها إضافة لا وجبة.', 'Very little protein, so make it an extra, not a meal.'] }
      }
    },
    {
      id: 'baskin', type: 'cafe', src: 'baskin', q: 'Baskin Robbins', treat: true, 
      name: ['باسكن روبنز', 'Baskin-Robbins'],
      i: {
        sherbet: { n: ['شربات قوس قزح (كرة صغيرة في كوب)', 'Rainbow Sherbet (small scoop, cup)'], k: 100, p: 1, c: 22, f: 1.5, g: 71 },
        jamoca: { n: ['جاموكا (كرة عادية في كوب)', 'Jamoca (regular scoop, cup)'], k: 220, p: 5, c: 21, f: 13, g: 113 },
        mousse: { n: ['شوكولاتة موس رويال (كرة عادية في كوب)', 'Chocolate Mousse Royale (regular scoop, cup)'], k: 310, p: 5, c: 35, f: 17, g: 113 }
      },
      o: {
        cut: { items: [['sherbet', 1]], tip: ['اطلبها في كوب لا في بسكويت، واترك الميلك شيك.', 'Ask for a cup, not a cone, and skip the shakes.'] },
        bal: { items: [['jamoca', 1]], tip: ['كرة واحدة في كوب. الميلك شيك الصغير وحده أعلى بكثير.', 'One scoop in a cup. A small shake alone is far higher.'] },
        bulk: { items: [['mousse', 1]], tip: ['حلوى للمتعة لا للبروتين، فأكمل بروتينك من وجبتك.', 'A treat for enjoyment, not protein; get your protein from your meal.'] }
      }
    },
    {
      id: 'foul', type: 'eg', src: 'est', q: 'فول وطعمية',
      name: ['فول وطعمية', 'Foul and falafel'],
      ex: ['مثل جاد وزووبا', 'e.g. Gad, Zooba'],
      i: {
        foul: { n: ['ساندويتش فول (عيش بلدي)', 'Foul sandwich (baladi bread)'], k: 330, p: 14, c: 55, f: 6, g: 170 },
        taam: { n: ['ساندويتش طعمية بالطحينة والسلطة', 'Falafel sandwich with tahini and salad'], k: 515, p: 19, c: 62, f: 22, g: 175 },
        egg: { n: ['بيضة مسلوقة', 'Boiled egg'], k: 78, p: 6.3, c: 0.6, f: 5.3, g: 50 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['foul', 1], ['egg', 2], ['salad', 1]], tip: ['اطلب الفول بزيت قليل، وتجنب البطاطس والباذنجان المقلي.', 'Ask for foul with little oil, and avoid fried potatoes and eggplant.'] },
        bal: { items: [['foul', 2], ['egg', 1]], tip: ['الفول مصدر جيد للألياف والبروتين النباتي.', 'Foul is a good source of fibre and plant protein.'] },
        bulk: { items: [['foul', 1], ['taam', 1], ['egg', 2]], tip: ['أضف كوب لبن أو زبادي لرفع البروتين.', 'Add a cup of milk or yoghurt to raise protein.'] }
      }
    },
    {
      id: 'koshary', type: 'eg', src: 'est', q: 'كشري',
      name: ['كشري', 'Koshary'],
      ex: ['مثل أبو طارق وكشري التحرير', 'e.g. Abou Tarek, Koshary El Tahrir'],
      i: {
        small: { n: ['كشري طبق صغير', 'Koshary, small plate'], k: 585, p: 18, c: 89, f: 18, g: 400 },
        large: { n: ['كشري طبق كبير', 'Koshary, large plate'], k: 880, p: 27, c: 134, f: 27, g: 600 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['small', 1], ['salad', 1]], tip: ['اطلب العدس والحمص زيادة والبصل المقلي قليلًا. الكشري غني بالكارب وقليل البروتين، فاجعله مرة في الأسبوع أثناء التنشيف.', 'Ask for extra lentils and chickpeas and less fried onion. Koshary is high in carbs and low in protein, so keep it to once a week while cutting.'] },
        bal: { items: [['small', 1]], tip: ['وجبة مناسبة بعد التمرين لأنها غنية بالكارب.', 'A good post-training meal because it is rich in carbs.'] },
        bulk: { items: [['large', 1]], tip: ['البروتين قليل، فأكمله بلبن أو زبادي أو بيضتين في وجبة قريبة.', 'Protein is low, so top it up with milk, yoghurt or two eggs at a nearby meal.'] }
      }
    },
    {
      id: 'shawarma', type: 'eg', src: 'est', q: 'شاورما',
      name: ['شاورما وكبدة', 'Shawarma and liver'],
      ex: ['محلات الشاورما والكبدة الإسكندراني', 'Shawarma and Alexandrian liver shops'],
      i: {
        shaw: { n: ['ساندويتش شاورما فراخ بالثومية', 'Chicken shawarma sandwich with garlic sauce'], k: 480, p: 30, c: 39, f: 23, g: 200 },
        shawnt: { n: ['ساندويتش شاورما فراخ بلا ثومية', 'Chicken shawarma sandwich, no garlic sauce'], k: 380, p: 30, c: 38, f: 12, g: 185 },
        kebda: { n: ['ساندويتش كبدة إسكندراني', 'Alexandrian liver sandwich'], k: 385, p: 29, c: 39, f: 12, g: 160 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['kebda', 1], ['salad', 1]], tip: ['الكبدة غنية بالبروتين والحديد. الثومية تضيف دهونًا كثيرة، فاطلبها جانبًا.', 'Liver is rich in protein and iron. Garlic sauce adds a lot of fat, so ask for it on the side.'] },
        bal: { items: [['shawnt', 1], ['kebda', 1]], tip: ['اطلب الشاورما في عيش بلدي أو صاج بدل الفينو إن وجد.', 'Ask for the shawarma in baladi or saj bread instead of a soft roll if available.'] },
        bulk: { items: [['shaw', 1], ['shawnt', 1], ['kebda', 1]], tip: ['وجبة كبيرة، ويمكنك تقسيمها على وجبتين.', 'A big meal; you can split it across two meals.'] }
      }
    },
    {
      id: 'grill', type: 'eg', src: 'est', q: 'مشويات',
      name: ['مشويات', 'Grills'],
      ex: ['محلات المشويات والفراخ المشوية', 'Grill houses and grilled chicken shops'],
      i: {
        qbns: { n: ['ربع فرخة صدر مشوي بلا جلد', 'Quarter grilled chicken breast, skinless'], k: 248, p: 46, c: 0, f: 5.4, g: 150 },
        qb: { n: ['ربع فرخة صدر مشوي بالجلد', 'Quarter grilled chicken breast, with skin'], k: 296, p: 44.7, c: 0, f: 11.7, g: 150 },
        kofta: { n: ['كفتة مشوية (ربع كيلو قبل الشوي)', 'Grilled kofta (250 g raw)'], k: 450, p: 36, c: 5, f: 32, g: 180 },
        rice: { n: ['طبق أرز أبيض', 'Plate of white rice'], k: 330, p: 5.4, c: 56, f: 8.6, g: 200 },
        bread: { n: ['رغيف عيش بلدي', 'Baladi bread, 1 loaf'], k: 245, p: 8, c: 50, f: 1.4, g: 90 },
        breadh: { n: ['نصف رغيف عيش بلدي', 'Baladi bread, half loaf'], k: 122, p: 4, c: 25, f: 0.7, g: 45 },
        tahina: { n: ['طحينة (ملعقتان كبيرتان)', 'Tahini sauce (2 tablespoons)'], k: 120, p: 3.5, c: 4, f: 10, g: 30 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['qbns', 1], ['salad', 1], ['breadh', 1]], tip: ['أفضل اختيار للتنشيف في أي مطعم: بروتين عالٍ ودهون قليلة.', 'The best cutting choice anywhere: high protein and low fat.'] },
        bal: { items: [['kofta', 1], ['salad', 1], ['breadh', 1]], tip: ['الكفتة أعلى دهونًا من الفراخ، فلا تضف الطحينة هنا.', 'Kofta has more fat than chicken, so skip the tahini here.'] },
        bulk: { items: [['qb', 1], ['rice', 1], ['bread', 1], ['tahina', 1]], tip: ['وجبة متكاملة بعد التمرين: بروتين وكارب.', 'A complete post-training meal: protein and carbs.'] }
      }
    },
    {
      id: 'burger', type: 'eg', src: 'est', q: 'burger',
      name: ['برجر مصري', 'Egyptian burger chains'],
      ex: ['مثل بافلو برجر وبازوكا ووحمي', 'e.g. Buffalo Burger, Bazooka, Wahmy'],
      i: {
        single: { n: ['برجر لحم كلاسيك (قطعة لحم واحدة)', 'Classic beef burger (single patty)'], k: 560, p: 30, c: 40, f: 31, g: 230 },
        double: { n: ['برجر لحم دبل', 'Double beef burger'], k: 880, p: 52, c: 42, f: 56, g: 340 },
        chick: { n: ['برجر دجاج مشوي', 'Grilled chicken burger'], k: 450, p: 34, c: 42, f: 15, g: 240 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['chick', 1], ['salad', 1]], tip: ['اختر الدجاج المشوي لا المقلي، واطلب الصوص قليلًا. البطاطس الوسط تضيف نحو 350 سعرة.', 'Choose grilled, not fried, chicken and ask for little sauce. Medium fries add about 350 kcal.'] },
        bal: { items: [['single', 1]], tip: ['بلا جبنة إضافية وبلا بطاطس، واشرب ماءً.', 'No extra cheese and no fries; drink water.'] },
        bulk: { items: [['double', 1]], tip: ['البروتين عالٍ لكن الدهون عالية أيضًا، فلا تجعله عادة يومية.', 'High protein, but high fat too, so don’t make it a daily habit.'] }
      }
    },
    {
      id: 'chicksand', type: 'eg', src: 'est', q: 'سندوتشات فراخ',
      name: ['سندوتشات فراخ', 'Chicken sandwich chains'],
      ex: ['مثل مؤمن وكوك دور', 'e.g. Mo’men, Cook Door'],
      i: {
        grill: { n: ['ساندويتش فراخ مشوية (شيش طاووق)', 'Grilled chicken sandwich (shish tawook)'], k: 420, p: 32, c: 45, f: 12, g: 220 },
        crispy: { n: ['ساندويتش فراخ كرسبي أو بانيه', 'Crispy or breaded chicken sandwich'], k: 620, p: 26, c: 58, f: 31, g: 240 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['grill', 1], ['salad', 1]], tip: ['المشوي أقل من المقلي بنحو 200 سعرة. اطلب المايونيز قليلًا.', 'Grilled has about 200 kcal less than fried. Ask for little mayo.'] },
        bal: { items: [['crispy', 1]], tip: ['إذا اخترت المقلي فاجعله ساندويتشًا واحدًا بلا بطاطس.', 'If you pick fried, keep it to one sandwich without fries.'] },
        bulk: { items: [['grill', 2]], tip: ['ساندويتشان مشويان يعطيان بروتينًا أعلى من ساندويتش مقلي بدهون أقل.', 'Two grilled sandwiches give more protein than a fried one, with less fat.'] }
      }
    },
    {
      id: 'feteer', type: 'eg', src: 'est', q: 'فطاطري',
      name: ['فطير ومعجنات', 'Feteer and pastries'],
      ex: ['الفطاطري ومحلات المعجنات', 'Feteer and pastry shops'],
      i: {
        halfch: { n: ['نصف فطيرة دجاج', 'Half a chicken feteer'], k: 356, p: 20, c: 37.5, f: 14, g: 150 },
        chick: { n: ['فطيرة دجاج (حوالي 300 جم)', 'Chicken feteer (about 300 g)'], k: 712, p: 40, c: 75, f: 28, g: 300 },
        meat: { n: ['فطيرة لحم مفروم (حوالي 300 جم)', 'Minced-meat feteer (about 300 g)'], k: 818, p: 38, c: 72, f: 42, g: 300 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['halfch', 1], ['salad', 1]], tip: ['اطلب الفطيرة بلا سمن إضافي على وجهها، وشاركها مع غيرك أو احتفظ بنصفها.', 'Ask for no extra ghee on top, and share it or save half.'] },
        bal: { items: [['chick', 1], ['salad', 1]], tip: ['الدجاج أخف من اللحم المفروم والسجق، واترك الحلو بالعسل والقشطة.', 'Chicken is lighter than minced meat or sausage; skip the sweet honey-and-cream feteer.'] },
        bulk: { items: [['meat', 1], ['salad', 1]], tip: ['سعرات عالية ودهون كثيرة، فاجعلها مرة لا عادة، ويُفضَّل بعد التمرين.', 'High in calories and fat, so make it occasional, ideally after training.'] }
      }
    },
    {
      id: 'fish', type: 'eg', src: 'est', q: 'مطعم أسماك',
      name: ['أسماك', 'Seafood'],
      ex: ['محلات السمك المشوي', 'Grilled fish restaurants'],
      i: {
        fish: { n: ['سمك مشوي (بلطي أو دنيس، 200 جم صافي)', 'Grilled fish (tilapia or sea bream, 200 g edible)'], k: 256, p: 52, c: 0, f: 5.4, g: 200 },
        shrimp: { n: ['جمبري مشوي (150 جم)', 'Grilled shrimp (150 g)'], k: 150, p: 31, c: 1.5, f: 2.5, g: 150 },
        rice: { n: ['أرز صيادية (طبق)', 'Sayadeya rice (plate)'], k: 350, p: 7, c: 62, f: 8, g: 200 },
        breadh: { n: ['نصف رغيف عيش بلدي', 'Baladi bread, half loaf'], k: 122, p: 4, c: 25, f: 0.7, g: 45 },
        tahina: { n: ['طحينة (ملعقتان كبيرتان)', 'Tahini sauce (2 tablespoons)'], k: 120, p: 3.5, c: 4, f: 10, g: 30 },
        salad: { n: ['سلطة خضراء', 'Green salad'], k: 30, p: 1.3, c: 6, f: 0.3, g: 150 }
      },
      o: {
        cut: { items: [['fish', 1], ['salad', 1], ['breadh', 1]], tip: ['السمك المشوي من أفضل اختيارات التنشيف. اترك السمك المقلي والسنجاري بالزيت الكثير.', 'Grilled fish is one of the best cutting choices. Avoid fried fish and oily styles.'] },
        bal: { items: [['fish', 1], ['rice', 1], ['salad', 1]], tip: ['وجبة متوازنة: بروتين عالٍ وكارب من الأرز.', 'A balanced meal: high protein with carbs from the rice.'] },
        bulk: { items: [['fish', 1], ['shrimp', 1], ['rice', 1], ['tahina', 1]], tip: ['بروتين عالٍ جدًا، ومناسبة بعد التمرين.', 'Very high in protein and good after training.'] }
      }
    },
    {
      id: 'shop_bf', type: 'shop', src: 'label', q: 'supermarket',
      name: ['فطور من السوبر ماركت', 'Supermarket breakfast'],
      ex: ['منتجات موجودة في كارفور وغيره', 'Products sold at Carrefour and others'],
      i: {
        hipro: { n: ['زبادي يوناني دانون هاي برو سادة (200 جم)', 'Danone HiPRO plain Greek yogurt (200 g)'], k: 118, p: 18, c: 9.7, f: 0.8, g: 200 },
        halo: { n: ['قرص أرز هالو (7 جم)', 'Halo rice cake (7 g)'], k: 27, p: 0.5, c: 5.7, f: 0.2, g: 7 },
        oats60: { n: ['شوفان كويكر (60 جم)', 'Quaker oats (60 g)'], k: 235.5, p: 7.8, c: 39.4, f: 4.8, g: 60 },
        oats100: { n: ['شوفان كويكر (100 جم)', 'Quaker oats (100 g)'], k: 392.5, p: 13, c: 65.7, f: 8, g: 100 },
        milk250: { n: ['حليب ذا ملك مان خالي الدسم (250 مل)', 'The Milk Man skimmed milk (250 ml)'], k: 92, p: 7.5, c: 12.2, f: 1.2, g: 250 },
        milk400: { n: ['حليب ذا ملك مان خالي الدسم (400 مل)', 'The Milk Man skimmed milk (400 ml)'], k: 148, p: 12, c: 19.6, f: 2, g: 400 },
        hvan: { n: ['مشروب زبادي دانون هاي برو بالفانيليا (260 جم)', 'Danone HiPRO vanilla yogurt drink (260 g)'], k: 187, p: 20.4, c: 17.6, f: 3.9, g: 260 },
        linohp: { n: ['زبدة فول سوداني لينو عالية البروتين (32 جم)', 'Lino High Protein peanut butter (32 g)'], k: 170, p: 11, c: 9, f: 11, g: 32 }
      },
      o: {
        cut: { items: [['hipro', 1], ['halo', 3]], tip: ['زبادي عالي البروتين مع قرمشة قليلة السعرات. أضف فاكهة صغيرة لو أردت.', 'High-protein yogurt with a low-calorie crunch. Add a small fruit if you like.'] },
        bal: { items: [['oats60', 1], ['milk250', 1], ['hvan', 1]], tip: ['اطبخ الشوفان بالحليب، واشرب الزبادي بجانبه.', 'Cook the oats in the milk and drink the yogurt drink alongside.'] },
        bulk: { items: [['oats100', 1], ['milk400', 1], ['linohp', 1], ['hvan', 1]], tip: ['فطور كبير ومناسب لأيام التمرين.', 'A big breakfast, good for training days.'] }
      }
    },
    {
      id: 'shop_lunch', type: 'shop', src: 'label', q: 'supermarket',
      name: ['غداء سريع من السوبر ماركت', 'Quick supermarket lunch'],
      ex: ['بلا طبخ أو بطبخ قليل', 'No cooking or very little'],
      i: {
        tuna: { n: ['تونة صن شاين دايت (100 جم)', 'Sunshine Diet tuna (100 g)'], k: 103, p: 23, c: 1, f: 0, g: 100 },
        toast: { n: ['توست ريتش بيك قمح كامل بلا سكر (شريحتان، 50 جم)', 'Rich Bake whole-wheat sugar-free toast (2 slices, 50 g)'], k: 108, p: 6.2, c: 23.2, f: 0.5, g: 50 },
        temry: { n: ['فيليه دجاج تمري متبّل بالشواء (100 جم)', 'Temry BBQ marinated chicken fillet (100 g)'], k: 132, p: 18.3, c: 0, f: 6.6, g: 100 },
        avanti: { n: ['جبن قريش أفانتي (150 جم)', 'Avanti cottage cheese (150 g)'], k: 132, p: 20.2, c: 6, f: 3, g: 150 }
      },
      o: {
        cut: { items: [['tuna', 1], ['toast', 1]], tip: ['ساندويتش تونة سريع. أضف خضارًا كما تشاء، فسعراتها قليلة.', 'A quick tuna sandwich. Add as many vegetables as you like; they are low in calories.'] },
        bal: { items: [['temry', 2], ['toast', 2]], tip: ['سخّن الفيليه في المقلاة بلا زيت، واصنع منه ساندويتشين.', 'Heat the fillet in a pan without oil and make two sandwiches.'] },
        bulk: { items: [['temry', 3], ['toast', 3], ['avanti', 1]], tip: ['بروتين عالٍ جدًا، ومناسب بعد التمرين.', 'Very high protein, good after training.'] }
      }
    },
    {
      id: 'shop_snack', type: 'shop', src: 'label', q: 'supermarket',
      name: ['سناك من السوبر ماركت', 'Supermarket snack'],
      ex: ['للطريق أو بين الوجبات', 'On the go or between meals'],
      i: {
        asdekaa: { n: ['جبن قريش الأصدقاء (150 جم)', 'Al Asdekaa cottage cheese (150 g)'], k: 88, p: 18, c: 3.4, f: 0.3, g: 150 },
        halo: { n: ['قرص أرز هالو (7 جم)', 'Halo rice cake (7 g)'], k: 27, p: 0.5, c: 5.7, f: 0.2, g: 7 },
        gh: { n: ['بار بروتين جود هابيتس بوست (60 جم)', 'The Good Habits Boost protein bar (60 g)'], k: 215, p: 18, c: 21, f: 6.5, g: 60 },
        hipro: { n: ['زبادي يوناني دانون هاي برو سادة (200 جم)', 'Danone HiPRO plain Greek yogurt (200 g)'], k: 118, p: 18, c: 9.7, f: 0.8, g: 200 },
        zero: { n: ['بار بروتين زيرو لين (70 جم)', 'Zero Lean protein bar (70 g)'], k: 229, p: 24, c: 28.5, f: 5, g: 70 },
        hvan: { n: ['مشروب زبادي دانون هاي برو بالفانيليا (260 جم)', 'Danone HiPRO vanilla yogurt drink (260 g)'], k: 187, p: 20.4, c: 17.6, f: 3.9, g: 260 },
        linolf: { n: ['زبدة فول سوداني لينو قليلة الدسم (32 جم)', 'Lino Less Fat peanut butter (32 g)'], k: 190, p: 7, c: 14, f: 12, g: 32 }
      },
      o: {
        cut: { items: [['asdekaa', 1], ['halo', 2]], tip: ['سناك عالي البروتين بأقل من 150 سعرة.', 'A high-protein snack under 150 kcal.'] },
        bal: { items: [['gh', 1], ['hipro', 1], ['halo', 4]], tip: ['مناسب للطريق أو العمل، ويغني عن وجبة صغيرة.', 'Good for the road or work, and can replace a small meal.'] },
        bulk: { items: [['zero', 2], ['hvan', 1], ['linolf', 1], ['halo', 4]], tip: ['قسّمها على اليوم بين الوجبات لتزيد سعراتك وبروتينك.', 'Spread it across the day between meals to raise your calories and protein.'] }
      }
    }
  ];

  /* ------------------------------------------------------------ النصوص */
  var TX = {
    ar: {
      title: 'مطاعم مصر: أفضل طلب لهدفك',
      sub: 'اختر هدفك، ثم المطعم أو الكافيه أو السوبر ماركت، لترى الطلب المقترح وقيمه.',
      tile: 'مطاعم مصر',
      open_btn: 'من مطعم',
      cut: 'تنشيف', bal: 'متوازن', bulk: 'بناء عضلات',
      cut_d: 'سعرات أقل وبروتين أعلى.',
      bal_d: 'وجبة معتدلة للحفاظ على الوزن.',
      bulk_d: 'سعرات وبروتين أعلى، ويفضَّل بعد التمرين.',
      chains: 'سلاسل المطاعم',
      egypt: 'الأكل المصري',
      cafes: 'الكافيهات والحلويات',
      shops: 'منتجات السوبر ماركت',
      badge_label: 'من بيانات العبوة',
      note_label: 'القيم من بيانات العبوة كما تعرضها صفحة المنتج، وقد يغيّر المصنع الوصفة، فراجع العبوة نفسها.',
      treat: 'حلوى للمتعة وليست وجبة، فاجعلها مرة في الأسبوع واحسبها من سعرات يومك.',
      order: 'الطلب المقترح',
      total: 'الإجمالي',
      kcal: 'سعرة', p: 'بروتين', c: 'كارب', f: 'دهون', g: 'جم',
      tip: 'نصيحة',
      src: 'مصدر القيم',
      src_open: 'افتح المصدر',
      badge_eg: 'قيم رسمية لمصر',
      badge_brand: 'قيم السلسلة',
      badge_est: 'تقدير',
      note_brand: 'قيم السلسلة المنشورة خارج مصر، وقد تختلف الوصفة والحجم في مصر قليلًا.',
      note_est: 'تقديرات تقريبية (قد تختلف 20% زيادة أو نقصًا) لأن المطاعم لا تنشر قيمها.',
      meal: 'الوجبة',
      log: 'سجّل الطلب في أكلي',
      logged: 'تم تسجيل الطلب في أكل اليوم',
      need_client: 'التسجيل متاح من حساب العميل نفسه.',
      back: 'رجوع',
      close: 'إغلاق',
      near: 'أقرب فرع لك',
      near_d: 'يفتح خرائط جوجل على أقرب الفروع لموقعك.',
      foot: 'اشرب ماءً أو مشروبًا بلا سكر مع أي وجبة، فالمشروبات الغازية العادية تضيف سكرًا كثيرًا.'
    },
    en: {
      title: 'Egypt restaurants: the best order for your goal',
      sub: 'Pick your goal, then a restaurant, cafe or supermarket, to see the suggested order and its values.',
      tile: 'Egypt restaurants',
      open_btn: 'From a restaurant',
      cut: 'Cutting', bal: 'Balanced', bulk: 'Muscle gain',
      cut_d: 'Fewer calories, more protein.',
      bal_d: 'A moderate meal to maintain weight.',
      bulk_d: 'More calories and protein, best after training.',
      chains: 'Restaurant chains',
      egypt: 'Egyptian food',
      cafes: 'Cafes and sweets',
      shops: 'Supermarket products',
      badge_label: 'From the pack',
      note_label: 'Values come from the pack data on the product page; the maker may change the recipe, so check the pack itself.',
      treat: 'A treat for enjoyment, not a meal: have it about once a week and count it in your day’s calories.',
      order: 'Suggested order',
      total: 'Total',
      kcal: 'kcal', p: 'Protein', c: 'Carbs', f: 'Fat', g: 'g',
      tip: 'Tip',
      src: 'Values source',
      src_open: 'Open the source',
      badge_eg: 'Official Egypt values',
      badge_brand: 'Chain values',
      badge_est: 'Estimate',
      note_brand: 'The chain’s values published outside Egypt; the recipe and size in Egypt may differ slightly.',
      note_est: 'Approximate estimates (may be 20% higher or lower) because these restaurants don’t publish values.',
      meal: 'Meal',
      log: 'Log this order in My food',
      logged: 'Order logged in today’s food',
      need_client: 'Logging works from the client’s own account.',
      back: 'Back',
      close: 'Close',
      near: 'Nearest branch',
      near_d: 'Opens Google Maps on the branches nearest to you.',
      foot: 'Drink water or a sugar-free drink with any meal; regular soft drinks add a lot of sugar.'
    }
  };

  var GOALS = ['cut', 'bal', 'bulk'];
  var GOAL_KEY = 'adamrest:goal';

  function lang() {
    try { if (window.__adamScan) return window.__adamScan.lang() === 'en' ? 'en' : 'ar'; } catch (e) { /* تجاهل */ }
    return document.documentElement.lang === 'en' ? 'en' : 'ar';
  }
  function L() { return lang() === 'en' ? 1 : 0; }
  function T(k) { var l = lang(); return (TX[l] && TX[l][k]) || TX.ar[k] || k; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function r0(n) { return Math.round(Number(n) || 0); }
  function r1(n) { return Math.round((Number(n) || 0) * 10) / 10; }
  var goalMem = '';
  function getGoal() {
    var g = goalMem;
    if (!g) { try { g = localStorage.getItem(GOAL_KEY) || ''; } catch (e) { g = ''; } }
    return GOALS.indexOf(g) >= 0 ? g : 'cut';
  }
  function setGoal(g) { goalMem = g; try { localStorage.setItem(GOAL_KEY, g); } catch (e) { /* تجاهل */ } }
  /* ------------------------------------------------------------ الأقسام (مثل تطبيقات التوصيل) */
  var CATS = [
    { id: 'all', n: ['الكل', 'All'], ic: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>' },
    { id: 'burger', n: ['برجر', 'Burgers'], ic: '<path d="M4 10.5C4 7 7.6 4.5 12 4.5S20 7 20 10.5Z"/><path d="M3.5 13.5c1.4-.9 2.8-.9 4.2 0s2.8.9 4.3 0 2.8-.9 4.2 0 2.9.9 4.3 0"/><path d="M4 16.5h16v1a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/>' },
    { id: 'chicken', n: ['دجاج', 'Chicken'], ic: '<path d="M14.5 3.5a6 6 0 0 1 6 6c0 3.6-3.2 6.3-6.8 5.8L10.5 18.5"/><path d="M14.5 3.5a6 6 0 0 0-6 6c0 1.4.5 2.7 1.3 3.7"/><path d="M10.5 18.5l-1.4 1.4a1.6 1.6 0 1 1-2.3-2.3 1.6 1.6 0 1 1 2.3-2.3l1.4-1.4"/>' },
    { id: 'pizza', n: ['بيتزا ومعجنات', 'Pizza & pastries'], ic: '<path d="M12 21L3.5 6.5c5-3 12-3 17 0Z"/><path d="M5 9c4.5-2.4 9.5-2.4 14 0"/><circle cx="10" cy="11.5" r="1"/><circle cx="14" cy="13" r="1"/><circle cx="12" cy="16.5" r=".8"/>' },
    { id: 'grill', n: ['مشويات وشاورما', 'Grills & shawarma'], ic: '<path d="M3.5 20.5l17-17"/><circle cx="8.5" cy="15.5" r="2.3"/><circle cx="12" cy="12" r="2.3"/><circle cx="15.5" cy="8.5" r="2.3"/>' },
    { id: 'sandwich', n: ['سندوتشات', 'Sandwiches'], ic: '<path d="M3 10.5C3 8.5 4.6 7 6.5 7h11c1.9 0 3.5 1.5 3.5 3.5z"/><path d="M3 13.5c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0"/><path d="M3 16.5h18v.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>' },
    { id: 'egypt', n: ['أكل مصري', 'Egyptian'], ic: '<path d="M5 10h14v5a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z"/><path d="M3 10h18"/><path d="M9 10V8.5a3 3 0 0 1 6 0V10"/>' },
    { id: 'healthy', n: ['أكل صحي', 'Healthy'], ic: '<path d="M3 12h18a9 9 0 0 1-18 0z"/><path d="M8.5 12c0-3 1.8-5.4 4.3-6.5"/><path d="M12.5 12c.4-2.5 2.3-4.4 4.8-5"/>' },
    { id: 'coffee', n: ['قهوة', 'Coffee'], ic: '<path d="M5 8.5h11v5.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8.5 3.5c0 1 1 1 1 2.2M12 3.5c0 1 1 1 1 2.2"/>' },
    { id: 'sweets', n: ['حلويات', 'Sweets'], ic: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.6"/><path d="M8 7.6l.6.9M15.6 7.2l-.5 1M17.2 13.6l-1 .3M7 14.6l1-.2M12.3 18l-.2-1"/>' },
    { id: 'market', n: ['سوبر ماركت', 'Supermarket'], ic: '<path d="M3 4h2.2l2.2 10.5h10.4L20 7.5H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>' }
  ];
  var CAT_OF = {
    mcd: ['burger', 'sandwich'], kfc: ['chicken'], hardees: ['burger'], bk: ['burger'],
    dominos: ['pizza'], subway: ['sandwich', 'healthy'], pizzahut: ['pizza'], papajohns: ['pizza'],
    popeyes: ['chicken'], littlecaesars: ['pizza'], sbarro: ['pizza'], tgif: ['grill', 'burger'],
    texas: ['chicken'], calories: ['healthy', 'chicken'],
    starbucks: ['coffee', 'sandwich'], costa: ['coffee', 'sandwich'], dunkin: ['coffee', 'sweets'],
    cbtl: ['coffee'], cinnabon: ['sweets'], krispy: ['sweets'], baskin: ['sweets'],
    foul: ['egypt', 'sandwich'], koshary: ['egypt'], shawarma: ['grill', 'egypt', 'sandwich'], grill: ['grill', 'egypt'],
    burger: ['burger', 'egypt'], chicksand: ['chicken', 'sandwich', 'egypt'], feteer: ['pizza', 'egypt'],
    fish: ['egypt', 'healthy'],
    shop_bf: ['market', 'healthy'], shop_lunch: ['market', 'healthy'], shop_snack: ['market', 'healthy']
  };
  var catMem = 'all';
  function inCat(r, c) { return c === 'all' || (CAT_OF[r.id] || []).indexOf(c) >= 0; }
  function catBar(cur) {
    var l = L();
    return '<div class="ar-cats" role="tablist">' + CATS.map(function (c) {
      return '<button type="button" role="tab" aria-selected="' + (c.id === cur) + '" class="ar-cat' + (c.id === cur ? ' on' : '') + '" data-cat="' + c.id + '">' +
        '<span class="ar-cat-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + c.ic + '</svg></span>' +
        '<span class="ar-cat-n">' + esc(c.n[l]) + '</span></button>';
    }).join('') + '</div>';
  }

  function byId(id) { for (var i = 0; i < R.length; i++) if (R[i].id === id) return R[i]; return null; }

  function mapUrl(r) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((r.q || r.name[1]) + ' near me');
  }

  function orderTotal(r, goal) {
    var t = { k: 0, p: 0, c: 0, f: 0 };
    r.o[goal].items.forEach(function (it) {
      var x = r.i[it[0]]; var q = it[1];
      t.k += x.k * q; t.p += x.p * q; t.c += x.c * q; t.f += x.f * q;
    });
    return t;
  }

  /* ------------------------------------------------------------ الواجهة */
  function css() {
    if (document.getElementById('adam-rest-css')) return;
    var st = document.createElement('style');
    st.id = 'adam-rest-css';
    st.textContent = [
      '#adam-rest{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;justify-content:center}',
      '#adam-rest.hidden{display:none}',
      '#adam-rest .ar-sheet{width:100%;max-width:560px;max-height:94vh;overflow:auto;background:var(--surface,#0f1213);color:var(--ink,#f3f5f4);border-radius:20px 20px 0 0;border:1px solid var(--line,rgba(255,255,255,.08));padding:14px 16px 24px;box-sizing:border-box}',
      '#adam-rest .ar-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}',
      '#adam-rest .ar-head b{font-size:16px}',
      '#adam-rest .ar-x,#adam-rest .ar-back{min-width:34px;height:34px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.1));background:transparent;color:inherit;font:inherit;font-size:14px;cursor:pointer;padding:0 10px}',
      '#adam-rest .ar-x{font-size:18px;padding:0}',
      '#adam-rest .ar-sub{font-size:13px;opacity:.75;margin:0 0 10px}',
      '#adam-rest .ar-cats{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 10px;margin:0 -2px 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
      '#adam-rest .ar-cats::-webkit-scrollbar{display:none}',
      '#adam-rest .ar-cat{flex:0 0 auto;width:72px;display:flex;flex-direction:column;align-items:center;gap:6px;background:transparent;border:0;color:inherit;font:inherit;cursor:pointer;padding:0}',
      '#adam-rest .ar-cat-i{width:56px;height:56px;border-radius:18px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.045);border:1px solid var(--line,rgba(120,255,205,.12));color:var(--brand,#22c55e);transition:background .15s,transform .15s}',
      '#adam-rest .ar-cat-i svg{width:28px;height:28px}',
      '#adam-rest .ar-cat-n{font-size:12px;line-height:1.3;text-align:center;opacity:.8}',
      '#adam-rest .ar-cat.on .ar-cat-i{background:var(--brand,#22c55e);color:#04130a;border-color:transparent;transform:translateY(-1px)}',
      '#adam-rest .ar-cat.on .ar-cat-n{opacity:1;font-weight:700;color:var(--brand,#22c55e)}',
      '#adam-rest .ar-goals{display:flex;gap:6px;margin:6px 0 4px}',
      '#adam-rest .ar-goal{flex:1;padding:9px 6px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.12));background:transparent;color:inherit;font:inherit;font-size:14px;cursor:pointer}',
      '#adam-rest .ar-goal.on{background:var(--brand,#22c55e);color:#04130a;border-color:transparent;font-weight:700}',
      '#adam-rest .ar-gd{font-size:12px;opacity:.7;margin:4px 2px 10px}',
      '#adam-rest .ar-sec{font-size:13px;font-weight:700;color:var(--brand,#22c55e);margin:14px 2px 6px}',
      '#adam-rest .ar-list{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
      '#adam-rest .ar-r{display:block;text-align:start;padding:11px 12px;border-radius:14px;border:1px solid var(--line,rgba(255,255,255,.1));background:rgba(255,255,255,.03);color:inherit;font:inherit;cursor:pointer}',
      '#adam-rest .ar-r b{display:block;font-size:15px;margin-bottom:2px}',
      '#adam-rest .ar-r small{display:block;font-size:12px;opacity:.7}',
      '#adam-rest .ar-r .ar-kc{display:block;font-size:13px;margin-top:6px;color:var(--brand,#22c55e)}',
      '#adam-rest .ar-badge{display:inline-block;font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.14));opacity:.85;margin-top:4px}',
      '#adam-rest .ar-badge.est{border-color:rgba(255,159,67,.6);color:#ffb26b}',
      '#adam-rest .ar-badge.label{border-color:rgba(96,165,250,.6);color:#93c5fd}',
      '#adam-rest .ar-badge.eg{border-color:rgba(34,197,94,.6);color:var(--brand,#22c55e)}',
      '#adam-rest .ar-card{border:1px solid var(--line,rgba(255,255,255,.1));border-radius:16px;padding:12px;margin-top:10px;background:rgba(255,255,255,.03)}',
      '#adam-rest .ar-card h3{margin:0 0 8px;font-size:15px}',
      '#adam-rest .ar-it{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:7px 0;border-bottom:1px solid var(--line,rgba(255,255,255,.06))}',
      '#adam-rest .ar-it:last-child{border-bottom:0}',
      '#adam-rest .ar-it small{display:block;font-size:12px;opacity:.65;margin-top:2px}',
      '#adam-rest .ar-it span:last-child{white-space:nowrap;font-size:13px;opacity:.85}',
      '#adam-rest .ar-mac{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0 4px}',
      '#adam-rest .ar-mac div{text-align:center;border-radius:10px;background:rgba(255,255,255,.05);padding:6px 2px;font-size:12px}',
      '#adam-rest .ar-mac b{display:block;font-size:16px}',
      '#adam-rest .ar-tip{font-size:13px;line-height:1.6;margin-top:8px}',
      '#adam-rest .ar-tip b{color:var(--brand,#22c55e)}',
      '#adam-rest .ar-note{font-size:12px;opacity:.7;margin-top:10px;line-height:1.6}',
      '#adam-rest .ar-note a{color:var(--brand,#22c55e)}',
      '#adam-rest label{display:block;font-size:12px;opacity:.75;margin:10px 0 4px}',
      '#adam-rest select{width:100%;box-sizing:border-box;min-height:42px;padding:8px 12px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.12));background:var(--field,#0b0d0e);color:inherit;font:inherit;font-size:15px}',
      '#adam-rest .ar-btn{width:100%;min-height:44px;margin-top:10px;border-radius:12px;border:0;background:var(--brand,#22c55e);color:#04130a;font:inherit;font-weight:700;font-size:15px;cursor:pointer}',
      '#adam-rest .ar-btn[disabled]{opacity:.5}',
      '#adam-rest .ar-near{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;box-sizing:border-box;min-height:42px;margin-top:10px;border-radius:12px;border:1px solid var(--brand,#22c55e);color:var(--brand,#22c55e);text-decoration:none;font-size:15px;font-weight:700}',
      '#adam-rest .ar-near-d{font-size:12px;opacity:.65;text-align:center;margin-top:4px}',
      '#adam-rest .ar-warn{font-size:12px;line-height:1.6;margin-top:8px;color:#ffb26b}',
      '#adam-rest .ar-msg{font-size:13px;margin-top:8px;min-height:18px}',
      '#adam-rest .ar-msg.ok{color:var(--brand,#22c55e)}',
      '#adam-rest .ar-foot{font-size:12px;opacity:.65;margin-top:14px;line-height:1.6}',
      '.ar-inline-btn{display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 10px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.12));background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer;margin-inline-end:6px;white-space:nowrap}'
    ].join('\n');
    document.head.appendChild(st);
  }

  var root = null;
  var ctx = { meal: '' };

  function ensureRoot() {
    css();
    if (root) return root;
    root = document.createElement('div');
    root.id = 'adam-rest';
    root.className = 'hidden';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.body.appendChild(root);
    return root;
  }

  function shell(title, inner, withBack) {
    var r = ensureRoot();
    r.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
    r.innerHTML = '<div class="ar-sheet"><div class="ar-head">' +
      (withBack ? '<button type="button" class="ar-back" data-ar="back">' + esc(T('back')) + '</button>' : '') +
      '<b>' + esc(title) + '</b><button type="button" class="ar-x" data-ar="close" aria-label="' + esc(T('close')) + '">×</button></div>' + inner + '</div>';
    r.classList.remove('hidden');
    r.querySelector('[data-ar="close"]').addEventListener('click', close);
    var b = r.querySelector('[data-ar="back"]');
    if (b) b.addEventListener('click', function () { renderList(); });
    var sh = r.querySelector('.ar-sheet'); if (sh) sh.scrollTop = 0;
    return r;
  }

  function badge(r) {
    var kind = SRC[r.src].kind;
    return '<span class="ar-badge ' + kind + '">' + esc(T('badge_' + kind)) + '</span>';
  }

  function goalBar(goal) {
    return '<div class="ar-goals">' + GOALS.map(function (g) {
      return '<button type="button" class="ar-goal' + (g === goal ? ' on' : '') + '" data-goal="' + g + '">' + esc(T(g)) + '</button>';
    }).join('') + '</div><div class="ar-gd">' + esc(T(goal + '_d')) + '</div>';
  }

  function bindGoals(r, after) {
    Array.prototype.forEach.call(r.querySelectorAll('[data-goal]'), function (b) {
      b.addEventListener('click', function () { setGoal(b.getAttribute('data-goal')); after(); });
    });
  }

  function renderList() {
    var goal = getGoal();
    var l = L();
    function card(r) {
      var t = orderTotal(r, goal);
      return '<button type="button" class="ar-r" data-r="' + r.id + '"><b>' + esc(r.name[l]) + '</b>' +
        (r.ex ? '<small>' + esc(r.ex[l]) + '</small>' : '') +
        '<span class="ar-kc">' + r0(t.k) + ' ' + esc(T('kcal')) + ' · ' + r0(t.p) + esc(T('g')) + ' ' + esc(T('p')) + '</span>' + badge(r) + '</button>';
    }
    var cat = catMem;
    var body;
    if (cat === 'all') {
      body = [['chain', 'chains'], ['eg', 'egypt'], ['cafe', 'cafes'], ['shop', 'shops']].map(function (sec) {
        return '<div class="ar-sec">' + esc(T(sec[1])) + '</div><div class="ar-list">' + R.filter(function (r) { return r.type === sec[0]; }).map(card).join('') + '</div>';
      }).join('');
    } else {
      var cobj = CATS.filter(function (c) { return c.id === cat; })[0];
      var hits = R.filter(function (r) { return inCat(r, cat); });
      body = '<div class="ar-sec">' + esc(cobj.n[l]) + ' · ' + hits.length + '</div><div class="ar-list">' + hits.map(card).join('') + '</div>';
    }
    var r = shell(T('title'),
      '<p class="ar-sub">' + esc(T('sub')) + '</p>' + catBar(cat) + goalBar(goal) + body +
      '<div class="ar-foot">' + esc(T('foot')) + '</div>', false);
    bindGoals(r, renderList);
    Array.prototype.forEach.call(r.querySelectorAll('[data-cat]'), function (b) {
      b.addEventListener('click', function () { catMem = b.getAttribute('data-cat'); renderList(); });
    });
    var onCat = r.querySelector('.ar-cat.on');
    if (onCat && onCat.scrollIntoView && cat !== 'all') { try { onCat.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* تجاهل */ } }
    Array.prototype.forEach.call(r.querySelectorAll('[data-r]'), function (b) {
      b.addEventListener('click', function () { renderOne(b.getAttribute('data-r')); });
    });
  }

  function mealSelect() {
    var h = window.__adamScan || null;
    var keys = ['breakfast', 'lunch', 'dinner', 'snack'];
    var cur = ctx.meal || (h && h.guessMeal ? h.guessMeal() : 'lunch');
    return '<label>' + esc(T('meal')) + '</label><select data-ar="meal">' + keys.map(function (k) {
      var name = k;
      try { if (h && h.mealName) name = h.mealName(k) || k; } catch (e) { name = k; }
      return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + esc(name) + '</option>';
    }).join('') + '</select>';
  }

  function renderOne(id) {
    var rs = byId(id); if (!rs) { renderList(); return; }
    var goal = getGoal();
    var l = L();
    var ord = rs.o[goal];
    var t = orderTotal(rs, goal);
    var items = ord.items.map(function (it) {
      var x = rs.i[it[0]]; var q = it[1];
      var nm = (q > 1 ? q + ' × ' : '') + x.n[l];
      return '<div class="ar-it"><span>' + esc(nm) + '<small>' + r1(x.p * q) + esc(T('g')) + ' ' + esc(T('p')) + ' · ' + r1(x.c * q) + esc(T('g')) + ' ' + esc(T('c')) + ' · ' + r1(x.f * q) + esc(T('g')) + ' ' + esc(T('f')) + '</small></span><span>' + r0(x.k * q) + ' ' + esc(T('kcal')) + '</span></div>';
    }).join('');
    var src = SRC[rs.src];
    var note = src.kind === 'brand' ? T('note_brand') : (src.kind === 'est' ? T('note_est') : (src.kind === 'label' ? T('note_label') : ''));
    var link = src.url ? ' <a href="' + esc(src.url) + '" target="_blank" rel="noopener noreferrer">' + esc(T('src_open')) + '</a>' : '';
    var r = shell(rs.name[l],
      goalBar(goal) +
      '<div class="ar-card"><h3>' + esc(T('order')) + ' · ' + esc(T(goal)) + '</h3>' + items +
      '<div class="ar-mac"><div><b>' + r0(t.k) + '</b>' + esc(T('kcal')) + '</div><div><b>' + r0(t.p) + '</b>' + esc(T('p')) + '</div><div><b>' + r0(t.c) + '</b>' + esc(T('c')) + '</div><div><b>' + r0(t.f) + '</b>' + esc(T('f')) + '</div></div>' +
      '<div class="ar-tip"><b>' + esc(T('tip')) + ':</b> ' + esc(ord.tip[l]) + '</div>' +
      (rs.warn ? '<div class="ar-warn">' + esc(rs.warn[l]) + '</div>' : '') +
      (rs.treat ? '<div class="ar-warn">' + esc(T('treat')) + '</div>' : '') + '</div>' +
      '<a class="ar-near" href="' + esc(mapUrl(rs)) + '" target="_blank" rel="noopener noreferrer">' + esc(T('near')) + '</a><div class="ar-near-d">' + esc(T('near_d')) + '</div>' +
      mealSelect() +
      '<button type="button" class="ar-btn" data-ar="log">' + esc(T('log')) + '</button><div class="ar-msg" data-ar="msg"></div>' +
      '<div class="ar-note">' + badge(rs) + '<br>' + esc(T('src')) + ': ' + esc(src[lang()]) + '.' + link + (note ? '<br>' + esc(note) : '') + '</div>', true);
    bindGoals(r, function () { renderOne(id); });
    r.querySelector('[data-ar="log"]').addEventListener('click', function () { logOrder(r, rs, goal); });
  }

  async function logOrder(r, rs, goal) {
    var h = window.__adamScan || null;
    var msg = r.querySelector('[data-ar="msg"]');
    var btn = r.querySelector('[data-ar="log"]');
    if (!h || !h.self || !h.self()) { msg.textContent = T('need_client'); msg.className = 'ar-msg'; return; }
    var meal = r.querySelector('[data-ar="meal"]').value;
    var l = L();
    btn.disabled = true;
    try {
      var items = rs.o[goal].items;
      for (var i = 0; i < items.length; i++) {
        var x = rs.i[items[i][0]]; var q = items[i][1];
        var g = x.g * q;
        var per = 100 / x.g;
        var res = await h.addFood({
          name: (q > 1 ? q + ' × ' : '') + x.n[l] + ' (' + rs.name[l] + ')',
          grams: g,
          c100: x.k * per, p100: x.p * per, cb100: x.c * per, f100: x.f * per,
          meal: meal, src: 'rest'
        });
        if (res !== 'ok') { msg.textContent = T('need_client'); msg.className = 'ar-msg'; btn.disabled = false; return; }
      }
      msg.textContent = T('logged'); msg.className = 'ar-msg ok';
      if (ctx.meal && h.closePicker) h.closePicker();
    } catch (e) {
      msg.textContent = String(e && e.message || e); msg.className = 'ar-msg';
      btn.disabled = false;
    }
  }

  function open(opts) {
    ctx = { meal: (opts && opts.meal) || '' };
    if (opts && opts.id && byId(opts.id)) renderOne(opts.id); else renderList();
  }
  function close() { if (root) root.classList.add('hidden'); }

  /* زر داخل نافذة اختيار الأكل */
  function decorate() {
    var head = document.querySelector('#food-picker .picker-head');
    if (head && !head.querySelector('.ar-inline-btn')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ar-inline-btn';
      var closeBtn = document.getElementById('picker-close');
      if (closeBtn && closeBtn.parentNode === head) head.insertBefore(b, closeBtn); else head.appendChild(b);
      b.addEventListener('click', function () {
        var h = window.__adamScan || null;
        open({ meal: h && h.pickerMeal ? h.pickerMeal() : '' });
      });
    }
    var pb = document.querySelector('#food-picker .ar-inline-btn');
    if (pb && pb.textContent !== T('open_btn')) { pb.textContent = T('open_btn'); pb.title = T('title'); }
  }

  function init() {
    decorate();
    var t = 0;
    new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () { t = 0; decorate(); }, 400);
    }).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(function () {
      decorate();
      if (root && !root.classList.contains('hidden')) renderList();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && !root.classList.contains('hidden')) close(); });
  }

  window.ADAM_REST = { open: open, close: close, data: R, sources: SRC };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
