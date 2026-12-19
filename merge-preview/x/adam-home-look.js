/*
 * ADAM — شكل v6 للرئيسية (من تصميمات 5-8 ديسمبر، منقول قطعة قطعة)
 *   1) التحية حسب الوقت + صورة العميل واسمه
 *   2) 6 مربعات بالصور (الإصابات، التأهيل، العلاج الطبيعي، ابنِ تمرينك، الحصص، المكتبة الطبية)
 *   3) رسمة آدم مكان «لا توجد بيانات»
 * مفيش شاشات جديدة ولا طبقة فوق التطبيق: كل حاجة جوه الرئيسية الحالية،
 * وكل زرار بيفتح الشاشة القديمة الشغالة. أي خطأ هنا بيتبلع.
 */
(function () {
  'use strict';
  var IMG = 'assets/v6/mu/';
  var TXT = {
    ar: { morning: 'صباح الخير', noon: 'طاب يومك', evening: 'مساء الخير', start: 'هيا نبدأ يومك يا', go: 'هيا نكمل يومك يا', hero: 'بطل', profile: 'حسابي',
          injury: 'الإصابات', rehab: 'التأهيل', physio: 'العلاج الطبيعي', build: 'ابنِ تمرينك', classes: 'الحصص', medlib: 'المكتبة الطبية', calc: 'الحاسبات', team: 'فريقي' },
    en: { morning: 'Good morning', noon: 'Good afternoon', evening: 'Good evening', start: "Let's start your day,", go: "Let's finish your day strong,", hero: 'champ', profile: 'My account',
          injury: 'Injuries', rehab: 'Rehab', physio: 'Physiotherapy', build: 'Build your workout', classes: 'Classes', medlib: 'Medical library', calc: 'Calculators', team: 'My team' }
  };
  /* key: ما يفتحه · btn: زرار الشاشة القديمة · show: شرط الظهور · img: صورة ADAM */
  var TILES = [
    { key: 'injury', btn: 'report-injury-btn', dup: 'injury', img: 'lowerback', pos: 'center 30%' },
    { key: 'rehab', tab: 'ctab-rehab', mode: 'rehab', img: 'hamstrings', pos: 'center 40%' },
    { key: 'physio', tab: 'ctab-physio', mode: 'physio', img: 'shoulders', pos: 'center 18%' },
    { key: 'build', build: true, img: 'chest', pos: 'center 35%' },
    { key: 'classes', mode: 'classes', dup: 'classes', img: 'sp:crossfit', pos: 'center 40%' },
    { key: 'medlib', btn: 'open-medlib-btn', dup: 'medlib', img: 'abdominals', pos: 'center 40%' },
    { key: 'calc', btn: 'open-calc-btn', dup: 'calc', img: 'sp:weightlifting', pos: 'center 40%' },
    { key: 'team', btn: 'view-team-btn', dup: 'team', img: 'char:team', pos: 'center 30%' }
  ];
  /* الشاشات الفاضية: العنصر اللي فيه الكلام ← رسمة آدم */
  var EMPTY = [
    { id: 'ws-note', icon: 'training', small: true, when: function (el, ctx) { return !!ctx.t && el.textContent.trim() === ctx.t('week_streak_empty'); } }
  ];

  function api() { return window.__adamHomeApi || null; }
  function L(k, lang) { var t = TXT[lang === 'en' ? 'en' : 'ar']; return t[k] || k; }
  function visible(el) { return !!el && !el.classList.contains('hidden') && !el.classList.contains('nav-off'); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function imgSrc(t, female) {
    if (t.img.indexOf('sp:') === 0) return 'assets/v6/sp/' + t.img.slice(3) + '.jpg';
    if (t.img.indexOf('char:') === 0) return 'adam-icons/' + t.img.slice(5) + '.webp';
    return IMG + (female ? 'f-' : 'm-') + t.img + '.jpg';
  }

  function greet(ctx) {
    var host = document.getElementById('home-hello');
    if (!host) return;
    var lang = ctx.lang, h = new Date().getHours();
    var small = h >= 4 && h < 12 ? L('morning', lang) : (h < 17 && h >= 12 ? L('noon', lang) : L('evening', lang));
    var first = String(ctx.name || '').trim().split(/\s+/)[0] || L('hero', lang);
    host.textContent = '';
    host.classList.add('hv-on');
    var av = el('button', 'hv-av');
    av.type = 'button';
    av.setAttribute('aria-label', L('profile', lang));
    if (ctx.photo) {
      var im = el('img'); im.src = ctx.photo; im.alt = '';
      im.onerror = function () { av.textContent = first.charAt(0); };
      av.appendChild(im);
    } else {
      /* من غير صورة: شخصية ADAM (راجل أو ست) بدل دايرة فاضية */
      var im2 = el('img', ctx.female ? 'hv-av-f' : ''); im2.alt = ''; im2.loading = 'lazy';
      im2.src = ctx.female ? 'assets/v6/char-f-card.jpg' : 'assets/v6/adam-avatar.jpg';
      im2.onerror = function () { av.textContent = first.charAt(0); };
      av.appendChild(im2);
    }
    av.addEventListener('click', function () { var b = document.getElementById('open-client-profile-btn'); if (b) b.click(); });
    var txt = el('div', 'hv-txt');
    txt.appendChild(el('span', 'hv-small', small));
    var big = el('h2', 'hv-big', (h >= 4 && h < 17 ? L('start', lang) : L('go', lang)) + ' ');
    big.appendChild(el('b', '', first));
    txt.appendChild(big);
    host.append(av, txt);
  }

  function tiles(ctx) {
    var home = document.getElementById('client-home');
    if (!home) return;
    var box = document.getElementById('hv-tiles');
    if (!box) {
      box = el('div', 'hv-tiles');
      box.id = 'hv-tiles';
      var cards = document.getElementById('home-cards');
      home.insertBefore(box, cards ? cards.nextSibling : null);
    }
    box.textContent = '';
    var shown = [];
    TILES.forEach(function (t) {
      if (shown.length >= 6) return;
      if (t.tab && !visible(document.getElementById(t.tab))) return;
      if (t.btn && !visible(document.getElementById(t.btn)) && !document.getElementById(t.btn)) return;
      if (t.btn) { var ob = document.getElementById(t.btn); if (!ob || ob.classList.contains('nav-off')) return; }
      if (t.build && !(api() && api().build)) return;
      var b = el('button', 'hv-tile hv-' + t.key);
      b.type = 'button';
      var im = el('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
      im.src = imgSrc(t, ctx.female);
      if (t.pos) im.style.objectPosition = t.pos;
      im.onerror = function () { this.remove(); };
      b.append(im, el('span', '', L(t.key, ctx.lang)));
      b.addEventListener('click', function () {
        var a = api();
        if (t.build) { a.build(); return; }
        if (t.mode) { a.mode(t.mode); return; }
        var o = document.getElementById(t.btn); if (o) o.click();
      });
      box.appendChild(b);
      shown.push(t);
    });
    box.classList.toggle('hidden', shown.length < 3);
    /* نفس الشيء مايتكررش تحت في «كل الأدوات» */
    var dups = {};
    if (shown.length >= 3) shown.forEach(function (t) { if (t.dup) dups[t.dup] = 1; });
    document.querySelectorAll('#home-tiles .home-tile').forEach(function (c) {
      c.classList.toggle('hv-dup', !!dups[c.getAttribute('data-key')]);
    });
  }

  function empties(ctx) {
    EMPTY.forEach(function (e) {
      var host = document.getElementById(e.id);
      if (!host) return;
      var art = host.parentNode && host.parentNode.querySelector(':scope > .hv-empty[data-for="' + e.id + '"]');
      var want = visible(host) && host.textContent.trim() && e.when(host, ctx);
      if (!want) { if (art) art.remove(); return; }
      if (art) return;
      art = el('div', 'hv-empty' + (e.small ? ' hv-empty-sm' : ''));
      art.setAttribute('data-for', e.id);
      var im = el('img'); im.alt = ''; im.loading = 'lazy'; im.src = 'adam-icons/' + e.icon + '.webp';
      im.onerror = function () { art.remove(); };
      art.appendChild(im);
      host.parentNode.insertBefore(art, host);
    });
  }

  function render() {
    var a = api();
    if (!a) return;
    var ctx;
    try { ctx = a.ctx(); } catch (e) { return; }
    [greet, tiles, empties].forEach(function (fn) { try { fn(ctx); } catch (e) { if (window.console) console.warn('home-look:', e); } });
  }
  window.adamHomeLook = render;
  window.adamHomeLookEmpties = function () { try { var a = api(); if (a) empties(a.ctx()); } catch (e) { /* اختياري */ } };
  render();
})();
