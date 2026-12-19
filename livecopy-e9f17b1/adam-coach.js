/* ============================================================
   ADAM — لوحة المدرب بالشكل الجديد (v7)
   ------------------------------------------------------------
   ملف مستقل بيبني شاشات المدرب في طبقة فوق التطبيق:
   عملائي · برنامج العميل (تمرين/تأهيل/علاج طبيعي/تغذية/استشارة/إصابات)
   · المستشار الذكي · لوحة الالتزام · النهاردة · فرق التمرين
   · المتخصصين · بروفايل المتخصص

   قواعد الملف:
   - مابيلمسش app.js ولا index.html ولا adam-v6.*: بيقرا نفس Firestore
     بنفس قواعد الأمان، ويسجّل مساراته في راوتر التطبيق (window.__adamNav).
   - لو الملف مش متحمّل أو وقع، التطبيق القديم شغال زي ما هو (شبكة أمان).
   - التعديل مش هنا: كل شاشة فيها زرار واحد يودّي لمحرر البرنامج القديم
     (اللي بيملكه وكيل باني البرنامج) — العرض بس هنا.
   ============================================================ */
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, getDoc, getDocs, collection, query, where } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { firebaseConfig, COACH_EMAIL } from './firebase-config.js';

/* ---------------- أساسيات ---------------- */

const TTL = 3 * 60 * 1000;            /* صلاحية الكاش: 3 دقايق، وبعده تحديث */
const ADH_DAYS = 7;
const SILENT_DAYS = 3;

function lang() { return (document.documentElement.lang || 'ar') === 'en' ? 'en' : 'ar'; }
function L(ar, en) { return lang() === 'en' ? en : ar; }
function num(v) { const n = Number(v); return isFinite(n) ? n : 0; }
/* عدّ عربي: 1 → «تمرين واحد» · 2 → «تمرينان» (من غير رقم) · 3-10 → «5 تمارين» · 11+ → «15 تمرين» */
function cnt(n, one, dual, few, many) {
  const k = Math.round(Number(n) || 0);
  if (k === 1) return one;
  if (k === 2) return dual;
  if (k >= 3 && k <= 10) return num(k) + ' ' + few;
  return num(k) + ' ' + many;
}
/* للإنجليزي بس: exercise/exercises */
function pl(n, one, few) { return Number(n) === 1 ? one : few; }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function withTimeout(p, ms) {
  return new Promise(function (resolve, reject) {
    const t = setTimeout(function () { reject(new Error('timeout')); }, ms);
    p.then(function (v) { clearTimeout(t); resolve(v); }, function (e) { clearTimeout(t); reject(e); });
  });
}

/* تواريخ: نفس طريقة التطبيق (stamp يومي محلي) */
function pad2(n) { return String(n).padStart(2, '0'); }
function dateStamp(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function todayStamp() { return dateStamp(new Date()); }
function lastDates(count) {
  const out = [];
  const base = new Date();
  base.setHours(12, 0, 0, 0);
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    out.push(dateStamp(d));
  }
  return out;
}
function daysAgo(stamp) {
  if (!stamp) return null;
  const p = String(stamp).split('-');
  if (p.length !== 3) return null;
  const then = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0, 0);
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  return Math.round((now - then) / 86400000);
}
/* ترتيب الأسبوع في التطبيق: الاثنين = 0 (todayIndex = (getDay()+1)%7) */
function weekIndex() { return (new Date().getDay() + 6) % 7; }
function dayName(i) {
  const ar = ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
  const en = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return L(ar[i], en[i]);
}
function shortDate(stamp) {
  if (!stamp) return '';
  const d = new Date(String(stamp) + 'T12:00:00');
  if (isNaN(d.getTime())) return String(stamp);
  const monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return lang() === 'en'
    ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    : d.getDate() + ' ' + monthsAr[d.getMonth()];
}
function agoText(ms) {
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return L('الآن', 'just now');
  if (m < 60) return L('من ' + cnt(m, 'دقيقة واحدة', 'دقيقتين', 'دقايق', 'دقيقة'), m + 'm ago');
  const h = Math.round(m / 60);
  return L('من ' + cnt(h, 'ساعة واحدة', 'ساعتين', 'ساعات', 'ساعة'), h + 'h ago');
}

/* ---------------- أيقونات ---------------- */
const IC = {
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M2.8 19.6c.9-3.4 3.4-5.2 6.2-5.2s5.3 1.8 6.2 5.2"/><path d="M16.2 5.6a3 3 0 0 1 0 5.6M17.6 14.9c2.1.5 3.6 2.1 4.2 4.7"/>',
  chart: '<path d="M3 20h18"/><rect x="5" y="11" width="3.5" height="7" rx="1"/><rect x="10.25" y="7" width="3.5" height="11" rx="1"/><rect x="15.5" y="14" width="3.5" height="4" rx="1"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/>',
  flag: '<path d="M6 21V4h9l-1.5 3.5L15 11H6"/>',
  steth: '<path d="M6 3v5a4 4 0 0 0 8 0V3"/><path d="M10 12v3a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="10" r="2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  refresh: '<path d="M20.2 12a8.2 8.2 0 1 1-2.5-5.9"/><path d="M20.2 4.2v4.6h-4.6"/>',
  chat: '<path d="M4 5.5h16v10.5H9l-4 3.5v-3.5H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  shield: '<path d="M12 3l7 3v5.5c0 4.2-2.9 7.9-7 9-4.1-1.1-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4.5"/>',
  warn: '<path d="M12 4.4 21 19.6H3z"/><path d="M12 9.8v4.2M12 16.6v.1"/>',
  chev: '<path d="M14.5 5 7.5 12l7 7"/>',
  chevL: '<path d="M9.5 5 16.5 12l-7 7"/>',
  edit: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13.5 6.5 17.5 10.5"/>',
  spark: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8z"/>',
  back: '<path d="M20 12H5"/><path d="M11 5 4 12l7 7"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
  fire: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2 1 2 0-3 1-5 2-8z"/>',
  water: '<path d="M12 3.2c3.4 4 5.6 6.6 5.6 9.6a5.6 5.6 0 0 1-11.2 0c0-3 2.2-5.6 5.6-9.6z"/>',
  check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
  dumbbell: '<path d="M3 10.5v3M5.6 8v8M18.4 8v8M21 10.5v3"/><path d="M8.6 6.2v11.6M15.4 6.2v11.6M8.6 12h6.8"/>',
  heart: '<path d="M12 20.2s-7.6-4.6-7.6-10A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.8c0 5.4-7.6 10-7.6 10z"/>',
  apple: '<path d="M12 8.6c-2.6-1.7-6.4-.6-6.4 4.2 0 4.2 2.6 8.2 4.7 8.2.9 0 1.1-.4 1.7-.4s.8.4 1.7.4c2.1 0 4.7-4 4.7-8.2 0-4.8-3.8-5.9-6.4-4.2z"/><path d="M12 8.6c0-2.1 1-3.6 3.1-4.2"/>',
  hand: '<path d="M9 12V5.5a1.3 1.3 0 0 1 2.6 0V11"/><path d="M11.6 11V4.8a1.3 1.3 0 0 1 2.6 0V11"/><path d="M14.2 11V6a1.3 1.3 0 0 1 2.6 0v7.5"/><path d="M16.8 12.5V8.3a1.3 1.3 0 0 1 2.6 0V15c0 3.9-2.4 6.5-6 6.5-2.5 0-4-1-5.4-3l-2.7-4.3c-.5-.8-.2-1.7.5-2.1.7-.4 1.6-.2 2.1.5L9 15"/>',
  band: '<path d="M3 9h18v6H3z"/><path d="M10 9v6M14 9v6"/>',
  note: '<path d="M5 4h9l5 5v11H5z"/><path d="M14 4v5h5"/><path d="M8 13h8M8 16.5h5"/>',
  injury: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  team: '<circle cx="7.5" cy="9" r="2.6"/><circle cx="16.5" cy="9" r="2.6"/><path d="M2.6 19c.7-2.6 2.6-4 4.9-4s4.2 1.4 4.9 4"/><path d="M11.6 19c.7-2.6 2.6-4 4.9-4s4.2 1.4 4.9 4"/>',
  send: '<path d="M4 12l16-8-6 16-3-6z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>'
};
function ic(name, cls) {
  return '<svg class="' + (cls || '') + '" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (IC[name] || '') + '</svg>';
}

/* ---------------- أسماء ---------------- */
let SPORTS_LIST = null;
let SPECIALTIES_MAP = null;
async function libs() {
  if (!SPORTS_LIST) {
    const s = await import('./sports.js');
    SPORTS_LIST = s.SPORTS || [];
  }
  if (!SPECIALTIES_MAP) {
    const p = await import('./providers.js');
    SPECIALTIES_MAP = p.SPECIALTIES || {};
  }
}
const SPORT_AR = {
  gym: ['جيم', 'Gym'], football: ['كرة قدم', 'Football'], running: ['جري', 'Running'],
  cycling: ['دراجات', 'Cycling'], swimming: ['سباحة', 'Swimming'], basketball: ['كرة سلة', 'Basketball'],
  tennis: ['تنس', 'Tennis'], padel: ['بادل', 'Padel'], crossfit: ['كروس فيت', 'CrossFit'],
  boxing: ['ملاكمة', 'Boxing'], general: ['لياقة عامة', 'General'], triathlon: ['ترايثلون', 'Triathlon'],
  rowing: ['تجديف', 'Rowing'], walking: ['مشي', 'Walking'], marathon: ['ماراثون', 'Marathon'],
  volleyball: ['كرة طائرة', 'Volleyball'], handball: ['كرة يد', 'Handball'], martial: ['فنون قتالية', 'Martial arts'],
  weightlifting: ['رفع أثقال', 'Weightlifting'], rehab: ['تأهيل', 'Rehab']
};
function sportName(key) {
  if (!key) return '';
  const found = (SPORTS_LIST || []).filter(function (s) { return s.id === key; })[0];
  if (found) return (found[lang()] || found.ar || found.en || found.name || key);
  const fb = SPORT_AR[key];
  if (fb) return L(fb[0], fb[1]);
  return key;
}
const SPEC_AR = {
  coach: ['مدرب', 'Coach'], doctor: ['طبيب', 'Doctor'], ortho: ['عظام', 'Orthopedics'],
  sports_doctor: ['طب رياضي', 'Sports medicine'], nutrition: ['تغذية', 'Nutrition'],
  physio: ['علاج طبيعي', 'Physiotherapy'], rehab: ['تأهيل', 'Rehab'],
  massage: ['مساج', 'Massage'], psychologist: ['نفسي', 'Psychologist'],
  dentist: ['أسنان', 'Dentist'], physio_doctor: ['طبيب تأهيل', 'Rehab doctor']
};
function specName(key) {
  const s = (SPECIALTIES_MAP || {})[key];
  if (s) return s[lang()] || s.ar || s.en || key;
  const fb = SPEC_AR[key];
  if (fb) return L(fb[0], fb[1]);
  return key;
}
function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '؟';
  return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
}
function avatarHtml(name, photo, cls) {
  return '<span class="ac-ava ' + (cls || '') + '">' + (photo
    ? '<img src="' + esc(photo) + '" alt="">'
    : esc(initials(name))) + '</span>';
}

/* ---------------- الحالة ---------------- */
const state = {
  booted: false,
  ready: false,
  me: '',
  isCoach: false,
  isAdmin: false,
  canClear: false,
  provider: null,
  route: 'clients',
  params: {},
  err: '',
  busy: false,
  q: '',
  filter: 'all',
  shown: 15,
  adhFilter: 'attention',
  tab: 'training',
  day: (new Date().getDay() + 6) % 7,
  nutDay: (new Date().getDay() + 6) % 7,
  advisor: { thread: [], busy: false, msg: '', domain: 'training' }
};

const cache = {
  clients: { data: null, at: 0 },
  staff: { data: null, at: 0 },
  day: {},       /* email -> { progress, foodlog, checkins, health, at, failed } */
  program: {},   /* email -> { workouts, rehab, nutrition, physio, injuries, consults, at } */
  providers: { data: null, at: 0 },
  bookings: { data: null, at: 0 },
  classes: { data: null, at: 0 },
  me: { data: null, at: 0 },  /* مستند providers/{email} بتاع الحساب نفسه */
  payment: { data: null, at: 0 }   /* مستند settings/payment — نفس اللي الشاشة القديمة بتقراه */
};

/* ---------------- فايربيس ---------------- */
let app = null;
let db = null;
let auth = null;
try {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
} catch (e) {
  try { app = getApp(); db = getFirestore(app); auth = getAuth(app); } catch (e2) { app = null; }
}

/* ---------------- قراءة البيانات ---------------- */
function isAdminData(p) {
  if (!p) return false;
  return !!p.isAdminTeam;
}

async function boot() {
  if (!auth) { state.err = L('لا يوجد اتصال بقاعدة البيانات', 'No database connection'); state.booted = true; return; }
  onAuthStateChanged(auth, async function (user) {
    if (!user || !user.email) { state.booted = true; state.ready = false; return; }
    const email = String(user.email).toLowerCase();
    state.me = email;
    try {
      const snap = await withTimeout(getDoc(doc(db, 'providers', email)), 15000);
      const data = snap.exists() ? snap.data() : null;
      state.provider = data;
      const specs = data ? (Array.isArray(data.specialties) && data.specialties.length ? data.specialties.slice() : (data.specialty ? [data.specialty] : [])) : [];
      /* المالك هو المالك سواء عنده مستند في providers أو لأ — نفس isLegacyCoachAccount
         في التطبيق القديم. الشرط القديم (!data && ...) كان بيحوّل المالك لمدرب عادي
         لما يتعمل له مستند متخصص، فكان يشوف 11 عميل من 55 والفرق تطلع فاضية. */
      const legacy = email === COACH_EMAIL.toLowerCase();
      state.isAdmin = legacy || isAdminData(data);
      state.isCoach = legacy || specs.indexOf('coach') !== -1 || state.isAdmin;
      state.canClear = state.isAdmin || specs.some(function (k) { return k === 'doctor' || k === 'ortho' || k === 'sports_doctor' || k === 'physio_doctor'; });
      state.booted = true;
      state.ready = true;
      libs().then(function () { if (root && !root.hidden) render(); }).catch(function () {});
      maybeAutoOpen();
      syncDoor();
      if (!rootHidden()) render();
    } catch (e) {
      /* فشل قراءة المتخصص: مش بنعرض لوحة المدرب لحد ما نتأكد من الصلاحية */
      state.booted = true;
      state.err = L('تعذّر التحقق من صلاحيات الحساب', 'Could not verify account access');
    }
  });
}

async function loadClients(force) {
  if (!force && cache.clients.data && Date.now() - cache.clients.at < TTL) return cache.clients.data;
  let snap;
  if (state.isAdmin) snap = await withTimeout(getDocs(collection(db, 'clients')), 30000);
  else snap = await withTimeout(getDocs(query(collection(db, 'clients'), where('coachEmail', '==', state.me))), 30000);
  const list = snap.docs.map(function (d) {
    const v = d.data() || {};
    const photo = (typeof v.photo === 'string' && /^(data:image\/|https:\/\/)/.test(v.photo)) ? v.photo : '';
    return {
      email: d.id,
      name: v.name || d.id,
      sport: v.sport || '',
      gender: v.gender || '',
      photo: photo,
      createdAt: String(v.createdAt || v.trialStartedAt || ''),
      coachEmail: String(v.coachEmail || COACH_EMAIL).toLowerCase()
    };
  });
  /* مدرب غير الإدارة: يستبعد أي عميل مش بتاعه (نفس فلتر التطبيق القديم) */
  const mine = state.isAdmin ? list : list.filter(function (c) { return !c.coachEmail || c.coachEmail === state.me; });
  mine.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), lang()); });
  cache.clients = { data: mine, at: Date.now() };
  return mine;
}

/* مستند rehab بتاع العميل — منه سجل التقييمات وصور التأهيل */
async function loadRehab(email) {
  var em = String(email || '');
  if (!em) return null;
  var key = 'rehab:' + em;
  if (!cache.rehab) cache.rehab = {};
  var c = cache.rehab[key];
  if (c && Date.now() - c.at < TTL) return c.data;
  var d = await readDoc('rehab', em).catch(function () { return null; });
  cache.rehab[key] = { data: d, at: Date.now() };
  return d;
}

/* مستند المتخصص بتاع الحساب نفسه — منه حالة الاشتراك وتاريخه */
/* وسائل الدفع الحقيقية (فودافون كاش / إنستاباي / تحويل بنكي) — نفس مستند
   settings/payment اللي fetchPaymentSettings في app.js بتقراه. مفيش أرقام
   مكتوبة في الكود. */
async function loadPayment(force) {
  if (!force && cache.payment.data && Date.now() - cache.payment.at < TTL) return cache.payment.data;
  var d = await readDoc('settings', 'payment').catch(function () { return null; });
  cache.payment = { data: d, at: Date.now() };
  return d;
}

async function loadMyProvider(force) {
  if (!state.me) return null;
  if (!force && cache.me.data && Date.now() - cache.me.at < TTL) return cache.me.data;
  const d = await readDoc('providers', state.me).catch(function () { return null; });
  cache.me = { data: d, at: Date.now() };
  return d;
}

/* حجوزات المتخصص/المدرب — نفس مجموعة bookings اللي شاشة الحجوزات القديمة بتقراها */
async function loadBookings(force) {
  if (!force && cache.bookings.data && Date.now() - cache.bookings.at < TTL) return cache.bookings.data;
  let snap;
  try {
    snap = await withTimeout(getDocs(state.isAdmin
      ? collection(db, 'bookings')
      : query(collection(db, 'bookings'), where('providerEmail', '==', state.me)), 30000));
  } catch (e) {
    cache.bookings = { data: [], at: Date.now(), failed: true };
    return [];
  }
  const list = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
    .filter(function (b) { return state.isAdmin || b.providerEmail === state.me; })
    .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  cache.bookings = { data: list, at: Date.now() };
  return list;
}

/* حصص المجموعة — نفس مجموعة classes */
async function loadClasses(force) {
  if (!force && cache.classes.data && Date.now() - cache.classes.at < TTL) return cache.classes.data;
  let snap;
  try {
    snap = await withTimeout(getDocs(collection(db, 'classes')), 30000);
  } catch (e) {
    cache.classes = { data: [], at: Date.now(), failed: true };
    return [];
  }
  const list = snap.docs.map(function (d) {
    const v = d.data() || {};
    if (!Array.isArray(v.members)) v.members = [];
    if (!Array.isArray(v.exercises)) v.exercises = [];
    v.id = d.id;
    return v;
  });
  cache.classes = { data: list, at: Date.now() };
  return list;
}

async function loadStaff(force) {
  if (!force && cache.staff.data && Date.now() - cache.staff.at < TTL) return cache.staff.data;
  const out = { injuries: [], consults: [], clearance: [], at: Date.now(), failed: false };
  const jobs = [];
  jobs.push((state.isAdmin
    ? getDocs(collection(db, 'injuryReports'))
    : getDocs(query(collection(db, 'injuryReports'), where('staff', 'array-contains', state.me)))
  ).then(function (s) {
    out.injuries = s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
  }).catch(function () { out.failed = true; }));
  jobs.push((state.isAdmin
    ? getDocs(collection(db, 'consultRequests'))
    : getDocs(query(collection(db, 'consultRequests'), where('providerEmail', '==', state.me)))
  ).then(function (s) {
    out.consults = s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
  }).catch(function () { out.failed = true; }));
  if (state.canClear) {
    jobs.push(getDocs(query(collection(db, 'consultRequests'), where('kind', '==', 'clearance'))).then(function (s) {
      out.clearance = s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
    }).catch(function () { out.failed = true; }));
  }
  await Promise.all(jobs);
  cache.staff = { data: out, at: Date.now() };
  return out;
}

function blankHealth() {
  return { conditions: [], pregnancy: { active: false, week: 0 }, postpartum: false, note: '', clearance: { status: 'none', by: '', at: '', note: '' } };
}
function normHealth(d) {
  const h = blankHealth();
  if (!d) return h;
  if (Array.isArray(d.conditions)) h.conditions = d.conditions.slice();
  if (d.pregnancy && typeof d.pregnancy === 'object') { h.pregnancy.active = !!d.pregnancy.active; h.pregnancy.week = num(d.pregnancy.week); }
  h.postpartum = !!d.postpartum;
  h.note = String(d.note || '');
  if (d.clearance && typeof d.clearance === 'object') {
    h.clearance.status = String(d.clearance.status || 'none');
    h.clearance.by = String(d.clearance.by || '');
    h.clearance.at = String(d.clearance.at || '');
    h.clearance.note = String(d.clearance.note || '');
  }
  return h;
}

async function readDoc(coll, id) {
  const snap = await withTimeout(getDoc(doc(db, coll, id)), 20000);
  return snap.exists() ? snap.data() : null;
}

async function loadDay(email, force) {
  const c = cache.day[email];
  if (!force && c && Date.now() - c.at < TTL) return c;
  const out = { progress: null, foodlog: null, checkins: null, health: blankHealth(), at: Date.now(), failed: false };
  const safe = function (coll) {
    return readDoc(coll, email).catch(function () { out.failed = true; return null; });
  };
  const res = await Promise.all([safe('progress'), safe('foodlog'), safe('checkins'), safe('health')]);
  out.progress = res[0];
  out.foodlog = res[1];
  out.checkins = res[2];
  out.health = normHealth(res[3]);
  cache.day[email] = out;
  return out;
}

/* تحميل بيانات اليوم لكل العملاء على دفعات — أول دفعة تتعرض على طول */
async function loadDaysBatch(emails, onBatch) {
  const SIZE = 10;
  for (let i = 0; i < emails.length; i += SIZE) {
    const part = await Promise.all(emails.slice(i, i + SIZE).map(function (em) {
      return loadDay(em).then(function (d) { return { email: em, data: d }; });
    }));
    if (onBatch) onBatch(part);
  }
}

async function loadProgram(email, force) {
  const c = cache.program[email];
  if (!force && c && Date.now() - c.at < TTL) return c;
  const out = { workouts: null, rehab: null, nutrition: null, physio: null, injuries: [], consults: [], note: null, at: Date.now(), failed: false };
  const safeDoc = function (coll) { return readDoc(coll, email).catch(function () { out.failed = true; return null; }); };
  const safeQuery = function (coll, field) {
    return getDocs(query(collection(db, coll), where(field, '==', email)))
      .then(function (s) { return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }); })
      .catch(function () { return []; });
  };
  const res = await Promise.all([
    safeDoc('workouts'), safeDoc('rehab'), safeDoc('nutrition'), safeDoc('physio'),
    safeQuery('injuryReports', 'clientEmail'), safeQuery('consultRequests', 'clientEmail'),
    readDoc('consultNotes', email + '__' + state.me).catch(function () { return null; })
  ]);
  out.workouts = res[0];
  out.rehab = res[1];
  out.nutrition = res[2];
  out.physio = res[3];
  out.injuries = res[4].sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  out.consults = res[5].sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  out.note = res[6] || null;
  cache.program[email] = out;
  return out;
}

/* ---------------- حساب الالتزام (نفس منطق التطبيق) ---------------- */
function adherenceFor(progressData, logData, dates) {
  const history = (progressData && Array.isArray(progressData.history)) ? progressData.history : [];
  const days = (logData && logData.days) ? logData.days : {};
  let trained = 0, logged = 0, waterSum = 0, waterDays = 0, last = null;
  const strip = [];
  dates.forEach(function (st) {
    const didTrain = history.indexOf(st) !== -1;
    const e = days[st];
    const didLog = !!(e && ((e.eaten && e.eaten.length) || (e.extra && e.extra.length)));
    const didWater = !!(e && num(e.water) > 0);
    if (didTrain) trained += 1;
    if (didLog) logged += 1;
    if (didWater) { waterSum += num(e.water); waterDays += 1; }
    if (didTrain || didLog || didWater) last = st;
    strip.push(didTrain ? 't' : (didLog ? 'l' : (didWater ? 'w' : '')));
  });
  const silence = last ? daysAgo(last) : null;
  const score = Math.round(((trained + logged) / (dates.length * 2)) * 100);
  let s = 'active';
  if (silence === null || silence > SILENT_DAYS) s = 'silent';
  else if (score < 50) s = 'slipping';
  return { trained: trained, logged: logged, water: waterDays ? Math.round(waterSum / waterDays) : 0, lastStamp: last, silence: silence, score: score, state: s, strip: strip };
}

function checkinInfo(checkins, dates) {
  const plus = checkins && checkins.plus;
  if (!plus || !plus.checkins) return null;
  const keys = Object.keys(plus.checkins).sort();
  if (!keys.length) return null;
  const recent = keys.filter(function (k) { return dates.indexOf(k) !== -1; });
  const lastKey = keys[keys.length - 1];
  const last = plus.checkins[lastKey] || {};
  const pains = Array.isArray(plus.pain) ? plus.pain : [];
  const lastPain = pains.length ? pains[pains.length - 1] : null;
  const rawScore = last.score;
  const sc = (rawScore === null || rawScore === undefined || rawScore === '') ? NaN : Number(rawScore);
  return {
    days: recent.length,
    score: isFinite(sc) ? sc : null,
    date: lastKey,
    pain: lastPain ? num(lastPain.level) : null,
    painDate: lastPain ? String(lastPain.date || lastPain.at || '').slice(0, 10) : ''
  };
}

function foodKcal(entry) {
  if (!entry) return 0;
  const sum = function (list) {
    return (list || []).reduce(function (acc, it) {
      if (!it) return acc;
      if (it.kcal != null) return acc + num(it.kcal);
      const c100 = num(it.c100);
      const grams = num(it.grams);
      return acc + (c100 && grams ? (c100 * grams) / 100 : 0);
    }, 0);
  };
  return Math.round(sum(entry.eaten) + sum(entry.extra));
}

function todayInfo(dayData) {
  const t = todayStamp();
  const prog = dayData.progress || {};
  const sets = prog.date === t && Array.isArray(prog.done) ? prog.done.length : 0;
  const fl = (dayData.foodlog && dayData.foodlog.days) ? dayData.foodlog.days[t] : null;
  const water = fl ? num(fl.water) : 0;
  const kcal = foodKcal(fl);
  const ck = checkinInfo(dayData.checkins, [t]);
  return { sets: sets, water: water, kcal: kcal, checkin: ck && ck.date === t ? ck : null };
}

function healthItems(health) {
  const out = [];
  if (!health) return out;
  (health.conditions || []).forEach(function (k) {
    const c = (window.__acConditions || {})[k] || {};
    out.push({ key: k, name: c[lang()] || c.ar || c.en || k, clearance: !!c.clearance });
  });
  if (health.pregnancy && health.pregnancy.active) out.push({ key: 'pregnancy', name: L('حمل', 'Pregnancy'), clearance: true, week: health.pregnancy.week });
  if (health.postpartum) out.push({ key: 'postpartum', name: L('بعد الولادة', 'Postpartum'), clearance: true });
  return out;
}

/* ---------------- الهيكل ---------------- */
let root = null;
let returnBtn = null;

function ensureRoot() {
  if (root) return root;
  root = document.createElement('div');
  root.className = 'ac-app';
  root.id = 'ac-app';
  root.hidden = true;
  root.innerHTML = '<div class="ac-top" id="ac-top"></div>'
    + '<div class="ac-scroll" id="ac-scroll"></div>'
    + '<nav class="ac-nav" id="ac-nav"></nav>';
  document.body.appendChild(root);
  root.addEventListener('click', onClick);
  root.addEventListener('input', onInput);
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'ac-search') { state.q = e.target.value; renderList(); }
  });

  returnBtn = document.createElement('button');
  returnBtn.id = 'ac-return';
  returnBtn.type = 'button';
  returnBtn.innerHTML = ic('back') + '<span>' + esc(L('لوحة المدرب', 'Coach dashboard')) + '</span>';
  returnBtn.addEventListener('click', function () { show(state.route, state.params); });
  document.body.appendChild(returnBtn);
  return root;
}

function rootHidden() { return !root || root.hidden; }

function show(route, params) {
  ensureRoot();
  if (route && route !== state.route) state.q = '';
  state.route = route || 'clients';
  state.params = params || {};
  root.hidden = false;
  document.body.classList.add('ac-on');
  returnBtn.classList.remove('on');
  render();
  refresh();
  syncDoor();
}

function hide() {
  if (!root) return;
  root.hidden = true;
  document.body.classList.remove('ac-on');
  if (state.ready) returnBtn.classList.add('on');
  /* B7: الرجوع من اللوحة كان بيسيب التطبيق القديم على شاشة الدخول والمدرب
     داخل. لو التصميم الجديد مركّب، بنرجّعه هو بدل شاشة الدخول. */
  try {
    var vm = document.getElementById('adam-v6-mount');
    var login = document.getElementById('login-screen');
    var signedIn = window.__ADAM_SIGNED_OUT !== true &&
      (window.__ADAM_SEEN_IN === true || !!state.me);
    if (signedIn && vm && vm.children.length) {
      vm.hidden = false;
      document.body.classList.add('v6-on');
      window.__ADAM_V6_LATCH = false;
      if (login && !login.classList.contains('hidden')) login.classList.add('hidden');
    }
  } catch (eH) {}
  syncDoor();
}

function navItems() {
  return [
    { key: 'clients', icon: 'users', ar: 'عملائي', en: 'Clients' },
    { key: 'adherence', icon: 'chart', ar: 'الالتزام', en: 'Adherence' },
    { key: 'today', icon: 'sun', ar: 'اليوم', en: 'Today' },
    { key: 'squads', icon: 'team', ar: 'فرق التمرين', en: 'Squads' }
  ];
}

function navHtml() {
  const active = (state.route === 'provider' ? 'providers' : state.route);
  return navItems().map(function (it) {
    return '<button type="button" class="ac-navbtn' + (active === it.key ? ' on' : '') + '" data-act="nav" data-route="' + it.key + '">'
      + ic(it.icon) + '<span>' + esc(L(it.ar, it.en)) + '</span></button>';
  }).join('');
}

/* ---------------- شاشة: عملائي ---------------- */
function staffCounts() {
  const s = cache.staff.data || { injuries: [], consults: [], clearance: [] };
  const inj = {}, con = {}, clr = {};
  (s.injuries || []).forEach(function (r) {
    if ((r.status || 'requested') !== 'requested') return;
    if (r.clientEmail) inj[r.clientEmail] = (inj[r.clientEmail] || 0) + 1;
  });
  (s.consults || []).forEach(function (r) {
    if ((r.status || 'pending') === 'answered') return;
    if (r.clientEmail) con[r.clientEmail] = (con[r.clientEmail] || 0) + 1;
  });
  (s.clearance || []).forEach(function (r) {
    if ((r.status || 'pending') === 'answered') return;
    if (r.clientEmail) clr[r.clientEmail] = (clr[r.clientEmail] || 0) + 1;
  });
  return { inj: inj, con: con, clr: clr };
}

function clientRows() {
  const list = cache.clients.data || [];
  const dates = lastDates(ADH_DAYS);
  const counts = staffCounts();
  return list.map(function (c) {
    const d = cache.day[c.email];
    const adh = d ? adherenceFor(d.progress, d.foodlog, dates) : null;
    const today = d ? todayInfo(d) : null;
    const waiting = (counts.inj[c.email] || 0) + (counts.con[c.email] || 0) + (counts.clr[c.email] || 0);
    const injury = counts.inj[c.email] || 0;
    const stateKey = adh ? adh.state : 'unknown';
    const needsAttention = !adh || stateKey !== 'active' || waiting > 0 || injury > 0;
    return {
      c: c, adh: adh, today: today, waiting: waiting, injury: injury,
      state: stateKey, attention: needsAttention, loaded: !!d
    };
  });
}

const STATE_ORDER = { unknown: 0, silent: 0, slipping: 1, active: 2 };

function sortRows(rows) {
  return rows.slice().sort(function (a, b) {
    if (a.attention !== b.attention) return a.attention ? -1 : 1;
    const o = STATE_ORDER[a.state] - STATE_ORDER[b.state];
    if (o !== 0) return o;
    return String(a.c.name).localeCompare(String(b.c.name), lang());
  });
}

function filterRows(rows) {
  const q = String(state.q || '').trim().toLowerCase();
  const newCut = dateStamp(new Date(Date.now() - 14 * 86400000));
  return rows.filter(function (r) {
    if (q && String(r.c.name).toLowerCase().indexOf(q) === -1 && r.c.email.indexOf(q) === -1) return false;
    if (state.filter === 'attention') return r.attention;
    if (state.filter === 'injury') return r.injury > 0;
    if (state.filter === 'new') return r.c.createdAt && r.c.createdAt.slice(0, 10) >= newCut;
    if (state.filter.indexOf('sport:') === 0) return r.c.sport === state.filter.slice(6);
    return true;
  });
}

function stripHtml(adh) {
  if (!adh) return '<span class="ac-strip">' + '<i class="ac-dot"></i>'.repeat(7) + '</span>';
  const t = todayStamp();
  const dates = lastDates(ADH_DAYS);
  return '<span class="ac-strip">' + adh.strip.map(function (s, i) {
    const today = dates[i] === t ? ' today' : '';
    return '<i class="ac-dot ' + s + today + '"></i>';
  }).join('') + '</span>';
}

function statePill(row) {
  if (!row.loaded) return '<span class="ac-pill mut">' + esc(L('جارٍ التحميل', 'Loading')) + '</span>';
  if (row.today && row.today.sets > 0) return '<span class="ac-pill ok">' + esc(L('تمرّن اليوم', 'Trained today')) + '</span>';
  if (row.state === 'silent') {
    const d = row.adh && row.adh.silence != null ? row.adh.silence : null;
    return '<span class="ac-pill bad">' + esc(d == null ? L('بلا نشاط', 'Silent') : L('بلا نشاط ' + d + ' أيام', d + 'd silent')) + '</span>';
  }
  return '';
}

function clientsChips(rows) {
  const newCut = dateStamp(new Date(Date.now() - 14 * 86400000));
  const chips = [
    { key: 'all', ar: 'الكل', en: 'All', n: rows.length },
    { key: 'attention', ar: 'بحاجة للمتابعة', en: 'Needs follow-up', n: rows.filter(function (r) { return r.attention; }).length },
    { key: 'injury', ar: 'إصابة', en: 'Injured', n: rows.filter(function (r) { return r.injury > 0; }).length },
    { key: 'new', ar: 'عملاء جدد', en: 'New clients', n: rows.filter(function (r) { return r.c.createdAt && r.c.createdAt.slice(0, 10) >= newCut; }).length }
  ];
  const sports = {};
  rows.forEach(function (r) { if (r.c.sport) sports[r.c.sport] = (sports[r.c.sport] || 0) + 1; });
  Object.keys(sports).sort(function (a, b) { return sports[b] - sports[a]; }).slice(0, 3).forEach(function (sp) {
    if (sports[sp] < 2) return;
    chips.push({ key: 'sport:' + sp, ar: sportLabel(sp), en: sportLabel(sp), n: sports[sp] });
  });
  return chips.filter(function (ch) { return ch.key === 'all' || ch.n > 0; }).map(function (ch) {
    return '<button type="button" class="ac-chip' + (state.filter === ch.key ? ' on' : '') + '" data-act="filter" data-key="' + esc(ch.key) + '">'
      + esc(L(ch.ar, ch.en)) + ' <b>' + ch.n + '</b></button>';
  }).join('');
}

function clientRowHtml(row) {
  const c = row.c;
  const sp = sportLabel(c.sport);
  const meta = [sp ? L('رياضة ' + sp, 'Sport: ' + sp) : '', row.adh && row.adh.lastStamp ? L('آخر نشاط ' + shortDate(row.adh.lastStamp), 'Last ' + shortDate(row.adh.lastStamp)) : '']
    .filter(Boolean).join(' · ');
  return '<button type="button" class="ac-row" data-act="client" data-email="' + esc(c.email) + '">'
    + avatarHtml(c.name, c.photo)
    + '<span class="ac-main">'
    + '<span class="ac-name">' + esc(c.name) + '</span>'
    + '<span class="ac-meta">' + esc(meta) + '</span>'
    + stripHtml(row.adh)
    + '</span>'
    + '<span class="ac-side">'
    + statePill(row)
    + (row.injury ? '<span class="ac-badge" title="' + esc(L('بلاغ إصابة', 'Injury report')) + '">' + (row.injury > 1 ? row.injury : '!') + '</span>' : '')
    + (row.waiting && !row.injury ? '<span class="ac-badge amber">' + row.waiting + '</span>' : '')
    + '</span>'
    + '</button>';
}

/* رقم كارت: 29 بكسل. كان الصفر بيتكتب كلمة "صفر" عشان الصفر العربي بيترسم نقطة،
   وده مابقاش له لزمة بعد ما الأرقام بقت لاتينية. */
function kpiNum(n) {
  return '<b>' + n + '</b>';
}

/* اسم الرياضة بشكل واضح: جرى/جرو تتكتب جري */
function sportLabel(key) {
  let v = sportName(key) || '';
  v = v.replace(/\u0649$/, '\u064A');
  if (v === '\u062C\u0631\u0648') v = '\u062C\u0631\u064A';
  return v;
}

function clientsScreen() {
  const rows = clientRows();
  const shown = filterRows(sortRows(rows));
  const trained = rows.filter(function (r) { return r.today && r.today.sets > 0; }).length;
  const attention = rows.filter(function (r) { return r.attention; }).length;
  const top = '<div class="ac-top-txt"><small>' + esc(L('لوحة المدرب', 'Coach dashboard')) + '</small>'
    + '<h1>' + esc(L('عملائي', 'My clients')) + '</h1></div>'
    + '<button type="button" class="ac-ibtn" data-act="refresh" title="' + esc(L('تحديث', 'Refresh')) + '">' + ic('refresh') + '</button>'
    + '<button type="button" class="ac-ibtn" data-act="old" title="' + esc(L('التصميم القديم', 'Old design')) + '">' + ic('chevL') + '</button>';

  const body = '<div class="ac-kpis">'
    + '<div class="ac-kpi">' + kpiNum(rows.length) + '<span>' + esc(L('عميل', 'Clients')) + '</span></div>'
    + '<div class="ac-kpi ' + (attention ? 'warn' : 'good') + '">' + kpiNum(attention) + '<span>' + esc(L('بحاجة للمتابعة', 'Needs follow-up')) + '</span></div>'
    + '<div class="ac-kpi good">' + kpiNum(trained) + '<span>' + esc(L('تمرّنوا اليوم', 'Trained today')) + '</span></div>'
    + '</div>'
    + '<div class="ac-search"><span class="ac-search-ic">' + ic('search') + '</span><input id="ac-search" type="search" value="' + esc(state.q) + '" placeholder="' + esc(L('ابحث باسم العميل', 'Search clients')) + '"></div>'
    + '<div class="ac-chips" id="ac-chips">' + clientsChips(rows) + '</div>'
    + '<div class="ac-list" id="ac-list-box">' + listHtml(shown) + '</div>';

  return { top: top, body: body };
}

function listHtml(shown) {
  if (!cache.clients.data) {
    return '<div class="ac-skel"></div><div class="ac-skel"></div><div class="ac-skel"></div><div class="ac-skel"></div>';
  }
  if (!shown.length) {
    return '<div class="ac-empty">' + esc(state.q ? L('لا يوجد عميل بهذا الاسم', 'No client with that name') : L('لا يوجد عملاء في هذا التصنيف', 'No clients in this category')) + '</div>';
  }
  const part = shown.slice(0, state.shown);
  let html = part.map(clientRowHtml).join('');
  if (shown.length > part.length) {
    html += '<button type="button" class="ac-btn ghost wide" data-act="more" style="margin-top:6px">'
      + esc(L('اعرض ' + Math.min(15, shown.length - part.length) + ' إضافيًا', 'Show ' + Math.min(15, shown.length - part.length) + ' more')) + '</button>';
  }
  return html;
}

/* ---------------- شاشة: لوحة الالتزام ---------------- */
function adherenceRows() {
  const rows = clientRows();
  return sortRows(rows);
}

function adherenceScreen() {
  const rows = adherenceRows();
  const total = rows.length;
  const attention = rows.filter(function (r) { return r.attention; }).length;
  const onTrack = rows.filter(function (r) { return r.state === 'active'; }).length;
  const top = '<div class="ac-top-txt"><small>' + esc(L('آخر 7 أيام', 'Last 7 days')) + '</small>'
    + '<h1>' + esc(L('لوحة الالتزام', 'Adherence board')) + '</h1></div>'
    + '<button type="button" class="ac-ibtn" data-act="refresh" title="' + esc(L('تحديث', 'Refresh')) + '">' + ic('refresh') + '</button>';

  const shown = rows.filter(function (r) {
    if (state.adhFilter === 'all') return true;
    if (state.adhFilter === 'attention') return r.attention;
    return r.state === 'active';
  });

  const body = '<div class="ac-kpis">'
    + '<div class="ac-kpi">' + kpiNum(total) + '<span>' + esc(L('عميل', 'Clients')) + '</span></div>'
    + '<div class="ac-kpi ' + (attention ? 'warn' : 'good') + '">' + kpiNum(attention) + '<span>' + esc(L('بحاجة للمتابعة', 'Needs follow-up')) + '</span></div>'
    + '<div class="ac-kpi good">' + kpiNum(onTrack) + '<span>' + esc(L('منتظم', 'On track')) + '</span></div>'
    + '</div>'
    + '<div class="ac-seg">'
    + '<button type="button" class="' + (state.adhFilter === 'attention' ? 'on' : '') + '" data-act="adhfilter" data-key="attention">' + esc(L('بحاجة للمتابعة', 'Needs follow-up')) + '</button>'
    + '<button type="button" class="' + (state.adhFilter === 'all' ? 'on' : '') + '" data-act="adhfilter" data-key="all">' + esc(L('الكل', 'All')) + '</button>'
    + '<button type="button" class="' + (state.adhFilter === 'active' ? 'on' : '') + '" data-act="adhfilter" data-key="active">' + esc(L('منتظم', 'On track')) + '</button>'
    + '</div>'
    + '<div class="ac-list">' + (cache.clients.data ? (shown.length ? shown.map(adhRowHtml).join('') : '<div class="ac-empty">' + esc(L('لا يوجد أحد في هذا التصنيف', 'Nobody in this category')) + '</div>') : '<div class="ac-skel"></div><div class="ac-skel"></div><div class="ac-skel"></div>') + '</div>';
  return { top: top, body: body };
}

function adhRowHtml(row) {
  const a = row.adh;
  const score = a ? a.score : 0;
  const tone = !a ? '' : (row.state === 'silent' ? 'bad' : (row.state === 'slipping' ? 'warn' : ''));
  const meta = a
    ? L('تمرين ' + a.trained + ' من 7 · أكل ' + a.logged + ' من 7 · ماء ' + a.water + ' كوب', 'Workouts ' + a.trained + ' of 7 · Food ' + a.logged + ' of 7 · Water ' + a.water)
    : L('جارٍ التحميل', 'Loading');
  return '<button type="button" class="ac-row" data-act="client" data-email="' + esc(row.c.email) + '">'
    + avatarHtml(row.c.name, row.c.photo)
    + '<span class="ac-main">'
    + '<span class="ac-name">' + esc(row.c.name) + '</span>'
    + '<span class="ac-meta">' + esc(meta) + '</span>'
    + stripHtml(row.adh)
    + '<span class="ac-bar"><i class="' + tone + '" style="width:' + Math.max(2, Math.min(100, score)) + '%"></i></span>'
    + '</span>'
    + '<span class="ac-side">'
    + '<span class="ac-pill ' + (row.state === 'active' ? 'ok' : (row.state === 'silent' ? 'bad' : (row.state === 'slipping' ? 'warn' : 'mut'))) + '">'
    + (a ? score + '%' : '—') + '</span>'
    + (row.waiting ? '<span class="ac-badge amber">' + row.waiting + '</span>' : '')
    + '</span>'
    + '</button>';
}

/* ---------------- شاشة: المتخصصين ---------------- */
async function loadProviders(force) {
  if (!force && cache.providers.data && Date.now() - cache.providers.at < TTL) return cache.providers.data;
  let snap;
  try {
    snap = await withTimeout(getDocs(collection(db, 'providers')), 30000);
  } catch (e) {
    cache.providers = { data: [], at: Date.now(), failed: true };
    throw e;
  }
  const list = snap.docs.map(function (d) {
    const v = d.data() || {};
    const specs = Array.isArray(v.specialties) && v.specialties.length ? v.specialties.slice() : (v.specialty ? [v.specialty] : []);
    const photo = (typeof v.photo === 'string' && /^(data:image\/|https:\/\/)/.test(v.photo)) ? v.photo : '';
    return {
      email: String(d.id || '').toLowerCase(),
      name: v.name || d.id,
      specialties: specs,
      photo: photo,
      isAdminTeam: !!v.isAdminTeam,
      clientsCount: num(v.clientsCount),
      bio: typeof v.bio === 'string' ? v.bio : '',
      city: String(v.city || (v.workplace && v.workplace.city) || ''),
      place: String(v.placeName || (v.workplace && v.workplace.place) || '')
    };
  }).filter(function (p) { return p.specialties.length; });
  list.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), lang()); });
  cache.providers = { data: list, at: Date.now(), failed: false };
  return list;
}

function provSearchMatch(p, q) {
  if (!q) return true;
  if (String(p.name).toLowerCase().indexOf(q) !== -1) return true;
  if (p.email.indexOf(q) !== -1) return true;
  return p.specialties.some(function (k) { return String(specName(k)).toLowerCase().indexOf(q) !== -1; });
}

function provGridHtml() {
  if (!cache.providers.data) return '<div class="ac-skel"></div><div class="ac-skel"></div><div class="ac-skel"></div>';
  if (cache.providers.failed) {
    return '<div class="ac-card"><div class="ac-empty">' + esc(L('تعذّر تحميل قائمة المتخصصين — راجع صلاحيتك ثم حدّث', 'Could not load specialists — check your access and refresh')) + '</div></div>';
  }
  const q = String(state.q || '').trim().toLowerCase();
  const list = cache.providers.data.filter(function (p) { return provSearchMatch(p, q); });
  if (!list.length) {
    return '<div class="ac-empty">' + esc(q ? L('لا يوجد متخصص بهذا الاسم أو التخصص', 'No specialist with that name or specialty') : L('لا يوجد متخصصون بعد', 'No specialists yet')) + '</div>';
  }
  return '<div class="ac-provgrid">' + list.map(function (p) {
    return '<button type="button" class="ac-prov" data-act="provider" data-email="' + esc(p.email) + '">'
      + avatarHtml(p.name, p.photo)
      + '<b>' + esc(p.name) + '</b>'
      + '<span>' + esc(p.specialties.slice(0, 2).map(specName).join(' · ')) + '</span>'
      + '</button>';
  }).join('') + '</div>';
}

function providersScreen() {
  const all = cache.providers.data || [];
  const coaches = all.filter(function (p) { return p.specialties.indexOf('coach') !== -1; }).length;
  const admins = all.filter(function (p) { return p.isAdminTeam; }).length;
  const top = '<button type="button" class="ac-ibtn" data-act="back" title="' + esc(L('رجوع', 'Back')) + '">' + ic('chev') + '</button>'
    + '<div class="ac-top-txt"><small>' + esc(L('فريق المنصة', 'Platform team')) + '</small>'
    + '<h1>' + esc(L('المتخصصين', 'Specialists')) + '</h1></div>'
    + '<button type="button" class="ac-ibtn" data-act="refresh" title="' + esc(L('تحديث', 'Refresh')) + '">' + ic('refresh') + '</button>';
  let body = '<div class="ac-kpis">'
    + '<div class="ac-kpi">' + kpiNum(all.length) + '<span>' + esc(L('متخصص', 'Specialists')) + '</span></div>'
    + '<div class="ac-kpi">' + kpiNum(coaches) + '<span>' + esc(L('مدرب', 'Coaches')) + '</span></div>'
    + '<div class="ac-kpi">' + kpiNum(admins) + '<span>' + esc(L('إدارة', 'Admin')) + '</span></div>'
    + '</div>'
    + '<div class="ac-search"><span class="ac-search-ic">' + ic('search') + '</span>'
    + '<input id="ac-search" type="search" value="' + esc(state.q) + '" placeholder="' + esc(L('ابحث بالاسم أو التخصص', 'Search by name or specialty')) + '"></div>'
    + '<div class="ac-list" id="ac-list-box">' + provGridHtml() + '</div>'
    + '<div class="ac-actions"><button type="button" class="ac-btn ghost wide" data-act="provold">' + esc(L('إدارة المتخصصين في التطبيق', 'Manage specialists in the app')) + '</button></div>';
  return { top: top, body: body };
}

function providerScreen() {
  const email = String(state.params.email || '').toLowerCase();
  const p = (cache.providers.data || []).filter(function (x) { return x.email === email; })[0] || null;
  const top = '<button type="button" class="ac-ibtn" data-act="provback" title="' + esc(L('رجوع', 'Back')) + '">' + ic('chev') + '</button>'
    + (p ? avatarHtml(p.name, p.photo, 'sm') : '')
    + '<div class="ac-top-txt"><h1>' + esc(p ? p.name : L('متخصص', 'Specialist')) + '</h1>'
    + '<small>' + esc(p ? (p.specialties.map(specName).join(' · ') || L('متخصص', 'Specialist')) : '') + '</small></div>';
  if (!p) {
    return {
      top: top,
      body: cache.providers.data
        ? '<div class="ac-empty">' + esc(L('لم أجد هذا المتخصص', 'Could not find this specialist')) + '</div>'
        : '<div class="ac-skel"></div><div class="ac-skel"></div>'
    };
  }
  let body = '<div class="ac-kpis">'
    + '<div class="ac-kpi">' + kpiNum(p.clientsCount) + '<span>' + esc(L('عميل', 'Clients')) + '</span></div>'
    + '<div class="ac-kpi">' + kpiNum(p.specialties.length) + '<span>' + esc(L('تخصص', 'Specialties')) + '</span></div>'
    + '<div class="ac-kpi ' + (p.isAdminTeam ? 'good' : '') + '">' + (p.isAdminTeam ? '<b class="is-word">' + esc(L('إدارة', 'Admin')) + '</b>' : '<b class="is-word">' + esc(L('عضو', 'Member')) + '</b>') + '<span>' + esc(L('الصلاحية', 'Role')) + '</span></div>'
    + '</div>';
  body += '<div class="ac-sec"><h2>' + esc(L('التخصصات', 'Specialties')) + '</h2></div>';
  body += '<div class="ac-chips">' + p.specialties.map(function (k) { return '<span class="ac-pill mut">' + esc(specName(k)) + '</span>'; }).join('') + '</div>';
  if (p.bio) body += '<div class="ac-sec"><h2>' + esc(L('نبذة', 'About')) + '</h2></div><div class="ac-card"><div class="ac-msg">' + esc(p.bio) + '</div></div>';
  if (p.place || p.city) body += '<div class="ac-sec"><h2>' + esc(L('مكان العمل', 'Workplace')) + '</h2></div><div class="ac-card"><div class="ac-msg">' + esc([p.place, p.city].filter(Boolean).join(' — ')) + '</div></div>';
  if (!p.bio && !p.place && !p.city) body += '<div class="ac-card"><div class="ac-msg mut">' + esc(L('لا توجد نبذة تعريفية لهذا المتخصص في قاعدة البيانات', 'No profile details recorded for this specialist')) + '</div></div>';
  body += '<div class="ac-actions"><button type="button" class="ac-btn ghost wide" data-act="provold">' + esc(L('إدارة المتخصصين في التطبيق', 'Manage specialists in the app')) + '</button></div>';
  return { top: top, body: body };
}

/* ---------------- الأحداث ---------------- */
function onClick(e) {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.getAttribute('data-act');
  if (act === 'nav') { show(el.getAttribute('data-route')); return; }
  if (act === 'refresh') { refresh(true); return; }
  if (act === 'old') { goOld(); return; }
  if (act === 'filter') { state.filter = el.getAttribute('data-key'); state.shown = 15; render(); return; }
  if (act === 'adhfilter') { state.adhFilter = el.getAttribute('data-key'); render(); return; }
  if (act === 'more') { state.shown += 15; renderList(); return; }
  if (act === 'client') { state.tab = 'training'; state.day = weekIndex(); show('client', { email: el.getAttribute('data-email') }); return; }
  if (act === 'back') { show('clients'); return; }
  if (act === 'tab') { state.tab = el.getAttribute('data-key'); render(); return; }
  if (act === 'day') { state.day = num(el.getAttribute('data-key')); render(); return; }
  if (act === 'nutday') { state.nutDay = num(el.getAttribute('data-key')); render(); return; }
  if (act === 'editor') { openOldClient(state.params.email, 'program'); return; }
  if (act === 'chat') { openOldClient(state.params.email, 'chat'); return; }
  if (act === 'daysum') { openDaySummary(state.params.email); return; }
  if (act === 'advisor') { show('advisor', { email: state.params.email }); return; }
  if (act === 'advsend') { advisorSend(); return; }
  if (act === 'advdomain') { state.advisor.domain = el.getAttribute('data-key'); state.advisor.thread = []; render(); return; }
  if (act === 'squad') { openOldSquad(el.getAttribute('data-id')); return; }
  if (act === 'clearance') { openOldClearance(); return; }
  if (act === 'provider') { show('provider', { email: el.getAttribute('data-email') }); return; }
  if (act === 'provback') { show('providers'); return; }
  if (act === 'provold') { openOldProviders(); return; }
}

let inputTimer = 0;
function onInput(e) {
  if (e.target && e.target.id === 'ac-search') {
    state.q = e.target.value;
    state.shown = 15;
    if (inputTimer) clearTimeout(inputTimer);
    inputTimer = setTimeout(function () {
      inputTimer = 0;
      if (state.route === 'providers') { render(); var f = document.getElementById('ac-search'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } }
      else renderList();
    }, 90);
    return;
  }
  if (e.target && e.target.id === 'ac-adv-input') state.advisor.draft = e.target.value;
}

/* إعادة رسم جزء القائمة بس — عشان خانة البحث ما تفقدش التركيز */
function renderList() {
  const box = document.getElementById('ac-list-box');
  if (!box) return;
  if (state.route === 'providers') { box.innerHTML = provGridHtml(); arabize(box); return; }
  box.innerHTML = listHtml(filterRows(sortRows(clientRows())));
  arabize(box);
  const chips = document.getElementById('ac-chips');
  if (chips) chips.innerHTML = clientsChips(clientRows());
  if (chips) arabize(chips);
}

/* ---------------- الأرقام: لاتينية 0-9 في التطبيق كله (قرار آدم) ----------------
   كان هنا تحويل وقت العرض (arNum/arabize) بيحوّل أي رقم لاتيني في النص لعربي-هندي،
   وبيحوّل % لعلامة النسبة العربية. اتقفل بقرار آدم: الصفر العربي بيترسم نقطة فبيبان
   بوليت، والواحد شرطة، وعلامة النسبة والفرق بيتقلبوا. الدالة سايبينها فاضية عشان
   نداءاتها في render ما تتكسرش. */
function arabize(el) { return el; }

function render() {
  if (!root || root.hidden) return;
  const top = document.getElementById('ac-top');
  const sc = document.getElementById('ac-scroll');
  const nav = document.getElementById('ac-nav');
  if (!top || !sc || !nav) return;
  let view;
  if (state.route === 'adherence') view = adherenceScreen();
  else if (state.route === 'client') view = clientScreen();
  else if (state.route === 'today') view = todayScreen();
  else if (state.route === 'squads') view = squadsScreen();
  else if (state.route === 'advisor') view = advisorScreen();
  else if (state.route === 'providers') view = providersScreen();
  else if (state.route === 'provider') view = providerScreen();
  else view = clientsScreen();
  top.innerHTML = view.top || '';
  sc.innerHTML = view.body || '';
  nav.innerHTML = view.nav === false ? '' : navHtml();
  if (state.route === 'client' || state.route === 'advisor') nav.innerHTML = navHtml();
  arabize(top); arabize(sc); arabize(nav);
  if (view.after) view.after();
}

/* تحميل بيانات الشاشة الحالية */
let refreshRun = 0;
async function refresh(force) {
  if (!state.ready) return;
  if (typeof window !== 'undefined' && window.__AC_DEMO__) { render(); return; }
  const run = ++refreshRun;
  try {
    if (state.route === 'clients' || state.route === 'adherence' || state.route === 'today') {
      await loadClients(force);
      if (run !== refreshRun) return;
      if (!cache.clients.data) { render(); return; }
      render();
      const staffP = loadStaff(force);
      const emails = (cache.clients.data || []).map(function (c) { return c.email; });
      await loadDaysBatch(emails, function () {
        if (run !== refreshRun) return;
        if (state.route === 'clients' || state.route === 'adherence' || state.route === 'today') render();
      });
      await staffP.catch(function () {});
      if (run !== refreshRun) return;
      render();
    } else if (state.route === 'client') {
      await Promise.all([
        loadClients(force).catch(function () {}),
        loadDay(state.params.email, force).catch(function () {}),
        loadProgram(state.params.email, force).catch(function () {}),
        loadStaff(force).catch(function () {})
      ]);
      if (run !== refreshRun) return;
      render();
    } else if (state.route === 'squads') {
      await loadSquads(force);
      if (run !== refreshRun) return;
      render();
    } else if (state.route === 'providers' || state.route === 'provider') {
      try { await loadProviders(force); } catch (e) { cache.providers = { data: [], at: Date.now(), failed: true }; }
      if (run !== refreshRun) return;
      render();
    }
  } catch (e) {
    if (run !== refreshRun) return;
    state.err = (e && e.message) || 'error';
    render();
  }
}

/* الانتقال للتطبيق القديم */
function goOld() {
  hide();
  const nav = window.__adamNav;
  if (nav && typeof nav.client === 'function') { try { nav.client(); } catch (e) { /* تجاهل */ } }
}

/* فتح برنامج العميل في المحرر القديم (محرر وكيل باني البرنامج) */
async function oldRowFor(email) {
  const sel = 'li[data-email="' + String(email).replace(/"/g, '\\"') + '"]';
  const list = document.getElementById('clients-list');
  let row = list ? list.querySelector(sel) : null;
  for (let i = 0; i < 12 && !row; i++) { await sleep(150); row = list ? list.querySelector(sel) : null; }
  if (row) return row;
  const search = document.getElementById('clients-search');
  if (search) {
    search.value = email;
    search.dispatchEvent(new Event('input', { bubbles: true }));
  }
  for (let i = 0; i < 12 && !row; i++) { await sleep(150); row = list ? list.querySelector(sel) : null; }
  return row || null;
}

async function openOldClient(email, kind) {
  if (!email) return;
  /* B8: مفيش hide() قبل ما نتأكد إن صف العميل موجود. كان بيطلّع المدرب من
     اللوحة لشاشة الهبوط/الدخول لما الحساب مالوش صفوف في الشاشة القديمة
     (زي حساب متخصص لسه مشتركش). المدرب يفضل مكانه ونقول له السبب. */
  const row = await oldRowFor(email);
  if (!row) {
    show(state.route, state.params);
    toast(L('العميل ده مش ظاهر في الشاشة القديمة — افتح برنامجه من «برنامج عميل».',
            'That client is not in the old screen'));
    return;
  }
  hide();
  if (kind === 'chat') {
    const b = row.querySelector('.cc-chat');
    if (b) b.click(); else row.click();
  } else {
    row.click();
  }
  const search = document.getElementById('clients-search');
  if (search && search.value) {
    setTimeout(function () { search.value = ''; search.dispatchEvent(new Event('input', { bubbles: true })); }, 1200);
  }
}

function openOldClearance() {
  hide();
  const nav = window.__adamNav;
  const btn = document.getElementById('open-clearance-btn');
  if (btn) { btn.click(); return; }
  if (nav && nav.client) nav.client();
}

function openOldProviders() {
  hide();
  const b = document.getElementById('open-providers-btn');
  if (b) { b.click(); return; }
  const nav = window.__adamNav;
  if (nav && nav.client) nav.client();
}

function openOldSquad() {
  hide();
  const b = document.getElementById('open-squads-btn');
  if (b) { b.click(); return; }
  const nav = window.__adamNav;
  if (nav && nav.client) nav.client();
}

function openDaySummary(email) {
  if (window.adamDaySummary && email) { try { window.adamDaySummary(email); return; } catch (e) { /* تجاهل */ } }
  toast(L('ملخص اليوم داخل برنامج العميل', 'Day summary is inside the client program'));
}

/* رسالة قصيرة فوق الشاشة */
let toastTimer = 0;
function toast(text) {
  let t = document.getElementById('ac-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'ac-toast';
    t.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:90;background:rgba(9,26,32,.96);'
      + 'color:#eafff5;border:1px solid rgba(51,224,124,.4);border-radius:12px;padding:9px 14px;font-size:13px;'
      + 'font-family:"Readex Pro",Tahoma,sans-serif;max-width:86vw;text-align:center';
    document.body.appendChild(t);
  }
  t.textContent = text;
  t.style.display = 'block';
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.style.display = 'none'; }, 2600);
}

/* ---------------- شاشة: برنامج العميل (6 تخصصات) ---------------- */
const SECTION_KEYS = ['warmup', 'main', 'cardio', 'mobility', 'flexibility'];
const MEAL_LABEL = {
  breakfast: ['فطور', 'Breakfast'], lunch: ['غداء', 'Lunch'], dinner: ['عشاء', 'Dinner'],
  snack: ['وجبة خفيفة', 'Snack'], snacks: ['وجبة خفيفة', 'Snacks'], pre: ['قبل التمرين', 'Pre-workout'], post: ['بعد التمرين', 'Post-workout']
};
const CLR_TEXT = {
  cleared: ['مصرّح', 'Cleared'], restricted: ['مصرّح بشروط', 'Restricted'],
  denied: ['مرفوض', 'Denied'], requested: ['بانتظار الطبيب', 'Waiting for a doctor'], none: ['يحتاج إذنًا طبيًا', 'Needs clearance']
};

let EX_MAP = null;
async function loadRefs() {
  try {
    const [hc, ex] = await Promise.all([import('./health-conditions.js'), import('./exercise-library.js')]);
    window.__acConditions = hc.HEALTH_CONDITIONS || {};
    const map = {};
    (ex.EXERCISE_LIBRARY || []).forEach(function (e) { if (e && e.id) map[e.id] = e; });
    EX_MAP = map;
  } catch (e) { /* الأسماء هتظهر زي ما هي محفوظة */ }
}

function exName(ex) {
  if (!ex) return '';
  if (ex.name && typeof ex.name === 'object') return ex.name[lang()] || ex.name.ar || ex.name.en || '';
  if (ex.name) return String(ex.name);
  const lib = ex.libId && EX_MAP ? EX_MAP[ex.libId] : null;
  if (lib && lib.name) return lib.name[lang()] || lib.name.ar || lib.name.en || ex.libId;
  return ex.libId || L('تمرين', 'Exercise');
}

function exMeta(ex) {
  const bits = [];
  const sets = ex.sets || '';
  const reps = ex.reps || '';
  if (sets && reps) bits.push(sets + ' ' + L('مجموعات', 'sets') + ' × ' + reps + ' ' + L('تكرارات', 'reps'));
  else if (sets) bits.push(sets + ' ' + L('مجموعات', 'sets'));
  else if (reps) bits.push(reps + ' ' + L('تكرارات', 'reps'));
  if (ex.load) bits.push(ex.load);
  if (ex.duration) bits.push(ex.duration);
  if (ex.distance) bits.push(ex.distance);
  if (ex.rest) {
    const rw = String(ex.rest).trim().replace(/\s*(ثانية|ث|secs|sec|s)$/i, '').trim();
    bits.push(L('راحة ' + rw + ' ثانية', 'rest ' + rw + ' sec'));
  }
  if (ex.rpe) bits.push('RPE ' + ex.rpe);
  if (ex.exType === 'time') bits.push(L('بالوقت', 'time'));
  return bits.filter(Boolean).join(L('، ', ', '));
}

function normWeek(week) {
  const out = [];
  for (let i = 0; i < 7; i++) {
    const d = (Array.isArray(week) ? week[i] : null) || {};
    const sections = {};
    SECTION_KEYS.forEach(function (k) {
      sections[k] = (d.sections && Array.isArray(d.sections[k])) ? d.sections[k] : [];
    });
    out.push({
      title: d.title || '', rest: !!d.rest, time: d.time || '', sport: d.sport || '',
      sections: sections, extraSessions: Array.isArray(d.extraSessions) ? d.extraSessions : []
    });
  }
  return out;
}

function dayCount(d) {
  if (!d) return 0;
  let n = 0;
  SECTION_KEYS.forEach(function (k) { n += (d.sections[k] || []).length; });
  (d.extraSessions || []).forEach(function (s) {
    SECTION_KEYS.forEach(function (k) { n += ((s.sections && s.sections[k]) || []).length; });
  });
  return n;
}

function clientScreen() {
  const email = state.params.email || '';
  const row = clientRows().filter(function (r) { return r.c.email === email; })[0] || null;
  const c = row ? row.c : { email: email, name: email, sport: '', photo: '' };
  const dayData = cache.day[email];
  const prog = cache.program[email];
  const health = dayData ? dayData.health : blankHealth();
  const items = healthItems(health);
  const clr = (health.clearance && health.clearance.status) || 'none';
  const clrText = CLR_TEXT[clr] || CLR_TEXT.none;
  const clrTone = (clr === 'cleared') ? 'ok' : (clr === 'denied' ? 'bad' : (clr === 'restricted' ? 'warn' : 'mut'));

  const top = '<button type="button" class="ac-ibtn" data-act="back" title="' + esc(L('رجوع', 'Back')) + '">' + ic('chev') + '</button>'
    + avatarHtml(c.name, c.photo, 'sm')
    + '<div class="ac-top-txt"><h1>' + esc(c.name) + '</h1><small>' + esc(sportName(c.sport) || L('عميل', 'Client')) + '</small></div>'
    + '<button type="button" class="ac-ibtn" data-act="chat" title="' + esc(L('مراسلة', 'Message')) + '">' + ic('chat') + '</button>'
    + '<button type="button" class="ac-ibtn" data-act="refresh" title="' + esc(L('تحديث', 'Refresh')) + '">' + ic('refresh') + '</button>';

  let body = '';

  /* الحالة الصحية أول حاجة — قبل البرنامج */
  if (items.length || clr !== 'none' || health.note) {
    body += '<div class="ac-card" style="margin-top:6px">'
      + '<div class="ac-sec" style="margin:0 0 8px"><h2>' + esc(L('الحالة الصحية', 'Health')) + '</h2>'
      + '<span class="ac-pill ' + clrTone + '" style="margin-inline-start:auto">' + esc(L(clrText[0], clrText[1])) + '</span></div>'
      + (items.length ? '<div>' + items.map(function (h) { return '<span class="ac-cond">' + esc(h.name) + (h.week ? ' · ' + esc(L('أسبوع ' + h.week, 'week ' + h.week)) : '') + '</span>'; }).join('') + '</div>' : '')
      + (health.note ? '<div class="ac-msg">' + esc(health.note) + '</div>' : '')
      + (clr === 'restricted' || clr === 'denied' || clr === 'requested' ? '<div class="ac-msg bad">' + esc(health.clearance.note || '') + '</div>' : '')
      + '</div>';
  }

  /* أرقام آخر 7 أيام */
  const a = row && row.adh;
  const ck = dayData ? checkinInfo(dayData.checkins, lastDates(7)) : null;
  const countKpi = function (v, labelAr, labelEn, zeroAr, zeroEn) {
    if (v == null) return '<div class="ac-kpi"><b>—</b><span>' + esc(L(labelAr, labelEn)) + '</span></div>';
    if (v === 0) return '<div class="ac-kpi"><b class="ac-word">' + esc(L(zeroAr, zeroEn)) + '</b><span>' + esc(L('في آخر 7 أيام', 'in the last 7 days')) + '</span></div>';
    return '<div class="ac-kpi"><b>' + v + '</b><span>' + esc(L(labelAr, labelEn)) + '</span></div>';
  };
  body += '<div class="ac-kpis four" style="margin-top:10px">'
    + countKpi(a ? a.trained : null, 'تمرين من 7', 'Workouts of 7', 'لا يوجد تمرين', 'No workouts')
    + countKpi(a ? a.logged : null, 'أكل من 7', 'Food of 7', 'لا يوجد أكل', 'No food logged')
    + '<div class="ac-kpi"><b>' + (ck && ck.score != null ? ck.score + '%' : '—') + '</b><span>' + esc(L('جاهزية', 'Readiness')) + '</span></div>'
    + '<div class="ac-kpi ' + (ck && ck.pain >= 5 ? 'bad' : '') + '"><b' + (ck && ck.pain != null ? '' : ' class="ac-word"') + '>' + (ck && ck.pain != null ? ck.pain : esc(L('لا يوجد', 'None'))) + '</b><span>' + esc(L('ألم', 'Pain')) + '</span></div>'
    + '</div>';

  /* التبويبات */
  const tabs = [
    { key: 'training', icon: 'dumbbell', ar: 'تمرين', en: 'Training' },
    { key: 'rehab', icon: 'band', ar: 'تأهيل', en: 'Rehab' },
    { key: 'physio', icon: 'hand', ar: 'علاج طبيعي', en: 'Physio' },
    { key: 'nutrition', icon: 'apple', ar: 'تغذية', en: 'Nutrition' },
    { key: 'consult', icon: 'note', ar: 'استشارة', en: 'Consult' },
    { key: 'injuries', icon: 'injury', ar: 'إصابات', en: 'Injuries' }
  ];
  body += '<div class="ac-tabs">' + tabs.map(function (t) {
    return '<button type="button" class="ac-tab' + (state.tab === t.key ? ' on' : '') + '" data-act="tab" data-key="' + t.key + '">'
      + ic(t.icon) + esc(L(t.ar, t.en)) + '</button>';
  }).join('') + '</div>';

  if (!prog) {
    body += '<div class="ac-skel"></div><div class="ac-skel"></div><div class="ac-skel"></div>';
  } else if (state.tab === 'training') body += tabTraining(prog);
  else if (state.tab === 'rehab') body += tabRehab(prog);
  else if (state.tab === 'physio') body += tabPhysio(prog);
  else if (state.tab === 'nutrition') body += tabNutrition(prog);
  else if (state.tab === 'consult') body += tabConsult(prog);
  else body += tabInjuries(prog);

  body += '<div class="ac-actions">'
    + '<button type="button" class="ac-btn wide" data-act="editor">' + ic('edit') + esc(L('تعديل البرنامج', 'Edit program')) + '</button>'
    + '<button type="button" class="ac-btn ghost wide" data-act="advisor">' + ic('spark') + esc(L('المستشار الذكي', 'Smart advisor')) + '</button>'
    + '</div>';

  return { top: top, body: body };
}

function emptyCard(text) {
  return '<div class="ac-card"><div class="ac-empty">' + esc(text) + '</div></div>';
}

/* --- تمرين --- */
function tabTraining(prog) {
  const week = normWeek(prog.workouts ? prog.workouts.week : null);
  const idx = state.day;
  const day = week[idx] || week[0];
  const dates = lastDates(7);
  const dayIdxToStamp = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() - i + 7) % 7));
    dayIdxToStamp[i] = dateStamp(d);
  }
  const history = (cache.day[state.params.email] && cache.day[state.params.email].progress && Array.isArray(cache.day[state.params.email].progress.history)) ? cache.day[state.params.email].progress.history : [];
  const todayD = new Date();
  const strip = week.map(function (d, i) {
    const back = (weekIndex() - i + 7) % 7;
    const dt = new Date(todayD);
    dt.setDate(todayD.getDate() - back);
    const done = history.indexOf(dateStamp(dt)) !== -1;
    const cls = 'ac-day' + (i === idx ? ' on' : '') + (dayCount(d) ? ' has' : (d.rest ? ' rest' : '')) + (done ? ' done' : '');
    return '<button type="button" class="' + cls + '" data-act="day" data-key="' + i + '">'
      + '<b>' + esc(dayName(i)) + '</b><span class="ac-dayn">' + dayCount(d) + '</span>' + (done ? '<i class="ac-daycheck">✓</i>' : '') + '</button>';
  }).join('');

  let body = '<div class="ac-days">' + strip + '</div>';
  const hasAny = week.some(function (d) { return dayCount(d) > 0; });
  if (!hasAny && !week.some(function (d) { return d.rest; })) {
    return body + emptyCard(L('لا يوجد برنامج تمرين لهذا العميل بعد', 'No training program yet for this client'));
  }
  const playlist = prog.workouts && prog.workouts.playlist ? String(prog.workouts.playlist) : '';
  body += '<div class="ac-card">'
    + '<div class="ac-sec" style="margin:0 0 6px"><h2>' + esc(L(dayName(idx), dayName(idx))) + '</h2>'
    + '<span class="ac-pill mut" style="margin-inline-start:auto">'
    + esc(day.rest ? L('يوم راحة', 'Rest day') : (dayCount(day) ? L(cnt(dayCount(day), 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرين'), dayCount(day) + ' ' + pl(dayCount(day), 'exercise', 'exercises')) : L('لا توجد تمارين', 'No exercises'))) + '</span></div>'
    + (day.title ? '<div class="ac-msg">' + esc(day.title) + '</div>' : '')
    + (day.time ? '<div class="ac-msg">' + esc(L('الساعة ', 'Time ') + day.time) + '</div>' : '')
    + sectionsHtml(day)
    + (day.extraSessions || []).map(function (s, i) {
      return '<div class="ac-sub-h">' + esc(L('حصة إضافية ' + (i + 2), 'Session ' + (i + 2))) + (s.title ? ' · ' + esc(s.title) : '') + '</div>' + sectionsHtml(s);
    }).join('')
    + '</div>'
    + (playlist ? '<a class="ac-link" href="' + esc(playlist) + '" target="_blank" rel="noopener">' + esc(L('قائمة أغاني التمرين', 'Workout playlist')) + '</a>' : '');
  return body;
}

function sectionsHtml(day) {
  let html = '';
  SECTION_KEYS.forEach(function (key) {
    const list = (day.sections && day.sections[key]) || [];
    if (!list.length) return;
    html += '<div class="ac-sub-h">' + esc(sectionLabel(key)) + ': ' + esc(L(cnt(list.length, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرين'), list.length + ' ex')) + '</div>';
    html += list.map(function (ex, i) {
      const meta = exMeta(ex);
      return '<div class="ac-ex"><span class="ac-ex-i">' + (i + 1) + '</span>'
        + '<span class="ac-ex-n">' + esc(exName(ex)) + '</span>'
        + (meta ? '<span class="ac-ex-m">' + esc(meta) + '</span>' : '') + '</div>';
    }).join('');
  });
  if (!html) html = '<div class="ac-empty">' + esc(L('لا توجد تمارين في هذا اليوم', 'This day is empty')) + '</div>';
  return html;
}

function sectionLabel(key) {
  const map = {
    warmup: ['تسخين', 'Warm-up'], main: ['التمرين الأساسي', 'Main'],
    cardio: ['كارديو', 'Cardio'], mobility: ['حركة ومفاصل', 'Mobility'], flexibility: ['مرونة', 'Flexibility']
  };
  const m = map[key] || [key, key];
  return L(m[0], m[1]);
}

/* --- تأهيل --- */
function tabRehab(prog) {
  const r = prog.rehab || {};
  const phases = Array.isArray(r.phases) ? r.phases : [];
  if (!r.injury && !r.about && !phases.length) {
    return emptyCard(L('لا يوجد برنامج تأهيل لهذا العميل', 'No rehab program for this client'));
  }
  const cur = num(r.currentPhase);
  let body = '<div class="ac-card">';
  if (r.injury) body += '<div class="ac-sub-h" style="margin-top:0">' + esc(L('الإصابة', 'Injury')) + '</div><div class="ac-msg">' + esc(r.injury) + '</div>';
  if (r.bodyPart) body += '<div class="ac-msg">' + esc(L('المنطقة: ', 'Area: ') + r.bodyPart) + '</div>';
  if (r.about) body += '<div class="ac-msg">' + esc(String(r.about).slice(0, 500)) + '</div>';
  body += '</div>';

  phases.forEach(function (ph, i) {
    const on = i === cur;
    body += '<div class="ac-card" style="margin-top:8px' + (on ? ';border-color:rgba(51,224,124,.45)' : '') + '">'
      + '<div class="ac-sec" style="margin:0 0 6px"><h2>' + esc((ph.name || L('مرحلة ' + (i + 1), 'Phase ' + (i + 1)))) + '</h2>'
      + '<span class="ac-pill ' + (on ? 'ok' : 'mut') + '" style="margin-inline-start:auto">'
      + esc(on ? L('المرحلة الحالية', 'Current') : L('مرحلة ' + (i + 1), 'Phase ' + (i + 1))) + '</span></div>'
      + (ph.goal ? '<div class="ac-msg">' + esc(ph.goal) + '</div>' : '')
      + (ph.criteria ? '<div class="ac-msg">' + esc(L('شرط الانتقال: ', 'Move on when: ') + ph.criteria) + '</div>' : '')
      + ((ph.exercises || []).length ? (ph.exercises || []).map(function (ex, j) {
        const meta = exMeta(ex);
        return '<div class="ac-ex"><span class="ac-ex-i">' + (j + 1) + '</span>'
          + '<span class="ac-ex-n">' + esc(exName(ex)) + '</span>'
          + (meta ? '<span class="ac-ex-m">' + esc(meta) + '</span>' : '') + '</div>';
      }).join('') : '<div class="ac-empty">' + esc(L('لا توجد تمارين في هذه المرحلة', 'No exercises in this phase')) + '</div>')
      + '</div>';
  });
  return body;
}

/* --- علاج طبيعي --- */
function tabPhysio(prog) {
  const p = prog.physio || {};
  const sessions = Array.isArray(p.sessions) ? p.sessions : [];
  const homeEx = Array.isArray(p.homeEx) ? p.homeEx : [];
  const mods = Array.isArray(p.modalities) ? p.modalities : [];
  if (!p.diagnosis && !p.goals && !sessions.length && !homeEx.length && !mods.length) {
    return emptyCard(L('لا توجد خطة علاج طبيعي لهذا العميل', 'No physio plan for this client'));
  }
  let body = '<div class="ac-card">';
  if (p.diagnosis) body += '<div class="ac-sub-h" style="margin-top:0">' + esc(L('التشخيص', 'Diagnosis')) + '</div><div class="ac-msg">' + esc(p.diagnosis) + '</div>';
  if (p.goals) body += '<div class="ac-sub-h">' + esc(L('الأهداف', 'Goals')) + '</div><div class="ac-msg">' + esc(p.goals) + '</div>';
  if (p.totalSessions || p.perWeek) {
    body += '<div class="ac-msg">' + esc(L('الجلسات: ', 'Sessions: ') + (sessions.length || 0) + (p.totalSessions ? ' من ' + p.totalSessions : '') + (p.perWeek ? ' · ' + L(p.perWeek + ' في الأسبوع', p.perWeek + '/week') : '')) + '</div>';
  }
  body += '</div>';
  if (mods.length) {
    body += '<div class="ac-card" style="margin-top:8px"><div class="ac-sec" style="margin:0 0 6px"><h2>' + esc(L('أجهزة ووسائل', 'Modalities')) + '</h2></div>'
      + mods.map(function (m) {
        const name = m.name || m.id || m.proto || '';
        const bits = [m.side === 'R' ? L('يمين', 'right') : (m.side === 'L' ? L('شمال', 'left') : ''), m.freq || m.dose || '', m.note || ''].filter(Boolean).join(' · ');
        return '<div class="ac-ex"><span class="ac-ex-i">+</span><span class="ac-ex-n">' + esc(name) + '</span>'
          + (bits ? '<span class="ac-ex-m">' + esc(bits) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
  }
  if (homeEx.length) {
    body += '<div class="ac-card" style="margin-top:8px"><div class="ac-sec" style="margin:0 0 6px"><h2>' + esc(L('تمارين البيت', 'Home exercises')) + '</h2></div>'
      + homeEx.map(function (x) {
        const bits = [x.sets ? x.sets + ' × ' + (x.reps || '') : '', x.hold ? L('ثبات ' + x.hold + 'ث', 'hold ' + x.hold + 's') : '', x.times ? L(x.times + ' مرة', x.times + 'x') : ''].filter(Boolean).join(' · ');
        return '<div class="ac-ex"><span class="ac-ex-i">•</span><span class="ac-ex-n">' + esc(x.name) + '</span>'
          + (bits ? '<span class="ac-ex-m">' + esc(bits) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
  }
  const assess = Array.isArray(p.assessments) ? p.assessments.slice().sort(function (x, y) { return String(y.date || '').localeCompare(String(x.date || '')); }) : [];
  if (assess.length) {
    const a0 = assess[0];
    const rom = (a0.rom || []).filter(function (r) { return r.deg !== '' && r.deg != null; }).slice(0, 6);
    const strength = (a0.strength || []).filter(function (r) { return r.grade; }).slice(0, 6);
    const tests = (a0.tests || []).filter(function (r) { return r.result; }).slice(0, 6);
    body += '<div class="ac-card" style="margin-top:8px"><div class="ac-sec" style="margin:0 0 6px"><h2>' + esc(L('آخر تقييم', 'Latest assessment')) + '</h2>'
      + '<span class="ac-pill mut" style="margin-inline-start:auto">' + esc(shortDate(a0.date)) + '</span></div>'
      + (a0.painNow !== '' && a0.painNow != null ? '<div class="ac-msg">' + esc(L('الألم الآن ' + a0.painNow + ' من 10', 'pain now ' + a0.painNow + ' of 10')) + '</div>' : '')
      + (rom.length ? '<div class="ac-sub-h">' + esc(L('مدى الحركة', 'Range of motion')) + '</div>' + rom.map(function (r) {
          return '<div class="ac-ex"><span class="ac-ex-i">°</span><span class="ac-ex-n">' + esc(r.mv || '') + '</span>'
            + '<span class="ac-ex-m">' + esc((r.side === 'R' ? L('يمين', 'right') : (r.side === 'L' ? L('شمال', 'left') : '')) + ' · ' + r.deg) + '</span></div>';
        }).join('') : '')
      + (strength.length ? '<div class="ac-sub-h">' + esc(L('القوة', 'Strength')) + '</div>' + strength.map(function (r) {
          return '<div class="ac-ex"><span class="ac-ex-i">+</span><span class="ac-ex-n">' + esc(r.muscle || '') + '</span>'
            + '<span class="ac-ex-m">' + esc((r.side === 'R' ? L('يمين', 'right') : (r.side === 'L' ? L('شمال', 'left') : '')) + ' · ' + r.grade) + '</span></div>';
        }).join('') : '')
      + (tests.length ? '<div class="ac-sub-h">' + esc(L('اختبارات', 'Tests')) + '</div>' + tests.map(function (r) {
          return '<div class="ac-ex"><span class="ac-ex-i">?</span><span class="ac-ex-n">' + esc(r.name || '') + '</span>'
            + '<span class="ac-ex-m">' + esc((r.side === 'R' ? L('يمين', 'right') : (r.side === 'L' ? L('شمال', 'left') : '')) + ' · ' + (r.result === 'pos' ? L('إيجابي', 'positive') : L('سلبي', 'negative'))) + '</span></div>';
        }).join('') : '')
      + (a0.functional ? '<div class="ac-msg">' + esc(String(a0.functional).slice(0, 300)) + '</div>' : '')
      + '</div>';
  }
  if (sessions.length) {
    body += '<div class="ac-card" style="margin-top:8px"><div class="ac-sec" style="margin:0 0 6px"><h2>' + esc(L('آخر الجلسات', 'Recent sessions')) + '</h2></div>'
      + sessions.slice(0, 8).map(function (s, i) {
        const bits = [shortDate(s.date),
          s.painBefore !== '' && s.painBefore != null ? L('ألم ' + s.painBefore, 'pain ' + s.painBefore) : '',
          s.painAfter !== '' && s.painAfter != null ? '→ ' + s.painAfter : '',
          (s.modalities || []).join('، ')].filter(Boolean).join(' · ');
        return '<div class="ac-ex"><span class="ac-ex-i">' + (i + 1) + '</span>'
          + '<span class="ac-ex-n">' + esc(s.notes || (s.manual || []).join('، ') || L('جلسة', 'Session')) + '</span>'
          + (bits ? '<span class="ac-ex-m">' + esc(bits) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
  }
  return body;
}

/* --- تغذية --- */
function tabNutrition(prog) {
  const n = prog.nutrition || {};
  const t = n.targets || {};
  const week = Array.isArray(n.week) ? n.week : [];
  const sups = Array.isArray(n.supplements) ? n.supplements : [];
  const hasNum = function (v) { return v !== null && v !== undefined && v !== ''; };
  const hasTargets = hasNum(t.kcal) || hasNum(t.protein) || hasNum(t.carbs) || hasNum(t.fat) || hasNum(t.water);
  const hasMeals = week.some(function (d) { return d && d.meals && Object.keys(d.meals).some(function (k) { return (d.meals[k] || []).length; }); });
  if (!hasTargets && !hasMeals && !sups.length) {
    return emptyCard(L('لا توجد خطة تغذية لهذا العميل', 'No nutrition plan for this client'));
  }
  let body = '';
  if (hasTargets) {
    body += '<div class="ac-kpis four" style="margin:0 0 8px">'
      + '<div class="ac-kpi"><b>' + (t.kcal ?? '—') + '</b><span>' + esc(L('سعرة', 'kcal')) + '</span></div>'
      + '<div class="ac-kpi"><b>' + (t.protein ?? '—') + '</b><span>' + esc(L('بروتين', 'protein')) + '</span></div>'
      + '<div class="ac-kpi"><b>' + (t.carbs ?? '—') + '</b><span>' + esc(L('كربوهيدرات', 'carbs')) + '</span></div>'
      + '<div class="ac-kpi"><b>' + (t.fat ?? '—') + '</b><span>' + esc(L('دهون', 'fat')) + '</span></div>'
      + (hasNum(t.water) ? '<div class="ac-kpi wide"><b>' + t.water + '</b><span>' + esc(L('كوب ماء في اليوم', 'cups of water a day')) + '</span></div>' : '')
      + '</div>';
  }
  const dayIdx = week.length === 7 ? Math.min(6, Math.max(0, state.nutDay)) : 0;
  const day = week[dayIdx];
  if (n.program && (n.program.ar || n.program.en)) {
    body += '<div class="ac-msg">' + esc(L('البرنامج: ', 'Program: ') + (n.program[lang()] || n.program.ar || n.program.en)) + '</div>';
  }
  if (week.length === 7) {
    body += '<div class="ac-days">' + week.map(function (d, i) {
      const count = d && d.meals ? Object.keys(d.meals).reduce(function (acc, k) { return acc + (d.meals[k] || []).length; }, 0) : 0;
      return '<button type="button" class="ac-day' + (i === dayIdx ? ' on' : '') + (count ? ' has' : '') + '" data-act="nutday" data-key="' + i + '">'
        + '<b>' + esc(dayName(i)) + '</b><span class="ac-dayn">' + count + '</span></button>';
    }).join('') + '</div>';
  }
  if (day && day.meals) {
    body += '<div class="ac-card"><div class="ac-sec" style="margin:0 0 6px"><h2>' + esc(L('وجبات ' + dayName(dayIdx), 'Meals · ' + dayName(dayIdx))) + '</h2></div>';
    let any = false;
    Object.keys(day.meals).forEach(function (k) {
      const list = day.meals[k] || [];
      if (!list.length) return;
      any = true;
      const lab = MEAL_LABEL[k] || [k, k];
      body += '<div class="ac-sub-h">' + esc(L(lab[0], lab[1])) + ' · ' + esc(L(cnt(list.length, 'صنف واحد', 'صنفان', 'أصناف', 'صنف'), list.length + ' items')) + '</div>';      body += list.map(function (it) {
        const grams = num(it.grams);
        const kcal = it.kcal != null ? num(it.kcal) : Math.round((num(it.c100) * grams) / 100);
        return '<div class="ac-ex"><span class="ac-ex-i">•</span><span class="ac-ex-n">' + esc(it.name || it.foodId || '') + '</span>'
          + '<span class="ac-ex-m">' + esc((grams ? grams + ' ' + L('جرام', 'g') : '') + (kcal ? ' · ' + kcal + ' ' + L('سعرة', 'kcal') : '')) + '</span></div>';
      }).join('');
    });
    if (!any) body += '<div class="ac-empty">' + esc(L('لا توجد وجبات مسجّلة لهذا اليوم', 'No meals for this day')) + '</div>';
    body += '</div>';
  }
  if (sups.length) {
    body += '<div class="ac-card" style="margin-top:8px"><div class="ac-sec" style="margin:0 0 6px"><h2>' + esc(L('المكملات', 'Supplements')) + '</h2></div>'
      + sups.map(function (s) {
        const bits = [s.dose, s.when].filter(Boolean).join(' · ');
        return '<div class="ac-ex"><span class="ac-ex-i">•</span><span class="ac-ex-n">' + esc(s.name || s.supId) + '</span>'
          + (bits ? '<span class="ac-ex-m">' + esc(bits) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
  }
  return body;
}

/* --- استشارة --- */
function tabConsult(prog) {
  const list = (prog.consults || []).filter(function (r) { return (r.kind || '') !== 'clearance'; });
  const note = prog.note && prog.note.text ? String(prog.note.text) : '';
  let body = '';
  if (note) {
    body += '<div class="ac-card"><div class="ac-sec" style="margin:0 0 6px"><h2>' + esc(L('ملاحظاتك على العميل', 'Your notes on this client')) + '</h2>'
      + '<span class="ac-pill mut" style="margin-inline-start:auto">' + esc(shortDate(String(prog.note.updatedAt || '').slice(0, 10))) + '</span></div>'
      + '<div class="ac-msg" style="white-space:pre-wrap">' + esc(note.slice(0, 1200)) + '</div></div>';
  }
  if (!list.length) {
    body += emptyCard(note ? L('لا توجد طلبات استشارة من العميل', 'No consultation requests') : L('لا توجد استشارات أو ملاحظات لهذا العميل', 'No consultations or notes yet'));
    return body;
  }
  body += '<div class="ac-card" style="margin-top:8px"><div class="ac-sec" style="margin:0 0 6px"><h2>' + esc(L('طلبات العميل', 'Client requests')) + '</h2></div>'
    + list.map(function (r) {
      const status = r.status || 'pending';
      const done = status === 'answered';
      const when = String(r.createdAt || r.askedAt || '').slice(0, 10);
      return '<div class="ac-ex" style="align-items:flex-start">'
        + '<span class="ac-ex-i">' + ic('note') + '</span>'
        + '<span class="ac-ex-n" style="white-space:normal">' + esc(String(r.subject || r.note || r.question || L('استشارة', 'Consult')).slice(0, 200))
        + (when ? '<span class="ac-ex-m" style="display:block;margin-top:3px">' + esc(shortDate(when)) + '</span>' : '')
        + '</span>'
        + '<span class="ac-pill ' + (done ? 'ok' : 'warn') + '">' + esc(done ? L('تم الرد', 'Answered') : L('بانتظار الرد', 'Pending')) + '</span></div>';
    }).join('') + '</div>';
  return body;
}

/* --- إصابات --- */
function tabInjuries(prog) {
  const list = prog.injuries || [];
  if (!list.length) return emptyCard(L('لا توجد بلاغات إصابة', 'No injury reports'));
  const statusLabel = { requested: ['بانتظار ردّك', 'Needs you'], confirmed: ['مؤكد', 'Confirmed'], done: ['تم', 'Done'] };
  return '<div class="ac-card">' + list.map(function (r) {
    const status = r.status || 'requested';
    const tone = status === 'requested' ? 'bad' : (status === 'done' ? 'ok' : 'warn');
    const lab = statusLabel[status] || [status, status];
    const parts = Array.isArray(r.bodyParts) ? r.bodyParts.join('، ') : '';
    const when = String(r.createdAt || '').slice(0, 10);
    const scan = typeof r.scan === 'string' && r.scan.indexOf('data:image') === 0 ? r.scan : '';
    return '<div class="ac-ex" style="align-items:flex-start;flex-wrap:wrap">'
      + '<span class="ac-ex-i">!</span>'
      + '<span class="ac-ex-n" style="white-space:normal">' + esc(parts || L('إصابة', 'Injury'))
      + '<span class="ac-ex-m" style="display:block;margin-top:3px">' + esc(when ? shortDate(when) : '') + '</span>'
      + (r.description ? '<span class="ac-msg" style="display:block;margin-top:4px">' + esc(String(r.description).slice(0, 240)) + '</span>' : '')
      + '</span>'
      + '<span class="ac-pill ' + tone + '">' + esc(L(lab[0], lab[1])) + '</span>'
      + (scan ? '<img src="' + esc(scan) + '" alt="" style="width:100%;border-radius:12px;margin-top:8px">' : '')
      + '</div>';
  }).join('') + '</div>';
}

/* ---------------- شاشة: النهاردة ---------------- */
function todayScreen() {
  const rows = clientRows();
  const trained = rows.filter(function (r) { return r.today && r.today.sets > 0; });
  const ate = rows.filter(function (r) { return r.today && r.today.kcal > 0; });
  const idle = rows.filter(function (r) { return r.loaded && (!r.today || (r.today.sets === 0 && r.today.kcal === 0 && r.today.water === 0)); });
  const staff = cache.staff.data || { injuries: [], consults: [], clearance: [] };
  const pendInj = (staff.injuries || []).filter(function (r) { return (r.status || 'requested') === 'requested'; });
  const pendCon = (staff.consults || []).filter(function (r) { return (r.status || 'pending') !== 'answered'; });
  const pendClr = (staff.clearance || []).filter(function (r) { return (r.status || 'pending') !== 'answered'; });

  const top = '<div class="ac-top-txt"><small>' + esc(shortDate(todayStamp()) + ' · ' + dayName(weekIndex())) + '</small>'
    + '<h1>' + esc(L('اليوم', 'Today')) + '</h1></div>'
    + '<button type="button" class="ac-ibtn" data-act="refresh" title="' + esc(L('تحديث', 'Refresh')) + '">' + ic('refresh') + '</button>';

  let body = '<div class="ac-kpis">'
    + '<div class="ac-kpi good"><b>' + trained.length + '</b><span>' + esc(L('تمرّنوا', 'Trained')) + '</span></div>'
    + '<div class="ac-kpi"><b>' + ate.length + '</b><span>' + esc(L('سجّلوا الأكل', 'Logged food')) + '</span></div>'
    + '<div class="ac-kpi ' + (idle.length ? 'warn' : 'good') + '"><b>' + idle.length + '</b><span>' + esc(L('بلا نشاط', 'No activity')) + '</span></div>'
    + '</div>';

  if (pendInj.length || pendCon.length || pendClr.length) {
    body += '<div class="ac-sec"><h2>' + esc(L('بحاجة لردّك', 'Waiting on you')) + '</h2></div>';
    if (pendInj.length) {
      body += '<div class="ac-alert bad">' + ic('warn') + '<div class="ac-alert-t"><b>' + esc(L(pendInj.length + ' بلاغ إصابة', pendInj.length + ' injury reports'))
        + '</b><span>' + esc(pendInj.slice(0, 3).map(function (r) { return r.clientName || r.clientEmail; }).join('، ')) + '</span></div></div>';
    }
    if (pendClr.length) {
      body += '<button type="button" class="ac-alert bad" data-act="clearance" style="width:100%;text-align:start">' + ic('shield')
        + '<div class="ac-alert-t"><b>' + esc(L(pendClr.length + ' طلب إذن طبي', pendClr.length + ' clearance requests'))
        + '</b><span>' + esc(pendClr.slice(0, 3).map(function (r) { return r.clientName || r.clientEmail; }).join('، ')) + '</span></div></button>';
    }
    if (pendCon.length) {
      body += '<div class="ac-alert">' + ic('note') + '<div class="ac-alert-t"><b>' + esc(L(pendCon.length + ' استشارة بانتظار الردّ', pendCon.length + ' consults pending'))
        + '</b><span>' + esc(pendCon.slice(0, 3).map(function (r) { return r.clientName || r.clientEmail; }).join('، ')) + '</span></div></div>';
    }
  }

  body += '<div class="ac-sec"><h2>' + esc(L('نشاط العملاء اليوم', "Clients' activity today")) + '</h2></div>';
  if (!cache.clients.data) {
    body += '<div class="ac-skel"></div><div class="ac-skel"></div>';
  } else if (!rows.length) {
    body += '<div class="ac-empty">' + esc(L('لا يوجد عملاء', 'No clients')) + '</div>';
  } else {
    const sorted = rows.slice().sort(function (a, b) {
      const av = a.today ? (a.today.sets > 0 ? 2 : 1) : 0;
      const bv = b.today ? (b.today.sets > 0 ? 2 : 1) : 0;
      if (av !== bv) return av - bv;
      return String(a.c.name).localeCompare(String(b.c.name), lang());
    });
    body += '<div class="ac-list">' + sorted.map(function (r) {
      const bits = [];
      if (r.today && r.today.sets) bits.push(L(cnt(r.today.sets, 'مجموعة واحدة', 'مجموعتان', 'مجموعات', 'مجموعة'), r.today.sets + ' sets'));
      if (r.today && r.today.kcal) bits.push(r.today.kcal + ' ' + L('سعرة', 'kcal'));
      if (r.today && r.today.water) bits.push(L(r.today.water + ' كوب ماء', r.today.water + ' water'));
      if (r.today && r.today.checkin && r.today.checkin.score != null) bits.push(L('جاهزية ' + r.today.checkin.score + '%', 'readiness ' + r.today.checkin.score + '%'));
      return '<button type="button" class="ac-row" data-act="client" data-email="' + esc(r.c.email) + '">'
        + avatarHtml(r.c.name, r.c.photo)
        + '<span class="ac-main"><span class="ac-name">' + esc(r.c.name) + '</span>'
        + '<span class="ac-meta">' + esc(bits.join(' · ') || (r.loaded ? L('لا يوجد شيء مسجّل', 'Nothing logged') : L('جارٍ التحميل', 'Loading'))) + '</span></span>'
        + '<span class="ac-side">' + (bits.length ? '<span class="ac-pill ok">' + esc(L('نشِط', 'Active')) + '</span>' : '<span class="ac-pill mut">—</span>') + '</span>'
        + '</button>';
    }).join('') + '</div>';
  }
  return { top: top, body: body };
}

/* ---------------- شاشة: فرق التمرين ---------------- */
cache.squads = { data: null, at: 0 };
async function loadSquads(force) {
  if (!force && cache.squads.data && Date.now() - cache.squads.at < TTL) return cache.squads.data;
  const snap = await withTimeout(getDocs(state.isAdmin
    ? collection(db, 'squads')
    : query(collection(db, 'squads'), where('members', 'array-contains', state.me))), 30000);
  const list = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
  cache.squads = { data: list, at: Date.now() };
  return list;
}

function squadsScreen() {
  const list = cache.squads.data || [];
  const top = '<div class="ac-top-txt"><small>' + esc(L('فرق ولاعبين', 'Teams & players')) + '</small>'
    + '<h1>' + esc(L('فرق التمرين', 'Training squads')) + '</h1></div>'
    + '<button type="button" class="ac-ibtn" data-act="refresh" title="' + esc(L('تحديث', 'Refresh')) + '">' + ic('refresh') + '</button>';
  let body = '';
  if (!cache.squads.data) body += '<div class="ac-skel"></div><div class="ac-skel"></div>';
  else if (!list.length) body += '<div class="ac-card"><div class="ac-empty">' + esc(L('لا توجد فرق بعد — يمكنك إنشاء فريق من التطبيق', 'No squads yet — create one in the app')) + '</div></div>';
  else {
    body += '<div class="ac-list">' + list.map(function (sq) {
      const members = Array.isArray(sq.members) ? sq.members.length : 0;
      const meta = [sportName(sq.sport), L(members + ' لاعب', members + ' players')].filter(Boolean).join(' · ');
      return '<button type="button" class="ac-row" data-act="squad" data-id="' + esc(sq.id) + '">'
        + '<span class="ac-ava">' + ic('team') + '</span>'
        + '<span class="ac-main"><span class="ac-name">' + esc(sq.name || sq.id) + '</span>'
        + '<span class="ac-meta">' + esc(meta) + '</span></span>'
        + '<span class="ac-side"><span class="ac-pill mut">' + esc(L('افتح', 'Open')) + '</span></span></button>';
    }).join('') + '</div>';
  }
  body += '<div class="ac-actions"><button type="button" class="ac-btn ghost wide" data-act="old">' + esc(L('إدارة الفرق في التطبيق', 'Manage squads in the app')) + '</button></div>';
  return { top: top, body: body };
}

/* ---------------- شاشة: المستشار الذكي ---------------- */
function advisorScreen() {
  const email = state.params.email || '';
  const client = (cache.clients.data || []).filter(function (c) { return c.email === email; })[0];
  const th = state.advisor.thread;
  const top = '<button type="button" class="ac-ibtn" data-act="' + (email ? 'client' : 'back') + '" title="' + esc(L('رجوع', 'Back')) + '">' + ic('chev') + '</button>'
    + '<div class="ac-top-txt"><h1>' + esc(L('المستشار الذكي', 'Smart advisor')) + '</h1>'
    + '<small>' + esc(client ? client.name : L('اختر عميل من برنامجه', 'Open it from a client program')) + '</small></div>';
  const domains = [
    { key: 'training', ar: 'تمرين', en: 'Training' },
    { key: 'rehab', ar: 'تأهيل', en: 'Rehab' },
    { key: 'nutrition', ar: 'تغذية', en: 'Nutrition' },
    { key: 'case', ar: 'الحالة', en: 'Case' }
  ];
  let body = '<div class="ac-seg">' + domains.map(function (d) {
    return '<button type="button" class="' + (state.advisor.domain === d.key ? 'on' : '') + '" data-act="advdomain" data-key="' + d.key + '">' + esc(L(d.ar, d.en)) + '</button>';
  }).join('') + '</div>';
  body += '<div class="ac-card" id="ac-adv-log" style="min-height:160px">';
  if (!th.length) body += '<div class="ac-empty">' + esc(L('اسأل عن برنامج العميل — يُحفظ الرد كمسودة في المحرر عند الضغط.', 'Ask about the program — the answer becomes a draft in the editor.')) + '</div>';
  th.forEach(function (m) {
    const mine = m.from === 'me';
    body += '<div style="margin:8px 0;padding:10px 12px;border-radius:14px;'
      + (mine ? 'background:rgba(51,224,124,.12);border:1px solid rgba(51,224,124,.28)' : 'background:rgba(255,255,255,.05);border:1px solid var(--line2)')
      + '"><div style="font-size:11px;color:var(--mut2);margin-bottom:4px">' + esc(mine ? L('أنت', 'You') : L('المستشار', 'Advisor')) + '</div>'
      + '<div style="font-size:13.5px;white-space:pre-wrap">' + esc(m.text) + '</div>'
      + (m.draft ? '<div class="ac-actions"><button type="button" class="ac-btn" data-act="editor">' + ic('edit') + esc(L('افتح المحرر', 'Open editor')) + '</button></div>' : '')
      + '</div>';
  });
  body += '</div>';
  body += '<div class="ac-search" style="margin-top:10px">'
    + '<input id="ac-adv-input" type="text" value="' + esc(state.advisor.draft || '') + '" placeholder="' + esc(L('اكتب سؤالك للمستشار', 'Ask the advisor')) + '">'
    + '</div>';
  body += '<div class="ac-actions">'
    + '<button type="button" class="ac-btn wide" data-act="advsend">' + ic('send') + esc(state.advisor.busy ? L('جارٍ الإرسال…', 'Sending…') : L('أرسل', 'Send')) + '</button>'
    + '</div>';
  if (state.advisor.msg) body += '<div class="ac-msg ' + (state.advisor.msgBad ? 'bad' : '') + '">' + esc(state.advisor.msg) + '</div>';
  return { top: top, body: body };
}

async function advisorSettings() {
  const snap = await getDoc(doc(db, 'settings', 'public'));
  if (snap.exists() && snap.data().url) return snap.data().url;
  return null;
}

async function advisorApi(action, extra) {
  const url = await advisorSettings();
  if (!url) throw new Error(L('المستشار غير مُهيّأ في الإعدادات', 'Advisor is not configured'));
  const user = auth && auth.currentUser;
  if (!user) throw new Error('auth');
  const idToken = await user.getIdToken();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(Object.assign({ action: action, idToken: idToken }, extra || {}))
  });
  return res.json();
}

async function advisorPayload(email, domain) {
  const [dayData, prog, clientSnap] = await Promise.all([
    loadDay(email).catch(function () { return null; }),
    loadProgram(email).catch(function () { return null; }),
    getDoc(doc(db, 'clients', email)).catch(function () { return null; })
  ]);
  const b = (clientSnap && clientSnap.exists()) ? clientSnap.data() : {};
  const health = dayData ? dayData.health : blankHealth();
  const conds = window.__acConditions || {};
  const profile = {
    gender: b.gender || undefined,
    age: num(b.age) || undefined,
    weightKg: num(b.weight) || undefined,
    heightCm: num(b.height) || undefined,
    activity: b.activity || undefined,
    sports: [].concat(Array.isArray(b.sports) ? b.sports : [], b.sport || []).filter(function (x, i, all) { return x && all.indexOf(x) === i; }),
    goals: Array.isArray(b.goals) && b.goals.length ? b.goals : (b.goal ? [b.goal] : []),
    focus: Array.isArray(b.focus) ? b.focus : [],
    trainingDaysPerWeek: b.trainingDaysPref || undefined,
    mealsPerDay: b.mealsPerDay || undefined,
    sleepHours: b.sleepHours || undefined,
    pain: b.painFlag ? (String(b.painNote || '').slice(0, 300) || 'yes') : undefined,
    conditions: (health.conditions || []).map(function (k) {
      const c = conds[k] || {};
      return { key: k, name: c.en || k, needsClearance: !!c.clearance, care: (c.care && c.care.en) || [], stop: (c.stop && c.stop.en) || [] };
    }),
    pregnancyWeek: health.pregnancy && health.pregnancy.active ? (health.pregnancy.week || 'yes') : undefined,
    postpartum: health.postpartum || undefined,
    clearance: (health.clearance && health.clearance.status) || 'none'
  };
  Object.keys(profile).forEach(function (k) { if (profile[k] === undefined) delete profile[k]; });

  const daysAr = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const out = { domain: domain, lang: lang(), days: lang() === 'en' ? daysEn : daysAr, profile: profile };

  /* تمرين: ملخص الأسبوع الحالي بنفس شكل التطبيق */
  const training = normWeek(prog && prog.workouts ? prog.workouts.week : null).map(function (d, i) {
    const items = [];
    SECTION_KEYS.forEach(function (k) {
      (d.sections[k] || []).forEach(function (ex) {
        items.push({ section: k, id: ex.libId || '', name: exName(ex), sets: ex.sets, reps: ex.reps });
      });
    });
    return { day: i, rest: !!d.rest, title: d.title || '', items: items };
  }).filter(function (d) { return d.rest || d.items.length; });

  /* تأهيل: نفس شكل advisorRehabSummary في التطبيق */
  const r = (prog && prog.rehab) || {};
  const rehab = {
    bodyPart: r.bodyPart || '', injury: r.injury || '', about: String(r.about || '').slice(0, 500), currentPhase: num(r.currentPhase),
    phases: (r.phases || []).map(function (ph) {
      return {
        name: ph.name || '', goal: ph.goal || '', criteria: ph.criteria || '',
        items: (ph.exercises || []).map(function (ex) { return { id: ex.libId || '', name: exName(ex), sets: ex.sets, reps: ex.reps }; })
      };
    })
  };

  /* تغذية: نفس شكل advisorNutritionSummary في التطبيق */
  const n = (prog && prog.nutrition) || {};
  const nutrition = {
    targets: n.targets || {},
    days: (n.week || []).map(function (d, i) {
      const meals = {};
      Object.keys(d.meals || {}).forEach(function (k) {
        const list = (d.meals[k] || []).map(function (it) { return { id: it.foodId || '', name: it.name || '', grams: it.grams }; });
        if (list.length) meals[k] = list;
      });
      return { day: i, meals: meals };
    }).filter(function (d) { return Object.keys(d.meals).length; }),
    supplements: (n.supplements || []).map(function (sp) { return { id: sp.supId || '', name: sp.name, dose: sp.dose, when: sp.when }; })
  };

  const injuries = (prog && prog.injuries ? prog.injuries : []).slice(0, 5).map(function (x) {
    return { bodyParts: x.bodyParts || [], description: String(x.description || '').slice(0, 400), status: x.status || '', reported: String(x.createdAt || '').slice(0, 7) };
  });

  if (domain === 'training') out.current = training;
  else if (domain === 'rehab') out.current = rehab;
  else if (domain === 'nutrition') out.current = nutrition;
  else out.current = [];

  if (domain === 'case') out.extra = { injuries: injuries, training: training, rehab: rehab, nutrition: nutrition };
  else if (injuries.length) out.extra = { injuries: injuries };

  /* كتالوج المكتبة — الأولوية للمكتبة زي التطبيق */
  try {
    if (domain === 'training' || domain === 'rehab' || domain === 'case') {
      if (!EX_MAP) await loadRefs();
      const bad = (health.conditions || []).concat(health.pregnancy && health.pregnancy.active ? ['pregnancy'] : []);
      const lines = [];
      const seen = {};
      (EX_MAP ? Object.keys(EX_MAP).map(function (k) { return EX_MAP[k]; }) : []).forEach(function (ex) {
        if (!ex || !ex.id || seen[ex.id]) return;
        const cautions = Array.isArray(ex.cautions) ? ex.cautions : [];
        if (cautions.some(function (c) { return bad.indexOf(c) !== -1; })) return;
        seen[ex.id] = 1;
        const nm = ex.name ? (ex.name.en || ex.name.ar || '') : '';
        lines.push([ex.id, nm, ex.category || '', (ex.primaryMuscles || []).join(','), ex.equipment || '', ex.level || '', ex.type || ''].join(' | '));
      });
      out.catalog = lines;
    }
    if (domain === 'nutrition') {
      const [f, sp] = await Promise.all([import('./food-library.js'), import('./supplement-library.js')]);
      out.catalog = (f.FOOD_LIBRARY || []).map(function (x) {
        return [x.id, x.en || x.ar || x.name || '', x.cat || '', [x.c, x.p, x.cb, x.f].map(function (v) { return num(v); }).join('/')].join(' | ');
      });
      out.supplements = (sp.SUPPLEMENT_LIBRARY || []).map(function (x) {
        return [x.id, x.en || x.ar || '', x.grade || '', (x.dose && x.dose.en) || '', (x.care && x.care.en) || ''].join(' | ');
      });
    }
  } catch (e) { out.catalog = out.catalog || []; }
  return out;
}

async function advisorSend() {
  const email = state.params.email || '';
  const text = String(state.advisor.draft || '').trim();
  if (!text || state.advisor.busy) return;
  if (!email) { toast(L('افتح برنامج عميل أولًا', 'Open a client program first')); return; }
  state.advisor.busy = true;
  state.advisor.msg = L('جارٍ التفكير…', 'Thinking…');
  state.advisor.msgBad = false;
  state.advisor.thread.push({ from: 'me', text: text });
  state.advisor.draft = '';
  render();
  try {
    const payload = await advisorPayload(email, state.advisor.domain);
    payload.messages = state.advisor.thread.map(function (m) { return { from: m.from === 'me' ? 'specialist' : 'advisor', text: m.text }; });
    const data = await advisorApi('adv_chat', payload);
    if (!data || !data.ok) throw new Error((data && data.error) || '—');
    const draft = !!(data.week || data.phases || data.nutrition);
    state.advisor.thread.push({ from: 'ai', text: data.reply || '', draft: draft });
    state.advisor.msg = typeof data.left === 'number' ? L('متبقٍ ' + data.left + ' من الأسئلة اليوم', data.left + ' questions left today') : '';
  } catch (e) {
    state.advisor.thread.pop();
    state.advisor.draft = text;
    state.advisor.msg = L('المستشار لا يستجيب الآن: ', 'Advisor did not answer: ') + ((e && e.message) || '');
    state.advisor.msgBad = true;
  } finally {
    state.advisor.busy = false;
    render();
  }
}

/* ---------------- تشغيل ---------------- */
function registerNav() {
  const nav = window.__adamNav;
  if (!nav || !nav.go) return false;
  nav.go.coach = function () { show('clients'); };
  nav.go.coachAdherence = function () { show('adherence'); };
  nav.go.coachToday = function () { show('today'); };
  nav.go.coachSquads = function () { show('squads'); };
  nav.go.coachProviders = function () { show('providers'); };
  return true;
}

function entryButton() {
  const cs = document.getElementById('clients-screen');
  if (!cs || !state.isCoach) return;
  if (document.getElementById('ac-open')) return;
  const b = document.createElement('button');
  b.id = 'ac-open';
  b.type = 'button';
  b.className = 'ac-btn wide';
  b.style.margin = '0 0 12px';
  b.innerHTML = ic('users') + '<span>' + esc(L('لوحة المدرب', 'Coach dashboard')) + '</span>';
  b.addEventListener('click', function () { show('clients'); });
  cs.insertBefore(b, cs.firstChild);
}

let autoOpened = false;
function maybeAutoOpen() {
  if (!state.ready || !state.isCoach || autoOpened) return;
  try { if (sessionStorage.getItem('ac.auto') === '0') { entryButton(); return; } } catch (e) { /* تجاهل */ }
  const cs = document.getElementById('clients-screen');
  if (!cs || cs.classList.contains('hidden')) return;
  /* لو v6 شغال، مفيش فتح تلقائي للوحة القديمة من وراه */
  if (document.body.classList.contains('v6-on')) return;
  autoOpened = true;
  show('clients');
}

function watchEntry() {
  const cs = document.getElementById('clients-screen');
  if (!cs) { setTimeout(watchEntry, 400); return; }
  entryButton();
  new MutationObserver(function () { if (!cs.classList.contains('hidden')) { entryButton(); maybeAutoOpen(); } })
    .observe(cs, { attributes: true, attributeFilter: ['class'] });
  maybeAutoOpen();
}

/* ---------------- باب لوحة المدرب جوه التصميم الجديد (v6) ----------------
   التصميم الجديد بيغطي شاشة التطبيق القديمة بطبقة z-index 9000، فزرار
   «لوحة المدرب» اللي جوه #clients-screen مبقى مشوفش للمدرب. الباب ده بيظهر
   للمدرب بس فوق التصميم الجديد، وبيفتح نفس اللوحة (show('clients')).
   لو التطبيق رجع للشكل القديم الباب بيختفي والزرار القديم شغال زي ما هو. */
var doorBtn = null;
function syncDoor() {
  if (typeof document === 'undefined' || !document.body) return;
  var need = !!(state.ready && state.isCoach && !state.err &&
    document.body.classList.contains('v6-on') && rootHidden());
  if (!need) { if (doorBtn) doorBtn.hidden = true; return; }
  if (!doorBtn) {
    doorBtn = document.createElement('button');
    doorBtn.id = 'ac-door';
    doorBtn.type = 'button';
    doorBtn.innerHTML = ic('users') + '<span>' + esc(L('لوحة المدرب', 'Coach dashboard')) + '</span>';
    doorBtn.addEventListener('click', function () {
      /* v6 هو اللي بيتنقّل دلوقتي: بننحيه الأول وبعدين نفتح اللوحة القديمة */
      try {
        document.body.classList.remove('v6-on');
        document.body.classList.remove('v6-guest');
        var vm = document.getElementById('adam-v6-mount');
        if (vm) vm.hidden = true;
        window.__ADAM_V6_LATCH = true;
      } catch (eD) {}
      show('clients');
    });
    document.body.appendChild(doorBtn);
  }
  doorBtn.hidden = false;
}
if (typeof document !== 'undefined' && document.body) {
  new MutationObserver(function () { syncDoor(); })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });
}

/* مسار تجريبي للمعاينة: window.__AC_DEMO__ بيتحط قبل تحميل الملف */
function demoBoot(d) {
  state.ready = true;
  state.me = 'coach@demo';
  state.isCoach = true;
  state.isAdmin = true;
  state.canClear = true;
  cache.clients = { data: d.clients || [], at: Date.now() };
  Object.keys(d.days || {}).forEach(function (k) { cache.day[k] = Object.assign({ at: Date.now(), failed: false }, d.days[k]); });
  Object.keys(d.programs || {}).forEach(function (k) { cache.program[k] = Object.assign({ at: Date.now(), failed: false }, d.programs[k]); });
  cache.staff = { data: d.staff || { injuries: [], consults: [], clearance: [] }, at: Date.now() };
  cache.providers = { data: d.providers || [], at: Date.now() };
  cache.squads = { data: d.squads || [], at: Date.now() };
  if (d.tab) state.tab = d.tab;
  libs().then(function () { if (root && !root.hidden) render(); }).catch(function () {});
  ensureRoot();
  show(d.start || 'clients', d.startEmail ? { email: d.startEmail } : {});
}

if (typeof window !== 'undefined') {
  window.AdamCoach = {
    /* open('client', { email }) يفتح برنامج عميل بعينه، و open('provider', { email }) بروفايل متخصص */
    open: function (route, params) { show(route || 'clients', params); },
    close: hide,
    refresh: function () { refresh(true); },
    state: state,
    /* جسر القراءة لشاشات v6: نفس الكاش اللي اللوحة بتقراه، عشان الشاشات
       الجديدة تعرض بيانات حقيقية بدل العيّنات المخترعة (B10). */
    data: {
      ready: function () { return !!(state.ready && !state.err); },
      me: function () { return state.me; },
      isAdmin: function () { return !!state.isAdmin; },
      clients: function () { return (cache.clients.data || []).slice(); },
      staff: function () { return cache.staff.data || { injuries: [], consults: [], clearance: [] }; },
      providers: function () { return (cache.providers.data || []).slice(); },
      bookings: function () { return (cache.bookings.data || []).slice(); },
      classes: function () { return (cache.classes.data || []).slice(); },
      program: function (email) { return cache.program[String(email || '')] || null; },
      loadClients: function () { return loadClients(false); },
      loadStaff: function () { return loadStaff(false); },
      loadProviders: function () { return loadProviders(false); },
      loadBookings: function () { return loadBookings(false); },
      loadClasses: function () { return loadClasses(false); },
      loadProgram: function (email) { return loadProgram(String(email || ''), false); },
      myProvider: function () { return cache.me ? cache.me.data : null; },
      rehab: function (email) { var c = cache.rehab && cache.rehab['rehab:' + String(email || '')]; return c ? c.data : null; },
      payment: function () { return cache.payment ? cache.payment.data : null; },
      loadPayment: function () { return loadPayment(false); },
      loadRehab: function (email) { return loadRehab(email); },
      loadMyProvider: function () { return loadMyProvider(false); }
    }
  };
}

/* ستايل شريط الأيام: الرقم بدل النقطة. بيتحقن من الـJS عشان ملف الـCSS ما يتلمسش. */
function injectUiCss() {
  if (typeof document === 'undefined' || document.getElementById('ac-ui-extra')) return;
  const st = document.createElement('style');
  st.id = 'ac-ui-extra';
  st.textContent = '.ac-day .ac-dayn{font-size:10px;line-height:1;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.45)}'
    + '.ac-day.has .ac-dayn{color:var(--green)}'
    + '.ac-day.rest .ac-dayn{color:var(--blue)}'
    + '#ac-door{position:fixed;inset-inline-end:14px;bottom:calc(78px + env(safe-area-inset-bottom));z-index:9150;display:flex;align-items:center;gap:8px;padding:11px 16px;border:1px solid rgba(120,255,205,.30);border-radius:999px;background:linear-gradient(180deg,#12a05f,#0d7a49);color:#eafff5;font:700 14px/1 "Readex Pro","Cairo",system-ui,sans-serif;box-shadow:0 10px 26px rgba(0,0,0,.45);cursor:pointer;direction:rtl;-webkit-tap-highlight-color:transparent}'
    + '#ac-door[hidden]{display:none!important}'
    + '#ac-door svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.9}';
  document.head.appendChild(st);
}
if (typeof document !== 'undefined') injectUiCss();

if (typeof window !== 'undefined' && window.__AC_DEMO__) {
  demoBoot(window.__AC_DEMO__);
} else {
  let navTries = 0;
  const navTimer = setInterval(function () {
    navTries++;
    if (registerNav() || navTries > 60) clearInterval(navTimer);
  }, 500);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchEntry);
  else watchEntry();
  boot();
  loadRefs().catch(function () {});
}
