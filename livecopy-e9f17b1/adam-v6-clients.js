/* ============================================================
   شاشة «عملائي» — توأم v6 لقائمة عملاء المدرب.
   شاشة مسجّلة في window.ADAMV6_SCREENS، يعني مش بتلمس دالة الرسم
   في adam-v6.js ولا أي شاشة تانية. الأصناف كلها من تصميم v6 نفسه
   (.v6-head / .v6-kpis / .v6-search / .v6-chips / .v6-row / .v6-empty / .v6-warn)
   والـCSS الوحيد اللي بيتضاف هو حاجة خاصة بالشاشة دي بس (حقل البحث وسطر التفاصيل).
   أرقام لاتينية 0-9، ونصوص عربية فصحى.
   ============================================================ */
(function () {
  'use strict';

  var FB_APP = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
  var FB_FS = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
  var FB_AUTH = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

  var OWNER = 'dra3nany@gmail.com';   // حساب المنصة: بيشوف كل العملاء
  var TTL = 60000;                    // دقيقة قبل ما نعيد القراءة
  var SILENT_DAYS = 7;                // أكتر من كده = بلا نشاط
  var NEW_DAYS = 14;                  // عميل جديد = اتسجل في آخر أسبوعين

  /* حالة الشاشة (بتفضل عايشة بين الرسمات) */
  var S = { q: '', filter: 'all', open: '' };
  var C = { list: null, counts: {}, act: {}, at: 0, loading: false, error: null, busy: 0 };

  var SPORTS_MAP = null;   // id → الاسم العربي من كتالوج الرياضات الرسمي

  var SPORT_AR = {
    gym: 'جيم', football: 'كرة قدم', running: 'جري', cycling: 'دراجات', swimming: 'سباحة',
    basketball: 'كرة سلة', tennis: 'تنس', padel: 'بادل', crossfit: 'كروس فيت', boxing: 'ملاكمة',
    general: 'لياقة عامة', triathlon: 'ترايثلون', rowing: 'تجديف', walking: 'مشي',
    marathon: 'ماراثون', volleyball: 'كرة طائرة', handball: 'كرة يد', martial: 'فنون قتالية',
    weightlifting: 'رفع أثقال', rehab: 'تأهيل'
  };

  /* ---------------- أدوات صغيرة ---------------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* الجمع العربي: 1 → مفرد، 2 → مثنى من غير رقم، 3-10 → جمع، 11+ → مفرد منصوب */
  function cnt(n, one, dual, few, many) {
    n = Number(n) || 0;
    if (n === 1) return one;
    if (n === 2) return dual;
    if (n >= 3 && n <= 10) return n + ' ' + few;
    return n + ' ' + many;
  }

  /* كتالوج الرياضات الرسمي (sports.js) هو المصدر: 74 رياضة بأسمائها العربية.
     لو التحميل فشل بنرجع للخريطة الصغيرة اللي تحت. */
  async function loadSports() {
    if (SPORTS_MAP) return;
    try {
      var m = await import('./sports.js');
      var map = {};
      (m.SPORTS || []).forEach(function (x) { if (x && x.id) map[x.id] = x.ar || x.en || x.id; });
      SPORTS_MAP = map;
    } catch (e) { SPORTS_MAP = {}; }
  }

  function sportLabel(key) {
    if (!key) return '';
    var v = (SPORTS_MAP && SPORTS_MAP[key]) || SPORT_AR[key] || key;
    return String(v).replace(/\u0649$/, '\u064A');
  }

  function pad2(n) { return String(n).padStart(2, '0'); }
  function stamp(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }

  function daysAgo(st) {
    var parts = String(st || '').split('-');
    if (parts.length !== 3) return null;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var t = new Date();
    t.setHours(0, 0, 0, 0);
    return Math.round((t - d) / 86400000);
  }

  /* الشاشة بتترسم تحت هيكل v6، والهيكل بيحوّل الأرقام لعربي-هندي بعد الرسم،
     فبنرجّعها لاتينية جوه شاشتنا بس (قرار آدم: أرقام لاتينية في كل التطبيق). */
  var AR = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669', LAT = '0123456789';
  function latin(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      if (!/[\u0660-\u0669]/.test(t)) continue;
      n.nodeValue = t.replace(/[\u0660-\u0669]/g, function (d) { return LAT[AR.indexOf(d)]; });
    }
    Array.prototype.forEach.call(root.querySelectorAll('input'), function (i) {
      if (i.value && /[\u0660-\u0669]/.test(i.value)) i.value = i.value.replace(/[\u0660-\u0669]/g, function (d) { return LAT[AR.indexOf(d)]; });
    });
  }

  function svgRefresh() {
    return '<svg class="v6-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M20 11a8 8 0 1 0-2.3 5.7"></path><path d="M20 5v6h-6"></path></svg>';
  }

  function svgSearch() {
    return '<svg class="v6-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
      '<circle cx="11" cy="11" r="6.5"></circle><path d="M16 16l4 4"></path></svg>';
  }

  /* ---------------- ستايل الشاشة (خاص بها بس) ---------------- */
  function style() {
    if (document.getElementById('v6c-style')) return;
    var el = document.createElement('style');
    el.id = 'v6c-style';
    el.textContent = [
      '.v6c-in{flex:1;min-width:0;background:none;border:0;outline:none;color:inherit;font:inherit;font-size:14px;padding:0;line-height:1.6}',
      '.v6c-in::placeholder{color:var(--v6-mut2,#8494a8);opacity:1}',
      '.v6c-in::-webkit-search-cancel-button{display:none}',
      '.v6c-list{display:flex;flex-direction:column;gap:8px}',
      '.v6c-kpis{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}',
      /* الهيدر: الـCSS العام للموقع بيلوّن h1 بتدرّج ويوسّطه، فبنرجّعه لأبيض ومحاذاة البداية */
      '.v6-head h1{color:var(--v6-txt,#f2f6fb);background:none;-webkit-text-fill-color:var(--v6-txt,#f2f6fb);text-align:start}',
      '.v6-head small{text-align:start}',
      /* .v6-row في v6 معرّف بكارت، بس قاعدة .v6-app button{background:none} بتغلبه
         في الـspecificity، فالصفوف بتطلع شفافة. هنا بنرجّع قيم .v6-row نفسها. */
      '.v6c-list .v6-row{background:rgba(255,255,255,.035);border:1px solid var(--v6-line2,rgba(255,255,255,.11))}',
      '.v6c-d{display:flex;flex-direction:column;gap:7px;margin:-4px 0 8px;padding:11px 13px;border-radius:14px;' +
        'background:rgba(255,255,255,.03);border:1px solid var(--v6-line2,rgba(140,180,200,.18));font-size:12.5px;color:var(--v6-mut,#93a5bd)}',
      '.v6c-kv{display:flex;align-items:center;justify-content:space-between;gap:12px}',
      '.v6c-kv b{color:var(--v6-txt,#f2f6fb);font-weight:700;font-size:13px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.v6c-kv span{flex:0 0 auto}'
    ].join('\n');
    el.textContent += '\n#v6c-chips{flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}' +
      '\n#v6c-chips::-webkit-scrollbar{display:none}' +
      '\n#v6c-chips{-webkit-mask-image:linear-gradient(to left,#000 0,#000 calc(100% - 26px),transparent 100%);mask-image:linear-gradient(to left,#000 0,#000 calc(100% - 26px),transparent 100%)}' +
      '\n#v6c-chips>*{flex:0 0 auto;white-space:nowrap}' +
      '\n#v6c-list .v6c-bd{display:inline-flex;align-items:center;gap:4px;padding:3px 8px 3px 6px;border-radius:999px;' +
      'background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15);color:#cfd9e6;font-size:11.5px;font-weight:700;flex:0 0 auto}' +
      '\n#v6c-list .v6c-bd .v6-ico{width:12px;height:12px}' +
      '\n#v6c-list .v6c-bd b{font-size:11.5px;font-weight:800}' +
      '\n#v6c-list .v6c-bd.inj{background:rgba(255,122,106,.15);border-color:rgba(255,122,106,.45);color:#ff9c8f}';
    document.head.appendChild(el);
  }

  /* ---------------- القراءة من فايرستور ---------------- */
  async function fbctx() {
    var A = await import(FB_APP);
    var F = await import(FB_FS);
    var AU = await import(FB_AUTH);
    var app = A.getApp();
    return { F: F, db: F.getFirestore(app), user: AU.getAuth(app).currentUser };
  }

  async function load(force) {
    /* معاينة بس: الهارنس بيحط داتا تجريبية هنا. شيلها وترجع لـFirestore زي الأصل. */
    if (window.__ADAM_CLIENTS_MOCK) {
      var M = window.__ADAM_CLIENTS_MOCK;
      C.list = M.list || []; C.counts = M.counts || {}; C.act = M.act || {};
      C.at = Date.now(); C.loading = false; C.error = null; paint();
      return;
    }
    if (C.loading) return;
    if (!force && C.list && Date.now() - C.at < TTL) return;
    C.loading = true; C.error = null; paint();
    try {
      await loadSports();
      var c = await fbctx();
      if (!c.user || !c.user.email) throw new Error('not signed in');
      var me = String(c.user.email).toLowerCase();
      var isAdmin = me === OWNER;
      var ref = isAdmin
        ? c.F.collection(c.db, 'clients')
        : c.F.query(c.F.collection(c.db, 'clients'), c.F.where('coachEmail', '==', me));
      var snap = await c.F.getDocs(ref);
      var list = snap.docs.map(function (d) {
        var v = d.data() || {};
        return {
          email: d.id,
          name: v.name || d.id,
          sport: v.sport || '',
          joined: String(v.createdAt || v.trialStartedAt || ''),
          coach: String(v.coachEmail || '').toLowerCase()
        };
      }).filter(function (r) { return isAdmin || !r.coach || r.coach === me; });
      list.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'ar'); });
      C.list = list; C.at = Date.now(); C.loading = false; C.error = null;
      paint();
      loadCounts(c);          // بلاغات/استشارات بانتظار الرد (اختياري)
      loadActivity(c, list);  // آخر تمرين لكل عميل — دفعات في الخلفية
    } catch (e) {
      C.loading = false;
      C.error = 'read';
      if (!C.list) C.list = [];
      paint();
    }
  }

  /* بلاغات الإصابة والاستشارات وطلبات الإخلاء اللي لسه بانتظار رد المدرب */
  function loadCounts(c) {
    var jobs = [
      ['injuryReports', 'inj', ''], ['consultRequests', 'con', 'consult'], ['consultRequests', 'clr', 'clearance']
    ].map(function (j) {
      return c.F.getDocs(c.F.collection(c.db, j[0])).then(function (snap) {
        var out = {};
        snap.docs.forEach(function (d) {
          var v = d.data() || {};
          if ((v.status || 'pending') === 'answered') return;
          var k = String(v.kind || '');
          if (j[2] === 'clearance') { if (k !== 'clearance') return; }
          else if (j[2] === 'consult') { if (k === 'clearance') return; }
          var em = String(v.clientEmail || '').toLowerCase();
          if (em) out[em] = (out[em] || 0) + 1;
        });
        C.counts[j[1]] = out;
      }).catch(function () { C.counts[j[1]] = {}; });
    });
    Promise.all(jobs).then(paint);
  }

  /* آخر تمرين: progress.history فيها تواريخ التمارين. بنقراها 8 في المرة
     وبنرسم بعد كل دفعة عشان الشاشة تبقى حيّة بدل ما تستنى 50 قراءة. */
  async function loadActivity(c, list) {
    var SIZE = 8;
    C.busy = list.length;
    for (var i = 0; i < list.length; i += SIZE) {
      var part = list.slice(i, i + SIZE);
      await Promise.all(part.map(function (r) {
        return c.F.getDoc(c.F.doc(c.db, 'progress', r.email)).then(function (snap) {
          var v = snap.exists() ? (snap.data() || {}) : null;
          var hist = v && Array.isArray(v.history) ? v.history : [];
          var last = null;
          hist.forEach(function (s) { if (typeof s === 'string' && (!last || s > last)) last = s; });
          C.act[r.email] = { last: last };
        }).catch(function () { C.act[r.email] = { last: null, failed: true }; });
      }));
      C.busy -= part.length;
      paint();
    }
    C.busy = 0;
    paint();
  }

  /* ---------------- صفوف ---------------- */
  function pendingOf(email) {
    var i = (C.counts.inj || {})[email] || 0;
    var k = (C.counts.con || {})[email] || 0;
    var l = (C.counts.clr || {})[email] || 0;
    return { injury: i, consults: k, clearance: l, total: i + k + l };
  }

  function actOf(email) {
    var a = C.act[email];
    if (!a) return null;
    if (!a.last) return { text: 'لا يوجد تمرين مسجّل', silent: null };
    var d = daysAgo(a.last);
    if (d === null) return { text: 'لا يوجد تمرين مسجّل', silent: null };
    if (d <= 0) return { text: 'تمرّن اليوم', silent: 0 };
    if (d === 1) return { text: 'تمرّن أمس', silent: 1 };
    return { text: 'آخر تمرين منذ ' + cnt(d, 'يوم', 'يومين', 'أيام', 'يومًا'), silent: d };
  }

  function rows() {
    var list = (C.list || []).map(function (r) {
      var p = pendingOf(r.email);
      var a = actOf(r.email);
      var silent = a ? a.silent : null;
      var attention = p.total > 0 || (silent !== null && silent > SILENT_DAYS);
      return { c: r, p: p, a: a, attention: attention };
    });
    return list;
  }

  function isNew(r) {
    if (!r.c.joined) return false;
    var d = daysAgo(String(r.c.joined).slice(0, 10));
    return d !== null && d <= NEW_DAYS;
  }

  function filtered(all) {
    var q = String(S.q || '').trim().toLowerCase();
    return all.filter(function (r) {
      if (q && r.c.name.toLowerCase().indexOf(q) === -1 && r.c.email.toLowerCase().indexOf(q) === -1) return false;
      if (S.filter === 'attention') return r.attention;
      if (S.filter === 'injury') return r.p.injury > 0;
      if (S.filter === 'new') return isNew(r);
      return true;
    }).sort(function (a, b) {
      if (a.attention !== b.attention) return a.attention ? -1 : 1;
      return String(a.c.name).localeCompare(String(b.c.name), 'ar');
    });
  }

  function kpis() {
    var all = rows();
    var att = all.filter(function (r) { return r.attention; }).length;
    var wait = all.filter(function (r) { return r.p.total > 0; }).length;
    var trained = all.filter(function (r) { return r.a && r.a.silent === 0; }).length;
    return '<div class="v6c-kpis">' +
      '<div class="v6-kpi"><span>العملاء</span><b>' + all.length + '</b></div>' +
      '<div class="v6-kpi"><span>بحاجة للمتابعة</span><b>' + att + '</b></div>' +
      '<div class="v6-kpi"><span>بانتظار ردّك</span><b>' + wait + '</b></div>' +
      '<div class="v6-kpi"><span>تمرّنوا اليوم</span><b>' + trained + '</b></div>' +
      '</div>';
  }

  function chips() {
    var all = rows();
    var items = [
      { key: 'all', label: 'الكل', n: all.length },
      { key: 'attention', label: 'بحاجة للمتابعة', n: all.filter(function (r) { return r.attention; }).length },
      { key: 'injury', label: 'بلاغ إصابة', n: all.filter(function (r) { return r.p.injury > 0; }).length },
      { key: 'new', label: 'عملاء جدد', n: all.filter(isNew).length }
    ].filter(function (it) { return it.key === 'all' || it.n > 0; });
    return items.map(function (it) {
      return '<button type="button" data-v6c-filter="' + it.key + '"' + (S.filter === it.key ? ' class="on"' : '') + '>' +
        esc(it.label) + ' <b>' + it.n + '</b></button>';
    }).join('');
  }

  function rowHtml(r) {
    var name = r.c.name;
    var initial = String(name).trim().charAt(0) || '؟';
    var meta = [sportLabel(r.c.sport), r.a ? r.a.text : 'لا نشاط مسجّل'].filter(Boolean).join(' · ');
    var badge = '';
    if (r.p.total) {
      badge = '<span class="v6-badge v6c-bd' + (r.p.injury ? ' inj' : '') + '" title="' +
        esc(r.p.injury ? 'بلاغ إصابة بانتظار الرد' : 'طلب بانتظار الرد') + '">' +
        (r.p.injury ? warnIco() : msgIco()) + '<b>' + (r.p.total > 9 ? '9+' : r.p.total) + '</b></span>';
    }
    var row = '<button type="button" class="v6-row' + (S.open === r.c.email ? ' on' : '') + '" data-v6c-row="' + esc(r.c.email) + '">' +
      '<span class="v6-av">' + esc(initial) + '</span>' +
      '<span class="v6-rt"><b>' + esc(name) + '</b><small>' + esc(meta) + '</small></span>' +
      badge + '</button>';
    if (S.open !== r.c.email) return row;
    var kv = [
      ['البريد', r.c.email],
      ['الرياضة', sportLabel(r.c.sport) || 'غير محددة'],
      ['تاريخ التسجيل', r.c.joined ? String(r.c.joined).slice(0, 10) : 'غير مسجّل'],
      ['بلاغات إصابة', String(r.p.injury)],
      ['استشارات', String(r.p.consults)],
      ['طلبات إخلاء', String(r.p.clearance)]
    ].map(function (k) {
      return '<div class="v6c-kv"><span>' + esc(k[0]) + '</span><b>' + esc(k[1]) + '</b></div>';
    }).join('');
    return row + '<div class="v6c-d">' + kv + '</div>';
  }

  function listHtml() {
    if (C.loading && !C.list) {
      return '<div class="v6-empty"><b>جارٍ تحميل العملاء…</b><p>بنقرا قائمة عملائك من حسابك.</p></div>';
    }
    var warn = C.error
      ? '<div class="v6-warn">' + warnIco() + '<span>تعذّرت قراءة قائمة العملاء. تأكد من الاتصال وجرّب مرة أخرى.</span>' +
        '<button type="button" class="v6-btn" data-v6c="reload">إعادة المحاولة</button></div>'
      : '';
    var all = rows();
    var shown = filtered(all);
    if (!all.length) {
      return warn + '<div class="v6-empty">' + usersIco() + '<b>لا يوجد عملاء بعد</b>' +
        '<p>لما حد يسجّل معاك كمدرب هيظهر هنا ببياناته وتمارينه.</p></div>';
    }
    if (!shown.length) {
      return warn + '<div class="v6-empty">' + usersIco() + '<b>لا يوجد عميل مطابق</b>' +
        '<p>جرّب اسمًا تاني أو اختار تصنيف «الكل».</p></div>';
    }
    return warn + '<div class="v6c-list">' + shown.map(rowHtml).join('') + '</div>';
  }

  function usersIco() {
    return '<svg class="v6-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' +
      '<circle cx="9" cy="8" r="3.4"></circle><path d="M3.5 19c.6-3.2 2.9-5 5.5-5s4.9 1.8 5.5 5"></path>' +
      '<circle cx="17" cy="9.2" r="2.6"></circle><path d="M16 14.2c2.3.2 4 1.8 4.5 4.3"></path></svg>';
  }

  function msgIco() {
    return '<svg class="v6-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M20 15.5a2 2 0 0 1-2 2H8l-4 3V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"></path></svg>';
  }

  function warnIco() {
    return '<svg class="v6-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M12 4l8.5 15h-17z"></path><path d="M12 9.5v4"></path><path d="M12 16.4v.1"></path></svg>';
  }

  /* ---------------- الرسم ---------------- */
  var ctxRef = null, rootEl = null;

  function render(ctx) {
    ctxRef = ctx;
    return '<div class="v6-head"><div class="v6-hl"><small>لوحة المدرب</small><h1>عملائي</h1></div>' +
      '<span class="v6-count" id="v6c-tag">' + (C.list ? cnt(C.list.length, 'عميل واحد', 'عميلان', 'عملاء', 'عميل') : '') + '</span>' +
      '<button type="button" class="v6-refresh" data-v6c="reload" aria-label="تحديث القائمة">' + svgRefresh() + '</button>' +
      '</div>' +
      '<div id="v6c-kpis">' + kpis() + '</div>' +
      '<div class="v6-search">' + svgSearch() +
      '<input id="v6c-q" class="v6c-in" type="search" autocomplete="off" value="' + esc(S.q) + '" placeholder="ابحث باسم العميل أو بريده"></div>' +
      '<div class="v6-chips" id="v6c-chips">' + chips() + '</div>' +
      '<div id="v6c-list">' + listHtml() + '</div>';
  }

  function paint() {
    if (!rootEl) return;
    var k = rootEl.querySelector('#v6c-kpis');
    if (k) k.innerHTML = kpis();
    var ch = rootEl.querySelector('#v6c-chips');
    if (ch) ch.innerHTML = chips();
    var l = rootEl.querySelector('#v6c-list');
    if (l) l.innerHTML = listHtml();
    var tg = rootEl.querySelector('#v6c-tag');
    if (tg) tg.textContent = C.list ? cnt(C.list.length, 'عميل واحد', 'عميلان', 'عملاء', 'عميل') : '';
    latin(rootEl);
  }

  function mount(root, ctx) {
    style();
    rootEl = root;
    ctxRef = ctx;
    if (!root) return;

    root.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-v6c], [data-v6c-filter], [data-v6c-row]') : null;
      if (!t) return;
      if (t.hasAttribute('data-v6c-filter')) {
        S.filter = t.getAttribute('data-v6c-filter') || 'all';
        paint();
        return;
      }
      if (t.hasAttribute('data-v6c-row')) {
        var em = t.getAttribute('data-v6c-row');
        S.open = S.open === em ? '' : em;
        paint();
        return;
      }
      if (t.getAttribute('data-v6c') === 'reload') { load(true); }
    });

    root.addEventListener('input', function (e) {
      if (!e.target || e.target.id !== 'v6c-q') return;
      S.q = e.target.value;
      var l = rootEl.querySelector('#v6c-list');
      if (l) l.innerHTML = listHtml();
      latin(rootEl);
    });

    latin(root);
    if (!C.list && !C.loading) load(false);
    else paint();
  }

  window.ADAMV6_SCREENS = window.ADAMV6_SCREENS || {};
  window.ADAMV6_SCREENS.clients = {
    ar: 'عملائي', en: 'My clients',
    render: render,
    onMount: mount
  };
})();
