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
 * يعتمد على صلاحيتي companies و companyProducts في قواعد Firestore.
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
    lang: 'EN'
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
    lang: 'العربية'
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

const st = { company: null, products: [], form: {}, msg: '', linkMsg: '', busy: false, confirmDel: '', min: false, nutOpen: '' };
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
    '<div class="cs-item-text"><b>' + esc(p.nameAr) + '</b><small>' + esc(companyCategoryName(p.category, lang())) + ' · ' + esc(Number(p.price) || 0) + ' ' + esc(T('egp')) + ' · ' + esc(on ? T('shown') : T('hidden_lbl')) + nutText(p) + '</small></div>' +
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

function render() {
  if (!root) return;
  const c = st.company || {};
  if (!('storeUrl' in st.form)) st.form.storeUrl = c.storeUrl || '';
  const cats = COMPANY_PRODUCT_CATEGORIES.map(function (k) {
    return '<option value="' + k + '"' + ((st.form.cat || 'supplements') === k ? ' selected' : '') + '>' + esc(companyCategoryName(k, lang())) + '</option>';
  }).join('');
  root.innerHTML =
    '<div class="at-panel" role="dialog" aria-modal="true" aria-labelledby="cs-title">' +
      '<div class="at-top">' +
        '<button type="button" class="at-lang" data-cs-act="logout">' + esc(T('logout')) + '</button><span></span>' +
        '<button type="button" class="at-lang" data-cs-act="lang">' + esc(T('lang')) + '</button>' +
      '</div>' +
      '<div class="at-body">' +
        '<span class="at-kicker">' + esc(T('kicker')) + '</span>' +
        '<h1 class="at-h1" id="cs-title">' + esc(c.name || '') + '</h1>' +
        '<p class="at-sub">' + esc(T('sub')) + '</p>' +
        '<h2 class="ci-h2">' + esc(T('store_h')) + '</h2>' +
        '<div class="at-fields">' + field('storeUrl', '', 'url', ' dir="ltr" inputmode="url" maxlength="300" placeholder="' + esc(T('store_ph')) + '"') + '</div>' +
        '<button type="button" class="ci-opt cs-save-link" data-cs-act="savelink">' + esc(T('save_link')) + '</button>' +
        '<p class="at-msg">' + esc(st.linkMsg) + '</p>' +
        '<h2 class="ci-h2">' + esc(T('products_h')) + '</h2>' +
        '<div class="cs-list">' + (st.products.length ? st.products.map(productRow).join('') : '<p class="at-sub">' + esc(T('none')) + '</p>') + '</div>' +
        (st.confirmDel ? '<p class="at-msg">' + esc(T('del_confirm')) + '</p>' : '') +
        '<h2 class="ci-h2">' + esc(T('add_h')) + '</h2>' +
        '<div class="at-fields">' +
          field('name', T('f_name'), 'text', ' maxlength="120"') +
          field('price', T('f_price'), 'number', ' min="0" inputmode="decimal"') +
          '<label class="at-field" for="cs-cat"><span>' + esc(T('f_cat')) + '</span><select class="at-input" id="cs-cat" data-cs-field="cat">' + cats + '</select></label>' +
          field('url', T('f_url'), 'url', ' dir="ltr" inputmode="url" maxlength="400" placeholder="https://"') +
          field('img', T('f_img'), 'url', ' dir="ltr" inputmode="url" maxlength="400" placeholder="https://"') +
          field('desc', T('f_desc'), 'textarea') +
        '</div>' +
      '</div>' +
      '<div class="at-foot">' +
        '<p class="at-msg" aria-live="polite">' + esc(st.msg) + '</p>' +
        '<button type="button" class="at-btn" data-cs-act="add"' + (st.busy ? ' disabled' : '') + '>' + esc(st.busy ? T('saving') : T('add')) + '</button>' +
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

async function onClick(e) {
  const b = e.target.closest('[data-cs-act]');
  if (!b) return;
  const a = b.getAttribute('data-cs-act');
  const id = b.getAttribute('data-id');
  if (a !== 'del') st.confirmDel = '';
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
  st.company = null; st.products = []; st.form = {}; st.msg = ''; st.linkMsg = '';
  closeAll();
  if (!user || !user.email) return;
  const email = user.email.toLowerCase();
  try {
    const snap = await getDoc(doc(db(), 'companies', email));
    if (!snap.exists() || snap.data().active !== true) return;
    me = email;
    st.company = snap.data();
    await loadProducts();
    open();
  } catch (e) { /* ليس حساب شركة، أو الصلاحية غير منشورة بعد */ }
}

function boot() {
  if (!getApps().length) { setTimeout(boot, 200); return; }
  onAuthStateChanged(getAuth(getApp()), check);
}

boot();
