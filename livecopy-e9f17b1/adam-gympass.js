/*
 * ADAM: بطاقة العضوية للأندية الشريكة (شبكة الأندية)
 *
 * - العميل: بطاقة QR في صفحة "بروفايلك" تتغيّر كل 30 ثانية وتحمل توقيعًا رقميًا
 *   بمفتاح خاص لا يخرج من الجهاز (ECDSA P-256 غير قابل للتصدير، محفوظ في IndexedDB).
 *   لقطة الشاشة لا تنفع بعد دقيقتين، وفتح البطاقة من جهاز جديد يُبطل الجهاز القديم.
 * - موظف الاستقبال في النادي: يفتح adamxfit.com/?gymdesk=1 ويمسح البطاقة، فنتحقق من
 *   التوقيع والوقت والرصيد، ثم نسجّل الزيارة ونخصم الرصيد في عملية واحدة.
 *
 * رمز البطاقة: https://adamxfit.com/?adam=g.<code>.<t بأساس 36>.<توقيع base64url>
 *
 * المجموعات (تحتاج قواعد Firestore؛ المسودة في adam-gym-network/gym-network-rules.md):
 *   gyms/{gymId}       = { name:{ar,en}, area, city, tier, credits, staff:[emails], active }
 *   gymPass/{code}     = { uid, name, pub:{x,y}, keyAt, monthly, active, used:{ "YYYYMM": n }, lastVisit }
 *   gymVisits/{gymId__code__YYYYMMDD} = { gymId, gymName, code, uid, name, month, day, credits, by, at, t, sig, pub }
 *   clients/{email}.gymPassCode يربط العميل ببطاقته (لا يراه النادي).
 *
 * لا يغيّر app.js ولا قواعد Firestore.
 */

import { getApp, getApps } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore, doc, getDoc, setDoc, collection, query, where, getDocs, limit,
  writeBatch, increment, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const SITE = 'https://adamxfit.com/';
const PERIOD = 30000;          // الرمز يتغيّر كل 30 ثانية
const SKEW = 4;                // نقبل فرق 4 فترات (دقيقتان) لاختلاف ساعات الأجهزة
const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LEN = 10;
const IDB_NAME = 'adam-gympass';
const IDB_STORE = 'keys';
const DESK_GYM_KEY = 'adamgym:desk';

/* ------------------------------------------------------------ النصوص (فصحى) */
const TX = {
  ar: {
    entry_title: 'بطاقة ADAM للأندية',
    entry_sub: 'ادخل الأندية الشريكة ببطاقتك من هاتفك.',
    entry_btn: 'اعرض بطاقتي',
    card_title: 'بطاقة ADAM للأندية',
    card_hint: 'اعرض هذا الرمز لموظف الاستقبال. يتغيّر الرمز كل 30 ثانية، لذلك لا تنفع لقطة الشاشة.',
    refresh_in: 'يتجدد بعد {s} ث',
    balance: 'رصيدك هذا الشهر',
    of: 'من',
    no_plan: 'لم يُفعَّل رصيد زيارات لحسابك بعد.',
    pending: 'بطاقتك جاهزة، وستعمل في الأندية الشريكة فور تفعيل الشبكة.',
    device_note: 'البطاقة مرتبطة بهذا الجهاز. فتحها من جهاز آخر يوقف الجهاز السابق.',
    my_visits: 'زياراتي الأخيرة',
    no_visits: 'لا توجد زيارات بعد.',
    need_login: 'سجّل الدخول بحساب العميل لعرض بطاقتك.',
    no_crypto: 'هذا المتصفح لا يدعم البطاقة الآمنة. حدّث المتصفح أو استخدم تطبيق ADAM.',
    error: 'تعذّر تجهيز البطاقة الآن. حاول مرة أخرى.',
    close: 'إغلاق',
    code_label: 'رقم البطاقة',
    // الاستقبال
    desk_title: 'استقبال النادي',
    desk_sub: 'امسح بطاقة العميل من هاتفه. نتحقق من البطاقة والرصيد ونسجّل الزيارة.',
    desk_scan: 'امسح بطاقة عميل',
    desk_pick: 'اختر النادي',
    desk_not_staff: 'هذا الحساب غير مسجّل كموظف في نادٍ شريك. اطلب من إدارة ADAM إضافة بريدك.',
    desk_login: 'سجّل الدخول بحساب موظف النادي.',
    desk_today: 'زيارات اليوم',
    desk_checking: 'جارٍ التحقق...',
    ok_title: 'أهلًا {name}',
    ok_sub: 'سُجّلت الزيارة وخُصم {c} من الرصيد. المتبقي: {left}.',
    already: 'الزيارة مسجّلة اليوم بالفعل في هذا النادي. لم يُخصم شيء.',
    expired: 'الرمز قديم. اطلب من العميل فتح البطاقة من التطبيق مباشرة، لا من صورة.',
    forged: 'البطاقة غير صالحة. قد تكون من جهاز قديم أو صورة. اطلب من العميل فتحها من جديد.',
    unknown: 'لا توجد بطاقة بهذا الرقم.',
    stopped: 'هذه البطاقة موقوفة. يمكن للعميل التواصل مع ADAM.',
    no_credit: 'رصيد العميل لهذا الشهر لا يكفي لهذه الزيارة ({left} متبقٍ، والزيارة بـ {c}).',
    bad_code: 'هذا ليس رمز بطاقة ADAM.',
    save_fail: 'تعذّر تسجيل الزيارة. تأكد من الاتصال وحاول مرة أخرى.',
    scan_next: 'امسح البطاقة التالية',
    not_desk: 'هذه بطاقة عضوية ADAM للأندية الشريكة. يمسحها موظف الاستقبال في النادي.',
    credits_word: 'زيارة',
    tier1: 'عادي', tier2: 'مميز', tier3: 'فاخر',
    // الإدارة
    adm_entry_title: 'شبكة الأندية الشريكة',
    adm_entry_sub: 'أضف الأندية وموظفي الاستقبال، وحدّد رصيد زيارات كل عميل.',
    adm_entry_btn: 'إدارة الأندية',
    adm_title: 'إدارة شبكة الأندية',
    adm_gyms: 'الأندية',
    adm_add_gym: 'إضافة نادٍ',
    adm_no_gyms: 'لا توجد أندية بعد.',
    adm_edit: 'تعديل',
    adm_paused: 'موقوف',
    adm_active: 'نشط',
    adm_name_ar: 'اسم النادي بالعربية',
    adm_name_en: 'اسم النادي بالإنجليزية',
    adm_area: 'الحي أو المنطقة',
    adm_city: 'المدينة',
    adm_tier: 'الفئة',
    adm_credits: 'رصيد الزيارة الواحدة',
    adm_staff: 'بريد موظفي الاستقبال (سطر لكل بريد)',
    adm_active_lbl: 'النادي نشط ويستقبل العملاء',
    adm_save: 'حفظ',
    adm_cancel: 'إلغاء',
    adm_saved: 'تم الحفظ.',
    adm_save_fail: 'تعذّر الحفظ. تأكد من صلاحيات الإدارة وتفعيل قواعد الشبكة.',
    adm_need_name: 'اكتب اسم النادي بالعربية.',
    adm_bad_email: 'بريد غير صالح: {e}',
    adm_desk_link: 'رابط الاستقبال: adamxfit.com/?gymdesk=1',
    adm_member: 'رصيد العميل',
    adm_member_hint: 'اكتب بريد العميل أو رقم بطاقته.',
    adm_find: 'بحث',
    adm_no_card: 'لم يفتح العميل بطاقته بعد. اطلب منه فتح «بطاقة ADAM للأندية» من ملفه مرة واحدة.',
    adm_not_found: 'لم نجد عميلًا بهذا البريد أو الرقم.',
    adm_monthly: 'رصيد الزيارات الشهري',
    adm_used: 'المستخدم هذا الشهر: {n}',
    adm_pass_on: 'البطاقة مفعّلة',
    adm_month: 'زيارات هذا الشهر',
    adm_month_none: 'لا زيارات هذا الشهر.',
    adm_visits_n: '{n} زيارة، {c} رصيد',
    adm_load_fail: 'تعذّر التحميل. تأكد من صلاحيات الإدارة وتفعيل قواعد الشبكة.'
  },
  en: {
    entry_title: 'ADAM gym pass',
    entry_sub: 'Enter partner gyms with the pass on your phone.',
    entry_btn: 'Show my pass',
    card_title: 'ADAM gym pass',
    card_hint: 'Show this code at the front desk. It changes every 30 seconds, so a screenshot will not work.',
    refresh_in: 'Refreshes in {s}s',
    balance: 'Your credits this month',
    of: 'of',
    no_plan: 'No visit credits are active on your account yet.',
    pending: 'Your pass is ready and will work at partner gyms once the network opens.',
    device_note: 'The pass is tied to this device. Opening it on another device turns off the old one.',
    my_visits: 'Recent visits',
    no_visits: 'No visits yet.',
    need_login: 'Sign in with your client account to see your pass.',
    no_crypto: 'This browser does not support the secure pass. Update it or use the ADAM app.',
    error: 'Could not prepare the pass right now. Please try again.',
    close: 'Close',
    code_label: 'Pass number',
    desk_title: 'Gym front desk',
    desk_sub: 'Scan the member\'s pass on their phone. We check the pass and credits and log the visit.',
    desk_scan: 'Scan a member pass',
    desk_pick: 'Choose the gym',
    desk_not_staff: 'This account is not listed as staff at a partner gym. Ask ADAM to add your email.',
    desk_login: 'Sign in with the gym staff account.',
    desk_today: 'Today\'s visits',
    desk_checking: 'Checking...',
    ok_title: 'Welcome, {name}',
    ok_sub: 'Visit logged and {c} credit(s) used. Left: {left}.',
    already: 'This visit is already logged today at this gym. Nothing was charged.',
    expired: 'This code is old. Ask the member to open the pass in the app, not a picture.',
    forged: 'This pass is not valid. It may be from an old device or a picture. Ask the member to open it again.',
    unknown: 'No pass with this number.',
    stopped: 'This pass is paused. The member can contact ADAM.',
    no_credit: 'Not enough credits this month ({left} left, this visit costs {c}).',
    bad_code: 'This is not an ADAM pass code.',
    save_fail: 'Could not log the visit. Check the connection and try again.',
    scan_next: 'Scan the next pass',
    not_desk: 'This is an ADAM pass for partner gyms. The gym front desk scans it.',
    credits_word: 'credit(s)',
    tier1: 'Standard', tier2: 'Premium', tier3: 'Luxury',
    adm_entry_title: 'Partner gym network',
    adm_entry_sub: 'Add gyms and front-desk staff, and set each client\'s visit credits.',
    adm_entry_btn: 'Manage gyms',
    adm_title: 'Gym network admin',
    adm_gyms: 'Gyms',
    adm_add_gym: 'Add a gym',
    adm_no_gyms: 'No gyms yet.',
    adm_edit: 'Edit',
    adm_paused: 'Paused',
    adm_active: 'Active',
    adm_name_ar: 'Gym name (Arabic)',
    adm_name_en: 'Gym name (English)',
    adm_area: 'Area',
    adm_city: 'City',
    adm_tier: 'Tier',
    adm_credits: 'Credits per visit',
    adm_staff: 'Front-desk emails (one per line)',
    adm_active_lbl: 'Gym is active and accepting clients',
    adm_save: 'Save',
    adm_cancel: 'Cancel',
    adm_saved: 'Saved.',
    adm_save_fail: 'Could not save. Check admin access and that the network rules are live.',
    adm_need_name: 'Enter the gym\'s Arabic name.',
    adm_bad_email: 'Invalid email: {e}',
    adm_desk_link: 'Front-desk link: adamxfit.com/?gymdesk=1',
    adm_member: 'Client credits',
    adm_member_hint: 'Enter the client\'s email or pass number.',
    adm_find: 'Find',
    adm_no_card: 'This client has not opened their pass yet. Ask them to open the ADAM gym pass from their profile once.',
    adm_not_found: 'No client found with that email or number.',
    adm_monthly: 'Monthly visit credits',
    adm_used: 'Used this month: {n}',
    adm_pass_on: 'Pass is active',
    adm_month: 'Visits this month',
    adm_month_none: 'No visits this month.',
    adm_visits_n: '{n} visits, {c} credits',
    adm_load_fail: 'Could not load. Check admin access and that the network rules are live.'
  }
};

function lang() {
  const l = (document.documentElement.getAttribute('lang') || 'ar').toLowerCase();
  return l.indexOf('en') === 0 ? 'en' : 'ar';
}
function T(k, vars) {
  const l = lang();
  let s = (TX[l] && TX[l][k]) || TX.ar[k] || k;
  if (vars) Object.keys(vars).forEach(function (v) { s = s.split('{' + v + '}').join(String(vars[v])); });
  return s;
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* ------------------------------------------------------------ أدوات عامة (تُختبر) */
function b64u(bytes) {
  let s = '';
  const a = new Uint8Array(bytes);
  for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64u(str) {
  const s = String(str).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(s + '==='.slice((s.length + 3) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function windowOf(ms) { return Math.floor(ms / PERIOD); }
function newCode() {
  const r = new Uint8Array(CODE_LEN);
  crypto.getRandomValues(r);
  let s = '';
  for (let i = 0; i < CODE_LEN; i++) s += CODE_ABC[r[i] % CODE_ABC.length];
  return s;
}
function validCode(c) { return typeof c === 'string' && new RegExp('^[' + CODE_ABC + ']{' + CODE_LEN + '}$').test(c); }
function signedText(code, t) { return 'g.' + code + '.' + t.toString(36); }
/* يوم وشهر بتوقيت UTC، لأن قواعد Firestore تحسبهما من request.time بتوقيت UTC */
function dayNum(ms) { const d = new Date(ms); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }
function monthNum(ms) { const d = new Date(ms); return d.getUTCFullYear() * 100 + (d.getUTCMonth() + 1); }
function shortName(full) {
  const parts = String(full || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  const first = parts[0].slice(0, 24);
  return parts.length > 1 ? first + ' ' + parts[1].charAt(0) + '.' : first;
}

async function makeKeys() {
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
  const jwk = await crypto.subtle.exportKey('jwk', kp.publicKey);
  return { priv: kp.privateKey, pub: { x: jwk.x, y: jwk.y } };
}
async function sign(priv, code, t) {
  const data = new TextEncoder().encode(signedText(code, t));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, priv, data);
  return b64u(sig);
}
function passUrl(code, t, sig) { return SITE + '?adam=g.' + code + '.' + t.toString(36) + '.' + sig; }

/* "g.CODE.t36.sig" (القيمة بعد ?adam=) */
function parsePass(a) {
  const m = /^g\.([A-Z0-9]{6,20})\.([0-9a-z]{1,12})\.([A-Za-z0-9_-]{60,120})$/.exec(String(a || ''));
  if (!m || !validCode(m[1])) return null;
  const t = parseInt(m[2], 36);
  if (!isFinite(t)) return null;
  return { code: m[1], t: t, sig: m[3] };
}
async function verifyPass(pass, pub, nowMs) {
  if (!pass || !pub || !pub.x || !pub.y) return 'forged';
  const now = windowOf(nowMs);
  if (Math.abs(now - pass.t) > SKEW) return 'expired';
  let key;
  try {
    key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: pub.x, y: pub.y, ext: true }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  } catch (e) { return 'forged'; }
  let ok = false;
  try {
    ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, unb64u(pass.sig), new TextEncoder().encode(signedText(pass.code, pass.t)));
  } catch (e) { ok = false; }
  return ok ? 'ok' : 'forged';
}

/* ------------------------------------------------------------ IndexedDB للمفتاح الخاص */
function idb() {
  return new Promise(function (res, rej) {
    const r = indexedDB.open(IDB_NAME, 1);
    r.onupgradeneeded = function () { r.result.createObjectStore(IDB_STORE); };
    r.onsuccess = function () { res(r.result); };
    r.onerror = function () { rej(r.error); };
  });
}
async function idbGet(k) {
  const d = await idb();
  return new Promise(function (res, rej) {
    const q = d.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(k);
    q.onsuccess = function () { res(q.result || null); };
    q.onerror = function () { rej(q.error); };
  });
}
async function idbPut(k, v) {
  const d = await idb();
  return new Promise(function (res, rej) {
    const tx = d.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(v, k);
    tx.oncomplete = function () { res(); };
    tx.onerror = function () { rej(tx.error); };
  });
}

/* ------------------------------------------------------------ Firebase */
let fb = null;
function F() {
  if (fb) return fb;
  if (!getApps().length) return null;
  const app = getApp();
  fb = { auth: getAuth(app), db: getFirestore(app) };
  return fb;
}
function myEmail() { const f = F(); const u = f && f.auth.currentUser; return u && u.email ? u.email.toLowerCase() : ''; }
function myUid() { const f = F(); const u = f && f.auth.currentUser; return u ? u.uid : ''; }

/* ------------------------------------------------------------ الواجهة */
function css() {
  if (document.getElementById('adam-gym-css')) return;
  const st = document.createElement('style');
  st.id = 'adam-gym-css';
  st.textContent = [
    '#adam-gym{position:fixed;inset:0;z-index:9001;background:rgba(0,0,0,.75);display:flex;align-items:flex-end;justify-content:center}',
    '#adam-gym.hidden{display:none}',
    '#adam-gym .ag-sheet{width:100%;max-width:480px;max-height:95vh;overflow:auto;background:var(--surface,#0f1213);color:var(--ink,#f3f5f4);border-radius:22px 22px 0 0;border:1px solid var(--line,rgba(255,255,255,.08));padding:14px 16px 24px;box-sizing:border-box}',
    '#adam-gym .ag-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}',
    '#adam-gym .ag-head b{font-size:16px}',
    '#adam-gym .ag-x{width:34px;height:34px;border-radius:50%;border:1px solid var(--line,rgba(255,255,255,.1));background:transparent;color:inherit;font-size:18px;cursor:pointer}',
    '#adam-gym .ag-pass{border-radius:20px;padding:16px;background:linear-gradient(150deg,#14302b 0%,#0f1a19 55%,#0b0f10 100%);border:1px solid rgba(34,197,94,.35);text-align:center}',
    '#adam-gym .ag-brand{display:flex;justify-content:space-between;align-items:center;font-size:12px;letter-spacing:.08em;color:var(--brand,#22c55e);margin-bottom:8px}',
    '#adam-gym .ag-name{font-size:18px;font-weight:700;margin:2px 0 10px}',
    '#adam-gym .ag-qr{position:relative;width:min(72vw,260px);aspect-ratio:1;margin:0 auto;background:#fff;border-radius:14px;padding:8px;box-sizing:border-box}',
    '#adam-gym .ag-qr svg{width:100%;height:100%;display:block}',
    '#adam-gym .ag-ring{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;font-size:12px;opacity:.85}',
    '#adam-gym .ag-bar{height:4px;width:120px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden}',
    '#adam-gym .ag-bar i{display:block;height:100%;background:var(--brand,#22c55e);transition:width 1s linear}',
    '#adam-gym .ag-code{font-size:12px;opacity:.6;margin-top:6px;direction:ltr}',
    '#adam-gym .ag-hint{font-size:13px;opacity:.78;margin:10px 0}',
    '#adam-gym .ag-note{font-size:12px;opacity:.65;margin-top:8px}',
    '#adam-gym .ag-card{border:1px solid var(--line,rgba(255,255,255,.1));border-radius:16px;padding:12px;margin-top:10px;background:rgba(255,255,255,.03)}',
    '#adam-gym .ag-bal{display:flex;justify-content:space-between;align-items:baseline;gap:8px}',
    '#adam-gym .ag-bal b{font-size:22px;color:var(--brand,#22c55e)}',
    '#adam-gym .ag-li{display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:6px 0;border-bottom:1px solid var(--line,rgba(255,255,255,.06))}',
    '#adam-gym .ag-btn{width:100%;min-height:46px;padding:10px 14px;border-radius:14px;border:1px solid var(--line,rgba(255,255,255,.12));background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:15px;cursor:pointer;margin-top:10px}',
    '#adam-gym .ag-btn.pri{background:var(--brand,#22c55e);border-color:transparent;color:#04130a;font-weight:700}',
    '#adam-gym select{width:100%;min-height:42px;border-radius:12px;padding:8px 12px;background:var(--field,#0b0d0e);color:inherit;border:1px solid var(--line,rgba(255,255,255,.12));font:inherit}',
    '#adam-gym .ag-msg{font-size:13px;margin-top:8px}',
    '#adam-gym .ag-f{display:block;margin:8px 0}',
    '#adam-gym .ag-f span{display:block;font-size:12px;opacity:.75;margin-bottom:4px}',
    '#adam-gym input[type=text],#adam-gym input[type=number],#adam-gym textarea{width:100%;box-sizing:border-box;min-height:42px;border-radius:12px;padding:8px 12px;background:var(--field,#0b0d0e);color:inherit;border:1px solid var(--line,rgba(255,255,255,.12));font:inherit}',
    '#adam-gym .ag-chk{display:flex;align-items:center;gap:8px;font-size:14px;margin:10px 0}',
    '.ag-result{border-radius:18px;padding:18px 14px;text-align:center;margin-top:10px}',
    '.ag-result.ok{background:rgba(34,197,94,.14);border:1px solid rgba(34,197,94,.55)}',
    '.ag-result.bad{background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.5)}',
    '.ag-result.info{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12)}',
    '.ag-result .ag-big{font-size:40px;line-height:1;margin-bottom:8px}',
    '.ag-result h3{margin:0 0 6px;font-size:18px}',
    '.ag-result p{margin:0;font-size:14px;opacity:.9}',
    '.ag-entry{display:flex;align-items:center;gap:12px;border:1px solid rgba(34,197,94,.35);border-radius:16px;padding:12px;margin:10px 0 14px;background:linear-gradient(150deg,rgba(20,48,43,.9),rgba(11,15,16,.9))}',
    '.ag-entry svg{width:34px;height:34px;flex:0 0 auto;color:var(--brand,#22c55e)}',
    '.ag-entry .ag-et{flex:1 1 auto;min-width:0}',
    '.ag-entry b{display:block;font-size:15px}',
    '.ag-entry small{display:block;font-size:12px;opacity:.75}',
    '.ag-entry button{flex:0 0 auto;min-height:38px;padding:6px 14px;border-radius:999px;border:0;background:var(--brand,#22c55e);color:#04130a;font:inherit;font-weight:700;cursor:pointer;width:auto;margin:0}'
  ].join('\n');
  document.head.appendChild(st);
}

const ICON_PASS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg>';

let root = null;
let timer = 0;
function ensureRoot() {
  css();
  if (!root) {
    root = document.createElement('div');
    root.id = 'adam-gym';
    root.className = 'hidden';
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.body.appendChild(root);
  }
  return root;
}
function shell(title, inner) {
  const r = ensureRoot();
  r.setAttribute('dir', lang() === 'en' ? 'ltr' : 'rtl');
  r.innerHTML = '<div class="ag-sheet" role="dialog" aria-modal="true"><div class="ag-head"><b>' + esc(title) + '</b><button type="button" class="ag-x" aria-label="' + esc(T('close')) + '">×</button></div><div class="ag-body">' + inner + '</div></div>';
  r.classList.remove('hidden');
  r.querySelector('.ag-x').addEventListener('click', close);
  return r.querySelector('.ag-body');
}
function close() {
  if (timer) { clearInterval(timer); timer = 0; }
  if (root) { root.classList.add('hidden'); root.innerHTML = ''; }
}

let qrPromise = null;
function qrLib() {
  if (window.qrcode) return Promise.resolve(window.qrcode);
  if (!qrPromise) {
    qrPromise = new Promise(function (res, rej) {
      const s = document.createElement('script');
      s.src = 'vendor/scan/qrcode.js?v=1';
      s.onload = function () { res(window.qrcode); };
      s.onerror = function () { qrPromise = null; rej(new Error('qr')); };
      document.head.appendChild(s);
    });
  }
  return qrPromise;
}
async function qrSvg(text) {
  const q = await qrLib();
  const qr = q(0, 'M');
  qr.addData(String(text));
  qr.make();
  const n = qr.getModuleCount();
  const m = 2;
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
  const size = n + m * 2;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
}

/* ------------------------------------------------------------ بطاقة العميل */
async function prepareMember() {
  const f = F();
  const email = myEmail();
  const uid = myUid();
  if (!f || !email || !uid) return { err: 'need_login' };
  if (!(window.crypto && crypto.subtle && window.indexedDB)) return { err: 'no_crypto' };

  const cref = doc(f.db, 'clients', email);
  const csnap = await getDoc(cref);
  const cdata = csnap.exists() ? csnap.data() : {};
  let code = validCode(cdata.gymPassCode) ? cdata.gymPassCode : '';
  if (!code) {
    code = newCode();
    await setDoc(cref, { gymPassCode: code }, { merge: true });
  }
  const name = shortName(cdata.name || '');

  let keys = await idbGet(code);
  if (!keys || !keys.priv || !keys.pub) {
    keys = await makeKeys();
    await idbPut(code, keys);
  }

  /* نرفع المفتاح العام. قبل نشر قواعد الشبكة يُرفض هذا، فتبقى البطاقة "جاهزة" فقط */
  let pass = null;
  let live = true;
  try {
    const pref = doc(f.db, 'gymPass', code);
    const ps = await getDoc(pref);
    pass = ps.exists() ? ps.data() : null;
    const same = pass && pass.pub && pass.pub.x === keys.pub.x && pass.pub.y === keys.pub.y && pass.name === name;
    if (!same) {
      await setDoc(pref, { uid: uid, name: name, pub: keys.pub, keyAt: serverTimestamp() }, { merge: true });
      pass = Object.assign({}, pass || {}, { uid: uid, name: name, pub: keys.pub });
    }
  } catch (e) {
    live = false;
  }

  let visits = [];
  if (live) {
    try {
      const vs = await getDocs(query(collection(f.db, 'gymVisits'), where('uid', '==', uid), limit(30)));
      visits = vs.docs.map(function (d) { return d.data(); }).sort(function (a, b) { return (b.day || 0) - (a.day || 0); }).slice(0, 5);
    } catch (e) { visits = []; }
  }
  return { code: code, name: name, keys: keys, pass: pass, live: live, visits: visits };
}

async function openCard() {
  const body = shell(T('card_title'), '<p class="ag-hint">…</p>');
  let st;
  try { st = await prepareMember(); } catch (e) { st = { err: 'error' }; }
  if (st.err) { body.innerHTML = '<div class="ag-result info"><p>' + esc(T(st.err)) + '</p></div>'; return; }

  const month = String(monthNum(Date.now()));
  const monthly = st.pass && Number(st.pass.monthly) > 0 ? Number(st.pass.monthly) : 0;
  const used = st.pass && st.pass.used ? Number(st.pass.used[month]) || 0 : 0;
  const balance = !st.live ? '<p class="ag-note">' + esc(T('pending')) + '</p>'
    : monthly ? '<div class="ag-bal"><span>' + esc(T('balance')) + '</span><span><b>' + Math.max(0, monthly - used) + '</b> ' + esc(T('of')) + ' ' + monthly + '</span></div>'
    : '<p class="ag-note">' + esc(T('no_plan')) + '</p>';
  const visits = !st.live ? '' :
    '<div class="ag-card"><b style="font-size:14px">' + esc(T('my_visits')) + '</b>' +
    (st.visits.length ? st.visits.map(function (v) {
      const d = String(v.day || '');
      return '<div class="ag-li"><span>' + esc(v.gymName || v.gymId || '') + '</span><span dir="ltr">' + esc(d.slice(6, 8) + '/' + d.slice(4, 6)) + '</span></div>';
    }).join('') : '<p class="ag-note">' + esc(T('no_visits')) + '</p>') + '</div>';

  body.innerHTML =
    '<div class="ag-pass">' +
      '<div class="ag-brand"><span>ADAM</span><span>' + esc(T('card_title')) + '</span></div>' +
      '<div class="ag-name">' + esc(st.name || '') + '</div>' +
      '<div class="ag-qr" data-ag="qr"></div>' +
      '<div class="ag-ring"><span class="ag-bar"><i data-ag="bar" style="width:100%"></i></span><span data-ag="left"></span></div>' +
      '<div class="ag-code">' + esc(T('code_label')) + ': ' + esc(st.code.slice(0, 5) + ' ' + st.code.slice(5)) + '</div>' +
    '</div>' +
    '<p class="ag-hint">' + esc(T('card_hint')) + '</p>' +
    '<div class="ag-card">' + balance + '</div>' +
    visits +
    '<p class="ag-note">' + esc(T('device_note')) + '</p>';

  const qrBox = body.querySelector('[data-ag="qr"]');
  const bar = body.querySelector('[data-ag="bar"]');
  const left = body.querySelector('[data-ag="left"]');
  let shown = -1;
  const tick = async function () {
    if (!root || root.classList.contains('hidden')) return;
    const now = Date.now();
    const t = windowOf(now);
    const secs = Math.ceil((PERIOD - (now % PERIOD)) / 1000);
    bar.style.width = Math.round(secs / (PERIOD / 1000) * 100) + '%';
    left.textContent = T('refresh_in', { s: secs });
    if (t !== shown) {
      shown = t;
      try {
        const sig = await sign(st.keys.priv, st.code, t);
        qrBox.innerHTML = await qrSvg(passUrl(st.code, t, sig));
      } catch (e) { qrBox.innerHTML = '<p style="color:#000;font-size:13px">' + esc(T('error')) + '</p>'; }
    }
  };
  await tick();
  timer = setInterval(tick, 1000);
}

/* ------------------------------------------------------------ استقبال النادي */
async function myGyms() {
  const f = F();
  const email = myEmail();
  if (!f || !email) return null;
  try {
    const s = await getDocs(query(collection(f.db, 'gyms'), where('staff', 'array-contains', email)));
    return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).filter(function (g) { return g.active !== false; });
  } catch (e) { return []; }
}
function gymName(g) {
  if (!g) return '';
  const n = g.name || {};
  return typeof n === 'string' ? n : (lang() === 'en' ? (n.en || n.ar || '') : (n.ar || n.en || ''));
}
function deskGymId(gyms) {
  let id = '';
  try { id = localStorage.getItem(DESK_GYM_KEY) || ''; } catch (e) { id = ''; }
  if (gyms.some(function (g) { return g.id === id; })) return id;
  return gyms.length ? gyms[0].id : '';
}

let deskGyms = null;
let deskFor = '';
async function loadDeskGyms() {
  const email = myEmail();
  if (!deskGyms || deskFor !== email) { deskGyms = await myGyms(); deskFor = email; }
  return deskGyms;
}
async function openDesk() {
  const body = shell(T('desk_title'), '<p class="ag-hint">…</p>');
  if (!myEmail()) { body.innerHTML = '<div class="ag-result info"><p>' + esc(T('desk_login')) + '</p></div>'; return; }
  deskGyms = null;
  await loadDeskGyms();
  if (!deskGyms || !deskGyms.length) { body.innerHTML = '<div class="ag-result info"><p>' + esc(T('desk_not_staff')) + '</p></div>'; return; }
  const cur = deskGymId(deskGyms);
  body.innerHTML =
    '<p class="ag-hint">' + esc(T('desk_sub')) + '</p>' +
    (deskGyms.length > 1
      ? '<label class="ag-note">' + esc(T('desk_pick')) + '</label><select data-ag="gym">' + deskGyms.map(function (g) { return '<option value="' + esc(g.id) + '"' + (g.id === cur ? ' selected' : '') + '>' + esc(gymName(g)) + '</option>'; }).join('') + '</select>'
      : '<div class="ag-card"><b>' + esc(gymName(deskGyms[0])) + '</b></div>') +
    '<button type="button" class="ag-btn pri" data-ag="scan">' + esc(T('desk_scan')) + '</button>' +
    '<div class="ag-card"><div class="ag-bal"><span>' + esc(T('desk_today')) + '</span><b data-ag="today">…</b></div></div>';
  const sel = body.querySelector('[data-ag="gym"]');
  if (sel) sel.addEventListener('change', function () { try { localStorage.setItem(DESK_GYM_KEY, sel.value); } catch (e) { /* تجاهل */ } countToday(body); });
  body.querySelector('[data-ag="scan"]').addEventListener('click', function () {
    if (sel) { try { localStorage.setItem(DESK_GYM_KEY, sel.value); } catch (e) { /* تجاهل */ } }
    close();
    if (window.ADAM_SCAN) window.ADAM_SCAN.open({});
  });
  countToday(body);
}
async function countToday(body) {
  const f = F();
  const el = body.querySelector('[data-ag="today"]');
  if (!f || !el || !deskGyms) return;
  const id = deskGymId(deskGyms);
  try {
    const s = await getDocs(query(collection(f.db, 'gymVisits'), where('gymId', '==', id), where('day', '==', dayNum(Date.now()))));
    el.textContent = String(s.size);
  } catch (e) { el.textContent = '—'; }
}

function resultHtml(kind, icon, title, sub) {
  return '<div class="ag-result ' + kind + '"><div class="ag-big">' + icon + '</div>' + (title ? '<h3>' + esc(title) + '</h3>' : '') + '<p>' + esc(sub) + '</p></div>';
}

/* يُستدعى من adam-scan.js عند مسح رمز يبدأ بـ g. ويرسم النتيجة داخل نافذة الماسح */
async function checkIn(a, body) {
  const pass = parsePass(a);
  if (!pass) { body.innerHTML = resultHtml('bad', '✕', '', T('bad_code')); return 'bad_code'; }
  await loadDeskGyms();
  if (!deskGyms || !deskGyms.length) { body.innerHTML = resultHtml('info', 'ⓘ', '', T('not_desk')); return 'not_desk'; }
  const gym = deskGyms.filter(function (g) { return g.id === deskGymId(deskGyms); })[0];
  const f = F();
  body.innerHTML = '<p class="ag-hint">' + esc(T('desk_checking')) + '</p>';
  const now = Date.now();
  let res;
  try {
    const pref = doc(f.db, 'gymPass', pass.code);
    const ps = await getDoc(pref);
    if (!ps.exists()) res = 'unknown';
    const pd = ps.exists() ? ps.data() : null;
    if (!res && pd.active === false) res = 'stopped';
    if (!res) { const v = await verifyPass(pass, pd.pub, now); if (v !== 'ok') res = v; }
    const cost = Math.max(1, Math.round(Number(gym.credits) || 1));
    const month = monthNum(now), day = dayNum(now);
    const monthly = Number(pd && pd.monthly) || 0;
    const used = pd && pd.used ? Number(pd.used[String(month)]) || 0 : 0;
    const leftNow = Math.max(0, monthly - used);
    if (!res) {
      const vref = doc(f.db, 'gymVisits', gym.id + '__' + pass.code + '__' + day);
      const vs = await getDoc(vref);
      if (vs.exists()) res = 'already';
      else if (leftNow < cost) { body.innerHTML = resultHtml('bad', '✕', pd.name || '', T('no_credit', { left: leftNow, c: cost })); return 'no_credit'; }
      else {
        const b = writeBatch(f.db);
        /* نحفظ الرمز الموقّع والمفتاح العام مع الزيارة، لتتمكن الإدارة لاحقًا من التحقق من كل زيارة */
        b.set(vref, { gymId: gym.id, gymName: gymName(gym), code: pass.code, uid: pd.uid, name: pd.name || '', month: month, day: day, credits: cost, by: myEmail(), at: serverTimestamp(), t: pass.t, sig: pass.sig, pub: pd.pub });
        const upd = { lastVisit: vref.id };
        upd['used.' + month] = increment(cost);
        b.update(pref, upd);
        try { await b.commit(); } catch (e) { body.innerHTML = resultHtml('bad', '✕', '', T('save_fail')); return 'save_fail'; }
        body.innerHTML = resultHtml('ok', '✓', T('ok_title', { name: pd.name || '' }), T('ok_sub', { c: cost, left: leftNow - cost }));
        return 'ok';
      }
    }
    if (res === 'already') { body.innerHTML = resultHtml('ok', '✓', pd.name || '', T('already')); return res; }
  } catch (e) {
    res = res || 'save_fail';
  }
  body.innerHTML = resultHtml('bad', '✕', '', T(res));
  return res;
}

/* ------------------------------------------------------------ مدخل البطاقة في "بروفايلك" */
function decorate() {
  const scr = document.getElementById('client-profile-screen');
  if (!scr) return;
  let box = document.getElementById('ag-entry');
  if (!box) {
    box = document.createElement('div');
    box.id = 'ag-entry';
    box.className = 'ag-entry';
    box.innerHTML = ICON_PASS + '<div class="ag-et"><b></b><small></small></div><button type="button"></button>';
    box.querySelector('button').addEventListener('click', openCard);
    const hint = scr.querySelector('p.or');
    const h2 = scr.querySelector('h2');
    const after = hint || h2;
    if (after && after.parentNode === scr) scr.insertBefore(box, after.nextSibling); else scr.insertBefore(box, scr.firstChild);
    css();
  }
  box.querySelector('b').textContent = T('entry_title');
  box.querySelector('small').textContent = T('entry_sub');
  box.querySelector('button').textContent = T('entry_btn');
}

/* ---------------------------------------------------------------------------
 * لوحة الإدارة: إضافة الأندية وموظفي الاستقبال، وتحديد رصيد زيارات كل عميل.
 * تظهر داخل لوحة التحكم فقط (#admin-panel-screen)، والقواعد تمنع غير المدير.
 * ------------------------------------------------------------------------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function field(id, label, value, type) {
  return '<label class="ag-f"><span>' + esc(label) + '</span><input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(value == null ? '' : value) + '"></label>';
}
async function openAdmin() {
  const f = F();
  if (!f || !f.auth.currentUser) return;
  const body = shell(T('adm_title'),
    '<div class="ag-card"><div class="ag-bal"><b style="font-size:16px;color:inherit">' + esc(T('adm_gyms')) + '</b><button type="button" class="ag-btn pri" id="ag-add" style="width:auto;min-height:38px">' + esc(T('adm_add_gym')) + '</button></div><div id="ag-gyms" class="ag-note">…</div><p class="ag-note" style="direction:ltr;text-align:start">' + esc(T('adm_desk_link')) + '</p></div>' +
    '<div class="ag-card"><b>' + esc(T('adm_member')) + '</b><p class="ag-note">' + esc(T('adm_member_hint')) + '</p><div style="display:flex;gap:8px"><input id="ag-q" type="text" dir="ltr" style="flex:1"><button type="button" class="ag-btn" id="ag-find" style="width:auto">' + esc(T('adm_find')) + '</button></div><div id="ag-mem"></div></div>' +
    '<div class="ag-card"><b>' + esc(T('adm_month')) + '</b><div id="ag-month" class="ag-note">…</div></div>');
  body.querySelector('#ag-add').addEventListener('click', function () { editGym(null); });
  body.querySelector('#ag-find').addEventListener('click', findMember);
  body.querySelector('#ag-q').addEventListener('keydown', function (e) { if (e.key === 'Enter') findMember(); });
  await Promise.all([listGyms(), monthReport()]);
}
let admGyms = [];
async function listGyms() {
  const box = root && root.querySelector('#ag-gyms');
  if (!box) return;
  try {
    const sn = await getDocs(collection(F().db, 'gyms'));
    admGyms = sn.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
  } catch (e) { box.textContent = T('adm_load_fail'); return; }
  if (!admGyms.length) { box.textContent = T('adm_no_gyms'); return; }
  admGyms.sort(function (a, b) { return gymName(a).localeCompare(gymName(b)); });
  box.innerHTML = admGyms.map(function (g) {
    const where_ = [g.area, g.city].filter(Boolean).join(lang() === 'en' ? ', ' : '، ');
    return '<div class="ag-li"><span><b>' + esc(gymName(g)) + '</b>' + (where_ ? ' · ' + esc(where_) : '') +
      '<br><small>' + esc(T('tier' + (g.tier || 1))) + ' · ' + (g.credits || 1) + ' ' + esc(T('credits_word')) + ' · ' + esc(g.active === false ? T('adm_paused') : T('adm_active')) + ' · ' + ((g.staff || []).length) + ' ✉</small></span>' +
      '<button type="button" class="ag-btn" data-g="' + esc(g.id) + '" style="width:auto;min-height:34px">' + esc(T('adm_edit')) + '</button></div>';
  }).join('');
  box.querySelectorAll('button[data-g]').forEach(function (b) {
    b.addEventListener('click', function () { editGym(admGyms.find(function (g) { return g.id === b.getAttribute('data-g'); })); });
  });
}
function editGym(g) {
  g = g || {};
  const n = (g.name && typeof g.name === 'object') ? g.name : { ar: g.name || '' };
  const tier = g.tier || 1;
  const body = shell(g.id ? T('adm_edit') + ' · ' + gymName(g) : T('adm_add_gym'),
    field('ag-nar', T('adm_name_ar'), n.ar) + field('ag-nen', T('adm_name_en'), n.en) +
    field('ag-area', T('adm_area'), g.area) + field('ag-city', T('adm_city'), g.city) +
    '<label class="ag-f"><span>' + esc(T('adm_tier')) + '</span><select id="ag-tier">' + [1, 2, 3].map(function (k) { return '<option value="' + k + '"' + (k === tier ? ' selected' : '') + '>' + esc(T('tier' + k)) + '</option>'; }).join('') + '</select></label>' +
    field('ag-cr', T('adm_credits'), g.credits || tier, 'number') +
    '<label class="ag-f"><span>' + esc(T('adm_staff')) + '</span><textarea id="ag-staff" rows="3" dir="ltr">' + esc((g.staff || []).join('\n')) + '</textarea></label>' +
    '<label class="ag-chk"><input id="ag-act" type="checkbox"' + (g.active === false ? '' : ' checked') + '> ' + esc(T('adm_active_lbl')) + '</label>' +
    '<p class="ag-msg" id="ag-gmsg"></p>' +
    '<div style="display:flex;gap:8px;margin-top:10px"><button type="button" class="ag-btn pri" id="ag-gsave">' + esc(T('adm_save')) + '</button><button type="button" class="ag-btn" id="ag-gback">' + esc(T('adm_cancel')) + '</button></div>');
  const sel = body.querySelector('#ag-tier');
  const cr = body.querySelector('#ag-cr');
  cr.min = '1'; cr.step = '1';
  sel.addEventListener('change', function () { cr.value = sel.value; });
  body.querySelector('#ag-gback').addEventListener('click', openAdmin);
  body.querySelector('#ag-gsave').addEventListener('click', async function () {
    const msg = body.querySelector('#ag-gmsg');
    const ar = body.querySelector('#ag-nar').value.trim();
    if (!ar) { msg.textContent = T('adm_need_name'); return; }
    const staff = body.querySelector('#ag-staff').value.split(/[\s,;،]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean);
    const bad = staff.find(function (x) { return !EMAIL_RE.test(x); });
    if (bad) { msg.textContent = T('adm_bad_email', { e: bad }); return; }
    const data = {
      name: { ar: ar.slice(0, 80), en: body.querySelector('#ag-nen').value.trim().slice(0, 80) },
      area: body.querySelector('#ag-area').value.trim().slice(0, 80),
      city: body.querySelector('#ag-city').value.trim().slice(0, 60),
      tier: Number(sel.value) || 1,
      credits: Math.max(1, Math.round(Number(cr.value) || 1)),
      staff: staff.filter(function (x, i) { return staff.indexOf(x) === i; }),
      active: body.querySelector('#ag-act').checked,
      updatedAt: serverTimestamp(),
      updatedBy: myEmail()
    };
    const ref = g.id ? doc(F().db, 'gyms', g.id) : doc(collection(F().db, 'gyms'));
    if (!g.id) data.createdAt = serverTimestamp();
    try { await setDoc(ref, data, { merge: true }); } catch (e) { msg.textContent = T('adm_save_fail'); return; }
    deskGyms = null;
    openAdmin();
  });
}
async function findMember() {
  const out = root && root.querySelector('#ag-mem');
  const qEl = root && root.querySelector('#ag-q');
  if (!out || !qEl) return;
  const q = qEl.value.trim();
  if (!q) return;
  out.textContent = '…';
  const db = F().db;
  let code = '';
  try {
    if (q.indexOf('@') !== -1) {
      const c = await getDoc(doc(db, 'clients', q.toLowerCase()));
      code = c.exists() ? (c.data().gymPassCode || '') : '';
      if (!c.exists()) { out.textContent = T('adm_not_found'); return; }
      if (!code) { out.textContent = T('adm_no_card'); return; }
    } else {
      code = q.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!validCode(code)) { out.textContent = T('adm_not_found'); return; }
    }
    const ps = await getDoc(doc(db, 'gymPass', code));
    if (!ps.exists()) { out.textContent = q.indexOf('@') !== -1 ? T('adm_no_card') : T('adm_not_found'); return; }
    const p = ps.data();
    const used = (p.used && p.used[String(monthNum(Date.now()))]) || 0;
    out.innerHTML = '<div class="ag-li"><span><b>' + esc(p.name || '') + '</b></span><span dir="ltr">' + esc(code) + '</span></div>' +
      field('ag-mon', T('adm_monthly'), p.monthly == null ? 8 : p.monthly, 'number') +
      '<p class="ag-note">' + esc(T('adm_used', { n: used })) + '</p>' +
      '<label class="ag-chk"><input id="ag-pon" type="checkbox"' + (p.active === false ? '' : ' checked') + '> ' + esc(T('adm_pass_on')) + '</label>' +
      '<p class="ag-msg" id="ag-mmsg"></p><button type="button" class="ag-btn pri" id="ag-msave">' + esc(T('adm_save')) + '</button>';
    out.querySelector('#ag-mon').min = '0';
    out.querySelector('#ag-msave').addEventListener('click', async function () {
      const m = out.querySelector('#ag-mmsg');
      const monthly = Math.max(0, Math.round(Number(out.querySelector('#ag-mon').value) || 0));
      try {
        await setDoc(doc(db, 'gymPass', code), { monthly: monthly, active: out.querySelector('#ag-pon').checked }, { merge: true });
        m.textContent = T('adm_saved');
      } catch (e) { m.textContent = T('adm_save_fail'); }
    });
  } catch (e) { out.textContent = T('adm_load_fail'); }
}
async function monthReport() {
  const box = root && root.querySelector('#ag-month');
  if (!box) return;
  let docs;
  try { docs = (await getDocs(query(collection(F().db, 'gymVisits'), where('month', '==', monthNum(Date.now()))))).docs; }
  catch (e) { box.textContent = T('adm_load_fail'); return; }
  if (!docs.length) { box.textContent = T('adm_month_none'); return; }
  const by = {};
  docs.forEach(function (d) {
    const v = d.data();
    const k = v.gymId || '?';
    by[k] = by[k] || { name: v.gymName || k, n: 0, c: 0 };
    by[k].n++; by[k].c += Number(v.credits) || 0;
  });
  box.innerHTML = Object.keys(by).map(function (k) {
    return '<div class="ag-li"><span>' + esc(by[k].name) + '</span><span>' + esc(T('adm_visits_n', { n: by[k].n, c: by[k].c })) + '</span></div>';
  }).join('');
}
function decorateAdmin() {
  const scr = document.getElementById('admin-panel-screen');
  if (!scr) return;
  let box = document.getElementById('ag-admin-entry');
  if (!box) {
    box = document.createElement('div');
    box.id = 'ag-admin-entry';
    box.className = 'ag-entry';
    box.innerHTML = ICON_PASS + '<div class="ag-et"><b></b><small></small></div><button type="button"></button>';
    box.querySelector('button').addEventListener('click', openAdmin);
    const tabs = document.getElementById('admin-tabs');
    if (tabs && tabs.parentNode === scr) scr.insertBefore(box, tabs.nextSibling); else scr.appendChild(box);
    css();
  }
  box.querySelector('b').textContent = T('adm_entry_title');
  box.querySelector('small').textContent = T('adm_entry_sub');
  box.querySelector('button').textContent = T('adm_entry_btn');
}

function wantsDesk() {
  try { return new URL(location.href).searchParams.get('gymdesk') === '1'; } catch (e) { return false; }
}

function init() {
  decorate();
  decorateAdmin();
  let t = 0;
  new MutationObserver(function () {
    if (t) return;
    t = setTimeout(function () { t = 0; decorate(); decorateAdmin(); }, 400);
  }).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(function () { decorate(); decorateAdmin(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (wantsDesk()) {
    let tries = 0;
    const iv = setInterval(function () {
      tries++;
      const f = F();
      if (f && f.auth.currentUser) { clearInterval(iv); setTimeout(openDesk, 800); }
      else if (tries > 200) clearInterval(iv);
    }, 1500);
  }
  /* نتخلص من نسخة النادي المحفوظة إن خرج المستخدم */
  const f = F();
  if (f) onAuthStateChanged(f.auth, function () { deskGyms = null; deskFor = ''; });
}

window.ADAM_GYM = {
  openCard: openCard, openDesk: openDesk, openAdmin: openAdmin, checkIn: checkIn, close: close,
  /* للاختبار */
  _t: { parsePass: parsePass, verifyPass: verifyPass, sign: sign, makeKeys: makeKeys, passUrl: passUrl, windowOf: windowOf, newCode: newCode, validCode: validCode, dayNum: dayNum, monthNum: monthNum, shortName: shortName }
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
