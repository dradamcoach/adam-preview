/* ============================================================
   ADAM v6 — شاشة «طلبات الإذن الطبي» (دور الطبيب/الأدمن)
   كل حقل في القديم موجود: رجوع · عنوان · تنبيه · فلاتر · كارت الطلب
   (اسم، حالة، شرائح الحالات مع أسبوع الحمل، ملاحظة العميل، مين بعت وامتى،
   فتح الاحتياطات) · لوحة القرار (ملاحظة + موافقة/بشروط/رفض، والسبب مطلوب
   لغير الموافقة) · المُجاب بيوريك مين قرر وامتى وبأي ملاحظة.
   البيانات بتقرا من نفس مصدر بيانات لوحة المدرب.

   تعديل 2 (بناءً على مراجعة آدم):
   - زرار الرجوع بقى واحد بس، في هيدر الشاشة زي باقي شاشات v6 المدفوعة
     (سهم لليمين لأنه عربي/RTL)، بدل ما كان سهم زيادة فوق العنوان.
   - التاريخ بقى عربي مقروء (7 ديسمبر 2026) بدل 2026-12-07.
   ============================================================ */
(function () {
  'use strict';
  var R = window.ADAMV6_SCREENS || (window.ADAMV6_SCREENS = {});

  var MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  /* آدم بيوحّد الأرقام لاتيني في كل التطبيق — التاريخ بأسماء الشهور العربي وأرقام لاتينية */
  function digitsAr(v) { return String(v); }
  /* 2026-12-07 → 7 ديسمبر 2026 */
  function dateAr(v) {
    if (!v) return '';
    var s = String(v).slice(0, 10);
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return s;
    return digitsAr(Number(m[3])) + ' ' + MONTHS_AR[Number(m[2]) - 1] + ' ' + digitsAr(m[1]);
  }
  var CHEV = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>';

  var STATES = {
    pending: { label: 'بانتظار الرد', cls: 'p' },
    cleared: { label: 'موافقة', cls: 'ok' },
    restricted: { label: 'موافقة بشروط', cls: 'warn' },
    denied: { label: 'مرفوض', cls: 'bad' }
  };

  /* البيانات الحقيقية: طلبات الإذن الطبي (consultRequests بنوع clearance)
     من جسر لوحة المدرب. مفيش مرضى مخترعين هنا. */
  function realRows() {
    var D = window.AdamCoach && window.AdamCoach.data;
    var st = (D && typeof D.staff === 'function') ? (D.staff() || {}) : {};
    var list = st.clearance || [];
    return list.map(function (r) {
      var state = String(r.status || r.state || 'pending');
      if (!STATES[state]) state = 'pending';
      var conds = Array.isArray(r.conditions) ? r.conditions.slice()
        : (r.condition ? [String(r.condition)] : []);
      var decided = (r.decidedBy || r.decidedAt)
        ? { by: String(r.decidedBy || ''), at: String(r.decidedAt || ''), note: String(r.decisionNote || '') }
        : null;
      return {
        id: String(r.id || ''),
        name: String(r.clientName || r.name || r.clientEmail || ''),
        state: state,
        conds: conds,
        note: String(r.note || r.message || ''),
        from: String(r.providerName || r.from || ''),
        date: String(r.createdAt || r.date || ''),
        decided: decided
      };
    });
  }

  var S = { filter: 'pending', rows: [], msg: '', loaded: false, loading: false, failed: false };

  function load() {
    var D = window.AdamCoach && window.AdamCoach.data;
    if (!D || typeof D.loadStaff !== 'function') { S.loaded = true; S.failed = true; return Promise.resolve(); }
    S.loading = true;
    return Promise.resolve(D.loadStaff()).then(function () {
      S.rows = realRows(); S.loading = false; S.loaded = true; S.failed = false;
    }, function () { S.rows = []; S.loading = false; S.loaded = true; S.failed = true; });
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function shown() {
    return S.rows.filter(function (r) {
      if (S.filter === 'all') return true;
      if (S.filter === 'pending') return r.state === 'pending';
      return r.state !== 'pending';
    });
  }

  function card(r) {
    var st = STATES[r.state] || STATES.pending;
    var pending = r.state === 'pending';
    var conds = (r.conds || []).map(function (c) { return '<i>' + esc(c) + '</i>'; }).join('');
    var note = r.note ? '<p class="clr-note">ملاحظة العميل: ' + esc(r.note) + '</p>' : '';
    var meta = '<p class="clr-meta">' + (r.from ? 'من: ' + esc(r.from) + ' · ' : '') + dateAr(r.date) + '</p>';
    var decided = r.decided
      ? '<p class="clr-decided">' + esc(r.decided.by) + ' · ' + dateAr(r.decided.at) + (r.decided.note ? ' · ' + esc(r.decided.note) : '') + '</p>'
      : '';
    var decide = pending
      ? '<div class="clr-decide">' +
          '<textarea data-clr-note="' + r.id + '" rows="2" placeholder="سبب القرار (مطلوب لغير الموافقة)"></textarea>' +
          '<div class="clr-actions">' +
            '<button type="button" class="clr-btn ok" data-clr-set="cleared" data-clr-id="' + r.id + '" disabled title="القرار لسه مش مفعّل">موافقة</button>' +
            '<button type="button" class="clr-btn warn" data-clr-set="restricted" data-clr-id="' + r.id + '" disabled title="القرار لسه مش مفعّل">بشروط</button>' +
            '<button type="button" class="clr-btn bad" data-clr-set="denied" data-clr-id="' + r.id + '" disabled title="القرار لسه مش مفعّل">رفض</button>' +
          '</div></div>'
      : '';
    return '<li class="clr-card' + (pending ? ' pending' : ' done ' + st.cls) + '">' +
      '<div class="clr-head"><b>' + esc(r.name) + '</b><span class="clr-pill ' + st.cls + '">' + st.label + '</span></div>' +
      (conds ? '<div class="clr-conds">' + conds + '</div>' : '') +
      note + meta + decided +
      '<button type="button" class="clr-open" data-clr-open="' + r.id + '">افتح الاحتياطات الصحية</button>' +
      decide + '</li>';
  }

  function view() {
    var rows = shown();
    var chips = [['pending', 'بانتظار الرد'], ['answered', 'تم الرد'], ['all', 'الكل']].map(function (f) {
      return '<button type="button" class="clr-chip' + (S.filter === f[0] ? ' on' : '') + '" data-clr-filter="' + f[0] + '">' + f[1] + '</button>';
    }).join('');
    var list;
    if (S.loading) list = '<li class="clr-empty">بيحمّل الطلبات…</li>';
    else if (S.failed) list = '<li class="clr-empty">تعذّر تحميل الطلبات. جرّب تحدّث الصفحة.</li>';
    else if (!S.rows.length) list = '<li class="clr-empty">مفيش طلبات إذن طبي لسه — أول ما عميل يطلب إذن هتلاقيه هنا.</li>';
    else list = rows.length ? rows.map(card).join('') :
      '<li class="clr-empty">' + (S.filter === 'pending' ? 'مفيش طلبات بانتظار الرد.' : 'مفيش طلبات هنا.') + '</li>';

    return '<div class="v6-body clr">' +
      '<div class="clr-head-top">' +
        '<div class="clr-toprow">' +
          '<button type="button" class="clr-back" data-clr="back" aria-label="رجوع">' + CHEV + '</button>' +
          '<h1>طلبات الإذن الطبي</h1>' +
        '</div>' +
        '<p>أي طبيب في المنصة يمكنه الرد</p>' +
      '</div>' +
      '<p class="clr-hint">القرار لسه مش مفعّل — الشاشة بتعرض الطلبات الحقيقية بس.</p>' +
      '<div class="clr-filters">' + chips + '</div>' +
      '<div class="clr-count"><b>' + rows.length + '</b><span>طلب</span></div>' +
      '<ul class="clr-list">' + list + '</ul>' +
      '<p class="clr-msg">' + esc(S.msg) + '</p>' +
    '</div>';
  }

  function go(k) {
    try { if (window.AdamV6Router && window.AdamV6Router.open(k)) return; } catch (e) {}
    try { if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go(k); } catch (e2) {}
  }

  function wire(root) {
    function repaint() { root.innerHTML = view(); wire(root); }
    Array.prototype.forEach.call(root.querySelectorAll('[data-clr-filter]'), function (b) {
      b.addEventListener('click', function () { S.filter = b.getAttribute('data-clr-filter'); S.msg = ''; repaint(); });
    });
    var back = root.querySelector('[data-clr="back"]');
    if (back) back.addEventListener('click', function () { go('clients'); });
    Array.prototype.forEach.call(root.querySelectorAll('[data-clr-open]'), function (b) {
      b.addEventListener('click', function () { S.msg = 'الاحتياطات الصحية معروضة للمعاينة بس — مش بتفتح الشيت الكامل.'; repaint(); });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-clr-set]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-clr-id');
        var want = b.getAttribute('data-clr-set');
        var ta = root.querySelector('[data-clr-note="' + id + '"]');
        var note = ta ? ta.value.trim() : '';
        if (want !== 'cleared' && !note) { S.msg = 'الرفض أو الموافقة بشروط لازم يكون معاها سبب مكتوب.'; repaint(); return; }
        S.rows.forEach(function (r) {
          if (r.id !== id) return;
          r.state = want;
          r.decided = { by: 'أنت', at: '2026-12-08', note: note };
        });
        S.msg = 'مش متسجّل: القرار معروض للمعاينة بس — الحفظ لسه في الشاشة القديمة.';
        repaint();
      });
    });
  }

  function css() {
    if (document.getElementById('clr-css')) return;
    var st = document.createElement('style');
    st.id = 'clr-css';
    st.textContent = [
      '.clr{direction:rtl;padding:0 0 28px}',
      '.clr-head-top{padding:18px 18px 6px}',
      '.clr-toprow{display:flex;align-items:center;gap:10px}',
      '.clr-back{appearance:none;background:none;border:0;color:inherit;padding:2px;margin-inline-start:-4px;cursor:pointer;opacity:.72;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}',
      '.clr-back:active{opacity:1}',
      '.clr-toprow h1{margin:0;font-size:24px;font-weight:800;letter-spacing:-.4px;flex:1 1 auto;text-align:start}',
      '.clr-head-top p{margin:6px 0 0;font-size:12px;opacity:.62}',
      '.clr-sample{display:inline-block;padding:1px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-size:10.5px;opacity:.8}',
      '.clr-hint{margin:0;padding:4px 18px 12px;font-size:11.5px;opacity:.55;line-height:1.7}',
      '.clr-filters{display:flex;gap:8px;padding:0 18px 10px}',
      '.clr-chip{appearance:none;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:transparent;color:inherit;font:inherit;font-size:12.5px;cursor:pointer}',
      '.clr-chip.on{background:rgba(60,232,132,.16);border-color:rgba(60,232,132,.5);color:#8df0b6}',
      '.clr-count{display:flex;align-items:baseline;gap:8px;padding:2px 18px 10px}',
      '.clr-count b{font-size:34px;font-weight:800;letter-spacing:-1px;color:#3ce884}',
      '.clr-count span{font-size:12px;opacity:.6}',
      '.clr-list{list-style:none;margin:0;padding:0}',
      '.clr-card{padding:16px 18px;border-top:1px solid rgba(255,255,255,.07)}',
      '.clr-head{display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.clr-head b{font-size:15.5px;font-weight:700}',
      '.clr-pill{font-size:10.5px;padding:4px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.16);opacity:.9;white-space:nowrap}',
      '.clr-pill.p{background:rgba(255,255,255,.06)}',
      '.clr-pill.ok{background:rgba(60,232,132,.16);border-color:rgba(60,232,132,.45);color:#8df0b6}',
      '.clr-pill.warn{background:rgba(255,196,84,.14);border-color:rgba(255,196,84,.4);color:#ffd79a}',
      '.clr-pill.bad{background:rgba(255,96,110,.14);border-color:rgba(255,96,110,.4);color:#ffb3ba}',
      '.clr-conds{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}',
      '.clr-conds i{font-style:normal;font-size:11px;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.07)}',
      '.clr-note{margin:10px 0 0;font-size:12.5px;line-height:1.7;opacity:.78}',
      '.clr-meta{margin:8px 0 0;font-size:11px;opacity:.45}',
      '.clr-decided{margin:8px 0 0;font-size:11.5px;opacity:.62}',
      '.clr-open{margin-top:10px;appearance:none;background:none;border:1px solid rgba(255,255,255,.14);color:inherit;font:inherit;font-size:12px;padding:8px 12px;border-radius:999px;cursor:pointer}',
      '.clr-decide{margin-top:12px}',
      '.clr-decide textarea{width:100%;box-sizing:border-box;padding:11px 13px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:13px;resize:none}',
      '.clr-actions{display:flex;gap:8px;margin-top:10px}',
      '.clr-btn{flex:1;appearance:none;padding:12px 8px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:transparent;color:inherit;font:inherit;font-weight:700;font-size:12.5px;cursor:pointer}',
      '.clr-btn.ok{background:#3ce884;border-color:#3ce884;color:#06210f}',
      '.clr-btn.warn{background:rgba(255,196,84,.16);border-color:rgba(255,196,84,.45);color:#ffd79a}',
      '.clr-btn.bad{background:rgba(255,96,110,.14);border-color:rgba(255,96,110,.45);color:#ffb3ba}',
      '.clr-empty{padding:26px 18px;text-align:center;font-size:13px;opacity:.6;border-top:1px solid rgba(255,255,255,.07)}',
      '.clr-msg{margin:14px 18px 0;font-size:12px;opacity:.75;min-height:16px}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  R['clearance'] = {
    nav: '', ar: 'طلبات الإذن الطبي', en: 'Medical clearance', cta: false,
    render: function () { css(); return view(); },
    onMount: function (root) {
      css(); wire(root);
      if (S.loaded) return;
      load().then(function () {
        if (!root || !root.isConnected) return;
        root.innerHTML = view(); wire(root);
      });
    }
  };
  window.AdamV6Clearance = { open: function () { go('clearance'); } };
})();
