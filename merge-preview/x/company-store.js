/*
 * لوحة الشركة (جيم / نادٍ / متجر) بعد موافقة المدير.
 *
 * المدير عند الموافقة على طلب company_* ينشئ companies/{email} (active: true).
 * لو الحساب المسجَّل له مستند شركة مفعّل، تظهر له هذه اللوحة فوق التطبيق:
 *  - رابط متجره الإلكتروني (storeUrl)
 *  - منتجاته في companyProducts: يضيفها ويخفيها ويحذفها بنفسه
 * المنتجات تظهر للعملاء في متجر ADAM كرابط إلى متجر الشركة نفسها،
 * والدفع لا يتم داخل ADAM.
 *
 *  - نبذة وهاتف وواتساب (companies/{email}: about, phone, whatsapp)
 *  - الفروع companyBranches، صور المكان companyPhotos (مضغوطة داخل Firestore، حتى 8 لكل فرع)،
 *    الاشتراكات companyPlans (جيم ونادٍ)، الخدمات companyServices
 *  الأسعار عليها class="cs-price" فتختفي في تطبيق الآيفون (adam-ios-app.css).
 *
 * يعتمد على صلاحيات companies و companyProducts وcompanyBranches/Photos/Plans/Services
 * في قواعد Firestore (المسودة: company-dashboard-plan.md). قبل نشرها تظهر رسالة «لم تُفعَّل بعد».
 * التصميم يعيد استخدام تنسيق شاشة اختيار نوع الحساب (account-type.css).
 */
import { getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, where } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

export const COMPANY_PRODUCT_CATEGORIES = ['supplements', 'equipment', 'clothing', 'membership', 'other'];

const TX = {
  ar: {
    kicker: 'لوحة الشركة',
    sub: 'أضف منتجاتك أو اشتراكاتك لتظهر للعملاء في متجر ADAM، ويُكمل العميل الشراء من متجرك.',
    store_h: 'رابط متجرك الإلكتروني',
    store_ph: 'https://',
    save_link: 'حفظ الرابط',
    products_h: 'منتجاتك',
    none: 'لم تُضف منتجات بعد.',
    add_h: 'إضافة منتج',
    f_name: 'اسم المنتج',
    f_price: 'السعر بالجنيه',
    f_cat: 'التصنيف',
    f_url: 'رابط المنتج في متجرك',
    f_img: 'رابط صورة المنتج (اختياري)',
    f_desc: 'وصف قصير (اختياري)',
    cat_supplements: 'مكملات', cat_equipment: 'أدوات رياضية', cat_clothing: 'ملابس رياضية', cat_membership: 'اشتراك أو حصص', cat_other: 'أخرى',
    add: 'إضافة', saving: 'جارٍ الحفظ…',
    shown: 'ظاهر للعملاء', hidden_lbl: 'مخفي', hide: 'إخفاء', show: 'إظهار', del: 'حذف', qr: 'رمز QR للطباعة', nut: 'القيم الغذائية',
    del_confirm: 'اضغط «حذف» مرة أخرى للتأكيد',
    need: 'أكمل الاسم والسعر والرابط',
    bad_url: 'الرابط يجب أن يبدأ بـ https://',
    saved: 'تم الحفظ',
    failed: 'تعذّر الحفظ، حاول مرة أخرى.',
    minimize: 'تصفح الموقع',
    open_panel: 'لوحة الشركة',
    logout: 'تسجيل الخروج',
    egp: 'جنيه',
    lang: 'EN',
    k_gym: 'لوحة الجيم', k_club: 'لوحة النادي الرياضي', k_store: 'لوحة المتجر',
    sub_place: 'أضف صور مكانك وفروعك ومواعيدها، واشتراكاتك وأسعارها، والخدمات التي تقدمها.',
    sub_store: 'أضف صور متجرك وفروعه ومواعيدها، ومنتجاتك، والخدمات والعروض التي تقدمها.',
    info_h: 'عن المكان', i_about: 'نبذة قصيرة', i_phone: 'رقم الهاتف', i_whatsapp: 'رقم واتساب', save_info: 'حفظ',
    photos_h: 'صور المكان', photos_store_h: 'صور المتجر', ph_add: 'أضف صورة', ph_branch: 'الفرع', ph_all: 'كل الفروع', ph_caption: 'وصف الصورة (اختياري)',
    ph_none: 'لم تُضف صورًا بعد.', ph_full: 'وصلت إلى 8 صور لهذا الفرع، احذف صورة أولًا.', ph_bad: 'تعذّرت قراءة الصورة، جرّب صورة أخرى.', ph_preparing: 'جارٍ تجهيز الصورة…', ph_hint: 'حتى 8 صور لكل فرع.',
    br_h: 'الفروع', br_none: 'لم تُضف فروعًا بعد.', br_add_h: 'إضافة فرع', b_name: 'اسم الفرع', b_address: 'العنوان', b_area: 'المنطقة أو المدينة', b_hours: 'مواعيد العمل', b_hours_ph: 'مثلًا: السبت إلى الخميس 6 ص – 12 منتصف الليل', b_phone: 'هاتف الفرع (اختياري)', b_map: 'رابط الموقع على الخريطة (اختياري)', b_points: 'نقاط الزيارة الواحدة لعملاء ADAM (اختياري)', b_status: 'الحالة', st_open: 'مفتوح', st_soon: 'قريبًا', st_closed: 'مغلق مؤقتًا', br_add: 'أضف الفرع', need_branch: 'اكتب اسم الفرع', pts: 'نقطة',
    pl_h: 'الاشتراكات والأسعار', pl_none: 'لم تُضف اشتراكات بعد.', pl_add_h: 'إضافة اشتراك', p_name: 'اسم الاشتراك', p_price: 'السعر بالجنيه', p_months: 'المدة بالأشهر (اختياري)', p_perks: 'ما يشمله (اختياري)', p_branch: 'الفرع', pl_add: 'أضف الاشتراك', need_plan: 'اكتب اسم الاشتراك وسعره', months: 'شهر',
    sv_h: 'الخدمات', sv_store_h: 'الخدمات والعروض', sv_none: 'لم تُضف خدمات بعد.', sv_add_h: 'إضافة خدمة', s_name: 'اسم الخدمة', s_desc: 'وصف قصير (اختياري)', s_price: 'السعر بالجنيه (اختياري)', s_branch: 'الفرع', sv_add: 'أضف الخدمة', need_service: 'اكتب اسم الخدمة',
    ios_prices: 'تُعدَّل الأسعار من الموقع، ولا تظهر في تطبيق الآيفون.',
    not_active: 'الفروع والصور والاشتراكات والخدمات لم تُفعَّل بعد على الخادم، وستعمل بعد تفعيلها من الإدارة.'
  },
  en: {
    kicker: 'Company panel',
    sub: 'Add your products or memberships so clients see them in the ADAM store and buy from your own store.',
    store_h: 'Your online store link',
    store_ph: 'https://',
    save_link: 'Save link',
    products_h: 'Your products',
    none: 'No products yet.',
    add_h: 'Add a product',
    f_name: 'Product name',
    f_price: 'Price (EGP)',
    f_cat: 'Category',
    f_url: 'Product link in your store',
    f_img: 'Product image link (optional)',
    f_desc: 'Short description (optional)',
    cat_supplements: 'Supplements', cat_equipment: 'Equipment', cat_clothing: 'Sportswear', cat_membership: 'Membership or classes', cat_other: 'Other',
    add: 'Add', saving: 'Saving…',
    shown: 'Visible to clients', hidden_lbl: 'Hidden', hide: 'Hide', show: 'Show', del: 'Delete', qr: 'Print QR code', nut: 'Nutrition facts',
    del_confirm: 'Press "Delete" again to confirm',
    need: 'Fill in the name, price and link',
    bad_url: 'The link must start with https://',
    saved: 'Saved',
    failed: 'Could not save, please try again.',
    minimize: 'Browse the site',
    open_panel: 'Company panel',
    logout: 'Log out',
    egp: 'EGP',
    lang: 'العربية',
    k_gym: 'Gym dashboard', k_club: 'Sports club dashboard', k_store: 'Store dashboard',
    sub_place: 'Add photos of your place, your branches and their hours, your memberships and prices, and the services you offer.',
    sub_store: 'Add photos of your store, its branches and their hours, your products, and the services and offers you have.',
    info_h: 'About the place', i_about: 'Short description', i_phone: 'Phone number', i_whatsapp: 'WhatsApp number', save_info: 'Save',
    photos_h: 'Photos of the place', photos_store_h: 'Store photos', ph_add: 'Add a photo', ph_branch: 'Branch', ph_all: 'All branches', ph_caption: 'Photo caption (optional)',
    ph_none: 'No photos yet.', ph_full: 'This branch has 8 photos. Delete one first.', ph_bad: 'Could not read this photo. Try another one.', ph_preparing: 'Preparing the photo…', ph_hint: 'Up to 8 photos per branch.',
    br_h: 'Branches', br_none: 'No branches yet.', br_add_h: 'Add a branch', b_name: 'Branch name', b_address: 'Address', b_area: 'Area or city', b_hours: 'Opening hours', b_hours_ph: 'e.g. Sat to Thu 6 AM – midnight', b_phone: 'Branch phone (optional)', b_map: 'Map link (optional)', b_points: 'Points per visit for ADAM clients (optional)', b_status: 'Status', st_open: 'Open', st_soon: 'Coming soon', st_closed: 'Temporarily closed', br_add: 'Add branch', need_branch: 'Enter the branch name', pts: 'points',
    pl_h: 'Memberships and prices', pl_none: 'No memberships yet.', pl_add_h: 'Add a membership', p_name: 'Membership name', p_price: 'Price (EGP)', p_months: 'Length in months (optional)', p_perks: 'What it includes (optional)', p_branch: 'Branch', pl_add: 'Add membership', need_plan: 'Enter the membership name and price', months: 'months',
    sv_h: 'Services', sv_store_h: 'Services and offers', sv_none: 'No services yet.', sv_add_h: 'Add a service', s_name: 'Service name', s_desc: 'Short description (optional)', s_price: 'Price in EGP (optional)', s_branch: 'Branch', sv_add: 'Add service', need_service: 'Enter the service name',
    ios_prices: 'Prices are edited on the website and are not shown in the iPhone app.',
    not_active: 'Branches, photos, memberships and services are not switched on on the server yet. They will work once the admin turns them on.'
  }
};

function lang() {
  const l = document.documentElement.lang || localStorage.getItem('adam-lang') || 'en';
  return l === 'en' ? 'en' : 'ar';
}
function T(key) { return (TX[lang()] && TX[lang()][key]) || TX.ar[key] || key; }
export function companyCategoryName(key, l) {
  const L = l === 'en' ? 'en' : 'ar';
  return TX[L]['cat_' + key] || TX.ar['cat_' + key] || '';
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
export function safeHttps(u) {
  const s = String(u || '').trim();
  if (!/^https:\/\/[^\s"'<>]+$/i.test(s)) return '';
  try { return new URL(s).protocol === 'https:' ? s : ''; } catch (e) { return ''; }
}

const st = { company: null, products: [], branches: [], photos: [], plans: [], services: [], form: {}, msg: '', linkMsg: '', secMsg: {}, busy: false, confirmDel: '', min: false, nutOpen: '', notActive: false };
const KIND_ICON = { gym: 'training', club: 'trophy', store: 'store' };
const PLACE_COLLS = ['companyBranches', 'companyPhotos', 'companyPlans', 'companyServices'];
const MAX_PHOTOS = 8;
function kind() { const k = st.company && st.company.kind; return k === 'gym' || k === 'club' ? k : 'store'; }
let me = '';
let root = null;
let fab = null;

function db() { return getFirestore(getApp()); }

function readForm() {
  if (!root) return;
  root.querySelectorAll('[data-cs-field]').forEach(function (el) { st.form[el.getAttribute('data-cs-field')] = el.value; });
}

function field(id, label, type, extra) {
  const v = esc(st.form[id] || '');
  if (type === 'textarea') return '<label class="at-field" for="cs-' + id + '"><span>' + esc(label) + '</span><textarea class="at-input" id="cs-' + id + '" data-cs-field="' + id + '" rows="2" maxlength="300">' + v + '</textarea></label>';
  return '<label class="at-field" for="cs-' + id + '"><span>' + esc(label) + '</span><input class="at-input" id="cs-' + id + '" data-cs-field="' + id + '" type="' + type + '" value="' + v + '"' + (extra || '') + '></label>';
}

function productRow(p) {
  const on = p.active !== false;
  return '<div class="cs-item">' +
    '<div class="cs-item-text"><b>' + esc(p.nameAr) + '</b><small>' + esc(companyCategoryName(p.category, lang())) + '<span class="cs-price"> · ' + esc(Number(p.price) || 0) + ' ' + esc(T('egp')) + '</span> · ' + esc(on ? T('shown') : T('hidden_lbl')) + nutText(p) + '</small></div>' +
    '<div class="cs-item-acts">' +
      '<button type="button" class="ci-opt" data-cs-act="toggle" data-id="' + esc(p.id) + '">' + esc(on ? T('hide') : T('show')) + '</button>' +
      '<button type="button" class="ci-opt" data-cs-act="qr" data-id="' + esc(p.id) + '">' + esc(T('qr')) + '</button>' +
      '<button type="button" class="ci-opt" data-cs-act="nut" data-id="' + esc(p.id) + '">' + esc(T('nut')) + '</button>' +
      '<button type="button" class="ci-opt cs-del" data-cs-act="del" data-id="' + esc(p.id) + '">' + esc(T('del')) + '</button>' +
    '</div>' +
    (st.nutOpen === p.id ? '<div class="cs-nut" data-cs-nut="' + esc(p.id) + '"></div>' : '') +
    '</div>';
}

function nutText(p) {
  const s = window.ADAM_SCAN && window.ADAM_SCAN.nutritionSummary ? window.ADAM_SCAN.nutritionSummary(p) : '';
  return s ? ' · ' + esc(s) : '';
}

function mountNut() {
  if (!root || !st.nutOpen) return;
  const host = root.querySelector('[data-cs-nut]');
  const p = st.products.filter(function (x) { return x.id === st.nutOpen; })[0];
  if (!host || !p || !(window.ADAM_SCAN && window.ADAM_SCAN.nutritionEditor)) return;
  window.ADAM_SCAN.nutritionEditor(host, p, function (vals) {
    return updateDoc(doc(db(), 'companyProducts', p.id), Object.assign({}, vals, { updatedAt: new Date().toISOString() }));
  }, function () {
    const small = host.parentNode && host.parentNode.querySelector('.cs-item-text small');
    if (small) small.innerHTML = esc(companyCategoryName(p.category, lang())) + ' · ' + esc(Number(p.price) || 0) + ' ' + esc(T('egp')) + ' · ' + esc(p.active !== false ? T('shown') : T('hidden_lbl')) + nutText(p);
  });
}

function h2(icon, text) {
  return '<h2 class="ci-h2 cs-h2"><img class="cs-h2-ico" src="adam-icons/' + icon + '.webp" alt="" aria-hidden="true">' + esc(text) + '</h2>';
}
function secMsg(key) { const m = st.secMsg[key]; return m ? '<p class="at-msg' + (m === T('saved') ? ' cs-ok' : '') + '" aria-live="polite">' + esc(m) + '</p>' : ''; }
/* رسالة قسم واحد فقط في كل مرة حتى لا تبقى «تم الحفظ» تحت قسم آخر */
function setMsg(key, text) { st.secMsg = {}; st.secMsg[key] = text; }
function monthsLabel(n) {
  if (lang() === 'en') return n + (n === 1 ? ' month' : ' months');
  if (n === 1) return 'شهر واحد';
  if (n === 2) return 'شهران';
  if (n <= 10) return n + ' أشهر';
  return n + ' شهرًا';
}
function branchName(id) {
  if (!id) return T('ph_all');
  const b = st.branches.filter(function (x) { return x.id === id; })[0];
  return b ? b.name : T('ph_all');
}
function branchSelect(key, label) {
  const cur = st.form[key] || '';
  const opts = ['<option value="">' + esc(T('ph_all')) + '</option>'].concat(st.branches.map(function (b) {
    return '<option value="' + esc(b.id) + '"' + (cur === b.id ? ' selected' : '') + '>' + esc(b.name) + '</option>';
  })).join('');
  return '<label class="at-field" for="cs-' + key + '"><span>' + esc(label) + '</span><select class="at-input" id="cs-' + key + '" data-cs-field="' + key + '">' + opts + '</select></label>';
}
function rowActs(coll, id, toggle) {
  const delOn = st.confirmDel === coll + ':' + id;
  return '<div class="cs-item-acts">' + (toggle || '') +
    '<button type="button" class="ci-opt cs-del" data-cs-act="delx" data-coll="' + coll + '" data-id="' + esc(id) + '">' + esc(delOn ? T('del_confirm') : T('del')) + '</button></div>';
}
function statusLabel(v) { return T(v === 'soon' ? 'st_soon' : v === 'closed' ? 'st_closed' : 'st_open'); }

function infoSection(c) {
  ['about', 'phone', 'whatsapp'].forEach(function (k) { if (!(('i_' + k) in st.form)) st.form['i_' + k] = c[k] || ''; });
  return h2('profile', T('info_h')) +
    '<div class="at-fields">' +
      field('i_about', T('i_about'), 'textarea') +
      field('i_phone', T('i_phone'), 'tel', ' dir="ltr" inputmode="tel" maxlength="20"') +
      field('i_whatsapp', T('i_whatsapp'), 'tel', ' dir="ltr" inputmode="tel" maxlength="20"') +
    '</div>' +
    '<button type="button" class="ci-opt cs-save-link" data-cs-act="saveinfo">' + esc(T('save_info')) + '</button>' + secMsg('info');
}

function photosSection() {
  const list = st.photos.length ? '<div class="cs-photos">' + st.photos.map(function (ph) {
    const delOn = st.confirmDel === 'companyPhotos:' + ph.id;
    return '<figure class="cs-photo"><img src="' + esc(ph.data) + '" alt="' + esc(ph.caption || '') + '" loading="lazy">' +
      '<figcaption>' + esc(ph.caption || branchName(ph.branchId)) + '</figcaption>' +
      '<button type="button" class="cs-photo-del" data-cs-act="delx" data-coll="companyPhotos" data-id="' + esc(ph.id) + '">' + esc(delOn ? T('del_confirm') : T('del')) + '</button></figure>';
  }).join('') + '</div>' : '<p class="at-sub">' + esc(T('ph_none')) + '</p>';
  return h2('mylib', kind() === 'store' ? T('photos_store_h') : T('photos_h')) + list +
    '<div class="at-fields">' + (st.branches.length ? branchSelect('ph_branch', T('ph_branch')) : '') + field('ph_caption', T('ph_caption'), 'text', ' maxlength="80"') + '</div>' +
    '<input type="file" accept="image/*" class="cs-file" data-cs-file="1" hidden>' +
    '<button type="button" class="ci-opt cs-save-link" data-cs-act="pickphoto">' + esc(T('ph_add')) + '</button>' +
    '<p class="at-hint">' + esc(T('ph_hint')) + '</p>' + secMsg('photo');
}

function branchesSection() {
  const placeKind = kind() !== 'store';
  const list = st.branches.length ? '<div class="cs-list">' + st.branches.map(function (b) {
    const meta = [b.area, b.hours, statusLabel(b.status)].concat(placeKind && b.visitPoints ? [b.visitPoints + ' ' + T('pts')] : []).filter(Boolean).join(' · ');
    return '<div class="cs-item"><div class="cs-item-text"><b>' + esc(b.name) + '</b><small>' + esc(b.address || '') + '</small><small>' + esc(meta) + '</small></div>' +
      rowActs('companyBranches', b.id, '<button type="button" class="ci-opt" data-cs-act="bstatus" data-id="' + esc(b.id) + '">' + esc(T('b_status')) + ': ' + esc(statusLabel(b.status)) + '</button>') + '</div>';
  }).join('') + '</div>' : '<p class="at-sub">' + esc(T('br_none')) + '</p>';
  const statusSel = '<label class="at-field" for="cs-b_status"><span>' + esc(T('b_status')) + '</span><select class="at-input" id="cs-b_status" data-cs-field="b_status">' +
    ['open', 'soon', 'closed'].map(function (v) { return '<option value="' + v + '"' + ((st.form.b_status || 'open') === v ? ' selected' : '') + '>' + esc(statusLabel(v)) + '</option>'; }).join('') + '</select></label>';
  return h2('walk', T('br_h')) + list +
    '<h3 class="cs-h3">' + esc(T('br_add_h')) + '</h3>' +
    '<div class="at-fields">' +
      field('b_name', T('b_name'), 'text', ' maxlength="80"') +
      field('b_address', T('b_address'), 'text', ' maxlength="160"') +
      field('b_area', T('b_area'), 'text', ' maxlength="60"') +
      field('b_hours', T('b_hours'), 'text', ' maxlength="120" placeholder="' + esc(T('b_hours_ph')) + '"') +
      field('b_phone', T('b_phone'), 'tel', ' dir="ltr" inputmode="tel" maxlength="20"') +
      field('b_map', T('b_map'), 'url', ' dir="ltr" inputmode="url" maxlength="300" placeholder="https://"') +
      (placeKind ? field('b_points', T('b_points'), 'number', ' min="0" max="500" inputmode="numeric"') : '') +
      statusSel +
    '</div>' +
    '<button type="button" class="ci-opt cs-save-link" data-cs-act="addbranch">' + esc(T('br_add')) + '</button>' + secMsg('branch');
}

function plansSection() {
  const list = st.plans.length ? '<div class="cs-list">' + st.plans.map(function (p) {
    const on = p.active !== false;
    const meta = [p.months ? monthsLabel(p.months) : '', branchName(p.branchId), on ? T('shown') : T('hidden_lbl')].filter(Boolean).join(' · ');
    return '<div class="cs-item"><div class="cs-item-text"><b>' + esc(p.name) + '<span class="cs-price"> · ' + esc(Number(p.price) || 0) + ' ' + esc(T('egp')) + '</span></b><small>' + esc(meta) + '</small>' + (p.perks ? '<small>' + esc(p.perks) + '</small>' : '') + '</div>' +
      rowActs('companyPlans', p.id, '<button type="button" class="ci-opt" data-cs-act="togglex" data-coll="companyPlans" data-id="' + esc(p.id) + '">' + esc(on ? T('hide') : T('show')) + '</button>') + '</div>';
  }).join('') + '</div>' : '<p class="at-sub">' + esc(T('pl_none')) + '</p>';
  return h2('card', T('pl_h')) + list +
    '<p class="at-hint cs-ios-note">' + esc(T('ios_prices')) + '</p>' +
    '<div class="cs-price-form"><h3 class="cs-h3">' + esc(T('pl_add_h')) + '</h3>' +
    '<div class="at-fields">' +
      field('p_name', T('p_name'), 'text', ' maxlength="80"') +
      field('p_price', T('p_price'), 'number', ' min="0" inputmode="decimal"') +
      field('p_months', T('p_months'), 'number', ' min="0" max="36" inputmode="numeric"') +
      field('p_perks', T('p_perks'), 'text', ' maxlength="160"') +
      (st.branches.length ? branchSelect('p_branch', T('p_branch')) : '') +
    '</div>' +
    '<button type="button" class="ci-opt cs-save-link" data-cs-act="addplan">' + esc(T('pl_add')) + '</button></div>' + secMsg('plan');
}

function servicesSection() {
  const list = st.services.length ? '<div class="cs-chips">' + st.services.map(function (v) {
    const delOn = st.confirmDel === 'companyServices:' + v.id;
    return '<span class="cs-chip"><b>' + esc(v.name) + '</b>' + (Number(v.price) > 0 ? '<span class="cs-price"> · ' + esc(Number(v.price)) + ' ' + esc(T('egp')) + '</span>' : '') +
      (v.desc ? '<small>' + esc(v.desc) + '</small>' : '') +
      '<button type="button" class="cs-chip-del" data-cs-act="delx" data-coll="companyServices" data-id="' + esc(v.id) + '" aria-label="' + esc(T('del')) + '">' + (delOn ? esc(T('del_confirm')) : '×') + '</button></span>';
  }).join('') + '</div>' : '<p class="at-sub">' + esc(T('sv_none')) + '</p>';
  return h2('target', kind() === 'store' ? T('sv_store_h') : T('sv_h')) + list +
    '<h3 class="cs-h3">' + esc(T('sv_add_h')) + '</h3>' +
    '<div class="at-fields">' +
      field('s_name', T('s_name'), 'text', ' maxlength="60"') +
      field('s_desc', T('s_desc'), 'text', ' maxlength="140"') +
      '<div class="cs-price">' + field('s_price', T('s_price'), 'number', ' min="0" inputmode="decimal"') + '</div>' +
      (st.branches.length ? branchSelect('s_branch', T('s_branch')) : '') +
    '</div>' +
    '<button type="button" class="ci-opt cs-save-link" data-cs-act="addservice">' + esc(T('sv_add')) + '</button>' + secMsg('service');
}

function productsSection(cats) {
  return h2('store', T('products_h')) +
    '<div class="cs-list">' + (st.products.length ? st.products.map(productRow).join('') : '<p class="at-sub">' + esc(T('none')) + '</p>') + '</div>' +
    (st.confirmDel && st.confirmDel.indexOf(':') === -1 ? '<p class="at-msg">' + esc(T('del_confirm')) + '</p>' : '') +
    '<div class="cs-price-form"><h3 class="cs-h3">' + esc(T('add_h')) + '</h3>' +
    '<div class="at-fields">' +
      field('name', T('f_name'), 'text', ' maxlength="120"') +
      field('price', T('f_price'), 'number', ' min="0" inputmode="decimal"') +
      '<label class="at-field" for="cs-cat"><span>' + esc(T('f_cat')) + '</span><select class="at-input" id="cs-cat" data-cs-field="cat">' + cats + '</select></label>' +
      field('url', T('f_url'), 'url', ' dir="ltr" inputmode="url" maxlength="400" placeholder="https://"') +
      field('img', T('f_img'), 'url', ' dir="ltr" inputmode="url" maxlength="400" placeholder="https://"') +
      field('desc', T('f_desc'), 'textarea') +
    '</div>' +
    '<button type="button" class="ci-opt cs-save-link" data-cs-act="add"' + (st.busy ? ' disabled' : '') + '>' + esc(st.busy ? T('saving') : T('add')) + '</button></div>' +
    '<p class="at-msg" aria-live="polite">' + esc(st.msg) + '</p>';
}

function storeLinkSection() {
  return h2('chart', T('store_h')) +
    '<div class="at-fields">' + field('storeUrl', '', 'url', ' dir="ltr" inputmode="url" maxlength="300" placeholder="' + esc(T('store_ph')) + '"') + '</div>' +
    '<button type="button" class="ci-opt cs-save-link" data-cs-act="savelink">' + esc(T('save_link')) + '</button>' +
    '<p class="at-msg">' + esc(st.linkMsg) + '</p>';
}

function render() {
  if (!root) return;
  const c = st.company || {};
  const k = kind();
  if (!('storeUrl' in st.form)) st.form.storeUrl = c.storeUrl || '';
  const cats = COMPANY_PRODUCT_CATEGORIES.map(function (x) {
    return '<option value="' + x + '"' + ((st.form.cat || 'supplements') === x ? ' selected' : '') + '>' + esc(companyCategoryName(x, lang())) + '</option>';
  }).join('');
  const sections = k === 'store'
    ? [infoSection(c), photosSection(), branchesSection(), productsSection(cats), servicesSection(), storeLinkSection()]
    : [infoSection(c), photosSection(), branchesSection(), plansSection(), servicesSection(), productsSection(cats), storeLinkSection()];
  root.innerHTML =
    '<div class="at-panel cs-panel" role="dialog" aria-modal="true" aria-labelledby="cs-title">' +
      '<div class="at-top">' +
        '<button type="button" class="at-lang" data-cs-act="logout">' + esc(T('logout')) + '</button><span></span>' +
        '<button type="button" class="at-lang" data-cs-act="lang">' + esc(T('lang')) + '</button>' +
      '</div>' +
      '<div class="at-body">' +
        '<div class="cs-hero"><img class="cs-hero-ico" src="adam-icons/' + KIND_ICON[k] + '.webp" alt="" aria-hidden="true"><div>' +
          '<span class="at-kicker">' + esc(T('k_' + k)) + '</span>' +
          '<h1 class="at-h1" id="cs-title">' + esc(c.name || '') + '</h1></div></div>' +
        '<p class="at-sub">' + esc(T(kind() === 'store' ? 'sub_store' : 'sub_place')) + '</p>' +
        (st.notActive ? '<p class="at-msg cs-warn">' + esc(T('not_active')) + '</p>' : '') +
        sections.map(function (x) { return '<section class="cs-sec">' + x + '</section>'; }).join('') +
      '</div>' +
      '<div class="at-foot">' +
        '<button type="button" class="at-link at-link-quiet" data-cs-act="min">' + esc(T('minimize')) + '</button>' +
      '</div>' +
    '</div>';
  mountNut();
}

async function loadProducts() {
  try {
    const snap = await getDocs(query(collection(db(), 'companyProducts'), where('companyEmail', '==', me)));
    st.products = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  } catch (e) {
    st.products = [];
  }
}

async function addProduct() {
  readForm();
  const f = st.form;
  const name = (f.name || '').trim();
  const price = Number(f.price);
  const url = safeHttps(f.url);
  if (!name || !(price > 0) || !(f.url || '').trim()) { st.msg = T('need'); render(); return; }
  if (!url || ((f.img || '').trim() && !safeHttps(f.img))) { st.msg = T('bad_url'); render(); return; }
  st.busy = true; st.msg = ''; render();
  try {
    const id = 'cp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    const data = {
      companyEmail: me,
      companyName: String((st.company && st.company.name) || '').slice(0, 120),
      nameAr: name.slice(0, 120),
      price: Math.round(price * 100) / 100,
      category: COMPANY_PRODUCT_CATEGORIES.indexOf(f.cat) !== -1 ? f.cat : 'other',
      url: url.slice(0, 400),
      imageUrl: safeHttps(f.img).slice(0, 400),
      descAr: (f.desc || '').trim().slice(0, 300),
      active: true,
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db(), 'companyProducts', id), data);
    st.products.unshift(Object.assign({ id: id }, data));
    st.form = { storeUrl: st.form.storeUrl, cat: f.cat };
    st.busy = false; st.msg = T('saved'); render();
  } catch (e) {
    st.busy = false; st.msg = T('failed'); render();
  }
}

async function saveLink() {
  readForm();
  const raw = (st.form.storeUrl || '').trim();
  const url = raw ? safeHttps(raw) : '';
  if (raw && !url) { st.linkMsg = T('bad_url'); render(); return; }
  try {
    await updateDoc(doc(db(), 'companies', me), { storeUrl: url, updatedAt: new Date().toISOString() });
    st.company.storeUrl = url;
    st.linkMsg = T('saved');
  } catch (e) {
    st.linkMsg = T('failed');
  }
  render();
}


function newId(prefix) { return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7); }
function denied(e) { return !!(e && (e.code === 'permission-denied' || /permission/i.test(String(e.message || '')))); }
function fail(key, e) {
  if (denied(e)) { st.notActive = true; setMsg(key, T('not_active')); }
  else setMsg(key, T('failed'));
}

async function loadPlace() {
  st.notActive = false;
  const keys = { companyBranches: 'branches', companyPhotos: 'photos', companyPlans: 'plans', companyServices: 'services' };
  await Promise.all(PLACE_COLLS.map(async function (coll) {
    try {
      const snap = await getDocs(query(collection(db(), coll), where('companyEmail', '==', me)));
      st[keys[coll]] = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
        .sort(function (a, b) { return (Number(a.order) || 0) - (Number(b.order) || 0) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')); });
    } catch (e) {
      st[keys[coll]] = [];
      if (denied(e)) st.notActive = true;
    }
  }));
}

async function saveInfo() {
  readForm();
  const f = st.form;
  const data = {
    about: (f.i_about || '').trim().slice(0, 300),
    phone: (f.i_phone || '').replace(/[^\d+]/g, '').slice(0, 20),
    whatsapp: (f.i_whatsapp || '').replace(/[^\d+]/g, '').slice(0, 20),
    updatedAt: new Date().toISOString()
  };
  try {
    await updateDoc(doc(db(), 'companies', me), data);
    Object.assign(st.company, data);
    setMsg('info', T('saved'));
  } catch (e) { fail('info', e); }
  render();
}

async function addBranch() {
  readForm();
  const f = st.form;
  const name = (f.b_name || '').trim();
  if (!name) { setMsg('branch', T('need_branch')); render(); return; }
  if ((f.b_map || '').trim() && !safeHttps(f.b_map)) { setMsg('branch', T('bad_url')); render(); return; }
  const pts = Math.round(Number(f.b_points) || 0);
  const data = {
    companyEmail: me,
    companyName: String(st.company.name || '').slice(0, 120),
    kind: kind(),
    name: name.slice(0, 80),
    address: (f.b_address || '').trim().slice(0, 160),
    area: (f.b_area || '').trim().slice(0, 60),
    hours: (f.b_hours || '').trim().slice(0, 120),
    phone: (f.b_phone || '').replace(/[^\d+]/g, '').slice(0, 20),
    mapUrl: safeHttps(f.b_map).slice(0, 300),
    visitPoints: kind() !== 'store' && pts > 0 ? Math.min(pts, 500) : 0,
    status: ['open', 'soon', 'closed'].indexOf(f.b_status) !== -1 ? f.b_status : 'open',
    order: st.branches.length,
    createdAt: new Date().toISOString()
  };
  const id = newId('br');
  try {
    await setDoc(doc(db(), 'companyBranches', id), data);
    st.branches.push(Object.assign({ id: id }, data));
    ['b_name', 'b_address', 'b_area', 'b_hours', 'b_phone', 'b_map', 'b_points'].forEach(function (k) { delete st.form[k]; });
    setMsg('branch', T('saved'));
  } catch (e) { fail('branch', e); }
  render();
}

async function cycleBranchStatus(id) {
  const b = st.branches.filter(function (x) { return x.id === id; })[0];
  if (!b) return;
  const next = b.status === 'open' || !b.status ? 'soon' : b.status === 'soon' ? 'closed' : 'open';
  try {
    await updateDoc(doc(db(), 'companyBranches', id), { status: next, updatedAt: new Date().toISOString() });
    b.status = next;
    st.secMsg.branch = '';
  } catch (e) { fail('branch', e); }
  render();
}

function compressImage(file) {
  return new Promise(function (resolve, reject) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = function () {
      URL.revokeObjectURL(url);
      let side = 1100, q = 0.8;
      for (let i = 0; i < 7; i++) {
        const sc = Math.min(1, side / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round((img.naturalWidth || img.width) * sc));
        cv.height = Math.max(1, Math.round((img.naturalHeight || img.height) * sc));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        const out = cv.toDataURL('image/jpeg', q);
        if (out.length < 260000) { resolve(out); return; }
        side = Math.round(side * 0.82); q = Math.max(0.5, q - 0.06);
      }
      reject(new Error('too_big'));
    };
    img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('bad')); };
    img.src = url;
  });
}

async function addPhoto(file) {
  readForm();
  const branchId = st.form.ph_branch || '';
  if (!file || !/^image\//.test(file.type || '')) { setMsg('photo', T('ph_bad')); render(); return; }
  if (st.photos.filter(function (x) { return (x.branchId || '') === branchId; }).length >= MAX_PHOTOS) { setMsg('photo', T('ph_full')); render(); return; }
  setMsg('photo', T('ph_preparing')); render();
  let data = '';
  try { data = await compressImage(file); } catch (e) { setMsg('photo', T('ph_bad')); render(); return; }
  const rec = {
    companyEmail: me,
    branchId: branchId,
    data: data,
    caption: (st.form.ph_caption || '').trim().slice(0, 80),
    order: st.photos.length,
    createdAt: new Date().toISOString()
  };
  const id = newId('ph');
  try {
    await setDoc(doc(db(), 'companyPhotos', id), rec);
    st.photos.push(Object.assign({ id: id }, rec));
    delete st.form.ph_caption;
    setMsg('photo', T('saved'));
  } catch (e) { fail('photo', e); }
  render();
}

async function addPlan() {
  readForm();
  const f = st.form;
  const name = (f.p_name || '').trim();
  const price = Number(f.p_price);
  if (!name || !(price > 0)) { setMsg('plan', T('need_plan')); render(); return; }
  const data = {
    companyEmail: me,
    branchId: f.p_branch || '',
    name: name.slice(0, 80),
    price: Math.round(price * 100) / 100,
    currency: 'EGP',
    months: Math.max(0, Math.min(36, Math.round(Number(f.p_months) || 0))),
    perks: (f.p_perks || '').trim().slice(0, 160),
    active: true,
    order: st.plans.length,
    createdAt: new Date().toISOString()
  };
  const id = newId('pl');
  try {
    await setDoc(doc(db(), 'companyPlans', id), data);
    st.plans.push(Object.assign({ id: id }, data));
    ['p_name', 'p_price', 'p_months', 'p_perks'].forEach(function (k) { delete st.form[k]; });
    setMsg('plan', T('saved'));
  } catch (e) { fail('plan', e); }
  render();
}

async function addService() {
  readForm();
  const f = st.form;
  const name = (f.s_name || '').trim();
  if (!name) { setMsg('service', T('need_service')); render(); return; }
  const price = Number(f.s_price);
  const data = {
    companyEmail: me,
    branchId: f.s_branch || '',
    name: name.slice(0, 60),
    desc: (f.s_desc || '').trim().slice(0, 140),
    price: price > 0 ? Math.round(price * 100) / 100 : 0,
    active: true,
    order: st.services.length,
    createdAt: new Date().toISOString()
  };
  const id = newId('sv');
  try {
    await setDoc(doc(db(), 'companyServices', id), data);
    st.services.push(Object.assign({ id: id }, data));
    ['s_name', 's_desc', 's_price'].forEach(function (k) { delete st.form[k]; });
    setMsg('service', T('saved'));
  } catch (e) { fail('service', e); }
  render();
}

const COLL_STATE = { companyBranches: ['branches', 'branch'], companyPhotos: ['photos', 'photo'], companyPlans: ['plans', 'plan'], companyServices: ['services', 'service'] };

async function deleteX(coll, id) {
  const m = COLL_STATE[coll];
  if (!m) return;
  readForm();
  const key = coll + ':' + id;
  if (st.confirmDel !== key) { st.confirmDel = key; render(); return; }
  st.confirmDel = '';
  try {
    await deleteDoc(doc(db(), coll, id));
    st[m[0]] = st[m[0]].filter(function (x) { return x.id !== id; });
    st.secMsg[m[1]] = '';
  } catch (e) { fail(m[1], e); }
  render();
}

async function toggleX(coll, id) {
  const m = COLL_STATE[coll];
  if (!m) return;
  readForm();
  const item = st[m[0]].filter(function (x) { return x.id === id; })[0];
  if (!item) return;
  const on = item.active === false;
  try {
    await updateDoc(doc(db(), coll, id), { active: on, updatedAt: new Date().toISOString() });
    item.active = on;
    st.secMsg[m[1]] = '';
  } catch (e) { fail(m[1], e); }
  render();
}

async function onChange(e) {
  const inp = e.target.closest && e.target.closest('[data-cs-file]');
  if (!inp) return;
  const file = inp.files && inp.files[0];
  inp.value = '';
  if (file) addPhoto(file);
}

async function onClick(e) {
  const b = e.target.closest('[data-cs-act]');
  if (!b) return;
  const a = b.getAttribute('data-cs-act');
  const id = b.getAttribute('data-id');
  const coll = b.getAttribute('data-coll');
  if (a !== 'del' && a !== 'delx') st.confirmDel = '';
  if (a === 'saveinfo') { saveInfo(); return; }
  if (a === 'addbranch') { addBranch(); return; }
  if (a === 'addplan') { addPlan(); return; }
  if (a === 'addservice') { addService(); return; }
  if (a === 'bstatus') { readForm(); cycleBranchStatus(id); return; }
  if (a === 'delx') { deleteX(coll, id); return; }
  if (a === 'togglex') { toggleX(coll, id); return; }
  if (a === 'pickphoto') { readForm(); const f = root && root.querySelector('[data-cs-file]'); if (f) f.click(); return; }
  if (a === 'lang') { readForm(); const l = document.getElementById('lang-btn'); if (l) l.click(); render(); return; }
  if (a === 'logout') { try { await signOut(getAuth(getApp())); } catch (err) { /* تجاهل */ } return; }
  if (a === 'min') { readForm(); minimize(); return; }
  if (a === 'add') { if (!st.busy) addProduct(); return; }
  if (a === 'savelink') { saveLink(); return; }
  const p = st.products.filter(function (x) { return x.id === id; })[0];
  if (!p) return;
  if (a === 'nut') {
    readForm();
    st.nutOpen = st.nutOpen === id ? '' : id;
    render();
    return;
  }
  if (a === 'qr') {
    if (window.ADAM_SCAN && window.ADAM_SCAN.printLabels) window.ADAM_SCAN.printLabels([{ kind: 'p', id: p.id, name: p.nameAr || '', sub: (Number(p.price) || 0) + ' ' + T('egp') }]);
    return;
  }
  readForm();
  try {
    if (a === 'toggle') {
      const on = p.active === false;
      await updateDoc(doc(db(), 'companyProducts', id), { active: on });
      p.active = on;
      st.msg = '';
    } else if (a === 'del') {
      if (st.confirmDel !== id) { st.confirmDel = id; render(); return; }
      await deleteDoc(doc(db(), 'companyProducts', id));
      st.products = st.products.filter(function (x) { return x.id !== id; });
      st.confirmDel = '';
      st.msg = '';
    }
  } catch (err) {
    st.msg = T('failed');
  }
  render();
}

function open() {
  if (fab) { fab.remove(); fab = null; }
  if (root) return;
  const at = document.getElementById('account-type-screen');
  if (at) at.remove();
  root = document.createElement('div');
  root.id = 'company-store-screen';
  root.className = 'at-screen';
  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  document.body.appendChild(root);
  document.documentElement.classList.add('at-open');
  render();
}

function minimize() {
  if (root) { root.remove(); root = null; }
  document.documentElement.classList.remove('at-open');
  if (fab) return;
  fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'cs-fab';
  fab.textContent = T('open_panel');
  fab.addEventListener('click', open);
  document.body.appendChild(fab);
}

function closeAll() {
  if (root) { root.remove(); root = null; }
  if (fab) { fab.remove(); fab = null; }
  document.documentElement.classList.remove('at-open');
}

async function check(user) {
  me = '';
  st.company = null; st.products = []; st.branches = []; st.photos = []; st.plans = []; st.services = []; st.form = {}; st.msg = ''; st.linkMsg = ''; st.secMsg = {}; st.confirmDel = ''; st.notActive = false;
  closeAll();
  if (!user || !user.email) return;
  const email = user.email.toLowerCase();
  try {
    const snap = await getDoc(doc(db(), 'companies', email));
    if (!snap.exists() || snap.data().active !== true) return;
    me = email;
    st.company = snap.data();
    await Promise.all([loadProducts(), loadPlace()]);
    open();
  } catch (e) { /* ليس حساب شركة، أو الصلاحية غير منشورة بعد */ }
}

function boot() {
  if (!getApps().length) { setTimeout(boot, 200); return; }
  onAuthStateChanged(getAuth(getApp()), check);
}

boot();
