/* adam-layout-guard.js
   1) When a signed-in role screen is on display, the marketing landing page is taken out of
      layout entirely (display:none), not merely covered, so the document stops being as tall
      as the landing and nothing scrolls behind the panel.

   2) The calculators tab strip (#calc-tabs) is a flex row with justify-content:center whose
      content (414px) is wider than its box (322px at 390). Centering an overflowing flex row
      spills content off BOTH ends, and the start side cannot be scrolled back into view, so
      the first tab (the selected one) sits at a negative x and is unreachable. Switching the
      strip to flex-start keeps every tab reachable, and the selected tab is scrolled to the
      start of the strip when the screen opens.

   Runs after app.js. No change to app.js. Observer watches body childList only. */
(function () {
  var ROLE_SCREENS = ['#client-screen', '#clients-screen', '#company-store-screen', '#admin-panel-screen'];
  var LANDING = '#welcome-screen';
  var CLS = 'aog-role';

  var style = document.createElement('style');
  style.setAttribute('data-adam-layout-guard', '1');
  style.textContent =
    'html.' + CLS + ' ' + LANDING + '{display:none!important}' +
    '#calc-tabs{justify-content:flex-start!important;scroll-padding-inline:5px}' +
    '#calc-tabs>*{flex:0 0 auto}';
  (document.head || document.documentElement).appendChild(style);

  function visible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    var s = getComputedStyle(el);
    return s.display !== 'none' && s.visibility !== 'hidden';
  }

  function fixCalcStrip() {
    var strip = document.getElementById('calc-tabs');
    if (!strip || !visible(strip)) return;
    var on = strip.querySelector('.on') || strip.querySelector('.active');
    if (!on) return;
    var off = on.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    if (off < 0) strip.scrollLeft += off - 5;
  }

  function apply() {
    var role = false;
    for (var i = 0; i < ROLE_SCREENS.length; i++) {
      if (visible(document.querySelector(ROLE_SCREENS[i]))) { role = true; break; }
    }
    document.documentElement.classList.toggle(CLS, role);
    fixCalcStrip();
  }

  apply();
  /* app.js بينادي apply() من showScreen مع كل شاشة (window.ADAM_LAYOUT_GUARD)،
     فالمراقبة دي بقت شبكة أمان للتبديلات اللي مش بتعدّي على showScreen. */
  window.ADAM_LAYOUT_GUARD = { apply: apply };
  [0, 150, 400, 800, 1500, 2500, 4000, 6000, 9000, 13000, 18000].forEach(function (ms) { setTimeout(apply, ms); });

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
