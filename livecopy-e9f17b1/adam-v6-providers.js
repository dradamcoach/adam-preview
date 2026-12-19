/* ============================================================
   ADAM v6 — شاشة «المتخصصين» (دور المدرب/الأدمن)
   ------------------------------------------------------------
   بتحل مكان providers-screen القديمة. كل حقل في القديم موجود هنا:
   رجوع لقائمة العملاء · عنوان · بحث · شبكة/لستة المتخصصين ·
   إضافة متخصص (اسم، إيميل، تخصصات متعددة، تنبيه صلاحيات «كوتش») · رسالة.
   البيانات في النسخة دي بتقرا من نفس مصدر بيانات لوحة المدرب.
   ============================================================ */
(function () {
  'use strict';
  var R = window.ADAMV6_SCREENS || (window.ADAMV6_SCREENS = {});

  var SPECS = [
    ['coach', 'مدرب'], ['nutrition', 'تغذية'], ['doctor', 'طبيب'],
    ['physio', 'علاج طبيعي'], ['rehab', 'تأهيل'], ['psych', 'نفسي'],
    ['massage', 'مساج']
  ].filter(function (g) { return !(window.adamIosHidesSpec && window.adamIosHidesSpec(g[0])); });

  /* المتخصصون الحقيقيون من مجموعة providers — مفيش أسماء مخترعة */
  function realRows() {
    var D = window.AdamCoach && window.AdamCoach.data;
    var list = (D && typeof D.providers === 'function') ? (D.providers() || []) : [];
    return list.filter(function (p) {
      return !(window.adamIosHidesProvider && window.adamIosHidesProvider(p.specialties));
    }).map(function (p) {
      return {
        name: String(p.name || p.email || ''),
        email: String(p.email || ''),
        specs: Array.isArray(p.specialties) ? p.specialties.slice() : [],
        active: true
      };
    });
  }

  var S = { q: '', picked: [], rows: [], msg: '', loaded: false, failed: false };

  function load() {
    var D = window.AdamCoach && window.AdamCoach.data;
    if (!D || typeof D.loadProviders !== 'function') { S.loaded = true; S.failed = true; return Promise.resolve(); }
    return Promise.resolve(D.loadProviders()).then(function () {
      S.rows = realRows(); S.loaded = true; S.failed = false;
    }, function () { S.rows = []; S.loaded = true; S.failed = true; });
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function specName(k) {
    for (var i = 0; i < SPECS.length; i++) if (SPECS[i][0] === k) return SPECS[i][1];
    return k;
  }
  function initials(n) {
    var p = String(n || '').replace(/^د\.\s*/, '').trim().split(/\s+/);
    return (p[0] || '').charAt(0) + ((p[1] || '').charAt(0) || '');
  }
  function visible() {
    var q = S.q.trim();
    if (!q) return S.rows;
    return S.rows.filter(function (r) {
      return (r.name + ' ' + r.email + ' ' + r.specs.map(specName).join(' ')).indexOf(q) > -1;
    });
  }

  function view() {
    var rows = visible();
    var list = rows.length ? rows.map(function (r) {
      return '<li class="pv-row">' +
        '<span class="pv-av">' + esc(initials(r.name)) + '</span>' +
        '<span class="pv-main"><b>' + esc(r.name) + '</b>' +
        '<em>' + esc(r.email) + '</em></span>' +
        '<span class="pv-tags">' + r.specs.map(function (k) { return '<i>' + esc(specName(k)) + '</i>'; }).join('') + '</span>' +
        '<span class="pv-dot' + (r.active ? ' on' : '') + '"></span>' +
        '</li>';
    }).join('') : '<li class="pv-empty">لا يوجد متخصص مطابق. جرّب اسمًا آخر.</li>';

    return '<div class="v6-body pv">' +
      '<div class="pv-head">' +
        '<button type="button" class="pv-back" data-pv="back" aria-label="رجوع">‹</button>' +
        '<h1>المتخصصين</h1>' +
        '<p>من يشتغل مع عملائك</p>' +
      '</div>' +
      '<div class="pv-search"><input type="search" data-pv="q" placeholder="ابحث بالاسم أو التخصص" value="' + esc(S.q) + '"></div>' +
      '<div class="pv-count"><b>' + rows.length + '</b><span>متخصص</span></div>' +
      '<ul class="pv-list">' + list + '</ul>' +
      '<div class="pv-add">' +
        '<h2>إضافة متخصص</h2>' +
        '<input type="text" data-pv="name" placeholder="الاسم">' +
        '<input type="email" data-pv="email" placeholder="الإيميل">' +
        '<div class="pv-chips">' + SPECS.map(function (s) {
          var on = S.picked.indexOf(s[0]) > -1;
          return '<button type="button" class="pv-chip' + (on ? ' on' : '') + '" data-pv-spec="' + s[0] + '">' + s[1] + '</button>';
        }).join('') + '</div>' +
        '<p class="pv-hint">اختيار «مدرب» يمنح صلاحيات مدرب كاملة (يرى ويدير العملاء المرتبطين به). أي تخصص آخر يرى فقط العملاء المضافين إلى فريقه.</p>' +
        '<button type="button" class="pv-save" data-pv="save">حفظ المتخصص</button>' +
        '<p class="pv-msg">' + esc(S.msg) + '</p>' +
      '</div>' +
    '</div>';
  }

  function wire(root) {
    var q = function (s) { return root.querySelector(s); };
    var repaint = function () {
      var host = root.closest ? root.closest('.v6-app') : null;
      var body = root;
      body.innerHTML = view();
      wire(body);
      if (q('[data-pv="q"]') && S.q) { try { q('[data-pv="q"]').focus(); } catch (e) {} }
    };
    var inp = q('[data-pv="q"]');
    if (inp) inp.addEventListener('input', function () { S.q = inp.value; repaint(); });
    var back = q('[data-pv="back"]');
    if (back) back.addEventListener('click', function () { go('clients'); });
    Array.prototype.forEach.call(root.querySelectorAll('[data-pv-spec]'), function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-pv-spec');
        var i = S.picked.indexOf(k);
        if (i > -1) S.picked.splice(i, 1); else S.picked.push(k);
        repaint();
      });
    });
    var save = q('[data-pv="save"]');
    if (save) save.addEventListener('click', function () {
      var n = q('[data-pv="name"]'), e = q('[data-pv="email"]');
      var name = n ? n.value.trim() : '', mail = e ? e.value.trim() : '';
      if (!name || !mail) { S.msg = 'الاسم والإيميل مطلوبين.'; repaint(); return; }
      if (!S.picked.length) { S.msg = 'اختار تخصص واحد على الأقل.'; repaint(); return; }
      S.rows.unshift({ name: name, email: mail, specs: S.picked.slice(), active: false });
      S.picked = []; S.msg = 'اتضاف ' + name + ' (معروض بس — الحفظ لسه من الشاشة القديمة).';
      repaint();
    });
  }

  function go(k) {
    try { if (window.AdamV6Router && window.AdamV6Router.open(k)) return; } catch (e) {}
    try { if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go(k); } catch (e2) {}
  }

  function css() {
    if (document.getElementById('pv-css')) return;
    var st = document.createElement('style');
    st.id = 'pv-css';
    st.textContent = [
      '.pv{padding:0 0 28px}',
      '.pv-head{padding:18px 18px 10px}',
      '.pv-head h1{margin:6px 0 4px;font-size:26px;font-weight:800;letter-spacing:-.4px}',
      '.pv-head p{margin:0;font-size:12.5px;opacity:.62}',
      '.pv-sample{display:inline-block;padding:1px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-size:10.5px;opacity:.8}',
      '.pv-back{appearance:none;background:none;border:0;color:inherit;font-size:22px;line-height:1;padding:0 2px;cursor:pointer;opacity:.7}',
      '.pv-search{padding:6px 18px 10px}',
      '.pv-search input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:14px}',
      '.pv-count{display:flex;align-items:baseline;gap:8px;padding:2px 18px 12px}',
      '.pv-count b{font-size:34px;font-weight:800;letter-spacing:-1px;color:#3ce884}',
      '.pv-count span{font-size:12px;opacity:.6}',
      '.pv-list{list-style:none;margin:0;padding:0}',
      '.pv-row{display:grid;grid-template-columns:38px 1fr auto 10px;align-items:center;gap:12px;padding:14px 18px;border-top:1px solid rgba(255,255,255,.07)}',
      '.pv-av{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:rgba(60,232,132,.14);color:#3ce884;font-weight:800;font-size:13px}',
      '.pv-main b{display:block;font-size:15px;font-weight:700}',
      '.pv-main em{display:block;font-style:normal;font-size:11.5px;opacity:.55;margin-top:2px;direction:ltr;text-align:start}',
      '.pv-tags{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}',
      '.pv-tags i{font-style:normal;font-size:10.5px;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.07);opacity:.85}',
      '.pv-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.18)}',
      '.pv-dot.on{background:#3ce884}',
      '.pv-empty{padding:26px 18px;text-align:center;font-size:13px;opacity:.6;border-top:1px solid rgba(255,255,255,.07)}',
      '.pv-add{padding:22px 18px 0;border-top:1px solid rgba(255,255,255,.07);margin-top:6px}',
      '.pv-add h2{margin:0 0 12px;font-size:15px;font-weight:700}',
      '.pv-add input{width:100%;box-sizing:border-box;padding:12px 14px;margin-bottom:10px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:14px}',
      '.pv-chips{display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 12px}',
      '.pv-chip{appearance:none;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:transparent;color:inherit;font:inherit;font-size:12.5px;cursor:pointer}',
      '.pv-chip.on{background:rgba(60,232,132,.16);border-color:rgba(60,232,132,.5);color:#8df0b6}',
      '.pv-hint{margin:0 0 14px;font-size:11.5px;line-height:1.7;opacity:.6}',
      '.pv-save{width:100%;padding:14px;border-radius:14px;border:0;background:#3ce884;color:#06210f;font:inherit;font-weight:800;font-size:14.5px;cursor:pointer}',
      '.pv-msg{margin:10px 0 0;font-size:12px;opacity:.75;min-height:16px}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  R['providers'] = {
    nav: '', ar: 'المتخصصين', en: 'Specialists', cta: false,
    render: function () { css(); return view(); },
    onMount: function (root) {
      css(); wire(root);
      if (S.loaded) return;
      load().then(function () {
        if (!root || !root.isConnected) return;
        root.innerHTML = view();
        wire(root);
      });
    }
  };
  window.AdamV6Providers = { open: function () { go('providers'); } };
})();
