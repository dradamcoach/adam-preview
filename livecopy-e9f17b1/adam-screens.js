/* سهم الرجوع: بيبص لليمين في RTL. سهم الصفوف (CHEV) بيفضل شمال. */
var ADAMV6_CHEVB = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5 16.5 12l-7 7"/></svg>';
/* ============================================================
   ADAM v6 — شاشات الوكيل (ملف مستقل)
   ------------------------------------------------------------
   كل الشاشات الجديدة بتتسجّل هنا في window.ADAMV6_SCREENS، والراوتر
   بيلاقيها من غير أي تعديل في adam-v6.js. الملف مالوش أي اعتماد على
   دوال adam-v6.js الداخلية: بيقرا من window.AdamV6.state وبيستخدم
   go/setData بس.

   قواعد الإنتاج: أرضية واحدة · صورة واحدة كبيرة · رقم بطل واحد ·
   تفاصيل حقيقية حواليه · أخضر واحد #3ce884 · مفيش كروت ولا بانلات.
   ============================================================ */
/* شرح «معنى حجم العمل» — مشترك بين شاشة «خلصت» وسجل الجلسات */
function ADAMV6_WORKNOTE() {
  return '<div class="ag-sec"><span>معنى حجم العمل</span></div>' +
    '<div class="ag-lines">' +
      '<div class="ag-line"><span class="ag-line-t"><b>الرقم المذكور بجانب كل جلسة</b>' +
        '<em>مجموع الوزن × التكرارات في كل مجموعة، وليس وزن آخر مجموعة.</em></span></div>' +
      '<div class="ag-line"><span class="ag-line-t"><b>إذا زاد كل أسبوع</b>' +
        '<em>فالحمل يزيد فعلًا، حتى لو لم يتغير وزنك على الميزان.</em></span></div>' +
      '<div class="ag-line"><span class="ag-line-t"><b>إذا انخفض أسبوعًا</b>' +
        '<em>فالسبب غالبًا راحة أو مجموعات أقل، وليس ضعفًا. السجل يوضح السبب.</em></span></div>' +
    '</div>';
}

/* مقدار مركّب (رقم × رقم + وحدة) يتقري بترتيبه من الشمال لليمين، ومفيش وحدة بتسيب رقمها */
function ADAMV6_NUM(v) { return '<bdi>' + v + '</bdi>'; }

/* إعادة رسم: الـAPI المكشوف من adam-v6.js فيه mount/setData/setGrid/go بس — مفيش render.
   الطريقة الرسمية لإعادة الرسم هي go لنفس الشاشة. أي a.render() كانت بتفشل بصمت. */
/* مكان الرجوع: الشاشة اللي اتفتحت من «حسابي» ترجع «حسابي»، وغير كده «الرئيسية».
   العلم لمرة واحدة — بيتشال أول ما يتقرا. */
function AG_BACK() {
  var a = window.AdamV6;
  var st = (a && a.state) || {};
  var to = st.accBack || '';
  if (to) st.accBack = '';
  return to || 'home';
}

function AG_REDRAW() {
  var a = window.AdamV6;
  if (!a || !a.go) return;
  a.go(a.state.screen, a.state.nav);
}

/* أبواب التنقّل: صف باسم + سهم، بيودّي لشاشة تانية في نفس الملف */
function ADAMV6_DOORS(title, items) {
  var CV = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>';
  return '<div class="ag-sec"><span>' + title + '</span></div>' +
    '<div class="ag-lines">' + items.map(function (d) {
      return '<button type="button" class="ag-line" data-aggo="' + d[0] + '">' +
        '<span class="ag-line-t"><b>' + d[1] + '</b>' + (d[2] ? '<em>' + d[2] + '</em>' : '') + '</span>' +
        '<span class="ag-line-v">' + CV + '</span></button>';
    }).join('') + '</div>';
}

/* أرقام لاتينية في كل الشاشات + عزل الأرقام جوه النص العربي (1-2 بتتقلب لـ 2-1) */
var ADAMV6_ND = (function () {
  function bidi(s) {
    return s.replace(/[+\-\u2212]?[0-9]+(?:[.,:\/\u2013\u2014\u00d7xX*=±~-][0-9]+)*%?/g, function (m) { return '\u2066' + m + '\u2069'; });
  }
  return function (s) {
    var x = String(s == null ? '' : s)
      .replace(/[\u0660-\u0669]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x0660 + 48); })
      .replace(/\u066A/g, '%');
    return /[\u0600-\u06FF]/.test(x) ? bidi(x) : x;
  };
})();

(function () {
  'use strict';

  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };

  /* ---------- أدوات صغيرة ---------- */
  var IC = {
    chevR: '<path d="M14.5 5 7.5 12l7 7"/>',
    chevBack: '<path d="M9.5 5 16.5 12l-7 7"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    dumbbell: '<path d="M3 10.5v3M5.6 8v8M18.4 8v8M21 10.5v3"/><path d="M8.6 6.2v11.6M15.4 6.2v11.6M8.6 12h6.8"/>'
  };
  function ico(n, cls) {
    return '<svg class="v6-ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>';
  }
  function h(s) {
    return ADAMV6_ND(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  /* أرقام عربية-هندية، والرموز اللاتينية بتفضل معزولة */
  function dg(v) { return String(v == null ? '' : v); }
  /* فصيح: نصوص المكتبة بتتعرّض على الشاشة بلسان فصيح، من غير ما نلمس ملف المكتبة */
  var FASIH = [['ثواني', 'ثوانٍ'], ['دقايق', 'دقائق'], ['كمان', 'أيضًا'], ['عشان', 'لأجل'], ['ده ', 'ذلك '], ['دي ', 'هذه '], ['مش ', 'غير ']];
  function fs(t) { var x = String(t == null ? '' : t); FASIH.forEach(function (r) { x = x.split(r[0]).join(r[1]); }); return x; }
  function lat(v) { return '<span dir="ltr" style="unicode-bidi:isolate">' + h(v) + '</span>'; }
  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  /* 2026-12-01 ← 1 ديسمبر 2026 */
  function fdate(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ''));
    if (!m) return String(v || '');
    return dg(Number(m[3])) + ' ' + MON[Number(m[2]) - 1] + ' ' + dg(m[1]);
  }

  function render() { var a = A(); if (a && a.go) a.go(S().screen || 'session'); }

  /* ============================================================
     شاشة التمرين — صورة متحركة بطل + رقم واحد كبير + تفاصيل حقيقية
     ============================================================ */
  function sessionView() {
    var st = S();
    var s = st.session;
    if (!s || !s.sets || !s.sets.length) {
      return '<div class="ag-head"><small>تمرين اليوم</small><h1>لا يوجد تمرين مفتوح</h1></div>' +
        '<p class="ag-lead">اختر عضلة أو أداة، وسيُفتح التمرين هنا بصورته وأرقامه.</p>' +
        '<button type="button" class="v6-btn ghost block" data-aggo="muscle2">اختر عضلاتك ' + ico('chevR') + '</button>';
    }
    var hero = '';
    var d0 = (s.demo && s.demo[0]) || null;
    if (d0 && d0.img) hero = d0.img;
    var cur = Number(s.cur) || 0;
    var total = (s.sets || []).length;
    var kg = s.weight, rp = s.reps;
    var last = s.lastTime;

    var sets = (s.sets || []).map(function (x, i) {
      var cls = i < cur ? ' done' : (i === cur ? ' now' : '');
      var k = (i === cur) ? kg : x.kg, r = (i === cur) ? rp : x.reps;
      return '<button type="button" class="ag-set' + cls + '" data-agset="' + i + '">' +
        '<b>' + ADAMV6_NUM(dg(k)) + '<i>كجم</i></b>' +
        '<em class="ag-setx">× ' + ADAMV6_NUM(dg(r)) + '</em>' +
        '<span>المجموعة ' + ADAMV6_NUM(dg(i + 1)) + '</span></button>';
    }).join('');

    var rest = (s.restOpts || []).map(function (r) {
      return '<button type="button" class="ag-rest' + (r === s.rest ? ' on' : '') + '" data-agrest="' + r + '">' + ADAMV6_NUM(dg(r)) + ' ث</button>';
    }).join('');

    return '<div class="ag-head">' +
        '<button type="button" class="ag-back" data-agback="1" aria-label="رجوع">' + ico('chevBack') + '</button>' +
        '<div><small>' + (s.idx && s.total ? 'التمرين ' + ADAMV6_NUM(dg(s.idx)) + ' من ' + ADAMV6_NUM(dg(s.total)) : 'تمرين اليوم') + '</small>' +
          '<h1>' + h(s.name || '') + '</h1></div>' +
      '</div>' +
      (hero ? '<div class="ag-hero ag-hero-card"><img src="' + h(hero) + '" alt=""></div>' : '') +
      '<div class="ag-cols">' +
        '<div class="ag-valcol">' +
          '<b>' + ADAMV6_NUM(dg(kg)) + '<i>كجم</i></b><span>الوزن</span>' +
          '<div class="ag-stepr">' +
            '<button type="button" class="ag-step" data-agw="-1" aria-label="أنقص الوزن">' + ico('minus') + '</button>' +
            '<button type="button" class="ag-step" data-agw="1" aria-label="زد الوزن">' + ico('plus') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="ag-valcol">' +
          '<b class="ag-valcol-sm">' + ADAMV6_NUM(dg(rp)) + '</b><span>تكرارات</span>' +
          '<div class="ag-stepr">' +
            '<button type="button" class="ag-step" data-agr="-1" aria-label="أنقص التكرار">' + ico('minus') + '</button>' +
            '<button type="button" class="ag-step" data-agr="1" aria-label="زد التكرار">' + ico('plus') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ag-row"><span class="ag-k">الراحة</span><span class="ag-v">' + rest + '</span></div>' +
      '<div class="ag-sets">' + sets + '</div>' +
      (last && last.sets && last.sets.length
        ? '<div class="ag-last"><span class="ag-lastk">آخر مرة' + (last.date ? ' · ' + fdate(last.date) : '') + '</span>' +
          last.sets.slice(-3).map(function (p, i) {
            return '<span class="ag-lastset">المجموعة ' + ADAMV6_NUM(dg(i + 1)) + ' — ' + ADAMV6_NUM(dg(p[0])) + ' كجم × ' + ADAMV6_NUM(dg(p[1])) + ' تكرار</span>';
          }).join('') + '</div>'
        : '') +
      ADAMV6_DOORS('مصادر مساعدة', [
        ['rehab', 'التأهيل', 'برنامج تأهيل لإصابة أو ألم.'],
        ['physio', 'العلاج الطبيعي', 'الأجهزة والبروتوكولات.'],
        ['hub', 'مكتبة الرياضة', 'تكتيكات وقواعد اللعبة.']
      ]) +
      '<div class="ag-dockspace" aria-hidden="true"></div>' +
      '<div class="v6-cta"><div class="v6-cta-row">' +
        '<button type="button" class="v6-btn-next" data-agdone="1">أنهيت المجموعة' + ico('check') + '</button>' +
      '</div></div>';
  }

  function wireSession(root) {
    var q = function (sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
    var st = S();
    q('[data-aggo]').forEach(function (b) {
      b.addEventListener('click', function () { var a = A(); if (a) a.go(b.dataset.aggo); });
    });
    q('[data-agback]').forEach(function (b) {
      b.addEventListener('click', function () { var a = A(); if (a) a.go('home'); });
    });
    q('[data-agset]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.session.cur = Number(b.dataset.agset);
        render();
      });
    });
    q('[data-agrest]').forEach(function (b) {
      b.addEventListener('click', function () { st.session.rest = Number(b.dataset.agrest); render(); });
    });
    q('[data-agw]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = Number(st.session.weight) + 2.5 * Number(b.dataset.agw);
        st.session.weight = Math.max(0, Math.round(v * 10) / 10);
        render();
      });
    });
    q('[data-agr]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = Number(st.session.reps) + Number(b.dataset.agr);
        st.session.reps = Math.max(1, v);
        render();
      });
    });
    q('[data-agdone]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = st.session;
        var i = Number(s.cur) || 0;
        s.sets[i] = { kg: Number(s.weight), reps: Number(s.reps) };
        if (i + 1 < s.sets.length) {
          s.cur = i + 1;
          var nx = s.sets[s.cur];
          if (nx) { s.weight = nx.kg; s.reps = nx.reps; }
        } else {
          var a = A();
          if (a) a.go('done');
          return;
        }
        render();
      });
    });
  }

  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.session = {
    title: 'التمرين',
    cta: true,
    render: function () { return sessionView(); },
    onMount: function (root) { wireSession(root); }
  };
})();

/* ============================================================
   21 · خطتك الغذائية
   الأرضية نفسها: صورة كبيرة واحدة، رقم بطل واحد (سعرات اليوم)،
   والتفاصيل الحقيقية حواليه (ماكروز + وجبات) بفواصل خفيفة.
   لو مفيش خطة مبعوتة: حالة فاضية مصممة (صورة + كلام)، مش صندوق رمادي.
   ============================================================ */
(function () {
  'use strict';
  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };
  function dg(v) { return String(v == null ? '' : v); }
  /* فصيح: نصوص المكتبة بتتعرّض على الشاشة بلسان فصيح، من غير ما نلمس ملف المكتبة */
  var FASIH = [['ثواني', 'ثوانٍ'], ['دقايق', 'دقائق'], ['كمان', 'أيضًا'], ['عشان', 'لأجل'], ['ده ', 'ذلك '], ['دي ', 'هذه '], ['مش ', 'غير ']];
  function fs(t) { var x = String(t == null ? '' : t); FASIH.forEach(function (r) { x = x.split(r[0]).join(r[1]); }); return x; }
  function h(s) { return ADAMV6_ND(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  var CHEV = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>';

  function head(sub) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + sub + '</small>' +
      '<h1>خطتك الغذائية</h1></div>' +
      '<button type="button" class="v6-icbtn" data-aggo="' + AG_BACK() + '" aria-label="رجوع">' + ADAMV6_CHEVB + '</button></div>';
  }

  function hero(src, cap) {
    return '<figure class="ag-hero"><img src="' + src + '" alt="' + h(cap) + '">' +
      '<figcaption>' + h(cap) + '</figcaption></figure>';
  }

  /* ---------- الحالة الفاضية ---------- */
  function recipeRows(n) {
    var r = (S().recipes && S().recipes.items) || [];
    var seen = {};
    var out = r.filter(function (x) {
      if (seen[x.meal]) return false;
      seen[x.meal] = 1;
      return true;
    }).slice(0, n || 3);
    if (!out.length) return '';
    return '<div class="ag-sec"><span>وصفات يمكن البدء بها</span><em>من مكتبة آدم</em></div>' +
      '<div class="ag-lines">' + out.map(function (x) {
        return '<button type="button" class="ag-line" data-aggo="recipes">' +
          '<span class="ag-line-t"><b>' + h(x.ar) + '</b><em>' + ADAMV6_NUM(dg(x.min)) + ' دقيقة</em></span>' +
          '<span class="ag-line-v">' + CHEV + '</span></button>';
      }).join('') + '</div>';
  }

  function emptyView() {
    return head('خطة مدربك') +
      hero('media-recipes/r_chicken_brown_rice.jpg', 'فراخ مشوية ورز بني وسلطة') +
      '<div class="ag-empty">' +
        '<b>لم يرسل مدربك خطة تغذية بعد</b>' +
        '<p>حين يرسل مدرب التغذية خطتك، ستظهر هنا سعرات اليوم والماكروز والوجبات. وحتى ذلك الحين يمكنك عرض الوصفات أو التواصل مع مدربك.</p>' +
      '</div>' +
      '<div class="ag-quiet-row">' +
        '<button type="button" class="ag-quiet" data-aggo="recipes">اعرض الوصفات</button>' +
        '<button type="button" class="ag-quiet" data-aggo="team">تواصل مع مدربك</button>' +
      '</div>' +
      recipeRows(2) +
      ADAMV6_DOORS('مصادر التغذية', [
        ['medlib', 'المكتبة الطبية', 'مقالات موثقة عن التغذية والحالات.'],
        ['supplements', 'المكملات والفيتامينات', 'ما تحتاجه ولماذا وجرعته.']
      ]);
  }

  /* ---------- الحالة اللي فيها خطة ---------- */
  function planView(f) {
    var macros = (f.macros || []).filter(function (m) { return m.total; }).map(function (m) {
      return '<div class="ag-m"><b>' + dg(m.total) + '</b><span>' + h(m.ar) + ' جم</span></div>';
    }).join('');
    var meals = (f.meals || []).filter(function (m) { return m.n; }).map(function (m) {
      return '<div class="ag-line">' +
        '<span class="ag-line-t"><small>' + h(m.ar) + '</small><b>' + h(m.n) + '</b>' +
        (m.items ? '<em>' + h(m.items) + '</em>' : '') + '</span>' +
        '<span class="ag-line-v">' + dg(m.kcal) + '<i>سعرة</i></span></div>';
    }).join('');
    var water = f.water && f.water.total ? '<div class="ag-m"><b>' + dg(f.water.total) + '</b><span>كوب مياه</span></div>' : '';
    return head('خطة مدربك · ' + (f.day || 'اليوم')) +
      hero('media-recipes/r_chicken_brown_rice.jpg', 'فراخ مشوية ورز بني وسلطة') +
      '<div class="ag-big"><b>' + dg(f.kcal.total) + '</b><span>سعرة في اليوم</span></div>' +
      '<div class="ag-macros">' + macros + water + '</div>' +
      '<div class="ag-sec"><span>وجبات اليوم</span><em>' + dg((f.meals || []).filter(function (m) { return m.n; }).length) + ' وجبات</em></div>' +
      '<div class="ag-lines">' + meals + '</div>' +
      '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="recipes">اعرض الوصفات</button></div>' +
      ADAMV6_DOORS('مصادر التغذية', [
        ['medlib', 'المكتبة الطبية', 'مقالات موثقة عن التغذية والحالات.'],
        ['supplements', 'المكملات والفيتامينات', 'ما تحتاجه ولماذا وجرعته.']
      ]);
  }

  function view() {
    var f = (S().food) || {};
    return (f.kcal && f.kcal.total) ? planView(f) : emptyView();
  }

  function wire(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-aggo]'), function (b) {
      b.addEventListener('click', function () { var a = A(); if (a && a.go) a.go(b.dataset.aggo); });
    });
  }

  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.nutrition = {
    title: 'خطتك الغذائية',
    nav: 'food',
    cta: false,
    render: view,
    onMount: wire
  };
})();

/* ============================================================
   31 · تقدّمي
   رقم بطل واحد (عدد التمارين في المدة)، وتفاصيل حقيقية حواليه:
   حجم الشغل والالتزام وآخر تمرين كصفوف نص، وبعدهم أعمدة حقيقية
   وتوزيع العضلات وأفضل رقم. مفيش كروت ولا بانلات.
   ============================================================ */
(function () {
  'use strict';
  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };
  function h(s) { return ADAMV6_ND(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function rng() {
    var p = S().progress || {};
    var cur = p.range || 'month';
    var list = p.ranges || [{ id: 'week', ar: 'أسبوع' }, { id: 'month', ar: 'شهر' }, { id: 'quarter', ar: '3 أشهر' }];
    return '<div class="ag-ranges">' + list.map(function (r) {
      return '<button type="button" class="ag-range' + (r.id === cur ? ' on' : '') + '" data-agrange="' + h(r.id) + '">' + h(r.ar) + '</button>';
    }).join('') + '</div>';
  }
  function head(p) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + h(p.sub || 'آخر 4 أسابيع') + '</small>' +
      '<h1>تقدّمي</h1></div></div>';
  }
  function emptyView(p) {
    return head(p) + rng() +
      '<figure class="ag-hero"><img src="assets/v6/char-m.jpg" alt="آدم"></figure>' +
      '<div class="ag-empty"><b>لا توجد أرقام بعد</b>' +
        '<p>بعد إتمام أول تمرين، سيظهر هنا عدد تمارينك وحجم عملك وآخر تمرين، وتوزيع العضلات وأفضل رقم سجّلته.</p></div>' +
      '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="muscle2">ابدأ تمرين</button></div>' +
      '<div class="ag-sec"><span>ما الذي سيظهر هنا</span></div>' +
      '<div class="ag-lines">' +
        '<div class="ag-line"><span class="ag-line-t"><b>عدد التمارين</b><em>كل تمرين تُتمّه يُسجَّل بتاريخه.</em></span></div>' +
        '<div class="ag-line"><span class="ag-line-t"><b>حجم العمل</b><em>مجموع الوزن × التكرارات في كل مجموعة.</em></span></div>' +
        '<div class="ag-line"><span class="ag-line-t"><b>توزيع العضلات</b><em>نسبة عمل كل عضلة في المدة التي تختارها.</em></span></div>' +
      '</div>' +
      ADAMV6_DOORS('تفاصيل أعمق', [
        ['log', 'سجل الجلسات', 'كل جلسة بتاريخها وحجم عملها.'],
        ['photos', 'الصور والمقارنة', 'صورك قبل وبعد.'],
        ['inbody', 'قياسات InBody', 'الدهون والعضلات والمياه.'],
        ['tests', 'نتائج الاختبارات', 'أرقام اللياقة والحركة.'],
        ['plus-tools', 'أدوات ADAM+', 'حاسبة الأقراص، سجل الأوزان، تتبع الجري، تحليل الفيديو، التكتيك.'],
        ['adherence', 'الالتزام', 'كم تمرينًا أدّيت من المخطط.']
      ]);
  }
  function chartView(c) {
    if (!c || !c.bars || !c.bars.length) return '';
    var max = 0;
    c.bars.forEach(function (b) { if (b.v > max) max = b.v; });
    var bars = c.bars.map(function (b) {
      var pc = Math.max(4, Math.round((b.v / (max || 1)) * 100));
      return '<div class="ag-bcol' + (b.now ? ' now' : '') + (b.v ? '' : ' off') + '">' +
        '<i style="height:calc(' + pc + '% - 22px)"></i><b>' + h(b.l) + '</b></div>';
    }).join('');
    return '<div class="ag-sec"><span>' + h(c.title) + '</span><em>' + h(c.unit) + '</em></div>' +
      '<div class="ag-chart">' + bars + '</div>';
  }
  function planView(p) {
    var k = p.kpis || [];
    var hero = k[0] || { ar: 'تمارين', v: 0, u: '' };
    var rest = k.slice(1).map(function (x) {
      return '<div class="ag-kv"><span>' + h(x.ar) + '</span><b>' + h(x.v) + (x.u ? '<i>' + h(x.u) + '</i>' : '') + '</b></div>';
    }).join('');
    var muscles = (p.muscles || []).map(function (m) {
      return '<div class="ag-mrow"><span>' + h(m.ar) + '</span>' +
        '<div class="ag-mtrack"><i style="width:' + Math.max(2, Math.min(100, m.v)) + '%"></i></div>' +
        '<b>' + h(m.v) + '%</b></div>';
    }).join('');
    var pr = p.pr ? '<div class="ag-sec"><span>أفضل رقم</span><em>' + h(p.pr.when) + '</em></div>' +
      '<div class="ag-pr"><b>' + h(p.pr.name) + '</b><span>' + h(p.pr.v) + '</span></div>' : '';
    return head(p) + rng() +
      '<div class="ag-big"><b>' + h(hero.v) + '</b><span>' + h(hero.u || hero.ar) + '</span></div>' +
      (hero.d ? '<p class="ag-delta">' + h(hero.d) + '</p>' : '') +
      '<div class="ag-kvs">' + rest + '</div>' +
      chartView(p.chart) +
      (muscles ? '<div class="ag-sec"><span>توزيع العضلات</span><em>% من العمل</em></div><div class="ag-mrows">' + muscles + '</div>' : '') +
      pr +
      ADAMV6_DOORS('تفاصيل أعمق', [
        ['log', 'سجل الجلسات', 'كل جلسة بتاريخها وحجم عملها.'],
        ['photos', 'الصور والمقارنة', 'صورك قبل وبعد.'],
        ['inbody', 'قياسات InBody', 'الدهون والعضلات والمياه.'],
        ['tests', 'نتائج الاختبارات', 'أرقام اللياقة والحركة.'],
        ['plus-tools', 'أدوات ADAM+', 'حاسبة الأقراص، سجل الأوزان، تتبع الجري، تحليل الفيديو، التكتيك.'],
        ['adherence', 'الالتزام', 'كم تمرينًا أدّيت من المخطط.']
      ]);
  }
  function view() {
    var p = S().progress || {};
    return (p.kpis && p.kpis.length) ? planView(p) : emptyView(p);
  }
  function wire(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-aggo]'), function (b) {
      b.addEventListener('click', function () { var a = A(); if (a && a.go) a.go(b.dataset.aggo); });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-agrange]'), function (b) {
      b.addEventListener('click', function () {
        var a = A(); if (!a) return;
        a.state.progress.range = b.dataset.agrange;
        AG_REDRAW();
      });
    });
  }
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.progress2 = { title: 'تقدّمي', nav: 'progress', cta: false, render: view, onMount: wire };
})();


/* ============================================================
   شيم الربط المؤقت — بند واحد قابل للحذف
   ------------------------------------------------------------
   التابات في adam-v6.js بتفتح شاشاته المدمجة. الشيم ده بيحوّل
   تابين لشاشات الوكيل من غير ما نلمس adam-v6.js.
   للحذف: خلّي SHIM_ON = false أو امسح البلوك كله لما adam-v6.js
   يبقى فيه الماب بنفسه.
   ============================================================ */
(function () {
  'use strict';
  var SHIM_ON = true;
  var NAV_TO_SCREEN = { food: 'nutrition', progress: 'progress2', train: 'muscle2', rehab: 'rehab', physio: 'physio' };
  if (!SHIM_ON) return;
  document.addEventListener('click', function (e) {
    var el = e.target;
    while (el && el !== document && !(el.getAttribute && el.getAttribute('data-nav'))) el = el.parentNode;
    if (!el || el === document) return;
    var nav = el.getAttribute('data-nav');
    var to = NAV_TO_SCREEN[nav];
    if (!to) return;
    var a = window.AdamV6;
    if (!a || !a.go) return;
    e.preventDefault();
    e.stopPropagation();
    a.state.tabId = nav;
    a.go(to, nav);
  }, true);
})();

/* ============================================================
   23 · تاب التأهيل  +  24 · تاب العلاج الطبيعي
   ------------------------------------------------------------
   البيانات حقيقية من مكتبات آدم: rehab-templates.js (20 قالب)
   و modalities-library.js (26 جهاز/بروتوكول). مفيش أي محتوى مخترع،
   ولو المكتبة ماجاتش، الحالة الفاضية بتقول كده بصراحة.
   ============================================================ */
(function () {
  'use strict';
  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };
  function dg(v) { return String(v == null ? '' : v); }
  /* فصيح: نصوص المكتبة بتتعرّض على الشاشة بلسان فصيح، من غير ما نلمس ملف المكتبة */
  var FASIH = [['ثواني', 'ثوانٍ'], ['دقايق', 'دقائق'], ['كمان', 'أيضًا'], ['عشان', 'لأجل'], ['ده ', 'ذلك '], ['دي ', 'هذه '], ['مش ', 'غير ']];
  function fs(t) { var x = String(t == null ? '' : t); FASIH.forEach(function (r) { x = x.split(r[0]).join(r[1]); }); return x; }
  function h(s) { return ADAMV6_ND(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  var CHEV = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>';

  var RT = null, MOD = null, RT_FAIL = false, MOD_FAIL = false;
  function redraw() { AG_REDRAW(); }
  import('./rehab-templates.js').then(function (m) { RT = m.REHAB_TEMPLATES || []; redraw(); })
    .catch(function () { RT_FAIL = true; redraw(); });
  import('./modalities-library.js').then(function (m) { MOD = m.MODALITIES || []; redraw(); })
    .catch(function () { MOD_FAIL = true; redraw(); });

  var AREAS = {
    shoulder: 'الكتف', elbow: 'الكوع', wrist: 'الرسغ', hip: 'الحوض', knee: 'الركبة',
    ankle: 'الكاحل', foot: 'القدم', lower_back: 'أسفل الظهر', neck: 'الرقبة', other: 'مناطق أخرى'
  };
  function ar(v) { return (v && (v.ar || v)) || ''; }
  /* عدّ عربي صح: 1 واحد · 2 مثنى · 3-10 جمع · 11+ مفرد */
  function cnt(n, one, two, few, many) {
    if (!n) return 'لا يوجد';
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return ADAMV6_NUM(dg(n)) + ' ' + few;
    return ADAMV6_NUM(dg(n)) + ' ' + many;
  }

  function head(sub, title) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + h(sub) + '</small><h1>' + h(title) + '</h1></div>' +
      '<button type="button" class="v6-icbtn" data-aggo="' + AG_BACK() + '" aria-label="رجوع">' + ADAMV6_CHEVB + '</button></div>';
  }
  function headBack(sub, title, back) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + h(sub) + '</small><h1>' + h(title) + '</h1></div>' +
      '<button type="button" class="v6-icbtn" data-aggo="' + h(back) + '" aria-label="رجوع">' + ADAMV6_CHEVB + '</button></div>';
  }
  function loading(what) {
    return '<div class="ag-empty"><b>جارٍ تحميل ' + h(what) + '</b><p>لحظة واحدة…</p></div>';
  }

  /* ---------------- 23 · تأهيلي ---------------- */
  function rehabView() {
    var s = S();
    var prog = s.rehab && s.rehab.program;
    var top = '';
    if (prog) {
      var ph = prog.phase || 1, phs = prog.phases || 1;
      top = '<div class="ag-big"><b>' + dg(ph) + ' من ' + dg(phs) + '</b><span>المرحلة الحالية</span></div>' +
        '<div class="ag-kvs">' +
          '<div class="ag-kv"><span>البرنامج</span><b>' + h(prog.name || '') + '</b></div>' +
          '<div class="ag-kv"><span>المنطقة</span><b>' + h(AREAS[prog.area] || prog.area || '') + '</b></div>' +
        '</div>';
    } else {
      top = '<div class="ag-empty"><b>لا يوجد برنامج تأهيل مفتوح</b>' +
        '<p>إذا كانت لديك إصابة أو ألم، فاختر المنطقة المؤلمة أدناه، أو تواصل مع أخصائي تأهيل ليبني لك البرنامج. فور فتح البرنامج ستظهر هنا مرحلته وتمارينه.</p></div>' +
        '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="team">تواصل مع أخصائي</button></div>';
    }
    var list = '';
    if (RT === null && !RT_FAIL) {
      list = loading('مكتبة التأهيل');
    } else if (RT_FAIL) {
      list = '<div class="ag-empty"><b>مكتبة التأهيل غير متاحة</b><p>الملف لا يُحمَّل الآن. أعد فتح الشاشة، وإن استمر الأمر فتواصل مع الدعم.</p></div>';
    } else {
      var groups = {};
      RT.forEach(function (t) { (groups[t.bodyPart] = groups[t.bodyPart] || []).push(t); });
      list = '<div class="ag-sec"><span>اختر المنطقة</span><em>' + dg(RT.length) + ' قالب</em></div>' +
        '<div class="ag-lines">' + Object.keys(AREAS).filter(function (k) { return groups[k]; }).map(function (k) {
          var n = groups[k].length;
          return '<button type="button" class="ag-line" data-agarea="' + h(k) + '">' +
            '<span class="ag-line-t"><b>' + h(AREAS[k]) + '</b><em>' + cnt(n, 'قالب واحد', 'قالبين', 'قوالب', 'قالبًا') + '</em></span>' +
            '<span class="ag-line-v">' + CHEV + '</span></button>';
        }).join('') + '</div>';
    }
    return head('خطة التأهيل', 'التأهيل') + top + list;
  }

  /* قائمة قوالب منطقة */
  function rehabAreaView() {
    var s = S();
    var area = s.rehabArea || 'knee';
    var items = (RT || []).filter(function (t) { return t.bodyPart === area; });
    return headBack('قوالب التأهيل', AREAS[area] || area, 'rehab') +
      '<div class="ag-lines">' + items.map(function (t) {
        return '<button type="button" class="ag-line" data-agtpl="' + h(t.id) + '">' +
          '<span class="ag-line-t"><b>' + h(ar(t.name)) + '</b><em>' + cnt((t.phases || []).length, 'مرحلة واحدة', 'مرحلتين', 'مراحل', 'مرحلة') + '</em></span>' +
          '<span class="ag-line-v">' + CHEV + '</span></button>';
      }).join('') + '</div>';
  }

  /* تفاصيل قالب تأهيل */
  function rehabTplView() {
    var s = S();
    var t = (RT || []).filter(function (x) { return x.id === s.rehabTpl; })[0];
    if (!t) return headBack('قوالب التأهيل', 'القالب', 'rehab') +
      '<div class="ag-empty"><b>القالب غير موجود</b><p>ارجع إلى القائمة واختر قالبًا آخر.</p></div>';
    var about = String(ar(t.about) || '').split('\n\n').filter(Boolean).map(function (p) {
      return '<p class="ag-p">' + h(p) + '</p>';
    }).join('');
    var phases = (t.phases || []).map(function (ph, i) {
      var ex = (ph.exercises || []).map(function (e) {
        var dose = [e.sets ? cnt(e.sets, 'مجموعة واحدة', 'مجموعتين', 'مجموعات', 'مجموعة') : '', e.reps ? (isFinite(Number(e.reps)) ? ADAMV6_NUM(h(String(e.reps))) + ' تكرار' : h(String(e.reps))) : ''].filter(Boolean).join(' × ');
        return '<div class="ag-line"><span class="ag-line-t"><b>' + h(ar(e.name)) + '</b>' +
          (dose ? '<em>' + dose + '</em>' : '') + '</span></div>';
      }).join('');
      return '<div class="ag-sec"><span>المرحلة ' + dg(i + 1) + ' · ' + h(ar(ph.name)) + '</span></div>' +
        '<p class="ag-p">' + h(ar(ph.goal)) + '</p>' +
        (ph.criteria ? '<p class="ag-p ag-crit">الانتقال: ' + h(ar(ph.criteria)) + '</p>' : '') +
        '<div class="ag-lines">' + ex + '</div>';
    }).join('');
    return headBack('قالب تأهيل', ar(t.name), 'rehab') + about + phases;
  }

  /* ---------------- 24 · العلاج الطبيعي ---------------- */
  function physioView() {
    if (MOD === null && !MOD_FAIL) return head('الأجهزة والبروتوكولات', 'العلاج الطبيعي') + loading('مكتبة الأجهزة');
    if (MOD_FAIL) return head('الأجهزة والبروتوكولات', 'العلاج الطبيعي') +
      '<div class="ag-empty"><b>المكتبة غير متاحة</b><p>ملف الأجهزة لا يُحمَّل الآن. أعد فتح الشاشة.</p></div>';
    return head('الأجهزة والبروتوكولات', 'العلاج الطبيعي') +
      '<div class="ag-sec"><span>الأجهزة</span><em>' + cnt(MOD.length, 'بروتوكول واحد', 'بروتوكولين', 'بروتوكولات', 'بروتوكول') + '</em></div>' +
      '<div class="ag-lines">' + MOD.map(function (m) {
        return '<button type="button" class="ag-line" data-agmod="' + h(m.id) + '">' +
          '<span class="ag-line-t"><b>' + h(m.ar) + '</b><em>' + h(String(ar(m.what)).slice(0, 64)) + '</em></span>' +
          '<span class="ag-line-v">' + CHEV + '</span></button>';
      }).join('') + '</div>' +
      '<p class="ag-note">الأرقام والإعدادات هنا نطاقات شائعة في المراجع، والأخصائي هو الذي يحدد المناسب بعد الفحص.</p>';
  }

  function physioModView() {
    var s = S();
    var m = (MOD || []).filter(function (x) { return x.id === s.physioMod; })[0];
    if (!m) return headBack('العلاج الطبيعي', 'الجهاز', 'physio') +
      '<div class="ag-empty"><b>الجهاز غير موجود</b><p>ارجع إلى القائمة واختر جهازًا آخر.</p></div>';
    function list(v) {
      var arr = Array.isArray(v) ? v : (v && v.ar) || [];
      return arr.map(function (x) { return '<div class="ag-line"><span class="ag-line-t"><b>' + h(x) + '</b></span></div>'; }).join('');
    }
    return headBack('بروتوكول', m.ar, 'physio') +
      '<p class="ag-p">' + h(ar(m.what)) + '</p>' +
      '<div class="ag-sec"><span>يُستخدم في</span></div><div class="ag-lines">' + list(m.indications) + '</div>' +
      '<div class="ag-sec"><span>ممنوع في</span></div><div class="ag-lines">' + list(m.contraindications) + '</div>';
  }

  function wire(root) {
    function on(sel, attr, fn) {
      Array.prototype.forEach.call(root.querySelectorAll(sel), function (b) {
        b.addEventListener('click', function () { fn(b.getAttribute(attr)); });
      });
    }
    on('[data-aggo]', 'data-aggo', function (v) { var a = A(); if (a && a.go) a.go(v); });
    on('[data-agarea]', 'data-agarea', function (v) { var a = A(); if (!a) return; a.state.rehabArea = v; a.go('rehab-area'); });
    on('[data-agtpl]', 'data-agtpl', function (v) { var a = A(); if (!a) return; a.state.rehabTpl = v; a.go('rehab-tpl'); });
    on('[data-agmod]', 'data-agmod', function (v) { var a = A(); if (!a) return; a.state.physioMod = v; a.go('physio-mod'); });
  }

  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.rehab = { title: 'التأهيل', cta: false, render: rehabView, onMount: wire };
  window.ADAMV6_SCREENS['rehab-area'] = { title: 'قوالب التأهيل', cta: false, render: rehabAreaView, onMount: wire };
  window.ADAMV6_SCREENS['rehab-tpl'] = { title: 'قالب تأهيل', cta: false, render: rehabTplView, onMount: wire };
  window.ADAMV6_SCREENS.physio = { title: 'العلاج الطبيعي', cta: false, render: physioView, onMount: wire };
  window.ADAMV6_SCREENS['physio-mod'] = { title: 'بروتوكول', cta: false, render: physioModView, onMount: wire };
})();

/* ============================================================
   25 · شاشة العضلة
   صفوف نص للعضلات (مش جريد صور = كروت)، وصورة واحدة كبيرة
   للعضلة المختارة بس. التحديد هو الأخضر الوحيد في الشاشة.
   ============================================================ */
(function () {
  'use strict';
  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };
  function dg(v) { return String(v == null ? '' : v); }
  /* فصيح: نصوص المكتبة بتتعرّض على الشاشة بلسان فصيح، من غير ما نلمس ملف المكتبة */
  var FASIH = [['ثواني', 'ثوانٍ'], ['دقايق', 'دقائق'], ['كمان', 'أيضًا'], ['عشان', 'لأجل'], ['ده ', 'ذلك '], ['دي ', 'هذه '], ['مش ', 'غير ']];
  function fs(t) { var x = String(t == null ? '' : t); FASIH.forEach(function (r) { x = x.split(r[0]).join(r[1]); }); return x; }
  var CHK = '<svg class="v6-ico ag-chk" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg>';
  var CHEV = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>';
  var MU = [
    { id: 'chest', ar: 'الصدر' }, { id: 'shoulders', ar: 'الكتف' }, { id: 'biceps', ar: 'البايسبس' },
    { id: 'triceps', ar: 'الترايسبس' }, { id: 'forearms', ar: 'الساعد' }, { id: 'abdominals', ar: 'البطن' },
    { id: 'obliques', ar: 'الجوانب', extra: 1 }, { id: 'neck', ar: 'الرقبة' }, { id: 'lats', ar: 'اللاتس' },
    { id: 'traps', ar: 'الترابيس' }, { id: 'middleback', ar: 'منتصف الظهر' }, { id: 'lowerback', ar: 'أسفل الظهر' },
    { id: 'glutes', ar: 'الأرداف' }, { id: 'quadriceps', ar: 'الفخذ الأمامي' }, { id: 'hamstrings', ar: 'الفخذ الخلفي' },
    { id: 'adductors', ar: 'الضامة' }, { id: 'calves', ar: 'بطة الساق' }, { id: 'tibialis', ar: 'مقدمة الساق', extra: 1 }
  ];
  function cnt(n, one, two, few, many) {
    if (!n) return 'لا يوجد';
    if (n === 1) return one; if (n === 2) return two;
    if (n >= 3 && n <= 10) return ADAMV6_NUM(dg(n)) + ' ' + few;
    return ADAMV6_NUM(dg(n)) + ' ' + many;
  }
  function view() {
    var s = S();
    var sex = s.sex === 'f' ? 'f' : 'm';
    var picked = s.picked || [];
    var last = picked.length ? picked[picked.length - 1] : '';
    var lastMu = MU.filter(function (m) { return m.id === last; })[0];
    var list = MU.filter(function (m) { return s.grid === 18 || !m.extra; });
    var hero = last
      ? '<div class="ag-mucap"><span>الصورة</span><b>' + (lastMu ? lastMu.ar : '') + '</b></div>' +
        '<figure class="ag-hero ag-muhero"><img src="assets/v6/mu/' + sex + '-' + last + '.jpg" alt="' + (lastMu ? lastMu.ar : '') + '"></figure>'
      : '<p class="ag-note ag-muhint">اختر عضلة أو أكثر من القائمة. فور الاختيار سيظهر شكلها هنا.</p>';
    var rows = list.map(function (m) {
      var on = picked.indexOf(m.id) !== -1;
      return '<button type="button" class="ag-line ag-mu' + (on ? ' on' : '') + '" data-mu="' + m.id + '" aria-pressed="' + on + '">' +
        '<span class="ag-line-t"><b>' + m.ar + '</b></span>' +
        '<span class="ag-line-v">' + (on ? CHK : '') + '</span></button>';
    }).join('');
    return '<div class="v6-head"><div class="v6-hl"><small>اختر ما تريد العمل عليه</small>' +
        '<h1>العضلة</h1></div>' +
        '<span class="v6-count"><b>' + dg(picked.length) + '</b> مختارة</span></div>' +
      '<div class="ag-ranges ag-sex">' +
        '<button type="button" class="ag-range' + (sex === 'm' ? ' on' : '') + '" data-sex="m">ذكر</button>' +
        '<button type="button" class="ag-range' + (sex === 'f' ? ' on' : '') + '" data-sex="f">أنثى</button>' +
      '</div>' +
      hero +
      '<div class="ag-sec"><span>العضلات</span><em>' + cnt(list.length, 'عضلة واحدة', 'عضلتين', 'عضلات', 'عضلة') + '</em></div>' +
      '<div class="ag-lines ag-mulist">' + rows + '</div>' +
      '<div class="v6-cta"><div class="v6-cta-row">' +
        '<button type="button" class="v6-btn-next" data-agbuild="1"' + (picked.length ? '' : ' disabled') + '>التالي: التمارين' + CHEV + '</button>' +
      '</div></div>';
  }
  /* التوصيل: شرايح العضلة والنوع لازم يشتغلوا بالكليك، من غيرها الشاشة صورة بس */
  var PM_KNOWN = { chest: 1, lats: 1, shoulders: 1, biceps: 1, triceps: 1, quadriceps: 1, hamstrings: 1,
    glutes: 1, calves: 1, abdominals: 1, forearms: 1, adductors: 1, neck: 1, 'lower back': 1, 'middle back': 1 };
  var PM_MAP = { lowerback: 'lower back', middleback: 'middle back' };
  function wire(root) {
    /* شرايح العضلة والنوع بيتولّاها wire العام في adam-v6.js (data-mu و data-sex)،
       فمينفعش نربطهم هنا تاني: الربط المزدوج بيلغي التبديل (تضيف وتشيل في نفس الكليك). */
    Array.prototype.forEach.call(root.querySelectorAll('[data-agbuild]'), function (b) {
      b.addEventListener('click', function () {
        var a = A(); if (!a) return;
        var ms = (a.state.picked || []).map(function (m) { return PM_MAP[m] || m; })
          .filter(function (m) { return PM_KNOWN[m]; });
        a.state.builder = { muscles: ms, picks: [] };
        if (a.go) a.go('makeworkout');
      });
    });
  }
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.muscle2 = { title: 'العضلة', cta: true, render: view, onMount: wire };
})();

/* ============================================================
   29 · شاشة «خلصت»
   رقم بطل واحد (وقت التمرين)، وتفاصيل حقيقية: حجم الشغل والمجموعات،
   وبعدها المجموعات اللي اتعملت كصفوف نص، وملاحظة الألم وملاحظة آدم
   لو موجودين. مفيش كروت ولا شيبس.
   ============================================================ */
(function () {
  'use strict';
  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };
  function dg(v) { return String(v == null ? '' : v); }
  /* فصيح: نصوص المكتبة بتتعرّض على الشاشة بلسان فصيح، من غير ما نلمس ملف المكتبة */
  var FASIH = [['ثواني', 'ثوانٍ'], ['دقايق', 'دقائق'], ['كمان', 'أيضًا'], ['عشان', 'لأجل'], ['ده ', 'ذلك '], ['دي ', 'هذه '], ['مش ', 'غير '],
    ['امبارح', 'أمس'], ['النهاردة', 'اليوم'], ['بتتسجل', 'تُسجَّل'], ['بيتسجل', 'يُسجَّل'], ['مبعبتلكش', 'لم تُرسل إليك']];
  function fs(t) { var x = String(t == null ? '' : t); FASIH.forEach(function (r) { x = x.split(r[0]).join(r[1]); }); return x; }
  function h(s) { return ADAMV6_ND(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function cnt(n, one, two, few, many) {
    if (!n) return 'لا يوجد';
    if (n === 1) return one; if (n === 2) return two;
    if (n >= 3 && n <= 10) return ADAMV6_NUM(dg(n)) + ' ' + few;
    return ADAMV6_NUM(dg(n)) + ' ' + many;
  }
  var CHEV = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>';
  var CHK = '<svg class="v6-ico ag-chk" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg>';

  function view() {
    var s = S(), c = s.complete || {}, se = s.session || {};
    var sets = (se.sets || []).filter(function (x) { return x && x.kg && x.reps; });
    var n = Number(c.sets) || sets.length;
    if (!n) {
      return '<div class="v6-head"><div class="v6-hl"><small>آخر جلسة</small><h1>مكتملة</h1></div>' +
          '<button type="button" class="v6-icbtn" data-aggo="' + AG_BACK() + '" aria-label="رجوع">' + ADAMV6_CHEVB + '</button></div>' +
        '<div class="ag-empty"><b>لا توجد جلسة مسجّلة</b>' +
          '<p>بعد إتمام أول تمرين، سيظهر هنا وقتك وحجم عملك وكل مجموعة أديتها.</p></div>' +
        '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="muscle2">ابدأ تمرين</button></div>' +
        ADAMV6_WORKNOTE() +
        '<div class="ag-navspace" aria-hidden="true"></div>';
    }
    var time = c.elapsed || c.duration || se.elapsed || '';
    var sum = sets.reduce(function (a, x) { return a + (Number(x.kg) || 0) * (Number(x.reps) || 0); }, 0);
    var vol = sum || Number(c.loadKg) || Number(se.planVolume) || 0;
    var rows = sets.map(function (x, i) {
      return '<div class="ag-line"><span class="ag-line-t"><b>المجموعة ' + ADAMV6_NUM(dg(i + 1)) + '</b></span>' +
        '<span class="ag-line-v">' + ADAMV6_NUM(dg(x.kg)) + ' كجم × ' + ADAMV6_NUM(dg(x.reps)) + ' تكرار</span></div>';
    }).join('');
    return '<div class="v6-head"><div class="v6-hl"><small>' +
        (se.idx && se.total ? 'التمرين ' + dg(se.idx) + ' من ' + dg(se.total) : 'آخر جلسة') + '</small>' +
        '<h1>' + h(se.name || 'مكتملة') + '</h1></div>' +
        '<button type="button" class="v6-icbtn" data-aggo="' + AG_BACK() + '" aria-label="رجوع">' + ADAMV6_CHEVB + '</button></div>' +
      '<div class="ag-done">' + CHK + ' مكتمل</div>' +
      '<div class="ag-big"><b>' + ADAMV6_NUM(dg(vol)) + '<i>كجم</i></b>' +
        '<span>حجم العمل</span></div>' +
      '<div class="ag-kvs">' +
        '<div class="ag-kv"><span>الوقت</span><b>' + h(String(time == null || time === '' ? '—' : time)) + '</b></div>' +
        '<div class="ag-kv"><span>المجموعات</span><b>' + ADAMV6_NUM(dg(n)) + '<i>مجموعة</i></b></div>' +
      '</div>' +
      (rows ? '<div class="ag-sec"><span>المجموعات</span><em>' + cnt(sets.length, 'مجموعة واحدة', 'مجموعتين', 'مجموعات', 'مجموعة') + '</em></div>' +
        '<div class="ag-lines">' + rows + '</div>' : '') +
      (c.pain ? '<div class="ag-sec"><span>الألم</span></div><p class="ag-p ag-warn">' + h(String(c.pain.ar || c.pain)) + '</p>' : '') +
      (c.note ? '<div class="ag-sec"><span>ملاحظة آدم</span></div><p class="ag-p">' + h(String(c.note)) + '</p>' : '') +
      '<div class="v6-cta"><div class="v6-cta-row">' +
        '<button type="button" class="v6-btn-next" data-next="home">رجوع إلى الرئيسية' + CHEV + '</button>' +
      '</div></div>';
  }
  function wire(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-aggo]'), function (b) {
      b.addEventListener('click', function () { var a = A(); if (a && a.go) a.go(b.getAttribute('data-aggo')); });
    });
  }
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.done = { title: 'مكتملة', cta: true, render: view, onMount: wire };
})();

/* ============================================================
   37 · نتايج الاختبارات  +  32 · InBody
   الاختبارات من كتالوج آدم نفسه (adam-plus-tests2.js)، وInBody
   بيعرض قياسات حقيقية لو موجودة، وإلا BMI محسوب من وزن وطول
   العميل — من غير أي رقم مخترع.
   ============================================================ */
(function () {
  'use strict';
  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };
  function dg(v) { return String(v == null ? '' : v); }
  /* فصيح: نصوص المكتبة بتتعرّض على الشاشة بلسان فصيح، من غير ما نلمس ملف المكتبة */
  var FASIH = [['ثواني', 'ثوانٍ'], ['دقايق', 'دقائق'], ['كمان', 'أيضًا'], ['عشان', 'لأجل'], ['ده ', 'ذلك '], ['دي ', 'هذه '], ['مش ', 'غير ']];
  function fs(t) { var x = String(t == null ? '' : t); FASIH.forEach(function (r) { x = x.split(r[0]).join(r[1]); }); return x; }
  function h(s) { return ADAMV6_ND(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  var CHEV = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>';

  var TESTS = null, CATS = null, FAIL = false;
  function redraw() { AG_REDRAW(); }
  import('./adam-plus-tests2.js').then(function (m) { TESTS = m.TESTS || []; CATS = m.TEST_CATS || []; redraw(); })
    .catch(function () { FAIL = true; redraw(); });

  function head(sub, title, back) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + h(sub) + '</small><h1>' + h(title) + '</h1></div>' +
      '<button type="button" class="v6-icbtn" data-aggo="' + h(back || 'home') + '" aria-label="رجوع">' + ADAMV6_CHEVB + '</button></div>';
  }

  /* ---------------- 37 · نتايج الاختبارات ---------------- */
  function testsView() {
    var s = S();
    var t = s.tests || {};
    var res = t.results || [];
    var cat = t.cat || 'all';
    var last = res[0];
    var top = '';
    if (last) {
      top = '<div class="ag-big"><b>' + dg(last.value) + '</b><span>' + h(fs(last.unit || '')) + '</span></div>' +
        '<p class="ag-delta">' + h(last.name || '') + (last.date ? ' · ' + h(last.date) : '') + '</p>';
    } else {
      top = '<div class="ag-empty"><b>لا توجد نتائج بعد</b>' +
        '<p>تقيس الاختبارات ما لا يقيسه التمرين وحده: التحمّل الهوائي، والسرعة، والقدرة، والمرونة. ستظهر نتيجتك الأولى هنا بتاريخها، وتُقارَن بها النتائج التالية.</p></div>';
    }
    var body;
    if (FAIL) {
      body = '<div class="ag-empty"><b>كتالوج الاختبارات غير متاح</b><p>الملف لا يُحمَّل الآن. أعد فتح الشاشة.</p></div>';
    } else if (TESTS === null) {
      body = '<div class="ag-empty"><b>جارٍ تحميل الاختبارات</b><p>لحظة واحدة…</p></div>';
    } else {
      var cats = (CATS || []).filter(function (c) { return c[0] === 'all' || TESTS.some(function (x) { return x.cat === c[0]; }); });
      var list = TESTS.filter(function (x) { return cat === 'all' || x.cat === cat; });
      body = '<div class="ag-ranges ag-catscroll">' + cats.map(function (c) {
          return '<button type="button" class="ag-range' + (c[0] === cat ? ' on' : '') + '" data-agcat="' + h(c[0]) + '">' + h(c[1]) + '</button>';
        }).join('') + '</div>' +
        '<div class="ag-lines">' + list.map(function (x) {
          var mine = res.filter(function (r) { return r.k === x.k; })[0];
          var open = (s.testOpen || t.testOpen) === x.k;
          var detail = open
            ? '<div class="ag-line"><span class="ag-line-t"><b>' +
                (mine ? 'نتيجتك: ' + ADAMV6_NUM(dg(mine.value)) + ' ' + h(fs(mine.unit || '')) : 'لم تُسجّل نتيجة بعد') + '</b>' +
                '<em>' + (mine && mine.date ? h(mine.date) : 'تُسجَّل النتيجة بتاريخها، وتُقارَن بها النتيجة التالية في الظروف نفسها.') + '</em></span></div>'
            : '';
          return '<button type="button" class="ag-line' + (open ? ' on' : '') + '" data-agtest="' + h(x.k) + '" aria-expanded="' + open + '">' +
            '<span class="ag-line-t"><b>' + h(fs(x.ar)) + '</b><em>' + h(fs(x.ar2 || '')) + '</em></span>' +
            '<span class="ag-line-v">' + (mine ? ADAMV6_NUM(dg(mine.value)) + ' <i>' + h(fs(mine.unit || '')) + '</i>' : CHEV) + '</span></button>' + detail;
        }).join('') + '</div>' +
        '<p class="ag-p">يقيس الاختبار عنصرًا واحدًا في المرة، وشرط المقارنة أن تؤديه في الظروف نفسها: المكان نفسه، ووقت اليوم نفسه، ويوم راحة قبله. والفرق بين نتيجتين في الظروف نفسها هو ما يبيّن تقدمك.</p>' +
        '<div class="ag-navspace" aria-hidden="true"></div>';
    }
    return head('اختبارات ومقاييس', 'نتائج الاختبارات') + top + body;
  }

  /* ---------------- 32 · InBody ---------------- */
  function visGrade(v) { var n = Number(v) || 0; if (!n) return ''; return n <= 9 ? 'طبيعي' : (n <= 14 ? 'مرتفع' : 'مرتفع جدًا'); }
  function inbodyView() {
    var s = S();
    var b = s.inbody || {};
    var w = Number(b.weight) || Number((s.ob || {}).weight) || 0;
    var ht = Number(b.height) || Number((s.ob || {}).height) || 0;
    var bmi = (w && ht) ? Math.round((w / Math.pow(ht / 100, 2)) * 10) / 10 : 0;
    var rows = [
      ['نسبة الدهون', b.fat, '%'],
      ['الكتلة العضلية', b.muscle, 'كجم'],
      ['المياه', b.water, 'لتر'],
      ['الدهون الحشوية', b.visceral ? dg(b.visceral) + ' من 20' : '', visGrade(b.visceral)],
      ['مؤشر كتلة الجسم', bmi || '', '']
    ].filter(function (r) { return r[1] !== undefined && r[1] !== null && r[1] !== ''; });
    if (!w) {
      return head('تركيب الجسم', 'InBody') +
        '<div class="ag-empty"><b>لا يوجد قياس بعد</b>' +
          '<p>يقيس InBody نسبة الدهون والكتلة العضلية والمياه وتوزيعها. يُؤخذ القياس الأول في النادي أو عند أخصائي التغذية، ثم يُحفظ هنا بتاريخه لترى الفرق.</p></div>' +
        '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="measure">احجز قياس</button></div>';
    }
    return head('تركيب الجسم', 'InBody') +
      '<div class="ag-big"><b>' + ADAMV6_NUM(dg(w)) + '<i>كجم</i></b><span>وزنك</span></div>' +
      (b.date ? '<p class="ag-delta">آخر قياس · ' + h(b.date) + '</p>' : '<p class="ag-delta">وزنك المسجّل</p>') +
      '<div class="ag-lines">' + rows.map(function (r) {
        return '<div class="ag-line"><span class="ag-line-t"><b>' + h(r[0]) + '</b></span>' +
          '<span class="ag-line-v">' + ADAMV6_NUM(dg(r[1])) + (r[2] ? ' <i>' + h(r[2]) + '</i>' : '') + '</span></div>';
      }).join('') + '</div>' +
      (b.fat === undefined || b.fat === null || b.fat === ''
        ? '<p class="ag-note">هذا وزنك وطولك المسجّلان، ومؤشر كتلة الجسم محسوب منهما. أما نسبة الدهون والكتلة العضلية فتحتاج قياس InBody.</p>' : '') +
      '<div class="ag-sec"><span>ما معنى الأرقام</span></div>' +
      '<p class="ag-p">تُقاس الكتلة العضلية والمياه معًا: عندما تزيد العضلة، تزيد المياه معها. والدهون الحشوية هي الدهون المحيطة بالأعضاء، ومستواها أهم من نسبة الدهون نفسها لصحة القلب.</p>' +
      '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="measure">احجز قياس جديد</button></div>';
  }

  function wire(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-aggo]'), function (b) {
      b.addEventListener('click', function () { var a = A(); if (a && a.go) a.go(b.dataset.aggo); });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-agcat]'), function (b) {
      b.addEventListener('click', function () {
        var a = A(); if (!a) return;
        a.state.tests = a.state.tests || {}; a.state.tests.cat = b.dataset.agcat;
        AG_REDRAW();
      });
    });
    Array.prototype.forEach.call(root.querySelectorAll('[data-agtest]'), function (b) {
      b.addEventListener('click', function () {
        var a = A(); if (!a) return;
        a.state.testOpen = b.dataset.agtest;
        AG_REDRAW();
      });
    });
  }
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.tests = { title: 'نتائج الاختبارات', cta: false, render: testsView, onMount: wire };
  window.ADAMV6_SCREENS.inbody = { title: 'InBody', cta: false, render: inbodyView, onMount: wire };
})();

/* ============================================================
   38 · سجل الجلسات  +  36 · الساعة وStrava
   السجل من state.log (نفس شكل جلسات adam-progress.js: تاريخ + تمرين
   + مجموعات + حجم شغل). الأجهزة من state.devices، ولو مش متوصّلة
   الشاشة بتقول كده وتشرح إيه اللي بيتزامن.
   ============================================================ */
(function () {
  'use strict';
  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };
  function dg(v) { return String(v == null ? '' : v); }
  /* فصيح: نصوص المكتبة بتتعرّض على الشاشة بلسان فصيح، من غير ما نلمس ملف المكتبة */
  var FASIH = [['ثواني', 'ثوانٍ'], ['دقايق', 'دقائق'], ['كمان', 'أيضًا'], ['عشان', 'لأجل'], ['ده ', 'ذلك '], ['دي ', 'هذه '], ['مش ', 'غير '],
    ['امبارح', 'أمس'], ['النهاردة', 'اليوم'], ['بتتسجل', 'تُسجَّل'], ['بيتسجل', 'يُسجَّل'], ['مبعبتلكش', 'لم تُرسل إليك']];
  function fs(t) { var x = String(t == null ? '' : t); FASIH.forEach(function (r) { x = x.split(r[0]).join(r[1]); }); return x; }
  function h(s) { return ADAMV6_ND(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function cnt(n, one, two, few, many) {
    if (!n) return 'لا يوجد';
    if (n === 1) return one; if (n === 2) return two;
    if (n >= 3 && n <= 10) return ADAMV6_NUM(dg(n)) + ' ' + few;
    return ADAMV6_NUM(dg(n)) + ' ' + many;
  }
  var CHEV = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>';
  function head(sub, title) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + h(sub) + '</small><h1>' + h(title) + '</h1></div>' +
      '<button type="button" class="v6-icbtn" data-aggo="' + AG_BACK() + '" aria-label="رجوع">' + ADAMV6_CHEVB + '</button></div>';
  }

  /* ---------------- 38 · سجل الجلسات ---------------- */
  function workNote() { return ADAMV6_WORKNOTE(); }
  /* حجم الجلسة من مجموعاتها نفسها (كجم × تكرار)، والقيمة المخزّنة fallback بس */
  function setVol(x) {
    var st = (x && x.sets) || [], t = 0;
    st.forEach(function (p) { if (p && typeof p === 'object') t += (Number(p.kg) || 0) * (Number(p.reps) || 0); });
    return t || Number(x && x.volume) || 0;
  }
  function logView() {
    var log = (S().log || []).slice().reverse();
    if (!log.length) {
      return head('كل ما أنجزته', 'سجل الجلسات') +
        '<div class="ag-empty"><b>السجل فارغ</b>' +
          '<p>كل جلسة تُنهيها تُسجَّل هنا بتاريخها والتمرين والمجموعات وحجم العمل. السجل لا يُحذف، لترى الفرق بعد شهر.</p></div>' +
        '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="muscle2">ابدأ تمرين</button></div>' +
        workNote() +
        '<div class="ag-navspace" aria-hidden="true"></div>';
    }
    var vol = log.reduce(function (a, x) { return a + setVol(x); }, 0);
    var rows = log.map(function (x) {
      var sets = (x.sets || []).length;
      return '<div class="ag-line">' +
        '<span class="ag-line-t"><b>' + h(x.name || 'جلسة') + '</b>' +
          '<em>' + h(x.date || '') + (sets ? ' · ' + cnt(sets, 'مجموعة واحدة', 'مجموعتين', 'مجموعات', 'مجموعة') : '') + '</em></span>' +
        '<span class="ag-line-v">' + ADAMV6_NUM(dg(setVol(x))) + ' <i>كجم</i></span></div>';
    }).join('');
    return head('كل ما أنجزته', 'سجل الجلسات') +
      '<div class="ag-big"><b>' + dg(log.length) + '</b><span>' + (log.length === 1 ? 'جلسة مسجّلة' : (log.length === 2 ? 'جلستين مسجّلين' : 'جلسات مسجّلة')) + '</span></div>' +
      '<div class="ag-kvs">' +
        '<div class="ag-kv"><span>حجم العمل الكلي</span><b>' + ADAMV6_NUM(dg(vol)) + '<i>كجم</i></b></div>' +
        '<div class="ag-kv"><span>آخر جلسة</span><b>' + h(log[0].date || '') + '</b></div>' +
      '</div>' +
      '<div class="ag-sec"><span>الجلسات</span><em>الأحدث الأول</em></div>' +
      '<div class="ag-lines">' + rows + '</div>' +
      workNote() +
      '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="muscle2">ابدأ تمرين جديد</button></div>' +
      '<div class="ag-navspace" aria-hidden="true"></div>';
  }

  /* ---------------- 36 · الساعة وStrava ---------------- */
  function devicesView() {
    var d = S().devices || {};
    var items = [
      { key: 'watch', ar: 'الساعة', en: 'Watch', what: 'تُزامَن نبضات القلب والسعرات وخطوات اليوم مع جلساتك.' },
      { key: 'strava', ar: 'Strava', en: 'Strava', what: 'يُسجَّل الجري والدراجة والمسافات تلقائيًا في تقدمك.' }
    ];
    var linked = items.filter(function (x) { return d[x.key] && d[x.key].connected; });
    var rows = items.map(function (x) {
      var st = d[x.key] || {};
      return '<div class="ag-line"><span class="ag-line-t"><b>' + x.ar + '</b>' +
        '<em>' + (st.connected ? ('متصل · ' + h(st.name || '') + (st.lastSync ? ' · آخر مزامنة ' + h(fs(st.lastSync)) : '')) : 'غير متصل') + '</em></span>' +
        '<span class="ag-line-v' + (st.connected ? ' on' : '') + '">' + (st.connected ? 'متصل' : 'اربط') + '</span></div>';
    }).join('');
    return head('الأجهزة والتطبيقات', 'الساعة وStrava') +
      (linked.length
        ? '<div class="ag-big"><b>' + dg(linked.length) + ' من ' + dg(items.length) + '</b><span>متصل</span></div>'
        : '<div class="ag-empty"><b>لا يوجد جهاز متصل</b>' +
          '<p>عند ربط ساعتك أو Strava، تُسجَّل نبضات القلب والسعرات والمسافات مع جلساتك تلقائيًا، دون كتابتها يدويًا.</p></div>') +
      '<div class="ag-lines">' + rows + '</div>' +
      '<div class="ag-sec"><span>ما الذي يُزامَن</span></div>' +
      '<p class="ag-p">يقيس النبض أثناء التمرين والسعرات وعدد الخطوات ومسافات الجري والدراجة. أما بيانات التمرين نفسها (الوزن والتكرارات) فتُسجَّل من التطبيق.</p>' +
      '<div class="ag-sec"><span>الإعدادات</span></div>' +
      '<div class="ag-lines">' +
        '<div class="ag-line"><span class="ag-line-t"><b>المزامنة التلقائية بعد كل جلسة</b>' +
          '<em>' + (linked.length ? 'ترفع الساعة الجلسة من تلقاء نفسها دون فتح التطبيق.' : 'تعمل بعد ربط جهاز واحد على الأقل.') + '</em></span>' +
          '<span class="ag-line-v' + (linked.length ? ' on' : '') + '">' + (linked.length ? 'مفعّلة' : 'متوقفة') + '</span></div>' +
        '<div class="ag-line"><span class="ag-line-t"><b>تنبيه عند انقطاع الجهاز</b>' +
          '<em>' + (linked.length ? 'ننبّهك قبل التمرين إذا توقفت المزامنة.' : 'يُفعَّل تلقائيًا عند ربط جهاز.') + '</em></span>' +
          '<span class="ag-line-v' + (linked.length ? ' on' : '') + '">' + (linked.length ? 'مفعّل' : 'غير مفعّل') + '</span></div>' +
        '<div class="ag-line"><span class="ag-line-t"><b>الجهاز الأساسي</b>' +
          '<em>يُؤخذ منه نبض القلب عندما يكون الجهازان متصلين.</em></span>' +
          '<span class="ag-line-v">' + h((d.watch && d.watch.connected ? (d.watch.name || 'الساعة') : (d.strava && d.strava.connected ? 'Strava' : 'لم يُحدَّد بعد'))) + '</span></div>' +
      '</div>' +
      '<div class="ag-navspace" aria-hidden="true"></div>';
  }

  function wire(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-aggo]'), function (b) {
      b.addEventListener('click', function () { var a = A(); if (a && a.go) a.go(b.dataset.aggo); });
    });
  }
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.log = { title: 'سجل الجلسات', cta: false, render: logView, onMount: wire };
  window.ADAMV6_SCREENS.devices = { title: 'الساعة وStrava', cta: false, render: devicesView, onMount: wire };
})();

/* ============================================================
   35 · الصور والمقارنة  +  34 · موعد القياس
   الصور من state.photos [{date, url, weight}]، والموعد من
   state.measure {next:{date,time,place,who,days}, history:[]}.
   مفيش صور ولا مواعيد = حالة فاضية مصممة بتشرح الفكرة.
   ============================================================ */
(function () {
  'use strict';
  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };
  function dg(v) { return String(v == null ? '' : v); }
  /* فصيح: نصوص المكتبة بتتعرّض على الشاشة بلسان فصيح، من غير ما نلمس ملف المكتبة */
  var FASIH = [['ثواني', 'ثوانٍ'], ['دقايق', 'دقائق'], ['كمان', 'أيضًا'], ['عشان', 'لأجل'], ['ده ', 'ذلك '], ['دي ', 'هذه '], ['مش ', 'غير ']];
  function fs(t) { var x = String(t == null ? '' : t); FASIH.forEach(function (r) { x = x.split(r[0]).join(r[1]); }); return x; }
  function h(s) { return ADAMV6_ND(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  var CHEV = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>';
  /* عدّ عربي: 1 واحد · 2 مثنى · 3-10 جمع · 11+ مفرد */
  function cnt(n, one, two, many, single, acc) {
    n = Number(n) || 0;
    var r = n % 100;
    if (n === 1) return one; if (n === 2) return two;
    if (r >= 3 && r <= 10) return ADAMV6_NUM(dg(n)) + ' ' + many;
    if (acc && r >= 11 && r <= 99) return ADAMV6_NUM(dg(n)) + ' ' + acc;
    return ADAMV6_NUM(dg(n)) + ' ' + single;
  }
  function head(sub, title) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + h(sub) + '</small><h1>' + h(title) + '</h1></div>' +
      '<button type="button" class="v6-icbtn" data-aggo="' + AG_BACK() + '" aria-label="رجوع">' + ADAMV6_CHEVB + '</button></div>';
  }

  /* ---------------- 35 · الصور والمقارنة ---------------- */
  function photosView() {
    var ph = (S().photos || []).slice().reverse();
    if (!ph.length) {
      return head('الفرق بالعين', 'الصور والمقارنة') +
        '<div class="ag-empty"><b>لا توجد صور بعد</b>' +
          '<p>أضف 6 صور لمقارنة التغير. صورة كل شهر بالوضع والإضاءة نفسيهما تُظهر الفرق الذي لا يذكره الميزان، وتُعرض الصور جنبًا إلى جنب بالتاريخ والوزن.</p></div>' +
        '<div class="ag-sec"><span>كيف تلتقط الصورة</span></div>' +
        '<div class="ag-lines">' +
          '<div class="ag-line"><span class="ag-line-t"><b>المكان والإضاءة نفسيهما</b><em>حتى لا يكون الفرق فرق إضاءة.</em></span></div>' +
          '<div class="ag-line"><span class="ag-line-t"><b>نفس الوضع والمسافة</b><em>من الأمام، ثم من الجانب، في كل مرة.</em></span></div>' +
          '<div class="ag-line"><span class="ag-line-t"><b>في الصباح قبل الأكل</b><em>ليكون الوزن في الصورة مطابقًا لوزنك المسجّل.</em></span></div>' +
        '</div>' +
        '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="profile">ارفع صورة</button></div>' +
        '<div class="ag-navspace" aria-hidden="true"></div>';
    }
    var last = ph[0], first = ph[ph.length - 1];
    var diff = (Number(first.weight) && Number(last.weight)) ? (Number(last.weight) - Number(first.weight)) : 0;
    var rows = ph.map(function (x) {
      return '<div class="ag-line"><span class="ag-line-t"><b>' + h(x.date || '') + '</b>' +
        (x.weight ? '<em>' + ADAMV6_NUM(dg(x.weight)) + ' كجم</em>' : '') + '</span>' +
        '<span class="ag-line-v">' + (x.url ? '<img class="ag-thumb" src="' + h(x.url) + '" alt="">' : '') + '</span></div>';
    }).join('');
    var compare = (ph.length > 1)
      ? '<div class="ag-sec"><span>قبل وبعد</span><em><span style="unicode-bidi:isolate">' + h(first.date || '') + ' ← ' + h(last.date || '') + '</span></em></div>' +
        '<div class="ag-ba">' +
          '<figure><img src="' + h(first.url || '') + '" alt=""><figcaption>قبل</figcaption></figure>' +
          '<figure><img src="' + h(last.url || '') + '" alt=""><figcaption>بعد</figcaption></figure>' +
        '</div>'
      : '';
    return head('الفرق بالعين', 'الصور والمقارنة') +
      '<figure class="ag-hero"><img src="' + h(last.url || '') + '" alt=""><figcaption>' + h(last.date || '') + '</figcaption></figure>' +
      (diff ? '<p class="ag-delta">' + (diff < 0 ? 'انخفض ' : 'زاد ') + ADAMV6_NUM(dg(Math.abs(Math.round(diff * 10) / 10))) + ' كجم منذ أول صورة</p>' : '') +
      compare +
      '<div class="ag-sec"><span>كل الصور</span><em>' + cnt(ph.length, 'صورة واحدة', 'صورتان', 'صور', 'صورة') + '</em></div>' +
      '<div class="ag-lines">' + rows + '</div>' +
      '<div class="ag-navspace" aria-hidden="true"></div>';
  }

  /* ---------------- 34 · موعد القياس ---------------- */
  function measureView() {
    var m = S().measure || {};
    var nx = m.next;
    if (!nx) {
      return head('القياسات', 'موعد القياس') +
        '<div class="ag-empty"><b>لا يوجد موعد محدد</b>' +
          '<p>قياس الوزن ومحيط الصدر والوسط والذراع كل أربعة أسابيع يوضح إن كان ما تفعله يسير على الطريق الصحيح أم يحتاج تعديلًا. احجز موعدك مع أخصائي التغذية أو مدربك.</p></div>' +
        ADAMV6_DOORS('المتابعة', [['checkins', 'المتابعات', 'سجل المتابعات مع مدربك.']]) +
        '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="team">احجز موعد</button></div>' +
        measureNote() +
        '<div class="ag-navspace" aria-hidden="true"></div>';
    }
    var days = Number(nx.days);
    var rows = [
      ['التاريخ', nx.date], ['الوقت', nx.time], ['المكان', nx.place], ['مع من', nx.who]
    ].filter(function (r) { return r[1]; }).map(function (r) {
      return '<div class="ag-line"><span class="ag-line-t"><b>' + h(r[0]) + '</b></span>' +
        '<span class="ag-line-v">' + h(r[1]) + '</span></div>';
    }).join('');
    var hist = (m.history || []).map(function (x) {
      return '<div class="ag-line"><span class="ag-line-t"><b>' + h(x.date || '') + '</b>' +
        '<em>' + h(x.note || '') + '</em></span></div>';
    }).join('');
    return head('القياسات', 'موعد القياس') +
      '<div class="ag-big"><b>' + (days === 0 ? 'اليوم' : (days === 1 ? 'غدًا' : 'بعد ' + dg(days) + ' أيام')) + '</b>' +
        '<span>موعد القياس</span></div>' +
      '<div class="ag-lines">' + rows + '</div>' +
      (hist ? '<div class="ag-sec"><span>قياسات سابقة</span></div><div class="ag-lines">' + hist + '</div>' : '') +
      measureNote() +
      ADAMV6_DOORS('المتابعة', [['checkins', 'المتابعات', 'سجل المتابعات مع مدربك.']]) +
      '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="team">تعديل الموعد</button></div>' +
      '<div class="ag-navspace" aria-hidden="true"></div>';
  }

  function measureNote() {
    return '<div class="ag-sec"><span>ما الذي يُقاس</span></div>' +
      '<div class="ag-lines">' +
        '<div class="ag-line"><span class="ag-line-t"><b>الوزن ونسبة الدهون</b><em>على الميزان أو جهاز InBody.</em></span></div>' +
        '<div class="ag-line"><span class="ag-line-t"><b>محيط الوسط والصدر والذراع</b><em>بشريط قياس، والفرق بينهما أهم من الرقم نفسه.</em></span></div>' +
        '<div class="ag-line"><span class="ag-line-t"><b>صور بالوضع نفسه</b><em>المكان والإضاءة نفسيهما لتكون المقارنة واضحة.</em></span></div>' +
      '</div>' +
      '<p class="ag-p">احضر قبل القياس بساعتين دون تمرين أو وجبة كبيرة، مع كمية مياه معتادة، ليكون الرقم قابلًا للمقارنة بالقياس التالي.</p>';
  }

  function wire(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-aggo]'), function (b) {
      b.addEventListener('click', function () { var a = A(); if (a && a.go) a.go(b.dataset.aggo); });
    });
  }
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.photos = { title: 'الصور والمقارنة', cta: false, render: photosView, onMount: wire };
  window.ADAMV6_SCREENS.measure = { title: 'موعد القياس', cta: false, render: measureView, onMount: wire };
})();

/* ============================================================
   20 · ابنِ تمرينك  +  27 · الأدوات
   المصدر الحقيقي: library/exercises-unified.js (1357 تمرين، لكل تمرين
   عضلات أساسية pm، وأدوات eq، ومستوى level، وصورة imgPath).
   مفيش أي تمرين مخترع: كل صف جاي من المكتبة، ولو المكتبة ماجاتش
   الشاشة بتقول كده بصراحة.
   ============================================================ */
(function () {
  'use strict';
  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };
  function dg(v) { return String(v == null ? '' : v); }
  function h(s) { return ADAMV6_ND(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function cnt(n, one, two, many, single, acc) {
    n = Number(n) || 0;
    if (n === 1) return one; if (n === 2) return two;
    if (n >= 3 && n <= 10) return ADAMV6_NUM(dg(n)) + ' ' + many;
    if (acc && n >= 11 && n <= 99) return ADAMV6_NUM(dg(n)) + ' ' + acc;
    return ADAMV6_NUM(dg(n)) + ' ' + single;
  }
  var CHEV = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>';
  function head(sub, title) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + h(sub) + '</small><h1>' + h(title) + '</h1></div>' +
      '<button type="button" class="v6-icbtn" data-aggo="' + AG_BACK() + '" aria-label="رجوع">' + ADAMV6_CHEVB + '</button></div>';
  }
  var PM_AR = {
    'chest': 'صدر', 'lats': 'ظهر عريض', 'shoulders': 'كتف', 'biceps': 'ذراع أمامي', 'triceps': 'ذراع خلفي',
    'quadriceps': 'فخذ أمامي', 'hamstrings': 'فخذ خلفي', 'glutes': 'أرداف', 'calves': 'بطة ساق',
    'abdominals': 'بطن', 'lower back': 'أسفل الظهر', 'middle back': 'وسط الظهر', 'traps': 'ترابيس',
    'forearms': 'ساعد', 'abductors': 'عضلات جانبية', 'adductors': 'عضلات داخلية', 'neck': 'رقبة'
  };
  var EQ_AR = {
    'body only': 'بدون أدوات', 'other': 'أدوات أخرى', 'dumbbell': 'دمبل', 'barbell': 'بار', 'cable': 'كابل',
    'machine': 'جهاز', 'kettlebells': 'كيتل بل', 'bands': 'أربطة مقاومة', 'cones': 'أقماع',
    'smith machine': 'سميث', 'pullup bar': 'بار عقلة', 'pull-up bar': 'بار عقلة', 'wall': 'حائط', 'bench': 'بنش',
    'exercise ball': 'كرة سويسرية', 'mini band': 'أربطة صغيرة', 'e-z curl bar': 'بار متعرج',
    'foam roll': 'أسطوانة فوم', 'medicine ball': 'كرة طبية', 'ladder': 'سلم رشاقة', 'box': 'صندوق',
    'sled': 'مزلقة', 'plate': 'قرص وزن', 'hurdles': 'حواجز', 'landmine': 'لاندماين', 'suspension': 'أحزمة تعليق',
    'bike': 'دراجة', 'jump rope': 'حبل قفز', 'rower': 'جهاز تجديف', 'sandbag': 'كيس رمل', 'step': 'درجة',
    'battle rope': 'حبل قتال', 'skierg': 'سكي إرج', 'ski erg': 'سكي إرج', 'wall ball': 'كرة حائط',
    'discs': 'أقراص', 'bosu': 'بوسو', 'weight vest': 'سترة أوزان', 'parachute': 'مظلة مقاومة',
    'assault bike': 'دراجة آسولت', 'treadmill': 'سير كهربائي', 'rings': 'حلقات', 'balance board': 'لوح توازن'
  };
  var LV = { 1: 'مبتدئ', 2: 'متوسط', 3: 'متقدم' };
  function eqAr(k) { return EQ_AR[k] || 'أدوات أخرى'; }

  /* صورة الأداة من نفس أصول التطبيق: assets/v6/eq/<slug>.jpg
     (36 صورة موجودة؛ خمس أدوات في الكاتالوج بلا صورة خاصة فبتاخد أقرب صورة) */
  var EQ_SLUG = {
    'body only': 'body-only', 'other': 'other', 'dumbbell': 'dumbbell', 'barbell': 'barbell',
    'cable': 'cable', 'machine': 'machine', 'kettlebells': 'kettlebells', 'bands': 'bands',
    'cones': 'cones', 'smith machine': 'smith-machine', 'pullup bar': 'pullup-bar', 'pull-up bar': 'pullup-bar',
    'wall': 'wall', 'bench': 'bench', 'exercise ball': 'exercise-ball', 'mini band': 'mini-band',
    'sled': 'sled', 'medicine ball': 'medicine-ball', 'wall ball': 'medicine-ball', 'box': 'box',
    'plate': 'plate', 'discs': 'plate', 'ladder': 'ladder', 'hurdles': 'hurdles', 'landmine': 'landmine',
    'suspension': 'suspension', 'rings': 'suspension', 'bike': 'bike', 'assault bike': 'bike',
    'jump rope': 'jump-rope', 'rower': 'rower', 'e-z curl bar': 'e-z-curl-bar', 'sandbag': 'sandbag',
    'step': 'step', 'battle rope': 'battle-rope', 'skierg': 'skierg', 'ski erg': 'skierg',
    'foam roll': 'foam-roll', 'bosu': 'bosu', 'weight vest': 'weight-vest', 'parachute': 'other',
    'treadmill': 'treadmill', 'balance board': 'balance-board'
  };
  /* قيمتان في الكاتالوج لنفس الأداة فعليًا */
  var EQ_SAME = { 'pull-up bar': 'pullup bar', 'ski erg': 'skierg' };
  function eqImg(k) { return 'assets/v6/eq/' + (EQ_SLUG[k] || 'other') + '.jpg'; }
  /* صور العضلات من assets/v6/mu/ (m- أو f- حسب الجنس) */
  var MU_SLUG = { 'abductors': 'adductors' };   /* مفيش صورة للعضلات الجانبية في الأصول */
  function muImg(k) {
    var sex = (S().sex === 'f') ? 'f-' : 'm-';
    var s = MU_SLUG[k] || String(k || '').replace(/ /g, '');
    return 'assets/v6/mu/' + sex + s + '.jpg';
  }
  /* تصحيح إملائي لأسماء المكتبة وقت العرض (مفيش تعديل على ملفات المكتبة) */
  function arFix(s) { return String(s == null ? '' : s).replace(/الراس/g, 'الرأس'); }
  /* صور SVG فيها خلفية بيضا محروقة → صورة الأداة بدلها */
  function exImg(x) {
    /* أولوية 1: resolver مركزي من صاحب التركيب (WebP حقيقي من media-adam).
       ADAM_EX_IMG بيرجّع {src, ok, svg, crop} — بناخد src بس لأنه string.
       لو ok:false (مسار ميت أو مش موجود) بننزل لصورة الأداة على طول،
       ومابنرجعش imgPath لأنه هو نفسه المسار الميت. */
    if (typeof window.ADAM_EX_IMG === 'function') {
      try {
        var r = window.ADAM_EX_IMG(x);
        if (r && r.ok && r.src) return r.src;
        if (r) return eqImg(x && x.eq);
      } catch (e) {}
    }
    var p = x && x.imgPath;
    return (p && !/\.svg$/i.test(p)) ? p : eqImg(x && x.eq);
  }
  function plWord(n, one, two, many, single, acc) {
    n = Number(n) || 0;
    var r = n % 100;
    if (n === 1) return one; if (n === 2) return two;
    if (r >= 3 && r <= 10) return many;
    if (acc && r >= 11 && r <= 99) return acc;
    return single;
  }
  function pmAr(k) { return PM_AR[k] || k; }

  var EX = null, FAIL = false;
  function redraw() { AG_REDRAW(); }
  window.__AGEX = 'pending';
  /* لو التطبيق حمّل المكتبة مقدمًا (أسرع وأخف)، نستخدمها بدل التحميل التاني */
  if (window.ADAM_EXERCISES && window.ADAM_EXERCISES.length) {
    EX = window.ADAM_EXERCISES; window.__AGEX = 'pre:' + EX.length;
  } else import('./library/exercises-unified.js')
    .then(function (m) { EX = m.UNIFIED_EXERCISES || []; window.__AGEX = 'ok:' + EX.length; redraw(); })
    .catch(function (e) { FAIL = true; window.__AGEX = 'err:' + (e && e.message); redraw(); });

  function libState() {
    if (FAIL) return '<div class="ag-empty"><b>مكتبة التمارين غير متاحة</b><p>تعذّر تحميل ملف المكتبة الآن. أعد فتح الشاشة.</p></div>';
    if (EX === null) return '<div class="ag-empty"><b>جارٍ تحميل المكتبة</b><p>لحظة واحدة…</p></div>';
    return '';
  }

  /* ---------------- 20 · ابنِ تمرينك ---------------- */
  function builderView() {
    var st = S();
    var b = st.builder || {};
    var muscles = b.muscles || [];
    var picks = b.picks || [];
    var chips = Object.keys(PM_AR).map(function (k) {
      return '<button type="button" class="ag-range' + (muscles.indexOf(k) >= 0 ? ' on' : '') + '" data-agmu="' + h(k) + '">' +
        '<img src="' + h(muImg(k)) + '" alt="" loading="lazy">' + h(PM_AR[k]) + '</button>';
    }).join('');
    var body;
    if (FAIL || EX === null) {
      body = libState();
    } else if (!muscles.length) {
      body = '<div class="ag-empty"><b>اختر عضلة للبدء</b>' +
          '<p>اختر عضلة أو أكثر، وسنعرض التمارين التي تستهدفها من المكتبة، ثم اختر ما تريد أداءه اليوم.</p></div>';
    } else {
      var list = EX.filter(function (x) {
        return (x.pm || []).some(function (p) { return muscles.indexOf(p) >= 0; });
      });
      var more = Number(b.more) || 30;
      var shown = list.slice(0, more);
      body = '<div class="ag-sec"><span>التمارين</span><em>' + dg(list.length) + ' ' + plWord(list.length, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرين', 'تمرينًا') + '</em></div>' +
        '<div class="ag-lines">' + shown.map(function (x) {
          var on = picks.indexOf(x.id) >= 0;
          return '<button type="button" class="ag-line ag-line-th' + (on ? ' on' : '') + '" data-agpick="' + h(x.id) + '">' +
            '<img class="ag-thumb" src="' + h(exImg(x)) + '" alt="" loading="lazy">' +
            '<span class="ag-line-t"><b>' + h(arFix(x.ar)) + '</b>' +
              '<em>' + h(eqAr(x.eq)) + ' · ' + h(LV[x.level] || '') + ' · ' + h(pmAr((x.pm || [])[0] || '')) + '</em></span>' +
            '<span class="ag-line-v">' + (on ? '✓' : '+') + '</span></button>';
        }).join('') + '</div>' +
        (list.length > shown.length
          ? '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-agmore="builder">اعرض المزيد (' + dg(list.length - shown.length) + ')</button></div>'
          : '');
    }
    var pickNames = picks.map(function (id) {
      var x = (EX || []).filter(function (e) { return e.id === id; })[0];
      return x ? x.ar : '';
    }).filter(Boolean);
    var pickBlock = picks.length
      ? '<div class="ag-sec"><span>تمارينك</span><em>' + dg(picks.length) + ' ' + plWord(picks.length, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرين', 'تمرينًا') + '</em></div>' +
        '<p class="ag-lead">' + h(pickNames.slice(0, 4).join(' · ')) + (pickNames.length > 4 ? ' · و' + dg(pickNames.length - 4) + ' غيرها' : '') + '</p>' +
        '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-agstart="1">ابدأ التمرين</button></div>'
      : '';
    return head('اختر بنفسك', 'ابنِ تمرينك') +
      '<div class="ag-ranges ag-wrap">' + chips + '</div>' +
      (muscles.length ? '<p class="ag-lead">' + h(muscles.map(pmAr).join(' · ')) + '</p>' : '') +
      pickBlock +
      body +
      '<div class="ag-navspace" aria-hidden="true"></div>';
  }

  /* ---------------- 27 · الأدوات ---------------- */
  function toolsView() {
    var st = S();
    var eq = (st.tools && st.tools.eq) || 'body only';
    var body;
    if (FAIL || EX === null) {
      body = libState();
    } else {
      var counts = {};
      EX.forEach(function (x) {
        var k = EQ_SAME[x.eq] || x.eq;
        if (k) counts[k] = (counts[k] || 0) + 1;
      });
      var keys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
      var all = !!(st.tools && st.tools.all);
      var show = all ? keys : keys.slice(0, 8);
      if (show.indexOf(eq) < 0) show = [eq].concat(show);
      var chips = show.map(function (k) {
        return '<button type="button" class="ag-range' + (k === eq ? ' on' : '') + '" data-ageq="' + h(k) + '" aria-pressed="' + (k === eq) + '">' +
          '<img src="' + h(eqImg(k)) + '" alt="" loading="lazy">' + h(eqAr(k)) + '</button>';
      }).join('');
      var list = EX.filter(function (x) { return (EQ_SAME[x.eq] || x.eq) === eq; });
      var n = list.length;
      var more = Number(st.tools && st.tools.more) || 30;
      var shown = list.slice(0, more);
      body = '<div class="ag-ranges ag-wrap">' + chips + '</div>' +
        '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-agall="1">' +
          (all ? 'أقل' : 'كل الأدوات (' + dg(keys.length) + ')') + '</button></div>' +
        '<div class="ag-big"><b>' + dg(n) + '</b><span>' + h(plWord(n, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرين', 'تمرينًا')) + '</span></div>' +
        '<div class="ag-sec"><span>تمارين الأداة</span><em>' + h(eqAr(eq)) + '</em></div>' +
        '<div class="ag-lines">' + shown.map(function (x) {
          return '<button type="button" class="ag-line ag-line-th" data-agpick="' + h(x.id) + '">' +
            '<img class="ag-thumb" src="' + h(exImg(x)) + '" alt="" loading="lazy">' +
            '<span class="ag-line-t"><b>' + h(arFix(x.ar)) + '</b>' +
              '<em>' + h(pmAr((x.pm || [])[0] || '')) + ' · ' + h(LV[x.level] || '') + '</em></span>' +
            '<span class="ag-line-v">' + CHEV + '</span></button>';
        }).join('') + '</div>' +
        (n > shown.length
          ? '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-agmore="tools">اعرض المزيد (' + dg(n - shown.length) + ')</button></div>'
          : '');
    }
    return head('الأدوات', 'الأدوات') + body + '<div class="ag-navspace" aria-hidden="true"></div>';
  }

  function startSession(ids) {
    var a = A(); if (!a || !EX) return;
    var picks = (ids && ids.length ? ids : []).map(function (id) {
      return EX.filter(function (x) { return x.id === id; })[0];
    }).filter(Boolean);
    if (!picks.length) return;
    var ex = picks[0];
    a.state.session = {
      name: ex.ar, libId: ex.id, muscle: pmAr((ex.pm || [])[0] || ''),
      idx: 1, total: picks.length, cur: 0, weight: 20, reps: 10, rest: 90, restOpts: [60, 90, 120],
      sets: [{ kg: 20, reps: 10 }, { kg: 20, reps: 10 }, { kg: 20, reps: 10 }],
      demo: [{ img: ex.imgPath, ar: ex.ar }]
    };
    a.state.builder = { muscles: (a.state.builder || {}).muscles || [], picks: ids || [] };
    if (a.go) a.go('session');
  }

  function wire(root) {
    var q = function (sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
    q('[data-aggo]').forEach(function (b) { b.addEventListener('click', function () { var a = A(); if (a && a.go) a.go(b.dataset.aggo); }); });
    q('[data-agmu]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = A(); if (!a) return;
        var cur = (a.state.builder || {}).muscles || [];
        var k = b.dataset.agmu;
        var i = cur.indexOf(k);
        if (i >= 0) cur.splice(i, 1); else cur.push(k);
        a.state.builder = { muscles: cur, picks: ((a.state.builder || {}).picks || []) };
        AG_REDRAW();
      });
    });
    q('[data-ageq]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = A(); if (!a) return;
        a.state.tools = { eq: b.dataset.ageq, more: 30 };
        AG_REDRAW();
      });
    });
    q('[data-agall]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = A(); if (!a) return;
        var t0 = a.state.tools || {};
        a.state.tools = { eq: t0.eq, more: t0.more, all: !t0.all };
        AG_REDRAW();
      });
    });
    q('[data-agmore]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = A(); if (!a) return;
        var k = b.dataset.agmore;
        if (k === 'tools') {
          var t0 = a.state.tools || {};
          a.state.tools = { eq: t0.eq, more: (Number(t0.more) || 30) + 30 };
        } else {
          var bd = a.state.builder || {};
          a.state.builder = { muscles: bd.muscles || [], picks: bd.picks || [], more: (Number(bd.more) || 30) + 30 };
        }
        AG_REDRAW();
      });
    });
    q('[data-agpick]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = A(); if (!a) return;
        var id = b.dataset.agpick;
        if (a.state.screen === 'equipment') { startSession([id]); return; }
        var picks = ((a.state.builder || {}).picks || []).slice();
        var i = picks.indexOf(id);
        if (i >= 0) picks.splice(i, 1); else picks.push(id);
        a.state.builder = { muscles: ((a.state.builder || {}).muscles || []), picks: picks };
        AG_REDRAW();
      });
    });
    q('[data-agstart]').forEach(function (b) {
      b.addEventListener('click', function () { startSession(((A().state.builder || {}).picks || []).slice()); });
    });
  }
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.makeworkout = { title: 'ابنِ تمرينك', cta: false, render: builderView, onMount: wire };
  window.ADAMV6_SCREENS.equipment = { title: 'الأدوات', cta: false, render: toolsView, onMount: wire };
})();

/* ============================================================
   30 · استلام برنامج المدرب  +  33 · المتابعات
   البرنامج من state.coachProgram {coach:{name,photo}, name, weeks,
   perWeek, start, days:[{day,focus,items:[{ar,sets,reps}]}], note}.
   المتابعات من state.checkins {next:{date,days,type}, items:[{date,
   weight,status,note}]}. مفيش برنامج ولا متابعة = حالة فاضية بتشرح
   الخطوة الجاية، وصورة المدرب دايرة صغيرة بالحرف لو مفيش صورة.
   ============================================================ */
(function () {
  'use strict';
  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };
  function dg(v) { return String(v == null ? '' : v); }
  function h(s) { return ADAMV6_ND(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function cnt(n, one, two, many, single, acc) {
    n = Number(n) || 0;
    if (n === 1) return one; if (n === 2) return two;
    if (n >= 3 && n <= 10) return ADAMV6_NUM(dg(n)) + ' ' + many;
    if (acc && n >= 11 && n <= 99) return ADAMV6_NUM(dg(n)) + ' ' + acc;
    return ADAMV6_NUM(dg(n)) + ' ' + single;
  }
  var CHEV = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>';
  function head(sub, title) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + h(sub) + '</small><h1>' + h(title) + '</h1></div>' +
      '<button type="button" class="v6-icbtn" data-aggo="' + AG_BACK() + '" aria-label="رجوع">' + ADAMV6_CHEVB + '</button></div>';
  }
  /* دايرة الاسم: صورة لو موجودة، وحرف أول الاسم لو لأ */
  function avatar(p, name, cls) {
    var n = String(name || '؟').trim();
    if (p) return '<img class="ag-av ' + (cls || '') + '" src="' + h(p) + '" alt="">';
    return '<span class="ag-av ag-av-l ' + (cls || '') + '">' + h(n.charAt(0)) + '</span>';
  }

  /* ---------------- 30 · استلام برنامج المدرب ---------------- */
  function coachProgramView() {
    var st = S();
    var p = st.coachProgram;
    if (!p) {
      return head('من مدربك', 'برنامج المدرب') +
        '<div class="ag-empty"><b>لم يصل برنامج بعد</b>' +
          '<p>عندما يرسل مدربك برنامجك، تجده هنا كاملًا: الأيام، والتمارين، والمجموعات والتكرارات. ويمكنك بدء أي يوم بضغطة واحدة.</p></div>' +
        '<div class="ag-sec"><span>ماذا يصل مع البرنامج</span></div>' +
        '<div class="ag-lines">' +
          '<div class="ag-line"><span class="ag-line-t"><b>الأيام وتركيز كل يوم</b><em>أي عضلات في كل جلسة، وعدد الجلسات أسبوعيًا.</em></span></div>' +
          '<div class="ag-line"><span class="ag-line-t"><b>التمارين بالمجموعات والتكرارات</b><em>كما كتبها مدربك، دون تعديل.</em></span></div>' +
          '<div class="ag-line"><span class="ag-line-t"><b>ملاحظات المدرب</b><em>ما يجب الانتباه إليه في هذا الأسبوع.</em></span></div>' +
        '</div>' +
        '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="team">تواصل مع مدربك</button></div>' +
        '<div class="ag-navspace" aria-hidden="true"></div>';
    }
    var coach = p.coach || {};
    var days = p.days || [];
    var rows = days.map(function (d, i) {
      var n = (d.items || []).length;
      return '<button type="button" class="ag-line" data-agday="' + i + '">' +
        '<span class="ag-line-t"><b>' + h(d.day || '') + '</b>' +
          '<em>' + h(d.focus || '') + (n ? ' · ' + cnt(n, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمرين', 'تمرينًا') : '') + '</em></span>' +
        '<span class="ag-line-v">' + CHEV + '</span></button>';
    }).join('');
    return head('من مدربك', 'برنامج المدرب') +
      '<div class="ag-coach">' + avatar(coach.photo, coach.name, 'ag-av-lg') +
        '<div><b>' + h(coach.name || 'مدربك') + '</b><em>' + 'مدربي الرئيسي · ' + h(p.name || 'برنامجك') + (p.start ? ' · بدأ ' + h(p.start) : '') + '</em></div>' +
      '</div>' +
      '<div class="ag-big"><b>' + dg(p.perWeek || days.length) + '</b><span>أيام في الأسبوع</span></div>' +
      (p.weeks ? '<p class="ag-delta">مدة البرنامج ' + cnt(p.weeks, 'أسبوع واحد', 'أسبوعان', 'أسابيع', 'أسبوع') + '</p>' : '') +
      '<div class="ag-sec"><span>أيام البرنامج</span><em>' + cnt(days.length, 'يوم واحد', 'يومان', 'أيام', 'يوم') + '</em></div>' +
      '<div class="ag-lines">' + rows + '</div>' +
      (p.note ? '<p class="ag-p">' + h(p.note) + '</p>' : '') +
      '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-agstartday="0">ابدأ أول يوم</button></div>' +
      '<div class="ag-navspace" aria-hidden="true"></div>';
  }

  /* ---------------- 33 · المتابعات ---------------- */
  function checkinsView() {
    var st = S();
    var c = st.checkins;
    if (!c || !(c.items || []).length) {
      return head('مع مدربك', 'المتابعات') +
        '<div class="ag-empty"><b>لا توجد متابعات بعد</b>' +
          '<p>المتابعة كل أسبوعين أو أربعة: الوزن والقياسات والصورة، مع ملاحظة منك. مدربك يقرأها ويعدّل البرنامج على أساسها.</p></div>' +
        '<div class="ag-sec"><span>ماذا تُسجَّل في كل متابعة</span></div>' +
        '<div class="ag-lines">' +
          '<div class="ag-line"><span class="ag-line-t"><b>الوزن والقياسات</b><em>الأرقام التي يقيسها مدربك أو تقيسها بنفسك.</em></span></div>' +
          '<div class="ag-line"><span class="ag-line-t"><b>صورة بالوضع نفسه</b><em>لتكون المقارنة عادلة.</em></span></div>' +
          '<div class="ag-line"><span class="ag-line-t"><b>ملاحظتك</b><em>النوم والالتزام وأي ألم، بكلماتك.</em></span></div>' +
        '</div>' +
        ADAMV6_DOORS('القياسات', [['measure', 'موعد القياس', 'احجز قياسك القادم مع أخصائي.']]) +
        '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="team">سجّل متابعة</button></div>' +
        '<div class="ag-navspace" aria-hidden="true"></div>';
    }
    var nx = c.next || {};
    var items = (c.items || []).slice().reverse();
    var rows = items.map(function (x) {
      return '<div class="ag-line"><span class="ag-line-t"><b>' + h(x.date || '') + '</b>' +
        '<em>' + h(x.note || x.status || '') + '</em></span>' +
        '<span class="ag-line-v">' + (x.weight ? ADAMV6_NUM(dg(x.weight)) + ' <i>كجم</i>' : '') + '</span></div>';
    }).join('');
    return head('مع مدربك', 'المتابعات') +
      (nx.days !== undefined
        ? '<div class="ag-big"><b>' + (Number(nx.days) === 0 ? 'اليوم' : (Number(nx.days) === 1 ? 'غدًا' : 'بعد ' + dg(nx.days) + ' أيام')) + '</b>' +
          '<span>المتابعة القادمة</span></div>' +
          (nx.date ? '<p class="ag-delta">' + h(nx.date) + (nx.type ? ' · ' + h(nx.type) : '') + '</p>' : '')
        : '') +
      '<div class="ag-sec"><span>المتابعات السابقة</span><em>' + cnt(items.length, 'متابعة واحدة', 'متابعتان', 'متابعات', 'متابعة') + '</em></div>' +
      '<div class="ag-lines">' + rows + '</div>' +
      ADAMV6_DOORS('القياسات', [['measure', 'موعد القياس', 'احجز قياسك القادم مع أخصائي.']]) +
      '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-aggo="team">سجّل متابعة جديدة</button></div>' +
      '<div class="ag-navspace" aria-hidden="true"></div>';
  }

  function startDay(i) {
    var a = A(); if (!a) return;
    var p = a.state.coachProgram || {};
    var d = (p.days || [])[i] || {};
    var first = (d.items || [])[0] || {};
    a.state.session = {
      name: first.ar || d.focus || 'تمرين اليوم', libId: first.id || null,
      muscle: d.focus || '', idx: 1, total: (d.items || []).length || 1, cur: 0,
      weight: Number(first.weight) || 20, reps: Number(first.reps) || 10, rest: 90, restOpts: [60, 90, 120],
      sets: [{ kg: Number(first.weight) || 20, reps: Number(first.reps) || 10 },
             { kg: Number(first.weight) || 20, reps: Number(first.reps) || 10 },
             { kg: Number(first.weight) || 20, reps: Number(first.reps) || 10 }],
      demo: first.img ? [{ img: first.img, ar: first.ar || '' }] : []
    };
    if (a.go) a.go('session');
  }

  function wire(root) {
    var q = function (sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
    q('[data-aggo]').forEach(function (b) { b.addEventListener('click', function () { var a = A(); if (a && a.go) a.go(b.dataset.aggo); }); });
    q('[data-agday]').forEach(function (b) { b.addEventListener('click', function () { startDay(Number(b.dataset.agday) || 0); }); });
    q('[data-agstartday]').forEach(function (b) { b.addEventListener('click', function () { startDay(Number(b.dataset.agstartday) || 0); }); });
  }
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS['coach-program'] = { title: 'برنامج المدرب', cta: false, render: coachProgramView, onMount: wire };
  window.ADAMV6_SCREENS.checkins = { title: 'المتابعات', cta: false, render: checkinsView, onMount: wire };
})();

/* ============================================================
   39 · الالتزام — لوحة متابعة العملاء (كانت adherence-screen
   في app.js وملهاش مقابل في v6).
   نفس حساب القديم حرفيًا: آخر 7 أيام، لكل عميل
   score = (أيام تمرين + أيام تسجيل طعام) / (7 × 2) × 100،
   وsilence = أيام من آخر نشاط؛ ساكت لو أكتر من 3 أيام،
   متعثر لو النتيجة أقل من 50، وإلا منتظم. قراءة فشلت = «غير معروف».
   البيانات من state.adhClients: [{email, name, photo, sport,
   trainedDays, loggedDays, waterMl, silence, waiting, unread,
   health:[], last:{ar, eq, imgPath}}].
   ============================================================ */
(function () {
  'use strict';
  var A = function () { return window.AdamV6; };
  var S = function () { var a = A(); return (a && a.state) || {}; };
  function dg(v) { return String(v == null ? '' : v); }
  function h(s) { return ADAMV6_ND(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  var CHEV = '<svg class="v6-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>';
  var DAYS = 7, SILENT_DAYS = 3;

  function head(sub, title) {
    return '<div class="v6-head"><div class="v6-hl"><small>' + h(sub) + '</small><h1>' + h(title) + '</h1></div>' +
      '<button type="button" class="v6-icbtn" data-adhgo="home" aria-label="رجوع">' + ADAMV6_CHEVB + '</button></div>';
  }
  function avatar(p, name) {
    var n = String(name || '؟').trim();
    if (p) return '<img class="ag-av ag-av-xs" src="' + h(p) + '" alt="">';
    return '<span class="ag-av ag-av-xs ag-av-l">' + h(n.charAt(0)) + '</span>';
  }
  /* صورة التمرين من الـresolver المركزي، ولو ok:false نرجع لصورة الأداة */
  function exSrc(x) {
    if (x && typeof window.ADAM_EX_IMG === 'function') {
      try {
        var r = window.ADAM_EX_IMG(x);
        if (typeof r === 'string' && r) return r;
        if (r && r.ok && (r.src || r.url)) return (r.src || r.url);
      } catch (e) {}
    }
    var p = x && x.imgPath;
    if (p && !/\.svg$/i.test(p)) return p;
    return 'assets/v6/eq/' + ({ 'body only': 'body-only' }[x && x.eq] || String((x && x.eq) || 'other').replace(/ /g, '-')) + '.jpg';
  }
  function eqAr(k) {
    var M = {
      'body only': 'وزن الجسم', 'other': 'أدوات أخرى', 'dumbbell': 'دمبل', 'barbell': 'بار', 'cable': 'كابل',
      'machine': 'جهاز', 'kettlebells': 'كيتل بل', 'bands': 'أربطة مقاومة', 'cones': 'أقماع', 'smith machine': 'سميث',
      'pullup bar': 'عقلة', 'wall': 'حائط', 'bench': 'بنش', 'exercise ball': 'كرة سويسرية', 'mini band': 'أربطة صغيرة',
      'sled': 'مزلقة', 'medicine ball': 'كرة طبية', 'box': 'صندوق', 'plate': 'قرص', 'ladder': 'سلم رشاقة',
      'hurdles': 'حواجز', 'landmine': 'لاندماين', 'suspension': 'أحزمة تعليق', 'bike': 'دراجة', 'jump rope': 'حبل قفز',
      'rower': 'جهاز تجديف', 'e-z curl bar': 'بار متعرج', 'sandbag': 'كيس رمل', 'step': 'درجة', 'battle rope': 'حبل قتال',
      'skierg': 'سكي إرج', 'wall ball': 'كرة حائط', 'discs': 'أقراص', 'foam roll': 'أسطوانة فوم', 'bosu': 'بوسو',
      'weight vest': 'سترة أوزان', 'parachute': 'مظلة مقاومة', 'assault bike': 'دراجة آسولت', 'treadmill': 'سير كهربائي',
      'rings': 'حلقات', 'balance board': 'لوح توازن'
    };
    return M[k] || 'أدوات أخرى';
  }

  /* نفس معادلة app.js */
  function statsOf(c) {
    var trained = Number(c.trainedDays) || 0;
    var logged = Number(c.loggedDays) || 0;
    var score = Math.round(((trained + logged) / (DAYS * 2)) * 100);
    var silence = (c.silence === null || c.silence === undefined) ? null : Number(c.silence);
    var state = 'active';
    if (c.unread) state = 'unknown';
    else if (silence === null || silence > SILENT_DAYS) state = 'silent';
    else if (score < 50) state = 'slipping';
    return { trained: trained, logged: logged, score: score, silence: silence, state: state, water: Number(c.waterMl) || 0 };
  }
  var STATE_W = { active: 'منتظم', slipping: 'متعثر', silent: 'ساكت', unknown: 'غير معروف' };
  function needsAttention(r) { return r.state === 'silent' || r.state === 'slipping' || r.state === 'unknown'; }
  function order(a, b) {
    var O = { unknown: 0, silent: 0, slipping: 1, active: 2 };
    var d = O[a.st.state] - O[b.st.state];
    if (d) return d;
    if ((b.c.waiting || 0) !== (a.c.waiting || 0)) return (b.c.waiting || 0) - (a.c.waiting || 0);
    var sa = a.st.silence === null ? 999 : a.st.silence, sb = b.st.silence === null ? 999 : b.st.silence;
    if (sb !== sa) return sb - sa;
    return a.st.score - b.st.score;
  }

  function view() {
    var st = S();
    var list = st.adhClients || [];
    if (!list.length) {
      return head('آخر 7 أيام', 'الالتزام') +
        '<div class="ag-empty"><b>لا يوجد عملاء بعد</b>' +
          '<p>عندما ينضم عميل إلى فريقك، تجد هنا من التزم بالتمرين وتسجيل الطعام في آخر سبعة أيام، ومن انقطع عن التطبيق فيحتاج مكالمة.</p></div>' +
        '<div class="ag-sec"><span>ما الذي يُحسب</span></div>' +
        '<div class="ag-lines">' +
          '<div class="ag-line"><span class="ag-line-t"><b>أيام التمرين</b><em>الأيام التي أُسجّلت فيها جلسة تمرين.</em></span></div>' +
          '<div class="ag-line"><span class="ag-line-t"><b>أيام تسجيل الطعام</b><em>الأيام التي أُضيفت فيها وجبة أو صنف.</em></span></div>' +
          '<div class="ag-line"><span class="ag-line-t"><b>آخر نشاط</b><em>من مرّ عليه أكثر من 3 أيام بلا نشاط يظهر في المقدمة.</em></span></div>' +
        '</div>' +
        '<div class="ag-quiet-row"><button type="button" class="ag-quiet" data-adhgo="team">افتح فريقي</button></div>' +
        '<div class="ag-navspace" aria-hidden="true"></div>';
    }
    var rows = list.map(function (c) { return { c: c, st: statsOf(c) }; }).sort(order);
    var attention = rows.filter(function (r) { return needsAttention(r.st); }).length;
    var known = rows.filter(function (r) { return r.st.state !== 'unknown'; });
    var avg = known.length ? Math.round(known.reduce(function (s, r) { return s + r.st.score; }, 0) / known.length) : 0;
    var filter = st.adhFilter || 'all';
    var shown = rows.filter(function (r) {
      if (filter === 'attention') return needsAttention(r.st);
      if (filter === 'active') return r.st.state === 'active';
      return true;
    });
    var chips = [['all', 'الكل', rows.length], ['attention', 'يحتاجون تواصل', attention], ['active', 'منتظمون', rows.length - attention]]
      .map(function (x) {
        return '<button type="button" class="ag-range' + (filter === x[0] ? ' on' : '') + '" data-adhf="' + x[0] + '">' +
          h(x[1]) + ' (' + dg(x[2]) + ')</button>';
      }).join('');
    var body = shown.map(function (r) {
      var c = r.c, s = r.st;
      var parts;
      if (s.state === 'unknown') {
        parts = ['لم تُقرأ بياناته بعد، حدِّث الصفحة'];
      } else {
        parts = ['تمرين ' + dg(s.trained) + ' من ' + dg(DAYS), 'طعام ' + dg(s.logged) + ' من ' + dg(DAYS)];
        if (s.water) parts.push('ماء ' + dg(Math.round(s.water / 100) / 10) + ' ل');
        if (s.silence !== null && s.silence > 0) parts.push('آخر نشاط قبل ' + dg(s.silence) + (s.silence === 1 ? ' يوم' : s.silence === 2 ? ' يومين' : ' أيام'));
        if (c.waiting) parts.push(dg(c.waiting) + (c.waiting === 1 ? ' طلب ينتظر ردك' : ' طلبات تنتظر ردك'));
      }
      var last = c.last || null;
      return '<button type="button" class="ag-line ag-line-th" data-adh="' + h(c.email || c.name || '') + '">' +
        (last
          ? '<img class="ag-thumb" src="' + h(exSrc(last)) + '" alt="" loading="lazy">'
          : '<span class="ag-thumb ag-thumb-ph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/></svg></span>') +
        '<span class="ag-line-t">' +
          '<b class="ag-name">' + avatar(c.photo, c.name) + h(c.name || '') + '</b>' +
          '<em>' + h(STATE_W[s.state]) + ' · ' + h(parts.join(' · ')) + '</em>' +
        '</span>' +
        '<span class="ag-line-v">' + (s.state === 'unknown' ? '؟' : dg(s.score) + '<i class="ag-pct">%</i>') + '</span></button>';
    }).join('');
    return head('آخر 7 أيام', 'الالتزام') +
      '<div class="ag-big"><b>' + dg(avg) + '<i class="ag-pct">%</i></b><span>متوسط الالتزام</span></div>' +
      '<p class="ag-delta">' + (attention
        ? dg(attention) + (attention === 1 ? ' عميل يحتاج تواصلًا' : ' عملاء يحتاجون تواصلًا') + ' من ' + dg(rows.length)
        : 'كل العملاء منتظمون هذا الأسبوع') + '</p>' +
      '<div class="ag-ranges ag-wrap">' + chips + '</div>' +
      (shown.length
        ? '<div class="ag-lines">' + body + '</div>'
        : '<div class="ag-empty"><b>لا أحد في هذه القائمة</b><p>غيّر التصفية لترى بقية العملاء.</p></div>') +
      '<div class="ag-navspace" aria-hidden="true"></div>';
  }

  function wire(root) {
    var q = function (sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
    q('[data-adhgo]').forEach(function (b) {
      b.addEventListener('click', function () { var a = A(); if (a && a.go) a.go(b.dataset.adhgo); });
    });
    q('[data-adhf]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = A(); if (!a) return;
        a.state.adhFilter = b.dataset.adhf;
        AG_REDRAW();
      });
    });
    q('[data-adh]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = A(); if (!a || !a.go) return;
        var em = b.dataset.adh;
        var c = (a.state.adhClients || []).filter(function (x) { return (x.email || x.name) === em; })[0];
        if (!c) return;
        /* ملف العميل في adam-v6-client.js: بنمرّر العميل بكل المفاتيح المحتملة
           (نفس العميل في كلها) وبنروح على c-profile، ولو الشاشة مش موجودة
           في البيلد الحالي بنرجع لـ«فريقي» بدل ما النقرة تودّي على لا شيء. */
        a.state.client = c;
        a.state.clientEmail = c.email || '';
        a.state.clientId = c.email || '';
        try { a.go('c-profile'); } catch (e) { a.go('team'); return; }
        if (a.state && a.state.screen && a.state.screen !== 'c-profile') a.go('team');
      });
    });
  }
  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.adherence = { title: 'الالتزام', cta: false, render: view, onMount: wire };
})();

/* ============================================================
   توصيل مداخل «حسابي» بالشاشات الجديدة
   ------------------------------------------------------------
   adam-v6.js بيرسم صفوف «حسابي» بـ data-old، وهاندلره (سطر 2912)
   بينادي __adamV6Old اللي بيشيل طبقة v6 ويفتح شاشة app.js القديمة.
   الملف ده مابيلمسش adam-v6.js: بيستقبل النقرة في مرحلة الالتقاط قبل
   هاندلر الزرار، ولو للصف مقابل جديد بيفتحه جوه v6 بدل القديم.
   الصفوف اللي لسه مفيش لها مقابل بتكمل على القديم زي ما هي.

   عشان تضيف صف: زوّد مفتاحه في ACCOUNT_LINKS بقيمة id الشاشة.
   ============================================================ */
(function () {
  'use strict';

  /* مفتاح الصف في adam-v6.js → id الشاشة الجديدة */
  var ACCOUNT_LINKS = {
    medlib: 'medlib',   /* المكتبة الطبية */
    injury: 'injury',   /* الإصابات */
    rehab: 'rehab',     /* التأهيل */
    physio: 'physio',   /* العلاج الطبيعي */
    team: 'team'        /* الفريق — شاشة الكور */
  };

  /* شاشات الكور المبنية جوه adam-v6.js (مش مسجّلة في ADAMV6_SCREENS) */
  var CORE = {
    home: 1, muscle: 1, sport: 1, tools: 1, workout: 1, complete: 1, progress: 1,
    food: 1, team: 1, profile: 1, library: 1, recipes: 1, stretch: 1
  };

  function exists(id) {
    return !!(CORE[id] || (window.ADAMV6_SCREENS && window.ADAMV6_SCREENS[id]));
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var b = t.closest('[data-old]');
    if (!b) return;
    if (!b.closest('.v6-app')) return;   /* النقرة مش جوه الشكل الجديد */
    var to = ACCOUNT_LINKS[b.getAttribute('data-old')];
    if (!to || !exists(to)) return;
    var a = window.AdamV6;
    if (!a || !a.go) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    /* الرجوع من الشاشة اللي اتفتحت من «حسابي» يرجّع «حسابي» مش «الرئيسية» */
    a.state.accBack = 'profile';
    a.go(to, '');
    /* الشاشات اللي مش بتقرا العلم (زي شاشاتي) مايفضلش عندها أثر للزيارة الجاية */
    if (a.state && a.state.accBack) a.state.accBack = '';
  }, true);
})();
