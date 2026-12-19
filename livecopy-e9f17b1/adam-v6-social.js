/* ============================================================
   ADAM v6 — طبقة المجتمع والتواصل
   ------------------------------------------------------------
   شاشات: فريقي · الشات · المحادثة · الأصدقاء والستوري · المسابقات
   · متجر النقاط · الإشعارات · شكاواي · الاستشارة · فرق التمرين
   ملف مستقل: مش بيلمس adam-v6.css ولا adam-v6.js ولا index.html.
   بيشتغل جوه نفس حاوية v6 (#adam-v6-mount) وبيرجّع لشاشات v6 بـAdamV6.go.
   بيانات حقيقية من Firestore — نفس مجموعات التطبيق القديم ونفس شكل الاستعلامات.
   ============================================================ */
import { firebaseConfig, COACH_EMAIL } from './firebase-config.js';
import { getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import * as F from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

var MOCK = window.__ADAM_SOC_MOCK || null;
var db = null, auth = null;
try {
  var app = (getApps && getApps().length) ? getApps()[0] : initializeApp(firebaseConfig);
  db = F.getFirestore(app);
  auth = getAuth(app);
} catch (e) { /* المعاينة من غير فايربيز */ }

/* ---------------- نصوص ---------------- */
var EN = function () { try { return (document.documentElement.lang || 'ar') === 'en'; } catch (e) { return false; } };
function L(ar, en) { return EN() ? (en || ar) : ar; }

/* أرقام عربية-هندية لما اللغة عربي — نفس نظام v6 */
/* الأرقام لاتينية في التطبيق كله — قاعدة آدم الجديدة */
function num(n) { return String(n == null ? '' : n); }
function nIso(n) { return '<span dir="ltr" style="unicode-bidi:isolate">' + num(n) + '</span>'; }

/* ---------------- أيقونات ---------------- */
var IC = {
  mic: '<path d="M12 3.6a2.6 2.6 0 0 0-2.6 2.6v5.6a2.6 2.6 0 0 0 5.2 0V6.2A2.6 2.6 0 0 0 12 3.6z"/><path d="M6 11.4a6 6 0 0 0 12 0"/><path d="M12 17.4V21"/>',
  back: '<path d="M9 5 16 12l-7 7"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  users: '<circle cx="9" cy="8.2" r="3.2"/><path d="M2.8 19.6c.9-3.4 3.4-5.2 6.2-5.2s5.3 1.8 6.2 5.2"/><path d="M16.2 5.6a3 3 0 0 1 0 5.6M17.6 14.9c2.1.5 3.6 2.1 4.2 4.7"/>',
  chat: '<path d="M4 5.5h16v10.5H9l-4 3.5v-3.5H4z"/>',
  send: '<path d="M20 4 10 14"/><path d="M20 4l-7 17-3-7-7-3z"/>',
  bell: '<path d="M6.5 17.5c.7-1.2 1-2.6 1-4.2 0-3.1 2-5.3 4.5-5.3s4.5 2.2 4.5 5.3c0 1.6.3 3 1 4.2z"/><path d="M10 20.2c.5.6 1.2.9 2 .9s1.5-.3 2-.9"/>',
  heart: '<path d="M12 20.2s-7.6-4.6-7.6-10A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.8c0 5.4-7.6 10-7.6 10z"/>',
  star: '<path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.3-4.8-2.6L7.2 18.8l1-5.3-4-3.8 5.4-.7z"/>',
  flame: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2 1 2 0-3 1-5 2-8z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5.5H5.5V7A3 3 0 0 0 8 10M16 5.5h2.5V7A3 3 0 0 1 16 10"/><path d="M12 13v4M9 20h6"/>',
  gift: '<rect x="3.5" y="9" width="17" height="11" rx="2"/><path d="M3.5 13.5h17M12 9v11"/><path d="M12 9c-1-3-4.5-3.6-4.5-1.2C7.5 9 10 9 12 9s4.5 0 4.5-1.2C16.5 5.4 13 6 12 9z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
  search: '<circle cx="11" cy="11" r="6.4"/><path d="m16 16 4.4 4.4"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17 4.5-4.5 3 3L16 12l4 5"/>',
  file: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5V8h4"/>',
  alert: '<path d="M12 4.4 21 19.6H3z"/><path d="M12 9.8v4.2M12 16.6v.1"/>',
  calendar: '<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2.6"/><path d="M8 3v4M16 3v4M3.4 10.4h17.2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/>',
  dumbbell: '<path d="M3 10.5v3M5.6 8v8M18.4 8v8M21 10.5v3"/><path d="M8.6 6.2v11.6M15.4 6.2v11.6M8.6 12h6.8"/>',
  trend: '<path d="M3 17.5 9.2 11l3.6 3.4L21 6.2"/><path d="M15.4 6.2H21v5.4"/>',
  apple: '<path d="M12 8.6c-2.6-1.7-6.4-.6-6.4 4.2 0 4.2 2.6 8.2 4.7 8.2.9 0 1.1-.4 1.7-.4s.8.4 1.7.4c2.1 0 4.7-4 4.7-8.2 0-4.8-3.8-5.9-6.4-4.2z"/><path d="M12 8.6c0-2.1 1-3.6 3.1-4.2"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
  shield: '<path d="M12 3.5 19 6v6c0 4-3 7-7 8.5C8 19 5 16 5 12V6z"/><path d="m9 12 2 2 4-4"/>',
  spark: '<path d="M12 3.5 13.8 9l5.7 1.8L13.8 12.6 12 18l-1.8-5.4L4.5 10.8 10.2 9z"/>',
  droplet: '<path d="M12 3.2c3.4 4 5.6 6.6 5.6 9.6a5.6 5.6 0 0 1-11.2 0c0-3 2.2-5.6 5.6-9.6z"/>',
  medal: '<circle cx="12" cy="14.5" r="4.6"/><path d="M8.4 10.4 6 4h4l2 4.2M15.6 10.4 18 4h-4l-2 4.2"/>',
  arm: '<path d="M6 20c-.7-2.8-.4-5.4 1-7.7C8.4 9.7 10.9 8.4 13.6 8.4c2.3 0 3.9 1 4.9 2.8.7 1.3.9 2.8.9 4.4 0 1.7-.5 3.2-1.5 4.4"/><path d="M9 4.4c1.5-1.1 3.6-1.3 5.2-.3 1.3.8 1.9 2 1.8 3.5"/>',
  chevR: '<path d="M14.5 5 7.5 12l7 7"/>',
  team: '<circle cx="12" cy="7.4" r="3"/><circle cx="5.6" cy="10" r="2.2"/><circle cx="18.4" cy="10" r="2.2"/><path d="M6.4 19.4c.7-2.9 2.9-4.5 5.6-4.5s4.9 1.6 5.6 4.5"/><path d="M2.6 17.6c.4-1.9 1.7-3 3.5-3.1M21.4 17.6c-.4-1.9-1.7-3-3.5-3.1"/>'
};
function ico(n, cls) {
  return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>';
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
  });
}

/* ---------------- الحالة ---------------- */
var S = {
  me: '', role: 'client', name: '', photo: '',
  screen: '', params: {}, loading: false, error: '',
  threads: null, thread: null, msgs: [], msgUnsub: null,
  friends: null, pubs: {}, code: '', cheersIn: [], cheersOut: {},
  stories: [], myStories: [], seen: {},
  challenges: [], joined: {}, rewards: [], redemptions: [],
  notifs: [], complaints: [], consults: [], team: [], squads: [],
  tab: 'friends', q: '', ready: false
};

var HERO = {
  team: 'gifs/battle-rope-slam.webp',
  chat: 'assets/v6/char-m.jpg',
  friends: 'assets/v6/char-f.jpg',
  challenges: 'gifs/back-squat-to-jump-squat-contrast.webp',
  points: 'gifs/archer-push-up.webp',
  notif: 'gifs/banded-monster-walk.webp',
  consult: 'assets/v6/char-m-card.jpg',
  complaints: 'assets/v6/char-f-card.jpg',
  squads: 'gifs/barbell-row.webp'
};
var HERO_FALLBACK = 'assets/v6/char-m.jpg';
function heroImg(key) {
  var src = HERO[key] || HERO_FALLBACK;
  return '<img src="' + src + '" alt="" onerror="this.onerror=null;this.src=\'' + HERO_FALLBACK + '\'">';
}

/* ---------------- الحاوية والتنقل ---------------- */
function hostEl() {
  var h = document.getElementById('adam-v6-mount');
  if (!h) {
    h = document.createElement('div');
    h.id = 'adam-v6-mount';
    document.body.appendChild(h);
  }
  return h;
}
function showHost() {
  var h = hostEl();
  h.hidden = false;
  h.className = 'v6-app vs-app';
  try { document.body.classList.add('v6-on'); } catch (e) {}
  return h;
}

/* ---------------- تواريخ ---------------- */
function todayStamp() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function dayOf(iso) { return String(iso || '').slice(0, 10); }
function ago(iso) {
  var t = Date.parse(iso || '');
  if (!t) return '';
  var s = Math.floor((Date.now() - t) / 1000);
  if (s < 60) return L('الآن', 'now');
  if (s < 3600) {
    var mi = Math.floor(s / 60);
    return mi === 1 ? L('قبل دقيقة', '1m ago') : mi === 2 ? L('قبل دقيقتين', '2m ago') : L('قبل ' + num(mi) + ' ' + plWord(mi, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة'), mi + 'm ago');
  }
  if (s < 86400) {
    var hr = Math.floor(s / 3600);
    return hr === 1 ? L('قبل ساعة', '1h ago') : hr === 2 ? L('قبل ساعتين', '2h ago') : L('قبل ' + num(hr) + ' ' + plWord(hr, 'ساعة', 'ساعتين', 'ساعات', 'ساعة'), hr + 'h ago');
  }
  if (s < 172800) return L('أمس', 'yesterday');
  var dy = Math.floor(s / 86400);
  return dy === 2 ? L('قبل يومين', '2d ago') : L('قبل ' + num(dy) + ' ' + plWord(dy, 'يوم', 'يومين', 'أيام', 'يومًا'), dy + 'd ago');
}
function clock(iso) {
  var d = new Date(iso || '');
  if (isNaN(d.getTime())) return '';
  var h = d.getHours(), m = d.getMinutes();
  var ap = h < 12 ? L('ص', 'AM') : L('م', 'PM');
  h = h % 12; if (!h) h = 12;
  return '\u200E' + num(h) + ':' + String(m).padStart(2, '0') + '\u200E ' + ap;
}
function dayLabel(iso) {
  var d = new Date(iso || '');
  if (isNaN(d.getTime())) return '';
  var t0 = new Date(); t0.setHours(0, 0, 0, 0);
  var dd = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  var diff = Math.round((t0 - dd) / 86400000);
  if (diff === 0) return L('اليوم', 'Today');
  if (diff === 1) return L('أمس', 'Yesterday');
  var days = L(['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  return days[d.getDay()] + ' ' + num(d.getDate()) + '/' + num(d.getMonth() + 1);
}
function daysLeft(end) {
  var t = Date.parse(end + 'T12:00:00');
  if (isNaN(t)) return 0;
  return Math.max(0, Math.round((t - Date.now()) / 86400000)) + 1;
}

/* ---------------- الصور الرمزية ---------------- */
function initials(name) {
  var parts = String(name || '').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  if (/[\u0600-\u06FF]/.test(parts[0].charAt(0))) return parts[0].charAt(0);
  return (parts[0].charAt(0) + (parts[1] ? parts[1].charAt(0) : '')).toUpperCase();
}
function hue(text) {
  var h = 0, s = String(text || '');
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
}
function avatar(name, photo, cls) {
  if (photo) return '<span class="vs-av ' + (cls || '') + '"><img src="' + esc(photo) + '" alt=""></span>';
  /* مفيش اسم = أيقونة محايدة بلون البراند، مش حرف «؟» على دايرة حمرا */
  if (!initials(name)) return '<span class="vs-av vs-av-ph ' + (cls || '') + '" aria-hidden="true">' + ico('users') + '</span>';
  var c = hue(name);
  return '<span class="vs-av ' + (cls || '') + '" style="background:linear-gradient(150deg,hsl(' + c + ' 38% 26%),#101f28)">' +
    esc(initials(name)) + '</span>';
}

/* ---------------- الطبقة: قراءة وكتابة ---------------- */
function col(path) { return F.collection(db, path); }
function docRef(path, id) { return F.doc(db, path, id); }
function q(ref, ...w) { return F.query(ref, ...w); }

/* ===== قراءة بمهلة: القديم كان بيستنى 20 ثانية وبعدها يقول «تعذّر» ===== */
function withTimeout(p, ms) {
  return new Promise(function (resolve, reject) {
    var done = false;
    var t = setTimeout(function () { if (done) return; done = true; reject(new Error('timeout')); }, ms || 20000);
    Promise.resolve(p).then(function (v) { if (done) return; done = true; clearTimeout(t); resolve(v); },
      function (e) { if (done) return; done = true; clearTimeout(t); reject(e); });
  });
}
function T(p) { return withTimeout(p, 20000); }
function getDoc(ref) { return T(F.getDoc(ref)); }
function getDocs(ref) { return T(F.getDocs(ref)); }

/* ===== الهوية قبل أي قراءة: كان S.me بيفضل فاضي أول لحظة ===== */
var authWait = null;
function waitAuth() {
  if (MOCK || S.ready) return Promise.resolve();
  if (authWait) return authWait;
  authWait = new Promise(function (resolve) {
    var settled = false;
    function finish() { if (settled) return; settled = true; resolve(); }
    setTimeout(finish, 9000);
    if (!auth || !auth.onAuthStateChanged) return finish();
    var off = auth.onAuthStateChanged(function (user) {
      if (!user) return finish();
      whoAmI().then(function (me) {
        if (me) { S.me = me.email; S.role = me.role; S.name = me.name; S.photo = me.photo; S.ready = true; }
        try { off && off(); } catch (e) {}
        finish();
      }).catch(finish);
    });
  });
  return authWait;
}

/* ===== إشعار: نفس مستند التطبيق القديم ===== */
/* قاموس الإشعارات — مطابق حرفيًا لـ notif_t_* / notif_b_* في app.js.
   t = عنوان قصير، b = سطر التفصيل. القديم بيرسم الاتنين ورا بعض، فمينفعش يبقوا نفس النص. */
var NT = {
  chat_client: {
    ar: { t: 'رسالة جديدة من فريقك', b: '{name}: {text}' },
    en: { t: 'New message from your team', b: '{name}: {text}' }
  },
  chat_team: {
    ar: { t: 'رسالة من {name}', b: '{text}' },
    en: { t: 'Message from {name}', b: '{text}' }
  },
  friend_req: {
    ar: { t: 'طلب صداقة', b: 'يريد {name} إضافتك صديقًا على ADAM' },
    en: { t: 'Friend request', b: '{name} wants to be your friend on ADAM' }
  },
  cheer: {
    ar: { t: 'يشجّعك {name}: {e}', b: 'افتح ADAM وأكمل أنشطتك اليوم' },
    en: { t: '{name} is cheering you on: {e}', b: 'Open ADAM and close your rings today' }
  },
  story_react: {
    ar: { t: 'أُعجب {name} بقصتك', b: 'استمر' },
    en: { t: '{name} liked your story', b: 'Keep it up' }
  },
  complaint: {
    ar: { t: 'شكوى جديدة من {name}', b: '{type} — {text}' },
    en: { t: 'New complaint from {name}', b: '{type} — {text}' }
  },
  complaint_urgent: {
    ar: { t: 'شكوى مستعجلة من {name}', b: '{type} — {text}' },
    en: { t: 'Urgent complaint from {name}', b: '{type} — {text}' }
  },
  consult_request: {
    ar: { t: 'طلب استشارة من {name}', b: '{text}' },
    en: { t: 'Consultation request from {name}', b: '{text}' }
  },
  redeem_req: {
    ar: { t: 'طلب جائزة', b: 'يريد {name} «{t}»' },
    en: { t: 'Reward request', b: '{name} wants “{t}”' }
  }
};
function nFill(str, params, lang) {
  return String(str || '').replace(/\{(\w+)\}/g, function (_, k) {
    var v = params[k];
    if (v && typeof v === 'object') v = (v[lang] != null ? v[lang] : v.ar);
    return v == null ? '' : String(v);
  });
}
function nText(type, params) {
  var d = NT[type] || { ar: { t: '', b: '' }, en: { t: '', b: '' } };
  var p = params || {};
  return {
    ar: { t: nFill(d.ar.t, p, 'ar'), b: nFill(d.ar.b, p, 'ar') },
    en: { t: nFill(d.en.t, p, 'en'), b: nFill(d.en.b, p, 'en') }
  };
}

async function notifyUser(to, type, opts) {
  if (MOCK) return;
  opts = opts || {};
  var me = String(S.me || '').toLowerCase();
  var list = (Array.isArray(to) ? to : [to]).map(function (x) { return String(x || '').toLowerCase(); })
    .filter(function (x) { return x && x !== me; });
  var nt = opts.text || nText(type, opts.params || {});
  var arT, arB, enT, enB;
  if (nt && nt.ar && typeof nt.ar === 'object') {
    arT = String(nt.ar.t || ''); arB = String(nt.ar.b || '');
    enT = String((nt.en && nt.en.t) || arT); enB = String((nt.en && nt.en.b) || arB);
  } else if (nt && typeof nt === 'object') {
    arT = arB = String(nt.ar || ''); enT = enB = String(nt.en || arT);
  } else {
    arT = arB = enT = enB = String(nt || '');
  }
  var bi = { ar: { t: arT, b: arB }, en: { t: enT, b: enB } };
  for (var i = 0; i < list.length; i++) {
    try {
      await F.addDoc(col('notifications'), {
        to: list[i], from: S.me, type: type,
        text: bi,                       /* شكل adam-v6 القديم: {ar:{t,b},en:{t,b}} */
        title: EN() ? enT : arT, body: EN() ? enB : arB, /* نفس المحتوى لشاشة الإشعارات الجديدة */
        target: opts.target || '', about: opts.about || '', aboutName: opts.aboutName || '',
        createdAt: new Date().toISOString(), read: false
      });
    } catch (e) { /* الإشعار مايوقفش العملية */ }
  }
}

async function whoAmI() {
  if (MOCK) return { email: MOCK.me, role: MOCK.role || 'client', name: MOCK.name || '' };
  var user = auth && auth.currentUser;
  if (!user) return null;
  var email = String(user.email || '').toLowerCase();
  var role = 'client', name = '', photo = '';
  try {
    var p = await getDoc(docRef('providers', email));
    if (p.exists()) { role = 'provider'; name = p.data().name || ''; photo = p.data().photo || ''; }
  } catch (e) {}
  if (role === 'client') {
    try {
      var c = await getDoc(docRef('clients', email));
      if (c.exists()) { name = c.data().name || ''; photo = c.data().photo || ''; }
    } catch (e) {}
  }
  return { email: email, role: role, name: name, photo: photo };
}

async function loadThreads() {
  if (MOCK) return MOCK.threads || [];
  var out = [];
  var me = S.me;
  var isProv = S.role === 'provider';
  if (isProv) {
    try {
      var dms = await getDocs(q(col('dms'), F.where('providerEmail', '==', me)));
      dms.docs.forEach(function (d) {
        var m = d.data() || {};
        out.push({ kind: 'dm', id: d.id, clientEmail: m.clientEmail || '', providerEmail: me,
          name: m.clientName || m.clientEmail || '', sub: L('خاص', 'Direct'), meta: m });
      });
    } catch (e) { throw e; }
    try {
      var mine = await getDocs(q(col('clients'), F.where('coachEmail', '==', me)));
      var list = mine.docs.map(function (d) { return { email: d.id, name: (d.data() || {}).name || d.id }; });
      for (var i = 0; i < list.length; i++) {
        try {
          var t = await getDoc(docRef('chats', list[i].email));
          var meta = t.exists() ? (t.data() || {}) : {};
          if (!meta.lastMessageAt) continue;
          out.push({ kind: 'team', id: list[i].email, clientEmail: list[i].email,
            name: L('فريق ', 'Team ') + list[i].name, sub: L('فريق العميل', 'Client team'), meta: meta });
        } catch (e) { throw e; }
      }
    } catch (e) { throw e; }
  } else {
    try {
      var tt = await getDoc(docRef('chats', me));
      out.push({ kind: 'team', id: me, clientEmail: me, name: L('فريقي', 'My team'),
        sub: L('المدرب والمتخصصين', 'Coach and specialists'), meta: tt.exists() ? (tt.data() || {}) : {} });
    } catch (e) { throw e; }
    try {
      var myDms = await getDocs(q(col('dms'), F.where('clientEmail', '==', me)));
      myDms.docs.forEach(function (d) {
        var m = d.data() || {};
        out.push({ kind: 'dm', id: d.id, clientEmail: me, providerEmail: m.providerEmail || '',
          name: m.providerName || m.providerEmail || '', sub: m.providerSpec || L('خاص', 'Direct'), meta: m });
      });
    } catch (e) { throw e; }
  }
  out.forEach(function (r) {
    var m = r.meta || {};
    var last = String(m.lastMessageAt || '');
    var seen = String(m['read__' + me] || '');
    var fromMe = String(m.lastSenderEmail || '').toLowerCase() === me ||
      (isProv ? m.lastSender === 'coach' : m.lastSender === 'client');
    r.unread = !!(last && !fromMe && (!seen || seen < last));
  });
  out.sort(function (a, b) {
    if ((a.kind === 'team') !== (b.kind === 'team')) return a.kind === 'team' ? -1 : 1;
    return String((b.meta || {}).lastMessageAt || '').localeCompare(String((a.meta || {}).lastMessageAt || ''));
  });
  return out;
}

function threadRef(th) {
  return th.kind === 'dm' ? docRef('dms', th.id) : docRef('chats', th.clientEmail || th.id);
}
function msgsRef(th) {
  return th.kind === 'dm' ? col('dms/' + th.id + '/messages') : col('chats/' + (th.clientEmail || th.id) + '/messages');
}

async function loadMsgs(th) {
  if (MOCK) return (MOCK.messages && MOCK.messages[th.id]) || [];
  var snap = await getDocs(msgsRef(th));
  return snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
    .sort(function (a, b) { return String(a.createdAt || '').localeCompare(String(b.createdAt || '')); });
}

function watchMsgs(th, cb) {
  if (MOCK) { cb((MOCK.messages && MOCK.messages[th.id]) || []); return; }
  try {
    S.msgUnsub = F.onSnapshot(msgsRef(th), function (snap) {
      cb(snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
        .sort(function (a, b) { return String(a.createdAt || '').localeCompare(String(b.createdAt || '')); }));
    }, function () { /* القواعد */ });
  } catch (e) {}
}
function unwatch() {
  if (S.msgUnsub) { try { S.msgUnsub(); } catch (e) {} S.msgUnsub = null; }
}

async function postMsg(text) {
  var th = S.thread;
  if (!th || !text) return;
  var now = new Date().toISOString();
  var sender = S.role === 'provider' ? 'coach' : 'client';
  var msg = { sender: sender, text: text, createdAt: now, senderEmail: S.me };
  var preview = text;
  if (S.role === 'provider') { msg.senderName = S.name; msg.senderSpec = S.spec || ''; }
  if (MOCK) { (MOCK.messages[th.id] = MOCK.messages[th.id] || []).push(Object.assign({ id: 'm' + Date.now() }, msg)); return; }
  await F.addDoc(msgsRef(th), msg);
  var meta = { clientEmail: th.clientEmail || S.me, lastMessage: preview, lastMessageAt: now,
    lastSender: sender, lastSenderEmail: S.me };
  meta['read__' + S.me] = now;
  if (th.kind === 'dm') {
    meta.providerEmail = th.providerEmail;
    meta.members = [th.clientEmail || S.me, th.providerEmail];
    if (S.role === 'provider') { meta.providerName = S.name; if (th.clientName) meta.clientName = th.clientName; }
    else { meta.clientName = S.name; if (th.name) meta.providerName = th.name; }
  }
  await F.setDoc(threadRef(th), meta, { merge: true });
  var toWho = th.kind === 'dm'
    ? (String(th.clientEmail || '').toLowerCase() === S.me ? th.providerEmail : th.clientEmail)
    : COACH_EMAIL;
  var msgType = (th.kind === 'dm' && S.role === 'provider') ? 'chat_client' : 'chat_team';
  await notifyUser(toWho, msgType, {
    target: 'chat', about: th.clientEmail || S.me, aboutName: th.clientName || S.name,
    params: { name: S.name, text: String(preview || '').slice(0, 70) }
  });
}

async function markRead(th) {
  if (MOCK) return;
  var now = new Date().toISOString();
  var patch = {}; patch['read__' + S.me] = now;
  try { await F.setDoc(threadRef(th), patch, { merge: true }); } catch (e) {}
}

async function loadFriends() {
  if (MOCK) return MOCK.friends || [];
  var snap = await getDocs(q(col('friendships'), F.where('members', 'array-contains', S.me)));
  return snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
}
async function loadPubs(emails) {
  var out = {};
  if (MOCK) return MOCK.pubs || {};
  await Promise.all(emails.map(async function (email) {
    if (!email) return;
    try { var s = await getDoc(docRef('pub', email)); if (s.exists()) out[email] = s.data(); } catch (e) {}
  }));
  return out;
}
async function myCode() {
  if (MOCK) return MOCK.code || 'ADAM7X';
  try {
    var s = await getDoc(docRef('pub', S.me));
    if (s.exists() && s.data().code) return s.data().code;
  } catch (e) {}
  var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (var i = 0; i < 5; i++) {
    var code = '';
    var bytes = new Uint8Array(7);
    (window.crypto || {}).getRandomValues ? window.crypto.getRandomValues(bytes) : bytes.forEach(function (_, j) { bytes[j] = Math.floor(Math.random() * 255); });
    for (var k = 0; k < bytes.length; k++) code += abc.charAt(bytes[k] % abc.length);
    try {
      var ex = await getDoc(docRef('friendCodes', code));
      if (ex.exists()) continue;
      await F.setDoc(docRef('friendCodes', code), { email: S.me, name: S.name, createdAt: new Date().toISOString() });
      return code;
    } catch (e) {}
  }
  return '';
}
async function loadCheers() {
  if (MOCK) return { in: MOCK.cheersIn || [], out: MOCK.cheersOut || {} };
  var today = todayStamp();
  var inList = [], outMap = {};
  try {
    var a = await getDocs(q(col('cheers'), F.where('to', '==', S.me)));
    a.docs.forEach(function (d) { var c = d.data(); if (dayOf(c.day) >= dayOf(today) || c.day === today) inList.push(c); });
  } catch (e) {}
  try {
    var b = await getDocs(q(col('cheers'), F.where('from', '==', S.me)));
    b.docs.forEach(function (d) { var c = d.data(); if (c.day === today) outMap[c.to + '|' + c.type + '|' + (c.story || '')] = true; });
  } catch (e) {}
  return { in: inList, out: outMap };
}
async function sendCheer(to, type, story) {
  var day = todayStamp();
  if (MOCK) { MOCK.cheersOut = MOCK.cheersOut || {}; MOCK.cheersOut[to + '|' + type + '|' + (story || '')] = true; return; }
  await F.addDoc(col('cheers'), { to: to, from: S.me, fromName: S.name, type: type, story: story || '',
    day: day, createdAt: new Date().toISOString() });
}

async function loadStories() {
  if (MOCK) return { others: MOCK.stories || [], mine: MOCK.myStories || [] };
  var now = new Date().toISOString();
  var others = [], mine = [];
  try {
    var a = await getDocs(q(col('stories'), F.where('allow', 'array-contains', S.me)));
    others = a.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .filter(function (s) { return s.expiresAt > now && s.owner !== S.me; });
  } catch (e) {}
  try {
    var b = await getDocs(q(col('stories'), F.where('owner', '==', S.me)));
    mine = b.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).filter(function (s) { return s.expiresAt > now; });
  } catch (e) {}
  var by = function (x, y) { return String(x.createdAt).localeCompare(String(y.createdAt)); };
  others.sort(by); mine.sort(by);
  return { others: others, mine: mine };
}
function seenLoad() {
  try { S.seen = JSON.parse(localStorage.getItem('adam-soc-seen:' + S.me) || '{}') || {}; } catch (e) { S.seen = {}; }
}
function seenSave() {
  try { localStorage.setItem('adam-soc-seen:' + S.me, JSON.stringify(S.seen)); } catch (e) {}
}

async function loadChallenges() {
  if (MOCK) return { list: MOCK.challenges || [], joined: MOCK.joined || {}, rewards: MOCK.rewards || [], redemptions: MOCK.redemptions || [] };
  var list = [], joined = {}, rewards = [], reds = [];
  var cutoff = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
  try {
    var a = await getDocs(col('challenges'));
    list = a.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .filter(function (c) { return c.status !== 'draft' && c.end >= cutoff; })
      .sort(function (x, y) { return String(x.end).localeCompare(String(y.end)); });
  } catch (e) {}
  try {
    var b = await getDocs(q(col('entries'), F.where('email', '==', S.me)));
    b.docs.forEach(function (d) { var e = d.data(); joined[e.challenge] = e; });
  } catch (e) {}
  try {
    var c = await getDocs(q(col('rewards'), F.where('active', '==', true)));
    rewards = c.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (x, y) { return (x.cost || 0) - (y.cost || 0); });
  } catch (e) {}
  try {
    var r = await getDocs(q(col('redemptions'), F.where('email', '==', S.me)));
    reds = r.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (x, y) { return String(y.createdAt).localeCompare(String(x.createdAt)); });
  } catch (e) {}
  return { list: list, joined: joined, rewards: rewards, redemptions: reds };
}
async function myXp() {
  if (MOCK) return MOCK.xp || 0;
  try { var s = await getDoc(docRef('pub', S.me)); if (s.exists()) return Number(s.data().xp || 0); } catch (e) {}
  try { var c = await getDoc(docRef('clients', S.me)); if (c.exists()) return Number((c.data().xp) || 0); } catch (e) {}
  return 0;
}

async function loadNotifs() {
  if (MOCK) return MOCK.notifs || [];
  try {
    var s = await getDocs(q(col('notifications'), F.where('to', '==', S.me)));
    return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  } catch (e) { throw e; }
}
async function loadComplaints() {
  if (MOCK) return MOCK.complaints || [];
  try {
    var s = await getDocs(q(col('complaints'), F.where('clientEmail', '==', S.me)));
    return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  } catch (e) { throw e; }
}
async function loadTeam() {
  if (MOCK) return MOCK.team || [];
  var members = [];
  try {
    var c = await getDoc(docRef('clients', S.me));
    var data = c.exists() ? c.data() : {};
    var team = data.team || {};
    var coach = String(data.coachEmail || COACH_EMAIL).toLowerCase();
    members.push({ specialty: 'coach', email: coach });
    Object.keys(team).forEach(function (k) {
      var e = String(team[k] || '').toLowerCase();
      if (e && !members.some(function (m) { return m.email === e; })) members.push({ specialty: k, email: e });
    });
  } catch (e) {}
  var out = [];
  for (var i = 0; i < members.length; i++) {
    var p = null;
    try { var d = await getDoc(docRef('providers', members[i].email)); p = d.exists() ? d.data() : null; } catch (e) {}
    out.push({ email: members[i].email, specialty: (p && p.specialty) || members[i].specialty,
      name: (p && p.name) || (members[i].email === String(COACH_EMAIL).toLowerCase() ? L('المدرب', 'Coach') : members[i].email),
      photo: (p && p.photo) || '' });
  }
  return out;
}
async function loadConsults() {
  if (MOCK) return MOCK.consults || [];
  try {
    var s = await getDocs(q(col('consultRequests'), F.where('clientEmail', '==', S.me)));
    return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
  } catch (e) { throw e; }
}
async function loadSquads() {
  if (MOCK) return MOCK.squads || [];
  try {
    var s = await getDocs(q(col('squads'), F.where('members', 'array-contains', S.me)));
    return s.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
  } catch (e) { return []; }
}

/* ============================================================
   الرسم
   ============================================================ */
function navBar(active) {
  var items = [
    { k: 'today', ar: 'اليوم', en: 'Today', ic: 'sun', go: ['home', 'today'] },
    { k: 'train', ar: 'تمرين', en: 'Train', ic: 'dumbbell', go: ['muscle', 'train'] },
    { k: 'progress', ar: 'تقدّمي', en: 'Progress', ic: 'trend', go: ['progress', 'progress'] },
    { k: 'food', ar: 'أكلي', en: 'Food', ic: 'apple', go: ['food', 'food'] },
    { k: 'team', ar: 'فريقي', en: 'Team', ic: 'users', act: 'open:soc-team' }
  ];
  return '<nav class="vs-nav"><div class="vs-nav-in">' + items.map(function (it) {
    var on = active === it.k;
    var attr = it.act ? ('data-act="' + it.act + '"') : ('data-act="v6:' + it.go[0] + ':' + it.go[1] + '"');
    return '<button type="button" class="vs-nav-item' + (on ? ' on' : '') + '" ' + attr + '>' +
      ico(it.ic) + '<b>' + L(it.ar, it.en) + '</b></button>';
  }).join('') + '</div></nav>';
}

function headIcon(title) {
  var t = String(title || '');
  if (/الشات|Chat/i.test(t)) return 'chat';
  if (/الأصدقاء|Friends/i.test(t)) return 'users';
  if (/المسابقات|Challenges/i.test(t)) return 'trophy';
  if (/النقاط|store/i.test(t)) return 'gift';
  if (/الإشعارات|Notifications/i.test(t)) return 'bell';
  if (/شكاو|complaint/i.test(t)) return 'alert';
  if (/الاستشارة|Consultation/i.test(t)) return 'shield';
  if (/فرق|teams/i.test(t)) return 'team';
  if (/قصة|story/i.test(t)) return 'image';
  if (/محادثة جديدة|New chat/i.test(t)) return 'plus';
  return 'spark';
}
/* هيدر مضغوط: 56 بكسل — الشاشة كلها بتشوف المحتوى من غير صورة كبيرة */
function topBar(title, sub, actions) {
  return '<header class="vs-ph">' +
    '<button type="button" class="vs-back" data-act="back" aria-label="' + L('رجوع', 'Back') + '">' + ico('back') + '</button>' +
    '<span class="vs-ph-ic">' + ico(headIcon(title)) + '</span>' +
    '<div class="vs-ph-t"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>' +
    (actions ? '<div class="vs-ph-a">' + actions + '</div>' : '') +
    '</header>';
}

function hero(key, kicker, big, line, extraCls) {
  /* الهيرو الكامل لشاشة «فريقي» بس — أي شاشة تانية بتاخد شريط رقم قصير */
  if (key !== 'team') {
    if (String(big).indexOf('vs-hero-w') !== -1) return ''; /* صفر = لا يوجد شريط */
    if (!big) return '<div class="vs-stat"><span>' + line + '</span></div>'; /* صفر: الجملة بس بدون رقم مكرر */
    return '<div class="vs-stat"><b>' + big + '</b>' + (line ? '<span>' + line + '</span>' : '') + '</div>';
  }
  return '<section class="vs-hero ' + (extraCls || '') + '"><div class="vs-hero-media">' + heroImg(key) +
    '<div class="vs-hero-shade"></div></div>' +
    '<div class="vs-hero-body"><div class="vs-hero-k">' + esc(kicker) + '</div>' +
    '<div class="vs-hero-n">' + big + '</div>' +
    '<div class="vs-hero-l">' + line + '</div></div></section>';
}

/* رقم البطل: الرقم مع كلمة توضّحه — 6 و1 و0 في خط عربي ممكن يتلبسوا في الحجم الكبير */
/* جمع عربي بسيط: 1 و2 والمفرد، 3-10 الجمع، وفوق كده المفرد */
function plWord(n, one, two, few, many) {
  n = Number(n) || 0;
  if (n === 0) return one;
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return few;
  return many;
}
/* رقم + صيغة العدد: المثنى يتكتب لوحده بدون رقم («رسالتان» مش «2 رسالتان») */
function numPlural(n, one, two, few, many, plain) {
  n = Number(n) || 0;
  if (n === 2) return two;
  return (plain ? num(n) : nIso(n)) + ' ' + plWord(n, one, two, few, many);
}
/* اسم المعدود في الهيرو: الرقم يفضل ظاهر، والصيغة بتتغير معاه (0/1/2 مفرد، 3-10 جمع، 11+ مفرد) */
function heroWord(n, one, few, many) {
  n = Number(n) || 0;
  if (n >= 3 && n <= 10) return few;
  if (n >= 11) return many;
  return one;
}
function heroBig(n, unit) {
  var v = Number(n) || 0;
  if (!v) return num(0) + ' <em>' + unit + '</em>';
  /* قاعدة آدم: أرقام عربية-هندية، أقصى حجم 30 بكسل، والوحدة جنبها على نفس السطر */
  return num(v) + ' <em>' + unit + '</em>';
}
/* عدد + وحدة: 1 و3+ رقم + كلمة، والمثنى كلمة لوحدها («فريقان»، «شكويان») زي قاعدة آدم */
function heroNum(n, one, two, few, many) {
  n = Number(n) || 0;
  if (n === 2) return '<em>' + two + '</em>';
  if (n >= 3 && n <= 10) return num(n) + ' <em>' + few + '</em>';
  if (n >= 11) return num(n) + ' <em>' + many + '</em>';
  return num(n) + ' <em>' + one + '</em>';
}
function playerWord(n) {
  n = Number(n) || 0;
  if (n === 1) return L('لاعب واحد', '1 player');
  if (n === 2) return L('لاعبان', '2 players');
  if (n <= 10) return L(num(n) + ' لاعبين', num(n) + ' players');
  return L(num(n) + ' لاعبًا', num(n) + ' players');
}
function fmtNum(n) { return String(Number(n) || 0).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function dayWord(n) {
  n = Number(n) || 0;
  if (EN()) return n === 1 ? 'day' : 'days';
  if (n === 1) return 'يوم';
  if (n === 2) return 'يومين';
  return (n >= 3 && n <= 10) ? 'أيام' : 'يوم';
}
function dateLabel(stamp) {
  var d = new Date(String(stamp || '') + 'T12:00:00');
  if (isNaN(d.getTime())) return String(stamp || '');
  var m = L(['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
  return num(d.getDate()) + ' ' + m[d.getMonth()];
}

function skeleton() {
  return '<div class="vs-wrap"><div class="vs-skel" style="height:180px"></div>' +
    '<div class="vs-skel"></div><div class="vs-skel"></div><div class="vs-skel"></div></div>';
}
function emptyState(text, actionLabel, act) {
  return '<p class="vs-empty">' + text + '</p>' +
    (actionLabel ? '<button type="button" class="vs-btn ghost" data-act="' + act + '">' + actionLabel + '</button>' : '');
}
function row(iconHtml, title, sub, act, end) {
  return '<button type="button" class="vs-row" data-act="' + act + '">' +
    '<span class="vs-av ic">' + iconHtml + '</span>' +
    '<span class="vs-rt"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span>' +
    (end || '<span class="vs-rv">' + ico('chevR') + '</span>') +
    '</button>';
}

/* ---------------- 1) فريقي: باب المجتمع ---------------- */
async function loadTeamHub() {
  var res = await Promise.all([
    loadThreads().catch(function () { return []; }),
    loadFriends().catch(function () { return []; }),
    loadChallenges().catch(function () { return { list: [] }; }),
    loadSquads().catch(function () { return []; }),
    myXp().catch(function () { return 0; })
  ]);
  S.threads = res[0];
  S.friends = res[1];
  S.challenges = res[2].list || [];
  S.squads = res[3];
  S.xp = res[4];
  S.unread = (S.threads || []).filter(function (t) { return t.unread; }).length;
  S.friendsActive = (S.friends || []).filter(function (f) { return f.status === 'active'; });
  S.pending = (S.friends || []).filter(function (f) { return f.status === 'pending' && f.to === S.me; });
  S.live = (S.challenges || []).filter(function (c) { return c.status !== 'ended' && c.start <= todayStamp() && c.end >= todayStamp(); });
}
function viewTeamHub() {
  var unread = S.unread || 0;
  var line = unread ? L('تنتظر ردك', 'waiting on your reply')
    : L('كل شيء تحت السيطرة — لا توجد رسالة في الانتظار', 'All clear — nothing waiting');
  var out = '<div class="vs-wrap has-nav">' +
    '<div class="vs-top"><div class="vs-top-t"><small>' + L('فريقي والمجتمع', 'My team and community') + '</small>' +
    '<b>' + L('كل ما يدور حولك', 'Everyone around you') + '</b></div>' +
    '<div class="vs-top-a"><button type="button" class="vs-icbtn" data-act="open:soc-notif" aria-label="' + L('الإشعارات', 'Notifications') + '">' + ico('bell') +
    (S.notifUnread ? '<i class="vs-dot" aria-hidden="true"></i>' : '') + '</button></div></div>' +
    hero('team', L('نظرة سريعة', 'At a glance'), heroBig(unread, heroWord(unread, L('محادثة', 'chat'), L('محادثات', 'chats'), L('محادثة', 'chats'))), line, 'char-top');
  out += '<div class="vs-rows">';
  out += row(ico('chat'), L('الشات', 'Chat'),
    (S.threads || []).length ? L(numPlural((S.threads || []).length, 'محادثة', 'محادثتان', 'محادثات', 'محادثة', true),
      num((S.threads || []).length) + ' chats') : L('ابدأ مع مدربك', 'Start with your coach'),
    'open:soc-chat', unread ? '<span class="vs-unread">' + num(unread) + '</span>' : '');
  out += row(ico('users'), L('الأصدقاء والقصص', 'Friends and stories'),
    L(numPlural((S.friendsActive || []).length, 'صديق', 'صديقان', 'أصدقاء', 'صديق', true),
      num((S.friendsActive || []).length) + ' friends'),
    'open:soc-friends', (S.pending || []).length ? '<span class="vs-unread">' + num(S.pending.length) + '</span>' : '');
  out += row(ico('trophy'), L('المسابقات', 'Challenges'),
    (S.live || []).length ? L(numPlural((S.live || []).length, 'تحدٍّ جارٍ', 'تحدّان جاريان', 'تحديات جارية', 'تحدٍّ جارٍ', true),
      num((S.live || []).length) + ' live') : L('لا يوجد تحدٍّ جارٍ', 'No live challenge'),
    'open:soc-challenges', '');
  out += row(ico('gift'), L('متجر النقاط', 'Points store'),
    L(fmtNum(balance()) + ' نقطة', fmtNum(balance()) + ' pts'), 'open:soc-points', '');
  out += row(ico('team'), L('فرق التمرين', 'Training teams'),
    (S.squads || []).length ? L(numPlural((S.squads || []).length, 'فريق', 'فريقان', 'فرق', 'فريق', true),
      num((S.squads || []).length) + ' teams') : L('لست في فريق', 'Not in a team'),
    'open:soc-squads', '');
  out += row(ico('shield'), L('الاستشارة', 'Consultation'),
    L('اسأل أحدًا من فريقك', 'Ask someone on your team'), 'open:soc-consult', '');
  out += row(ico('alert'), L('شكاواي', 'My complaints'),
    L('شكوى أو ملاحظة', 'A complaint or note'), 'open:soc-complaints', '');
  out += '</div>';
  if (!ROUTE.inRouter) out += navBar('team');
  return out + '</div>';
}

/* ---------------- 2) الشات: صندوق المحادثات ---------------- */
async function loadChat() {
  S.threads = await loadThreads();
  S.unread = (S.threads || []).filter(function (t) { return t.unread; }).length;
}
function viewChat() {
  var list = S.threads || [];
  var unread = S.unread || 0;
  var headBig = unread >= 3 ? num(unread) : '';
  var headLine = unread === 0 ? L('لا توجد رسالة جديدة', 'no new messages')
    : unread === 1 ? L('رسالة تنتظر ردك', 'one message waiting on your reply')
    : unread === 2 ? L('رسالتان تنتظران ردك', 'two messages waiting on your reply')
    : L(unread <= 10 ? 'رسائل تنتظر ردك' : 'رسالة تنتظر ردك', 'messages waiting on your reply');
  var out = '<div class="vs-wrap">' +
    topBar(L('الشات', 'Chat'), L(numPlural(list.length, 'محادثة', 'محادثتان', 'محادثات', 'محادثة', true), num(list.length) + ' chats'),
      (S.role === 'provider' ? '<button type="button" class="vs-icbtn" data-act="new-chat" aria-label="' + L('محادثة جديدة', 'New chat') + '">' + ico('plus') + '</button>' : '')) +
    hero('chat', L('الشات', 'Chat'), headBig, headLine);
  if (!list.length) {
    out += emptyState(L('لا توجد محادثات بعد. حين يرسل مدربك رسالة، ستجدها هنا.',
      'No chats yet. Your coach first message shows up here.'), '', '');
  } else {
    out += '<div class="vs-rows">' + list.map(function (t, i) {
      var m = t.meta || {};
      var prev = m.lastMessage ? (String(m.lastSenderEmail || '').toLowerCase() === S.me ? L('أنت: ', 'You: ') : '') + m.lastMessage : L('ابدأ الكلام', 'Say hi');
      return '<button type="button" class="vs-row" data-act="thread:' + i + '">' +
        avatar(t.name, t.photo, t.kind === 'team' ? 'ring' : '') +
        '<span class="vs-rt wrap2"><b>' + esc(t.name || L('محادثة', 'Chat')) +
        (t.unread ? '<i class="vs-unread">' + num(1) + '</i>' : '') + '</b><small>' + esc(prev) + '</small></span>' +
        '<span class="vs-rv">' + (m.lastMessageAt ? esc(ago(m.lastMessageAt)) : '') + '</span></button>';
    }).join('') + '</div>';
  }
  return out + '</div>';
}

/* ---------------- 3) المحادثة ---------------- */
async function loadThread() {
  var th = S.params.thread || S.thread;
  if (!th) return;
  S.thread = th;
  S.msgs = await loadMsgs(th);
  await markRead(th);
  var idx = (S.threads || []).findIndex(function (t) { return t.id === th.id; });
  if (idx >= 0) S.threads[idx].unread = false;
  watchMsgs(th, function (list) {
    if (S.screen !== 'soc-thread') return;
    S.msgs = list;
    paintMsgs();
  });
}
function bubble(m) {
  var mine = String(m.senderEmail || '').toLowerCase() === S.me ||
    (S.role === 'provider' ? m.sender === 'coach' : m.sender === 'client');
  var ai = m.sender === 'ai';
  var who = '';
  if (!mine && S.thread && S.thread.kind === 'team') {
    who = '<span class="vs-who">' + esc(m.senderName || (ai ? L('المساعد', 'Assistant') : L('المدرب', 'Coach'))) + '</span>';
  }
  var files = '';
  if (Array.isArray(m.files) && m.files.length) {
    files = '<span class="vs-files">' + m.files.map(function (f) {
      var nm = f.name || f.title || L('ملف', 'File');
      var url = f.url || f.link || '';
      return url ? '<a class="vs-file" href="' + esc(url) + '" target="_blank" rel="noopener">' + ico('file') + esc(nm) + '</a>'
        : '<span class="vs-file">' + ico('file') + esc(nm) + '</span>';
    }).join('') + '</span>';
  }
  var text = m.text ? esc(m.text).replace(/\n/g, '<br>') : '';
  var tick = '';
  if (mine) {
    var th = S.thread || {};
    var otherEmail = th.kind === 'dm'
      ? (String(th.clientEmail || '').toLowerCase() === S.me ? th.providerEmail : th.clientEmail)
      : th.clientEmail;
    var meta = (S.threads || []).filter(function (t) { return th.id && t.id === th.id; })[0];
    var seenAt = String((meta && meta.meta && meta.meta['read__' + String(otherEmail || '').toLowerCase()]) || '');
    var read = seenAt && seenAt >= String(m.createdAt || '');
    tick = '<span class="vs-tick' + (read ? ' read' : '') + '">' + (read ? '✓✓' : '✓') + '</span>';
  }
  return '<div class="vs-bub' + (mine ? ' mine' : '') + (ai ? ' ai' : '') + '">' + who +
    (text ? '<span class="vs-txt">' + text + '</span>' : '') + files +
    '<span class="vs-meta">' + esc(clock(m.createdAt)) + tick + '</span></div>';
}
function msgsHtml() {
  var list = S.msgs || [];
  if (!list.length) return '<p class="vs-empty" style="margin:auto 0">' + L('لا توجد رسائل بعد. اكتب أول رسالة.', 'No messages yet. Write the first one.') + '</p>';
  var out = '', lastDay = '', prevWho = '';
  list.forEach(function (m) {
    var d = dayOf(m.createdAt);
    if (d && d !== lastDay) { out += '<div class="vs-day"><span>' + esc(dayLabel(m.createdAt)) + '</span></div>'; lastDay = d; prevWho = ''; }
    var w = (m.sender || '') + '|' + (m.senderEmail || '');
    var cont = w === prevWho; prevWho = w;
    var html = bubble(m);
    if (cont) html = html.replace('class="vs-bub', 'class="vs-bub cont');
    out += html;
  });
  return out;
}
function viewThread() {
  var th = S.thread || {};
  var blocked = isBlocked(th);
  var out = '<div class="vs-wrap">' +
    '<div class="vs-top">' +
    '<button type="button" class="vs-back" data-act="back" aria-label="' + L('رجوع', 'Back') + '">' + ico('back') + '</button>' +
    avatar(th.name, th.photo) +
    '<div class="vs-top-t"><b>' + esc(th.name || L('محادثة', 'Chat')) + '</b><small>' + esc(th.sub || (th.kind === 'team' ? L('فريقك', 'Your team') : L('خاص', 'Direct'))) + '</small></div>' +
    '<div class="vs-top-a">' +
    (th.kind === 'dm' && th.providerEmail ? '<button type="button" class="vs-icbtn" data-act="book-consult" aria-label="' + L('اطلب استشارة', 'Book a consultation') + '" title="' + L('اطلب استشارة', 'Book a consultation') + '">' + ico('calendar') + '</button>' : '') +
    '<button type="button" class="vs-icbtn" data-act="thread-menu" aria-label="' + L('خيارات', 'Options') + '" title="' + L('خيارات', 'Options') + '">' + ico('more') + '</button></div>' +
    '</div>' +
    '<div class="vs-thread" id="vs-msgs">' + msgsHtml() + '</div>';
  if (blocked) {
    out += '<p class="vs-msg">' + L('حظرت هذه المحادثة. رسائل الطرف الآخر مخفية.', 'You blocked this chat. Their messages are hidden.') + '</p>';
  } else {
    out += '<div class="vs-composer">' +
      '<input class="vs-field" id="vs-input" placeholder="' + L('اكتب رسالة…', 'Write a message…') + '" autocomplete="off">' +
      '<button type="button" class="vs-send" data-act="send" aria-label="' + L('إرسال', 'Send') + '">' + ico('send') + '</button></div>';
  }
  out += '<p class="vs-msg" id="vs-thread-msg"></p>';
  return out + '</div>';
}
function paintMsgs() {
  var box = document.getElementById('vs-msgs');
  if (!box) return;
  var atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 140;
  box.innerHTML = msgsHtml();
  var last = (S.msgs || [])[S.msgs.length - 1];
  var mine = last && String(last.senderEmail || '').toLowerCase() === S.me;
  if (atBottom || mine) box.scrollTop = box.scrollHeight;
  if ((S.msgs || []).length) markRead(S.thread);
}

/* ---------------- 4) الأصدقاء ---------------- */
async function loadFriendsScreen() {
  var res = await Promise.all([loadFriends(), loadCheers(), loadStories()]);
  S.friends = res[0];
  S.cheersIn = res[1].in; S.cheersOut = res[1].out;
  S.stories = res[2].others; S.myStories = res[2].mine;
  S.friendsActive = (S.friends || []).filter(function (f) { return f.status === 'active'; });
  S.pending = (S.friends || []).filter(function (f) { return f.status === 'pending' && f.to === S.me; });
  S.waiting = (S.friends || []).filter(function (f) { return (f.status === 'pending' && f.from === S.me) || f.status === 'review'; });
  var emails = [S.me].concat(S.friendsActive.map(other));
  S.pubs = await loadPubs(emails);
  S.code = await myCode();
  seenLoad();
}
function other(f) { return String(f.a || '') === S.me ? f.b : f.a; }
function otherName(f) { return f.from === S.me ? (f.toName || '') : (f.fromName || ''); }
function pubOf(email) { return (S.pubs || {})[email] || null; }

function storyRail() {
  var owners = {};
  (S.stories || []).forEach(function (s) { (owners[s.owner] = owners[s.owner] || []).push(s); });
  var list = Object.keys(owners);
  var unseen = function (email) { return owners[email].some(function (s) { return !S.seen[s.id]; }); };
  list.sort(function (a, b) { return (unseen(a) ? 0 : 1) - (unseen(b) ? 0 : 1); });
  S.storyOwners = list;
  var out = '<div class="vs-rail">';
  out += '<button type="button" class="vs-rail-i" data-act="' + (S.myStories.length ? 'story-mine' : 'story-new') + '">' +
    '<span style="position:relative">' + avatar(S.name, S.photo, S.myStories.length ? 'ring seen' : '') +
    (S.myStories.length ? '' : '<i class="vs-plus">+</i>') + '</span>' +
    '<small>' + (S.myStories.length ? L('قصتي', 'My story') : L('أضف قصة', 'Add story')) + '</small></button>';
  if (S.myStories.length) {
    out += '<button type="button" class="vs-rail-i" data-act="story-new">' +
      '<span style="position:relative">' + avatar('+', '', '') + '<i class="vs-plus">+</i></span>' +
      '<small>' + L('واحدة أخرى', 'Another') + '</small></button>';
  }
  list.forEach(function (email, i) {
    var nm = owners[email][0].name || (pubOf(email) || {}).name || email;
    out += '<button type="button" class="vs-rail-i" data-act="story-open:' + i + '">' +
      avatar(nm, '', 'ring' + (unseen(email) ? '' : ' seen')) +
      '<small>' + esc(String(nm).split(' ')[0]) + '</small></button>';
  });
  return out + '</div>';
}

function viewFriends() {
  var out = '<div class="vs-wrap">' +
    topBar(L('الأصدقاء', 'Friends'), L('القصص والتشجيع والترتيب', 'Stories, cheers and rank'),
      '<button type="button" class="vs-icbtn" data-act="open:soc-story-new" aria-label="' + L('قصة جديدة', 'New story') + '">' + ico('image') + '</button>') +
    hero('friends', L('الأصدقاء', 'Friends'), heroBig((S.friendsActive || []).length,
      heroWord((S.friendsActive || []).length, L('صديق', 'friend'), L('أصدقاء', 'friends'), L('صديق', 'friends'))),
      ((S.pending || []).length ? '· ' + L(numPlural(S.pending.length, 'طلب صداقة في الانتظار', 'طلبان في الانتظار', 'طلبات صداقة في الانتظار', 'طلب صداقة في الانتظار'), 'friend request waiting') : L('من يتدرّبون معك', 'the ones training with you')));
  out += storyRail();
  out += '<div class="vs-chips">' +
    chip('friends', L('أصدقائي', 'My friends')) + chip('rank', L('الترتيب', 'Rank')) + chip('add', L('أضف صديقًا', 'Add friend')) + '</div>';
  if (S.tab === 'rank') out += rankList();
  else if (S.tab === 'add') out += addPanel();
  else out += friendsList();
  return out + '</div>';
}
function chip(key, label) {
  return '<button type="button" class="vs-chip' + (S.tab === key ? ' on' : '') + '" data-act="tab:' + key + '">' + label + '</button>';
}
function friendsList() {
  var out = '';
  var todayIn = (S.cheersIn || []).filter(function (c) { return c.day === todayStamp(); });
  if (todayIn.length) {
    out += '<p class="vs-msg ok">' + L('وصلتك تشجيعات اليوم من ', 'Cheered today by ') +
      todayIn.slice(0, 6).map(function (c) { return esc(c.fromName || ''); }).join(' · ') + '</p>';
  }
  if ((S.pending || []).length) {
    out += '<div class="vs-rows">' + S.pending.map(function (f) {
      return '<div class="vs-row">' + avatar(f.fromName, '') +
        '<span class="vs-rt wrap2"><b>' + esc(f.fromName || '') + '</b><small>' + L('يريد أن يصبح صديقك', 'wants to be friends') + '</small></span>' +
        '<button type="button" class="vs-btn sm" data-act="accept:' + esc(f.id) + '">' + L('اقبل', 'Accept') + '</button>' +
        '<button type="button" class="vs-btn sm ghost" data-act="decline:' + esc(f.id) + '">' + L('رفض', 'No') + '</button></div>';
    }).join('') + '</div>';
  }
  if (!(S.friendsActive || []).length) {
    out += emptyState(L('لا يوجد أصدقاء بعد. أرسل كودك إلى شخص تعرفه، وحين يضيفك ستجده هنا.',
      'No friends yet. Share your code and they show up here.'), L('أضف صديقًا', 'Add a friend'), 'tab:add');
  } else {
    out += '<div class="vs-rows">' + S.friendsActive.map(function (f) {
      var email = other(f), pub = pubOf(email);
      var nm = (pub && pub.name) || otherName(f) || email;
      var meta = pub
        ? '<span>' + L('مستوى ' + nIso((pub.level || 0) + 1) + ' · سلسلة ' + numPlural(pub.streak || 0, 'يوم', 'يومان', 'أيام', 'يومًا'),
            'Lv ' + num((pub.level || 0) + 1) + ' · ' + num(pub.streak || 0) + ' day streak') + '</span>' +
          '<span>' + L(nIso(pub.weekStars || 0) + ' من 7 نجوم', num(pub.weekStars || 0) + ' of 7 stars') + '</span>'
        : L('لم يفتح التطبيق بعد', 'Has not opened the app yet');
      return '<div class="vs-row">' + avatar(nm, '') +
        '<span class="vs-rt wrap2"><b>' + esc(nm) + '</b><small class="vs-meta2">' + meta + '</small></span>' +
        '<span class="vs-cheer">' +
        '<button type="button" class="' + (S.cheersOut[email + '|strong|'] ? 'sent' : '') + '" data-act="cheer:' + esc(email) + ':strong" aria-label="' + L('شجّعه', 'Cheer') + '">' + ico('arm') + '</button>' +
        '<button type="button" class="' + (S.cheersOut[email + '|fire|'] ? 'sent' : '') + '" data-act="cheer:' + esc(email) + ':fire" aria-label="' + L('نار', 'Fire') + '">' + ico('flame') + '</button>' +
        '</span></div>';
    }).join('') + '</div>';
  }
  if ((S.waiting || []).length) {
    out += '<p class="vs-lbl">' + L('في انتظار الرد', 'Waiting') + '</p><div class="vs-rows">' + S.waiting.map(function (f) {
      return '<div class="vs-row">' + avatar(otherName(f), '') +
        '<span class="vs-rt wrap2"><b>' + esc(otherName(f) || other(f)) + '</b><small>' +
        (f.status === 'review' ? L('تحت المراجعة', 'Under review') : L('تم إرسال الطلب', 'Request sent')) + '</small></span>' +
        (f.from === S.me ? '<button type="button" class="vs-btn sm ghost" data-act="decline:' + esc(f.id) + '">' + L('إلغاء', 'Cancel') + '</button>' : '') + '</div>';
    }).join('') + '</div>';
  }
  return out;
}
function rankList() {
  var weekStart = null;
  var rows = [{ email: S.me, name: L('أنت', 'You'), pub: pubOf(S.me) || {}, me: true }];
  (S.friendsActive || []).forEach(function (f) {
    var email = other(f), pub = pubOf(email);
    if (pub) rows.push({ email: email, name: pub.name || otherName(f), pub: pub });
  });
  var stars = function (r) {
    if (!r.pub || !r.pub.weekStart) return 0;
    if (!weekStart) weekStart = r.pub.weekStart;
    return r.pub.weekStart === weekStart ? (r.pub.weekStars || 0) : 0;
  };
  rows.sort(function (a, b) { return stars(b) - stars(a) || (b.pub.streak || 0) - (a.pub.streak || 0) || (b.pub.xp || 0) - (a.pub.xp || 0); });
  var out = '<p class="vs-msg">' + L('الترتيب بنجوم الأسبوع، ثم طول السلسلة.', 'Ranked by this week stars, then streak.') + '</p><div class="vs-rows">';
  rows.forEach(function (r, i) {
    out += '<div class="vs-row' + (r.me ? ' on' : '') + '">' +
      '<span class="vs-badge' + (i < 3 ? ' top' : '') + '">' + num(i + 1) + '</span>' +
      avatar(r.name, '') +
      '<span class="vs-rt wrap2"><b>' + esc(r.name) + '</b><small>' + L('سلسلة ' + numPlural(r.pub.streak || 0, 'يوم', 'يومان', 'أيام', 'يومًا'), num(r.pub.streak || 0) + ' day streak') + '</small></span>' +
      '<span class="vs-rv">' + (stars(r) === 2 ? '<b>' + L('نجمتان', '2 stars') + '</b>' : '<b>' + num(stars(r)) + '</b>' + L(plWord(stars(r), 'نجمة', 'نجمتان', 'نجوم', 'نجمة'), 'stars')) + '</span></div>';
  });
  out += '</div>';
  if (rows.length === 1) out += '<p class="vs-empty">' + L('حين يكون لديك أصدقاء، يتحرك الترتيب.', 'Once you have friends the board moves.') + '</p>';
  return out;
}
function addPanel() {
  var link = 'https://adamxfit.com/?friend=' + encodeURIComponent(S.code || '');
  return '<div class="vs-code" dir="ltr">' + esc(S.code || '—') + '</div>' +
    '<p class="vs-msg" style="text-align:center">' + L('كودك — أرسله إلى أي شخص تعرفه.', 'Your code — send it to anyone you know.') + '</p>' +
    '<div class="vs-actions">' +
    '<a class="vs-btn" href="https://wa.me/?text=' + encodeURIComponent(L('لنتدرّب معًا على ADAM. كودي: ', 'Train with me on ADAM. My code: ') + S.code + ' ' + link) + '" target="_blank" rel="noopener">' + ico('chat') + L('أرسله على واتساب', 'Send on WhatsApp') + '</a>' +
    '<button type="button" class="vs-btn ghost" data-act="copy-code">' + L('انسخ الرابط', 'Copy link') + '</button></div>' +
    '<p class="vs-lbl">' + L('أو اكتب كود صاحبك', 'Or type a friend code') + '</p>' +
    '<input class="vs-field" id="vs-code-in" dir="ltr" maxlength="10" placeholder="XXXXXXX">' +
    '<div class="vs-actions"><button type="button" class="vs-btn" data-act="code-add">' + L('أضفه', 'Add') + '</button></div>' +
    '<p class="vs-msg" id="vs-add-msg"></p>' +
    '<p class="vs-msg">' + L('يُرسل الطلب إلى صديقك وهو من يقبله — لا يضيف أحدٌ أحدًا من تلقاء نفسه.', 'Your request waits for their approval — nobody adds anyone on their own.') + '</p>';
}

/* ---------------- 5) الستوري: عرض ---------------- */
function storyList(owner) {
  return owner === S.me ? (S.myStories || []) : (S.stories || []).filter(function (s) { return s.owner === owner; });
}
async function loadStory() {
  var res = await loadStories();
  S.stories = res.others; S.myStories = res.mine;
  S.storyOwners = [];
  var owners = [];
  (S.stories || []).forEach(function (s) { if (owners.indexOf(s.owner) === -1) owners.push(s.owner); });
  S.storyOwners = owners;
  seenLoad();
  var owner = S.params.owner || (S.myStories.length ? S.me : owners[0]);
  S.storyOwner = owner || S.me;
  var list = storyList(S.storyOwner);
  var first = list.findIndex(function (s) { return !S.seen[s.id]; });
  S.storyIdx = Math.max(0, first);
}
function viewStory() {
  var list = storyList(S.storyOwner) || [];
  var s = list[S.storyIdx];
  if (!s) {
    return '<div class="vs-wrap">' + topBar(L('القصص', 'Story'), '', '') +
      '<p class="vs-empty">' + ((storyList(S.storyOwner) || []).length
        ? L('انتهت هذه القصة أو مضى وقتها (24 ساعة).', 'This story is over or expired (24h).')
        : L('لا توجد قصص الآن.', 'No stories right now.')) + '</p>' +
      '<div class="vs-actions"><button type="button" class="vs-btn" data-act="back">' + L('رجوع', 'Back') + '</button></div></div>';
  }
  S.seen[s.id] = Date.now(); seenSave();
  var mine = s.owner === S.me;
  var bars = list.map(function (_, i) {
    return '<i class="' + (i < S.storyIdx ? 'done' : (i === S.storyIdx ? 'now' : '')) + '"></i>';
  }).join('');
  var out = '<div class="vs-viewer">' +
    '<div class="vs-bars">' + bars + '</div>' +
    '<div class="vs-vhead">' + avatar(s.name, '') +
    '<div><b>' + esc(mine ? L('أنت', 'You') : (s.name || '')) + '</b><small>' + esc(ago(s.createdAt)) + '</small></div>' +
    '<button type="button" class="vs-vclose" data-act="story-close" aria-label="' + L('إغلاق', 'Close') + '">' + ico('close') + '</button></div>' +
    '<div class="vs-stage">' +
    (s.photo ? '<img src="' + esc(s.photo) + '" alt="">' : '') +
    (s.tag ? '<span class="vs-tagchip">' + esc(s.tag) + '</span>' : '') +
    (s.caption ? '<p class="vs-cap">' + esc(s.caption) + '</p>' : '') +
    '<button type="button" class="vs-tap prev" data-act="story-prev" aria-label="prev"></button>' +
    '<button type="button" class="vs-tap next" data-act="story-next" aria-label="next"></button>' +
    '</div><div class="vs-vfoot">';
  if (mine) {
    out += '<button type="button" class="vs-btn ghost" data-act="story-del">' + L('حذف القصة', 'Delete story') + '</button>';
  } else {
    var friend = (S.friendsActive || []).some(function (f) { return other(f) === s.owner; });
    if (friend) {
      out += '<span class="vs-cheer">' +
        '<button type="button" class="' + (S.cheersOut[s.owner + '|strong|' + s.id] ? 'sent' : '') + '" data-act="story-cheer:strong">' + ico('arm') + '</button>' +
        '<button type="button" class="' + (S.cheersOut[s.owner + '|fire|' + s.id] ? 'sent' : '') + '" data-act="story-cheer:fire">' + ico('flame') + '</button>' +
        '<button type="button" class="' + (S.cheersOut[s.owner + '|heart|' + s.id] ? 'sent' : '') + '" data-act="story-cheer:heart">' + ico('heart') + '</button></span>';
    } else {
      out += '<button type="button" class="vs-btn" data-act="story-reply">' + ico('chat') + L('الرد عليه في المحادثة', 'Reply in chat') + '</button>';
    }
  }
  return out + '</div></div>';
}

/* ---------------- 6) الستوري: كتابة ---------------- */
function viewStoryNew() {
  var out = '<div class="vs-wrap">' + topBar(L('قصة جديدة', 'New story'), L('تختفي بعد 24 ساعة', 'Disappears after 24 hours'), '') +
    '<div class="vs-stage" id="vs-pick" style="min-height:260px;border-radius:20px;border:1px dashed var(--v6-line2);margin-top:8px">' +
    (S.newPhoto ? '<img id="vs-preview" src="' + S.newPhoto + '" alt="">' : '<p class="vs-empty">' + L('اختر صورة من جهازك', 'Pick a photo from your device') + '</p>') +
    '</div>' +
    '<label class="vs-btn ghost" style="margin-top:12px">' + ico('image') + L('اختر صورة', 'Pick a photo') +
    '<input type="file" id="vs-file" accept="image/*" style="display:none"></label>' +
    '<p class="vs-lbl">' + L('تعليق (اختياري)', 'Caption (optional)') + '</p>' +
    '<input class="vs-field" id="vs-cap" maxlength="80" placeholder="' + L('مثال: أنهيت تمرين اليوم', 'e.g. finished today') + '">' +
    '<p class="vs-lbl">' + L('من يراها', 'Who sees it') + '</p>' +
    '<div class="vs-chips">' +
    '<button type="button" class="vs-chip' + (S.newTo === 'friends' ? ' on' : '') + '" data-act="story-to:friends">' + L('أصدقائي', 'Friends') + '</button>' +
    '<button type="button" class="vs-chip' + (S.newTo === 'team' ? ' on' : '') + '" data-act="story-to:team">' + L('فريقي', 'My team') + '</button>' +
    '</div>' +
    '<div class="vs-actions"><button type="button" class="vs-btn" data-act="story-post"' + (S.newPhoto ? '' : ' disabled') + '>' + L('انشر', 'Post') + '</button></div>' +
    '<p class="vs-msg" id="vs-story-msg"></p></div>';
  return out;
}
function shrinkPhoto(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onerror = reject;
    reader.onload = function () {
      var img = new Image();
      img.onerror = reject;
      img.onload = function () {
        var max = 800;
        var ratio = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * ratio);
        c.height = Math.round(img.height * ratio);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var q = 0.78, out = c.toDataURL('image/jpeg', q);
        while (out.length > 280000 && q > 0.4) { q -= 0.1; out = c.toDataURL('image/jpeg', q); }
        resolve(out);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
async function postStory() {
  var msg = document.getElementById('vs-story-msg');
  if (!S.newPhoto) return;
  var allow = [];
  if (S.newTo === 'team') allow = (S.teamEmails || []).slice(0, 50);
  else allow = (S.friendsActive || []).map(other).slice(0, 50);
  allow = allow.filter(function (e, i, all) { return e && e !== S.me && all.indexOf(e) === i; });
  if (!allow.length) { if (msg) { msg.className = 'vs-msg err'; msg.textContent = L('لم ترسلها إلى أحد بعد.', 'There is nobody to send it to yet.'); } return; }
  if (msg) { msg.className = 'vs-msg'; msg.textContent = L('جارٍ النشر…', 'Posting…'); }
  var now = new Date();
  var story = {
    owner: S.me, name: String(S.name || '').split(' ')[0].slice(0, 40), photo: S.newPhoto,
    caption: String((document.getElementById('vs-cap') || {}).value || '').trim().slice(0, 80),
    tag: '', allow: allow, createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + 24 * 3600000).toISOString()
  };
  try {
    if (!MOCK) await F.addDoc(col('stories'), story);
    S.newPhoto = ''; S.newTo = 'friends';
    open('soc-friends');
  } catch (e) {
    if (msg) { msg.className = 'vs-msg err'; msg.textContent = L('تعذّر النشر: ', 'Could not post: ') + (e && e.message || ''); }
  }
}

/* ---------------- 7) المسابقات ---------------- */
async function loadChallengesScreen() {
  var res = await loadChallenges();
  S.challenges = res.list; S.joined = res.joined; S.rewards = res.rewards; S.redemptions = res.redemptions;
  S.xp = await myXp();
  S.live = S.challenges.filter(function (c) { return c.status !== 'ended' && c.start <= todayStamp() && c.end >= todayStamp(); });
  S.upcoming = S.challenges.filter(function (c) { return c.status !== 'ended' && c.start > todayStamp(); });
  S.ended = S.challenges.filter(function (c) { return c.status === 'ended' || c.end < todayStamp(); });
}
function chalTitle(c) { return c.title && (c.title[EN() ? 'en' : 'ar'] || c.title.ar || c.title.en) || c.titleAr || L('تحدٍّ', 'Challenge'); }
function chalDesc(c) { return c.desc && (c.desc[EN() ? 'en' : 'ar'] || c.desc.ar || c.desc.en) || ''; }
function chalUnit(metric) {
  var map = { stars: L('نجمة', 'stars'), train_days: L('يوم تمرين', 'training days'), active_days: L('يوم نشاط', 'active days'),
    water_days: L('يوم مياه', 'water days'), food_days: L('يوم أكل', 'food days'), km: L('كم', 'km'), xp: L('نقطة', 'xp'), sport: L('مرة', 'times') };
  return map[metric] || '';
}
function chalCard(c) {
  var joined = S.joined[c.id];
  var live = c.status !== 'ended' && c.start <= todayStamp() && c.end >= todayStamp();
  var upcoming = c.status !== 'ended' && c.start > todayStamp();
  var ended = c.status === 'ended' || c.end < todayStamp();
  var when = ended ? L('تم', 'Ended')
    : upcoming ? L('يبدأ ' + dateLabel(c.start), 'Starts ' + dateLabel(c.start))
    : L('متبقٍّ ' + num(daysLeft(c.end)) + ' ' + dayWord(daysLeft(c.end)), num(daysLeft(c.end)) + ' days left');
  var target = L(num(c.target || 0) + ' ' + chalUnit(c.metric), num(c.target || 0) + ' ' + chalUnit(c.metric));
  var out = '<div class="vs-row" style="align-items:flex-start;flex-wrap:wrap">' +
    '<span class="vs-av ic">' + ico('trophy') + '</span>' +
    '<span class="vs-rt wrap2"><b>' + esc(chalTitle(c)) + '</b><small>' + esc(when) + ' · ' + esc(target) +
    (c.prize ? ' · ' + esc(c.prize) : '') + '</small>' +
    (chalDesc(c) ? '<small style="margin-top:4px">' + esc(chalDesc(c)) + '</small>' : '') +
    (joined ? '<small style="margin-top:6px;color:var(--v6-green)">' + L('أنت مشارك', 'You are in') + (joined.team ? ' · ' + esc(joined.team) : '') + '</small>' : '') +
    '</span>';
  if (!joined && (live || upcoming)) out += '<button type="button" class="vs-btn sm" data-act="join:' + esc(c.id) + '">' + L('اشترك', 'Join') + '</button>';
  else out += '<span class="vs-rv">' + (c.bonusXp ? '+' + num(c.bonusXp) + '<br>' + L('نقطة', 'pts') : '') + '</span>';
  out += '</div>';
  return out;
}
function viewChallenges() {
  var n = (S.live || []).length;
  var total = (S.challenges || []).length;
  /* صفر جارٍ: جملة واحدة بس — بدون رقم مكرر وبدون دعوة لزر غير موجود */
  var chWord = heroWord(n, L('تحدٍّ جارٍ', 'live'), L('تحديات جارية', 'live'), L('تحدٍّ جارٍ', 'live'));
  var out = '<div class="vs-wrap">' + topBar(L('المسابقات', 'Challenges'), L('نجوم · أيام · كيلومترات', 'Stars · days · km'),
    '<button type="button" class="vs-icbtn" data-act="open:soc-points" aria-label="' + L('النقاط', 'Points') + '">' + ico('gift') + '</button>');
  /* مفيش أي مسابقة: شريط الهيرو يتشال خالص — الحالة الفاضية لوحدها */
  if (total) out += hero('challenges', L('المسابقات', 'Challenges'), heroBig(n, chWord), '');
  if (!(S.challenges || []).length) {
    out += emptyState(L('لا توجد مسابقات متاحة الآن. حين ينشر مدربك واحدة، ستجدها هنا.',
      'No challenges yet. When your coach publishes one it shows up here.'), '', '');
  } else {
    if ((S.live || []).length) out += '<p class="vs-lbl">' + L('جارٍ الآن', 'Live now') + '</p><div class="vs-rows">' + S.live.map(chalCard).join('') + '</div>';
    if ((S.upcoming || []).length) out += '<p class="vs-lbl">' + L('يبدأ قريبًا', 'Starting soon') + '</p><div class="vs-rows">' + S.upcoming.map(chalCard).join('') + '</div>';
    if ((S.ended || []).length) out += '<p class="vs-lbl">' + L('تم', 'Ended') + '</p><div class="vs-rows">' + S.ended.slice(0, 5).map(chalCard).join('') + '</div>';
  }
  return out + '</div>';
}

/* ---------------- 8) متجر النقاط ---------------- */
function spent() {
  return (S.redemptions || []).filter(function (r) { return r.status !== 'rejected'; })
    .reduce(function (a, r) { return a + (Number(r.cost) || 0); }, 0);
}
function balance() { return Math.max(0, (Number(S.xp) || 0) - spent()); }
var REWARD_IC = { calendar: 'calendar', tag: 'gift', bowl: 'apple', target: 'trophy', bottle: 'droplet', shirt: 'gift', star: 'star', trophy: 'trophy', medal: 'medal' };
function rewardIcon(key) { return REWARD_IC[key] || 'gift'; }
function viewPoints() {
  var out = '<div class="vs-wrap">' + topBar(L('متجر النقاط', 'Points store'), L('نقاطك من التمرين والأكل والماء', 'Points from training, food and water'), '') +
    hero('points', L('رصيدك', 'Your balance'), heroBig(balance(), heroWord(balance(), L('نقطة', 'pt'), L('نقاط', 'pts'), L('نقطة', 'pts'))),
      L('تُنفقها على الجوائز', 'spend them on rewards'));
  if (!(S.rewards || []).length) {
    out += emptyState(L('لا توجد جوائز متاحة الآن.', 'No rewards published yet.'), '', '');
  } else {
    out += '<div>' + S.rewards.map(function (r) {
      var outOf = typeof r.stock === 'number' && r.stock === 0;
      var can = !outOf && balance() >= (r.cost || 0);
      return '<div class="vs-reward"><span class="vs-emoji">' + ico(rewardIcon(r.emoji)) + '</span>' +
        '<span class="vs-rt wrap2"><b>' + esc(r.title ? (r.title[EN() ? 'en' : 'ar'] || r.title.ar || r.title.en) : '') + '</b>' +
        '<small>' + num(r.cost || 0) + ' ' + L('نقطة', 'pts') + '</small></span>' +
        '<button type="button" class="vs-btn sm' + (can ? '' : ' ghost') + '" data-act="redeem:' + esc(r.id) + '"' + (can ? '' : ' disabled') + '>' +
        (can ? L('استبدل', 'Redeem') : outOf ? L('غير متاح', 'Out of stock') : L('الرصيد لا يكفي', 'Not enough')) + '</button></div>';
    }).join('') + '</div>';
  }
  if ((S.redemptions || []).length) {
    out += '<p class="vs-lbl">' + L('طلباتي', 'My requests') + '</p><div class="vs-rows">' + S.redemptions.slice(0, 10).map(function (r) {
      var st = r.status === 'approved' ? L('تمت الموافقة', 'Approved') : r.status === 'rejected' ? L('مرفوض', 'Rejected') : L('في انتظار الموافقة', 'Waiting');
      return '<div class="vs-row"><span class="vs-av ic">' + ico('gift') + '</span>' +
        '<span class="vs-rt wrap2"><b>' + esc(r.title || '') + '</b><small>' + num(r.cost || 0) + ' ' + L('نقطة', 'pts') + '</small></span>' +
        '<span class="vs-rv">' + st + '</span></div>';
    }).join('') + '</div>';
  }
  out += '<p class="vs-msg">' + L('يُرسَل الطلب إلى المدرب، وهو من يوافق عليه. تُحجز النقاط من رصيدك فور الإرسال، وتُعاد إن رُفض الطلب.',
    'The request goes to your coach. Points are deducted once approved.') + '</p>';
  return out + '</div>';
}

/* ---------------- 9) الإشعارات ---------------- */
var NOTIF_IC = { chat: 'chat', chat_dm: 'chat', friends: 'users', challenges: 'trophy', rewards: 'gift',
  complaints: 'alert', consult: 'shield', squad: 'team', booking: 'calendar', training: 'dumbbell',
  nutrition: 'apple', rehab: 'shield', physio: 'shield', injury: 'alert', inbody: 'trend', tests: 'trend' };
async function loadNotifsScreen() {
  S.notifs = await loadNotifs();
  S.notifUnread = (S.notifs || []).filter(function (n) { return !n.read; }).length;
}
function notifText(n) {
  if (n.title || n.body) return { t: n.title || '', b: n.body || '' };
  /* شكل التطبيق القديم: text = { ar:{t,b}, en:{t,b} } */
  if (n.text && typeof n.text === 'object') {
    var tx = n.text[EN() ? 'en' : 'ar'] || n.text.ar || n.text.en || {};
    if (tx && (tx.t || tx.b)) return { t: tx.t || '', b: tx.b || '' };
  }
  if (typeof n.text === 'string' && n.text) return { t: '', b: n.text };
  var p = n.params || {};
  var map = {
    chat_client: L('رسالة جديدة من فريقك', 'New message from your team'),
    chat_team: L('رسالة من عميل', 'A message from a client'),
    friend_req: L('طلب صداقة', 'Friend request'),
    friend_ok: L('قبل طلب الصداقة', 'Friend request accepted'),
    cheer: L('تشجيع', 'A cheer'),
    story_react: L('تفاعل مع قصتك', 'A reaction to your story'),
    consult_request: L('طلب استشارة', 'Consultation request'),
    consult_reply: L('رد على استشارتك', 'Reply to your consultation'),
    complaint: L('شكوى جديدة', 'New complaint'),
    complaint_urgent: L('شكوى عاجلة', 'Urgent complaint'),
    complaint_reply: L('رد على شكواك', 'Reply to your complaint'),
    redeem_req: L('طلب استبدال نقط', 'Points redemption'),
    redeem_ok: L('تمت الموافقة على طلبك', 'Your request was approved'),
    redeem_no: L('رُفض طلبك', 'Your request was declined'),
    chal_win: L('فزت بتحدٍّ', 'You won a challenge'),
    chal_done: L('أتممت تحديًا', 'Challenge completed'),
    squad_joined: L('حد انضم لفريقك', 'Someone joined your team'),
    squad_session: L('جلسة فريق', 'Team session'),
    team_joined: L('عضو جديد في فريقك', 'A new member on your team')
  };
  return { t: map[n.type] || L('تحديث', 'Update'), b: p.text || p.name || '' };
}
function viewNotifs() {
  var out = '<div class="vs-wrap">' + topBar(L('الإشعارات', 'Notifications'), L(num((S.notifs || []).length) + ' إشعار', num((S.notifs || []).length) + ' items'),
    (S.notifUnread ? '<button type="button" class="vs-btn sm ghost" data-act="mark-all">' + L('اقرأ الكل', 'Read all') + '</button>' : '')) +
    hero('notif', L('الإشعارات', 'Notifications'), heroBig(S.notifUnread || 0,
      heroWord(S.notifUnread || 0, L('إشعار', 'new'), L('إشعارات', 'new'), L('إشعار', 'new'))),
      (S.notifUnread ? L('لم تُقرأ بعد', 'still unread') : L('كل شيء مقروء', 'all read')));
  if (!(S.notifs || []).length) {
    out += emptyState(L('لا توجد إشعارات بعد.', 'No notifications yet.'), '', '');
  } else {
    out += S.notifs.slice(0, 60).map(function (n, i) {
      var tx = notifText(n);
      return '<button type="button" class="vs-notif' + (n.read ? '' : ' unread') + '" data-act="notif:' + i + '">' +
        '<span class="vs-nic">' + ico(NOTIF_IC[n.type] || 'spark') + '</span>' +
        '<span class="vs-rt"><b>' + esc(tx.t) + '</b>' + (tx.b ? '<small>' + esc(tx.b) + '</small>' : '') +
        '<small>' + esc(ago(n.createdAt)) + '</small></span>' +
        (n.read ? '' : '<i class="vs-ndot"></i>') + '</button>';
    }).join('');
  }
  return out + '</div>';
}

/* ---------------- 10) شكاوى ---------------- */
var CMP_TYPES = [
  { k: 'coach', ar: 'المدرب أو المتخصص', en: 'Coach or specialist' },
  { k: 'workout', ar: 'التمرين أو البرنامج', en: 'Workout or program' },
  { k: 'payment', ar: 'الدفع أو الاشتراك', en: 'Payment or subscription' },
  { k: 'other', ar: 'فئة أخرى', en: 'Something else' }
];
function cmpStatus(s) {
  return s === 'processing' ? L('قيد المراجعة', 'In review') : s === 'replied' ? L('تم الرد عليه', 'Replied')
    : s === 'closed' ? L('مقفول', 'Closed') : L('وصل', 'Received');
}
async function loadComplaintsScreen() {
  S.complaints = await loadComplaints();
  if (!(S.team || []).length) S.team = await loadTeam();
}
function viewComplaints() {
  var out = '<div class="vs-wrap">' + topBar(L('شكاواي', 'My complaints'), L('تصل إلى الإدارة مباشرة', 'Goes straight to the team'), '') +
    hero('complaints', L('شكاواي', 'My complaints'), heroNum((S.complaints || []).length, L('شكوى', 'filed'), L('شكويان', 'two filed'), L('شكاوى', 'filed'), L('شكوى', 'filed')),
      L('سُجّلت ووصلت إلى الإدارة', 'filed and sent to the team'));
  out += '<p class="vs-lbl">' + L('نوع الشكوى', 'Type') + '</p><div class="vs-chips">' +
    CMP_TYPES.map(function (t) {
      return '<button type="button" class="vs-chip' + (S.cmpType === t.k ? ' on' : '') + '" data-act="cmp:' + t.k + '">' + L(t.ar, t.en) + '</button>';
    }).join('') + '</div>';
  out += '<p class="vs-lbl">' + L('تحتاج رد أسرع؟', 'Need a faster reply?') + '</p><div class="vs-chips">' +
    '<button type="button" class="vs-chip' + (S.cmpMedical ? ' on' : '') + '" data-act="cmp-med">' +
    L('شكوى طبية — رد سريع', 'Medical — fast reply') + '</button></div>';

  if (S.cmpType === 'coach' && (S.team || []).length) {
    out += '<p class="vs-lbl">' + L('عن مَن', 'About') + '</p><select class="vs-field" id="vs-cmp-about">' +
      '<option value="">' + L('بدون تحديد', 'Not specified') + '</option>' +
      S.team.map(function (m) { return '<option value="' + esc(m.email) + '">' + esc(m.name) + '</option>'; }).join('') + '</select>';
  }
  out += '<p class="vs-lbl">' + L('اكتب الشكوى', 'Write it') + '</p>' +
    '<textarea class="vs-field" id="vs-cmp-text" maxlength="1200" placeholder="' + L('اذكر ما حدث بالتفصيل…', 'What happened, in detail…') + '"></textarea>' +
    '<div class="vs-actions"><button type="button" class="vs-btn" data-act="cmp-send">' + L('أرسل', 'Send') + '</button></div>' +
    '<p class="vs-msg" id="vs-cmp-msg"></p>';
  out += '<p class="vs-lbl">' + L('ما أرسلته', 'What you sent') + '</p>';
  if ((S.complaints || []).length) {
    out += '<div class="vs-rows">' + S.complaints.map(function (c) {
      return '<div class="vs-row"><span class="vs-av ic">' + ico('alert') + '</span>' +
        '<span class="vs-rt wrap2"><b>' + esc(String(c.text || '')) + '</b><small>' + esc(ago(c.createdAt)) + '</small></span>' +
        '<span class="vs-rv">' + cmpStatus(c.status) + '</span></div>';
    }).join('') + '</div>';
  } else {
    out += '<p class="vs-empty">' + L('لم تُرسل شيئًا بعد.', 'You have not sent anything yet.') + '</p>';
  }
  return out + '</div>';
}

/* ---------------- 11) الاستشارة ---------------- */
async function loadConsultScreen() {
  S.team = await loadTeam();
  S.consults = await loadConsults();
}
function viewConsult() {
  var out = '<div class="vs-wrap">' + topBar(L('الاستشارة', 'Consultation'), L('سؤال لأحد أفراد فريقك', 'Ask someone on your team'), '') +
    hero('consult', L('الاستشارة', 'Consultation'), heroBig((S.consults || []).length, heroWord((S.consults || []).length, L('سؤال', 'asked'), L('أسئلة', 'asked'), L('سؤال', 'asked'))),
      L('أرسلتها إلى فريقك', 'sent to your team'));
  if (!(S.team || []).length) {
    out += emptyState(L('لا يوجد أحد في فريقك بعد. حين يضيف مدربك أحدًا، ستجده هنا.',
      'Nobody on your team yet. Once your coach adds someone they show here.'), '', '');
    return out + '</div>';
  }
  out += '<p class="vs-lbl">' + L('لمن', 'To') + '</p><select class="vs-field" id="vs-consult-to">' +
    '<option value="">' + L('اختر', 'Pick') + '</option>' +
    S.team.map(function (m) { return '<option value="' + esc(m.email) + '">' + esc(m.name) + '</option>'; }).join('') + '</select>' +
    '<p class="vs-lbl">' + L('سؤالك', 'Your question') + '</p>' +
    '<textarea class="vs-field" id="vs-consult-text" maxlength="1500" placeholder="' + L('اكتب سؤالك…', 'Write your question…') + '"></textarea>' +
    '<div class="vs-actions"><button type="button" class="vs-btn" data-act="consult-send">' + L('أرسل السؤال', 'Send') + '</button></div>' +
    '<p class="vs-msg" id="vs-consult-msg"></p>';
  out += '<p class="vs-lbl">' + L('طلباتي', 'My requests') + '</p>';
  if ((S.consults || []).length) {
    out += '<div class="vs-rows">' + S.consults.slice(0, 12).map(function (r) {
      var who = (S.team.filter(function (m) { return m.email === r.providerEmail; })[0] || {}).name || r.providerEmail || '';
      var st = r.status === 'answered' ? L('تم الرد', 'Answered') : L('في الانتظار', 'Waiting');
      return '<div class="vs-row"><span class="vs-av ic">' + ico('shield') + '</span>' +
        '<span class="vs-rt wrap2"><b>' + esc(String(r.text || '')) + '</b><small>' + esc(who) + ' · ' + esc(ago(r.createdAt)) + '</small></span>' +
        '<span class="vs-rv">' + st + '</span></div>';
    }).join('') + '</div>';
  } else {
    out += '<p class="vs-empty">' + L('لا توجد طلبات بعد.', 'No requests yet.') + '</p>';
  }
  return out + '</div>';
}

/* ---------------- 12) فرق التمرين ---------------- */
async function loadSquadsScreen() { S.squads = await loadSquads(); }
function viewSquads() {
  var out = '<div class="vs-wrap">' + topBar(L('فرق التمرين', 'Training teams'), L('فريق يتدرّب معًا على البرنامج نفسه', 'One team, one program'), '') +
    hero('squads', L('فرق التمرين', 'Training teams'), heroNum((S.squads || []).length,
      L('فريق', 'team'), L('فريقان', 'two teams'), L('فرق', 'teams'), L('فريق', 'teams')),
      L('فريق أنت من أعضائه', 'teams you are in'));
  if (!(S.squads || []).length) {
    out += emptyState(L('أنت لست في فريق بعد. المدرب هو من يضيفك إلى الفريق.',
      'You are not in a team yet. Your coach adds you to one.'), '', '');
  } else {
    out += '<div class="vs-rows">' + S.squads.map(function (sq) {
      var n = Array.isArray(sq.members) ? sq.members.length : 0;
      var att = sq.attendance || 0;
      var bits = [playerWord(n)];
      if (sq.leader) bits.push(L('يقودها ' + sq.leader, 'Led by ' + sq.leader));
      if (att) bits.push(L('حضور ' + num(att) + ' من ' + num(n), num(att) + ' of ' + num(n) + ' showed'));
      var next = sq.next ? '<i class="vs-sq-next">' + L('التمرين الجاي ' + sq.next, 'Next ' + sq.next) + '</i>' : '';
      return '<button type="button" class="vs-row vs-row-sq" data-act="squad:' + esc(sq.id) + '">' +
        '<span class="vs-av ic">' + ico('team') + '</span>' +
        '<span class="vs-rt"><b>' + esc(sq.name || '') + '</b><small>' + esc(bits.join(' · ')) + '</small>' + next + '</span>' +
        '<span class="vs-rv">' + ico('chevR') + '</span></button>';
    }).join('') + '</div>';
    var ranked = (S.squads || []).slice().sort(function (a, b) { return (b.attendance || 0) - (a.attendance || 0); });
    out += '<div class="vs-sq-board"><p class="vs-lbl">' + L('ترتيب الحضور', 'Attendance board') + '</p>' +
      ranked.map(function (sq, i) {
        var m = Array.isArray(sq.members) ? sq.members.length : 0;
        var att = sq.attendance || 0;
        var pct = m ? Math.round(att * 100 / m) : 0;
        return '<div class="vs-sq-line' + (i === 0 && pct ? ' top' : '') + '">' +
          '<span class="vs-sq-rank">' + num(i + 1) + '</span>' +
          '<span class="vs-sq-t"><b>' + esc(sq.name || '') + '</b>' +
          '<span class="vs-sq-bar"><i style="width:' + pct + '%"></i></span></span>' +
          '<span class="vs-sq-pct">' + num(pct) + '%</span></div>';
      }).join('') + '</div>';
  }
  return out + '</div>';
}

/* ============================================================
   التحكم: فتح · رجوع · ربط الأحداث
   ============================================================ */
function viewNewChat() {
  var out = '<div class="vs-wrap">' + topBar(L('محادثة جديدة', 'New chat'), L('اختر عميلًا', 'Pick a client'), '');
  if (!(S.clients || []).length) {
    out += emptyState(S.role === 'provider' ? L('لا يوجد عملاء لديك بعد.', 'No clients yet.')
      : L('هذه الشاشة لبدء محادثة مع عميل من حساب المدرب. تواصل مع فريقك من شاشة الشات.', 'This screen starts a chat with a client, from a coach account. Reach your team from the chat screen.'), '', '');
  } else {
    out += '<div class="vs-rows">' + S.clients.map(function (c, i) {
      return '<button type="button" class="vs-row" data-act="dm:' + i + '">' + avatar(c.name, '') +
        '<span class="vs-rt"><b>' + esc(c.name) + '</b><small>' + esc(c.email) + '</small></span>' +
        '<span class="vs-rv">' + ico('chevR') + '</span></button>';
    }).join('') + '</div>';
  }
  return out + '</div>';
}

var VIEWS = {
  'soc-team': viewTeamHub,
  'soc-chat': viewChat,
  'soc-thread': viewThread,
  'soc-friends': viewFriends,
  'soc-story': viewStory,
  'soc-story-new': viewStoryNew,
  'soc-challenges': viewChallenges,
  'soc-points': viewPoints,
  'soc-notif': viewNotifs,
  'soc-complaints': viewComplaints,
  'soc-consult': viewConsult,
  'soc-squads': viewSquads,
  'soc-newchat': viewNewChat
};

var LOADS = {
  'soc-team': async function () {
    await loadTeamHub();
    try { S.notifs = await loadNotifs(); S.notifUnread = S.notifs.filter(function (n) { return !n.read; }).length; } catch (e) {}
  },
  'soc-chat': async function () {
    await loadChat();
    if (S.role === 'provider') {
      try {
        var mine = await getDocs(q(col('clients'), F.where('coachEmail', '==', S.me)));
        S.clients = mine.docs.map(function (d) { return { email: d.id, name: (d.data() || {}).name || d.id }; });
      } catch (e) { S.clients = []; }
    }
  },
  'soc-thread': loadThread,
  'soc-friends': loadFriendsScreen,
  'soc-story': loadStory,
  'soc-story-new': async function () {
    if (!S.friendsActive) await loadFriendsScreen();
    if (!S.teamEmails) { try { S.teamEmails = (await loadTeam()).map(function (m) { return m.email; }); } catch (e) { S.teamEmails = []; } }
  },
  'soc-challenges': loadChallengesScreen,
  'soc-points': loadChallengesScreen,
  'soc-notif': loadNotifsScreen,
  'soc-complaints': loadComplaintsScreen,
  'soc-consult': loadConsultScreen,
  'soc-squads': loadSquadsScreen,
  'soc-newchat': async function () {
    try {
      var mine = await getDocs(q(col('clients'), F.where('coachEmail', '==', S.me)));
      S.clients = mine.docs.map(function (d) { return { email: d.id, name: (d.data() || {}).name || d.id }; });
    } catch (e) { S.clients = []; }
  }
};

var stack = [];
/* ===== وضع الراوتر: الشاشات بتترسم جوه .v6-body بتاع adam-v6.js ===== */
var ROUTE = { root: null, ctx: null, inRouter: false };

function open(name, params, opts) {
  opts = opts || {};
  if (!VIEWS[name]) return false;
  /* جوه راوتر v6: بنسيب الراوتر هو اللي يرسم (هيدره ونافباره) */
  if (ROUTE.inRouter && ROUTE.ctx && typeof ROUTE.ctx.go === 'function') {
    S.params = params || {};
    ROUTE.ctx.go(name);
    return true;
  }
  if (!opts.replace && S.screen && S.screen !== name) stack.push({ name: S.screen, params: S.params });
  if (opts.replace) stack = stack.slice(0, Math.max(0, stack.length - 1));
  S.screen = name;
  S.params = params || {};
  S.error = ''; S.loadErr = '';
  S.loading = true;
  S.threadMenu = false;
  if (name !== 'soc-thread') unwatch();
  paint();
  var job = LOADS[name];
  Promise.resolve().then(waitAuth).then(function () { return job ? job() : null; }).then(function () {
    if (S.screen !== name) return;
    S.loading = false;
    paint();
  }).catch(function (e) {
    if (S.screen !== name) return;
    S.loading = false;
    S.loadErr = L('تحقّق من الاتصال ثم أعد المحاولة.', 'Check your connection, then try again.');
    paint();
  });
  return true;
}
function back() {
  if (ROUTE.inRouter && ROUTE.ctx && typeof ROUTE.ctx.go === 'function') {
    var up = { 'soc-story': 'soc-friends', 'soc-story-new': 'soc-friends', 'soc-newchat': 'soc-chat', 'soc-thread': 'soc-chat' };
    ROUTE.ctx.go(up[S.screen] || 'soc-team');
    return;
  }
  if (S.screen === 'soc-story' || S.screen === 'soc-thread') unwatch();
  var prev = stack.pop();
  if (prev && VIEWS[prev.name]) { open(prev.name, prev.params, { replace: true }); return; }
  var map = { 'soc-chat': 'soc-team', 'soc-thread': 'soc-chat', 'soc-friends': 'soc-team', 'soc-challenges': 'soc-team',
    'soc-points': 'soc-team', 'soc-notif': 'soc-team', 'soc-complaints': 'soc-team', 'soc-consult': 'soc-team',
    'soc-squads': 'soc-team', 'soc-story': 'soc-friends', 'soc-story-new': 'soc-friends', 'soc-newchat': 'soc-chat' };
  if (map[S.screen]) { open(map[S.screen], {}, { replace: true }); return; }
  toV6('home', 'today');
}
function reload() {
  var name = S.screen;
  S.loadErr = ''; S.error = ''; S.loading = true; paint();
  var job = LOADS[name];
  Promise.resolve().then(waitAuth).then(function () { return job ? job() : null; }).then(function () {
    if (S.screen !== name) return;
    S.loading = false; paint();
  }).catch(function (e) {
    if (S.screen !== name) return;
    S.loading = false;
    S.loadErr = L('تحقّق من الاتصال ثم أعد المحاولة.', 'Check your connection, then try again.');
    paint();
  });
}

function toV6(screen, nav) {
  try {
    var h = hostEl();
    h.className = 'v6-app';
    if (window.AdamV6 && typeof window.AdamV6.go === 'function') {
      window.AdamV6.go(screen, nav);
      document.body.classList.add('v6-on');
      return true;
    }
  } catch (e) {}
  return false;
}

function paint() {
  var body = S.loading ? skeleton() : (VIEWS[S.screen] ? VIEWS[S.screen]() : '');
  if (S.loadErr) body = '<div class="vs-wrap vs-errwrap">' +
    '<span class="vs-erric">' + ico('alert') + '</span>' +
    '<b class="vs-errt">' + L('تعذّر التحميل', 'Could not load') + '</b>' +
    '<p class="vs-errm">' + esc(S.loadErr) + '</p>' +
    '<div class="vs-errbtns"><div class="vs-actions"><button type="button" class="vs-btn" data-act="reload">' + L('إعادة المحاولة', 'Try again') + '</button></div>' +
    '<div class="vs-actions"><button type="button" class="vs-btn ghost" data-act="back">' + L('رجوع', 'Back') + '</button></div></div></div>';
  else if (S.error) body = '<p class="vs-msg err" style="padding:14px 0">' + esc(S.error) + '</p>' + body;
  if (S.threadMenu && S.screen === 'soc-thread') body += threadMenu();
  if (S.loadErr) body = errBar() + body;
  if (ROUTE.inRouter && ROUTE.root) { ROUTE.root.innerHTML = body; afterPaint(); return; }
  var h = showHost();
  h.innerHTML = '<div class="v6-body vs-body">' + body + '</div>';
  afterPaint();
}
/* شريط علوي ثابت: حتى لو التحميل فشل، الشاشة لازم تفضل شاشة فيها رجوع */
function errBar() {
  return '<header class="vs-ph">' +
    '<button type="button" class="vs-back" data-act="back" aria-label="' + L('رجوع', 'Back') + '">' + ico('back') + '</button>' +
    '<span class="vs-ph-ic">' + ico('chat') + '</span>' +
    '<div class="vs-ph-t"><b>' + L('فريقي والمجتمع', 'Team & community') + '</b></div></header>';
}
function threadMenu() {
  var blocked = isBlocked(S.thread || {});
  return '<div class="vs-wrap" style="padding:0 16px 20px">' +
    '<button type="button" class="vs-btn ghost" data-act="thread-block">' + (blocked ? L('إلغاء الحظر', 'Unblock') : L('حظر المحادثة', 'Block this chat')) + '</button>' +
    '<div class="vs-actions"><button type="button" class="vs-btn ghost" data-act="thread-report">' + L('أبلغ عن المحادثة', 'Report this chat') + '</button></div>' +
    '<button type="button" class="vs-btn ghost" data-act="thread-menu">' + L('إغلاق', 'Close') + '</button></div>';
}
function afterPaint() {
  var nv = document.querySelector('.vs-nav');
  if (nv) document.documentElement.style.setProperty('--vs-navh', nv.offsetHeight + 'px');
  var box = document.getElementById('vs-msgs');
  if (box) box.scrollTop = box.scrollHeight;
  var file = document.getElementById('vs-file');
  if (file) {
    file.addEventListener('change', async function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var msg = document.getElementById('vs-story-msg');
      if (msg) { msg.className = 'vs-msg'; msg.textContent = L('جارٍ تجهيز الصورة…', 'Preparing the photo…'); }
      try { S.newPhoto = await shrinkPhoto(f); paint(); }
      catch (e) { if (msg) { msg.className = 'vs-msg err'; msg.textContent = L('هذه الصورة غير مقروءة. حاول بصورة أخرى.', 'That image could not be read. Try another.'); } }
    });
  }
}

function blockKey(th) { return [S.me, th.kind || 'team', th.id || th.clientEmail || '', th.providerEmail || ''].join('|'); }
function blockedList() { try { return JSON.parse(localStorage.getItem('adam_vs_blocked') || '[]') || []; } catch (e) { return []; } }
function isBlocked(th) { var k = blockKey(th || {}); return !!k && blockedList().indexOf(k) !== -1; }
function setBlocked(th, on) {
  var k = blockKey(th);
  var list = blockedList().filter(function (x) { return x !== k; });
  if (on) list.push(k);
  try { localStorage.setItem('adam_vs_blocked', JSON.stringify(list)); } catch (e) {}
}

function flash(id, text, ok) {
  var el = document.getElementById(id);
  if (!el) return;
  el.className = 'vs-msg' + (ok ? ' ok' : ' err');
  el.textContent = text;
}
async function doSend() {
  var input = document.getElementById('vs-input');
  var text = input ? input.value.trim() : '';
  if (!text) return;
  input.value = '';
  try {
    await postMsg(text);
    if (MOCK) { S.msgs = await loadMsgs(S.thread); paintMsgs(); }
  } catch (e) {
    flash('vs-thread-msg', L('لم تُرسل الرسالة: ', 'Message not sent: ') + (e && e.message || ''), false);
    if (input) input.value = text;
  }
}
async function doCheer(to, type, story) {
  if (!to) return;
  try {
    await sendCheer(to, type, story);
    S.cheersOut[to + '|' + type + '|' + (story || '')] = true;
    var cheerType = story ? 'story_react' : 'cheer';
    await notifyUser(to, cheerType, { target: 'friends', about: S.me, aboutName: S.name,
      params: { name: S.name, e: type } });
    paint();
  } catch (e) { S.error = L('لم يُرسل التشجيع.', 'Cheer not sent.'); paint(); }
}
async function doAccept(id, mode) {
  try {
    if (mode === 'remove') { if (!MOCK) await F.deleteDoc(docRef('friendships', id)); }
    else { if (!MOCK) await F.updateDoc(docRef('friendships', id), { status: 'active' }); }
    await loadFriendsScreen();
    paint();
  } catch (e) { S.error = L('لم يتم، حاول مرة أخرى.', 'That did not work, try again.'); paint(); }
}
async function doAddByCode() {
  var el = document.getElementById('vs-code-in');
  var code = String((el && el.value) || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  if (!code) { flash('vs-add-msg', L('اكتب الكود أولًا.', 'Type the code first.'), false); return; }
  if (code === S.code) { flash('vs-add-msg', L('هذا كودك أنت.', 'That is your own code.'), false); return; }
  try {
    var snap = await getDoc(docRef('friendCodes', code));
    if (!snap.exists()) { flash('vs-add-msg', L('الكود غير موجود.', 'No such code.'), false); return; }
    var target = String(snap.data().email || '').toLowerCase();
    if (!target) { flash('vs-add-msg', L('الكود غير موجود.', 'No such code.'), false); return; }
    var pair = [S.me, target].sort().join('__');
    await F.setDoc(docRef('friendships', pair), {
      a: [S.me, target].sort()[0], b: [S.me, target].sort()[1], members: [S.me, target],
      from: S.me, to: target, fromName: S.name, toName: snap.data().name || '',
      status: 'pending', createdAt: new Date().toISOString()
    }, { merge: true });
    await notifyUser(target, 'friend_req', { target: 'friends', about: S.me, aboutName: S.name,
      params: { name: S.name } });
    flash('vs-add-msg', L('تم إرسال الطلب — في انتظار موافقته.', 'Request sent — waiting for their yes.'), true);
    await loadFriendsScreen();
  } catch (e) { flash('vs-add-msg', L('لم يُرسل: ', 'Not sent: ') + (e && e.message || ''), false); }
}
async function doDeleteStory() {
  var list = storyList(S.storyOwner) || [];
  var s = list[S.storyIdx];
  if (!s) return;
  try {
    if (!MOCK) await F.deleteDoc(docRef('stories', s.id));
    S.myStories = (S.myStories || []).filter(function (x) { return x.id !== s.id; });
    if (!S.myStories.length) { back(); return; }
    S.storyIdx = Math.min(S.storyIdx, S.myStories.length - 1);
    paint();
  } catch (e) { S.error = L('لم تُحذف.', 'Not deleted.'); paint(); }
}
async function doJoin(id) {
  var ch = (S.challenges || []).filter(function (c) { return c.id === id; })[0];
  if (!ch) return;
  try {
    var entry = { challenge: id, email: S.me, name: String(S.name || '').split(' ')[0], team: '', joinedAt: new Date().toISOString() };
    if (!MOCK) await F.setDoc(docRef('entries', id + '__' + S.me), entry);
    S.joined[id] = entry;
    paint();
  } catch (e) { S.error = L('لم يتم الاشتراك.', 'Could not join.'); paint(); }
}
async function doRedeem(id) {
  var r = (S.rewards || []).filter(function (x) { return x.id === id; })[0];
  if (!r) return;
  if (balance() < (r.cost || 0)) return;
  try {
    var red = { email: S.me, name: String(S.name || '').split(' ')[0], reward: r.id,
      title: r.title ? (r.title[EN() ? 'en' : 'ar'] || r.title.ar || r.title.en) : '',
      cost: r.cost, status: 'pending', createdAt: new Date().toISOString() };
    if (!MOCK) {
      var ref = await F.addDoc(col('redemptions'), red);
      red.id = ref.id;
    }
    S.redemptions = [red].concat(S.redemptions || []);
    await notifyUser(COACH_EMAIL, 'redeem_req', { target: 'rewards_admin', about: S.me, aboutName: S.name,
      params: { name: S.name, t: String(red.title || '') + ' (' + num(red.cost || 0) + ')' } });
    paint();
  } catch (e) { S.error = L('لم يتم الطلب.', 'Request failed.'); paint(); }
}
async function doNotif(i) {
  var n = (S.notifs || [])[i];
  if (!n) return;
  if (!n.read) {
    n.read = true;
    try { if (!MOCK) await F.updateDoc(docRef('notifications', n.id), { read: true }); } catch (e) {}
    S.notifUnread = (S.notifs || []).filter(function (x) { return !x.read; }).length;
  }
  var t = n.target || '';
  if (t === 'chat' || t === 'chat_dm') { open('soc-chat'); return; }
  if (t === 'friends') { open('soc-friends'); return; }
  if (t === 'challenges') { open('soc-challenges'); return; }
  if (t === 'rewards' || t === 'rewards_admin') { open('soc-points'); return; }
  if (t === 'complaints') { open('soc-complaints'); return; }
  if (t === 'consult') { open('soc-consult'); return; }
  if (t === 'squad') { open('soc-squads'); return; }
  paint();
}
async function doMarkAll() {
  var list = (S.notifs || []).filter(function (n) { return !n.read; });
  for (var i = 0; i < list.length; i++) {
    list[i].read = true;
    try { if (!MOCK) await F.updateDoc(docRef('notifications', list[i].id), { read: true }); } catch (e) {}
  }
  S.notifUnread = 0;
  paint();
}
async function doComplaint() {
  var ta = document.getElementById('vs-cmp-text');
  var about = document.getElementById('vs-cmp-about');
  var text = ta ? ta.value.trim() : '';
  if (!text) { flash('vs-cmp-msg', L('اكتب الشكوى أولًا.', 'Write the complaint first.'), false); return; }
  var aboutEmail = about ? String(about.value || '') : '';
  var aboutName = '';
  try { if (about && about.selectedOptions && about.selectedOptions[0]) aboutName = String(about.selectedOptions[0].textContent || '').trim(); } catch (e) {}
  var medical = !!S.cmpMedical;
  var ctype = S.cmpType || 'other';
  try {
    var row = { clientEmail: S.me, clientName: S.name, type: ctype, about: aboutEmail, aboutName: aboutName,
      text: text, status: 'new', createdAt: new Date().toISOString(),
      lang: EN() ? 'en' : 'ar', medical: medical };
    if (!MOCK) await F.addDoc(col('complaints'), row);
    S.complaints = [row].concat(S.complaints || []);
    S.cmpMedical = false;
    if (ta) ta.value = '';
    var cdef = (CMP_TYPES.filter(function (x) { return x.k === ctype; })[0]) || { ar: ctype, en: ctype };
    await notifyUser(COACH_EMAIL, (medical || ctype === 'payment') ? 'complaint_urgent' : 'complaint', {
      target: 'complaints', about: S.me, aboutName: S.name,
      params: { name: S.name || S.me, type: { ar: cdef.ar, en: cdef.en }, text: text.slice(0, 90) }
    });
    paint();
    flash('vs-cmp-msg', L('وصلت — ستراها الإدارة.', 'Sent — the team will see it.'), true);
  } catch (e) { flash('vs-cmp-msg', L('لم تُرسل: ', 'Not sent: ') + (e && e.message || ''), false); }
}
async function doConsult() {
  var sel = document.getElementById('vs-consult-to');
  var ta = document.getElementById('vs-consult-text');
  var to = sel ? sel.value : '';
  var text = ta ? ta.value.trim() : '';
  if (!to || !text) { flash('vs-consult-msg', L('اختر أحدًا واكتب سؤالك.', 'Pick someone and write your question.'), false); return; }
  try {
    var row = { clientEmail: S.me, clientName: S.name, providerEmail: to, text: text, status: 'pending',
      createdAt: new Date().toISOString() };
    if (!MOCK) await F.setDoc(docRef('consultRequests', 'creq_' + Date.now()), row);
    S.consults = [row].concat(S.consults || []);
    await notifyUser(to, 'consult_request', { target: 'consult', about: S.me, aboutName: S.name,
      params: { name: S.name, text: text.slice(0, 70) } });
    if (ta) ta.value = '';
    paint();
    flash('vs-consult-msg', L('وصل — سيرد عليك في المحادثة.', 'Sent — they will reply in chat.'), true);
  } catch (e) { flash('vs-consult-msg', L('لم يُرسل: ', 'Not sent: ') + (e && e.message || ''), false); }
}
async function doReport() {
  var th = S.thread || {};
  var last = (S.msgs || []).slice(-15).map(function (m) {
    return { sender: m.sender || '', senderEmail: m.senderEmail || '', text: String(m.text || '').slice(0, 500), createdAt: m.createdAt || '' };
  });
  try {
    if (!MOCK) await F.addDoc(col('chatReports'), {
      reporterEmail: S.me, reporterRole: S.role === 'provider' ? 'provider' : 'client',
      threadKind: th.kind || 'team', threadId: th.id || th.clientEmail || '',
      clientEmail: th.clientEmail || '', providerEmail: th.providerEmail || '',
      reason: 'other', details: '', messages: last, status: 'new', createdAt: new Date().toISOString()
    });
    S.threadMenu = false;
    paint();
    flash('vs-thread-msg', L('وصل البلاغ — شكرًا.', 'Report received — thank you.'), true);
  } catch (e) { flash('vs-thread-msg', L('لم يُرسل البلاغ.', 'Report not sent.'), false); }
}
function doBookConsult() {
  var th = S.thread || {};
  var provider = th.providerEmail || (th.kind === 'dm' ? th.providerEmail : '');
  var name = th.name || '';
  if (!provider) { flash('vs-thread-msg', L('هذه الشاشة ليست مع متخصص — اطلب استشارة من محادثة المدرب.',
    'This is not a specialist chat — ask from the coach chat.'), false); return; }
  if (window.AdamV6Book && typeof window.AdamV6Book.openConsult === 'function') {
    try { window.AdamV6Book.openConsult({ providerEmail: provider, providerName: name }); return; } catch (e) {}
  }
  flash('vs-thread-msg', L('الحجز غير متاح حاليًا.', 'Booking is not available right now.'), false);
}

function onAct(act, el) {
  var p = String(act || '').split(':');
  var a = p[0];
  if (a === 'back') { back(); return; }
  if (a === 'open') { open(p[1]); return; }
  if (a === 'v6') { toV6(p[1], p[2]); return; }
  if (a === 'tab') { S.tab = p[1]; paint(); return; }
  if (a === 'thread') { var th = (S.threads || [])[+p[1]]; if (th) open('soc-thread', { thread: th }); return; }
  if (a === 'send') { doSend(); return; }
  if (a === 'new-chat') { open('soc-newchat'); return; }
  if (a === 'dm') {
    var c = (S.clients || [])[+p[1]];
    if (c) open('soc-thread', { thread: { kind: 'dm', id: c.email.toLowerCase() + '__' + S.me, clientEmail: c.email.toLowerCase(),
      providerEmail: S.me, name: c.name, sub: L('خاص', 'Direct') } });
    return;
  }
  if (a === 'cheer') { doCheer(p[1], p[2], ''); return; }
  if (a === 'accept') { doAccept(p[1], 'active'); return; }
  if (a === 'decline') { doAccept(p[1], 'remove'); return; }
  if (a === 'code-add') { doAddByCode(); return; }
  if (a === 'copy-code') {
    var link = 'https://adamxfit.com/?friend=' + encodeURIComponent(S.code || '');
    var failCopy = function () { flash('vs-add-msg', L('تعذّر النسخ — انسخ الرابط يدويًا: ', 'Could not copy — copy it manually: ') + link, false); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(function () { flash('vs-add-msg', L('نُسخ الرابط', 'Link copied'), true); }).catch(failCopy);
    } else failCopy();
    return;
  }
  if (a === 'story-open') { open('soc-story', { owner: (S.storyOwners || [])[+p[1]] }); return; }
  if (a === 'story-mine') { open('soc-story', { owner: S.me }); return; }
  if (a === 'story-next' || a === 'story-prev') {
    var list = storyList(S.storyOwner) || [];
    S.storyIdx += (a === 'story-next' ? 1 : -1);
    if (S.storyIdx >= list.length) {
      var i = (S.storyOwners || []).indexOf(S.storyOwner);
      if (i >= 0 && i < (S.storyOwners || []).length - 1) { S.storyOwner = S.storyOwners[i + 1]; S.storyIdx = 0; }
      else { back(); return; }
    }
    if (S.storyIdx < 0) S.storyIdx = 0;
    paint();
    return;
  }
  if (a === 'story-close') { back(); return; }
  if (a === 'story-del') { doDeleteStory(); return; }
  if (a === 'story-cheer') { doCheer(S.storyOwner, p[1], (storyList(S.storyOwner)[S.storyIdx] || {}).id || ''); return; }
  if (a === 'story-reply') {
    var own = S.storyOwner;
    open('soc-thread', { thread: { kind: 'dm', id: S.me + '__' + own, clientEmail: S.me, providerEmail: own, name: own } });
    return;
  }
  if (a === 'story-new') { open('soc-story-new'); return; }
  if (a === 'story-to') { S.newTo = p[1]; paint(); return; }
  if (a === 'story-post') { postStory(); return; }
  if (a === 'join') { doJoin(p[1]); return; }
  if (a === 'redeem') { doRedeem(p[1]); return; }
  if (a === 'notif') { doNotif(+p[1]); return; }
  if (a === 'mark-all') { doMarkAll(); return; }
  if (a === 'cmp') { S.cmpType = p[1]; paint(); return; }
  if (a === 'cmp-send') { doComplaint(); return; }
  if (a === 'cmp-med') { S.cmpMedical = !S.cmpMedical; paint(); return; }
  if (a === 'consult-send') { doConsult(); return; }
  if (a === 'squad') { toV6('home', 'team'); return; }
  if (a === 'thread-menu') { S.threadMenu = !S.threadMenu; paint(); return; }
  if (a === 'thread-block') { setBlocked(S.thread || {}, !isBlocked(S.thread || {})); S.threadMenu = false; paint(); return; }
  if (a === 'thread-report') { doReport(); return; }
  if (a === 'reload') { reload(); return; }
  if (a === 'book-consult') { doBookConsult(); return; }
}

function bind() {
  var h = hostEl();
  h.onclick = function (ev) {
    var el = ev.target;
    while (el && el !== h && !(el.dataset && el.dataset.act)) el = el.parentNode;
    if (!el || el === h || !el.dataset || !el.dataset.act) return;
    ev.preventDefault();
    onAct(el.dataset.act, el);
  };
  h.onkeydown = function (ev) {
    if (ev.key === 'Enter' && !ev.shiftKey && ev.target && ev.target.id === 'vs-input') {
      ev.preventDefault();
      doSend();
    }
  };
}

function install() {
  if (window.__adamV6SocialInstalled) return;
  window.__adamV6SocialInstalled = true;
  bind();
  if (MOCK) { S.me = MOCK.me; S.role = MOCK.role || 'client'; S.name = MOCK.name || ''; S.photo = MOCK.photo || ''; S.ready = true; }
  var old = window.__adamV6Old;
  var MAP = { chat: 'soc-chat', teamchat: 'soc-team', notif: 'soc-notif', friends: 'soc-friends',
    challenges: 'soc-challenges', rewards: 'soc-points', consult: 'soc-consult', complaints: 'soc-complaints',
    squads: 'soc-squads', team: 'soc-team' };
  window.__adamV6Old = function (key) {
    if (MAP[key]) { open(MAP[key]); return true; }
    return typeof old === 'function' ? old.apply(this, arguments) : false;
  };
  if (auth && !MOCK) waitAuth();
}

/* ===== التسجيل في راوتر v6 — العقد من adam-v6.js (سطر 378) ===== */
var SCREEN_NAMES = {
  'soc-team': { ar: 'فريقي', en: 'My team' },
  'soc-chat': { ar: 'الشات', en: 'Chat' },
  'soc-thread': { ar: 'محادثة', en: 'Conversation' },
  'soc-friends': { ar: 'الأصدقاء والقصص', en: 'Friends & stories' },
  'soc-story': { ar: 'القصص', en: 'Stories' },
  'soc-story-new': { ar: 'قصة جديدة', en: 'New story' },
  'soc-challenges': { ar: 'المسابقات', en: 'Challenges' },
  'soc-points': { ar: 'متجر النقاط', en: 'Points store' },
  'soc-notif': { ar: 'الإشعارات', en: 'Notifications' },
  'soc-complaints': { ar: 'شكاواي', en: 'My complaints' },
  'soc-consult': { ar: 'الاستشارة', en: 'Consultation' },
  'soc-squads': { ar: 'فرق التمرين', en: 'Training teams' },
  'soc-newchat': { ar: 'محادثة جديدة', en: 'New chat' }
};

function mountScreen(name, root, ctx) {
  ROUTE.root = root; ROUTE.ctx = ctx || ROUTE.ctx; ROUTE.inRouter = true;
  S.screen = name; S.error = ''; S.loadErr = ''; S.loading = true; S.threadMenu = false;
  if (name !== 'soc-thread') unwatch();
  root.innerHTML = VIEWS[name] ? VIEWS[name]() : '';
  afterPaint();
  var job = LOADS[name];
  Promise.resolve().then(waitAuth).then(function () { return job ? job() : null; }).then(function () {
    if (S.screen !== name || ROUTE.root !== root) return;
    S.loading = false;
    paint();
  }).catch(function (e) {
    if (S.screen !== name || ROUTE.root !== root) return;
    S.loading = false;
    S.loadErr = L('تحقّق من الاتصال ثم أعد المحاولة.', 'Check your connection, then try again.');
    paint();
  });
}

function registerScreens() {
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  Object.keys(SCREEN_NAMES).forEach(function (k) {
    window.ADAMV6_SCREENS[k] = {
      nav: k === 'soc-team' ? 'team' : undefined,
      ar: SCREEN_NAMES[k].ar,
      en: SCREEN_NAMES[k].en,
      render: function (ctx) {
        ROUTE.inRouter = true;
        if (ctx) ROUTE.ctx = ctx;
        return VIEWS[k] ? VIEWS[k]() : '';
      },
      onMount: function (root, ctx) { mountScreen(k, root, ctx); }
    };
  });
}

window.AdamV6Social = {
  open: open,
  back: back,
  screens: Object.keys(VIEWS),
  get state() { return S; },
  version: '1.0.0'
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
else install();
registerScreens();
