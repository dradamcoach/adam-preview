/* ============================================================
   ADAM — لوحة المالك وشاشات الإدارة بالشكل الجديد (v6)
   ------------------------------------------------------------
   ملف مستقل: مابيلمسش app.js ولا adam-v6.js ولا أي شاشة قديمة.
   بيبني شاشاته في طبقة بتاعة نفسه فوق التطبيق، وبياخد بياناته من
   نفس Firestore اللي التطبيق بيقرا منه، وبيعمل نفس الكتابات اللي
   الشاشة القديمة بتعملها بالظبط (نفس أسماء الحقول).

   المداخل:
     window.AdamAdminV6.open('admin')            لوحة التحكم
     window.AdamAdminV6.open('admin','complaints') قسم معيّن
     window.AdamAdminV6.open('exercises')        مكتبة التمارين
     window.__adamNav.go.admin()                  من راوتر التطبيق
   ولو الملف مش متحمّل أو حصل خطأ، كل زرار بيرجع للشاشة القديمة زي ما هو.
   ============================================================ */
(function () {
  'use strict';
  if (window.AdamAdminV6 && window.AdamAdminV6.__v) return;

  var V = 'adm-v6-1';

  /* ---------------- أيقونات (خط واحد، نفس ستايل v6) ---------------- */
  var IC = {
    chart: '<path d="M3 20h18"/><rect x="5" y="11" width="3.5" height="7" rx="1"/><rect x="10.25" y="7" width="3.5" height="11" rx="1"/><rect x="15.5" y="14" width="3.5" height="4" rx="1"/>',
    card: '<rect x="2.6" y="5.4" width="18.8" height="13.2" rx="2.6"/><path d="M2.6 10h18.8"/><path d="M6 14.6h4"/>',
    mail: '<rect x="2.8" y="5" width="18.4" height="14" rx="2.4"/><path d="M3.4 6.6 12 13l8.6-6.4"/>',
    trend: '<path d="M3 17.5 9.2 11l3.6 3.4L21 6.2"/><path d="M15.4 6.2H21v5.4"/>',
    tag: '<path d="M20.4 12.6 12.6 20.4a2 2 0 0 1-2.8 0L3.6 14.2a2 2 0 0 1 0-2.8L11.4 3.6H20a1 1 0 0 1 1 1v7.4a1 1 0 0 1-.6.6z"/><circle cx="16.6" cy="7.4" r="1.3"/>',
    users: '<circle cx="9" cy="8.2" r="3.2"/><path d="M2.8 19.6c.9-3.4 3.4-5.2 6.2-5.2s5.3 1.8 6.2 5.2"/><path d="M16.2 5.6a3 3 0 0 1 0 5.6M17.6 14.9c2.1.5 3.6 2.1 4.2 4.7"/>',
    wallet: '<rect x="2.8" y="6" width="18.4" height="12.4" rx="2.6"/><path d="M2.8 10.4h18.4"/><circle cx="17.2" cy="14.6" r="1.2"/>',
    flag: '<path d="M5 21V4.6c2.4-1.6 4.6-1.6 7 0s4.6 1.6 7 0v8.6c-2.4 1.6-4.6 1.6-7 0s-4.6-1.6-7 0"/>',
    alert: '<path d="M12 4.4 21 19.6H3z"/><path d="M12 9.8v4.2M12 16.6v.1"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.4a3 3 0 0 1 6 0V8"/>',
    box: '<path d="M3.4 7.6 12 3.4l8.6 4.2v8.8L12 20.6 3.4 16.4z"/><path d="M3.4 7.6 12 11.8l8.6-4.2M12 11.8v8.8"/>',
    trophy: '<path d="M7 4.4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.4v1.6A3 3 0 0 0 7 10.6M17 6h2.6v1.6a3 3 0 0 1-2.6 3"/><path d="M12 14.4v3.2M8.6 20h6.8"/>',
    gift: '<rect x="3.4" y="8.6" width="17.2" height="4" rx="1"/><path d="M5 12.6V20h14v-7.4"/><path d="M12 8.6V20"/><path d="M12 8.6C10.6 5.4 9.4 4 7.8 4a2.2 2.2 0 0 0 0 4.4zM12 8.6c1.4-3.2 2.6-4.6 4.2-4.6a2.2 2.2 0 0 1 0 4.4z"/>',
    team: '<circle cx="8" cy="8.6" r="2.8"/><circle cx="16.4" cy="9.6" r="2.2"/><path d="M2.8 19.4c.7-3 3-4.6 5.2-4.6s4.5 1.6 5.2 4.6"/><path d="M14.6 14.8c1.9.1 3.6 1.6 4.2 4.2"/>',
    star: '<path d="m12 3.8 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.6 9.9l5.8-.8z"/>',
    chat: '<path d="M20.6 12.4a7.6 7.6 0 0 1-11 6.8L4.4 20.4l1.2-4.6a7.6 7.6 0 1 1 15-3.4z"/>',
    inbox: '<path d="M3.4 12.6 6 5.4h12l2.6 7.2v6.2a1.4 1.4 0 0 1-1.4 1.4H4.8a1.4 1.4 0 0 1-1.4-1.4z"/><path d="M3.4 12.6h4l1.4 2.4h6.4l1.4-2.4h4"/>',
    lock: '<rect x="4.6" y="10.4" width="14.8" height="9.6" rx="2.4"/><path d="M8 10.4V7.8a4 4 0 0 1 8 0v2.6"/><path d="M12 14.4v2"/>',
    refresh: '<path d="M20.2 12a8.2 8.2 0 1 1-2.5-5.9"/><path d="M20.2 4.2v4.6h-4.6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16"/><path d="M9.4 7V5.4A1.4 1.4 0 0 1 10.8 4h2.4a1.4 1.4 0 0 1 1.4 1.4V7"/><path d="M6.4 7l.8 11.6A1.4 1.4 0 0 0 8.6 20h6.8a1.4 1.4 0 0 0 1.4-1.4L17.6 7"/>',
    edit: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14.4 5.6l4 4"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8 20.4 20.4"/>',
    chevL: '<path d="M14.5 5 7.5 12l7 7"/>',
    chevR: '<path d="M9.5 5 16.5 12l-7 7"/>',
    chevD: '<path d="M5 9.5 12 16.5l7-7"/>',
    phone: '<path d="M6.2 3.8h3l1.4 3.6-2 1.4a10 10 0 0 0 6.6 6.6l1.4-2 3.6 1.4v3a1.8 1.8 0 0 1-2 1.8C10.6 19 5 13.4 4.4 5.8a1.8 1.8 0 0 1 1.8-2z"/>',
    eye: '<path d="M2.6 12S6 5.6 12 5.6 21.4 12 21.4 12 18 18.4 12 18.4 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="3"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
    calendar: '<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2.6"/><path d="M8 3v4M16 3v4M3.4 10.4h17.2"/>',
    image: '<rect x="3" y="4.6" width="18" height="14.8" rx="2.2"/><circle cx="8.4" cy="10" r="1.7"/><path d="M4 17.4l5-5 3.4 3.4L16 12l4 5"/>',
    dumbbell: '<path d="M3 10.5v3M5.6 8v8M18.4 8v8M21 10.5v3"/><path d="M8.6 6.2v11.6M15.4 6.2v11.6M8.6 12h6.8"/>',
    apple: '<path d="M12 8.6c-2.6-1.7-6.4-.6-6.4 4.2 0 4.2 2.6 8.2 4.7 8.2.9 0 1.1-.4 1.7-.4s.8.4 1.7.4c2.1 0 4.7-4 4.7-8.2 0-4.8-3.8-5.9-6.4-4.2z"/><path d="M12 8.6c0-2.1 1-3.6 3.1-4.2"/>',
    pill: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M9 9l6 6"/>',
    ball: '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6c2.6 2.2 4 5.1 4 8.4s-1.4 6.2-4 8.4c-2.6-2.2-4-5.1-4-8.4s1.4-6.2 4-8.4z"/><path d="M3.8 9.6h16.4M3.8 14.4h16.4"/>',
    list: '<path d="M8 6.4h12M8 12h12M8 17.6h12"/><circle cx="4" cy="6.4" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="17.6" r="1"/>',
    spark: '<path d="M12 3.4l1.8 5.2 5.2 1.8-5.2 1.8L12 17.4l-1.8-5.2L5 10.4l5.2-1.8z"/>',
    external: '<path d="M14 4.6h5.4V10"/><path d="M19.4 4.6 11 13"/><path d="M18 14v4.6a1.4 1.4 0 0 1-1.4 1.4H5.4A1.4 1.4 0 0 1 4 18.6V7.4A1.4 1.4 0 0 1 5.4 6H10"/>',
    shield: '<path d="M12 3.4 19 6v6c0 4.2-2.9 7.4-7 8.6-4.1-1.2-7-4.4-7-8.6V6z"/><path d="M9 12.2l2.2 2.2 4-4"/>',
    copy: '<rect x="8.4" y="8.4" width="11.6" height="11.6" rx="2.2"/><path d="M15.6 5.4H6a1.6 1.6 0 0 0-1.6 1.6v9.6"/>',
    pause: '<rect x="7" y="5" width="3.6" height="14" rx="1"/><rect x="13.4" y="5" width="3.6" height="14" rx="1"/>',
    target: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r=".8"/>',
    layers: '<path d="M12 3.6 20.4 8 12 12.4 3.6 8z"/><path d="M3.6 12.6 12 17l8.4-4.4M3.6 16.6 12 21l8.4-4.4"/>'
  };
  function ico(n, cls) {
    return '<svg class="adm-ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>';
  }

  /* ---------------- أدوات DOM ---------------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }
  function html(node, str) { node.innerHTML = str; return node; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
  function btn(label, cls, onClick, iconName) {
    var b = el('button', 'adm-btn ' + (cls || ''));
    b.type = 'button';
    if (iconName) html(b, ico(iconName));
    if (label) b.appendChild(document.createTextNode(label));
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }
  function badge(text, kind) { return el('span', 'adm-badge ' + (kind || ''), text); }
  /* الأرقام بقت لاتينية 0-9 في التطبيق كله (قرار آدم).
     الدالة سايبينها عشان نداءاتها القديمة ما تتكسرش، وبترجّع النص زي ما هو. */
  function digitsAr(s) {
    return String(s === null || s === undefined ? '' : s);
  }
  /* قراية رقم: بنقبل العربي-هندي القديم (اللي اتخزّن قبل التحويل) واللاتيني */
  function toNum(v) {
    var s = String(v === null || v === undefined ? '' : v);
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d)); }).replace(/[^0-9.\-]/g, '');
    var n = Number(s);
    return isFinite(n) ? n : 0;
  }
  function num(n) {
    if (n === null || n === undefined || n === '' || isNaN(Number(n))) return '—';
    return digitsAr(Number(n).toLocaleString('en-US'));
  }
  function money(n) { return num(n) + ' ج.م'; }
  /* عدّ عربي: 1 → «مهمة واحدة» · 2 → «مهمتان» (من غير رقم) · 3-10 → «5 مهام» · 11+ → «15 مهمة» */
  function cnt(n, one, dual, few, many) {
    var k = Number(n);
    if (!isFinite(k)) k = 0;
    k = Math.round(k);
    if (k === 1) return one;
    if (k === 2) return dual;
    if (k >= 3 && k <= 10) return num(k) + ' ' + few;
    return num(k) + ' ' + many;
  }
  function when(iso) {
    if (!iso) return '';
    var s = String(iso);
    var d = new Date(s.length <= 10 ? s + 'T12:00:00' : s);
    if (isNaN(d.getTime())) return s.slice(0, 16).replace('T', ' ');
    var p = function (x) { return String(x).padStart(2, '0'); };
    return d.getFullYear() + '/' + p(d.getMonth() + 1) + '/' + p(d.getDate()) + ' · ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  /* 2026-12-06 → 6 ديسمبر 2026 */
  function dateAr(v) {
    if (!v) return '';
    var s = String(v).slice(0, 10);
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return s;
    return digitsAr(Number(m[3])) + ' ' + MONTHS_AR[Number(m[2]) - 1] + ' ' + digitsAr(m[1]);
  }
  function dayStamp(d) {
    var x = d ? new Date(d) : new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate());
  }
  function ago(iso) {
    var d = new Date(String(iso || ''));
    if (isNaN(d.getTime())) return '';
    var s = Math.max(0, (Date.now() - d.getTime()) / 1000);
    if (s < 3600) return 'من ' + num(Math.max(1, Math.round(s / 60))) + ' دقيقة';
    if (s < 86400) return 'من ' + cnt(Math.round(s / 3600), 'ساعة واحدة', 'ساعتين', 'ساعات', 'ساعة');
    var dd = Math.round(s / 86400);
    if (dd === 1) return 'من يوم';
    if (dd < 30) return 'من ' + cnt(dd, 'يوم واحد', 'يومين', 'أيام', 'يوم');
    return 'من ' + num(Math.round(dd / 30)) + ' شهر';
  }

  /* ---------------- بيانات Firebase ---------------- */
  var SDK = {
    app: 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js',
    fs: 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js',
    auth: 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js'
  };
  var FB = { ready: null, F: null, db: null, auth: null };
  function init() {
    if (FB.ready) return FB.ready;
    FB.ready = (async function () {
      var A = await import(SDK.app);
      var F = await import(SDK.fs);
      var AU = await import(SDK.auth);
      var app = A.getApp();
      FB.F = F;
      FB.db = F.getFirestore(app);
      FB.auth = AU.getAuth(app);
      return FB;
    })();
    return FB.ready;
  }
  function me() {
    try { return String((FB.auth && FB.auth.currentUser && FB.auth.currentUser.email) || '').toLowerCase(); } catch (e) { return ''; }
  }
  /* معرّف المستخدم — مفتاح خريطة doneBy في المهام */
  function myUid() {
    try {
      var u = FB.auth && FB.auth.currentUser;
      if (u && u.uid) return u.uid;
    } catch (e) { /* عادي */ }
    if (window.currentUser && window.currentUser.uid) return String(window.currentUser.uid);
    return me();
  }
  /* إشعار مهمة: مستند في notifications بس، من غير push (push مش متظبط) */
  async function notifyTask(to, title, dueText, taskId) {
    var list = (Array.isArray(to) ? to : [to]).map(function (x) { return String(x || '').trim().toLowerCase(); }).filter(Boolean);
    if (!list.length) return 0;
    var tpl = NT.task_new, from = me(), text = {}, made = 0;
    ['ar', 'en'].forEach(function (k) { text[k] = { t: fill(tpl[k][0], { t: title, d: dueText }), b: fill(tpl[k][1], { t: title, d: dueText }) }; });
    var createdAt = new Date().toISOString();
    for (var i = 0; i < list.length; i++) {
      if (list[i] === from) continue;
      try {
        await DB.add('notifications', { to: list[i], from: from, type: 'task_new', text: text, target: 'tasks', about: taskId || '', aboutName: title, createdAt: createdAt, read: false });
        made++;
      } catch (e) { /* نكمّل */ }
    }
    return made;
  }
  async function token() {
    try { var u = FB.auth && FB.auth.currentUser; return u ? await u.getIdToken() : ''; } catch (e) { return ''; }
  }

  /* مهلة لكل قراءة: بدل ما الشاشة تفضل «جارٍ…» للأبد لما الاتصال يعلّق */
  function withTimeout(p, ms) {
    return new Promise(function (resolve, reject) {
      var t = setTimeout(function () { var e = new Error('timeout'); e.code = 'timeout'; reject(e); }, ms);
      Promise.resolve(p).then(function (v) { clearTimeout(t); resolve(v); }, function (e) { clearTimeout(t); reject(e); });
    });
  }

  var DB = {
    /* قراية مجموعة مع إعادة محاولة: فشل لحظي (شبكة/جلسة) مايوصلش للمستخدم كـ«—»
       غير بعد محاولتين (600ms بينهم)، وكل محاولة ليها مهلة 8 ثواني. */
    all: async function (name, tries) {
      await init();
      tries = tries || 2;
      try {
        var snap = await withTimeout(FB.F.getDocs(FB.F.collection(FB.db, name)), 8000);
        return snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
      } catch (e) {
        if (tries <= 1) throw e;
        await new Promise(function (r) { setTimeout(r, 600 * (4 - tries)); });
        return DB.all(name, tries - 1);
      }
    },
    one: async function (name, id) {
      await init();
      var d = await withTimeout(FB.F.getDoc(FB.F.doc(FB.db, name, id)), 8000);
      return d.exists() ? Object.assign({ id: d.id }, d.data()) : null;
    },
    upd: async function (name, id, obj) {
      await init();
      await FB.F.updateDoc(FB.F.doc(FB.db, name, id), obj);
    },
    set: async function (name, id, obj, merge) {
      await init();
      await FB.F.setDoc(FB.F.doc(FB.db, name, id), obj, merge ? { merge: true } : undefined);
    },
    del: async function (name, id) {
      await init();
      await FB.F.deleteDoc(FB.F.doc(FB.db, name, id));
    },
    add: async function (name, obj) {
      await init();
      var r = await FB.F.addDoc(FB.F.collection(FB.db, name), obj);
      return r.id;
    },
  };
  function noField() { return FB.F ? FB.F.deleteField() : null; }

  function errText(e) {
    var code = (e && (e.code || '')) || '';
    var msg = (e && e.message) || '';
    if (code.indexOf('permission-denied') !== -1) return 'لا توجد صلاحية لهذه العملية — تأكد من تسجيل الدخول بحساب صاحب المنصة وتأكيد البريد الإلكتروني.';
    if (code.indexOf('unavailable') !== -1 || code.indexOf('network') !== -1) return 'لا يوجد اتصال بالخادم — أعد المحاولة.';
    if (code.indexOf('not-found') !== -1) return 'هذا العنصر غير موجود (ربما تم حذفه).';
    if (code.indexOf('timeout') !== -1) return 'الخادم مبيردش — الاتصال بطيء أو مقطوع. جرّب تاني.';
    if (code.indexOf('failed-precondition') !== -1) return 'تتطلب العملية فهرساً أو شرطاً ناقصاً في قاعدة البيانات.';
    return msg || 'حدثت مشكلة، أعد المحاولة.';
  }

  /* ---------------- توست + تأكيد ---------------- */
  var toastTimer = 0;
  function toast(msg, bad) {
    var box = document.querySelector('.adm-toast');
    if (!box) { box = el('div', 'adm-toast'); document.body.appendChild(box); }
    clear(box);
    box.appendChild(el('div', bad ? 'bad' : '', msg));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (box && box.parentNode) box.parentNode.removeChild(box); }, bad ? 5200 : 2600);
  }
  /* توست فيه زرار «تراجع» — للأفعال اللي بتتم فورًا ومحتاجة فرصة رجوع */
  function undoToast(msg, ms, onUndo) {
    var box = document.querySelector('.adm-toast');
    if (!box) { box = el('div', 'adm-toast'); document.body.appendChild(box); }
    clear(box);
    var row = el('div', 'adm-toast-undo');
    row.appendChild(el('span', '', msg));
    var b = el('button', 'adm-undo', 'تراجع');
    b.type = 'button';
    b.addEventListener('click', function () {
      if (box && box.parentNode) box.parentNode.removeChild(box);
      try { onUndo(); } catch (e) { toast('مقدرتش أرجّع الطلب', true); }
    });
    row.appendChild(b);
    box.appendChild(row);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (box && box.parentNode) box.parentNode.removeChild(box); }, ms || 5000);
  }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise(function (resolve) {
      var wrap = el('div', 'adm-modal');
      var box = el('div', 'adm-modal-box');
      box.appendChild(el('h3', '', title));
      if (text) box.appendChild(el('p', '', text));
      var row = el('div', 'adm-row-act');
      var cancel = btn('إلغاء', '', function () { done(false); });
      var ok = btn(okLabel || 'تأكيد', danger ? 'dan' : 'pri', function () { done(true); });
      row.append(cancel, ok);
      box.appendChild(row);
      wrap.appendChild(box);
      wrap.addEventListener('click', function (e) { if (e.target === wrap) done(false); });
      function done(v) { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); resolve(v); }
      document.body.appendChild(wrap);
      setTimeout(function () { try { ok.focus(); } catch (e) {} }, 30);
    });
  }
  /* تنفيذ فعل: تعطيل الزرار، رسالة خطأ واضحة، وإعادة التحميل */
  function act(b, fn) {
    return async function (ev) {
      if (b) b.disabled = true;
      try { await fn(ev); }
      catch (e) { toast(errText(e), true); }
      finally { if (b) b.disabled = false; }
    };
  }

  /* ---------------- إشعارات (نفس شكل إشعارات التطبيق) ---------------- */
  var NT = {
    complaint_reply: { ar: ['رد فريق ADAM على شكوتك', 'تم تحديث شكواك. افتح «شكاويي» لقراءة الرد.'], en: ['The ADAM team replied to your complaint', 'Your complaint was updated — open it to read the reply.'] },
    redeem_ok: { ar: ['تمت الموافقة على جائزتك', '«{t}» — سيتواصل معك فريق ADAM'], en: ['Your reward was approved', '“{t}” — the ADAM team will contact you'] },
    redeem_no: { ar: ['طلب الجايزة', 'لم يُقبل طلب «{t}». للتفاصيل تواصل مع فريق ADAM.'], en: ['Reward request', '“{t}” was not approved. Contact the ADAM team for details.'] },
    bonus_gift: { ar: ['نقط هدية', '+{n} نقطة من فريق ADAM'], en: ['Bonus points', '+{n} points from the ADAM team'] },
    friend_ok_admin: { ar: ['أصبحتما صديقين', 'تمت الموافقة على طلب الصداقة. افتح أصدقاءك'], en: ['You are friends now', 'Your friend request was approved — open your friends'] },
    chal_win: { ar: ['مبروك! مركز #{r}', '{t} — {p}'], en: ['Congrats! rank #{r}', '{t} — {p}'] },
    chal_done: { ar: ['أتممت هدف المسابقة', '{t} — +{x} نقطة'], en: ['Challenge goal reached', '{t} — +{x} points'] },
    payment_ok: { ar: ['تم تأكيد اشتراكك', 'تم تفعيل وصولك. أهلاً بك في ADAM'], en: ['Subscription confirmed', 'Your access is active. Welcome to ADAM'] },
    payment_no: { ar: ['طلب الدفع', 'طلب الدفع يحتاج مراجعة. سيتواصل معك فريق ADAM.'], en: ['Payment request', 'Your payment needs a review. The ADAM team will contact you.'] },
    task_new: { ar: ['مهمة جديدة لك', '«{t}» — موعدها {d}'], en: ['A new task for you', '“{t}” — due {d}'] }
  };
  function fill(str, p) {
    return String(str || '').replace(/\{(\w+)\}/g, function (m, k) { return (p && p[k] !== undefined) ? String(p[k]) : m; });
  }
  async function pushNotify(id) {
    try {
      var cfg = await DB.one('settings', 'public');
      if (!cfg || !cfg.url) return;
      var idToken = await token();
      if (!idToken) return;
      await fetch(cfg.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'push', idToken: idToken, id: id }) });
    } catch (e) { /* الإشعار في الجرس كفاية */ }
  }
  async function notify(to, type, params) {
    var list = (Array.isArray(to) ? to : [to]).map(function (x) { return String(x || '').trim().toLowerCase(); }).filter(Boolean);
    if (!list.length) return 0;
    var tpl = NT[type];
    if (!tpl) return 0;
    var from = me();
    var text = {};
    ['ar', 'en'].forEach(function (k) {
      text[k] = { t: fill(tpl[k][0], params), b: fill(tpl[k][1], params) };
    });
    var createdAt = new Date().toISOString(), made = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i] === from) continue;
      try {
        var id = await DB.add('notifications', { to: list[i], from: from, type: type, text: text, target: '', about: '', aboutName: '', createdAt: createdAt, read: false });
        made++;
        if (id) pushNotify(id);
      } catch (e) { /* نكمّل */ }
    }
    return made;
  }

  /* ---------------- الطبقة والراوتر ---------------- */
  var layer = null, wrapEl = null, mainEl = null, railEl = null;
  var curScreen = '', curSection = '';
  var SCREENS = {};
  var ADM_SECTIONS = [];

  function defSection(key, label, icon, render) { ADM_SECTIONS.push({ key: key, label: label, icon: icon, render: render }); }
  function q(sel) { return layer ? layer.querySelector(sel) : null; }

  function build() {
    if (layer) return;
    layer = el('div', 'adm');
    layer.id = 'adam-admin-v6';
    layer.setAttribute('dir', 'rtl');
    var top = el('div', 'adm-top');
    var brand = el('div', 'adm-brand');
    brand.appendChild(el('span', 'adm-logo', 'ADAM'));
    var ttl = el('div', 'adm-ttl');
    ttl.appendChild(el('b', '', 'لوحة التحكم'));
    ttl.appendChild(el('small', '', ''));
    var acts = el('div', 'adm-top-act');
    var refreshBtn = el('button', 'adm-iconbtn');
    refreshBtn.type = 'button'; refreshBtn.title = 'تحديث'; refreshBtn.setAttribute('aria-label', 'تحديث');
    html(refreshBtn, ico('refresh'));
    refreshBtn.addEventListener('click', function () { renderScreen(); });
    var closeBtn = el('button', 'adm-iconbtn');
    closeBtn.type = 'button'; closeBtn.title = 'رجوع للتطبيق'; closeBtn.setAttribute('aria-label', 'رجوع');
    html(closeBtn, ico('x'));
    closeBtn.addEventListener('click', close);
    acts.append(refreshBtn, closeBtn);
    top.append(brand, ttl, acts);
    layer.appendChild(top);
    wrapEl = el('div', 'adm-wrap');
    layer.appendChild(wrapEl);
    watchDigits();
    layer._ttl = ttl;
    document.body.appendChild(layer);
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey, true);
  }
  function onKey(e) {
    if (!layer || layer.style.display === 'none') return;
    if (e.key === 'Escape') {
      var modal = document.querySelector('.adm-modal');
      if (modal) return;
      close();
    }
  }
  function close() {
    if (!layer) return;
    layer.style.display = 'none';
    document.documentElement.style.overflow = '';
    document.body.classList.remove('adm-on');
  }
  /* ---------------- بوابة الصلاحية ----------------
     شاشات الإدارة كانت بتفتح لأي حساب داخل (راوتر v6 بيسجّلها للكل)،
     والبيانات كانت بتترفض من القواعد فبتطلع شاشات فاضية. البوابة هنا
     بتسمح لصاحب المنصة أو عضو الفريق الإداري (isAdminTeam) بس. */
  var OWNER_EMAIL = 'dra3nany@gmail.com'; /* نفس COACH_EMAIL في firebase-config.js */
  function denyAdmin(msg) {
    toast(msg || 'لوحة التحكم لحساب صاحب المنصة أو الفريق الإداري فقط.', true);
    /* من شاشة v6: نرجع للرئيسية بدل ما نسيب شاشة فاضية */
    /* ممنوع نطرده من الشاشة اللي واقف عليها: رسالة بس، ويفضل مكانه */
    try { if (window.AdamV6 && typeof window.AdamV6.go === 'function' && false) window.AdamV6.go('home'); } catch (e) { /* عادي */ }
  }
  function open(key, sec) {
    var email = String((window.__ADAM_USER_EMAIL || me() || '')).toLowerCase();
    if (!email) { denyAdmin('سجّل الدخول الأول.'); return; }
    if (email === OWNER_EMAIL) { openNow(key, sec); return; }
    try {
      var cs = window.AdamCoach && window.AdamCoach.state;
      if (cs && cs.ready && (cs.isAdmin === true || cs.isCoach === true)) { openNow(key, sec); return; }
    } catch (eC) {}
    var tries = 0;
    (function ask() {
      tries++;
      DB.one('providers', email).then(function (p) {
        if (p && p.isAdminTeam === true) openNow(key, sec);
        else denyAdmin('');
      }).catch(function () {
        if (tries < 2) { setTimeout(ask, 900); return; }
        denyAdmin('تعذّر التحقق من صلاحيتك — جرّب تاني.');
      });
    })();
  }
  function openNow(key, sec) {
    build();
    curScreen = SCREENS[key] ? key : 'admin';
    curSection = sec || '';
    var s = SCREENS[curScreen];
    layer._ttl.querySelector('b').textContent = s.title;
    layer._ttl.querySelector('small').textContent = s.sub || '';
    wrapEl.className = 'adm-wrap' + (s.wide ? '' : ' narrow');
    layer.style.display = 'block';
    document.body.classList.add('adm-on');
    layer.scrollTop = 0;
    renderScreen();
  }
  function renderScreen() {
    if (!layer) return;
    clear(wrapEl);
    railEl = null; mainEl = null;
    var s = SCREENS[curScreen];
    if (!s) return;
    if (s.render) {
      mainEl = el('div', 'adm-main');
      wrapEl.appendChild(mainEl);
      Promise.resolve()
        .then(function () { return s.render(mainEl); })
        .catch(function (e) { clear(mainEl); mainEl.appendChild(errBox(e, renderScreen)); });
      return;
    }
    renderAdminShell();
  }

  /* شبكة الأمان القديمة (تحويل الأرقام وقت العرض) اتقفلت بقرار آدم */
  /* اتقفل: الأرقام بقت لاتينية 0-9 (قرار آدم)، فمفيش تحويل وقت العرض خلاص. */
  function localizeDigits(root) { return root; }
  /* اتقفل مع localizeDigits: مفيش مراقب تحويل أرقام */
  function watchDigits() { return; }

  /* ستايل العناصر الجديدة (منسدلة الأقسام، الشرائح، توست التراجع، بانر التنبيه).
     بيتحقن من الـJS عشان ملف الـCSS ما يتلمسش. */
  function injectUiCss() {
    if (typeof document === 'undefined' || document.getElementById('adm-ui-extra')) return;
    var st = document.createElement('style');
    st.id = 'adm-ui-extra';
    st.textContent = [
      '.adm-rail-list{display:flex;flex-direction:column;gap:3px}',
      '.adm-nav{display:none}',
      '@media (max-width:900px){',
      '.adm-rail{position:static;max-height:none;display:block;overflow:visible;padding:7px;border-radius:var(--r2)}',
      '.adm-rail-list{display:none}',
      '.adm-nav{display:flex;align-items:center;gap:9px;position:relative;padding:11px 13px;border:1px solid var(--line2);border-radius:var(--r2);background:rgba(255,255,255,.05)}',
      '.adm-nav .adm-ico{width:18px;height:18px;color:var(--green);flex:0 0 auto}',
      '.adm-nav .adm-navlbl{flex:0 0 auto;white-space:nowrap;font-size:12px;font-weight:700;color:var(--mut);letter-spacing:.2px}',
      '.adm-nav select{appearance:none;-webkit-appearance:none;width:100%;background:transparent;border:0;color:var(--txt);font:inherit;font-weight:700;font-size:15px;padding-inline-end:16px;outline:none}',
      '.adm-nav select option{background:#08131c;color:#eef7f4}',
      '.adm-nav::after{content:"";position:absolute;inset-inline-start:18px;top:50%;margin-top:-2px;border:5px solid transparent;border-top-color:var(--mut);pointer-events:none}',
      '}',
      '.adm-chips.is-sel{display:block}',
      '.adm-pick{width:100%;appearance:none;-webkit-appearance:none;background:rgba(255,255,255,.05);border:1px solid var(--line2);color:var(--txt);font:inherit;font-size:14px;padding:10px 12px;border-radius:var(--r3);direction:rtl}',
      '.adm-pick option{background:#08131c;color:#eef7f4}',
      '.adm-chips-more{display:block;margin:8px auto 0;font-size:13px;color:var(--green);padding:6px 14px;border:1px solid rgba(60,232,132,.3);border-radius:999px;background:rgba(60,232,132,.08)}',
      '.adm-toast-undo{display:flex;align-items:center;gap:10px;pointer-events:auto}',
      '.adm-toast-undo .adm-undo{background:rgba(60,232,132,.18);border:1px solid rgba(60,232,132,.45);color:#d8ffe8;border-radius:999px;padding:5px 12px;font-size:13px;font-weight:700}',
      '.adm-warnbox{display:flex;flex-direction:column;gap:8px;align-items:flex-start;border:1px solid rgba(255,176,58,.45);background:rgba(255,176,58,.10);border-radius:var(--r2);padding:12px 14px;margin:0 0 12px}',
      '.adm-warnbox b{color:#ffd79a}',
      '.adm-warnbox p{margin:0;font-size:13px;color:#e8d8bd}'
    ].join('');
    document.head.appendChild(st);
  }

  /* شرائح الفلاتر: لحد 12 شريحة بتلتف وبعد سطرين بنحط «المزيد»، وأكتر من 12 بتبقى منسدلة.
     مفيش قص ولا سكرول مخفي في أي حالة. */
  function clampChips(root) {
    if (!root) return;
    var boxes = [].slice.call(root.querySelectorAll('.adm-chips'));
    boxes.forEach(function (box) {
      if (box.getAttribute('data-chips') === 'done') return;
      clampOneChips(box);
    });
  }
  function clampOneChips(box) {
    box.setAttribute('data-chips', 'done');
    var chips = [].slice.call(box.querySelectorAll('.adm-chip'));
    if (chips.length < 3) return;
    if (chips.length > 12) {
      var sel = el('select', 'adm-pick');
      chips.forEach(function (c, i) {
        var o = el('option', '', c.textContent.replace(/\s+/g, ' ').trim());
        o.value = String(i);
        if (c.className.indexOf(' on') > -1) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', function () {
        var c = chips[Number(sel.value)];
        if (c) c.click();
      });
      var wrapSel = el('div', 'adm-chips is-sel');
      wrapSel.appendChild(sel);
      if (box.parentNode) box.parentNode.replaceChild(wrapSel, box);
      return;
    }
    var rows = [];
    chips.forEach(function (c) { if (rows.indexOf(c.offsetTop) < 0) rows.push(c.offsetTop); });
    if (rows.length <= 2) return;
    var rowH = chips[0].offsetHeight + 6;
    box.style.maxHeight = (rowH * 2) + 'px';
    box.style.overflow = 'hidden';
    var more = el('button', 'adm-chips-more', 'المزيد (' + num(chips.length) + ')');
    more.type = 'button';
    var open = false;
    more.addEventListener('click', function () {
      open = !open;
      box.style.maxHeight = open ? 'none' : (rowH * 2) + 'px';
      box.style.overflow = open ? 'visible' : 'hidden';
      more.textContent = open ? 'أقل' : ('المزيد (' + num(chips.length) + ')');
    });
    if (box.parentNode) box.parentNode.insertBefore(more, box.nextSibling);
  }

  /* ---------------- هيكل لوحة التحكم ---------------- */
  function renderAdminShell() {
    var shell = el('div', 'adm-shell');
    railEl = el('nav', 'adm-rail');
    mainEl = el('div', 'adm-main');
    shell.append(railEl, mainEl);
    wrapEl.appendChild(shell);
    injectUiCss();
    if (window.MutationObserver && !mainEl._chipObs) {
      mainEl._chipObs = new MutationObserver(function () {
        if (mainEl._chipPend) return;
        mainEl._chipPend = true;
        requestAnimationFrame(function () { mainEl._chipPend = false; try { clampChips(mainEl); } catch (e) { /* عادي */ } });
      });
      mainEl._chipObs.observe(mainEl, { childList: true, subtree: true });
    }
    var key = curSection || (ADM_SECTIONS[0] && ADM_SECTIONS[0].key);
    if (!key) return;
    showSection(key);
  }
  function paintRail() {
    if (!railEl) return;
    clear(railEl);
    var cur = null;
    ADM_SECTIONS.forEach(function (s) { if (s.key === curSection) cur = s; });
    /* 19 قسم مش هيلتفّوا على موبايل: منسدلة بتعرض القسم الحالي وتفتح الباقي.
       على الشاشات الكبيرة الشريط الجانبي بيفضل زي ما هو. */
    var nav = el('div', 'adm-nav');
    var nic = el('span', 'adm-ico');
    html(nic, ico((cur && cur.icon) || 'list'));
    /* التسمية الثابتة بتقول إن دي قائمة تنقّل، مش عنوان القسم اللي تحتها */
    var sel = el('select', '');    ADM_SECTIONS.forEach(function (s) {
      var o = el('option', '', s.label);
      o.value = s.key;
      if (s.key === curSection) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () { showSection(sel.value); });
    nav.append(nic, el('small', 'adm-navlbl', 'الأقسام'), sel);
    railEl.appendChild(nav);

    var list = el('div', 'adm-rail-list');
    ADM_SECTIONS.forEach(function (s) {
      var b = el('button', 'adm-rail-b' + (s.key === curSection ? ' on' : ''));
      b.type = 'button';
      html(b, ico(s.icon || 'list'));
      b.appendChild(el('span', '', s.label));
      b.addEventListener('click', function () { showSection(s.key); });
      list.appendChild(b);
    });
    railEl.appendChild(list);
  }
  async function showSection(key) {
    var def = null;
    for (var i = 0; i < ADM_SECTIONS.length; i++) { if (ADM_SECTIONS[i].key === key) def = ADM_SECTIONS[i]; }
    if (!def || !mainEl) return;
    curSection = key;
    paintRail();
    clear(mainEl);
    var sk = el('div');
    for (var j = 0; j < 3; j++) sk.appendChild(el('div', 'adm-skel'));
    mainEl.appendChild(sk);
    try { layer.scrollTop = 0; } catch (e) { /* عادي */ }
    try { await def.render(mainEl); }
    catch (e) { clear(mainEl); mainEl.appendChild(errBox(e, function () { showSection(key); })); }
  }

  /* ---------------- عناصر مشتركة ---------------- */
  function secHead(main, title, sub, actions) {
    var sec = el('div', 'adm-sec');
    var h = el('div', 'adm-h');
    var box = el('div');
    box.appendChild(el('h2', '', title));
    if (sub) box.appendChild(el('p', '', sub));
    h.appendChild(box);
    if (actions && actions.length) {
      var row = el('div', 'adm-row-act');
      actions.forEach(function (a) { if (a) row.appendChild(a); });
      h.appendChild(row);
    }
    sec.appendChild(h);
    main.appendChild(sec);
    return sec;
  }
  function errBox(e, retry) {
    var box = el('div', 'adm-empty');
    html(box, ico('alert', 'lg'));
    box.appendChild(el('b', '', 'لم أستطع تحميل القسم'));
    box.appendChild(el('p', '', errText(e)));
    if (retry) box.appendChild(btn('أعد المحاولة', 'sm', retry));
    return box;
  }
  function emptyBox(icon, title, text, action) {
    var box = el('div', 'adm-empty');
    html(box, ico(icon || 'inbox', 'lg'));
    box.appendChild(el('b', '', title));
    if (text) box.appendChild(el('p', '', text));
    if (action) box.appendChild(action);
    return box;
  }
  function field(label, input) {
    var f = el('label', 'adm-field');
    f.appendChild(el('span', '', label));
    f.appendChild(input);
    return f;
  }
  function input(value, ph, type) {
    var i = el('input', 'adm-in');
    /* نوع number بيرفض الأرقام العربية، فبنستخدم text + inputMode ونقرا بـ toNum */
    if (type === 'number') { i.type = 'text'; i.inputMode = 'numeric'; }
    else i.type = type || 'text';
    var raw = value === undefined || value === null ? '' : String(value);
    /* بنحوّل لعربي-هندي بس القيم اللي مفيهاش حروف لاتينية (أسماء وأرقام) —
       لينكات وإيميلات بتفضل زي ما هي عشان ما تتكتبش غلط */
    if (raw !== '' && type !== 'date' && !/[A-Za-z]/.test(raw)) i.value = digitsAr(raw);
    else if (value !== undefined && value !== null) i.value = value;
    if (ph) i.placeholder = ph;
    return i;
  }
  function textarea(value, ph, rows) {
    var i = el('textarea', 'adm-ta');
    if (value !== undefined && value !== null) i.value = value;
    if (ph) i.placeholder = ph;
    if (rows) i.rows = rows;
    return i;
  }
  function select(options, value) {
    var s = el('select', 'adm-sel');
    (options || []).forEach(function (o) {
      var op = el('option', '', o.label);
      op.value = String(o.value);
      if (String(o.value) === String(value)) op.selected = true;
      s.appendChild(op);
    });
    return s;
  }
  /* تاريخ بثلاث قوايم عربي-هندي (بدل حقل التاريخ اللاتيني بتاع المتصفح) */
  function dateField(labelText, value, onChange) {
    var wrap = el('label', 'adm-field');
    wrap.appendChild(el('span', '', labelText));
    var row = el('div', 'adm-date3');
    var raw = String(value || '').slice(0, 10);
    var parts = raw.split('-');
    var y0 = Number(parts[0]) || new Date().getFullYear();
    var m0 = Number(parts[1]) || (new Date().getMonth() + 1);
    var d0 = Number(parts[2]) || new Date().getDate();
    var days = [];
    for (var i = 1; i <= 31; i++) days.push({ value: String(i), label: num(i) });
    var years = [];
    for (var y = y0 - 2; y <= y0 + 6; y++) years.push({ value: String(y), label: num(y) });
    var dSel = select(days, String(d0));
    var mSel = select(MONTHS_AR.map(function (m, ix) { return { value: String(ix + 1), label: m }; }), String(m0));
    var ySel = select(years, String(y0));
    dSel.title = 'اليوم'; mSel.title = 'الشهر'; ySel.title = 'السنة';
    row.append(dSel, mSel, ySel);
    wrap.appendChild(row);
    function maxDays() {
      var yy = Number(ySel.value), mm = Number(mSel.value);
      return new Date(yy, mm, 0).getDate();
    }
    function fire() {
      var mx = maxDays();
      if (Number(dSel.value) > mx) dSel.value = String(mx);
      if (!onChange) return;
      var mm = Number(mSel.value), dd = Number(dSel.value);
      onChange(ySel.value + '-' + (mm < 10 ? '0' : '') + mm + '-' + (dd < 10 ? '0' : '') + dd);
    }
    dSel.addEventListener('change', fire);
    mSel.addEventListener('change', fire);
    ySel.addEventListener('change', fire);
    wrap.getValue = function () {
      var mm = Number(mSel.value), dd = Number(dSel.value);
      return ySel.value + '-' + (mm < 10 ? '0' : '') + mm + '-' + (dd < 10 ? '0' : '') + dd;
    };
    return wrap;
  }
  function checkbox(label, checked) {
    var l = el('label', 'adm-check');
    var c = el('input');
    c.type = 'checkbox';
    c.checked = !!checked;
    l.append(c, el('span', '', label));
    l.input = c;
    return l;
  }
  function kpis(items) {
    var g = el('div', 'adm-kpis');
    items.forEach(function (k) {
      var c = el('div', 'adm-kpi ' + (k.kind || ''));
      c.appendChild(el('small', '', k.label));
      c.appendChild(el('b', '', k.value));
      /* خانة الملاحظة موجودة في كل كارت حتى لو فاضية، عشان الأرقام تقف على سطر واحد */
      c.appendChild(el('i', '', k.note || ''));
      g.appendChild(c);
    });
    return g;
  }
  function readAll(names) {
    var out = {};
    return Promise.all(names.map(function (n) {
      return DB.all(n).then(function (rows) { out[n] = rows; }).catch(function () { out[n] = null; });
    })).then(function () { return out; });
  }
  function newerThan(rows, since) {
    return (rows || []).filter(function (r) { return String(r.createdAt || '') >= since; }).length;
  }
  var PLAN_DURATIONS = [1, 3, 6, 12];
  function durationLabel(m) { return m === 1 ? 'شهر' : m === 3 ? '3 شهور' : m === 6 ? '6 شهور' : m === 12 ? 'سنة' : num(m) + ' شهور'; }
  var PROV = null;
  async function prov() { if (!PROV) { try { PROV = await import('./providers.js'); } catch (e) { PROV = { SPECIALTIES: {} }; } } return PROV; }
  function specName(P, key) {
    var s = P && P.SPECIALTIES && P.SPECIALTIES[key];
    return s ? (s.ar || s.en || key) : key;
  }

  /* ============================================================
     1) تقرير اليوم
     ============================================================ */
  var reportDays = 1;
  var REPORT_SRC = { clients: 'العملاء', leads: 'رسائل التواصل', injuryReports: 'بلاغات الإصابة', consultRequests: 'طلبات الاستشارة', storeOrders: 'طلبات المتجر', providers: 'المتخصصين' };
  function joinedIso(c) {
    if (c.createdAt) return String(c.createdAt);
    return c.trialStartedAt ? String(c.trialStartedAt).slice(0, 10) + 'T23:59:59Z' : '';
  }
  async function secReport(main) {
    clear(main);
    var rangeBtn = btn(reportDays === 1 ? 'تقرير الأسبوع' : 'تقرير اليوم', 'sm', function () { reportDays = reportDays === 1 ? 7 : 1; secReport(main); });
    var refreshBtn = btn('حدّث', 'sm', function () { secReport(main); }, 'refresh');
    /* اسم القسم بقى في قائمة التنقّل فوق، فالعنوان هنا بيقول المدى بدل ما يكرره */
    var sec = secHead(main, reportDays === 1 ? 'آخر 24 ساعة' : 'آخر 7 أيام', 'الجديد وما يحتاج تدخلاً', [rangeBtn, refreshBtn]);

    var since = new Date(Date.now() - reportDays * 86400000).toISOString();
    var d = await readAll(['clients', 'leads', 'injuryReports', 'consultRequests', 'storeOrders', 'providers']);
    var failed = Object.keys(d).filter(function (k) { return d[k] === null; });
    var bad = function (k) { return d[k] === null; };
    /* الجمع العربي: ١ مفرد، ٢ مثنى، ٣-١٠ جمع، ١١+ مفرد منصوب */
    var pl = function (n, f) {
      if (n === 2) return f[1];
      if (n >= 3 && n <= 10) return num(n) + ' ' + f[2];
      if (n >= 11) return num(n) + ' ' + f[3];
      return num(n) + ' ' + f[0];
    };
    var val = function (n, src, f) { return src.some(bad) ? '—' : pl(n, f); };
    var clients = d.clients || [], leads = d.leads || [], injuries = d.injuryReports || [], consults = d.consultRequests || [], orders = d.storeOrders || [], providers = d.providers || [];

    sec.appendChild(kpis([
      { label: 'عملاء جدد', value: val(clients.filter(function (c) { return joinedIso(c) >= since; }).length, ['clients'], ['عميل', 'عميلان', 'عملاء', 'عميلًا']) },
      { label: 'رسائل تواصل جديدة', value: val(newerThan(leads, since), ['leads'], ['رسالة', 'رسالتان', 'رسائل', 'رسالة']) },
      { label: 'بلاغات إصابة جديدة', value: val(newerThan(injuries, since), ['injuryReports'], ['بلاغ', 'بلاغان', 'بلاغات', 'بلاغًا']) },
      { label: 'طلبات استشارة جديدة', value: val(newerThan(consults, since), ['consultRequests'], ['طلب', 'طلبان', 'طلبات', 'طلبًا']) },
      { label: 'طلبات متجر جديدة', value: val(newerThan(orders, since), ['storeOrders'], ['طلب', 'طلبان', 'طلبات', 'طلبًا']) },
      { label: 'إجمالي العملاء', value: val(clients.length, ['clients'], ['عميل', 'عميلان', 'عملاء', 'عميلًا']), note: 'على المنصة' }
    ]));

    var alerts = [];
    var pendInj = injuries.filter(function (r) { return (r.status || 'requested') === 'requested'; }).length;
    var pendCons = consults.filter(function (r) { return (r.status || 'pending') === 'pending'; }).length;
    var newLeads = leads.filter(function (l) { return !l.contacted && !l.accepted; }).length;
    var pendPay = clients.concat(providers).filter(function (x) { return x.pendingPayment && x.pendingPayment.status === 'submitted'; }).length;
    var newOrders = orders.filter(function (o) { return (o.status || 'new') === 'new'; }).length;
    /* نفس قاعدة الجمع بتاعة الكروت: ٢ مثنى، ٣-١٠ جمع، والباقي مفرد */
    var alertText = function (n, one, two, few) { return n === 2 ? two : (n >= 3 && n <= 10 ? few : one); };
    if (pendPay) alerts.push({ n: pendPay, text: alertText(pendPay, 'طلب دفع بانتظار موافقتك', 'طلبا دفع بانتظار موافقتك', 'طلبات دفع بانتظار موافقتك'), sec: 'payments' });
    if (newLeads) alerts.push({ n: newLeads, text: alertText(newLeads, 'رسالة تواصل لم يُتابَع الرد عليها', 'رسالتا تواصل لم يُتابَع الرد عليهما', 'رسائل تواصل لم يُتابَع الرد عليها'), sec: 'leads' });
    if (newOrders) alerts.push({ n: newOrders, text: alertText(newOrders, 'طلب متجر لم يُؤكَّد بعد', 'طلبا متجر لم يُؤكَّدا بعد', 'طلبات متجر لم تُؤكَّد بعد'), sec: 'orders' });
    if (pendInj) alerts.push({ n: pendInj, text: alertText(pendInj, 'بلاغ إصابة بانتظار المراجعة', 'بلاغا إصابة بانتظار المراجعة', 'بلاغات إصابة بانتظار المراجعة'), sec: '' });
    if (pendCons) alerts.push({ n: pendCons, text: alertText(pendCons, 'طلب استشارة ينتظر رداً', 'طلبا استشارة ينتظران رداً', 'طلبات استشارة تنتظر رداً'), sec: 'consults' });

    var card = el('div', 'adm-card');
    var ch = el('div', 'adm-card-h'); ch.appendChild(el('b', '', 'يحتاج تدخلاً')); card.appendChild(ch);
    if (failed.length) {
      var warn = el('div', 'adm-warnbox');
      warn.textContent = 'لم أقرأ: ' + failed.map(function (k) { return REPORT_SRC[k] || k; }).join('، ') + ' — الأرقام أعلاه غير كاملة.';
      card.appendChild(warn);
    }
    if (!alerts.length) {
      card.appendChild(el('p', 'adm-note ok', failed.length ? 'لا توجد تنبيهات من المصادر التي قرأتها.' : 'كل شيء على ما يرام — لا يوجد ما ينتظر تدخلك.'));
    } else {
      var list = el('div', 'adm-list');
      alerts.forEach(function (a) {
        var row = el('div', 'adm-row');
        row.appendChild(badge(String(a.n), 'warn'));
        var m = el('div', 'adm-row-main');
        m.appendChild(el('div', 'adm-row-t', a.text));
        row.appendChild(m);
        if (a.sec) {
          var wrap = el('div', 'adm-row-act'); wrap.appendChild(btn('افتح', 'sm', function () { showSection(a.sec); })); row.appendChild(wrap);
        }
        list.appendChild(row);
      });
      card.appendChild(list);
    }
    card.appendChild(el('p', 'adm-note', 'أُنشئ التقرير ' + when(new Date().toISOString()) + ' — اضغط «حدّث» بعد أي تغيير.'));
    sec.appendChild(card);
  }
  defSection('report', 'تقرير اليوم', 'chart', secReport);

  /* ============================================================
     2) بيانات استلام الدفع
     ============================================================ */
  async function secPaySettings(main) {
    clear(main);
    var sec = secHead(main, 'بيانات استلام الدفع', 'التي تظهر للعميل في خطوات الدفع (فودافون كاش / إنستاباي / تحويل بنكي)');
    var cur = await DB.one('settings', 'payment');
    var vod = input((cur && cur.vodafoneNumber) || '', 'رقم فودافون كاش', 'tel');
    var insta = input((cur && cur.instapayHandle) || '', 'عنوان إنستاباي');
    var bank = textarea((cur && cur.bankDetails) || '', 'تفاصيل الحساب البنكي', 2);
    var msg = el('p', 'adm-note');
    var card = el('div', 'adm-card');
    card.appendChild(field('فودافون كاش', vod));
    card.appendChild(field('إنستاباي', insta));
    card.appendChild(field('تحويل بنكي', bank));
    var save = btn('حفظ البيانات', 'pri', act(null, async function () {
      msg.className = 'adm-note'; msg.textContent = 'جارٍ الحفظ…';
      await DB.set('settings', 'payment', { vodafoneNumber: vod.value.trim(), instapayHandle: insta.value.trim(), bankDetails: bank.value.trim() }, true);
      msg.className = 'adm-note ok'; msg.textContent = 'تم الحفظ.';
    }));
    save.classList.add('wide');
    card.appendChild(save);
    card.appendChild(msg);
    sec.appendChild(card);
  }
  defSection('payment_settings', 'بيانات الدفع', 'card', secPaySettings);

  /* ============================================================
     3) رسالة الترحيب + تشغيل المساعد والإشعارات
     ============================================================ */
  async function secWelcome(main) {
    clear(main);
    var sec = secHead(main, 'رسالة الترحيب والإعدادات العامة', 'أي زائر يترك بريده في صفحة التعريف يصله شرح تلقائي. الرابط نفسه يشغّل المساعد الذكي والإشعارات.');
    var pub = await DB.one('settings', 'public');
    var sec2 = await DB.one('settings', 'welcome').catch(function () { return null; });
    var url = input((pub && pub.url) || '', 'رابط Google Apps Script', 'url');
    url.setAttribute('dir', 'ltr');
    var vapid = input((pub && pub.vapidKey) || '', 'مفتاح Web Push العام', 'text');
    vapid.setAttribute('dir', 'ltr');
    var secret = input((sec2 && sec2.secret) || '', 'كلمة السر (اختياري)', 'text');
    secret.setAttribute('dir', 'ltr');
    var on = checkbox('فعّل الإرسال التلقائي للترحيب', !!(pub && pub.enabled));
    var ai = checkbox('فعّل المساعد الذكي في الشات', !!(pub && pub.aiEnabled));
    var push = checkbox('فعّل إشعارات الموبايل', !!(pub && pub.pushEnabled));
    var msg = el('p', 'adm-note');

    var card = el('div', 'adm-card');
    if (!(pub && pub.url)) card.appendChild(el('div', 'adm-warnbox', 'لا يوجد رابط Apps Script — رسالة الترحيب والمساعد والإشعارات متوقفة حتى تضيفه.'));
    card.appendChild(field('رابط Apps Script', url));
    card.appendChild(on);
    card.appendChild(ai);
    card.appendChild(el('p', 'adm-note', 'يستخدم المساعد الرابط نفسه. قبل تشغيله يلزم GEMINI_KEY و FIREBASE_API_KEY في Script properties.'));
    card.appendChild(push);
    card.appendChild(field('مفتاح Web Push العام', vapid));
    card.appendChild(el('p', 'adm-note', 'هذا المفتاح عام وليس سراً — يُقرأ من متصفح كل عميل.'));
    card.appendChild(el('hr', 'adm-hr'));
    card.appendChild(field('كلمة سر الإرسال (في مستند منفصل ومقفول)', secret));
    var save = btn('حفظ الإعدادات', 'pri', act(null, async function () {
      msg.className = 'adm-note'; msg.textContent = 'جارٍ الحفظ…';
      await DB.set('settings', 'public', { url: url.value.trim(), enabled: on.input.checked, aiEnabled: ai.input.checked, pushEnabled: push.input.checked, vapidKey: vapid.value.trim() }, true);
      await DB.set('settings', 'welcome', { secret: secret.value.trim() }, true);
      msg.className = 'adm-note ok'; msg.textContent = 'تم الحفظ.';
    }));
    save.classList.add('wide');
    card.appendChild(save);
    card.appendChild(msg);
    sec.appendChild(card);
  }
  defSection('welcome_mail', 'رسالة الترحيب', 'mail', secWelcome);

  /* ============================================================
     4) إحصائية الصفحة الرئيسية
     ============================================================ */
  async function secStats(main) {
    clear(main);
    var sec = secHead(main, 'إحصائية الصفحة الرئيسية', 'شريط الثقة في الصفحة الرئيسية يعرض عدد العملاء الحقيقي');
    var summary = await DB.one('publicStats', 'summary').catch(function () { return null; });
    var clients = await DB.all('clients').catch(function () { return null; });
    var msg = el('p', 'adm-note');
    sec.appendChild(kpis([
      { label: 'الرقم المنشور', value: summary ? num(summary.clientsCount) : '—', note: summary ? 'آخر تحديث ' + ago(summary.updatedAt) : 'لم تُنشر بعد' },
      { label: 'عدد العملاء الحالي', value: clients ? num(clients.length) : '—', note: clients ? 'في قاعدة البيانات' : 'القراءة فشلت' }
    ]));
    var card = el('div', 'adm-card');
    var run = btn('تحديث الإحصائية', 'pri', act(null, async function () {
      msg.className = 'adm-note'; msg.textContent = 'جارٍ التحديث…';
      var rows = await DB.all('clients');
      await DB.set('publicStats', 'summary', { clientsCount: rows.length, updatedAt: new Date().toISOString() }, true);
      msg.className = 'adm-note ok'; msg.textContent = 'نُشر الرقم: ' + cnt(rows.length, 'عميل واحد', 'عميلان', 'عملاء', 'عميل') + '.';
    }));
    card.appendChild(run);
    card.appendChild(msg);
    card.appendChild(el('p', 'adm-note', 'هذا الرقم يظهر للزوار على الصفحة الرئيسية — حدّثه عند تغيّر عدد العملاء.'));
    sec.appendChild(card);
  }
  defSection('public_stats', 'إحصائية الرئيسية', 'trend', secStats);

  /* ============================================================
     5) الأسعار (خطط العملاء)
     ============================================================ */
  function planCard(plan, onDone) {
    var card = el('div', 'adm-card');
    var head = el('div', 'adm-card-h');
    head.appendChild(el('b', '', plan.id ? 'خطة' : 'خطة جديدة'));
    head.appendChild(el('span', 'adm-sub', plan.id || 'لم تُحفظ بعد'));
    card.appendChild(head);
    var g = el('div', 'adm-grid2');
    var nameAr = input(plan.nameAr || '', 'اسم الخطة بالعربية');
    var nameEn = input(plan.nameEn || '', 'Plan name (English)');
    var price = input(plan.price !== undefined && plan.price !== null ? plan.price : '', 'السعر', 'number');
    var dur = select(PLAN_DURATIONS.map(function (m) { return { value: m, label: durationLabel(m) }; }), Number(plan.durationMonths) || 1);
    g.append(field('الاسم (عربي)', nameAr), field('الاسم (إنجليزي)', nameEn), field('السعر', price), field('المدة', dur));
    card.appendChild(g);
    var fAr = textarea(plan.featuresAr || '', 'المميزات — كل ميزة في سطر', 3);
    var fEn = textarea(plan.featuresEn || '', 'Features — one per line', 3);
    card.appendChild(field('المميزات (عربي)', fAr));
    card.appendChild(field('المميزات (إنجليزي)', fEn));
    var og = el('div', 'adm-grid2');
    var offerLabel = input(plan.offerLabelAr || '', 'عنوان العرض (اختياري)');
    var offerPrice = input(plan.offerPrice !== undefined && plan.offerPrice !== null ? plan.offerPrice : '', 'سعر العرض', 'number');
    og.append(field('عنوان العرض', offerLabel), field('سعر العرض', offerPrice));
    card.appendChild(og);
    var active = checkbox('الخطة ظاهرة للعملاء', plan.active !== false);
    card.appendChild(active);
    var msg = el('p', 'adm-note');
    var row = el('div', 'adm-row-act');
    row.appendChild(btn('حفظ', 'pri sm', act(null, async function () {
      msg.className = 'adm-note'; msg.textContent = 'جارٍ الحفظ…';
      var body = {
        nameAr: nameAr.value.trim(), nameEn: nameEn.value.trim(),
        price: toNum(price.value) || 0, durationMonths: toNum(dur.value) || 1,
        featuresAr: fAr.value, featuresEn: fEn.value,
        offerLabelAr: offerLabel.value.trim(), offerLabelEn: offerLabel.value.trim(),
        offerPrice: offerPrice.value === '' ? null : toNum(offerPrice.value),
        active: active.input.checked
      };
      if (!body.nameAr || !body.price) { msg.className = 'adm-note bad'; msg.textContent = 'الاسم والسعر مطلوبان.'; return; }
      if (plan.id) await DB.set('plans', plan.id, body, true);
      else { body.order = Date.now(); await DB.set('plans', 'plan_' + Date.now(), body); }
      toast('تم الحفظ.');
      if (onDone) onDone();
    })));
    if (plan.id) {
      row.appendChild(btn('حذف', 'dan sm', act(null, async function () {
        if (!await confirmBox('حذف الخطة', 'ستُحذف من قائمة الأسعار نهائياً. العملاء المشتركون فيها لن يتأثروا.', 'احذف', true)) return;
        await DB.del('plans', plan.id);
        toast('تم الحذف.');
        if (onDone) onDone();
      }), 'trash'));
    }
    card.appendChild(row);
    card.appendChild(msg);
    return card;
  }
  async function secPlans(main) {
    clear(main);
    var sec = secHead(main, 'الأسعار', 'الخطط التي تظهر للعميل في صفحة الاشتراك');
    var plans = await DB.all('plans').catch(function () { return []; });
    /* مخطط موسمي لفريق اتحفظ في plans بالغلط في نسخة قديمة — التطبيق القديم بيستبعده
       بنفس الشرط (ownerKind). بنعدّه ونقول للمالك إنه موجود بدل ما الشاشة تبان فاضية بلا تفسير. */
    var skipped = plans.filter(function (p) { return !!p.ownerKind; }).length;
    plans = plans.filter(function (p) { return !p.ownerKind; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var reload = function () { secPlans(main); };
    if (!plans.length) {
      sec.appendChild(emptyBox('tag',
        skipped ? 'لا توجد خطط فردية' : 'لا توجد خطط بعد',
        skipped
          ? ('فيه ' + cnt(skipped, 'خطة فريق واحدة', 'خطتا فريق', 'خطط فريق', 'خطة فريق') + ' في نفس المجموعة ومالهاش علاقة بصفحة الاشتراك — مش بتظهر هنا. التطبيق القديم بيستبعدها بالمنطق نفسه، والبيانات ماتلمستش.')
          : 'أضف أول خطة من تحت.'));
    } else if (skipped) {
      sec.appendChild(el('div', 'adm-note', 'فيه ' + cnt(skipped, 'خطة فريق واحدة', 'خطتا فريق', 'خطط فريق', 'خطة فريق') + ' في نفس المجموعة مش بتظهر هنا — دي مش باقات اشتراك.'));
    }
    plans.forEach(function (p) { sec.appendChild(planCard(p, reload)); });
    var addWrap = el('div', 'adm-card glow');
    var ah = el('div', 'adm-card-h'); ah.appendChild(el('b', '', 'خطة جديدة')); addWrap.appendChild(ah);
    addWrap.appendChild(planCard({}, reload));
    sec.appendChild(addWrap);
  }
  defSection('plans', 'الأسعار', 'tag', secPlans);

  /* ============================================================
     6) خطط المتخصصين
     ============================================================ */
  async function secProviderPlans(main) {
    clear(main);
    var P = await prov();
    var sec = secHead(main, 'خطط اشتراك المتخصصين', 'اختر تخصصاً معيّناً أو «كل التخصصات» — إذا كان لدى المتخصص أكثر من خطة فسيراها كلها ويختار منها');
    var plans = await DB.all('providerPlans').catch(function () { return []; });
    var specOpts = [{ value: 'all', label: 'كل التخصصات' }].concat(Object.keys(P.SPECIALTIES || {}).map(function (k) { return { value: k, label: specName(P, k) }; }));
    var reload = function () { secProviderPlans(main); };
    if (!plans.length) sec.appendChild(emptyBox('users', 'لا توجد خطط للمتخصصين', 'أضف أول خطة من تحت.'));
    plans.forEach(function (plan) {
      var card = el('div', 'adm-card');
      var head = el('div', 'adm-card-h');
      head.appendChild(el('b', '', specName(P, plan.specialty)));
      head.appendChild(el('span', 'adm-sub', plan.id));
      card.appendChild(head);
      var g = el('div', 'adm-grid2');
      var spec = select(specOpts, plan.specialty || 'all');
      var nameAr = input(plan.nameAr || '', 'اسم الخطة بالعربية');
      var nameEn = input(plan.nameEn || '', 'Plan name (English)');
      var price = input(plan.price !== undefined ? plan.price : '', 'السعر', 'number');
      var dur = select(PLAN_DURATIONS.map(function (m) { return { value: m, label: durationLabel(m) }; }), Number(plan.durationMonths) || 1);
      g.append(field('التخصص', spec), field('الاسم (عربي)', nameAr), field('الاسم (إنجليزي)', nameEn), field('السعر', price), field('المدة', dur));
      card.appendChild(g);
      var fAr = textarea(plan.featuresAr || '', 'المميزات — كل ميزة في سطر', 3);
      var fEn = textarea(plan.featuresEn || '', 'Features — one per line', 3);
      card.appendChild(field('المميزات (عربي)', fAr));
      card.appendChild(field('المميزات (إنجليزي)', fEn));
      var active = checkbox('الخطة ظاهرة', plan.active !== false);
      card.appendChild(active);
      var msg = el('p', 'adm-note');
      var row = el('div', 'adm-row-act');
      row.appendChild(btn('حفظ', 'pri sm', act(null, async function () {
        msg.className = 'adm-note'; msg.textContent = 'جارٍ الحفظ…';
        await DB.set('providerPlans', plan.id, {
          specialty: spec.value, nameAr: nameAr.value.trim(), nameEn: nameEn.value.trim(),
          price: toNum(price.value) || 0, durationMonths: toNum(dur.value) || 1,
          featuresAr: fAr.value, featuresEn: fEn.value, active: active.input.checked
        }, true);
        toast('تم الحفظ.');
      })));
      row.appendChild(btn('حذف', 'dan sm', act(null, async function () {
        if (!await confirmBox('حذف خطة المتخصصين', 'ستُحذف نهائياً.', 'احذف', true)) return;
        await DB.del('providerPlans', plan.id);
        toast('تم الحذف.');
        reload();
      }), 'trash'));
      card.appendChild(row);
      card.appendChild(msg);
      sec.appendChild(card);
    });

    var addCard = el('div', 'adm-card glow');
    var ah = el('div', 'adm-card-h'); ah.appendChild(el('b', '', 'خطة جديدة للمتخصصين')); addCard.appendChild(ah);
    var g2 = el('div', 'adm-grid2');
    var nSpec = select(specOpts, 'all');
    var nAr = input('', 'اسم الخطة بالعربية');
    var nEn = input('', 'Plan name (English)');
    var nPrice = input('', 'السعر', 'number');
    var nDur = select(PLAN_DURATIONS.map(function (m) { return { value: m, label: durationLabel(m) }; }), 1);
    g2.append(field('التخصص', nSpec), field('الاسم (عربي)', nAr), field('الاسم (إنجليزي)', nEn), field('السعر', nPrice), field('المدة', nDur));
    addCard.appendChild(g2);
    var nFAr = textarea('', 'المميزات — كل ميزة في سطر', 3);
    var nFEn = textarea('', 'Features — one per line', 3);
    addCard.appendChild(field('المميزات (عربي)', nFAr));
    addCard.appendChild(field('المميزات (إنجليزي)', nFEn));
    var nMsg = el('p', 'adm-note');
    addCard.appendChild(btn('إضافة الخطة', 'pri wide', act(null, async function () {
      if (!nAr.value.trim() || !toNum(nPrice.value)) { nMsg.className = 'adm-note bad'; nMsg.textContent = 'الاسم والسعر مطلوبان.'; return; }
      nMsg.className = 'adm-note'; nMsg.textContent = 'جارٍ الحفظ…';
      await DB.set('providerPlans', 'provider_plan_' + Date.now(), {
        specialty: nSpec.value, nameAr: nAr.value.trim(), nameEn: nEn.value.trim(),
        price: toNum(nPrice.value) || 0, durationMonths: toNum(nDur.value) || 1,
        featuresAr: nFAr.value, featuresEn: nFEn.value, active: true
      });
      toast('تمت الإضافة.');
      reload();
    })));
    addCard.appendChild(nMsg);
    sec.appendChild(addCard);
  }
  defSection('provider_plans', 'خطط المتخصصين', 'users', secProviderPlans);

  /* ============================================================
     7) طلبات الدفع
     ============================================================ */
  var PAY_METHOD = { vodafone_cash: 'فودافون كاش', instapay: 'إنستاباي' };
  function payMethod(m) { return PAY_METHOD[m] || 'تحويل بنكي'; }
  function plusDays(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }
  async function secPayments(main) {
    clear(main);
    var sec = secHead(main, 'طلبات الدفع', 'طلبات العملاء والمتخصصين معًا — الموافقة تفتح الوصول 30 يومًا');
    var d = await readAll(['clients', 'providers']);
    var rows = [];
    ['clients', 'providers'].forEach(function (name) {
      if (!d[name]) return;
      d[name].forEach(function (x) {
        if (x.pendingPayment && x.pendingPayment.status === 'submitted') {
          rows.push({ coll: name, email: x.email || x.id, data: x, pay: x.pendingPayment });
        }
      });
    });
    if (d.clients === null || d.providers === null) sec.appendChild(el('div', 'adm-warnbox', 'لم أقرأ: ' + [d.clients === null ? 'العملاء' : '', d.providers === null ? 'المتخصصين' : ''].filter(Boolean).join('، ')));
    if (!rows.length) { sec.appendChild(emptyBox('wallet', 'لا توجد طلبات دفع معلّقة', 'كل الطلبات الواردة تمت مراجعتها.')); return; }
    sec.appendChild(kpis([{ label: 'بانتظار موافقتك', value: num(rows.length), kind: 'warn' }]));
    var list = el('div', 'adm-list');
    rows.forEach(function (r) {
      var card = el('div', 'adm-card');
      var head = el('div', 'adm-card-h');
      head.appendChild(el('b', '', (r.data.name || r.email)));
      head.appendChild(badge(r.coll === 'providers' ? 'متخصص' : 'عميل', 'info'));
      card.appendChild(head);
      var meta = el('div', 'adm-row-s');
      meta.textContent = r.email + ' · ' + (r.pay.planName || '—') + ' · ' + money(r.pay.amount) + ' · ' + payMethod(r.pay.method);
      card.appendChild(meta);
      var ref = el('div', 'adm-row-s');
      ref.textContent = 'رقم العملية: ' + (r.pay.reference || '—') + (r.pay.note ? ' · ' + r.pay.note : '') + (r.pay.createdAt ? ' · ' + when(r.pay.createdAt) : '');
      card.appendChild(ref);
      var msg = el('p', 'adm-note');
      var row = el('div', 'adm-row-act');
      row.appendChild(btn('وافق وافتح الوصول', 'pri sm', act(null, async function () {
        await DB.upd(r.coll, r.email, {
          'accessOverride.until': plusDays(30),
          'accessOverride.blocked': noField(),
          subscriptionPlan: r.pay.planId,
          pendingPayment: Object.assign({}, r.pay, { status: 'approved' })
        });
        notify(r.email, 'payment_ok', {});
        toast('فُتح الوصول 30 يومًا');
        secPayments(main);
      })));
      row.appendChild(btn('ارفض', 'dan sm', act(null, async function () {
        if (!await confirmBox('رفض طلب الدفع', 'سيبقى العميل دون وصول، وسيُسجَّل الطلب مرفوضًا.', 'ارفض', true)) return;
        await DB.set(r.coll, r.email, { pendingPayment: Object.assign({}, r.pay, { status: 'rejected' }) }, true);
        notify(r.email, 'payment_no', {});
        toast('مرفوض');
        secPayments(main);
      })));
      card.appendChild(row);
      card.appendChild(msg);
      sec.appendChild(card);
    });
  }
  defSection('payments', 'طلبات الدفع', 'wallet', secPayments);

  /* ============================================================
     8) بلاغات الشات
     ============================================================ */
  var CHAT_REASON = { abuse: 'إساءة أو تحرش', spam: 'رسائل مزعجة أو إعلانات', inappropriate: 'محتوى غير لائق', other: 'سبب آخر' };
  async function secReports(main) {
    clear(main);
    var sec = secHead(main, 'بلاغات الشات', 'بلاغات المستخدمين عن محادثات مسيئة — راجعها وسجّل أنك راجعتها');
    var rows = await DB.all('chatReports').catch(function (e) { throw e; });
    rows.sort(function (a, b) {
      var na = a.status === 'new' ? 0 : 1, nb = b.status === 'new' ? 0 : 1;
      if (na !== nb) return na - nb;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
    var fresh = rows.filter(function (r) { return r.status === 'new'; }).length;
    if (!rows.length) { sec.appendChild(emptyBox('flag', 'لا توجد بلاغات', 'لا يوجد أي بلاغ عن محادثة.')); return; }
    sec.appendChild(kpis([
      { label: 'بلاغات جديدة', value: num(fresh), kind: fresh ? 'warn' : '' },
      { label: 'إجمالي البلاغات', value: num(rows.length) }
    ]));
    var list = el('div', 'adm-list');
    rows.forEach(function (r) {
      var card = el('div', 'adm-card');
      var head = el('div', 'adm-card-h');
      head.appendChild(el('b', '', CHAT_REASON[r.reason] || 'سبب آخر'));
      head.appendChild(badge(r.status === 'new' ? 'جديد' : 'تمت المراجعة', r.status === 'new' ? 'warn' : 'ok'));
      card.appendChild(head);
      card.appendChild(el('div', 'adm-row-s', 'من: ' + (r.reporterEmail || '—') + ' · عن: ' + [r.clientEmail, r.providerEmail].filter(Boolean).join(' ↔ ') + (r.createdAt ? ' · ' + when(r.createdAt) : '')));
      if (r.details) card.appendChild(el('div', 'adm-row-b', r.details));
      if (Array.isArray(r.messages) && r.messages.length) {
        var box = el('div', 'adm-card tight');
        r.messages.forEach(function (m) { box.appendChild(el('div', 'adm-row-s', (m.sender || '') + ': ' + (m.text || ''))); });
        card.appendChild(box);
      }
      if (r.status === 'new') {
        var row = el('div', 'adm-row-act');
        row.appendChild(btn('علّمه كمتراجع', 'sm', act(null, async function () {
          await DB.upd('chatReports', r.id, { status: 'reviewed', reviewedAt: new Date().toISOString(), reviewedBy: me() });
          toast('سُجِّل أنك راجعته');
          secReports(main);
        }), 'check'));
        card.appendChild(row);
      }
      sec.appendChild(card);
    });
  }
  defSection('chat_reports', 'بلاغات الشات', 'flag', secReports);

  /* ============================================================
     9) شكاوى العملاء
     ============================================================ */
  var CMP_TYPES = { coach: 'المدرب', workout: 'التمرين', payment: 'الدفع', other: 'شيء آخر' };
  var CMP_STATUS = { new: 'جديدة', processing: 'قيد المعالجة', replied: 'تم الرد', closed: 'مغلقة' };
  var cmpFilter = 'new';
  function cmpUrgent(row) { return row.type === 'payment' || row.medical === true; }
  async function secComplaints(main) {
    clear(main);
    var sec = secHead(main, 'شكاوى العملاء', 'راجع الشكوى واكتب الرد — يظهر للعميل في «شكاويي» ويصله إشعار. لا يجوز الرد على شكاوى الدفع والصحة بأي نص تلقائي.');
    var rows = await DB.all('complaints').catch(function (e) { throw e; });
    var counts = { new: 0, processing: 0, replied: 0, closed: 0, urgent: 0, all: rows.length };
    rows.forEach(function (r) {
      var st = CMP_STATUS[r.status] ? r.status : 'new';
      counts[st]++;
      if (cmpUrgent(r) && st !== 'closed') counts.urgent++;
    });
    var chips = el('div', 'adm-chips');
    [['new', 'جديدة'], ['processing', 'قيد المعالجة'], ['replied', 'تم الرد'], ['closed', 'مغلقة'], ['urgent', 'مستعجلة'], ['all', 'الكل']].forEach(function (c) {
      var b = el('button', 'adm-chip' + (cmpFilter === c[0] ? ' on' : ''));
      b.type = 'button';
      b.appendChild(document.createTextNode(c[1]));
      b.appendChild(el('span', 'n', String(counts[c[0]] || 0)));
      b.addEventListener('click', function () { cmpFilter = c[0]; secComplaints(main); });
      chips.appendChild(b);
    });
    sec.appendChild(chips);
    var shown = rows.filter(function (row) {
      var st = CMP_STATUS[row.status] ? row.status : 'new';
      if (cmpFilter === 'all') return true;
      if (cmpFilter === 'urgent') return cmpUrgent(row) && st !== 'closed';
      return st === cmpFilter;
    });
    shown.sort(function (a, b) {
      var ua = cmpUrgent(a) ? 0 : 1, ub = cmpUrgent(b) ? 0 : 1;
      if (ua !== ub) return ua - ub;
      var na = (a.status || 'new') === 'new' ? 0 : 1, nb = (b.status || 'new') === 'new' ? 0 : 1;
      if (na !== nb) return na - nb;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
    if (!shown.length) { sec.appendChild(emptyBox('chat', 'لا توجد شكاوى في هذا الفلتر', 'اختر «الكل».')); return; }
    var list = el('div', 'adm-list');
    shown.forEach(function (r) { list.appendChild(complaintCard(r, main)); });
    sec.appendChild(list);
  }
  function complaintCard(r, main) {
    var st = CMP_STATUS[r.status] ? r.status : 'new';
    var card = el('div', 'adm-card' + (cmpUrgent(r) ? ' glow' : ''));
    var head = el('div', 'adm-card-h');
    var t = el('b', '', CMP_TYPES[r.type] || 'شيء آخر');
    head.appendChild(t);
    var tags = el('div', 'adm-row-act');
    if (cmpUrgent(r)) tags.appendChild(badge(r.type === 'payment' ? 'دفع' : 'صحي', 'bad'));
    tags.appendChild(badge(CMP_STATUS[st], st === 'closed' ? '' : st === 'new' ? 'warn' : 'info'));
    head.appendChild(tags);
    card.appendChild(head);
    card.appendChild(el('div', 'adm-row-s', (r.clientName || '') + ' — ' + (r.clientEmail || '') + (r.createdAt ? ' · ' + when(r.createdAt) : '')));
    if (r.aboutName || r.aboutEmail) card.appendChild(el('div', 'adm-row-s', 'بخصوص: ' + (r.aboutName || r.aboutEmail) + (r.aboutName && r.aboutEmail ? ' (' + r.aboutEmail + ')' : '')));
    card.appendChild(el('div', 'adm-row-b', r.text || ''));
    if (r.reply) {
      var old = el('div', 'adm-card tight');
      old.appendChild(el('div', 'adm-row-s', 'الرد السابق' + (r.repliedAt ? ' · ' + when(r.repliedAt) : '')));
      old.appendChild(el('div', 'adm-row-b', r.reply));
      card.appendChild(old);
    }
    var stSel = select(Object.keys(CMP_STATUS).map(function (k) { return { value: k, label: CMP_STATUS[k] }; }), st);
    card.appendChild(field('حالة الشكوى', stSel));
    stSel.addEventListener('change', act(null, async function () {
      await DB.upd('complaints', r.id, { status: stSel.value });
      toast('تغيّرت الحالة');
      secComplaints(main);
    }));
    var reply = textarea(r.reply || '', 'اكتب ردك للعميل — هذا ما سيقرأه بنفسه', 3);
    reply.maxLength = 1500;
    card.appendChild(field('الرد', reply));
    var msg = el('p', 'adm-note');
    var row = el('div', 'adm-row-act');
    row.appendChild(btn('أرسل الرد', 'pri sm', act(null, async function () {
      var text = reply.value.trim();
      if (!text) { msg.className = 'adm-note bad'; msg.textContent = 'اكتب الرد الأول.'; return; }
      msg.className = 'adm-note'; msg.textContent = 'جارٍ الإرسال…';
      await DB.upd('complaints', r.id, { reply: text, repliedAt: new Date().toISOString(), repliedBy: me(), status: 'replied' });
      notify(r.clientEmail, 'complaint_reply', {});
      toast('أُرسل الرد ووصل إشعار للعميل');
      secComplaints(main);
    })));
    row.appendChild(btn('اقفل الشكوى', 'sm', act(null, async function () {
      var text = reply.value.trim();
      if (!text) { msg.className = 'adm-note bad'; msg.textContent = 'الإغلاق يتطلب رداً مكتوباً.'; return; }
      var body = { status: 'closed' };
      if (text !== String(r.reply || '')) {
        body.reply = text; body.repliedAt = new Date().toISOString(); body.repliedBy = me();
      }
      await DB.upd('complaints', r.id, body);
      if (body.reply) notify(r.clientEmail, 'complaint_reply', {});
      toast('أُغلقت الشكوى');
      secComplaints(main);
    })));
    card.appendChild(row);
    card.appendChild(msg);
    return card;
  }
  defSection('complaints', 'الشكاوى', 'alert', secComplaints);

  /* ============================================================
     10) المتجر — المنتجات
     ============================================================ */
  var STORE_CATS = { clothing: 'ملابس رياضية', equipment: 'أدوات رياضية', supplements: 'مكملات غذائية' };
  function pickImage(maxSide, quality) {
    return new Promise(function (resolve) {
      var inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0];
        if (!f) { resolve(null); return; }
        if (f.size > 14 * 1024 * 1024) { toast('الصورة كبيرة جدًا (الحد الأقصى 14 ميجابايت)', true); resolve(null); return; }
        var url = URL.createObjectURL(f);
        var img = new Image();
        img.onload = function () {
          var w = img.naturalWidth, h = img.naturalHeight;
          var s = Math.min(1, (maxSide || 1200) / Math.max(w, h));
          var c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(w * s));
          c.height = Math.max(1, Math.round(h * s));
          try {
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(url);
            resolve(c.toDataURL('image/jpeg', quality || 0.72));
          } catch (e) { URL.revokeObjectURL(url); resolve(null); }
        };
        img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
        img.src = url;
      });
      inp.click();
    });
  }
  async function secStore(main) {
    clear(main);
    var sec = secHead(main, 'المتجر', 'المنتجات التي تظهر للعميل — السعر والظهور والتعديل');
    var products = await DB.all('storeProducts').catch(function (e) { throw e; });
    if (!products.length) sec.appendChild(emptyBox('bag', 'المتجر فارغ', 'أضف أول منتج من تحت.'));
    else {
      sec.appendChild(kpis([
        { label: 'منتجات', value: num(products.length) },
        { label: 'ظاهرة للعملاء', value: num(products.filter(function (p) { return p.active !== false; }).length), kind: 'ok' }
      ]));
      var wrap = el('div', 'adm-table-wrap');
      var tb = el('table', 'adm-table');
      var thead = el('thead');
      var tr = el('tr');
      ['المنتج', 'القسم', 'السعر', 'ظاهر', ''].forEach(function (h) { tr.appendChild(el('th', '', h)); });
      thead.appendChild(tr); tb.appendChild(thead);
      var tbody = el('tbody');
      products.forEach(function (p) {
        var row = el('tr');
        var c1 = el('td');
        var inName = input(p.nameAr || '', 'اسم المنتج');
        inName.style.minWidth = '150px';
        c1.appendChild(inName);
        if (p.nameEn) c1.appendChild(el('div', 'adm-row-s', p.nameEn));
        row.appendChild(c1);
        var c2 = el('td');
        c2.appendChild(select(Object.keys(STORE_CATS).map(function (k) { return { value: k, label: STORE_CATS[k] }; }), p.category));
        row.appendChild(c2);
        var c3 = el('td');
        var inPrice = input(p.price !== undefined ? p.price : 0, '0', 'number');
        inPrice.style.width = '90px';
        c3.appendChild(inPrice);
        row.appendChild(c3);
        var c4 = el('td');
        var on = checkbox('', p.active !== false);
        c4.appendChild(on);
        row.appendChild(c4);
        var c5 = el('td');
        var actRow = el('div', 'adm-row-act');
        actRow.appendChild(btn('حفظ', 'sm', act(null, async function () {
          await DB.set('storeProducts', p.id, { nameAr: inName.value.trim(), category: c2.querySelector('select').value, price: toNum(inPrice.value) || 0, active: on.input.checked }, true);
          toast('تم الحفظ.');
        })));
        actRow.appendChild(btn('', 'dan sm', act(null, async function () {
          if (!await confirmBox('حذف المنتج', 'سيُحذف من المتجر نهائياً.', 'احذف', true)) return;
          await DB.del('storeProducts', p.id);
          toast('تم الحذف.');
          secStore(main);
        }), 'trash'));
        c5.appendChild(actRow);
        row.appendChild(c5);
        tbody.appendChild(row);
      });
      tb.appendChild(tbody);
      wrap.appendChild(tb);
      sec.appendChild(wrap);
    }

    var add = el('div', 'adm-card glow');
    var ah = el('div', 'adm-card-h'); ah.appendChild(el('b', '', 'منتج جديد')); add.appendChild(ah);
    var g = el('div', 'adm-grid2');
    var nAr = input('', 'اسم المنتج بالعربية');
    var nEn = input('', 'Product name (English)');
    var nCat = select(Object.keys(STORE_CATS).map(function (k) { return { value: k, label: STORE_CATS[k] }; }), 'clothing');
    var nPrice = input('', 'السعر', 'number');
    g.append(field('الاسم (عربي)', nAr), field('الاسم (إنجليزي)', nEn), field('القسم', nCat), field('السعر', nPrice));
    add.appendChild(g);
    var nDAr = textarea('', 'الوصف بالعربية', 2);
    var nDEn = textarea('', 'Description (English)', 2);
    add.appendChild(field('الوصف (عربي)', nDAr));
    add.appendChild(field('الوصف (إنجليزي)', nDEn));
    var picked = '';
    var prev = el('div');
    var pickBtn = btn('اختر صورة للمنتج', 'sm', act(null, async function () {
      var data = await pickImage(1200, 0.72);
      if (!data) return;
      picked = data;
      clear(prev);
      var img = el('img');
      img.src = data;
      img.style.cssText = 'height:90px;border-radius:10px;border:1px solid rgba(255,255,255,.12)';
      prev.appendChild(img);
      pickBtn.textContent = 'تغيير الصورة';
    }), 'image');
    add.appendChild(pickBtn);
    add.appendChild(prev);
    var nMsg = el('p', 'adm-note');
    add.appendChild(btn('إضافة المنتج', 'pri wide', act(null, async function () {
      if (!nAr.value.trim() || !toNum(nPrice.value)) { nMsg.className = 'adm-note bad'; nMsg.textContent = 'الاسم والسعر مطلوبان.'; return; }
      nMsg.className = 'adm-note'; nMsg.textContent = 'جارٍ الحفظ…';
      await DB.set('storeProducts', 'product_' + Date.now(), {
        nameAr: nAr.value.trim(), nameEn: nEn.value.trim(), category: nCat.value,
        price: toNum(nPrice.value) || 0, descAr: nDAr.value.trim(), descEn: nDEn.value.trim(),
        imageUrl: picked || '', active: true, createdAt: new Date().toISOString()
      });
      toast('أُضيف المنتج');
      secStore(main);
    })));
    add.appendChild(nMsg);
    sec.appendChild(add);
  }
  defSection('store', 'المتجر', 'bag', secStore);

  /* ============================================================
     11) طلبات المتجر
     ============================================================ */
  var ORDER_STATUS = { new: 'جديد', submitted: 'قيد المراجعة', confirmed: 'تم التأكيد', delivered: 'تم التسليم', cancelled: 'أُلغي' };
  async function secOrders(main) {
    clear(main);
    var sec = secHead(main, 'طلبات المتجر', 'أكّد الطلب بعد استلام الدفع، وسجّل التسليم عند الخروج');
    var orders = await DB.all('storeOrders').catch(function (e) { throw e; });
    orders.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
    var open = orders.filter(function (o) { return o.status === 'submitted' || o.status === 'new'; }).length;
    if (!orders.length) { sec.appendChild(emptyBox('box', 'لا توجد طلبات', 'سيظهر هنا أول طلب من المتجر.')); return; }
    sec.appendChild(kpis([
      { label: 'بانتظار التأكيد', value: num(open), kind: open ? 'warn' : '' },
      { label: 'إجمالي الطلبات', value: num(orders.length) }
    ]));
    var list = el('div', 'adm-list');
    orders.forEach(function (o) {
      var card = el('div', 'adm-card');
      var head = el('div', 'adm-card-h');
      head.appendChild(el('b', '', (o.clientName || o.clientEmail || 'عميل') + ' — ' + money(o.total)));
      head.appendChild(badge(ORDER_STATUS[o.status] || o.status || 'جديد', o.status === 'delivered' ? 'ok' : o.status === 'cancelled' ? 'bad' : 'warn'));
      card.appendChild(head);
      card.appendChild(el('div', 'adm-row-s', (o.items || []).map(function (i) { return i.name + ' ×' + i.qty; }).join('، ') || '—'));
      card.appendChild(el('div', 'adm-row-s', payMethod(o.method) + ' · رقم العملية: ' + (o.reference || '—') + (o.createdAt ? ' · ' + when(o.createdAt) : '')));
      if (o.note) card.appendChild(el('div', 'adm-row-b', o.note));
      if (o.clientEmail) card.appendChild(el('div', 'adm-row-s', o.clientEmail + (o.phone ? ' · ' + o.phone : '')));
      var row = el('div', 'adm-row-act');
      var setStatus = function (label, next, cls) {
        row.appendChild(btn(label, cls || 'sm', act(null, async function () {
          await DB.upd('storeOrders', o.id, { status: next });
          toast('تم التحديث.');
          secOrders(main);
        })));
      };
      if (o.status === 'submitted' || o.status === 'new') { setStatus('أكّد الطلب', 'confirmed', 'pri sm'); setStatus('ألغي', 'cancelled', 'dan sm'); }
      else if (o.status === 'confirmed') { setStatus('تم التسليم', 'delivered', 'pri sm'); setStatus('ألغي', 'cancelled', 'dan sm'); }
      card.appendChild(row);
      sec.appendChild(card);
    });
  }
  defSection('orders', 'طلبات المتجر', 'box', secOrders);

  /* ============================================================
     12) المسابقات
     ============================================================ */
  var CHAL_METRICS = ['stars', 'train_days', 'active_days', 'water_days', 'food_days', 'km', 'xp', 'sport'];
  var CHAL_METRIC_LABEL = { stars: 'النجوم', train_days: 'أيام التمرين', active_days: 'الأيام المحتسبة', water_days: 'أيام الماء', food_days: 'أيام الطعام', km: 'الكيلومترات', xp: 'النقاط', sport: 'مرات رياضة معيّنة' };
  var CHAL_TPL = [
    { id: 'stars_week', title: 'أسبوع النجوم', metric: 'stars', target: 5, days: 7, bonus: 100 },
    { id: 'perfect_week', title: 'أسبوع كامل', metric: 'stars', target: 7, days: 7, bonus: 200 },
    { id: 'water_week', title: 'أسبوع الماء', metric: 'water_days', target: 7, days: 7, bonus: 70 },
    { id: 'train_week', title: '4 تمارين في الأسبوع', metric: 'train_days', target: 4, days: 7, bonus: 80 },
    { id: 'food_week', title: 'أسبوع الغذاء المتوازن', metric: 'food_days', target: 6, days: 7, bonus: 80 },
    { id: 'xp_race', title: 'سباق النقط', metric: 'xp', target: 250, days: 7, bonus: 100 },
    { id: 'km_week', title: '10 كيلو في الأسبوع', metric: 'km', target: 10, days: 7, bonus: 80 },
    { id: 'km_month', title: '50 كيلو في الشهر', metric: 'km', target: 50, days: 30, bonus: 250 },
    { id: 'fire_month', title: 'شهر نشيط', metric: 'active_days', target: 25, days: 30, bonus: 400 },
    { id: 'teams_week', title: 'تحدي الفرق', metric: 'stars', target: 5, days: 7, bonus: 120, teams: true },
    { id: 'sport_month', title: 'رياضة الشهر', metric: 'sport', target: 8, days: 30, bonus: 200 }
  ];
  async function scriptCall(action, extra) {
    var cfg = await DB.one('settings', 'public');
    if (!cfg || !cfg.url) throw new Error('لا يوجد رابط Apps Script محفوظ (الإعدادات ← رسالة الترحيب)');
    var idToken = await token();
    if (!idToken) throw new Error('غير مسجّل الدخول');
    var res = await fetch(cfg.url, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action: action, idToken: idToken }, extra || {}))
    });
    return res.json();
  }
  async function giveBonus(email, xp, reason) {
    email = String(email || '').toLowerCase();
    if (!email || !xp) return false;
    var cur = await DB.one('bonus', email).catch(function () { return null; });
    var items = (cur && Array.isArray(cur.items)) ? cur.items : [];
    items.push({ id: 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), xp: Math.round(xp), reason: String(reason || '').slice(0, 80), day: dayStamp() });
    await DB.set('bonus', email, { items: items.slice(-200), updatedAt: new Date().toISOString() });
    return true;
  }
  function chalTitle(ch) { return (ch.title && (ch.title.ar || ch.title.en)) || '—'; }
  function chalTarget(ch) { return (CHAL_METRIC_LABEL[ch.metric] || ch.metric) + ' · الهدف ' + num(ch.target); }
  async function secChallenges(main) {
    clear(main);
    var sec = secHead(main, 'المسابقات', 'اختر مسابقة جاهزة أو اكتب واحدة، وعدّلها إن أردت، ثم انشرها');
    var list = await DB.all('challenges').catch(function () { return []; });
    list.sort(function (a, b) { return String(b.start || '').localeCompare(String(a.start || '')); });

    /* القوالب */
    var tplCard = el('div', 'adm-card');
    var th = el('div', 'adm-card-h'); th.appendChild(el('b', '', 'مسابقات جاهزة')); tplCard.appendChild(th);
    tplCard.appendChild(el('p', 'adm-note', 'اضغط على واحدة لتملأ النموذج تحتها، ويمكنك تعديل أي شيء قبل النشر.'));
    var chips = el('div', 'adm-chips');
    var form = {};
    CHAL_TPL.forEach(function (tpl) {
      var b = el('button', 'adm-chip');
      b.type = 'button';
      b.textContent = tpl.title;
      b.addEventListener('click', function () {
        if (form.titleAr) form.titleAr.value = tpl.title;
        if (form.metric) { form.metric.value = tpl.metric; form.metric.dispatchEvent(new Event('change')); }
        if (form.target) form.target.value = tpl.target;
        if (form.days) form.days.value = tpl.days;
        if (form.bonus) form.bonus.value = tpl.bonus;
        if (form.teams) form.teams.value = tpl.teams ? 'فريق أ، فريق ب' : '';
        toast('استُكمل النموذج — عدّل وانشر');
        if (form.card && form.card.scrollIntoView) form.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      chips.appendChild(b);
    });
    tplCard.appendChild(chips);
    sec.appendChild(tplCard);

    /* الفورم */
    var card = el('div', 'adm-card glow');
    form.card = card;
    var h = el('div', 'adm-card-h'); h.appendChild(el('b', '', 'مسابقة جديدة')); card.appendChild(h);
    var g = el('div', 'adm-grid2');
    form.titleAr = input('', 'اسم المسابقة بالعربية');
    form.titleEn = input('', 'Challenge name (English)');
    form.metric = select(CHAL_METRICS.map(function (m) { return { value: m, label: CHAL_METRIC_LABEL[m] }; }), 'stars');
    form.target = input(5, 'الهدف', 'number');
    form.days = input(7, 'المدة بالأيام', 'number');
    form.bonus = input(100, 'نقاط لكل من يُكمل', 'number');
    form.start = input(dayStamp(), 'تاريخ البداية', 'date');
    g.append(field('الاسم (عربي)', form.titleAr), field('الاسم (إنجليزي)', form.titleEn), field('معيار الحساب', form.metric), field('الهدف', form.target), field('المدة بالأيام', form.days), field('نقاط الإتمام', form.bonus), field('تبدأ يوم', form.start));
    card.appendChild(g);
    form.sport = input('', 'الرياضة (لو الحساب برياضة معيّنة)');
    var sportWrap = field('الرياضة', form.sport);
    sportWrap.hidden = true;
    card.appendChild(sportWrap);
    form.metric.addEventListener('change', function () { sportWrap.hidden = form.metric.value !== 'sport'; });
    form.teams = input('', 'أسماء الفرق مفصولة بفاصلة (اختياري)');
    card.appendChild(field('فرق', form.teams));
    var g2 = el('div', 'adm-grid2');
    form.prizeAr = input('', 'الجائزة (تظهر للفائز)');
    form.prizeEn = input('', 'Prize (English)');
    g2.append(field('الجائزة (عربي)', form.prizeAr), field('الجائزة (إنجليزي)', form.prizeEn));
    card.appendChild(g2);
    var cmsg = el('p', 'adm-note');
    card.appendChild(btn('انشر المسابقة', 'pri wide', act(null, async function () {
      var titleAr = form.titleAr.value.trim();
      if (!titleAr) { cmsg.className = 'adm-note bad'; cmsg.textContent = 'اكتب اسم المسابقة.'; return; }
      if (form.metric.value === 'sport' && !form.sport.value.trim()) { cmsg.className = 'adm-note bad'; cmsg.textContent = 'اختر الرياضة.'; return; }
      var days = Math.max(1, Math.min(90, parseInt(form.days.value, 10) || 7));
      var start = form.start.value || dayStamp();
      var end = new Date(start + 'T12:00:00');
      end.setDate(end.getDate() + days - 1);
      var body = {
        title: { ar: titleAr.slice(0, 60), en: (form.titleEn.value.trim() || titleAr).slice(0, 60) },
        desc: { ar: '', en: '' },
        metric: form.metric.value,
        sport: form.metric.value === 'sport' ? form.sport.value.trim() : '',
        target: Math.max(1, parseFloat(form.target.value) || 1),
        start: start,
        end: dayStamp(end),
        kind: days <= 7 ? 'week' : 'month',
        teams: form.teams.value ? form.teams.value.split(/[،,]/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 4) : [],
        prize: { ar: form.prizeAr.value.trim().slice(0, 80), en: (form.prizeEn.value.trim() || form.prizeAr.value.trim()).slice(0, 80) },
        bonusXp: Math.max(0, Math.min(2000, parseInt(form.bonus.value, 10) || 0)),
        status: 'live', winners: [], createdAt: new Date().toISOString()
      };
      cmsg.className = 'adm-note'; cmsg.textContent = 'جارٍ النشر…';
      await DB.add('challenges', body);
      toast('نُشرت المسابقة');
      secChallenges(main);
    })));
    card.appendChild(cmsg);
    sec.appendChild(card);

    /* القائمة */
    var lc = el('div', 'adm-card');
    var lh = el('div', 'adm-card-h'); lh.appendChild(el('b', '', 'المسابقات (' + list.length + ')')); lc.appendChild(lh);
    if (!list.length) lc.appendChild(el('p', 'adm-note', 'لا توجد مسابقات بعد.'));
    var llist = el('div', 'adm-list');
    list.slice(0, 20).forEach(function (ch) {
      var row = el('div', 'adm-row');
      var m = el('div', 'adm-row-main');
      m.appendChild(el('div', 'adm-row-t', chalTitle(ch)));
      var live = ch.status === 'ended' ? 'انتهت' : (String(ch.end) < dayStamp() ? 'انتهى وقتها' : (String(ch.start) > dayStamp() ? 'ستبدأ قريباً' : 'جارية الآن'));
      m.appendChild(el('div', 'adm-row-s', (ch.start || '') + ' → ' + (ch.end || '') + ' · ' + chalTarget(ch) + ' · ' + live));
      row.appendChild(m);
      var acts = el('div', 'adm-row-act');
      if (ch.status !== 'ended') {
        acts.appendChild(btn('أنهها وكافئ الفائزين', 'sm', act(null, async function () {
          if (!await confirmBox('إنهاء المسابقة', 'سيُحسب الترتيب من حلقات المشتركين، وتُضاف للفائزين نقاط وتصلهم إشعارات. لا رجوع بعد ذلك.', 'أنهها', false)) return;
          var res = await scriptCall('chal_board', { id: ch.id, fresh: true });
          if (!res || !res.ok) throw new Error((res && res.error) || 'لم يستجب الخادم');
          var rows = res.board || [];
          var extra = [100, 60, 30];
          var winners = [];
          for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            if (!r.e) continue;
            var hit = r.v >= ch.target;
            var rank = i + 1;
            var xp = hit ? (ch.bonusXp || 0) : 0;
            if (rank <= 3 && r.v > 0) xp += extra[rank - 1];
            if (xp) await giveBonus(r.e, xp, chalTitle(ch));
            if (rank <= 3 && r.v > 0) {
              winners.push({ name: r.n, rank: rank, value: r.v });
              notify(r.e, 'chal_win', { r: rank, t: chalTitle(ch), p: (ch.prize && (ch.prize.ar || ch.prize.en)) || ('+' + xp) });
            } else if (hit) {
              notify(r.e, 'chal_done', { t: chalTitle(ch), x: xp });
            }
          }
          await DB.upd('challenges', ch.id, { status: 'ended', winners: winners, endedAt: new Date().toISOString() });
          toast('انتهت — ' + winners.length + ' فائز');
          secChallenges(main);
        })));
      }
      acts.appendChild(btn('', 'dan sm', act(null, async function () {
        if (!await confirmBox('حذف المسابقة', 'ستُحذف نهائياً ولن يظهر لها أي أثر للعملاء.', 'احذف', true)) return;
        await DB.del('challenges', ch.id);
        toast('تم الحذف.');
        secChallenges(main);
      }), 'trash'));
      row.appendChild(acts);
      llist.appendChild(row);
    });
    lc.appendChild(llist);
    sec.appendChild(lc);
  }
  defSection('challenges', 'المسابقات', 'trophy', secChallenges);

  /* ============================================================
     13) الجوائز والنقط والدعوات
     ============================================================ */
  var REWARD_SEEDS = [
    { ar: 'أسبوع اشتراك مجاني', en: 'A free subscription week', cost: 600 },
    { ar: 'خصم 20% على التجديد', en: '20% off renewal', cost: 900 },
    { ar: 'استشارة تغذية مجانية', en: 'Free nutrition consultation', cost: 1200 },
    { ar: 'جلسة تقييم مع المدرب', en: 'Assessment session', cost: 1500 },
    { ar: 'زجاجة ماء ADAM', en: 'ADAM water bottle', cost: 1000 },
    { ar: 'تي شيرت ADAM', en: 'ADAM T-shirt', cost: 2000 }
  ];
  function rewardTitle(r) { return (r.title && (r.title.ar || r.title.en)) || '—'; }
  async function secRewards(main) {
    clear(main);
    var sec = secHead(main, 'الجوائز والنقط', 'العملاء يستبدلون نقاطهم بجوائز — وأنت من يوافق. ويمكنك إهداء نقاط لأي عميل.');
    var d = await readAll(['redemptions', 'rewards', 'clients']);
    var reds = (d.redemptions || []).sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
    var rewards = (d.rewards || []).sort(function (a, b) { return (a.cost || 0) - (b.cost || 0); });
    var clients = d.clients || [];
    var pending = reds.filter(function (r) { return r.status === 'pending'; });

    var c1 = el('div', 'adm-card');
    var h1 = el('div', 'adm-card-h'); h1.appendChild(el('b', '', 'طلبات جوائز معلّقة (' + pending.length + ')')); c1.appendChild(h1);
    if (!pending.length) c1.appendChild(el('p', 'adm-note ok', 'لا توجد طلبات معلّقة.'));
    var list = el('div', 'adm-list');
    for (var i = 0; i < pending.length; i++) {
      (function (r) {
        var row = el('div', 'adm-row');
        var m = el('div', 'adm-row-main');
        m.appendChild(el('div', 'adm-row-t', (r.name || '') + ' — ' + (r.title || '') + ' (' + cnt(r.cost, 'نقطة واحدة', 'نقطتان', 'نقاط', 'نقطة') + ')'));
        var spent = reds.filter(function (x) { return x.email === r.email && x.status === 'approved'; }).reduce(function (s, x) { return s + (x.cost || 0); }, 0);
        m.appendChild(el('div', 'adm-row-s', r.email + ' · ' + (r.createdAt ? when(r.createdAt) : '')));
        row.appendChild(m);
        row.appendChild(el('span', 'adm-badge', 'صُرف سابقاً: ' + num(spent)));
        var acts = el('div', 'adm-row-act');
        acts.appendChild(btn('وافق', 'pri sm', act(null, async function () {
          await DB.upd('redemptions', r.id, { status: 'approved', decidedAt: new Date().toISOString() });
          var rw = await DB.one('rewards', r.reward).catch(function () { return null; });
          if (rw && typeof rw.stock === 'number' && rw.stock > 0) await DB.upd('rewards', r.reward, { stock: rw.stock - 1 });
          notify(r.email, 'redeem_ok', { t: r.title });
          toast('تمت الموافقة — وصل العميل إشعار');
          secRewards(main);
        })));
        acts.appendChild(btn('ارفض', 'dan sm', act(null, async function () {
          if (!await confirmBox('رفض طلب الجائزة', 'سيصل العميل إشعار بالرفض.', 'ارفض', true)) return;
          await DB.upd('redemptions', r.id, { status: 'rejected', decidedAt: new Date().toISOString() });
          notify(r.email, 'redeem_no', { t: r.title });
          toast('مرفوض');
          secRewards(main);
        })));
        row.appendChild(acts);
        list.appendChild(row);
      })(pending[i]);
    }
    c1.appendChild(list);
    sec.appendChild(c1);

    var c2 = el('div', 'adm-card');
    var h2 = el('div', 'adm-card-h'); h2.appendChild(el('b', '', 'الجوائز (' + rewards.length + ')')); c2.appendChild(h2);
    if (!rewards.length) {
      c2.appendChild(el('p', 'adm-note', 'لا توجد جوائز. يمكنك إضافة 6 جوائز مقترحة وتعديلها.'));
      c2.appendChild(btn('أضف جوائز مقترحة', 'sm', act(null, async function () {
        for (var k = 0; k < REWARD_SEEDS.length; k++) {
          var s = REWARD_SEEDS[k];
          await DB.add('rewards', { title: { ar: s.ar, en: s.en }, cost: s.cost, stock: -1, active: true, createdAt: new Date().toISOString() });
        }
        toast('أُضيفت الجوائز المقترحة');
        secRewards(main);
      }), 'plus'));
    }
    var rlist = el('div', 'adm-list');
    rewards.forEach(function (r) {
      var row = el('div', 'adm-row');
      var m = el('div', 'adm-row-main');
      m.appendChild(el('div', 'adm-row-t', rewardTitle(r) + (r.active === false ? ' · مخفية' : '')));
      m.appendChild(el('div', 'adm-row-s', typeof r.stock === 'number' && r.stock >= 0 ? ('المخزون: ' + num(r.stock)) : 'بدون حد للمخزون'));
      row.appendChild(m);
      var cost = input(r.cost, 'النقاط', 'number');
      cost.style.width = '90px';
      row.appendChild(cost);
      var acts = el('div', 'adm-row-act');
      acts.appendChild(btn('حفظ النقاط', 'sm', act(null, async function () {
        await DB.upd('rewards', r.id, { cost: Math.max(1, toNum(cost.value) || r.cost) });
        toast('تم الحفظ.');
      })));
      acts.appendChild(btn(r.active === false ? 'إظهار' : 'إخفاء', 'sm', act(null, async function () {
        await DB.upd('rewards', r.id, { active: r.active === false });
        secRewards(main);
      })));
      acts.appendChild(btn('', 'dan sm', act(null, async function () {
        if (!await confirmBox('حذف الجائزة', 'ستُحذف من متجر النقاط.', 'احذف', true)) return;
        await DB.del('rewards', r.id);
        toast('تم الحذف.');
        secRewards(main);
      }), 'trash'));
      row.appendChild(acts);
      rlist.appendChild(row);
    });
    c2.appendChild(rlist);
    var g = el('div', 'adm-grid3');
    var nAr = input('', 'اسم الجائزة بالعربية');
    var nEn = input('', 'Reward name (English)');
    var nCost = input('', 'النقاط', 'number');
    g.append(field('الاسم (عربي)', nAr), field('الاسم (إنجليزي)', nEn), field('النقاط', nCost));
    c2.appendChild(g);
    c2.appendChild(btn('أضف جائزة', 'pri sm', act(null, async function () {
      if (!nAr.value.trim() || !(toNum(nCost.value) > 0)) { toast('اكتب الاسم والنقاط', true); return; }
      await DB.add('rewards', { title: { ar: nAr.value.trim().slice(0, 60), en: (nEn.value.trim() || nAr.value.trim()).slice(0, 60) }, cost: toNum(nCost.value), stock: -1, active: true, createdAt: new Date().toISOString() });
      toast('تمت الإضافة.');
      secRewards(main);
    }), 'plus'));
    sec.appendChild(c2);

    var c3 = el('div', 'adm-card');
    var h3 = el('div', 'adm-card-h'); h3.appendChild(el('b', '', 'نقط هدية لعميل')); c3.appendChild(h3);
    var g3 = el('div', 'adm-grid3');
    var gEmail = input('', 'إيميل العميل', 'email');
    gEmail.setAttribute('dir', 'ltr');
    var gXp = input('', 'عدد النقاط', 'number');
    var gWhy = input('', 'السبب (يظهر له)');
    g3.append(field('الإيميل', gEmail), field('النقاط', gXp), field('السبب', gWhy));
    c3.appendChild(g3);
    c3.appendChild(btn('أرسل النقاط', 'pri sm', act(null, async function () {
      var xp = toNum(gXp.value);
      if (!gEmail.value.trim() || !xp) { toast('اكتب الإيميل والنقاط', true); return; }
      await giveBonus(gEmail.value.trim(), xp, gWhy.value.trim());
      notify(gEmail.value.trim(), 'bonus_gift', { n: xp });
      toast('وصلت النقاط');
      gXp.value = ''; gWhy.value = '';
    }), 'gift'));
    sec.appendChild(c3);

    var invited = clients.filter(function (c) { return c.invitedBy; });
    var c4 = el('div', 'adm-card');
    var h4 = el('div', 'adm-card-h'); h4.appendChild(el('b', '', 'الدعوات (' + invited.length + ')')); c4.appendChild(h4);
    c4.appendChild(el('p', 'adm-note', 'عملاء انضموا من رابط صديقهم. عند اشتراك الجديد فعلياً كافئ كليهما (200 نقطة لكل واحد).'));
    if (!invited.length) c4.appendChild(el('p', 'adm-note', 'لا توجد دعوات بعد.'));
    var ilist = el('div', 'adm-list');
    invited.forEach(function (c) {
      var row = el('div', 'adm-row');
      var m = el('div', 'adm-row-main');
      m.appendChild(el('div', 'adm-row-t', (c.name || c.id) + ' ← ' + (c.invitedByName || c.invitedBy)));
      m.appendChild(el('div', 'adm-row-s', c.id + ' ← ' + c.invitedBy));
      row.appendChild(m);
      if (c.inviteRewarded) row.appendChild(badge('كوفئت', 'ok'));
      else {
        var acts = el('div', 'adm-row-act');
        acts.appendChild(btn('كافئ كليهما', 'sm', act(null, async function () {
          await giveBonus(c.id, 200, 'مكافأة دعوة صديق');
          await giveBonus(c.invitedBy, 200, 'مكافأة دعوة صديق');
          await DB.upd('clients', c.id, { inviteRewarded: true });
          notify([c.id, c.invitedBy], 'invite_reward', { n: 200 });
          toast('كوفئوا');
          secRewards(main);
        })));
        row.appendChild(acts);
      }
      ilist.appendChild(row);
    });
    c4.appendChild(ilist);
    sec.appendChild(c4);
  }
  defSection('rewards', 'الجوائز', 'gift', secRewards);

  /* ============================================================
     14) الأصدقاء والستوري
     ============================================================ */
  var SOC_REASON = { bother: 'مضايقة أو تحرش', photo: 'صورة غير مناسبة', fake: 'حساب غير حقيقي', other: 'شيء آخر' };
  function socPair(a, b) {
    a = String(a || '').toLowerCase(); b = String(b || '').toLowerCase();
    return a < b ? a + '__' + b : b + '__' + a;
  }
  async function secSocial(main) {
    clear(main);
    var sec = secHead(main, 'الأصدقاء والستوري', 'الأصدقاء بين العملاء يضيفون بعضهم بكود — هنا توافق على الطلبات وترى البلاغات والستوري');
    var cfg = await DB.one('appConfig', 'social').catch(function () { return null; });
    var d = await readAll(['friendships', 'reports', 'stories']);
    var friends = d.friendships || [], reports = d.reports || [], stories = d.stories || [];
    var nowIso = new Date().toISOString();
    var live = stories.filter(function (s) { return String(s.expiresAt || '') > nowIso; });

    var c0 = el('div', 'adm-card');
    var approval = checkbox('طلبات الصداقة تنتظر موافقتي الأول', !(cfg && cfg.approval === false));
    approval.input.addEventListener('change', act(null, async function () {
      await DB.set('appConfig', 'social', { approval: approval.input.checked, updatedAt: new Date().toISOString() });
      toast('تم الحفظ.');
    }));
    c0.appendChild(approval);
    sec.appendChild(c0);

    sec.appendChild(kpis([
      { label: 'طلبات صداقة', value: num(friends.filter(function (f) { return f.status === 'review'; }).length), kind: 'warn' },
      { label: 'بلاغات', value: num(reports.length), kind: reports.length ? 'bad' : '' },
      { label: 'ستوري نشط', value: num(live.length) },
      { label: 'صداقات نشطة', value: num(friends.filter(function (f) { return f.status === 'active'; }).length), kind: 'ok' }
    ]));

    var review = friends.filter(function (f) { return f.status === 'review'; });
    var c1 = el('div', 'adm-card');
    var h1 = el('div', 'adm-card-h'); h1.appendChild(el('b', '', 'طلبات بانتظار موافقتك (' + review.length + ')')); c1.appendChild(h1);
    if (!review.length) c1.appendChild(el('p', 'adm-note', 'لا توجد طلبات.'));
    var l1 = el('div', 'adm-list');
    review.forEach(function (f) {
      var row = el('div', 'adm-row');
      var m = el('div', 'adm-row-main');
      m.appendChild(el('div', 'adm-row-t', (f.fromName || f.from) + ' ⇄ ' + (f.toName || f.to)));
      var sm = el('div', 'adm-row-s', f.from + ' ⇄ ' + f.to);
      sm.setAttribute('dir', 'ltr');
      m.appendChild(sm);
      row.appendChild(m);
      var acts = el('div', 'adm-row-act');
      acts.appendChild(btn('موافق', 'pri sm', act(null, async function () {
        await DB.upd('friendships', f.id, { status: 'active', updatedAt: new Date().toISOString() });
        notify([f.from, f.to], 'friend_ok_admin', {});
        toast('مقبول');
        secSocial(main);
      })));
      acts.appendChild(btn('رفض', 'dan sm', act(null, async function () {
        if (!await confirmBox('رفض طلب الصداقة', 'الطلب هيتشال. عندك 5 ثواني ترجّعه بعد الرفض.', 'ارفض', true)) return;
        var snap = Object.assign({}, f);
        delete snap.id;
        await DB.del('friendships', f.id);
        undoToast('رُفض الطلب', 5000, async function () {
          await DB.set('friendships', f.id, snap);
          toast('رجع الطلب زي ما كان');
          secSocial(main);
        });
        secSocial(main);
      })));
      row.appendChild(acts);
      l1.appendChild(row);
    });
    c1.appendChild(l1);
    sec.appendChild(c1);

    var c2 = el('div', 'adm-card');
    var h2 = el('div', 'adm-card-h'); h2.appendChild(el('b', '', 'البلاغات (' + reports.length + ')')); c2.appendChild(h2);
    if (!reports.length) c2.appendChild(el('p', 'adm-note ok', 'لا توجد بلاغات.'));
    var l2 = el('div', 'adm-list');
    reports.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); }).forEach(function (r) {
      var row = el('div', 'adm-row');
      var m = el('div', 'adm-row-main');
      m.appendChild(el('div', 'adm-row-t', (SOC_REASON[r.reason] || 'سبب آخر') + (r.story ? ' · على قصة' : '')));
      var sm = el('div', 'adm-row-s', r.from + ' → ' + r.about + ' · ' + when(r.createdAt));
      sm.setAttribute('dir', 'ltr');
      m.appendChild(sm);
      row.appendChild(m);
      var acts = el('div', 'adm-row-act');
      acts.appendChild(btn('ألغِ الصداقة واحذف', 'dan sm', act(null, async function () {
        if (!await confirmBox('قطع العلاقة', 'ستُحذف الصداقة والستوري المبلَّغ عنه والبلاغ نفسه.', 'نفّذ', true)) return;
        try { await DB.del('friendships', socPair(r.from, r.about)); } catch (e) { /* ممكن مش موجودة */ }
        if (r.story) { try { await DB.del('stories', r.story); } catch (e) { /* عادي */ } }
        try { await DB.del('reports', r.id); } catch (e) { /* عادي */ }
        toast('تم التنفيذ.');
        secSocial(main);
      })));
      acts.appendChild(btn('لا مشكلة', 'sm', act(null, async function () {
        await DB.del('reports', r.id);
        toast('حُذف البلاغ');
        secSocial(main);
      })));
      row.appendChild(acts);
      l2.appendChild(row);
    });
    c2.appendChild(l2);
    sec.appendChild(c2);

    var c3 = el('div', 'adm-card');
    var h3 = el('div', 'adm-card-h'); h3.appendChild(el('b', '', 'ستوري نشط (' + live.length + ')')); c3.appendChild(h3);
    if (!live.length) c3.appendChild(el('p', 'adm-note', 'لا يوجد ستوري نشط الآن.'));
    var grid = el('div', 'adm-grid-cards');
    live.forEach(function (s) {
      var cell = el('div', 'adm-item');
      if (String(s.photo || '').indexOf('data:image') === 0) {
        var img = el('img');
        img.src = s.photo;
        cell.appendChild(img);
      }
      cell.appendChild(el('b', '', (s.name || s.owner || '')));
      if (s.caption) cell.appendChild(el('small', '', s.caption));
      cell.appendChild(btn('احذف الستوري', 'dan sm', act(null, async function () {
        if (!await confirmBox('حذف الستوري', 'سيختفي من كل الأصدقاء.', 'احذف', true)) return;
        await DB.del('stories', s.id);
        toast('تم الحذف.');
        secSocial(main);
      })));
      grid.appendChild(cell);
    });
    c3.appendChild(grid);
    sec.appendChild(c3);
  }
  defSection('social', 'الأصدقاء', 'team', secSocial);

  /* ============================================================
     15) قصص النجاح (قبل وبعد)
     ============================================================ */
  async function secStories(main) {
    clear(main);
    var sec = secHead(main, 'قصص النجاح (قبل وبعد)', 'تُعرض في الصفحة الرئيسية — أضف صور عميل وافق كتابياً على النشر، ويمكنك إخفاؤها في أي وقت');
    var rows = await DB.all('successStories').catch(function (e) { throw e; });
    if (!rows.length) sec.appendChild(emptyBox('star', 'لا توجد قصص بعد', 'أضف أول قصة من الأسفل — تحتاج صورتين وموافقة العميل.'));
    var list = el('div', 'adm-list');
    rows.forEach(function (s) {
      var card = el('div', 'adm-card');
      var head = el('div', 'adm-card-h');
      head.appendChild(el('b', '', s.caption || 'قصة'));
      head.appendChild(badge(s.active === false ? 'مخفية' : 'ظاهرة', s.active === false ? '' : 'ok'));
      card.appendChild(head);
      var imgs = el('div', 'adm-media');
      [['قبل', s.beforeImage], ['بعد', s.afterImage]].forEach(function (pair) {
        if (!pair[1]) return;
        var box = el('div');
        var img = el('img');
        img.src = pair[1];
        img.alt = pair[0];
        box.appendChild(img);
        box.appendChild(el('div', 'adm-row-s', pair[0]));
        imgs.appendChild(box);
      });
      card.appendChild(imgs);
      var on = checkbox('ظاهرة في الصفحة الرئيسية', s.active !== false);
      card.appendChild(on);
      var row = el('div', 'adm-row-act');
      row.appendChild(btn('حفظ', 'sm', act(null, async function () {
        await DB.upd('successStories', s.id, { active: on.input.checked });
        toast('تم الحفظ.');
      })));
      row.appendChild(btn('حذف', 'dan sm', act(null, async function () {
        if (!await confirmBox('حذف القصة', 'ستُحذف من الصفحة الرئيسية نهائياً.', 'احذف', true)) return;
        await DB.del('successStories', s.id);
        toast('تم الحذف.');
        secStories(main);
      }), 'trash'));
      card.appendChild(row);
      list.appendChild(card);
    });
    sec.appendChild(list);

    var add = el('div', 'adm-card glow');
    var ah = el('div', 'adm-card-h'); ah.appendChild(el('b', '', 'قصة جديدة')); add.appendChild(ah);
    var before = '', after = '';
    var prevB = el('div'), prevA = el('div');
    var bBtn = btn('اختر صورة «قبل»', 'sm', act(null, async function () {
      var data = await pickImage(1400, 0.75);
      if (!data) return;
      before = data; clear(prevB);
      var img = el('img'); img.src = data;
      img.style.cssText = 'height:110px;border-radius:10px;border:1px solid rgba(255,255,255,.12)';
      prevB.appendChild(img); bBtn.textContent = 'تغيير صورة «قبل»';
    }), 'image');
    var aBtn = btn('اختر صورة «بعد»', 'sm', act(null, async function () {
      var data = await pickImage(1400, 0.75);
      if (!data) return;
      after = data; clear(prevA);
      var img = el('img'); img.src = data;
      img.style.cssText = 'height:110px;border-radius:10px;border:1px solid rgba(255,255,255,.12)';
      prevA.appendChild(img); aBtn.textContent = 'تغيير صورة «بعد»';
    }), 'image');
    var prow = el('div', 'adm-row-act');
    prow.append(bBtn, aBtn);
    add.appendChild(prow);
    var pgrid = el('div', 'adm-row-act');
    pgrid.append(prevB, prevA);
    add.appendChild(pgrid);
    var cap = input('', 'تعليق قصير (اختياري)');
    add.appendChild(field('التعليق', cap));
    var consent = checkbox('العميل وافق كتابياً على نشر هذه الصور في الصفحة الرئيسية', false);
    add.appendChild(consent);
    var msg = el('p', 'adm-note');
    add.appendChild(btn('إضافة القصة', 'pri wide', act(null, async function () {
      if (!before || !after) { msg.className = 'adm-note bad'; msg.textContent = 'يلزم الصورتان.'; return; }
      if (!consent.input.checked) { msg.className = 'adm-note bad'; msg.textContent = 'يلزم تأكيد موافقة العميل.'; return; }
      msg.className = 'adm-note'; msg.textContent = 'جارٍ الحفظ…';
      await DB.set('successStories', 'story_' + Date.now(), { beforeImage: before, afterImage: after, caption: cap.value.trim(), consentConfirmed: true, active: true, createdAt: new Date().toISOString() });
      toast('أُضيفت القصة');
      secStories(main);
    })));
    add.appendChild(msg);
    sec.appendChild(add);
  }
  defSection('stories', 'قصص النجاح', 'star', secStories);

  /* ============================================================
     16) رسائل التواصل (leads)
     ============================================================ */
  async function secLeads(main) {
    clear(main);
    var sec = secHead(main, 'رسائل التواصل', 'زوار يرغبون في التحدث مع الفريق قبل التسجيل — ردّ عليهم بالهاتف أو واتساب');
    var rows = await DB.all('leads').catch(function (e) { throw e; });
    rows.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
    var fresh = rows.filter(function (l) { return !l.contacted && !l.accepted; }).length;
    if (!rows.length) { sec.appendChild(emptyBox('chat', 'لا توجد رسائل', 'ستظهر هنا أول رسالة من الصفحة الرئيسية.')); return; }
    sec.appendChild(kpis([
      { label: 'لم يُتابَع الرد', value: num(fresh), kind: fresh ? 'warn' : '' },
      { label: 'إجمالي الرسائل', value: num(rows.length) }
    ]));
    var list = el('div', 'adm-list');
    rows.forEach(function (l) {
      var card = el('div', 'adm-card');
      var head = el('div', 'adm-card-h');
      head.appendChild(el('b', '', l.name || 'زائر'));
      head.appendChild(badge(l.accepted ? 'أصبح عميلاً' : (l.contacted ? 'تمت المتابعة' : 'جديد'), l.accepted ? 'ok' : l.contacted ? 'info' : 'warn'));
      card.appendChild(head);
      var phone = l.phone || (l.contact && String(l.contact).indexOf('@') === -1 ? l.contact : '');
      var email = l.email || (l.contact && String(l.contact).indexOf('@') !== -1 ? l.contact : '');
      var row = el('div', 'adm-row-act');
      if (phone) {
        var tel = el('a', 'adm-btn sm', phone);
        tel.href = 'tel:' + String(phone).replace(/\s/g, '');
        var wa = el('a', 'adm-btn sm', 'واتساب');
        wa.href = 'https://wa.me/' + String(phone).replace(/[^0-9]/g, '');
        wa.target = '_blank'; wa.rel = 'noopener';
        row.append(tel, wa);
      }
      if (email) {
        var mail = el('a', 'adm-btn sm', email);
        mail.href = 'mailto:' + email;
        row.appendChild(mail);
      }
      card.appendChild(row);
      if (l.message) card.appendChild(el('div', 'adm-row-b', l.message));
      if (l.createdAt) card.appendChild(el('div', 'adm-row-s', when(l.createdAt)));
      var contacted = checkbox('تم التواصل معه', !!l.contacted);
      card.appendChild(contacted);
      contacted.input.addEventListener('change', act(null, async function () {
        await DB.upd('leads', l.id, { contacted: contacted.input.checked });
        toast('تم الحفظ.');
      }));
      if (!l.accepted) {
        var acc = btn('اقبله كعميل', 'sm', act(null, async function () {
          if (!email) { toast('يلزم بريد إلكتروني لإنشاء حساب عميل', true); return; }
          var exists = await DB.one('clients', email).catch(function (e) {
            if (String((e && e.code) || '').indexOf('permission-denied') !== -1) return { id: email };
            throw e;
          });
          if (exists) {
            await DB.upd('leads', l.id, { accepted: true, contacted: true });
            toast('الحساب موجود بالفعل — سُجِّل كعميل');
            secLeads(main);
            return;
          }
          await DB.set('clients', email, {
            name: l.name || '', email: email, phone: phone || '',
            coachEmail: me(), onboarded: false, fromLead: true, createdBy: me(),
            trialStartedAt: dayStamp(), createdAt: new Date().toISOString()
          }, true);
          await DB.upd('leads', l.id, { accepted: true, contacted: true });
          toast('تم إنشاء حساب عميل بهذا البريد');
          secLeads(main);
        }));
        acc.disabled = !email;
        if (!email) acc.title = 'لا يوجد بريد إلكتروني في الرسالة';
        card.appendChild(acc);
      }
      list.appendChild(card);
    });
    sec.appendChild(list);
  }
  /* ============================================================
     16ب) طلبات الاستشارة (consultRequests) — نفس مصدر تقرير اليوم
     ============================================================ */
  var consultFilter = 'pending';
  async function secConsults(main) {
    clear(main);
    var sec = secHead(main, 'طلبات الاستشارة', 'طلبات العملاء للمتخصصين — الأقدم أولاً، والرد يُسجَّل على المستند نفسه');
    var rows = await DB.all('consultRequests');
    var names = {};
    try { (await DB.all('clients')).forEach(function (c) { if (c && c.email) names[String(c.email).toLowerCase()] = c.name || c.email; }); } catch (e) { /* غير متاح */ }
    try { (await DB.all('providers')).forEach(function (p) { if (p && p.email) names[String(p.email).toLowerCase()] = p.name || p.email; }); } catch (e) { /* غير متاح */ }
    var nameOf = function (email) { var k = String(email || '').toLowerCase(); return names[k] || email || '—'; };
    var ms = function (v) { var d = tsDate(v); return d ? d.getTime() : 0; };
    var daysBetween = function (from, to) { return Math.max(0, Math.floor(((to || Date.now()) - from) / 86400000)); };
    var isPending = function (r) { return (r.status || 'pending') !== 'answered'; };
    var daysAr = function (n) { return n === 1 ? 'يوم' : (n === 2 ? 'يومان' : (n <= 10 ? num(n) + ' أيام' : num(n) + ' يوماً')); };
    rows.sort(function (a, b) { return ms(a.createdAt) - ms(b.createdAt); });
    var pending = rows.filter(isPending);
    sec.appendChild(kpis([
      { label: 'تنتظر الرد', value: cnt(pending.length, 'طلب واحد', 'طلبان', 'طلبات', 'طلب'), kind: pending.length ? 'warn' : 'ok' },
      { label: 'أقدم طلب', value: pending.length ? daysAr(daysBetween(ms(pending[0].createdAt))) : '—', kind: (pending.length && daysBetween(ms(pending[0].createdAt)) > 7) ? 'bad' : '' },
      { label: 'تم الرد', value: cnt(rows.length - pending.length, 'طلب واحد', 'طلبان', 'طلبات', 'طلب') },
      { label: 'إجمالي الطلبات', value: cnt(rows.length, 'طلب واحد', 'طلبان', 'طلبات', 'طلب') }
    ]));
    if (!rows.length) { sec.appendChild(emptyBox('chat', 'لا توجد طلبات استشارة', 'سيظهر هنا أول طلب من عميل.')); return; }
    var chips = el('div', 'adm-chips');
    [['pending', 'تنتظر الرد'], ['answered', 'تم الرد عليها'], ['all', 'الكل']].forEach(function (c) {
      var b = el('button', 'adm-chip' + (consultFilter === c[0] ? ' on' : ''), c[1]);
      b.type = 'button';
      b.addEventListener('click', function () { consultFilter = c[0]; secConsults(main); });
      chips.appendChild(b);
    });
    sec.appendChild(chips);
    var shown = rows.filter(function (r) {
      if (consultFilter === 'pending') return isPending(r);
      if (consultFilter === 'answered') return !isPending(r);
      return true;
    });
    if (!shown.length) { sec.appendChild(emptyBox('check', 'لا توجد طلبات في هذا الفلتر', 'اختر «الكل».')); return; }
    var list = el('div', 'adm-list');
    shown.forEach(function (r) {
      var card = el('div', 'adm-card');
      var head = el('div', 'adm-card-h');
      head.appendChild(el('b', '', r.clientName || nameOf(r.clientEmail)));
      head.appendChild(badge(isPending(r) ? 'ينتظر الرد' : 'تم الرد', isPending(r) ? 'warn' : 'ok'));
      card.appendChild(head);
      var meta = [];
      meta.push('المتخصص: ' + nameOf(r.providerEmail));
      var created = tsDate(r.createdAt);
      meta.push('التاريخ: ' + (created ? dateAr(dayStamp(created)) : '—'));
      if (isPending(r)) meta.push('مضى ' + daysAr(daysBetween(ms(r.createdAt))) + ' على الطلب');
      else {
        var ans = tsDate(r.answeredAt);
        meta.push(ans ? 'تم الرد في ' + dateAr(dayStamp(ans)) : 'تم الرد');
      }
      card.appendChild(el('div', 'adm-row-s', meta.join(' · ')));
      if (r.type) card.appendChild(el('div', 'adm-row-s', 'النوع: ' + r.type));
      if (r.text) {
        var t = String(r.text);
        card.appendChild(el('div', 'adm-row-b', t.length > 320 ? t.slice(0, 320) + '…' : t));
      }
      if ((r.files || []).length) card.appendChild(el('div', 'adm-row-s', num((r.files || []).length) + ' مرفق'));
      if (isPending(r)) {
        var acts = el('div', 'adm-row-act');
        acts.appendChild(btn('تعليمه كمُجاب', 'sm', act(null, async function () {
          await DB.upd('consultRequests', r.id, { status: 'answered', answeredAt: new Date().toISOString() });
          toast('تم تسجيل الرد على الطلب');
          secConsults(main);
        }), 'check'));
        card.appendChild(acts);
      }
      list.appendChild(card);
    });
    sec.appendChild(list);
  }
  defSection('consults', 'طلبات الاستشارة', 'chat', secConsults);

  defSection('leads', 'رسائل التواصل', 'chat', secLeads);

  /* ============================================================
     17) طلبات الانضمام (مدربين/متخصصين + أماكن)
     ============================================================ */
  function appSpecs(app) {
    if (Array.isArray(app.specialties) && app.specialties.filter(Boolean).length) return app.specialties.filter(Boolean);
    return app.specialty ? [app.specialty] : [];
  }
  async function secApps(main) {
    clear(main);
    var P = await prov();
    var sec = secHead(main, 'طلبات الانضمام', 'راجع بيانات كل طلب — الموافقة تضيف المتخصص تلقائيًا بالإيميل والتخصص نفسه');
    var apps = await DB.all('providerApplications').catch(function (e) { throw e; });
    apps.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
    var pend = apps.filter(function (a) { return a.status !== 'approved' && a.status !== 'rejected'; }).length;
    sec.appendChild(kpis([
      { label: 'طلبات معلّقة', value: num(pend), kind: pend ? 'warn' : '' },
      { label: 'إجمالي الطلبات', value: num(apps.length) }
    ]));
    if (!apps.length) sec.appendChild(emptyBox('inbox', 'لا توجد طلبات انضمام', 'سيظهر هنا أي طلب من صفحة الانضمام.'));
    var list = el('div', 'adm-list');
    apps.forEach(function (a) {
      var specs = appSpecs(a);
      var card = el('div', 'adm-card');
      var head = el('div', 'adm-card-h');
      head.appendChild(el('b', '', (a.name || a.email) + ' — ' + specs.map(function (s) { return specName(P, s); }).join('، ')));
      head.appendChild(badge(a.status === 'approved' ? 'مقبول' : a.status === 'rejected' ? 'مرفوض' : 'معلّق', a.status === 'approved' ? 'ok' : a.status === 'rejected' ? 'bad' : 'warn'));
      card.appendChild(head);
      card.appendChild(el('div', 'adm-row-s', a.email + (a.contact ? ' · ' + a.contact : '') + (a.createdAt ? ' · ' + when(a.createdAt) : '')));
      if (a.message) card.appendChild(el('div', 'adm-row-b', a.message));
      if (a.status !== 'approved' && a.status !== 'rejected') {
        var row = el('div', 'adm-row-act');
        row.appendChild(btn('قبول', 'pri sm', act(null, async function () {
          await DB.set('providers', a.email, {
            name: a.name, email: a.email,
            specialty: specs[0] || a.specialty,
            specialties: specs,
            isMedical: specs.some(function (s) { return P.SPECIALTIES[s] && P.SPECIALTIES[s].medical; })
          });
          await DB.upd('providerApplications', a.id, { status: 'approved' });
          toast('تمت الموافقة وأُضيف كمتخصص');
          secApps(main);
        })));
        row.appendChild(btn('رفض', 'dan sm', act(null, async function () {
          if (!await confirmBox('رفض الطلب', 'سيُسجَّل الطلب مرفوضًا.', 'ارفض', true)) return;
          await DB.upd('providerApplications', a.id, { status: 'rejected' });
          toast('مرفوض');
          secApps(main);
        })));
        card.appendChild(row);
      }
      list.appendChild(card);
    });
    sec.appendChild(list);

    var places = await DB.all('directoryRequests').catch(function () { return null; });
    var pc = el('div', 'adm-card');
    var ph = el('div', 'adm-card-h'); ph.appendChild(el('b', '', 'طلبات تسجيل الأماكن (جيم / نادي / متجر)')); pc.appendChild(ph);
    if (places === null) {
      pc.appendChild(el('p', 'adm-note bad', 'لم أقرأ طلبات الأماكن.'));
    } else {
      var pendingPlaces = places.filter(function (p) { return p.state === 'pending'; });
      pc.appendChild(el('p', 'adm-note', pendingPlaces.length ? (pendingPlaces.length + ' طلب ينتظر مراجعة. الموافقة تُنشئ صفحة في الدليل، وتتم من شاشة إدارة الدليل لمراجعة الشهادات.') : 'لا توجد طلبات أماكن معلّقة.'));
      pendingPlaces.slice(0, 6).forEach(function (p) {
        var nm = (p.name && (p.name.ar || p.name.en)) || '—';
        var row = el('div', 'adm-row');
        var m = el('div', 'adm-row-main');
        m.appendChild(el('div', 'adm-row-t', nm + ' · ' + (p.kind || '') + ' · ' + (p.action || '')));
        m.appendChild(el('div', 'adm-row-s', (p.ownerEmail || '') + (p.createdAt ? ' · ' + when(p.createdAt) : '')));
        row.appendChild(m);
        pc.appendChild(row);
      });
      if (pendingPlaces.length) {
        pc.appendChild(btn('افتح إدارة الدليل', 'sm', function () {
          close();
          var tile = document.querySelector('[data-key="diradm"]');
          if (tile) { tile.click(); return; }
          toast('تُفتح إدارة الدليل من لوحة المدرب (مربع «إدارة الدليل»)', true);
        }, 'external'));
      }
    }
    sec.appendChild(pc);
  }
  defSection('apps', 'طلبات الانضمام', 'inbox', secApps);

  /* ============================================================
     18) إدارة الوصول
     ============================================================ */
  var accessEmail = '';
  function accessBlocked(data) { return !!(data && data.accessOverride && data.accessOverride.blocked); }
  async function secAccess(main) {
    clear(main);
    var sec = secHead(main, 'إدارة الوصول', 'ابحث ببريد أي عميل أو متخصص لتمديد وصوله أو إيقافه');
    var lookup = input(accessEmail, 'البريد الإلكتروني', 'email');
    lookup.setAttribute('dir', 'ltr');
    var msg = el('p', 'adm-note');
    var box = el('div');
    var card = el('div', 'adm-card');
    var row = el('div', 'adm-row-act');
    row.appendChild(lookup);
    row.appendChild(btn('ابحث', 'pri', act(null, async function () {
      accessEmail = lookup.value.trim().toLowerCase();
      if (!accessEmail) return;
      clear(box);
      box.appendChild(el('div', 'adm-skel'));
      var found = await findAccount(accessEmail);
      clear(box);
      if (!found) { box.appendChild(emptyBox('search', 'لا يوجد حساب بهذا البريد', 'تأكد من البريد وأعد المحاولة.')); return; }
      box.appendChild(accessCard(found, main));
    })));
    card.appendChild(row);
    card.appendChild(msg);
    sec.appendChild(card);
    sec.appendChild(box);
    if (accessEmail) {
      var found = await findAccount(accessEmail).catch(function () { return null; });
      if (found) box.appendChild(accessCard(found, main));
    }
  }
  async function findAccount(email) {
    var c = await DB.one('clients', email).catch(function () { return null; });
    if (c) return { coll: 'clients', email: email, data: c };
    var p = await DB.one('providers', email).catch(function () { return null; });
    if (p) return { coll: 'providers', email: email, data: p };
    return null;
  }
  function accessCard(found, main) {
    var data = found.data || {};
    var card = el('div', 'adm-card glow');
    var head = el('div', 'adm-card-h');
    head.appendChild(el('b', '', (data.name || found.email) + ' — ' + (found.coll === 'clients' ? 'عميل' : 'متخصص')));
    card.appendChild(head);
    var st = accessBlocked(data) ? 'الوصول موقوف' : (data.accessOverride && data.accessOverride.until ? 'ممدّد حتى ' + data.accessOverride.until : 'لا يوجد تمديد أو إيقاف يدوي');
    card.appendChild(el('div', 'adm-row-s', st));
    if (data.pendingPayment) card.appendChild(el('div', 'adm-row-s', 'طلب دفع: ' + (data.pendingPayment.status || '') + ' · ' + money(data.pendingPayment.amount)));
    var msg = el('p', 'adm-note');
    var dateRow = el('div', 'adm-row-act');
    var dateIn = input('', '', 'date');
    dateRow.appendChild(dateIn);
    dateRow.appendChild(btn('تمديد حتى هذا التاريخ', 'sm', act(null, async function () {
      if (!dateIn.value) { toast('اختر التاريخ', true); return; }
      await DB.upd(found.coll, found.email, { 'accessOverride.until': dateIn.value, 'accessOverride.blocked': noField() });
      toast('تم التمديد.');
      secAccess(main);
    })));
    card.appendChild(field('امنح وصولًا حتى تاريخ', dateRow));
    var acts = el('div', 'adm-row-act');
    acts.appendChild(btn(accessBlocked(data) ? 'إلغاء الإيقاف' : 'إيقاف الوصول', accessBlocked(data) ? 'sm' : 'dan sm', act(null, async function () {
      await DB.upd(found.coll, found.email, { 'accessOverride.blocked': accessBlocked(data) ? noField() : true });
      toast(accessBlocked(data) ? 'أُلغي الإيقاف' : 'أُوقف الوصول');
      secAccess(main);
    })));
    acts.appendChild(btn('إلغاء أي تمديد يدوي', 'sm', act(null, async function () {
      await DB.upd(found.coll, found.email, { 'accessOverride.until': noField(), 'accessOverride.blocked': noField() });
      toast('أُلغي التمديد');
      secAccess(main);
    })));
    card.appendChild(acts);

    var P = PROV;
    var roleBox = el('div', 'adm-card tight');
    var rh = el('div', 'adm-card-h'); rh.appendChild(el('b', '', 'إدارة الدور والحساب')); roleBox.appendChild(rh);
    var protectedAccount = found.email === me();
    if (protectedAccount) {
      roleBox.appendChild(el('p', 'adm-note', 'هذا حسابك — محمي، ولا يمكن تحويله أو حذفه من هنا.'));
    } else if (found.coll === 'clients') {
      roleBox.appendChild(el('p', 'adm-note', 'الدور الحالي: عميل. التحويل إلى متخصص يفتح لوحة المدرب ويجعل ملفه يظهر في «اختر فريقك».'));
      var specSel = select(Object.keys((P && P.SPECIALTIES) || {}).map(function (k) { return { value: k, label: specName(P, k) }; }), 'coach');
      roleBox.appendChild(field('التخصص', specSel));
      roleBox.appendChild(btn('حوّله لمتخصص', 'sm', act(null, async function () {
        if (!await confirmBox('تحويل الحساب لمتخصص', 'سيُفتح له ملف متخصص بالتخصص الذي اخترته، وتبقى بياناته كعميل كما هي.', 'حوّل', false)) return;
        var specs = [specSel.value];
        await DB.set('providers', found.email, {
          name: data.name || found.email, email: found.email,
          specialty: specs[0], specialties: specs,
          isMedical: !!(P && P.SPECIALTIES[specs[0]] && P.SPECIALTIES[specs[0]].medical)
        }, true);
        toast('حُوِّل إلى متخصص');
        secAccess(main);
      })));
    } else {
      roleBox.appendChild(el('p', 'adm-note', 'الدور الحالي: متخصص. الإرجاع إلى عميل يحذف مستند المتخصص بعد حفظ نسخة منه داخل ملف العميل.'));
      roleBox.appendChild(btn('أعده عميلًا', 'sm', act(null, async function () {
        if (!await confirmBox('إرجاع الحساب لعميل', 'سيُحذف مستند المتخصص (مع حفظ نسخة في ملف العميل).', 'أعد', true)) return;
        var cData = await DB.one('clients', found.email).catch(function () { return null; });
        await DB.set('clients', found.email, {
          email: found.email, name: (cData && cData.name) || data.name || found.email,
          formerProvider: Object.assign({}, data, { demotedAt: new Date().toISOString() })
        }, true);
        await DB.del('providers', found.email);
        try { await DB.del('providerPublic', found.email); } catch (e) { /* عادي */ }
        toast('أُعيد عميلًا');
        secAccess(main);
      })));
    }
    var delWrap = el('div');
    var delBtn = btn('احذف الحساب نهائيًا', 'dan sm', function () {
      delBtn.hidden = true;
      var warn = el('p', 'adm-note bad', 'سيُحذف مستند الحساب وخططه وتمارينه ومحادثاته ومتابعته — لا رجوع. اكتب البريد بالضبط للتأكيد: ' + found.email);
      var conf = input('', found.email, 'email');
      conf.setAttribute('dir', 'ltr');
      var go = btn('تأكيد المسح', 'dan sm', act(null, async function () {
        if (conf.value.trim().toLowerCase() !== found.email) { toast('البريد غير مطابق', true); return; }
        var failed = await wipeAccount(found.email);
        toast(failed ? ('مُسح، لكن ' + failed + ' عنصر يحتاج حذفاً يدوياً') : 'مُسح الحساب', !!failed);
        accessEmail = '';
        secAccess(main);
      }));
      go.disabled = true;
      conf.addEventListener('input', function () { go.disabled = conf.value.trim().toLowerCase() !== found.email; });
      delWrap.append(warn, conf, go);
    });
    delWrap.appendChild(delBtn);
    if (!protectedAccount) roleBox.appendChild(delWrap);
    card.appendChild(roleBox);
    card.appendChild(msg);
    return card;
  }
  async function wipeAccount(email) {
    var failed = 0;
    var kill = async function (coll, id) { try { await DB.del(coll, id); } catch (e) { failed++; } };
    var killSub = async function (parent, sub) {
      try {
        var rows = await DB.all(parent + '/' + email + '/' + sub);
        for (var i = 0; i < rows.length; i++) await kill(parent + '/' + email + '/' + sub, rows[i].id);
      } catch (e) { /* مفيش مجموعة فرعية */ }
    };
    await killSub('chats', 'messages');
    await killSub('inbody', 'scans');
    var names = ['workouts', 'rehab', 'nutrition', 'activity', 'inbody', 'checkins', 'progress', 'foodlog', 'chats', 'providerPublic', 'providers', 'clients'];
    for (var i = 0; i < names.length; i++) {
      var doc = await DB.one(names[i], email).catch(function () { return null; });
      if (doc) await kill(names[i], email);
    }
    return failed;
  }
  defSection('access', 'إدارة الوصول', 'lock', secAccess);

  /* ============================================================
     شاشات المكتبات (تمارين / أغذية / مكملات / رياضة) + مركز المهام
     ============================================================ */
  var MUSCLE_AR = {
    chest: 'الصدر', shoulders: 'الكتف', biceps: 'البايسبس', triceps: 'الترايسبس', forearms: 'الساعد',
    abdominals: 'البطن', obliques: 'الجوانب', neck: 'الرقبة', lats: 'اللاتس', traps: 'شبه المنحرفة',
    middleback: 'منتصف الظهر', lowerback: 'أسفل الظهر', glutes: 'الأرداف', quadriceps: 'الفخذ الأمامي',
    hamstrings: 'الفخذ الخلفي', calves: 'بطة الساق', adductors: 'الضامة', abductors: 'المبعدة', fullbody: 'الجسم كامل'
  };
  var EQUIP_AR = {
    barbell: 'بار', dumbbell: 'دمبل', cable: 'كابل', machine: 'جهاز', bodyweight: 'وزن الجسم',
    kettlebell: 'كيتل بل', bands: 'أشرطة مقاومة', trx: 'TRX', ball: 'كرة', bench: 'بنش', cardio: 'كارديو',
    smith: 'سميث', ezbar: 'بار متعرج', plate: 'قرص', sled: 'زلاجة', rope: 'حبل', box: 'صندوق'
  };
  function muscleName(k) { return MUSCLE_AR[k] || k; }
  function equipName(k) { return EQUIP_AR[k] || k; }
  /* اسم العنصر: بعض المكتبات بتسمّي الحقل name والبعض ar/en مباشرة */
  function nm(x) {
    if (!x) return '';
    return pv(x.name) || pv(x.ar) || pv(x.en) || '';
  }
  function pv(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v);
    if (v.ar || v.en) return String(v.ar || v.en);
    return '';
  }
  var LIB = { ex: null, food: null, supp: null, hub: null };
  function dedupe(list) {
    var seen = {}, out = [];
    list.forEach(function (x) { if (!x || !x.id || seen[x.id]) return; seen[x.id] = 1; out.push(x); });
    return out;
  }
  async function loadEx() {
    if (LIB.ex) return LIB.ex;
    var base = [];
    try { var m = await import('./exercise-library.js'); base = (m.EXERCISE_LIBRARY || []).slice(); } catch (e) { /* مش متاح */ }
    try {
      var x = await import('./library/exercises-index.js');
      Object.keys(x).forEach(function (k) { if (Array.isArray(x[k])) base = base.concat(x[k]); });
    } catch (e) { /* مش متاح */ }
    LIB.ex = dedupe(base);
    return LIB.ex;
  }
  async function loadFood() {
    if (LIB.food) return LIB.food;
    var base = [];
    try { var m = await import('./food-library.js'); base = (m.FOOD_LIBRARY || []).slice(); LIB.foodCats = m.FOOD_CATEGORIES || {}; } catch (e) { /* مش متاح */ }
    try { var x = await import('./library/food-extra.js'); base = base.concat(x.FOOD_LIBRARY_EXTRA || []); } catch (e) { /* مش متاح */ }
    LIB.food = dedupe(base);
    return LIB.food;
  }
  async function loadSupp() {
    if (LIB.supp) return LIB.supp;
    var base = [];
    try { var m = await import('./supplement-library.js'); base = (m.SUPPLEMENT_LIBRARY || []).slice(); LIB.suppCats = m.SUPPLEMENT_CATEGORIES || {}; } catch (e) { /* مش متاح */ }
    try { var x = await import('./library/supplements-extra.js'); base = base.concat(x.SUPPLEMENT_LIBRARY_EXTRA || []); } catch (e) { /* مش متاح */ }
    LIB.supp = dedupe(base);
    return LIB.supp;
  }
  var HUB_FILES = {
    tests: ['tests-general', 'tests-general-b', 'tests-sport'],
    equip: ['equipment'],
    rules: ['sport-rules', 'sport-rules-b', 'sport-rules-c'],
    tactics: ['tactics', 'tactics-b']
  };
  async function loadHub() {
    if (LIB.hub) return LIB.hub;
    var out = {};
    for (var kind in HUB_FILES) {
      out[kind] = [];
      for (var i = 0; i < HUB_FILES[kind].length; i++) {
        try {
          var mod = await import('./library/' + HUB_FILES[kind][i] + '.js');
          Object.keys(mod).forEach(function (k) { if (Array.isArray(mod[k])) out[kind] = out[kind].concat(mod[k]); });
        } catch (e) { /* ملف مش موجود */ }
      }
    }
    LIB.hub = out;
    return out;
  }
  function searchBar(value, ph, onInput) {
    var w = el('div', 'adm-search');
    html(w, ico('search'));
    var i = input(value || '', ph || 'ابحث…');
    i.type = 'search';
    i.addEventListener('input', onInput);
    w.appendChild(i);
    w.input = i;
    return w;
  }
  function chipsBar(items, active, onPick) {
    var box = el('div', 'adm-chips');
    items.forEach(function (it) {
      var b = el('button', 'adm-chip' + (String(it.value) === String(active) ? ' on' : ''));
      b.type = 'button';
      b.appendChild(document.createTextNode(it.label));
      if (it.n !== undefined) b.appendChild(el('span', 'n', num(it.n)));
      b.addEventListener('click', function () { onPick(it.value); });
      box.appendChild(b);
    });
    return box;
  }
  function matches(text, q) { return !q || String(text || '').toLowerCase().indexOf(q) !== -1; }
  function chipsInto(box, items, active, onPick) {
    clear(box);
    items.forEach(function (it) {
      var b = el('button', 'adm-chip' + (String(it.value) === String(active) ? ' on' : ''));
      b.type = 'button';
      b.appendChild(document.createTextNode(it.label));
      if (it.n !== undefined) b.appendChild(el('span', 'n', num(it.n)));
      b.addEventListener('click', function () { onPick(it.value); });
      box.appendChild(b);
    });
    return box;
  }
  function pager(list, shown, onMore) {
    if (list.length <= shown) return null;
    var w = el('div', 'adm-more');
    w.appendChild(btn('اعرض المزيد (' + num(list.length - shown) + ')', 'sm', onMore));
    return w;
  }

  /* ---------- 101) مكتبة التمارين ---------- */
  var exState = { q: '', muscle: '', equip: '', shown: 40 };
  async function screenExercises(main) {
    clear(main);
    var sec = secHead(main, 'مكتبة التمارين', 'كل تمرين باسمه وطريقة أدائه وعضلاته وأدواته — ابحث أو فلتر');
    var list = await loadEx();
    var wrap = el('div');
    if (!list.length) { sec.appendChild(emptyBox('dumbbell', 'لم تُحمّل المكتبة', 'أعد تحميل الصفحة.')); return; }
    var muscles = {}, equips = {};
    list.forEach(function (x) {
      (x.primaryMuscles || []).forEach(function (m) { muscles[m] = (muscles[m] || 0) + 1; });
      if (x.equipment) equips[x.equipment] = (equips[x.equipment] || 0) + 1;
    });
    var toolbar = el('div', 'adm-toolbar');
    var search = searchBar(exState.q, 'اسم التمرين…', function () { exState.q = search.input.value.trim().toLowerCase(); exState.shown = 40; paint(); });
    toolbar.appendChild(search);
    toolbar.appendChild(select([{ value: '', label: 'كل العضلات' }].concat(Object.keys(muscles).sort().map(function (k) { return { value: k, label: muscleName(k) + ' (' + muscles[k] + ')' }; })), exState.muscle));
    toolbar.lastChild.addEventListener('change', function () { exState.muscle = this.value; exState.shown = 40; paint(); });
    toolbar.appendChild(select([{ value: '', label: 'كل الأدوات' }].concat(Object.keys(equips).sort().map(function (k) { return { value: k, label: equipName(k) + ' (' + equips[k] + ')' }; })), exState.equip));
    toolbar.lastChild.addEventListener('change', function () { exState.equip = this.value; exState.shown = 40; paint(); });
    sec.appendChild(toolbar);
    sec.appendChild(wrap);
    var detail = el('div');
    sec.insertBefore(detail, wrap);

    function paint() {
      var rows = list.filter(function (x) {
        if (exState.muscle && (x.primaryMuscles || []).indexOf(exState.muscle) === -1) return false;
        if (exState.equip && x.equipment !== exState.equip) return false;
        if (!exState.q) return true;
        var hay = [pv(x.name), (x.name && x.name.en) || '', muscleName((x.primaryMuscles || [])[0]), equipName(x.equipment)].join(' ').toLowerCase();
        return hay.indexOf(exState.q) !== -1;
      });
      clear(wrap);
      wrap.appendChild(el('div', 'adm-count', rows.length > exState.shown ? ('يظهر ' + num(exState.shown) + ' من ' + cnt(rows.length, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرين')) : cnt(rows.length, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرين')));
      var grid = el('div', 'adm-grid-cards');
      rows.slice(0, exState.shown).forEach(function (x) {
        var b = el('button', 'adm-item');
        b.type = 'button';
        var top = el('div', 'adm-item-top');
        html(top, ico('dumbbell'));
        top.appendChild(el('b', '', pv(x.name)));
        b.appendChild(top);
        var tags = el('div', 'adm-tagrow');
        (x.primaryMuscles || []).slice(0, 3).forEach(function (m) { tags.appendChild(el('span', 'adm-tag', muscleName(m))); });
        if (x.equipment) tags.appendChild(el('span', 'adm-tag', equipName(x.equipment)));
        b.appendChild(tags);
        b.addEventListener('click', function () { showExDetail(detail, x); });
        grid.appendChild(b);
      });
      wrap.appendChild(grid);
      if (!rows.length) wrap.appendChild(emptyBox('search', 'لا توجد نتائج', 'اختر كلمة أخرى أو أزل الفلتر.'));
      var more = pager(rows, exState.shown, function () { exState.shown += 40; paint(); });
      if (more) wrap.appendChild(more);
    }
    paint();
  }
  function showExDetail(box, x) {
    clear(box);
    var d = el('div', 'adm-detail');
    d.appendChild(el('h3', '', pv(x.name)));
    var tags = el('div', 'adm-tagrow');
    (x.primaryMuscles || []).forEach(function (m) { tags.appendChild(el('span', 'adm-tag', muscleName(m))); });
    (x.secondaryMuscles || []).forEach(function (m) { tags.appendChild(el('span', 'adm-tag', 'ثانوي: ' + muscleName(m))); });
    if (x.equipment) tags.appendChild(el('span', 'adm-tag', equipName(x.equipment)));
    if (x.level) tags.appendChild(el('span', 'adm-tag', String(x.level)));
    d.appendChild(tags);
    var how = pv(x.howTo) || pv(x.how) || pv(x.description);
    if (how) d.appendChild(el('div', 'adm-row-b', how));
    var tips = pv(x.tips) || pv(x.cues);
    if (tips) d.appendChild(el('div', 'adm-row-s', 'نصائح: ' + tips));
    var closeBtn = btn('إغلاق', 'sm', function () { clear(box); });
    d.appendChild(closeBtn);
    box.appendChild(d);
    try { d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* عادي */ }
  }
  SCREENS.exercises = { title: 'مكتبة التمارين', sub: 'التمارين بالعضلات والأدوات وطريقة الأداء', render: screenExercises };

  /* ---------- 99) مكتبة الأغذية ---------- */
  var foodState = { q: '', cat: '', shown: 40 };
  async function screenFoods(main) {
    clear(main);
    var sec = secHead(main, 'مكتبة الأغذية', 'القيم لكل 100 جرام — سعرات وبروتين وكربوهيدرات ودهون');
    var list = await loadFood();
    if (!list.length) { sec.appendChild(emptyBox('apple', 'لم تُحمّل المكتبة', 'أعد تحميل الصفحة.')); return; }
    var cats = LIB.foodCats || {};
    var counts = {};
    list.forEach(function (f) { counts[f.cat] = (counts[f.cat] || 0) + 1; });
    var toolbar = el('div', 'adm-toolbar');
    var search = searchBar(foodState.q, 'اسم الأكل…', function () { foodState.q = search.input.value.trim().toLowerCase(); foodState.shown = 40; paint(); });
    toolbar.appendChild(search);
    sec.appendChild(toolbar);
    var chipItems = [{ value: '', label: 'الكل', n: list.length }].concat(Object.keys(counts).map(function (k) { return { value: k, label: pv(cats[k]) || k, n: counts[k] }; }));
    var chipBox = el('div');
    chipBox.appendChild(chipsBar(chipItems, foodState.cat, function (v) { foodState.cat = v; foodState.shown = 40; paint(); }));
    sec.appendChild(chipBox);
    var wrap = el('div');
    sec.appendChild(wrap);
    function paint() {
      chipBox.firstChild.replaceWith(chipsBar(chipItems, foodState.cat, function (v) { foodState.cat = v; foodState.shown = 40; paint(); }));
      var rows = list.filter(function (f) {
        if (foodState.cat && f.cat !== foodState.cat) return false;
        if (!foodState.q) return true;
        return matches([nm(f), (f.name && f.name.en) || '', f.en || ''].join(' '), foodState.q);
      });
      clear(wrap);
      wrap.appendChild(el('div', 'adm-count', rows.length > foodState.shown ? ('يظهر ' + num(foodState.shown) + ' من ' + cnt(rows.length, 'صنف واحد', 'صنفان', 'أصناف', 'صنف')) : cnt(rows.length, 'صنف واحد', 'صنفان', 'أصناف', 'صنف')));
      var tw = el('div', 'adm-table-wrap');
      var tb = el('table', 'adm-table');
      var thead = el('thead'); var tr = el('tr');
      ['الصنف', 'سعرات', 'بروتين', 'كربوهيدرات', 'دهون'].forEach(function (h) { tr.appendChild(el('th', '', h)); });
      thead.appendChild(tr); tb.appendChild(thead);
      var body = el('tbody');
      rows.slice(0, foodState.shown).forEach(function (f) {
        var r = el('tr');
        var c1 = el('td');
        c1.appendChild(el('div', 'adm-row-t', nm(f)));
        c1.appendChild(el('div', 'adm-row-s', pv(cats[f.cat]) || f.cat || ''));
        r.appendChild(c1);
        [f.c, f.p, f.cb, f.f].forEach(function (v) { r.appendChild(el('td', 'num', v === undefined || v === null ? '—' : num(Math.round(Number(v) * 10) / 10))); });
        body.appendChild(r);
      });
      tb.appendChild(body);
      tw.appendChild(tb);
      wrap.appendChild(tw);
      if (!rows.length) wrap.appendChild(emptyBox('search', 'لا توجد نتائج', 'اختر كلمة أخرى.'));
      var more = pager(rows, foodState.shown, function () { foodState.shown += 40; paint(); });
      if (more) wrap.appendChild(more);
    }
    paint();
  }
  SCREENS.foods = { title: 'مكتبة الأغذية', sub: 'قيم الأكل لكل 100 جرام', render: screenFoods };

  /* ---------- 100) مكتبة المكملات ---------- */
  var suppState = { q: '', cat: '', shown: 30 };
  var GRADE_AR = { strong: 'دليل قوي', moderate: 'دليل متوسط', limited: 'دليل محدود' };
  async function screenSupplements(main) {
    clear(main);
    var sec = secHead(main, 'مكتبة المكملات', 'مرجع تعليمي للمدرب والمتخصص — ليس وصفة طبية');
    var list = await loadSupp();
    if (!list.length) { sec.appendChild(emptyBox('pill', 'لم تُحمّل المكتبة', 'أعد تحميل الصفحة.')); return; }
    var cats = LIB.suppCats || {};
    sec.appendChild(el('div', 'adm-warnbox', 'أي عميل لديه حالة مرضية أو يتناول دواءً أو حامل — يجب أن يرجع إلى طبيب أو أخصائي تغذية إكلينيكي قبل أي مكمل.'));
    var counts = {};
    list.forEach(function (s) { counts[s.cat] = (counts[s.cat] || 0) + 1; });
    var toolbar = el('div', 'adm-toolbar');
    var search = searchBar(suppState.q, 'اسم المكمل…', function () { suppState.q = search.input.value.trim().toLowerCase(); suppState.shown = 30; paint(); });
    toolbar.appendChild(search);
    sec.appendChild(toolbar);
    var chipBox = el('div');
    var chipItems = [{ value: '', label: 'الكل', n: list.length }].concat(Object.keys(counts).map(function (k) { return { value: k, label: pv(cats[k]) || k, n: counts[k] }; }));
    chipBox.appendChild(chipsBar(chipItems, suppState.cat, function (v) { suppState.cat = v; suppState.shown = 30; paint(); }));
    sec.appendChild(chipBox);
    var detail = el('div');
    sec.appendChild(detail);
    var wrap = el('div');
    sec.appendChild(wrap);
    function paint() {
      chipBox.firstChild.replaceWith(chipsBar(chipItems, suppState.cat, function (v) { suppState.cat = v; suppState.shown = 30; paint(); }));
      var rows = list.filter(function (s) {
        if (suppState.cat && s.cat !== suppState.cat) return false;
        if (!suppState.q) return true;
        return matches([nm(s), (s.name && s.name.en) || '', s.en || '', pv(s.use)].join(' '), suppState.q);
      });
      clear(wrap);
      wrap.appendChild(el('div', 'adm-count', rows.length > suppState.shown ? ('يظهر ' + num(suppState.shown) + ' من ' + cnt(rows.length, 'مكمل واحد', 'مكملان', 'مكملات', 'مكمل')) : cnt(rows.length, 'مكمل واحد', 'مكملان', 'مكملات', 'مكمل')));
      var grid = el('div', 'adm-grid-cards');
      rows.slice(0, suppState.shown).forEach(function (s) {
        var b = el('button', 'adm-item');
        b.type = 'button';
        var top = el('div', 'adm-item-top');
        html(top, ico('pill'));
        top.appendChild(el('b', '', nm(s)));
        b.appendChild(top);
        b.appendChild(el('small', '', digitsAr(pv(s.dose) || '')));
        var tags = el('div', 'adm-tagrow');
        if (s.cat) tags.appendChild(el('span', 'adm-tag', pv(cats[s.cat]) || s.cat));
        if (s.grade) tags.appendChild(el('span', 'adm-tag', GRADE_AR[s.grade] || s.grade));
        b.appendChild(tags);
        b.addEventListener('click', function () { showSuppDetail(detail, s); });
        grid.appendChild(b);
      });
      wrap.appendChild(grid);
      if (!rows.length) wrap.appendChild(emptyBox('search', 'لا توجد نتائج', 'اختر كلمة أخرى.'));
      var more = pager(rows, suppState.shown, function () { suppState.shown += 30; paint(); });
      if (more) wrap.appendChild(more);
    }
    paint();
  }
  function showSuppDetail(box, s) {
    clear(box);
    var d = el('div', 'adm-detail');
    d.appendChild(el('h3', '', nm(s)));
    var kv = el('dl', 'adm-kv');
    [['الجرعة الشائعة', pv(s.dose)], ['التوقيت', pv(s.when)], ['الاستخدام', pv(s.use)], ['تحذيرات', pv(s.care)], ['قوة الدليل', GRADE_AR[s.grade] || pv(s.grade)]].forEach(function (pair) {
      if (!pair[1]) return;
      kv.appendChild(el('dt', '', pair[0]));
      kv.appendChild(el('dd', '', pair[1]));
    });
    d.appendChild(kv);
    d.appendChild(btn('إغلاق', 'sm', function () { clear(box); }));
    box.appendChild(d);
    try { d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* عادي */ }
  }
  SCREENS.supplements = { title: 'مكتبة المكملات', sub: 'جرعات وتوقيت وتحذيرات وقوة الدليل', render: screenSupplements };

  /* ---------- 96) مكتبة الرياضة ---------- */
  var HUB_TABS = [['tests', 'الاختبارات'], ['equip', 'الأدوات'], ['rules', 'القوانين والمقاسات'], ['tactics', 'الجمل والخطط']];
  var hubState = { tab: 'tests', q: '', shown: 25 };
  var HUB_DEF = null;
  async function hubDefs() {
    if (HUB_DEF) return HUB_DEF;
    HUB_DEF = { tests: [], equip: [], tactics: [], rules: [], sports: [] };
    try { var d = await import('./library/hub-defs.js'); HUB_DEF.tests = d.TEST_CATEGORIES || []; HUB_DEF.equip = d.EQUIP_CATEGORIES || []; HUB_DEF.tactics = d.TACTIC_KINDS || []; HUB_DEF.rules = d.RULE_SECTIONS || []; } catch (e) { /* مش متاح */ }
    try { var s = await import('./sports.js'); HUB_DEF.sports = s.SPORTS || []; } catch (e) { /* مش متاح */ }
    return HUB_DEF;
  }
  function hubLabel(list, id) {
    var f = (list || []).filter(function (x) { return x.id === id; })[0];
    return f ? (f.ar || f.en || id) : '';
  }
  async function screenSports(main) {
    clear(main);
    var sec = secHead(main, 'مكتبة الرياضة', 'الاختبارات بمعاييرها، الأدوات، القوانين والمقاسات، والجمل والخطط — لكل الرياضات');
    var hub = await loadHub();
    var HD = await hubDefs();
    var total = 0;
    HUB_TABS.forEach(function (t) { total += (hub[t[0]] || []).length; });
    if (!total) { sec.appendChild(emptyBox('ball', 'لم تُحمّل المكتبة', 'أعد تحميل الصفحة.')); return; }
    var tabBox = el('div', 'adm-chips');
    sec.appendChild(tabBox);
    var toolbar = el('div', 'adm-toolbar');
    var search = searchBar(hubState.q, 'ابحث في المكتبة…', function () { hubState.q = search.input.value.trim().toLowerCase(); hubState.shown = 25; paint(); });
    toolbar.appendChild(search);
    sec.appendChild(toolbar);
    var detail = el('div');
    sec.appendChild(detail);
    var wrap = el('div');
    sec.appendChild(wrap);

    function title(it) {
      if (hubState.tab === 'rules') return hubLabel(HD.sports, it.sport) || it.sport || '—';
      return pv(it.name) || '—';
    }
    function subOf(it) {
      if (hubState.tab === 'tests') return hubLabel(HD.tests, it.category);
      if (hubState.tab === 'equip') return hubLabel(HD.equip, it.category);
      if (hubState.tab === 'tactics') return [hubLabel(HD.tactics, it.kind), hubLabel(HD.sports, it.sport)].filter(Boolean).join(' · ');
      if (hubState.tab === 'rules') return num((it.sections || []).length) + ' أقسام';
      return '';
    }
    function paint() {
      chipsInto(tabBox, HUB_TABS.map(function (t) { return { value: t[0], label: t[1], n: (hub[t[0]] || []).length }; }), hubState.tab, function (v) {
        hubState.tab = v; hubState.q = ''; search.input.value = ''; hubState.shown = 25; clear(detail); paint();
      });
      var list = hub[hubState.tab] || [];
      var rows = list.filter(function (it) {
        if (!hubState.q) return true;
        return matches([pv(it.name), (it.name && it.name.en) || '', pv(it.desc), hubLabel(HD.sports, it.sport), subOf(it)].join(' '), hubState.q);
      });
      clear(wrap);
      wrap.appendChild(el('div', 'adm-count', rows.length > hubState.shown ? ('يظهر ' + num(hubState.shown) + ' من ' + cnt(rows.length, 'عنصر واحد', 'عنصران', 'عناصر', 'عنصر')) : cnt(rows.length, 'عنصر واحد', 'عنصران', 'عناصر', 'عنصر')));
      var grid = el('div', 'adm-grid-cards');
      rows.slice(0, hubState.shown).forEach(function (it) {
        var b = el('button', 'adm-item');
        b.type = 'button';
        var top = el('div', 'adm-item-top');
        html(top, ico(hubState.tab === 'equip' ? 'box' : hubState.tab === 'rules' ? 'list' : hubState.tab === 'tactics' ? 'target' : 'chart'));
        top.appendChild(el('b', '', title(it)));
        b.appendChild(top);
        var sub = subOf(it);
        if (sub) b.appendChild(el('small', '', sub));
        b.addEventListener('click', function () { showHubDetail(detail, it, hubState.tab, HD); });
        grid.appendChild(b);
      });
      wrap.appendChild(grid);
      if (!rows.length) wrap.appendChild(emptyBox('search', 'لا توجد نتائج', 'اختر كلمة أخرى.'));
      var more = pager(rows, hubState.shown, function () { hubState.shown += 25; paint(); });
      if (more) wrap.appendChild(more);
    }
    paint();
  }
  function showHubDetail(box, it, tab, HD) {
    clear(box);
    var d = el('div', 'adm-detail');
    var name = tab === 'rules' ? (hubLabel(HD.sports, it.sport) || it.sport) : (pv(it.name) || '—');
    d.appendChild(el('h3', '', name));
    if (tab === 'rules') {
      if (it.source) d.appendChild(el('div', 'adm-row-s', 'المصدر: ' + it.source));
      (it.sections || []).forEach(function (s) {
        var sub = el('div', 'adm-card tight');
        sub.appendChild(el('b', '', pv(s.label) || hubLabel(HD.rules, s.id) || s.id || ''));
        (s.items || []).forEach(function (row) {
          var kv = el('div', 'adm-row-s', (pv(row.label) ? pv(row.label) + ': ' : '') + (pv(row.value) || pv(row.text) || ''));
          sub.appendChild(kv);
        });
        d.appendChild(sub);
      });
    } else {
      var kv = el('dl', 'adm-kv');
      var skip = { name: 1, id: 1, sections: 1 };
      Object.keys(it).forEach(function (k) {
        if (skip[k]) return;
        var v = it[k];
        var text = '';
        if (typeof v === 'string' || typeof v === 'number') text = String(v);
        else if (Array.isArray(v)) text = v.map(pv).filter(Boolean).join('، ');
        else if (v && (v.ar || v.en)) text = pv(v);
        else if (v && typeof v === 'object') {
          var parts = [];
          Object.keys(v).forEach(function (k2) {
            var vv = v[k2];
            if (typeof vv === 'string' || typeof vv === 'number') parts.push(pv(vv));
            else if (Array.isArray(vv)) parts.push(vv.map(pv).filter(Boolean).join('، '));
            else if (vv && (vv.ar || vv.en)) parts.push(pv(vv));
          });
          text = parts.filter(Boolean).slice(0, 8).join(' · ');
        }
        if (!text || text.length > 800) return;
        kv.appendChild(el('dt', '', k));
        kv.appendChild(el('dd', '', text));
      });
      d.appendChild(kv);
    }
    d.appendChild(btn('إغلاق', 'sm', function () { clear(box); }));
    box.appendChild(d);
    try { d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* عادي */ }
  }
  SCREENS.sports = { title: 'مكتبة الرياضة · إدارة', sub: 'اختبارات وأدوات وقوانين وخطط', render: screenSports };

  /* ---------- 103) مركز المهام — tasks في Firestore ---------- */
  var TASK_ROLES = [['client', 'عميل'], ['coach', 'مدرب'], ['specialist', 'متخصص'], ['admin', 'إدارة المنصة'], ['partner', 'شريك (متجر / جيم / عيادة)']];
  var taskState = { tab: 'open', staff: false, rows: [], edit: null, sample: false };
  function tsDate(v) {
    if (!v) return null;
    try {
      if (typeof v.toDate === 'function') return v.toDate();
      if (v.seconds) return new Date(v.seconds * 1000);
    } catch (e) { /* عادي */ }
    var d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }
  /* مركز المهام القديم (adam-tasks.js) ماكانش بيقرا من فايرستور أصلًا: بياخد
     بيانات نموذجية من adam-tasks-data.js (isSample: true) + مهام الشخص على
     الجهاز. مجموعة tasks مالهاش قاعدة في firestore.rules، فالقراءة بترجع
     permission-denied. بدل ما نعرض شاشة خطأ، بنقرا نفس المصدر القديم ونقول
     صريح إنها مهام نموذجية. */
  function sampleTaskRows() {
    var D = window.ADAM_TASKS_DATA;
    if (!D || !D.SEEDS) return null;
    var role = D.SEEDS.admin ? 'admin' : (D.SEEDS.coach ? 'coach' : Object.keys(D.SEEDS)[0]);
    var seeds = D.SEEDS[role] || [];
    if (!seeds.length) return null;
    var base = new Date();
    base.setHours(12, 0, 0, 0);
    function stamp(d) {
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }
    function pick(v) {
      if (!v) return '';
      if (typeof v === 'string') return v;
      return String(v.ar || v.en || '');
    }
    var rows = seeds.map(function (sd) {
      var due = null;
      if (sd.due !== null && sd.due !== undefined) {
        var d = new Date(base);
        d.setDate(base.getDate() + Number(sd.due));
        due = stamp(d);
      }
      return {
        id: 'sample:' + sd.k, sample: true, role: role,
        title: pick(sd.t), dueDate: due, note: pick(sd.n),
        assigneeEmail: '', clientEmail: '', doneBy: null
      };
    });
    return { rows: rows, role: role };
  }

  function dueStamp(v) {
    if (v && typeof v === 'object' && !v.toDate && !v.seconds && ('dueDate' in v)) v = v.dueDate;
    var d = tsDate(v);
    return d ? dayStamp(d) : '';
  }
  function doneKey() { return String(myUid() || '').replace(/[.@#$\[\]\/]/g, '_'); }
  function isDoneByMe(t) { return !!(t && t.doneBy && t.doneBy[doneKey()]); }
  function roleLabel(id) {
    for (var i = 0; i < TASK_ROLES.length; i++) if (TASK_ROLES[i][0] === id) return TASK_ROLES[i][1];
    return id || '';
  }
  async function migrateLocalTasks() {
    if (localStorage.getItem('adam-adm-tasks:migrated')) return 0;
    var keys = [], made = 0;
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(':migrated') === -1 && (k.indexOf('adam-tasks') === 0 || k.indexOf('adam-adm-tasks') === 0)) keys.push(k);
    }
    for (var j = 0; j < keys.length; j++) {
      var rec = null;
      try { rec = JSON.parse(localStorage.getItem(keys[j]) || '{}'); } catch (e) { rec = null; }
      var mine = (rec && rec.mine) || [];
      for (var m = 0; m < mine.length; m++) {
        var it = mine[m];
        if (!it || !it.title) continue;
        try {
          await DB.add('tasks', {
            title: String(it.title).slice(0, 160), note: 'مترحّلة من مركز المهام القديم', dueDate: it.due ? new Date(String(it.due) + 'T09:00:00') : null,
            role: 'client', assigneeEmail: me(), clientEmail: me(), createdBy: me(), createdAt: new Date().toISOString(),
            status: 'open', doneBy: {}, source: 'manual'
          });
          made++;
        } catch (e) { /* نكمّل */ }
      }
      try { localStorage.removeItem(keys[j]); } catch (e) { /* عادي */ }
    }
    try { localStorage.setItem('adam-adm-tasks:migrated', '1'); } catch (e) { /* عادي */ }
    return made;
  }
  async function screenTasks(main) {
    clear(main);
    var sec = secHead(main, 'مركز المهام', 'المهام المطلوبة منك — «تم» تُسجَّل على حسابك في قاعدة البيانات');
    var box = el('div');
    sec.appendChild(box);
    var email = myEmailNow();
    taskState.me = email;
    box.appendChild(el('div', 'adm-loading', 'جارٍ قراءة المهام…'));
    var prov = null;
    try { prov = await DB.one('providers', email); } catch (e) { prov = null; }
    taskState.staff = !!(prov && (prov.email || prov.name));
    var migrated = 0;
    try { migrated = await migrateLocalTasks(); } catch (e) { migrated = 0; }
    try {
      var all = await DB.all('tasks');
      taskState.rows = (all || []).filter(function (t) {
        if (!t) return false;
        if (taskState.staff) return true;
        return String(t.assigneeEmail || '').toLowerCase() === email || String(t.clientEmail || '').toLowerCase() === email;
      });
      taskState.sample = false;
    } catch (e) {
      var sample = sampleTaskRows();
      if (!sample) {
        clear(box);
        box.appendChild(errBox(errText(e), function () { screenTasks(main); }));
        return;
      }
      taskState.rows = sample.rows;
      taskState.sample = true;
      taskState.staff = false;
      taskState.edit = null;
      /* العنوان الفرعي ما يقولش إن المهام بتتحفظ في قاعدة البيانات وهي نموذجية */
      var subEl = sec.querySelector('p');
      if (subEl) subEl.textContent = 'المهام المطلوبة ومواعيدها';
      if (migrated) toast('نُقلت ' + cnt(migrated, 'مهمة واحدة', 'مهمتان', 'مهام', 'مهمة') + ' من النسخة القديمة');
      paint();
      return;
    }
    if (migrated) toast('نُقلت ' + cnt(migrated, 'مهمة واحدة', 'مهمتان', 'مهام', 'مهمة') + ' من النسخة القديمة');
    paint();
    function paint() {
      clear(box);
      if (taskState.sample) {
        var warn = el('div', 'adm-warnbox');
        warn.appendChild(el('b', '', 'داتا نموذجية — القراءة من قاعدة البيانات فشلت'));
        warn.appendChild(el('p', '', 'مجموعة tasks مش مقروءة بالصلاحيات الحالية، فالشاشة بتعرض مهام من ملف مركز المهام القديم (adam-tasks-data.js). أي تعديل هنا مش هيتحفظ في قاعدة البيانات.'));
        warn.appendChild(btn('إعادة المحاولة', 'sm', function () { screenTasks(main); }));
        box.appendChild(warn);
      }
      var today = dayStamp();
      var counts = { late: 0, today: 0, soon: 0, done: 0 };
      taskState.rows.forEach(function (t) {
        if (isDoneByMe(t)) { counts.done++; return; }
        var d = dueStamp(t.dueDate);
        if (!d) return;
        if (d < today) counts.late++;
        else if (d === today) counts.today++;
        else counts.soon++;
      });
      var taskWord = function (n) { return cnt(n, 'مهمة واحدة', 'مهمتان', 'مهام', 'مهمة'); };
      box.appendChild(kpis([
        { label: 'متأخرة', value: taskWord(counts.late), kind: counts.late ? 'bad' : '' },
        { label: 'اليوم', value: taskWord(counts.today), kind: counts.today ? 'warn' : '' },
        { label: 'قريبًا', value: taskWord(counts.soon) },
        { label: 'تمت', value: taskWord(counts.done), kind: 'ok' }
      ]));
      var bar = el('div', 'adm-toolbar');
      var tabs = el('div', 'adm-chips');
      [['open', 'مفتوحة'], ['done', 'تمت'], ['all', 'الكل']].forEach(function (tb) {
        var b = el('button', 'adm-chip' + (taskState.tab === tb[0] ? ' on' : ''));
        b.type = 'button';
        b.textContent = tb[1];
        b.addEventListener('click', function () { taskState.tab = tb[0]; paint(); });
        tabs.appendChild(b);
      });
      bar.appendChild(tabs);
      bar.appendChild(el('div', 'adm-spacer'));
      if (taskState.staff) bar.appendChild(btn('مهمة جديدة', 'pri sm', function () { taskState.edit = { isNew: true }; paint(); }, 'plus'));
      box.appendChild(bar);
      if (taskState.edit) box.appendChild(editorCard());
      var rows = taskState.rows.slice().sort(function (a, b) {
        var da = dueStamp(a.dueDate) || '9999', db2 = dueStamp(b.dueDate) || '9999';
        return String(da).localeCompare(String(db2));
      }).filter(function (t) {
        var dn = isDoneByMe(t);
        if (taskState.tab === 'done') return dn;
        if (taskState.tab === 'open') return !dn;
        return true;
      });
      var list = el('div', 'adm-list');
      rows.forEach(function (t) {
        var dn = isDoneByMe(t);
        var due = dueStamp(t.dueDate);
        var row = el('div', 'adm-row' + (due && due < today && !dn ? ' urgent' : ''));
        var cb = el('input');
        cb.type = 'checkbox';
        cb.checked = dn;
        cb.style.cssText = 'width:19px;height:19px;accent-color:#22c55e;margin-top:2px;flex:0 0 auto';
        if (taskState.sample) cb.disabled = true;
        else cb.addEventListener('change', function () { toggleDone(t, cb); });
        row.appendChild(cb);
        var m = el('div', 'adm-row-main');
        var ttl = el('div', 'adm-row-t', pv(t.title) || '—');
        if (dn) ttl.style.opacity = '.55';
        m.appendChild(ttl);
        var meta = [roleLabel(t.role), due ? (due < today ? 'متأخرة من ' + dateAr(due) : due === today ? 'اليوم' : 'موعدها ' + dateAr(due)) : 'بدون موعد'];
        if (taskState.staff && t.assigneeEmail) meta.push('لـ ' + t.assigneeEmail);
        m.appendChild(el('div', 'adm-row-s', meta.filter(Boolean).join(' · ')));
        if (t.note) m.appendChild(el('div', 'adm-row-s', pv(t.note)));
        if (dn && t.doneBy) {
          var who = Object.keys(t.doneBy).length;
          m.appendChild(el('div', 'adm-row-s', 'أنجزها ' + num(who) + ' ' + (who >= 3 && who <= 10 ? 'أشخاص' : 'شخص')));
        }
        row.appendChild(m);
        if (taskState.staff) {
          row.appendChild(btn('', 'sm', function () { taskState.edit = { isNew: false, t: t }; paint(); }, 'edit'));
          row.appendChild(btn('', 'dan sm', async function () {
            if (!await confirmBox('حذف المهمة', 'ستُحذف نهائياً من عند كل من هي عليه.', 'احذف', true)) return;
            try { await DB.del('tasks', t.id); taskState.rows = taskState.rows.filter(function (x) { return x.id !== t.id; }); toast('تم الحذف.'); paint(); }
            catch (e) { toast(errText(e), true); }
          }, 'trash'));
        }
        list.appendChild(row);
      });
      if (!rows.length) list.appendChild(emptyBox('check', 'لا توجد مهام هنا', taskState.staff ? 'أضف مهمة لأي عميل أو متخصص من الزر بالأعلى.' : 'كل شيء مكتمل، أو لم تُنزل لك أي مهمة بعد.'));
      box.appendChild(list);
    }

    async function toggleDone(t, cb) {
      var key = doneKey();
      var patch = {};
      if (cb.checked) {
        patch['doneBy.' + key] = new Date().toISOString();
        if (String(t.assigneeEmail || '').toLowerCase() === email) patch.status = 'done';
      } else {
        patch['doneBy.' + key] = noField();
        if (String(t.assigneeEmail || '').toLowerCase() === email) patch.status = 'open';
      }
      try {
        await DB.upd('tasks', t.id, patch);
        if (!t.doneBy) t.doneBy = {};
        if (cb.checked) t.doneBy[key] = new Date().toISOString(); else delete t.doneBy[key];
        paint();
      } catch (e) { cb.checked = !cb.checked; toast(errText(e), true); }
    }

    function editorCard() {
      var ed = taskState.edit;
      var t = ed.isNew ? { title: '', note: '', role: 'client', assigneeEmail: '', clientEmail: '' } : ed.t;
      var card = el('div', 'adm-detail');
      card.appendChild(el('h3', '', ed.isNew ? 'مهمة جديدة' : 'تعديل المهمة'));
      var ti = input(pv(t.title), 'اسم المهمة');
      card.appendChild(field('المهمة', ti));
      var no = input(pv(t.note), 'تفاصيل أو تعليمات (اختياري)');
      card.appendChild(field('ملاحظة', no));
      var grid = el('div', 'adm-grid2');
      var due = dateField('الموعد', dueStamp(t.dueDate) || dayStamp(), null);
      grid.appendChild(due);
      var roleSel = select(TASK_ROLES.map(function (r) { return { value: r[0], label: r[1] }; }), t.role || 'client');
      grid.appendChild(field('الدور المسؤول', roleSel));
      card.appendChild(grid);
      var who = input(pv(t.assigneeEmail), 'بريد من عليه المهمة');
      who.setAttribute('list', 'adm-people-list');
      card.appendChild(field('المسؤول (إيميل)', who));
      var dl = el('datalist');
      dl.id = 'adm-people-list';
      card.appendChild(dl);
      DB.all('clients').then(function (cs) {
        (cs || []).forEach(function (c) { if (c && c.email) { var o = el('option'); o.value = String(c.email).toLowerCase(); o.label = pv(c.name) || c.email; dl.appendChild(o); } });
        return DB.all('providers');
      }).then(function (ps) {
        (ps || []).forEach(function (c) { if (c && c.email) { var o = el('option'); o.value = String(c.email).toLowerCase(); o.label = pv(c.name) || c.email; dl.appendChild(o); } });
      }).catch(function () { /* عادي */ });
      var cl = input(pv(t.clientEmail), 'إيميل العميل (اختياري)');
      card.appendChild(field('مرتبطة بعميل', cl));
      var acts = el('div', 'adm-row-act');
      acts.appendChild(btn(ed.isNew ? 'أضف المهمة' : 'حفظ', 'pri', async function () {
        if (!ti.value.trim()) { toast('اكتب اسم المهمة', true); return; }
        var d = due.getValue();
        var body = {
          title: ti.value.trim().slice(0, 160), note: no.value.trim().slice(0, 600),
          dueDate: d ? new Date(d + 'T09:00:00') : null,
          role: roleSel.value, assigneeEmail: String(who.value || '').trim().toLowerCase(),
          clientEmail: String(cl.value || '').trim().toLowerCase(), source: 'manual'
        };
        try {
          if (ed.isNew) {
            body.createdBy = email; body.createdAt = new Date().toISOString(); body.status = 'open'; body.doneBy = {};
            var newId = await DB.add('tasks', body);
            taskState.rows.push(Object.assign({ id: newId }, body));
            if (body.assigneeEmail) await notifyTask(body.assigneeEmail, body.title, dateAr(d), newId);
            toast('أُنزلت المهمة' + (body.assigneeEmail ? ' ووصلها إشعار' : ''));
          } else {
            await DB.upd('tasks', t.id, body);
            Object.assign(t, body);
            toast('تم الحفظ.');
          }
          taskState.edit = null;
          paint();
        } catch (e) { toast(errText(e), true); }
      }, 'check'));
      acts.appendChild(btn('إلغاء', 'sm', function () { taskState.edit = null; paint(); }));
      card.appendChild(acts);
      return card;
    }
  }
  SCREENS.tasks = { title: 'مركز المهام', sub: 'المهام المطلوبة ومواعيدها', render: screenTasks };

  /* ============================================================
     94) الفريق  +  95) المخطط الموسمي
     ============================================================ */
  function teamListOf(map) {
    return Object.keys(map || {}).map(function (k) { return map[k]; }).filter(Boolean);
  }
  function myEmailNow() {
    try { if (window.currentUser && window.currentUser.email) return String(window.currentUser.email).toLowerCase(); } catch (e) { /* عادي */ }
    return me();
  }
  async function screenTeam(main) {
    clear(main);
    var sec = secHead(main, 'الفريق', 'المتخصصون الذين تعمل معهم — غيّر أي شخص في أي وقت');
    var P = await prov();
    var email = myEmailNow();
    var box = el('div');
    sec.appendChild(box);
    await paint();
    async function paint() {
      clear(box);
      box.appendChild(el('div', 'adm-loading', 'جارٍ قراءة فريقك…'));
      var clientDoc = null, providers = [];
      try {
        clientDoc = await DB.one('clients', email);
        var snap = await DB.all('providers');
        providers = snap;
      } catch (e) {
        clear(box);
        box.appendChild(errBox(errText(e), paint));
        return;
      }
      clear(box);
      var c = clientDoc || {};
      var team = c.team || {};
      var coachEmail = String(c.coachEmail || '').toLowerCase();
      var specs = Object.keys(team).filter(function (k) { return !!team[k]; });
      var members = specs.map(function (k) { return { spec: k, email: team[k] }; });
      if (coachEmail && !members.some(function (m) { return m.spec === 'coach'; })) members.unshift({ spec: 'coach', email: coachEmail });
      var byEmail = {};
      providers.forEach(function (p) { if (p && p.email) byEmail[String(p.email).toLowerCase()] = p; });

      box.appendChild(kpis([
        { label: 'أعضاء الفريق', value: cnt(members.length, 'متخصص واحد', 'متخصصان', 'متخصصين', 'متخصص'), kind: members.length ? 'ok' : 'warn' },
        { label: 'متاحين على المنصة', value: cnt(providers.length, 'متخصص واحد', 'متخصصان', 'متخصصين', 'متخصص') },
        { label: 'المدرب الأساسي', value: coachEmail ? 'محدد' : 'ناقص', kind: coachEmail ? 'ok' : 'bad' }
      ]));
      if (!members.length) box.appendChild(emptyBox('users', 'لا يوجد فريق محدد', 'اختر المتخصصين الذين تعمل معهم من الزر بالأسفل.'));
      var grid = el('div', 'adm-grid-cards');
      members.forEach(function (m) {
        var p = byEmail[String(m.email).toLowerCase()] || {};
        var card = el('div', 'adm-item');
        var top = el('div', 'adm-item-top');
        html(top, ico('user'));
        top.appendChild(el('b', '', p.name || m.email));
        card.appendChild(top);
        card.appendChild(el('small', '', specName(P, m.spec)));
        var tags = el('div', 'adm-tagrow');
        tags.appendChild(el('span', 'adm-tag', m.email));
        if (p.specialties && p.specialties.length) tags.appendChild(el('span', 'adm-tag', p.specialties.map(function (s) { return specName(P, s); }).join('، ')));
        card.appendChild(tags);
        if (p.certifications) card.appendChild(el('div', 'adm-row-s', String(p.certifications)));
        grid.appendChild(card);
      });
      box.appendChild(grid);

      var edit = el('div', 'adm-card');
      var eh = el('div', 'adm-card-h');
      eh.appendChild(el('b', '', 'تعديل الفريق'));
      edit.appendChild(eh);
      var draft = Object.assign({}, team);
      var search = searchBar('', 'ابحث باسم المتخصص…', function () { paintSpecs(); });
      edit.appendChild(search);
      var specBox = el('div');
      edit.appendChild(specBox);
      function paintSpecs() {
        clear(specBox);
        var q = search.input.value.trim().toLowerCase();
        var allSpecs = Object.keys((P && P.SPECIALTIES) || {});
        allSpecs.forEach(function (spec) {
          var cands = providers.filter(function (p) {
            if (!p || !p.email) return false;
            var mine = p.specialties && p.specialties.length ? p.specialties : [p.specialty || 'coach'];
            if (mine.indexOf(spec) === -1) return false;
            if (!q) return true;
            return (String(p.name || '') + ' ' + String(p.email || '')).toLowerCase().indexOf(q) !== -1;
          });
          if (!cands.length && !draft[spec]) return;
          var row = el('div', 'adm-field');
          row.appendChild(el('label', '', specName(P, spec)));
          var chips = el('div', 'adm-chips');
          var none = el('button', 'adm-chip' + (!draft[spec] ? ' on' : ''));
          none.type = 'button';
          none.textContent = 'بدون';
          none.addEventListener('click', function () { delete draft[spec]; paintSpecs(); });
          chips.appendChild(none);
          cands.forEach(function (p) {
            var b = el('button', 'adm-chip' + (String(draft[spec] || '').toLowerCase() === String(p.email).toLowerCase() ? ' on' : ''));
            b.type = 'button';
            b.textContent = p.name || p.email;
            b.addEventListener('click', function () { draft[spec] = String(p.email).toLowerCase(); paintSpecs(); });
            chips.appendChild(b);
          });
          row.appendChild(chips);
          specBox.appendChild(row);
        });
        if (!specBox.firstChild) specBox.appendChild(el('p', 'adm-note', 'لا يوجد متخصصون متاحون لهذا البحث.'));
      }
      paintSpecs();
      edit.appendChild(btn('حفظ الفريق', 'pri', async function () {
        var nextCoach = draft.coach || '';
        if (!nextCoach) { toast('اختر المدرب الأساسي الأول', true); return; }
        if (coachEmail && nextCoach.toLowerCase() !== coachEmail) {
          if (!await confirmBox('تغيير المدرب الأساسي', 'سيُحذف المدرب القديم من الفريق. هل أنت متأكد؟', 'غيّر', false)) return;
        }
        var payload = { team: {}, teamEmails: teamListOf(draft), coachEmail: nextCoach.toLowerCase() };
        Object.keys(draft).forEach(function (k) { payload.team[k] = draft[k]; });
        Object.keys(team).forEach(function (k) { if (!draft[k]) payload.team[k] = noField(); });
        try {
          /* merge: الحفظ ده بيكتب حقول الفريق بس — من غير merge مستند العميل كله بيتمسح */
          await DB.set('clients', email, payload, true);
          toast('حُدِّث الفريق');
          paint();
        } catch (e) { toast(errText(e), true); }
      }, 'check'));
      box.appendChild(edit);
    }
  }
  SCREENS.team = { title: 'الفريق', sub: 'المتخصصون الذين تعمل معهم', render: screenTeam };

  /* ---------- 95) المخطط الموسمي ---------- */
  var PLAN_DEFS = null;
  async function planDefs() {
    if (PLAN_DEFS) return PLAN_DEFS;
    try { PLAN_DEFS = await import('./library/plan-defs.js'); } catch (e) { PLAN_DEFS = {}; }
    return PLAN_DEFS;
  }
  function defName(list, id) {
    var f = (list || []).filter(function (x) { return x.id === id; })[0];
    return f ? (f.ar || f.en || id) : (id || '');
  }
  function stampAdd(stamp, n) {
    var parts = String(stamp).split('-').map(Number);
    var d = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1, 12, 0, 0, 0);
    d.setDate(d.getDate() + n);
    return d;
  }
  function stampOf(d) {
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  /* بداية الأسبوع زي التطبيق: السبت للفرق، وللعميل حسب weekStart في الخطة (الافتراضي السبت) */
  function weekStartNum(plan) {
    if (planState.kind !== 'client') return 6;
    var v = plan && plan.weekStart;
    return (typeof v === 'number' && v >= 0 && v <= 6) ? v : 6;
  }
  function alignStart(plan, stamp) {
    if (!stamp) return stamp;
    var d = stampAdd(stamp, 0);
    var diff = (d.getDay() - weekStartNum(plan) + 7) % 7;
    return diff ? stampOf(stampAdd(stamp, -diff)) : stamp;
  }
  var DAY_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var MONTH_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function planWeeks(plan) {
    var out = [];
    (plan.periods || []).forEach(function (p, pi) {
      (p.blocks || []).forEach(function (b, bi) {
        (b.weeks || []).forEach(function (w, wi) { out.push({ week: w, period: p, block: b, pi: pi, bi: bi, wi: wi, n: out.length }); });
      });
    });
    return out;
  }
  var planState = { target: '', plan: null, docId: '', kind: 'client', dirty: false, openSession: null };
  async function screenPlan(main) {
    clear(main);
    var sec = secHead(main, 'المخطط الموسمي', 'خطة الموسم أسبوع بأسبوع — لكل عميل أو فريق');
    var D = await planDefs();
    var targets = [];
    try {
      var clients = await DB.all('clients');
      clients.forEach(function (c) { if (c && c.email) targets.push({ value: 'client:' + c.email, label: (c.name || c.email) + ' — عميل' }); });
    } catch (e) { /* عادي */ }
    try {
      var squads = await DB.all('squads');
      squads.forEach(function (s) { if (s && s.id) targets.push({ value: 'squad:' + s.id, label: (s.name || s.id) + ' — فريق' }); });
    } catch (e) { /* عادي */ }
    var bar = el('div', 'adm-toolbar');
    var sel = select([{ value: '', label: 'اختر عميلًا أو فريقًا…' }].concat(targets), planState.target);
    bar.appendChild(sel);
    sec.appendChild(bar);
    var box = el('div');
    sec.appendChild(box);
    sel.addEventListener('change', function () {
      if (planState.dirty && !confirm('توجد تعديلات غير محفوظة — هل تخرج دون حفظ؟')) { sel.value = planState.target; return; }
      var v = sel.value;
      planState.target = v;
      planState.dirty = false;
      if (!v) { planState.plan = null; clear(box); return; }
      var parts = v.split(':');
      planState.kind = parts[0];
      loadTarget(parts[1]);
    });
    if (planState.target && planState.plan) { sel.value = planState.target; paint(); }

    async function loadTarget(id) {
      clear(box);
      box.appendChild(el('div', 'adm-loading', 'جارٍ قراءة الخطة…'));
      var docId = (planState.kind === 'squad' ? 'sq__' : 'c__') + String(id).toLowerCase();
      var doc = null;
      try { doc = await DB.one('seasonPlans', docId); } catch (e) { /* ممكن ميكونش فيه */ }
      planState.docId = docId;
      planState.plan = doc || null;
      planState.id = id;
      paint();
    }
    function paint() {
      clear(box);
      var plan = planState.plan;
      if (!plan) {
        box.appendChild(emptyBox('calendar', 'لا توجد خطة بعد', 'أنشئ خطة جديدة وابدأ من الأسبوع الأول.'));
        var nc = el('div', 'adm-card');
        var nh = el('div', 'adm-card-h'); nh.appendChild(el('b', '', 'خطة جديدة')); nc.appendChild(nh);
        var startIn = dateField('بداية الموسم', stampOf(new Date()), null);
        nc.appendChild(startIn);
        nc.appendChild(btn('أنشئ', 'pri', function () {
          planState.plan = {
            title: '', sport: '', goal: '', components: [], templateId: '', start: alignStart(null, startIn.getValue()),
            periods: [{ type: 'gpp', goal: '', components: [], blocks: [{ name: '', goal: '', components: [], weeks: [{ load: 5, type: 'load', note: '', days: ['', '', '', '', '', '', ''] }] }] }],
            sessions: {}
          };
          planState.dirty = true;
          paint();
        }, 'plus'));
        box.appendChild(nc);
        return;
      }
      var weeks = planWeeks(plan);
      var totalDays = weeks.length * 7;
      var filled = 0;
      weeks.forEach(function (w) { (w.week.days || []).forEach(function (k) { if (k) filled++; }); });
      var todayStamp = stampOf(new Date());
      var cur = -1;
      if (plan.start) {
        var startD = stampAdd(plan.start, 0);
        var diff = Math.floor((stampAdd(todayStamp, 0) - startD) / 86400000);
        if (diff >= 0) cur = Math.floor(diff / 7);
      }
      box.appendChild(kpis([
        { label: 'أسابيع الموسم', value: cnt(weeks.length, 'أسبوع واحد', 'أسبوعان', 'أسابيع', 'أسبوع') },
        { label: 'الأسبوع الحالي', value: cur >= 0 && cur < weeks.length ? num(cur + 1) + ' من ' + num(weeks.length) : (cur >= weeks.length ? 'انتهى الموسم' : 'لم يبدأ بعد') },
        { label: 'أيام عليها جلسات', value: num(filled) + ' من ' + cnt(totalDays, 'يوم واحد', 'يومين', 'أيام', 'يوم') },
        { label: 'جلسات في البنك', value: num(Object.keys(plan.sessions || {}).length) + ' جلسة' }
      ]));

      var head = el('div', 'adm-card');
      var hh = el('div', 'adm-card-h');
      hh.appendChild(el('b', '', 'بيانات الموسم'));
      var saveBtn = btn('حفظ', planState.dirty ? 'pri sm' : 'sm', doSave, 'check');
      saveBtn.disabled = !planState.dirty;
      hh.appendChild(saveBtn);
      head.appendChild(hh);
      var g = el('div', 'adm-grid2');
      var tIn = input(plan.title || '', 'اسم الموسم');
      tIn.addEventListener('input', function () { plan.title = tIn.value; markDirty(); });
      g.appendChild(field('اسم الموسم', tIn));
      var sIn = input(plan.sport || '', 'الرياضة');
      sIn.addEventListener('input', function () { plan.sport = sIn.value; markDirty(); });
      g.appendChild(field('الرياضة', sIn));
      var stField = dateField('بداية الموسم', plan.start || stampOf(new Date()), function (v) { plan.start = alignStart(plan, v); markDirty(); paint(); });
      g.appendChild(stField);
      g.appendChild(el('p', 'adm-note', 'يبدأ الأسبوع ' + DAY_AR[weekStartNum(plan)] + ' — إذا اخترت يومًا في منتصف الأسبوع، تُضبط البداية على أول يوم فيه.'));
      var glIn = input(pv(plan.goal), 'هدف الموسم');
      glIn.addEventListener('input', function () { plan.goal = glIn.value; markDirty(); });
      g.appendChild(field('هدف الموسم', glIn));
      head.appendChild(g);
      box.appendChild(head);

      var wl = el('div');
      box.appendChild(wl);
      weeks.forEach(function (w, i) {
        var card = el('div', 'adm-card' + (i === cur ? ' adm-card-cur' : '') + (w.week.type === 'deload' ? ' adm-card-deload' : ''));
        var ch = el('div', 'adm-card-h');
        ch.appendChild(el('b', '', 'الأسبوع ' + num(i + 1) + ' من ' + num(weeks.length)));
        if (i === cur) ch.appendChild(badge('الأسبوع الحالي', 'ok'));
        card.appendChild(ch);
        var row = el('div', 'adm-toolbar');
        var typeSel = select([{ value: '', label: 'نوع الأسبوع' }].concat((D.PLAN_WEEK_TYPES || []).map(function (t) { return { value: t.id, label: t.ar || t.en }; })), w.week.type || '');
        typeSel.addEventListener('change', function () { w.week.type = typeSel.value; markDirty(); paint(); });
        row.appendChild(typeSel);
        var loadOpts = [];
        for (var li = 1; li <= 10; li++) loadOpts.push({ value: String(li), label: num(li) });
        var loadIn = select(loadOpts, String(w.week.load || 5));
        loadIn.title = 'الحمل';
        loadIn.style.maxWidth = '78px';
        loadIn.addEventListener('change', function () { w.week.load = toNum(loadIn.value) || 0; markDirty(); });
        var loadWrap = el('div', 'adm-inline');
        loadWrap.appendChild(el('span', 'adm-inline-lab', 'الحمل:'));
        loadWrap.appendChild(loadIn);
        row.appendChild(loadWrap);
        var noteIn = input(pv(w.week.note), 'ملاحظة الأسبوع');
        noteIn.style.flex = '1';
        noteIn.addEventListener('input', function () { w.week.note = noteIn.value; markDirty(); });
        row.appendChild(noteIn);
        card.appendChild(row);
        var days = el('div', 'adm-days');
        for (var d = 0; d < 7; d++) {
          (function (d) {
            var date = stampAdd(plan.start || todayStamp, i * 7 + d);
            var key = (w.week.days || [])[d] || '';
            var sess = key ? (plan.sessions || {})[key] : null;
            var b = el('button', 'adm-day' + (sess ? ' has' : '') + (stampOf(date) === todayStamp ? ' today' : ''));
            b.type = 'button';
            b.appendChild(el('span', 'adm-day-n', DAY_AR[date.getDay()]));
            b.appendChild(el('span', 'adm-day-d', num(date.getDate()) + ' ' + MONTH_AR[date.getMonth()]));
            b.appendChild(el('span', 'adm-day-s', sess ? (pv(sess.title) || key) : 'فارغ'));
            b.addEventListener('click', function () { pickSession(w.week, d); });
            days.appendChild(b);
          })(d);
        }
        card.appendChild(days);
        wl.appendChild(card);
      });
      box.appendChild(btn('أضف أسبوع', 'sm', function () {
        var last = weeks[weeks.length - 1];
        if (!last) { toast('لا توجد بلوكات في الخطة', true); return; }
        last.block.weeks.push({ load: 5, type: 'load', note: '', days: ['', '', '', '', '', '', ''] });
        markDirty(); paint();
      }, 'plus'));

      var bank = el('div', 'adm-card');
      var bh = el('div', 'adm-card-h');
      bh.appendChild(el('b', '', 'بنك الجلسات'));
      bh.appendChild(btn('جلسة جديدة', 'sm', function () {
        var key = 's' + (Object.keys(plan.sessions || {}).length + 1);
        while (plan.sessions[key]) key += 'x';
        plan.sessions[key] = { title: '', goal: '', components: [], rpe: 6, duration: 60, items: [] };
        markDirty(); paint();
      }, 'plus'));
      bank.appendChild(bh);
      var sList = el('div', 'adm-list');
      Object.keys(plan.sessions || {}).forEach(function (key) {
        var s = plan.sessions[key];
        var used = 0;
        weeks.forEach(function (w) { (w.week.days || []).forEach(function (k) { if (k === key) used++; }); });
        var row = el('div', 'adm-row');
        var m = el('div', 'adm-row-main');
        m.appendChild(el('div', 'adm-row-t', pv(s.title) || key));
        m.appendChild(el('div', 'adm-row-s', 'RPE ' + num(s.rpe || 0) + ' · ' + cnt(s.duration || 0, 'دقيقة واحدة', 'دقيقتان', 'دقايق', 'دقيقة') + ' · ' + cnt((s.items || []).length, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرين') + ' · مستخدم في ' + cnt(used, 'يوم واحد', 'يومين', 'أيام', 'يوم')));
        row.appendChild(m);
        row.appendChild(btn('تعديل', 'sm', function () { editSession(key); }));
        row.appendChild(btn('', 'dan sm', function () {
          if (!confirm('هل تحذف الجلسة ' + (pv(s.title) || key) + '؟ ستبقى أيامها فارغة.')) return;
          delete plan.sessions[key];
          weeks.forEach(function (w) { w.week.days = (w.week.days || []).map(function (k) { return k === key ? '' : k; }); });
          markDirty(); paint();
        }, 'trash'));
        sList.appendChild(row);
      });
      if (!Object.keys(plan.sessions || {}).length) sList.appendChild(el('p', 'adm-note', 'لا توجد جلسات بعد — أضف جلسة ثم ضعها في أيام الأسبوع.'));
      bank.appendChild(sList);
      box.appendChild(bank);

      var edBox = el('div');
      box.appendChild(edBox);
      function editSession(key) {
        var s = plan.sessions[key];
        clear(edBox);
        var card = el('div', 'adm-detail');
        card.appendChild(el('h3', '', 'جلسة: ' + (pv(s.title) || key)));
        var tIn2 = input(pv(s.title), 'اسم الجلسة');
        tIn2.addEventListener('input', function () { s.title = tIn2.value; markDirty(); });
        card.appendChild(field('الاسم', tIn2));
        var gIn = input(pv(s.goal), 'هدف الجلسة');
        gIn.addEventListener('input', function () { s.goal = gIn.value; markDirty(); });
        card.appendChild(field('الهدف', gIn));
        var rg = el('div', 'adm-grid2');
        var rpeOpts = [];
        for (var ri = 1; ri <= 10; ri++) rpeOpts.push({ value: String(ri), label: num(ri) });
        var rpe = select(rpeOpts, String(s.rpe || 6));
        rpe.addEventListener('change', function () { s.rpe = toNum(rpe.value) || 0; markDirty(); });
        rg.appendChild(field('الشدة RPE (من 1 لـ 10)', rpe));
        var durOpts = [20, 30, 40, 45, 50, 60, 75, 90, 105, 120].map(function (m) { return { value: String(m), label: cnt(m, 'دقيقة واحدة', 'دقيقتان', 'دقايق', 'دقيقة') }; });
        var dur = select(durOpts, String(s.duration || 60));
        dur.addEventListener('change', function () { s.duration = toNum(dur.value) || 0; markDirty(); });
        rg.appendChild(field('المدة', dur));
        card.appendChild(rg);

        var items = el('div', 'adm-list');
        (s.items || []).forEach(function (it, ix) {
          var row = el('div', 'adm-row');
          var m = el('div', 'adm-row-main');
          m.appendChild(el('div', 'adm-row-t', num(ix + 1) + '. ' + (pv(it.name) || it.libId || 'تمرين')));
          var parts = [];
          if (it.kind) parts.push(defName(D.PLAN_ITEM_KINDS, it.kind));
          if (it.sets) parts.push(cnt(it.sets, 'مجموعة واحدة', 'مجموعتان', 'مجموعات', 'مجموعة'));
          if (it.reps) parts.push(digitsAr(it.reps) + ' تكرار');
          if (it.distance) parts.push(digitsAr(it.distance));
          if (it.duration) parts.push(digitsAr(it.duration));
          if (it.rest) parts.push('راحة ' + digitsAr(it.rest));
          if (it.intensity) parts.push(digitsAr(it.intensity));
          m.appendChild(el('div', 'adm-row-s', parts.join(' · ')));
          row.appendChild(m);
          row.appendChild(btn('', 'dan sm', function () {
            s.items.splice(ix, 1); markDirty(); editSession(key);
          }, 'trash'));
          items.appendChild(row);
        });
        if (!(s.items || []).length) items.appendChild(el('p', 'adm-note', 'لا توجد تمارين في الجلسة.'));
        card.appendChild(items);

        var addBox = el('div', 'adm-toolbar');
        var exSel = select([{ value: '', label: 'اختر تمرينًا من المكتبة…' }], '');
        addBox.appendChild(exSel);
        var setsIn = input('3', 'مجموعات'); setsIn.style.maxWidth = '92px'; setsIn.title = 'عدد المجموعات';
        var repsIn = input('10', 'تكرار'); repsIn.style.maxWidth = '92px'; repsIn.title = 'عدد التكرار';
        var restIn = input('90s', 'راحة'); restIn.style.maxWidth = '92px'; restIn.title = 'الراحة';
        addBox.appendChild(setsIn); addBox.appendChild(repsIn); addBox.appendChild(restIn);
        addBox.appendChild(btn('أضف', 'sm', function () {
          if (!exSel.value) { toast('اختر تمرينًا', true); return; }
          s.items = s.items || [];
          s.items.push({ kind: 'strength', libId: exSel.value, sets: toNum(setsIn.value) || 1, reps: repsIn.value, rest: restIn.value, intensity: '', basis: '', purpose: '', component: '', grp: '' });
          markDirty(); editSession(key);
        }, 'plus'));
        card.appendChild(addBox);
        loadEx().then(function (list) {
          list.slice(0, 4000).forEach(function (x) {
            var o = el('option'); o.value = x.id; o.textContent = pv(x.name); exSel.appendChild(o);
          });
        });
        card.appendChild(btn('إغلاق', 'sm', function () { clear(edBox); }));
        edBox.appendChild(card);
        try { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* عادي */ }
      }
      function markDirty() {
        planState.dirty = true;
        saveBtn.disabled = false;
        saveBtn.className = 'pri sm';
      }
      async function doSave() {
        var plan = planState.plan;
        var body = Object.assign({}, plan, {
          ownerKind: planState.kind,
          clientEmail: planState.kind === 'client' ? planState.id : '',
          squadId: planState.kind === 'squad' ? planState.id : '',
          updatedAt: new Date().toISOString(),
          updatedBy: myEmailNow()
        });
        try {
          await DB.set('seasonPlans', planState.docId, body);
          planState.dirty = false;
          saveBtn.disabled = true;
          saveBtn.className = 'sm';
          toast('حُفظت الخطة');
        } catch (e) { toast(errText(e), true); }
      }
    }
    function pickSession(week, day) {
      var plan = planState.plan;
      var keys = Object.keys(plan.sessions || {});
      var box2 = el('div', 'adm-detail');
      box2.appendChild(el('h3', '', 'اختر جلسة لليوم'));
      var chips = el('div', 'adm-chips');
      var none = el('button', 'adm-chip' + (!week.days[day] ? ' on' : ''));
      none.type = 'button'; none.textContent = 'يوم راحة';
      none.addEventListener('click', function () { week.days[day] = ''; markDirty(); paint(); });
      chips.appendChild(none);
      keys.forEach(function (k) {
        var b = el('button', 'adm-chip' + (week.days[day] === k ? ' on' : ''));
        b.type = 'button';
        b.textContent = pv(plan.sessions[k].title) || k;
        b.addEventListener('click', function () { week.days[day] = k; markDirty(); paint(); });
        chips.appendChild(b);
      });
      box2.appendChild(chips);
      if (!keys.length) box2.appendChild(el('p', 'adm-note', 'أضف جلسة في بنك الجلسات الأول.'));
      box2.appendChild(btn('إغلاق', 'sm', function () { clear(box2.parentNode ? box2 : box); paint(); }));
      box.appendChild(box2);
      try { box2.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* عادي */ }
    }
  }
  SCREENS.plan = { title: 'المخطط الموسمي', sub: 'خطة الموسم أسبوع بأسبوع', render: screenPlan };

  /* ============================================================
     لوحة التحكم (هيكل بالرail) + الربط بالتطبيق
     ============================================================ */
  SCREENS.admin = { title: 'لوحة التحكم', sub: 'كل أقسام الإدارة في مكان واحد', wide: true };

  /* لوحة المفاتيح: Esc بيقفل، وأي ضغطة على الأزرار القديمة بتفتح الجديد */
  var BTN_MAP = {
    'open-admin-panel-btn': 'admin',
    'open-library-btn': 'exercises',
    'open-food-btn': 'foods',
    'open-supplements-btn': 'supplements',
    'open-hub-btn': 'sports',
    'view-team-btn': 'team',
    'open-plan-coach-btn': 'plan',
    'adam-tasks-fab': 'tasks',
    'adam-tasks-entry': 'tasks'
  };
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    for (var id in BTN_MAP) {
      if (t.closest('#' + id)) {
        e.preventDefault();
        e.stopPropagation();
        open(BTN_MAP[id]);
        return;
      }
    }
  }, true);

  /* الراوتر: __adamNav.go.admin بيفتح اللوحة الجديدة */
  function hookNav() {
    var nav = window.__adamNav;
    if (!nav || !nav.go) return false;
    nav.go.admin = function () { open('admin'); };
    if (nav.go.tasks) nav.go.tasks = function () { open('tasks'); };
    return true;
  }
  if (!hookNav()) {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (hookNav() || tries > 200) clearInterval(timer);
    }, 250);
  }

  window.AdamAdminV6 = {
    open: open,
    close: close,
    __v: V,
    __db: DB,
    __screens: function () { return Object.keys(SCREENS); },
    __sections: function () { return ADM_SECTIONS.map(function (s) { return { key: s.key, label: s.label }; }); }
  };
})();
