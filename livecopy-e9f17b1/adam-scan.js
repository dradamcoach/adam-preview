/*
 * ADAM: مسح باركود الأكل ورموز QR الخاصة بـ ADAM
 *
 * - باركود أي منتج غذائي: نبحث في أصناف المدرب (myFoods) ثم في أصنافك المحفوظة
 *   على هذا الجهاز ثم في Open Food Facts، ثم نسجّله في أكل اليوم.
 * - رمز QR من ADAM (عنوان adamxfit.com/?adam=...):
 *     r.<recipeId>[.<servings>]  وجبة من الوصفات (علبة وجبة)
 *     m&n=&k=&p=&c=&f=&g=       وجبة مخصّصة بقيمها
 *     p.<productId>             منتج من المتجر
 *     x.<exerciseId>            جهاز في الصالة: يفتح التمرين ويسجّل المجموعة
 *     g.<code>.<t>.<sig>        بطاقة الأندية الشريكة (adam-gympass.js)
 * - استوديو الطباعة للمدربين، و ADAM_SCAN.printLabels لأزرار المتجر.
 *
 * يعتمد على window.__adamScan في app.js، ولا يغيّر قواعد Firestore.
 */

const SITE = 'https://adamxfit.com/';
const OFF_BASE = 'https://world.openfoodfacts.org';
const OFF_LICENSE = 'https://opendatacommons.org/licenses/odbl/1-0/';
const FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'qr_code', 'code_128'];

/* ------------------------------------------------------------ تطبيع الكود ومصادره */
function digitsOf(v) { return String(v == null ? '' : v).replace(/\D/g, ''); }

/* GTIN من لينك: GS1 Digital Link (/01/… أو ?01=…) أو ?gtin= أو مقطع رقمي في المسار */
function gtinFromLink(text) {
  const raw = String(text || '');
  let m = raw.match(/(?:[/?&](?:01|gtin)[=/])(\d{8,14})(?=$|[/?#&])/i);
  if (!m) m = raw.match(/[?&]gtin=(\d{8,14})/i);
  if (!m) m = raw.match(/\/(\d{12,14})(?=$|[/?#])/);
  return m ? m[1] : '';
}

/* أشكال الكود: البحث بالـEAN-13 الأول وبعدين UPC-12، والتخزين دايمًا EAN-13 */
function gtinForms(input) {
  let d = digitsOf(input);
  if (d.length === 14 && d.charAt(0) === '0') d = d.slice(1);
  if (d.length === 12) return { store: '0' + d, forms: ['0' + d, d] };
  if (d.length === 13) return { store: d, forms: d.charAt(0) === '0' ? [d, d.slice(1)] : [d] };
  if (d.length >= 6 && d.length <= 14) return { store: d, forms: [d] };
  return null;
}

/* اسم مقترح من لينك منتج */
function nameFromLink(text) {
  try {
    const u = new URL(String(text));
    const parts = u.pathname.split('/').filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i--) {
      const seg = parts[i].replace(/\.(html?|php|aspx?)$/i, '');
      if (/^\d+$/.test(seg)) continue;
      let words = seg;
      try { words = decodeURIComponent(seg); } catch (e) { /* تجاهل */ }
      words = words.replace(/[-_+]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (words.length >= 3 && /[A-Za-z\u0600-\u06FF]/.test(words)) return words.slice(0, 60);
    }
  } catch (e) { /* تجاهل */ }
  return '';
}

/* عائلة Open * Facts: نفس الـv2 API بأربع قواعد */
const OFF_SOURCES = [
  { key: 'off', base: 'https://world.openfoodfacts.org', label: 'Open Food Facts' },
  { key: 'obf', base: 'https://world.openbeautyfacts.org', label: 'Open Beauty Facts' },
  { key: 'opf', base: 'https://world.openproductsfacts.org', label: 'Open Products Facts' },
  { key: 'opff', base: 'https://world.openpetfoodfacts.org', label: 'Open Pet Food Facts' }
];
const OFF_FIELDS = 'code,product_name,product_name_ar,product_name_en,brands,nutriments,serving_quantity,image_url,product_type,quantity';
const SEARCH_URL = 'https://search.openfoodfacts.org/search';
const SHARED_COLLECTION = 'productBarcodes';
const FB_VERSION = '10.12.2';

/* صورة أخف للكارت (OFF بيوفّر نسخة 200px) */
function smallImg(u) {
  return String(u || '').replace(/\.(400|full)\.jpg$/i, '.200.jpg');
}

/* سجل منتج من أي مصدر ← شكل موحّد */
function productFood(p, code, src) {
  const n = p.nutriments || {};
  let kcal = offNumber(n['energy-kcal_100g']);
  const kj = offNumber(n.energy_100g);
  if (kcal === null && kj !== null) kcal = kj / 4.184;
  const protein = offNumber(n.proteins_100g);
  const carbs = offNumber(n.carbohydrates_100g);
  const fat = offNumber(n.fat_100g);
  const nameAr = String(p.product_name_ar || '').trim();
  const nameEn = String(p.product_name_en || '').trim();
  const name = String((lang() === 'ar' ? (nameAr || p.product_name) : (nameEn || p.product_name)) || '').trim();
  const brand = p.brands ? String(p.brands).split(',')[0].trim() : '';
  const full = [name, brand].filter(Boolean).join(' · ');
  const img = smallImg(safeHttps(p.image_url || ''));
  const link = src.base + '/product/' + encodeURIComponent(code);
  const complete = !(kcal === null || protein === null || carbs === null || fat === null);
  return {
    complete: complete,
    name: full,
    bare: name,
    img: img,
    link: link,
    label: src.label,
    food: {
      name: full,
      c: kcal === null ? 0 : kcal,
      p: protein === null ? 0 : protein,
      cb: carbs === null ? 0 : carbs,
      f: fat === null ? 0 : fat,
      serving: num(p.serving_quantity),
      img: img,
      link: link
    }
  };
}

/* نداء قاعدة واحدة. بيرجّع found / incomplete / empty / other / missing / service / timeout / network */
async function fetchSource(src, code) {
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let timer;
  let stage = 'network';
  const run = async function () {
    const r = await fetch(src.base + '/api/v2/product/' + encodeURIComponent(code) + '.json?fields=' + OFF_FIELDS, { signal: ctl ? ctl.signal : undefined });
    stage = 'service';
    let j = null;
    try { j = await r.json(); } catch (e) { j = null; }
    if (j && j.status === 1 && j.product && typeof j.product === 'object') {
      const pf = productFood(j.product, String(j.code || code), src);
      return pf.complete ? { state: 'found', product: pf } : { state: pf.name ? 'incomplete' : 'empty', product: pf };
    }
    const verbose = String((j && j.status_verbose) || '').toLowerCase();
    if (verbose.indexOf('different product type') >= 0) {
      const m = verbose.match(/different product type:\s*([a-z_]+)/);
      return { state: 'other', type: m ? m[1] : '' };
    }
    if (j && j.status === 0) return { state: 'missing' };
    if (!r.ok && r.status !== 404) return { state: 'service' };
    return { state: 'missing' };
  };
  try {
    const timeout = new Promise(function (resolve) {
      timer = setTimeout(function () { resolve({ state: 'timeout' }); if (ctl) ctl.abort(); }, 8000);
    });
    return await Promise.race([run(), timeout]);
  } catch (e) {
    return { state: stage };
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------------------------------------ قاعدة باركودات مشتركة */
let fbDb = null;
async function firestoreDb() {
  if (fbDb !== null) return fbDb;
  try {
    const appMod = await import('https://www.gstatic.com/firebasejs/' + FB_VERSION + '/firebase-app.js');
    const fsMod = await import('https://www.gstatic.com/firebasejs/' + FB_VERSION + '/firebase-firestore.js');
    const apps = appMod.getApps ? appMod.getApps() : [];
    fbDb = (apps && apps.length) ? fsMod.getFirestore(apps[0]) : false;
  } catch (e) { fbDb = false; }
  return fbDb;
}

async function sharedBarcode(code) {
  const db = await firestoreDb();
  if (!db) return null;
  try {
    const fsMod = await import('https://www.gstatic.com/firebasejs/' + FB_VERSION + '/firebase-firestore.js');
    const snap = await fsMod.getDoc(fsMod.doc(db, SHARED_COLLECTION, String(code)));
    if (!snap.exists()) return null;
    const d = snap.data() || {};
    const c = num(d.c100);
    if (!(c > 0)) return null;
    return {
      name: String(d.name || '').slice(0, 120),
      c: c,
      p: num(d.p100),
      cb: num(d.cb100),
      f: num(d.f100),
      serving: num(d.serving),
      img: safeHttps(d.img || ''),
      link: ''
    };
  } catch (e) { return null; }
}

async function saveSharedBarcode(code, food) {
  const h = H();
  if (!h || !h.isCoach || !h.isCoach()) return false;
  const db = await firestoreDb();
  if (!db) return false;
  try {
    const fsMod = await import('https://www.gstatic.com/firebasejs/' + FB_VERSION + '/firebase-firestore.js');
    await fsMod.setDoc(fsMod.doc(db, SHARED_COLLECTION, String(code)), {
      name: String(food.name || '').slice(0, 120),
      c100: num(food.c),
      p100: num(food.p),
      cb100: num(food.cb),
      f100: num(food.f),
      serving: num(food.serving) || 0,
      img: safeHttps(food.img || ''),
      gtin: String(code),
      src: 'manual',
      by: String((h.self && h.self()) || '').slice(0, 120),
      at: Date.now()
    }, { merge: true });
    return true;
  } catch (e) { return false; }
}

/* البحث: قاعدة ADAM المشتركة ← Open Food Facts ← باقي العائلة */
async function lookupBarcode(input) {
  const n = gtinForms(input);
  if (!n) return { state: 'missing', code: digitsOf(input) };
  let incomplete = null;
  let trouble = '';
  for (let i = 0; i < n.forms.length; i++) {
    const form = n.forms[i];
    const shared = await sharedBarcode(form);
    if (shared) return { state: 'found', src: 'shared', food: shared, code: form };
    /* Open Food Facts الأول لوحده؛ وباقي العائلة بس لو مالقيش */
    const results = [await fetchSource(OFF_SOURCES[0], form)];
    if (results[0].state !== 'found') {
      const rest = await Promise.all(OFF_SOURCES.slice(1).map(function (s2) { return fetchSource(s2, form); }));
      for (let k = 0; k < rest.length; k++) results.push(rest[k]);
    }
    for (let k = 0; k < results.length; k++) {
      const r = results[k];
      if (r.state === 'found') return { state: 'found', src: 'off', label: r.product.label, food: r.product.food, code: form };
      if ((r.state === 'incomplete' || r.state === 'empty') && !incomplete) {
        incomplete = { state: r.state, name: r.product.bare, img: r.product.img, label: r.product.label, link: r.product.link, code: form };
      }
      if (r.state === 'service' || r.state === 'timeout' || r.state === 'network') trouble = r.state;
    }
    if (incomplete && incomplete.state === 'incomplete') break;
  }
  if (incomplete) return incomplete;
  return { state: trouble || 'missing', code: n.store };
}

/* بحث بالاسم (Search-a-licious) — بيرجّع أكواد نروح نقراها بالباركود */
async function searchProducts(term) {
  let timer;
  const failed = { ok: false, hits: [] };
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const run = async function () {
    const url = SEARCH_URL + '?q=' + encodeURIComponent(term) + '&page_size=15&fields=code,product_name,brands,image_url';
    const r = await fetch(url, { signal: ctl ? ctl.signal : undefined });
    if (!r.ok) return null;
    const j = await r.json();
    const hits = (j && j.hits) ? j.hits : [];
    const list = hits.map(function (x) {
      return {
        code: String(x.code || ''),
        name: String(x.product_name || ''),
        brand: x.brands ? String(x.brands).replace(/^[a-z]{2}:/i, '') : '',
        img: smallImg(safeHttps(x.image_url || ''))
      };
    }).filter(function (x) { return /^\d{6,14}$/.test(x.code); });
    return { ok: true, hits: list };
  };
  try {
    const timeout = new Promise(function (resolve) {
      timer = setTimeout(function () { resolve(failed); if (ctl) ctl.abort(); }, 15000);
    });
    const out = await Promise.race([run(), timeout]);
    return out || failed;
  } catch (e) {
    return failed;
  } finally {
    clearTimeout(timer);
  }
}

const LOCAL_FOODS_KEY = 'adamscan:foods';
const PENDING_KEY = 'adamscan:pending';

/* ------------------------------------------------------------ النصوص (فصحى) */
const TX = {
  ar: {
    nut_btn: 'القيم الغذائية',
    nut_h: 'القيم الغذائية للمنتج',
    nut_hint: 'اكتب القيم كما في ملصق المنتج للعبوة كاملة أو للحصة نفسها، ليسجّلها العميل في يومياته عند مسح رمز QR.',
    nut_g: 'وزن العبوة أو الحصة (جرام)',
    nut_kcal: 'السعرات',
    nut_p: 'البروتين (جرام)',
    nut_c: 'الكربوهيدرات (جرام)',
    nut_f: 'الدهون (جرام)',
    nut_save: 'حفظ القيم',
    nut_clear: 'مسح القيم',
    nut_cancel: 'إغلاق',
    nut_need: 'أدخل الوزن والسعرات على الأقل.',
    nut_sum: 'مجموع البروتين والكربوهيدرات والدهون أكبر من الوزن.',
    nut_high: 'السعرات أعلى من الممكن لهذا الوزن، راجع الأرقام.',
    nut_saved: 'تم حفظ القيم.',
    nut_cleared: 'تم مسح القيم.',
    nut_failed: 'تعذّر الحفظ، حاول مرة أخرى.',
    nut_saving: 'جارٍ الحفظ…',
    nut_short: 'سعرة',
    title: 'امسح الباركود أو رمز QR',
    hint: 'وجّه الكاميرا إلى الباركود أو رمز QR',
    torch: 'الإضاءة',
    photo: 'صوّر المنتج',
    manual: 'اكتب رقم الباركود',
    manual_ph: 'رقم الباركود',
    go: 'ابحث',
    close: 'إغلاق',
    again: 'امسح مرة أخرى',
    loading: 'جارٍ البحث...',
    no_camera: 'لم نتمكن من فتح الكاميرا. يمكنك تصوير المنتج أو كتابة رقم الباركود.',
    no_code: 'لم نجد باركود في الصورة. جرّب صورة أقرب وأوضح.',
    per100: 'لكل 100 جرام',
    kcal: 'سعرة', p: 'بروتين', c: 'كارب', f: 'دهون', g: 'جم',
    amount: 'الكمية التي أكلتها (جم)',
    meal: 'الوجبة',
    log: 'سجّلها في أكلي',
    logged: 'تم التسجيل في أكل اليوم',
    need_client: 'التسجيل متاح من حساب العميل نفسه.',
    off_credit: 'مصدر البيانات: ',
    off_license: 'ترخيص قاعدة البيانات (ODbL)',
    off_incomplete: 'المنتج موجود، لكن بياناته الغذائية غير مكتملة. اكتب القيم من ملصق العبوة.',
    off_empty: 'قرينا الباركود، لكن المنتج مش متسجل بقيمه الغذائية في قواعد البيانات. اكتب القيم مرة واحدة، أو ابحث بالاسم.',
    search_name: 'ابحث بالاسم',
    search_ph: 'اسم المنتج',
    search_go: 'ابحث',
    search_busy: 'بندور…',
    search_none: 'مفيش نتائج. جرّب اسم تاني.',
    search_short: 'اكتب حرفين على الأقل.',
    search_this: 'الرمز مش رقم منتج. تقدر تبحث بالاسم:',
    shared: 'من قاعدة منتجات ADAM',
    manual_show: 'اكتب القيم يدويًا',
    search_fail: 'تعذّر البحث دلوقتي (الشبكة أو ضغط على قاعدة البيانات). جرّب تاني بعد لحظات.',
    off_timeout: 'استغرق البحث وقتًا أطول من المتوقع. يمكنك إعادة المسح أو كتابة القيم من العبوة.',
    off_network: 'تعذّر الاتصال بقاعدة بيانات المنتجات. تحقّق من الإنترنت أو اكتب القيم من العبوة.',
    off_error: 'قاعدة بيانات المنتجات لم تستجب بشكل صحيح. جرّب لاحقًا أو اكتب القيم من العبوة.',
    off_open: 'صفحة المنتج',
    ours: 'من أصناف ADAM',
    mine: 'من أصنافك المحفوظة',
    not_found: 'لم نجد هذا المنتج. اكتب القيم من ملصق العبوة مرة واحدة، وسنتذكرها في المرة القادمة.',
    name: 'اسم المنتج',
    kcal100: 'السعرات لكل 100 جم',
    p100: 'البروتين لكل 100 جم',
    c100: 'الكارب لكل 100 جم',
    f100: 'الدهون لكل 100 جم',
    save_coach: 'احفظه في أصناف المدرب بهذا الباركود',
    saved_coach: 'حُفظ في أصناف المدرب',
    need_name: 'اكتب اسم المنتج والسعرات أولًا.',
    manual_calories_required: 'أدخل السعرات لكل 100 جم عشان تقدر تسجّل المنتج.',
    required: 'مطلوب',
    recipe: 'وجبة من وصفات ADAM',
    servings: 'عدد الحصص',
    per_serving: 'للحصة الواحدة',
    open_recipe: 'افتح الوصفة',
    meal_box: 'وجبة جاهزة',
    product: 'منتج من المتجر',
    buy: 'افتح صفحة الشراء',
    gone: 'هذا الرمز لم يعد متاحًا.',
    machine: 'جهاز في الصالة',
    watch: 'شاهد التمرين',
    weight: 'الوزن (كجم)',
    reps: 'التكرار',
    log_set: 'سجّل المجموعة',
    set_saved: 'سُجّلت المجموعة',
    sets_today: 'مجموعات اليوم',
    other_code: 'هذا الرمز ليس من ADAM. نصّه:',
    sign_in: 'سجّل الدخول لفتح هذا الرمز.',
    pend_title: 'رمز ADAM',
    pend_opening: 'جارٍ فتح الرمز…',
    pend_signin_t: 'الرمز محتاج حسابك',
    pend_signin_s: 'الرمز اللي مسحته بيفتح جوّه حسابك. سجّل الدخول وهيفتح على طول.',
    pend_wait_t: 'بنحمّل حسابك…',
    pend_wait_s: 'الرمز وصل. بنستنى حسابك يخلص تحميل وهيفتح لوحده.',
    pend_fail_t: 'الرمز ما اتفتحش',
    pend_fail_s: 'افتحه تاني. ولو لسه، سجّل الدخول في التطبيق الأول وبعدها امسحه.',
    signin_btn: 'سجّل الدخول',
    retry_btn: 'افتحه تاني',
    machine_need_login: 'سجّل الدخول عشان تسجّل مجموعاتك على الجهاز.',
    machine_pick_client: 'افتح ملف العميل من «عملائي» عشان تسجّل مجموعاته من الجهاز.',
    machine_log_for: 'بتسجّل لـ',
    machine_logged_for: 'سجّلت المجموعة لـ',
    log_failed: 'تعذّر تسجيل المجموعة. جرّب تاني.',
    studio: 'رموز QR للطباعة',
    studio_sub: 'اطبع رمزًا لعلب الوجبات أو للأجهزة. مسح الرمز يسجّل الوجبة أو يفتح التمرين.',
    tab_recipe: 'وصفة',
    tab_custom: 'وجبة مخصّصة',
    tab_machine: 'جهاز',
    search: 'ابحث',
    meal_name: 'اسم الوجبة',
    grams_box: 'وزن العلبة (جم)',
    kcal_box: 'سعرات العلبة كلها',
    p_box: 'بروتين العلبة (جم)',
    c_box: 'كارب العلبة (جم)',
    f_box: 'دهون العلبة (جم)',
    copies: 'عدد النسخ',
    add_print: 'أضف للطباعة',
    print: 'اطبع',
    clear: 'إفراغ',
    queue: 'جاهز للطباعة',
    label_hint: 'امسح الرمز بكاميرا هاتفك',
    scan_btn: 'امسح باركود',
    none: 'لا شيء بعد'
  },
  en: {
    nut_btn: 'Nutrition facts',
    nut_h: 'Product nutrition facts',
    nut_hint: 'Enter the values from the product label for the whole pack or one serving, so clients can log it in their food diary when they scan the QR code.',
    nut_g: 'Pack or serving weight (g)',
    nut_kcal: 'Calories',
    nut_p: 'Protein (g)',
    nut_c: 'Carbs (g)',
    nut_f: 'Fat (g)',
    nut_save: 'Save values',
    nut_clear: 'Clear values',
    nut_cancel: 'Close',
    nut_need: 'Enter at least the weight and calories.',
    nut_sum: 'Protein, carbs and fat add up to more than the weight.',
    nut_high: 'Calories are higher than possible for this weight; check the numbers.',
    nut_saved: 'Values saved.',
    nut_cleared: 'Values cleared.',
    nut_failed: 'Could not save, please try again.',
    nut_saving: 'Saving…',
    nut_short: 'kcal',
    title: 'Scan a barcode or QR code',
    hint: 'Point the camera at a barcode or QR code',
    torch: 'Light',
    photo: 'Take a photo',
    manual: 'Type the barcode',
    manual_ph: 'Barcode number',
    go: 'Search',
    close: 'Close',
    again: 'Scan again',
    loading: 'Searching...',
    no_camera: 'We could not open the camera. You can take a photo of the product or type the barcode.',
    no_code: 'No barcode found in the photo. Try a closer, sharper photo.',
    per100: 'Per 100 g',
    kcal: 'kcal', p: 'protein', c: 'carbs', f: 'fat', g: 'g',
    amount: 'Amount eaten (g)',
    meal: 'Meal',
    log: 'Log in my food',
    logged: 'Logged in today\'s food',
    need_client: 'Logging works from the client\'s own account.',
    off_credit: 'Data source: ',
    off_license: 'Open Database License (ODbL)',
    off_incomplete: 'We found the product, but its nutrition facts are incomplete. Enter the values from the package.',
    off_empty: 'We read the barcode, but this product has no nutrition values on record. Enter them once, or search by name.',
    search_name: 'Search by name',
    search_ph: 'Product name',
    search_go: 'Search',
    search_busy: 'Searching…',
    search_none: 'No results. Try another name.',
    search_short: 'Type at least two letters.',
    search_this: 'This code is not a product number. You can search by name:',
    shared: 'From the ADAM product database',
    manual_show: 'Type the values myself',
    search_fail: 'Search is unavailable right now (network or database load). Try again in a moment.',
    off_timeout: 'The lookup took too long. Scan again or enter the values from the package.',
    off_network: 'Could not connect to the product database. Check your connection or enter the values from the package.',
    off_error: 'The product database did not respond correctly. Try again later or enter the values from the package.',
    off_open: 'Product page',
    ours: 'From ADAM foods',
    mine: 'From your saved foods',
    not_found: 'We could not find this product. Type the label values once and we will remember them next time.',
    name: 'Product name',
    kcal100: 'Calories per 100 g',
    p100: 'Protein per 100 g',
    c100: 'Carbs per 100 g',
    f100: 'Fat per 100 g',
    save_coach: 'Save to coach foods with this barcode',
    saved_coach: 'Saved to coach foods',
    need_name: 'Type the product name and calories first.',
    manual_calories_required: 'Enter calories per 100 g to log this product.',
    required: 'Required',
    recipe: 'Meal from ADAM recipes',
    servings: 'Servings',
    per_serving: 'Per serving',
    open_recipe: 'Open recipe',
    meal_box: 'Ready meal',
    product: 'Store product',
    buy: 'Open the shop page',
    gone: 'This code is no longer available.',
    machine: 'Gym machine',
    watch: 'Watch the exercise',
    weight: 'Weight (kg)',
    reps: 'Reps',
    log_set: 'Log set',
    set_saved: 'Set logged',
    sets_today: 'Sets today',
    other_code: 'This code is not from ADAM. Its text:',
    sign_in: 'Sign in to open this code.',
    pend_title: 'ADAM code',
    pend_opening: 'Opening this code…',
    pend_signin_t: 'This code needs your account',
    pend_signin_s: 'The code you scanned opens inside your account. Sign in and it opens right away.',
    pend_wait_t: 'Loading your account…',
    pend_wait_s: 'The code is here. We are waiting for your account to finish loading and it opens on its own.',
    pend_fail_t: 'The code did not open',
    pend_fail_s: 'Try again. If it still does not open, sign in to the app first and scan it again.',
    signin_btn: 'Sign in',
    retry_btn: 'Try again',
    machine_need_login: 'Sign in to log your sets on this machine.',
    machine_pick_client: 'Open the client from My Clients to log their sets from this machine.',
    machine_log_for: 'Logging for',
    machine_logged_for: 'Set logged for',
    log_failed: 'Could not log the set. Try again.',
    studio: 'QR codes to print',
    studio_sub: 'Print a code for meal boxes or machines. Scanning it logs the meal or opens the exercise.',
    tab_recipe: 'Recipe',
    tab_custom: 'Custom meal',
    tab_machine: 'Machine',
    search: 'Search',
    meal_name: 'Meal name',
    grams_box: 'Box weight (g)',
    kcal_box: 'Calories, whole box',
    p_box: 'Protein, whole box (g)',
    c_box: 'Carbs, whole box (g)',
    f_box: 'Fat, whole box (g)',
    copies: 'Copies',
    add_print: 'Add to print',
    print: 'Print',
    clear: 'Clear',
    queue: 'Ready to print',
    label_hint: 'Scan with your phone camera',
    scan_btn: 'Scan barcode',
    none: 'Nothing yet'
  }
};

function lang() {
  try { if (window.__adamScan) return window.__adamScan.lang() === 'en' ? 'en' : 'ar'; } catch (e) { /* تجاهل */ }
  return document.documentElement.lang === 'en' ? 'en' : 'ar';
}
function T(k) { const l = lang(); return (TX[l] && TX[l][k]) || TX.ar[k] || k; }
function H() { return window.__adamScan || null; }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function num(v) { const n = Number(v); return isFinite(n) ? n : 0; }
function r1(n) { return Math.round(num(n) * 10) / 10; }
function r0(n) { return Math.round(num(n)); }
function plusMod() { return import('./adam-plus.js?v=18'); }
function safeHttps(u) {
  try { const x = new URL(String(u || '')); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; }
}

/* ------------------------------------------------------------ تحميل المكتبات عند الحاجة */
const scripts = {};
function loadScript(src) {
  if (!scripts[src]) {
    scripts[src] = new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { delete scripts[src]; reject(new Error('load ' + src)); };
      document.head.appendChild(s);
    });
  }
  return scripts[src];
}

let detectorPromise = null;
function getDetector() {
  if (detectorPromise) return detectorPromise;
  detectorPromise = (async function () {
    if ('BarcodeDetector' in window) {
      try {
        const supported = await window.BarcodeDetector.getSupportedFormats();
        const fm = FORMATS.filter(function (f) { return supported.indexOf(f) >= 0; });
        if (fm.indexOf('qr_code') >= 0 && fm.indexOf('ean_13') >= 0) return new window.BarcodeDetector({ formats: fm });
      } catch (e) { /* نستخدم البديل */ }
    }
    await loadScript('vendor/scan/barcode-detector.js?v=1');
    const api = window.BarcodeDetectionAPI;
    const wasm = new URL('vendor/scan/zxing_reader.wasm', location.href).href;
    api.setZXingModuleOverrides({
      locateFile: function (path, prefix) { return path.endsWith('.wasm') ? wasm : prefix + path; }
    });
    return new api.BarcodeDetector({ formats: FORMATS });
  })().catch(function (e) { detectorPromise = null; throw e; });
  return detectorPromise;
}

async function qrLib() {
  if (!window.qrcode) await loadScript('vendor/scan/qrcode.js?v=1');
  return window.qrcode;
}
async function qrSvg(text) {
  const q = await qrLib();
  const qr = q(0, 'M');
  qr.addData(String(text));
  qr.make();
  const n = qr.getModuleCount();
  const m = 4;
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
  }
  const size = n + m * 2;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
}

/* ------------------------------------------------------------ الواجهة */
function css() {
  if (document.getElementById('adam-scan-css')) return;
  const st = document.createElement('style');
  st.id = 'adam-scan-css';
  st.textContent = [
    '#adam-scan{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;justify-content:center}',
    '#adam-scan.hidden{display:none}',
    '#adam-scan .as-sheet{width:100%;max-width:520px;max-height:94vh;overflow:auto;background:var(--surface,#0f1213);color:var(--ink,#f3f5f4);border-radius:20px 20px 0 0;border:1px solid var(--line,rgba(255,255,255,.08));padding:14px 16px 22px;box-sizing:border-box}',
    '#adam-scan .as-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}',
    '#adam-scan .as-head b{font-size:16px}',
    '#adam-scan .as-x{width:34px;height:34px;border-radius:50%;border:1px solid var(--line,rgba(255,255,255,.1));background:transparent;color:inherit;font-size:18px;cursor:pointer}',
    '#adam-scan .as-cam{position:relative;border-radius:16px;overflow:hidden;background:#000;aspect-ratio:4/3}',
    '#adam-scan video{width:100%;height:100%;object-fit:cover;display:block}',
    '#adam-scan .as-frame{position:absolute;inset:18% 12%;border:2px solid var(--brand,#22c55e);border-radius:14px;box-shadow:0 0 0 999px rgba(0,0,0,.35)}',
    '#adam-scan .as-line{position:absolute;left:12%;right:12%;top:50%;height:2px;background:var(--brand,#22c55e);box-shadow:0 0 12px var(--brand,#22c55e);animation:asline 1.8s ease-in-out infinite}',
    '@keyframes asline{0%,100%{top:24%}50%{top:76%}}',
    '#adam-scan .as-hint{font-size:13px;opacity:.75;margin:8px 0}',
    '#adam-scan .as-row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}',
    '#adam-scan .as-btn{flex:1 1 auto;min-height:42px;padding:9px 14px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.12));background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:14px;cursor:pointer}',
    '#adam-scan .as-btn.pri{background:var(--brand,#22c55e);border-color:transparent;color:#04130a;font-weight:700}',
    '#adam-scan .as-btn[disabled]{opacity:.5}',
    '#adam-scan input,#adam-scan select{width:100%;box-sizing:border-box;min-height:42px;padding:8px 12px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.12));background:var(--field,#0b0d0e);color:inherit;font:inherit;font-size:15px}',
    '#adam-scan label{display:block;font-size:12px;opacity:.75;margin:8px 0 4px}',
    '#adam-scan .as-card{border:1px solid var(--line,rgba(255,255,255,.1));border-radius:16px;padding:12px;margin-top:10px;background:rgba(255,255,255,.03)}',
    '#adam-scan .as-card h3{margin:0 0 4px;font-size:16px}',
    '#adam-scan .as-kicker{font-size:12px;color:var(--brand,#22c55e);margin-bottom:4px}',
    '#adam-scan .as-hero{display:block;width:100%;height:180px;object-fit:cover;object-position:center 30%;border-radius:14px;margin:0 0 10px;background:#0b1214}',
    '#adam-scan .as-img{width:100%;max-height:200px;object-fit:cover;border-radius:12px;margin-bottom:8px;background:#000}',
    '#adam-scan .as-mac{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}',
    '#adam-scan .as-mac div{text-align:center;border-radius:10px;background:rgba(255,255,255,.05);padding:6px 2px;font-size:12px}',
    '#adam-scan .as-mac b{display:block;font-size:15px}',
    '#adam-scan .as-btn.pri:disabled{background:#303638;border-color:#41494b;color:#b0b9bb;opacity:1;cursor:not-allowed}',
    '#adam-scan .as-required{font-size:11px;font-weight:700;color:#f2c787;margin-inline-start:6px}',
    '#adam-scan label + input[required]:invalid{border-color:#a37c48}',
    '#adam-scan .as-manual-requirement{color:#f2c787;margin:8px 0;font-size:12px}',
    '#adam-scan .as-manual-requirement[hidden]{display:none}',
    '#adam-scan .as-note{font-size:12px;opacity:.7;margin-top:8px}',
    '#adam-scan .as-note a{color:var(--brand,#22c55e)}',
    '#adam-scan .as-msg{font-size:13px;margin-top:8px;min-height:18px}',
    '#adam-scan .as-msg.ok{color:var(--brand,#22c55e)}',
    '#adam-scan .as-grid2{display:grid;grid-template-columns:1fr 1fr;gap:0 8px}',
    '#adam-scan .as-tabs{display:flex;gap:6px;margin:6px 0 10px}',
    '#adam-scan .as-tab{flex:1;padding:8px;border-radius:999px;border:1px solid var(--line,rgba(255,255,255,.12));background:transparent;color:inherit;font:inherit;cursor:pointer}',
    '#adam-scan .as-tab.on{background:var(--brand,#22c55e);color:#04130a;border-color:transparent;font-weight:700}',
    '#adam-scan .as-list{max-height:220px;overflow:auto;border:1px solid var(--line,rgba(255,255,255,.08));border-radius:12px;margin-top:6px}',
    '#adam-scan .as-li{display:block;width:100%;text-align:start;padding:9px 12px;border:0;border-bottom:1px solid var(--line,rgba(255,255,255,.06));background:transparent;color:inherit;font:inherit;cursor:pointer}',
    '#adam-scan .as-li.on{background:rgba(34,197,94,.15)}',
    '#adam-scan .as-qr{width:150px;height:150px;margin:8px auto;display:block;background:#fff;border-radius:8px}',
    '#adam-scan .as-q{display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:6px 0;border-bottom:1px solid var(--line,rgba(255,255,255,.06))}',
    '.as-inline-scan{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;min-width:32px;border-radius:50%;border:1px solid var(--line,rgba(255,255,255,.12));background:transparent;color:inherit;cursor:pointer;margin-inline-end:6px}',
    '.as-inline-scan svg,.as-home-scan svg{width:18px;height:18px}',
    '#adam-v2 .av2-search{position:relative}',
    /* الزر شفاف زي النسخة الإنجليزية: أيقونة بس من غير دايرة خضرا */
    '.as-home-scan{position:absolute;inset-inline-end:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:transparent;color:inherit;padding:0;border:0;cursor:pointer}',
    /* النص بس هو اللي بياخد مساحة الأيقونة — القاعدة القديمة كانت بتضرب زر السكان كمان
       (هو <span>) وتخلي عرض الأيقونة صفر، فكانت الدايرة الخضرا تظهر فاضية */
    '#adam-v2 .av2-search span:not(.as-home-scan){padding-inline-end:40px}'
  ].join('\n');
  document.head.appendChild(st);
}

const ICON_SCAN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 8v8M10 8v8M13 8v8M16 8v8"/></svg>';

/* صور ADAM التوضيحية (media-adam/scan) */
const ART = {
  food: 'media-adam/scan/food-barcode.webp',
  box: 'media-adam/scan/meal-box-qr.webp',
  machine: 'media-adam/scan/gym-machine-qr.webp'
};
function hero(key) { return '<img class="as-hero" alt="" loading="lazy" decoding="async" src="' + ART[key] + '">'; }

let root = null;
let stream = null;
let loopTimer = 0;
let busy = false;
let ctx = { meal: '' };

function ensureRoot() {
  css();
  if (root) return root;
  root = document.createElement('div');
  root.id = 'adam-scan';
  root.className = 'hidden';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.addEventListener('click', function (e) { if (e.target === root) close(); });
  document.body.appendChild(root);
  return root;
}

function shell(title, inner) {
  const r = ensureRoot();
  r.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
  r.innerHTML = '<div class="as-sheet"><div class="as-head"><b>' + esc(title) + '</b><button type="button" class="as-x" data-as="close" aria-label="' + esc(T('close')) + '">×</button></div><div class="as-body">' + inner + '</div></div>';
  r.classList.remove('hidden');
  r.querySelector('[data-as="close"]').addEventListener('click', close);
  return r.querySelector('.as-body');
}

function stopCamera() {
  clearTimeout(loopTimer);
  loopTimer = 0;
  if (stream) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* تجاهل */ } }
  stream = null;
}

function close() {
  stopCamera();
  if (root) { root.classList.add('hidden'); root.innerHTML = ''; }
}

/* ------------------------------------------------------------ شاشة المسح */
function nativeScanner() {
  try {
    const C = window.Capacitor;
    if (C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.BarcodeScanner) return C.Plugins.BarcodeScanner;
  } catch (e) { /* تجاهل */ }
  return null;
}

async function open(opts) {
  ctx = Object.assign({ meal: '' }, opts || {});
  const nat = nativeScanner();
  if (nat && nat.scan) {
    try {
      const res = await nat.scan();
      const code = res && res.barcodes && res.barcodes[0] && (res.barcodes[0].rawValue || res.barcodes[0].displayValue);
      if (code) { shell(T('title'), ''); return handle(code); }
    } catch (e) { /* المستخدم ألغى أو المكوّن غير متاح: نكمل بالكاميرا */ }
  }
  const body = shell(T('title'),
    '<div class="as-cam"><video playsinline muted autoplay></video><div class="as-frame"></div><div class="as-line"></div></div>' +
    '<p class="as-hint" data-as="hint">' + esc(T('hint')) + '</p>' +
    '<div class="as-row">' +
      '<button type="button" class="as-btn" data-as="torch" hidden>' + esc(T('torch')) + '</button>' +
      '<button type="button" class="as-btn" data-as="photo">' + esc(T('photo')) + '</button>' +
      '<button type="button" class="as-btn" data-as="manual">' + esc(T('manual')) + '</button>' +
    '</div>' +
    '<input type="file" accept="image/*" capture="environment" data-as="file" hidden>' +
    '<div data-as="manualbox" hidden><div class="as-row"><input inputmode="numeric" autocomplete="off" data-as="code" placeholder="' + esc(T('manual_ph')) + '" dir="ltr"><button type="button" class="as-btn pri" data-as="go">' + esc(T('go')) + '</button></div></div>'
  );
  const video = body.querySelector('video');
  const fileInput = body.querySelector('[data-as="file"]');
  body.querySelector('[data-as="photo"]').addEventListener('click', function () { fileInput.click(); });
  fileInput.addEventListener('change', function () { if (fileInput.files && fileInput.files[0]) decodeFile(fileInput.files[0], body); });
  body.querySelector('[data-as="manual"]').addEventListener('click', function () {
    const box = body.querySelector('[data-as="manualbox"]');
    box.hidden = false;
    box.querySelector('input').focus();
  });
  const goManual = function () {
    const v = String(body.querySelector('[data-as="code"]').value || '').replace(/\D/g, '');
    if (v.length >= 6) handle(v);
  };
  body.querySelector('[data-as="go"]').addEventListener('click', goManual);
  body.querySelector('[data-as="code"]').addEventListener('keydown', function (e) { if (e.key === 'Enter') goManual(); });

  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no camera api');
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    if (!root || root.classList.contains('hidden')) { stopCamera(); return; }
    video.srcObject = stream;
    await video.play().catch(function () {});
    const track = stream.getVideoTracks()[0];
    const caps = track && track.getCapabilities ? track.getCapabilities() : {};
    if (caps && caps.torch) {
      const tb = body.querySelector('[data-as="torch"]');
      let on = false;
      tb.hidden = false;
      tb.addEventListener('click', function () { on = !on; track.applyConstraints({ advanced: [{ torch: on }] }).catch(function () {}); });
    }
    const det = await getDetector();
    const tick = async function () {
      if (!stream) return;
      if (!busy && video.readyState >= 2) {
        busy = true;
        try {
          const found = await det.detect(video);
          if (found && found.length && found[0].rawValue) { busy = false; return handle(found[0].rawValue); }
        } catch (e) { /* إطار غير صالح */ }
        busy = false;
      }
      loopTimer = setTimeout(tick, 220);
    };
    tick();
  } catch (e) {
    stopCamera();
    const cam = body.querySelector('.as-cam');
    if (cam) cam.insertAdjacentHTML('afterend', hero('food'));
    if (cam) cam.remove();
    body.querySelector('[data-as="hint"]').textContent = T('no_camera');
  }
}

async function decodeFile(file, body) {
  const hint = body.querySelector('[data-as="hint"]');
  if (hint) hint.textContent = T('loading');
  try {
    const det = await getDetector();
    const bmp = await createImageBitmap(file);
    const found = await det.detect(bmp);
    if (found && found.length && found[0].rawValue) return handle(found[0].rawValue);
  } catch (e) { /* نعرض الرسالة */ }
  if (hint) hint.textContent = T('no_code');
}

/* ------------------------------------------------------------ قراءة الرمز */
function parseAdam(text) {
  let u;
  try { u = new URL(String(text).trim()); } catch (e) { return null; }
  const host = u.hostname.replace(/^www\./, '');
  if (host !== 'adamxfit.com') return null;
  const a = u.searchParams.get('adam');
  if (!a) return null;
  return { a: a, q: u.searchParams };
}

async function handle(text) {
  stopCamera();
  const raw = String(text || '').trim();
  const adam = parseAdam(raw);
  if (adam) return handleAdam(adam);
  if (/^\d{6,14}$/.test(raw)) return foodByBarcode(raw);
  const gtin = gtinFromLink(raw);
  if (gtin) return foodByBarcode(gtin);
  const only = digitsOf(raw);
  const bare = raw.replace(/[\s-]/g, '');
  if (only && only.length >= 8 && only.length <= 14 && only === bare) return foodByBarcode(only);
  return otherCode(raw);
}

/* رمز مش رقم منتج: بنورّي نصه، ولو فيه اسم معقول بنقترح بحث بالاسم */
function otherCode(raw) {
  const body = shell(T('title'), '');
  const guess = nameFromLink(raw) || (/^[^<>]{3,60}$/.test(raw) && /[A-Za-z\u0600-\u06FF]{3}/.test(raw) ? raw : '');
  body.innerHTML = '<div class="as-card">' +
      '<p>' + esc(T('other_code')) + '</p>' +
      '<p dir="ltr" style="word-break:break-all">' + esc(raw.slice(0, 500)) + '</p>' +
      (guess ? '<p class="as-hint">' + esc(T('search_this')) + ' «' + esc(guess) + '»</p>' +
        '<div class="as-row"><button type="button" class="as-btn pri" data-as="byname">' + esc(T('search_name')) + '</button></div>' : '') +
    '</div>' + againRow();
  wireAgain(body);
  const b = body.querySelector('[data-as="byname"]');
  if (b) b.addEventListener('click', function () { openSearch(body, guess); });
}

function againRow() {
  return '<div class="as-row"><button type="button" class="as-btn" data-as="again">' + esc(T('again')) + '</button></div>';
}
function wireAgain(body) {
  const b = body.querySelector('[data-as="again"]');
  if (b) b.addEventListener('click', function () { open(ctx); });
}

function macroGrid(kcal, p, c, f) {
  return '<div class="as-mac"><div><b>' + r0(kcal) + '</b>' + esc(T('kcal')) + '</div><div><b>' + r1(p) + '</b>' + esc(T('p')) + '</div><div><b>' + r1(c) + '</b>' + esc(T('c')) + '</div><div><b>' + r1(f) + '</b>' + esc(T('f')) + '</div></div>';
}

function mealSelect() {
  const h = H();
  const keys = ['breakfast', 'lunch', 'dinner', 'snack'];
  const cur = ctx.meal || (h ? h.guessMeal() : 'lunch');
  return '<label>' + esc(T('meal')) + '</label><select data-as="meal">' + keys.map(function (k) {
    return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + esc(h ? h.mealName(k) : k) + '</option>';
  }).join('') + '</select>';
}

async function doLog(body, item) {
  const h = H();
  const msg = body.querySelector('[data-as="msg"]');
  const btn = body.querySelector('[data-as="log"]');
  if (!h || !h.self()) { if (msg) msg.textContent = T('need_client'); return false; }
  if (btn) btn.disabled = true;
  try {
    const res = await h.addFood(item);
    if (res === 'ok') {
      if (msg) { msg.textContent = T('logged'); msg.className = 'as-msg ok'; }
      if (ctx.meal && h.closePicker) h.closePicker();
      return true;
    }
    if (msg) msg.textContent = T('need_client');
  } catch (e) {
    if (msg) msg.textContent = String(e && e.message || e);
  }
  if (btn) btn.disabled = false;
  return false;
}

/* ---------- باركود منتج غذائي ---------- */
function localFoods() {
  try { return JSON.parse(localStorage.getItem(LOCAL_FOODS_KEY) || '{}') || {}; } catch (e) { return {}; }
}
function rememberLocal(code, food) {
  try {
    const all = localFoods();
    all[code] = food;
    const keys = Object.keys(all);
    if (keys.length > 300) delete all[keys[0]];
    localStorage.setItem(LOCAL_FOODS_KEY, JSON.stringify(all));
  } catch (e) { /* تجاهل */ }
}

function offNumber(value) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function offCredit(link) {
  return '<div class="as-note">' + esc(T('off_credit')) +
    '<a href="' + OFF_BASE + '" target="_blank" rel="noopener noreferrer">Open Food Facts</a> · ' +
    '<a href="' + OFF_LICENSE + '" target="_blank" rel="noopener noreferrer">' + esc(T('off_license')) + '</a>' +
    '<span> · </span><a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + esc(T('off_open')) + '</a></div>';
}

async function foodByBarcode(code) {
  const body = shell(T('title'), '<p class="as-hint">' + esc(T('loading')) + '</p>');
  const h = H();
  const n = gtinForms(code) || { store: digitsOf(code) || String(code), forms: [String(code)] };
  let food = null;
  let src = '';
  if (h && h.findBarcode) {
    for (let i = 0; i < n.forms.length && !food; i++) {
      try { food = await h.findBarcode(n.forms[i]); } catch (e) { food = null; }
    }
    if (food) src = 'ours';
  }
  if (!food) {
    const local = localFoods();
    for (let i = 0; i < n.forms.length && !food; i++) if (local[n.forms[i]]) { food = local[n.forms[i]]; src = 'mine'; }
    if (!food && local[code]) { food = local[code]; src = 'mine'; }
  }
  let lookup = null;
  if (!food) {
    lookup = await lookupBarcode(code);
    if (lookup.state === 'found') { food = lookup.food; src = lookup.src === 'shared' ? 'shared' : 'off'; }
  }
  if (!root || root.classList.contains('hidden') || !body.isConnected) return;
  if (!food) return manualFood(body, n.store, lookup);
  showFood(body, n.store, food, src);
}

function showFood(body, code, food, src) {
  const grams = food.serving > 0 ? r1(food.serving) : 100;
  const kicker = src === 'ours' ? T('ours') : (src === 'mine' ? T('mine') : (src === 'shared' ? T('shared') : ''));
  body.innerHTML =
    '<div class="as-card">' +
      (kicker ? '<div class="as-kicker">' + esc(kicker) + '</div>' : '') +
      (food.img ? '<img class="as-img" alt="" src="' + esc(food.img) + '">' : '') +
      '<h3>' + esc(food.name || code) + '</h3>' +
      '<div class="as-hint">' + esc(T('per100')) + '</div>' +
      macroGrid(food.c, food.p, food.cb, food.f) +
      '<label>' + esc(T('amount')) + '</label><input type="number" inputmode="decimal" min="1" step="1" data-as="grams" value="' + grams + '">' +
      mealSelect() +
      '<div data-as="sum"></div>' +
      '<div class="as-row"><button type="button" class="as-btn pri" data-as="log">' + esc(T('log')) + '</button></div>' +
      '<div class="as-msg" data-as="msg"></div>' +
      (src === 'off' ? offCredit(food.link) : '') +
    '</div>' + againRow();
  const gi = body.querySelector('[data-as="grams"]');
  const sum = function () {
    const g = num(gi.value) / 100;
    body.querySelector('[data-as="sum"]').innerHTML = macroGrid(food.c * g, food.p * g, food.cb * g, food.f * g);
  };
  gi.addEventListener('input', sum);
  sum();
  body.querySelector('[data-as="log"]').addEventListener('click', function () {
    const g = num(gi.value);
    if (g <= 0) return;
    doLog(body, { name: food.name || code, grams: g, c100: food.c, p100: food.p, cb100: food.cb, f100: food.f, meal: body.querySelector('[data-as="meal"]').value, barcode: code, src: src });
  });
  wireAgain(body);
}

function manualFood(body, code, lookup) {
  const h = H();
  const coach = h && h.isCoach && h.isCoach();
  const state = lookup && lookup.state;
  const message = { empty: 'off_empty', incomplete: 'off_incomplete', timeout: 'off_timeout', network: 'off_network', service: 'off_error' }[state] || 'not_found';
  const knownName = (state === 'incomplete' && lookup) ? String(lookup.name || '') : '';
  const img = (lookup && lookup.img) ? safeHttps(lookup.img) : '';
  const credit = (state === 'incomplete' || state === 'empty') && lookup && lookup.link ? offCredit(lookup.link) : '';
  const collapsed = state === 'empty';
  const fields =
      '<label for="as-manual-name">' + esc(T('name')) + '<span class="as-required">' + esc(T('required')) + '</span></label><input id="as-manual-name" data-as="n" required maxlength="120" value="' + esc(knownName) + '">' +
      '<div class="as-grid2">' +
        '<div><label for="as-manual-kcal">' + esc(T('kcal100')) + '<span class="as-required">' + esc(T('required')) + '</span></label><input id="as-manual-kcal" type="number" inputmode="decimal" required min="0" step="any" data-as="k" aria-describedby="as-manual-requirement"></div>' +
        '<div><label>' + esc(T('p100')) + '</label><input type="number" inputmode="decimal" data-as="p"></div>' +
        '<div><label>' + esc(T('c100')) + '</label><input type="number" inputmode="decimal" data-as="c"></div>' +
        '<div><label>' + esc(T('f100')) + '</label><input type="number" inputmode="decimal" data-as="f"></div>' +
      '</div>' +
      '<label>' + esc(T('amount')) + '</label><input type="number" inputmode="decimal" data-as="grams" value="100">' +
      mealSelect() +
      (coach ? '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-as="savecoach" style="width:auto;min-height:0"> ' + esc(T('save_coach')) + '</label>' : '') +
      '<p id="as-manual-requirement" class="as-manual-requirement">' + esc(T('need_name')) + '</p>' +
      '<div class="as-row"><button type="button" class="as-btn pri" data-as="log" disabled>' + esc(T('log')) + '</button></div>' +
      '<div class="as-msg" data-as="msg"></div>';
  body.innerHTML =
    '<div class="as-card">' +
      '<p role="status">' + esc(T(message)) + '</p>' +
      '<p class="as-hint" dir="ltr">' + esc(code) + '</p>' +
      (img ? '<img class="as-img" data-asimg="1" alt="" src="' + esc(img) + '">' : '') +
      '<div class="as-row"><button type="button" class="as-btn pri" data-as="searchname">' + esc(T('search_name')) + '</button></div>' +
      '<div data-as="manualfields"' + (collapsed ? ' hidden' : '') + '>' + fields + '</div>' +
      (collapsed ? '<div class="as-row"><button type="button" class="as-btn" data-as="showform">' + esc(T('manual_show')) + '</button></div>' : '') +
      credit +
    '</div>' + againRow();
  body.querySelectorAll('img[data-asimg]').forEach(function (im) {
    im.addEventListener('error', function () { im.remove(); });
  });
  const fieldsBox = body.querySelector('[data-as="manualfields"]');
  const showBtn = body.querySelector('[data-as="showform"]');
  const nameInput = body.querySelector('[data-as="n"]');
  const calorieInput = body.querySelector('[data-as="k"]');
  const logBtn = body.querySelector('[data-as="log"]');
  const requirement = body.querySelector('#as-manual-requirement');
  const checkManual = function () {
    const named = !!nameInput.value.trim();
    logBtn.disabled = !named || !(num(calorieInput.value) > 0);
    requirement.hidden = !logBtn.disabled;
    requirement.textContent = T(named ? 'manual_calories_required' : 'need_name');
  };
  checkManual();
  nameInput.addEventListener('input', checkManual);
  calorieInput.addEventListener('input', checkManual);
  body.querySelector('[data-as="searchname"]').addEventListener('click', function () {
    openSearch(body, nameInput.value.trim() || knownName);
  });
  if (showBtn) showBtn.addEventListener('click', function () {
    fieldsBox.hidden = false;
    showBtn.parentNode.remove();
    nameInput.focus();
  });
  logBtn.addEventListener('click', async function () {
    const v = function (k) { return body.querySelector('[data-as="' + k + '"]').value; };
    const food = { name: String(v('n')).trim(), c: num(v('k')), p: num(v('p')), cb: num(v('c')), f: num(v('f')), serving: 0, img: img };
    const msg = body.querySelector('[data-as="msg"]');
    if (!food.name || food.c <= 0) { msg.textContent = T('need_name'); return; }
    rememberLocal(code, food);
    const sc = body.querySelector('[data-as="savecoach"]');
    if (sc && sc.checked && h) {
      try { await h.saveBarcodeFood(code, food); } catch (e) { /* نكمل التسجيل */ }
      try { await saveSharedBarcode(code, food); } catch (e) { /* نكمل التسجيل */ }
    }
    if (h && h.self()) {
      doLog(body, { name: food.name, grams: num(v('grams')) || 100, c100: food.c, p100: food.p, cb100: food.cb, f100: food.f, meal: v('meal'), barcode: code, src: 'manual' });
    } else {
      msg.textContent = sc && sc.checked ? T('saved_coach') : T('need_client');
      if (sc && sc.checked) msg.className = 'as-msg ok';
    }
  });
  wireAgain(body);
}

/* ---------- البحث بالاسم ---------- */
function openSearch(body, q) {
  const term0 = String(q || '').slice(0, 60);
  body.innerHTML =
    '<div class="as-card">' +
      '<label for="as-search-q">' + esc(T('search_name')) + '</label>' +
      '<div class="as-row"><input id="as-search-q" autocomplete="off" data-as="sq" value="' + esc(term0) + '" placeholder="' + esc(T('search_ph')) + '"><button type="button" class="as-btn pri" data-as="sgo">' + esc(T('search_go')) + '</button></div>' +
      '<div data-as="sres"></div>' +
      '<div class="as-msg" data-as="smsg"></div>' +
    '</div>' + againRow();
  wireAgain(body);
  const input = body.querySelector('[data-as="sq"]');
  const res = body.querySelector('[data-as="sres"]');
  const msg = body.querySelector('[data-as="smsg"]');
  const go = async function () {
    const term = String(input.value || '').trim();
    if (term.length < 2) { msg.textContent = T('search_short'); return; }
    msg.textContent = T('search_busy');
    res.innerHTML = '';
    const found = await searchProducts(term);
    if (!body.isConnected) return;
    if (!found.ok) { msg.textContent = T('search_fail'); return; }
    const hits = found.hits;
    if (!hits.length) { msg.textContent = T('search_none'); return; }
    msg.textContent = '';
    res.innerHTML = hits.map(function (it, i) {
      return '<button type="button" class="as-btn" data-hit="' + i + '" style="display:flex;width:100%;box-sizing:border-box;gap:10px;align-items:center;text-align:start;margin-bottom:6px">' +
        (it.img ? '<img src="' + esc(it.img) + '" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:10px;flex:none">' : '') +
        '<span style="flex:1;min-width:0"><b>' + esc(it.name || it.code) + '</b><br><span class="as-hint" dir="ltr">' + esc(it.code) + (it.brand ? ' · ' + esc(it.brand) : '') + '</span></span>' +
        '</button>';
    }).join('');
    res.querySelectorAll('[data-hit]').forEach(function (b) {
      b.addEventListener('click', function () { foodByBarcode(hits[Number(b.getAttribute('data-hit'))].code); });
    });
  };
  body.querySelector('[data-as="sgo"]').addEventListener('click', go);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  if (term0.length >= 2) go();
}

/* ---------- رموز ADAM ---------- */
async function handleAdam(ad) {
  const body = shell(T('title'), '<p class="as-hint">' + esc(T('loading')) + '</p>');
  const a = ad.a;
  try {
    if (a.indexOf('r.') === 0) return await adamRecipe(body, a.slice(2));
    if (a === 'm') return adamMeal(body, ad.q);
    if (a.indexOf('p.') === 0) return await adamProduct(body, a.slice(2));
    if (a.indexOf('x.') === 0) return await adamMachine(body, a.slice(2));
    /* بطاقة الأندية الشريكة: يتحقق منها adam-gympass.js ويسجّل الزيارة */
    if (a.indexOf('g.') === 0 && window.ADAM_GYM) {
      await window.ADAM_GYM.checkIn(a, body);
      body.insertAdjacentHTML('beforeend', againRow());
      wireAgain(body);
      return;
    }
  } catch (e) { /* نعرض أنه غير متاح */ }
  body.innerHTML = '<div class="as-card"><p>' + esc(T('gone')) + '</p></div>' + againRow();
  wireAgain(body);
}

async function adamRecipe(body, rest) {
  const parts = rest.split('.');
  const id = parts[0];
  let serv = Math.max(1, Math.min(10, Math.round(num(parts[1]) || 1)));
  const m = await plusMod();
  const r = m.recipeInfo ? m.recipeInfo(id) : null;
  if (!r) throw new Error('gone');
  const name = lang() === 'en' ? r.en : r.ar;
  const draw = function () {
    body.innerHTML =
      '<div class="as-card">' +
        '<div class="as-kicker">' + esc(T('recipe')) + '</div>' +
        (r.photo ? '<img class="as-img" alt="" src="' + esc(r.photo) + '">' : '') +
        '<h3>' + esc(name) + '</h3>' +
        '<div class="as-hint">' + esc(T('per_serving')) + ' · ' + r0(r.g) + ' ' + esc(T('g')) + '</div>' +
        macroGrid(r.kcal, r.p, r.c, r.f) +
        '<label>' + esc(T('servings')) + '</label><input type="number" inputmode="numeric" min="1" max="10" data-as="serv" value="' + serv + '">' +
        mealSelect() +
        '<div class="as-row"><button type="button" class="as-btn pri" data-as="log">' + esc(T('log')) + '</button><button type="button" class="as-btn" data-as="open">' + esc(T('open_recipe')) + '</button></div>' +
        '<div class="as-msg" data-as="msg"></div>' +
      '</div>' + againRow();
    body.querySelector('[data-as="serv"]').addEventListener('input', function (e) { serv = Math.max(1, Math.min(10, Math.round(num(e.target.value) || 1))); });
    body.querySelector('[data-as="log"]').addEventListener('click', function () {
      const g = Math.max(1, r.g);
      doLog(body, { name: name, grams: g * serv, c100: r.kcal / g * 100, p100: r.p / g * 100, cb100: r.c / g * 100, f100: r.f / g * 100, meal: body.querySelector('[data-as="meal"]').value, src: 'qr' });
    });
    body.querySelector('[data-as="open"]').addEventListener('click', function () { close(); m.openRecipe(id); });
    wireAgain(body);
  };
  draw();
}

function adamMeal(body, q) {
  const name = String(q.get('n') || T('meal_box')).slice(0, 80);
  const g = Math.max(1, num(q.get('g')) || 100);
  const k = num(q.get('k')), p = num(q.get('p')), c = num(q.get('c')), f = num(q.get('f'));
  if (k <= 0) throw new Error('gone');
  body.innerHTML =
    '<div class="as-card">' +
      hero('box') +
      '<div class="as-kicker">' + esc(T('meal_box')) + '</div>' +
      '<h3>' + esc(name) + '</h3>' +
      '<div class="as-hint">' + r0(g) + ' ' + esc(T('g')) + '</div>' +
      macroGrid(k, p, c, f) +
      mealSelect() +
      '<div class="as-row"><button type="button" class="as-btn pri" data-as="log">' + esc(T('log')) + '</button></div>' +
      '<div class="as-msg" data-as="msg"></div>' +
    '</div>' + againRow();
  body.querySelector('[data-as="log"]').addEventListener('click', function () {
    doLog(body, { name: name, grams: g, c100: k / g * 100, p100: p / g * 100, cb100: c / g * 100, f100: f / g * 100, meal: body.querySelector('[data-as="meal"]').value, src: 'qr' });
  });
  wireAgain(body);
}

async function adamProduct(body, id) {
  const h = H();
  const pr = h ? await h.getProduct(id) : null;
  if (!pr) throw new Error('gone');
  const name = lang() === 'en' ? (pr.nameEn || pr.nameAr || '') : (pr.nameAr || pr.nameEn || '');
  const desc = lang() === 'en' ? (pr.descEn || pr.descAr || '') : (pr.descAr || pr.descEn || '');
  const img = safeHttps(pr.imageUrl) || (pr.imageUrl && !/^[a-z]+:/i.test(pr.imageUrl) ? pr.imageUrl : '');
  const url = safeHttps(pr.url);
  const kcal = num(pr.kcal), grams = num(pr.grams);
  body.innerHTML =
    '<div class="as-card">' +
      '<div class="as-kicker">' + esc(T('product')) + (pr.companyName ? ' · ' + esc(pr.companyName) : '') + '</div>' +
      (img ? '<img class="as-img" alt="" src="' + esc(img) + '">' : '') +
      '<h3>' + esc(name) + '</h3>' +
      (pr.price ? '<div class="as-hint">' + esc(num(pr.price)) + (lang() === 'en' ? ' EGP' : ' جنيه') + '</div>' : '') +
      (desc ? '<p class="as-hint">' + esc(desc) + '</p>' : '') +
      (kcal > 0 ? macroGrid(kcal, pr.protein, pr.carbs, pr.fat) + mealSelect() : '') +
      '<div class="as-row">' +
        (kcal > 0 ? '<button type="button" class="as-btn pri" data-as="log">' + esc(T('log')) + '</button>' : '') +
        (url ? '<a class="as-btn" style="text-align:center;text-decoration:none" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(T('buy')) + '</a>' : '') +
      '</div>' +
      '<div class="as-msg" data-as="msg"></div>' +
    '</div>' + againRow();
  const lb = body.querySelector('[data-as="log"]');
  if (lb) lb.addEventListener('click', function () {
    const g = grams > 0 ? grams : 100;
    doLog(body, { name: name, grams: g, c100: kcal / g * 100, p100: num(pr.protein) / g * 100, cb100: num(pr.carbs) / g * 100, f100: num(pr.fat) / g * 100, meal: body.querySelector('[data-as="meal"]').value, src: 'qr' });
  });
  wireAgain(body);
}

async function adamMachine(body, libId) {
  const h = H();
  if (!h) throw new Error('gone');
  const ex = await h.exercise(libId);
  if (!ex) throw new Error('gone');
  if (h.focusFor(libId)) { close(); return; }
  /* مين هنسجّل له؟ العميل نفسه، أو العميل اللي المدرب فاتحه دلوقتي */
  const tgt = (h.target ? h.target() : null) || (h.self() ? { self: true, name: '' } : null);
  const draw = function (note) {
    const mine = !!(tgt && tgt.self);
    const who = (tgt && !tgt.self) ? String(tgt.name || tgt.email || '') : '';
    let logBox = '';
    if (tgt) {
      logBox =
        (who ? '<div class="as-hint">' + esc(T('machine_log_for')) + ' ' + esc(who) + '</div>' : '') +
        '<div class="as-grid2"><div><label>' + esc(T('weight')) + '</label><input type="number" inputmode="decimal" data-as="w"></div>' +
        '<div><label>' + esc(T('reps')) + '</label><input type="number" inputmode="numeric" data-as="r"></div></div>' +
        '<div class="as-row"><button type="button" class="as-btn pri" data-as="set">' + esc(T('log_set')) + '</button></div>' +
        (mine ? '<div class="as-hint">' + esc(T('sets_today')) + ': ' + h.setsToday(libId) + '</div>' : '');
    } else if (h.signedIn && h.signedIn()) {
      logBox = '<div class="as-hint">' + esc(T('machine_pick_client')) + '</div>';
    } else {
      logBox = '<div class="as-hint">' + esc(T('machine_need_login')) + '</div>' +
        '<div class="as-row"><button type="button" class="as-btn" data-as="signin">' + esc(T('signin_btn')) + '</button></div>';
    }
    body.innerHTML =
      '<div class="as-card">' +
        hero('machine') +
        '<div class="as-kicker">' + esc(T('machine')) + '</div>' +
        '<h3>' + esc(ex.name) + '</h3>' +
        '<div class="as-row"><button type="button" class="as-btn" data-as="watch">' + esc(T('watch')) + '</button></div>' +
        logBox +
        '<div class="as-msg ok" data-as="msg">' + esc(note || '') + '</div>' +
      '</div>' + againRow();
    body.querySelector('[data-as="watch"]').addEventListener('click', function () { close(); h.openExercise(libId); });
    const ib = body.querySelector('[data-as="signin"]');
    if (ib) ib.addEventListener('click', function () { close(); if (h.signIn) h.signIn(); });
    const sb = body.querySelector('[data-as="set"]');
    if (sb) sb.addEventListener('click', function () {
      const w = body.querySelector('[data-as="w"]').value;
      const r = body.querySelector('[data-as="r"]').value;
      if (!w && !r) return;
      const done = function (okSet) {
        if (okSet === false) { draw(T('log_failed')); return; }
        draw(who ? T('machine_logged_for') + ' ' + who : T('set_saved'));
      };
      const res = h.logSet(libId, w, r);
      if (res && res.then) res.then(done, function () { draw(T('log_failed')); });
      else done(res);
    });
    wireAgain(body);
  };
  draw('');
}

/* ------------------------------------------------------------ الطباعة */
function payloadUrl(item) {
  if (item.kind === 'r') return SITE + '?adam=r.' + encodeURIComponent(item.id) + (item.serv > 1 ? '.' + item.serv : '');
  if (item.kind === 'p') return SITE + '?adam=p.' + encodeURIComponent(item.id);
  if (item.kind === 'x') return SITE + '?adam=x.' + encodeURIComponent(item.id);
  const q = new URLSearchParams({ adam: 'm', n: item.name || '', k: String(r0(item.k)), p: String(r1(item.p)), c: String(r1(item.c)), f: String(r1(item.f)), g: String(r0(item.g)) });
  return SITE + '?' + q.toString();
}

async function printLabels(items) {
  const list = (items || []).filter(Boolean);
  if (!list.length) return;
  const dir = lang() === 'ar' ? 'rtl' : 'ltr';
  let cells = '';
  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    const svg = await qrSvg(payloadUrl(it));
    const copies = Math.max(1, Math.min(60, Math.round(num(it.copies) || 1)));
    const cell = '<div class="l"><div class="q">' + svg + '</div><div class="t"><div class="b">ADAM</div><div class="n">' + esc(it.name || '') + '</div>' +
      (it.sub ? '<div class="s">' + esc(it.sub) + '</div>' : '') +
      '<div class="h">' + esc(T('label_hint')) + '</div></div></div>';
    for (let c = 0; c < copies; c++) cells += cell;
  }
  const html = '<!doctype html><html lang="' + lang() + '" dir="' + dir + '"><head><meta charset="utf-8"><title>ADAM QR</title><style>' +
    '@page{size:A4;margin:10mm}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:#000}' +
    '.g{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}' +
    '.l{border:1px dashed #999;border-radius:3mm;padding:3mm;display:flex;gap:3mm;align-items:center;break-inside:avoid;page-break-inside:avoid}' +
    '.q{width:28mm;height:28mm;flex:none}.q svg{width:100%;height:100%}' +
    '.t{min-width:0}.b{font-weight:800;font-size:11pt;color:#16a34a;letter-spacing:.5px}.n{font-weight:700;font-size:10pt;line-height:1.25}' +
    '.s{font-size:8pt;margin-top:1mm}.h{font-size:7pt;color:#444;margin-top:1.5mm}' +
    '</style></head><body><div class="g">' + cells + '</div></body></html>';
  let fr = document.getElementById('adam-scan-print');
  if (fr) fr.remove();
  fr = document.createElement('iframe');
  fr.id = 'adam-scan-print';
  fr.setAttribute('aria-hidden', 'true');
  fr.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0;visibility:hidden';
  document.body.appendChild(fr);
  const d = fr.contentWindow.document;
  d.open(); d.write(html); d.close();
  setTimeout(function () {
    try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) {
      const w = window.open('', '_blank');
      if (w) { w.document.write(html); w.document.close(); w.focus(); w.print(); }
    }
  }, 350);
}

/* ------------------------------------------------------------ استوديو المدرب */
let queue = [];
async function openStudio() {
  const body = shell(T('studio'), '');
  let tab = 'recipe';
  let pick = null;
  let recipes = [];
  let exercises = [];
  try { recipes = (await plusMod()).recipeList(); } catch (e) { recipes = []; }
  const h = H();
  const draw = async function () {
    const L = lang();
    let form = '';
    if (tab === 'recipe' || tab === 'machine') {
      form = '<label>' + esc(T('search')) + '</label><input data-as="q" autocomplete="off"><div class="as-list" data-as="list"></div>' +
        (tab === 'recipe' ? '<label>' + esc(T('servings')) + '</label><input type="number" min="1" max="10" value="1" data-as="serv">' : '');
    } else {
      form = '<label>' + esc(T('meal_name')) + '</label><input data-as="n" maxlength="60">' +
        '<div class="as-grid2">' +
          '<div><label>' + esc(T('grams_box')) + '</label><input type="number" data-as="g"></div>' +
          '<div><label>' + esc(T('kcal_box')) + '</label><input type="number" data-as="k"></div>' +
          '<div><label>' + esc(T('p_box')) + '</label><input type="number" data-as="p"></div>' +
          '<div><label>' + esc(T('c_box')) + '</label><input type="number" data-as="c"></div>' +
          '<div><label>' + esc(T('f_box')) + '</label><input type="number" data-as="f"></div>' +
          '<div><label>' + esc(T('copies')) + '</label><input type="number" min="1" max="60" value="6" data-as="copies2"></div>' +
        '</div>';
    }
    body.innerHTML =
      hero(tab === 'machine' ? 'machine' : 'box') +
      '<p class="as-hint">' + esc(T('studio_sub')) + '</p>' +
      '<div class="as-tabs">' +
        ['recipe', 'custom', 'machine'].map(function (k) { return '<button type="button" class="as-tab' + (k === tab ? ' on' : '') + '" data-tab="' + k + '">' + esc(T('tab_' + k)) + '</button>'; }).join('') +
      '</div>' + form +
      (tab !== 'custom' ? '<label>' + esc(T('copies')) + '</label><input type="number" min="1" max="60" value="6" data-as="copies">' : '') +
      '<div data-as="preview"></div>' +
      '<div class="as-row"><button type="button" class="as-btn" data-as="add">' + esc(T('add_print')) + '</button></div>' +
      '<div class="as-card"><b>' + esc(T('queue')) + '</b><div data-as="queue"></div>' +
      '<div class="as-row"><button type="button" class="as-btn pri" data-as="print"' + (queue.length ? '' : ' disabled') + '>' + esc(T('print')) + '</button><button type="button" class="as-btn" data-as="clear">' + esc(T('clear')) + '</button></div></div>';
    body.querySelectorAll('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { tab = b.getAttribute('data-tab'); pick = null; draw(); }); });
    const qEl = body.querySelector('[data-as="queue"]');
    qEl.innerHTML = queue.length ? queue.map(function (it, i) { return '<div class="as-q"><span>' + esc(it.name) + ' × ' + it.copies + '</span><button type="button" class="as-x" data-rm="' + i + '">×</button></div>'; }).join('') : '<p class="as-hint">' + esc(T('none')) + '</p>';
    qEl.querySelectorAll('[data-rm]').forEach(function (b) { b.addEventListener('click', function () { queue.splice(Number(b.getAttribute('data-rm')), 1); draw(); }); });
    body.querySelector('[data-as="clear"]').addEventListener('click', function () { queue = []; draw(); });
    body.querySelector('[data-as="print"]').addEventListener('click', function () { printLabels(queue); });

    const listEl = body.querySelector('[data-as="list"]');
    if (listEl) {
      if (tab === 'machine' && !exercises.length && h) { try { exercises = await h.exerciseList(); } catch (e) { exercises = []; } }
      const src = tab === 'recipe' ? recipes.map(function (r) { return { id: r.id, name: L === 'en' ? r.en : r.ar }; }) : exercises;
      const qIn = body.querySelector('[data-as="q"]');
      const paint = function () {
        const q = String(qIn.value || '').trim().toLowerCase();
        const rows = src.filter(function (x) { return !q || String(x.name).toLowerCase().indexOf(q) >= 0 || String(x.id).toLowerCase().indexOf(q) >= 0; }).slice(0, 60);
        listEl.innerHTML = rows.map(function (x) { return '<button type="button" class="as-li' + (pick && pick.id === x.id ? ' on' : '') + '" data-id="' + esc(x.id) + '">' + esc(x.name) + '</button>'; }).join('');
        listEl.querySelectorAll('[data-id]').forEach(function (b) {
          b.addEventListener('click', function () {
            const id = b.getAttribute('data-id');
            pick = src.filter(function (x) { return x.id === id; })[0] || null;
            paint();
            preview();
          });
        });
      };
      qIn.addEventListener('input', paint);
      paint();
    }
    const current = function () {
      const v = function (k) { const e = body.querySelector('[data-as="' + k + '"]'); return e ? e.value : ''; };
      if (tab === 'custom') {
        const it = { kind: 'm', name: String(v('n')).trim(), g: num(v('g')), k: num(v('k')), p: num(v('p')), c: num(v('c')), f: num(v('f')), copies: num(v('copies2')) || 1 };
        if (!it.name || it.k <= 0 || it.g <= 0) return null;
        it.sub = r0(it.k) + ' ' + T('kcal') + ' · ' + r1(it.p) + ' ' + T('g') + ' ' + T('p');
        return it;
      }
      if (!pick) return null;
      if (tab === 'recipe') {
        const serv = Math.max(1, Math.min(10, Math.round(num(v('serv')) || 1)));
        return { kind: 'r', id: pick.id, serv: serv, name: pick.name + (serv > 1 ? ' × ' + serv : ''), copies: num(v('copies')) || 1 };
      }
      return { kind: 'x', id: pick.id, name: pick.name, copies: num(v('copies')) || 1 };
    };
    const preview = async function () {
      const it = current();
      const pv = body.querySelector('[data-as="preview"]');
      if (!it) { pv.innerHTML = ''; return; }
      pv.innerHTML = '<div class="as-qr">' + await qrSvg(payloadUrl(it)) + '</div>';
    };
    body.querySelectorAll('input').forEach(function (inp) { if (inp.getAttribute('data-as') !== 'q') inp.addEventListener('change', preview); });
    body.querySelector('[data-as="add"]').addEventListener('click', function () {
      const it = current();
      if (!it) return;
      queue.push(it);
      draw();
    });
  };
  draw();
}

/* ------------------------------------------------------------ أزرار الدخول */
function decorate() {
  const head = document.querySelector('#food-picker .picker-head');
  if (head && !head.querySelector('.as-inline-scan')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'as-inline-scan';
    b.innerHTML = ICON_SCAN;
    head.insertBefore(b, document.getElementById('picker-close'));
    b.addEventListener('click', function () { const h = H(); open({ meal: h && h.pickerMeal ? h.pickerMeal() : '' }); });
  }
  const pb = document.querySelector('#food-picker .as-inline-scan');
  if (pb) { pb.title = T('scan_btn'); pb.setAttribute('aria-label', T('scan_btn')); }

  const search = document.querySelector('#adam-v2 .av2-search');
  if (search && !search.querySelector('.as-home-scan')) {
    const s = document.createElement('span');
    s.className = 'as-home-scan';
    s.setAttribute('role', 'button');
    s.setAttribute('data-adam-scan', '1');
    s.innerHTML = ICON_SCAN;
    search.appendChild(s);
  }
  const hs = document.querySelector('#adam-v2 .as-home-scan');
  if (hs) { hs.setAttribute('aria-label', T('scan_btn')); hs.title = T('scan_btn'); }

  const food = document.getElementById('food-screen');
  if (food && !document.getElementById('as-studio-btn')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'as-studio-btn';
    b.className = 'secondary';
    b.style.margin = '0 0 10px';
    b.addEventListener('click', openStudio);
    const h2 = food.querySelector('h2');
    if (h2 && h2.nextSibling) food.insertBefore(b, h2.nextSibling); else food.appendChild(b);
  }
  const sb = document.getElementById('as-studio-btn');
  if (sb) sb.textContent = T('studio');
}

/* مسح من زر داخل زر البحث في الرئيسية: نلتقطه قبل فتح البحث */
window.addEventListener('click', function (e) {
  const t = e.target && e.target.closest ? e.target.closest('[data-adam-scan]') : null;
  if (!t) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  open({});
}, true);

/* ------------------------------------------------------------ رمز جاء من كاميرا الهاتف */
function takePendingFromUrl() {
  try {
    const u = new URL(location.href);
    if (!u.searchParams.get('adam')) return;
    sessionStorage.setItem(PENDING_KEY, u.href);
    u.searchParams.delete('adam');
    ['n', 'k', 'p', 'c', 'f', 'g'].forEach(function (k) { u.searchParams.delete(k); });
    history.replaceState(history.state, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + u.hash);
  } catch (e) { /* تجاهل */ }
}

function pendingCode() {
  try { return sessionStorage.getItem(PENDING_KEY) || ''; } catch (e) { return ''; }
}
function clearPending() {
  try { sessionStorage.removeItem(PENDING_KEY); } catch (e) { /* تجاهل */ }
}

/* شاشة بسيطة بتقول للعميل إيه اللي بيحصل بدل ما يفضل مستني على الفاضي */
function pendingSheet(title, sub, opts) {
  const body = shell(T('pend_title'), '');
  const o = opts || {};
  body.innerHTML = '<div class="as-card">' +
      '<div class="as-kicker">ADAM</div>' +
      '<h3>' + esc(title) + '</h3>' +
      '<p class="as-hint">' + esc(sub) + '</p>' +
      '<div class="as-row">' +
        (o.signin ? '<button type="button" class="as-btn pri" data-as="signin">' + esc(T('signin_btn')) + '</button>' : '') +
        (o.retry ? '<button type="button" class="as-btn pri" data-as="retry">' + esc(T('retry_btn')) + '</button>' : '') +
      '</div>' +
    '</div>';
  const ib = body.querySelector('[data-as="signin"]');
  if (ib) ib.addEventListener('click', function () { const h = H(); close(); if (h && h.signIn) h.signIn(); });
  const rb = body.querySelector('[data-as="retry"]');
  if (rb) rb.addEventListener('click', function () { const c = pendingCode(); if (c) { close(); openPending(c); } });
  return body;
}

function openPending(code) {
  clearPending();
  setTimeout(function () { handle(code); }, 600);
}

function watchPending() {
  if (!pendingCode()) return;
  let tries = 0;
  let shown = '';
  const iv = setInterval(function () {
    const code = pendingCode();
    if (!code) { clearInterval(iv); return; }
    tries++;
    const h = H();
    const ready = h && (h.self() || h.isCoach() || (h.target && h.target()));
    if (ready) { clearInterval(iv); openPending(code); return; }
    const signed = !!(h && h.signedIn && h.signedIn());
    if (tries > 400) {
      clearInterval(iv);
      if (shown !== 'fail') { shown = 'fail'; pendingSheet(T('pend_fail_t'), T('pend_fail_s'), { retry: true }); }
      return;
    }
    if (!signed && tries >= 3 && shown !== 'signin') {
      shown = 'signin';
      pendingSheet(T('pend_signin_t'), T('pend_signin_s'), { signin: true });
      return;
    }
    if (signed && tries >= 3 && shown !== 'wait') {
      shown = 'wait';
      pendingSheet(T('pend_wait_t'), T('pend_wait_s'), {});
      return;
    }
    if (tries === 1 && shown !== 'opening') {
      shown = 'opening';
      pendingSheet(T('pend_opening'), '', {});
    }
  }, 1500);
}

function init() {
  takePendingFromUrl();
  watchPending();
  decorate();
  let t = 0;
  new MutationObserver(function () {
    if (t) return;
    t = setTimeout(function () { t = 0; decorate(); }, 300);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['lang'] });
  new MutationObserver(function () { decorate(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}

/* ============ محرر القيم الغذائية لمنتجات المتجر (المدرب والشركات) ============ */
function nutCss() {
  if (document.getElementById('adam-nut-css')) return;
  const st = document.createElement('style');
  st.id = 'adam-nut-css';
  st.textContent = [
    '.asn{border:1px solid var(--line,rgba(127,127,127,.25));border-radius:14px;padding:12px;margin-top:8px}',
    '.asn h4{margin:0 0 4px;font-size:15px}',
    '.asn p{margin:0 0 8px;font-size:12.5px;opacity:.75}',
    '.asn-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}',
    '.asn label{display:flex;flex-direction:column;gap:4px;font-size:12.5px}',
    '.asn input{padding:8px 10px;border-radius:10px;border:1px solid var(--line,rgba(127,127,127,.3));background:transparent;color:inherit;font:inherit}',
    '.asn-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
    '.asn-row button{padding:8px 14px;border-radius:999px;border:1px solid var(--line,rgba(127,127,127,.3));background:transparent;color:inherit;font:inherit;cursor:pointer}',
    '.asn-row button.pri{background:var(--brand,#22c55e);border-color:var(--brand,#22c55e);color:#04130a;font-weight:600}',
    '.asn-msg{min-height:1.2em;margin-top:6px;font-size:13px}'
  ].join('\n');
  document.head.appendChild(st);
}
function nutritionSummary(p) {
  const k = num(p && p.kcal), g = num(p && p.grams);
  if (!(k > 0) || !(g > 0)) return '';
  return r0(k) + ' ' + T('nut_short') + ' / ' + r0(g) + ' ' + T('g');
}
/* host: عنصر فارغ، cur: المنتج الحالي، save(values) يحفظ في قاعدة البيانات ويرجع Promise */
function nutritionEditor(host, cur, save, onDone) {
  nutCss();
  cur = cur || {};
  const v = function (k) { const n = num(cur[k]); return n > 0 ? String(n) : ''; };
  const fld = function (k, lbl) { return '<label><span>' + esc(T(lbl)) + '</span><input type="number" min="0" step="any" inputmode="decimal" data-asn="' + k + '" value="' + esc(v(k)) + '"></label>'; };
  host.innerHTML = '<div class="asn" dir="' + (lang() === 'en' ? 'ltr' : 'rtl') + '">' +
    '<h4>' + esc(T('nut_h')) + '</h4><p>' + esc(T('nut_hint')) + '</p>' +
    '<div class="asn-grid">' + fld('grams', 'nut_g') + fld('kcal', 'nut_kcal') + fld('protein', 'nut_p') + fld('carbs', 'nut_c') + fld('fat', 'nut_f') + '</div>' +
    '<div class="asn-row"><button type="button" class="pri" data-asn-act="save">' + esc(T('nut_save')) + '</button>' +
    '<button type="button" data-asn-act="clear">' + esc(T('nut_clear')) + '</button>' +
    '<button type="button" data-asn-act="close">' + esc(T('nut_cancel')) + '</button></div>' +
    '<div class="asn-msg" aria-live="polite"></div></div>';
  const msg = host.querySelector('.asn-msg');
  const val = function (k) { return num(host.querySelector('[data-asn="' + k + '"]').value); };
  let busy = false;
  const run = async function (values, okKey) {
    if (busy) return; busy = true; msg.textContent = T('nut_saving');
    try { await save(values); Object.assign(cur, values); msg.textContent = T(okKey); if (onDone) onDone(values); }
    catch (e) { msg.textContent = T('nut_failed'); }
    busy = false;
  };
  host.querySelector('[data-asn-act="save"]').addEventListener('click', function () {
    const g = val('grams'), k = val('kcal'), p = val('protein'), c = val('carbs'), f = val('fat');
    if (!(g > 0) || !(k > 0)) { msg.textContent = T('nut_need'); return; }
    if (p < 0 || c < 0 || f < 0) { msg.textContent = T('nut_need'); return; }
    if (p + c + f > g * 1.02) { msg.textContent = T('nut_sum'); return; }
    if (k > g * 9.5) { msg.textContent = T('nut_high'); return; }
    const rd = function (n) { return Math.round(Math.min(n, 10000) * 10) / 10; };
    run({ grams: rd(g), kcal: rd(k), protein: rd(p), carbs: rd(c), fat: rd(f) }, 'nut_saved');
  });
  host.querySelector('[data-asn-act="clear"]').addEventListener('click', function () {
    run({ grams: 0, kcal: 0, protein: 0, carbs: 0, fat: 0 }, 'nut_cleared');
  });
  host.querySelector('[data-asn-act="close"]').addEventListener('click', function () { host.innerHTML = ''; });
}

window.ADAM_SCAN = { open: open, handle: handle, openStudio: openStudio, printLabels: printLabels, close: close, nutritionEditor: nutritionEditor, nutritionSummary: nutritionSummary, lookup: lookupBarcode, search: searchProducts, gtin: gtinForms };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
