/* ============================================================
   ADAM+ v6 — طبقة الرئيسية القديمة بالشكل الجديد (adam-v6-home.js)
   ------------------------------------------------------------
   كل حاجة كانت في رئيسية العميل القديمة (adam-home.js + البلوكات
   اللي في index.html/app.js) بترجع هنا بنفس الوظيفة والبيانات
   الحقيقية، بالشكل الجديد. الملف مستقل: مابيلمسش adam-v6.js ولا
   adam-v6.css ولا app.js.

   التركيب في التطبيق:
     window.ADAMV6_SCREENS['<screen>'] = { nav, cta, ar, en, render(ctx), onMount(root, ctx) }
   ولحد ما adam-v6.js يقرأ الريجستري، فيه كمان:
     window.AdamV6Home.mount(el, { screen, data, status })
   بيركّب هيكل v6 (شريط الحالة + الشريط السفلي) وبيرسم الشاشة جوه .v6-body.
   ============================================================ */
(function () {
  'use strict';

  var SCREENS = window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  var BASE = window.ADAMV6_HOME_BASE || '';   /* في الديمو بنحطّه على adamxfit.com عشان الصور الحقيقية */
  var FB_APP = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
  var FB_FS = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
  var FB_AUTH = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

  /* ---------------- أدوات صغيرة ---------------- */
  /* أي رقم عربي-هندي جاي من البيانات (عناوين تمارين من المكتبة) بيتحوّل لاتيني هنا،
     فمفيش رقم عربي-هندي بيوصل للشاشة حتى لو المصدر فيه. */
  var AR2LAT = { '\u0660': '0', '\u0661': '1', '\u0662': '2', '\u0663': '3', '\u0664': '4', '\u0665': '5', '\u0666': '6', '\u0667': '7', '\u0668': '8', '\u0669': '9', '\u066A': '%' };
  function latDigits(v) {
    return String(v == null ? '' : v).replace(/[\u0660-\u0669\u066A]/g, function (c) { return AR2LAT[c] || c; });
  }
  function esc(s) {
    return latDigits(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lang() { return (window.AdamV6 && window.AdamV6.state && window.AdamV6.state.lang === 'en') ? 'en' : 'ar'; }
  function L(ar, en) { return lang() === 'en' ? en : ar; }
  var AR_D = '0123456789';
  /* أرقام عربية-هندية زي باقي التطبيق */
  /* الأرقام لاتينية 0-9 في التطبيق كله (قرار 12/7): الصفر العربي بيترسم نقطة والواحد شرطة. */
  function num(n) { return String(n == null ? '' : n); }
  /* الرقم الكبير (أكبر من 30 بكسل) بيتكتب بأرقام لاتينية:
     الـ8 العربي بيتقري A والـ0 بيتقري نقطة في خط القاهرة. الصغير يفضل عربي. */
  function latn(n) { return String(Math.round(Number(n) || 0)); }
  /* جمع عربي بسيط: 1 / 2 / 3–10 / 11+ */
  function plural(n, one, two, few, many) {
    var v = Number(n) || 0;
    if (lang() === 'en') return one;
    if (v === 1) return one;
    if (v === 2) return two;
    if (v >= 3 && v <= 10) return few;
    return many;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pctOf(a, b) { return b ? clamp(Math.round((a / b) * 100), 0, 100) : 0; }
  function first(name) { return String(name || '').replace(/^(د\.?|دكتور|دكتورة|كابتن|كوتش|Dr\.?|Coach)\s+/i, '').trim().split(/\s+/)[0] || ''; }
  /* ملفات WebP المتحركة الناقصة من الموقع: كلها رُفعت في ديسمبر، فالقائمة فارغة.
     نُبقي القائمة لاستعمالها إن نقص ملف جديد مستقبلًا. */
  var ANIM_MISSING = {
  };

  function img(u) { if (!u) return ''; return /^https?:|^data:/.test(u) ? u : BASE + String(u).replace(/^\//, ''); }

  /* صورة التمرين: الـresolver الرسمي في adam-v6.js الأول (بيرفض svg وبيرجع {src,ok})،
     ولو مفيش صورة بنحط placeholder بنفس مقاس الصندوق — لا مربع مكسور ولا فراغ. */
  var EX_PH = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice">' +
    '<rect width="120" height="120" fill="#111a2d"/>' +
    '<g fill="none" stroke="#4a6a7a" stroke-width="4" stroke-linecap="round">' +
    '<path d="M36 60h48"/><rect x="22" y="46" width="13" height="28" rx="3"/><rect x="85" y="46" width="13" height="28" rx="3"/>' +
    '</g></svg>');
  function exImgSrc(ex) {
    try {
      if (typeof window.ADAM_EX_IMG === 'function') {
        var r = window.ADAM_EX_IMG(ex) || {};
        if (r && r.ok && r.src) return img(r.src);
        return '';
      }
    } catch (e) {}
    var p = (ex && (ex.imgPath || ex.img)) || '';
    if (!p || /\.svg$/i.test(String(p))) return '';
    return img(p);
  }

  /* أيقونات إضافية مش موجودة في adam-v6.js */
  var IC = {
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20.5 20.5"/>',
    spark: '<path d="M12 3.5 13.8 9l5.5 1.8-5.5 1.8L12 18l-1.8-5.4L4.7 10.8 10.2 9z"/>',
    shield: '<path d="M12 3.2 19 6v5.6c0 4.2-2.9 7.8-7 9-4.1-1.2-7-4.8-7-9V6z"/><path d="M9.2 12.2 11.2 14.2 15 9.8"/>',
    trophy: '<path d="M8 4.5h8v4.2a4 4 0 0 1-8 0z"/><path d="M8 6H5.5v1.6A2.9 2.9 0 0 0 8.4 10.5M16 6h2.5v1.6a2.9 2.9 0 0 1-2.9 2.9"/><path d="M12 12.7V16M9 19.5h6"/>',
    gift: '<rect x="4" y="9.5" width="16" height="10.5" rx="2"/><path d="M3.4 9.5h17.2M12 9.5V20"/><path d="M12 9.5C10.6 6.5 9 5 7.6 5.6 6.2 6.2 6.6 8.4 8.4 9.5M12 9.5c1.4-3 3-4.5 4.4-3.9 1.4.6 1 2.8-.8 3.9"/>',
    users: '<circle cx="9" cy="8.2" r="3.2"/><path d="M2.8 19.6c.9-3.4 3.4-5.2 6.2-5.2s5.3 1.8 6.2 5.2"/><path d="M16.2 5.6a3 3 0 0 1 0 5.6M17.6 14.9c2.1.5 3.6 2.1 4.2 4.7"/>',
    chat: '<path d="M4 5.6h16v10.6H9.2L4.6 20v-3.8H4z"/><path d="M8 9.6h8M8 12.8h5"/>',
    store: '<path d="M4 8.4 5.6 4h12.8L20 8.4"/><path d="M4 8.4h16v10.2a1.4 1.4 0 0 1-1.4 1.4H5.4A1.4 1.4 0 0 1 4 18.6z"/><path d="M9.4 12.6a2.6 2.6 0 0 0 5.2 0"/>',
    consult: '<path d="M5 5.5h9.2L19 10.3v8.2H5z"/><path d="M13.6 5.5v4.2a.9.9 0 0 0 .9.9h4.5"/><path d="M8 12.6h6M8 15.6h4"/>',
    activity: '<circle cx="12" cy="15" r="4.2"/><path d="M9.6 11.2 7.2 4.4h2.9l1.9 5.6M14.4 11.2 16.8 4.4h-2.9L12 10"/>',
    classes: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.3"/><path d="M15.6 14c2.4.3 4.4 2.3 4.4 6"/>',
    progress: '<path d="M3.5 17.5 9 12l3.4 3.2L20.5 6"/><path d="M15.4 6h5.1v5.1"/>',
    team: '<circle cx="12" cy="8" r="3.2"/><path d="M5.6 20c.6-3.5 3.2-5.6 6.4-5.6S17.8 16.5 18.4 20"/>',
    injury: '<circle cx="12" cy="12" r="8.4"/><path d="M12 8.4v7.2M8.4 12h7.2"/>',
    medlib: '<path d="M4.4 5.6h6.2V20H4.4zM13.4 5.6h6.2V20h-6.2z"/><path d="M7.4 9.2h.6M16.4 9.2h.6"/>',
    calc: '<rect x="5" y="3.4" width="14" height="17.2" rx="2.2"/><path d="M8 7.6h8M8.6 12h.1M12 12h.1M15.4 12h.1M8.6 16h.1M12 16h.1M15.4 16h.1"/>',
    card: '<rect x="3" y="5.6" width="18" height="12.8" rx="2.2"/><path d="M3 9.8h18M6.4 14.4h4"/>',
    profile: '<circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6"/>',
    food: '<path d="M12 8.2c-2.5-1.6-6.2-.6-6.2 4 0 4.1 2.5 8 4.6 8 .9 0 1.1-.4 1.6-.4s.7.4 1.6.4c2.1 0 4.6-3.9 4.6-8 0-4.6-3.7-5.6-6.2-4z"/><path d="M12 8.2c0-2 1-3.5 3-4.1"/>',
    water: '<path d="M12 3.4c3.3 3.9 5.4 6.4 5.4 9.4a5.4 5.4 0 0 1-10.8 0c0-3 2.1-5.5 5.4-9.4z"/>',
    rehab: '<path d="M4.6 14.4 14.4 4.6a3.4 3.4 0 0 1 4.8 4.8L9.4 19.2a3.4 3.4 0 0 1-4.8-4.8z"/><path d="M9.2 9.2 14.6 14.6"/>',
    physio: '<path d="M9 12V5.6a1.3 1.3 0 0 1 2.6 0V11"/><path d="M11.6 11V4.9a1.3 1.3 0 0 1 2.6 0V11"/><path d="M14.2 11V6.1a1.3 1.3 0 0 1 2.6 0v7.4"/><path d="M16.8 12.6V8.4a1.3 1.3 0 0 1 2.6 0V15c0 3.9-2.4 6.5-6 6.5-2.5 0-4-1-5.4-3l-2.7-4.3c-.5-.8-.2-1.7.5-2.1.7-.4 1.6-.2 2.1.5L9 15"/>',
    calendar: '<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2.6"/><path d="M8 3v4M16 3v4M3.4 10.4h17.2"/>',
    flame: '<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2 1 2 0-3 1-5 2-8z"/>',
    star: '<path d="m12 3.8 2.6 5.4 5.9.8-4.3 4.2 1 5.9L12 17.3l-5.2 2.8 1-5.9L3.5 10l5.9-.8z"/>',
    warn: '<path d="M12 4.4 21 19.6H3z"/><path d="M12 9.8v4.2M12 16.6v.1"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
    play: '<path d="M7 4.6 19 12 7 19.4z"/>',
    chev: '<path d="M14.5 5 7.5 12l7 7"/>',
    chevR: '<path d="M9.5 5 16.5 12l-7 7"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    mail: '<rect x="3.4" y="5.6" width="17.2" height="12.8" rx="2.4"/><path d="m4.4 7 7.6 5.6L19.6 7"/>',
    book: '<path d="M4.4 5.6h6.2V20H4.4zM13.4 5.6h6.2V20h-6.2z"/>',
    compass: '<circle cx="12" cy="12" r="8.4"/><path d="m15.4 8.6-2 5-5 2 2-5z"/>',
    bone: '<path d="M7.4 6.6a2.4 2.4 0 1 1 2.6 3.8l5.6 5.6a2.4 2.4 0 1 1 1.6 2.6 2.4 2.4 0 1 1-3.8-2.6L7.8 10.4A2.4 2.4 0 0 1 7.4 6.6z"/>',
    meals: '<path d="M4 12h16v1a8 8 0 0 1-16 0z"/><path d="M8.6 8.6c0-1.5 1-1.5 1-3.6M12.4 8.6c0-1.5 1-1.5 1-3.6M16 8.6c0-1.5 1-1.5 1-3.6"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    camera: '<rect x="3.4" y="7" width="17.2" height="12.4" rx="2.4"/><path d="M8.6 7l1.2-2.4h4.4L15.4 7"/><circle cx="12" cy="13.2" r="3.4"/>',
    bowl: '<path d="M4 11.6h16a8 8 0 0 1-16 0z"/><path d="M9 8.4c0-1.6 1-1.6 1-3.4M14 8.4c0-1.6 1-1.6 1-3.4"/>',
    check: '<path d="M4.8 12.4 9.6 17.2 19.2 6.8"/>',
    bell: '<path d="M6.6 10.4a5.4 5.4 0 0 1 10.8 0c0 3.4 1.4 5 1.4 5H5.2s1.4-1.6 1.4-5z"/><path d="M10 18.4a2 2 0 0 0 4 0"/>',
    lock: '<rect x="5" y="10.4" width="14" height="9.6" rx="2.2"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4"/>',
    refresh: '<path d="M20.2 12a8.2 8.2 0 1 1-2.5-5.9"/><path d="M20.2 4.2v4.6h-4.6"/>',
    target: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r=".8"/>',
    calendar2: '<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2.6"/><path d="M8 3v4M16 3v4M3.4 10.4h17.2M8 14h2M13 14h3M8 17.4h2M13 17.4h3"/>',
    trend: '<path d="M3.5 17.5 9 12l3.4 3.2L20.5 6"/><path d="M15.4 6h5.1v5.1"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/>',
    dumbbell: '<path d="M3 10.5v3M5.6 8v8M18.4 8v8M21 10.5v3"/><path d="M8.6 6.2v11.6M15.4 6.2v11.6M8.6 12h6.8"/>',
    flag: '<path d="M6 21V4"/><path d="M6 5h11l-2.4 3.8L17 12.6H6"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>',
    stretch: '<circle cx="12" cy="5" r="2"/><path d="M12 7.4v6.2M12 13.6 8 20M12 13.6 16 20M5.6 9.4 12 10.6l6.4-1.2"/>',
    circ: '<path d="M17 4.4 20 7.4l-3 3M20 7.4H9.4a4.2 4.2 0 0 0-4.2 4.2M7 19.6 4 16.6l3-3M4 16.6h10.6a4.2 4.2 0 0 0 4.2-4.2"/>',
    watch: '<rect x="8" y="6.4" width="8" height="11.2" rx="1.6"/><path d="M9 5.4 9.8 2.8h4.4L15 5.4M9 18.6l.8 2.6h4.4l.8-2.6"/><path d="M9.6 12h1.6l1-2 1.4 4 1-2h.4"/>',
  };
  function ic(n, cls) { return '<svg class="v6-ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }

  /* أيقونات الشاشات القديمة اللي في adam-icons.js */
  function oldGlyph(n) {
    var m = { home: 'sun', training: 'dumbbell', nutrition: 'food', rehab: 'rehab', physio: 'physio', store: 'store', consult: 'consult', chat: 'chat', activity: 'activity', classes: 'classes', progress: 'progress', team: 'team', injury: 'injury', medlib: 'medlib', calc: 'calc', card: 'card', profile: 'profile', shield: 'shield', trophy: 'trophy', gift: 'gift', users: 'users', flame: 'flame', star: 'star', target: 'target', mail: 'mail', camera: 'camera', bowl: 'bowl', calendar: 'calendar', calendar2: 'calendar2', check: 'check', play: 'play', book: 'book', compass: 'compass', bone: 'bone', meals: 'meals', music: 'music', water: 'water', food2: 'food' };
    return m[n] || 'spark';
  }

  /* ============================================================
     البيانات: نفس مجموعات Firestore اللي الطبقة القديمة بتقرأ منها
     providerPublic (عامة) · clients · workouts · rehab · squads ·
     friendships · stories · challenges · جسر adam-v6-data.js
     ============================================================ */
  var FB_KEY = 'AIzaSyADGaCEJ5Gw_GjDRl3dlb6Px88RFzL7C0E';
  var FB_PROJECT = 'adam-32e6c';

  function emptyData() {
    return {
      ready: false, name: '', greet: '', avatar: '',
      email: '', emailVerified: null, verifyDaysLeft: 0, trialDaysLeft: null,
      rings: [], summary: { ready: null, food: 0, train: 0 },
      water: { done: 0, total: 0 },
      food: { kcal: 0, target: 0, meals: 0, mealsTarget: 0 },
      workout: { title: '', minutes: 0, setsDone: 0, setsTotal: 0, rest: false },
      rehab: { has: false, title: '', sessions: 0 }, physio: { has: false, title: '' },
      specialists: [], team: [], first4: { day: 0, steps: [] }, eng: null,
      week: [], heat: null, push: null, safety: null, soc: null, chal: null,
      squads: [], friends: [], stories: [], challenges: [], points: 0,
      counts: { exercises: 0, recipes: 0, foods: 0, articles: 0 }
    };
  }

  function dec(v) {
    if (!v || typeof v !== 'object') return null;
    if ('stringValue' in v) return v.stringValue;
    if ('booleanValue' in v) return v.booleanValue;
    if ('integerValue' in v) return Number(v.integerValue);
    if ('doubleValue' in v) return Number(v.doubleValue);
    if ('timestampValue' in v) return v.timestampValue;
    if ('nullValue' in v) return null;
    if ('arrayValue' in v) return (v.arrayValue.values || []).map(dec);
    if ('mapValue' in v) {
      var o = {}, f = v.mapValue.fields || {};
      Object.keys(f).forEach(function (k) { o[k] = dec(f[k]); });
      return o;
    }
    return null;
  }
  function decDoc(d) {
    var o = { id: (d.name || '').split('/').pop() }, f = d.fields || {};
    Object.keys(f).forEach(function (k) { o[k] = dec(f[k]); });
    return o;
  }
  async function restList(path, pageSize) {
    var url = 'https://firestore.googleapis.com/v1/projects/' + FB_PROJECT + '/databases/(default)/documents/' + path +
      '?pageSize=' + (pageSize || 60) + '&key=' + FB_KEY;
    var r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error('rest ' + r.status);
    var j = await r.json();
    return (j.documents || []).map(decDoc);
  }

  /* أسماء عربية للعضلات والأدوات — لا يوجد لاتيني على شاشة عميل */
  var MUSCLE_AR = {
    chest: 'الصدر', 'middle back': 'الظهر الأوسط', 'lower back': 'أسفل الظهر', lats: 'اللاتس',
    traps: 'الترابيس', neck: 'الرقبة', shoulders: 'الكتف', biceps: 'البايسبس', triceps: 'الترايسبس',
    forearms: 'الساعد', abdominals: 'البطن', quadriceps: 'الفخذ الأمامي', hamstrings: 'الفخذ الخلفي',
    glutes: 'الأرداف', calves: 'السمانة', abductors: 'المبعدات', adductors: 'المقربات', other: 'أخرى',
    'Pectoralis major, triceps': 'الصدر والترايسبس', 'Biceps brachii': 'البايسبس', 'Biceps brachii, brachialis': 'البايسبس والعضدية',
    hamstrings2: ''
  };
  var EQ_AR = {
    'body only': 'وزن الجسم', 'body-only': 'وزن الجسم', dumbbell: 'دمبل', barbell: 'بار', cable: 'كابل',
    machine: 'جهاز', bands: 'أستك مقاومة', bench: 'بنش', 'e-z curl bar': 'بار متعرج', kettlebell: 'كيتل بل',
    kettlebells: 'كيتل بل', 'medicine ball': 'كرة طبية', 'exercise ball': 'كرة سويسرية', 'mini band': 'أستك صغير',
    'pull-up bar': 'عقلة', 'pullup bar': 'عقلة', 'pull-up bar ': 'عقلة', plate: 'قرص وزن', 'weight vest': 'سترة أوزان',
    'foam roll': 'رول فوم', box: 'بوكس', step: 'سلم', wall: 'حائط', 'wall ball': 'كرة حائط', bosu: 'بوسو',
    'balance board': 'لوح توازن', 'battle rope': 'حبال', 'jump rope': 'نطة', ladder: 'سلم رشاقة',
    hurdles: 'حواجز', cones: 'أقماع', rings: 'حلقات', sandbag: 'ساند باج', sled: 'زلاجة', 'smith machine': 'سميث',
    landmine: 'لاند ماين', suspension: 'حبال تعليق', treadmill: 'مشاية', bike: 'دراجة', 'assault bike': 'دراجة أسولت',
    rower: 'تجديف', 'ski erg': 'سكي إرج', skierg: 'سكي إرج', discs: 'أقراص', parachute: 'باراشوت', other: 'أخرى'
  };
  function eqAr(id) { return EQ_AR[String(id || '').toLowerCase()] || ''; }

  /* أسماء العضلات بالعربي من خريطة v6 نفسها، ليست ids إنجليزية */
  function muscleAr(id) {
    var k = String(id || '');
    var list = (window.AdamV6 && window.AdamV6.MUSCLES) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === k) return lang() === 'en' ? (list[i].en || k) : (list[i].ar || k);
    }
    if (MUSCLE_AR[k]) return MUSCLE_AR[k];
    /* أي نص إنجليزي طويل من المكتبة مايظهرش على الشاشة */
    return lang() === 'en' ? k : (/[A-Za-z]/.test(k) ? '' : k);
  }

  function specKeys(p) {
    var a = (p.specialties && p.specialties.length) ? p.specialties : [p.specialty || ''];
    return a.filter(Boolean);
  }
  /* نفس فلتر قايمة المدربين: لا توجد سجلات تجربة ولا فريق إداري ولا حساب المنصة */
  function isRealProvider(p) {
    if (window.adamIosHidesProvider && window.adamIosHidesProvider(specKeys(p))) return false;
    var email = String(p.email || p.id || '').toLowerCase();
    var name = String(p.name || '').trim();
    if (!name) return false;
    if (/^support\+/.test(email)) return false;
    if (/@adamxfit\.com$/.test(email)) return false;
    if (email === 'dra3nany@gmail.com') return false;
    if (/\btest\b/i.test(name)) return false;
    if (p.hidden === true) return false;
    if (p.accessOverride && p.accessOverride.blocked) return false;
    if (p.isAdminTeam === true) return false;
    return true;
  }
  function nameKey(n) { return String(n || '').toLowerCase().replace(/[\s.\-_]+/g, ''); }

  async function loadSpecialists() {
    var list = (await restList('providerPublic', 100)).filter(isRealProvider);
    /* شخص واحد = سجل واحد: بنشيل التكرار بنفس الاسم، وبنفضّل اللي عنده صورة */
    var byName = {};
    list.forEach(function (p) {
      var k = nameKey(p.name);
      var rec = { email: p.id, name: p.name, photo: img(p.photo || ''), primary: p.specialty || (specKeys(p)[0] || ''), keys: specKeys(p) };
      var prev = byName[k];
      if (!prev || (!prev.photo && rec.photo)) byName[k] = rec;
    });
    return Object.keys(byName).map(function (k) { return byName[k]; })
      .sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); });
  }

  /* مستند العميل + البرنامج + الفرق + الصحاب + الستوري + المسابقات: محتاجة دخول */
  async function loadCloud() {
    var out = {};
    try {
      var A = await import(FB_APP), F = await import(FB_FS), AU = await import(FB_AUTH);
      var app = A.getApp(), db = F.getFirestore(app);
      var user = AU.getAuth(app).currentUser;
      if (!user) return out;
      var email = String(user.email || '').toLowerCase();
      out.email = email; out.emailVerified = user.emailVerified;
      try { var u = await F.getDoc(F.doc(db, 'clients', email)); if (u.exists()) out.client = u.data(); } catch (e) {}
      try { var w = await F.getDoc(F.doc(db, 'workouts', email)); if (w.exists()) out.workout = w.data(); } catch (e) {}
      try { var r = await F.getDoc(F.doc(db, 'rehab', email)); out.rehab = r.exists() ? r.data() : null; } catch (e) { out.rehab = null; }
      try { var ph = await F.getDoc(F.doc(db, 'physio', email)); out.physio = ph.exists() ? ph.data() : null; } catch (e) { out.physio = null; }
      try {
        var sq = await F.getDocs(F.query(F.collection(db, 'squads'), F.where('members', 'array-contains', email)));
        out.squads = sq.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; });
      } catch (e) { out.squads = []; }
      try {
        var fr = await F.getDocs(F.query(F.collection(db, 'friendships'), F.where('members', 'array-contains', email)));
        out.friends = fr.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; });
      } catch (e) { out.friends = []; }
      try {
        var st = await F.getDocs(F.query(F.collection(db, 'stories'), F.where('allow', 'array-contains', email)));
        var mine = await F.getDocs(F.query(F.collection(db, 'stories'), F.where('owner', '==', email)));
        out.stories = st.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; })
          .concat(mine.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; }));
      } catch (e) { out.stories = []; }
      try {
        var ch = await F.getDocs(F.collection(db, 'challenges'));
        out.challenges = ch.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; });
      } catch (e) { out.challenges = []; }
    } catch (e) { /* لا يوجد SDK أو لا توجد شبكة */ }
    return out;
  }

  /* عدّادات المكتبة من ملفات التطبيق نفسها، مش أرقام مكتوبة */
  async function loadCounts() {
    var c = { exercises: 0, recipes: 0, foods: 0, articles: 0 };
    try {
      var t = await (await fetch(BASE + 'library/exercises-unified.js', { cache: 'no-store' })).text();
      var m = t.match(/UNIFIED_EXERCISES\s*=\s*(\[[\s\S]*?\]);/);
      if (m) c.exercises = (JSON.parse(m[1]) || []).length;
    } catch (e) {}
    try {
      var r = await (await fetch(BASE + 'library/recipe-images.js', { cache: 'no-store' })).text();
      var ids = r.match(/r_[a-z0-9_]+/g) || [], uniq = {};
      ids.forEach(function (i) { uniq[i] = 1; });
      c.recipes = Object.keys(uniq).length;
    } catch (e) {}
    return c;
  }

  function dayIndexToday() { return (new Date().getDay() + 1) % 7; }
  function daySetCount(day) {
    if (!day) return 0;
    var n = 0; (day.exercises || []).forEach(function (e) { n += Number(e.sets) || 0; }); return n;
  }
  function dayMinutes(day) {
    if (!day) return 0;
    var n = 0; (day.exercises || []).forEach(function (e) { n += (Number(e.sets) || 0) * 3; }); return n;
  }

  /* جسر v6 بيرجّع حلقات بمفاتيح (train / food / water) وكارت تمرين من غير عدد مجموعات.
     بنحوّلهم هنا مرة واحدة، فالحلقات وكارت التمرين وكارت الأكل كلهم بيقروا من نفس الأرقام
     اللي جاية من مستندات العميل (workouts / progress / foodlog / nutrition) — لا يوجد رقم مكتوب. */
  function mapBridge(d, b) {
    if (!b || typeof b !== 'object') return d;
    var rg = {};
    (Array.isArray(b.rings) ? b.rings : []).forEach(function (r) { if (r && r.key) rg[r.key] = r; });
    function pct(r) {
      var total = r ? Number(r.total) : 0;
      if (!total) return null;
      return clamp(Math.round((Number(r.done) || 0) / total * 100), 0, 100);
    }
    d.summary = { train: pct(rg.train), food: pct(rg.food), water: pct(rg.water) };
    if (b.water) d.water = { done: Number(b.water.done) || 0, total: Number(b.water.total) || 0 };
    if (rg.food && Number(rg.food.total)) { d.food.meals = Number(rg.food.done) || 0; d.food.mealsTarget = Number(rg.food.total) || 0; }
    if (rg.train && Number(rg.train.total)) { d.workout.setsDone = Number(rg.train.done) || 0; d.workout.setsTotal = Number(rg.train.total) || 0; }
    if (b.workout) {
      d.workout.title = String(b.workout.title || d.workout.title || '');
      d.workout.minutes = Number(b.workout.minutes) || d.workout.minutes;
      d.workout.rest = !!b.workout.rest;
    }
    if (b.food) d.food = Object.assign(d.food, b.food);
    if (b.name) d.name = b.name;
    if (b.greet) d.greet = b.greet;
    if (b.avatar) d.avatar = b.avatar;
    if (b.progress && Array.isArray(b.progress.week)) d.week = b.progress.week;
    return d;
  }

  async function load() {
    var d = emptyData();
    /* 1) جسر v6: الحلقات والمياه والأكل وملخص التقدّم */
    try {
      if (window.AdamV6Data && typeof window.AdamV6Data.load === 'function') {
        var bridge = await window.AdamV6Data.load();
        if (bridge && typeof bridge === 'object') {
          mapBridge(d, bridge);
          d.bridge = bridge; d.ready = true;
        }
      }
    } catch (e) {}

    /* 2) السحابة */
    var c = await loadCloud();
    if (c.client) {
      var cr = c.client;
      d.email = c.email || d.email;
      d.emailVerified = c.emailVerified;
      d.name = d.name || cr.name || '';
      d.avatar = d.avatar || img(cr.photo || '');
      if (cr.trialStartedAt || cr.createdAt) {
        var st = new Date(String(cr.trialStartedAt || cr.createdAt).slice(0, 10) + 'T12:00:00');
        if (!isNaN(st.getTime())) {
          d.trialDaysLeft = clamp(30 - Math.floor((Date.now() - st.getTime()) / 86400000), 0, 30);
          d.first4.day = clamp(Math.floor((Date.now() - st.getTime()) / 86400000) + 1, 0, 7);
        }
      }
      d.points = Number(cr.points || cr.pts || 0);
      d.team = cr.team ? Object.keys(cr.team).map(function (k) { return { key: k, email: cr.team[k] }; }) : [];
      d.health = cr.health || null;
      d.cycle = cr.cycle || null;
    }
    if (c.workout) {
      var wk = c.workout.week || [];
      d.planWeek = wk.map(function (day) { return !(day && day.rest); });
      var today = wk[dayIndexToday()] || null;
      if (today && !today.rest) {
        d.workout.title = today.title || d.workout.title || '';
        d.workout.setsTotal = daySetCount(today);
        d.workout.minutes = dayMinutes(today);
      }
    }
    /* التأهيل: نفس شرط التطبيق القديم rehabHasContent (injury / about / phases) */
    if (c.rehab) {
      var rb = c.rehab, phases = rb.phases || rb.weeks || [];
      d.rehab.has = !!(rb.injury || rb.about || (phases && phases.length));
      d.rehab.title = rb.title || rb.injury || '';
      d.rehab.injury = rb.injury || rb.about || '';
      d.rehab.phases = (phases && phases.length) || 0;
    }
    /* العلاج الطبيعي: نفس شرط physioHasContent (homeEx / sessions / totalSessions / goals / diagnosis) */
    if (c.physio) {
      var po = c.physio;
      var pSess = (po.sessions && po.sessions.length) || Number(po.totalSessions) || 0;
      d.physio.has = !!((po.homeEx && po.homeEx.length) || pSess || po.goals || po.diagnosis);
      d.physio.sessions = pSess;
      d.physio.diagnosis = po.diagnosis || '';
    }
    d.squads = (c.squads || []).map(function (s) {
      return { id: s.id, name: s.name || '', members: (s.members || []).length, today: s.todayTitle || '' };
    });
    d.friends = c.friends || [];
    d.stories = c.stories || [];
    d.challenges = c.challenges || [];

    /* 3) متخصصينك (مجموعة عامة) */
    try { d.specialists = await loadSpecialists(); } catch (e) { d.specialists = []; }
    stampInitials(d.specialists);

    /* 4) ملخص ADAM+ (الجاهزية) */
    try {
      var plus = await import(BASE + 'adam-plus.js');
      if (plus && plus.summary) {
        var sm = await plus.summary();
        if (sm) d.summary.ready = (sm.ready == null ? null : sm.ready);
      }
    } catch (e) {}

    /* 5) المجهود والتغذية من دالة التطبيق القديمة لو موجودة */
    try {
      var e = window.__adamEng && window.__adamEng();
      if (e) {
        /* جسر v6 أدق (بيقرا نفس المستندات) — القديم بيبقى احتياطي بس */
        if (d.summary.train == null) d.summary.train = Math.round((e.train || 0) * 100);
        if (d.summary.food == null) d.summary.food = Math.round((e.food || 0) * 100);
      }
    } catch (e) {}

    d.counts = await loadCounts();
    d.week = buildWeek(d);
    d.verifyDaysLeft = d.emailVerified === false ? 3 : 0;
    d.heat = await loadHeat();
    d.push = pushCompat();
    d.safety = buildSafety(d);
    d.first4.day = d.first4.day || 1;   /* أول يوم في الأسبوع الأول = يوم 1 */
    d.first4.steps = buildFirst4(d);
    d.eng = buildEng(d);
    d.ready = true;
    return d;
  }

  /* مصدر واحد لأرقام الأسبوع: الكروت والشريط والكارت على الرئيسية كلهم بيقروا من هنا */
  function weekStats(d) {
    var w = (d && d.week) || [];
    if (!w.length) w = buildWeek(d);
    var planned = w.filter(function (x) { return x.plan; }).length;
    var done = w.filter(function (x) { return x.done; }).length;
    /* لا توجد «أُنجز 3 من 0»: أي يوم منجز يعتبر مخططًا، فالمنجز لا يسبق المخطط أبدًا */
    if (done > planned) planned = done;
    return { planned: planned, done: done, left: Math.max(0, planned - done) };
  }

  function buildWeek(d) {
    var wl = lang() === 'en' ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
    var base = new Date(); base.setHours(12, 0, 0, 0);
    var todayIdx = dayIndexToday();
    base.setDate(base.getDate() - todayIdx);
    var byDate = {};
    (d.week || []).forEach(function (w) { if (w && w.date) byDate[String(w.date)] = w; });
    var out = [];
    for (var i = 0; i < 7; i++) {
      var dt = new Date(base); dt.setDate(base.getDate() + i);
      var stamp = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
      var rec = byDate[stamp] || null;
      out.push({
        label: wl[dt.getDay()], date: stamp,
        plan: (d.planWeek && typeof d.planWeek[i] === 'boolean') ? (d.planWeek[i] ? 1 : 0)
          : (rec && typeof rec.plan === 'boolean') ? (rec.plan ? 1 : 0)
          : (d.workout && d.workout.setsTotal && !d.workout.rest ? 1 : 0),
        done: !!(rec && Number(rec.vol) > 0),
        today: i === todayIdx, future: i > todayIdx
      });
    }
    return out;
  }

  function buildFirst4(d) {
    var steps = [
      { icon: 'calendar', ar: 'افتح برنامجك', en: 'Open your program' },
      { icon: 'dumbbell', ar: 'سجّل أول تمرين', en: 'Log your first workout' },
      { icon: 'camera', ar: 'أرسل فيديو الأداء الفني إلى مدربك', en: 'Send your coach a technique video' },
      { icon: 'bowl', ar: 'سجّل أكلك أول يوم', en: 'Log your food for a day' },
      { icon: 'dumbbell', ar: 'أكمل تمرينك الثاني', en: 'Finish your second workout' },
      { icon: 'mail', ar: 'تواصل مع فريقك', en: 'Talk to your team' },
      { icon: 'trophy', ar: 'اعرض تقدّمك', en: 'See your progress' }
    ];
    return steps.map(function (s, i) {
      return { icon: s.icon, ar: s.ar, en: s.en, done: (d.first4.day || 0) > i + 1, now: (d.first4.day || 0) === i + 1 };
    });
  }

  function buildEng(d) {
    var weekStars = (d.week || []).filter(function (w) { return w.done; }).length;
    var train = d.summary.train || 0, food = d.summary.food || 0;
    /* السلسلة تُحسب من اليوم إلى الخلف: أيام منجزة متتابعة، واليوم غير المنجز لا يقطع السلسلة */
    var wk = d.week || [], ti = -1, streak = 0;
    wk.forEach(function (x, i) { if (x.today) ti = i; });
    if (ti < 0) ti = wk.length - 1;
    for (var i = ti; i >= 0; i--) {
      if (wk[i].done) streak++;
      else if (!wk[i].today) break;
    }
    return {
      frac: clamp(Math.round((train + food) / 200 * 100), 0, 100), streak: streak, weekStars: weekStars,
      level: 1 + Math.floor(weekStars / 7), xp: weekStars * 10,
      items: [
        { key: 't', ar: 'تمرين', en: 'Training', done: !!train, text: num(train) + '%' },
        { key: 'f', ar: 'أكل', en: 'Food', done: !!food, text: num(food) + '%' },
        { key: 'w', ar: 'مية', en: 'Water', done: !!(d.water.total && d.water.done >= d.water.total), text: num(d.water.done) + ' ' + L('من', 'of') + ' ' + num(d.water.total || 0) + ' ' + L(plural(d.water.total, 'كوب', 'كوبين', 'أكواب', 'كوب'), 'cups') }
      ]
    };
  }

  function buildSafety(d) {
    var items = [];
    if (d.health && d.health.items) items = Object.keys(d.health.items).filter(function (k) { return d.health.items[k]; });
    var hasCycle = !!(d.cycle && d.cycle.active);
    if (!items.length && !hasCycle) return null;
    return { items: items, cycle: hasCycle };
  }

  function pushCompat() {
    try {
      var iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      var standalone = window.navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
      if (!('Notification' in window)) return { reason: 'unsupported' };
      if (iOS && !standalone) return { reason: 'ios_browser' };
      if (Notification.permission === 'denied') return { reason: 'blocked' };
      return null;
    } catch (e) { return null; }
  }

  /* تحذير الحرارة: نفس نداء open-meteo اللي الطبقة القديمة بتستخدمه */
  async function loadHeat() {
    try {
      var lat = 30.79, lon = 31.0;
      var data = null;
      try { var cached = JSON.parse(localStorage.getItem('adam-heat-wx') || 'null'); if (cached) data = cached.data; } catch (e) {}
      if (!data) {
        var r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
          '&daily=apparent_temperature_max&hourly=apparent_temperature&timezone=auto&forecast_days=1', { cache: 'no-store' });
        data = await r.json();
        try { localStorage.setItem('adam-heat-wx', JSON.stringify({ date: new Date().toISOString().slice(0, 10), data: data })); } catch (e) {}
      }
      var feels = Math.round(((data.daily && data.daily.apparent_temperature_max) || [])[0]);
      if (!(feels >= 34)) return null;
      var times = (data.hourly && data.hourly.time) || [], arr = (data.hourly && data.hourly.apparent_temperature) || [];
      var morning = null, evening = null;
      times.forEach(function (t, i) {
        var h = Number(String(t).slice(11, 13));
        if (arr[i] == null) return;
        if (h >= 5 && h <= 11 && arr[i] < 32 && morning === null) morning = h + 1;
        if (h >= 16 && h <= 22 && arr[i] < 32 && evening === null) evening = h;
      });
      return { feels: feels, extreme: feels >= 40, morning: morning, evening: evening };
    } catch (e) { return null; }
  }

  /* ============================================================
     قطع الواجهة المشتركة
     ============================================================ */
  function head(title, sub, back) {
    return '<div class="vh-head"><button type="button" class="vh-back" data-vh-back="' + esc(back || 'home-layer') + '" aria-label="' +
      L('رجوع', 'Back') + '">' + ic('chev') + '</button><div class="vh-ht"><h1>' + esc(title) + '</h1>' +
      (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div></div>';
  }
  function sec(title, tag, goTo, goLabel) {
    return '<div class="vh-sec"><b>' + esc(title) + '</b>' + (tag ? '<span>' + esc(tag) + '</span>' : '') +
      (goTo ? '<button type="button" class="vh-sec-go" data-vh-go="' + esc(goTo) + '">' + esc(goLabel || L('الكل', 'All')) + ic('chev') + '</button>' : '') + '</div>';
  }
  function av(p, size, ring) {
    var name = typeof p === 'string' ? p : (p && p.name) || '';
    var photo = (p && p.photo) || '';
    var cls = 'vh-av ' + (size || 's34') + (ring ? ' ' + ring : '');
    var letter = esc(String(name).trim().charAt(0).toUpperCase() || '·');
    return '<span class="' + cls + '">' + (photo ? '<img src="' + esc(photo) + '" alt="" loading="lazy" onerror="this.parentNode.textContent=\'' + letter + '\'">' : letter) + '</span>';
  }
  function art(kind) {
    var g = '<defs><linearGradient id="vha-' + kind + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d4a3d"/><stop offset="1" stop-color="#0b1a20"/></linearGradient></defs>';
    var base = '<rect x="1" y="1" width="102" height="80" rx="16" fill="url(#vha-' + kind + ')" stroke="rgba(60,232,132,.22)"/>';
    var body = '';
    if (kind === 'empty') body = '<path d="M30 56c0-10 9-18 22-18s22 8 22 18" stroke="#3ce884" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="52" cy="30" r="9" stroke="#3ce884" stroke-width="2.6" fill="none"/><path d="M22 66h60" stroke="rgba(60,232,132,.35)" stroke-width="2.6" stroke-linecap="round"/>';
    if (kind === 'search') body = '<circle cx="46" cy="38" r="14" stroke="#3ce884" stroke-width="2.8" fill="none"/><path d="M57 49 68 60" stroke="#3ce884" stroke-width="2.8" stroke-linecap="round"/><path d="M28 64h48" stroke="rgba(60,232,132,.3)" stroke-width="2.6" stroke-linecap="round"/>';
    if (kind === 'friends') body = '<circle cx="42" cy="36" r="9" stroke="#3ce884" stroke-width="2.6" fill="none"/><circle cx="63" cy="40" r="7" stroke="#4aa8ff" stroke-width="2.4" fill="none"/><path d="M28 62c2-9 8-13 14-13s12 4 14 13" stroke="#3ce884" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M58 60c1-6 5-9 9-9s8 3 9 9" stroke="#4aa8ff" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    if (kind === 'trophy') body = '<path d="M40 26h24v12a12 12 0 0 1-24 0z" stroke="#ffb03a" stroke-width="2.6" fill="none"/><path d="M40 30h-6v4a8 8 0 0 0 6 7M64 30h6v4a8 8 0 0 1-6 7" stroke="#ffb03a" stroke-width="2.4" fill="none"/><path d="M52 50v8M44 64h16" stroke="#ffb03a" stroke-width="2.6" stroke-linecap="round"/>';
    if (kind === 'teams') body = '<circle cx="36" cy="36" r="8" stroke="#4aa8ff" stroke-width="2.5" fill="none"/><circle cx="58" cy="34" r="8" stroke="#3ce884" stroke-width="2.5" fill="none"/><circle cx="74" cy="40" r="6" stroke="#4aa8ff" stroke-width="2.2" fill="none"/><path d="M24 62c2-8 7-12 12-12s10 4 12 12M48 60c2-7 6-10 10-10s9 3 10 10M66 58c1-5 4-7 8-7s7 2 8 7" stroke="rgba(60,232,132,.8)" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    return '<svg class="vh-empty-art" viewBox="0 0 104 82" aria-hidden="true">' + g + base + body + '</svg>';
  }
  function empty(kind, title, text, goTo, goLabel) {
    return '<div class="vh-empty">' + art(kind) + '<b>' + esc(title) + '</b><p>' + esc(text) + '</p>' +
      (goTo ? '<button type="button" class="vh-go" data-vh-go="' + esc(goTo) + '">' + esc(goLabel || L('افتح', 'Open')) + '</button>' : '') + '</div>';
  }
  function personRow(p, sub, right, goTo, tag) {
    return '<button type="button" class="vh-row" ' + (goTo ? 'data-vh-go="' + esc(goTo) + '"' : 'data-vh-old="consult"') + '>' +
      av(p, 's34') + '<span class="vh-rt"><b>' + esc(p && p.name ? p.name : '') + '</b><small>' + esc(sub || '') + '</small></span>' +
      (tag ? '<span class="vh-pill">' + esc(tag) + '</span>' : '') + (right || ic('chevR', 'vh-chev')) + '</button>';
  }
  function ringSvg(p, color) {
    var off = Math.round(264 * (1 - clamp(p, 0, 100) / 100));
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="vh-rt" cx="50" cy="50" r="42"/>' +
      '<circle class="vh-rv" cx="50" cy="50" r="42" stroke="' + color + '" stroke-dasharray="264" stroke-dashoffset="' + off + '"/></svg>';
  }

  /* ============================================================
     قوائم الطبقة القديمة (نفس الأسماء والوظائف)
     ============================================================ */
  var CLIENT_TILES = [
    /* الحصص في أول صف: دي فلوس، لازم تبان من غير ما العميل يدوّر.
       v6 = بيفتح من الراوتر الجديد الأول، ولو غير مسجّل فيه بيرجع للشاشة القديمة. */
    { key: 'classes', ar: 'الحصص', en: 'Classes', icon: 'classes', old: 'ctab-classes', v6: true },
    { key: 'profile', ar: 'بروفايلك', en: 'Your profile', icon: 'profile', old: 'open-client-profile-btn' },
    { key: 'store', ar: 'المتجر', en: 'Store', icon: 'store', old: 'ctab-store' },
    { key: 'consult', ar: 'الاستشارة', en: 'Consult', icon: 'consult', old: 'ctab-consult' },
    { key: 'chat', ar: 'الشات', en: 'Chat', icon: 'chat', old: 'open-chat-btn' },
    { key: 'activity', ar: 'نشاطي', en: 'Activity', icon: 'activity', old: 'ctab-activity' },
    /* مؤقت: مفيش أصل «إصابات» — أقرب صورة عضلات من mu/ لحد ما يبقى فيه أصل مخصص */
    { key: 'injury', ar: 'الإصابات', en: 'Injuries', icon: 'injury', old: 'report-injury-btn', photo: 'assets/v6/mu/m-lowerback.jpg', pos: 'center 30%' },
    /* التأهيل والعلاج الطبيعي: مدخلين مباشرين للتابين، وسط مربعات الصحة */
    /* مؤقت: مفيش أصل «تأهيل» — أقرب صورة عضلات من mu/ */
    { key: 'rehab', ar: 'التأهيل', en: 'Rehab', icon: 'rehab', old: 'ctab-rehab', v6: true, photo: 'assets/v6/mu/m-hamstrings.jpg', pos: 'center 40%' },
    /* مؤقت: مفيش أصل «علاج طبيعي» — أقرب صورة عضلات من mu/ */
    { key: 'physio', ar: 'العلاج الطبيعي', en: 'Physiotherapy', icon: 'physio', old: 'ctab-physio', v6: true, photo: 'assets/v6/mu/m-shoulders.jpg', pos: 'center 18%' },
    { key: 'progress', ar: 'تقدّمي', en: 'Progress', icon: 'progress', old: 'open-progress-btn' },
    { key: 'team', ar: 'فريقي', en: 'My team', icon: 'team', old: 'view-team-btn' },
    { key: 'complaints', ar: 'الشكاوى', en: 'Complaints', icon: 'shield', old: 'open-complaints-btn' },
    { key: 'medlib', ar: 'المكتبة الطبية', en: 'Medical library', icon: 'medlib', old: 'open-medlib-btn' },
    { key: 'calc', ar: 'الحاسبات', en: 'Calculators', icon: 'calc', old: 'open-calc-btn' },
    { key: 'sub', ar: 'الاشتراك', en: 'Subscription', icon: 'card', old: 'open-subscription-btn' }
  ];
  var PLUS_TILES = [
    { key: 'search', ar: 'البحث الشامل', en: 'Search everything', icon: 'search' },
    { key: 'journeys', ar: 'الرحلات', en: 'Journeys', icon: 'compass' },
    { key: 'events', ar: 'الطلعات', en: 'Events', icon: 'flag' },
    { key: 'today', ar: 'سؤال اليوم', en: 'Daily check-in', icon: 'target' },
    { key: 'plan', ar: 'خطتي', en: 'My plan', icon: 'calendar2' },
    { key: 'lib', ar: 'المكتبة', en: 'Library', icon: 'book' },
    { key: 'tpl', ar: 'القوالب', en: 'Templates', icon: 'grid' },
    { key: 'mytrain', ar: 'برنامج التمرين', en: 'My program', icon: 'dumbbell' },
    { key: 'food', ar: 'أكلي', en: 'My food', icon: 'food' },
    { key: 'rehab', ar: 'تأهيلي', en: 'My rehab', icon: 'rehab' },
    { key: 'chal', ar: 'تحديات', en: 'Challenges', icon: 'trophy' },
    { key: 'recipes', ar: 'وصفات', en: 'Recipes', icon: 'meals' },
    { key: 'stretch', ar: 'إطالة', en: 'Stretch', icon: 'stretch' },
    { key: 'circ', ar: 'محطات وجروب', en: 'Circuits & group', icon: 'circ' },
    { key: 'biomech', ar: 'ميكانيكا الحركة', en: 'Movement mechanics', icon: 'bone' },
    { key: 'fast', ar: 'صيام', en: 'Fasting', icon: 'clock' },
    { key: 'nutri', ar: 'برامج تغذية', en: 'Nutrition plans', icon: 'bowl' },
    { key: 'music', ar: 'أغاني', en: 'Music', icon: 'music' },
    { key: 'me', ar: 'ملفي', en: 'My file', icon: 'profile' },
    { key: 'watch', ar: 'الساعة', en: 'Watch', icon: 'watch' },
    { key: 'daysum', ar: 'ملخص يومي', en: 'Daily summary', icon: 'sun' }
  ];
  var SPEC_GROUPS = [
    ['coach', ['coach'], 'المدربون', 'Coaches'],
    ['nutritionist', ['nutritionist'], 'أخصائيو التغذية', 'Nutritionists'],
    ['doctor', ['doctor', 'ortho', 'radiology', 'sports_medicine'], 'الأطباء', 'Doctors'],
    ['physio', ['physio', 'massage'], 'العلاج الطبيعي', 'Physiotherapy'],
    ['rehab', ['rehab'], 'التأهيل', 'Rehabilitation'],
    ['psychologist', ['psychologist'], 'الدعم النفسي', 'Psychologists']
  ].filter(function (g) { return !(window.adamIosHidesSpec && window.adamIosHidesSpec(g[0])); });
  var SPEC_LABEL = {
    coach: 'مدرب', nutritionist: 'أخصائي تغذية', doctor: 'طبيب', rehab: 'تأهيل رياضي', physio: 'علاج طبيعي',
    ortho: 'طبيب عظام', radiology: 'طبيب أشعة', sports_medicine: 'طب رياضي', pharmacist: 'صيدلي',
    massage: 'مساج رياضي', psychologist: 'أخصائي نفسي رياضي'
  };
  /* ريل التخصصات فوق الشبكة: الستة اللي اتطلبت، وأي تخصص آخر يظهر تلقائيًا لو عنده حد */
  var RAIL = [
    ['all', 'الكل', 'All', []],
    ['coach', 'مدربين', 'Coaches', ['coach']],
    ['nutritionist', 'تغذية', 'Nutrition', ['nutritionist']],
    ['physio', 'علاج', 'Physio', ['physio', 'massage']],
    ['doctors', 'أطباء', 'Doctors', ['ortho', 'radiology', 'doctor']],
    ['rehab', 'تأهيل', 'Rehab', ['rehab']],
    ['sports_medicine', 'طب رياضي', 'Sports medicine', ['sports_medicine']],
    ['psychologist', 'دعم نفسي', 'Psychology', ['psychologist']],
    ['pharmacist', 'صيدلة', 'Pharmacy', ['pharmacist']]
  ].filter(function (g) { return !(window.adamIosHidesSpec && window.adamIosHidesSpec(g[0])); });
  var GICON = {
    coach: '<path d="M6 9v6M18 9v6M3 11v2M21 11v2M6 12h12"/>',
    nutritionist: '<path d="M12 7c-3-2-7 0-7 5 0 4 3 8 5 8 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8 0-5-4-7-7-5zM12 7c0-2 1-3 3-4"/>',
    doctor: '<path d="M12 5v14M5 12h14"/>',
    physio: '<circle cx="12" cy="5" r="2"/><path d="M12 8v6M8 11l4 1 4-1M9 21l3-7 3 7"/>',
    rehab: '<path d="M4 20c4-1 6-4 8-8s4-7 8-8M4 20l4-4M9 14l-3-1M14 9l-1-3"/>',
    psychologist: '<path d="M12 4a6 6 0 0 0-4 10.5V18h8v-3.5A6 6 0 0 0 12 4zM10 21h4M12 8v4"/>',
    other: '<circle cx="12" cy="12" r="7"/><path d="M12 9v3l2 2"/>'
  };

  /* ============================================================
     الرئيسية: كل بلوكات الطبقة القديمة بالترتيب اللي كانت بيه
     ============================================================ */
  function ringsBlock(d) {
    var r = d.summary || {}, w = d.water || {};
    var items = [
      ['train', r.train, (r.train === null || r.train === undefined) ? '' : num(r.train) + '%', '#3ce884', 'commit'],
      ['food', r.food, (r.food === null || r.food === undefined) ? '' : num(r.food) + '%', '#3ce884', 'commit'],
      ['water', r.water, (w.total ? num(w.done) + ' ' + L('من', 'of') + ' ' + num(w.total) : ''), '#3ce884', 'commit']
    ];
    var labels = { train: L('التمرين', 'Training'), food: L('التغذية', 'Nutrition'), water: L('المية', 'Water') };
    return '<div class="vh-rings">' + items.map(function (it) {
      return '<button type="button" class="vh-ring' + ((it[1] === null || it[1] === undefined || !it[2]) ? ' is-zero' : '') + '" data-vh-go="' + it[4] + '">' +
        ringSvg(it[1] || 0, it[3]) + (it[2] ? '<span class="vh-rn">' + it[2] + '</span>' : '') +
        '<span class="vh-rl">' + labels[it[0]] + '</span>' +
        (it[2] ? '' : '<span class="vh-rz">' + L('لا بيانات', 'No data') + '</span>') + '</button>';
    }).join('') + '</div>';
  }

  function searchBar() {
    return '<button type="button" class="vh-search" data-vh-go="search">' + ic('search') +
      '<span>' + L('ابحث في كل شيء: تمرين، طعام، مفصل، مقال...', 'Search exercises, food, joints, articles...') + '</span>' +
      '<i class="vh-search-kbd">' + L('بحث', 'Go') + '</i></button>';
  }

  function banners(d) {
    var out = '';
    if (d.trialDaysLeft != null && d.trialDaysLeft > 0) {
      out += '<div class="vh-bn trial"><span class="vh-bn-ic">' + ic('clock') + '</span><div class="vh-bn-b">' +
        '<b>' + L('متبقٍّ ' + num(d.trialDaysLeft) + ' يوم في تجربتك', num(d.trialDaysLeft) + ' days left in your trial') + '</b>' +
        '<p>' + L('كل شيء متاح حتى آخر يوم. يمكنك عرض خطط الاشتراك من هنا.', 'Everything is open until the last day. You can see the plans here.') + '</p>' +
        '<div class="vh-bn-row"><button type="button" class="primary" data-vh-go="trial">' + L('خطط الاشتراك', 'See plans') + '</button></div>' +
        '</div></div>';
    }
    if (d.emailVerified === false && d.verifyDaysLeft > 0) {
      out += '<div class="vh-bn verify"><span class="vh-bn-ic">' + ic('mail') + '</span><div class="vh-bn-b">' +
        '<b>' + L('أكّد إيميلك — متبقٍّ ' + num(d.verifyDaysLeft) + ' أيام', 'Confirm your email — ' + num(d.verifyDaysLeft) + ' days left') + '</b>' +
        '<p>' + L('أرسلنا رسالة إلى ' + (d.email || '') + '. لحد ما تأكّد، الإشعارات والتقارير ممكن تتأجل.',
          'We sent a message to ' + (d.email || '') + '. Until you confirm, notifications and reports may be delayed.') + '</p>' +
        '<div class="vh-bn-row"><button type="button" class="primary" data-vh-go="verify">' + L('أكّدت الإيميل', "I've confirmed") + '</button>' +
        '<button type="button" data-vh-go="verify">' + L('إعادة إرسال', 'Resend') + '</button></div></div></div>';
    }
    if (d.safety) {
      out += '<div class="vh-bn safety"><span class="vh-bn-ic">' + ic('shield') + '</span><div class="vh-bn-b">' +
        '<b>' + (d.safety.items.length ? L('حالتك الصحية: ', 'Your health: ') + esc(d.safety.items.join(' · ')) : L('متابعة الدورة', 'Cycle tracking')) + '</b>' +
        '<p>' + L('يُضبط برنامجك على هذه الحالة. اعرف علامات التوقّف قبل التمرين.', 'Your program is adjusted for this. Know the stop signs before training.') + '</p>' +
        '<div class="vh-bn-row"><button type="button" data-vh-go="safety">' + L('اعرف علامات التوقّف', 'Know the stop signs') + '</button></div></div></div>';
    }
    if (d.push) {
      var txt = {
        ios_browser: L('لتصل الإشعارات على الآيفون، يجب فتح ADAM من الشاشة الرئيسية (إضافة إلى الشاشة الرئيسية).', 'To receive notifications on iPhone, ADAM must be opened from the Home Screen (Add to Home Screen).'),
        blocked: L('الإشعارات مقفولة في هذا المتصفح. يمكن تشغيلها من إعدادات المتصفح.', 'Notifications are blocked in this browser. They can be enabled in browser settings.'),
        unsupported: L('هذا المتصفح لا يستقبل إشعارات. افتح ADAM من متصفح أحدث.', 'This browser does not receive notifications. Open ADAM in a newer browser.')
      }[d.push.reason] || L('هذا الجهاز لن يستقبل إشعارات.', 'This device will not receive notifications.');
      out += '<div class="vh-bn push"><span class="vh-bn-ic">' + ic('bell') + '</span><div class="vh-bn-b">' +
        '<b>' + L('الإشعارات على هذا الجهاز', 'Notifications on this device') + '</b><p>' + esc(txt) + '</p>' +
        '<div class="vh-bn-row"><button type="button" class="primary" data-vh-go="notif-compat">' + L('شغّلها', 'Enable it') + '</button>' +
        '<button type="button" data-vh-snooze="1">' + L('ليس الآن', 'Not now') + '</button></div></div></div>';
    }
    return out;
  }

  function heatBlock(d) {
    if (!d.heat) return '';
    var tips = [L('قلّل الشدة 20% والراحة أطول', 'Cut intensity 20% and rest longer'), L('اشرب مية قبل وبعد كل مجموعة', 'Drink water before and after every set')];
    if (d.heat.morning) tips.push(L('أحسن وقت: ' + num(d.heat.morning) + ' الصبح', 'Best time: ' + num(d.heat.morning) + ' AM'));
    if (d.heat.evening) tips.push(L('أو بعد ' + num(d.heat.evening > 12 ? d.heat.evening - 12 : d.heat.evening) + ' بالليل', 'or after ' + num(d.heat.evening > 12 ? d.heat.evening - 12 : d.heat.evening) + ' PM'));
    if (d.heat.extreme) tips.push(L('الحرارة شديدة — تدرّب في الداخل اليوم', 'Extreme heat — train indoors today'));
    tips.push(L('أي دوخة أو صداع: وقّف على طول', 'Any dizziness or headache: stop right away'));
    return '<div class="vh-bn heat' + (d.heat.extreme ? ' extreme' : '') + '"><span class="vh-bn-ic">' + ic('sun') + '</span><div class="vh-bn-b">' +
      '<b>' + (d.heat.extreme ? L('حرّ شديد اليوم: ' + num(d.heat.feels) + '°', 'Extreme heat today: ' + num(d.heat.feels) + '°')
        : L('الجو حار اليوم: ' + num(d.heat.feels) + '°', 'Hot today: ' + num(d.heat.feels) + '°')) + '</b>' +
      '<ul>' + tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div></div>';
  }

  function first4Block(d) {
    var day = Math.max(1, d.first4.day || 1), steps = d.first4.steps || [];
    if (!steps.length) return '';
    var cur = steps[day - 1] || steps[0];
    var done = cur.done;
    return '<div class="vh-f4">' +
      '<div class="vh-f4-h"><span class="vh-f4-ic">' + ic(cur.icon) + '</span><div class="vh-f4-t">' +
      '<small>' + L('أول خطواتك · يوم ' + num(day), 'Your first steps · day ' + num(day)) + '</small>' +
      '<b>' + L(cur.ar, cur.en) + '</b></div>' +
      '<button type="button" class="vh-sec-go" data-vh-go="first4">' + ic('chev') + '</button></div>' +
      '<div class="vh-dots">' + steps.map(function (s) {
        return '<i class="' + (s.done ? 'done' : '') + (s.now ? ' now' : '') + '"></i>';
      }).join('') + '</div>' +
      '<p>' + (done ? L('أتممت هذه الخطوة. غدًا خطوة جديدة.', 'Step done. A new one tomorrow.') : L('خطوة صغيرة كل يوم أول أسبوع — دقيقتين وتخلص.', 'One small step a day for your first week — two minutes.')) + '</p>' +
      (done ? '' : '<button type="button" class="vh-go" data-vh-go="first4">' + L('يلا نعملها', "Let's do it") + ic('chev') + '</button>') + '</div>';
  }

  function engBlock(d) {
    var e = d.eng; if (!e) return '';
    var off = Math.round(264 * (1 - clamp(e.frac, 0, 100) / 100));
    return '<button type="button" class="vh-eng" data-vh-go="commit">' +
      '<span class="vh-eng-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="vh-ea" cx="50" cy="50" r="42"/>' +
      '<circle class="vh-ev" cx="50" cy="50" r="42" stroke-dasharray="264" stroke-dashoffset="' + off + '"/></svg>' +
      '<b>' + num(e.frac) + '%</b></span>' +
      '<span class="vh-eng-side">' +
      (e.streak
        ? '<span class="vh-eng-streak">' + ic('flame') + num(e.streak) + '<em>' + L(plural(e.streak, 'أيام متتالية', 'يومين متتابعين', 'أيام متتابعة', 'أيام متتالية'), 'day streak') + '</em></span>'
        : '<span class="vh-eng-streak off">' + ic('flame') + '<em>' + L('ابدأ سلسلتك اليوم', 'Start your streak today') + '</em></span>') +
      (e.weekStars
        ? '<span class="vh-eng-week">' + ic('star') + L(num(e.weekStars) + ' نجوم هذا الأسبوع', num(e.weekStars) + ' stars this week') + '</span>'
        : '<span class="vh-eng-week">' + ic('star') + L('لا توجد نجوم هذا الأسبوع بعد', 'No stars this week yet') + '</span>') +
      '<span class="vh-lvl"><span class="vh-lvl-bar"><i style="width:' + clamp((e.xp % 100), 3, 100) + '%"></i></span>' +
      '<small>' + L('المستوى ' + num(e.level), 'Level ' + num(e.level)) + '</small></span></span></button>';
  }

  function weekBlock(d) {
    var w = d.week || []; if (!w.length) return '';
    var st = weekStats(d), planned = st.planned, done = st.done;
    var note = planned ? L('أنجزت ' + num(done) + ' من ' + num(planned) + ' أيام في برنامجك', 'You finished ' + num(done) + ' of ' + num(planned) + ' planned days')
      : L('لا توجد أيام مخططة هذا الأسبوع', 'No planned days this week');
    return '<div class="vh-week"><div class="vh-week-h"><b>' + L('أسبوعك', 'Your week') + '</b>' +
      '<span>' + (planned ? L(num(planned) + ' أيام مخططة', num(planned) + ' planned days') : L('لا توجد أيام مخططة', 'No planned days')) + '</span></div>' +
      '<div class="vh-wdots">' + w.map(function (x) {
        var cls = 'vh-wd' + (x.done ? ' on' : '') + (x.today ? ' today' : '') + (!x.plan ? ' off' : '') + (x.plan && !x.done && x.future === false && !x.today ? ' missed' : '');
        return '<div class="' + cls + '"><span class="vh-wm">' + (x.done ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">' + IC.check + '</svg>' : '') + '</span><small>' + x.label + '</small></div>';
      }).join('') + '</div><p class="' + (planned && done >= planned ? 'all-done' : '') + '">' + esc(note) + '</p></div>';
  }

  function socBlock(d) {
    var stories = d.stories || [];
    var friends = (d.friends || []).filter(function (f) { return f.status === 'accepted'; });
    var pending = (d.friends || []).filter(function (f) { return f.status === 'pending'; }).length;
    var mine = stories.filter(function (s) { return s.owner && d.email && s.owner === d.email; });
    var others = {};
    stories.forEach(function (s) { if (s.owner && s.owner !== d.email && !others[s.owner]) others[s.owner] = s; });
    var items = '<button type="button" class="vh-soc-i" data-vh-go="friends">' +
      '<span style="position:relative">' + av({ name: d.name || '?', photo: d.avatar }, 's56', 'ring' + (mine.length ? '' : ' seen')) +
      (mine.length ? '' : '<i class="vh-plus2">+</i>') + '</span><small>' + L('قصتك', 'Your story') + '</small></button>';
    Object.keys(others).slice(0, 8).forEach(function (k) {
      var s = others[k];
      items += '<button type="button" class="vh-soc-i" data-vh-go="friends"><span style="position:relative">' +
        av({ name: s.name || k, photo: img(s.photo || '') }, 's56', 'ring') + '</span><small>' + esc(first(s.name || k)) + '</small></button>';
    });
    if (friends.length || pending) {
      items += '<button type="button" class="vh-soc-i" data-vh-go="friends"><span style="position:relative">' +
        '<span class="vh-av s56" style="background:rgba(255,255,255,.06)">' + ic('users') + '</span>' +
        (pending ? '<i class="vh-dot2">' + num(pending) + '</i>' : '') + '</span><small>' + L(num(friends.length) + ' صاحب', num(friends.length) + ' friends') + '</small></button>';
    }
    return '<div class="vh-soc">' + items + '</div>';
  }

  function chalBlock(d) {
    var live = (d.challenges || []).filter(function (c) {
      var end = c.end || c.endsAt || '';
      return !end || String(end) >= new Date().toISOString().slice(0, 10);
    });
    var joined = live.filter(function (c) { return (c.joined || []).indexOf(d.email) !== -1; }).length;
    var notJoined = live.length - joined;
    return '<div class="vh-chal">' +
      '<button type="button" data-vh-go="competitions"><span class="vh-chal-ic">' + ic('trophy') + '</span>' +
      '<span>' + (live.length ? L(num(live.length) + ' مسابقة جارية', num(live.length) + ' live challenges') : L('المسابقات', 'Challenges')) + '</span>' +
      (notJoined ? '<i class="vh-badge">' + num(notJoined) + '</i>' : '') + '</button>' +
      '<button type="button" class="pts" data-vh-go="competitions"><span class="vh-chal-ic">' + ic('gift') + '</span>' +
      '<span>' + (d.points ? L(num(d.points) + ' نقطة', num(d.points) + ' points') : L('لا نقاط بعد', 'No points yet')) + '</span></button></div>';
  }

  function squadBlock(d) {
    if (!(d.squads || []).length) return '';
    return '<div class="vh-squad">' + d.squads.map(function (s) {
      return '<button type="button" data-vh-old="teams"><span class="vh-sq-ic">' + ic('users') + '</span>' +
        '<span class="vh-sq-t"><small>' + L('فريق ' + esc(s.name), esc(s.name) + ' team') + '</small>' +
        '<b>' + (s.today ? L('اليوم: ' + esc(s.today), 'Today: ' + esc(s.today)) : L('لا يوجد تمرين مجدول اليوم', 'No workout scheduled today')) + '</b></span>' +
        ic('chevR', 'vh-chev') + '</button>';
    }).join('') + '</div>';
  }

  function cardsBlock(d) {
    var w = d.workout || {}, f = d.food || {}, wt = d.water || {};
    var out = '<div class="vh-cards">';
    /* تمرين اليوم */
    out += '<button type="button" class="vh-card" data-vh-old="training"><span class="vh-ci">' + ic('dumbbell') + '</span>' +
      '<span class="vh-ct">' + L('تمرين اليوم', "Today's workout") + '</span>' +
      (w.setsTotal
        ? '<span class="vh-cv">' + num(w.setsDone || 0) + ' <em>' + L('من', 'of') + ' ' + num(w.setsTotal) + ' ' + L(plural(w.setsTotal, 'مجموعة', 'مجموعتين', 'مجموعات', 'مجموعة'), 'sets') + '</em></span>' +
          (w.minutes ? '<span class="vh-cs">' + L(num(w.minutes) + ' دقيقة', num(w.minutes) + ' min') + '</span>' : '') +
          '<span class="vh-cbar"><i style="width:' + pctOf(w.setsDone || 0, w.setsTotal) + '%"></i></span>'
        : '<span class="vh-cv vh-cv-rest">' + L('لا يوجد تمرين مجدول اليوم', 'No workout scheduled today') + '</span>') + '</button>';
    /* الأكل: سعرات لو المستند فيه هدف سعرات، وإلا وجبات مسجّلة من جسر v6 */
    var fv = '', fp = null;
    if (f.target) { fv = num(Math.round(f.kcal || 0)) + ' <em>' + L('من', 'of') + ' ' + num(f.target) + ' ' + L('سعرة', 'kcal') + '</em>'; fp = pctOf(f.kcal || 0, f.target); }
    else if (f.mealsTarget) { fv = num(f.meals || 0) + ' <em>' + L('من', 'of') + ' ' + num(f.mealsTarget) + ' ' + L(plural(f.mealsTarget, 'وجبة', 'وجبتين', 'وجبات', 'وجبة'), 'meals') + '</em>'; fp = pctOf(f.meals || 0, f.mealsTarget); }
    else { fv = '<span class="vh-cv-rest">' + L('لا يوجد سجل طعام اليوم', 'No food logged today') + '</span>'; }
    out += '<button type="button" class="vh-card nut" data-vh-old="nutrition"><span class="vh-ci">' + ic('food') + '</span>' +
      '<span class="vh-ct">' + L('أكلك اليوم', 'Your food today') + '</span>' +
      '<span class="vh-cv">' + fv + '</span>' +
      (fp === null ? '' : '<span class="vh-cbar"><i style="width:' + fp + '%"></i></span>') + '</button>';
    /* المياه + زرار كوب */
    if (wt.total) {
      out += '<button type="button" class="vh-card wat" data-vh-old="nutrition"><span class="vh-ci">' + ic('water') + '</span>' +
        '<span class="vh-ct">' + L('مياه اليوم', 'Water today') + '</span>' +
        '<span class="vh-cv">' + num(wt.done) + ' <em>' + L('من', 'of') + ' ' + num(wt.total) + ' ' + L(plural(wt.total, 'كوب', 'كوبين', 'أكواب', 'كوب'), 'cups') + '</em></span>' +
        '<span class="vh-cbar"><i style="width:' + pctOf(wt.done, wt.total) + '%"></i></span>' +
        (wt.done < wt.total ? '<i class="vh-plus" role="button" tabindex="0" data-vh-water="1" aria-label="' + L('زود كوب', 'Add a cup') + '">+1</i>' : '') + '</button>';
    }
    /* التأهيل */
    if (d.rehab && d.rehab.has) {
      out += '<button type="button" class="vh-card reh" data-vh-old="rehab"><span class="vh-ci">' + ic('rehab') + '</span>' +
        '<span class="vh-ct">' + L('برنامج التأهيل', 'Rehab program') + '</span>' +
        '<span class="vh-cv">' + (d.rehab.phases ? num(d.rehab.phases) + ' <em>' + L(plural(d.rehab.phases, 'مرحلة', 'مرحلتين', 'مراحل', 'مرحلة'), 'phases') + '</em>' : L('افتح التأهيل', 'Open rehab')) + '</span>' +
        (d.rehab.injury ? '<span class="vh-cs">' + esc(d.rehab.injury) + '</span>' : '') + '</button>';
    }
    /* العلاج الطبيعي */
    if (d.physio && d.physio.has) {
      out += '<button type="button" class="vh-card phy" data-vh-old="physio"><span class="vh-ci">' + ic('physio') + '</span>' +
        '<span class="vh-ct">' + L('العلاج الطبيعي', 'Physiotherapy') + '</span>' +
        '<span class="vh-cv">' + (d.physio.sessions ? num(d.physio.sessions) + ' <em>' + L(plural(d.physio.sessions, 'جلسة', 'جلستين', 'جلسات', 'جلسة'), 'sessions') + '</em>' : L('افتح برنامجك', 'Open your plan')) + '</span>' +
        (d.physio.diagnosis ? '<span class="vh-cs">' + esc(d.physio.diagnosis) + '</span>' : '') + '</button>';
    }
    /* عدد فردي من الكروت: الأخير بياخد السطر كله بدل ما يفضل فراغ جنبه */
    var parts = out.split('<button type="button" class="vh-card');
    if (parts.length > 1 && (parts.length - 1) % 2 === 1) {
      var lastCard = parts.pop().replace(/^ /, ' wide ');
      parts.push(lastCard);
      out = parts.join('<button type="button" class="vh-card');
    }
    return out + '</div>';
  }

  /* صورة حقيقية للتايل: صورة الحساب · صورة متخصص · أو photo في التعريف. مفيش أصل = أيقونة SVG زي ما هي. */
  /* صورة التايل: اتفاقية المسار أولًا — assets/tiles/client-<key>.jpg لمربعات العميل
     و assets/tiles/plus-<key>.jpg لمربعات ADAM+. لو الملف مش موجود، بنجرّب t.photo (صورة مؤقتة)،
     ولو دي كمان فشلت بنرجع للأيقونة زي ما كانت — لا مربع مكسور ولا فراغ. */
  function tilePhoto(t, d, kind) {
    d = d || {};
    if (t.key === 'profile') return { src: d.avatar ? img(d.avatar) : '', alt: '' };
    if (t.key === 'team') {
      var sp = (d.specialists || [])[0];
      return { src: sp && sp.photo ? img(sp.photo) : '', alt: '' };
    }
    /* مجلد assets/tiles مش موجود على السيرفر خالص — مفيش داعي نطلب ملفات 404.
       بنستخدم صورة التعريف الحقيقية لو موجودة (إصابات/تأهيل/علاج طبيعي)،
       وإلا بيرجع لأيقونة التايل زي ما هي. */
    return {
      src: t.photo ? img(t.photo) : '',
      alt: ''
    };
  }
  /* فشل تحميل صورة التايل: جرّب البديل، وإلا ارجع لأيقونة التايل */
  window.__vhTileImgErr = function (el) {
    try {
      var alt = el.getAttribute('data-alt');
      if (alt) { el.setAttribute('data-alt', ''); el.src = alt; return; }
      var box = el.parentNode;
      if (box && box.removeChild) box.removeChild(el);
      if (box && box.classList) {
        box.classList.remove('has-ph');
        var sh = box.querySelector('.vh-tshade');
        if (sh && sh.parentNode) sh.parentNode.removeChild(sh);
      }
    } catch (e) {}
  };
  function tileGrid(list, kind, d) {
    return list.map(function (t) {
      var ph = tilePhoto(t, d, kind);
      var label = esc(lang() === 'en' ? t.en : t.ar);
      if (ph && ph.src) {
        return '<button type="button" class="vh-tile has-ph" data-vh-tile="' + esc(t.key) + '" data-vh-kind="' + kind + '">' +
          '<img class="vh-timg" src="' + esc(ph.src) + '"' + (ph.alt ? ' data-alt="' + esc(ph.alt) + '"' : '') +
          ' alt="" loading="lazy" onerror="__vhTileImgErr(this)" style="object-position:' + esc(t.pos || 'center 42%') + '">' +
          '<i class="vh-tshade" aria-hidden="true"></i>' +
          '<span class="vh-ti">' + ic(t.icon || oldGlyph(t.key)) + '</span>' +
          '<span>' + label + '</span>' +
          (t.badge ? '<i class="vh-badge">' + esc(t.badge) + '</i>' : '') + '</button>';
      }
      return '<button type="button" class="vh-tile" data-vh-tile="' + esc(t.key) + '" data-vh-kind="' + kind + '">' +
        ic(t.icon || oldGlyph(t.key)) + '<span>' + label + '</span>' +
        (t.badge ? '<i class="vh-badge">' + esc(t.badge) + '</i>' : '') + '</button>';
    }).join('');
  }

  function tilesBlock(d) {
    var out = '<div class="vh-tiles">' + tileGrid(CLIENT_TILES, 'client', d) + '</div>';
    out += sec(L('أدوات ADAM+', 'ADAM+ tools'), num(PLUS_TILES.length) + ' ' + L('أداة', 'tools'), 'tiles', L('الكل', 'All'));
    out += '<div class="vh-tiles">' + tileGrid(PLUS_TILES.slice(0, 6), 'plus', d) + '</div>';
    out += '<button type="button" class="vh-more" data-vh-go="tiles">' + L('باقي الأدوات (' + num(PLUS_TILES.length - 6) + ')', 'Remaining tools (' + num(PLUS_TILES.length - 6) + ')') + ic('down') + '</button>';
    return out;
  }

  function anatBlock() {
    return '<button type="button" class="vh-anat" data-vh-go="anatomy">' + anatArt() +
      '<span class="vh-at"><b>' + L('اكتشف جسمك', 'Explore your body') + '<span class="vh-chip">3D</span></b>' +
      '<p>' + L('العضلات والعظام والأربطة — اضغط على أي عضلة تشوف أصلها ومدخلها وتمارينها.', 'Muscles, bones and ligaments — tap any muscle for its origin, insertion and exercises.') + '</p>' +
      '<em>' + L('افتح التشريح ←', 'Open anatomy →') + '</em></span></button>' +
      '<button type="button" class="vh-anat" data-vh-go="biomech">' + ic('bone', 'vh-anat-ic') +
      '<span class="vh-at"><b>' + L('البيوميكانيك ببساطة', 'Biomechanics made simple') + '</b>' +
      '<p>' + L('لماذا يصعب التمرين، والأداء الفني الصحيح، والأخطاء التي تسبب الألم.', 'Why exercises get hard, good technique, and the mistakes that hurt.') + '</p>' +
      '<em>' + L('افتح المكتبة ←', 'Open the library →') + '</em></span></button>' +
      '<button type="button" class="vh-anat mech" data-vh-go="mechanics">' + ic('target', 'vh-anat-ic') +
      '<span class="vh-at"><b>' + L('ميكانيكا الحركة', 'Movement mechanics') + '</b>' +
      '<p>' + L('المفاصل والعضلات وميكانيكا كل تمرين والجري والإصابات.', 'Joints, muscles and the mechanics of every exercise, running and injuries.') + '</p>' +
      '<em>' + L('افتح الميكانيكا ←', 'Open mechanics →') + '</em></span></button>';
  }

  function anatArt() {
    return '<svg class="vh-anat-art" viewBox="0 0 100 190" aria-hidden="true">' +
      '<defs><linearGradient id="vh-an" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d3843"/><stop offset="1" stop-color="#12191f"/></linearGradient></defs>' +
      '<g fill="url(#vh-an)" stroke="#3a4753" stroke-width=".9"><ellipse cx="50" cy="14" rx="8.5" ry="10.5"/><path d="M45 23h10v8H45z"/>' +
      '<path d="M30 32c6-3 14-2 20-1 6-1 14-2 20 1 3 9 2 21-1 33-2 8-3 16-5 24H36c-2-8-3-16-5-24-3-12-4-24-1-33z"/>' +
      '<path d="M36 89h28c2 8 1 14-2 18H38c-3-4-4-10-2-18z"/>' +
      '<path d="M29 34C23 35 20 41 19 51c-1 8-1 14 0 20l7 0c1-8 2-20 5-32zM19 72c-2 11-4 21-5 30l7 1c2-10 4-20 5-31z"/>' +
      '<path d="M37 108c-3 14-3 28-1 40h11c1-12 2-26 2-40zM36 150c-2 12-1 24 1 36h8c2-12 3-24 2-36z"/></g>' +
      '<path d="M32 36c6-2 14-2 18 2v10c-6 3-13 1-16-4z" fill="#3ef0b0" opacity=".8"/>' +
      '<ellipse cx="27" cy="38" rx="5" ry="6" fill="#ffab5c" opacity=".8"/>' +
      '<path d="M38 112c-2 11-2 21 0 30h7c1-9 1-19 1-30z" fill="#3ef0b0" opacity=".75"/></svg>';
  }

  function specBlock(d) {
    var list = d.specialists || [];
    if (!list.length) return empty('empty', L('لا يوجد متخصصون بعد', 'No specialists yet'), L('أول ما ينضاف متخصص لفريقك هيظهر هنا بصورته وتخصصه.', 'Once a specialist joins your team they show here with their photo.'), 'specialists', L('اعرض التخصصات', 'See specialties'));
    var used = {}, cols = '';
    SPEC_GROUPS.forEach(function (g) {
      var sub = list.filter(function (p) { return g[1].indexOf(p.primary) !== -1; });
      sub.forEach(function (p) { used[p.email] = 1; });
      if (!sub.length) return;
      cols += specCol(g, sub);
    });
    var rest = list.filter(function (p) { return !used[p.email]; });
    if (rest.length) cols += specCol(['other', [], 'متخصصون آخرون', 'Other specialists'], rest);
    return '<div class="vh-spec-strip">' + cols + '</div>';
  }
  function specCol(g, list) {
    var p = list[0];
    var label = lang() === 'en' ? g[3] : g[2];
    return '<button type="button" class="vh-spec-col" data-vh-go="specialists">' +
      '<span class="vh-win">' + av(p, 's46', 'ring') +
      '<i class="vh-gi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (GICON[g[0]] || GICON.other) + '</svg></i></span>' +
      '<b>' + esc(first(p.name)) + '</b><small>' + esc(label) + '</small></button>';
  }

  function appbar(d, active) {
    var items = [
      { id: 'home', ar: 'الرئيسية', en: 'Home', icon: 'sun', old: 'home' },
      { id: 'training', ar: 'تمرين', en: 'Train', icon: 'dumbbell', old: 'training' },
      { id: 'nutrition', ar: 'تغذية', en: 'Food', icon: 'food', old: 'nutrition' },
      { id: 'rehab', ar: 'تأهيل', en: 'Rehab', icon: 'rehab', old: 'rehab' },
      { id: 'physio', ar: 'علاج طبيعي', en: 'Physio', icon: 'physio', old: 'physio' }
    ];
    return '<nav class="vh-bar">' + items.map(function (it) {
      return '<button type="button" class="' + (active === it.id ? 'on' : '') + '" data-vh-old="' + it.old + '">' + ic(it.icon) +
        '<span>' + L(it.ar, it.en) + '</span></button>';
    }).join('') + '</nav>';
  }

  /* ============================================================
     شاشة الرئيسية القديمة كاملة
     ============================================================ */
  function screenHomeLayer(ctx) {
    var d = ctx.data || {};
    var hello = '<div class="v6-hello">' +
      '<button type="button" class="v6-avatar" data-vh-go="profile" aria-label="' + L('حسابي', 'My account') + '">' +
      (d.avatar ? '<img src="' + esc(d.avatar) + '" alt="">'
        : (d.name ? '<span class="vh-avf">' + esc(initialsOf(d.name).charAt(0)) + '</span>'
            : '<span class="vh-avf">' + ic('profile') + '</span>')) + '</button>' +
      '<div class="v6-hi"><small>' + L(d.greet || 'صباح الخير', d.greet || 'Good morning') + '</small><h1>' +
      L('يلا نبدأ يومك يا ' + (first(d.name) || 'بطل'), "Let's start your day, " + (first(d.name) || 'champ')) + '</h1></div></div>';
    return hello + banners(d) + searchBar() + ringsBlock(d) +
      squadBlock(d) + first4Block(d) + engBlock(d) + (d.email ? socBlock(d) : '') + chalBlock(d) + heatBlock(d) + weekBlock(d) +
      cardsBlock(d) +
      sec(L('مربعاتك', 'Your tiles'), num(CLIENT_TILES.length) + ' ' + L('مربع', 'tiles')) +
      tilesBlock(d) +
      sec(L('جسمك', 'Your body'), '3D') + anatBlock() + mechCards() +
      sec(L('متخصصينك', 'Your specialists'), num((d.specialists || []).length) + ' ' + L('متخصص', 'specialists'), 'specialists', L('الكل', 'All')) +
      specBlock(d) +
      '<div class="vh-links">' +
      '<button type="button" class="vh-link" data-vh-go="course">' + ic('compass') + L('جولة سريعة في البرنامج', 'Quick tour of the app') + '</button>' +
      '<a class="vh-link" href="https://forms.gle/WBHT9jmdH14nnj756" target="_blank" rel="noopener">' + ic('mail') + L('أرسل لنا ملاحظاتك', 'Send us feedback') + '</a>' +
      '</div>';
  }

  /* ============================================================
     الشاشات
     ============================================================ */
  /* سطر «نبحث في إيه»: أعداد حقيقية من ملفات المكتبة نفسها، ولا يظهر إذا لم تصل الأعداد بعد */
  function searchScope(d) {
    var c = (d && d.counts) || {}, bits = [];
    if (c.exercises) bits.push(num(c.exercises) + ' ' + L('تمرين', 'exercises'));
    if (c.recipes) bits.push(num(c.recipes) + ' ' + L('وصفة', 'recipes'));
    if (c.foods) bits.push(num(c.foods) + ' ' + L('أكلة', 'foods'));
    if (c.articles) bits.push(num(c.articles) + ' ' + L('مقال', 'articles'));
    if (!bits.length) return '';
    return '<p class="vh-note vh-scope">' + L('نبحث في ', 'Searches ') + bits.join(' · ') + '</p>';
  }

  function screenSearch(ctx) {
    var d = ctx.data || {};
    var chips = [
      ['all', L('الكل', 'All')], ['ex', L('تمارين', 'Exercises')], ['food', L('أكل', 'Food')],
      ['muscle', L('مفاصل وعضلات', 'Joints & muscles')], ['art', L('مقالات', 'Articles')]
    ];
    return head(L('بحث شامل', 'Global search'), L('تمرين · أكلة · مفصل · مقال', 'Exercise · food · joint · article')) +
      '<div class="vh-field vh-fsearch">' + ic('search') + '<input id="vh-q" type="search" autocomplete="off" placeholder="' +
      L('اكتب شيئًا… مثلًا: بنش، فراخ، ركبة', 'Type anything… e.g. bench, chicken, knee') + '">' +
      '<button type="button" class="vh-qf" id="vh-qf" aria-expanded="false"><span id="vh-qf-l">' + L('الكل', 'All') + '</span>' + ic('chevD') + '</button></div>' +
      '<div class="vh-qmenu" id="vh-qmenu" hidden>' + chips.map(function (c) {
        return '<button type="button" class="vh-chip2' + (c[0] === 'all' ? ' on' : '') + '" data-vh-chip="' + c[0] + '">' + c[1] + '</button>';
      }).join('') + '</div>' +
      searchScope(d) +
      '<div id="vh-results">' + empty('search', L('ابدأ تكتب', 'Start typing'), L('نبحث في مكتبة التمارين والطعام والمقالات في الوقت نفسه.', 'We search exercises, food and articles as you type.')) + '</div>';
  }

  function teamEmails(d) {
    var set = {};
    (d.team || []).forEach(function (t) { if (t && t.email) set[String(t.email).toLowerCase()] = 1; });
    return set;
  }
  /* نفس تيل الحروف اللي في مختار الفريق: حرفين، ولون ثابت لكل شخص من اسمه */
  var AVATAR_TINTS = ['#22c55e', '#38bdf8', '#a78bfa', '#f59e0b', '#f472b6', '#2dd4bf'];
  function tintOf(seed) {
    var sum = 0;
    String(seed || '').split('').forEach(function (c) { sum += c.charCodeAt(0); });
    return AVATAR_TINTS[sum % AVATAR_TINTS.length];
  }
  function nameParts(name) {
    return String(name || '').replace(/^(د\.?|دكتور|دكتورة|كابتن|كوتش|Dr\.?|Coach)\s+/i, '')
      .trim().split(/\s+/).filter(Boolean);
  }
  /* حرفين دايماً: أول حرف من أول كلمة + أول حرف من الكلمة الثانية، من نفس الاسم المكتوب تحت الكارت */
  function cleanParts(name) {
    return String(name || '')
      .replace(/^(د\.?|دكتور|دكتورة|كابتن|كوتش|Dr\.?|Coach)\s+/i, '')
      .replace(/[._]+/g, ' ')
      .trim().split(/\s+/).filter(Boolean);
  }
  function initialsOf(name) {
    var parts = cleanParts(name);
    var a = parts[0] ? parts[0].charAt(0) : '';
    var b = parts[1] ? parts[1].charAt(0) : '';
    return (a + b).toUpperCase() || '؟';
  }
  var VOWELS = 'aeiouAEIOU';
  /* لو الحرفين اتكرروا في القايمة، الحرف التالت بييجي من نفس الاسم:
     أول ساكن بعده، وإن لم يوجد، فالحرف الذي بعده كما هو. */
  function extendCode(name, code, taken) {
    var w = cleanParts(name)[0] || '';
    var i, c;
    for (i = 1; i < w.length; i++) {
      c = w.charAt(i).toUpperCase();
      if (VOWELS.indexOf(c) === -1 && code.indexOf(c) === -1 && !taken[code.charAt(0) + c]) return code.charAt(0) + c;
    }
    for (i = 1; i < w.length; i++) {
      c = w.charAt(i).toUpperCase();
      if (code.indexOf(c) === -1 && !taken[code.charAt(0) + c]) return code.charAt(0) + c;
    }
    return code;
  }
  function uniqueInitials(list) {
    var out = {}, taken = {};
    (list || []).forEach(function (p) {
      var code = initialsOf(p.name);
      if (taken[code]) code = extendCode(p.name, code, taken);
      taken[code] = 1;
      out[p.email || p.name] = code;
    });
    return out;
  }
  /* الحرف بيتحسب مرة واحدة على القايمة الكاملة وبيتخزن على الشخص نفسه،
     فالفلتر يغيّر من يظهر لا الحرف. */
  function stampInitials(list) {
    var map = uniqueInitials(list || []);
    (list || []).forEach(function (p) { p.ini = map[p.email || p.name] || ''; });
    return list;
  }
  function onTeamOf(map, p) { return !!map[String(p.email || '').toLowerCase()]; }
  function specCard(p, onTeam, ini) {
    var label = SPEC_LABEL[p.primary] || p.primary || L('متخصص', 'Specialist');
    var art2 = p.photo
      ? '<img src="' + esc(p.photo) + '" alt="" loading="lazy">'
      : (function () {
          var ch = ini || initialsOf(p.name);
          return '<span class="vh-sinit' + (String(ch).length > 1 ? ' two' : '') + (/[\u0600-\u06FF]/.test(ch) ? ' ar' : '') +
            '" style="--tint:' + tintOf(p.email || p.name) + '">' + esc(ch) + '</span>';
        })();
    return '<button type="button" class="vh-scard' + (onTeam ? ' on-team' : '') + '" data-roles="' + esc(p.primary || '') + '" data-vh-old="consult">' +
      '<span class="vh-sph">' + art2 + '</span>' +
      '<span class="vh-smeta"><b>' + esc(p.name) + '</b><small>' + esc(label) + '</small></span>' +
      (onTeam ? '<i class="vh-steam" aria-label="' + esc(L('من فريقك', 'On your team')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + IC.check + '</svg></i>' : '') +
      '</button>';
  }
  function screenSpecialists(ctx) {
    var d = ctx.data || {}, list = d.specialists || [];
    if (!list.length) return head(L('متخصصينك', 'Your specialists')) +
      empty('empty', L('لا يوجد متخصصون بعد', 'No specialists yet'), L('أول ما ينضاف متخصص هيظهر هنا بصورته وتخصصه.', 'Once a specialist joins they appear here with photo and specialty.'), 'home-layer', L('رجوع', 'Back'));
    var onTeam = teamEmails(d);
    if (!list.every(function (p) { return p.ini; })) stampInitials(list);
    /* الفريق الأول، وبعدين المدربين، والباقي بعدهم */
    var mine = list.filter(function (p) { return onTeam[String(p.email || '').toLowerCase()]; }).length;
    var rail = RAIL.map(function (g) {
      var n = g[0] === 'all' ? list.length : list.filter(function (p) { return g[3].indexOf(p.primary) !== -1; }).length;
      if (g[0] !== 'all' && !n) return '';
      return '<button type="button" class="vh-role' + (g[0] === 'all' ? ' on' : '') + '" data-f="' + g[0] + '">' +
        '<span>' + esc(lang() === 'en' ? g[2] : g[1]) + '</span><i>' + num(n) + '</i></button>';
    }).join('');
    return head(L('متخصصينك', 'Your specialists'),
      num(list.length) + ' ' + L('متخصص', 'specialists') + (mine ? ' — ' + num(mine) + ' ' + L('منهم في فريقك', 'on your team') : '')) +
      '<div class="vh-rail">' + rail + '</div>' +
      '<div class="vh-sgrid">' + list.map(function (p) {
        return specCard(p, !!onTeam[String(p.email || '').toLowerCase()], p.ini);
      }).join('') + '</div>' +
      '<p class="vh-note vh-snone" hidden>' + L('لا يوجد أحد في هذا التخصص حاليًا.', 'Nobody in this specialty yet.') + '</p>';
  }

  var TRAIN_KEYS = ['activity', 'classes', 'progress', 'team', 'calc', 'mytrain', 'plan', 'lib', 'tpl',
    'circ', 'stretch', 'chal', 'biomech', 'watch', 'daysum', 'music', 'journeys', 'events', 'today'];
  function screenTiles() {
    var grid = function (arr, kind) {
      return '<div class="vh-tiles">' + arr.map(function (t) {
        return '<button type="button" class="vh-tile" data-vh-tile="' + esc(t.key) + '" data-vh-kind="' + kind + '">' +
          '<span class="vh-ti">' + ic(t.icon || oldGlyph(t.key)) + '</span><span>' + esc(lang() === 'en' ? t.en : t.ar) + '</span></button>';
      }).join('') + '</div>';
    };
    var total = CLIENT_TILES.length + PLUS_TILES.length;
    return head(L('كل المربعات', 'All tiles'), num(total) + ' ' + L('مربع في قسمين', 'tiles in two groups')) +
      sec(L('مربعاتك', 'Your tiles'), num(CLIENT_TILES.length) + ' ' + L('مربع', 'tiles')) + grid(CLIENT_TILES, 'client') +
      sec(L('أدوات ADAM+', 'ADAM+ tools'), num(PLUS_TILES.length) + ' ' + L('أداة', 'tools')) + grid(PLUS_TILES, 'plus');
  }

  function screenAnatomy(ctx) {
    var mus = (window.AdamV6 && window.AdamV6.MUSCLES) || [];
    return head(L('اكتشف جسمك', 'Explore your body'), L('تشريح 3D · ' + num(mus.length) + ' عضلة', '3D anatomy · ' + num(mus.length) + ' muscles')) +
      '<button type="button" class="vh-anat" data-vh-old="anatomy">' + anatArt() +
      '<span class="vh-at"><b>' + L('افتح التشريح ثلاثي الأبعاد', 'Open the 3D anatomy') + '<span class="vh-chip">3D</span></b>' +
      '<p>' + L('اضغط على أي عضلة تشوف أصلها ومدخلها وتمارينها، من نفس مكتبة التطبيق.', 'Tap any muscle for origin, insertion and exercises, from the app library.') + '</p>' +
      '<em>' + L('افتح ←', 'Open →') + '</em></span></button>' +
      sec(L('العضلات', 'Muscles'), num(mus.length)) +
      '<div class="vh-tiles">' + mus.map(function (m) {
        return '<button type="button" class="vh-tile" data-vh-old="anatomy"><img class="vh-thumb" src="' + esc(img('assets/v6/mu/m-' + m.id + '.jpg')) + '" alt="" style="width:38px;height:38px;border-radius:10px"><span>' + esc(lang() === 'en' ? (m.en || m.ar) : m.ar) + '</span></button>';
      }).join('') + '</div>';
  }

  /* أفكار مكتبة البيوميكانيك الحقيقية (biomech/) — نفس عناوينها وشرحها المختصر من المكتبة نفسها.
     المحتوى عربي لأنه محتوى المكتبة؛ الأسماء الإنجليزية غير موجودة في المصدر فلا نخترعها. */
  var BIO_IDEAS = [
    ['المستويات الثلاثة للحركة', 'جسمك يتحرك إلى الأمام والخلف، وإلى الجانب، ويلتف. والبرنامج الجيد يعمل على الثلاثة.'],
    ['الروافع في جسمك', 'كل مفصل رافعة: نقطة ارتكاز، وقوة من العضلة، ومقاومة. نوع الرافعة يحدد ما إذا كانت الحركة لصالح القوة أم السرعة.'],
    ['العزم وذراع العزم', 'الوزن نفسه يصبح أثقل كلما ابتعد عن المفصل. هذا أهم مفهوم في البيوميكانيك.'],
    ['منحنى القوة ونقطة الصعوبة', 'التمرين لا يكون بنفس الصعوبة خلال الحركة. هناك نقطة تتوقف عندها، وهي التي تحدد الوزن الذي يمكنك رفعه.'],
    ['أنواع الانقباض', 'العضلة تعمل وهي تقصر، أو تطول، أو تثبت. ولكل نوع فائدة.'],
    ['السلسلة المفتوحة والمقفولة', 'هل قدمك أو يدك ثابتة على الأرض أم حرة؟ الفرق يغيّر عمل المفاصل.'],
    ['الثبات ومركز الثقل', 'طالما مركز ثقلك فوق قاعدة قدميك فأنت ثابت. هذا سر الوقفة الصحيحة في أي تمرين.'],
    ['القوة والسرعة', 'كلما زاد الوزن، تباطأت الحركة. وأعلى قدرة انفجارية تظهر في المنتصف.']
  ];

  function bioRow(i, withText) {
    var it = BIO_IDEAS[i];
    return '<button type="button" class="vh-row vh-biorow" data-vh-old="biomech">' +
      '<span class="vh-bion">' + num(i + 1) + '</span>' +
      '<span class="vh-rt"><b>' + esc(it[0]) + '</b>' + (withText ? '<small>' + esc(it[1]) + '</small>' : '') + '</span>' +
      ic('chevR', 'vh-chev') + '</button>';
  }

  /* 108 — كارت ميكانيكا الحركة: بيفتح مكتبة البيوميكانيك نفسها (نفس مدخل data-adam-open="biomech") */
  function mechCards() {
    return '<div class="vh-cards vh-mechcards">' +
      '<button type="button" class="vh-card wide" data-vh-old="biomech">' +
      '<span class="vh-ci">' + ic('bone') + '</span>' +
      '<span class="vh-ct">' + L('ميكانيكا الحركة', 'Movement mechanics') + '</span>' +
      '<span class="vh-cs">' + L('المفاصل والعضلات وميكانيكا كل تمرين', 'Joints, muscles and how every lift works') + '</span>' +
      '<span class="vh-cv">' + L(num(BIO_IDEAS.length) + ' أفكار', num(BIO_IDEAS.length) + ' ideas') + '</span></button>' +
      '<button type="button" class="vh-card wide" data-vh-go="biomech">' +
      '<span class="vh-ci">' + ic('book') + '</span>' +
      '<span class="vh-ct">' + L('البيوميكانيك ببساطة', 'Biomechanics made simple') + '</span>' +
      '<span class="vh-cs">' + L('مكتبة قصيرة بلغة سهلة', 'A short library in plain words') + '</span>' +
      '<span class="vh-cv">' + L('اقرأها في دقيقة', 'A one-minute read') + '</span></button></div>';
  }

  function screenMechanics() {
    return head(L('ميكانيكا الحركة', 'Movement mechanics'), L('المفاصل والعضلات وميكانيكا كل تمرين', 'Joints, muscles and how every lift works')) +
      '<button type="button" class="vh-anat" data-vh-old="biomech">' + anatArt() +
      '<span class="vh-at"><b>' + L('افتح مكتبة البيوميكانيك', 'Open the biomechanics library') + '<span class="vh-chip">' + num(BIO_IDEAS.length) + '</span></b>' +
      '<p>' + L('تدرّب وأنت تفهم جسمك: كيف يتحرك جسمك لتتدرّب بذكاء وأمان أكبر.', 'Train with an understanding of your body.') + '</p>' +
      '<em>' + L('افتح ←', 'Open →') + '</em></span></button>' +
      sec(L('الأساسيات', 'The basics'), num(BIO_IDEAS.length) + ' ' + L('فكرة', 'ideas'), 'biomech', L('الكل', 'All')) +
      '<div class="vh-list">' + BIO_IDEAS.map(function (x, i) { return bioRow(i, false); }).join('') + '</div>' +
      '<p class="vh-note">' + L('كل فكرة تُفتح من مكتبة البيوميكانيك نفسها، ومعها المفاصل والعضلات وتمارين من المكتبة.', 'Every idea opens the library itself, with joints, muscles and exercises from the ADAM library.') + '</p>';
  }

  /* 109 — البيوميكانيك ببساطة: نفس الأفكار بشرحها المختصر */
  function screenBiomech() {
    return head(L('البيوميكانيك ببساطة', 'Biomechanics made simple'), num(BIO_IDEAS.length) + ' ' + L('أفكار تفسّر التمرين', 'ideas that explain training')) +
      '<p class="vh-note vh-biointro">' + L('8 أفكار بسيطة تفسّر لماذا يصبح التمرين أصعب أو أسهل، ولماذا يفرق الأداء الفني.', 'Eight simple ideas that explain why a lift gets harder or easier, and why technique matters.') + '</p>' +
      '<div class="vh-list vh-biolist">' + BIO_IDEAS.map(function (x, i) { return bioRow(i, true); }).join('') + '</div>' +
      '<p class="vh-note">' + L('هذا المحتوى مسودة يراجعها المدرب قبل نشره للعملاء، وإذا كان لديك ألم أو إصابة فالأخصائي هو من يحدد المناسب لك.', 'This content is in review by the coach. If you have pain or an injury, your specialist decides what suits you.') + '</p>';
  }

  function screenFirst4(ctx) {
    var d = ctx.data || {}, steps = (d.first4 && d.first4.steps) || [];
    var day = Math.max(1, (d.first4 && d.first4.day) || 1);
    if (!steps.length) return head(L('أول خطواتك', 'Your first steps')) +
      empty('empty', L('لا توجد خطوات بعد', 'No steps yet'), L('تبدأ الخطوات من يوم التسجيل.', 'Steps start from your signup day.'));
    return head(L('أول خطواتك', 'Your first steps'), L('يوم ' + num(day) + ' من 7', 'Day ' + num(day) + ' of 7')) +
      '<div class="vh-dots">' + steps.map(function (s) { return '<i class="' + (s.done ? 'done' : '') + (s.now ? ' now' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="vh-list">' + steps.map(function (s, i) {
        return '<button type="button" class="vh-row" data-vh-old="' + (s.icon === 'camera' || s.icon === 'mail' ? 'chat' : 'training') + '">' +
          '<span class="vh-av s34" style="background:' + (s.done ? 'rgba(60,232,132,.18)' : 'rgba(255,255,255,.06)') + ';color:' + (s.done ? '#8dffc4' : '#9fb6bf') + '">' +
          (s.done ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px">' + IC.check + '</svg>' : num(i + 1)) + '</span>' +
          '<span class="vh-rt"><b>' + esc(lang() === 'en' ? s.en : s.ar) + '</b><small>' + L('يوم ' + num(i + 1), 'Day ' + num(i + 1)) + '</small></span>' +
          (s.now ? '<span class="vh-pill">' + L('اليوم', 'Today') + '</span>' : '') + ic('chevR', 'vh-chev') + '</button>';
      }).join('') + '</div>';
  }

  function screenCommit(ctx) {
    var d = ctx.data || {}, e = d.eng;
    if (!e) return head(L('التزامك', 'Your commitment')) +
      empty('trophy', L('لا يوجد التزام مسجّل بعد', 'No commitment logged yet'), L('بمجرد تسجيل تمرين أو طعام، يظهر الالتزام هنا.', 'Once you log a workout or food, your commitment shows here.'));
    return head(L('التزامك اليومي', 'Your daily commitment'), L('مجهود · سلسلة · نجوم', 'Effort · streak · stars')) +
      '<div class="vh-kpis"><div class="vh-kpi"><b>' + num(e.frac) + '%</b><small>' + L('اليوم', 'Today') + '</small></div>' +
      '<div class="vh-kpi"><b>' + (e.streak ? num(e.streak) : '<em class="vh-kpi-w">' + L('لم يبدأ', 'Not started') + '</em>') + '</b><small>' + L('سلسلة أيام', 'Day streak') + '</small></div>' +
      '<div class="vh-kpi"><b>' + (e.weekStars ? num(e.weekStars) : '<em class="vh-kpi-w">' + L('لا شيء', 'None') + '</em>') + '</b><small>' + L('نجوم الأسبوع', 'Week stars') + '</small></div></div>' +
      '<div class="vh-list">' + e.items.map(function (it) {
        return '<div class="vh-row"><span class="vh-av s34" style="background:' + (it.done ? 'rgba(60,232,132,.18)' : 'rgba(255,255,255,.06)') + ';color:' + (it.done ? '#8dffc4' : '#9fb6bf') + '">' +
          (it.done ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px">' + IC.check + '</svg>' : '·') + '</span>' +
          '<span class="vh-rt"><b>' + L(it.ar, it.en) + '</b></span><span class="vh-pill">' + it.text + '</span></div>';
      }).join('') + '</div>' +
      '<button type="button" class="vh-more" data-vh-old="eng">' + L('افتح شيت الالتزام', 'Open the commitment sheet') + ic('chevR') + '</button>';
  }

  function screenWeek(ctx) {
    var d = ctx.data || {}, w = d.week || [];
    if (!w.length) return head(L('أسبوعك', 'Your week')) + empty('empty', L('لا يوجد أسبوع بعد', 'No week yet'), L('عند بدء برنامجك، تظهر أيامك هنا.', 'Once your program starts, your days show here.'));
    var st0 = weekStats(d), planned = st0.planned, done = st0.done;
    return head(L('أسبوعك', 'Your week'), L('المخطط مقابل المنجز', 'Planned vs done')) +
      '<div class="vh-kpis"><div class="vh-kpi"><b>' + (planned ? num(planned) : '<em class="vh-kpi-w">' + L('لا شيء', 'None') + '</em>') + '</b><small>' + L('أيام مخططة', 'Planned') + '</small></div>' +
      '<div class="vh-kpi"><b>' + (done ? num(done) : '<em class="vh-kpi-w">' + L('لم يبدأ', 'Not started') + '</em>') + '</b><small>' + L('أُنجز', 'Done') + '</small></div>' +
      '<div class="vh-kpi"><b>' + (planned - done > 0 ? num(planned - done) : '<em class="vh-kpi-w">' + L('لا شيء', 'None') + '</em>') + '</b><small>' + L('متبقّي', 'Left') + '</small></div></div>' +
      weekBlock(d) +
      sec(L('يومًا بيوم', 'Day by day'), num(w.length) + ' ' + L('أيام', 'days')) +
      '<div class="vh-list">' + w.map(function (x) {
        var state = x.done ? L('أُنجز', 'Done')
          : (x.today ? L('اليوم', 'Today')
            : (!x.plan ? L('راحة', 'Rest')
              : (x.future ? L('قادم', 'Upcoming') : L('فائت', 'Missed'))));
        var sub = x.done ? ((d.workout && d.workout.title) || L('تمرين مكتمل', 'Completed workout'))
          : x.plan ? ((d.workout && d.workout.title) || L('تمرين مخطّط', 'Planned workout')) : L('يوم راحة', 'Rest day');
        return '<div class="vh-row"><span class="vh-av s34" style="background:' + (x.done ? 'rgba(60,232,132,.18)' : 'rgba(255,255,255,.06)') + ';color:' + (x.done ? '#8dffc4' : '#9fb6bf') + '">' +
          (x.done ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px">' + IC.check + '</svg>' : esc(x.label)) + '</span>' +
          '<span class="vh-rt"><b>' + esc(L('يوم ' + x.label, x.label)) + '</b><small>' + esc(sub) + '</small></span>' +
          '<span class="vh-pill' + (x.done ? ' on' : '') + '">' + esc(state) + '</span></div>';
      }).join('') + '</div>';
  }

  function friendsBody(ctx) {
    var d = ctx.data || {};
    var friends = (d.friends || []).filter(function (f) { return f.status === 'accepted'; });
    var pending = (d.friends || []).filter(function (f) { return f.status === 'pending'; });
    var stories = d.stories || [];
    var body = stories.length ? '<div class="vh-sec"><b>' + L('الستوري', 'Stories') + '</b></div>' + socBlock(d) : '';
    if (pending.length) {
      body += '<div class="vh-sec"><b>' + L('طلبات صداقة', 'Friend requests') + '</b><span>' + num(pending.length) + '</span></div>' +
        '<div class="vh-list">' + pending.map(function (f) {
          var other = (f.members || []).filter(function (m) { return m !== d.email; })[0] || '';
          return personRow({ name: f.name || other, photo: img(f.photo || '') }, L('يرغب في صداقتك', 'wants to be friends'), ic('chevR', 'vh-chev'), null, L('جديد', 'New'));
        }).join('') + '</div>';
    }
    body += '<div class="vh-sec"><b>' + L('أصدقائك', 'Your friends') + '</b>' + (friends.length ? '<span>' + num(friends.length) + '</span>' : '') + '</div>';
    body += friends.length ? '<div class="vh-list">' + friends.map(function (f) {
      var other = (f.members || []).filter(function (m) { return m !== d.email; })[0] || '';
      return personRow({ name: f.name || other, photo: img(f.photo || '') }, L('صاحبك', 'friend'), ic('chat', 'vh-chev'), null);
    }).join('') + '</div>' : empty('friends', L('لا يوجد أصدقاء بعد', 'No friends yet'), L('أرسل طلب صداقة من شاشة الأصدقاء في التطبيق.', 'Send a friend request from the friends screen in the app.'), null, null);
    return body;
  }

  function competitionsBody(ctx) {
    var d = ctx.data || {}, list = d.challenges || [];
    var body = '<div class="vh-kpis"><div class="vh-kpi"><b>' + num(list.length) + '</b><small>' + L('مسابقة', 'Challenges') + '</small></div>' +
      '<div class="vh-kpi"><b>' + num(d.points) + '</b><small>' + L('نقطة', 'Points') + '</small></div>' +
      '<div class="vh-kpi"><b>' + num(list.filter(function (c) { return (c.joined || []).indexOf(d.email) !== -1; }).length) + '</b><small>' + L('مشترك فيها', 'Joined') + '</small></div></div>';
    body += list.length ? '<div class="vh-list">' + list.map(function (c) {
      var joined = (c.joined || []).indexOf(d.email) !== -1;
      return '<button type="button" class="vh-row" data-vh-old="challenges"><span class="vh-rt"><b>' + esc(c.title || c.name || L('مسابقة', 'Challenge')) + '</b>' +
        '<small>' + esc(c.metric ? (L('هدف ', 'Target ') + num(c.target || 0)) : '') + (c.end ? ' · ' + esc(String(c.end).slice(0, 10)) : '') + '</small></span>' +
        (joined ? '<span class="vh-pill">' + L('مشترك', 'Joined') + '</span>' : '') + ic('chevR', 'vh-chev') + '</button>';
    }).join('') + '</div>' : empty('trophy', L('لا توجد مسابقات نشطة', 'No live challenges'), L('عند فتح مدربك مسابقة، تجدها هنا.', 'When your coach opens a challenge it shows here.'), null, null);
    body += '<button type="button" class="vh-more" data-vh-old="rewards">' + L('متجر النقط', 'Points store') + ic('chevR') + '</button>';
    return body;
  }

  function screenCommunity(ctx, tab) {
    tab = tab === 'challenges' ? 'challenges' : 'friends';
    return head(L('المجتمع', 'Community'), L('أصدقائك ومسابقاتك في مكان واحد', 'Your friends and challenges in one place')) +
      '<div class="vh-tabs">' +
      '<button type="button" class="vh-tab' + (tab === 'friends' ? ' on' : '') + '" data-vh-tab="friends">' + L('أصدقائك', 'Friends') + '</button>' +
      '<button type="button" class="vh-tab' + (tab === 'challenges' ? ' on' : '') + '" data-vh-tab="challenges">' + L('المسابقات', 'Challenges') + '</button></div>' +
      '<div id="vh-soc-friends"' + (tab === 'friends' ? '' : ' hidden') + '>' + friendsBody(ctx) + '</div>' +
      '<div id="vh-soc-chal"' + (tab === 'challenges' ? '' : ' hidden') + '>' + competitionsBody(ctx) + '</div>';
  }

  function screenTeams(ctx) {
    var d = ctx.data || {}, list = d.squads || [];
    if (!list.length) return head(L('فرق التدريب', 'Training teams')) +
      empty('teams', L('أنت لست في فريق بعد', 'You are not on a team'), L('فرق التدريب تتيح لك الحضور والمتابعة مع فريقك.', 'Training teams give you attendance and follow-up with your club.'), null, null);
    return head(L('فرق التدريب', 'Training teams'), L(num(list.length) + ' فريق', num(list.length) + ' teams')) +
      '<div class="vh-list">' + list.map(function (s) {
        return '<button type="button" class="vh-row" data-vh-old="teams"><span class="vh-sq-ic">' + ic('users') + '</span>' +
          '<span class="vh-rt"><b>' + esc(s.name) + '</b><small>' + L(num(s.members) + ' عضو', num(s.members) + ' members') + '</small></span>' + ic('chevR', 'vh-chev') + '</button>';
      }).join('') + '</div>';
  }

  function screenCourse() {
    var steps = [
      L('برنامجك في تاب «تمرين» — كل يوم بمجموعاته', 'Your program lives in Train — each day with its sets'),
      L('«أكلي» يعرض سعراتك ووجباتك ومياهك', 'Food has your calories, meals and water'),
      L('«تقدّمي» يعرض قياساتك وصورك وتقاريرك', 'Progress has your measurements, photos and reports'),
      L('فريقك في تاب «فريقي» — كلّمهم من هناك', 'Your team is in Team — talk to them there'),
      L('الحصص والمواعيد من مربع «الكلاس»', 'Classes and bookings from the Classes tile')
    ];
    return head(L('جولة سريعة', 'Quick tour'), L('5 خطوات في دقيقة', '5 steps in a minute')) +
      '<div class="vh-list">' + steps.map(function (s, i) {
        return '<div class="vh-row"><span class="vh-av s34" style="background:rgba(60,232,132,.16);color:#8dffc4">' + num(i + 1) + '</span>' +
          '<span class="vh-rt"><b style="white-space:normal">' + esc(s) + '</b></span></div>';
      }).join('') + '</div>' +
      '<button type="button" class="vh-more" data-vh-old="tour">' + L('ابدأ الجولة في التطبيق', 'Start the tour in the app') + ic('chevR') + '</button>';
  }

  function screenTrial(ctx) {
    var d = ctx.data || {}, left = d.trialDaysLeft;
    return head(L('تجربتك', 'Your trial'), left != null ? L('متبقٍّ ' + num(left) + ' يوم', num(left) + ' days left') : '') +
      (left != null
        ? '<div class="vh-bn trial"><span class="vh-bn-ic">' + ic('clock') + '</span><div class="vh-bn-b"><b>' +
          L('متبقٍّ ' + num(left) + ' يوم في التجربة', num(left) + ' days left') + '</b><p>' +
          L('كل شيء متاح حتى آخر يوم — البرنامج والمكتبة والفريق.', 'Everything stays open to the last day — program, library and team.') + '</p></div></div>'
        : empty('empty', L('لا توجد تجربة نشطة', 'No active trial'), L('حسابك ليس في فترة تجربة الآن.', 'Your account is not in a trial right now.'))) +
      '<div class="vh-list">' +
      '<button type="button" class="vh-row" data-vh-old="sub"><span class="vh-rt"><b>' + L('خطط الاشتراك', 'Subscription plans') + '</b><small>' + L('الدفع بفودافون كاش أو إنستاباي أو تحويل بنكي', 'Vodafone Cash, InstaPay or bank transfer') + '</small></span>' + ic('chevR', 'vh-chev') + '</button>' +
      '<button type="button" class="vh-row" data-vh-old="consult"><span class="vh-rt"><b>' + L('تواصل مع فريقك', 'Talk to your team') + '</b><small>' + L('قبل انتهاء تجربتك', 'Before your trial ends') + '</small></span>' + ic('chevR', 'vh-chev') + '</button>' +
      '</div>';
  }

  function screenVerify(ctx) {
    var d = ctx.data || {};
    var ok = d.emailVerified !== false;
    return head(L('تأكيد الإيميل', 'Email confirmation')) +
      (ok ? '<div class="vh-bn verify"><span class="vh-bn-ic">' + ic('check') + '</span><div class="vh-bn-b"><b>' +
        L('إيميلك متأكد', 'Your email is confirmed') + '</b>' +
        (d.email ? '<p>' + esc(d.email) + '</p>' : '<p>' + L('لا تحتاج إلى خطوة أخرى.', 'Nothing else to do here.') + '</p>') + '</div></div>'
        : '<div class="vh-bn verify"><span class="vh-bn-ic">' + ic('mail') + '</span><div class="vh-bn-b"><b>' +
          L('تحتاج إلى تأكيد بريدك', 'You still need to confirm your email') + '</b><p>' + esc(d.email || '') + ' · ' +
          L('متبقٍّ ' + num(d.verifyDaysLeft || 0) + ' أيام', num(d.verifyDaysLeft || 0) + ' days left') + '</p>' +
          '<div class="vh-bn-row"><button type="button" class="primary" data-vh-old="verify">' + L('تم التأكيد، افحص مرة أخرى', "I've confirmed — check again") + '</button>' +
          '<button type="button" data-vh-old="verify">' + L('إعادة إرسال', 'Resend') + '</button></div></div></div>');
  }

  function screenSafety(ctx) {
    var d = ctx.data || {}, s = d.safety;
    var signs = [
      L('ألم في الصدر أو ضيق نفس', 'Chest pain or shortness of breath'),
      L('دوخة أو إغماء', 'Dizziness or fainting'),
      L('ألم مفصل حاد لا يزول', 'Sharp joint pain that does not settle'),
      L('تنميل أو ضعف في طرف', 'Numbness or weakness in a limb')
    ];
    return head(L('الأمان والصحة', 'Safety & health'), L('علامات التوقّف', 'Stop signs')) +
      (s ? '<div class="vh-bn safety"><span class="vh-bn-ic">' + ic('shield') + '</span><div class="vh-bn-b"><b>' +
        (s.items.length ? esc(s.items.join(' · ')) : L('متابعة الدورة', 'Cycle tracking')) + '</b><p>' +
        L('يُضبط برنامجك على هذه الحالة.', 'Your program is adjusted for this.') + '</p></div></div>' : '') +
      '<div class="vh-list">' + signs.map(function (x) {
        return '<div class="vh-row"><span class="vh-av s34" style="background:rgba(255,107,107,.16);color:#ffb3b3">' + ic('warn') + '</span><span class="vh-rt"><b style="white-space:normal">' + esc(x) + '</b></span></div>';
      }).join('') + '</div>' +
      '<p class="vh-note">' + L('إذا حدث أي من ذلك: أوقف التمرين وتواصل مع فريقك أو الطبيب.', 'If any of these happen: stop training and contact your team or doctor.') + '</p>';
  }

  /* 116 — الشريط السفلي القديم (5 أزرار): كل وظيفة قديمة وفين مكانها في التصميم الجديد */

  /* 115 — كاشف توافق الإشعارات: يوضح بالضبط ما يمنع الإشعارات على هذا الجهاز وكيف تُحل */
  var PUSH_FIX = {
    ios_browser: [
      ['share', 'اضغط زر المشاركة في سفاري', 'Tap Share in Safari'],
      ['plus', 'اختر «إضافة إلى الشاشة الرئيسية»', 'Choose Add to Home Screen'],
      ['home', 'افتح ADAM من الأيقونة المضافة', 'Open ADAM from the added icon']
    ],
    blocked: [
      ['lock', 'افتح إعدادات الموقع من إعدادات المتصفح', 'Open this site\'s settings in the browser'],
      ['bell', 'اجعل الإشعارات على «السماح»', 'Set notifications to Allow'],
      ['refresh', 'ارجع إلى التطبيق وحدّث الصفحة', 'Return to the app and reload the page']
    ],
    unsupported: [
      ['compass', 'افتح ADAM من Chrome أو Safari حديث', 'Open ADAM in a recent Chrome or Safari'],
      ['plus', 'أو أضفه إلى الشاشة الرئيسية على الآيفون', 'Or add it to the Home Screen on iPhone']
    ]
  };
  function screenNotifCompat(ctx) {
    var d = ctx.data || {}, p = d.push;
    var reason = p ? p.reason : 'ok';
    var info = {
      ios_browser: [L('آيفون من المتصفح', 'iPhone in browser'), L('لا يستقبل سفاري الإشعارات من تصفح عادي. يجب فتح ADAM من الشاشة الرئيسية.', 'Safari does not receive notifications from a normal browsing tab. ADAM must be opened from the Home Screen.')],
      blocked: [L('الإشعارات مقفولة', 'Notifications blocked'), L('الإشعارات مقفولة لهذا الموقع في المتصفح، ولا تصل أي إشعارات.', 'Notifications are blocked for this site in the browser, and none arrive.')],
      unsupported: [L('المتصفح غير مدعوم', 'Browser not supported'), L('هذا المتصفح لا يدعم إشعارات الويب.', 'This browser does not support web notifications.')],
      ok: [L('الإشعارات تعمل', 'Notifications are working'), L('هذا الجهاز يستقبل إشعارات ADAM.', 'This device receives ADAM notifications.')]
    }[reason] || [L('الإشعارات', 'Notifications'), ''];
    var steps = PUSH_FIX[reason] || [];
    return head(L('الإشعارات', 'Notifications'), info[0]) +
      '<div class="vh-bn push"><span class="vh-bn-ic">' + ic(reason === 'ok' ? 'check' : 'bell') + '</span><div class="vh-bn-b">' +
      '<b>' + esc(info[0]) + '</b><p>' + esc(info[1]) + '</p>' +
      (reason === 'ok' ? '' : '<div class="vh-bn-row"><button type="button" class="primary" data-vh-old="notif">' + L('افتح إعدادات الإشعارات', 'Open notification settings') + '</button></div>') +
      '</div></div>' +
      (steps.length ? sec(L('كيف تشغّل الإشعارات', 'How to enable notifications'), num(steps.length) + ' ' + L('خطوات', 'steps')) +
        '<div class="vh-list">' + steps.map(function (x, i) {
          return '<div class="vh-row"><span class="vh-bion">' + num(i + 1) + '</span>' +
            '<span class="vh-rt"><b>' + esc(lang() === 'en' ? x[2] : x[1]) + '</b></span></div>';
        }).join('') + '</div>' : '') +
      '<p class="vh-note">' + L('يمكنك إيقاف الإشعارات في أي وقت من إعدادات الجهاز، ويبقى التطبيق يعمل كما هو.', 'You can turn notifications off at any time in device settings; the app keeps working.') + '</p>';
  }

  /* ============================================================
     الربط: كل زرار بيروح لنفس وظيفته القديمة
     ============================================================ */
  function clickId(id) {
    var el = document.getElementById(id);
    if (el && !el.classList.contains('hidden')) { el.click(); return true; }
    return false;
  }
  /* مفاتيح ليها شاشة v6 عندنا — تُفتح داخليًا بدل أي مسار قديم */
  var V6_KEY = {
    anatomy: 'anatomy', biomech: 'biomech', mechanics: 'mechanics', verify: 'verify',
    library: 'library', search: 'search', specialists: 'specialists', tiles: 'tiles', friends: 'friends',
    competitions: 'competitions', teams: 'teams', course: 'course', trial: 'trial', week: 'week',
    commit: 'commit', daysum: 'commit', notif: 'notif-compat', first4: 'first4', exercise: 'exercise'
  };
  /* أسماء الشاشات في الراوتر مختلفة عن مفاتيح المربعات — نستخدم الأسماء الصح */
  var V6_ALIAS = { chat: 'soc-chat', store: 'c-store', complaints: 'soc-complaints', calc: 'calculators', sub: 'c-subscription' };
  function openOld(key) {
    if (V6_ALIAS[key]) key = V6_ALIAS[key];
    /* 1) راوتر الشاشات v6 — قبل أي شيء قديم */
    var R = window.AdamV6Router;
    if (R && typeof R.open === 'function') {
      var okR = false;
      try { okR = R.open(key); } catch (e) { okR = false; }
      if (okR !== false) return true;
    }
    /* 2) شاشات v6 بتاعتنا */
    if (V6_KEY[key] && SCREENS[V6_KEY[key]]) { goScreen(V6_KEY[key]); return true; }
    var byId = {
      training: 'ctab-training', nutrition: 'ctab-nutrition', rehab: 'ctab-rehab', physio: 'ctab-physio',
      chat: 'open-chat-btn', consult: 'ctab-consult', store: 'ctab-store', classes: 'ctab-classes',
      activity: 'ctab-activity', progress: 'open-progress-btn', team: 'view-team-btn', injury: 'report-injury-btn',
      complaints: 'open-complaints-btn', medlib: 'open-medlib-btn', calc: 'open-calc-btn', sub: 'open-subscription-btn',
      profile: 'open-client-profile-btn', anatomy: 'lib-anatomy-btn', biomech: 'lib-biomech-btn', home: 'ctab-training'
    };
    if (key === 'verify') { if (clickId('verify-banner')) return; }
    if (byId[key] && clickId(byId[key])) return true;
    if (key === 'mechanics') {
      var t = document.querySelector('[data-adam-open="biomech"]');
      if (t) { t.click(); return true; }
    }
    if (key === 'tour') { if (clickId('tour-replay-client')) return true; }
    if (window.console) console.warn('[v6-home] لا يوجد مسار للشاشة: ' + key);
    return false;
  }
  function openPlus(tab) {
    if (window.AdamV6Plus && typeof window.AdamV6Plus.go === 'function') { window.AdamV6Plus.go(tab); return; }
    import(BASE + 'adam-plus.js').then(function (m) { if (m && m.open) m.open(tab); }).catch(function () { openOld(tab); });
  }
  function openTile(key, kind) {
    if (kind === 'plus') {
      /* باب البحث الشامل: الشاشة مسجّلة في الريجستري باسم plus-search */
      if (key === 'search') { goScreen('plus-search'); return; }
      if (key === 'daysum') { goScreen('commit'); return; }
      if (key === 'mytrain') { if (clickId('ctab-training')) { window.scrollTo(0, 0); return; } }
      openPlus(key);
      return;
    }
    var t = null;
    CLIENT_TILES.forEach(function (x) { if (x.key === key) t = x; });
    /* تايلز v6: الراوتر الجديد الأول، ولو الشاشة مش مسجّلة فيه (رجّع false) نرجع للشاشة القديمة */
    if (t && t.v6) {
      var R = window.AdamV6Router;
      if (R && typeof R.open === 'function') {
        var ok = false;
        try { ok = R.open(key); } catch (e) { ok = false; }
        if (ok !== false) return;
      }
      openOld(key);
      return;
    }
    if (t && t.old && clickId(t.old)) return;
    openOld(key);
  }
  function addWater(ctx) {
    var d = ctx.data || {}, w = d.water || {};
    if (!w.total) return;
    w.done = Math.min(w.total, (w.done || 0) + 1);
    try {
      if (window.AdamV6Data && window.AdamV6Data.water) window.AdamV6Data.water(w.done);
    } catch (e) {}
    ctx.refresh();
  }

  function wire(root, ctx, screen) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-vh-tab]'));
    if (tabs.length) tabs.forEach(function (t) {
      t.addEventListener('click', function (e) {
        e.preventDefault();
        var k = t.getAttribute('data-vh-tab');
        tabs.forEach(function (x) { x.classList.toggle('on', x === t); });
        var f = root.querySelector('#vh-soc-friends'), c = root.querySelector('#vh-soc-chal');
        if (f) f.hidden = k !== 'friends';
        if (c) c.hidden = k !== 'challenges';
      });
    });
    if (screen === 'specialists') {
      var cards = Array.prototype.slice.call(root.querySelectorAll('.vh-scard'));
      root.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.vh-role') : null;
        if (!b || !root.contains(b)) return;
        var f = b.getAttribute('data-f');
        Array.prototype.slice.call(root.querySelectorAll('.vh-role')).forEach(function (x) {
          x.classList.toggle('on', x === b);
        });
        var shown = 0;
        cards.forEach(function (c) {
          var ok = f === 'all' || (' ' + (c.getAttribute('data-roles') || '') + ' ').indexOf(' ' + f + ' ') !== -1;
          c.hidden = !ok;
          if (ok) shown++;
        });
        var none = root.querySelector('.vh-snone');
        if (none) none.hidden = shown > 0;
        b.scrollIntoView({ block: 'nearest', inline: 'center' });
      });
      return;
    }
    function q(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
    q('[data-vh-go]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); ctx.go(b.getAttribute('data-vh-go')); });
    });
    q('[data-vh-back]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); ctx.go(b.getAttribute('data-vh-back')); });
    });
    q('[data-vh-ex]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); EX.id = b.getAttribute('data-vh-ex'); ctx.go('exercise'); });
    });
    q('.vh-lib-c').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); LIB.f = b.getAttribute('data-f'); LIB.shown = 48; libFill(); });
    });
    var libMore = root.querySelector('#vh-lib-more');
    if (libMore) libMore.addEventListener('click', function (e) { e.preventDefault(); LIB.shown += 48; libFill(); });
    q('[data-vh-old]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); openOld(b.getAttribute('data-vh-old')); });
    });
    q('[data-vh-tile]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); openTile(b.getAttribute('data-vh-tile'), b.getAttribute('data-vh-kind')); });
    });
    q('[data-vh-water]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); addWater(ctx); });
    });
    q('[data-vh-snooze]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        try { localStorage.setItem('vh-push-snooze', String(Date.now() + 14 * 86400000)); } catch (err) {}
        var box = b.closest ? b.closest('.vh-bn') : null;
        if (box) box.style.display = 'none';
      });
    });
    /* البحث الشامل: بيدوّر في مكتبة التمارين والأكل الحقيقية */
    var input = root.querySelector('#vh-q');
    if (input) {
      var box = root.querySelector('#vh-results');
      var chip = 'all';
      var run = function () {
        var q = input.value.trim();
        if (!q) { box.innerHTML = empty('search', L('ابدأ تكتب', 'Start typing'), L('نبحث في مكتبة التمارين والطعام والمقالات في الوقت نفسه.', 'We search exercises, food and articles as you type.')); return; }
        searchAll(q, chip, ctx).then(function (rows) {
          box.innerHTML = rows.length ? '<div class="vh-list">' + rows.map(function (r) {
            return '<button type="button" class="vh-row" data-vh-old="' + esc(r.go || 'lib') + '">' +
              '<span class="vh-thw"><span class="vh-thfall">' + esc(String(r.title || '·').charAt(0)) + '</span>' +
                ((r.img && !r.noart) ? ((r.lineart ? '<span class="vh-thplate"></span>' : '') + '<img class="vh-thumb' + (r.lineart ? ' lineart' : '') + '"' + (r.anim ? ' data-anim="' + esc(r.img) + '" data-still="' + esc(r.still) + '" src="' + esc(r.img) + '"' : ' src="' + esc(r.img) + '"') + ' alt="" loading="lazy" onload="if(this.naturalWidth<8)this.style.display=\'none\'">') : '<img class="vh-thumb" src="' + esc(EX_PH) + '" alt="">') +
                '</span>' +
              '<span class="vh-rt"><b>' + esc(r.title) + '</b><small>' + esc(r.sub || '') + '</small></span>' + ic('chevR', 'vh-chev') + '</button>';
          }).join('') + '</div>' : empty('search', L('لا توجد نتائج', 'No results'), L('ابحث بكلمة أخرى أو غيّر النوع.', 'Try another word or switch the type.'));
          var anims = Array.prototype.slice.call(box.querySelectorAll('img[data-anim]'));
          if (anims.length) {
            if (!window.__vhIO && 'IntersectionObserver' in window) {
              window.__vhIO = new IntersectionObserver(function (es) {
                es.forEach(function (en) {
                  var el = en.target, a = el.getAttribute('data-anim');
                  if (!a) return;
                  var want = en.isIntersecting ? a : (el.getAttribute('data-still') || a);
                  if (el.getAttribute('src') !== want) el.setAttribute('src', want);
                });
              }, { rootMargin: '120px' });
            }
            anims.forEach(function (el) { if (window.__vhIO) window.__vhIO.observe(el); });
          }
          Array.prototype.slice.call(box.querySelectorAll('[data-vh-old]')).forEach(function (b) {
            b.addEventListener('click', function (e) { e.preventDefault(); openOld(b.getAttribute('data-vh-old')); });
          });
        });
      };
      input.addEventListener('input', run);
      if (window.ADAMV6_HOME_Q && !window.__vhQdone) { window.__vhQdone = 1; input.value = window.ADAMV6_HOME_Q; run(); }
      var qf = root.querySelector('#vh-qf'), qm = root.querySelector('#vh-qmenu'), qfl = root.querySelector('#vh-qf-l');
      if (qf && qm) qf.addEventListener('click', function (e) {
        e.preventDefault();
        qm.hidden = !qm.hidden;
        qf.setAttribute('aria-expanded', qm.hidden ? 'false' : 'true');
      });
      q('[data-vh-chip]').forEach(function (c) {
        c.addEventListener('click', function () {
          chip = c.getAttribute('data-vh-chip');
          q('[data-vh-chip]').forEach(function (x) { x.classList.toggle('on', x === c); });
          if (qfl) qfl.textContent = c.textContent;
          if (qm) { qm.hidden = true; if (qf) qf.setAttribute('aria-expanded', 'false'); }
          run();
        });
      });
    }
  }

  var SEARCH_CACHE = null;
  async function searchAll(q, kind, ctx) {
    var out = [];
    var low = q.toLowerCase();
    if (!SEARCH_CACHE) {
      SEARCH_CACHE = { ex: [], rc: [] };
      try {
        var t = await (await fetch(BASE + 'library/exercises-unified.js', { cache: 'no-store' })).text();
        var m = t.match(/UNIFIED_EXERCISES\s*=\s*(\[[\s\S]*?\]);/);
        if (m) SEARCH_CACHE.ex = JSON.parse(m[1]);
      } catch (e) {}
      try {
        var r = await (await fetch(BASE + 'library/recipe-images.js', { cache: 'no-store' })).text();
        var ids = r.match(/r_[a-z0-9_]+/g) || [], uniq = {};
        ids.forEach(function (i) { uniq[i] = 1; });
        SEARCH_CACHE.rc = Object.keys(uniq).map(function (id) { return { id: id, img: 'media-recipes/' + id + '.jpg' }; });
      } catch (e) {}
    }
    if (kind === 'all' || kind === 'ex') {
      SEARCH_CACHE.ex.filter(function (e) {
        if (!e.id) return false;   /* كل التمارين بتظهر؛ اللي ملهاش صورة بياخد placeholder */
        var mus = (e.pm || []).concat(e.sm || []).join(' ');
        var s = ((e.ar || '') + ' ' + (e.en || '') + ' ' + mus + ' ' + (e.eq || '') + ' ' + (e.cat || '')).toLowerCase();
        return s.indexOf(low) !== -1;
      }).slice(0, 14).forEach(function (e) {
        var mus = [];
        (e.pm || []).forEach(function (m) { var a = muscleAr(m); if (a && mus.indexOf(a) === -1) mus.push(a); });
        var eq = eqAr(e.eq);
        var sub = mus.slice(0, 2).join(' · ');
        if (eq) sub = sub ? sub + ' · ' + eq : eq;
        out.push({
          title: lang() === 'en' ? (e.en || e.ar) : (e.ar || e.en),
          sub: sub,
          go: 'lib',
          img: exImgSrc(e),
          anim: /\.webp$/i.test(String(e.imgPath || '')) && !ANIM_MISSING[String(e.imgPath)],
          /* رسومات الخطوط السودا على أبيض بتكسر الشكل الغامق، فبنستخدم البديل المحايد بدالها */
          lineart: /\.svg$/i.test(String(e.imgPath || '')),
          noart: false,
          still: img(e.img || e.imgPath)
        });
      });
    }
    if ((kind === 'all' || kind === 'food') && SEARCH_CACHE.rc.length) {
      SEARCH_CACHE.rc.filter(function (r) { return r.id.indexOf(low.replace(/\s+/g, '_')) !== -1; }).slice(0, 6).forEach(function (r) {
        out.push({ title: r.id.replace(/^r_/, '').replace(/_/g, ' '), sub: L('وصفة', 'Recipe'), go: 'recipes', img: r.img });
      });
    }
    return out;
  }


  /* ============================================================
     المكتبة — شاشة محتوى على الاتجاه الجديد:
     أرضية واحدة، رقم بطل واحد، صور حقيقية كاملة من غير قص.
     ============================================================ */
  var IMG_DEAD = {};
  var LIB = { items: null, loading: false, f: 'all', shown: 48 };
  var LIB_GROUPS = [
    ['all', 'الكل', []],
    ['chest', 'الصدر', ['chest', 'pectorals']],
    ['back', 'الظهر', ['lats', 'upper back', 'traps', 'lower back', 'spine', 'middle back']],
    ['legs', 'الأرجل', ['quadriceps', 'hamstrings', 'glutes', 'adductors', 'abductors']],
    ['shoulders', 'الكتف', ['shoulders', 'delts']],
    ['arms', 'الذراع', ['biceps', 'triceps', 'forearms']],
    ['core', 'البطن', ['abdominals', 'obliques', 'core']],
    ['calves', 'السمانة', ['calves']]
  ];
  function libMatch(e, keys) {
    if (!keys.length) return true;
    var have = (e.pm || []).concat(e.sm || []).map(function (x) { return String(x).toLowerCase(); });
    for (var i = 0; i < keys.length; i++) if (have.indexOf(keys[i]) !== -1) return true;
    return false;
  }
  function libList() {
    var g = LIB_GROUPS.filter(function (x) { return x[0] === LIB.f; })[0] || LIB_GROUPS[0];
    /* صور حقيقية بس — رسومات الخطوط على أبيض مالهاش مكان على الأرضية الغامقة */
    return (LIB.items || []).filter(function (e) {
      return !!e.id && libMatch(e, g[2]);
    });
  }
  /* صورة حقيقية وموجودة فعلاً على السيرفر */
  function libReal(e) {
    var p = String(e.imgPath || '');
    return !!p && !/\.svg$/i.test(p) && !IMG_DEAD[p];
  }
  function libCount(kind) {
    return (LIB.items || []).filter(function (e) { return libReal(e) && (!kind || e.img === kind); }).length;
  }
  function libItemHTML(e) {
    var mus = [];
    (e.pm || []).forEach(function (m) { var a = muscleAr(m); if (a && mus.indexOf(a) === -1) mus.push(a); });
    var title = lang() === 'en' ? (e.en || e.ar) : (e.ar || e.en);
    return '<button type="button" class="vh-lib-i" data-vh-ex="' + esc(e.id) + '">' +
      '<img src="' + esc(exImgSrc(e) || EX_PH) + '" alt="" loading="lazy">' +
      '<span class="vh-lib-cap"><b>' + esc(title) + '</b>' +
      (mus.length ? '<small>' + esc(mus.slice(0, 2).join(' · ')) + '</small>' : '') + '</span></button>';
  }
  function libFill() {
    /* الهيرو بيتبني من الأول بعد التحميل: الرقم 30 بكسل ووحدته جنبه، ولا يوجد «0» ولا «بيتحمّل» عالقة */
    var hero = document.querySelector('.vh-lib-hero');
    if (hero) {
      var nGif = libCount('gif');
      hero.innerHTML = nGif
        ? '<span id="vh-lib-n">' + num(nGif) + '</span><em>' + L('تمرين بفيديو متحرك', 'animated exercises') + '</em>'
        : '<em>' + (LIB.items ? L('لا يوجد تمرين بفيديو متحرك', 'No animated exercises yet') : L('جارٍ التحميل…', 'Loading…')) + '</em>';
    }
    var grid = document.getElementById('vh-lib-grid');
    if (grid) grid.innerHTML = libList().slice(0, LIB.shown).map(libItemHTML).join('');
    var more = document.getElementById('vh-lib-more');
    if (more) more.hidden = libList().length <= LIB.shown;
    var chips = document.getElementById('vh-lib-chips');
    if (chips) {
      Array.prototype.forEach.call(chips.children, function (b) {
        b.classList.toggle('on', b.getAttribute('data-f') === LIB.f);
      });
    }
  }
  function libLoad() {
    if (LIB.loading || LIB.items) return;
    LIB.loading = true;
    (async function () {
      try {
        var t = await (await fetch(BASE + 'library/exercises-unified.js', { cache: 'no-store' })).text();
        var m = t.match(/UNIFIED_EXERCISES\s*=\s*(\[[\s\S]*?\]);/);
        if (m) LIB.items = JSON.parse(m[1]) || [];
      } catch (e) { LIB.items = []; }
      LIB.items = LIB.items || [];
      libFill();
      if (current.name === 'exercise') paint('exercise');
    })();
  }
  function screenLibrary(ctx) {
    if (!LIB.items) libLoad();
    var chips = LIB_GROUPS.map(function (g) {
      return '<button type="button" class="vh-lib-c' + (g[0] === LIB.f ? ' on' : '') + '" data-f="' + g[0] + '">' + g[1] + '</button>';
    }).join('');
    return '<div class="vh-head vh-lib-head"><button type="button" class="vh-back" data-vh-back="home-layer" aria-label="' + esc(L('رجوع', 'Back')) + '">' +
      '<svg class="v6-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg></button></div>' +
      '<div class="vh-lib-hero">' + (LIB.items && libCount('gif')
        ? '<span id="vh-lib-n">' + num(libCount('gif')) + '</span><em>' + L('تمرين بفيديو متحرك', 'animated exercises') + '</em>'
        : '<em>' + (LIB.items ? L('لا يوجد تمرين بفيديو متحرك', 'No animated exercises yet') : L('جارٍ التحميل…', 'Loading…')) + '</em>') + '</div>' +
      (libCount('adam') ? '<p class="vh-lib-sub">' + L('و' + num(libCount('adam')) + ' أيضًا بصورة ثابتة.', 'Plus ' + num(libCount('adam')) + ' stills.') + '</p>' : '') +
      '<div class="vh-lib-chips" id="vh-lib-chips">' + chips + '</div>' +
      '<div class="vh-lib-grid" id="vh-lib-grid">' + libList().slice(0, LIB.shown).map(libItemHTML).join('') + '</div>' +
      '<button type="button" class="vh-lib-more" id="vh-lib-more"' + (libList().length <= LIB.shown ? ' hidden' : '') + '>' +
      L('اعرض المزيد', 'Show more') + '</button>';
  }


  /* ============================================================
     تفاصيل التمرين — نفس الأرضية: صورة حقيقية بعرض الشاشة،
     رقم بطل واحد، وبعده وقائع بسطر لكل واحدة.
     ============================================================ */
  var EX = { id: null };
  var CAT_AR = { strength: 'قوة', rehab: 'تأهيل', core: 'وسط الجسم', conditioning: 'لياقة', athletic: 'رياضي',
    mobility: 'حركة', track: 'جري', warmup: 'تسخين', testing: 'اختبار', plyometrics: 'ارتداد', tactical: 'تكتيكي',
    speed: 'سرعة', agility: 'رشاقة', stretching: 'إطالة', cardio: 'كارديو', crossfit: 'كروسفيت', hyrox: 'هايروكس',
    functional: 'وظيفي' };
  var LEVEL_AR = { 1: 'مبتدئ', 2: 'متوسط', 3: 'متقدم' };
  function exFind(id) {
    var list = LIB.items || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function exSame(e) {
    var key = String((e.pm || [])[0] || '').toLowerCase();
    if (!key) return [];
    return (LIB.items || []).filter(function (x) {
      if (x.id === e.id || !x.imgPath || /\.svg$/i.test(String(x.imgPath))) return false;
      return (x.pm || []).map(function (y) { return String(y).toLowerCase(); }).indexOf(key) !== -1;
    });
  }
  function screenExercise(ctx) {
    if (!LIB.items) libLoad();
    var e = exFind(EX.id);
    var back = '<div class="vh-head vh-lib-head"><button type="button" class="vh-back" data-vh-back="library" aria-label="' +
      esc(L('رجوع', 'Back')) + '"><svg class="v6-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
      '<path d="M9 6l6 6-6 6"/></svg></button></div>';
    if (!e) return back + empty('search', L('لا يوجد تمرين مفتوح', 'No exercise open'), L('اختر تمرينًا من المكتبة.', 'Pick one from the library.'), 'library', L('المكتبة', 'Library'));
    var pm = (e.pm || []).map(muscleAr).filter(Boolean);
    var sm = (e.sm || []).map(muscleAr).filter(Boolean);
    var eq = eqAr(e.eq);
    var meta = [CAT_AR[e.cat] || '', LEVEL_AR[e.level] || ''].filter(Boolean).join(' · ');
    var same = exSame(e);
    var facts = '';
    if (pm.length) facts += '<div class="vh-ex-f"><span>' + L('العضلات الأساسية', 'Primary') + '</span><b>' + esc(pm.join(' · ')) + '</b></div>';
    if (sm.length) facts += '<div class="vh-ex-f"><span>' + L('مساندة', 'Secondary') + '</span><b>' + esc(sm.join(' · ')) + '</b></div>';
    if (eq) facts += '<div class="vh-ex-f"><span>' + L('المعدات', 'Equipment') + '</span><b>' + esc(eq) + '</b></div>';
    return back +
      '<img class="vh-ex-img" src="' + esc(exImgSrc(e) || EX_PH) + '" alt="">' +
      '<h1 class="vh-ex-h1">' + esc(lang() === 'en' ? (e.en || e.ar) : (e.ar || e.en)) + '</h1>' +
      (meta ? '<div class="vh-ex-cat">' + esc(meta) + '</div>' : '') +
      '<div class="vh-ex-mini">' +
        (pm.length + sm.length ? '<span>' + num(pm.length + sm.length) + ' ' + L('عضلات', 'muscles') + '</span>' : '') +
        (e.level ? '<span>' + L('مستوى', 'Level') + ' ' + num(e.level) + ' ' + L('من 3', 'of 3') + '</span>' : '') +
      '</div>' +
      (same.length ? '<div class="vh-ex-num">' + num(same.length) + ' <em>' + L('تمرين آخر', 'more exercises') + '</em></div>' +
        '<p class="vh-ex-numline">' + L('يعمل على ' + (pm[0] || '') + ' مثل هذا التمرين',
          'for ' + (pm[0] || '') + ', like this one') + '</p>' : '') +
      '<div class="vh-ex-facts">' + facts + '</div>' +
      (same.length ? '<div class="vh-ex-h2">' + L('تمارين تعمل على العضلة نفسها', 'Same muscle') + '</div>' +
        '<div class="vh-ex-strip">' + same.slice(0, 10).map(function (x) {
        return '<button type="button" class="vh-ex-s" data-vh-ex="' + esc(x.id) + '">' +
          '<img src="' + esc(exImgSrc(x) || EX_PH) + '" alt="" loading="lazy">' +
          '<b>' + esc(lang() === 'en' ? (x.en || x.ar) : (x.ar || x.en)) + '</b></button>';
      }).join('') + '</div>' : '');
  }

  /* ============================================================
     الريجستري + التركيب
     ============================================================ */
  var DEFS = [
    ['home-layer', 'today', 'الرئيسية', 'Home', screenHomeLayer],
    ['search', '', 'بحث شامل', 'Search', screenSearch],
    ['specialists', '', 'متخصصينك', 'Your specialists', screenSpecialists],
    ['tiles', '', 'كل المربعات', 'All tiles', screenTiles],
    ['anatomy', '', 'اكتشف جسمك', 'Explore your body', screenAnatomy],
    ['mechanics', '', 'ميكانيكا الحركة', 'Movement mechanics', screenMechanics],
    ['biomech', '', 'البيوميكانيك ببساطة', 'Biomechanics made simple', screenBiomech],
    ['first4', '', 'أول خطواتك', 'Your first steps', screenFirst4],
    ['commit', '', 'التزامك اليومي', 'Your commitment', screenCommit],
    ['week', '', 'أسبوعك', 'Your week', screenWeek],
    ['friends', '', 'المجتمع', 'Community', function (ctx) { return screenCommunity(ctx, 'friends'); }],
    ['competitions', '', 'المجتمع', 'Community', function (ctx) { return screenCommunity(ctx, 'challenges'); }],
    ['teams', '', 'فرق التدريب', 'Training teams', screenTeams],
    ['course', '', 'جولة سريعة', 'Quick tour', screenCourse],
    ['trial', '', 'تجربتك', 'Your trial', screenTrial],
    ['verify', '', 'تأكيد الإيميل', 'Email confirmation', screenVerify],
    ['notif-compat', '', 'الإشعارات', 'Notifications', screenNotifCompat],
    ['library', '', 'المكتبة', 'Library', screenLibrary],
    ['exercise', '', 'تفاصيل التمرين', 'Exercise', screenExercise]
  ];
  DEFS.forEach(function (x) {
    SCREENS[x[0]] = {
      nav: x[1], cta: false, ar: x[2], en: x[3],
      render: function (ctx) { return x[4](ctx || {}); },
      onMount: function (root, ctx) { wire(root, ctx || {}, x[0]); }
    };
  });

  var current = { name: 'home-layer', data: null, root: null };

  function ctxFor(root) {
    return {
      data: current.data || emptyData(),
      state: (window.AdamV6 && window.AdamV6.state) || {},
      L: L, ico: ic,
      go: function (screen, nav) { goScreen(screen, nav); },
      refresh: function () { paint(current.name); }
    };
  }
  function paintNav(root, nav) {
    if (!nav) return;
    Array.prototype.slice.call(root.querySelectorAll('.v6-nav-item')).forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-nav') === nav);
    });
  }
  function paint(name) {
    var root = current.root;
    if (!root) return;
    var def = SCREENS[name] || SCREENS['home-layer'];
    current.name = SCREENS[name] ? name : 'home-layer';
    var body = root.querySelector('.v6-body');
    if (!body) return;
    var ctx = ctxFor(body);
    current.painting = true;
    body.innerHTML = def.render(ctx);
    try { def.onMount(body, ctx); } catch (e) { if (window.console) console.warn('[v6-home] onMount', e); }
    paintNav(root, def.nav);
    body.setAttribute('data-vh-screen', current.name);
    body.scrollTop = 0;
    current.painting = false;
    if (typeof def.afterPaint === 'function') def.afterPaint(body, ctx);
  }
  function goScreen(screen, nav) {
    if (SCREENS[screen]) { paint(screen); return; }
    if (window.AdamV6 && typeof window.AdamV6.go === 'function') { window.AdamV6.go(screen, nav); current.root = null; return; }
    var R2 = window.AdamV6Router;
    if (R2 && typeof R2.open === 'function') { try { if (R2.open(screen) !== false) return; } catch (e) {} }
    if (window.console) console.warn('[v6-home] لا توجد شاشة v6 لهذا الهدف: ' + screen);
  }

  /* adam-v6.js بيعيد الرسم لوحده لما العدّادات توصل، فبعد كل رسم بتاعه بنرجع نرسم شاشتنا */
  function guard(root) {
    if (current.observer) { try { current.observer.disconnect(); } catch (e) {} }
    current.observer = new MutationObserver(function () {
      if (current.painting) return;
      var body = root.querySelector('.v6-body');
      if (!body) return;
      if (body.getAttribute('data-vh-screen') === current.name) return;
      clearTimeout(current.t);
      current.t = setTimeout(function () { paint(current.name); }, 40);
    });
    current.observer.observe(root, { childList: true, subtree: true });
  }

  var API = {
    screens: SCREENS,
    defs: DEFS,
    load: load,
    go: goScreen,
    /* تركيب كامل: هيكل v6 + الشاشة */
    /* mounted:true يعني هيكل v6 مركوب خلاص من adam-v6.js — بنرسم الطبقة فوقه بس،
       من غير تركيب v6 مرة أخرى. ده مسار التطبيق في index.html. */
    mount: function (el, o) {
      o = o || {};
      current.root = el;
      current.name = o.screen || 'home-layer';
      var def = SCREENS[current.name] || SCREENS['home-layer'];
      var given = !!o.data;
      if (given) current.data = Object.assign(emptyData(), current.data || {}, o.data);
      if (o.mounted) {
        paint(current.name);
        guard(el);
      } else if (window.AdamV6 && typeof window.AdamV6.mount === 'function') {
        window.AdamV6.mount(el, Object.assign({}, o, {
          screen: 'home', nav: def.nav || o.nav || 'today', status: !!o.status
        }));
        paint(current.name);
        guard(el);
      }
      if (!given && !o.freeze) {
        load().then(function (d) {
          current.data = Object.assign(emptyData(), d || {});
          paint(current.name);
          if (typeof o.onData === 'function') o.onData(d);
        }).catch(function () {});
      } else if (typeof o.onData === 'function') {
        o.onData(current.data);
      }
      if (o.freeze) { /* بيانات جاهزة (ديمو/سكرين شوت) — بدون تحميل */ }
      return API;
    },
    setData: function (d) { current.data = d || current.data; paint(current.name); return API; },
    setExercise: function (id) { EX.id = id; return API; },
    current: function () { return current.name; }
  };
  window.AdamV6Home = API;
})();
