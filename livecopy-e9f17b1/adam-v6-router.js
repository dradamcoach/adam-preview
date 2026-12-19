/* ============================================================
   ADAM+ v6 — طبقة وصل الشاشات الخارجية
   ------------------------------------------------------------
   بتقرا window.ADAMV6_SCREENS (اللي كل ملف شاشة بيسجّل نفسه فيه
   لحظة تحميله) وبتوصلها براوتر AdamV6:

     AdamV6.go('plan')  →  ترسم هيكل v6 بنفس التبويب، وبتستبدل الجسم
                           بـ render(ctx) بتاع الشاشة، وبعدها بتنده
                           onMount(body, ctx).

   مابتعملش أي حاجة لو مفيش شاشات مسجّلة. مابتلمسش adam-v6.js.
   ============================================================ */
(function () {
  'use strict';
  var API = window.AdamV6;
  if (!API || typeof API.mount !== 'function' || typeof API.go !== 'function') return;

  var S = {};
  var KEYS = [];
  /* الموديولات بتوصل بعد الراوتر، وبعضها بيستبدل الكائن نفسه — فبنقرا
     window.ADAMV6_SCREENS من جديد في كل مرة بدل ما نمسك نسخة قديمة. */
  function refresh() {
    var ext = window.ADAMV6_SCREENS || {};
    for (var k in ext) {
      if (Object.prototype.hasOwnProperty.call(ext, k) && ext[k]) S[k] = ext[k];
    }
    KEYS = Object.keys(S);
    return KEYS.length;
  }
  refresh();

  var host = null;
  var paintedOnce = {};
  /* آخر شاشة رسمتها طبقة الرئيسية — بنستخدمها نهدّي مراقبها
     لما نرسم شاشة خارجية فوقها (v6 render بيعيد بناء .v6-body) */
  var homeName = '';
  /* مراقب طبقة الرئيسية: بيرسم شاشتها فوق أي تغيير في الهيكل. بنمسكه
     عشان نوقفه وهو مش شغّال، ونرجّعه لما نرجع لشاشة من شاشاته. */
  var homeObserver = null;

  function setHomeGuard(on) {
    if (!homeObserver || !host) return;
    try {
      if (on) homeObserver.observe(host, { childList: true, subtree: true });
      else homeObserver.disconnect();
    } catch (e) {}
  }
  /* شاشات من غير شريط تنقّل (دخول/تسجيل/ترحيب): الشاشة بتعلّم على نفسها
     بكلاس c-nonav، فبنرفعه على هيكل v6 عشان قواعد الـCSS بتاعتهم تمسك
     (.c-nonav .v6-nav مخفي + .v6-body من غير حشو سفلي). */
  /* الشاشات اللي مالهاش شريط تنقّل (دخول/تسجيل/ترحيب/استرجاع) */
  var NO_NAV = { 'c-welcome': 1, 'c-login': 1, 'c-signup': 1, 'c-verify': 1,
    'c-loadfail': 1, 'c-trial': 1, 'c-form': 1 };

  function setNoNav(on) {
    if (host && host.classList) host.classList.toggle('c-nonav', !!on);
  }

  var origMount = API.mount;
  var origGo = API.go;

  function ctxNow() {
    var st = API.state || {};
    /* الشاشات بتحتاج تعيد رسم نفسها لما بياناتها توصل (refresh) وتنقل
       لشاشة تانية (go) — من غيرهم أي تحميل غير متزامن بيفضل معلّق. */
    return { data: st.data || {}, state: st,
      refresh: function () { if (st.screen && S[st.screen]) paint(st.screen); },
      go: function (key, nav) { return API.go(key, nav); } };
  }

  /* الشاشة الأساسية من v6 اللي بنرسم هيكلها عشان التبويب يبقى صح */
  function baseOf(nav) {
    if (nav === 'classes') return 'home';
    if (nav === 'train') return 'muscle';
    if (nav === 'progress') return 'progress';
    if (nav === 'food') return 'food';
    if (nav === 'team') return 'team';
    return 'home';
  }

  function syncNav(navKey) {
    if (!host) return;
    var items = host.querySelectorAll('.v6-nav-item');
    for (var i = 0; i < items.length; i++) {
      items[i].classList.toggle('on', items[i].getAttribute('data-nav') === navKey);
    }
    var glow = host.querySelector('.v6-nav-glow');
    if (glow) glow.style.display = items.length ? '' : 'none';
  }

  function paint(key) {
    var sc = S[key];
    if (!sc || !host) return false;
    var body = host.querySelector('.v6-body');
    if (!body) return false;
    var c = ctxNow();
    /* طبقة الرئيسية عندها مراقب بيرسم شاشتها لو data-vh-screen مش مطابق.
       بنحفظ القيمة ونرجّعها بعد الرسم عشان مراقبها مايدوسش على الشاشة الخارجية. */
    var vhKeep = body.getAttribute('data-vh-screen') || homeName;
    try {
      body.innerHTML = sc.render(c) || '';
    } catch (e) {
      console.error('[adam-v6] الشاشة «' + key + '» فشلت في الرندر: ' + (e && e.message));
      return false;
    }
    body.setAttribute('data-xscreen', key);
    if (vhKeep) body.setAttribute('data-vh-screen', vhKeep);
    /* الموديول بيعرف هو فين من state.screen */
    if (API.state) API.state.screen = key;
    /* رندر تاني مرة واحدة بس (بعض الشاشات بتغيّر حالتها أول رسم)،
       ولازم يكون قبل onMount — الرندر بيمسح العناصر، ولو حصل بعده
       بيرمي الـlisteners اللي onMount لسه مركّبها. */
    if (!paintedOnce[key]) {
      paintedOnce[key] = true;
      try { body.innerHTML = sc.render(c) || ''; } catch (e3) {}
    }
    if (typeof sc.onMount === 'function') {
      try { sc.onMount(body, c); } catch (e2) {
        console.error('[adam-v6] onMount للشاشة «' + key + '» فشل: ' + (e2 && e2.message));
      }
    }
    syncNav(navOf(key));
    setNoNav(!!NO_NAV[key] || !!body.querySelector('.c-nonav'));
    return true;
  }

  /* طبقة الرئيسية بتسجّل شاشاتها في نفس السجل المشترك، فبنعرف شاشاتها
     من DEFS بتاعها (مصفوفة [key, nav, ar, en, fn]) مش من السجل. */
  function homeOwns(key) {
    var H = window.AdamV6Home;
    if (!H || !H.defs) return false;
    var d = H.defs;
    if (Object.prototype.toString.call(d) === '[object Array]') {
      for (var i = 0; i < d.length; i++) {
        if (d[i] && (d[i][0] === key || d[i].key === key)) return true;
      }
      return false;
    }
    return !!d[key];
  }

  /* شاشات الموديولات بترسم أزرار تنقّل (data-next / data-go / data-back) بعد
     ما الكور عمل wire، فمفيش حد بيمسكها وتبقى أزرار ميتة. بنمسكها بالتفويض
     هنا، وبس لما يكون الجسم مرسوم لموديول (data-xscreen = الشاشة الحالية). */
  var navDelegated = false;
  function wireNavDelegation() {
    if (navDelegated) return;
    navDelegated = true;
    document.addEventListener('click', function (e) {
      var body = host && host.querySelector('.v6-body');
      if (!body) return;
      var painted = body.getAttribute('data-xscreen') || '';
      var cur = (API.state || {}).screen || '';
      if (!painted || painted !== cur) return;
      var t = e.target;
      while (t && t !== document && !(t.getAttribute && (t.getAttribute('data-next') || t.getAttribute('data-go') || t.getAttribute('data-back')))) t = t.parentNode;
      if (!t || t === document || !body.contains(t)) return;
      var key = t.getAttribute('data-next') || t.getAttribute('data-go') || t.getAttribute('data-back');
      if (!key) return;
      e.preventDefault();
      e.stopPropagation();
      API.go(key);
    }, true);
  }

  function open(key) {
    refresh();
    var sc = S[key];
    if (!sc) return false;
    /* طبقة الرئيسية عندها بياناتها ومراقبها الخاص، فنسيبها هي اللي ترسم
       شاشاتها؛ إحنا بنرسم بس اللي مش بتاعها (خطتك/مكتبتي/الحاسبات). */
    var H = window.AdamV6Home;
    /* بس الشاشات اللي طبقة الرئيسية بتملكها فعلًا (DEFS) — غير كده H.go بترمي على الرئيسية */
    var navKey = navOf(key);
    if (H && homeOwns(key) && typeof H.go === 'function') {
      setNoNav(false);
      homeName = key;
      setHomeGuard(true);
      origGo.call(API, baseOf(navKey), navKey);
      try { H.go(key); return true; } catch (e) { /* نكمّل بمسارنا */ }
    }
    origGo.call(API, baseOf(navKey), navKey);
    return paint(key);
  }

  /* أسماء قديمة لسه بيتنادى بيها في التطبيق → الاسم المسجّل في v6 */
  /* complaints مالهاش شاشة مسجّلة في v6 لحد دلوقتي → بيقع على شاشة «لسه بتتحوّل» */
  var ALIAS = { store: 'c-store', calc: 'calculators', sub: 'c-subscription',
    training: 'sport', chat: 'soc-chat', complaints: 'soc-complaints',
    muscle: 'muscle2', progress: 'progress2', food: 'nutrition',
    complete: 'done', team: 'soc-team' };

  /* تبويب الشريط السفلي لشاشة مسجّلة مش بتعلن nav بنفسها */
  var NAV_OVERRIDE = { muscle2: 'train', done: 'train', nutrition: 'food' };
  function navOf(key) {
    var sc = S[key];
    return (sc && sc.nav) || NAV_OVERRIDE[key] || '';
  }

  /* شاشات v6 الداخلية — عشان ما نطلعش تحذير على شاشة معروفة */
  var INTERNAL = { home: 1, muscle: 1, sport: 1, tools: 1, workout: 1, complete: 1,
    progress: 1, food: 1, team: 1, library: 1, recipes: 1, stretch: 1, profile: 1 };

  /* مفتاح مش مسجّل: نقول للمستخدم إن الشاشة لسه بتتحوّل بدل ما نرجّعه
     للرئيسية بهدوء ويحس إن دوسه ضاع */
  function notice(key) {
    setHomeGuard(false);
    setNoNav(false);
    origGo.call(API, 'home', 'today');
    var body = host && host.querySelector('.v6-body');
    if (!body) return API;
    body.innerHTML = '<div style="padding:32px 20px;text-align:center;direction:rtl">' +
      '<div style="margin-bottom:16px"><svg width="46" height="46" viewBox="0 0 24 24" fill="none" ' +
        'stroke="#3ce884" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
        '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3.2 2.1"/></svg></div>' +
      '<div style="font-size:19px;font-weight:700;margin-bottom:8px">هذه الشاشة قيد التحويل</div>' +
      '<div style="font-size:14px;opacity:.72;line-height:1.8;margin-bottom:14px">' +
        'ننقل شاشات التطبيق واحدة تلو الأخرى إلى النظام الجديد. هذه الشاشة لم تصل بعد.' +
      '</div>' +
      '<div style="font-size:12px;opacity:.5;margin-bottom:22px">' +
        'كود الشاشة: <b style="font-weight:700;opacity:1">' + (key || '—') + '</b>' +
      '</div>' +
      '<button type="button" onclick="AdamV6.go(\'home\')" ' +
        'style="padding:12px 26px;border-radius:12px;border:0;font:inherit;font-weight:700;cursor:pointer">' +
        'رجوع للرئيسية</button></div>';
    body.setAttribute('data-xscreen', 'notice');
    if (API.state) API.state.screen = 'notice';
    return API;
  }

  function closeModuleLayers() {
    try { if (window.AdamAdminV6 && typeof window.AdamAdminV6.close === 'function') window.AdamAdminV6.close(); } catch (e) {}
    try { if (window.AdamCoach && typeof window.AdamCoach.close === 'function') window.AdamCoach.close(); } catch (e) {}
  }
  API.go = function (screen, nav) {
    closeModuleLayers();
    refresh();
    if (screen && ALIAS[screen]) screen = ALIAS[screen];
    if (S[screen]) { setHomeGuard(homeOwns(screen)); open(screen); return API; }
    if (screen && !INTERNAL[screen]) {
      /* شاشة مش موجودة في أي سجل: تحذير في الكونسول، والتطبيق يفضل شغّال
         على الرئيسية بدل ما يفضل شاشة فاضية */
      try { console.warn('[adam-v6] الشاشة «' + screen + '» غير مسجّلة — عُرضت شاشة «قيد التحويل».'); } catch (e) {}
      return notice(screen);
    }
    /* شاشة v6 داخلية: مراقب طبقة الرئيسية لازم يقف، وإلا بيرسم فوقها */
    setHomeGuard(homeOwns(screen));
    setNoNav(false);
    return origGo.call(API, screen, nav);
  };

  var INTERNAL_NAV = { today: 1, train: 1, progress: 1, food: 1, team: 1 };

  /* خريطة التنقل: أي تبويب في الشريط بيوصل لشاشة خارجية مسجّلة بنفس الـnav */
  function navScreen(id) {
    refresh();
    if (S[id]) return id;
    for (var i = 0; i < KEYS.length; i++) {
      if (S[KEYS[i]].nav === id) return KEYS[i];
    }
    return '';
  }

  API.mount = function (el, o) {
    host = el;
    refresh();
    wireNavDelegation();
    var oo = o || {};
    var prevNav = oo.onNav;
    oo.onNav = function (id) {
      var k = navScreen(id);
      if (k) { open(k); return false; }
      if (!INTERNAL_NAV[id]) {
        try { console.warn('[adam-v6] التبويب «' + id + '» غير موصول بأي شاشة مسجّلة — لا شيء يُفتح.'); } catch (e) {}
      }
      if (typeof prevNav === 'function') return prevNav(id);
      return undefined;
    };
    origMount.call(API, el, oo);
    watch();
    decorate();
    return API;
  };

  /* ---------- المفاتيح القديمة اللي ليها مقابل في شاشات العميل ----------
     صفوف شاشة «حسابي» بتشيل data-old بالمفاتيح القديمة، والضغط عليها بيروح
     للتطبيق القديم. هنا بنحوّل الأربعة دول للشاشات الجديدة قبل أي معالج تاني
     (مرحلة الالتقاط)، وبنسيب أي مفتاح مش في الخريطة يمشي في مساره الأصلي. */
  var OLD_MAP = { profile: 'c-profile', store: 'c-store', subscription: 'c-subscription', team: 'c-team' };

  function aliasClick(ev) {
    var t = ev && ev.target;
    if (!t || !t.closest) return;
    var el = t.closest('[data-old]');
    if (!el) return;
    var k = el.getAttribute('data-old');
    var to = OLD_MAP[k];
    if (!to) return;
    refresh();
    if (!S[to]) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
    setHomeGuard(false);
    open(to);
  }
  try { document.addEventListener('click', aliasClick, true); } catch (eA) {}

  /* ---------- شاشات باني برنامج المدرب ----------
     الموديول بيرجّع HTML بس (render(name)) ومابيرسمش بنفسه، والتنقّل جوّاه
     بيطلع خطّافات (onSave/onEdit/onBack…). هنا بنسجّل شاشاته في نفس السجل
     وبنوصّل الخطّافات على راوتر الشاشات. */
  function wireCoachProgram() {
    var CP = window.ADAM_COACH;
    if (!CP || !CP.screens || CP.__wired) return false;
    CP.__wired = true;
    Object.keys(CP.screens).forEach(function (n) {
      window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
      window.ADAMV6_SCREENS[n] = {
        render: function () { return CP.render(n); },
        onMount: function () {}
      };
    });
    refresh();
    var go = function (k) { if (S[k]) open(k); };
    var repaint = function () {
      var cur = (API.state && API.state.screen) || 'coachBuild';
      if (S[cur]) open(cur);
    };
    CP.onSave = function () { go('coachSave'); };
    CP.onEdit = function () { go('coachBuild'); };
    CP.onBack = function () { go('coachBuild'); };
    CP.onBuild = function () { go('coachBuild'); };
    CP.onPick = function () { go('coachPick'); };
    CP.onPreview = function () { go('coachSave'); };
    CP.rerender = repaint;
    CP.onToggle = repaint;
    /* فتح يوم من شاشة الأسبوع: الموديول بيهيّئ S.day قبل النداء، فبننقل لمحرّر اليوم. */
    CP.onOpenDay = function () { go('coachBuild'); };
    /* حفظ الأسبوع: مفيش مخزن لبرنامج الفريق لسه. بنقول للمدرب بصراحة بدل نجاح وهمي. */
    CP.onWeekSave = function () {
      var el = document.createElement('div');
      el.setAttribute('role', 'status');
      el.textContent = 'حفظ الأسبوع يحتاج ربط قاعدة بيانات الفريق. البرنامج المعروض بيانات تجريبية.';
      el.style.cssText = 'position:fixed;inset-inline:12px;bottom:88px;z-index:9999;' +
        'background:#12202f;color:#eaf3ff;border:1px solid #2a4a66;border-radius:12px;' +
        'padding:10px 14px;font:14px/1.6 Cairo,system-ui,sans-serif;text-align:center;' +
        'box-shadow:0 8px 24px rgba(0,0,0,.35)';
      document.body.appendChild(el);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 5000);
    };
    return true;
  }
  wireCoachProgram();
  window.addEventListener('load', function () { wireCoachProgram(); });

  /* شاشات الموديولات اللي بترسم في طبقتها الخاصة (الأدمن والكوتش): بنسجّلها في
     نفس السجل باسم مميّز عشان تبقى قابلة للوصول، والرسم بيفتح طبقتها.
     مابنغلبش أي شاشة موجودة أصلًا في السجل. */
  function regModuleScreen(key, ar, en, openFn) {
    window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
    if (window.ADAMV6_SCREENS[key]) return false;
    window.ADAMV6_SCREENS[key] = {
      nav: 'today',
      ar: ar,
      en: en,
      render: function () { return '<div class="v6-modhost" data-mod="' + key + '"></div>'; },
      onMount: function () {
        try { openFn(); } catch (e) { if (window.console) console.error('[v6] ' + key, e); }
      }
    };
    return true;
  }
  var ADM_AR = {
    exercises: 'مكتبة التمارين', foods: 'مكتبة الأغذية', supplements: 'مكتبة المكملات',
    sports: 'مكتبة الرياضة', tasks: 'مركز المهام', team: 'الفريق',
    plan: 'المخطط الموسمي', admin: 'لوحة التحكم'
  };
  function wireAdminScreens() {
    var A = window.AdamAdminV6;
    if (!A || A.__wiredV6 || typeof A.__screens !== 'function') return false;
    A.__wiredV6 = true;
    A.__screens().forEach(function (n) {
      regModuleScreen('adm-' + n, ADM_AR[n] || n, 'Admin', function () { A.open(n); });
    });
    return true;
  }
  var COACH_ROUTES = {
    clients: 'عملاء المدرب', adherence: 'الالتزام', today: 'اليوم', squads: 'الفرق',
    advisor: 'المستشار', providers: 'المتخصصون', provider: 'ملف متخصص', client: 'برنامج عميل'
  };
  function wireCoachScreens() {
    var C = window.AdamCoach;
    if (!C || C.__wiredV6 || typeof C.open !== 'function') return false;
    C.__wiredV6 = true;
    Object.keys(COACH_ROUTES).forEach(function (r) {
      regModuleScreen('coach-' + r, COACH_ROUTES[r], 'Coach', function () { C.open(r); });
    });
    return true;
  }
  wireAdminScreens();
  wireCoachScreens();
  window.addEventListener('load', function () { wireAdminScreens(); wireCoachScreens(); });

  /* مداخل الشاشات: زر في التبويب اللي الشاشة بتعلن عنه */
  function entryFor(nav) {
    var out = [];
    for (var i = 0; i < KEYS.length; i++) {
      if (S[KEYS[i]].nav === nav) out.push(KEYS[i]);
    }
    return out;
  }

  function decorate() {
    if (!host) return;
    refresh();
    var st = API.state || {};
    if (S[st.screen]) return;              /* إحنا جوه شاشة خارجية */
    var nav = st.nav || 'today';
    var keys = entryFor(nav);
    if (!keys.length) return;
    var body = host.querySelector('.v6-body');
    if (!body || body.querySelector('.v6-xentry')) return;
    var en = st.lang === 'en';
    var row = document.createElement('div');
    row.className = 'v6-xentry';
    keys.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-xscreen-open', k);
      b.textContent = en ? (S[k].en || k) : (S[k].ar || k);
      b.addEventListener('click', function () { open(k); });
      row.appendChild(b);
    });
    /* المداخل تحت التحية، مش فوقها */
    var hello = body.querySelector('.v6-hello');
    if (hello && hello.parentNode === body) body.insertBefore(row, hello.nextSibling);
    else body.insertBefore(row, body.firstChild);
  }

  /* كل رندر لـ v6 بيعدّي من هنا: لو الشاشة خارجية بنرسمها، ولو لأ بنحط المداخل */
  var queued = false;
  function watch() {
    if (!host || !window.MutationObserver) return;
    var mo = new MutationObserver(function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () {
        queued = false;
        if (!host) return;
        var st = API.state || {};
        if (S[st.screen]) {
          var body = host.querySelector('.v6-body');
          if (body && body.getAttribute('data-xscreen') !== st.screen) paint(st.screen);
        } else {
          decorate();
        }
      });
    });
    mo.observe(host, { childList: true, subtree: true });
  }

  /* تركيب طبقة الرئيسية فوق هيكل v6 اللي اتركّب خلاص، من غير ما نعيد تركيب v6
     (إعادة التركيب بتمسح الـhooks اللي التطبيق باعتها). */
  function mountHome(el, o) {
    var H = window.AdamV6Home;
    if (!H || typeof H.mount !== 'function') return false;
    homeName = (o && o.screen) || 'home-layer';
    /* بنمسك المراقب اللي طبقة الرئيسية بتنشئه جوه mount */
    var RealMO = window.MutationObserver;
    if (RealMO) {
      window.MutationObserver = function (cb, opts) {
        var inst = new RealMO(cb, opts);
        homeObserver = inst;
        return inst;
      };
    }
    var real = window.AdamV6.mount;
    window.AdamV6.mount = function () { return window.AdamV6; };
    try { H.mount(el, o || {}); } catch (e) {
      console.error('[adam-v6] طبقة الرئيسية فشلت: ' + (e && e.message));
      return false;
    } finally {
      window.AdamV6.mount = real;
      if (RealMO) window.MutationObserver = RealMO;
    }
    return true;
  }

  /* شاشات الحجوزات بتنادي ADAMV6_BOOK_HOOKS.go(target, item) للرجوع والتنقل.
     بنجرّب شاشات الوكلا الأول، وبعدها شاشات v6 نفسها، وبعدها الرئيسية. */
  window.ADAMV6_BOOK_HOOKS = {
    go: function (target, item) {
      var t = String(target == null ? '' : target).trim();
      var nav = String(item == null ? '' : item).trim();
      if (t) {
        try { if (open(t) !== false) return true; } catch (e) {}
        if ((S[t] || INTERNAL[t]) && window.AdamV6 && typeof window.AdamV6.go === 'function') {
          try { window.AdamV6.go(t, nav); return true; } catch (e2) {}
        }
      }
      if (window.AdamV6 && typeof window.AdamV6.go === 'function') {
        try { window.AdamV6.go('home', nav || 'today'); return true; } catch (e3) {}
      }
      return false;
    }
  };

  /* شاشات الكور المدمجة في adam-v6.js — مش في ADAMV6_SCREENS */
  var CORE = { home:1, library:1, team:1, sport:1, session:1, done:1, log:1,
               profile:1, recipes:1, stretch:1, tools:1, workout:1, complete:1,
               tests:1, checkins:1, measure:1, devices:1, inbody:1, photos:1,
               equipment:1, makeworkout:1, rehab:1, physio:1, hub:1,
               adherence:1, supplements:1, clearance:1, coach:1, coaches:1,
               progress2:1, muscle2:1, nutrition:1, plan:1, mylib:1, calculators:1 };

  var OLD_TO_V6 = {
    'welcome':'c-welcome', 'login':'c-login', 'signup':'c-signup',
    'verify':'c-verify', 'trial-ended':'c-trial', 'load-error':'c-loadfail',
    'onboarding':'c-form',
    'client-profile':'c-profile', 'subscription':'c-subscription',
    'provider-subscription':'c-provider-sub', 'provider-home':'c-provider',
    'providers':'c-specialists',
    'bookings':'bookings', 'classes':'classes', 'class-detail':'classdetail',
    'notif':'notif', 'complaints':'soc-complaints',
    'chat-inbox':'soc-chat', 'chat':'soc-thread',
    'squads':'soc-squads', 'squad':'soc-team', 'team':'team',
    'admin-panel':'adm-admin', 'admin':'adm-admin', 'coach':'coach',
    'plan':'plan', 'mylib':'mylib', 'calculators':'calculators',
    'library':'library', 'hub':'hub', 'team-view':'team',
    'injury':'injury', 'med-library':'medlib', 'rehab':'rehab', 'physio':'physio',
    'calc':'calculators', 'calculators':'calculators',
    'food':'c-food-lib', 'clients':'clients',
    'progress':'progress2', 'adherence':'adherence',
    'supplements':'supplements', 'clearance':'clearance'
  };

  /* المدخل الواحد لكل الشاشات القديمة: مسجّل → open، كور → go، غير كده false
     فالصف القديم يفضل شغال. أي عطل = false، وممنوع شاشة بيضا: لو الشاشة ما
     رسمتش أي حاجة مرئية بنرجع false فالقديم يفضل ظاهر. */
  window.__adamV6ForOld = function (key) {
    /* المفتاح القديم نفسه لو هو شاشة v6 حقيقية (زي profile) — من غير اختراع */
    var to = OLD_TO_V6[key];
    if (!to) {
      var r0 = window.ADAMV6_SCREENS || {};
      if (CORE[key] || r0[key]) to = key;
    }
    if (!to) return false;
    try {
      var reg = window.ADAMV6_SCREENS || {};
      var host = document.getElementById('adam-v6-mount');
      var fp = function () {
        if (!host) return '0:0';
        return (host.innerText || '').length + ':' + host.querySelectorAll('*').length;
      };
      var st0 = (window.AdamV6 && window.AdamV6.state) || {};
      var s0 = st0.screen;
      var before = fp();
      if (reg[to] && window.AdamV6Router && typeof window.AdamV6Router.open === 'function') {
        if (!window.AdamV6Router.open(to)) return false;
      } else if (CORE[to] && window.AdamV6 && typeof window.AdamV6.go === 'function') {
        window.AdamV6.go(to);
      } else {
        return false;
      }
      var st = (window.AdamV6 && window.AdamV6.state) || {};
      if (st.screen === to) return true;
      if (st.screen && st.screen !== s0) return true;
      if (document.querySelector('[data-vh-screen="' + to + '"]')) return true;
      /* ما فيش شاشة اتغيّرت ولا ماركر — يبقى ما رسمتش حاجة: نرجع للقديم */
      if (host && fp() !== before) return true;
      return false;
    } catch (e) { return false; }
  };

  window.AdamV6Router = {
    open: open,
    mountHome: mountHome,
    screens: function () { return KEYS.slice(); },
    oldMap: function () { return OLD_TO_V6; },
    coreMap: function () { return CORE; }
  };
  try { console.log('[adam-v6] وصلت ' + KEYS.length + ' شاشة: ' + KEYS.join(', ')); } catch (e) {}

  /* ================= B10: باني البرنامج بياخد عميل حقيقي =================
     إضافة في الراوتر: شاشات الموديول بتتسجّل هنا، فبنلفّها بمنتقي العملاء
     ونحمّل برنامج العميل الحقيقي قبل ما الموديول يرسم. مفيش سطر من الموديول
     نفسه اتغيّر. */
  (function () {
    var X = window.AdamV6CoachExtras, CP = window.ADAM_COACH;
    if (!X || !X.wrap || !CP || !CP.state) return;
    var SEC_AR = [['warmup', 'تسخين'], ['main', 'أساسي'], ['cardio', 'كارديو'], ['mobility', 'حركة'], ['flexibility', 'مرونة']];
    function loadBuilder() {
      var d = (window.AdamCoach && window.AdamCoach.data) || null;
      var em = X.selected();
      if (!d || typeof d.loadProgram !== 'function') return Promise.reject(new Error('no-bridge'));
      var list = (typeof d.clients === 'function') ? (d.clients() || []) : [];
      var c = null;
      for (var i = 0; i < list.length; i++) if (String(list[i].email || '') === String(em)) c = list[i];
      return Promise.resolve(d.loadProgram(em)).then(function (prog) {
        var week = (prog && prog.workouts && Array.isArray(prog.workouts.week)) ? prog.workouts.week : null;
        var S = CP.state;
        S.player = S.player || {};
        S.player.id = em;
        S.player.name = (c && c.name) ? String(c.name) : em;
        S.player.pos = (c && c.sport) ? String(c.sport) : '';
        S.player.img = (c && typeof c.photo === 'string' && /^(data:image\/|https:\/\/)/.test(c.photo)) ? c.photo : '';
        S.player.stats = [];
        var rows = [];
        if (week) {
          SEC_AR.forEach(function (sk) {
            var n = 0;
            week.forEach(function (day) {
              if (day && day.sections && Array.isArray(day.sections[sk[0]])) n += day.sections[sk[0]].length;
            });
            if (n) rows.push({ k: sk[1], v: n + ' تمرين' });
          });
        }
        S.player.rows = rows;
      });
    }
    var names = ['coachPlayer', 'coachBuild', 'coachPick', 'coachSave', 'coachWeek'];
    function connectBuilder() {
      names.forEach(function (n) {
        var sc = window.ADAMV6_SCREENS && window.ADAMV6_SCREENS[n];
        if (sc) X.wrap(sc, 'builder', loadBuilder);
      });
    }
    connectBuilder();
    /* الشاشات بتتسجّل في wireCoachProgram — ولو اتأخّرت لحد load بنعيد المحاولة */
    window.addEventListener('load', connectBuilder);
  })();
})();
