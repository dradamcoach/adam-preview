/*
 * ADAM — خريطة العضلات في المكتبة (من تصميم v6، كانت شغالة 7-8 ديسمبر).
 * زرار «خريطة العضلات» يفتح جسم ADAM (رجل/ست، أمام/خلف). الضغط على عضلة
 * يعرض تمارينها: الأساسية أولًا ثم اللي بتشتغل معها.
 * الملفات: muscle-map/body-*.jpg + overlay-*.svg + regions.json + exercise-regions.json
 * app.js بيقرا window.__adamMM.sel() و rank(id) جوه renderLibrary. أي خطأ هنا بيتبلع.
 */
(function () {
  'use strict';
  var DIR = 'muscle-map/';
  var sex = 'male', view = 'front', sel = '', data = null, loading = null;
  var BACK = ['abductors'];
  var EXTRA = { abductors: { ar: 'المبعدة', en: 'Abductors' }, adductors: { ar: 'الضامة', en: 'Adductors' } };
  var TXT = {
    ar: { btn: 'خريطة العضلات', male: 'رجل', female: 'امرأة', front: 'من الأمام', back: 'من الخلف', hint: 'اضغط على عضلة لعرض تمارينها', clear: 'إلغاء الاختيار', err: 'تعذّر فتح الخريطة الآن', sec: 'تعمل معها' },
    en: { btn: 'Muscle map', male: 'Male', female: 'Female', front: 'Front', back: 'Back', hint: 'Tap a muscle to see its exercises', clear: 'Clear selection', err: 'Could not open the map right now', sec: 'Also works' }
  };
  function lang() { return (document.documentElement.lang === 'en' || document.documentElement.dir === 'ltr') ? 'en' : 'ar'; }
  function L(k) { return TXT[lang()][k] || k; }
  function get(name, json) {
    return fetch(DIR + name).then(function (r) { if (!r.ok) throw new Error(name); return json ? r.json() : r.text(); });
  }
  function compose(key, svgText) {
    var doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    var root = doc.documentElement;
    if (!root || root.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) throw new Error('bad svg');
    root.querySelectorAll('defs [id]').forEach(function (n) { n.setAttribute('id', 'mmp-' + key + '-' + n.getAttribute('id')); });
    if (!root.getAttribute('viewBox')) root.setAttribute('viewBox', '0 0 896 1200');
    var groups = root.querySelectorAll('[data-region]');
    if (!groups.length) throw new Error('no regions');
    groups.forEach(function (g) { g.classList.add('adm-r'); g.setAttribute('fill-rule', 'evenodd'); });
    /* المناطق الكبيرة (المبعدة) ترجع لورا عشان ماتغطيش البطن والفخذ وقت الضغط */
    Array.prototype.slice.call(groups).forEach(function (g) {
      if (BACK.indexOf(g.getAttribute('data-region')) !== -1) root.insertBefore(g, root.firstChild);
    });
    root.removeAttribute('width'); root.removeAttribute('height');
    root.setAttribute('class', 'mm-svg mm-photo');
    return '<div class="mm-stack"><img class="mm-photo-base" src="' + DIR + 'body-' + key + '.jpg" alt="" draggable="false">' +
      new XMLSerializer().serializeToString(root) + '</div>';
  }
  function load() {
    if (data) return Promise.resolve(data);
    if (loading) return loading;
    var keys = ['male-front', 'male-back', 'female-front', 'female-back'];
    var jobs = [get('regions.json', true), get('exercise-regions.json', true)];
    keys.forEach(function (k) { jobs.push(get('overlay-' + k + '.svg', false)); });
    loading = Promise.all(jobs).then(function (res) {
      var views = {}, regions = {}, map = {};
      keys.forEach(function (k, i) { views[k] = compose(k, res[2 + i]); });
      (res[0].muscles || []).forEach(function (m) { regions[m.svg_id || m.id] = { ar: m.label_ar, en: m.label_en, med: m.detail_anatomical || '' }; });
      res[1].forEach(function (x) { map[x.id] = [x.primary || [], x.secondary || []]; });
      data = { views: views, regions: regions, map: map };
      return data;
    }).catch(function (e) { loading = null; throw e; });
    return loading;
  }
  function name(id) { var r = (data && data.regions[id]) || EXTRA[id]; return r ? ((lang() === 'en' ? r.en : r.ar) || id) : id; }
  function rerender() { try { if (window.__adamLibRender) window.__adamLibRender(); } catch (e) { /* اختياري */ } }
  function paint() {
    var panel = document.getElementById('mm-panel');
    if (!panel || panel.classList.contains('hidden') || !data) return;
    var host = document.getElementById('mm-svg');
    var key = sex + '-' + view;
    if (host.getAttribute('data-key') !== key || host.getAttribute('data-lang') !== lang()) {
      host.innerHTML = data.views[key];
      host.setAttribute('data-key', key);
      host.setAttribute('data-lang', lang());
      host.querySelectorAll('.adm-r').forEach(function (g) {
        g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', name(g.getAttribute('data-region')));
      });
    }
    host.querySelectorAll('.adm-r').forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-region') === sel); });
    panel.querySelectorAll('[data-mm-sex]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-mm-sex') === sex); });
    panel.querySelectorAll('[data-mm-view]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-mm-view') === view); });
    var info = document.getElementById('mm-info');
    info.textContent = '';
    if (!sel) { info.textContent = L('hint'); return; }
    var h = document.createElement('div'); h.className = 'mm-name'; h.textContent = name(sel);
    var med = document.createElement('div'); med.className = 'mm-med'; med.dir = 'ltr'; med.textContent = (data.regions[sel] || {}).med || '';
    var c = document.createElement('button'); c.type = 'button'; c.className = 'link mm-clear'; c.textContent = L('clear');
    c.addEventListener('click', function () { pick(sel); });
    info.append(h, med, c);
  }
  function pick(id) { sel = (sel === id) ? '' : id; paint(); rerender(); }
  function init() {
    var btn = document.getElementById('lib-map-btn');
    var panel = document.getElementById('mm-panel');
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {
      if (!panel.classList.contains('hidden')) {
        panel.classList.add('hidden'); btn.classList.remove('active');
        if (sel) { sel = ''; rerender(); }
        return;
      }
      load().then(function () { panel.classList.remove('hidden'); btn.classList.add('active'); paint(); })
        .catch(function () { var m = document.getElementById('lib-message'); if (m) m.textContent = L('err'); });
    });
    panel.addEventListener('click', function (e) {
      var s = e.target.closest('[data-mm-sex]'); if (s) { sex = s.getAttribute('data-mm-sex'); paint(); return; }
      var v = e.target.closest('[data-mm-view]'); if (v) { view = v.getAttribute('data-mm-view'); paint(); return; }
      var g = e.target.closest('.adm-r'); if (g) pick(g.getAttribute('data-region'));
    });
    panel.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var g = e.target.closest && e.target.closest('.adm-r');
      if (g) { e.preventDefault(); pick(g.getAttribute('data-region')); }
    });
  }
  window.__adamMM = {
    sel: function () { return data ? sel : ''; },
    /* 0 أساسية، 1 تعمل معها، -1 لا علاقة */
    rank: function (id) { var m = data && data.map[id]; if (!m || !sel) return -1; return m[0].indexOf(sel) !== -1 ? 0 : (m[1].indexOf(sel) !== -1 ? 1 : -1); },
    label: function () { return L('sec'); },
    paint: paint
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
