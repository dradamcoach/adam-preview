/* ============================================================
   ADAM+ v6 — حجوزاتي · الكلاسات · تفاصيل الكلاس · الإشعارات
   ------------------------------------------------------------
   ملف مستقل: مابيلمسش adam-v6.js ولا adam-v6.css ولا app.js.
   بيسجّل أربع شاشات في نقطة التسجيل الموحّدة:

     window.ADAMV6_SCREENS['bookings']    = { nav, ar, en, render, onMount }
     window.ADAMV6_SCREENS['classes']     = { ... }
     window.ADAMV6_SCREENS['classdetail'] = { ... }
     window.ADAMV6_SCREENS['notif']       = { ... }

   ctx اختياري: { data, state, L, ico } — الملف شغال من غيرهم كمان.

   البيانات: نفس مستندات التطبيق القديم بنفس الحقول
     bookings · classes · progress · notifications
   والقراءة والكتابة في window.AdamV6BookData بنفس استعلامات app.js
   (نفس الكولكشنز، نفس أسماء الحقول، نفس شروط الترتيب).
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- الأيقونات (نفس ستايل v6: 24×24 · خط 1.8) ---------------- */
  var IC = {
    chevR: '<path d="M9.5 5 16.5 12l-7 7"/>',
    chevD: '<path d="M6 9.5 12 15.5 18 9.5"/>',
    chevD: '<path d="M6 9.5 12 15.5 18 9.5"/>',
    calendar: '<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="2.6"/><path d="M8 3v4M16 3v4M3.4 10.4h17.2"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
    users: '<circle cx="9" cy="8.2" r="3.2"/><path d="M2.8 19.6c.9-3.4 3.4-5.2 6.2-5.2s5.3 1.8 6.2 5.2"/><path d="M16.2 5.6a3 3 0 0 1 0 5.6M17.6 14.9c2.1.5 3.6 2.1 4.2 4.7"/>',
    user: '<circle cx="12" cy="8.4" r="3.4"/><path d="M5.4 20c1-3.6 3.6-5.4 6.6-5.4s5.6 1.8 6.6 5.4"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    checks: '<path d="M3 12.5 7.4 17 15.6 6.5"/><path d="M11 15.4 13.2 18 21 6.5"/>',
    trash: '<path d="M4 6.8h16"/><path d="M9.2 6.8V4.6h5.6v2.2"/><path d="M6.4 6.8l.9 12.1a1.9 1.9 0 0 0 1.9 1.8h5.6a1.9 1.9 0 0 0 1.9-1.8l.9-12.1"/>',
    plus: '<path d="M12 5.4v13.2M5.4 12h13.2"/>',
    bell: '<path d="M6.2 9.4a5.8 5.8 0 0 1 11.6 0c0 3.9 1.4 5.4 1.9 6.4H4.3c.5-1 1.9-2.5 1.9-6.4z"/><path d="M9.8 19a2.2 2.2 0 0 0 4.4 0"/>',
    chat: '<path d="M4 5.4h16v10.8H9.2L5.2 19.6v-3.4H4z"/><path d="M8.2 9.4h7.6M8.2 12.4h4.8"/>',
    shield: '<path d="M12 3.2l7 2.9v5.5c0 4.2-2.9 7.9-7 9-4.1-1.1-7-4.8-7-9V6.1z"/><path d="M9 12l2 2 4-4.4"/>',
    apple: '<path d="M12 8.6c-2.6-1.7-6.4-.6-6.4 4.2 0 4.2 2.6 8.2 4.7 8.2.9 0 1.1-.4 1.7-.4s.8.4 1.7.4c2.1 0 4.7-4 4.7-8.2 0-4.8-3.8-5.9-6.4-4.2z"/><path d="M12 8.6c0-2.1 1-3.6 3.1-4.2"/>',
    dumbbell: '<path d="M3 10.5v3M5.6 8v8M18.4 8v8M21 10.5v3"/><path d="M8.6 6.2v11.6M15.4 6.2v11.6M8.6 12h6.8"/>',
    heart: '<path d="M12 20.2s-7.6-4.6-7.6-10A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.6 2.8c0 5.4-7.6 10-7.6 10z"/>',
    trend: '<path d="M3 17.5 9.2 11l3.6 3.4L21 6.2"/><path d="M15.4 6.2H21v5.4"/>',
    pulse: '<path d="M3 12.4h4l2.2-3.4 3 6.6 2.2-3.2H21"/>',
    doc: '<path d="M6 3.6h8L18.6 8v12.4H6z"/><path d="M13.8 3.6V8h4.6"/><path d="M9 12.4h6M9 15.6h4.4"/>',
    sparkle: '<path d="M12 4.2l1.7 4.1 4.1 1.7-4.1 1.7L12 15.8l-1.7-4.1L6.2 10l4.1-1.7z"/><path d="M18.6 15.4l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>',
    refresh: '<path d="M20.2 12a8.2 8.2 0 1 1-2.5-5.9"/><path d="M20.2 4.2v4.6h-4.6"/>',
    warn: '<path d="M12 4.4 21 19.6H3z"/><path d="M12 9.8v4.2M12 16.6v.1"/>',
    pin: '<path d="M12 21.2s7-6.2 7-11.2a7 7 0 1 0-14 0c0 5 7 11.2 7 11.2z"/><circle cx="12" cy="10" r="2.6"/>',
    play: '<path d="M7 4.6 19 12 7 19.4z"/>',
    pencil: '<path d="M4.4 19.6h3.9L19 8.9a2.1 2.1 0 0 0-3-3L5.4 16.5z"/><path d="M14.6 7.3l2.9 2.9"/>',
    x: '<path d="M6.4 6.4 17.6 17.6M17.6 6.4 6.4 17.6"/>'
  };
  function ico(n, cls) {
    return '<svg class="v6-ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>';
  }

  /* ---------------- حالة الملف ----------------
     كل الشاشات بتقرا من هنا. الشكل مطابق للمستندات الحقيقية:
     bookings   { id, clientName, clientEmail, providerName, providerEmail,
                  sessionType, specialty, date, note, status, createdAt }
     classes    { id, name, sport, time, members:[email], exercises:[{name, lib}] }
     progress   { date, done:[...], history:[YYYY-MM-DD] }   (لوحة الكلاس)
     notif      { id, type, text:{ar,en}, createdAt, read, target, about, aboutName } */
  var PHOTOS = {};   /* email → صورة الشخص (clients.photo / providers.photo) */
  /* أماكن عمل المتخصصين — نفس قوائم app.js (PW_TYPES و EG_GOVS و days) */
  var WORK_TYPES = {
    gym: ['جيم', 'Gym'], center: ['مركز', 'Center'], club: ['نادي', 'Club'],
    clinic: ['عيادة', 'Clinic'], hospital: ['مستشفى', 'Hospital'],
    online: ['عبر الإنترنت', 'Online'], other: ['آخر', 'Other']
  };
  var GOVS = {
    cairo: ['القاهرة', 'Cairo'], giza: ['الجيزة', 'Giza'], alex: ['الإسكندرية', 'Alexandria'], qalyubia: ['القليوبية', 'Qalyubia'],
    sharqia: ['الشرقية', 'Sharqia'], dakahlia: ['الدقهلية', 'Dakahlia'], gharbia: ['الغربية', 'Gharbia'], monufia: ['المنوفية', 'Monufia'],
    beheira: ['البحيرة', 'Beheira'], kafr: ['كفر الشيخ', 'Kafr El Sheikh'], damietta: ['دمياط', 'Damietta'], portsaid: ['بورسعيد', 'Port Said'],
    ismailia: ['الإسماعيلية', 'Ismailia'], suez: ['السويس', 'Suez'], fayoum: ['الفيوم', 'Fayoum'], benisuef: ['بني سويف', 'Beni Suef'],
    minya: ['المنيا', 'Minya'], assiut: ['أسيوط', 'Assiut'], sohag: ['سوهاج', 'Sohag'], qena: ['قنا', 'Qena'], luxor: ['الأقصر', 'Luxor'],
    aswan: ['أسوان', 'Aswan'], redsea: ['البحر الأحمر', 'Red Sea'], newvalley: ['الوادي الجديد', 'New Valley'], matrouh: ['مطروح', 'Matrouh'],
    northsinai: ['شمال سيناء', 'North Sinai'], southsinai: ['جنوب سيناء', 'South Sinai'], abroad: ['خارج مصر', 'Outside Egypt']
  };
  var WEEK_DAYS = [
    ['السبت', 'Saturday'], ['الأحد', 'Sunday'], ['الاثنين', 'Monday'], ['الثلاثاء', 'Tuesday'],
    ['الأربعاء', 'Wednesday'], ['الخميس', 'Thursday'], ['الجمعة', 'Friday']
  ];
  function workTypeText(k) { var v = WORK_TYPES[k]; return v ? L(v[0], v[1]) : ''; }
  function govText(k) { var v = GOVS[k]; return v ? L(v[0], v[1]) : ''; }

  var BK = {
    lang: 'ar',
    screen: 'bookings',
    host: null,
    role: 'provider',            /* provider | client — بيحدد إيه اللي يتعرض */
    bookings: { items: [], canManage: true, loading: false, error: '', flash: '', flashErr: false },
    classes: {
      items: [], canAdd: true, loading: false, error: '', flash: '', flashErr: false,
      draft: { name: '', sport: '', time: '' },
      sports: [], groups: []
    },
    classDetail: {
      id: '', name: '', sportLabel: '', time: '', canEdit: true, live: true,
      members: [], today: [], week: [], exercises: [], picker: [],
      loading: false, error: '', flash: '', flashErr: ''
    },
    offerings: [],
    offerForm: {
      id: '', back: 'classdetail', kind: 'class', title: '', classId: '', type: '', sport: '',
      providerEmail: '', providerName: '', trainerEmail: '', trainerName: '', level: 'all',
      venue: { name: '', address: '', gov: '', lat: null, lng: null },
      days: [], dates: [], from: '', durationMin: 60, capacity: '',
      price: { amount: '', currency: 'EGP', per: 'session', sessions: '' },
      cancelPolicy: '', cover: '', status: 'live', dateDraft: '', saving: false, flash: '', flashErr: false
    },
    bookingDetail: { id: '', item: null, place: null, offerings: [], loading: false, error: '', flash: '', flashErr: false },
    notif: { items: [], unread: 0, push: '', loading: false, error: '' }
  };

  /* أسماء الحالات وأنواع الجلسات — من providers.js في التطبيق،
     والقيم اللي تحت احتياطي بس لو الشاشة اتفتحت لوحدها. */
  var STATUS_FALLBACK = {
    requested: { ar: 'طلب جديد', en: 'Requested' },
    confirmed: { ar: 'مؤكد', en: 'Confirmed' },
    done: { ar: 'تمت', en: 'Completed' },
    cancelled: { ar: 'ملغي', en: 'Cancelled' }
  };
  var SESSION_FALLBACK = {
    massage_sports: { ar: 'مساج رياضي', en: 'Sports massage' },
    massage_recovery: { ar: 'مساج استشفاء', en: 'Recovery massage' },
    physio_session: { ar: 'جلسة علاج طبيعي', en: 'Physiotherapy session' },
    rehab_session: { ar: 'جلسة تأهيل', en: 'Rehab session' },
    assessment: { ar: 'جلسة تقييم', en: 'Assessment session' },
    consult_visit: { ar: 'كشف واستشارة', en: 'Consultation visit' }
  };
  var statuses = STATUS_FALLBACK;
  var sessions = SESSION_FALLBACK;
  var STATUS_ORDER = ['requested', 'confirmed', 'done', 'cancelled'];

  /* ---------------- أدوات نصية ---------------- */
  function L(ar, en) { return BK.lang === 'en' ? en : ar; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* جمع عربي: 1 · 2 · 3-10 · 11+ (نفس قاعدة v6) */
  function arCount(n, one, two, few, many) {
    n = Math.max(0, Math.round(Number(n) || 0));
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return arNum(n) + ' ' + few;
    return arNum(n) + ' ' + many;
  }
  function nBookings(n) {
    return L(arCount(n, 'حجز واحد', 'حجزان', 'حجوزات', 'حجز'),
      arCount(n, '1 booking', '2 bookings', 'bookings', 'bookings'));
  }
  function nClasses(n) {
    return L(arCount(n, 'كلاس واحد', 'كلاسان', 'كلاسات', 'كلاس'),
      arCount(n, '1 class', '2 classes', 'classes', 'classes'));
  }
  function nMembers(n) {
    return L(arCount(n, 'عضو واحد', 'عضوان', 'أعضاء', 'عضو'),
      arCount(n, '1 member', '2 members', 'members', 'members'));
  }
  function nEx(n) {
    return L(arCount(n, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرينًا'),
      arCount(n, '1 exercise', '2 exercises', 'exercises', 'exercises'));
  }
  function nUnread(n) {
    return L(arCount(n, 'واحد غير مقروء', 'اثنان غير مقروءان', 'غير مقروءة', 'غير مقروء'),
      arCount(n, '1 unread', '2 unread', 'unread', 'unread'));
  }
  function nDone(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    if (!n) return L('لم يكمل تمارين اليوم', 'no exercises done yet today');
    var ar = n === 1 ? 'أكمل تمرينًا واحدًا اليوم'
      : n === 2 ? 'أكمل تمرينين اليوم'
      : n <= 10 ? 'أكمل ' + arNum(n) + ' تمارين اليوم'
      : 'أكمل ' + arNum(n) + ' تمرينًا اليوم';
    return L(ar, 'completed ' + n + (n === 1 ? ' exercise' : ' exercises') + ' today');
  }
  function nDays(n) {
    return L(arCount(n, 'يوم واحد', 'يومان', 'أيام', 'يوم'), arCount(n, '1 day', '2 days', 'days', 'days'));
  }

  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var AR_MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* التاريخ جاي من <input type="date"> بشكل YYYY-MM-DD — أي شكل تاني يظهر زي ما هو.
     السنة بتظهر بس لو مش السنة الحالية (كل الحجوزات القريبة بتقرأ أنضف من غيرها). */
  function dateText(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m) return String(iso || '');
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
    if (isNaN(d.getTime())) return String(iso || '');
    var sameYear = Number(m[1]) === new Date().getFullYear();
    if (BK.lang === 'en') return EN_DAYS[d.getDay()] + ', ' + Number(m[3]) + ' ' + AR_MONTHS_EN[Number(m[2]) - 1] + (sameYear ? '' : ' ' + m[1]);
    return AR_DAYS[d.getDay()] + ' ' + Number(m[3]) + ' ' + AR_MONTHS[Number(m[2]) - 1] + (sameYear ? '' : ' ' + m[1]);
  }
  function agoText(iso) {
    var t = Date.parse(iso || '');
    if (isNaN(t)) return '';
    var mins = Math.max(0, Math.floor((Date.now() - t) / 60000));
    if (mins < 1) return L('الآن', 'now');
    if (mins < 60) {
      return L('منذ ' + arCount(mins, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة'),
        arCount(mins, '1 minute ago', '2 minutes ago', 'minutes ago', 'minutes ago'));
    }
    var h = Math.floor(mins / 60);
    if (h < 24) {
      return L('منذ ' + arCount(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة'),
        arCount(h, '1 hour ago', '2 hours ago', 'hours ago', 'hours ago'));
    }
    var d = Math.floor(h / 24);
    return L('منذ ' + arCount(d, 'يوم', 'يومين', 'أيام', 'يوم'),
      arCount(d, '1 day ago', '2 days ago', 'days ago', 'days ago'));
  }
  function statusLabel(k) {
    var s = statuses[k] || STATUS_FALLBACK[k];
    return s ? L(s.ar, s.en) : String(k || '');
  }
  function sessionLabel(k) {
    var s = sessions[k];
    return s ? L(s.ar, s.en) : String(k || '');
  }

  /* ---------------- تطبيق البيانات ---------------- */
  function merge(dst, src) {
    if (!src || typeof src !== 'object') return dst;
    Object.keys(src).forEach(function (k) { if (src[k] !== undefined) dst[k] = src[k]; });
    return dst;
  }
  function applyData(d) {
    if (!d || typeof d !== 'object') return;
    if (d.lang) BK.lang = (String(d.lang).toLowerCase() === 'en') ? 'en' : 'ar';
    if (d.role) BK.role = d.role === 'client' ? 'client' : 'provider';
    if (d.statuses) statuses = merge({}, d.statuses);
    if (d.photos) Object.keys(d.photos).forEach(function (k) { PHOTOS[lower(k)] = d.photos[k]; });
    if (d.sports) BK.classes.sports = d.sports;
    if (d.groups) BK.classes.groups = d.groups;
    if (d.sessionTypes) sessions = merge({}, d.sessionTypes);
    if (d.bookings) merge(BK.bookings, d.bookings);
    if (d.classes) {
      var d2 = merge({}, d.classes);
      if (d2.draft) d2.draft = merge(merge({}, BK.classes.draft), d2.draft);
      merge(BK.classes, d2);
    }
    if (d.classDetail) {
      var cd = d.classDetail;
      merge(BK.classDetail, cd);
      if (cd.id) BK.classDetail.id = cd.id;
      /* لو الشاشة بتفتح على حصة معيّنة، الحالة واللوحات تتزامن */
      if (cd.name) BK.classDetail.name = cd.name;
    }
    if (d.bookingDetail) merge(BK.bookingDetail, d.bookingDetail);
    if (d.offerForm) {
      var of = merge({}, d.offerForm);
      of.venue = merge(merge({}, BK.offerForm.venue), of.venue || {});
      of.price = merge(merge({}, BK.offerForm.price), of.price || {});
      merge(BK.offerForm, of);
    }
    if (d.notif) merge(BK.notif, d.notif);
    if (Array.isArray(BK.notif.items)) {
      BK.notif.unread = BK.notif.items.filter(function (x) { return !x.read; }).length;
    }
  }

  /* ---------------- أيقونة ونوع كل إشعار ---------------- */
  var NOTIF_STYLE = {
    chat_client: ['chat', 'green'], chat_team: ['chat', 'green'], squad_note: ['chat', 'green'],
    complaint: ['shield', 'amber'], complaint_urgent: ['shield', 'red'], complaint_reply: ['shield', 'green'],
    workout: ['dumbbell', 'green'], squad_session: ['dumbbell', 'green'], nutrition: ['apple', 'amber'],
    rehab: ['heart', 'violet'], physio: ['heart', 'violet'],
    consult_request: ['user', 'blue'], consult_reply: ['user', 'green'],
    squad_suggest: ['user', 'blue'], squad_decided: ['user', 'green'],
    clearance_client: ['shield', 'blue'], clearance_team: ['shield', 'blue'],
    injury_new: ['pulse', 'red'], injury_status: ['pulse', 'amber'],
    booking_new: ['calendar', 'blue'], booking_status: ['calendar', 'blue'],
    team_joined: ['users', 'green'], squad_joined: ['users', 'green'], squad_staff: ['users', 'blue'],
    lib_pending: ['doc', 'violet'], lib_approved: ['doc', 'green'], lib_rejected: ['doc', 'red'],
    test_result: ['trend', 'blue'], ib_analysis: ['trend', 'blue'],
    chal_win: ['sparkle', 'amber'], chal_done: ['sparkle', 'green'], redeem_req: ['sparkle', 'blue'],
    redeem_ok: ['sparkle', 'green'], redeem_no: ['sparkle', 'red'], bonus_gift: ['sparkle', 'amber'],
    invite_reward: ['sparkle', 'amber'],
    friend_req: ['users', 'violet'], friend_ok: ['users', 'green'], friend_ok_admin: ['users', 'green'],
    friend_review: ['users', 'violet'], cheer: ['sparkle', 'violet'], story_react: ['heart', 'violet'],
    soc_report: ['shield', 'red']
  };
  function notifStyle(type) { return NOTIF_STYLE[type] || ['sparkle', 'green']; }
  /* نص الإشعار مخزّن باللغتين في المستند. التواريخ اللي جوّاه محفوظة
     زي ما التطبيق خزّنها (YYYY-MM-DD) — بنعرضها بصيغة مفهومة. */
  function prettyDates(s) {
    return String(s || '').replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, function (m) { return dateText(m); });
  }
  function notifText(item) {
    var t = (item && item.text) || {};
    if (typeof t === 'string') return { t: t, b: '' };
    var pick = t[BK.lang] || t.ar || t.en || {};
    if (typeof pick === 'string') return { t: pick, b: '' };
    return { t: prettyDates(pick.t || ''), b: prettyDates(pick.b || '') };
  }
  /* ---------------- قطع مشتركة ---------------- */
  function head(o) {
    return '<div class="v6-head"><div class="v6-hl">' +
      (o.sub ? '<small>' + o.sub + '</small>' : '') +
      '<h1>' + o.title + '</h1></div>' +
      (o.pill ? '<span class="v6-count">' + o.pill + '</span>' : '') +
      (o.back ? '<button type="button" class="v6-back" data-bk="back" data-to="' + esc(o.back) + '" aria-label="' +
        L('رجوع', 'Back') + '">' + ico('chevR') + '</button>' : '') +
      (o.menu ? '<button type="button" class="v6-back bk-more" data-bk="cdmenu" aria-label="' +
        L('المزيد', 'More') + '">⋯</button>' : '') +
      '</div>';
  }
  function flash(text, isErr) {
    return '<p class="bk-flash' + (isErr ? ' err' : '') + '" role="status">' +
      ico(isErr ? 'warn' : 'check') + '<span>' + esc(text) + '</span></p>';
  }
  function skeletons(n) {
    var out = '';
    for (var i = 0; i < (n || 2); i++) out += '<div class="bk-skel" aria-hidden="true"></div>';
    return out;
  }
  function errCard(text) {
    return '<section class="v6-card v6-empty-card"><div class="v6-card-h"><b>' +
      L('تعذّر تحميل البيانات', "We couldn't load the data") + '</b></div>' +
      '<p class="v6-hint">' + esc(text || '') + '</p>' +
      '<button type="button" class="v6-btn block" data-bk="reload">' + ico('refresh') +
      L('حاول مرة أخرى', 'Try again') + '</button></section>';
  }
  function personAvatar(name, email, photo, extra) {
    var initial = esc((name || email || '·').charAt(0));
    var ok = typeof photo === 'string' && photo.length > 3 && !/^javascript:/i.test(photo);
    return '<span class="v6-av bk-av ' + (extra || '') + '">' +
      (ok ? '<img src="' + esc(photo) + '" alt="">' : initial) + '</span>';
  }
  /* صورة الشخص + شارة صغيرة (ترتيب/إتمام) على طرفها */
  function avBadge(m, badge, on) {
    return '<span class="bk-avw">' + personAvatar(m.name, m.email, m.photo) +
      (badge ? '<span class="bk-badge' + (on ? ' on' : '') + '">' + badge + '</span>' : '') + '</span>';
  }
  function emptyCard(o) {
    return '<section class="v6-card v6-empty-card">' +
      (o.icon ? '<div class="bk-empty-ico">' + ico(o.icon) + '</div>' : '') +
      '<div class="v6-card-h"><b>' + o.title + '</b></div>' +
      '<p class="v6-hint">' + o.hint + '</p>' + (o.cta || '') + '</section>';
  }

  function pickName(x) {
    if (!x) return '';
    if (typeof x === 'string') return x;
    return L(x.ar || x.en || '', x.en || x.ar || '');
  }
  function kmText(km) {
    if (typeof km !== 'number' || !isFinite(km)) return '';
    return km < 1
      ? L(arNum(Math.round(km * 1000)) + ' م', Math.round(km * 1000) + ' m')
      : L(arNum(km.toFixed(1)) + ' كم', km.toFixed(1) + ' km');
  }
  function havKm(a1, o1, a2, o2) {
    var R = 6371, rad = Math.PI / 180;
    var dA = (a2 - a1) * rad, dO = (o2 - o1) * rad;
    var h = Math.sin(dA / 2) * Math.sin(dA / 2) +
      Math.cos(a1 * rad) * Math.cos(a2 * rad) * Math.sin(dO / 2) * Math.sin(dO / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function geoCache() {
    try {
      var r = JSON.parse(localStorage.getItem('bk-geo') || 'null');
      return (r && typeof r.lat === 'number' && typeof r.lng === 'number') ? r : null;
    } catch (e) { return null; }
  }
  function markNearest(list, lat, lng) {
    var best = null, bestKm = null;
    (list || []).forEach(function (g) {
      g.nearest = false;
      if (typeof g.lat !== 'number' || typeof g.lng !== 'number') { g.km = null; return; }
      g.km = havKm(lat, lng, g.lat, g.lng);
      if (bestKm === null || g.km < bestKm) { bestKm = g.km; best = g; }
    });
    if (best) best.nearest = true;
  }
  function bookCta() {
    return '<section class="v6-card bk-new">' +
      '<div class="v6-card-h"><b>' + L('حجز جلسة جديدة', 'Book a new session') + '</b></div>' +
      '<p class="v6-hint">' + L('اختر المتخصص ونوع الجلسة والموعد، ويوصل طلبك له ويظهر هنا بحالته.',
        'Pick the specialist, the session type and the date. Your request reaches them and shows up here with its status.') + '</p>' +
      '<button type="button" class="v6-btn block" data-bk="newbooking">' + ico('plus') +
        L('احجز جلسة', 'Book a session') + '</button></section>';
  }

  /* ============================================================
     شاشة 1 — حجوزاتي
     ============================================================ */
  function bookingCard(it, canManage) {
    var st = it.status || 'requested';
    var who = '';
    if (BK.role === 'client') {
      if (it.providerName || it.providerEmail) who = personAvatar(it.providerName, it.providerEmail, it.providerPhoto) +
        '<b>' + esc(it.providerName || it.providerEmail) + '</b>';
    } else if (it.clientName || it.clientEmail) {
      who = personAvatar(it.clientName, it.clientEmail, it.photo) + '<b>' + esc(it.clientName || it.clientEmail) + '</b>';
    }
    var bits = [];
    if (who) bits.push('<span class="bk-bkb-w">' + who + '</span>');
    if (it.date) bits.push('<span>' + esc(dateText(it.date)) + '</span>');
    bits.push('<span class="bk-st" data-s="' + esc(st) + '">' + statusLabel(st) + '</span>');
    return '<article class="bk-bkb" data-s="' + esc(st) + '" data-bk="openbooking" data-id="' + esc(it.id) + '">' +
      '<div class="bk-bkh">' +
        '<span class="bk-bkh-t">' + sessionLabel(it.sessionType) + '</span></div>' +
      '<p class="bk-bkb-m">' + bits.join('<bdi class="bk-sep">·</bdi>') + '</p>' +
      (it.note ? '<p class="bk-bkb-n">' + esc(it.note) + '</p>' : '') +
      (canManage ? statusPicker(it) : '') +
      '</article>';
  }
  function statusPicker(it) {
    var cur = it.status || 'requested';
    return '<div class="bk-stseg" role="group" aria-label="' + L('حالة الحجز', 'Booking status') + '">' +
      STATUS_ORDER.map(function (k) {
        return '<button type="button" data-bk="status" data-id="' + esc(it.id) + '" data-st="' + k + '" data-s="' + k +
          '" class="' + (cur === k ? 'on' : '') + '" aria-pressed="' + (cur === k ? 'true' : 'false') + '">' +
          statusLabel(k) + '</button>';
      }).join('') + '</div>';
  }
  function screenBookings() {
    var b = BK.bookings;
    var isProvider = BK.role !== 'client';
    var canManage = b.canManage !== false && isProvider;
    var out = head({
      sub: isProvider ? L('طلبات الجلسات من عملائك', 'Session requests from your clients')
        : L('مواعيدك مع فريقك', 'Your appointments with your team'),
      title: L('حجوزاتي', 'My bookings'),
      pill: b.items.length ? nBookings(b.items.length) : '',
      back: isProvider ? 'clients' : 'home'
    });
    if (b.flash) out += flash(b.flash, b.flashErr);
    if (b.loading) return out + skeletons(2);
    if (b.error) return out + errCard(b.error);
    if (!b.items.length) {
      return out + emptyCard({
        icon: 'calendar',
        title: L('لا توجد حجوزات بعد', 'No bookings yet'),
        hint: isProvider
          ? L('عند أول طلب جلسة من عميل، ستجدها هنا، ويمكنك تأكيدها أو إلغاؤها من نفس المكان.',
            'As soon as a client requests a session it lands here, and you can confirm or cancel it right here.')
          : L('عند حجز جلسة مع أي متخصص في فريقك، ستجدها هنا بحالتها وموعدها.',
            'Once you book a session with anyone on your team, it shows up here with its date and status.')
      }) + (!isProvider && b.canBook !== false ? bookCta() : '');
    }
    return out + b.items.map(function (it) { return bookingCard(it, canManage); }).join('') +
      (!isProvider && b.canBook !== false ? bookCta() : '');
  }

  /* ============================================================
     شاشة 2 — الحصص الجماعية
     ============================================================ */
  function sportOptions(selected) {
    var sp = BK.classes.sports || [];
    var groups = BK.classes.groups || [];
    var out = '<option value="">' + L('اختر الرياضة', '— Choose a sport —') + '</option>';
    if (!sp.length) return out;
    if (groups.length) {
      groups.forEach(function (g) {
        var inG = sp.filter(function (s) { return (s.group || 'other') === g.id; });
        if (!inG.length) return;
        out += '<optgroup label="' + esc(L(g.ar, g.en)) + '">' + inG.map(function (s) {
          return '<option value="' + esc(s.id) + '"' + (s.id === selected ? ' selected' : '') + '>' +
            esc(sportWord(s.id, s.ar, s.en)) + '</option>';
        }).join('') + '</optgroup>';
      });
      return out;
    }
    return out + sp.map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (s.id === selected ? ' selected' : '') + '>' +
        esc(sportWord(s.id, s.ar, s.en)) + '</option>';
    }).join('');
  }
  /* الكلمة اللي بنسمي بيها الرياضة على الشاشة — «سايكلينج» زي ما أدم بيقول،
     بدل كلمة «دراجات» اللي جاية من قائمة الرياضات في التطبيق */
  var SPORT_WORD = { cycling: ['سايكلينج', 'Cycling'] };
  function sportWord(id, ar, en) {
    var w = SPORT_WORD[id];
    return w ? L(w[0], w[1]) : L(ar, en);
  }
  function sportNameOf(id) {
    if (!id) return '';
    var s = (BK.classes.sports || []).filter(function (x) { return x.id === id; })[0];
    return s ? sportWord(id, s.ar, s.en) : id;
  }
  /* غلاف الكلاس: c-<key>.jpg من assets/v6/book، وبعده صورة الرياضة، وبعده general */
  var COVER_KEYS = {
    'سبينينج': 'spinning', 'سايكلينج': 'spinning', 'تاباتا': 'tabata', 'كروس فيت': 'crossfit', 'كروسفت': 'crossfit',
    'موبيليتي': 'mobility', 'تأهيل': 'rehab', 'تأهيل حركي': 'rehab',
    spinning: 'spinning', tabata: 'tabata', crossfit: 'crossfit', mobility: 'mobility', rehab: 'rehab'
  };
  function classCoverKey(cls) {
    var n = String(cls.name || '').trim().toLowerCase();
    var sp = String(cls.sport || '').trim().toLowerCase();
    return COVER_KEYS[n] || COVER_KEYS[sp] || '';
  }
  function classCover(cls) {
    var key = classCoverKey(cls);
    var sport = String(cls.sport || '');
    var list = [];
    /* assets/v6/book فاضي على السيرفر — بنروح على صورة الرياضة أو العامة مباشرة */
    if (sport) list.push('assets/v6/sp/' + sport + '.jpg');
    list.push('assets/v6/sp/general.jpg');
    return '<span class="bk-cl-cover"><img src="' + esc(list[0]) + '" alt="" loading="lazy" ' +
      'data-cv="' + esc(list.join('|')) + '" data-ci="0" onerror="bkCoverErr(this)"></span>';
  }
  window.bkCoverErr = function (img) {
    var list = String(img.getAttribute('data-cv') || '').split('|');
    var i = (parseInt(img.getAttribute('data-ci'), 10) || 0) + 1;
    if (i < list.length) { img.setAttribute('data-ci', i); img.src = list[i]; }
    else { img.onerror = null; }
  };
  function classCard(cls) {
    var members = (cls.members || []).length;
    var ex = (cls.exercises || []).length;
    var confirming = BK.classes.confirmId === cls.id;
    var bits = [];
    if (cls.trainerName) bits.push('<b>' + esc(cls.trainerName) + '</b>');
    if (cls.time) bits.push(timeHtml(cls.time));
    if (members) bits.push(esc(nMembers(members)));
    if (ex) bits.push(esc(nEx(ex)));
    var seats = '', seatsFull = false;
    if (BK.role === 'client' && cls.seats && Number(cls.seats.capacity)) {
      var cap = Number(cls.seats.capacity) || 0, bk = Number(cls.seats.booked) || 0;
      seatsFull = (cap - bk) <= 0;
      seats = esc(seatsText({ capacity: cap, booked: bk }));
    }
    var canDel = !(BK.classes.canAdd === false || BK.role === 'client');
    return '<div class="bk-clb" data-bk="openclass" data-id="' + esc(cls.id) + '" role="button" tabindex="0">' +
      classHeroImg(cls) +
      (canDel ? '<button type="button" class="bk-clb-del" data-bk="delclass" data-id="' + esc(cls.id) + '" data-name="' +
        esc(cls.name || '') + '" aria-label="' + L('حذف الكلاس', 'Delete class') + '">' + ico('trash') + '</button>' : '') +
      '<p class="bk-clb-m">' + bits.join('<bdi class="bk-sep">·</bdi>') +
        (seats ? '<bdi class="bk-sep">·</bdi><span class="bk-clb-s' + (seatsFull ? ' full' : '') + '">' + seats + '</span>' : '') + '</p>' +
      (confirming
        ? '<div class="bk-clb-cf"><span>' + L('اضغط الحذف مرة أخرى للتأكيد', 'Tap delete again to confirm') + '</span>' +
            '<button type="button" class="bk-clb-cf-b" data-bk="cancel-del">' + L('إلغاء', 'Cancel') + '</button></div>'
        : '') +
      '</div>';
  }
  function addClassCard() {
    var d = BK.classes.draft || { name: '', sport: '', time: '' };
    return '<section class="bk-add">' +
      '<div class="bk-add-h"><b>' + L('إضافة كلاس', 'Add a class') + '</b>' +
        '<span class="bk-add-t">' + L('للمدرب', 'Coach') + '</span></div>' +
      '<label class="bk-f"><span>' + L('اسم الكلاس', 'Class name') + '</span>' +
        '<input class="bk-in" type="text" data-bkf="name" value="' + esc(d.name) + '" placeholder="' +
        L('مثال: كلاس سايكلينج', 'e.g. Cycling class') + '"></label>' +
      '<div class="bk-2">' +
        '<label class="bk-f"><span>' + L('الرياضة', 'Sport') + '</span>' +
          '<select class="bk-in" data-bkf="sport">' + sportOptions(d.sport) + '</select></label>' +
        '<label class="bk-f"><span>' + L('الموعد', 'Time') + '</span>' +
          '<input class="bk-in" type="text" data-bkf="time" value="' + esc(d.time) + '" placeholder="' +
          L('مثال: 6:00 م', 'e.g. 6:00 PM') + '"></label>' +
      '</div>' +
      '<button type="button" class="v6-btn block" data-bk="addclass">' + ico('plus') +
        L('حفظ الكلاس', 'Save class') + '</button>' +
      '</section>';
  }
  /* نسخة العميل من شاشة الحصص — نفس اللي في showClientClasses القديمة:
     حصصه بلوحاتها، وبعدها «حصص أخرى» تمارينها متاحة للكل. */
  function classMetaLine(cls) {
    var meta = [];
    var sportTxt = cls.sportLabel || sportNameOf(cls.sport);
    /* مش بنكرر اسم الكلاس في سطر تحته. لو الرياضة هي نفس الاسم، السطر
       بيقول اسم المدرب بدالها. */
    if (sportTxt && sportTxt !== (cls.name || '')) meta.push('<span>' + ico('pulse') + esc(sportTxt) + '</span>');
    if (cls.trainerName) meta.push('<span>' + ico('users') + esc(cls.trainerName) + '</span>');
    if (cls.time) meta.push('<span>' + ico('clock') + '<bdi>' + esc(timeText(cls.time)) + '</bdi></span>');
    return meta.length ? '<span class="bk-cl-meta">' + meta.join('') + '</span>' : '';
  }
  function otherClassRow(cls) {
    var open = BK.classes.openOther === cls.id;
    var ex = cls.exercises || [];
    var rows = open ? ex.map(function (e, i) {
      return '<div class="bk-oex">' +
        '<button type="button" class="bk-oex-play" data-bk="prevex" data-id="' + esc(cls.id) + '" data-i="' + i +
          '" aria-label="' + L('معاينة التمرين', 'Preview exercise') + '">' + ico('play') + '</button>' +
        '<span class="bk-oex-n">' + esc(e.name || '') + '</span></div>';
    }).join('') : '';
    return '<div class="bk-oth' + (open ? ' open' : '') + '">' +
      '<button type="button" class="bk-oth-h" data-bk="otherclass" data-id="' + esc(cls.id) + '">' +
        '<span class="bk-oth-t"><b>' + esc(cls.name || '') + '</b>' +
          '<span class="bk-oth-m"><i>' + nEx(ex.length) + '</i>' +
          (BK.role === 'client' ? seatPill(cls.seats) : '') + '</span></span>' +
        '<span class="bk-oth-c">' + ico(open ? 'chevD' : 'chevR') + '</span>' +
      '</button>' + (open ? '<div class="bk-oth-b">' + rows + '</div>' : '') + '</div>';
  }
  function screenClassesClient() {
    var c = BK.classes;
    var me = String(c.me || '').toLowerCase();
    var isMine = function (x) {
      return (x.members || []).some(function (m) { return String(m).toLowerCase() === me; });
    };
    var mine = c.items.filter(isMine);
    var others = c.items.filter(function (x) { return !isMine(x) && (x.exercises || []).length; });
    var out = head({
      sub: L('كلاساتك في فريقك', 'Your classes and your team\'s'),
      title: L('الكلاسات', 'Group classes'),
      pill: mine.length ? nClasses(mine.length) : '',
      back: 'home'
    });
    if (c.loading) return out + skeletons(2);
    if (c.error) return out + errCard(c.error);
    loadClassSeats(mine.concat(others));
    if (!mine.length) {
      out += emptyCard({
        icon: 'users',
        title: L('لا توجد كلاسات بعد', 'No classes yet'),
        hint: L('عندما يضيفك كلاس في فريقك ستجده هنا بلوحاته وتمارينه.', 'When a class adds you it shows up here with its boards and exercises.')
      });
    } else {
      out += mine.map(classCard).join('');
    }
    if (others.length) {
      out += '<section class="v6-card bk-oths">' +
        '<div class="v6-card-h"><b>' + L('كلاسات أخرى', 'Other classes') + '</b></div>' +
        '<p class="v6-hint">' + L('كلاسات لست عضوًا فيها، لكن تمارينها متاحة لك.', 'Classes you are not a member of. Their exercises are open to you.') + '</p>' +
        others.map(otherClassRow).join('') + '</section>';
    }
    return out;
  }
  /* أقرب ميعاد فيه عدد أماكن لكل كلاس — قراءة واحدة لكل كلاس، والرسم مرة واحدة */
  function loadClassSeats(list) {
    var B = bridge();
    if (!B || !B.loadOfferings) return;
    var todo = list.filter(function (c) { return c.seats === undefined; });
    if (!todo.length) return;
    todo.forEach(function (c) { c.seats = null; });
    Promise.all(todo.map(function (cls) {
      return B.loadOfferings({ classId: cls.id }).then(function (offs) {
        var pick = null;
        (offs || []).forEach(function (o) {
          if (o.status === 'cancelled') return;
          if (!Number(o.capacity)) return;
          if (!pick) pick = o;
        });
        if (pick) cls.seats = { capacity: Number(pick.capacity) || 0, booked: bookedOf(pick) };
      }).catch(function () { });
    })).then(function () { repaint(); });
  }
  function screenClasses() {
    var c = BK.classes;
    if (BK.role === 'client') return screenClassesClient();
    var out = head({
      sub: L('كلاساتك وأعضاؤها', 'Your group classes and their members'),
      title: L('الكلاسات', 'Group classes'),
      pill: c.items.length ? nClasses(c.items.length) : '',
      back: 'home'
    });
    if (c.flash) out += flash(c.flash, c.flashErr);
    if (c.loading) return out + skeletons(2) + (c.canAdd === false ? '' : addClassCard());
    if (c.error) return out + errCard(c.error) + (c.canAdd === false ? '' : addClassCard());
    if (!c.items.length) {
      out += emptyCard({
        icon: 'users',
        title: L('لا توجد كلاسات بعد', 'No classes yet'),
        hint: c.canAdd === false
          ? L('عند انضمام مدرب إلى فريقك، ستظهر كلاساته هنا.', 'When a coach joins your team, their group classes show up here.')
          : L('أضف كلاس من الأسفل: اسم الكلاس والرياضة والموعد، ثم أضف الأعضاء والتمارين من داخل الكلاس.',
            'Add one below: name, sport and time. Then add members and exercises from inside the class.')
      });
      return out + (c.canAdd === false ? '' : addClassCard());
    }
    out += c.items.map(classCard).join('');
    if (c.canAdd !== false) out += addClassCard();
    return out;
  }

  /* ============================================================
     شاشة 3 — تفاصيل الكلاس
     كل حاجة سطر واحد، والتفاصيل تفتح عند الطلب.
     ============================================================ */
  /* صفوف لوحة الترتيب: اليوم أو الأسبوع */
  function boardRows(mode) {
    var d = BK.classDetail;
    if (mode === 'week') {
      if (!d.week.length) return '<p class="v6-hint">' + L('لا يوجد أعضاء بعد', 'No members yet') + '</p>';
      return d.week.map(function (m, i) {
        return '<div class="v6-row' + (m.me ? ' on' : '') + '">' +
          avBadge(m, i + 1, i < 3 && m.days > 0) +
          '<span class="v6-rt"><b>' + esc(m.name || m.email) + (m.me ? '<span class="bk-me">' + L('أنا', 'me') + '</span>' : '') + '</b></span>' +
          '<span class="v6-rv" style="' + (m.days ? 'color:var(--v6-green)' : '') + '">' + nDays(m.days || 0) + '</span></div>';
      }).join('');
    }
    if (!d.members.length) return '<p class="v6-hint">' + L('لا يوجد أعضاء بعد', 'No members yet') + '</p>';
    return d.members.map(function (m) {
      var done = !!m.doneToday;
      return '<div class="v6-row' + (m.me ? ' on' : '') + '">' +
        avBadge(m, done ? ico('check') : '', done) +
        '<span class="v6-rt"><b>' + esc(m.name || m.email) + (m.me ? '<span class="bk-me">' + L('أنا', 'me') + '</span>' : '') + '</b></span>' +
        '<span class="v6-rv" style="' + (done ? 'color:var(--v6-green)' : '') + '">' +
          (done ? nDone(m.doneCount || 0) : L('ليس بعد', 'Not yet')) + '</span></div>';
    }).join('');
  }

  /* ============================================================
     صورة التمرين: الـWebP المتحرك من مسار التمرين نفسه.
     نفس ترتيب libMediaUrl في adam-v6.js:
     GIF_MAP بالاسم الإنجليزي → ADAM_MEDIA بالـid → imgPath (لو متحرك).
     مفيش SVG ومفيش صورة ثابتة: التمرين اللي مالهوش WebP متحرك يظهر
     من غير صورة، ومش بنحط رسمة خط مكانها.
     ============================================================ */
  var EXM = { byId: {}, byName: {}, ready: false, tried: false };
  /* أسماء العضلات بالعربي — نفس جدول MUSCLES في adam-v6.js */
  var MU_AR = {
    chest: ['الصدر', 'Chest'], shoulders: ['الكتف', 'Shoulders'], biceps: ['البايسبس', 'Biceps'],
    triceps: ['الترايسبس', 'Triceps'], forearms: ['الساعد', 'Forearm'], abdominals: ['البطن', 'Abs'],
    obliques: ['الجوانب', 'Sides'], neck: ['الرقبة', 'Neck'], lats: ['اللاتس', 'Lats'],
    traps: ['الترابيس', 'Traps'], middleback: ['منتصف الظهر', 'Mid back'], lowerback: ['أسفل الظهر', 'Lower back'],
    glutes: ['الأرداف', 'Glutes'], quadriceps: ['الفخذ الأمامي', 'Front thigh'],
    hamstrings: ['الفخذ الخلفي', 'Back of thigh'], adductors: ['الضامة', 'Inner thigh'],
    calves: ['السمانة', 'Calves'], tibialis: ['مقدمة الساق', 'Front shin']
  };
  function muText(key) {
    var k = String(key || '').toLowerCase().replace(/[^a-z]/g, '');
    var v = MU_AR[k];
    return v ? L(v[0], v[1]) : '';
  }
  function exNorm(t) {
    return String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
      .split(' ').map(function (w) { return (w.length > 3 && w.slice(-1) === 's') ? w.slice(0, -1) : w; }).join(' ');
  }
  function loadExMedia() {
    if (EXM.tried) return;
    EXM.tried = true;
    if (typeof fetch !== 'function') return;
    Promise.all([
      fetch('library/exercises-unified.js', { cache: 'no-store' }).then(function (r) { return r.text(); }),
      fetch('library/gif-map.js', { cache: 'no-store' }).then(function (r) { return r.text(); }),
      fetch('library/adam-media.js', { cache: 'no-store' }).then(function (r) { return r.text(); })
    ]).then(function (t) {
      var arr = null;
      try { arr = JSON.parse(t[0].slice(t[0].indexOf('['), t[0].lastIndexOf(']') + 1)); } catch (e) { return; }
      if (!arr || !arr.length) return;
      var gm = {}, am = {}, m, re = /"([^"]+)"\s*:\s*"([^"]+)"/g;
      while ((m = re.exec(t[1]))) gm[m[1]] = m[2];
      re.lastIndex = 0;
      while ((m = re.exec(t[2]))) am[m[1]] = m[2];
      arr.forEach(function (e) {
        var p = String(e.imgPath || '');
        var anim = /\.(webp|gif)$/i.test(p);
        var url = gm[exNorm(e.en)] || (am[e.id] ? 'media-adam/' + am[e.id] : '') || (anim ? p : '');
        var mu = muText((e.pm && e.pm[0]) || '');
        var rec = { img: url, mu: mu };
        if (e.id) EXM.byId[e.id] = rec;
        if (e.en) EXM.byName[exNorm(e.en)] = rec;
      });
      EXM.ready = true;
      repaint();
    }).catch(function () { });
  }
  /* صورة التمرين + عضلته: من المكتبة بالـid، وإلا بالاسم الإنجليزي */
  function exInfo(ex) {
    if (!ex) return { img: '', mu: '' };
    if (!EXM.tried) loadExMedia();
    var id = ex.id || ex.lib || '';
    var rec = (id && EXM.byId[id]) || null;
    if (!rec) {
      var n = exNorm(ex.name || '');
      rec = (n && EXM.byName[n]) || null;
    }
    return rec || { img: '', mu: '' };
  }
  function exImage(ex) { return exInfo(ex).img || ''; }
  function cdTrainersBody(d) {
    return '<div class="v6-list">' + d.trainers.map(function (t) {
      return '<div class="v6-row">' + personAvatar(t.name, t.email, t.photo) +
        '<span class="v6-rt"><b>' + esc(t.name) + '</b>' +
        (t.specialty ? '<small>' + esc(t.specialty) + '</small>' : '') + '</span></div>';
    }).join('') + '</div>';
  }
  function cdExBody(d) {
    var rows = d.exercises.length ? d.exercises.map(function (x, i) {
      var xi = exInfo(x);
      return '<div class="bk-ex' + (xi.img ? '' : ' txt') + '">' +
        (xi.img ? '<span class="bk-ex-im"><img src="' + esc(xi.img) + '" alt="" loading="lazy"></span>' : '') +
        '<span class="bk-ex-tx">' +
        '<button type="button" class="bk-ex-t" data-bk="openex" data-i="' + i + '" style="text-align:start;background:none;border:0;color:inherit;padding:0">' +
          esc(x.name || '') + '</button>' +
        (xi.mu ? '<small class="bk-ex-mu">' + esc(xi.mu) + '</small>' : '') +
        '</span>' +
        (d.canEdit ? '<button type="button" class="bk-del" data-bk="delex" data-i="' + i + '" aria-label="' +
          L('حذف التمرين', 'Remove exercise') + '">' + ico('trash') + '</button>' : '') +
        '</div>';
    }).join('') : '<p class="v6-hint">' + L('لم تُحدَّد تمارين لهذا الكلاس بعد', 'No exercises set for this class yet') + '</p>';
    return (d.canEdit ? '<button type="button" class="v6-btn sm" data-bk="addex">' + ico('plus') +
      L('أضف من المكتبة', 'Add from library') + '</button>' : '') +
      '<div class="v6-list"' + (d.canEdit ? ' style="margin-top:10px"' : '') + '>' + rows + '</div>';
  }
  function cdMembersBody(d) {
    var rows = d.members.map(function (m) {
      return '<div class="v6-row">' +
        personAvatar(m.name, m.email, m.photo) +
        '<span class="v6-rt"><b>' + esc(m.name || m.email) + '</b>' +
          (m.email ? '<small>' + esc(m.email) + '</small>' : '') + '</span>' +
        '<button type="button" class="bk-del" data-bk="delmember" data-email="' + esc(m.email || '') + '" aria-label="' +
          L('حذف العضو', 'Remove member') + '">' + ico('trash') + '</button></div>';
    }).join('');
    var picker = '';
    if (d.picker && d.picker.length) {
      picker = '<div class="bk-pick">' +
        '<select class="bk-in" data-bkf="member">' + d.picker.map(function (p) {
          return '<option value="' + esc(p.email) + '">' + esc(p.name || p.email) + '</option>';
        }).join('') + '</select>' +
        '<button type="button" class="v6-btn sm" data-bk="addmember">' + L('إضافة عضو', 'Add member') + '</button></div>';
    } else {
      picker = '<p class="v6-hint" style="text-align:start;margin:10px 0 0">' +
        L('كل عملائك مضافين للكلاس بالفعل.', 'All your clients are already in this class.') + '</p>';
    }
    return (rows ? '<div class="v6-list">' + rows + '</div>'
      : '<p class="v6-hint">' + L('لا يوجد أعضاء بعد', 'No members yet') + '</p>') + picker;
  }
  /* ============================================================
     العروض (offerings) — مخطط واحد لكلاس وجلسة وموعد
     offerings/{id} = {
       kind:'class'|'session'|'appointment', title, classId, providerEmail, providerName,
       trainerEmail, trainerName, type, sport, level,
       venue:{ name, address, gov, lat, lng },
       days:[0-6], dates:['YYYY-MM-DD'], from:'HH:MM', durationMin,
       capacity, booked, waitlist, price:{ amount, currency, per:'session'|'package', sessions },
       cancelPolicy, cover, status:'live'|'cancelled'|'draft', createdAt, updatedAt
     }
     الأماكن على الميعاد نفسه (offerings/{id}) مش على قالب الكلاس، لأن نفس
     الكلاس الساعة 8 غير الساعة 6. القالب (classes/{id}) بيشيل capacityDefault
     والميعاد الجديد بيورثه، وبعد كده كل ميعاد حر في عدده.
     booked عداد بيتزوّد جوه transaction واحدة مع إنشاء الحجز، و left = capacity - booked.
     offerings/{id}/signups/{uid}  الحجوزات · offerings/{id}/waitlist/{uid}  الانتظار
     كل حقل بيظهر للعميل بس لو المدرب/الصالة كتبه — مفيش قيمة افتراضية ولا رقم مُختلق.
     ============================================================ */
  var KINDS = { class: ['كلاس', 'Class'], session: ['جلسة', 'Session'], appointment: ['موعد', 'Appointment'] };
  var LEVELS = {
    all: ['كل المستويات', 'All levels'], beginner: ['مبتدئ', 'Beginner'],
    intermediate: ['متوسط', 'Intermediate'], advanced: ['متقدم', 'Advanced']
  };
  function kindText(k) { var v = KINDS[k]; return v ? L(v[0], v[1]) : ''; }
  function levelText(k) { var v = LEVELS[k]; return v ? L(v[0], v[1]) : ''; }
  function durText(m) {
    m = Math.round(Number(m) || 0);
    if (!m) return '';
    return arNum(m) + ' ' + '<span style="unicode-bidi:isolate;white-space:nowrap">' + L('دقيقة', 'min') + '</span>';
  }
  /* 18:00 ← 6:00 م — البداية دايمًا معاها ص/م، والمدة بعدها */
  function timeText(v) {
    var m = /^\s*(\d{1,2}):(\d{2})/.exec(String(v || ''));
    if (!m) return String(v || '');
    var h = Number(m[1]), ap = h < 12 ? 'ص' : 'م', h12 = h % 12;
    if (!h12) h12 = 12;
    return arNum(h12) + ':' + arNum(m[2]) + ' ' + ap;
  }
  /* يقبل «6:00 م» أو «6:00 pm» أو «18:00» ويرجّع 18:00 */
  function parseTime(v) {
    var s = String(v || '');
    var isPm = /م|pm/i.test(s), isAm = /ص|am/i.test(s);
    s = s.replace(/[0-9]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
    var m = /(\d{1,2})\s*[:.\u066B]?\s*(\d{2})?/.exec(s);
    if (!m) return '';
    var h = Number(m[1]), mi = Number(m[2] || 0);
    if (isPm && h < 12) h += 12;
    if (isAm && h === 12) h = 0;
    if (h > 23 || mi > 59) return '';
    return ('0' + h).slice(-2) + ':' + ('0' + mi).slice(-2);
  }
  function iso3(y, m, d) {
    if (!(y > 1900 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return '';
    var dt = new Date(y, m - 1, d, 12);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return '';
    return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
  }
  /* يقبل «9 ديسمبر 2026» أو «9/12/2026» أو «2026-12-09» ويرجّع 2026-12-09 */
  function parseDate(v) {
    var s = String(v || '').trim();
    if (!s) return '';
    s = s.replace(/[0-9]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
    var isoM = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
    if (isoM) return iso3(+isoM[1], +isoM[2], +isoM[3]);
    var nameIdx = -1;
    AR_MONTHS.forEach(function (nm, i) { if (s.indexOf(nm) !== -1) nameIdx = i; });
    if (nameIdx < 0) {
      var low = s.toLowerCase();
      AR_MONTHS_EN.forEach(function (nm, i) { if (low.indexOf(nm.toLowerCase()) !== -1) nameIdx = i; });
    }
    var nums = (s.match(/\d{1,4}/g) || []).map(Number);
    var day, mon, yr;
    if (nameIdx >= 0 && nums.length) {
      day = nums[0]; mon = nameIdx + 1;
      yr = nums.length > 1 ? nums[nums.length - 1] : new Date().getFullYear();
    } else if (nums.length >= 3) {
      if (nums[0] > 31) { yr = nums[0]; mon = nums[1]; day = nums[2]; }
      else { day = nums[0]; mon = nums[1]; yr = nums[2]; if (yr < 100) yr += 2000; }
    } else if (nums.length === 2) {
      day = nums[0]; mon = nums[1]; yr = new Date().getFullYear();
    } else return '';
    return iso3(yr, mon, day);
  }
  /* التاريخ في الخانة: 9 ديسمبر 2026 */
  function dateFieldText(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m) return '';
    if (BK.lang === 'en') return Number(m[3]) + ' ' + AR_MONTHS_EN[Number(m[2]) - 1] + ' ' + m[1];
    return arNum(Number(m[3])) + ' ' + AR_MONTHS[Number(m[2]) - 1] + ' ' + arNum(m[1]);
  }
  /* البداية والمدة: كل جزء معزول لوحده عشان الاتجاه ما يقلبهاش */
  /* الوقت: أرقام الساعة معزولة باتجاه LTR صريح، و«ص/م» برّه العزل.
     الأرقام العربية في سياق RTL بتتقلب حوالين النقطتين، فبنثبّت الاتجاه. */
  function timeHtml(v) {
    var t = timeText(v);
    if (!t) return '';
    var m = /^(.*?)\s*(ص|م)$/.exec(t);
    if (!m) return '<bdi dir="ltr">' + esc(t) + '</bdi>';
    return '<bdi dir="ltr">' + esc(m[1]) + '</bdi> <span class="bk-ap">' + m[2] + '</span>';
  }
  function whenHtml(o) {
    var st = timeText(o.from), du = durText(o.durationMin);
    if (!st && !du) return '';
    if (st && du) return timeHtml(o.from) + ' <bdi class="bk-sep">·</bdi> <bdi>' + esc(du) + '</bdi>';
    return st ? timeHtml(o.from) : '<bdi>' + esc(du) + '</bdi>';
  }
  var CUR_AR = { EGP: ['جنيه', 'EGP'], SAR: ['ريال', 'SAR'], AED: ['درهم', 'AED'], USD: ['دولار', 'USD'], KWD: ['دينار', 'KWD'], QAR: ['ريال قطري', 'QAR'] };
  function curText(code) {
    var k = String(code || 'EGP').toUpperCase();
    var v = CUR_AR[k];
    return v ? L(v[0], v[1]) : k;
  }
  function priceText(o) {
    var p = (o && o.price) || {};
    var n = Number(p.amount);
    if (!n) return '';
    var cur = curText(p.currency);
    var num = BK.lang === 'en' ? String(n) : arNum(n);
    if (p.per === 'package') {
      var c = Number(p.sessions) || 0;
      return num + ' ' + cur + ' <bdi class="bk-sep">·</bdi> ' + (c ? L('باقة ' + arNum(c) + ' جلسات', 'package of ' + c + ' sessions')
        : L('باقة', 'package'));
    }
    return num + ' ' + cur + ' <bdi class="bk-sep">·</bdi> ' + L('الجلسة', 'session');
  }
  /* الأماكن الفاضلة = السقف ناقص المحجوز. المحجوز بيتزوّد في transaction
     واحدة مع الحجز نفسه، فمستحيل مكان واحد يتباع لاتنين. */
  function bookedOf(o) {
    var b = Number(o && o.booked);
    if (isFinite(b)) return Math.max(0, b);
    if (o && typeof o.left === 'number') return Math.max(0, (Number(o.capacity) || 0) - o.left);
    return 0;
  }
  function leftOf(o) {
    var cap = Number(o && o.capacity) || 0;
    if (!cap) return null;
    return Math.max(0, cap - bookedOf(o));
  }
  function seatsText(o) {
    var cap = Number(o && o.capacity) || 0;
    if (!cap) return '';
    var left = leftOf(o);
    if (left === 0) return L('مكتمل', 'Full');
    if (left === 1) return L('فاضل مكان واحد', '1 place left');
    if (left === 2) return L('فاضل مكانين', '2 places left');
    if (left <= 10) return L('فاضل ' + arNum(left) + ' أماكن', left + ' places left');
    return L('فاضل ' + arNum(left) + ' مكان', left + ' places left');
  }
  function seatsRow(o) {
    var cap = Number(o && o.capacity) || 0;
    if (!cap) return '';
    var left = leftOf(o);
    var tone = left === 0 ? 'full' : (left <= 2 ? 'low' : 'ok');
    return '<div class="bk-seat ' + tone + '">' + ico('users') +
      '<span class="bk-seat-t"><b>' + esc(seatsText(o)) + '</b>' +
      '<small>' + esc(left === 0 ? L(arNum(cap) + ' من ' + arNum(cap), cap + ' of ' + cap)
        : L('من ' + arNum(cap) + ' مكان', 'of ' + cap + ' places')) + '</small></span></div>';
  }
  /* شريحة الأماكن على كارت الكلاس في قائمة العميل — بتظهر بس لما المزوّد
     يكون حاطط عدد أماكن على ميعاد من مواعيد الكلاس */
  function seatPill(seats) {
    var cap = Number(seats && seats.capacity) || 0;
    if (!cap) return '';
    var left = Math.max(0, cap - (Number(seats.booked) || 0));
    var tone = left === 0 ? 'full' : (left <= 2 ? 'low' : 'ok');
    return '<span class="bk-cl-cnt bk-cl-seat ' + tone + '">' + ico('users') +
      esc(seatsText({ capacity: cap, booked: Number(seats.booked) || 0 })) + '</span>';
  }
  /* تلميح عدد الأماكن في فورم المزوّد: بيقول المحجوز ومش بيسمح ينزل تحته */
  function capHint(f) {
    var booked = Number(f.booked) || 0;
    var cap = Number(f.capacity) || 0;
    if (booked) {
      return '<p class="v6-hint" style="text-align:start;margin:10px 0 0">' +
        esc(L('المحجوز ' + arNum(booked) + ' من ' + arNum(cap || booked) +
          '. لا يمكن تقليل العدد عن المحجوز، ويمكن زيادته في أي وقت.',
          booked + ' booked. You cannot go below ' + booked + ', and you can raise it any time.')) + '</p>';
    }
    return '<p class="v6-hint" style="text-align:start;margin:10px 0 0">' +
      esc(L('اتركه فارغًا إذا لم يكن هناك حد أقصى. هذا الرقم هو الذي يوقف الحجز عند الاكتمال.',
        'Leave it empty for no limit. This is the number that closes booking when it fills.')) + '</p>';
  }
  function clientAction(o) {
    var left = leftOf(o);
    if (left === 0) {
      return '<button type="button" class="v6-btn block alt" style="margin-top:10px" data-bk="waitlist"' +
        ' data-id="' + esc(o.id || '') + '">' +
        ico('users') + L('الكلاس اكتمل — انضم لقائمة الانتظار', 'Full — join the waitlist') + '</button>';
    }
    var pack = (o.price && o.price.per === 'package');
    return '<button type="button" class="v6-btn block" style="margin-top:10px" data-bk="subscribe"' +
      ' data-id="' + esc(o.id || '') + '">' +
      ico('check') + (pack ? L('اشترك في الباقة', 'Subscribe to the package') : L('اشترك في الحصة', 'Subscribe to this session')) + '</button>';
  }
  /* زر «أبلغ قائمة الانتظار»: بيظهر بس لما يكون فيه مكان فضي وقائمة انتظار،
     وبيختفي بعد الإبلاغ لحد ما مكان تاني يتفضى. */
  function canPingWaitlist(o) {
    var left = leftOf(o);
    if (left === null || left <= 0) return false;
    if (!(Number(o.waitlist) > 0)) return false;
    var pinged = Number(o.waitlistPingedLeft);
    if (isFinite(pinged) && pinged >= left) return false;
    return true;
  }
  function providerActions(o) {
    if (canPingWaitlist(o)) {
      return '<button type="button" class="v6-btn block alt" style="margin-top:10px" data-bk="offping"' +
        ' data-id="' + esc(o.id || '') + '">' +
        ico('bell') + L('أبلغ قائمة الانتظار', 'Tell the waitlist') + '</button>';
    }
    if (o.status === 'cancelled') {
      return '<p class="v6-hint" style="text-align:start;margin:10px 0 0">' +
        esc(L('الميعاد ملغي، وتم إبلاغ المحجوزين.', 'This session is cancelled and everyone booked was told.')) + '</p>';
    }
    return '';
  }
  function hasOfferingData(o) {
    if (!o) return false;
    var v = o.venue || {};
    return !!(o.title || v.name || v.address || (o.days || []).length || (o.dates || []).length ||
      (o.from || '') || Number((o.price || {}).amount) || o.cancelPolicy);
  }
  function cardOffering(o) {
    if (!hasOfferingData(o)) return '';
    var v = o.venue || {};
    var geo = geoCache();
    var km = (geo && typeof v.lat === 'number' && typeof v.lng === 'number')
      ? havKm(geo.lat, geo.lng, v.lat, v.lng) : null;
    var where = [v.address, govText(v.gov)].filter(Boolean).join(' · ');
    var days = (o.days || []).map(function (i) {
      var wd = WEEK_DAYS[i] || [];
      return '<span class="bk-slot">' + esc(L(wd[0] || '', wd[1] || '')) + '</span>';
    }).join('');
    var dates = (o.dates || []).map(function (d) {
      return '<span class="bk-slot">' + esc(dateText(d)) + '</span>';
    }).join('');
    var sched = '';
    if (days) sched += '<div class="bk-ogrp"><span class="bk-ok">' + L('أيام متكررة', 'Weekly') +
      '</span><div class="bk-slots">' + days + '</div></div>';
    if (dates) sched += '<div class="bk-ogrp"><span class="bk-ok">' + L('تواريخ محددة', 'Specific dates') +
      '</span><div class="bk-slots">' + dates + '</div></div>';
    return '<section class="bk-off">' +
      (o.cover ? '<div class="bk-off-cover"><img src="' + esc(o.cover) + '" alt="" onerror="this.parentNode.remove()"></div>' : '') +
      '<div class="v6-card-h"><b>' + esc(o.title || kindText(o.kind) || L('عرض', 'Offering')) + '</b>' +
        (o.level ? '<span class="v6-tag">' + esc(levelText(o.level)) + '</span>' : '') + '</div>' +
      '<div class="v6-list">' +
        kvRow('pin', L('المكان', 'Venue'), v.name || '') +
        kvRow('pin', L('العنوان', 'Address'), where) +
        (km != null ? kvRow('trend', L('المسافة', 'Distance'), kmText(km)) : '') +
        kvRowHtml('clock', L('البداية والمدة', 'Start and length'), whenHtml(o)) +
        kvRow('doc', L('السعر', 'Price'), priceText(o)) +
        seatsRow(o) +
      '</div>' +
      sched +
      (o.cancelPolicy ? '<p class="v6-hint" style="text-align:start;margin:10px 0 0">' + esc(o.cancelPolicy) + '</p>' : '') +
      (BK.role === 'client' ? clientAction(o) : providerActions(o)) +
      '</section>';
  }
  function cardGyms() {
    var d = BK.classDetail;
    if (!d.gyms || !d.gyms.length) return '';
    var rows = d.gyms.map(function (g) {
      var where = [g.area, govText(g.gov)].filter(Boolean).join(' · ');
      var kind = workTypeText(g.type);
      var days = Array.isArray(g.days) ? g.days : [];
      var chips = days.map(function (i) {
        var wd = WEEK_DAYS[i] || [];
        return '<span class="bk-slot">' + esc(L(wd[0] || '', wd[1] || '')) + '</span>';
      }).join('');
      var slots = (g.sessions || []).map(function (sn) {
        return '<span class="bk-slot">' + esc([sn.day, sn.date, sn.time].filter(Boolean).join(' · ')) + '</span>';
      }).join('');
      return '<div class="bk-gym' + (g.nearest ? ' near' : '') + '">' +
        '<div class="bk-gym-h"><b>' + esc(g.name) + '</b>' +
          (kind ? '<span class="bk-kind">' + esc(kind) + '</span>' : '') +
          (g.nearest ? '<span class="bk-near">' + L('الأقرب لك', 'Nearest') + '</span>' : '') +
          (g.km != null ? '<span class="bk-gym-d">' + esc(kmText(g.km)) + '</span>' : '') + '</div>' +
        (where ? '<small class="bk-gym-a">' + esc(where) + '</small>' : '') +
        (g.trainer ? '<small class="bk-gym-a">' + L('مع ', 'With ') + esc(g.trainer) + '</small>' : '') +
        ((chips || slots) ? '<div class="bk-slots">' + (chips || slots) + '</div>' : '') +
        (g.hours ? '<small class="bk-gym-a">' + esc(g.hours) + '</small>' : '') +
        '</div>';
    }).join('');
    return '<section class="v6-card"><div class="v6-card-h"><b>' + L('الصالات والمواعيد', 'Gyms and times') + '</b>' +
      '<span class="v6-tag">' + arCount(d.gyms.length, 'صالة واحدة', 'صالتان', 'صالات', 'صالة') + '</span></div>' +
      '<div class="v6-list">' + rows + '</div>' +
      (d.canLocate ? '<button type="button" class="v6-btn sm" data-bk="locate" style="margin-top:10px">' + ico('chevR') +
        L('حدد أقرب صالة', 'Find the nearest gym') + '</button>' : '') +
      '</section>';
  }
  function cdPrimary(d, o) {
    if (d.canEdit) {
      return '<button type="button" class="v6-btn block" data-bk="offeredit">' + ico('pencil') +
        ((d.offerings || []).length ? L('عدّل العرض', 'Edit the offering') : L('أضف عرض', 'Add an offering')) + '</button>';
    }
    if (o) return clientAction(o);
    return '<button type="button" class="v6-btn block" data-bk="subscribe">' + ico('check') +
      L('اشترك في الكلاس', 'Subscribe to this class') + '</button>';
  }
  /* سطر واحد لكل قسم: عنوان + قيمة، والجسم يفتح عند الطلب */
  function cdRow(d, key, icon, title, value, body, siblings) {
    var on = !!(d.open && d.open[key]);
    var h = '<section class="bk-cd-row' + (on ? ' open' : '') + '">' +
      '<button type="button" class="bk-cd-h" data-bk="cdtoggle" data-k="' + key + '" aria-expanded="' + (on ? 'true' : 'false') + '">' +
        (icon ? '<span class="bk-cd-hi">' + (String(icon).charAt(0) === '<' ? icon : ico(icon)) + '</span>' : '') +
        '<span class="bk-cd-ht"><b>' + title + '</b>' + (value ? '<small>' + value + '</small>' : '') + '</span>' +
        '<span class="bk-cd-ch">' + ico('chevD') + '</span>' +
      '</button>' +
      (!on || siblings ? '' : '<div class="bk-cd-b">' + body + '</div>') +
      '</section>';
    if (on && siblings) h += body;
    return h;
  }
  /* قائمة «⋯»: كل إجراءات المدرب بعيد عن مسار السكرول */
  function cdMenu() {
    var d = BK.classDetail;
    var items = [];
    if (d.canEdit) {
      items.push(['offeredit', 'pencil', (d.offerings || []).length ? L('عدّل العرض', 'Edit the offering') : L('أضف عرض', 'Add an offering')]);
      var o = (d.offerings || [])[0];
      if (o && o.status !== 'cancelled') {
        items.push(['offcancel', 'x', L('إلغاء الميعاد وتبليغ المحجوزين', 'Cancel the session and tell everyone booked')]);
      }
      items.push(['live', 'pulse', d.live ? L('إيقاف التحديث اللحظي', 'Turn live updates off') : L('تشغيل التحديث اللحظي', 'Turn live updates on')]);
    }
    items.push(['refresh', 'refresh', L('تحديث البيانات', 'Refresh')]);
    return '<div class="bk-sheet-wrap" data-bk="cdmenuclose"><div class="bk-sheet" data-bk="cdmenunoop">' +
      '<div class="bk-sheet-g"></div>' +
      items.map(function (it) {
        return '<button type="button" class="bk-sheet-i" data-bk="' + it[0] + '">' + ico(it[1]) +
          '<span>' + it[2] + '</span></button>';
      }).join('') +
      '<button type="button" class="bk-sheet-i cancel" data-bk="cdmenuclose">' + L('إلغاء', 'Cancel') + '</button>' +
      '</div></div>';
  }
  /* ---------------- تفاصيل الكلاس ----------------
     أرضية واحدة من أول الشاشة لآخرها: صورة الكلاس كاملة، الاسم،
     رقم واحد كبير (فاضل كام)، زر أخضر واحد، وبعده سطور بلا كروت. */
  function cdTop(d) {
    return '<div class="bk-cd-top">' +
      '<button type="button" class="v6-back" data-bk="back" data-to="classes" aria-label="' +
        L('رجوع', 'Back') + '">' + ico('chevR') + '</button>' +
      (d.canEdit ? '<button type="button" class="v6-back bk-more" data-bk="cdmenu" aria-label="' +
        L('المزيد', 'More') + '">⋯</button>' : '') +
      '</div>';
  }
  function coverCandidates(cls, o) {
    var list = [];
    if (o && o.cover) list.push(String(o.cover));
    var key = classCoverKey(cls), sport = String(cls.sport || cls.sportId || '');
    /* assets/v6/book فاضي على السيرفر — بنروح على صورة الرياضة أو العامة مباشرة */
    if (sport) list.push('assets/v6/sp/' + sport + '.jpg');
    return list; /* مفيش صورة للكلاس = بلوك لوني نضيف، مش صورة عامة مش بتاعت الكلاس */
  }
  /* غلاف بملء العرض، الصورة كاملة من غير قص، والاسم فوقها */
  function classHeroImg(cls) {
    var list = coverCandidates(cls);
    return '<div class="bk-clh"><img src="' + esc(list[0]) + '" alt="" data-cv="' + esc(list.join('|')) +
      '" data-ci="0" onerror="bkCoverErr(this)">' +
      '<span class="bk-clh-n">' + esc(cls.name || '') + '</span></div>';
  }
  function cdHero(d, o, sub) {
    var list = coverCandidates(d, o);
    return '<div class="bk-cd-hero">' + cdTop(d) +
      (list.length
        ? '<img src="' + esc(list[0]) + '" alt="" data-cv="' + esc(list.join('|')) + '" data-ci="0" onerror="bkCoverErr(this)">'
        : '<div class="bk-cd-noimg" aria-hidden="true"></div>') +
      '<div class="bk-cd-hero-t">' +
        (sub ? '<small>' + esc(sub) + '</small>' : '') +
        '<h1>' + esc(d.name || L('تفاصيل الكلاس', 'Class details')) + '</h1>' +
      '</div></div>';
  }
  /* الرقم البطل: الأماكن المتبقية. مفيش رقم من غير عدد أماكن حقيقي. */
  /* السعر: رقمه وكلمته، مش رقم سايب */
  function priceLine(o) {
    var p = (o && o.price) || {};
    var n = Number(p.amount);
    if (!n) return '';
    var cur = curText(p.currency);
    var num = BK.lang === 'en' ? String(n) : arNum(n);
    var unit = (p.per === 'package')
      ? (Number(p.sessions) ? L('باقة ' + arNum(Number(p.sessions)) + ' جلسات', 'package of ' + p.sessions + ' sessions') : L('باقة', 'package'))
      : L('الحصة', 'session');
    return '<p class="bk-cd-price"><b>' + num + ' ' + cur + '</b><span>' + unit + '</span></p>';
  }
  /* المواعيد: تواريخ محددة لو موجودة، وإلا أيام الأسبوع المتكررة، وبعدها الوقت */
  function schedLine(o) {
    var bits = [];
    var dates = (o.dates || []).filter(Boolean).slice(0, 3);
    if (dates.length) {
      bits.push('<span>' + dates.map(function (d) { return esc(dateText(d)); }).join(' · ') + '</span>');
    } else {
      var days = (o.days || []).map(function (i) { var w = WEEK_DAYS[i] || []; return L(w[0] || '', w[1] || ''); }).filter(Boolean);
      if (days.length) bits.push('<span>' + esc(days.join(' · ')) + '</span>');
    }
    var t = timeHtml(o.from);
    if (t) bits.push(t);
    if (!bits.length) return '';
    return '<p class="bk-cd-sched">' + bits.join('<bdi class="bk-sep">·</bdi>') + '</p>';
  }
  /* أرقام مساندة صغيرة في صف واحد — كلها من بيانات الكلاس نفسه */
  function cdStats(d, o) {
    var bits = [];
    var dur = Number(o && o.durationMin) || 0;
    if (dur) bits.push(L(arCount(dur, 'دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة'), dur + ' min'));
    var ex = (d.exercises || []).length;
    if (ex) bits.push(L(arCount(ex, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرينًا'), ex + ' exercises'));
    var mem = (d.members || []).length;
    if (mem) bits.push(L(arCount(mem, 'عضو واحد', 'عضوان', 'أعضاء', 'عضوًا'), mem + ' members'));
    if (!bits.length) return '';
    return '<p class="bk-cd-stats">' + bits.join('<bdi class="bk-sep">·</bdi>') + '</p>';
  }
  /* سطر الأماكن: نفس حجم باقي التفاصيل، أرقام عربية-هندية والوحدة جنبها على نفس السطر */
  function cdSeats(o) {
    var cap = Number(o && o.capacity) || 0;
    if (!cap) return '';
    var left = leftOf(o), full = left === 0;
    var head, line = L('من ' + arNum(cap) + ' مكان في الكلاس', 'of ' + cap + ' places in this class');
    if (full) {
      head = L('مكتمل', 'Full');
      line = L('قائمة الانتظار مفتوحة · من ' + arNum(cap) + ' مكان في الكلاس', 'The waitlist is open · of ' + cap + ' places in this class');
    } else if (left === 1) {
      head = L('مكان واحد فاضل', 'One place left');
    } else if (left === 2) {
      head = L('مكانان فاضلان', 'Two places left');
    } else {
      head = L(arCount(left, 'مكان', 'مكانان', 'أماكن', 'مكانًا') + ' فاضلة', left + ' places left');
    }
    return '<p class="bk-cd-seats' + (full ? ' full' : '') + '"><b>' + esc(head) + '</b>' +
      '<span>' + esc(line) + '</span></p>';
  }
  /* ============================================================
     طلب استشارة — بيفتح من الشات وقت ما العميل بيكلم مدربه.
     مفيش منطق حجز جديد: نفس مستند الحجز اللي بيكتبه app.js.
     ============================================================ */
  function consultState() {
    if (!BK.consult) {
      BK.consult = { providerEmail: '', providerName: '', providerPhoto: '', date: '', note: '',
        flash: '', flashErr: false, sending: false, sent: false,
        providers: [], providersTried: false, providersLoading: false };
    }
    return BK.consult;
  }
  /* قايمة المتخصصين لطلب الاستشارة — نفس providers اللي شاشة المدربين بتقرأها */
  function loadConsultProviders() {
    var d = consultState();
    if (d.providersTried) return;
    var B = bridge();
    if (!(B && B.listProviders)) return;
    d.providersTried = true; d.providersLoading = true; repaint();
    B.listProviders().then(function (list) {
      d.providers = Array.isArray(list) ? list : [];
      d.providersLoading = false;
      if (!d.providerEmail && d.providers.length === 1) pickConsultProvider(d.providers[0]);
      else repaint();
    }).catch(function () { d.providersLoading = false; repaint(); });
  }
  function consultProviderByEmail(email) {
    var e = String(email || '').toLowerCase();
    var list = consultState().providers || [];
    for (var i = 0; i < list.length; i++) if (String(list[i].email || '').toLowerCase() === e) return list[i];
    return null;
  }
  function pickConsultProvider(p) {
    var d = consultState();
    d.providerEmail = String((p && p.email) || '');
    d.providerName = String((p && (p.name || p.email)) || '');
    d.providerPhoto = String((p && p.photo) || '');
    repaint();
  }
  function openConsult(payload) {
    var d = consultState();
    payload = payload || {};
    if (payload.providerEmail) d.providerEmail = String(payload.providerEmail);
    if (payload.providerName) d.providerName = String(payload.providerName);
    if (payload.providerPhoto) d.providerPhoto = String(payload.providerPhoto);
    d.sent = false; d.flash = '';
    BK.screen = 'consult';
    repaint();
    loadConsultProviders();
    return true;
  }
  function sendConsult() {
    var d = consultState();
    if (!d.providerEmail) {
      d.flash = L('لم يتحدد المتخصص بعد', 'No coach selected');
      d.flashErr = true; repaint(); return;
    }
    if (!d.date) {
      d.flash = L('اختر اليوم الذي يناسبك أولًا', 'Pick a day first');
      d.flashErr = true; repaint(); return;
    }
    var B = bridge();
    if (!(B && B.createBooking)) {
      d.flash = L('إرسال الطلب غير متاح من هنا الآن', 'Sending is not available here');
      d.flashErr = true; repaint(); return;
    }
    d.sending = true; d.flash = ''; repaint();
    B.createBooking({ providerEmail: d.providerEmail, sessionType: 'consult_visit', date: d.date, note: d.note })
      .then(function () {
        d.sending = false; d.sent = true;
        d.flash = L('تم إرسال طلبك، وستجده في حجوزاتي بحالته', 'Sent. It is in your bookings with its status');
        d.flashErr = false; repaint();
      })
      .catch(function (e) {
        d.sending = false; d.flash = failText(e); d.flashErr = true; repaint();
      });
  }
  function screenConsult() {
    var d = consultState();
    var out = head({
      sub: L('من الشات، مع مدربك', 'From the chat, with your coach'),
      title: L('طلب استشارة', 'Consultation request'),
      back: 'home'
    });
    if (d.flash) out += flash(d.flash, d.flashErr);
    out += '<div class="bk-clh">' +
      '<span class="bk-clh-n">' + L('كشف واستشارة', 'Consultation visit') + '</span></div>';
    var bits = [];
    if (d.providerName) bits.push('<b>' + esc(d.providerName) + '</b>');
    bits.push(L('جلسة واحدة', 'One visit'));
    out += '<p class="bk-bkb-m">' + bits.join('<bdi class="bk-sep">·</bdi>') + '</p>';
    /* اختيار المتخصص — من غيره الطلب عمره ما يتبعت */
    var chosen = d.providerEmail ? (consultProviderByEmail(d.providerEmail) || { email: d.providerEmail, name: d.providerName, photo: d.providerPhoto }) : null;
    out += '<div class="bk-f"><span>' + L('مع مين الاستشارة؟', 'Which coach?') + '</span>';
    if (d.providersLoading) {
      out += '<p class="bk-bkb-n">' + L('بنجيب قايمة المتخصصين...', 'Loading coaches...') + '</p>';
    } else if (!(d.providers || []).length) {
      out += '<p class="bk-bkb-n">' + (d.providersTried
        ? L('لا يوجد متخصصون متاحون الآن', 'No coaches available right now')
        : L('القايمة بتظهر جوه التطبيق', 'The list shows inside the app')) + '</p>';
    } else {
      out += '<select class="bk-in" data-bkf="providerEmail">' +
        '<option value="">' + L('اختر المتخصص', 'Pick a coach') + '</option>';
      d.providers.forEach(function (p) {
        var sel = String(p.email).toLowerCase() === String(d.providerEmail).toLowerCase();
        out += '<option value="' + esc(p.email) + '"' + (sel ? ' selected' : '') + '>' +
          esc(p.name || p.email) + '</option>';
      });
      out += '</select>';
    }
    out += '</div>';
    if (chosen) {
      out += '<div class="bk-bkb-m"><span class="bk-bkb-w">' +
        personAvatar(chosen.name || d.providerName, d.providerEmail, chosen.photo || d.providerPhoto) +
        '<b>' + esc(chosen.name || d.providerName || d.providerEmail) + '</b></span></div>';
      if (chosen.specialty) out += '<p class="bk-bkb-n">' + esc(chosen.specialty) + '</p>';
    }
    out += '<label class="bk-f"><span>' + L('اليوم الذي يناسبك', 'A day that suits you') + '</span>' +
      '<input class="bk-in" type="text" data-bkf="date" data-dt="1" value="' +
        esc(d.date ? dateFieldText(d.date) : '') + '" placeholder="' + L('مثال: 12 ديسمبر', 'e.g. 12 December') + '"></label>';
    out += '<label class="bk-f"><span>' + L('هل هناك شيء تودّ قوله قبل الموعد؟', 'Anything to say before the visit?') + '</span>' +
      '<input class="bk-in" type="text" data-bkf="note" value="' + esc(d.note) + '"></label>';
    out += '<div class="bk-cd-cta"><button type="button" class="v6-btn block" data-bk="consultsend">' +
      (d.sending ? L('جارٍ الإرسال...', 'Sending...') : L('أرسل طلب الاستشارة', 'Send the request')) + '</button></div>';
    return out;
  }
  function screenClassDetail() {
    var d = BK.classDetail;
    if (!d.open) d.open = {};
    if (!d.board) d.board = 'today';
    var list = (d.offerings || []).filter(function (o) {
      return o && o.status !== 'cancelled' && hasOfferingData(o);
    });
    var o = list[0] || null;
    var v = (o && o.venue) || {};
    var sub = (d.sportLabel && d.sportLabel !== d.name) ? d.sportLabel : '';

    var out = '';
    if (d.loading) return cdTop(d) + skeletons(2);
    if (d.error) return cdTop(d) + errCard(d.error);

    out += cdHero(d, o, sub);
    if (d.flash) out += flash(d.flash, d.flashErr);

    var meta = [];
    var t0 = (d.trainers || [])[0];
    if (t0 && (t0.name || t0.email)) {
      meta.push('<span class="bk-cd-coach">' + personAvatar(t0.name, t0.email, t0.photo) +
        '<b>' + esc(t0.name || t0.email) + '</b></span>');
    }
    var place = v.name || ((d.gyms || [])[0] || {}).name || '';
    if (place) meta.push(esc(place));
    if (typeof v.lat === 'number' && typeof v.lng === 'number') {
      var g = geoCache();
      if (g) meta.push(esc(kmText(havKm(g.lat, g.lng, v.lat, v.lng))));
    }
    /* الوقت بس في سطر الميتا — المدة مكانها شريط الأرقام تحت، ومفيش تكرار */
    var when = o ? timeHtml(o.from) : (d.time ? timeHtml(d.time) : '');
    if (when) meta.push(when);

    if (meta.length) {
      out += '<p class="bk-cd-meta">' + meta.join('<bdi class="bk-sep">·</bdi>') + '</p>';
    }

    out += cdSeats(o);
    if (o) out += priceLine(o);
    out += '<div class="bk-cd-cta">' + cdPrimary(d, o) + '</div>';
    out += cdStats(d, o);
    if (o) out += schedLine(o);

    /* سطر لكل قسم — بلا كروت ولا إطارات */
    if ((d.trainers || []).length) {
      out += cdRow(d, 'trainers', '', L('المدربون', 'Trainers'),
        esc(d.trainers.map(function (t) { return t.name || t.email || ''; }).filter(Boolean).join('، ')),
        cdTrainersBody(d), false);
    }
    var extra = list.slice(1);
    if (extra.length) {
      out += cdRow(d, 'when', '', L('مواعيد تانية', 'Other times'),
        esc(L(arCount(extra.length, 'موعد إضافي', 'موعدان إضافيان', 'مواعيد إضافية', 'موعد إضافي'),
          extra.length + ' more times')),
        extra.map(cardOffering).join(''), true);
    }
    if ((d.gyms || []).length) {
      out += cdRow(d, 'gyms', '', L('الصالات', 'Gyms'),
        esc(d.gyms.map(function (g) { return g.name || ''; }).filter(Boolean).join('، ')),
        cardGyms(), true);
    }
    if (d.members.length) {
      out += cdRow(d, 'board', '', L('الترتيب', 'Standings'),
        esc(d.board === 'week' ? L('الأسبوع', 'This week') : L('اليوم', 'Today')),
        '<div class="v6-seg bk-cd-seg">' +
          '<button type="button" data-bk="cdboard" data-v="today" class="' + (d.board === 'week' ? '' : 'on') + '">' + L('اليوم', 'Today') + '</button>' +
          '<button type="button" data-bk="cdboard" data-v="week" class="' + (d.board === 'week' ? 'on' : '') + '">' + L('الأسبوع', 'This week') + '</button>' +
        '</div><div class="v6-list">' + boardRows(d.board) + '</div>', false);
    }
    out += cdRow(d, 'ex', '', L('التمارين', 'Exercises'),
      esc(arCount(d.exercises.length, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرينًا')), cdExBody(d), false);
    if (d.canEdit) {
      out += cdRow(d, 'members', '', L('الأعضاء', 'Members'),
        esc(nMembers(d.members.length)), cdMembersBody(d), false);
    }
    if (d.menu) out += cdMenu();
    return out;
  }

  /* ============================================================
     شاشة 3ب — تفاصيل الحجز
     بيانات الحجز: {sessionType, date, note, status, providerEmail, clientEmail}
     (مفيش حقل وقت في نموذج الحجز في app.js — الوقت بيظهر بس لو موجود)
     مكان العمل من مستند المتخصص: workPlace / workType / governorate /
     workMapUrl / workLat / workLng / availDays / availFrom / availTo
     ============================================================ */
  function kvRow(icon, label, value) {
    if (!value) return '';
    return kvRowHtml(icon, label, esc(value));
  }
  /* نسخة بتاخد HTML جاهز — للحقول اللي محتاجة عزل اتجاه (الأوقات) */
  function kvRowHtml(icon, label, html) {
    if (!html) return '';
    return '<div class="v6-row bk-kv"><span class="bk-kvi">' + ico(icon) + '</span>' +
      '<span class="v6-rt"><b>' + html + '</b>' +
      (label ? '<small>' + esc(label) + '</small>' : '') + '</span></div>';
  }
  function openBooking(id) {
    var it = null;
    (BK.bookings.items || []).forEach(function (b) { if (b.id === id) it = b; });
    if (!it) return;
    var prev = (BK.bookingDetail && BK.bookingDetail.id === id) ? BK.bookingDetail : null;
    BK.bookingDetail = {
      id: id, item: it, place: prev ? prev.place : null, offerings: prev ? (prev.offerings || []) : [],
      loading: !(prev && prev.place), error: '', flash: '', flashErr: false
    };
    BK.screen = 'bookingdetail';
    repaint();
    var B = bridge();
    if (B && B.loadOfferings) {
      B.loadOfferings({ providerEmail: it.providerEmail || '', type: it.sessionType || '' }).then(function (list) {
        if (BK.bookingDetail.id !== id) return;
        BK.bookingDetail.offerings = list || [];
        repaint();
      }).catch(function () { });
    }
    if (B && B.providerPlace) {
      B.providerPlace(it.providerEmail || '').then(function (pl) {
        if (BK.bookingDetail.id !== id) return;
        BK.bookingDetail.place = pl || null;
        BK.bookingDetail.loading = false;
        repaint();
      }).catch(function () {
        if (BK.bookingDetail.id !== id) return;
        BK.bookingDetail.loading = false;
        repaint();
      });
    } else {
      BK.bookingDetail.loading = false;
    }
  }
  function screenBookingDetail() {
    var d = BK.bookingDetail;
    var it = d.item || {};
    var pl = d.place || {};
    var st = it.status || 'requested';
    var out = head({
      sub: esc(sessionLabel(it.sessionType)),
      title: L('تفاصيل الحجز', 'Booking details'),
      pill: statusLabel(st),
      back: 'bookings'
    });
    if (d.flash) out += flash(d.flash, d.flashErr);
    if (d.loading) return out + skeletons(2);

    /* مفيش صورة نوع جلسة على السيرفر — مفيش غلاف، ومفيش طلب 404 */

    var when = kvRow('calendar', L('التاريخ', 'Date'), it.date ? dateText(it.date) : '');
    if (it.time) when += kvRow('clock', L('الوقت', 'Time'), it.time);
    out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('الموعد', 'Appointment') + '</b>' +
      '</div>' +
      '<div class="v6-list">' + when + '</div>' +
      (it.note ? '<p class="bk-note">' + esc(it.note) + '</p>' : '') +
      (BK.role === 'client'
        ? '<div class="bk-meta">' + personAvatar(it.providerName, it.providerEmail, pl.photo, 'sm') +
          '<span>' + L('مع ', 'with ') + '<b>' + esc(it.providerName || pl.name || it.providerEmail || '') + '</b></span></div>'
        : '') +
      (BK.role !== 'client' ? statusPicker(it) : '') + '</section>';

    var where = [pl.place, govText(pl.gov)].filter(Boolean).join(' · ');
    var kind = workTypeText(pl.type);
    var geo = geoCache();
    var km = (geo && typeof pl.lat === 'number' && typeof pl.lng === 'number')
      ? havKm(geo.lat, geo.lng, pl.lat, pl.lng) : null;
    var mapHref = pl.mapUrl || ((typeof pl.lat === 'number' && typeof pl.lng === 'number')
      ? 'https://www.google.com/maps/search/?api=1&query=' + pl.lat + ',' + pl.lng : '');
    if (where || kind || mapHref) {
      out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('المكان', 'Place') + '</b>' +
        (kind ? '<span class="v6-tag">' + esc(kind) + '</span>' : '') + '</div>' +
        '<div class="v6-list">' +
          kvRow('pin', L('المكان', 'Place'), pl.place || '') +
          kvRow('pin', L('المحافظة', 'Governorate'), govText(pl.gov) || '') +
          (km != null ? kvRow('trend', L('المسافة', 'Distance'), kmText(km)) : '') +
        '</div>' +
        (mapHref ? '<a class="v6-btn sm block" style="margin-top:10px" href="' + esc(mapHref) +
          '" target="_blank" rel="noopener">' + ico('chevR') + L('افتح الخريطة', 'Open the map') + '</a>' : '') +
        '</section>';
    } else {
      out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('المكان', 'Place') + '</b></div>' +
        '<p class="v6-hint" style="text-align:start;margin:0">' +
        L('المتخصص لم يضف مكان عمله بعد، فمفيش مكان يظهر هنا.',
          'The specialist has not added their workplace yet, so there is no place to show here.') +
        '</p></section>';
    }

    out += (d.offerings || []).map(cardOffering).join('');

    var days = Array.isArray(pl.days) ? pl.days : [];
    var hours = (pl.from && pl.to) ? (pl.from + ' — ' + pl.to) : '';
    if (days.length || hours) {
      out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('مواعيد المتخصص', "The specialist's hours") + '</b></div>' +
        (days.length ? '<div class="bk-slots">' + days.map(function (i) {
          var wd = WEEK_DAYS[i] || [];
          return '<span class="bk-slot">' + esc(L(wd[0] || '', wd[1] || '')) + '</span>';
        }).join('') + '</div>' : '') +
        (hours ? '<p class="v6-hint" style="text-align:start;margin:10px 0 0">' + esc(hours) + '</p>' : '') +
        '</section>';
    }
    return out;
  }

  /* ============================================================
     شاشة 3ج — نموذج العرض (من ناحية المدرب/الصالة)
     كل الحقول اللي العميل هيشوفها، وكلها اختيارية:
     اللي يتكتب بيظهر، واللي يتسيب فاضي مش بيظهر للعميل.
     ============================================================ */
  function options(map, cur) {
    return Object.keys(map).map(function (k) {
      var v = map[k];
      return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + esc(L(v[0], v[1])) + '</option>';
    }).join('');
  }
  /* الأرقام في الشاشة عربية-هندية (12) زي باقي التطبيق. حقل الرقم بيبقى نص
     بـ inputmode رقمي، وبناخد من المزوّد أي شكل (12 أو 12) وبنخزّن لاتيني. */
  var AR_DIGITS = '0123456789';
  function arNum(v) {
    return String(v == null ? '' : v);
  }
  function latNum(v) {
    return String(v == null ? '' : v)
      .replace(/[^0-9.]/g, '');
  }
  function offerField(name, label, value, ph, type, extra) {
    var num = type === 'number';
    var ex = String(extra || '').replace(/inputmode="[^"]*"/g, '');
    var tm = type === 'time', dt = type === 'date';
    return '<label class="bk-field"><span>' + esc(label) + '</span>' +
      '<input class="bk-in" type="' + (num || tm || dt ? 'text' : (type || 'text')) + '"' +
      (num ? ' inputmode="numeric" data-num="1"' : '') +
      (tm ? ' inputmode="numeric" data-tm="1"' : '') +
      (dt ? ' inputmode="numeric" data-dt="1"' : '') +
      (name === 'cover' ? ' dir="ltr" style="text-align:left"' : '') +
      ' data-bkf="' + name + '"' + ex +
      ' value="' + esc(num ? arNum(value) : (tm ? timeText(value) : (dt ? dateFieldText(value) : (value == null ? '' : value)))) + '"' +
      ' placeholder="' + esc(ph || '') + '"></label>';
  }
  function openOfferForm(prefill) {
    var f = merge(merge({}, BK.offerForm), prefill || {});
    f.dates = (f.dates || []).slice();
    f.days = (f.days || []).slice();
    f.flash = ''; f.flashErr = false; f.saving = false;
    BK.offerForm = f;
    BK.screen = 'offerform';
    repaint();
  }
  function offerPayload() {
    var f = BK.offerForm;
    var v = f.venue || {};
    var pr = f.price || {};
    return {
      kind: f.kind || 'class',
      title: String(f.title || '').trim(),
      classId: f.classId || '',
      providerEmail: lower(f.providerEmail || ''),
      providerName: f.providerName || '',
      trainerEmail: lower(f.trainerEmail || f.providerEmail || ''),
      trainerName: String(f.trainerName || '').trim(),
      type: f.type || '', sport: f.sport || '', level: f.level || 'all',
      venue: {
        name: String(v.name || '').trim(), address: String(v.address || '').trim(), gov: v.gov || '',
        lat: typeof v.lat === 'number' ? v.lat : null,
        lng: typeof v.lng === 'number' ? v.lng : null
      },
      days: (f.days || []).slice().sort(function (a, b) { return a - b; }),
      dates: (f.dates || []).slice().sort(),
      from: f.from || '',
      durationMin: Number(f.durationMin) || 0,
      capacity: Number(f.capacity) || null,
      price: {
        amount: Number(pr.amount) || null, currency: pr.currency || 'EGP',
        per: pr.per || 'session', sessions: Number(pr.sessions) || null
      },
      cancelPolicy: String(f.cancelPolicy || '').trim(),
      cover: String(f.cover || '').trim(),
      status: f.status || 'live'
    };
  }
  function openOfferForClass() {
    var d = BK.classDetail;
    var off = (d.offerings || [])[0] || null;
    var tr = (d.trainers || [])[0] || {};
    var pre = {
      id: off ? off.id : '',
      back: 'classdetail',
      classId: d.id,
      kind: 'class',
      sport: d.sportId || '',
      providerEmail: tr.email || '',
      providerName: tr.name || '',
      trainerEmail: tr.email || '',
      trainerName: tr.name || ''
    };
    if (off) {
      Object.keys(off).forEach(function (k) {
        if (k === 'id') return;
        pre[k] = off[k];
      });
      pre.price = merge(merge({}, BK.offerForm.price), off.price || {});
      pre.venue = merge(merge({}, BK.offerForm.venue), off.venue || {});
    } else if (tr.place) {
      pre.venue = { name: tr.place, address: '', gov: tr.gov || '', lat: tr.lat, lng: tr.lng };
      pre.days = tr.days || [];
      pre.from = tr.from || '';
    }
    if (!pre.title) pre.title = d.name || '';
    if (!pre.capacity && d.capacityDefault) pre.capacity = d.capacityDefault;
    openOfferForm(pre);
  }

  function saveOffer() {
    var f = BK.offerForm;
    if (f.saving) return;
    f.saving = true; f.flash = L('بنحفظ...', 'Saving...'); f.flashErr = false;
    repaint();
    var B = bridge();
    var body = offerPayload();
    var p = (B && B.saveOffering) ? B.saveOffering(f.id || '', body) : Promise.reject(new Error('no bridge'));
    Promise.resolve(p).then(function (res) {
      f.saving = false;
      var id = (res && res.id) || f.id;
      var prev = null;
      ((BK.classDetail && BK.classDetail.offerings) || []).forEach(function (x) { if (x.id === id) prev = x; });
      var rec = Object.assign({ id: id }, body);
      /* العدادات بتيجي من السيرفر — الفورم مش بيكتبها، والملغي بيفضل ملغي */
      if (prev) {
        rec.booked = Number(prev.booked) || 0;
        rec.waitlist = Number(prev.waitlist) || 0;
        if (prev.status === 'cancelled') rec.status = 'cancelled';
      }
      BK.offerings = (BK.offerings || []).filter(function (o) { return o.id !== id; }).concat([rec]);
      if (BK.classDetail && BK.classDetail.id) {
        BK.classDetail.offerings = (BK.classDetail.offerings || []).filter(function (o) { return o.id !== id; }).concat([rec]);
      }
      var B2 = bridge();
      if (B2 && B2.saveClassDefault && body.kind === 'class' && body.classId && body.capacity) {
        try { B2.saveClassDefault(body.classId, body.capacity); } catch (e2) { }
      }
      BK.screen = f.back || 'classdetail';
      if (BK.classDetail) { BK.classDetail.flash = L('اتحفظ العرض', 'Offering saved'); BK.classDetail.flashErr = false; }
      repaint();
    }).catch(function (e) {
      f.saving = false;
      var msg = String((e && e.message) || '');
      if (msg.indexOf('CAPACITY_BELOW_BOOKED') !== -1) {
        var bk = Number((e && e.booked) || f.booked) || 0;
        f.flash = L('المحجوز ' + bk + ' — لا يمكن أن يقل عدد الأماكن عن المحجوز، ولا يُلغى حجز أي مشترك.',
          bk + ' places are booked — capacity cannot go below ' + bk + '.');
      } else f.flash = failText(e);
      f.flashErr = true;
      repaint();
    });
  }
  function screenOfferForm() {
    var f = BK.offerForm;
    var v = f.venue || {};
    var pr = f.price || {};
    var out = head({
      sub: L('الوقت والمكان والسعر — بيظهر للعميل أول ما تحفظ', 'Time, place and price — live for clients once you save'),
      title: f.id ? L('تعديل العرض', 'Edit offering') : L('عرض جديد', 'New offering'),
      pill: kindText(f.kind),
      back: f.back || 'classdetail'
    });
    if (f.flash) out += flash(f.flash, f.flashErr);

    out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('الأساسيات', 'Basics') + '</b></div>' +
      '<div class="bk-fields">' +
        '<label class="bk-field"><span>' + L('النوع', 'Kind') + '</span>' +
          '<select class="bk-in" data-bkf="kind">' + options(KINDS, f.kind) + '</select></label>' +
        offerField('title', L('الاسم', 'Name'), f.title, L('مثال: سايكلينج صباحًا', 'e.g. Morning cycling')) +
        '<label class="bk-field"><span>' + L('المستوى', 'Level') + '</span>' +
          '<select class="bk-in" data-bkf="level">' + options(LEVELS, f.level) + '</select></label>' +
        offerField('trainerName', L('المدرب', 'Trainer'), f.trainerName, '') +
      '</div></section>';

    out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('المكان', 'Venue') + '</b>' +
        (typeof v.lat === 'number' ? '<span class="v6-tag">' + L('الموقع متسجل', 'Location set') + '</span>' : '') + '</div>' +
      '<div class="bk-fields">' +
        offerField('venue.name', L('اسم المكان', 'Venue name'), v.name, L('جيم، نادي، عيادة…', 'Gym, club, clinic…')) +
        offerField('venue.address', L('العنوان', 'Address'), v.address, '') +
        '<label class="bk-field"><span>' + L('المحافظة', 'Governorate') + '</span>' +
          '<select class="bk-in" data-bkf="venue.gov"><option value="">' + L('— اختر —', '— Choose —') + '</option>' +
          Object.keys(GOVS).map(function (k) {
            return '<option value="' + k + '"' + (k === v.gov ? ' selected' : '') + '>' + esc(L(GOVS[k][0], GOVS[k][1])) + '</option>';
          }).join('') + '</select></label>' +
      '</div>' +
      '<button type="button" class="v6-btn sm" data-bk="offgeo">' + ico('pin') +
        L('استخدم موقعي الحالي', 'Use my current location') + '</button>' +
      (typeof v.lat === 'number' ? '<p class="v6-hint" style="text-align:start;margin:8px 0 0">' +
        esc(v.lat.toFixed(4) + ' , ' + v.lng.toFixed(4)) + '</p>' : '') + '</section>';

    out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('المواعيد', 'Times') + '</b></div>' +
      '<p class="v6-hint" style="text-align:start;margin:0 0 8px">' + L('أيام متكررة كل أسبوع', 'Repeating days every week') + '</p>' +
      '<div class="bk-slots bk-days">' + WEEK_DAYS.map(function (wd, i) {
        var on = (f.days || []).indexOf(i) !== -1;
        return '<button type="button" class="bk-slot' + (on ? ' on' : '') + '" data-bk="offday" data-i="' + i + '">' +
          esc(L(wd[0], wd[1])) + '</button>';
      }).join('') + '</div>' +
      '<div class="bk-fields" style="margin-top:12px">' +
        offerField('from', L('وقت البداية', 'Start time'), f.from, L('6:00 م', '6:00 PM'), 'time') +
        offerField('durationMin', L('المدة بالدقايق', 'Length (minutes)'), f.durationMin, '60', 'number', ' inputmode="numeric"') +
      '</div>' +
      '<p class="v6-hint" style="text-align:start;margin:12px 0 8px">' + L('تواريخ محددة', 'Specific dates') + '</p>' +
      '<div class="bk-row-in">' +
        offerField('dateDraft', L('التاريخ', 'Date'), f.dateDraft, L('9 ديسمبر 2026', '9 December 2026'), 'date') +
        '<button type="button" class="v6-btn sm" data-bk="offdateadd">' + ico('plus') + L('أضف', 'Add') + '</button>' +
      '</div>' +
      ((f.dates || []).length ? '<div class="bk-slots">' + f.dates.map(function (d, i) {
        return '<button type="button" class="bk-slot on" data-bk="offdatedel" data-i="' + i + '">' +
          esc(dateText(d)) + ' ✕</button>';
      }).join('') + '</div>' : '') + '</section>';

    out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('السعر والأماكن', 'Price and places') + '</b></div>' +
      '<div class="bk-fields">' +
        offerField('price.amount', L('السعر', 'Price'), pr.amount, '', 'number', ' inputmode="decimal"') +
        '<label class="bk-field"><span>' + L('السعر عن', 'Price per') + '</span>' +
          '<select class="bk-in" data-bkf="price.per">' +
            '<option value="session"' + (pr.per !== 'package' ? ' selected' : '') + '>' + L('جلسة', 'Session') + '</option>' +
            '<option value="package"' + (pr.per === 'package' ? ' selected' : '') + '>' + L('باقة', 'Package') + '</option>' +
          '</select></label>' +
        (pr.per === 'package' ? offerField('price.sessions', L('عدد الجلسات في الباقة', 'Sessions in the package'), pr.sessions, '8', 'number', ' inputmode="numeric"') : '') +
        offerField('capacity', L('عدد الأماكن', 'Places'), f.capacity, '18', 'number', ' inputmode="numeric" min="0"') +
      '</div>' + capHint(f) + '</section>';

    out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('سياسة الإلغاء', 'Cancellation') + '</b></div>' +
      '<label class="bk-field"><span>' + L('اكتب سياستك', 'Your policy') + '</span>' +
      '<textarea class="bk-in" rows="2" data-bkf="cancelPolicy" placeholder="' +
      esc(L('مثال: الإلغاء قبل 24 ساعة مجانًا', 'e.g. Free cancellation up to 24 hours before')) + '">' +
      esc(f.cancelPolicy || '') + '</textarea></label></section>';

    out += '<section class="v6-card"><div class="v6-card-h"><b>' + L('صورة الغلاف', 'Cover image') + '</b></div>' +
      offerField('cover', L('رابط الصورة', 'Image link'), f.cover, 'https://…') +
      (f.cover ? '<div class="bk-off-cover" style="margin-top:10px"><img src="' + esc(f.cover) + '" alt="" onerror="this.parentNode.remove()"></div>' : '') +
      '</section>';

    out += '<button type="button" class="v6-btn block" data-bk="offsave">' + ico('check') +
      L('حفظ العرض', 'Save the offering') + '</button>';
    return out;
  }

  /* ============================================================
     شاشة 4 — الإشعارات
     ============================================================ */
  var PUSH_TEXT = {
    hint: function () { return L('لتصلك حتى عندما يكون البرنامج مغلقًا.', 'So they reach you even when the app is closed.'); },
    on: function () { return L('الإشعارات مفعّلة على هذا الجهاز', 'Notifications are on for this device'); },
    denied: function () {
      return L('الإشعارات محظورة في المتصفح. فعّلها من إعدادات الموقع (علامة القفل بجانب العنوان)، ثم ارجع واضغط مجددًا.',
        'Notifications are blocked in the browser. Allow them from the site settings (the lock next to the address), then come back and tap again.');
    },
    ios: function () {
      return L('على الآيفون: اضغط زر المشاركة أسفل الشاشة، واختر «إضافة إلى الشاشة الرئيسية»، ثم افتح ADAM من الأيقونة الجديدة وفعّل الإشعارات هناك.',
        'On iPhone: tap Share at the bottom, choose "Add to Home Screen", then open ADAM from the new icon and enable notifications there.');
    },
    unsupported: function () { return L('هذا المتصفح لا يدعم الإشعارات، استخدم Chrome', 'This browser does not support notifications. Try Chrome.'); }
  };
  function pushCard() {
    var st = BK.notif.push;
    if (!st || !PUSH_TEXT[st]) return '';
    return '<div class="bk-push">' +
      '<p class="bk-push-t">' + PUSH_TEXT[st]() + '</p>' +
      (st === 'hint' ? '<button type="button" class="bk-push-b" data-bk="push">' +
        L('فعّل الإشعارات', 'Enable notifications') + '</button>' : '') +
      '</div>';
  }
  function notifRow(it) {
    var txt = notifText(it);
    var ago = agoText(it.createdAt);
    return '<button type="button" class="bk-nfrow' + (it.read ? '' : ' unread') + '" data-bk="open" data-id="' + esc(it.id) + '">' +
      '<span class="bk-nf-b"><b><i class="bk-unread' + (it.read ? ' off' : '') + '" aria-hidden="true"></i>' + esc(txt.t) + '</b>' +
        (txt.b ? '<small>' + esc(txt.b) + '</small>' : '') +
        (ago ? '<em>' + ago + '</em>' : '') + '</span>' +
      '</button>';
  }
  function screenNotif() {
    var n = BK.notif;
    var unread = n.items.filter(function (x) { return !x.read; }).length;
    var out = head({
      sub: L('كل ما يخص برنامجك وفريقك', 'Everything about your plan and your team'),
      title: L('الإشعارات', 'Notifications'),
      pill: unread ? nUnread(unread) : '',
      back: 'home'
    });
    if (n.loading) return out + pushCard() + skeletons(3);
    if (n.error) return out + pushCard() + errCard(n.error);
    out += pushCard();
    if (!n.items.length) {
      return out + emptyCard({
        icon: 'bell',
        title: L('لا توجد إشعارات بعد', 'No notifications yet'),
        hint: L('ستظهر هنا رسائل فريقك وتعديلات برنامجك.', 'Your team messages and plan updates show up here.')
      });
    }
    if (unread) {
      out += '<button type="button" class="bk-markall" data-bk="markall">' + ico('checks') +
        L('تحديد الكل كمقروء', 'Mark all as read') + '</button>';
    }
    out += n.items.slice(0, 80).map(notifRow).join('');
    return out;
  }

  /* ---------------- الرسم ---------------- */
  function renderScreen(name, ctx) {
    if (ctx && ctx.data) applyData(ctx.data);
    if (name) BK.screen = name;
    var s = BK.screen;
    if (s === 'classes') return screenClasses();
    if (s === 'classdetail') return screenClassDetail();
    if (s === 'bookingdetail') return screenBookingDetail();
    if (s === 'offerform') return screenOfferForm();
    if (s === 'notif') return screenNotif();
    if (s === 'consult') return screenConsult();
    return screenBookings();
  }
  /* ---------------- الوصول للشاشة الحيّة ---------------- */
  function hostEl() {
    if (BK.host && document.body && document.body.contains(BK.host)) return BK.host;
    var el = document.querySelector('.v6-app');
    if (el) BK.host = el;
    return el;
  }
  function repaint() {
    var el = hostEl();
    if (!el) return;
    var body = el.querySelector('.v6-body');
    if (!body) return;
    var keep = body.scrollTop;
    body.innerHTML = renderScreen(BK.screen, null);
    body.scrollTop = keep;
  }
  /* الجسر بيشتغل بس لما يكون فيه Firebase initialized فعلًا (يعني جوه التطبيق).
     صفحة المعاينة بتشتغل من غير Firebase، فالشاشات بتعدّل حالتها محليًا. */
  function bridge() {
    var B = window.AdamV6BookData;
    return (B && B.available) ? B : null;
  }
  function hook(name) {
    var h = window.ADAMV6_BOOK_HOOKS || {};
    return typeof h[name] === 'function' ? h[name] : null;
  }
  /* وجهة كل إشعار — نفس منطق goToNotifTarget في app.js، بالاسم اللي في __adamNav.go */
  var NAV_TARGET = {
    chat: 'chat', chat_dm: 'chat', teamchat: 'teamchat', team: 'team', squad: 'team', hub: 'team', friends: 'team',
    injury: 'injury', consult: 'consult', complaints: 'complaints', complaints_admin: 'complaints',
    progress: 'progress', inbody: 'progress', tests: 'progress', activity: 'activity',
    bookings: 'bookings', calc: 'calc', medlib: 'medlib', mylib: 'mylib', subscription: 'subscription',
    rewards: 'subscription', rewards_admin: 'subscription', store: 'store', rehab: 'rehab', physio: 'physio',
    training: 'classes', nutrition: 'classes', profile: 'profile', notif: 'notif',
    booking_new: 'bookings', booking_cancelled: 'bookings', class_new: 'classes', class: 'classes',
    team_joined: 'team', injury_status: 'injury', complaint_reply: 'complaints',
    chat_client: 'chat', chat_team: 'chat', squad_note: 'team', workout: 'progress', plan: 'progress'
  };
  /* تنقّل حقيقي: شاشاتي أولًا، وبعدها hook التطبيق، وبعدها جسر __adamNav، وبعدها سجل v6 */
  function navTo(dest, item) {
    if (!dest) return false;
    if (dest === 'bookings' || dest === 'classes' || dest === 'classdetail' || dest === 'notif') {
      if (dest === 'classes') BK.role === 'client' ? (BK.screen = 'classes') : (BK.screen = 'classes');
      BK.screen = dest; repaint(); return true;
    }
    var h = hook('go');
    if (h) { h(dest, item || null); return true; }
    var old = (window.__adamNav && window.__adamNav.go) || {};
    if (typeof old[dest] === 'function') { old[dest](); return true; }
    var reg = window.ADAMV6_SCREENS || {};
    if (reg[dest] && typeof window.ADAMV6_GO === 'function') { window.ADAMV6_GO(dest, item || {}); return true; }
    return false;
  }
  function failText(e) {
    return (e && (e.message || e.code)) || L('حدثت مشكلة، حاول مرة أخرى.', 'Something went wrong. Try again.');
  }

  /* إضافة تمرين جاي من المكتبة (v6 أو القديمة) للكلاس الحالي */
  function addExerciseToClass(ex) {
    if (!ex) return;
    var list = BK.classDetail.exercises || (BK.classDetail.exercises = []);
    var copy = { name: ex.name || ex.ar || ex.title || '' };
    if (ex.id) copy.id = ex.id;
    list.push(copy);
    BK.classDetail.flash = L('أُضيف التمرين إلى الكلاس', 'Exercise added to the class');
    BK.classDetail.flashErr = false;
    repaint();
    saveClassPatch().catch(function (e) {
      BK.classDetail.flash = failText(e); BK.classDetail.flashErr = true; repaint();
    });
  }

  /* ---------------- الأفعال ---------------- */
  function setBookingStatus(id, st) {
    var it = null;
    BK.bookings.items.forEach(function (x) { if (x.id === id) it = x; });
    if (!it) return;
    var prev = it.status || 'requested';
    if (prev === st) return;
    it.status = st;
    BK.bookings.flash = L('حُدّثت الحالة', 'Status updated');
    BK.bookings.flashErr = false;
    repaint();
    var h = hook('setBookingStatus');
    var B = bridge();
    var p = null;
    if (h) { p = h(id, st, it); }
    else if (B && B.setBookingStatus) { p = B.setBookingStatus(id, st, it); }
    if (p && p.catch) {
      p.catch(function (e) {
        it.status = prev;
        BK.bookings.flash = failText(e);
        BK.bookings.flashErr = true;
        repaint();
      });
    }
  }

  function addClass() {
    var d = BK.classes.draft || {};
    var name = String(d.name || '').trim();
    if (!name) {
      BK.classes.flash = L('اكتب اسم الكلاس', 'Enter a class name');
      BK.classes.flashErr = true;
      repaint();
      return;
    }
    var payload = { name: name, sport: d.sport || '', time: String(d.time || '').trim() };
    var B = bridge(), h = hook('addClass');
    BK.classes.flash = L('جارٍ الحفظ...', 'Saving...');
    BK.classes.flashErr = false;
    repaint();
    var p = h ? h(payload)
      : (B && B.addClass ? B.addClass(payload)
        : Promise.resolve({
          id: 'local_' + Date.now(), name: payload.name, sport: payload.sport, time: payload.time,
          sportLabel: '', members: [], exercises: []
        }));
    Promise.resolve(p).then(function (cls) {
      if (cls && cls.id) BK.classes.items.push(cls);
      BK.classes.draft = { name: '', sport: '', time: '' };
      BK.classes.flash = L('حُفظ الكلاس', 'Class saved');
      BK.classes.flashErr = false;
      repaint();
    }).catch(function (e) {
      BK.classes.flash = failText(e);
      BK.classes.flashErr = true;
      repaint();
    });
  }

  function deleteClass(id) {
    var B = bridge(), h = hook('deleteClass');
    var p = h ? h(id) : (B && B.deleteClass ? B.deleteClass(id) : Promise.resolve(true));
    Promise.resolve(p).then(function () {
      BK.classes.items = BK.classes.items.filter(function (c) { return c.id !== id; });
      BK.classes.confirmId = '';
      BK.classes.flash = L('حُذف الكلاس', 'Class deleted');
      BK.classes.flashErr = false;
      repaint();
    }).catch(function (e) {
      BK.classes.flash = failText(e);
      BK.classes.flashErr = true;
      repaint();
    });
  }

  function openClass(id) {
    var cls = null;
    (BK.classes.items || []).forEach(function (c) { if (c.id === id) cls = c; });
    var map = BK.classDetail.map || {};
    var preset = map[id] || ((BK.classDetail && BK.classDetail.id === id) ? BK.classDetail : null);
    BK.classDetail = {
      map: map,
      id: id,
      name: cls ? (cls.name || '') : (preset ? preset.name : ''),
      sportId: cls ? (cls.sport || '') : (preset ? preset.sportId : ''),
      sportLabel: cls ? (cls.sportLabel || cls.sport || '') : (preset ? preset.sportLabel : ''),
      time: cls ? (cls.time || '') : (preset ? preset.time : ''),
      canEdit: preset ? preset.canEdit !== false : BK.classes.canAdd !== false,
      live: preset ? preset.live !== false : true,
      trainers: preset ? (preset.trainers || []) : [],
      gyms: preset ? (preset.gyms || []) : [],
      canLocate: preset ? !!preset.canLocate : false,
      members: preset ? (preset.members || []) : [],
      today: preset ? (preset.today || []) : [],
      week: preset ? (preset.week || []) : [],
      exercises: preset ? (preset.exercises || []) : ((cls && cls.exercises) || []),
      picker: preset ? (preset.picker || []) : [],
      open: {}, board: 'today', menu: false,
      loading: true, error: '', flash: '', flashErr: false
    };
    BK.screen = 'classdetail';
    repaint();
    var B = bridge(), h = hook('loadClass');
    var p = h ? h(id) : (B && B.loadClass ? B.loadClass(id) : Promise.resolve(preset ? { loading: false } : null));
    Promise.resolve(p).then(function (d) {
      if (d) merge(BK.classDetail, d);
      BK.classDetail.loading = false;
      repaint();
      if (BK.classDetail.live && B && B.watchClass) B.watchClass(id);
    }).catch(function (e) {
      BK.classDetail.loading = false;
      BK.classDetail.error = failText(e);
      repaint();
    });
  }

  function refreshClass() {
    var id = BK.classDetail.id;
    if (!id) return;
    var B = bridge(), h = hook('loadClass');
    var p = h ? h(id) : (B && B.loadClass ? B.loadClass(id) : null);
    if (!p) return;
    Promise.resolve(p).then(function (d) {
      if (d) merge(BK.classDetail, d);
      BK.classDetail.flash = L('حُدّثت البيانات', 'Refreshed');
      BK.classDetail.flashErr = false;
      repaint();
    }).catch(function (e) {
      BK.classDetail.flash = failText(e);
      BK.classDetail.flashErr = true;
      repaint();
    });
  }

  function saveClassPatch(patch) {
    var d = BK.classDetail;
    var body = { name: d.name, sport: d.sportId || '', time: d.time || '', members: (d.members || []).map(function (m) { return m.email; }), exercises: d.exercises || [] };
    merge(body, patch || {});
    var B = bridge(), h = hook('saveClass');
    var p = h ? h(d.id, body) : (B && B.saveClass ? B.saveClass(d.id, body) : Promise.resolve(true));
    return Promise.resolve(p);
  }

  function addMember(email) {
    var d = BK.classDetail;
    if (!email) return;
    var dup = (d.members || []).some(function (m) { return m.email === email; });
    if (dup) {
      d.flash = L('هذا العضو موجود بالفعل', 'This member is already in the class');
      d.flashErr = true;
      repaint();
      return;
    }
    var pick = (d.picker || []).filter(function (p) { return p.email === email; })[0] || { email: email, name: email };
    d.members = (d.members || []).concat([{ email: email, name: pick.name, doneToday: false, doneCount: 0 }]);
    d.picker = (d.picker || []).filter(function (p) { return p.email !== email; });
    d.week = weekOf(d.members);
    repaint();
    saveClassPatch().catch(function (e) {
      d.flash = failText(e); d.flashErr = true; repaint();
    });
  }

  function removeMember(email) {
    var d = BK.classDetail;
    var gone = null;
    (d.members || []).forEach(function (m) { if (m.email === email) gone = m; });
    d.members = (d.members || []).filter(function (m) { return m.email !== email; });
    if (gone) d.picker = (d.picker || []).concat([{ email: email, name: gone.name || email }]);
    d.today = d.today.filter(function (m) { return m.email !== email; });
    d.week = weekOf(d.members);
    repaint();
    saveClassPatch().catch(function (e) {
      d.flash = failText(e); d.flashErr = true; repaint();
    });
  }
  /* ترتيب الأسبوع محليًا بعد أي تعديل في الأعضاء (نفس قاعدة الشاشة القديمة) */
  function weekOf(members) {
    return (members || []).map(function (m) {
      return { email: m.email, name: m.name, days: m.days || 0, me: !!m.me };
    }).sort(function (a, b) { return (b.days || 0) - (a.days || 0); });
  }

  function openNotif(id) {
    var it = null;
    BK.notif.items.forEach(function (x) { if (x.id === id) it = x; });
    if (!it) return;
    if (!it.read) {
      it.read = true;
      var B = bridge(), h = hook('markRead');
      var p = h ? h(id, it) : (B && B.markRead ? B.markRead(id) : null);
      if (p && p.catch) p.catch(function () {});
    }
    repaint();
    var hOpen = hook('openNotif');
    if (hOpen) { hOpen(it); return; }
    navTo(NAV_TARGET[it.target] || NAV_TARGET[it.type] || '', it);
  }
  function markAllRead() {
    var ids = BK.notif.items.filter(function (x) { return !x.read; }).map(function (x) { return x.id; });
    if (!ids.length) return;
    BK.notif.items.forEach(function (x) { x.read = true; });
    repaint();
    var B = bridge(), h = hook('markAllRead');
    var p = h ? h(ids) : (B && B.markAllRead ? B.markAllRead(ids) : null);
    if (p && p.catch) p.catch(function () {});
  }

  function reload() {
    var B = bridge(), h = hook('reload');
    var p = h ? h() : (B && B.load ? B.load({ role: BK.role }) : null);
    if (!p) { repaint(); return; }
    if (BK.screen === 'notif') { BK.notif.loading = true; } else if (BK.screen === 'classes') { BK.classes.loading = true; } else { BK.bookings.loading = true; }
    repaint();
    Promise.resolve(p).then(function (d) {
      if (d) applyData(d);
      BK.bookings.loading = false; BK.classes.loading = false; BK.notif.loading = false;
      BK.bookings.error = ''; BK.classes.error = ''; BK.notif.error = '';
      repaint();
    }).catch(function (e) {
      BK.bookings.loading = false; BK.classes.loading = false; BK.notif.loading = false;
      if (BK.screen === 'notif') BK.notif.error = failText(e);
      else if (BK.screen === 'classes') BK.classes.error = failText(e);
      else BK.bookings.error = failText(e);
      repaint();
    });
  }

  function go(target) {
    var h = hook('go');
    if (h) { h(target); return; }
    if (target === 'classes') { BK.screen = 'classes'; repaint(); return; }
    if (target === 'bookings') { BK.screen = 'bookings'; repaint(); return; }
    if (target === 'notif') { BK.screen = 'notif'; repaint(); return; }
    if (target === 'classdetail') { BK.screen = 'classdetail'; repaint(); return; }
    var AV = window.AdamV6;
    if (AV && AV.go) { AV.go('home', 'today'); }
  }

  /* الاشتراك: نفس شاشة اشتراكات العميل في التطبيق (__adamNav.go.subscription) */
  function offeringInContext(id) {
    var d = BK.classDetail;
    var list = (d && d.offerings) || [];
    if (!list.length) return null;
    if (id) { for (var i = 0; i < list.length; i++) { if (list[i].id === id) return list[i]; } }
    return list[0];
  }
  /* بيرجّع true لو فتح شاشة الاشتراك فعلًا، وfalse لو ملقاش لها طريق */
  function openSubs(d, payload) {
    if (hook('subscribe', payload)) return true;
    if (window.__adamNav && window.__adamNav.go && window.__adamNav.go.subscription) {
      window.__adamNav.go.subscription();
      return true;
    }
    var reg = (window.ADAMV6_SCREENS || {}).subscribe;
    if (reg && typeof window.ADAMV6_GO === 'function') { window.ADAMV6_GO('subscribe', payload); return true; }
    d.flash = L('شاشة الاشتراك غير متاحة هنا بعد', 'The subscription screen is not available here yet');
    d.flashErr = true;
    repaint();
    return false;
  }
  /* الحجز بيقفل عند آخر مكان. الحجز نفسه transaction واحدة على السيرفر،
     فلو اتنين دقّوا في نفس اللحظة واحد بس بياخد المكان. */
  function subscribeClass(id) {
    var d = BK.classDetail;
    var payload = { classId: d.id, className: d.name, sport: d.sportId };
    var o = offeringInContext(id);
    if (o && o.id && BK.role === 'client') { reserveThenOpen(o, d, payload); return; }
    openSubs(d, payload);
  }
  function reserveThenOpen(o, d, payload) {
    d.flash = L('جارٍ التحقق من الأماكن...', 'Checking the places...');
    d.flashErr = false;
    repaint();
    var B = bridge();
    var p = (B && B.reservePlace) ? B.reservePlace(o.id) : Promise.resolve({ demo: true, left: leftOf(o) });
    Promise.resolve(p).then(function (r) {
      r = r || {};
      if (r.full) {
        o.booked = Number(o.capacity) || 0;
        d.flash = L('اكتمل الكلاس الآن — يمكنك الانضمام إلى قائمة الانتظار', 'It just filled up — you can join the waitlist');
        d.flashErr = true;
        repaint();
        return;
      }
      if (typeof r.left === 'number') o.booked = Math.max(0, (Number(o.capacity) || 0) - r.left);
      if (r.demo) o.booked = bookedOf(o) + 1;
      var held = L('تم حجز مكانك' + (typeof leftOf(o) === 'number' ? ' — المتبقي ' + leftOf(o) : ''), 'Your place is held');
      d.flash = held;
      d.flashErr = false;
      repaint();
      if (!openSubs(d, payload)) { d.flash = held; d.flashErr = false; repaint(); }
    }).catch(function (e) {
      var msg = String((e && e.message) || '');
      d.flash = (msg.indexOf('CANCELLED') !== -1)
        ? L('هذا الميعاد ملغي', 'This session was cancelled')
        : failText(e);
      d.flashErr = true;
      repaint();
    });
  }
  function joinWaitlistNow(id) {
    var d = BK.classDetail;
    var o = offeringInContext(id);
    if (!o || !o.id) return;
    var B = bridge();
    var p = (B && B.joinWaitlist) ? B.joinWaitlist(o.id) : Promise.resolve({ demo: true, n: 1 });
    d.flash = L('جارٍ إضافتك إلى قائمة الانتظار...', 'Joining the waitlist...');
    d.flashErr = false; repaint();
    Promise.resolve(p).then(function (r) {
      r = r || {};
      if (typeof r.left === 'number' && r.left > 0) {
        d.flash = L('توفّر مكان، يمكنك الحجز الآن', 'A place opened up, book it');
        d.flashErr = false; repaint(); return;
      }
      o.waitlist = Number(r.n) || (Number(o.waitlist) || 0) + 1;
      d.flash = r.already
        ? L('أنت في قائمة الانتظار بالفعل', 'You are already on the waitlist')
        : L('أنت في قائمة الانتظار، وسنبلغك عند توفّر مكان', 'You are on the waitlist. We will tell you when a place opens');
      d.flashErr = false; repaint();
    }).catch(function (e) {
      d.flash = failText(e); d.flashErr = true; repaint();
    });
  }
  function pingWaitlistNow(id) {
    var d = BK.classDetail;
    var o = offeringInContext(id);
    if (!o || !o.id) return;
    var B = bridge();
    var p = (B && B.notifyWaitlist) ? B.notifyWaitlist(o.id) : Promise.resolve({ demo: true, notified: Number(o.waitlist) || 0 });
    d.flash = L('جارٍ إبلاغ قائمة الانتظار...', 'Telling the waitlist...');
    d.flashErr = false; repaint();
    Promise.resolve(p).then(function (r) {
      r = r || {};
      o.waitlistPingedLeft = leftOf(o);
      d.flash = L('تم إبلاغ ' + (Number(r.notified) || 0) + ' في قائمة الانتظار — أول واحد يحجز يأخذ المكان',
        'Told ' + (Number(r.notified) || 0) + ' people waiting — the first to book gets it');
      d.flashErr = false; repaint();
    }).catch(function (e) {
      d.flash = failText(e); d.flashErr = true; repaint();
    });
  }
  function cancelOffNow(id) {
    var d = BK.classDetail;
    var o = offeringInContext(id);
    if (!o || !o.id) return;
    var B = bridge();
    var p = (B && B.cancelOffering) ? B.cancelOffering(o.id) : Promise.resolve({ demo: true, notified: bookedOf(o) });
    d.flash = L('جارٍ إلغاء الميعاد...', 'Cancelling...');
    d.flashErr = false; repaint();
    Promise.resolve(p).then(function (r) {
      r = r || {};
      o.status = 'cancelled';
      d.flash = L('تم إلغاء الميعاد، وأُبلغ ' + (Number(r.notified) || 0) + ' محجوزًا',
        'Cancelled, and ' + (Number(r.notified) || 0) + ' booked clients were told');
      d.flashErr = false; repaint();
    }).catch(function (e) {
      d.flash = failText(e); d.flashErr = true; repaint();
    });
  }
  function locateForGyms() {
    var d = BK.classDetail;
    if (!navigator.geolocation) {
      d.flash = L('المتصفح لا يدعم تحديد الموقع', 'This browser cannot get your location');
      d.flashErr = true; repaint(); return;
    }
    d.flash = L('بنجيب موقعك...', 'Getting your location...');
    d.flashErr = false; repaint();
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = pos.coords.latitude, lng = pos.coords.longitude;
      try { localStorage.setItem('bk-geo', JSON.stringify({ lat: lat, lng: lng, at: Date.now() })); } catch (e) { }
      markNearest(d.gyms, lat, lng);
      d.flash = L('اتحددت أقرب صالة', 'Nearest gym marked');
      d.flashErr = false; repaint();
    }, function () {
      d.flash = L('مقدرناش نحدد موقعك', 'Could not get your location');
      d.flashErr = true; repaint();
    }, { timeout: 12000, maximumAge: 600000 });
  }

  /* ---------------- الأحداث ---------------- */
  var wired = false;
  function onClick(ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-bk]') : null;
    if (!t) return;
    if (!t.closest('.v6-app')) return;
    var act = t.getAttribute('data-bk');
    var id = t.getAttribute('data-id') || '';
    if (act === 'back') { go(t.getAttribute('data-to') || 'home'); return; }
    if (act === 'reload') { reload(); return; }
    if (BK.classDetail && BK.classDetail.menu && t.closest('.bk-sheet') && act !== 'cdmenunoop') {
      BK.classDetail.menu = false;
      repaint();
    }
    if (act === 'cdtoggle') {
      var cdk = t.getAttribute('data-k') || '';
      BK.classDetail.open = BK.classDetail.open || {};
      BK.classDetail.open[cdk] = !BK.classDetail.open[cdk];
      repaint(); return;
    }
    if (act === 'cdboard') {
      BK.classDetail.board = t.getAttribute('data-v') === 'week' ? 'week' : 'today';
      repaint(); return;
    }
    if (act === 'cdmenu') { BK.classDetail.menu = true; repaint(); return; }
    if (act === 'cdmenuclose') { BK.classDetail.menu = false; repaint(); return; }
    if (act === 'cdmenunoop') { return; }
    if (act === 'status') { setBookingStatus(id, t.getAttribute('data-st')); return; }
    if (act === 'openclass') { openClass(id); return; }
    if (act === 'openbooking') { openBooking(id); return; }
    if (act === 'offeredit') { openOfferForClass(); return; }
    if (act === 'offsave') { saveOffer(); return; }
    if (act === 'offday') {
      var di = Number(t.getAttribute('data-i'));
      var arr = BK.offerForm.days || (BK.offerForm.days = []);
      var at = arr.indexOf(di);
      if (at === -1) arr.push(di); else arr.splice(at, 1);
      repaint();
      return;
    }
    if (act === 'offdateadd') {
      var dv = String(BK.offerForm.dateDraft || '');
      if (!dv) return;
      BK.offerForm.dates = BK.offerForm.dates || [];
      if (BK.offerForm.dates.indexOf(dv) === -1) BK.offerForm.dates.push(dv);
      BK.offerForm.dateDraft = '';
      repaint();
      return;
    }
    if (act === 'offdatedel') {
      var di2 = Number(t.getAttribute('data-i'));
      (BK.offerForm.dates || []).splice(di2, 1);
      repaint();
      return;
    }
    if (act === 'offgeo') {
      if (!navigator.geolocation) {
        BK.offerForm.flash = L('المتصفح لا يدعم تحديد الموقع', 'This browser cannot get your location');
        BK.offerForm.flashErr = true; repaint(); return;
      }
      BK.offerForm.flash = L('بنجيب موقعك...', 'Getting your location...');
      BK.offerForm.flashErr = false; repaint();
      navigator.geolocation.getCurrentPosition(function (pos) {
        BK.offerForm.venue.lat = Math.round(pos.coords.latitude * 1e5) / 1e5;
        BK.offerForm.venue.lng = Math.round(pos.coords.longitude * 1e5) / 1e5;
        BK.offerForm.flash = L('تم تسجيل الموقع', 'Location set');
        BK.offerForm.flashErr = false; repaint();
      }, function () {
        BK.offerForm.flash = L('مقدرناش نحدد موقعك', 'Could not get your location');
        BK.offerForm.flashErr = true; repaint();
      }, { timeout: 12000, maximumAge: 600000 });
      return;
    }
    if (act === 'delclass') {
      if (BK.classes.confirmId === id) { deleteClass(id); }
      else { BK.classes.confirmId = id; repaint(); }
      return;
    }
    if (act === 'cancel-del') { BK.classes.confirmId = ''; repaint(); return; }
    if (act === 'newbooking') {
      var hNew = hook('newBooking');
      if (hNew) hNew();
      else {
        BK.bookings.flash = L('نموذج الحجز يفتح من شاشة المتخصصين', 'The booking form opens from the specialists screen');
        BK.bookings.flashErr = false; repaint();
      }
      return;
    }
    if (act === 'addclass') { addClass(); return; }
    if (act === 'live') {
      BK.classDetail.live = !BK.classDetail.live;
      repaint();
      var B = bridge();
      if (BK.classDetail.live && B && B.watchClass && BK.classDetail.id) B.watchClass(BK.classDetail.id);
      else if (!BK.classDetail.live && B && B.unwatchClass) B.unwatchClass();
      return;
    }
    if (act === 'refresh') { refreshClass(); return; }
    if (act === 'consultsend') { sendConsult(); return; }
    if (act === 'subscribe') { subscribeClass(t.getAttribute('data-id') || ''); return; }
    if (act === 'waitlist') { joinWaitlistNow(t.getAttribute('data-id') || ''); return; }
    if (act === 'offcancel') { cancelOffNow(t.getAttribute('data-id') || ''); return; }
    if (act === 'offping') { pingWaitlistNow(t.getAttribute('data-id') || ''); return; }
    if (act === 'locate') { locateForGyms(); return; }
    if (act === 'addmember') { addMember(BK.classDetail.pickValue || (BK.classDetail.picker[0] || {}).email); return; }
    if (act === 'delmember') { removeMember(t.getAttribute('data-email') || ''); return; }
    if (act === 'addex') {
      var hAdd = hook('addExercise');
      if (hAdd) { hAdd(BK.classDetail); return; }
      var regLib = (window.ADAMV6_SCREENS || {}).library;
      if (regLib && typeof window.ADAMV6_GO === 'function') {
        window.ADAMV6_GO('library', { context: 'class', classId: BK.classDetail.id, className: BK.classDetail.name,
          onPick: function (ex) { if (ex) addExerciseToClass(ex); } });
        return;
      }
      if (typeof window.openLibraryForClass === 'function') { window.openLibraryForClass(); return; }
      navTo('mylib', { classId: BK.classDetail.id });
      return;
    }
    if (act === 'delex') {
      var i = Number(t.getAttribute('data-i'));
      BK.classDetail.exercises = (BK.classDetail.exercises || []).filter(function (x, k) { return k !== i; });
      repaint();
      saveClassPatch().catch(function (e) { BK.classDetail.flash = failText(e); BK.classDetail.flashErr = true; repaint(); });
      return;
    }
    if (act === 'openex') {
      var j = Number(t.getAttribute('data-i'));
      var ex = (BK.classDetail.exercises || [])[j];
      if (!ex) return;
      var hPrev = hook('openExercise');
      if (hPrev) { hPrev(ex); return; }
      if (typeof window.openPreview === 'function') { window.openPreview(ex); return; }
      navTo('exercise', ex);
      return;
    }
    if (act === 'open') { openNotif(id); return; }
    if (act === 'markall') { markAllRead(); return; }
    if (act === 'push') {
      var hPush = hook('enablePush');
      if (hPush) { hPush(); return; }
      if (typeof window.enablePush === 'function') { window.enablePush(); return; }
      var hP2 = hook('go');
      if (hP2) hP2('profile');
      return;
    }
    if (act === 'otherclass') {
      BK.classes.openOther = (BK.classes.openOther === id) ? '' : id;
      repaint();
      return;
    }
    if (act === 'prevex') {
      var cid = t.getAttribute('data-id'), kk = Number(t.getAttribute('data-i'));
      var cl = (BK.classes.items || []).filter(function (x) { return x.id === cid; })[0];
      var exx = cl && (cl.exercises || [])[kk];
      if (!exx) return;
      var hPv = hook('openExercise');
      if (hPv) { hPv(exx); return; }
      if (typeof window.openPreview === 'function') { window.openPreview(exx); return; }
      navTo('exercise', exx);
      return;
    }
  }
  function onInput(ev) {
    var t = ev.target;
    if (!t || !t.getAttribute) return;
    var f = t.getAttribute('data-bkf');
    if (!f) return;
    if (!t.closest('.v6-app')) return;
    if (f === 'member') { BK.classDetail.pickValue = t.value; return; }
    if (BK.screen === 'consult') {
      var isDtC = !!t.getAttribute('data-dt');
      var vC = isDtC ? parseDate(t.value) : t.value;
      if (isDtC && ev.type === 'change') t.value = vC ? dateFieldText(vC) : '';
      consultState()[f] = vC;
      if (f === 'providerEmail') {
        var picked = consultProviderByEmail(vC);
        consultState().providerName = picked ? String(picked.name || picked.email) : '';
        consultState().providerPhoto = picked ? String(picked.photo || '') : '';
      }
      return;
    }
    if (BK.screen === 'offerform' && BK.offerForm) {
      var isNum = !!t.getAttribute('data-num');
      var isTm = !!t.getAttribute('data-tm');
      var isDt = !!t.getAttribute('data-dt');
      var val = isNum ? latNum(t.value)
        : (isTm ? parseTime(t.value) : (isDt ? parseDate(t.value) : t.value));
      if (isNum && ev.type === 'change') t.value = arNum(val);
      if (isTm && ev.type === 'change') t.value = val ? timeText(val) : '';
      if (isDt && ev.type === 'change') t.value = val ? dateFieldText(val) : '';
      var parts = f.split('.');
      if (parts.length === 2) {
        if (!BK.offerForm[parts[0]]) BK.offerForm[parts[0]] = {};
        BK.offerForm[parts[0]][parts[1]] = val;
      } else {
        BK.offerForm[f] = val;
      }
      if (f === 'kind' || f === 'price.per') repaint();
      return;
    }
    if (BK.classes.draft) BK.classes.draft[f] = t.value;
  }
  function installHandlers() {
    if (wired || !document.addEventListener) return;
    wired = true;
    document.addEventListener('click', onClick, true);
    document.addEventListener('input', onInput, true);
    document.addEventListener('change', onInput, true);
  }

  /* ---------------- التركيب ---------------- */
  function onMountScreen(root, ctx, name) {
    var el = root && root.closest ? (root.closest('.v6-app') || root) : root;
    if (el) BK.host = el;
    if (ctx && ctx.data) applyData(ctx.data);
    if (name) BK.screen = name;
    installHandlers();
    if (name === 'consult') loadConsultProviders();
  }
  function mount(el, o) {
    o = o || {};
    BK.host = el || null;
    if (o.data) applyData(o.data);
    var screen = o.screen || 'bookings';
    BK.screen = screen;
    var reg = (window.ADAMV6_SCREENS || {})[screen] || {};
    var nav = o.nav || reg.nav || 'today';
    var AV = window.AdamV6;
    if (AV && typeof AV.mount === 'function') {
      AV.mount(el, { screen: screen, nav: nav, status: o.status !== false, data: { lang: BK.lang } });
      var body = el.querySelector('.v6-body');
      /* لو adam-v6.js لسه مبيعرفش الشاشة دي (مفيش fallback للسجل)، نرسم جسمها هنا */
      if (body && !String(body.innerHTML).trim()) {
        body.innerHTML = renderScreen(screen, null);
          }
    } else if (el) {
      el.className = 'v6-app';
      el.setAttribute('dir', BK.lang === 'ar' ? 'rtl' : 'ltr');
      el.innerHTML = '<div class="v6-body">' + renderScreen(screen, null) + '</div>';
      }
    installHandlers();
    return API;
  }

  /* ---------------- نقطة التسجيل الموحّدة ---------------- */
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  function reg(name, ar, en, nav) {
    window.ADAMV6_SCREENS[name] = {
      nav: nav || 'today',
      ar: ar,
      en: en,
      render: function (ctx) { return renderScreen(name, ctx); },
      onMount: function (root, ctx) { onMountScreen(root, ctx, name); }
    };
  }
  reg('bookings', 'حجوزاتي', 'My bookings');
  reg('classes', 'الكلاسات', 'Group classes', 'classes');
  reg('classdetail', 'تفاصيل الكلاس', 'Class details');
  reg('bookingdetail', 'تفاصيل الحجز', 'Booking details');
  reg('offerform', 'العرض', 'Offering');
  reg('notif', 'الإشعارات', 'Notifications');
  reg('consult', 'طلب استشارة', 'Consultation request');

  var API = {
    mount: mount,
    go: go,
    reload: reload,
    repaint: repaint,
    render: renderScreen,
    setData: function (d) { applyData(d); repaint(); return API; },
    get state() { return BK; },
    openConsult: openConsult,
    screens: ['bookings', 'classes', 'classdetail', 'notif', 'consult']
  };
  window.AdamV6Book = API;
})();
/* ============================================================
   ADAM+ v6 — جسر بيانات شاشات الحجوزات والحصص والإشعارات
   ------------------------------------------------------------
   نفس كولكشنات التطبيق ونفس أسماء الحقول ونفس الترتيب، من غير أي
   مستند جديد ومن غير أي منطق حجز جديد:
     يقرأ : bookings · classes · progress · notifications · settings/public
     يكتب : bookings.status · classes (نفس شكل saveCurrentClassDoc)
            notifications.read
   مابيلمسش app.js. الإشعار بعد تغيير حالة الحجز بيتم عن طريق
   window.__adamBookNotify(booking, status) لو موجودة — عشان يستخدم
   نفس دالة notify() اللي في التطبيق مش نسخة تانية.
   ============================================================ */
(function () {
  'use strict';

  var FB_APP = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
  var FB_FS = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
  var FB_AUTH = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

  var SPORTS = [], GROUPS = [], SESSIONS = null, STATUSES = null;
  var watcher = null, watchedId = '';

  var available = false;

  async function ctx() {
    var A = await import(FB_APP);
    var F = await import(FB_FS);
    var AU = await import(FB_AUTH);
    var app = A.getApp();
    available = true;
    return { F: F, db: F.getFirestore(app), user: AU.getAuth(app).currentUser };
  }

  function stamp(d) {
    var x = d ? new Date(d) : new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate());
  }
  function weekStamps() {
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      out.push(stamp(d));
    }
    return out;
  }
  function lower(s) { return String(s || '').trim().toLowerCase(); }

  async function catalog() {
    if (SPORTS.length) return;
    try {
      var S = await import('./sports.js');
      SPORTS = (S.SPORTS || []).map(function (s) { return { id: s.id, group: s.group, ar: s.ar, en: s.en }; });
      GROUPS = Object.keys(S.SPORT_GROUPS || {}).map(function (k) {
        return { id: k, ar: S.SPORT_GROUPS[k].ar, en: S.SPORT_GROUPS[k].en };
      });
    } catch (e) { SPORTS = []; GROUPS = []; }
    try {
      var P = await import('./providers.js');
      SESSIONS = P.SESSION_TYPES || null;
      STATUSES = P.BOOKING_STATUS || null;
    } catch (e2) { /* الشاشة عندها احتياطي */ }
  }

  function sportLabel(id) {
    if (!id) return '';
    if (id === 'gym') return 'جيم';
    var s = SPORTS.filter(function (x) { return x.id === id; })[0];
    return s ? sportWord(id, s.ar, s.en) : id;
  }

  /* عملاء المتخصص — نفس استعلامات fetchMyClientDocs بالترتيب */
  var CLIENT_COACH = {};   /* إيميل العميل → إيميل مدربه (clients.coachEmail) */
  async function clientsMap(c) {
    var F = c.F, db = c.db, me = lower(c.user.email), out = {};
    var snaps = [];
    try { snaps.push(await F.getDocs(F.query(F.collection(db, 'clients'), F.where('coachEmail', '==', me)))); } catch (e) { }
    try { snaps.push(await F.getDocs(F.query(F.collection(db, 'clients'), F.where('teamEmails', 'array-contains', me)))); } catch (e) { }
    if (!snaps.some(function (s) { return s.docs.length; })) {
      try { snaps.push(await F.getDocs(F.collection(db, 'clients'))); } catch (e) { }
    }
    snaps.forEach(function (snap) {
      snap.docs.forEach(function (d) {
        var data = d.data() || {};
        out[lower(d.id)] = data.name || d.id;
        if (data.coachEmail) CLIENT_COACH[lower(d.id)] = lower(data.coachEmail);
        /* مسار الحسابات الحقيقية: صور Firestore بس (data:image أو https) —
           أي مسار أصول محلي (assets/…) مرفوض هنا بالقصد، عشان مايتحطش وش ستوك على عميل حقيقي */
        if (typeof data.photo === 'string' && /^(data:image\/|https:\/\/)/.test(data.photo)) PHOTOS[lower(d.id)] = data.photo;
      });
    });
    return out;
  }

  function pushState(c) {
    try {
      var ua = navigator.userAgent || '';
      var ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
      var supported = ('Notification' in window) && ('serviceWorker' in navigator) && ('PushManager' in window);
      if (ios && !standalone) return 'ios';
      if (!supported) return 'unsupported';
      if (Notification.permission === 'denied') return 'denied';
      var flag = false;
      try { flag = localStorage.getItem('adam_push_' + lower(c.user.email)) === '1'; } catch (e) { }
      if (Notification.permission === 'granted' && flag) return 'on';
      return 'hint';
    } catch (e) { return ''; }
  }
  async function pushConfigured(c) {
    var F = c.F, db = c.db;
    var ok = false;
    try {
      var s = await F.getDoc(F.doc(db, 'settings', 'public'));
      var d = s.exists() ? s.data() : null;
      ok = !!(d && d.url && d.pushEnabled && d.vapidKey);
    } catch (e) { ok = false; }
    return ok;
  }

  /* ---------------- القراءة ---------------- */
  async function load(opts) {
    opts = opts || {};
    var c = await ctx();
    if (!c.user || !c.user.email) throw new Error('يجب تسجيل الدخول');
    var F = c.F, db = c.db, email = lower(c.user.email);
    var role = opts.role === 'client' ? 'client' : 'provider';
    await catalog();

    var out = { role: role, me: email };
    if (STATUSES) out.statuses = STATUSES;
    if (SESSIONS) out.sessionTypes = SESSIONS;
    if (SPORTS.length) { out.sports = SPORTS; out.groups = GROUPS; }

    /* الحجوزات — نفس استعلام fetchProviderBookings / fetchClientBookings */
    var field = role === 'client' ? 'clientEmail' : 'providerEmail';
    var bs = await F.getDocs(F.query(F.collection(db, 'bookings'), F.where(field, '==', email)));
    var bookings = bs.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
      .filter(function (b) { return lower(b[field]) === email; })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
    try {
      await clientsMap(c);
      bookings.forEach(function (b) { b.photo = PHOTOS[lower(b.clientEmail)] || ''; });
    } catch (e) { }
    out.bookings = { items: bookings, canManage: role !== 'client', loading: false, error: '', flash: '' };

    /* الحصص — نفس loadClasses: كل الكولكشن */
    var cs = await F.getDocs(F.collection(db, 'classes'));
    out.classes = {
      items: cs.docs.map(function (d) {
        var data = d.data() || {};
        data.id = d.id;
        if (!Array.isArray(data.members)) data.members = [];
        if (!Array.isArray(data.exercises)) data.exercises = [];
        data.sportLabel = sportLabel(data.sport);
        return data;
      }),
      canAdd: role !== 'client', loading: false, error: '', flash: ''
    };

    /* اسم المدرب على كارت الكلاس: trainers/trainer على الكلاس، وإلا
       مدرب العميل نفسه (clients.coachEmail) — نفس مصدر classMeta. */
    var tEmails = {};
    out.classes.items.forEach(function (cl) {
      var t = lower((Array.isArray(cl.trainers) && cl.trainers[0]) || cl.trainer || '');
      if (t) tEmails[t] = 1;
    });
    if (role === 'client' && CLIENT_COACH[email]) tEmails[CLIENT_COACH[email]] = 1;
    var tNames = {};
    await Promise.all(Object.keys(tEmails).slice(0, 12).map(function (e) {
      return F.getDoc(F.doc(db, 'providers', e)).then(function (sn) {
        if (sn.exists()) tNames[e] = String((sn.data() || {}).name || '');
      }).catch(function () { });
    }));
    out.classes.items.forEach(function (cl) {
      var t = lower((Array.isArray(cl.trainers) && cl.trainers[0]) || cl.trainer || '');
      cl.trainerName = tNames[t] || (role === 'client' ? (tNames[CLIENT_COACH[email]] || '') : '') || '';
    });

    /* الإشعارات — نفس startNotifListener */
    var ns = await F.getDocs(F.query(F.collection(db, 'notifications'), F.where('to', '==', email)));
    out.notif = {
      items: ns.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); })
        .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); }),
      push: (await pushConfigured(c)) ? pushState(c) : '',
      loading: false, error: ''
    };
    return out;
  }

  /* ============================================================
     بيانات الكلاس الإضافية: المدربون · الصالات · المواعيد · السعر
     كلها حقول اختيارية في مستند الكلاس. مستند الكلاس في app.js
     (saveCurrentClassDoc) بيكتب 5 حقول بس: name, sport, time, members, exercises.
     فلو الحقل مش موجود القسم مش بيظهر خالص — مفيش قيمة مُختلقة ولا صندوق فاضي.
       trainers : [email]  أو trainer: email      → providers/{email}  (name, photo, specialty)
       gyms     : [{id|gymId, name, city, area, lat, lng}]  أو gymIds: [id] → directory/{id}
       sessions : [{gymId|gym, day, date, time}]
     ============================================================ */
  async function classMeta(c, data, members) {
    var F = c.F, db = c.db;
    var out = { trainers: [], gyms: [] };

    /* 1) المدربون: حقل trainers/trainer على الكلاس، وإلا مدرب أعضاء الكلاس
       (clients.coachEmail) — نفس نموذج الملكية اللي التطبيق شغال بيه. */
    var tList = Array.isArray(data.trainers) ? data.trainers.slice() : (data.trainer ? [data.trainer] : []);
    tList = tList.map(function (x) { return typeof x === 'string' ? x : ((x && x.email) || ''); })
      .filter(Boolean).map(lower);
    if (!tList.length && Array.isArray(members)) {
      var seen = {};
      members.forEach(function (e) {
        var ce = CLIENT_COACH[lower(e)];
        if (ce && !seen[ce]) { seen[ce] = 1; tList.push(ce); }
      });
    }
    if (tList.length) {
      var tDocs = await Promise.all(tList.map(function (e) {
        return F.getDoc(F.doc(db, 'providers', e))
          .then(function (sn) { return sn.exists() ? sn.data() : null; })
          .catch(function () { return null; });
      }));
      out.trainers = tList.map(function (e, i) {
        var pr = tDocs[i] || {};
        return {
          email: e, name: pr.name || e, photo: pr.photo || '', specialty: pr.specialty || '',
          type: pr.workType || '', place: pr.workPlace || '', gov: pr.governorate || '',
          days: Array.isArray(pr.availDays) ? pr.availDays : [],
          from: pr.availFrom || '', to: pr.availTo || '',
          lat: typeof pr.workLat === 'number' ? pr.workLat : null,
          lng: typeof pr.workLng === 'number' ? pr.workLng : null
        };
      });
    }

    var gList = Array.isArray(data.gyms) ? data.gyms.filter(Boolean).slice() : [];
    if (!gList.length && Array.isArray(data.gymIds) && data.gymIds.length) {
      var gDocs = await Promise.all(data.gymIds.map(function (gid) {
        return F.getDoc(F.doc(db, 'directory', String(gid)))
          .then(function (sn) { return sn.exists() ? Object.assign({ id: gid }, sn.data()) : null; })
          .catch(function () { return null; });
      }));
      gList = gDocs.filter(Boolean).map(function (g) {
        var pl = (g.places || [])[0] || {};
        return { id: g.id, name: g.name, city: pl.city || '', area: pl.area, lat: null, lng: null };
      });
    }
    out.gyms = gList.map(function (g) {
      return {
        id: String(g.id || g.gymId || ''),
        name: pickName(g.name),
        city: g.city || '',
        area: pickName(g.area),
        lat: (typeof g.lat === 'number') ? g.lat : null,
        lng: (typeof g.lng === 'number') ? g.lng : null,
        km: null, nearest: false, sessions: []
      };
    });
    var byKey = {};
    out.gyms.forEach(function (g) { if (g.id) byKey[g.id] = g; if (g.name) byKey[g.name] = g; });
    (Array.isArray(data.sessions) ? data.sessions : []).forEach(function (sn) {
      if (!sn) return;
      var row = { day: pickName(sn.day), date: sn.date || '', time: sn.time || '' };
      var g = byKey[sn.gymId || sn.gym || ''] || null;
      if (g) { g.sessions.push(row); return; }
      var nm = pickName(sn.gym);
      if (!nm) return;
      out.gyms.push({ id: '', name: nm, city: sn.city || '', area: '', lat: null, lng: null,
        km: null, nearest: false, sessions: [row] });
    });

    /* مفيش صالات على الكلاس؟ نجيبها من مكان عمل المدربين أنفسهم */
    if (!out.gyms.length) {
      out.trainers.forEach(function (t) {
        if (!t.place) return;
        out.gyms.push({
          id: 'w:' + t.email, name: t.place, type: t.type || '', gov: t.gov || '', area: '',
          lat: t.lat, lng: t.lng, km: null, nearest: false,
          days: t.days || [], hours: (t.from && t.to) ? (t.from + ' — ' + t.to) : '',
          sessions: [], trainer: t.name
        });
      });
    }
    var geo = geoCache();
    if (geo) markNearest(out.gyms, geo.lat, geo.lng);
    out.canLocate = out.gyms.some(function (g) { return typeof g.lat === 'number'; });
    return out;
  }

  async function loadClass(id, opts) {
    opts = opts || {};
    var c = await ctx();
    if (!c.user || !c.user.email) throw new Error('يجب تسجيل الدخول');
    var F = c.F, db = c.db, me = lower(c.user.email);
    await catalog();
    var snap = await F.getDoc(F.doc(db, 'classes', id));
    if (!snap.exists()) throw new Error('الكلاس غير موجود');
    var data = snap.data() || {};
    var members = Array.isArray(data.members) ? data.members.slice() : [];
    var exercises = Array.isArray(data.exercises) ? data.exercises : [];
    var names = await clientsMap(c);
    var meta = await classMeta(c, data, members);
    var offs = [];
    try { offs = await loadOfferings({ classId: id }); } catch (e) { offs = []; }

    var prog = await Promise.all(members.map(function (e) {
      return F.getDoc(F.doc(db, 'progress', e))
        .then(function (s) { return { e: e, d: s.exists() ? s.data() : null }; })
        .catch(function () { return { e: e, d: null }; });
    }));
    var today = stamp(), stamps = weekStamps();
    var rows = prog.map(function (p) {
      var d = p.d || {};
      var done = Array.isArray(d.done) ? d.done : [];
      var isDone = d.date === today && done.length > 0;
      var days = 0;
      if (d.date && stamps.indexOf(d.date) !== -1 && done.length) days = 1;
      if (Array.isArray(d.history)) days = d.history.filter(function (x) { return stamps.indexOf(x) !== -1; }).length;
      return {
        email: p.e, name: names[lower(p.e)] || p.e, me: lower(p.e) === me, photo: PHOTOS[lower(p.e)] || '',
        doneToday: isDone, doneCount: done.length, days: days
      };
    });

    return {
      id: id,
      name: data.name || '',
      sportId: data.sport || '',
      sportLabel: sportLabel(data.sport),
      time: data.time || '',
      canEdit: opts.role !== 'client',
      live: true,
      offerings: offs,
      capacityDefault: Number(data.capacityDefault) || null,
      trainers: meta.trainers,
      gyms: meta.gyms,
      canLocate: meta.canLocate,
      members: rows,
      today: rows,
      week: rows.slice().sort(function (a, b) { return b.days - a.days; }),
      exercises: exercises,
      picker: Object.keys(names).filter(function (e) { return members.indexOf(e) === -1; })
        .map(function (e) { return { email: e, name: names[e] }; }),
      loading: false, error: '', flash: ''
    };
  }

  /* ---------------- الكتابة ---------------- */
  async function setBookingStatus(id, status, booking) {
    var c = await ctx();
    await c.F.setDoc(c.F.doc(c.db, 'bookings', id), { status: status }, { merge: true });
    try {
      if (typeof window.__adamBookNotify === 'function') window.__adamBookNotify(booking || { id: id }, status);
    } catch (e) { /* الإشعار إضافة — عمره ما يوقف الحفظ */ }
    return true;
  }

  async function addClass(payload) {
    var c = await ctx();
    var id = 'class_' + Date.now();
    var doc = {
      name: payload.name,
      sport: payload.sport || '',
      time: payload.time || '',
      members: [],
      exercises: []
    };
    await c.F.setDoc(c.F.doc(c.db, 'classes', id), doc);
    return Object.assign({ id: id }, doc);
  }

  async function deleteClass(id) {
    var c = await ctx();
    await c.F.deleteDoc(c.F.doc(c.db, 'classes', id));
    return true;
  }

  async function saveClass(id, body) {
    var c = await ctx();
    await c.F.setDoc(c.F.doc(c.db, 'classes', id), {
      name: body.name,
      sport: body.sport || '',
      time: body.time || '',
      members: body.members || [],
      exercises: body.exercises || []
    });
    return true;
  }

  async function markRead(id) {
    var c = await ctx();
    await c.F.updateDoc(c.F.doc(c.db, 'notifications', id), { read: true });
    return true;
  }
  async function markAllRead(ids) {
    var c = await ctx();
    await Promise.all((ids || []).slice(0, 60).map(function (id) {
      return c.F.updateDoc(c.F.doc(c.db, 'notifications', id), { read: true }).catch(function () { });
    }));
    return true;
  }

  /* العروض: كلاس/جلسة/موعد — نفس المستند، وكل حقل اختياري */
  async function loadOfferings(opts) {
    opts = opts || {};
    var c = await ctx();
    var F = c.F, db = c.db;
    var list = [];
    try {
      var q = null;
      if (opts.classId) q = F.query(F.collection(db, 'offerings'), F.where('classId', '==', opts.classId));
      else if (opts.providerEmail) q = F.query(F.collection(db, 'offerings'), F.where('providerEmail', '==', lower(opts.providerEmail)));
      if (!q) return [];
      var snap = await F.getDocs(q);
      list = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
      if (opts.type) {
        var typed = list.filter(function (o) { return !o.type || o.type === opts.type; });
        if (typed.length) list = typed;
      }
      list = list.filter(function (o) { return o.status !== 'draft'; });
      if (typeof F.getCountFromServer === 'function') {
        await Promise.all(list.map(function (o) {
          return F.getCountFromServer(F.collection(db, 'offerings', o.id, 'signups'))
            .then(function (r) {
              var cap = Number(o.capacity) || 0;
              if (cap) o.left = Math.max(0, cap - ((r.data() || {}).count || 0));
            }).catch(function () { });
        }));
      }
    } catch (e) { list = []; }
    return list;
  }
  async function saveOffering(id, body) {
    var c = await ctx();
    var F = c.F, db = c.db;
    var ref = id ? F.doc(db, 'offerings', id) : F.doc(F.collection(db, 'offerings'));
    /* السقف ينزل لحد المحجوز بالظبط وبس — ولا مكان محجوز بيتلغي لوحده */
    if (id) {
      var cur = await F.getDoc(ref);
      var booked = cur.exists() ? (Number((cur.data() || {}).booked) || 0) : 0;
      var cap = Number((body || {}).capacity) || 0;
      if (cap && booked && cap < booked) {
        var err = new Error('CAPACITY_BELOW_BOOKED');
        err.booked = booked;
        throw err;
      }
    }
    var doc = Object.assign({}, body || {});
    doc.updatedAt = new Date().toISOString();
    if (!id) doc.createdAt = doc.updatedAt;
    if (!doc.providerEmail && c.user && c.user.email) doc.providerEmail = lower(c.user.email);
    await F.setDoc(ref, doc, { merge: true });
    return { id: ref.id };
  }

  /* مكان عمل المتخصص — من نفس حقول بروفايل المتخصص في app.js (pwRead) */
  /* قائمة المتخصصين المتاحين لطلب الاستشارة — نفس كولكشن providers */
  async function listProviders() {
    var c = await ctx();
    var snap = await c.F.getDocs(c.F.collection(c.db, 'providers'));
    return snap.docs.map(function (d) {
      var v = d.data() || {};
      return {
        email: lower(d.id || v.email || ''),
        name: v.name || v.displayName || '',
        photo: v.photo || v.photoURL || '',
        specialty: v.specialtyLabel || v.specialty || v.specialtyName || ''
      };
    }).filter(function (x) { return x.email; })
      .sort(function (a, b) { return String(a.name || a.email).localeCompare(String(b.name || b.email)); });
  }
  async function providerPlace(email) {
    email = lower(email || '');
    if (!email) return null;
    var c = await ctx();
    var F = c.F, db = c.db;
    var sn = await F.getDoc(F.doc(db, 'providers', email));
    if (!sn.exists()) return null;
    var p = sn.data() || {};
    return {
      name: p.name || '', photo: p.photo || '', specialty: p.specialty || '',
      type: p.workType || '', place: p.workPlace || '', gov: p.governorate || '',
      days: Array.isArray(p.availDays) ? p.availDays : [],
      from: p.availFrom || '', to: p.availTo || '',
      mapUrl: p.workMapUrl || '',
      lat: typeof p.workLat === 'number' ? p.workLat : null,
      lng: typeof p.workLng === 'number' ? p.workLng : null
    };
  }

  /* تحديث لحظي لكلاس واحد — نفس onSnapshot اللي في الشاشة القديمة */
  function watchClass(id) {
    unwatchClass();
    if (!id) return;
    watchedId = id;
    ctx().then(function (c) {
      watcher = c.F.onSnapshot(c.F.doc(c.db, 'classes', id), function () {
        if (watchedId !== id) return;
        loadClass(id).then(function (d) {
          if (window.AdamV6Book) window.AdamV6Book.setData({ classDetail: d });
        }).catch(function () { });
      }, function () { });
    }).catch(function () { });
  }
  function unwatchClass() {
    if (watcher) { try { watcher(); } catch (e) { } }
    watcher = null; watchedId = '';
  }

  /* ---------------- الأماكن: حجز وقائمة انتظار وإلغاء ----------------
     كل ده جوه transaction واحدة على مستند العرض: بنقرا المحجوز وبعدين
     نكتب الحجز ونزوّد العداد في نفس اللحظة. مستحيل اتنين ياخدوا آخر مكان. */
  async function reservePlace(id) {
    var c = await ctx();
    var F = c.F, db = c.db, user = c.user;
    if (!user || !user.email) throw new Error('AUTH');
    var uid = lower(user.email);
    var oref = F.doc(db, 'offerings', id);
    var sref = F.doc(db, 'offerings', id, 'signups', uid);
    var out = { ok: false, full: false, left: null };
    await F.runTransaction(db, async function (tx) {
      var sn = await tx.get(oref);
      if (!sn.exists()) throw new Error('MISSING');
      var o = sn.data() || {};
      if (o.status === 'cancelled') throw new Error('CANCELLED');
      var cap = Number(o.capacity) || 0;
      var booked = Number(o.booked) || 0;
      var mine = await tx.get(sref);
      if (mine.exists()) { out.ok = true; out.left = cap ? Math.max(0, cap - booked) : null; return; }
      if (cap && booked >= cap) { out.full = true; out.left = 0; return; }
      tx.set(sref, {
        clientEmail: uid, clientName: user.displayName || '', at: new Date().toISOString(), status: 'booked'
      });
      tx.update(oref, { booked: booked + 1 });
      out.ok = true;
      out.left = cap ? Math.max(0, cap - booked - 1) : null;
    });
    return out;
  }
  async function joinWaitlist(id) {
    var c = await ctx();
    var F = c.F, db = c.db, user = c.user;
    if (!user || !user.email) throw new Error('AUTH');
    var uid = lower(user.email);
    var oref = F.doc(db, 'offerings', id);
    var wref = F.doc(db, 'offerings', id, 'waitlist', uid);
    var out = { ok: false, already: false, n: 0 };
    await F.runTransaction(db, async function (tx) {
      var sn = await tx.get(oref);
      if (!sn.exists()) throw new Error('MISSING');
      var o = sn.data() || {};
      if (o.status === 'cancelled') throw new Error('CANCELLED');
      var cap = Number(o.capacity) || 0;
      var booked = Number(o.booked) || 0;
      if (cap && booked < cap) { out.left = Math.max(0, cap - booked); return; }
      var mine = await tx.get(wref);
      if (mine.exists()) { out.already = true; out.n = Number(o.waitlist) || 0; return; }
      tx.set(wref, { clientEmail: uid, clientName: user.displayName || '', at: new Date().toISOString() });
      tx.update(oref, { waitlist: (Number(o.waitlist) || 0) + 1 });
      out.ok = true;
      out.n = (Number(o.waitlist) || 0) + 1;
    });
    return out;
  }
  /* إلغاء الميعاد: الحالة بتتغيّر، وكل محجوز بيوصله إشعار — مش بيتشال بس */
  async function cancelOffering(id) {
    var c = await ctx();
    var F = c.F, db = c.db, user = c.user;
    var oref = F.doc(db, 'offerings', id);
    var sn = await F.getDoc(oref);
    if (!sn.exists()) throw new Error('MISSING');
    var o = sn.data() || {};
    await F.updateDoc(oref, { status: 'cancelled', cancelledAt: new Date().toISOString() });
    var ss = await F.getDocs(F.collection(db, 'offerings', id, 'signups'));
    var from = lower((user && user.email) || o.providerEmail || '');
    var title = String(o.title || '');
    var made = 0;
    for (var i = 0; i < ss.docs.length; i++) {
      var d = ss.docs[i];
      var sd = d.data() || {};
      var to = lower(sd.clientEmail || '');
      try { await F.updateDoc(d.ref, { status: 'cancelled' }); } catch (e) { }
      if (!to) continue;
      try {
        await F.addDoc(F.collection(db, 'notifications'), {
          to: to, from: from, type: 'offer_cancelled',
          text: {
            ar: { t: 'اتلغى ميعاد ' + title, b: 'ألغى المزوّد هذا الموعد. يمكنك الاطّلاع على مواعيد أخرى أو التواصل معنا.' },
            en: { t: 'Cancelled: ' + title, b: 'The provider cancelled this session. You can pick another time or talk to us.' }
          },
          target: '', about: id, aboutName: title.slice(0, 80),
          createdAt: new Date().toISOString(), read: false
        });
        made++;
      } catch (e) { /* إشعار واحد فشل مش بيوقف الباقي */ }
    }
    return { cancelled: true, booked: ss.size, notified: made };
  }
  /* إبلاغ قائمة الانتظار: نفس شكل إشعار الإلغاء، وبنفس ترتيب الانضمام.
     أول واحد يحجز بعدها بياخد المكان — والـ transaction هي اللي بتحميها. */
  async function notifyWaitlist(id) {
    var c = await ctx();
    var F = c.F, db = c.db, user = c.user;
    var oref = F.doc(db, 'offerings', id);
    var sn = await F.getDoc(oref);
    if (!sn.exists()) throw new Error('MISSING');
    var o = sn.data() || {};
    var ws = await F.getDocs(F.query(F.collection(db, 'offerings', id, 'waitlist'), F.orderBy('at', 'asc')));
    var from = lower((user && user.email) || o.providerEmail || '');
    var title = String(o.title || '');
    var cap = Number(o.capacity) || 0, booked = Number(o.booked) || 0;
    var left = cap ? Math.max(0, cap - booked) : 0;
    var made = 0;
    for (var i = 0; i < ws.docs.length; i++) {
      var to = lower((ws.docs[i].data() || {}).clientEmail || '');
      if (!to) continue;
      try {
        await F.addDoc(F.collection(db, 'notifications'), {
          to: to, from: from, type: 'offer_place_open',
          text: {
            ar: { t: 'توفّر مكان في ' + title, b: 'كان هذا المكان مكتملًا، وفيه ' + arNum(left) + ' مكان متاح الآن. أول من يحجز يأخذه.' },
            en: { t: 'A place opened in ' + title, b: 'This session was full and now has ' + left + ' place(s) free. First to book gets it.' }
          },
          target: '', about: id, aboutName: title.slice(0, 80),
          createdAt: new Date().toISOString(), read: false
        });
        made++;
      } catch (e) { /* واحد فشل مش بيوقف الباقي */ }
    }
    await F.updateDoc(oref, { waitlistPingedAt: new Date().toISOString(), waitlistPingedLeft: left });
    return { notified: made, waiting: ws.size, left: left };
  }

  /* القالب بيشيل السقف الافتراضي، والميعاد الجديد بيورثه */
  async function saveClassDefault(classId, cap) {
    if (!classId) return false;
    var c = await ctx();
    await c.F.setDoc(c.F.doc(c.db, 'classes', classId), { capacityDefault: Number(cap) || null }, { merge: true });
    return true;
  }

  /* طلب استشارة: نفس مستند الحجز اللي بيكتبه app.js بالحرف
     (bookings: clientEmail, clientName, providerEmail, specialty,
      sessionType, date, note, status:'requested', createdAt) */
  async function createBooking(p) {
    p = p || {};
    var c = await ctx();
    var F = c.F, db = c.db;
    var me = lower((c.user && c.user.email) || '');
    if (!me) throw new Error('LOGIN');
    var pe = lower(p.providerEmail || '');
    if (!pe) throw new Error('NO_PROVIDER');
    var body = {
      clientEmail: me,
      clientName: p.clientName || '',
      providerEmail: pe,
      specialty: p.specialty || '',
      sessionType: p.sessionType || 'consult_visit',
      date: p.date || '',
      note: p.note || '',
      status: 'requested',
      createdAt: new Date().toISOString()
    };
    /* الوصل الرسمي: ADAM_BOOK.onConsultBooked هي اللي بتكتب المستند وتبعت
       إشعار المدرب (نفس اللي app.js بيعمله). لو رجّعت id يبقى الحجز اتكتب
       خلاص ومبنكتبش نسخة تانية. لو مش موجودة أو رجعت فاضي، بنكتب هنا
       كاحتياطي عشان الطلب مايضيعش. */
    var hook = window.ADAM_BOOK;
    if (hook && typeof hook.onConsultBooked === 'function') {
      var r = null;
      try { r = await hook.onConsultBooked(body); } catch (e) { r = null; }
      var hid = r ? (typeof r === 'string' ? r : (r.id || (r.booking && r.booking.id) || '')) : '';
      if (hid) return { id: hid, booking: body, viaHook: true };
    }
    var id = 'booking_' + Date.now();
    await F.setDoc(F.doc(db, 'bookings', id), body);
    return { id: id, booking: body };
  }

  window.AdamV6BookData = {
    get available() { return available; },
    load: load,
    loadClass: loadClass,
    providerPlace: providerPlace,
    listProviders: listProviders,
    loadOfferings: loadOfferings,
    saveOffering: saveOffering,
    saveClassDefault: saveClassDefault,
    reservePlace: reservePlace,
    joinWaitlist: joinWaitlist,
    cancelOffering: cancelOffering,
    notifyWaitlist: notifyWaitlist,
    setBookingStatus: setBookingStatus,
    createBooking: createBooking,
    addClass: addClass,
    deleteClass: deleteClass,
    saveClass: saveClass,
    markRead: markRead,
    markAllRead: markAllRead,
    watchClass: watchClass,
    unwatchClass: unwatchClass
  };
})();
