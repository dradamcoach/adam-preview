/* adam-role-pill.js
   حبّة الأدوار — للحسابات اللي ليها أكتر من دور (عميل + متجر).
   ------------------------------------------------------------
   - بتظهر في أعلى الشمال جنب حبّة اللغة، وبس لو الحساب عنده دورين.
     حساب بدور واحد مش بيشوف حاجة، ومفيش أي حاجة بتتغير عنده.
   - الضغط عليها بيفتح شيت بالأدوار، والدور الحالي عليه علامة.
   - العلامة (badge) بتحمل عدد الحاجات المستنية في الدور التاني.
     بتحسب إشعارات غير مقروءة بس، وبتظهر في الشيل اللي الحاجات دي
     مستخبية فيه: وإنت في المتجر، إشعارات تطبيقك مستخبية ورا اللوحة،
     فالحبّة بتوريك العدد. وإنت في التطبيق، جرس الإشعارات شايفها أصلًا.
   - العرض ثابت: العلامة برّه صندوق الحبّة، فعرضها ما بيتغيّرش لما
     يوصل إشعار جديد.
   - الأدوار اللي بتتبدّل هنا: عميل ومتجر. المدرب مش موجود لأن تبديله
     محتاج إعادة توجيه كاملة في app.js، ومش بنحط زرار مش بيعمل حاجة.
*/
import { getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, getDoc, collection, query, where, getCountFromServer } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const TXT = {
  ar: {
    client: 'عميل', company: 'متجر', switch_title: 'التنقّل بين الأدوار',
    current: 'الحالي', open: 'فتح', pill: 'تبديل الدور'
  },
  en: {
    client: 'Client', company: 'Store', switch_title: 'Switch role',
    current: 'Current', open: 'Open', pill: 'Switch role'
  }
};

let email = '';
let hasClient = false;
let hasCompany = false;
let otherCount = 0;
let pill = null;
let sheet = null;
let seq = 0;
let loadedFor = '';   /* الحساب اللي قرينا أدواره خلاص — مش بنعيد القراية لنفس الحساب */

function lang() { return document.documentElement.lang === 'en' ? 'en' : 'ar'; }
function T(key) { return (TXT[lang()] || TXT.ar)[key]; }
function storeOpen() { return !!(window.ADAM_COMPANY && window.ADAM_COMPANY.isOpen && window.ADAM_COMPANY.isOpen()); }
function roleNow() { return storeOpen() ? 'company' : 'client'; }

/* ===== ستايل الحبّة والشيت — بيتحط مرة واحدة ===== */
function injectStyle() {
  if (document.getElementById('arp-style')) return;
  const s = document.createElement('style');
  s.id = 'arp-style';
  s.textContent =
    '#adam-role-pill{position:fixed;top:14px;left:64px;z-index:100002;display:none;align-items:center;gap:6px;height:36px;min-width:80px;padding:0 12px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#e8f2ec;font:600 12.5px Cairo,system-ui;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);cursor:pointer}' +
    '#adam-role-pill.arp-on{display:inline-flex}' +
    '#adam-role-pill .arp-dot{width:7px;height:7px;border-radius:50%;background:#22c55e;display:inline-block;flex:none}' +
    '#adam-role-pill .arp-chev{opacity:.55;font-size:10px}' +
    '#adam-role-pill .arp-badge{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#a3e635;color:#0b1408;font:800 11px/18px Cairo,system-ui;text-align:center;box-shadow:0 0 0 2.5px #080d14}' +
    '#adam-role-pill .arp-badge[hidden]{display:none}' +
    /* في لوحة المتجر، حبّة اللغة وزرار الخروج بيتزحزحوا يمين عشان الحبّة تاخد مكانها */
    'html.arp-store #adam-role-pill{left:16px}' +
    'html.arp-store .cs-panel .at-top{padding-left:96px}' +
    '#adam-role-sheet{position:fixed;inset:0;z-index:100003;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}' +
    '#adam-role-sheet .arp-card{width:100%;background:#0f1620;border-radius:22px 22px 0 0;padding:12px 14px 20px;border-top:1px solid rgba(255,255,255,.08)}' +
    '#adam-role-sheet .arp-grab{width:44px;height:4px;border-radius:2px;background:rgba(255,255,255,.18);margin:0 auto 12px}' +
    '#adam-role-sheet .arp-title{font:700 12.5px Cairo,system-ui;color:#93a4b8;margin:0 0 10px}' +
    '#adam-role-sheet .arp-row{display:flex;align-items:center;gap:10px;height:56px;padding:0 10px;border-radius:14px;background:rgba(255,255,255,.03);margin-bottom:8px;border:1px solid rgba(255,255,255,.06);cursor:pointer;width:100%;color:inherit;font-family:inherit}' +
    '#adam-role-sheet .arp-row.arp-cur{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.14);cursor:default}' +
    '#adam-role-sheet .arp-ico{width:30px;height:30px;border-radius:9px;background:rgba(34,197,94,.16);flex:none}' +
    '#adam-role-sheet .arp-name{flex:1;text-align:start;font:600 14px Cairo,system-ui;color:#eaf2ec}' +
    '#adam-role-sheet .arp-cur-tag{color:#22c55e;font:700 12px Cairo,system-ui}' +
    '#adam-role-sheet .arp-open-tag{color:#8aa0b4;font:600 12px Cairo,system-ui}' +
    '#adam-role-sheet .arp-badge{min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:#a3e635;color:#0b1408;font:800 11px/20px Cairo,system-ui;text-align:center}';
  (document.head || document.documentElement).appendChild(s);
}

/* ===== قراية الأدوار ===== */
async function readRoles(user) {
  const mySeq = ++seq;
  if (!user || !user.email) { email = ''; hasClient = false; hasCompany = false; otherCount = 0; loadedFor = ''; paint(); return; }
  const e = user.email.toLowerCase();
  /* نفس الحساب تاني (onAuthStateChanged بتتنادى أكتر من مرة عند الدخول):
     مفيش داعي لقراءتين جداد — بنعيد العدّاد بس. */
  if (e === loadedFor) { email = e; await refreshCount(); paint(); return; }
  let client = false;
  let company = false;
  const fs = getFirestore(getApp());
  try { client = (await getDoc(doc(fs, 'clients', e))).exists(); } catch (err) { client = false; }
  try { const snap = await getDoc(doc(fs, 'companies', e)); company = snap.exists() && snap.data().active === true; } catch (err) { company = false; }
  if (mySeq !== seq) return;
  email = e; hasClient = client; hasCompany = company; loadedFor = e;
  await refreshCount();
  paint();
}

/* عدد الإشعارات اللي الدور التاني مستنيها.
   بنقرا إشعارات الحساب ونعدّ اللي لسه مقروءش — نفس اللي الجرس بيعمله. */
async function refreshCount() {
  if (!email) { otherCount = 0; return; }
  /* الحاجات المستنية بتتشاف من الدور اللي مش إحنا فيه. في المتجر = تطبيقك.
     في التطبيق = المتجر، ولسه مفيش إشعارات متجر في الداتا (الطلبات مش مربوطة
     بالمتجر)، فبتطلع صفر لحد ما ده يتعمل. */
  if (roleNow() !== 'company') { otherCount = 0; return; }
  try {
    const fs = getFirestore(getApp());
    /* count query: بيعدّ على السيرفر من غير ما ينزّل أي مستند.
       قبل كده كان getDocs غير محدود بيقرا كل إشعارات الحساب كل ٦٠ ثانية. */
    const snap = await getCountFromServer(query(collection(fs, 'notifications'),
      where('to', '==', email), where('read', '==', false)));
    otherCount = (snap.data() && snap.data().count) || 0;
  } catch (err) { otherCount = 0; }
}

/* ===== الرسم ===== */
function visible() {
  if (!(hasClient && hasCompany)) return false;
  return storeOpen() || document.body.classList.contains('on-client');
}

function paint() {
  injectStyle();
  if (!pill) {
    pill = document.createElement('button');
    pill.type = 'button';
    pill.id = 'adam-role-pill';
    pill.setAttribute('aria-haspopup', 'dialog');
    pill.addEventListener('click', openSheet);
    document.body.appendChild(pill);
  }
  const on = visible();
  pill.classList.toggle('arp-on', on);
  document.documentElement.classList.toggle('arp-store', on && storeOpen());
  if (!on) { closeSheet(); return; }
  const role = roleNow();
  pill.setAttribute('aria-label', T('pill'));
  pill.innerHTML = '<span class="arp-dot"></span>' + (role === 'company' ? T('company') : T('client')) +
    '<span class="arp-chev">▾</span>' +
    (otherCount > 0 ? '<span class="arp-badge">' + (otherCount > 9 ? '9+' : String(otherCount)) + '</span>' : '');
}

function openSheet() {
  closeSheet();
  const role = roleNow();
  sheet = document.createElement('div');
  sheet.id = 'adam-role-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  const card = document.createElement('div');
  card.className = 'arp-card';
  card.innerHTML = '<div class="arp-grab"></div><p class="arp-title">' + T('switch_title') + '</p>';
  [['client', T('client')], ['company', T('company')]].forEach(function (pair) {
    const key = pair[0];
    const isCur = key === role;
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'arp-row' + (isCur ? ' arp-cur' : '');
    row.innerHTML = '<span class="arp-ico"></span><span class="arp-name">' + pair[1] + '</span>' +
      (isCur ? '<span class="arp-cur-tag">✓ ' + T('current') + '</span>'
             : (key === 'client' && otherCount > 0 ? '<span class="arp-badge">' + otherCount + '</span>'
                                                    : '<span class="arp-open-tag">' + T('open') + '</span>'));
    if (!isCur) row.addEventListener('click', function () { switchTo(key); });
    card.appendChild(row);
  });
  sheet.appendChild(card);
  sheet.addEventListener('click', function (ev) { if (ev.target === sheet) closeSheet(); });
  document.body.appendChild(sheet);
}

function closeSheet() {
  if (sheet) { sheet.remove(); sheet = null; }
}

function switchTo(role) {
  closeSheet();
  if (!window.ADAM_COMPANY) return;
  if (role === 'company') window.ADAM_COMPANY.open();
  else window.ADAM_COMPANY.close();
  refreshCount().then(paint);
  paint();
}

/* ===== التشغيل ===== */
function boot() {
  if (!getApps().length) { setTimeout(boot, 200); return; }
  onAuthStateChanged(getAuth(getApp()), readRoles);
  /* الحبّة بتتغيّر لما اللوحة تفتح أو تقفل، أو لما الشاشة تتغيّر */
  const obs = new MutationObserver(function () { paint(); });
  obs.observe(document.body, { childList: true, attributes: true, attributeFilter: ['class'] });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  setInterval(function () { if (visible()) refreshCount().then(paint); }, 60000);
}
boot();
