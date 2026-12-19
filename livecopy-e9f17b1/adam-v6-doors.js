/* ============================================================
   ADAM v6 — أبواب شاشات المدرب (نسخة تجريبية)
   ------------------------------------------------------------
   الغرض: توصيل الشاشات الجديدة بنقاط دخول حقيقية من غير ما نلمس
   شاشات الهبوط/التسجيل/الرئيسية المعتمدة.
   فيه ٣ حاجات:
   1) شريط «أدوات المدرب» بيظهر لحساب المدرب جوه التطبيق، وفيه باب
      لكل شاشة جديدة + الأبواب الناقصة (برنامج المدرب، الأدوات، ملف متخصص).
   2) حارس لـ«ملف متخصص»: مفيش متخصص مختار → شاشة اختيار بدل بروفايل فاضي.
   3) التقاط صفوف لوحة المدرب لما تتحمّل: أي صف فيه بريد عميل بيفتح
      «برنامج العميل» بالمفتاح coach-program-edit، وأي صف كلاس بيفتح
      «تفاصيل الحصة».
   ملاحظة: ده ملف توصيل فقط — مش بيغيّر أي شاشة مسلَّمة.
   ============================================================ */
(function () {
  'use strict';

  var R = window.ADAMV6_SCREENS || (window.ADAMV6_SCREENS = {});
  var CHEV = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>';
  var GEAR = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>';

  /* المتخصص المختار + العميل المختار — بيتشاركوا مع الموديولات عبر النافذة */
  window.ADAMV6_PICK = window.ADAMV6_PICK || { client: '', provider: '' };

  var DOORS = [
    { k: 'coach-clients', t: 'عملائي', d: 'قايمة عملاء المدرب' },
    { k: 'coach-program-edit', t: 'برنامج العميل', d: 'شاشة المدرب الجديدة: تمرين/تأهيل/علاج/تغذية/استشارة/إصابات' },
    { k: 'bookings-coach', t: 'الحجوزات', d: 'طلبات العملاء وحالتها' },
    { k: 'classes-coach', t: 'الكلاسات', d: 'حصصك ومين فيها' },
    { k: 'class-detail', t: 'تفاصيل الحصة', d: 'لوحة اليوم وترتيب الأسبوع والأعضاء' },
    { k: 'clearance', t: 'طلبات الإذن الطبي', d: 'قرارات الإذن للعملاء' },
    { k: 'providers', t: 'المتخصصون', d: 'قايمة متخصصي المنصة' },
    { k: 'provider-subscription', t: 'اشتراكي كمتخصص', d: 'الخطة وحالة الدفع' },
    { k: 'week-dial', t: 'قرص الأسبوع', d: 'توزيع التمارين على الأسبوع + حفظ اليوم كقالب' },
    { k: 'physio-history', t: 'سجل التقييمات', d: 'تقييمات العلاج الطبيعي بالتاريخ' },
    { k: 'modality-library', t: 'مكتبة الوسائل', d: 'الأجهزة والبروتوكولات' },
    { k: 'rehab-upload', t: 'صور التأهيل', d: 'رفع صور ومتابعتها' },
    { k: 'coach-program', t: 'برنامج المدرب', d: 'اللي العميل بيشوفه من برنامج مدربه', orphan: true },
    { k: 'equipment', t: 'الأدوات', d: 'مكتبة الأدوات والتمارين المرتبطة بيها', orphan: true },
    { k: 'coach-provider', t: 'ملف متخصص', d: 'محتاج تختار متخصص الأول', orphan: true, guard: true },
    /* لوحة الإدارة القديمة: الإعدادات · اكاونتات المدربين · الوصول · الليدز.
       مكانها الوحيد القديم، وكانت مخفية ورا طبقة v6. الباب ده بيفتحها تاني. */
    { k: 'ai-team', t: 'الموظفين (فريق الذكاء الاصطناعي)', d: 'موظف التطوير · المسابقات · التصميم', href: 'team.html', admin: true },
    { k: 'admin-panel', t: 'الإعدادات ولوحة الإدارة', d: 'الإعدادات · اكاونتات المدربين · الوصول · الليدز', legacy: 'open-admin-panel-btn', admin: true }
  ];

  /* مفيش قايمة مخترعة: المتخصصين بيتقروا من بيانات اللوحة الحقيقية،
     ولو مفيش حد مسجّل بنقول كده بدل ما نخترع أسماء. */
  var SPEC_AR = { coach: 'مدرب', physio: 'علاج طبيعي', nutrition: 'تغذية', doctor: 'طبيب' };
  function specLabel(specs) {
    var arr = Array.isArray(specs) ? specs : (specs ? [specs] : []);
    return arr.map(function (x) { return SPEC_AR[x] || String(x); }).filter(Boolean).join(' · ');
  }
  function providerRows() {
    var out = [];
    try {
      var D = window.AdamCoach && window.AdamCoach.data;
      var list = (D && typeof D.providers === 'function') ? (D.providers() || []) : [];
      list.forEach(function (p) {
        if (!p) return;
        var id = String(p.email || p.id || '');
        if (!id) return;
        out.push({ id: id, name: String(p.name || id), spec: specLabel(p.specs) });
      });
    } catch (e) {}
    return out;
  }

  function go(k) {
    try { if (window.AdamV6Router && window.AdamV6Router.open(k)) return true; } catch (e) {}
    try { if (window.AdamV6 && window.AdamV6.go) { window.AdamV6.go(k); return true; } } catch (e2) {}
    return false;
  }

  /* الدور الحقيقي: نفس اللي لوحة المدرب بتحسبه — المالك أو متخصص
     specialties فيها coach أو isAdminTeam (من مستند providers).
     قبل ما الحالة تبقى ready بنرجّع false، والزرار بيحاول تاني كل
     نص ثانية (launcher تحت)، فمفيش شريط بيظهر لعميل عادي. */
  function isCoach() {
    try {
      var ac = window.AdamCoach && window.AdamCoach.state;
      if (ac && ac.ready) return !!ac.isCoach;
    } catch (e) {}
    return false;
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------------- ١) شريط أدوات المدرب ---------------- */
  function launcher() {
    if (document.getElementById('dv-fab')) return;
    if (!isCoach()) return;
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'dv-fab';
    fab.className = 'dv-fab';
    fab.setAttribute('aria-label', 'أدوات المدرب');
    fab.innerHTML = GEAR;
    fab.title = 'أدوات المدرب';
    fab.addEventListener('click', function () { openSheet(); });
    document.body.appendChild(fab);
    css();
  }

  function openSheet() {
    closeSheet();
    var wrap = document.createElement('div');
    wrap.id = 'dv-sheet';
    wrap.className = 'dv-sheet';
    var adminOk = false;
    try {
      var st = window.AdamCoach && window.AdamCoach.state;
      adminOk = !!(st && st.ready && (st.isAdmin || st.isCoach)) ||
        /^dra3nany@gmail\.com$/i.test(String(window.__ADAM_USER_EMAIL || ''));
    } catch (eA) {}
    var rows = DOORS.filter(function (d) { return !d.admin || adminOk; }).map(function (d) {
      return '<button type="button" class="dv-row" data-dv-go="' + esc(d.k) + '">' +
        '<span class="dv-rowtext"><b>' + esc(d.t) + '</b><i>' + esc(d.d) + '</i></span>' +
        '<span class="dv-chev">' + CHEV + '</span></button>';
    }).join('');
    wrap.innerHTML = '<div class="dv-panel">' +
        '<div class="dv-head"><b>أدوات المدرب</b>' +
          '<button type="button" class="dv-close" data-dv-close aria-label="اقفل">اقفل</button></div>' +
        '<p class="dv-note">نسخة تجريبية — كل باب بيفتح الشاشة الجديدة من غير ما يلمس أي شاشة معتمدة.</p>' +
        '<div class="dv-list">' + rows + '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || (e.target.closest && e.target.closest('[data-dv-close]'))) { closeSheet(); return; }
      var b = e.target.closest && e.target.closest('[data-dv-go]');
      if (!b) return;
      var k = b.getAttribute('data-dv-go');
      var door = DOORS.filter(function (d) { return d.k === k; })[0];
      closeSheet();
      if (door && door.guard) { window.ADAMV6_PICK.provider = ''; }
      if (door && door.href) { try { window.location.href = door.href; } catch (eH) {} return; }
      if (door && door.legacy) { openLegacy(door.legacy); return; }
      go(k);
    });
  }

  /* فتح شاشة قديمة من غير ما v6 يمنعها: بنشيل v6-on ونظهر زرار الرجوع للتصميم الجديد. */
  function openLegacy(btnId) {
    try {
      var b = document.getElementById(btnId);
      if (!b) return false;
      window.__ADAM_V6_LATCH = true;   /* متخدش الشاشة منه لحد ما يدوس «التصميم الجديد» */
      document.body.classList.remove('v6-on');
      var host = document.getElementById('adam-v6-mount');
      if (host) host.hidden = true;
      var back = document.getElementById('adam-v6-back');
      if (back) back.hidden = false;
      b.click();
      return true;
    } catch (e) { return false; }
  }

  function closeSheet() {
    var s = document.getElementById('dv-sheet');
    if (s) s.remove();
  }

  /* ---------------- ٢) حارس «ملف متخصص» ---------------- */
  var origProvider = R['coach-provider'];

  function pickerView() {
    var list = providerRows();
    var rows = list.map(function (p) {
      return '<button type="button" class="dv-pick" data-dv-pick="' + esc(p.id) + '">' +
        '<b>' + esc(p.name) + '</b><i>' + esc(p.spec) + '</i>' + '<span class="dv-chev">' + CHEV + '</span></button>';
    }).join('');
    var empty = '<p style="margin:0 18px;font-size:12.5px;line-height:1.8;opacity:.7">' +
      'مفيش متخصصين مسجّلين لسه. أول ما حد يتسجّل هيظهر هنا.</p>';
    return '<div class="v6-body dv">' +
      '<div class="dv-head2">' +
        '<div class="dv-toprow">' +
          '<button type="button" class="dv-back" data-dv-back aria-label="رجوع">' + CHEV + '</button>' +
          '<h1>ملف متخصص</h1>' +
        '</div>' +
        '<p>الشاشة دي بتحتاج متخصص محدد</p>' +
      '</div>' +
      (list.length
        ? '<p class="dv-hint">مفيش متخصص مختار، فمش هينفع نفتح بروفايل فاضي. اختار متخصص من القايمة:</p>' +
          '<div class="dv-picks">' + rows + '</div>'
        : empty) +
      '<button type="button" class="dv-all" data-dv-go="coach-providers">افتح قايمة المتخصصين كلها</button>' +
    '</div>';
  }

  if (origProvider) {
    R['coach-provider'] = {
      nav: origProvider.nav || 'today',
      ar: origProvider.ar || 'ملف متخصص',
      en: origProvider.en || 'Coach',
      render: function () {
        if (!window.ADAMV6_PICK.provider) return pickerView();
        return origProvider.render ? origProvider.render() : '';
      },
      onMount: function (root) {
        var back = root.querySelector('[data-dv-back]');
        if (back) back.addEventListener('click', function () { go('coach-providers'); });
        var all = root.querySelector('[data-dv-go]');
        if (all) all.addEventListener('click', function () { go('coach-providers'); });
        Array.prototype.forEach.call(root.querySelectorAll('[data-dv-pick]'), function (b) {
          b.addEventListener('click', function () {
            var id = b.getAttribute('data-dv-pick');
            if (!id) return;
            window.ADAMV6_PICK = window.ADAMV6_PICK || {};
            window.ADAMV6_PICK.provider = id;
            go('coach-provider');
          });
        });
        if (window.ADAMV6_PICK.provider && origProvider.onMount) { try { origProvider.onMount(root); } catch (e) {} }
      }
    };
  }

  /* ---------------- ٣) التقاط صفوف لوحة المدرب ---------------- */
  function rowTarget(el, host) {
    var n = el;
    while (n && n !== host) {
      var em = n.getAttribute && (n.getAttribute('data-email') || n.getAttribute('data-client') || n.getAttribute('data-id'));
      if (em) return { id: em, node: n };
      n = n.parentElement;
    }
    return null;
  }

  document.addEventListener('click', function (e) {
    var host = e.target.closest && e.target.closest('.v6-modhost[data-mod]');
    if (!host) return;
    var mod = host.getAttribute('data-mod');
    var hit = rowTarget(e.target, host);
    if (!hit) return;
    if (mod === 'coach-clients' || mod === 'coach-client') {
      window.ADAMV6_PICK.client = hit.id;
      go('coach-program-edit');
    } else if (mod === 'classes' || mod === 'classes-coach' || mod === 'coach-squads') {
      go('class-detail');
    } else if (mod === 'coach-providers') {
      window.ADAMV6_PICK.provider = hit.id;
      go('coach-provider');
    }
  }, true);

  /* زرار «جرّب تاني» بتاع الباب اللي فشل */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-dv-retry]');
    if (b) { var k = b.getAttribute('data-dv-retry'); if (go(k)) afterDoor(k); return; }
    var l = e.target.closest && e.target.closest('[data-dv-relegacy]');
    if (l) { var p = document.getElementById('open-admin-panel-btn'); if (p) { p.click(); afterLegacy(); } }
  }, true);

  /* ---------------- ستايل ---------------- */
  function css() {
    var old = document.getElementById('dv-css');
    if (old) old.remove();
    var st = document.createElement('style');
    st.id = 'dv-css';
    st.textContent = [
      '.dv-fab{position:fixed;inset-inline-start:12px;bottom:86px;z-index:9995;display:inline-flex;align-items:center;justify-content:center;appearance:none;background:rgba(18,20,24,.9);border:1px solid rgba(60,232,132,.35);color:#8df0b6;padding:0;width:44px;height:44px;border-radius:50%;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 8px 24px rgba(0,0,0,.35);opacity:.85}',
      '.dv-fab:hover{opacity:1}',
      /* الزرار بتاعنا يظهر بس على واجهة v6. على أي شاشة قديمة (باني البرنامج،
         لوحة التحكم، شاشة العميل) بيختفي، عشان مفيش حاجة غريبة تطلع فوق شغله. */
      'body:not(.v6-on) .dv-fab{display:none!important}',
      '.dv-sheet{position:fixed;inset:0;z-index:9500;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}',
      '.dv-panel{width:100%;max-height:82vh;overflow:auto;background:#12141a;border-top-left-radius:22px;border-top-right-radius:22px;padding:16px 16px 22px;direction:rtl;box-shadow:0 -12px 40px rgba(0,0,0,.5)}',
      '.dv-head{display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.dv-head b{font-size:15px}',
      '.dv-close{appearance:none;background:none;border:1px solid rgba(255,255,255,.16);color:inherit;font:inherit;font-size:11.5px;padding:7px 12px;border-radius:999px;cursor:pointer}',
      '.dv-note{margin:8px 0 12px;font-size:11px;line-height:1.7;opacity:.55}',
      '.dv-list{display:flex;flex-direction:column;gap:8px}',
      '.dv-row{display:flex;align-items:center;gap:10px;width:100%;text-align:start;appearance:none;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);color:inherit;font:inherit;padding:11px 12px;border-radius:14px;cursor:pointer}',
      '.dv-rowtext{flex:1 1 auto;min-width:0}',
      '.dv-rowtext b{display:block;font-size:13px}',
      '.dv-rowtext i{display:block;font-style:normal;font-size:10.5px;opacity:.5;margin-top:3px}',
      '.dv-chev{opacity:.35;display:inline-flex;flex:0 0 auto}',
      '.dv{direction:rtl;padding:0 0 28px}',
      '.dv-head2{padding:18px 18px 4px}',
      '.dv-toprow{display:flex;align-items:center;gap:10px}',
      '.dv-back{appearance:none;background:none;border:0;color:inherit;padding:2px;cursor:pointer;opacity:.72;display:inline-flex;flex:0 0 auto}',
      '.dv-toprow h1{margin:0;font-size:22px;font-weight:800;flex:1 1 auto;text-align:start}',
      '.dv-head2 p{margin:6px 0 0;font-size:12px;opacity:.62}',
      '.dv-sample{display:inline-block;padding:1px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-size:10.5px;opacity:.8}',
      '.dv-hint{margin:12px 18px 10px;font-size:11.5px;line-height:1.8;opacity:.6}',
      '.dv-picks{display:flex;flex-direction:column;gap:8px;padding:0 18px}',
      '.dv-pick{display:flex;align-items:center;gap:10px;appearance:none;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);color:inherit;font:inherit;padding:13px;border-radius:14px;cursor:pointer;text-align:start}',
      '.dv-pick b{font-size:13.5px;flex:0 0 auto}',
      '.dv-pick i{font-style:normal;font-size:11px;opacity:.5;flex:1 1 auto;text-align:end}',
      '.dv-retry{margin:24px 18px;padding:16px;border:1px dashed rgba(255,255,255,.22);border-radius:14px;text-align:center;direction:rtl}',
      '.dv-retry p{margin:0 0 12px;font-size:12px;line-height:1.8;opacity:.7}',
      '.dv-retry-btn{appearance:none;background:rgba(60,232,132,.12);border:1px solid rgba(60,232,132,.4);color:#8df0b6;font:inherit;font-size:12.5px;padding:10px 18px;border-radius:999px;cursor:pointer}',
      '.dv-all{display:block;width:calc(100% - 36px);margin:14px 18px 0;appearance:none;background:none;border:1px dashed rgba(255,255,255,.2);color:inherit;font:inherit;font-size:12px;padding:11px;border-radius:13px;cursor:pointer}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- الدوال اللي كانت بتتنادى ومش متعرّفة (كانت بتوقع الصفحة) ----------
     guardProvider / afterDoor / afterLegacy كانوا بيتنادوا في الملف ده ومفيش
     تعريف لهم في أي ملف متشحّن، فكان كل نداء بيرمي ReferenceError ويوقف
     الإنترفال. التعريفات دي بتمنع الرمي خالص. */
  function guardProvider() {
    /* مش مدرب؟ يبقى الزرار والدرج مالهمش لازمة — بنشيلهم. أي خطأ هنا ميتسربش. */
    try {
      if (isCoach()) return;
      var fab = document.getElementById('dv-fab');
      if (fab && fab.parentNode) fab.parentNode.removeChild(fab);
      var sh = document.getElementById('dv-sheet');
      if (sh && sh.parentNode) sh.parentNode.removeChild(sh);
    } catch (eG) {}
  }

  function afterDoor(k) {
    /* go() فتحت الشاشة القديمة — بنقفل الدرج بعدها */
    try { closeSheet(); } catch (eD) {}
  }

  function afterLegacy() {
    try { closeSheet(); } catch (eL) {}
  }

  /* الشريط بيظهر لما الشل يتحمّل، وبيقعد مع التنقل */
  css();
  launcher();
  var tries = 0;
  var t = setInterval(function () {
    /* finally: أي استثناء جوه التكّة ميسيبش الإنترفال شغّال للأبد */
    try {
      launcher();
      guardProvider();
    } catch (eTick) {
      try { if (window.console && console.warn) console.warn('[adam-v6-doors] tick', eTick && eTick.message); } catch (eW) {}
    } finally {
      if (++tries > 40) clearInterval(t);
    }
  }, 500);
  /* دور المدرب بيتحدد بعد ما جسر البيانات يخلص — بنفضل نراقب بدل ما نسيبها
     على أول 20 ثانية بس. لو الحساب مش مدرب، launcher() بترجع من غير ما تعمل حاجة. */
  window.addEventListener('adam:auth', function () { launcher(); });
  var late = 0;
  var t2 = setInterval(function () {
    try {
      launcher();
    } catch (eTick2) {
      try { if (window.console && console.warn) console.warn('[adam-v6-doors] tick2', eTick2 && eTick2.message); } catch (eW2) {}
    } finally {
      if (document.getElementById('dv-fab') || ++late > 90) clearInterval(t2);
    }
  }, 1000);
  /* دور المدرب بيتحدد بعد ما جسر البيانات يخلص — بنفضل نراقب بدل ما نسيبها
     على أول 20 ثانية بس. لو الحساب مش مدرب، launcher() بترجع من غير ما تعمل حاجة. */
  window.addEventListener('adam:auth', function () { launcher(); });
  var late = 0;
  var t2 = setInterval(function () {
    try {
      launcher();
    } catch (eTick2) {
      try { if (window.console && console.warn) console.warn('[adam-v6-doors] tick2', eTick2 && eTick2.message); } catch (eW2) {}
    } finally {
      if (document.getElementById('dv-fab') || ++late > 90) clearInterval(t2);
    }
  }, 1000);

  window.AdamV6Doors = { open: openSheet, doors: DOORS };
})();
