/* adam-overlay-guard.js
   Rule: one overlay at a time, and no overlay may swallow taps on the bottom bar.

   - If the first-run tour shows on this page load, the daily check-in does not open on
     that load either, even after the tour is dismissed. It is only hidden (display:none),
     never closed: no app state is written, so it opens on the next visit instead.
   - The tour stops capturing pointer events outside its own card, so the bottom bar and
     the page underneath keep working while the tour is up.

   Runs after app.js. No change to app.js. The observer watches body childList only (never
   attributes), so adding the class below cannot feed back into it. */
(function () {
  var TOUR = '#tour';
  var QC = '#ap-qc';
  var DEFER = 'aog-defer';
  var DEFER_TOUR = 'aog-defer-tour';
  /* شاشات شغل المدرب والأدمن: التور مبيغطيهاش */
  var WORKSPACES = ['#admin-panel-screen', '#clients-screen', '#coach-screen',
                    '#provider-home-screen', '#adherence-screen', '#clearance-screen',
                    '#providers-screen'];

  /* ===== طبقة واحدة في المرة =====
     الشريط السفلي بيقعد على z-index 100001 عشان يفضل ظاهر فوق لوحة المتجر
     (آدم طلبه في كل الشاشات). بس ده معناه إنه بيطلع فوق المودالات والشيتات
     كمان: تحليل الفيديو (9600)، مودال الإدارة (9998)، شيت المتصدرين (99998).
     فأول ما أي واحد من دول يفتح، الشريط بيتخفي بدل ما يغطيه.
     لوحة المتجر (#company-store-screen) والتور مش في القايمة عن قصد: الاتنين
     شاشات والشريط لازم يفضل ظاهر عليهم (التور ليه فتحته الخاصة اللي بتوريك
     الشريط نفسه). */
  var STACK = ['.am-host', '.adm-modal', '.sq-lb', '#adam-role-sheet', '.ap-qc', '#wd-sheet', '#story-view'];

  var style = document.createElement('style');
  style.setAttribute('data-adam-overlay-guard', '1');
  style.textContent =
    'html.aog-stack .appbar{display:none!important}' +
    '#tour{pointer-events:none!important}' +
    '#tour .tour-hole{pointer-events:none!important}' +
    '#tour .tour-pop{pointer-events:auto!important}' +
    '#ap-qc.' + DEFER + '{display:none!important}' +
    '#tour.' + DEFER_TOUR + '{display:none!important}';
  (document.head || document.documentElement).appendChild(style);

  var seenTour = false;
  var lockCleared = false;
  var tourAsked = false; /* المستخدم طلب التور بنفسه (زر الإعادة) */

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('#tour-replay-client, [data-tour-replay], .tour-replay')) tourAsked = true;
  }, true);

  function workspaceOpen() {
    for (var i = 0; i < WORKSPACES.length; i++) {
      if (visible(document.querySelector(WORKSPACES[i]))) return true;
    }
    return false;
  }

  function visible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    var s = getComputedStyle(el);
    return s.display !== 'none' && s.visibility !== 'hidden';
  }

  function stackOpen() {
    for (var i = 0; i < STACK.length; i++) {
      var el = document.querySelector(STACK[i]);
      if (visible(el)) return true;
    }
    return false;
  }

  function apply() {
    if (document.documentElement) document.documentElement.classList.toggle('aog-stack', stackOpen());
    var tourEl = document.querySelector(TOUR);
    if (visible(tourEl)) seenTour = true;
    /* نفس القاعدة: التور مبيغطيش شاشة شغل. بيتخفي مش بيتقفل، ومفيش أي حالة بتتكتب،
       فبيظهر في زيارة تانية. لو المستخدم طلبه بنفسه بنسيبه يظهر. */
    if (tourEl && !tourAsked && workspaceOpen()) tourEl.classList.add(DEFER_TOUR);
    var qc = document.querySelector(QC);
    if (!qc || !seenTour) return;
    if (!qc.classList.contains(DEFER)) {
      qc.classList.add(DEFER);
      if (!lockCleared && document.body) {
        document.body.classList.remove('ap-qc-lock');
        lockCleared = true;
      }
    }
  }

  apply();
  [0, 150, 400, 800, 1500, 2500, 4000, 6000, 9000, 13000, 18000, 25000].forEach(function (ms) {
    setTimeout(apply, ms);
  });

  /* كل ثانية طول ما فيه طبقة مفتوحة: الشيتات كتير منها بتتقفل أو بتفتح بتغيير
     كلاس على نفس العنصر (مش عقدة جديدة)، والمراقب تحت بيشوف عقد الـbody بس.
     من غير الفحص ده الشريط بيفضل مخفي بعد ما الشيت يقفل. */
  setInterval(function () {
    if (document.documentElement && document.documentElement.classList.contains('aog-stack')) apply();
  }, 1000);

  if (document.body) {
    new MutationObserver(function (muts) {
      /* أي تغيير في عقد الـbody (زيادة أو نقصان) بيعيد الحساب — الشيتات بتتقفل
         بشيل العقدة، ولو استنينا الإضافة بس الشريط كان بيفضل مخفي بعد القفل. */
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].type === 'childList') { apply(); return; }
      }
    }).observe(document.body, { childList: true });
  }
})();
