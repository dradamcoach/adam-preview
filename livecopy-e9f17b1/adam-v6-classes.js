/* ADAM v6 — شاشة «الكلاسات» (دور المدرب). بديل classes-screen القديمة.
   الحقول كلها موجودة: رجوع · «الكلاسات» · اللستة · إضافة كلاس (اسم، رياضة، وقت) · حفظ · رسالة.
   الأرقام لاتينية زي باقي التطبيق، والرجوع سهم واحد في هيدر الشاشة.
   البيانات بتقرا من نفس مصدر بيانات لوحة المدرب. */
(function () {
  'use strict';
  var R = window.ADAMV6_SCREENS || (window.ADAMV6_SCREENS = {});
  var CHEV = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>';
  var SPORTS = ['كمال أجسام', 'كروس فيت', 'تاباتا', 'سايكلنج', 'موبيليتي'];
  /* البيانات الحقيقية: مجموعة classes (نفس اللي شاشة الكلاسات القديمة بتقراها) */
  function realRows() {
    var D = window.AdamCoach && window.AdamCoach.data;
    var list = (D && typeof D.classes === 'function') ? (D.classes() || []) : [];
    return list.map(function (c) {
      return {
        id: String(c.id || ''),
        name: String(c.name || c.title || 'حصة'),
        sport: String(c.sport || c.type || ''),
        time: String(c.time || c.date || ''),
        members: Array.isArray(c.members) ? c.members.length : (Number(c.members) || 0)
      };
    });
  }
  var S = { rows: [], msg: '', name: '', sport: SPORTS[0], time: '', loaded: false, loading: false, failed: false };

  function load() {
    var D = window.AdamCoach && window.AdamCoach.data;
    if (!D || typeof D.loadClasses !== 'function') { S.loaded = true; S.failed = true; return Promise.resolve(); }
    S.loading = true;
    return Promise.resolve(D.loadClasses()).then(function () {
      S.rows = realRows(); S.loading = false; S.loaded = true; S.failed = false;
    }, function () { S.rows = []; S.loading = false; S.loaded = true; S.failed = true; });
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function view() {
    var list;
    if (S.loading) list = '<li class="cs-empty">بيحمّل حصصك…</li>';
    else if (S.failed) list = '<li class="cs-empty">تعذّر تحميل الحصص. جرّب تحدّث الصفحة.</li>';
    else if (!S.rows.length) list = '<li class="cs-empty">مفيش حصص لسه — أول حصة تعملها هتظهر هنا.</li>';
    else list = S.rows.map(function (r) {
      return '<li class="cs-card"><div class="cs-head"><b>' + esc(r.name) + '</b><span class="cs-tag">' + esc(r.sport) + '</span></div>' +
        '<p class="cs-time">' + esc(r.time) + '</p>' +
        '<p class="cs-meta">' + r.members + ' عضو</p>' +
        '<button type="button" class="cs-open" data-cs-open="' + r.id + '">افتح الحصة</button></li>';
    }).join('');
    var opts = SPORTS.map(function (s) { return '<option' + (s === S.sport ? ' selected' : '') + '>' + s + '</option>'; }).join('');
    return '<div class="v6-body cs">' +
      '<div class="cs-top">' +
        '<div class="cs-toprow">' +
          '<button type="button" class="cs-back" data-cs="back" aria-label="رجوع">' + CHEV + '</button>' +
          '<h1>الكلاسات</h1>' +
        '</div>' +
        '<p>حصصك ومين فيها · الإضافة لسه مش مفعّلة</p>' +
      '</div>' +
      '<div class="cs-count"><b>' + S.rows.length + '</b><span>كلاس</span></div>' +
      '<ul class="cs-list">' + list + '</ul>' +
      '<div class="cs-add"><h2>إضافة كلاس</h2>' +
        '<input type="text" data-cs="name" placeholder="اسم الكلاس" value="' + esc(S.name) + '">' +
        '<div class="cs-row"><select data-cs="sport">' + opts + '</select>' +
        '<input type="text" data-cs="time" placeholder="الوقت (7:00 ص · 45 دقيقة)" value="' + esc(S.time) + '"></div>' +
        '<button type="button" class="cs-save" data-cs="save" disabled title="الحفظ لسه مش مفعّل">حفظ الكلاس (لسه مش مفعّل)</button>' +
        '<p class="cs-msg">' + esc(S.msg) + '</p></div></div>';
  }
  function go(k) {
    try { if (window.AdamV6Router && window.AdamV6Router.open(k)) return; } catch (e) {}
    try { if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go(k); } catch (e2) {}
  }
  function wire(root) {
    function repaint() { root.innerHTML = view(); wire(root); }
    var back = root.querySelector('[data-cs="back"]');
    if (back) back.addEventListener('click', function () { go('clients'); });
    Array.prototype.forEach.call(root.querySelectorAll('[data-cs-open]'), function (b) {
      b.addEventListener('click', function () {
        window.ADAMV6_PICK = window.ADAMV6_PICK || {};
        window.ADAMV6_PICK.class = b.getAttribute('data-cs-open');
        go('class-detail');
      });
    });
    var nm = root.querySelector('[data-cs="name"]'), tm = root.querySelector('[data-cs="time"]'), sp = root.querySelector('[data-cs="sport"]');
    if (nm) nm.addEventListener('input', function () { S.name = nm.value; });
    if (tm) tm.addEventListener('input', function () { S.time = tm.value; });
    if (sp) sp.addEventListener('change', function () { S.sport = sp.value; });
    var save = root.querySelector('[data-cs="save"]');
    if (save) save.addEventListener('click', function () {
      if (!S.name.trim() || !S.time.trim()) { S.msg = 'الاسم والوقت مطلوبين.'; repaint(); return; }
      S.rows.unshift({ id: 'n' + S.rows.length, name: S.name.trim(), sport: S.sport, time: S.time.trim(), members: 0 });
      S.msg = 'الكلاس ظاهر في اللستة — الحفظ الفعلي لسه من شاشة الكلاسات القديمة.'; S.name = ''; S.time = '';
      repaint();
    });
  }
  function css() {
    var old = document.getElementById('cs-css');
    if (old) old.remove();
    var st = document.createElement('style'); st.id = 'cs-css';
    st.textContent = [
      '.cs{direction:rtl;padding:0 0 28px}', '.cs-top{padding:18px 18px 8px}',
      '.cs-toprow{display:flex;align-items:center;gap:10px}',
      '.cs-toprow h1{margin:0;font-size:24px;font-weight:800;letter-spacing:-.4px;flex:1 1 auto;text-align:start}',
      '.cs-top p{margin:6px 0 0;font-size:12px;opacity:.62}',
      '.cs-sample{display:inline-block;padding:1px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-size:10.5px;opacity:.8}',
      '.cs-back{appearance:none;background:none;border:0;color:inherit;padding:2px;margin-inline-start:-4px;cursor:pointer;opacity:.72;display:inline-flex;align-items:center;flex:0 0 auto}',
      '.cs-count{display:flex;align-items:baseline;gap:8px;padding:0 18px 10px}',
      '.cs-count b{font-size:34px;font-weight:800;letter-spacing:-1px;color:#3ce884}',
      '.cs-count span{font-size:12px;opacity:.6}',
      '.cs-list{list-style:none;margin:0;padding:0}',
      '.cs-card{padding:16px 18px;border-top:1px solid rgba(255,255,255,.07)}',
      '.cs-head{display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.cs-head b{font-size:15px;font-weight:700}',
      '.cs-tag{font-size:10.5px;padding:4px 10px;border-radius:999px;background:rgba(60,232,132,.14);color:#8df0b6}',
      '.cs-time{margin:8px 0 0;font-size:12.5px;opacity:.7}',
      '.cs-meta{margin:4px 0 0;font-size:11px;opacity:.45}',
      '.cs-open{margin-top:10px;appearance:none;background:none;border:1px solid rgba(255,255,255,.14);color:inherit;font:inherit;font-size:12px;padding:8px 12px;border-radius:999px;cursor:pointer}',
      '.cs-add{padding:22px 18px 0;border-top:1px solid rgba(255,255,255,.07);margin-top:6px}',
      '.cs-add h2{margin:0 0 12px;font-size:15px;font-weight:700}',
      '.cs-add input,.cs-add select{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:14px;direction:rtl;text-align:start}',
      '.cs-row{display:flex;gap:8px;margin-top:10px}', '.cs-row select{flex:1}', '.cs-row input{flex:1.4}',
      '.cs-save{width:100%;margin-top:12px;padding:14px;border-radius:14px;border:0;background:#3ce884;color:#06210f;font:inherit;font-weight:800;font-size:14.5px;cursor:pointer}',
      '.cs-msg{margin:10px 0 0;font-size:12px;opacity:.75;min-height:16px}',
      '.cs-empty{padding:26px 18px;text-align:center;font-size:13px;opacity:.6;border-top:1px solid rgba(255,255,255,.07)}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }
  R['classes-coach'] = { nav: '', ar: 'الكلاسات', en: 'Classes', cta: false,
    render: function () { css(); return view(); },
    onMount: function (root) {
      css(); wire(root);
      if (S.loaded) return;
      load().then(function () {
        if (!root || !root.isConnected) return;
        root.innerHTML = view(); wire(root);
      });
    } };
  window.AdamV6Classes = { open: function () { go('classes-coach'); } };
})();
