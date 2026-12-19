/*
 * ADAM: قائمة مشتريات الأسبوع من خطة الأكل
 *
 *   ADAM_SHOP.open({
 *     lang: 'ar' | 'en',
 *     sub: 'سطر صغير تحت العنوان (اختياري)',
 *     days: [{ label: 'السبت', rows: [{ id, name, grams }] }, ...],   // 7 أيام عادةً
 *     today: 0..6 أو -1,
 *     lookup: function (id) { return { ar, en, cat, serv: [[unit, grams], ...] } | null },
 *     supplements: [{ name, dose }],                                   // اختياري
 *     storeKey: 'adam-shop:email'                                      // لحفظ العلامات على هذا الجهاز
 *   })
 *
 * - يجمع كل الأيام المختارة، ويحوّل وزن الأكل المطبوخ إلى وزن الشراء
 *   (أرز ومكرونة وبقوليات جافة، لحم وسمك قبل الطبخ) بنسب تقريبية.
 * - يقسّم القائمة حسب أقسام السوبر ماركت بترتيب المشي داخل المحل.
 * - مشاركة (واتساب وغيره)، نسخ، طباعة/PDF عن طريق adam-print.js.
 * لا يكتب شيئًا في Firestore؛ العلامات تُحفظ في المتصفح فقط.
 */
(function () {
  'use strict';
  if (window.ADAM_SHOP) return;

  /* ------------------------------------------------------------ النصوص (فصحى) */
  var TX = {
    ar: {
      title: 'قائمة مشتريات الأسبوع',
      sub: 'من خطة أكلك',
      days: 'الأيام',
      all: 'كل الأيام',
      from_today: 'من اليوم',
      empty: 'لا توجد أصناف في الأيام المختارة.',
      uncooked: 'وزن قبل الطبخ',
      about: 'نحو',
      share: 'شارك القائمة',
      copy: 'انسخ',
      print: 'اطبع / PDF',
      clear: 'امسح العلامات',
      close: 'إغلاق',
      copied: 'نُسخت القائمة',
      left: 'متبقٍّ',
      of: 'من',
      note: 'الكميات تقريبية ومقرّبة لأعلى. وزن الأرز والمكرونة والبقوليات واللحوم مكتوب قبل الطبخ. ضع علامة على ما اشتريته أو ما عندك بالفعل.',
      dish_note: 'المكوّنات حسب وصفتك، أو اشترها جاهزة.',
      supp_plan: 'من خطة المكملات',
      g: 'جم', kg: 'كجم', ml: 'مل', l: 'لتر',
      share_head: 'قائمة مشتريات الأسبوع من ADAM',
      days_line: 'الأيام: ',
      item: 'الصنف', qty: 'الكمية', done: 'تم'
    },
    en: {
      title: 'Weekly shopping list',
      sub: 'From your meal plan',
      days: 'Days',
      all: 'All days',
      from_today: 'From today',
      empty: 'No food in the selected days.',
      uncooked: 'uncooked weight',
      about: 'about',
      share: 'Share list',
      copy: 'Copy',
      print: 'Print / PDF',
      clear: 'Clear ticks',
      close: 'Close',
      copied: 'List copied',
      left: 'left',
      of: 'of',
      note: 'Amounts are approximate and rounded up. Rice, pasta, legumes and meat are listed by uncooked weight. Tick what you bought or already have.',
      dish_note: 'Ingredients depend on your recipe, or buy it ready-made.',
      supp_plan: 'From your supplement plan',
      g: 'g', kg: 'kg', ml: 'ml', l: 'L',
      share_head: 'Weekly shopping list from ADAM',
      days_line: 'Days: ',
      item: 'Item', qty: 'Amount', done: 'Done'
    }
  };

  /* ------------------------------------------------------------ أقسام السوبر ماركت (بترتيب المشي) */
  var SECTIONS = [
    ['produce', 'الخضار والفاكهة', 'Fruit & vegetables'],
    ['bakery', 'المخبوزات', 'Bakery'],
    ['meat', 'اللحوم والدواجن', 'Meat & poultry'],
    ['fish', 'الأسماك والمأكولات البحرية', 'Fish & seafood'],
    ['dairy', 'الألبان والبيض', 'Dairy & eggs'],
    ['grains', 'الأرز والمكرونة والبقوليات والحبوب', 'Rice, pasta, legumes & grains'],
    ['pantry', 'الزيوت والصلصات والمعلبات', 'Oils, sauces & canned food'],
    ['nuts', 'المكسرات والبذور والفاكهة المجففة', 'Nuts, seeds & dried fruit'],
    ['drinks', 'المشروبات', 'Drinks'],
    ['snacks', 'الحلويات والوجبات الخفيفة', 'Sweets & snacks'],
    ['supp', 'المكملات الغذائية', 'Supplements'],
    ['dishes', 'أطباق تُطهى في البيت أو تُشترى جاهزة', 'Dishes to cook or buy ready-made'],
    ['other', 'أصناف أخرى', 'Other items']
  ];
  var CAT_SECTION = {
    veg: 'produce', fruit: 'produce', protein: 'meat', dairy: 'dairy', carb: 'grains',
    fat: 'nuts', dish: 'dishes', drink: 'drinks', supplement: 'supp'
  };
  function ids(s) { return s.split(/\s+/); }
  var SECTION_BY_ID = {};
  function put(section, list) { ids(list).forEach(function (id) { SECTION_BY_ID[id] = section; }); }
  put('produce', 'potato sweet_potato taro yam_colocasia corn potato_oven avocado lemon');
  put('bakery', 'bread_baladi bread_fino bread_brown bread_shami bread_shami_brown bread_toast bread_toast_brown bread_tortilla semit croissant');
  put('fish', 'fish_tilapia fish_salmon shrimp cod fish_bouri fish_mackerel fish_fried calamari fish_bass fish_denis feseekh');
  put('dairy', 'egg_whole egg_white egg_fried butter cream_whipping eshta');
  put('grains', 'cornflakes granola rice_cakes lupini fava_beans');
  put('pantry', 'fish_tuna_can sardines_canned tuna_oil olive_oil sunflower_oil ghee tahina peanut_butter almond_butter hazelnut_spread mayonnaise toum olives honey sugar molasses');
  put('nuts', 'raisins dried_apricot prunes dried_figs coconut_dry');
  put('snacks', 'popcorn chocolate_bar biscuits potato_chips ice_cream halawa_tahinia kahk basbousa konafa baklava');
  put('supp', 'protein_bar');
  put('dishes', 'macaroni_red rice_pudding mahalabeya creme_caramel fries chicken_pane');
  put('skip', 'water');

  /* سوائل تُكتب بالمل/اللتر */
  var LIQUID = {};
  ids('milk_full milk_skim milk_low_fat milk_chocolate laban_rayeb ayran orange_juice soft_drink soft_drink_diet energy_drink sports_drink coconut_water mango_juice sugarcane_juice guava_juice lemon_mint sobia tamarind_drink kharoub erk_sous karkade_sweet banana_milk').forEach(function (id) { LIQUID[id] = 1; });
  /* مشروبات تُحضَّر في البيت: نعدّ الأكواب بدل الجرامات */
  var CUPS = {};
  ids('tea_plain tea_sugar tea_milk coffee_plain coffee_milk turkish_coffee_sugar nescafe cappuccino latte karkade yansoon green_tea sahlab hummus_sham').forEach(function (id) { CUPS[id] = 1; });

  /*
   * من وزن الأكل المطبوخ إلى وزن الشراء.
   * الحبوب والبقوليات: نسبة سعرات المطبوخ إلى الجاف (قيم USDA للجاف، وقيم مكتبتنا للمطبوخ)،
   * لأن الفرق كله تقريبًا ماء. اللحم المطبوخ يفقد نحو ربع وزنه، والسمك نحو الخُمس.
   * أطباق الشوفان: وصفة شائعة 40 جم شوفان مع 200 مل سائل.
   */
  var BUY = {
    rice_white: { to: [['rice_white', 130 / 365]], ar: 'أرز أبيض', en: 'White rice', raw: 1 },
    rice_brown: { to: [['rice_brown', 123 / 370]], ar: 'أرز بني', en: 'Brown rice', raw: 1 },
    rice_koshari: { to: [['rice_white', 0.36]], raw: 1 },
    pasta_cooked: { to: [['pasta_cooked', 158 / 371]], ar: 'مكرونة', en: 'Pasta', raw: 1 },
    lentils: { to: [['lentils', 116 / 352]], ar: 'عدس', en: 'Lentils', raw: 1 },
    chickpeas: { to: [['chickpeas', 164 / 378]], ar: 'حمص', en: 'Chickpeas', raw: 1 },
    white_beans: { to: [['white_beans', 139 / 333]], ar: 'فاصوليا بيضاء', en: 'White beans', raw: 1 },
    kidney_beans: { to: [['kidney_beans', 127 / 333]], ar: 'فاصوليا حمراء', en: 'Kidney beans', raw: 1 },
    freekeh: { to: [['freekeh', 132 / 350]], ar: 'فريك', en: 'Freekeh', raw: 1 },
    quinoa: { to: [['quinoa', 120 / 368]], ar: 'كينوا', en: 'Quinoa', raw: 1 },
    couscous: { to: [['couscous', 112 / 376]], ar: 'كسكسي', en: 'Couscous', raw: 1 },
    barley: { to: [['barley', 123 / 352]], ar: 'شعير', en: 'Barley', raw: 1 },
    bulgur: { to: [['bulgur', 83 / 342]], ar: 'برغل', en: 'Bulgur', raw: 1 },
    oats_water: { to: [['oats', 1 / 6]] },
    oats_milk: { to: [['oats', 1 / 6], ['milk_full', 5 / 6]] },
    oats_overnight: { to: [['oats', 1 / 6], ['milk_full', 5 / 12], ['yogurt_plain', 5 / 12]] },
    chicken_breast: { to: [['chicken_breast', 1 / 0.75]], ar: 'صدور دجاج', en: 'Chicken breast', raw: 1 },
    chicken_thigh: { to: [['chicken_thigh', 1 / 0.75]], ar: 'أوراك دجاج بدون جلد', en: 'Chicken thighs, skinless', raw: 1 },
    chicken_wings: { to: [['chicken_wings', 1 / 0.75]], ar: 'أجنحة دجاج', en: 'Chicken wings', raw: 1 },
    beef_lean: { to: [['beef_lean', 1 / 0.75]], ar: 'لحم بقري قليل الدهن', en: 'Lean beef', raw: 1 },
    veal: { to: [['veal', 1 / 0.75]], raw: 1 },
    turkey_breast: { to: [['turkey_breast', 1 / 0.75]], raw: 1 },
    lamb_chop: { to: [['lamb_chop', 1 / 0.75]], ar: 'ريش ضاني', en: 'Lamb chops', raw: 1 },
    lamb_leg: { to: [['lamb_leg', 1 / 0.75]], ar: 'فخذ ضاني', en: 'Lamb leg', raw: 1 },
    rabbit_cooked: { to: [['rabbit_cooked', 1 / 0.75]], ar: 'أرانب', en: 'Rabbit', raw: 1 },
    cod: { to: [['cod', 1 / 0.8]], ar: 'سمك قد (كود)', en: 'Cod', raw: 1 },
    fish_bass: { to: [['fish_bass', 1 / 0.8]], ar: 'سمك قاروص', en: 'Sea bass', raw: 1 },
    fish_denis: { to: [['fish_denis', 1 / 0.8]], ar: 'سمك دنيس', en: 'Sea bream', raw: 1 },
    egg_fried: { to: [['egg_whole', 1]] },
    egg_white: { to: [['egg_whole', 50 / 33]] }
  };
  /* الوحدات التي نعدّها بالقطعة (بعد الوزن) */
  var COUNT_UNITS = { piece: 1, loaf: 1, can: 1, slice: 1, scoop: 1 };
  var COUNT_SECTIONS = { produce: 1, bakery: 1, dairy: 1, pantry: 1, supp: 1 };
  var UNIT_WORDS = {
    piece: { ar: ['حبة واحدة', 'حبتان', 'حبات', 'حبة'], en: ['piece', 'pieces'] },
    loaf: { ar: ['رغيف واحد', 'رغيفان', 'أرغفة', 'رغيفًا'], en: ['loaf', 'loaves'] },
    can: { ar: ['علبة واحدة', 'علبتان', 'علب', 'علبة'], en: ['can', 'cans'] },
    slice: { ar: ['شريحة واحدة', 'شريحتان', 'شرائح', 'شريحة'], en: ['slice', 'slices'] },
    scoop: { ar: ['سكوب واحد', 'سكوبان', 'سكوبات', 'سكوبًا'], en: ['scoop', 'scoops'] },
    cup: { ar: ['كوب واحد', 'كوبان', 'أكواب', 'كوبًا'], en: ['cup', 'cups'] },
    time: { ar: ['مرة واحدة', 'مرتان', 'مرات', 'مرة'], en: ['time', 'times'] }
  };

  /* ------------------------------------------------------------ أدوات صغيرة */
  var LANG = 'ar';
  function T(k) { return (TX[LANG] && TX[LANG][k]) || TX.ar[k] || k; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function countWord(n, unit) {
    var w = UNIT_WORDS[unit] || UNIT_WORDS.piece;
    if (LANG === 'en') return n + ' ' + (n === 1 ? w.en[0] : w.en[1]);
    if (n === 1) return w.ar[0];
    if (n === 2) return w.ar[1];
    if (n >= 3 && n <= 10) return n + ' ' + w.ar[2];
    return n + ' ' + w.ar[3];
  }
  function fmtMass(g, liquid) {
    var big = liquid ? T('l') : T('kg'), small = liquid ? T('ml') : T('g');
    /* نقرّب لأعلى: لأقرب 10 تحت 100، ولأقرب 50 حتى الكيلو، ولأقرب 100 بعده */
    if (g >= 1000) return (Math.ceil(g / 100) / 10) + ' ' + big;
    if (g >= 100) return Math.ceil(g / 50) * 50 + ' ' + small;
    return Math.max(10, Math.ceil(g / 10) * 10) + ' ' + small;
  }
  function normName(s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); }

  /* ------------------------------------------------------------ بناء القائمة */
  function build(opts, picked) {
    var lookup = typeof opts.lookup === 'function' ? opts.lookup : function () { return null; };
    var bag = {};
    function add(key, base) {
      var r = bag[key];
      if (!r) { r = bag[key] = base; r.g = 0; r.times = 0; }
      return r;
    }
    (opts.days || []).forEach(function (day, di) {
      if (!picked[di] || !day) return;
      (day.rows || []).forEach(function (row) {
        var grams = Number(row.grams) || 0;
        var id = row.id || '';
        var food = id ? lookup(id) : null;
        if (id && SECTION_BY_ID[id] === 'skip') return;
        if (!food && !id) {
          /* صنف مكتوب باليد: نجمعه بالاسم في «أصناف أخرى» */
          var nk = 'n:' + normName(row.name);
          if (nk === 'n:') return;
          var o = add(nk, { key: nk, name: row.name, section: 'other', mode: 'mass' });
          o.g += grams; o.times++;
          return;
        }
        if (CUPS[id]) {
          var c = add('id:' + id, { key: 'id:' + id, id: id, section: 'drinks', mode: 'cups' });
          c.times++;
          return;
        }
        var conv = BUY[id] && BUY[id].to ? BUY[id] : null;
        var parts = conv ? conv.to : [[id, 1]];
        parts.forEach(function (p) {
          var toId = p[0];
          var f = toId === id ? food : lookup(toId);
          var cat = (f && f.cat) || (food && food.cat) || '';
          var section = SECTION_BY_ID[toId] || CAT_SECTION[cat] || 'other';
          var mode = section === 'dishes' ? 'dish' : (LIQUID[toId] ? 'liquid' : 'mass');
          var key = 'id:' + toId + (BUY[toId] && BUY[toId].raw ? ':raw' : '');
          var r = add(key, { key: key, id: toId, section: section, mode: mode, raw: !!(BUY[toId] && BUY[toId].raw), name: row.name });
          r.g += grams * p[1];
          r.times++;
        });
      });
    });

    var rows = Object.keys(bag).map(function (k) { return bag[k]; });
    rows.forEach(function (r) {
      var f = r.id ? lookup(r.id) : null;
      var buy = r.id && BUY[r.id] && BUY[r.id].raw ? BUY[r.id] : null;
      r.label = (buy && buy[LANG]) || (f && (f[LANG] || f.ar || f.en)) || r.name || r.id;
      r.qty = qtyText(r, f);
      r.tag = r.raw ? T('uncooked') : '';
    });
    rows.sort(function (a, b) { return b.g - a.g || b.times - a.times; });

    var sections = SECTIONS.map(function (s) {
      return { key: s[0], name: LANG === 'en' ? s[2] : s[1], rows: rows.filter(function (r) { return r.section === s[0]; }) };
    });
    var supp = (opts.supplements || []).filter(function (s) { return s && s.name; });
    if (supp.length) {
      var sec = sections.filter(function (s) { return s.key === 'supp'; })[0];
      supp.forEach(function (s) {
        var key = 'sp:' + normName(s.name);
        if (sec.rows.some(function (r) { return r.key === key; })) return;
        sec.rows.push({ key: key, label: s.name, qty: s.dose || '', tag: T('supp_plan'), section: 'supp' });
      });
    }
    return sections.filter(function (s) { return s.rows.length; });
  }

  function qtyText(r, f) {
    if (r.mode === 'cups') return countWord(r.times, 'cup');
    if (r.mode === 'dish') return countWord(r.times, 'time') + ' · ' + T('about') + ' ' + fmtMass(r.g, false);
    if (r.mode === 'liquid') return fmtMass(r.g, true);
    var mass = fmtMass(r.g, false);
    if (COUNT_SECTIONS[r.section] && f && Array.isArray(f.serv)) {
      var u = f.serv.filter(function (s) { return COUNT_UNITS[s[0]] && Number(s[1]) > 0; })[0];
      if (u) {
        var n = Math.max(1, Math.ceil(r.g / Number(u[1]) - 0.25));
        return countWord(n, u[0]) + ' · ' + T('about') + ' ' + mass;
      }
    }
    return mass;
  }

  /* ------------------------------------------------------------ العلامات (على هذا الجهاز) */
  function loadTicks(key) {
    try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveTicks(key, ticks) {
    try { localStorage.setItem(key, JSON.stringify(ticks)); } catch (e) { /* التخزين ممتلئ أو مقفول */ }
  }

  /* ------------------------------------------------------------ النص للمشاركة */
  function shareText(sections, ticks, daysLine) {
    var lines = [T('share_head')];
    if (daysLine) lines.push(T('days_line') + daysLine);
    var anyLeft = sections.some(function (s) { return s.rows.some(function (r) { return !ticks[r.key]; }); });
    sections.forEach(function (s) {
      var rows = s.rows.filter(function (r) { return !anyLeft || !ticks[r.key]; });
      if (!rows.length) return;
      lines.push('');
      lines.push('*' + s.name + '*');
      rows.forEach(function (r) { lines.push('- ' + r.label + (r.qty ? ': ' + r.qty : '') + (r.tag ? ' (' + r.tag + ')' : '')); });
    });
    return lines.join('\n');
  }

  /* ------------------------------------------------------------ الشكل */
  var CSS = '' +
    '.ash-ov{position:fixed;inset:0;z-index:9600;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;justify-content:center}' +
    '@media(min-width:700px){.ash-ov{align-items:center}}' +
    '.ash{width:100%;max-width:560px;max-height:92vh;display:flex;flex-direction:column;background:#0b0d0e;color:#e8edf0;border:1px solid rgba(255,255,255,.08);border-radius:18px 18px 0 0;font-family:inherit;box-shadow:0 -10px 40px rgba(0,0,0,.5)}' +
    '@media(min-width:700px){.ash{border-radius:18px}}' +
    '.ash-head{display:flex;align-items:flex-start;gap:10px;padding:16px 16px 8px}' +
    '.ash-head h2{margin:0;font-size:18px;color:#fff}' +
    '.ash-head p{margin:2px 0 0;font-size:12.5px;color:#9aa6ad}' +
    '.ash-x{margin-inline-start:auto;width:36px;height:36px;flex:none;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:transparent;color:#e8edf0;font-size:18px;cursor:pointer;padding:0}' +
    '.ash-days{display:flex;gap:6px;flex-wrap:wrap;padding:4px 16px 10px}' +
    '.ash-chip{width:auto;margin:0;padding:6px 11px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:transparent;color:#cfd8dc;font-size:12.5px;cursor:pointer}' +
    '.ash-chip.on{background:#22c55e;border-color:#22c55e;color:#04150a;font-weight:700}' +
    '.ash-body{overflow:auto;padding:0 16px 12px;-webkit-overflow-scrolling:touch}' +
    '.ash-prog{font-size:12.5px;color:#9aa6ad;margin:2px 0 10px}' +
    '.ash-sec{background:#0f1213;border:1px solid rgba(255,255,255,.07);border-radius:14px;padding:10px 12px;margin-bottom:10px}' +
    '.ash-sec h3{margin:0 0 6px;font-size:14px;color:#22c55e;display:flex;justify-content:space-between;gap:8px}' +
    '.ash-sec h3 small{color:#9aa6ad;font-weight:400}' +
    '.ash-row{display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.06);cursor:pointer}' +
    '.ash-row:first-of-type{border-top:0}' +
    '.ash-row input{width:20px;height:20px;margin:2px 0 0;flex:none;accent-color:#22c55e}' +
    '.ash-txt{flex:1;min-width:0}' +
    '.ash-name{font-size:14.5px;color:#fff}' +
    '.ash-qty{font-size:12.5px;color:#b7c2c8;margin-top:2px}' +
    '.ash-tag{display:inline-block;font-size:11px;color:#86efac;border:1px solid rgba(34,197,94,.35);border-radius:999px;padding:0 7px;margin-inline-start:6px}' +
    '.ash-row.done .ash-name,.ash-row.done .ash-qty{text-decoration:line-through;opacity:.5}' +
    '.ash-dnote{font-size:12px;color:#9aa6ad;margin:0 0 4px}' +
    '.ash-note{font-size:12px;color:#9aa6ad;line-height:1.6;margin:4px 0 0}' +
    '.ash-empty{padding:24px 6px;text-align:center;color:#9aa6ad}' +
    '.ash-foot{display:flex;gap:8px;flex-wrap:wrap;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(255,255,255,.08)}' +
    '.ash-btn{width:auto;flex:1 1 auto;margin:0;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:transparent;color:#e8edf0;font-size:13.5px;cursor:pointer}' +
    '.ash-btn.main{background:#22c55e;border-color:#22c55e;color:#04150a;font-weight:700}' +
    '.ash-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:9700;background:rgba(20,20,24,.95);color:#fff;padding:8px 14px;border-radius:999px;font-size:13px}' +
    '@media print{.ash-ov{display:none!important}}';
  function ensureCss() {
    if (document.getElementById('ash-css')) return;
    var st = document.createElement('style');
    st.id = 'ash-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'ash-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 1800);
  }

  var current = null;

  function close() {
    if (!current) return;
    document.removeEventListener('keydown', current.onKey);
    current.ov.remove();
    if (current.prevFocus && current.prevFocus.focus) { try { current.prevFocus.focus(); } catch (e) { /* تجاهل */ } }
    current = null;
  }

  function open(opts) {
    opts = opts || {};
    close();
    LANG = opts.lang === 'en' ? 'en' : 'ar';
    ensureCss();
    var days = opts.days || [];
    var picked = days.map(function (d) { return !!(d && (d.rows || []).length); });
    if (!picked.some(Boolean)) picked = days.map(function () { return true; });
    var hasFood = picked.slice();
    var storeKey = opts.storeKey || 'adam-shop';
    var ticks = loadTicks(storeKey);
    var sections = [];

    var ov = document.createElement('div');
    ov.className = 'ash-ov';
    ov.innerHTML = '<div class="ash" role="dialog" aria-modal="true" dir="' + (LANG === 'en' ? 'ltr' : 'rtl') + '" lang="' + LANG + '">' +
      '<div class="ash-head"><div><h2 id="ash-title">' + esc(T('title')) + '</h2><p>' + esc(opts.sub || T('sub')) + '</p></div>' +
      '<button type="button" class="ash-x" aria-label="' + esc(T('close')) + '">×</button></div>' +
      '<div class="ash-days" role="group" aria-label="' + esc(T('days')) + '"></div>' +
      '<div class="ash-body"></div>' +
      '<div class="ash-foot">' +
      '<button type="button" class="ash-btn main" data-a="share">' + esc(T('share')) + '</button>' +
      '<button type="button" class="ash-btn" data-a="print">' + esc(T('print')) + '</button>' +
      '<button type="button" class="ash-btn" data-a="copy">' + esc(T('copy')) + '</button>' +
      '<button type="button" class="ash-btn" data-a="clear">' + esc(T('clear')) + '</button>' +
      '</div></div>';
    ov.querySelector('.ash').setAttribute('aria-labelledby', 'ash-title');
    document.body.appendChild(ov);

    var dayBox = ov.querySelector('.ash-days');
    var body = ov.querySelector('.ash-body');

    function daysLine() {
      if (picked.every(function (p, i) { return p || !hasFood[i]; })) return T('all');
      return days.map(function (d, i) { return picked[i] ? d.label : ''; }).filter(Boolean).join('، ');
    }

    function drawDays() {
      var h = '<button type="button" class="ash-chip' + (picked.every(function (p, i) { return p || !hasFood[i]; }) ? ' on' : '') + '" data-d="all">' + esc(T('all')) + '</button>';
      if (opts.today >= 0 && opts.today < days.length) h += '<button type="button" class="ash-chip" data-d="today">' + esc(T('from_today')) + '</button>';
      days.forEach(function (d, i) {
        h += '<button type="button" class="ash-chip' + (picked[i] ? ' on' : '') + '" data-d="' + i + '" aria-pressed="' + (picked[i] ? 'true' : 'false') + '">' + esc(d.label) + '</button>';
      });
      dayBox.innerHTML = h;
    }

    function drawList() {
      sections = build(opts, picked);
      if (!sections.length) { body.innerHTML = '<div class="ash-empty">' + esc(T('empty')) + '</div>'; return; }
      var total = 0, done = 0;
      sections.forEach(function (s) { s.rows.forEach(function (r) { total++; if (ticks[r.key]) done++; }); });
      var h = '<div class="ash-prog">' + esc((total - done) + ' ' + T('left') + ' ' + T('of') + ' ' + total) + '</div>';
      sections.forEach(function (s) {
        var left = s.rows.filter(function (r) { return !ticks[r.key]; }).length;
        h += '<div class="ash-sec"><h3><span>' + esc(s.name) + '</span><small>' + left + '/' + s.rows.length + '</small></h3>';
        if (s.key === 'dishes') h += '<p class="ash-dnote">' + esc(T('dish_note')) + '</p>';
        s.rows.forEach(function (r) {
          var on = !!ticks[r.key];
          h += '<label class="ash-row' + (on ? ' done' : '') + '"><input type="checkbox" data-k="' + esc(r.key) + '"' + (on ? ' checked' : '') + '>' +
            '<span class="ash-txt"><span class="ash-name">' + esc(r.label) + (r.tag ? '<span class="ash-tag">' + esc(r.tag) + '</span>' : '') + '</span>' +
            (r.qty ? '<span class="ash-qty" style="display:block">' + esc(r.qty) + '</span>' : '') + '</span></label>';
        });
        h += '</div>';
      });
      h += '<p class="ash-note">' + esc(T('note')) + '</p>';
      body.innerHTML = h;
    }

    dayBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-d]');
      if (!b) return;
      var d = b.getAttribute('data-d');
      if (d === 'all') picked = hasFood.map(function (x) { return x || !hasFood.some(Boolean); });
      else if (d === 'today') picked = days.map(function (_, i) { return i >= opts.today; });
      else { var i = Number(d); picked[i] = !picked[i]; }
      drawDays();
      drawList();
    });
    body.addEventListener('change', function (e) {
      var k = e.target && e.target.getAttribute && e.target.getAttribute('data-k');
      if (!k) return;
      if (e.target.checked) ticks[k] = 1; else delete ticks[k];
      saveTicks(storeKey, ticks);
      drawList();
    });
    ov.querySelector('.ash-x').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.ash-foot').addEventListener('click', async function (e) {
      var b = e.target.closest('[data-a]');
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'clear') { ticks = {}; saveTicks(storeKey, ticks); drawList(); return; }
      if (!sections.length) { toast(T('empty')); return; }
      var text = shareText(sections, ticks, daysLine());
      if (a === 'share') {
        try {
          if (navigator.share) { await navigator.share({ title: T('title'), text: text }); return; }
        } catch (err) { if (err && err.name === 'AbortError') return; }
        window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
        return;
      }
      if (a === 'copy') {
        try { await navigator.clipboard.writeText(text); toast(T('copied')); }
        catch (err) {
          var ta = document.createElement('textarea');
          ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); toast(T('copied')); } catch (e2) { /* تجاهل */ }
          ta.remove();
        }
        return;
      }
      if (a === 'print') printList(sections, ticks, daysLine(), opts);
    });

    var onKey = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    current = { ov: ov, onKey: onKey, prevFocus: document.activeElement };

    drawDays();
    drawList();
    try { ov.querySelector('.ash-x').focus(); } catch (e) { /* تجاهل */ }
  }

  function printList(sections, ticks, daysLine, opts) {
    var blocks = [{ t: 'p', text: T('days_line') + daysLine }];
    sections.forEach(function (s) {
      blocks.push({
        t: 'table', title: s.name, head: [T('item'), T('qty'), T('done')],
        rows: s.rows.map(function (r) { return [r.label + (r.tag ? ' (' + r.tag + ')' : ''), r.qty || '', ticks[r.key] ? '✓' : '☐']; })
      });
    });
    blocks.push({ t: 'p', text: T('note') });
    if (window.ADAM_PRINT && typeof window.ADAM_PRINT.open === 'function') {
      window.ADAM_PRINT.open({ title: T('title'), subtitle: opts.sub || T('sub'), lang: LANG, blocks: blocks, filename: LANG === 'en' ? 'ADAM-shopping-list' : 'ADAM-قائمة-المشتريات' });
    } else {
      window.print();
    }
  }

  window.ADAM_SHOP = { open: open, close: close, build: function (opts, picked) { LANG = opts.lang === 'en' ? 'en' : 'ar'; return build(opts, picked || (opts.days || []).map(function () { return true; })); } };
})();
