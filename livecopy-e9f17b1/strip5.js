/* ============================================================
   ADAM — أنيميشن شريط الأدوار الخمسة (صفحة الترحيب)
   ملف مستقل: مبيلمسش adam-v6.js ولا adam-v6-client.js ولا index.html.
   بيشتغل لوحده: بيدوّر على .land5-fib في الصفحة كل ما الشاشة تترسم،
   وبيرسم خط العصب النابض بين صور الأدوار.

   قاعدة الأمان: لو أي حاجة هنا وقعت، الصفحة تفضل زي ما هي —
   الصور والعنوان والأزرار كلها HTML ثابت، والخط له مسار جاهز في الـ SVG.
   ============================================================ */
(function () {
  'use strict';
  if (window.__adamLand5) return;      /* مرة واحدة بس */
  window.__adamLand5 = true;

  var TT = 8;                          /* مدة الدورة بالثواني */
  var raf = 0, timer = 0, current = null;

  function svgEl(n, a) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', n);
    for (var k in a) { if (Object.prototype.hasOwnProperty.call(a, k)) e.setAttribute(k, a[k]); }
    return e;
  }

  function reduced() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (e) { return false; }
  }

  /* مسار مموّج بين مراكز الصور — بيتبني بالقياس عشان يظبط على أي عرض */
  function buildPath(centers, W, H) {
    var base = H * 0.5, d = '', i, c;
    var amp = Math.max(0.6, H * 0.055);
    if (!centers.length) return d;
    /* نبدأ من أقصى اليمين (أول مركز) ونروح للشمال */
    var sorted = centers.slice().sort(function (a, b) { return b - a; });
    d = 'M' + sorted[0].toFixed(2) + ',' + base.toFixed(2);
    for (i = 1; i < sorted.length; i++) {
      var x0 = sorted[i - 1], x1 = sorted[i], steps = Math.max(6, Math.round((x0 - x1) / 3));
      for (var s = 1; s <= steps; s++) {
        var x = x0 - (x0 - x1) * (s / steps);
        var y = base + amp * Math.sin((x0 - x) / ((x0 - x1) / (Math.PI * 2.2)));
        d += 'L' + x.toFixed(2) + ',' + y.toFixed(2);
      }
    }
    /* ذيل صغير بعد آخر صورة */
    c = sorted[sorted.length - 1];
    if (c > 8) d += 'L' + Math.max(4, c - 8).toFixed(2) + ',' + base.toFixed(2);
    return d;
  }

  function initOne(svg) {
    var wrap = svg.parentNode;
    var strip = svg.closest ? svg.closest('.land5-strip') : null;
    if (!strip) return null;
    var tilesBox = strip.querySelector('.land5-tiles');
    var labels = [].slice.call(strip.querySelectorAll('.land5-lb'));
    var tiles = [].slice.call(strip.querySelectorAll('.land5-tile'));
    if (!tilesBox || !tiles.length) return null;

    /* ارتفاع الشريط اللي فوق الشاشة (شريط الحالة في التطبيق) */
    try {
      var root = document.querySelector('.land5');
      if (root) root.style.setProperty('--l5-chrome', Math.max(0, Math.round(root.getBoundingClientRect().top)) + 'px');
    } catch (e) {}

    var W = Math.max(120, Math.round(wrap.getBoundingClientRect().width || 390));
    var H = 22;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('preserveAspectRatio', 'none');

    var box = tilesBox.getBoundingClientRect();
    var centers = tiles.map(function (t) {
      var r = t.getBoundingClientRect();
      return (r.left - box.left) + r.width / 2;
    });

    var d = buildPath(centers, W, H);
    var base = svg.querySelector('.land5-fib-base');
    var halo = svg.querySelector('.land5-fib-halo');
    var pulse = svg.querySelector('.land5-fib-pulse');
    if (base) base.setAttribute('d', d);
    if (halo) { halo.setAttribute('d', d); halo.style.opacity = '0'; }
    if (pulse) { pulse.setAttribute('d', d); pulse.style.opacity = '0'; }

    var L = 0;
    try { L = pulse && pulse.getTotalLength ? pulse.getTotalLength() : 0; } catch (e) { L = 0; }

    /* نقاط تفرّع صغيرة تحت كل صورة */
    var g = svg.querySelector('.land5-fib-br');
    if (g && centers.length) {
      g.innerHTML = '';
      centers.forEach(function (cx, i) {
        var dir = (i % 2 ? 1 : -1), len = 4 + ((i * 3) % 3);
        g.appendChild(svgEl('path', {
          d: 'M' + cx.toFixed(1) + ',' + (H * 0.5) + ' q' + (-2 * dir) + ',' + (dir * len * 0.6) + ' ' + (-4.5 * dir) + ',' + (dir * len),
          stroke: 'rgba(60,232,132,.34)', 'stroke-width': '0.75', fill: 'none', 'stroke-linecap': 'round'
        }));
      });
    }

    return { svg: svg, W: W, H: H, L: L, pulse: pulse, halo: halo, tiles: tiles, labels: labels };
  }

  function frame(state, u) {
    var N = state.tiles.length || 5;
    if (state.L && state.pulse) {
      var dash = state.L * 0.045;
      var off = (-(u * state.L) + dash * 0.5).toFixed(2);
      state.pulse.style.strokeDasharray = dash.toFixed(2) + ' ' + (state.L * 3).toFixed(2);
      state.pulse.style.strokeDashoffset = off;
      if (state.halo) {
        state.halo.style.strokeDasharray = dash.toFixed(2) + ' ' + (state.L * 3).toFixed(2);
        state.halo.style.strokeDashoffset = off;
        state.halo.style.opacity = '0.55';
      }
      var ends = Math.min(u, 1 - u);
      state.pulse.style.opacity = Math.max(0, Math.min(1, ends / 0.06)).toFixed(3);
    }
    var best = 0, bh = -1;
    for (var j = 0; j < N; j++) {
      var p = (j + 0.5) / N;
      var h = 1 - Math.min(1, Math.abs(u - p) / 0.10);
      h = Math.max(0, h); h = h * h * (3 - 2 * h);
      if (h > bh) { bh = h; best = j; }
      var t = state.tiles[j];
      if (!t) continue;
      t.style.transform = 'scale(' + (1 + 0.05 * h).toFixed(4) + ')';
      var ring = t.querySelector('.ring');
      if (ring) ring.style.opacity = h.toFixed(3);
      if (state.labels[j]) state.labels[j].style.color = h > 0.45 ? '#3CE884' : '#8ea2b9';
    }
    return best;
  }

  function stop() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (timer) { clearInterval(timer); timer = 0; }
  }

  function start() {
    stop();
    var svg = document.querySelector('.land5-fib');
    if (!svg) return;
    var state;
    try { state = initOne(svg); } catch (e) { state = null; }
    if (!state) return;                       /* الصفحة تفضل زي ما هي */
    current = state;

    if (reduced()) { frame(state, 0.5); return; }   /* حركة مقلّلة: ثابت على منتصف */

    var t0 = Date.now();
    function tick() {
      var u = ((Date.now() - t0) / 1000) / TT % 1;
      try { frame(state, u); } catch (e) { stop(); }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }

  function schedule() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { timer = 0; start(); }, 60);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule);
  } else {
    schedule();
  }
  window.addEventListener('load', schedule);
  window.addEventListener('resize', schedule);

  /* الشاشة بتترسم من جديد كل ما المستخدم يتنقّل — نتابع ظهور الشريط */
  try {
    var mo = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var n = list[i];
        if (n.addedNodes && n.addedNodes.length) {
          for (var j = 0; j < n.addedNodes.length; j++) {
            var a = n.addedNodes[j];
            if (a.nodeType === 1 && (a.classList && a.classList.contains('land5-fib') || (a.querySelector && a.querySelector('.land5-fib')))) {
              schedule(); return;
            }
          }
        }
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) { /* تجاهل */ }

  window.AdamLand5 = { refresh: schedule };
})();
