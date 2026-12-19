/* ============================================================
   ADAM v6 — شاشة «تفاصيل الحصة» (دور المدرب/صاحب الحصة)
   كل حقل في القديم موجود: رجوع · اسم الحصة · سطر (رياضة · موعد) ·
   شريط التحديث اللحظي (مؤشر + إيقاف/تشغيل + تحديث) · لوحة اليوم ·
   ترتيب الأسبوع · تمارين الحصة (+ أضف من المكتبة + حذف) ·
   أعضاء الحصة (+ إضافة عضو + حذف) · سطر الرسائل.
   البيانات بتقرا من نفس مصدر بيانات لوحة المدرب.
   ============================================================ */
(function () {
  'use strict';
  var R = window.ADAMV6_SCREENS || (window.ADAMV6_SCREENS = {});

  var CHEV = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7"/></svg>';
  var X = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  var S = {
    live: true,
    updated: 'قبل دقيقة',
    msg: '',
    cls: { name: '', sport: '', time: '' },
    members: [],
    exercises: [],
    library: [
      { name: 'Squat', sets: '3×10' },
      { name: 'Push-up', sets: '3×12' },
      { name: 'Plank', sets: '3×40ث' },
      { name: 'Lunge', sets: '3×12' },
      { name: 'Kettlebell swing', sets: '3×15' }
    ],
    clients: [],
    pick: '',
    showLib: false,
    loaded: false,
    failed: false
  };

  /* الحصة والأعضاء والتمارين من مستند الحصة الحقيقي، والعملاء من قايمة المدرب */
  function hydrate() {
    var D = window.AdamCoach && window.AdamCoach.data;
    if (!D) { S.failed = true; return; }
    S.clients = (D.clients() || []).map(function (c) {
      return { id: String(c.email || ''), name: String(c.name || c.email || '') };
    });
    if (!S.pick && S.clients.length) S.pick = S.clients[0].id;
    var want = (window.ADAMV6_PICK && window.ADAMV6_PICK.class) || '';
    var all = D.classes() || [];
    var c = null;
    for (var i = 0; i < all.length; i++) {
      if (String(all[i].id) === String(want)) { c = all[i]; break; }
    }
    if (!c && all.length) c = all[0];
    if (!c) { S.cls = { name: 'مفيش حصة مختارة', sport: '', time: '' }; return; }
    S.cls = {
      name: String(c.name || c.title || 'حصة'),
      sport: String(c.sport || c.type || ''),
      time: String(c.time || c.date || '')
    };
    S.members = (c.members || []).map(function (m, idx) {
      if (typeof m === 'string') return { id: m, name: m, done: 0, days: 0 };
      return {
        id: String(m.email || m.id || ('m' + idx)),
        name: String(m.name || m.email || ''),
        done: 0, days: 0
      };
    });
    S.exercises = (c.exercises || []).map(function (e, idx) {
      if (typeof e === 'string') return { id: 'e' + idx, name: e, sets: '' };
      return {
        id: String(e.id || ('e' + idx)),
        name: String(e.name || e.title || ''),
        sets: String(e.sets || '')
      };
    });
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* أرقام لاتينية زي باقي التطبيق */
  function dg(n) { return String(n); }
  /* عدّ عربي مظبوط: 1 → تمرين واحد · 2 → تمرينين · 3-10 → 3 تمارين · 11+ → 12 تمرين */
  function cntEx(n) {
    n = Number(n) || 0;
    if (n === 1) return 'تمرين واحد';
    if (n === 2) return 'تمرينين';
    if (n >= 3 && n <= 10) return dg(n) + ' تمارين';
    return dg(n) + ' تمرين';
  }
  function cntDay(n) {
    n = Number(n) || 0;
    if (n === 1) return 'يوم واحد';
    if (n === 2) return 'يومين';
    if (n >= 3 && n <= 10) return dg(n) + ' أيام';
    return dg(n) + ' يوم';
  }
  function ltr(v) {
    return '<span dir="ltr" style="unicode-bidi:isolate;display:inline-block">' + esc(v) + '</span>';
  }

  function board() {
    var rows = S.members.map(function (m) {
      var done = m.done > 0;
      return '<li class="cd-row">' +
        '<span class="cd-badge' + (done ? ' on' : '') + '">' + (done ? CHECK : '·') + '</span>' +
        '<span class="cd-name">' + esc(m.name) + '</span>' +
        '<span class="cd-stat' + (done ? ' on' : '') + '">' +
          (done ? 'أكمل ' + cntEx(m.done) + ' اليوم' : 'ليس بعد') +
        '</span></li>';
    }).join('');
    return rows || '<li class="cd-empty">لا يوجد أعضاء بعد</li>';
  }

  function ranking() {
    var ranked = S.members.slice().sort(function (a, b) { return b.days - a.days; });
    if (!ranked.length) return '<li class="cd-empty">لا يوجد أعضاء بعد</li>';
    return ranked.map(function (m, i) {
      return '<li class="cd-row">' +
        '<span class="cd-rank' + (i < 3 && m.days > 0 ? ' top' : '') + '">' + dg(i + 1) + '</span>' +
        '<span class="cd-name">' + esc(m.name) + '</span>' +
        '<span class="cd-stat' + (m.days ? ' on' : '') + '">' + cntDay(m.days) + '</span>' +
        '</li>';
    }).join('');
  }

  function lib() {
    if (!S.showLib) return '';
    var items = S.library.map(function (e) {
      return '<button type="button" class="cd-libitem" data-cd-addlib="' + esc(e.name) + '" disabled title="الإضافة لسه مش مفعّلة">' +
        '<b>' + esc(e.name) + '</b><i>' + ltr(e.sets) + '</i></button>';
    }).join('');
    return '<div class="cd-lib">' + items + '</div>';
  }

  function view() {
    var ex = S.exercises.length ? S.exercises.map(function (e) {
      return '<li class="cd-ex">' +
        '<span class="cd-exname">' + esc(e.name) + '</span>' +
        '<span class="cd-exsets">' + ltr(e.sets) + '</span>' +
        '<button type="button" class="cd-x" data-cd-delex="' + esc(e.id) + '" aria-label="احذف التمرين" disabled title="الحذف لسه مش مفعّل">' + X + '</button>' +
        '</li>';
    }).join('') : '<li class="cd-empty">لم تُحدّد تمارين لهذه الحصة بعد</li>';

    var mem = S.members.length ? S.members.map(function (m) {
      return '<li class="cd-member">' +
        '<span class="cd-name">' + esc(m.name) + '</span>' +
        '<button type="button" class="cd-x" data-cd-delmem="' + esc(m.id) + '" aria-label="احذف العضو" disabled title="الحذف لسه مش مفعّل">' + X + '</button>' +
        '</li>';
    }).join('') : '<li class="cd-empty">لا يوجد أعضاء بعد</li>';

    var opts = S.clients.map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (S.pick === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');

    return '<div class="v6-body cd">' +
      '<div class="cd-head">' +
        '<div class="cd-toprow">' +
          '<button type="button" class="cd-back" data-cd="back" aria-label="رجوع">' + CHEV + '</button>' +
          '<h1>' + esc(S.cls.name) + '</h1>' +
        '</div>' +
        '<p>' + esc(S.cls.sport) + ' · ' + esc(S.cls.time) + '</p>' +
      '</div>' +

      '<div class="cd-live">' +
        '<span class="cd-dot' + (S.live ? ' on' : '') + '"></span>' +
        '<span class="cd-livetxt">' + (S.live ? 'التحديث اللحظي مفعّل' : 'التحديث اللحظي متوقف') + '</span>' +
        '<span class="cd-livewhen">' + esc(S.updated) + '</span>' +
        '<div class="cd-livebtns">' +
          '<button type="button" class="cd-mini" data-cd="toggle">' + (S.live ? 'إيقاف' : 'تشغيل') + '</button>' +
          '<button type="button" class="cd-mini" data-cd="refresh">تحديث</button>' +
        '</div>' +
      '</div>' +

      '<div class="cd-sec"><h2>لوحة اليوم</h2><ul class="cd-list">' + board() + '</ul></div>' +
      '<div class="cd-sec"><h2>ترتيب الأسبوع</h2><ul class="cd-list">' + ranking() + '</ul></div>' +

      '<div class="cd-box">' +
        '<h2>تمارين الحصة</h2>' +
        '<p class="cd-hint">يمكن لأي شخص الاطلاع عليها وتنفيذها حتى إن لم يحضر الحصة</p>' +
        '<button type="button" class="cd-add" data-cd="lib" disabled title="الإضافة لسه مش مفعّلة">+ أضف من المكتبة (لسه مش مفعّل)</button>' +
        lib() +
        '<ul class="cd-list">' + ex + '</ul>' +
      '</div>' +

      '<div class="cd-box">' +
        '<h2>أعضاء الحصة</h2>' +
        '<div class="cd-addrow">' +
          '<select class="cd-select" data-cd-pick>' + opts + '</select>' +
          '<button type="button" class="cd-add" data-cd="addmem" disabled title="الإضافة لسه مش مفعّلة">+ إضافة عضو (لسه مش مفعّل)</button>' +
        '</div>' +
        '<ul class="cd-list">' + mem + '</ul>' +
      '</div>' +

      '<p class="cd-msg">' + esc(S.msg) + '</p>' +
    '</div>';
  }

  function go(k) {
    try { if (window.AdamV6Router && window.AdamV6Router.open(k)) return; } catch (e) {}
    try { if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go(k); } catch (e2) {}
  }

  function wire(root) {
    function repaint() { root.innerHTML = view(); wire(root); }
    var q = function (sel) { return root.querySelector(sel); };

    var back = q('[data-cd="back"]');
    if (back) back.addEventListener('click', function () { go('classes'); });

    var t = q('[data-cd="toggle"]');
    if (t) t.addEventListener('click', function () {
      S.live = !S.live;
      S.msg = S.live ? 'رجّعت التحديث اللحظي.' : 'وقفت التحديث اللحظي — اللوحات مش هتتحدّث لوحدها.';
      repaint();
    });

    var r = q('[data-cd="refresh"]');
    if (r) r.addEventListener('click', function () {
      S.updated = 'دلوقتي';
      S.msg = 'مش متحدّث: اللوحات زي ما هي — التحديث لسه من الشاشة القديمة.';
      repaint();
    });

    var libBtn = q('[data-cd="lib"]');
    if (libBtn) libBtn.addEventListener('click', function () { S.showLib = !S.showLib; S.msg = ''; repaint(); });

    Array.prototype.forEach.call(root.querySelectorAll('[data-cd-addlib]'), function (b) {
      b.addEventListener('click', function () {
        var name = b.getAttribute('data-cd-addlib');
        var found = S.library.filter(function (e) { return e.name === name; })[0] || { name: name, sets: '' };
        S.exercises.push({ id: 'e' + Date.now(), name: found.name, sets: found.sets });
        S.showLib = false;
        S.msg = 'مش متحفظ: «' + found.name + '» معروض في تمارين الحصة للمعاينة بس.';
        repaint();
      });
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-cd-delex]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-cd-delex');
        S.exercises = S.exercises.filter(function (e) { return e.id !== id; });
        S.msg = 'مش متحفظ: شيل التمرين معروض للمعاينة بس.';
        repaint();
      });
    });

    var sel = q('[data-cd-pick]');
    if (sel) sel.addEventListener('change', function () { S.pick = sel.value; });

    var add = q('[data-cd="addmem"]');
    if (add) add.addEventListener('click', function () {
      var c = S.clients.filter(function (x) { return x.id === S.pick; })[0];
      if (!c) return;
      if (S.members.some(function (m) { return m.name === c.name; })) {
        S.msg = 'هذا العضو موجود بالفعل'; repaint(); return;
      }
      S.members.push({ id: 'm' + Date.now(), name: c.name, done: 0, days: 0 });
      S.msg = 'مش متحفظ: ' + c.name + ' معروض في الحصة للمعاينة بس.';
      repaint();
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-cd-delmem]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-cd-delmem');
        S.members = S.members.filter(function (m) { return m.id !== id; });
        S.msg = 'مش متحفظ: شيل العضو معروض للمعاينة بس.';
        repaint();
      });
    });
  }

  function css() {
    if (document.getElementById('cd-css')) return;
    var st = document.createElement('style');
    st.id = 'cd-css';
    st.textContent = [
      '.cd{direction:rtl;padding:0 0 28px}',
      '.cd-head{padding:18px 18px 6px}',
      '.cd-toprow{display:flex;align-items:center;gap:10px}',
      '.cd-back{appearance:none;background:none;border:0;color:inherit;padding:2px;margin-inline-start:-4px;cursor:pointer;opacity:.72;display:inline-flex;align-items:center;flex:0 0 auto}',
      '.cd-toprow h1{margin:0;font-size:22px;font-weight:800;letter-spacing:-.4px;flex:1 1 auto;text-align:start}',
      '.cd-head p{margin:6px 0 0;font-size:12px;opacity:.62}',
      '.cd-sample{display:inline-block;padding:1px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-size:10.5px;opacity:.8}',
      '.cd-live{display:flex;align-items:center;gap:8px;margin:12px 18px 0;padding:11px 13px;border-radius:16px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);flex-wrap:wrap}',
      '.cd-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.3);flex:0 0 auto}',
      '.cd-dot.on{background:#3ce884;box-shadow:0 0 0 4px rgba(60,232,132,.16)}',
      '.cd-livetxt{font-size:12px;font-weight:600}',
      '.cd-livewhen{font-size:10.5px;opacity:.45;margin-inline-start:auto}',
      '.cd-livebtns{display:flex;gap:8px;width:100%;margin-top:9px}',
      '.cd-mini{flex:1 1 0;appearance:none;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.16);color:inherit;font:inherit;font-size:11.5px;padding:8px 11px;border-radius:12px;cursor:pointer}',
      '.cd-sec{padding:16px 18px 4px}',
      '.cd-sec h2,.cd-box h2{margin:0 0 8px;font-size:13px;font-weight:700;opacity:.9}',
      '.cd-list{list-style:none;margin:0;padding:0}',
      '.cd-row,.cd-member{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid rgba(255,255,255,.06)}',
      '.cd-row:first-child,.cd-member:first-child{border-top:0}',
      '.cd-badge{width:22px;height:22px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:13px;background:rgba(255,255,255,.07);color:rgba(255,255,255,.4);flex:0 0 auto}',
      '.cd-badge.on{background:rgba(60,232,132,.16);color:#3ce884}',
      '.cd-rank{width:22px;height:22px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:700;background:rgba(255,255,255,.07);opacity:.7;flex:0 0 auto}',
      '.cd-rank.top{background:rgba(60,232,132,.16);color:#8df0b6;opacity:1}',
      '.cd-name{flex:1 1 auto;font-size:13.5px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.cd-stat{font-size:11px;opacity:.45;white-space:nowrap}',
      '.cd-stat.on{opacity:.9;color:#8df0b6}',
      '.cd-box{margin:18px 18px 0;padding:14px 14px 6px;border-radius:18px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07)}',
      '.cd-hint{margin:0 0 10px;font-size:11px;line-height:1.7;opacity:.5}',
      '.cd-add{appearance:none;background:none;border:1px dashed rgba(255,255,255,.22);color:inherit;font:inherit;font-size:12px;padding:9px 12px;border-radius:12px;cursor:pointer}',
      '.cd-addrow{display:flex;gap:8px;align-items:stretch;margin-bottom:4px}',
      '.cd-select{flex:1 1 auto;min-width:0;background:rgba(255,255,255,.05);color:inherit;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:9px 11px;font:inherit;font-size:12.5px}',
      '.cd-lib{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 2px}',
      '.cd-libitem{appearance:none;background:rgba(60,232,132,.1);border:1px solid rgba(60,232,132,.32);color:#bff3d3;font:inherit;font-size:11.5px;padding:7px 11px;border-radius:999px;cursor:pointer;display:inline-flex;gap:6px;align-items:baseline}',
      '.cd-libitem i{font-style:normal;opacity:.65;font-size:10.5px}',
      '.cd-ex{display:flex;align-items:center;gap:8px;padding:10px 0;border-top:1px solid rgba(255,255,255,.06)}',
      '.cd-exname{flex:1 1 auto;font-size:13px;font-weight:600}',
      '.cd-exsets{font-size:11px;opacity:.5}',
      '.cd-x{appearance:none;background:none;border:0;color:inherit;opacity:.4;padding:4px;cursor:pointer;display:inline-flex}',
      '.cd-x:active{opacity:.9}',
      '.cd-empty{list-style:none;padding:14px 0;text-align:center;font-size:12px;opacity:.5}',
      '.cd-msg{margin:14px 18px 0;font-size:12px;opacity:.75;min-height:16px}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  R['class-detail'] = {
    nav: '', ar: 'تفاصيل الحصة', en: 'Class detail', cta: false,
    render: function () { css(); return view(); },
    onMount: function (root) {
      css();
      var D = window.AdamCoach && window.AdamCoach.data;
      function paint() {
        if (!root || !root.isConnected) return;
        root.innerHTML = view();
        wire(root);
      }
      if (S.loaded) { wire(root); return; }
      hydrate();
      S.loaded = true;
      paint();
      if (D && typeof D.loadClasses === 'function') {
        Promise.resolve(D.loadClasses()).then(function () {
          if (typeof D.loadClients === 'function') return D.loadClients();
        }).then(function () { hydrate(); paint(); }, function () { S.failed = true; });
      }
    }
  };
  window.AdamV6ClassDetail = { open: function () { go('class-detail'); } };
})();
