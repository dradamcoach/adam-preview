/* ============================================================
   ADAM v6 — شاشة «اشتراكك كمتخصص» (دور المتخصص)
   كل حقل في القديم موجود: رجوع لقائمة العملاء · العنوان · سطر الحالة
   (متوقف / فعّال حتى تاريخ / مفيش اشتراك) · ملاحظة الدفع قيد المراجعة ·
   ملاحظة الرفض · سطر وسائل الدفع · كروت الخطط (اسم، سعر، عرض، مميزات،
   اشترك في هذه الخطة) · فورم الدفع (طريقة + رقم العملية + ملاحظة + إرسال) ·
   سطر الرسائل.
   البيانات بتقرا من نفس مصدر بيانات لوحة المدرب.
   ============================================================ */
(function () {
  'use strict';
  var R = window.ADAMV6_SCREENS || (window.ADAMV6_SCREENS = {});

  var CHEV = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7"/></svg>';

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function dateAr(v) {
    var m = String(v || '').slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return String(v || '');
    return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
  }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(v) { return Number(v || 0).toLocaleString('en-US') + ' جنيه'; }
  function dur(months) {
    if (months === 1) return 'شهريًا';
    if (months === 12) return 'سنويًا';
    return 'كل ' + months + ' شهور';
  }

  var S = {
    status: 'none',          /* none | active | blocked */
    /* التاريخ الحقيقي بييجي من مستند providers/{email} — مفيش تاريخ مخترع */
    until: '',
    pending: null,           /* null | {status:'submitted'} | {status:'rejected'} */
    open: '',                /* id الخطة المفتوح فورمها */
    method: 'vodafone_cash',
    ref: '',
    note: '',
    msg: '',
    /* مفيش أرقام دفع مكتوبة في الكود: بتتقرا من مستند settings/payment،
       ولو مش متظبطة بنقول كده بدل ما نعرض حساب مش موجود. */
    methods: [],
    plans: [
      { id: 'p1', name: 'خطة شهرية', price: 300, offer: 0, months: 1, offerLabel: '',
        features: ['ظهورك في دليل المتخصصين', 'عملاء غير محدودين', 'متابعة وتقارير أسبوعية'] },
      { id: 'p2', name: 'خطة 3 شهور', price: 800, offer: 650, months: 3, offerLabel: 'عرض الإطلاق',
        features: ['كل مميزات الخطة الشهرية', 'صفحة متخصص باسمك', 'أولوية في طلبات العملاء'] },
      { id: 'p3', name: 'خطة سنوية', price: 2800, offer: 0, months: 12, offerLabel: '',
        features: ['كل المميزات', 'خصم على السنة كاملة', 'دعم مباشر من الفريق'] }
    ]
  };

  function statusBlock() {
    var text = 'لا يوجد اشتراك فعّال حاليًا';
    var cls = 'warn';
    if (S.status === 'active') { text = S.until ? ('اشتراك فعّال حتى ' + dateAr(S.until)) : 'اشتراك فعّال'; cls = 'ok'; }
    if (S.status === 'blocked') { text = 'الوصول متوقف حاليًا'; cls = 'bad'; }
    return '<div class="psub-status">' +
        '<span class="psub-pill ' + cls + '">' + esc(text) + '</span>' +
        '<p>الاشتراك بيخص ظهورك كمتخصص واستقبال طلبات العملاء.</p>' +
      '</div>';
  }

  function pendingNote() {
    if (!S.pending) return '';
    if (S.pending.status === 'submitted') {
      return '<div class="psub-note"><b>طلب دفعك قيد المراجعة.</b>' +
        '<p>سيُفعّل الاشتراك بمجرد التأكيد. مش محتاج تبعت تاني.</p></div>';
    }
    return '<div class="psub-note bad"><b>رُفض طلب الدفع.</b>' +
      '<p>يمكنك إعادة الإرسال برقم عملية صحيح.</p></div>';
  }

  function applyPay(pay) {
    var out = [];
    pay = pay || {};
    if (pay.vodafoneNumber) out.push({ k: 'vodafone_cash', t: 'فودافون كاش', detail: String(pay.vodafoneNumber) });
    if (pay.instapayHandle) out.push({ k: 'instapay', t: 'إنستاباي', detail: String(pay.instapayHandle) });
    if (pay.bankAccount) out.push({ k: 'bank_transfer', t: 'تحويل بنكي', detail: String(pay.bankAccount) });
    S.methods = out;
    if (out.length && !out.some(function (m) { return m.k === S.method; })) S.method = out[0].k;
  }

  function payInfo() {
    if (!S.methods.length) {
      return '<p class="psub-payinfo">وسائل الدفع لسه مش متظبطة، فمفيش أرقام حساب معروضة هنا. ' +
        'كلّم فريق ADAM قبل أي تحويل.</p>';
    }
    return '<p class="psub-payinfo">حوّل قيمة الخطة بإحدى هذه الوسائل، وأرسل رقم العملية أدناه — ' +
      S.methods.map(function (m) { return esc(m.t) + ': <span dir="ltr" style="unicode-bidi:isolate">' + esc(m.detail) + '</span>'; }).join(' / ') +
      '</p>';
  }

  function planCard(p) {
    var priceHtml = p.offer
      ? '<s>' + money(p.price) + '</s> <b>' + money(p.offer) + '</b>'
      : '<b>' + money(p.price) + '</b>';
    var badge = p.offerLabel ? '<span class="psub-offer">' + esc(p.offerLabel) + '</span>' : '';
    var features = p.features.map(function (f) {
      return '<li>' + CHECK + '<span>' + esc(f) + '</span></li>';
    }).join('');
    var open = S.open === p.id;
    var form = open
      ? '<div class="psub-form">' +
          '<label class="psub-field"><span>طريقة الدفع</span><select data-psub-in="method">' +
            S.methods.map(function (m) {
              return '<option value="' + esc(m.k) + '"' + (S.method === m.k ? ' selected' : '') + '>' + esc(m.t) + '</option>';
            }).join('') +
          '</select></label>' +
          '<label class="psub-field"><span>رقم العملية / المرجع</span>' +
            '<input data-psub-in="ref" dir="ltr" value="' + esc(S.ref) + '" placeholder="اكتب رقم العملية"></label>' +
          '<label class="psub-field"><span>أي ملاحظة (اختياري)</span>' +
            '<input data-psub-in="note" value="' + esc(S.note) + '" placeholder="ملاحظة"></label>' +
          '<div class="psub-actions">' +
            '<button type="button" class="psub-btn ghost" data-ps="cancel">إلغاء</button>' +
            '<button type="button" class="psub-btn" data-psub-submit="' + esc(p.id) + '" disabled title="الدفع لسه مش مفعّل">أرسل طلب الدفع (لسه مش مفعّل)</button>' +
          '</div>' +
        '</div>'
      : '<button type="button" class="psub-btn" data-psub-choose="' + esc(p.id) + '" disabled title="الاشتراك لسه مش مفعّل">اشترك في هذه الخطة (لسه مش مفعّل)</button>';

    return '<div class="psub-plan' + (p.offerLabel ? ' hot' : '') + '">' +
        '<div class="psub-planhead"><b>' + esc(p.name) + '</b>' + badge + '</div>' +
        '<div class="psub-price">' + priceHtml + ' <span class="psub-dur">' + dur(p.months) + '</span></div>' +
        '<ul class="psub-features">' + features + '</ul>' +
        form +
      '</div>';
  }

  function view() {
    var body = S.pending && S.pending.status === 'submitted'
      ? ''
      : '<div class="psub-sec"><h2>الخطط</h2>' +
          '<div class="psub-plans">' + S.plans.map(planCard).join('') + '</div></div>';

    return '<div class="v6-body psub">' +
      '<div class="psub-head">' +
        '<div class="psub-toprow">' +
          '<button type="button" class="psub-back" data-ps="back" aria-label="رجوع">' + CHEV + '</button>' +
          '<h1>اشتراكك كمتخصص</h1>' +
        '</div>' +
        '<p>ظهورك في الدليل واستقبال العملاء</p>' +
      '</div>' +
      statusBlock() +
      pendingNote() +
      payInfo() +
      body +
      '<p class="psub-msg">' + esc(S.msg) + '</p>' +
    '</div>';
  }

  function go(k) {
    try { if (window.AdamV6Router && window.AdamV6Router.open(k)) return; } catch (e) {}
    try { if (window.AdamV6 && window.AdamV6.go) window.AdamV6.go(k); } catch (e2) {}
  }

  function wire(root) {
    function repaint() { root.innerHTML = view(); wire(root); }
    function q(s) { return root.querySelector(s); }

    var back = q('[data-ps="back"]');
    if (back) back.addEventListener('click', function () { go('clients'); });

    Array.prototype.forEach.call(root.querySelectorAll('[data-psub-choose]'), function (b) {
      b.addEventListener('click', function () {
        S.open = b.getAttribute('data-psub-choose');
        S.msg = '';
        repaint();
      });
    });

    var cancel = q('[data-ps="cancel"]');
    if (cancel) cancel.addEventListener('click', function () { S.open = ''; S.msg = ''; repaint(); });

    Array.prototype.forEach.call(root.querySelectorAll('[data-psub-in]'), function (e) {
      var k = e.getAttribute('data-psub-in');
      var ev = e.tagName === 'SELECT' ? 'change' : 'input';
      e.addEventListener(ev, function () { S[k] = String(e.value || '').trim(); });
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-psub-submit]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-psub-submit');
        var plan = S.plans.filter(function (p) { return p.id === id; })[0];
        if (!S.method || !S.ref) {
          S.msg = 'اختر خطة وطريقة دفع واكتب رقم العملية';
          repaint();
          return;
        }
        S.pending = { status: 'submitted' };
        S.open = '';
        S.msg = 'مش متبعت: طلب الاشتراك معروض للمعاينة بس — الإرسال لسه في الشاشة القديمة.';
        repaint();
      });
    });
  }

  function css() {
    var old = document.getElementById('psub-css');
    if (old) old.remove();
    var st = document.createElement('style');
    st.id = 'psub-css';
    st.textContent = [
      '.psub{direction:rtl;padding:0 0 30px}',
      '.psub-head{padding:18px 18px 4px}',
      '.psub-toprow{display:flex;align-items:center;gap:10px}',
      '.psub-back{appearance:none;background:none;border:0;color:inherit;padding:2px;margin-inline-start:-4px;cursor:pointer;opacity:.72;display:inline-flex;align-items:center;flex:0 0 auto}',
      '.psub-toprow h1{margin:0;font-size:22px;font-weight:800;letter-spacing:-.4px;flex:1 1 auto;text-align:start}',
      '.psub-head p{margin:6px 0 0;font-size:12px;opacity:.62}',
      '.psub-sample{display:inline-block;padding:1px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-size:10.5px;opacity:.8}',
      '.psub-status{margin:12px 18px 0;padding:14px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}',
      '.psub-status p{margin:8px 0 0;font-size:11.5px;line-height:1.7;opacity:.6}',
      '.psub-pill{display:inline-block;font-size:11.5px;padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.16);font-weight:600}',
      '.psub-pill.ok{background:rgba(60,232,132,.16);border-color:rgba(60,232,132,.45);color:#8df0b6}',
      '.psub-pill.warn{background:rgba(255,196,84,.14);border-color:rgba(255,196,84,.4);color:#ffd79a}',
      '.psub-pill.bad{background:rgba(255,96,110,.14);border-color:rgba(255,96,110,.4);color:#ffb3ba}',
      '.psub-note{margin:12px 18px 0;padding:12px 14px;border-radius:16px;background:rgba(255,196,84,.09);border:1px solid rgba(255,196,84,.3)}',
      '.psub-note.bad{background:rgba(255,96,110,.09);border-color:rgba(255,96,110,.3)}',
      '.psub-note b{font-size:12.5px}',
      '.psub-note p{margin:6px 0 0;font-size:11.5px;line-height:1.7;opacity:.72}',
      '.psub-payinfo{margin:12px 18px 0;font-size:11px;line-height:1.8;opacity:.55}',
      '.psub-sec{padding:16px 18px 0}',
      '.psub-sec h2{margin:0 0 10px;font-size:13px;font-weight:700;opacity:.9}',
      '.psub-plans{display:flex;flex-direction:column;gap:10px}',
      '.psub-plan{padding:14px;border-radius:18px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08)}',
      '.psub-plan.hot{border-color:rgba(60,232,132,.35);background:rgba(60,232,132,.05)}',
      '.psub-planhead{display:flex;align-items:center;gap:8px;justify-content:space-between}',
      '.psub-planhead b{font-size:14px}',
      '.psub-offer{font-size:10px;padding:3px 8px;border-radius:999px;background:rgba(60,232,132,.18);color:#8df0b6;font-weight:700}',
      '.psub-price{margin-top:8px;font-size:13px;display:flex;align-items:baseline;gap:7px;flex-wrap:wrap}',
      '.psub-price b{font-size:20px;font-weight:800;letter-spacing:-.4px}',
      '.psub-price s{opacity:.4;font-size:12px}',
      '.psub-dur{font-size:11px;opacity:.5}',
      '.psub-features{list-style:none;margin:10px 0 0;padding:0}',
      '.psub-features li{display:flex;gap:7px;align-items:flex-start;font-size:11.5px;line-height:1.8;opacity:.8}',
      '.psub-features svg{margin-top:4px;color:#3ce884;flex:0 0 auto}',
      '.psub-btn{display:block;width:100%;margin-top:12px;appearance:none;background:rgba(60,232,132,.16);border:1px solid rgba(60,232,132,.45);color:#8df0b6;font:inherit;font-weight:700;font-size:12.5px;padding:11px;border-radius:13px;cursor:pointer}',
      '.psub-btn.ghost{background:none;border-color:rgba(255,255,255,.16);color:inherit;font-weight:600}',
      '.psub-form{margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,.08)}',
      '.psub-field{display:block;margin-bottom:10px}',
      '.psub-field>span{display:block;font-size:11px;opacity:.55;margin-bottom:5px}',
      '.psub-field input,.psub-field select{width:100%;box-sizing:border-box;direction:rtl;text-align:start;background:rgba(255,255,255,.05);color:inherit;border:1px solid rgba(255,255,255,.13);border-radius:12px;padding:9px 11px;font:inherit;font-size:12.5px}',
      '.psub-actions{display:flex;gap:8px}',
      '.psub-actions .psub-btn{margin-top:0}',
      '.psub-msg{margin:14px 18px 0;font-size:12px;opacity:.75;min-height:16px}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  R['provider-subscription'] = {
    nav: '', ar: 'اشتراكك كمتخصص', en: 'Provider subscription', cta: false,
    render: function () { css(); return view(); },
    onMount: function (root) {
      css(); wire(root);
      var D = window.AdamCoach && window.AdamCoach.data;
      /* وسائل الدفع الحقيقية الأول — نفس مستند settings/payment */
      if (D && typeof D.loadPayment === 'function') {
        Promise.resolve(D.loadPayment()).then(function () {
          applyPay(D.payment ? D.payment() : null);
          if (!root || !root.isConnected) return;
          root.innerHTML = view();
          wire(root);
        }, function () { applyPay(null); });
      }
      if (!D || typeof D.loadMyProvider !== 'function') return;
      Promise.resolve(D.loadMyProvider()).then(function () {
        var p = D.myProvider && D.myProvider();
        if (!p) return;
        var ao = p.accessOverride || null;
        if (ao && ao.until) {
          S.status = ao.blocked === true ? 'blocked' : 'active';
          S.until = String(ao.until);
        } else {
          S.status = 'none';
          S.until = '';
        }
        if (!root || !root.isConnected) return;
        root.innerHTML = view();
        wire(root);
      }, function () {});
    }
  };
  window.AdamV6ProviderSub = { open: function () { go('provider-subscription'); } };
})();
