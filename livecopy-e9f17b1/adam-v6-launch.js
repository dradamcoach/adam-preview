/* ADAM+ v6 — launcher for the TEST copy.
   Does nothing unless the page is opened with ?v6=1 (remembered for this browser tab).
   ?v6=0 turns it off again. ?v6=1&v6s=muscle (or home/sport/tools/workout/complete) opens a screen directly.
   Opens the six new screens as a full-screen layer INSIDE the app; the close button returns to the app.
   Touches no app.js code and no live data. */
(function () {
  'use strict';
  var on = false;
  try {
    var q = new URLSearchParams(location.search);
    var v = q.get('v6');
    if (v === '1') sessionStorage.setItem('adam.v6', '1');
    if (v === '0') sessionStorage.removeItem('adam.v6');
    on = sessionStorage.getItem('adam.v6') === '1';
  } catch (e) { on = new URLSearchParams(location.search).get('v6') === '1'; }
  if (!on) return;

  var SCREENS = ['home', 'muscle', 'sport', 'tools', 'workout', 'complete', 'progress', 'food', 'team', 'library', 'recipes', 'stretch', 'profile'];
  var NAVOF = { home: 'today', muscle: 'train', sport: 'train', tools: 'train', workout: 'train', complete: 'train', progress: 'progress', food: 'food', team: 'team', library: 'train', recipes: 'food', stretch: 'train', profile: 'none' };
  var host = null, btn = null, loaded = false, loading = null;
  var bridgeReady = false, bridgeLoading = null, pendingPain = null;
  var en = (document.documentElement.lang || 'ar') === 'en';

  function loadAssets() {
    if (loaded) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = 'adam-v6.css';
      document.head.appendChild(l);
      var s = document.createElement('script');
      s.src = 'adam-v6.js';
      s.onload = function () { loaded = true; resolve(); };
      s.onerror = function () { loading = null; reject(new Error('adam-v6.js failed')); };
      document.head.appendChild(s);
    });
    return loading;
  }

  /* جسر البيانات الحقيقية — بيتحمّل مرة واحدة، ولو فشل الشاشات بتفضل شغالة ببياناتها */
  function loadBridge() {
    if (bridgeReady) return Promise.resolve();
    if (bridgeLoading) return bridgeLoading;
    bridgeLoading = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'adam-v6-data.js';
      s.onload = function () { bridgeReady = true; resolve(); };
      s.onerror = function () { bridgeLoading = null; reject(new Error('adam-v6-data.js failed')); };
      document.head.appendChild(s);
    });
    return bridgeLoading;
  }

  function realData() {
    if (!window.AdamV6Data) return Promise.resolve(null);
    return window.AdamV6Data.load().catch(function () { return null; });
  }

  function fmt(sec) {
    var n = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(n / 60), s = n % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  /* بيحفظ الجلسة اللي خلصت في progress.sessions ويرجع أرقامها للشاشة */
  function saveSession() {
    if (!window.AdamV6Data || !window.AdamV6) return Promise.resolve(null);
    var st = window.AdamV6.state || {};
    var s = st.session;
    if (!s || !s.sets || !s.sets.length) return Promise.resolve(null);
    return window.AdamV6Data.finishSession({
      title: (st.workout && st.workout.title) || s.name || '',
      setsByExercise: [{ lib: s.libId || '', key: s.slot || '', name: s.name || '', sets: s.sets }],
      pain: pendingPain
    }).then(function (entry) {
      if (!entry) return null;
      pendingPain = null;
      window.AdamV6.setData({
        complete: {
          duration: fmt(entry.dur),
          loadKg: entry.vol,
          sets: entry.sets,
          pain: entry.pain,
          note: entry.note || ''
        }
      });
      return entry;
    }).catch(function () { return null; });
  }

  function hooks() {
    return {
      onPick: function (kind, list) {
        if (window.AdamV6Data) window.AdamV6Data.pick(kind, list).catch(function () {});
      },
      onWater: function (n) {
        if (window.AdamV6Data) window.AdamV6Data.water(n).catch(function () {});
      },
      onDays: function (n) {
        if (window.AdamV6Data) window.AdamV6Data.pick('days', n).catch(function () {});
      },
      onSetDone: function (session, index) {
        if (!window.AdamV6Data || !session) return;
        var row = session.sets[index] || {};
        window.AdamV6Data.setActual(session.slot, index, row.kg, row.reps).catch(function () {});
      },
      onPain: function (pain) {
        pendingPain = pain;
      },
      onScreen: function (screen) {
        if (!window.AdamV6Data) return;
        if (screen === 'workout') window.AdamV6Data.startSession();
        if (screen === 'complete') saveSession();
      }
    };
  }

  function build() {
    host = document.createElement('div');
    host.id = 'adam-v6-layer';
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-label', 'ADAM+');
    host.style.cssText = 'position:fixed;inset:0;z-index:9990;background:#050b11;overflow:auto;-webkit-overflow-scrolling:touch;display:none;';
    var close = document.createElement('button');
    close.type = 'button';
    close.id = 'adam-v6-close';
    close.textContent = en ? 'Back to app' : 'رجوع للتطبيق';
    close.style.cssText = 'position:fixed;bottom:calc(96px + env(safe-area-inset-bottom));left:8px;right:auto;z-index:9992;padding:6px 11px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(8,19,28,.82);color:#cfe9dc;font:600 11px/1.2 inherit;font-family:inherit;cursor:pointer;';
    close.addEventListener('click', closeLayer);
    var mount = document.createElement('div');
    mount.id = 'adam-v6-mount';
    host.appendChild(mount);
    document.body.appendChild(host);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && host.style.display !== 'none') closeLayer(); });
  }

  function openLayer(screen) {
    if (!host) build();
    loadAssets()
      .then(loadBridge)
      .then(realData)
      .then(function (data) {
        var nav = (screen in NAVOF) ? NAVOF[screen] : 'today';
        var opts = {
          screen: screen || 'home', nav: nav, status: false,
          data: Object.assign({ lang: en ? 'en' : 'ar' }, data || {})
        };
        var h = hooks();
        Object.keys(h).forEach(function (k) { opts[k] = h[k]; });
        window.AdamV6.mount(document.getElementById('adam-v6-mount'), opts);
        host.style.display = 'block';
        host.scrollTop = 0;
        document.documentElement.style.overflow = 'hidden';
        if (btn) btn.style.display = 'none';
      })
      .catch(function () {
        if (btn) btn.textContent = en ? 'ADAM+ failed to load' : 'ADAM+ ماتحمّلش';
      });
  }

  function closeLayer() {
    if (host) host.style.display = 'none';
    document.documentElement.style.overflow = '';
    if (btn) btn.style.display = '';
  }

  function addButton() {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'adam-v6-launch';
    btn.textContent = en ? 'ADAM+ new screens (test)' : 'شاشات ADAM+ الجديدة (تجربة)';
    btn.style.cssText = 'position:fixed;inset-inline-end:12px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:9980;padding:10px 14px;border-radius:999px;border:1px solid rgba(80,230,140,.55);background:rgba(8,19,28,.9);color:#5bf0a0;font:700 13px/1 inherit;font-family:inherit;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.45);';
    btn.addEventListener('click', function () { openLayer('home'); });
    document.body.appendChild(btn);
  }

  function start() {
    /* زر الإقلاع وزر الرجوع اتشالوا: التصميم هو الموقع نفسه */
    try {
      var s = new URLSearchParams(location.search).get('v6s');
      if (s && SCREENS.indexOf(s) !== -1) openLayer(s);
    } catch (e) { /* ignore */ }
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
