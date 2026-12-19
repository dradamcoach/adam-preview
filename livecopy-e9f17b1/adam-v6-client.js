/* ============================================================
   ADAM v6 — وحدات العميل (مسار العميل الأول)
   ------------------------------------------------------------
   الدخول والتسجيل · الأسئلة والاستمارة · المدربين · الحساب والاشتراك
   ملف مستقل تمامًا:
     • مبيلمسش adam-v6.js ولا adam-v6.css ولا index.html.
     • بيسجّل شاشاته في نقطة وصل واحدة: window.ADAM_V6_EXT[id] = {body, wire}
       (سطرين في adam-v6.js بيفتحوها — مبعوتين في التقرير).
     • ويشتغل كمان لوحده: window.AdamV6Client.mount(el, {screen:'c-welcome'})
   كل شاشة: body() بترجّع HTML جوه .v6-body، و wire(root) بتربط الأزرار.
   ============================================================ */
(function () {
  'use strict';

  /* مكان الملف نفسه — بستخدمه في تحميل بيانات مكتبة الأغذية الحقيقية
     (food-library.js موديول ES في جذر الموقع، ومش بيحط حاجة على window). */
  var SCRIPT_BASE = (function () {
    try {
      var sc = document.currentScript;
      if (sc && sc.src) return sc.src.replace(/[^\/]*$/, '');
    } catch (e) { /* تجاهل */ }
    return '';
  })();

  function ar(v) { return String(v == null ? '' : v); }  /* الأرقام لاتينية 0-9 في التطبيق كله */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------------- حالة الموديول ----------------
     مفيش أي بيانات بتتحفظ هنا غير اللي المستخدم كتبه في الشاشة الحالية. */
  var S = {
    lang: 'ar',
    screen: 'c-welcome',
    auth: { email: '', pw: '', pw2: '' },
    form: {},
    msg: '',
    busy: false,
    onNav: null,
    onSubmit: null      /* بترجّع Promise — التطبيق بيربطها بالـ Firebase */
  };

  var v6state = null, v6render = null, hostEl = null;
  /* جذر ملفات الصور: '' في التطبيق (الصفحة في الجذر)، وأي بادئة عند المعاينة */
  var ASSET = window.ADAM_CLIENT_ASSETS || '';

  function L(a, e) { return S.lang === 'en' ? e : a; }
  function isV6() { return !!(v6state && v6render); }

  /* الشاشات اللي مفيهاش شريط تنقّل */
  var NO_NAV = ['c-welcome', 'c-login', 'c-signup', 'c-verify', 'c-loadfail', 'c-trial', 'c-form'];

  function go(id) {
    S.msg = '';
    if (isV6()) {
      v6state.screen = id;
      if (NO_NAV.indexOf(id) !== -1) v6state.nav = 'none';
      v6render();
    } else {
      S.screen = id;
      renderLocal();
    }
    if (typeof S.onNav === 'function') S.onNav(id);
  }

  function icoBack() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>';
  }
  function icoGoogle() {
    return '<svg class="c-gicon" viewBox="0 0 48 48" aria-hidden="true">' +
      '<path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>' +
      '<path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>' +
      '<path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>' +
      '<path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  }
  function icoApple() {
    return '<svg class="c-gicon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M16.4 12.6c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.7.8-3.4.8-.7 0-1.8-.8-2.9-.8-1.5 0-2.9.9-3.6 2.2-1.6 2.7-.4 6.7 1.1 8.9.7 1.1 1.6 2.3 2.7 2.2 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1.1 2.6-2.2.8-1.2 1.1-2.4 1.2-2.4 0 0-2-.8-2-3.6zM14.3 5.9c.6-.7 1-1.7.9-2.7-.9 0-2 .6-2.6 1.3-.6.6-1 1.6-.9 2.6 1 .1 2-.5 2.6-1.2z"/></svg>';
  }
  function icoMail() {
    return '<svg class="c-gicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3" y="5.5" width="18" height="13" rx="2.4"/><path d="m3.8 7 8.2 6 8.2-6"/></svg>';
  }

  /* ---------------- 1 · صفحة التعريف ---------------- */
  /* الصورة هي الشاشة: شخصية ADAM كاملة العرض وبتذوب في الأرضية،
     رقم واحد كبير (30 يومًا مجانًا)، سطر واحد، وزرار ليموني واحد. */
  function bodyWelcome() {
    /* الشكل المعتمد: صورة ADAM كبيرة، شريط الأدوار الخمسة بخط العصب النابض،
       المسار الرباعي (هدفك/برنامجك/متابعتك/نتيجتك)، وزرارين جنب بعض.
       كل حاجة HTML ثابت — الأنيميشن في strip5.js ولو وقع الشكل بيفضل كامل. */
    var D390 = 'M353.00,11.00L351,11.69L349,12.36L347,12.97L345,13.49L343,13.92L341,14.25L339,14.45L337,14.55L335,14.54L333,14.44L331,14.28L329,14.07L327,13.84L325,13.61L323,13.39L321,13.21L319,13.07L317,12.98L315,12.92L313,12.90L311,12.90L309,12.90L307,12.88L305,12.83L303,12.71L301,12.52L299,12.26L297,11.90L295,11.46L293,10.95L291,10.37L289,9.76L287,9.14L285,8.53L283,7.96L281,7.47L279,7.07L277,6.78L275,6.61L273,6.57L271,6.67L269,6.88L267,7.19L265,7.58L263,8.03L261,8.51L259,9.00L257,9.46L255,9.89L253,10.27L251,10.58L249,10.82L247,11.01L245,11.14L243,11.24L241,11.32L239,11.40L237,11.50L235,11.64L233,11.82L231,12.06L229,12.36L227,12.72L225,13.11L223,13.53L221,13.96L219,14.36L217,14.72L215,15.01L213,15.20L211,15.29L209,15.25L207,15.09L205,14.80L203,14.40L201,13.90L199,13.31L197,12.68L195,12.03L193,11.38L191,10.76L189,10.20L187,9.71L185,9.31L183,9.01L181,8.80L179,8.67L177,8.62L175,8.62L173,8.66L171,8.71L169,8.76L167,8.79L165,8.78L163,8.73L161,8.64L159,8.51L157,8.35L155,8.19L153,8.03L151,7.90L149,7.83L147,7.83L145,7.92L143,8.11L141,8.41L139,8.82L137,9.32L135,9.91L133,10.56L131,11.24L129,11.93L127,12.60L125,13.22L123,13.77L121,14.21L119,14.55L117,14.77L115,14.87L113,14.85L111,14.74L109,14.55L107,14.29L105,14.00L103,13.69L101,13.40L99,13.13L97,12.90L95,12.72L93,12.59L91,12.50L89,12.44L87,12.40L85,12.36L83,12.29L81,12.19L79,12.03L77,11.80L75,11.49L73,11.11L71,10.65L69,10.13L67,9.57L65,8.99L63,8.41L61,7.87L59,7.39L57,7.00L55,6.71L53,6.55L51,6.51L49,6.60L47,6.82L45,7.15L43,7.57L41,8.06L39,8.59L37,9.13';
    var roles = [
      ['role2-training.png', L('تدريب', 'Training')],
      ['role2-rehab-B.png', L('تأهيل', 'Rehab')],
      ['role2-nutrition.png', L('تغذية', 'Nutrition')],
      ['role2-medical.png', L('استشارة طبية', 'Medical consult')],
      ['role2-psych.png', L('تأهيل نفسي', 'Mental rehab')]
    ];
    var tiles = '', labels = '', i;
    for (i = 0; i < roles.length; i++) {
      tiles += '<div class="land5-tile">' +
        '<img src="' + ASSET + 'assets/v6/landing/' + roles[i][0] + '" alt="" draggable="false">' +
        '<span class="ring"></span></div>';
      labels += '<div class="land5-lb">' + roles[i][1] + '</div>';
    }
    var steps = [
      [L('هدفك', 'Your goal'), 1],
      [L('برنامجك', 'Your program'), 1],
      [L('متابعتك', 'Your follow-up'), 0],
      [L('نتيجتك', 'Your result'), 0]
    ];
    var band = '';
    for (i = 0; i < steps.length; i++) {
      band += '<div class="bn' + (steps[i][1] ? ' on' : '') + '"><i></i>' + steps[i][0] + '</div>';
    }
    return '<div class="land5">' +
      '<div class="land5-hero">' +
        '<img class="land5-photo" src="' + ASSET + 'assets/v6/landing/hero-athlete5.png" alt="" draggable="false">' +
        '<div class="land5-veil"></div>' +
        '<div class="land5-top">' +
          '<span class="land5-brand">ADAM</span>' +
          '<button type="button" class="land5-lang" data-c-lang="1">' + (S.lang === 'ar' ? 'EN' : 'ع') + '</button>' +
        '</div>' +
        '<h1 class="land5-h1">' + L('برنامجك.<br><span>من متخصص حقيقي.</span>',
          'Your program.<br><span>From a real specialist.</span>') + '</h1>' +
      '</div>' +
      '<div class="land5-strip">' +
        '<div class="land5-tiles">' + tiles + '</div>' +
        '<div class="land5-fibband">' +
          '<svg class="land5-fib" viewBox="0 0 390 22" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
            '<path class="land5-fib-base" fill="none" stroke="rgba(60,232,132,.30)" stroke-width="1.1" stroke-linecap="round" d="' + D390 + '"/>' +
            '<g class="land5-fib-br"></g>' +
            '<path class="land5-fib-halo" fill="none" stroke="rgba(110,255,170,.45)" stroke-width="5" stroke-linecap="round" d="' + D390 + '" style="opacity:0"/>' +
            '<path class="land5-fib-pulse" fill="none" stroke="#e6fff0" stroke-width="1.8" stroke-linecap="round" d="' + D390 + '" style="opacity:0"/>' +
          '</svg>' +
        '</div>' +
        '<div class="land5-labels">' + labels + '</div>' +
      '</div>' +
      '<div class="land5-bandwrap"><div class="band">' + band + '</div></div>' +
      '<div class="land5-cta">' +
        '<div class="land5-btnrow">' +
          '<button type="button" class="land5-btn" data-c-go="c-signup">' + L('ابدأ مجانًا', 'Start free') + '</button>' +
          '<button type="button" class="land5-btn ghost" data-c-go="c-login">' + L('لديّ حساب بالفعل', 'I already have an account') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- 2 · تسجيل الدخول ---------------- */
  function bodyLogin() {
    return '<div class="c-screen c-auth">' +
      '<div class="c-auth-head">' +
        '<button type="button" class="c-back" data-c-go="c-welcome" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button>' +
        '<span class="c-kicker">ADAM</span>' +
        '<h1 class="c-h1">' + L('تسجيل الدخول', 'Sign in') + '</h1>' +
        '<p class="c-sub">' + L('ادخل إلى حسابك وأكمل برنامجك من حيث توقفت.', 'Sign in and continue where you left off.') + '</p>' +
      '</div>' +
      '<div class="c-auth-body">' +
        '<div class="c-social">' +
          '<button type="button" class="c-btn c-btn-line" data-c-auth="google">' + icoGoogle() + '<span>' + L('المتابعة بحساب جوجل', 'Continue with Google') + '</span></button>' +
          '<button type="button" class="c-btn c-btn-line" data-c-auth="apple">' + icoApple() + '<span>' + L('المتابعة بحساب أبل', 'Continue with Apple') + '</span></button>' +
        '</div>' +
        '<div class="c-or"><span>' + L('أو بالبريد الإلكتروني', 'or with email') + '</span></div>' +
        '<label class="c-field"><span>' + L('البريد الإلكتروني', 'Email') + '</span>' +
          '<input class="c-input" id="c-login-email" type="email" dir="ltr" inputmode="email" autocomplete="email" placeholder="name@email.com" value="' + esc(S.auth.email) + '"></label>' +
        '<label class="c-field"><span>' + L('كلمة المرور', 'Password') + '</span>' +
          '<input class="c-input" id="c-login-pw" type="password" autocomplete="current-password" placeholder="' + L('كلمة المرور', 'Password') + '"></label>' +
        '<button type="button" class="c-btn c-btn-plain" style="justify-content:flex-start;padding:0 4px" data-c-auth="forgot">' + L('هل نسيت كلمة المرور؟', 'Forgot password?') + '</button>' +
        '<p class="c-msg" id="c-login-msg">' + esc(S.msg) + '</p>' +
      '</div>' +
      '<div class="c-auth-foot">' +
        '<button type="button" class="c-btn c-btn-lime" data-c-auth="login">' + L('دخول', 'Sign in') + '</button>' +
        '<button type="button" class="c-btn c-btn-plain" data-c-go="c-signup">' + L('مستخدم جديد؟ أنشئ حسابًا', 'New here? Create an account') + '</button>' +
        '<button type="button" class="c-btn c-btn-plain" data-c-auth="contact">' + L('تحتاج مساعدة؟ تواصل مع فريقنا', 'Need help? Message our team') + '</button>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- 3 · حساب جديد ---------------- */
  function bodySignup() {
    return '<div class="c-screen c-auth">' +
      '<div class="c-auth-head">' +
        '<button type="button" class="c-back" data-c-go="c-welcome" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button>' +
        '<span class="c-kicker">ADAM</span>' +
        '<h1 class="c-h1">' + L('أنشئ حسابك', 'Create your account') + '</h1>' +
        '<p class="c-sub">' + L('دقيقة واحدة، ثم أسئلة قصيرة عنك حتى يكون برنامجك دقيقًا.', 'One minute, then a few short questions so your program fits you.') + '</p>' +
      '</div>' +
      '<div class="c-auth-body">' +
        '<div class="c-social">' +
          '<button type="button" class="c-btn c-btn-line" data-c-auth="google">' + icoGoogle() + '<span>' + L('المتابعة بحساب جوجل', 'Continue with Google') + '</span></button>' +
          '<button type="button" class="c-btn c-btn-line" data-c-auth="apple">' + icoApple() + '<span>' + L('المتابعة بحساب أبل', 'Continue with Apple') + '</span></button>' +
          '<button type="button" class="c-btn c-btn-line" data-c-auth="email">' + icoMail() + '<span>' + L('المتابعة بالبريد الإلكتروني', 'Continue with email') + '</span></button>' +
        '</div>' +
        '<div id="c-signup-email-box" class="' + (S.form.emailOpen === false ? 'hidden' : '') + '">' +
          '<label class="c-field"><span>' + L('البريد الإلكتروني', 'Email') + '</span>' +
            '<input class="c-input" id="c-signup-email" type="email" dir="ltr" inputmode="email" autocomplete="email" placeholder="name@email.com" value="' + esc(S.auth.email) + '"></label>' +
          '<label class="c-field"><span>' + L('كلمة المرور', 'Password') + '</span>' +
            '<input class="c-input" id="c-signup-pw" type="password" autocomplete="new-password" placeholder="' + L('8 حروف على الأقل', 'at least 8 characters') + '"></label>' +
          '<label class="c-field"><span>' + L('تأكيد كلمة المرور', 'Confirm password') + '</span>' +
            '<input class="c-input" id="c-signup-pw2" type="password" autocomplete="new-password" placeholder="' + L('أعد كتابة كلمة المرور', 'Type the password again') + '"></label>' +
        '</div>' +
        '<p class="c-msg" id="c-signup-msg">' + esc(S.msg) + '</p>' +
        '<button type="button" class="c-btn c-btn-lime" data-c-auth="signup" style="margin-top:6px">' + L('إنشاء الحساب', 'Create account') + '</button>' +
        '<button type="button" class="c-btn c-btn-plain" data-c-go="c-login">' + L('لديك حساب؟ سجّل الدخول', 'Already have an account? Sign in') + '</button>' +
        '<button type="button" class="c-btn c-btn-plain" data-c-auth="contact">' + L('تحتاج مساعدة؟ تواصل مع فريقنا', 'Need help? Message our team') + '</button>' +
      '</div>' +
      '<div class="c-auth-foot">' +
        '<p class="c-fine">' + L('بالتسجيل أنت موافق على', 'By signing up you agree to') +
          ' <a href="terms.html" target="_blank" rel="noopener">' + L('الشروط', 'Terms') + '</a> · ' +
          '<a href="privacy.html" target="_blank" rel="noopener">' + L('سياسة الخصوصية', 'Privacy Policy') + '</a></p>' +
      '</div>' +
    '</div>';
  }


  /* ---------------- 4 · تأكيد الإيميل ---------------- */
  function bodyVerify() {
    var mail = S.auth.email || S.form.email || L('بريدك الإلكتروني', 'your email');
    return '<div class="c-screen c-auth">' +
      '<div class="c-auth-head">' +
        '<span class="c-kicker">ADAM</span>' +
        '<h1 class="c-h1">' + L('أكّد بريدك الإلكتروني', 'Confirm your email') + '</h1>' +
        '<p class="c-sub">' + L('أرسلنا رسالة إلى', 'We sent a message to') + ' <b class="c-strong" dir="ltr">' + esc(mail) + '</b> — ' +
          L('افتحها واضغط على الرابط، ثم ارجع لإكمال التسجيل.', 'open it, tap the link, and come back to continue.') + '</p>' +
      '</div>' +
      '<div class="c-auth-body c-auth-mid">' +
        '<div class="c-art">' + icoMail() + '</div>' +
        '<p class="c-note">' + L('لم تجد الرسالة؟ تحقق من مجلد البريد المزعج.', 'Cannot find it? Check the spam folder.') + '</p>' +
        '<p class="c-msg" id="c-verify-msg">' + esc(S.msg) + '</p>' +
      '</div>' +
      '<div class="c-auth-foot">' +
        '<button type="button" class="c-btn c-btn-lime" data-c-auth="verifyDone">' + L('تم التأكيد', 'I have confirmed') + '</button>' +
        '<button type="button" class="c-btn c-btn-line" data-c-auth="resend">' + L('أعد إرسال الرسالة', 'Send it again') + '</button>' +
        '<button type="button" class="c-btn c-btn-plain" data-c-auth="wrongEmail">' + L('هذا البريد غير صحيح', 'That email is wrong') + '</button>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- 5 · فشل تحميل الحساب ---------------- */
  function bodyLoadFail() {
    return '<div class="c-screen c-auth">' +
      '<div class="c-auth-head">' +
        '<span class="c-kicker">ADAM</span>' +
        '<h1 class="c-h1">' + L('تعذّر تحميل حسابك', 'Your account did not load') + '</h1>' +
        '<p class="c-sub">' + L('الخدمة مش متاحة من عندنا دلوقتي، ومش المشكلة في اتصالك بالإنترنت. حسابك وبرنامجك كما هما، ولم يُفقد أي شيء.',
          'Our service is unavailable right now, and it is not your connection. Your account and program are untouched.') + '</p>' +
      '</div>' +
      '<div class="c-auth-body c-auth-mid">' +
        '<div class="c-art c-art-warn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.4 21 19.6H3z"/><path d="M12 9.8v4.2M12 16.6v.1"/></svg></div>' +
        '<p class="c-note">' + L('إذا استمرت المشكلة، راسل فريقنا وسنحلها معك.', 'If it keeps happening, message our team and we will fix it with you.') + '</p>' +
        '<p class="c-msg" id="c-fail-msg">' + esc(S.msg) + '</p>' +
      '</div>' +
      '<div class="c-auth-foot">' +
        '<button type="button" class="c-btn c-btn-lime" data-c-auth="retry">' + L('أعد المحاولة', 'Try again') + '</button>' +
        '<button type="button" class="c-btn c-btn-plain" data-c-auth="signout">' + L('تسجيل الخروج والدخول من جديد', 'Sign out and sign in again') + '</button>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- 6 · انتهت التجربة ---------------- */
  function bodyTrial() {
    return '<div class="c-screen c-trial">' +
      '<div class="c-trial-top">' +
        '<span class="c-kicker">' + L('التجربة المجانية', 'Free trial') + '</span>' +
        '<h1 class="c-h1">' + L('انتهت تجربتك المجانية', 'Your free trial has ended') + '</h1>' +
        '<p class="c-sub">' + L('برنامجك وسجل تمارينك محفوظان كما هما. اختر باقة ونكمل من النقطة نفسها.',
          'Your program and history are saved. Pick a plan and continue where you left off.') + '</p>' +
      '</div>' +
      '<div class="c-trial-mid">' +
        '<div class="c-trial-badge c-trial-card"><b>' + L('ما زال محفوظًا لك', 'Still saved for you') + '</b>' +
          '<ul class="c-kept">' +
            '<li>' + L('برنامجك وحصصك', 'Your program and sessions') + '</li>' +
            '<li>' + L('سجل التمارين والتقدّم', 'Training and progress history') + '</li>' +
            '<li>' + L('فريقك ومحادثاتك', 'Your team and chats') + '</li>' +
          '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="c-trial-foot">' +
        '<button type="button" class="c-btn c-btn-lime" data-c-go="c-subscription">' + L('اختر باقتك', 'Choose your plan') + '</button>' +
        '<button type="button" class="c-btn c-btn-plain" data-c-auth="contact">' + L('تواصل مع فريقك أولًا', 'Talk to your team first') + '</button>' +
      '</div>' +
    '</div>';
  }


  /* ============================================================
     7–12 · استمارة البيانات — خطوة واحدة في كل شاشة، شريط تقدّم
     فوق وخلفية بتتغيّر مع كل خطوة. كل خطوة سؤال واحد.
     ============================================================ */
  var STEPS = [
    { id: 'role',   t: 'نوع الحساب',        q: 'أنت…',                    h: 'نعرض لك اللي يخصك من أول مرة' },
    { id: 'name',   t: 'اسمك',            q: 'ما اسمك؟',              h: 'الاسم الذي سيراه فريقك' },
    { id: 'gender', t: 'الجنس',            q: 'أنت…',                    h: 'يؤثر في حساب البرنامج والتمارين' },
    { id: 'dob',    t: 'الميلاد',          q: 'تاريخ ميلادك',            h: 'نحسب منه العمر ومستوى البرنامج' },
    { id: 'body',   t: 'القياسات',         q: 'وزنك وطولك',              h: 'الرقم الحالي، وليس المثالي' },
    { id: 'shape',  t: 'شكل الجسم',        q: 'ما أقرب وصف لشكل جسمك؟',     h: 'تقدير سريع، ويُضبط بعد أول قياس' },
    { id: 'health', t: 'الصحة',            q: 'هل هناك حالة صحية يجب أن نعرفها؟',   h: 'يؤثر في اختيار التمارين والشدة' },
    { id: 'cycle',  t: 'الدورة',           q: 'حمل أو دورة؟',            h: 'يُضبط الحمل والتمارين والتغذية' },
    { id: 'photo',  t: 'صورتك',            q: 'صورتك',                h: 'اختيارية — تساعد فريقك على التعرف عليك' },
    { id: 'source', t: 'كيف عرفتنا',      q: 'من أين عرفتنا؟',            h: 'نسأل مرة واحدة فقط' }
  ];
  var HEALTH_OPTS = ['ضغط', 'سكر', 'قلب', 'ربو', 'إصابة حالية', 'غدة درقية', 'لا يوجد'];
  var SHAPES = ['نحيف', 'متوسط', 'ممتلئ'];
  var SOURCES = ['إنستجرام', 'فيسبوك', 'تيك توك', 'جوجل', 'صاحب', 'مدرب أو أخصائي', 'غير ذلك'];


  var MN_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function dobSelects(prefix, fromYear) {
    var v = S.form, d = '', m = '', y = '';
    for (var i = 1; i <= 31; i++) d += '<option value="' + i + '"' + (String(v[prefix + 'D']) === String(i) ? ' selected' : '') + '>' + ar(i) + '</option>';
    MN_AR.forEach(function (nm, k) { m += '<option value="' + (k + 1) + '"' + (String(v[prefix + 'M']) === String(k + 1) ? ' selected' : '') + '>' + nm + '</option>'; });
    var nowY = fromYear || new Date().getFullYear();
    for (var yy = nowY; yy >= new Date().getFullYear() - 90; yy--) y += '<option value="' + yy + '"' + (String(v[prefix + 'Y']) === String(yy) ? ' selected' : '') + '>' + ar(yy) + '</option>';
    return '<select class="c-input" id="c-f-' + prefix + '-d">' + d + '</select>' +
      '<select class="c-input" id="c-f-' + prefix + '-m">' + m + '</select>' +
      '<select class="c-input" id="c-f-' + prefix + '-y">' + y + '</select>';
  }

  function stepsFor() {
    var g = S.form.gender;
    return STEPS.filter(function (x) { return x.id !== 'cycle' || g === 'female'; });
  }
  function stepIndex() {
    var list = stepsFor();
    var i = list.map(function (x) { return x.id; }).indexOf(S.form.step || 'role');
    return i < 0 ? 0 : i;
  }
  function stepSet(dir) {
    var list = stepsFor(), i = stepIndex();
    var n = dir === 'next' ? i + 1 : i - 1;
    if (n >= list.length) { go('c-team'); return; }
    if (n < 0) { go('c-welcome'); return; }
    S.form.step = list[n].id;
    rerender();
  }
  function rerender() { if (isV6()) v6render(); else renderLocal(); }
  /* اتجاه الصفحة بيتبع اللغة: إنجليزي = ltr على كل طبقة v6، عربي = rtl.
     من غير ده النص الإنجليزي بيتكتب في سكة rtl فالنقطة بتيجي في الأول. */
  function applyDir() {
    try {
      var d = S.lang === 'en' ? 'ltr' : 'rtl';
      var html = document.documentElement;
      html.setAttribute('dir', d);
      html.setAttribute('lang', S.lang === 'en' ? 'en' : 'ar');
      var roots = document.querySelectorAll('#adam-v6-mount, .v6-app');
      for (var i = 0; i < roots.length; i++) roots[i].setAttribute('dir', d);
    } catch (e) {}
  }
  function rerenderKeepFocus(el) {
    var id = el && el.id, pos = el ? el.selectionStart : 0;
    rerender();
    if (!id) return;
    var box = document.getElementById(id);
    if (box) { box.focus(); try { box.setSelectionRange(pos, pos); } catch (e) {} }
  }

  function progressBar() {
    var list = stepsFor(), i = stepIndex();
    return '<div class="c-progress">' + list.map(function (x, k) {
      return '<i class="' + (k <= i ? 'on' : '') + '"></i>';
    }).join('') + '</div>';
  }

  function stepBody(st) {
    var v = S.form;
    if (st.id === 'role') {
      var ROLES = [['trainee', 'متدرب', 'Trainee'], ['specialist', 'متخصص', 'Specialist'], ['company', 'شركة', 'Company']];
      return '<div class="c-choices">' + ROLES.map(function (r) {
        return '<button type="button" class="c-choice' + (v.role === r[0] ? ' on' : '') + '" data-c-choice="role" data-val="' + r[0] + '">' +
          '<b>' + L(r[1], r[2]) + '</b></button>';
      }).join('') + '</div>';
    }
    if (st.id === 'name') {
      return '<label class="c-field"><span>' + L('الاسم', 'Name') + '</span>' +
        '<input class="c-input" id="c-f-name" placeholder="' + L('اكتب اسمك', 'Your name') + '" value="' + esc(v.name || '') + '"></label>';
    }
    if (st.id === 'gender') {
      return '<div class="c-choices">' +
        ['male', 'female'].map(function (g) {
          return '<button type="button" class="c-choice' + (v.gender === g ? ' on' : '') + '" data-c-choice="gender" data-val="' + g + '">' +
            '<b>' + L(g === 'male' ? 'ذكر' : 'أنثى', g === 'male' ? 'Male' : 'Female') + '</b></button>';
        }).join('') + '</div>';
    }
    if (st.id === 'dob') {
      return '<div class="c-row3">' + dobSelects('dob', new Date().getFullYear() - 10) + '</div>';
    }
    if (st.id === 'body') {
      return '<div class="c-row2">' +
        '<label class="c-field"><span>' + L('الوزن (كجم)', 'Weight (kg)') + '</span><input class="c-input" id="c-f-w" type="number" inputmode="decimal" placeholder="' + ar(75) + '" value="' + esc(v.weight || '') + '"></label>' +
        '<label class="c-field"><span>' + L('الطول (سم)', 'Height (cm)') + '</span><input class="c-input" id="c-f-h" type="number" inputmode="decimal" placeholder="' + ar(175) + '" value="' + esc(v.height || '') + '"></label>' +
        '</div>';
    }
    if (st.id === 'shape') {
      return '<div class="c-choices">' + SHAPES.map(function (sh, k) {
        return '<button type="button" class="c-choice c-choice-shape' + (v.shape === sh ? ' on' : '') + '" data-c-choice="shape" data-val="' + sh + '">' +
          '<i class="c-ruler c-ruler-' + k + '"></i><b>' + sh + '</b></button>';
      }).join('') + '</div>';
    }
    if (st.id === 'health') {
      var picked = v.health || [];
      return '<div class="c-chips">' + HEALTH_OPTS.map(function (h) {
        return '<button type="button" class="c-chip' + (picked.indexOf(h) !== -1 ? ' on' : '') + '" data-c-multi="health" data-val="' + h + '">' + h + '</button>';
      }).join('') + '</div>';
    }
    if (st.id === 'cycle') {
      var preg = !!v.pregnant;
      return '<div class="c-choices">' +
        '<button type="button" class="c-choice' + (preg ? ' on' : '') + '" data-c-choice="pregnant" data-val="1"><b>' + L('حامل', 'Pregnant') + '</b></button>' +
        '<button type="button" class="c-choice' + (!preg && v.pregSet ? ' on' : '') + '" data-c-choice="pregnant" data-val="0"><b>' + L('غير حامل', 'Not pregnant') + '</b></button>' +
        '</div>' +
        '<label class="c-field"><span>' + L('متى كانت آخر دورة؟', 'When did your last period start?') + '</span>' +
        '<div class="c-row3">' + dobSelects('cyc') + '</div></label>' +
        '<label class="c-field"><span>' + L('طول الدورة (يوم)', 'Cycle length (days)') + '</span>' +
        '<input class="c-input" id="c-f-clen" type="number" inputmode="numeric" placeholder="' + ar(28) + '" value="' + esc(v.cycleLen || '') + '"></label>';
    }
    if (st.id === 'photo') {
      return '<div class="c-photo-wrap">' +
        '<button type="button" class="c-photo" data-c-photo="1">' +
          (v.photo ? '<img src="' + esc(v.photo) + '" alt="">' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="3.4"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/></svg>') +
        '</button>' +
        '<p class="c-note">' + L('يمكنك اختيار صورة من معرض هاتفك أو المتابعة بدونها.', 'Pick one from your phone, or continue without.') + '</p>' +
        '<input type="file" id="c-f-photo" accept="image/*" class="c-hidden-file"></div>';
    }
    if (st.id === 'source') {
      var picked2 = v.source || [];
      return '<div class="c-chips">' + SOURCES.map(function (x) {
        return '<button type="button" class="c-chip' + (picked2.indexOf(x) !== -1 ? ' on' : '') + '" data-c-multi="source" data-val="' + x + '">' + x + '</button>';
      }).join('') + '</div>';
    }
    return '';
  }

  function bodyForm() {
    var list = stepsFor(), i = stepIndex(), st = list[i];
    return '<div class="c-screen c-form c-bg-' + (i % 3) + '">' +
      '<div class="c-form-top">' +
        '<div class="c-form-bar">' +
          '<button type="button" class="c-back c-back-sm" data-c-step="back" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button>' +
          '<span class="c-step">' + L('الخطوة ' + ar(i + 1) + ' من ' + ar(list.length), 'Step ' + (i + 1) + ' of ' + list.length) + '</span>' +
        '</div>' +
        progressBar() +
      '</div>' +
      '<div class="c-form-body">' +
        '<span class="c-kicker">' + st.t + '</span>' +
        '<h1 class="c-h1">' + st.q + '</h1>' +
        '<p class="c-sub">' + st.h + '</p>' +
        '<div class="c-form-fields">' + stepBody(st) + '</div>' +
        '<p class="c-msg" id="c-form-msg">' + esc(S.msg) + '</p>' +
      '</div>' +
      '<div class="c-form-foot">' +
        '<button type="button" class="c-btn c-btn-lime" data-c-step="next">' +
          (i === list.length - 1 ? L('إنهاء', 'Done') : L('التالي', 'Next')) + '</button>' +
      '</div>' +
    '</div>';
  }

  function wireForm(root) {
    var v = S.form;
    var bind = function (sel, key, num) {
      var el = root.querySelector(sel);
      if (!el) return;
      el.addEventListener('input', function () { v[key] = num ? el.value.replace(/[^0-9.]/g, '') : el.value; });
      el.addEventListener('change', function () { v[key] = num ? el.value.replace(/[^0-9.]/g, '') : el.value; });
    };
    bind('#c-f-name', 'name');
    bind('#c-f-w', 'weight', true);
    bind('#c-f-h', 'height', true);
    bind('#c-f-dob-d', 'dobD'); bind('#c-f-dob-m', 'dobM'); bind('#c-f-dob-y', 'dobY');
    bind('#c-f-cyc-d', 'cycD'); bind('#c-f-cyc-m', 'cycM'); bind('#c-f-cyc-y', 'cycY');
    bind('#c-f-clen', 'cycleLen', true);

    root.querySelectorAll('[data-c-step]').forEach(function (b) {
      b.addEventListener('click', function () {
        var dir = b.dataset.cStep;
        if (dir === 'next' && S.form.step === 'name' && !String(v.name || '').trim()) {
          setMsg(root, L('اكتب اسمك الأول.', 'Enter your name first.'));
          return;
        }
        S.msg = '';
        stepSet(dir);
      });
    });
    root.querySelectorAll('[data-c-choice]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.cChoice, val = b.dataset.val;
        if (k === 'pregnant') { v.pregnant = val === '1'; v.pregSet = true; }
        else v[k] = val;
        rerender();
      });
    });
    root.querySelectorAll('[data-c-multi]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.cMulti, val = b.dataset.val;
        var arr = v[k] || [];
        var ix = arr.indexOf(val);
        if (ix === -1) arr.push(val); else arr.splice(ix, 1);
        if (k === 'health' && val === 'لا يوجد' && arr.indexOf('لا يوجد') !== -1) arr = ['لا يوجد'];
        v[k] = arr;
        rerender();
      });
    });
    var ph = root.querySelector('[data-c-photo]');
    var fileEl = root.querySelector('#c-f-photo');
    if (ph && fileEl) {
      ph.addEventListener('click', function () { fileEl.click(); });
      fileEl.addEventListener('change', function () {
        var f = fileEl.files && fileEl.files[0];
        if (!f) return;
        var rd = new FileReader();
        rd.onload = function () { v.photo = rd.result; rerender(); };
        rd.readAsDataURL(f);
      });
    }
  }


  /* ============================================================
     13–18 · الفريق والمتخصصون واكتشف
     ============================================================ */
  var GROUPS = [
    { id: 'coach', ar: 'مدرب', en: 'Coach' },
    { id: 'nutrition', ar: 'تغذية', en: 'Nutrition' },
    { id: 'rehab', ar: 'تأهيل وعلاج طبيعي', en: 'Rehab and physio' },
    { id: 'doctor', ar: 'طبيب', en: 'Doctor' },
    { id: 'psych', ar: 'نفسي', en: 'Psychologist' },
    { id: 'massage', ar: 'مساج', en: 'Massage' }
  ].filter(function (g) { return !(window.adamIosHidesSpec && window.adamIosHidesSpec(g.id)); });
  function people() {
    if (Array.isArray(S.form.people) && S.form.people.length) return S.form.people;
    return [];
  }
  function initials(name) {
    var s = String(name || '').trim();
    if (!s) return '';
    return s.slice(0, 1);
  }
  function avatar(p, cls) {
    var ini = initials(p.name);
    var inner = p.photo ? '<img src="' + esc(p.photo) + '" alt="">'
      : (ini ? esc(ini) : '<svg class="c-avatar-ph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4S18.3 16.4 19.5 20"/></svg>');
    return '<span class="c-avatar ' + (cls || '') + '">' + inner + '</span>';
  }
  function groupName(id) {
    var g = GROUPS.filter(function (x) { return x.id === id; })[0];
    return g ? L(g.ar, g.en) : '';
  }
  function teamList() {
    return Array.isArray(S.form.team) ? S.form.team : [];
  }

  /* 13 · اختار فريقك */
  function bodyTeam() {
    var team = teamList();
    return '<div class="c-screen c-page">' +
      '<div class="c-page-head">' +
        '<span class="c-kicker">' + L('فريقك', 'Your team') + '</span>' +
        '<h1 class="c-h1">' + L('الفريق المقترح لك', 'Suggested for you') + '</h1>' +
        '<p class="c-sub">' + L('اخترناهم حسب هدفك ومستواك. يمكنك التعديل أو الإضافة في أي وقت.',
          'We picked them for your goal and level. Change or add any time.') + '</p>' +
      '</div>' +
      '<div class="c-page-body">' +
        '<ul class="c-people">' + (team.length ? team.map(function (p) {
          return '<li class="c-person">' + avatar(p) +
            '<span class="c-person-t"><b>' + esc(p.name) + '</b><i>' + groupName(p.role) + '</i></span>' +
            '<span class="c-tick">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg>' + '</span></li>';
        }).join('') : '<li class="c-empty">' + L('لا يوجد فريق مقترح بعد.', 'No suggested team yet.') + '</li>') + '</ul>' +
      '</div>' +
      '<div class="c-page-foot">' +
        '<button type="button" class="c-btn c-btn-lime" data-c-auth="teamDone">' + L('حسنًا، متابعة', 'Done, continue') + '</button>' +
        '<button type="button" class="c-btn c-btn-line" data-c-go="c-team-spec">' + L('تعديل أو إضافة أعضاء', 'Change or add members') + '</button>' +
      '</div>' +
    '</div>';
  }

  /* 14 · تخصصات الفريق (6 مجموعات) */
  function bodyTeamSpec() {
    var g = S.form.group || 'coach';
    var list = people().filter(function (p) { return p.role === g; });
    var picked = teamList().map(function (p) { return p.name; });
    return '<div class="c-screen c-page">' +
      '<div class="c-page-head">' +
        '<button type="button" class="c-back c-back-sm" data-c-go="c-team" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button>' +
        '<h1 class="c-h1">' + L('اختر من كل تخصص', 'Pick from each specialty') + '</h1>' +
      '</div>' +
      '<div class="c-page-body">' +
        '<div class="c-chips c-chips-wrap">' + GROUPS.map(function (x) {
          return '<button type="button" class="c-chip' + (g === x.id ? ' on' : '') + '" data-c-group="' + x.id + '">' + L(x.ar, x.en) + '</button>';
        }).join('') + '</div>' +
        '<ul class="c-people c-people-tight">' + (list.length ? list.map(function (p) {
          var on = picked.indexOf(p.name) !== -1;
          return '<li class="c-person' + (on ? ' on' : '') + '" data-c-pick="' + esc(p.name) + '">' + avatar(p) +
            '<span class="c-person-t"><b>' + esc(p.name) + '</b><i>' + groupName(p.role) + '</i></span>' +
            (on ? '<span class="c-tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg></span>' : '') + '</li>';
        }).join('') : '<li class="c-empty">' + L('لا يوجد متاحون في هذا التخصص حاليًا.', 'Nobody available in this specialty yet.') + '</li>') + '</ul>' +
      '</div>' +
      '<div class="c-page-foot">' +
        '<button type="button" class="c-btn c-btn-lime" data-c-go="c-team">' + L('تم', 'Done') + '</button>' +
      '</div>' +
    '</div>';
  }

  /* 16 · متخصصينك */
  function bodySpecialists() {
    var team = teamList();
    return '<div class="c-screen c-page">' +
      '<div class="c-page-head">' +
        '<button type="button" class="c-back c-back-sm" data-c-go="c-profile" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button>' +
        '<span class="c-kicker">' + L('فريقك', 'Your team') + '</span>' +
        '<h1 class="c-h1">' + L('متخصصينك', 'Your specialists') + '</h1>' +
      '</div>' +
      '<div class="c-page-body">' +
        '<ul class="c-people">' + (team.length ? team.map(function (p) {
          return '<li class="c-person" data-c-open-person="' + esc(p.name) + '">' + avatar(p) +
            '<span class="c-person-t"><b>' + esc(p.name) + '</b><i>' + groupName(p.role) + '</i></span>' +
            '<span class="c-chev">' + icoBack() + '</span></li>';
        }).join('') : '<li class="c-empty">' + L('لا يوجد متخصصون في فريقك بعد.', 'No specialists on your team yet.') + '</li>') + '</ul>' +
      '</div>' +
      '<div class="c-page-foot">' +
        '<button type="button" class="c-btn c-btn-line" data-c-go="c-team-spec">' + L('أضف متخصص', 'Add a specialist') + '</button>' +
      '</div>' +
    '</div>';
  }

  /* 17 · صفحة المتخصص للعميل */
  function bodyProvider() {
    var p = S.form.provider || (teamList()[0] || { name: L('متخصص', 'Specialist'), role: 'coach' });
    var services = Array.isArray(p.services) && p.services.length ? p.services : [L('متابعة أسبوعية', 'Weekly follow-up'), L('برنامج مخصص', 'Custom program')];
    var provStats = [];
    if (p.sessions) provStats.push([String(p.sessions), L('جلسة مع عملاء', 'sessions')]);
    if (p.reviews) provStats.push([String(p.reviews), L('تقييم من عملاء', 'reviews')]);
    if (p.years) provStats.push([String(p.years), L('سنة خبرة', 'years')]);
    return '<div class="c-screen c-page">' +
      '<div class="c-page-head">' +
        '<button type="button" class="c-back c-back-sm" data-c-go="c-specialists" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button>' +
      '</div>' +
      '<div class="c-page-body c-provider">' +
        '<div class="c-provider-top">' + avatar(p, 'c-avatar-lg') +
          '<h1 class="c-h1">' + esc(p.name) + '</h1>' +
          '<p class="c-sub">' + groupName(p.role) + (p.rating ? ' · ' + L('تقييم ' + p.rating, 'Rated ' + p.rating) : '') + '</p>' +
        '</div>' +
        '<p class="c-para">' + esc(p.about || L('يتابع برنامجك أسبوعًا بأسبوع ويعدّله حسب ما تشعر به.', 'Follows your program week by week and adjusts it to how you feel.')) + '</p>' +
        '<div class="c-chips">' + services.map(function (x) { return '<span class="c-chip">' + esc(x) + '</span>'; }).join('') + '</div>' +
        (p.nextSlot ? '<div class="c-prov-next"><span>' + L('أقرب موعد متاح', 'Next available') + '</span><b>' + esc(p.nextSlot) + '</b></div>' : '') +
        (provStats.length ? '<div class="c-prov-stats">' + provStats.map(function (x) {
          return '<div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>';
        }).join('') + '</div>' : '') +
        (p.quote && p.quote.text ? '<p class="c-prov-quote">' + esc(p.quote.text) + (p.quote.who ? '<i>' + esc(p.quote.who) + '</i>' : '') + '</p>' : '') +
      '</div>' +
      '<div class="c-page-foot">' +
        '<button type="button" class="c-btn c-btn-lime" data-c-auth="book">' + L('احجز جلسة', 'Book a session') + '</button>' +
        '<button type="button" class="c-btn c-btn-line" data-c-auth="chat">' + L(p.gender === 'f' ? 'تواصل معها' : 'تواصل معه', 'Message') + '</button>' +
      '</div>' +
    '</div>';
  }

  /* 18 · اكتشف */
  var EXPLORE_KINDS = [
    { id: '', ar: 'الكل', en: 'All' },
    { id: 'coach', ar: 'مدربون', en: 'Coaches' },
    { id: 'clinic', ar: 'عيادات', en: 'Clinics' },
    { id: 'store', ar: 'متاجر', en: 'Stores' },
    { id: 'club', ar: 'أندية', en: 'Clubs' },
    { id: 'gym', ar: 'جيمات', en: 'Gyms' }
  ];
  function bodyExplore() {
    var k = S.form.exploreKind || '';
    var all = Array.isArray(S.form.places) ? S.form.places : [];
    var list = all.filter(function (x) { return !k || x.kind === k; });
    return '<div class="c-screen c-page">' +
      '<div class="c-page-head">' +
        '<span class="c-kicker">ADAM</span>' +
        '<h1 class="c-h1">' + L('اكتشف', 'Discover') + '</h1>' +
      '</div>' +
      '<div class="c-page-body">' +
        '<div class="c-chips c-chips-wrap">' + EXPLORE_KINDS.map(function (x) {
          return '<button type="button" class="c-chip' + (k === x.id ? ' on' : '') + '" data-c-kind="' + x.id + '">' + L(x.ar, x.en) + '</button>';
        }).join('') + '</div>' +
        '<ul class="c-people c-people-tight">' + (list.length ? list.map(function (x) {
          return '<li class="c-person">' + avatar({ name: x.name }) +
            '<span class="c-person-t"><b>' + esc(x.name) + '</b><i>' + esc((x.city || '') + (x.city ? ' · ' : '') + L(kindName(x.kind, 'ar'), kindName(x.kind, 'en'))) + '</i></span>' +
            '<span class="c-chev">' + icoBack() + '</span></li>';
        }).join('') : '<li class="c-empty">' + L('لا يوجد أحد في هذا القسم بعد. سيظهر هنا بمجرد انضمام أول متخصص.', 'Nobody here yet. New listings appear as soon as they join.') + '</li>') + '</ul>' +
      '</div>' +
    '</div>';
  }
  function kindName(k, lang) {
    var map = { coach: ['مدرب', 'Coach'], clinic: ['عيادة أو مركز', 'Clinic'], store: ['متجر', 'Store'], club: ['نادي', 'Club'], gym: ['جيم', 'Gym'], specialist: ['أخصائي', 'Specialist'] };
    var v = map[k] || ['', ''];
    return lang === 'ar' ? v[0] : v[1];
  }


  function wireTeam(root) {
    root.querySelectorAll('[data-c-auth]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (typeof S.onSubmit === 'function') S.onSubmit(b.dataset.cAuth, { team: teamList() });
        else setMsg(root, L('مش متاح دلوقتي. كلّم فريقنا ونظبطه معاك.', 'Not available yet — message our team and we will sort it with you.'));
      });
    });
  }
  function wireTeamSpec(root) {
    root.querySelectorAll('[data-c-group]').forEach(function (b) {
      b.addEventListener('click', function () { S.form.group = b.dataset.cGroup; rerender(); });
    });
    root.querySelectorAll('[data-c-pick]').forEach(function (li) {
      li.addEventListener('click', function () {
        var name = li.dataset.cPick;
        var team = teamList().slice();
        var ix = team.map(function (p) { return p.name; }).indexOf(name);
        if (ix === -1) {
          var p = people().filter(function (x) { return x.name === name; })[0];
          if (p) team.push(p);
        } else team.splice(ix, 1);
        S.form.team = team;
        rerender();
      });
    });
  }
  function wireExplore(root) {
    root.querySelectorAll('[data-c-kind]').forEach(function (b) {
      b.addEventListener('click', function () { S.form.exploreKind = b.dataset.cKind; rerender(); });
    });
  }


  /* ============================================================
     65–70 · الحساب والاشتراك
     ============================================================ */
  function arDigits(t) { return String(t == null ? '' : t); }
  function me() { return S.form.me || { name: L('عميل ADAM', 'ADAM client'), phone: '' }; }

  /* 68 · بانر توثيق الإيميل */
  function bannerVerify() {
    if (S.form.verified) return '';
    return '<div class="c-banner">' +
      '<b>' + L('لم يتم تأكيد بريدك بعد', 'Your email is not confirmed yet') + '</b>' +
      '<span>' + L('أكّده حتى تعمل الإشعارات واستعادة الحساب.', 'Confirm it so notifications and account recovery work.') + '</span>' +
      '<button type="button" class="c-banner-btn" data-c-go="c-verify">' + L('أكد بريدك', 'Confirm your email') + '</button>' +
    '</div>';
  }

  /* 67 · بانر التجربة */
  function bannerTrial() {
    var left = S.form.trialLeft;
    if (left === undefined || left === null) return '';
    if (Number(left) <= 0) {
      return '<div class="c-banner c-banner-warn">' +
        '<b>' + L('انتهت التجربة', 'The trial has ended') + '</b>' +
        '<span>' + L('برنامجك محفوظ — اختر باقة ونكمل.', 'Your program is saved — pick a plan to continue.') + '</span>' +
        '<button type="button" class="c-banner-btn" data-c-go="c-trial">' + L('اختر باقتك', 'Choose a plan') + '</button></div>';
    }
    return '<div class="c-banner">' +
      '<b>' + L('متبقي ' + ar(left) + ' يومًا في تجربتك', left + ' days left in your trial') + '</b>' +
      '<span>' + L('لا يوجد خصم تلقائي — يمكنك الإلغاء لاحقًا.', 'Nothing is charged automatically — you can cancel later.') + '</span>' +
      '<button type="button" class="c-banner-btn" data-c-go="c-subscription">' + L('عرض الباقات', 'See plans') + '</button>' +
    '</div>';
  }

  /* 65 · بروفايلك */
  /* شاشة الملف الشخصي بتتوصل بالضغط على الأفاتار مش من الشريط — فلها رجوع للرئيسية */
  function wireProfile(root) {
    wireTeam(root);
    var b = root.querySelector('[data-c-home]');
    if (b) b.addEventListener('click', function () {
      if (window.AdamV6 && typeof window.AdamV6.go === 'function') window.AdamV6.go('home', 'today');
    });
  }

  function bodyProfile() {
    var u = me();
    var rows = [
      { id: 'c-form', ar: 'بياناتك', en: 'Your details', sub: L('الوزن والطول والهدف', 'Weight, height, goal') },
      { id: 'c-specialists', ar: 'فريقك', en: 'Your team', sub: L('المتخصصون معك', 'The specialists with you') },
      { id: 'c-subscription', ar: 'اشتراكك', en: 'Your subscription', sub: L('الباقات والدفع', 'Plans and payment') }
    ];
    return '<div class="c-screen c-page">' +
      '<div class="c-bar"><button type="button" class="c-back c-back-sm" data-c-home="1" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button></div>' +
      '<div class="c-page-head"><span class="c-kicker">' + L('حسابي', 'Account') + '</span>' +
        '<h1 class="c-h1">' + L('ملفك الشخصي', 'Your profile') + '</h1></div>' +
      '<div class="c-page-body">' +
        '<div class="c-me">' + avatar(u, 'c-avatar-lg') +
          '<div class="c-me-t"><b>' + esc(u.name) + '</b><span class="c-num" dir="ltr">' + esc(arDigits(u.phone || '')) + '</span></div>' +
        '</div>' +
        bannerVerify() + bannerTrial() +
        '<ul class="c-rows">' + rows.map(function (r) {
          return '<li class="c-row" data-c-go="' + r.id + '">' +
            '<span class="c-row-t"><b>' + r.ar + '</b><i>' + r.sub + '</i></span>' +
            '<span class="c-chev">' + icoBack() + '</span></li>';
        }).join('') + '</ul>' +
      '</div>' +
      '<div class="c-page-foot">' +
        '<button type="button" class="c-btn c-btn-line" data-c-auth="signout">' + L('تسجيل الخروج', 'Sign out') + '</button>' +
      '</div>' +
    '</div>';
  }

  /* جمع الشهور بالعربي: 1 شهر · 2 شهرين · 3-10 شهور · 11+ شهر */
  function monthsLabel(n) {
    var m = Number(n) || 0;
    if (!m) return '';
    if (m === 1) return 'شهر';
    if (m === 2) return 'شهرين';
    if (m <= 10) return ar(m) + ' شهور';
    return ar(m) + ' شهر';
  }
  function planCard(p, sel) {
    var val = p.offer != null ? p.offer : p.price;
    var old = p.offer != null ? '<s>' + price(p.price) + '</s>' : '';
    return '<button type="button" class="c-plan' + (sel ? ' on' : '') + '" data-c-plan="' + esc(p.id) + '">' +
      '<span class="c-plan-t"><b>' + esc(p.name) + '</b><i>' + esc(monthsLabel(p.months)) + '</i></span>' +
      '<span class="c-plan-p">' + old + '<b>' + price(val) + '</b>' + cur() + '</span>' +
    '</button>';
  }

  function payBlock() {
    return '<div class="c-pay">' +
      '<span class="c-kicker">' + L('طريقة الدفع', 'Payment method') + '</span>' +
      '<div class="c-chips">' +
        [['vodafone', 'فودافون كاش', 'Vodafone Cash'], ['instapay', 'إنستاباي', 'InstaPay'], ['bank', 'تحويل بنكي', 'Bank transfer']].map(function (m, i) {
          return '<button type="button" class="c-chip' + ((S.form.payMethod || 'vodafone') === m[0] ? ' on' : '') + '" data-c-pay="' + m[0] + '">' + L(m[1], m[2]) + '</button>';
        }).join('') +
      '</div>' +
      '<p class="c-note c-pay-note">' + esc(S.form.payInstructions || L('حوّل المبلغ إلى الرقم الذي سيظهر لك، ثم اكتب رقم العملية هنا.', 'Send the amount to the number shown, then enter the reference here.')) + '</p>' +
      '<label class="c-field"><span>' + L('رقم العملية أو آخر 4 أرقام', 'Reference or last 4 digits') + '</span>' +
        '<input class="c-input" id="c-f-ref" inputmode="text" placeholder="' + L('مثال 4821', 'e.g. 4821') + '" value="' + esc(S.form.ref || '') + '"></label>' +
    '</div>';
  }

  function bodySubscription() {
    var plans = Array.isArray(S.form.plans) ? S.form.plans : [];
    var sel = S.form.planId || (plans[0] && plans[0].id);
    var left = S.form.trialLeft;
    var status = S.form.subStatus || (left !== undefined && left !== null && Number(left) > 0
      ? L('تجربة مجانية — متبقي ' + ar(left) + ' يومًا', 'Free trial — ' + left + ' days left')
      : L('لا يوجد اشتراك مفعّل', 'No active subscription'));
    return '<div class="c-screen c-page">' +
      '<div class="c-page-head">' +
        '<button type="button" class="c-back c-back-sm" data-c-go="c-profile" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button>' +
        '<h1 class="c-h1">' + L('اشتراكك', 'Your subscription') + '</h1>' +
        '<p class="c-sub">' + status + '</p></div>' +
      '<div class="c-page-body">' +
        (plans.length ? '<div class="c-plans">' + plans.map(function (p) { return planCard(p, p.id === sel); }).join('') + '</div>'
          : '<p class="c-empty">' + L('ستظهر الباقات هنا بمجرد تحديدها.', 'Plans appear here once they are set.') + '</p>') +
        payBlock() +
        '<p class="c-msg" id="c-sub-msg">' + esc(S.msg) + '</p>' +
      '</div>' +
      '<div class="c-page-foot">' +
        '<button type="button" class="c-btn c-btn-lime" data-c-auth="pay">' + L('أرسل طلب الدفع', 'Send payment request') + '</button>' +
      '</div>' +
    '</div>';
  }

  /* 70 · اشتراك المتخصص */
  function bodyProviderSub() {
    var plans = Array.isArray(S.form.providerPlans) ? S.form.providerPlans : [];
    var sel = S.form.planId || (plans[0] && plans[0].id);
    return '<div class="c-screen c-page">' +
      '<div class="c-page-head"><span class="c-kicker">' + L('حساب المتخصص', 'Specialist account') + '</span>' +
        '<h1 class="c-h1">' + L('اشتراكك كمتخصص', 'Your specialist subscription') + '</h1>' +
        '<p class="c-sub">' + esc(S.form.providerStatus || L('لا يوجد اشتراك مفعّل', 'No active subscription')) + '</p></div>' +
      '<div class="c-page-body">' +
        (plans.length ? '<div class="c-plans">' + plans.map(function (p) { return planCard(p, p.id === sel); }).join('') + '</div>'
          : '<p class="c-empty">' + L('لا توجد باقات لتخصصك بعد.', 'No plans for your specialty yet.') + '</p>') +
        payBlock() +
        '<p class="c-msg" id="c-sub-msg">' + esc(S.msg) + '</p>' +
      '</div>' +
      '<div class="c-page-foot">' +
        '<button type="button" class="c-btn c-btn-lime" data-c-auth="payProvider">' + L('أرسل طلب الدفع', 'Send payment request') + '</button>' +
      '</div>' +
    '</div>';
  }

  function wireSub(root) {
    root.querySelectorAll('[data-c-plan]').forEach(function (b) {
      b.addEventListener('click', function () { S.form.planId = b.dataset.cPlan; rerender(); });
    });
    root.querySelectorAll('[data-c-pay]').forEach(function (b) {
      b.addEventListener('click', function () { S.form.payMethod = b.dataset.cPay; rerender(); });
    });
    var ref = root.querySelector('#c-f-ref');
    if (ref) ref.addEventListener('input', function () { S.form.ref = ref.value; });
    root.querySelectorAll('[data-c-auth]').forEach(function (b) {
      b.addEventListener('click', function () {
        var act = b.dataset.cAuth;
        if (typeof S.onSubmit === 'function') S.onSubmit(act, { planId: S.form.planId, method: S.form.payMethod, ref: S.form.ref });
        else setMsg(root, L('الدفع الإلكتروني مش متاح دلوقتي. كلّم فريقنا ونظبطه معاك.', 'Online payment is not available yet — message our team and we will sort it with you.'));
      });
    });
  }


  /* ============================================================
     المتجر والأماكن (الشاشات القديمة اللي كانت #client-store)
     ============================================================ */
  var CATS = [
    { id: 'all', ar: 'الكل', en: 'All' },
    { id: 'supplement', ar: 'مكملات', en: 'Supplements' },
    { id: 'equipment', ar: 'أدوات', en: 'Equipment' },
    { id: 'clothes', ar: 'ملابس', en: 'Clothes' },
    { id: 'food', ar: 'أكل', en: 'Food' }
  ];
  var PROD_FALLBACK = ['v6/sp/calisthenics.jpg', 'v6/sp/crossfit.jpg', 'v6/sp/bodybuilding.jpg', 'v6/sp/running.jpg'];
  function products() { return Array.isArray(S.form.products) ? S.form.products : []; }
  function prodPhoto(p, i) { return p.photo || (ASSET + 'assets/' + PROD_FALLBACK[i % PROD_FALLBACK.length]); }
  function cart() { return S.form.cart || (S.form.cart = {}); }
  function cartLines() {
    var c = cart(), out = [];
    products().forEach(function (p) { if (c[p.id]) out.push({ p: p, q: c[p.id] }); });
    return out;
  }
  function cartTotal() { return cartLines().reduce(function (t, l) { return t + Number(l.p.price) * l.q; }, 0); }
  function price(n) {
    var v = Math.round((Number(n) || 0) * 100) / 100;
    return arDigits(v % 1 === 0 ? String(v) : v.toFixed(2));
  }
  function cur() { return '<span class="cur">' + L('ج.م', 'EGP') + '</span>'; }
  function money(n) { return price(n) + ' ' + cur(); }

  function bodyStore() {
    var cat = S.form.cat || 'all';
    var list = products().filter(function (p) { return cat === 'all' || p.cat === cat; });
    var count = cartLines().reduce(function (t, l) { return t + l.q; }, 0);
    return '<div class="c-screen c-page c-navpad">' +
      '<div class="c-page-head">' +
        '<h1 class="c-h1">' + L('المتجر', 'Store') + '</h1>' +
        (count ? '<p class="c-sub">' + L(ar(count) + ' في السلة — ' + money(cartTotal()), count + ' in cart — ' + money(cartTotal())) + '</p>' : '') +
      '</div>' +
      '<div class="c-page-body">' +
        '<div class="c-chips c-chips-wrap">' + CATS.map(function (c) {
          return '<button type="button" class="c-chip' + (c.id === cat ? ' on' : '') + '" data-c-cat="' + c.id + '">' + L(c.ar, c.en) + '</button>';
        }).join('') + '</div>' +
        (list.length ? '<div class="c-grid">' + list.map(function (p) {
          return '<div class="c-prod">' +
            '<div class="c-prod-img"><img src="' + esc(prodPhoto(p, list.indexOf(p))) + '" alt="" loading="lazy"></div>' +
            '<b class="c-prod-n">' + esc(p.name) + '</b>' +
            '<div class="c-prod-b"><span class="c-prod-p">' + money(p.price) + '</span>' +
              '<button type="button" class="c-prod-add" data-c-add="' + esc(p.id) + '" aria-label="' + L('أضف', 'Add') + '">+</button></div>' +
          '</div>';
        }).join('') + '</div>'
          : '<p class="c-empty">' + L('لا توجد منتجات في هذا القسم حاليًا.', 'No products in this section yet.') + '</p>') +
      '</div>' +
      (count ? '<div class="c-page-foot"><button type="button" class="c-btn c-btn-lime" data-c-go="c-cart">' + L('السلة — ' + money(cartTotal()), 'Cart — ' + money(cartTotal())) + '</button></div>' : '') +
    '</div>';
  }

  function bodyCart() {
    var lines = cartLines();
    return '<div class="c-screen c-page">' +
      '<div class="c-page-head">' +
        '<div class="c-bar"><button type="button" class="c-back c-back-sm" data-c-go="c-store" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button></div>' +
        '<h1 class="c-h1">' + L('السلة', 'Cart') + '</h1></div>' +
      '<div class="c-page-body">' +
        (lines.length ? '<ul class="c-cart">' + lines.map(function (l) {
          return '<li class="c-cart-i">' +
            '<span class="c-cart-n">' + esc(l.p.name) + '<i>' + money(l.p.price) + '</i></span>' +
            '<span class="c-qty"><button type="button" data-c-q="-1" data-id="' + esc(l.p.id) + '">−</button><b>' + ar(l.q) + '</b><button type="button" data-c-q="1" data-id="' + esc(l.p.id) + '">+</button></span>' +
          '</li>';
        }).join('') + '</ul><div class="c-total"><span>' + L('الإجمالي', 'Total') + '</span><b>' + money(cartTotal()) + '</b></div>'
          : '<p class="c-empty">' + L('السلة فارغة.', 'Your cart is empty.') + '</p>') +
      '</div>' +
      (lines.length ? '<div class="c-page-foot"><button type="button" class="c-btn c-btn-lime" data-c-go="c-checkout">' + L('إتمام الطلب', 'Checkout') + '</button></div>' : '') +
    '</div>';
  }

  function bodyCheckout() {
    var lines = cartLines();
    return '<div class="c-screen c-page">' +
      '<div class="c-page-head">' +
        '<div class="c-bar"><button type="button" class="c-back c-back-sm" data-c-go="c-cart" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button></div>' +
        '<h1 class="c-h1">' + L('إتمام الطلب', 'Checkout') + '</h1>' +
        '<p class="c-sub">' + L(ar(lines.length) + ' صنف — ' + money(cartTotal()), lines.length + ' items — ' + money(cartTotal())) + '</p></div>' +
      '<div class="c-page-body">' +
        '<label class="c-field"><span>' + L('الاسم', 'Name') + '</span><input class="c-input" id="c-f-buyer" value="' + esc(S.form.buyer || '') + '" placeholder="' + L('اسمك بالكامل', 'Your full name') + '"></label>' +
        '<label class="c-field"><span>' + L('رقم الهاتف', 'Phone') + '</span><input class="c-input" id="c-f-bphone" inputmode="tel" value="' + esc(S.form.buyerPhone || '') + '" placeholder="' + L('010…', '010…') + '"></label>' +
        '<label class="c-field"><span>' + L('العنوان', 'Address') + '</span><input class="c-input" id="c-f-baddr" value="' + esc(S.form.buyerAddr || '') + '" placeholder="' + L('المدينة والشارع', 'City and street') + '"></label>' +
        payBlock() +
        '<p class="c-msg" id="c-sub-msg">' + esc(S.msg) + '</p>' +
      '</div>' +
      '<div class="c-page-foot"><button type="button" class="c-btn c-btn-lime" data-c-auth="order">' + L('تأكيد الطلب', 'Place order') + '</button></div>' +
    '</div>';
  }

  /* تاريخ مقروء بالعربي: «الجمعة 28 نوفمبر» — أرقام لاتينية */
  var AR_MONTHS_C = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var AR_DAYS_C = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function dateLabel(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m) return String(iso || '');
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
    if (isNaN(d.getTime())) return String(iso || '');
    var sameYear = Number(m[1]) === new Date().getFullYear();
    if (S.lang === 'en') return Number(m[3]) + ' ' + AR_MONTHS_C[Number(m[2]) - 1] + (sameYear ? '' : ' ' + m[1]);
    return AR_DAYS_C[d.getDay()] + ' ' + Number(m[3]) + ' ' + AR_MONTHS_C[Number(m[2]) - 1] + (sameYear ? '' : ' ' + m[1]);
  }
  function bodyOrders() {
    var list = Array.isArray(S.form.orders) ? S.form.orders : [];
    var ST = {
      submitted: ['قيد التنفيذ', 'In progress'],
      confirmed: ['مؤكد', 'Confirmed'],
      delivered: ['تم التسليم', 'Delivered'],
      cancelled: ['ملغي', 'Cancelled'],
      rejected: ['مرفوض', 'Rejected']
    };
    return '<div class="c-screen c-page c-navpad">' +
      '<div class="c-page-head">' +
        '<button type="button" class="c-back c-back-sm" data-c-go="c-store" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button>' +
        '<h1 class="c-h1">' + L('طلباتك', 'Your orders') + '</h1>' +
        (list.length ? '<p class="c-sub">' + L(ar(list.length) + ' طلبات — آخرهم ' + dateLabel(list[0].date || ''), list.length + ' orders — latest ' + dateLabel(list[0].date || '')) + '</p>' : '') +
      '</div>' +
      '<div class="c-page-body">' +
        (list.length ? '<ul class="c-orders">' + list.map(function (o) {
          var st = ST[o.status] || ST.submitted;
          return '<li class="c-order"><span class="c-order-t"><b>' + esc(o.title || L('طلب', 'Order')) + '</b>' +
            '<i>' + esc(dateLabel(o.date || '')) + ' — ' + money(o.total) + '</i></span>' +
            '<span class="c-badge c-badge-' + esc(o.status) + '">' + L(st[0], st[1]) + '</span></li>';
        }).join('') + '</ul>'
          : '<p class="c-empty">' + L('لا توجد طلبات بعد.', 'No orders yet.') + '</p>') +
      '</div>' +
    '</div>';
  }

  /* تسجيل مكان — كان ميت في القديم (#place-apply-section) */
  function bodyPlace() {
    var KINDS = [['gym', 'جيم', 'Gym'], ['club', 'نادي', 'Club'], ['clinic', 'عيادة', 'Clinic'], ['store', 'متجر', 'Store']];
    return '<div class="c-screen c-page">' +
      '<div class="c-page-head">' +
        '<div class="c-bar"><button type="button" class="c-back c-back-sm" data-c-go="c-explore" aria-label="' + L('رجوع', 'Back') + '">' + icoBack() + '</button></div>' +
        '<h1 class="c-h1">' + L('سجّل مكانك', 'List your place') + '</h1>' +
        '<p class="c-sub">' + L('نتحقق من البيانات ثم ننشرها في اكتشف.', 'We check the details, then publish it in Explore.') + '</p></div>' +
      '<div class="c-page-body">' +
        '<div class="c-chips">' + KINDS.map(function (k) {
          return '<button type="button" class="c-chip' + ((S.form.placeKind || 'gym') === k[0] ? ' on' : '') + '" data-c-kind="' + k[0] + '">' + L(k[1], k[2]) + '</button>';
        }).join('') + '</div>' +
        '<label class="c-field"><span>' + L('اسم المكان', 'Place name') + '</span><input class="c-input" id="c-f-pname" value="' + esc(S.form.placeName || '') + '"></label>' +
        '<label class="c-field"><span>' + L('المدينة', 'City') + '</span><input class="c-input" id="c-f-pcity" value="' + esc(S.form.placeCity || '') + '"></label>' +
        '<label class="c-field"><span>' + L('العنوان', 'Address') + '</span><input class="c-input" id="c-f-paddr" value="' + esc(S.form.placeAddr || '') + '"></label>' +
        '<label class="c-field"><span>' + L('رقم التواصل', 'Contact number') + '</span><input class="c-input" id="c-f-pphone" inputmode="tel" value="' + esc(S.form.placePhone || '') + '"></label>' +
        '<p class="c-msg" id="c-sub-msg">' + esc(S.msg) + '</p>' +
      '</div>' +
      '<div class="c-page-foot"><button type="button" class="c-btn c-btn-lime" data-c-auth="place">' + L('إرسال الطلب', 'Send request') + '</button></div>' +
    '</div>';
  }

  function wireStore(root) {
    root.querySelectorAll('[data-c-cat]').forEach(function (b) {
      b.addEventListener('click', function () { S.form.cat = b.dataset.cCat; rerender(); });
    });
    root.querySelectorAll('[data-c-add]').forEach(function (b) {
      b.addEventListener('click', function () { var id = b.dataset.cAdd; cart()[id] = (cart()[id] || 0) + 1; rerender(); });
    });
    root.querySelectorAll('[data-c-q]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.id, d = Number(b.dataset.cQ), c = cart();
        c[id] = (c[id] || 0) + d; if (c[id] <= 0) delete c[id]; rerender();
      });
    });
  }

  function wireBuy(root) {
    var v = S.form;
    var bind = function (sel, key) { var el = root.querySelector(sel); if (el) el.addEventListener('input', function () { v[key] = el.value; }); };
    bind('#c-f-buyer', 'buyer'); bind('#c-f-bphone', 'buyerPhone'); bind('#c-f-baddr', 'buyerAddr');
    bind('#c-f-pname', 'placeName'); bind('#c-f-pcity', 'placeCity'); bind('#c-f-paddr', 'placeAddr'); bind('#c-f-pphone', 'placePhone');
    root.querySelectorAll('[data-c-pay]').forEach(function (b) {
      b.addEventListener('click', function () { S.form.payMethod = b.dataset.cPay; rerender(); });
    });
    root.querySelectorAll('[data-c-kind]').forEach(function (b) {
      b.addEventListener('click', function () { S.form.placeKind = b.dataset.cKind; rerender(); });
    });
    var ref = root.querySelector('#c-f-ref');
    if (ref) ref.addEventListener('input', function () { S.form.ref = ref.value; });
    root.querySelectorAll('[data-c-auth]').forEach(function (b) {
      b.addEventListener('click', function () {
        var act = b.dataset.cAuth;
        if (typeof S.onSubmit === 'function') S.onSubmit(act, { cart: cart(), total: cartTotal(), method: S.form.payMethod, ref: S.form.ref, place: { kind: S.form.placeKind, name: S.form.placeName, city: S.form.placeCity, address: S.form.placeAddr, phone: S.form.placePhone } });
        else setMsg(root, L('الطلب أونلاين مش متاح دلوقتي. كلّم فريقنا ونظبطه معاك.', 'Ordering online is not available yet — message our team and we will sort it with you.'));
      });
    });
  }


  /* ============================================================
     مكتبة الأغذية — بتحل مكان #food-screen القديمة
     القيم لكل 100 جرام: c سعرة · p بروتين · cb كارب · f دهن
     ============================================================ */
  var FOOD_CATS = [
    ['protein', 'بروتين'], ['carb', 'نشويات'], ['dairy', 'ألبان'], ['fruit', 'فاكهة'],
    ['veg', 'خضار'], ['fat', 'دهون ومكسرات'], ['dish', 'أكلات مصرية'], ['drink', 'مشروبات'], ['supplement', 'مكملات']
  ];
  var FOOD_ICON = {
    protein: '<path d="M9.5 5.2a4.3 4.3 0 1 0 0 8.6 4.3 4.3 0 0 0 0-8.6z"/><path d="M12.6 12.1 19 18.5"/><path d="M15.6 15.1l2.1-2.1"/><path d="M18.2 17.7l2.1-2.1"/>',
    carb: '<path d="M3.6 12h16.8a8.4 8.4 0 0 1-16.8 0z"/><path d="M8.2 9.4c0-1.9 1-3 1-3M12 8.9c0-1.9 1-3 1-3M15.8 9.4c0-1.9 1-3 1-3"/>',
    dairy: '<path d="M8.4 3.4h7.2v3l2 3.2v10.9H6.4V9.6l2-3.2z"/><path d="M6.4 12.2h11.2"/>',
    fruit: '<path d="M12 8.2c-3.6 0-5.6 2.6-5.6 5.4 0 2.9 2.6 5.6 5.6 5.6s5.6-2.7 5.6-5.6c0-2.8-2-5.4-5.6-5.4z"/><path d="M12 8.2V4.6"/><path d="M12 5.4c1.6-.9 3.2-.6 4 .2"/>',
    veg: '<path d="M12 20.4c-4.2 0-7.4-2.6-7.4-6.2 0-2.6 1.7-4.5 3.6-4.5.9 0 1.6.3 2.1.8.5-.5 1.2-.8 1.7-.8.5 0 1.2.3 1.7.8.5-.5 1.2-.8 2.1-.8 1.9 0 3.6 1.9 3.6 4.5 0 3.6-3.2 6.2-7.4 6.2z"/><path d="M12 9.7V4.6"/>',
    fat: '<path d="M12 4.2s6 6.1 6 9.9a6 6 0 0 1-12 0c0-3.8 6-9.9 6-9.9z"/>',
    dish: '<path d="M4 10.4h16v4.4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M2.2 10.4h19.6"/><path d="M9 6.6c0-1.4.8-2.2.8-2.2M13.6 6.6c0-1.4.8-2.2.8-2.2"/>',
    drink: '<path d="M7 3.6h10l-1.2 16.8H8.2z"/><path d="M7.4 9.2h9.2"/>',
    supplement: '<rect x="3.2" y="9" width="17.6" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M8.8 8.8 15.2 15.2"/>'
  };
  function foodIcon(cat) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
      (FOOD_ICON[cat] || FOOD_ICON.dish) + '</svg>';
  }
  var FOOD_PAGE = 30;

  /* البيانات الحقيقية: food-library.js + library/food-extra.js (موديولات ES
     في جذر الموقع). بنحمّلها بـ import() مرة واحدة وبنسيبها في FOOD_DATA،
     فالشاشة بتشتغل من غير أي حقن على window. */
  var FOOD_DATA = null, FOOD_LOADING = false, FOOD_FAILED = false;

  function foodCats() {
    if (FOOD_DATA && FOOD_DATA.cats) {
      var keys = Object.keys(FOOD_DATA.cats);
      if (keys.length) {
        return keys.map(function (k) {
          var v = FOOD_DATA.cats[k] || {};
          return [k, S.lang === 'en' ? (v.en || v.ar || k) : (v.ar || v.en || k)];
        });
      }
    }
    return FOOD_CATS;
  }

  function loadFoodData(done) {
    if (FOOD_DATA || FOOD_LOADING) return;
    FOOD_LOADING = true;
    var paths = ['food-library.js', 'library/food-library.js'];
    var i = 0;
    function finish(foods, cats) {
      FOOD_DATA = { foods: Array.isArray(foods) ? foods : [], cats: cats || null };
      FOOD_LOADING = false;
      if (typeof done === 'function') done();
    }
    function giveUp() {
      FOOD_LOADING = false;
      FOOD_FAILED = true;
      if (typeof done === 'function') done();
    }
    function next() {
      if (i >= paths.length) { giveUp(); return; }
      var url = SCRIPT_BASE + paths[i++];
      var req;
      try { req = import(url); } catch (e) { next(); return; }
      req.then(function (mod) {
        var foods = (mod && (mod.FOOD_LIBRARY || mod.default)) || [];
        var cats = (mod && mod.FOOD_CATEGORIES) || null;
        var exReq;
        try { exReq = import(SCRIPT_BASE + 'library/food-extra.js'); } catch (e) { finish(foods, cats); return; }
        exReq.then(function (ex) {
          var extra = (ex && (ex.FOOD_LIBRARY_EXTRA || ex.default)) || [];
          finish((Array.isArray(foods) ? foods : []).concat(Array.isArray(extra) ? extra : []), cats);
        }).catch(function () { finish(foods, cats); });
      }).catch(function () { next(); });
    }
    next();
  }

  function foodSource() {
    if (FOOD_DATA && FOOD_DATA.foods.length) return FOOD_DATA.foods;
    var src = window.ADAM_FOOD_LIBRARY || S.form.foods || window.FOOD_LIBRARY || [];
    return Array.isArray(src) ? src : [];
  }
  function customFoods() { return Array.isArray(S.form.customFoods) ? S.form.customFoods : (S.form.customFoods = []); }
  function allFoods() {
    var custom = customFoods();
    var ids = custom.map(function (f) { return f.id; });
    return custom.concat(foodSource().filter(function (f) { return ids.indexOf(f.id) === -1; }));
  }
  function foodCatName(key) {
    var c = FOOD_CATS.filter(function (x) { return x[0] === key; })[0];
    return c ? c[1] : '';
  }
  function fn(n) { var v = Math.round((Number(n) || 0) * 10) / 10; return String(v); }

  function bodyFoodLib() {
    var cat = S.form.foodCat || '';
    var q = String(S.form.foodQ || '').trim().toLowerCase();
    var shown = Number(S.form.foodShown || FOOD_PAGE);
    var all = allFoods();
    var list = all.filter(function (f) {
      if (cat && f.cat !== cat) return false;
      if (!q) return true;
      return String(f.ar || '').toLowerCase().indexOf(q) !== -1 || String(f.en || '').toLowerCase().indexOf(q) !== -1;
    });
    var page = list.slice(0, shown);
    var more = list.length - page.length;
    var form = !!S.form.foodForm;
    var loading = !all.length && !FOOD_FAILED;
    if (loading && !FOOD_LOADING) {
      loadFoodData(function () { if (isV6()) v6render(); else renderLocal(); });
    }

    var rows = page.map(function (f) {
      return '<li class="c-food">' +
        '<span class="c-food-ic">' + foodIcon(f.cat) + '</span>' +
        '<span class="c-food-t"><b>' + esc(f.ar || f.en || '') + '</b>' +
          '<i class="c-macros">' +
            '<span>' + L('بروتين', 'Protein') + ' ' + fn(f.p) + '</span>' +
            '<span>' + L('كارب', 'Carbs') + ' ' + fn(f.cb) + '</span>' +
            '<span>' + L('دهن', 'Fat') + ' ' + fn(f.f) + '</span>' +
          '</i></span>' +
        '<span class="c-food-k"><b>' + fn(f.c) + '</b><i>' + L('سعرة', 'kcal') + '</i></span>' +
      '</li>';
    }).join('');

    return '<div class="c-screen c-page">' +
      '<div class="c-page-head">' +
        '<h1 class="c-h1">' + L('مكتبة الأغذية', 'Food library') + '</h1>' +
        '<p class="c-sub">' + (all.length
          ? L('القيم لكل 100 جرام — ' + ar(all.length) + ' صنف', 'Values per 100 g — ' + all.length + ' foods')
          : (loading ? L('جارٍ تحميل المكتبة…', 'Loading the library…') : L('تعذّر تحميل المكتبة', 'The library did not load'))) + '</p>' +
      '</div>' +
      '<div class="c-page-body">' +
        '<input class="c-input c-food-q" id="c-food-q" type="search" placeholder="' + L('ابحث باسم الصنف…', 'Search a food…') + '" value="' + esc(S.form.foodQ || '') + '">' +
        '<div class="c-chips c-chips-wrap">' +
          '<button type="button" class="c-chip' + (cat === '' ? ' on' : '') + '" data-c-fcat="">' + L('الكل', 'All') + '</button>' +
          foodCats().map(function (c) {
            return '<button type="button" class="c-chip' + (cat === c[0] ? ' on' : '') + '" data-c-fcat="' + c[0] + '">' + c[1] + '</button>';
          }).join('') +
        '</div>' +
        (page.length ? '<ul class="c-foods">' + rows + '</ul>'
          : (loading ? '<p class="c-empty">' + L('جارٍ تحميل المكتبة…', 'Loading the library…') + '</p>'
            : '<p class="c-empty">' + L('لا يوجد صنف بهذا الاسم. جرّب كلمة أقصر أو أضفه بنفسك.', 'No food with that name. Try a shorter word or add it yourself.') + '</p>')) +
        (more > 0 ? '<button type="button" class="c-btn c-btn-line c-food-more" data-c-fmore>' + L('عرض ' + ar(more) + ' صنف آخر', 'Show ' + more + ' more') + '</button>' : '') +
        (form ? '<div class="c-food-form">' +
            '<span class="c-kicker">' + L('صنف جديد', 'New food') + '</span>' +
            '<label class="c-field"><span>' + L('اسم الصنف', 'Food name') + '</span><input class="c-input" id="c-nf-name" value="' + esc((S.form.foodNew || {}).name || '') + '"></label>' +
            '<label class="c-field"><span>' + L('القسم', 'Category') + '</span><select class="c-input" id="c-nf-cat">' +
              foodCats().map(function (c) {
                var sel = ((S.form.foodNew || {}).cat || 'protein') === c[0] ? ' selected' : '';
                return '<option value="' + c[0] + '"' + sel + '>' + c[1] + '</option>';
              }).join('') + '</select></label>' +
            '<div class="c-row4">' +
              '<label class="c-field"><span>' + L('سعرة', 'Kcal') + '</span><input class="c-input" id="c-nf-c" inputmode="decimal" placeholder="0"></label>' +
              '<label class="c-field"><span>' + L('بروتين', 'Protein') + '</span><input class="c-input" id="c-nf-p" inputmode="decimal" placeholder="0"></label>' +
              '<label class="c-field"><span>' + L('كارب', 'Carbs') + '</span><input class="c-input" id="c-nf-cb" inputmode="decimal" placeholder="0"></label>' +
              '<label class="c-field"><span>' + L('دهن', 'Fat') + '</span><input class="c-input" id="c-nf-f" inputmode="decimal" placeholder="0"></label>' +
            '</div>' +
            '<p class="c-note">' + L('القيم لكل 100 جرام.', 'Values per 100 g.') + '</p>' +
            '<p class="c-msg" id="c-food-msg">' + esc(S.msg) + '</p>' +
          '</div>' : '') +
      '</div>' +
      '<div class="c-page-foot">' +
        (form
          ? '<button type="button" class="c-btn c-btn-lime" data-c-fsave>' + L('حفظ الصنف', 'Save food') + '</button>' +
            '<button type="button" class="c-btn c-btn-plain" data-c-fcancel>' + L('إلغاء', 'Cancel') + '</button>'
          : '<button type="button" class="c-btn c-btn-line" data-c-fadd>' + L('إضافة صنف جديد', 'Add a new food') + '</button>') +
      '</div>' +
    '</div>';
  }

  function wireFoodLib(root) {
    var v = S.form;
    var q = root.querySelector('#c-food-q');
    if (q) q.addEventListener('input', function () { v.foodQ = q.value; v.foodShown = FOOD_PAGE; rerenderKeepFocus(q); });
    root.querySelectorAll('[data-c-fcat]').forEach(function (b) {
      b.addEventListener('click', function () { v.foodCat = b.dataset.cFcat; v.foodShown = FOOD_PAGE; rerender(); });
    });
    var more = root.querySelector('[data-c-fmore]');
    if (more) more.addEventListener('click', function () { v.foodShown = Number(v.foodShown || FOOD_PAGE) + FOOD_PAGE; rerender(); });
    var add = root.querySelector('[data-c-fadd]');
    if (add) add.addEventListener('click', function () { v.foodForm = true; S.msg = ''; rerender(); });
    var cancel = root.querySelector('[data-c-fcancel]');
    if (cancel) cancel.addEventListener('click', function () { v.foodForm = false; rerender(); });
    var nf = root.querySelector('#c-nf-name');
    if (nf) nf.addEventListener('input', function () { v.foodNew = v.foodNew || {}; v.foodNew.name = nf.value; });
    var nfc = root.querySelector('#c-nf-cat');
    if (nfc) nfc.addEventListener('change', function () { v.foodNew = v.foodNew || {}; v.foodNew.cat = nfc.value; });
    ['c', 'p', 'cb', 'f'].forEach(function (k) {
      var el = root.querySelector('#c-nf-' + k);
      if (el) el.addEventListener('input', function () { v.foodNew = v.foodNew || {}; v.foodNew[k] = el.value.replace(/[^0-9.]/g, ''); });
    });
    var save = root.querySelector('[data-c-fsave]');
    if (save) save.addEventListener('click', function () {
      var n = v.foodNew || {};
      if (!String(n.name || '').trim()) { S.msg = L('اكتب اسم الصنف أولًا.', 'Write the food name first.'); rerender(); return; }
      var food = {
        id: 'custom_' + Date.now().toString(36),
        cat: n.cat || 'protein',
        ar: String(n.name).trim(),
        en: String(n.name).trim(),
        c: Number(n.c || 0), p: Number(n.p || 0), cb: Number(n.cb || 0), f: Number(n.f || 0),
        custom: true
      };
      customFoods().unshift(food);
      v.foodForm = false; v.foodNew = {}; S.msg = '';
      if (typeof S.onSubmit === 'function') S.onSubmit('addFood', food);
      rerender();
    });
  }

  /* ---------------- ربط الأزرار ---------------- */
  /* ---------------- الخروج ----------------
     زر الخروج في التصميم الجديد بينفّذ الخروج بنفسه: بيدوس زر
     الخروج الحقيقي في التطبيق (#logout-btn → signOut(auth))، فمش
     بيفتح شاشة الخروج القديمة. onSubmit('signout') احتياطي بس.
  */
  function doSignOut() {
    /* علامة الخروج المقصود: الهيكل بيستعملها عشان يعرض شاشة الترحيب في v6.
       من غير العلامة دي، أي قراءة غلط لحالة الدخول كانت بترمي المستخدم على الترحيب. */
    try { window.__ADAM_SIGNED_OUT = true; } catch (e) {}
    var b = document.getElementById('logout-btn');
    if (b) { b.click(); return true; }
    try {
      if (window.__adamNav && window.__adamNav.go && typeof window.__adamNav.go.signout === 'function') {
        window.__adamNav.go.signout();
        return true;
      }
    } catch (e) { /* تجاهل */ }
    if (typeof S.onSubmit === 'function') { S.onSubmit('signout', {}); return true; }
    return false;
  }

  function wireCommon(root) {
    if (root && !root.__cSignout) {
      root.__cSignout = true;
      root.addEventListener('click', function (e) {
        var t = e.target;
        var b = t && t.closest ? t.closest('[data-c-auth="signout"]') : null;
        if (!b) return;
        e.preventDefault();
        e.stopPropagation();
        doSignOut();
      }, true);
    }
    if (isV6()) {
      var nonav = NO_NAV.indexOf(S.screen) !== -1;
      /* شاشات الدخول والتسجيل مالهاش تاب بار: لو سبنا c-navpad عليها،
         الـ120px بتوع التاب بار بتاكل آخر الشاشة والزرار بيتقطع. */
      root.classList.toggle('c-nonav', nonav);
      root.classList.toggle('c-navpad', !nonav);
      root.classList.add('c-flex');
    }
    root.querySelectorAll('[data-c-go]').forEach(function (b) {
      b.addEventListener('click', function () { go(b.dataset.cGo); });
    });
    root.querySelectorAll('[data-c-lang]').forEach(function (b) {
      b.addEventListener('click', function () { S.lang = (S.lang === 'en') ? 'ar' : 'en'; applyDir(); if (isV6()) v6render(); else renderLocal(); });
    });
  }

  function setMsg(root, text) {
    var el = root.querySelector('.c-msg');
    if (el) el.textContent = text;
  }

  function wireAuth(root, mode) {
    var emailEl = root.querySelector('#c-login-email') || root.querySelector('#c-signup-email');
    var pwEl = root.querySelector('#c-login-pw') || root.querySelector('#c-signup-pw');
    var pw2El = root.querySelector('#c-signup-pw2');
    if (emailEl) emailEl.addEventListener('input', function () { S.auth.email = emailEl.value; });
    if (pwEl) pwEl.addEventListener('input', function () { S.auth.pw = pwEl.value; });
    if (pw2El) pw2El.addEventListener('input', function () { S.auth.pw2 = pw2El.value; });

    root.querySelectorAll('[data-c-auth]').forEach(function (b) {
      b.addEventListener('click', function () {
        var act = b.dataset.cAuth;
        if (act === 'email') {
          S.form.emailOpen = true;
          var box = root.querySelector('#c-signup-email-box');
          if (box) box.classList.remove('hidden');
          return;
        }
        if (typeof S.onSubmit === 'function') {
          var res = S.onSubmit(act, { email: S.auth.email, pw: S.auth.pw, pw2: S.auth.pw2, mode: mode });
          if (res && typeof res.then === 'function') {
            b.disabled = true;
            res.then(function (out) {
              b.disabled = false;
              if (out && out.screen) go(out.screen);
              else if (out && out.message) setMsg(root, out.message);
            }).catch(function (err) {
              b.disabled = false;
              setMsg(root, (err && err.message) || L('حدث خطأ، أعد المحاولة.', 'Something went wrong, try again.'));
            });
          }
          return;
        }
        /* من غير ربط بالتطبيق: تنقّل بس عشان الشاشات تتفرج عليها */
        setMsg(root, L('تعذّر إتمام العملية، أعد المحاولة.', 'Could not complete that, please try again.'));
      });
    });
  }

  /* ---------------- سجل الشاشات ---------------- */
  var SCREENS = {
    'c-welcome': { body: bodyWelcome, wire: function () {} },
    'c-login': { body: bodyLogin, wire: function (r) { wireAuth(r, 'login'); } },
    'c-signup': { body: bodySignup, wire: function (r) { wireAuth(r, 'signup'); } },
    'c-verify': { body: bodyVerify, wire: function (r) { wireAuth(r, 'verify'); } },
    'c-loadfail': { body: bodyLoadFail, wire: function (r) { wireAuth(r, 'loadfail'); } },
    'c-trial': { body: bodyTrial, wire: function (r) { wireAuth(r, 'trial'); } },
    'c-form': { body: bodyForm, wire: wireForm },
    'c-team': { body: bodyTeam, wire: wireTeam },
    'c-team-spec': { body: bodyTeamSpec, wire: wireTeamSpec },
    'c-specialists': { body: bodySpecialists, wire: function () {} },
    'c-provider': { body: bodyProvider, wire: function () {} },
    'c-explore': { body: bodyExplore, wire: wireExplore },
    'c-profile': { body: bodyProfile, wire: wireProfile },
    'c-subscription': { body: bodySubscription, wire: wireSub },
    'c-provider-sub': { body: bodyProviderSub, wire: wireSub },
    'c-store': { body: bodyStore, wire: wireStore },
    'c-cart': { body: bodyCart, wire: wireStore },
    'c-checkout': { body: bodyCheckout, wire: wireBuy },
    'c-orders': { body: bodyOrders, wire: function () {} },
    'c-place': { body: bodyPlace, wire: wireBuy },
    'c-food-lib': { body: bodyFoodLib, wire: wireFoodLib }
  };

  /* ---------------- نقطة الوصل مع adam-v6.js ----------------
     السطرين المطلوبين في render():
       var ext = (window.ADAM_V6_EXT || {})[state.screen];
       if (ext && ext.body) body = ext.body(state);
       ... بعد host.innerHTML:  if (ext && ext.wire) ext.wire(host, render);
  */
  window.ADAM_V6_EXT = window.ADAM_V6_EXT || {};
  Object.keys(SCREENS).forEach(function (id) {
    window.ADAM_V6_EXT[id] = {
      body: function (state) { v6state = state || v6state; S.lang = (state && state.lang) || S.lang; S.screen = id; return SCREENS[id].body(); },
      wire: function (root, rerender) { v6render = rerender || v6render; wireCommon(root); SCREENS[id].wire(root); }
    };
  });

  /* ---------------- تسجيل على واجهة adam-v6.js ----------------
     لو النسخة اللي عند مالك adam-v6.js فيها window.ADAMV6_SCREENS
     ({ render:({data,state})=>html, onMount:(host,{data,state})=>{} })
     الشاشات بتتسجل عليه تلقائيًا. لو مش موجودة، الدالة بترجع false
     والشاشات تفضل متاحة على window.ADAM_V6_EXT.
  */
  /* تاب الشريط لكل شاشة عميل — بس الشاشات اللي جوّه تاب فعلًا (قرار المالك 8 ديسمبر) */
  var SCREEN_NAV = {
    'c-specialists': 'team', 'c-team': 'team', 'c-team-spec': 'team',
    'c-provider': 'team', 'c-provider-sub': 'team'
  };
  function registerIntoV6() {
    var reg = window.ADAMV6_SCREENS;
    if (!reg || typeof reg !== 'object') return false;
    Object.keys(SCREENS).forEach(function (id) {
      reg[id] = {
        nav: SCREEN_NAV[id] || '',
        render: function (ctx) {
          var data = (ctx && ctx.data) || {}, state = (ctx && ctx.state) || {};
          if (state) { v6state = state; S.lang = state.lang || S.lang; }
          S.screen = id;
          if (data && typeof data === 'object') Object.assign(S.form, data);
          return SCREENS[id].body();
        },
        onMount: function (host, ctx) {
          if (!host) return;
          var root = host.classList && host.classList.contains('c-screen') ? host : host.querySelector('.c-screen');
          var box = (root && root.parentNode) || host;
          v6render = function () {
            box.innerHTML = SCREENS[id].body();
            var r2 = box.querySelector('.c-screen');
            if (r2) r2.setAttribute('dir', S.lang === 'ar' ? 'rtl' : 'ltr');
            wireCommon(box);
            SCREENS[id].wire(box);
          };
          wireCommon(host);
          SCREENS[id].wire(host);
        }
      };
    });
    return true;
  }
  window.AdamV6ClientRegister = registerIntoV6;
  window.AdamV6Client = window.AdamV6Client || {};
  window.AdamV6Client.register = registerIntoV6;
  window.AdamV6Client.signOut = doSignOut;

  /* ---------------- ربط الشاشات القديمة ----------------
     الشاشة القديمة food (مكتبة الأغذية) بقت c-food-lib.
     لو الراوتر حاطط الخريطة على window، بنضيف السطر من غير ما نلمس
     ملفه؛ ولو لأ، مالك adam-v6-router.js بيضيف:
       OLD_TO_V6.food = 'c-food-lib';
     و signout مش بيتفتح كشاشة: بيتنفّذ بـ window.AdamV6Client.signOut().
  */
  window.AdamV6Client.oldToV6 = window.AdamV6Client.oldToV6 || {};
  window.AdamV6Client.oldToV6.food = 'c-food-lib';
  try {
    ['ADAMV6_OLD_TO_V6', 'OLD_TO_V6', 'ADAM_OLD_TO_V6'].forEach(function (k) {
      var m = window[k];
      if (m && typeof m === 'object' && !Array.isArray(m) && !m.food) m.food = 'c-food-lib';
    });
  } catch (e) { /* تجاهل */ }

  /* ---------------- تشغيل مستقل (معاينة/لقطة) ---------------- */
  function statusBar() {
    return '<div class="v6-status"><span>9:41</span><span class="v6-sig">' +
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 17h3v4H2zM7.5 13h3v8h-3zM13 9h3v12h-3zM18.5 5h3v16h-3z"/></svg>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="7.5" width="17" height="9" rx="2.4"/><rect x="4" y="9.5" width="12.5" height="5" rx="1.2" fill="currentColor" stroke="none"/><path d="M21 10.5v3"/></svg>' +
      '</span></div>';
  }

  function renderLocal() {
    if (!hostEl) return;
    var id = SCREENS[S.screen] ? S.screen : 'c-welcome';
    var sc = SCREENS[id];
    hostEl.className = 'v6-app c-flex' + (NO_NAV.indexOf(id) !== -1 ? ' c-nonav' : '');
    hostEl.setAttribute('dir', S.lang === 'ar' ? 'rtl' : 'ltr');
    applyDir();
    hostEl.innerHTML = statusBar() + '<div class="v6-body">' + sc.body() + '</div>';
    wireCommon(hostEl);
    sc.wire(hostEl);
  }

  registerIntoV6();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', registerIntoV6);
  else setTimeout(registerIntoV6, 0);
  window.addEventListener('load', registerIntoV6);

  /* لو التطبيق ماوصّلش onSubmit، شاشات الدخول بتبقى ماكيت وبتقول
     «الربط غير موصول». الجسر ده بيخليها تدخل فعلاً على Firebase. */
  /* لو التطبيق ماوصّلش onSubmit، شاشات الدخول بتبقى ماكيت. الجسر ده بيخليها
     تدخل فعلاً على Firebase، وكل نوع فشل بيطلع برسالته بدل رسالة واحدة (B17). */
  function authText(code) {
    try { if (typeof window.__adamAuthText === 'function') return window.__adamAuthText(code); } catch (e) {}
    return L('تعذّر الدخول — جرّب تاني.', 'Could not sign in — try again.');
  }

  /* مخرج أمان: لو جسر الدخول مش موجود خالص، ممنوع نقفل على المستخدم —
     بنوريه زرار يفتح شاشة الدخول القديمة (هي الموصولة بـFirebase). */
  function offerLegacyLogin() {
    try {
      if (document.getElementById('c-legacy-login')) return;
      var host = document.querySelector('.c-screen.c-auth') || document.querySelector('.c-screen');
      if (!host) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'c-legacy-login';
      b.className = 'c-btn c-btn-plain';
      b.textContent = L('افتح شاشة الدخول القديمة', 'Open the old sign-in screen');
      b.addEventListener('click', function () {
        try {
          document.body.classList.remove('v6-on');
          document.body.classList.remove('v6-guest');
          window.__ADAM_V6_LATCH = true;
          var m = document.getElementById('adam-v6-mount');
          if (m) m.hidden = true;
          var back = document.getElementById('adam-v6-back');
          if (back) back.hidden = false;
        } catch (e) {}
      });
      host.appendChild(b);
    } catch (e) {}
  }

  if (typeof S.onSubmit !== 'function') {
    S.onSubmit = function (act, d) {
      var b = window.__adamAuthBridge;
      var out = function (m) { return { message: m }; };
      if (!b) {
        offerLegacyLogin();
        return Promise.resolve(out(L('جارٍ الاتصال بالسيرفر… جرّب بعد لحظة.', 'Connecting… try again in a moment.')));
      }
      d = d || {};
      var fail = function (e) { return out(authText(e && e.code)); };
      if (act === 'login') {
        if (!d.email || !d.pw) return Promise.resolve(out(L('اكتب الإيميل وكلمة المرور.', 'Enter your email and password.')));
        return b.signIn(d.email, d.pw).then(function () { return null; }, fail);
      }
      if (act === 'signup') {
        if (!d.email || !d.pw) return Promise.resolve(out(L('اكتب الإيميل وكلمة المرور.', 'Enter your email and password.')));
        if (d.pw2 != null && d.pw2 !== d.pw) return Promise.resolve(out(L('كلمتا المرور غير متطابقتين.', 'The passwords do not match.')));
        return b.signUp(d.email, d.pw).then(function () { return null; }, function (e) {
          var code = (e && e.code) || '';
          if (code === 'auth/email-already-in-use') {
            return out(L('الإيميل ده مسجّل بالفعل، سجّل الدخول.', 'That email already has an account — sign in.'));
          }
          if (code === 'auth/weak-password') {
            return out(L('كلمة المرور ضعيفة — ٦ حروف على الأقل.', 'That password is too weak — at least 6 characters.'));
          }
          return out(authText(code));
        });
      }
      if (act === 'forgot') {
        if (!d.email) return Promise.resolve(out(L('اكتب إيميلك الأول.', 'Enter your email first.')));
        return b.reset(d.email).then(function () {
          return out(L('بعتنالك رابط تغيير كلمة المرور على إيميلك.', 'We sent a password reset link to your email.'));
        }, function (e) {
          var code = (e && e.code) || '';
          if (code === 'auth/too-many-requests') return out(L('طلبات كتير — استنى دقيقة وجرّب تاني.', 'Too many tries — wait a minute.'));
          if (code === 'auth/invalid-email') return out(L('الإيميل مش مظبوط — راجع الكتابة.', 'That email does not look right.'));
          return out(L('تعذّر الإرسال، جرّب تاني.', 'Could not send it, try again.'));
        });
      }
      if (act === 'google') {
        var g = b.googleV6 || b.google;
        return Promise.resolve().then(function () { return g.call(b); }).then(function () { return null; }, fail);
      }
      if (act === 'apple') {
        if (!b.appleV6) {
          return Promise.resolve(out(L('الدخول بأبل مش متاح هنا — استخدم جوجل أو الإيميل.', 'Apple sign-in is not available here — use Google or email.')));
        }
        return Promise.resolve().then(function () { return b.appleV6(); }).then(function () { return null; }, fail);
      }
      return Promise.resolve(out(L('مش متاح هنا.', 'Not available here.')));
    };
  }

  window.AdamV6Client = {
    mount: function (el, o) {
      hostEl = el;
      o = o || {};
      if (o.lang) S.lang = o.lang;
      if (o.screen) S.screen = o.screen;
      if (o.onSubmit) S.onSubmit = o.onSubmit;
      if (o.assets) ASSET = o.assets;
      renderLocal();
      return window.AdamV6Client;
    },
    go: function (id) { S.screen = id; renderLocal(); return window.AdamV6Client; },
    setData: function (d) { Object.assign(S.form, d || {}); renderLocal(); return window.AdamV6Client; },
    register: registerIntoV6,
    screens: Object.keys(SCREENS),
    get state() { return S; }
  };
})();
