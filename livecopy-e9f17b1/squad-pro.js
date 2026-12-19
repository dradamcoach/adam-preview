/*
 * squad-pro.js — إضافات قسم الفرق:
 *  1) تقويم المباريات ووسوم يوم المباراة (MD) ودقائق اللعب
 *  2) الأحمال: منحنى الحمل المخطط مقابل الفعلي، وACWR بطريقتين، والرتابة والإجهاد
 *  3) الجاهزية: استبيان العافية الصباحي، وحالة التوافر، وسجل الإصابات ومراحل العودة للملعب
 *
 * يعمل عبر الجسر window.__adamSquad الذي يعرّفه app.js.
 * البيانات:
 *   squads/{id}.matches = [{ id, date, time, opponent, venue, comp, gf, ga, rpe, mins: {email: n}, note }]
 *   squads/{id}/availability/{email} = { s: 'ok'|'mod'|'out', until, at, by }   (للجهاز الفني وصاحبها فقط)
 *   squads/{id}/readiness/{date}__{email}.wellness = { sleep, energy, soreness, stress, mood, at }  (1 الأسوأ ... 5 الأفضل، للجهاز الفني وصاحبها فقط)
 *   البيانات القديمة (squads/{id}.availability و logs/*.wellness) تُقرأ احتياطًا حتى ينقلها app.js
 *   injuryReports/{id}.rtp = مرحلة العودة للملعب، rtpAt، rtpBy
 *   squads/{id}.testWindows = [{ id, date, name }]  (نوافذ الاختبارات على خط الموسم)
 */
(function () {
  'use strict';

  function B() { return window.__adamSquad; }
  function ar() { return !B() || B().lang() !== 'en'; }
  function L(a, e) { return ar() ? a : e; }

  /* ---------- أدوات ---------- */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function btn(text, cls, onClick) {
    const b = el('button', cls || 'secondary', text);
    b.type = 'button';
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toStamp(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fromStamp(s) { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12, 0, 0, 0); }
  function addDays(s, n) { const d = fromStamp(s); d.setDate(d.getDate() + n); return toStamp(d); }
  function diff(a, b) { return Math.round((fromStamp(b) - fromStamp(a)) / 86400000); }
  const DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const DAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function dayName(s) { const i = fromStamp(s).getDay(); return ar() ? DAYS_AR[i] : DAYS_EN[i]; }
  function shortDate(s) { const d = fromStamp(s); return d.getDate() + '/' + (d.getMonth() + 1); }
  function num(v) { const n = Number(v); return isFinite(n) ? n : 0; }
  function round1(v) { return Math.round(v * 100) / 100; }
  /* عدد الأيام بصيغة عربية صحيحة */
  function daysAr(n) { return n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : (n >= 3 && n <= 10) ? n + ' أيام' : n + ' يومًا'; }
  function daysTxt(n) { return ar() ? daysAr(n) : n + (n === 1 ? ' day' : ' days'); }
  function uid() { return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function sq() { return B().current(); }
  function members() { return (sq().members || []).slice(); }
  function name(email) { return B().memberName(email); }
  function today() { return B().today(); }

  /* ============================================================
     1) المباريات ووسوم MD
     ============================================================ */
  function matches() {
    return (Array.isArray(sq().matches) ? sq().matches : []).slice()
      .filter(function (m) { return m && m.date; })
      .sort(function (a, b) { return String(a.date + (a.time || '')).localeCompare(String(b.date + (b.time || ''))); });
  }
  function matchOn(stamp) { return matches().filter(function (m) { return m.date === stamp; })[0] || null; }
  function nextMatch(stamp) { return matches().filter(function (m) { return m.date >= stamp; })[0] || null; }
  function prevMatch(stamp) { const l = matches().filter(function (m) { return m.date < stamp; }); return l[l.length - 1] || null; }

  /* وسم اليوم بالنسبة للمباريات: MD، أو MD+n (بعدها بيومين على الأكثر)، أو MD-n (قبلها بستة أيام على الأكثر) */
  function mdTag(stamp) {
    if (matchOn(stamp)) return { tag: 'MD', key: 'md' };
    const p = prevMatch(stamp), n = nextMatch(stamp);
    const after = p ? diff(p.date, stamp) : 99;
    const before = n ? diff(stamp, n.date) : 99;
    if (after <= 2 && !(before === 1)) return { tag: 'MD+' + after, key: 'p' + after, congested: before <= 3 };
    if (before <= 6) return { tag: 'MD-' + before, key: 'm' + before, congested: after <= 3 };
    if (after === 3) return { tag: 'MD+3', key: 'p3' };
    return null;
  }
  /* التركيز المقترح لكل يوم (من الأدلة على الأسبوع التدريبي حول المباراة) */
  function mdFocus(md) {
    if (!md) return '';
    if (md.key === 'md') return L('يوم المباراة', 'Match day');
    if (md.congested && md.key !== 'p1') return L('أسبوع مزدحم: استشفاء ثم تنشيط فقط، دون حمل عالٍ', 'Congested week: recovery then activation only, no high load');
    return ({
      p1: L('استشفاء لمن لعب 60 دقيقة أو أكثر، وتعويض لمن لعب أقل', 'Recovery for 60+ min players, compensation for the rest'),
      p2: L('راحة', 'Rest'),
      p3: L('عودة تدريجية بحمل خفيف', 'Light return'),
      m6: L('حمل متوسط', 'Moderate load'),
      m5: L('قوة وحمل مرتفع', 'Strength, high load'),
      m4: L('قوة وحمل مرتفع', 'Strength, high load'),
      m3: L('جري وتحمّل بحجم أكبر', 'Running and endurance volume'),
      m2: L('تكتيك بحمل متوسط', 'Tactical, moderate load'),
      m1: L('تنشيط خفيف وسرعة قصيرة', 'Light activation, short speed')
    })[md.key] || '';
  }
  function mdChip(md) {
    const c = el('span', 'sqp-md' + (md && md.key === 'md' ? ' on' : (md && md.key.charAt(0) === 'p' ? ' after' : '')), md ? md.tag : '—');
    return c;
  }
  function venueName(v) {
    return v === 'away' ? L('خارج الأرض', 'Away') : v === 'neutral' ? L('ملعب محايد', 'Neutral') : L('على أرضنا', 'Home');
  }
  function resultText(m) {
    if (m.gf === '' || m.gf === undefined || m.gf === null || m.ga === '' || m.ga === undefined || m.ga === null) return '';
    const gf = num(m.gf), ga = num(m.ga);
    const r = gf > ga ? L('فوز', 'Win') : gf < ga ? L('خسارة', 'Loss') : L('تعادل', 'Draw');
    return r + ' ' + gf + '-' + ga;
  }
  function matchRpe(m) { const r = num(m.rpe); return r > 0 ? Math.min(10, r) : 8; }
  function matchLoadOf(email, m) { const mins = num((m.mins || {})[email]); return mins > 0 ? Math.round(mins * matchRpe(m)) : 0; }

  async function saveMatches(list) {
    try {
      await B().saveSquad({ matches: list });
      return true;
    } catch (e) {
      B().msg(L('تعذّر الحفظ: ', 'Could not save: ') + (e && e.message || ''));
      return false;
    }
  }

  function renderMatches(pane) {
    const canEdit = B().canEdit();
    const t0 = today();
    const nx = nextMatch(t0);
    const head = el('div', 'sqp-head');
    head.appendChild(el('strong', '', L('تقويم المباريات', 'Match calendar')));
    head.appendChild(el('p', 'hint-text', nx
      ? L('المباراة القادمة أمام ', 'Next match vs ') + (nx.opponent || L('خصم غير محدد', 'TBD')) + ' · ' + dayName(nx.date) + ' ' + shortDate(nx.date) + (nx.time ? ' ' + nx.time : '') + ' · ' + (diff(t0, nx.date) === 0 ? L('اليوم', 'today') : (L('بعد ', 'in ') + daysTxt(diff(t0, nx.date))))
      : L('لا توجد مباراة قادمة مسجلة. أضف المباريات ليُبنى كل أسبوع حولها تلقائيًا.', 'No upcoming match. Add matches so each week is built around them.')));
    pane.appendChild(head);

    /* الأيام الأربعة عشر القادمة بوسومها */
    const strip = el('div', 'sqp-strip');
    for (let i = 0; i < 14; i++) {
      const s = addDays(t0, i);
      const md = mdTag(s);
      const m = matchOn(s);
      const row = el('div', 'sqp-day' + (i === 0 ? ' now' : '') + (m ? ' match' : ''));
      const left = el('div', 'sqp-day-date');
      left.appendChild(el('b', '', dayName(s)));
      left.appendChild(el('span', '', shortDate(s)));
      const mid = el('div', 'sqp-day-main');
      const title = m ? (L('مباراة: ', 'Match: ') + (m.opponent || '') + ' · ' + venueName(m.venue)) : (B().sessionTitle(s) || L('لا جلسة مسجلة', 'No session set'));
      mid.appendChild(el('div', 'sqp-day-title', title));
      const f = mdFocus(md);
      if (f && !m) mid.appendChild(el('div', 'sqp-day-focus', L('المقترح: ', 'Suggested: ') + f));
      row.append(left, mdChip(md), mid);
      strip.appendChild(row);
    }
    pane.appendChild(strip);

    /* إضافة مباراة */
    if (canEdit) {
      const box = el('details', 'sqp-add');
      box.appendChild(el('summary', '', L('+ إضافة مباراة', '+ Add a match')));
      const g = el('div', 'sqp-grid');
      const fDate = field(g, L('التاريخ', 'Date'), 'date', t0);
      const fTime = field(g, L('الوقت', 'Time'), 'time', '');
      const fOpp = field(g, L('الخصم', 'Opponent'), 'text', '');
      const fComp = field(g, L('البطولة أو نوع المباراة', 'Competition'), 'text', '');
      const vWrap = el('label', 'sq-field', L('المكان', 'Venue'));
      const fVenue = el('select');
      [['home', venueName('home')], ['away', venueName('away')], ['neutral', venueName('neutral')]].forEach(function (x) { const o = el('option', '', x[1]); o.value = x[0]; fVenue.appendChild(o); });
      vWrap.appendChild(fVenue);
      g.appendChild(vWrap);
      box.appendChild(g);
      box.appendChild(btn(L('حفظ المباراة', 'Save match'), 'primary', async function () {
        if (!fDate.value) return;
        const list = (sq().matches || []).slice();
        list.push({ id: uid(), date: fDate.value, time: fTime.value || '', opponent: fOpp.value.trim(), comp: fComp.value.trim(), venue: fVenue.value, gf: '', ga: '', rpe: 8, mins: {}, note: '' });
        if (await saveMatches(list)) B().rerender();
      }));
      pane.appendChild(box);
    }

    /* القائمة: القادمة ثم السابقة (الأحدث أولًا) */
    const all = matches();
    const up = all.filter(function (m) { return m.date >= t0; });
    const past = all.filter(function (m) { return m.date < t0; }).reverse();
    if (!all.length) return;
    if (up.length) { pane.appendChild(el('div', 'sqp-sub', L('المباريات القادمة', 'Upcoming'))); up.forEach(function (m) { pane.appendChild(matchCard(m, canEdit)); }); }
    if (past.length) { pane.appendChild(el('div', 'sqp-sub', L('المباريات السابقة', 'Played'))); past.forEach(function (m) { pane.appendChild(matchCard(m, canEdit)); }); }
  }

  function field(parent, label, type, value) {
    const w = el('label', 'sq-field', label);
    const i = el('input');
    i.type = type;
    if (value !== undefined) i.value = value;
    w.appendChild(i);
    parent.appendChild(w);
    return i;
  }

  function matchCard(m, canEdit) {
    const card = el('details', 'sqp-card');
    const sum = el('summary');
    sum.appendChild(el('b', '', dayName(m.date) + ' ' + shortDate(m.date) + (m.time ? ' · ' + m.time : '')));
    sum.appendChild(el('span', '', ' · ' + (m.opponent || L('خصم غير محدد', 'TBD')) + ' · ' + venueName(m.venue) + (m.comp ? ' · ' + m.comp : '')));
    const res = resultText(m);
    if (res) sum.appendChild(el('span', 'sqp-res', ' · ' + res));
    const played = Object.keys(m.mins || {}).filter(function (e) { return num(m.mins[e]) > 0; }).length;
    if (played) sum.appendChild(el('span', 'sqp-muted', ' · ' + L(played + ' لاعبًا شاركوا', played + ' played')));
    card.appendChild(sum);

    const body = el('div', 'sqp-card-body');
    const g = el('div', 'sqp-grid');
    const fGf = field(g, L('أهدافنا', 'Our score'), 'number', m.gf);
    const fGa = field(g, L('أهداف الخصم', 'Their score'), 'number', m.ga);
    const fRpe = field(g, L('مجهود المباراة RPE (1-10)', 'Match RPE (1-10)'), 'number', m.rpe || 8);
    fRpe.min = 1; fRpe.max = 10;
    body.appendChild(g);
    body.appendChild(el('p', 'hint-text', L('سجّل دقائق لعب كل لاعب. حمل المباراة = الدقائق × مجهود المباراة، ويدخل في حساب الأحمال.', 'Enter each player\'s minutes. Match load = minutes × match RPE, and counts in the load figures.')));
    const minsBox = el('div', 'sqp-mins');
    const inputs = {};
    members().sort(function (a, b) { return name(a).localeCompare(name(b)); }).forEach(function (email) {
      const r = el('label', 'sqp-min-row');
      r.appendChild(el('span', '', name(email)));
      const i = el('input');
      i.type = 'number'; i.min = 0; i.max = 150; i.placeholder = '0';
      i.value = num((m.mins || {})[email]) || '';
      i.disabled = !canEdit;
      inputs[email] = i;
      r.appendChild(i);
      minsBox.appendChild(r);
    });
    body.appendChild(minsBox);
    const fNote = el('textarea');
    fNote.placeholder = L('ملاحظات المباراة', 'Match notes');
    fNote.value = m.note || '';
    fNote.disabled = !canEdit;
    body.appendChild(fNote);

    /* ما بعد المباراة: من يحتاج استشفاء ومن يحتاج تعويضًا */
    if (played || m.date <= today()) {
      const rec = [], comp = [];
      members().forEach(function (e) { (num((m.mins || {})[e]) >= 60 ? rec : comp).push(name(e)); });
      const after = el('div', 'sqp-after');
      after.appendChild(el('b', '', L('يوم MD+1 (' + shortDate(addDays(m.date, 1)) + ')', 'MD+1 (' + shortDate(addDays(m.date, 1)) + ')')));
      after.appendChild(el('p', '', L('استشفاء: ', 'Recovery: ') + (rec.join('، ') || '—')));
      after.appendChild(el('p', '', L('جلسة تعويض (لعب أقل من 60 دقيقة أو لم يشارك): ', 'Compensation (under 60 min or did not play): ') + (comp.join('، ') || '—')));
      body.appendChild(after);
    }

    if (canEdit) {
      const row = el('div', 'sqp-actions');
      row.appendChild(btn(L('حفظ', 'Save'), 'primary', async function () {
        const list = (sq().matches || []).map(function (x) {
          if (x.id !== m.id) return x;
          const mins = {};
          Object.keys(inputs).forEach(function (e) { const v = Math.max(0, Math.min(150, num(inputs[e].value))); if (v > 0) mins[e] = v; });
          return Object.assign({}, x, { gf: fGf.value === '' ? '' : num(fGf.value), ga: fGa.value === '' ? '' : num(fGa.value), rpe: Math.max(1, Math.min(10, num(fRpe.value) || 8)), mins: mins, note: fNote.value.trim() });
        });
        if (await saveMatches(list)) { B().msg(L('حُفظت المباراة.', 'Match saved.')); B().rerender(); }
      }));
      row.appendChild(btn(L('حذف المباراة', 'Delete match'), 'secondary danger', async function () {
        if (!window.confirm(L('هل تريد حذف هذه المباراة؟', 'Delete this match?'))) return;
        const list = (sq().matches || []).filter(function (x) { return x.id !== m.id; });
        if (await saveMatches(list)) B().rerender();
      }));
      body.appendChild(row);
    }
    card.appendChild(body);
    return card;
  }

  /* ============================================================
     2) الأحمال
     ============================================================ */
  /* حمل كل يوم للاعب: جلسات التدريب (sRPE) + المباريات */
  function dailyLoads(email, from, to) {
    const map = {};
    B().logs().forEach(function (l) {
      if (l.email !== email || !l.date || l.date < from || l.date > to) return;
      map[l.date] = (map[l.date] || 0) + num(l.load);
    });
    matches().forEach(function (m) {
      if (m.date < from || m.date > to) return;
      const ml = matchLoadOf(email, m);
      if (ml) map[m.date] = (map[m.date] || 0) + ml;
    });
    const out = [];
    for (let s = from; s <= to; s = addDays(s, 1)) out.push(map[s] || 0);
    return out;
  }
  function playerStats(email) {
    const t0 = today();
    const from = addDays(t0, -119);
    const d = dailyLoads(email, from, t0);
    const sum = function (a) { return a.reduce(function (s, x) { return s + x; }, 0); };
    const last7 = d.slice(-7), last28 = d.slice(-28);
    const acute = sum(last7), chronic = sum(last28) / 4;
    const acwr = chronic > 0 ? acute / chronic : null;
    /* EWMA: حاد 7 أيام، ومزمن 28 يومًا */
    const la = 2 / (7 + 1), lc = 2 / (28 + 1);
    let ea = 0, ec = 0;
    d.forEach(function (x) { ea = x * la + (1 - la) * ea; ec = x * lc + (1 - lc) * ec; });
    const ewma = ec > 0 ? ea / ec : null;
    const mean = acute / 7;
    const sd = Math.sqrt(last7.reduce(function (s, x) { return s + (x - mean) * (x - mean); }, 0) / 7);
    const monotony = sd > 0 ? mean / sd : null;
    const strain = monotony !== null ? acute * monotony : null;
    let flag = 'ok';
    const r = ewma !== null ? ewma : acwr;
    if (r !== null && r > 1.5) flag = 'high';
    else if (r !== null && r < 0.8 && chronic > 0) flag = 'low';
    if (monotony !== null && monotony > 2 && flag === 'ok') flag = 'mono';
    return { acute: Math.round(acute), chronic: Math.round(chronic), acwr: acwr, ewma: ewma, monotony: monotony, strain: strain, flag: flag };
  }
  function flagText(f) {
    return ({ high: L('ارتفاع مفاجئ في الحمل', 'Sudden load spike'), low: L('حمل أقل من المعتاد', 'Below usual load'), mono: L('تدريب متشابه كل يوم (رتابة عالية)', 'High monotony'), ok: L('ضمن المعتاد', 'Normal range') })[f];
  }

  /* أسابيع الرسم: مرتبطة ببداية المخطط الموسمي إن وُجد */
  function weekAnchor() {
    const ps = B().planStart();
    if (ps) return ps;
    const t0 = today();
    const back = (fromStamp(t0).getDay() + 1) % 7; /* بداية الأسبوع السبت */
    return addDays(t0, -back);
  }
  function weekIndex(anchor, s) { return Math.floor(diff(anchor, s) / 7); }

  function teamWeeks() {
    const anchor = weekAnchor();
    const t0 = today();
    const cur = weekIndex(anchor, t0);
    const flat = B().planWeeks();
    const first = Math.max(flat.length ? 0 : -Infinity, cur - 11);
    const last = cur + 4;
    const ms = members();
    const rows = [];
    for (let w = first; w <= last; w++) {
      const from = addDays(anchor, w * 7), to = addDays(from, 6);
      let actual = null;
      if (from <= t0 && ms.length) {
        const upto = to < t0 ? to : t0;
        actual = ms.reduce(function (s, e) { return s + dailyLoads(e, from, upto).reduce(function (a, x) { return a + x; }, 0); }, 0) / ms.length;
      }
      const pw = w >= 0 && w < flat.length ? flat[w] : null;
      const planned = pw ? num(pw.week.load) : null;
      const nMatches = matches().filter(function (m) { return m.date >= from && m.date <= to; }).length;
      rows.push({ w: w, from: from, to: to, actual: actual, planned: planned, current: w === cur, matches: nMatches, type: pw ? pw.week.type : '' });
    }
    /* معايرة: كل درجة من 1-10 تساوي كم وحدة حمل في هذا الفريق؟ */
    let sa = 0, sp = 0;
    rows.forEach(function (r) { if (!r.current && r.actual && r.planned) { sa += r.actual; sp += r.planned; } });
    const k = sp > 0 ? sa / sp : null;
    rows.forEach(function (r) { r.plannedAU = (k && r.planned) ? r.planned * k : null; });
    return { rows: rows, k: k };
  }

  function svgEl(tag, attrs) {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach(function (a) { n.setAttribute(a, attrs[a]); });
    return n;
  }

  function loadChart(rows, k) {
    const W = 640, H = 230, pl = 40, pr = 12, pt = 14, pb = 34;
    const hasPlan = rows.some(function (r) { return r.planned; });
    const vals = rows.map(function (r) { return Math.max(r.actual || 0, k ? (r.plannedAU || 0) : 0); });
    const maxA = Math.max(1, Math.max.apply(null, vals));
    const n = rows.length;
    const bw = (W - pl - pr) / n;
    const y = function (v) { return pt + (H - pt - pb) * (1 - v / maxA); };
    /* بلا معايرة: الخط المخطط على مقياس 1-10 مستقل */
    const yP = function (r) { return k ? y(r.plannedAU) : pt + (H - pt - pb) * (1 - r.planned / 10); };
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'sqp-chart', role: 'img', 'aria-label': L('الحمل المخطط مقابل الفعلي لكل أسبوع', 'Planned vs actual weekly load') });
    for (let i = 0; i <= 4; i++) {
      const v = maxA * i / 4, yy = y(v);
      svg.appendChild(svgEl('line', { x1: pl, x2: W - pr, y1: yy, y2: yy, class: 'grid' }));
      const tx = svgEl('text', { x: pl - 6, y: yy + 4, 'text-anchor': 'end', class: 'ax' });
      tx.textContent = String(Math.round(v));
      svg.appendChild(tx);
    }
    rows.forEach(function (r, i) {
      const x = pl + i * bw;
      if (r.actual !== null) {
        const top = y(r.actual);
        const rect = svgEl('rect', { x: x + bw * 0.18, y: top, width: bw * 0.64, height: Math.max(0, y(0) - top), rx: 3, class: 'bar' + (r.current ? ' cur' : '') });
        const ti = svgEl('title');
        ti.textContent = shortDate(r.from) + ': ' + Math.round(r.actual) + (r.planned ? ' / ' + L('المخطط ', 'planned ') + r.planned + '/10' : '');
        rect.appendChild(ti);
        svg.appendChild(rect);
      }
      if (r.matches) {
        const c = svgEl('circle', { cx: x + bw / 2, cy: H - pb + 7, r: 3, class: 'mdot' });
        svg.appendChild(c);
      }
      if (i % 2 === 0 || r.current) {
        const tx = svgEl('text', { x: x + bw / 2, y: H - 8, 'text-anchor': 'middle', class: 'ax' + (r.current ? ' cur' : '') });
        tx.textContent = shortDate(r.from);
        svg.appendChild(tx);
      }
    });
    if (hasPlan) {
      let d = '';
      rows.forEach(function (r, i) {
        if (!r.planned) return;
        const x = pl + i * bw + bw / 2;
        d += (d ? ' L ' : 'M ') + x + ' ' + yP(r);
      });
      svg.appendChild(svgEl('path', { d: d, class: 'pline' }));
      rows.forEach(function (r, i) { if (r.planned) svg.appendChild(svgEl('circle', { cx: pl + i * bw + bw / 2, cy: yP(r), r: 3.5, class: 'pdot' })); });
    }
    return svg;
  }

  let loadPlayer = '';
  function renderLoad(pane) {
    const head = el('div', 'sqp-head');
    head.appendChild(el('strong', '', L('الحمل المخطط مقابل الفعلي', 'Planned vs actual load')));
    pane.appendChild(head);
    const tw = teamWeeks();
    const hasPlan = tw.rows.some(function (r) { return r.planned; });
    const legend = el('div', 'sqp-legend');
    legend.appendChild(el('span', 'lg-bar', L('الحمل الفعلي (متوسط اللاعب: تدريب + مباريات)', 'Actual (avg per player: training + matches)')));
    if (hasPlan) legend.appendChild(el('span', 'lg-line', tw.k ? L('الحمل المخطط محوّلًا إلى وحدات الفريق', 'Planned, in team units') : L('الحمل المخطط (1-10)', 'Planned (1-10)')));
    legend.appendChild(el('span', 'lg-dot', L('أسبوع فيه مباراة', 'Match week')));
    pane.appendChild(legend);
    pane.appendChild(loadChart(tw.rows, tw.k));
    if (!hasPlan) pane.appendChild(el('p', 'hint-text', L('لا يوجد مخطط موسمي لهذا الفريق بعد، لذلك يظهر الحمل الفعلي وحده. أنشئ المخطط من تبويب «الموسم» ليظهر الخط المخطط.', 'No season plan yet, so only actual load shows. Create one from the Season tab to see the planned line.')));
    else if (!tw.k) pane.appendChild(el('p', 'hint-text', L('يظهر المخطط بدرجته من 10 إلى أن تكتمل بيانات أسبوع واحد على الأقل، ثم يُحوَّل إلى وحدات الفريق للمقارنة المباشرة.', 'The plan shows on its 1-10 scale until at least one week of data exists, then converts to team units.')));

    /* آخر 4 أسابيع: نسبة الفعلي إلى المخطط */
    const recent = tw.rows.filter(function (r) { return r.actual !== null; }).slice(-4).reverse();
    if (recent.length && hasPlan && tw.k) {
      const tb = el('table', 'sqp-table');
      const hr = el('tr');
      [L('الأسبوع', 'Week'), L('المخطط', 'Planned'), L('الفعلي', 'Actual'), L('النسبة', 'Ratio')].forEach(function (h) { hr.appendChild(el('th', '', h)); });
      tb.appendChild(hr);
      recent.forEach(function (r) {
        const tr = el('tr');
        tr.appendChild(el('td', '', shortDate(r.from) + (r.current ? L(' (الحالي حتى اليوم)', ' (so far)') : '')));
        tr.appendChild(el('td', '', r.planned ? r.planned + '/10' : '—'));
        tr.appendChild(el('td', '', String(Math.round(r.actual))));
        /* الأسبوع الحالي يُقارن بالجزء المنقضي منه فقط */
        const share = r.current ? Math.min(7, diff(r.from, today()) + 1) / 7 : 1;
        const pct = (r.plannedAU && !(r.current && !r.actual)) ? Math.round(r.actual / (r.plannedAU * share) * 100) : null;
        tr.appendChild(el('td', pct === null ? '' : (pct > 120 ? 'warn' : pct < 80 ? 'low' : 'okc'), pct === null ? '—' : pct + '%'));
        tb.appendChild(tr);
      });
      pane.appendChild(tb);
    }

    /* مؤشرات كل لاعب */
    pane.appendChild(el('div', 'sqp-sub', L('مؤشرات اللاعبين (آخر 7 و28 يومًا)', 'Players (last 7 and 28 days)')));
    const tb = el('table', 'sqp-table');
    const hr = el('tr');
    [L('اللاعب', 'Player'), L('حاد', 'Acute'), L('مزمن', 'Chronic'), 'ACWR', 'EWMA', L('الرتابة', 'Monotony'), L('الإجهاد', 'Strain')].forEach(function (h) { hr.appendChild(el('th', '', h)); });
    tb.appendChild(hr);
    const rows = members().map(function (e) { return { e: e, s: playerStats(e) }; })
      .sort(function (a, b) { return (b.s.ewma || 0) - (a.s.ewma || 0); });
    rows.forEach(function (x) {
      const tr = el('tr', 'click f-' + x.s.flag + (loadPlayer === x.e ? ' on' : ''));
      tr.title = flagText(x.s.flag);
      tr.appendChild(el('td', '', name(x.e)));
      tr.appendChild(el('td', '', String(x.s.acute)));
      tr.appendChild(el('td', '', String(x.s.chronic)));
      tr.appendChild(el('td', '', x.s.acwr === null ? '—' : String(round1(x.s.acwr))));
      tr.appendChild(el('td', '', x.s.ewma === null ? '—' : String(round1(x.s.ewma))));
      tr.appendChild(el('td', '', x.s.monotony === null ? '—' : String(round1(x.s.monotony))));
      tr.appendChild(el('td', '', x.s.strain === null ? '—' : String(Math.round(x.s.strain))));
      tr.addEventListener('click', function () { loadPlayer = loadPlayer === x.e ? '' : x.e; B().rerender(); });
      tb.appendChild(tr);
    });
    pane.appendChild(tb);
    pane.appendChild(el('p', 'hint-text', L('الأحمر: ارتفاع مفاجئ (أكثر من 1.5). الأصفر: رتابة أعلى من 2. الأزرق: حمل أقل من المعتاد (أقل من 0.8). هذه إشارات للمتابعة وليست حكمًا قاطعًا، فالأدلة العلمية على ACWR محدودة. اضغط على لاعب لترى منحناه.', 'Red: spike (over 1.5). Amber: monotony over 2. Blue: below usual (under 0.8). These are prompts to check, not verdicts: the evidence on ACWR is limited. Tap a player for their curve.')));
    if (loadPlayer && members().indexOf(loadPlayer) !== -1) pane.appendChild(playerCurve(loadPlayer));
  }

  /* منحنى لاعب: حمله الأسبوعي آخر 12 أسبوعًا + منحنى EWMA ACWR بنطاق 0.8-1.3 */
  function playerCurve(email) {
    const box = el('div', 'sqp-player');
    box.appendChild(el('b', '', name(email)));
    const t0 = today();
    const days = 84;
    const from = addDays(t0, -(days - 1) - 120);
    const d = dailyLoads(email, from, t0);
    const la = 2 / 8, lc = 2 / 29;
    let ea = 0, ec = 0;
    const ratio = [];
    d.forEach(function (x) { ea = x * la + (1 - la) * ea; ec = x * lc + (1 - lc) * ec; ratio.push(ec > 0 ? ea / ec : null); });
    const tail = d.slice(-days), rt = ratio.slice(-days);
    const weeks = [];
    for (let i = 0; i < days; i += 7) weeks.push(tail.slice(i, i + 7).reduce(function (s, x) { return s + x; }, 0));
    const W = 640, H = 200, pl = 40, pr = 34, pt = 12, pb = 26;
    const maxW = Math.max(1, Math.max.apply(null, weeks));
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'sqp-chart', role: 'img', 'aria-label': L('الحمل الأسبوعي ومنحنى ACWR', 'Weekly load and ACWR curve') });
    const iw = W - pl - pr, ih = H - pt - pb;
    const yR = function (v) { return pt + ih * (1 - Math.min(2.2, v) / 2.2); };
    svg.appendChild(svgEl('rect', { x: pl, y: yR(1.3), width: iw, height: yR(0.8) - yR(1.3), class: 'band' }));
    weeks.forEach(function (v, i) {
      const bw = iw / weeks.length;
      const top = pt + ih * (1 - v / maxW);
      svg.appendChild(svgEl('rect', { x: pl + i * bw + bw * 0.2, y: top, width: bw * 0.6, height: pt + ih - top, rx: 3, class: 'bar soft' }));
      if (i % 2 === 0) { const tx = svgEl('text', { x: pl + i * bw + bw / 2, y: H - 8, 'text-anchor': 'middle', class: 'ax' }); tx.textContent = shortDate(addDays(t0, -(days - 1) + i * 7)); svg.appendChild(tx); }
    });
    let p = '';
    rt.forEach(function (v, i) { if (v === null) return; const x = pl + iw * i / (days - 1); p += (p ? ' L ' : 'M ') + x.toFixed(1) + ' ' + yR(v).toFixed(1); });
    if (p) svg.appendChild(svgEl('path', { d: p, class: 'rline' }));
    [0.8, 1.3, 1.5].forEach(function (v) { const tx = svgEl('text', { x: W - pr + 4, y: yR(v) + 4, class: 'ax' }); tx.textContent = String(v); svg.appendChild(tx); });
    const tx = svgEl('text', { x: pl - 6, y: pt + 10, 'text-anchor': 'end', class: 'ax' }); tx.textContent = String(Math.round(maxW)); svg.appendChild(tx);
    box.appendChild(svg);
    box.appendChild(el('p', 'hint-text', L('الأعمدة: حمل كل أسبوع. الخط: ACWR بطريقة EWMA، والشريط الأخضر هو النطاق 0.8 إلى 1.3.', 'Bars: weekly load. Line: EWMA ACWR; the green band is 0.8 to 1.3.')));
    return box;
  }

  /* ============================================================
     3) الجاهزية: العافية والتوافر والإصابات
     ============================================================ */
  const WQ = [
    { k: 'sleep', ar: 'النوم', en: 'Sleep', lo: ['سيئ جدًا', 'Very poor'], hi: ['ممتاز', 'Excellent'] },
    { k: 'energy', ar: 'الطاقة', en: 'Energy', lo: ['منهك جدًا', 'Exhausted'], hi: ['نشيط جدًا', 'Very fresh'] },
    { k: 'soreness', ar: 'ألم العضلات', en: 'Muscle soreness', lo: ['ألم شديد', 'Very sore'], hi: ['لا ألم', 'None'] },
    { k: 'stress', ar: 'الضغط النفسي', en: 'Stress', lo: ['مرتفع جدًا', 'Very high'], hi: ['مرتاح', 'Relaxed'] },
    { k: 'mood', ar: 'المزاج', en: 'Mood', lo: ['سيئ جدًا', 'Very low'], hi: ['ممتاز', 'Great'] }
  ];
  function wLog(email, stamp) {
    const d = stamp || today();
    const pick = function (l) { return l.email === email && l.date === d && l.wellness; };
    const rows = B().readiness ? B().readiness() : [];
    return rows.filter(pick)[0] || B().logs().filter(pick)[0] || null;
  }
  function wScore(w) { if (!w) return null; let s = 0; for (let i = 0; i < WQ.length; i++) { const v = num(w[WQ[i].k]); if (!v) return null; s += v; } return s; }
  function wBand(w) {
    const s = wScore(w);
    if (s === null) return '';
    const low = WQ.some(function (q) { return num(w[q.k]) === 1; });
    if (s <= 13) return 'red';
    if (s <= 18 || low) return 'amber';
    return 'green';
  }
  function wLowItems(w) { return WQ.filter(function (q) { return num(w[q.k]) <= 2; }).map(function (q) { return q[ar() ? 'ar' : 'en']; }); }

  const AV = { ok: ['متاح', 'Available'], mod: ['متاح بتعديل', 'Modified'], out: ['غير متاح', 'Unavailable'] };
  function avOf(email) {
    const a = (B().availability ? B().availability() : {})[email] || (sq().availability || {})[email];
    return a && AV[a.s] ? a : { s: 'ok' };
  }
  function avName(s) { return (AV[s] || AV.ok)[ar() ? 0 : 1]; }

  const RTP = [
    { id: 'treat', ar: 'علاج', en: 'Treatment' },
    { id: 'rehab', ar: 'تأهيل', en: 'Rehab' },
    { id: 'solo', ar: 'تدريب منفرد', en: 'Individual training' },
    { id: 'team', ar: 'تدريب مع الفريق', en: 'Team training' },
    { id: 'ready', ar: 'جاهز للمباريات', en: 'Match ready' },
    { id: 'closed', ar: 'أُغلقت الحالة', en: 'Closed' }
  ];

  function wellnessForm(pane) {
    const me = B().me();
    const ex = wLog(me);
    const box = el('div', 'sqp-well');
    if (ex && !box.dataset.edit) {
      const s = wScore(ex.wellness);
      box.appendChild(el('b', '', L('سجّلت جاهزيتك اليوم', 'Readiness logged today') + (s !== null ? ' · ' + s + '/25' : '')));
      box.appendChild(btn(L('تعديل', 'Edit'), 'link', function () { box.innerHTML = ''; buildForm(box, ex.wellness); }));
      pane.appendChild(box);
      return;
    }
    buildForm(box, null);
    pane.appendChild(box);
  }
  function buildForm(box, prev) {
    const vals = Object.assign({}, prev || {});
    box.appendChild(el('b', '', L('جاهزيتك صباح اليوم', 'Your readiness this morning')));
    box.appendChild(el('p', 'hint-text', L('خمسة أسئلة في أقل من دقيقة، يراها الجهاز الفني وحده قبل التمرين ولا تظهر لزملائك.', 'Five quick questions. Only your coaching staff see them, not your teammates.')));
    WQ.forEach(function (q) {
      const row = el('div', 'sqp-q');
      row.appendChild(el('span', 'sqp-q-name', q[ar() ? 'ar' : 'en']));
      const scale = el('div', 'sqp-scale');
      for (let v = 1; v <= 5; v++) {
        const b = btn(String(v), 'sqp-v' + (num(vals[q.k]) === v ? ' on' : ''), function () {
          vals[q.k] = v;
          Array.prototype.forEach.call(scale.children, function (c) { c.classList.toggle('on', c === b); });
        });
        scale.appendChild(b);
      }
      row.appendChild(scale);
      row.appendChild(el('span', 'sqp-q-ends', q.lo[ar() ? 0 : 1] + ' ← → ' + q.hi[ar() ? 0 : 1]));
      box.appendChild(row);
    });
    box.appendChild(btn(L('حفظ', 'Save'), 'primary', async function () {
      const missing = WQ.filter(function (q) { return !num(vals[q.k]); });
      if (missing.length) { B().msg(L('أجب عن كل الأسئلة الخمسة.', 'Answer all five questions.')); return; }
      const w = {}; WQ.forEach(function (q) { w[q.k] = num(vals[q.k]); });
      w.at = new Date().toISOString();
      try {
        await B().saveReadiness(today(), B().me(), w);
        B().msg(L('شكرًا، وصلت إجابتك للمدرب.', 'Thanks, your coach can see it.'));
        B().rerender();
      } catch (e) { B().msg(L('تعذّر الحفظ: ', 'Could not save: ') + (e && e.message || '')); }
    }));
  }

  /* شريط اليوم: وسم MD والمباراة القادمة، واستبيان اللاعب أو ملخص المدرب */
  function todayExtra(pane) {
    if (!B() || !sq()) return;
    const t0 = today();
    const md = mdTag(t0);
    const nx = nextMatch(t0);
    if (md || nx) {
      const line = el('div', 'sqp-todayline');
      if (md) line.appendChild(mdChip(md));
      const txt = [];
      const f = mdFocus(md);
      if (f) txt.push(f);
      if (nx && nx.date !== t0) txt.push(L('المباراة القادمة أمام ', 'Next: vs ') + (nx.opponent || '—') + ' ' + dayName(nx.date) + ' ' + shortDate(nx.date));
      line.appendChild(el('span', '', txt.join(' · ')));
      pane.appendChild(line);
    }
    if (!B().isCoach()) {
      const a = avOf(B().me());
      if (a.s !== 'ok') pane.appendChild(el('p', 'sqp-av-note av-' + a.s, L('حالتك عند المدرب: ', 'Your status: ') + avName(a.s) + (a.until ? L(' حتى ', ' until ') + shortDate(a.until) : '')));
      wellnessForm(pane);
      return;
    }
    const ms = members();
    const answered = ms.filter(function (e) { return wLog(e); });
    const red = answered.filter(function (e) { return wBand(wLog(e).wellness) === 'red'; });
    const out = ms.filter(function (e) { return avOf(e).s !== 'ok'; });
    const s = el('div', 'sqp-todaysum');
    s.appendChild(el('span', '', L('أجاب عن استبيان الجاهزية ', 'Readiness answered: ') + answered.length + '/' + ms.length));
    if (red.length) s.appendChild(el('span', 'red', L('جاهزية منخفضة: ', 'Low readiness: ') + red.map(name).join('، ')));
    if (out.length) s.appendChild(el('span', 'amber', L('غير متاح أو بتعديل: ', 'Out or modified: ') + out.map(function (e) { return name(e) + ' (' + avName(avOf(e).s) + ')'; }).join('، ')));
    pane.appendChild(s);
  }

  /* علامة صغيرة بجانب اسم اللاعب في لوحة اليوم (للمدرب فقط) */
  function boardChip(email) {
    if (!B() || !B().isCoach()) return null;
    const wrap = el('span', 'sqp-chips');
    const a = avOf(email);
    if (a.s !== 'ok') wrap.appendChild(el('span', 'sqp-chip av-' + a.s, avName(a.s)));
    const w = wLog(email);
    if (w) { const sc = wScore(w.wellness); wrap.appendChild(el('span', 'sqp-chip w-' + wBand(w.wellness), L('الجاهزية ', 'Ready ') + sc + '/25')); }
    else wrap.appendChild(el('span', 'sqp-chip w-none', L('لم يُجب', 'No answer')));
    return wrap;
  }

  function spark(email) {
    const pts = [];
    for (let i = 13; i >= 0; i--) { const w = wLog(email, addDays(today(), -i)); pts.push(w ? wScore(w.wellness) : null); }
    if (pts.filter(function (x) { return x !== null; }).length < 2) return null;
    const W = 90, H = 24;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'sqp-spark' });
    let d = '';
    pts.forEach(function (v, i) { if (v === null) return; const x = W * i / 13, y = H - 2 - (H - 4) * (v - 5) / 20; d += (d ? ' L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1); });
    svg.appendChild(svgEl('path', { d: d, class: 'rline' }));
    return svg;
  }

  async function saveAvailability(email, patch) {
    const rec = Object.assign({}, avOf(email), patch, { at: new Date().toISOString(), by: B().me() });
    try { await B().saveAvailability(email, rec); return true; }
    catch (e) { B().msg(L('تعذّر الحفظ: ', 'Could not save: ') + (e && e.message || '')); return false; }
  }

  function renderHealth(pane) {
    const canEdit = B().canEdit();
    const head = el('div', 'sqp-head');
    head.appendChild(el('strong', '', L('جاهزية اللاعبين اليوم', 'Player readiness today')));
    const ms = members().sort(function (a, b) {
      const sa = wLog(a) ? wScore(wLog(a).wellness) : 99, sb = wLog(b) ? wScore(wLog(b).wellness) : 99;
      return sa - sb;
    });
    const missing = ms.filter(function (e) { return !wLog(e); });
    head.appendChild(el('p', 'hint-text', L('أجاب ', 'Answered ') + (ms.length - missing.length) + '/' + ms.length + (missing.length ? L(' · لم يُجب: ', ' · Not yet: ') + missing.map(name).join('، ') : '')));
    pane.appendChild(head);

    ms.forEach(function (email) {
      const row = el('div', 'sqp-hrow');
      const top = el('div', 'sqp-hrow-top');
      top.appendChild(el('b', '', name(email)));
      const w = wLog(email);
      if (w) {
        top.appendChild(el('span', 'sqp-chip w-' + wBand(w.wellness), wScore(w.wellness) + '/25'));
        const lows = wLowItems(w.wellness);
        if (lows.length) top.appendChild(el('span', 'sqp-muted', L('منخفض: ', 'Low: ') + lows.join('، ')));
      } else top.appendChild(el('span', 'sqp-chip w-none', L('لم يُجب', 'No answer')));
      const sp = spark(email);
      if (sp) top.appendChild(sp);
      row.appendChild(top);
      const a = avOf(email);
      const avRow = el('div', 'sqp-avrow');
      if (canEdit) {
        const sel = el('select');
        Object.keys(AV).forEach(function (k) { const o = el('option', '', avName(k)); o.value = k; sel.appendChild(o); });
        sel.value = a.s;
        const until = el('input');
        until.type = 'date';
        until.value = a.until || '';
        until.title = L('متوقع العودة', 'Expected back');
        until.classList.toggle('hidden', a.s === 'ok');
        sel.addEventListener('change', async function () {
          until.classList.toggle('hidden', sel.value === 'ok');
          if (await saveAvailability(email, { s: sel.value, until: sel.value === 'ok' ? '' : until.value })) B().msg(L('حُفظت الحالة.', 'Status saved.'));
        });
        until.addEventListener('change', function () { saveAvailability(email, { s: sel.value, until: until.value }); });
        avRow.append(el('span', 'sqp-muted', L('الحالة:', 'Status:')), sel, until);
      } else avRow.appendChild(el('span', 'sqp-chip av-' + a.s, avName(a.s) + (a.until ? L(' حتى ', ' until ') + shortDate(a.until) : '')));
      row.appendChild(avRow);
      pane.appendChild(row);
    });

    /* الإصابات المبلّغ عنها من الفريق ومراحل العودة */
    pane.appendChild(el('div', 'sqp-sub', L('الإصابات ومراحل العودة للملعب', 'Injuries and return to play')));
    const box = el('div', 'sqp-inj');
    box.appendChild(el('p', 'hint-text', L('جارٍ التحميل...', 'Loading...')));
    pane.appendChild(box);
    B().squadInjuries().then(function (list) {
      box.innerHTML = '';
      if (!list.length) { box.appendChild(el('p', 'hint-text', L('لا توجد إصابات مبلّغ عنها من لاعبي الفريق. يبلّغ اللاعب من زر الإصابة في تبويب «اليوم».', 'No injuries reported by squad players. Players report from the injury button on the Today tab.'))); return; }
      const open = list.filter(function (r) { return r.rtp !== 'closed'; });
      const closed = list.filter(function (r) { return r.rtp === 'closed'; });
      open.concat(closed).forEach(function (r) {
        const c = el('div', 'sqp-injrow' + (r.rtp === 'closed' ? ' closed' : ''));
        const t = el('div', 'sqp-hrow-top');
        t.appendChild(el('b', '', r.clientName || name(r.clientEmail)));
        t.appendChild(el('span', 'sqp-muted', (r.bodyParts || []).map(B().partName).join('، ') + ' · ' + shortDate(String(r.createdAt || '').slice(0, 10)) + ' · ' + L('منذ ', '') + daysTxt(Math.max(0, diff(String(r.createdAt || today()).slice(0, 10), today()))) + L('', ' ago')));
        c.appendChild(t);
        if (r.description) c.appendChild(el('p', 'sqp-desc', r.description));
        const st = el('div', 'sqp-rtp');
        RTP.forEach(function (s, i) {
          const cur = RTP.map(function (x) { return x.id; }).indexOf(r.rtp || 'treat');
          const b = btn(s[ar() ? 'ar' : 'en'], 'sqp-step' + (i < cur ? ' done' : '') + (i === cur ? ' on' : ''), async function () {
            try {
              await B().updateInjury(r.id, { rtp: s.id, rtpAt: new Date().toISOString(), rtpBy: B().me() });
              r.rtp = s.id;
              if (s.id === 'ready' || s.id === 'closed') { if (avOf(r.clientEmail).s !== 'ok') await saveAvailability(r.clientEmail, { s: 'ok', until: '' }); }
              else if ((s.id === 'treat' || s.id === 'rehab' || s.id === 'solo') && avOf(r.clientEmail).s === 'ok') await saveAvailability(r.clientEmail, { s: 'out' });
              else if (s.id === 'team' && avOf(r.clientEmail).s === 'out') await saveAvailability(r.clientEmail, { s: 'mod' });
              B().rerender();
            } catch (e) { B().msg(L('تعذّر الحفظ: ', 'Could not save: ') + (e && e.message || '')); }
          });
          st.appendChild(b);
        });
        c.appendChild(st);
        box.appendChild(c);
      });
      box.appendChild(el('p', 'hint-text', L('تغيير المرحلة يحدّث حالة توافر اللاعب تلقائيًا: العلاج والتأهيل والتدريب المنفرد = غير متاح، والتدريب مع الفريق = متاح بتعديل، والجاهزية = متاح.', 'Changing the stage updates availability: treatment, rehab and individual = unavailable; team training = modified; match ready = available.')));
    }).catch(function () { box.innerHTML = ''; box.appendChild(el('p', 'hint-text', L('تعذّر تحميل الإصابات.', 'Could not load injuries.'))); });
  }

  /* ============================================================
     4) خط الموسم: المراحل والمباريات ونوافذ الاختبارات في خط واحد
     5) مقارنة اللاعب بنفسه بين نوافذ الاختبارات
     6) ملخص الموسم لكل لاعب
     7) التصدير: تقرير للطباعة وملف CSV يفتح في Excel
     ============================================================ */
  function testWindows() {
    return (Array.isArray(sq().testWindows) ? sq().testWindows : []).slice()
      .filter(function (w) { return w && w.date; })
      .sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
  }
  function weekInfo() { return B().planWeekInfo ? B().planWeekInfo() : []; }

  /* حدود الموسم: من بداية المخطط إلى نهايته، أو من أول بيانات إلى ثمانية أسابيع بعد اليوم */
  function seasonRange() {
    const t0 = today();
    const ps = B().planStart();
    const wi = weekInfo();
    if (ps && wi.length) return { from: ps, to: addDays(ps, wi.length * 7 - 1), plan: true };
    const dates = matches().map(function (m) { return m.date; })
      .concat(testWindows().map(function (w) { return w.date; }))
      .concat(B().logs().map(function (l) { return l.date; }).filter(Boolean));
    let from = dates.length ? dates.reduce(function (a, b) { return a < b ? a : b; }) : addDays(t0, -56);
    if (from > addDays(t0, -28)) from = addDays(t0, -28);
    let to = dates.length ? dates.reduce(function (a, b) { return a > b ? a : b; }) : t0;
    if (to < addDays(t0, 56)) to = addDays(t0, 56);
    const back = (fromStamp(from).getDay() + 1) % 7;
    return { from: addDays(from, -back), to: to, plan: false };
  }

  function timelineSvg() {
    const r = seasonRange();
    const wi = weekInfo();
    const nW = Math.max(1, Math.ceil((diff(r.from, r.to) + 1) / 7));
    const colW = 26, pl = 8, H = 150, top = 26;
    const W = pl * 2 + nW * colW;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'sqp-tl', role: 'img', 'aria-label': L('خط الموسم', 'Season timeline') });
    const t0 = today();
    const curW = Math.floor(diff(r.from, t0) / 7);
    let lastPi = null;
    for (let w = 0; w < nW; w++) {
      const x = pl + w * colW;
      const info = r.plan ? wi[w] : null;
      if (info) {
        svg.appendChild(svgEl('rect', { x: x, y: top, width: colW - 1, height: 16, fill: info.color, opacity: 0.55 }));
        if (info.pi !== lastPi) {
          const tx = svgEl('text', { x: x + 2, y: top - 6, class: 'ax lbl' });
          tx.textContent = info.period;
          svg.appendChild(tx);
          svg.appendChild(svgEl('line', { x1: x, x2: x, y1: top - 18, y2: H - 22, class: 'sep' }));
          lastPi = info.pi;
        }
        const h = info.load * 5;
        svg.appendChild(svgEl('rect', { x: x + 6, y: 96 - h, width: colW - 13, height: h, rx: 2, class: 'pbar' }));
      }
      if (w === curW) svg.appendChild(svgEl('rect', { x: x, y: top - 2, width: colW - 1, height: H - top - 20, class: 'curw' }));
      if (w % 2 === 0) { const tx = svgEl('text', { x: x + colW / 2, y: H - 6, 'text-anchor': 'middle', class: 'ax' }); tx.textContent = shortDate(addDays(r.from, w * 7)); svg.appendChild(tx); }
    }
    matches().forEach(function (m) {
      const d = diff(r.from, m.date);
      if (d < 0 || d > nW * 7) return;
      const x = pl + Math.floor(d / 7) * colW + colW / 2;
      const c = svgEl('circle', { cx: x, cy: 112, r: 5, class: 'mdot2' });
      const ti = svgEl('title'); ti.textContent = shortDate(m.date) + ' ' + (m.opponent || '') + (resultText(m) ? ' · ' + resultText(m) : ''); c.appendChild(ti);
      svg.appendChild(c);
    });
    testWindows().forEach(function (tw) {
      const d = diff(r.from, tw.date);
      if (d < 0 || d > nW * 7) return;
      const x = pl + Math.floor(d / 7) * colW + colW / 2;
      const p = svgEl('path', { d: 'M ' + (x - 6) + ' 134 L ' + (x + 6) + ' 134 L ' + x + ' 123 Z', class: 'tdot' });
      const ti = svgEl('title'); ti.textContent = shortDate(tw.date) + ' ' + (tw.name || L('نافذة اختبارات', 'Test window')); p.appendChild(ti);
      svg.appendChild(p);
    });
    return svg;
  }

  /* نتيجة اللاعب في نافذة: أقرب نتيجة إلى تاريخها في حدود 10 أيام */
  function testValues(testId) {
    const out = {};
    B().logs().forEach(function (l) {
      if (!l.tests || l.tests[testId] === undefined || l.tests[testId] === '' || l.tests[testId] === null) return;
      const v = Number(l.tests[testId]);
      if (!isFinite(v)) return;
      (out[l.email] = out[l.email] || []).push({ date: l.date, v: v });
    });
    Object.keys(out).forEach(function (e) { out[e].sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }); });
    return out;
  }
  function nearest(list, date) {
    let best = null;
    (list || []).forEach(function (x) { const d = Math.abs(diff(x.date, date)); if (d <= 10 && (!best || d < best.d)) best = { v: x.v, d: d }; });
    return best ? best.v : null;
  }
  function testCompare(tt) {
    const vals = testValues(tt.id);
    const wins = testWindows();
    const cols = wins.length ? wins.map(function (w) { return { label: (w.name || shortDate(w.date)), date: w.date }; }) : null;
    const rows = members().map(function (e) {
      const list = vals[e] || [];
      const cells = cols ? cols.map(function (c) { return nearest(list, c.date); }) : [list.length ? list[0].v : null, list.length > 1 ? list[list.length - 1].v : null];
      const got = cells.filter(function (v) { return v !== null; });
      let change = null, better = null;
      if (got.length >= 2) {
        const a = got[0], b = got[got.length - 1];
        change = a !== 0 ? Math.round((b - a) / Math.abs(a) * 1000) / 10 : null;
        better = b === a ? null : (tt.better === 'low' ? b < a : b > a);
      }
      return { email: e, cells: cells, change: change, better: better };
    });
    return { cols: cols ? cols.map(function (c) { return c.label; }) : [L('أول نتيجة', 'First'), L('آخر نتيجة', 'Latest')], rows: rows };
  }

  function injuryDaysLost(r) {
    const start = String(r.createdAt || '').slice(0, 10);
    if (!start) return 0;
    const end = (r.rtp === 'ready' || r.rtp === 'closed') && r.rtpAt ? String(r.rtpAt).slice(0, 10) : today();
    return Math.max(0, diff(start, end));
  }
  function seasonSummary(injuries) {
    const r = seasonRange();
    const from = r.from, to = today() < r.to ? today() : r.to;
    return members().map(function (e) {
      let mp = 0, mins = 0, starts = 0;
      matches().forEach(function (m) { if (m.date < from || m.date > to) return; const n = num((m.mins || {})[e]); if (n > 0) { mp++; mins += n; if (n >= 60) starts++; } });
      let sessions = 0, load = 0;
      B().logs().forEach(function (l) { if (l.email !== e || !l.date || l.date < from || l.date > to) return; if (num(l.load) > 0) { sessions++; load += num(l.load); } });
      matches().forEach(function (m) { if (m.date >= from && m.date <= to) load += matchLoadOf(e, m); });
      const ws = [];
      for (let i = 0; i < 28; i++) { const w = wLog(e, addDays(today(), -i)); const sc = w ? wScore(w.wellness) : null; if (sc !== null) ws.push(sc); }
      const inj = (injuries || []).filter(function (x) { return x.clientEmail === e; });
      return { email: e, name: name(e), mp: mp, mins: mins, starts: starts, sessions: sessions, load: Math.round(load),
        well: ws.length ? Math.round(ws.reduce(function (a, b) { return a + b; }, 0) / ws.length * 10) / 10 : null,
        inj: inj.length, lost: inj.reduce(function (a, x) { return a + injuryDaysLost(x); }, 0), av: avName(avOf(e).s) };
    });
  }
  const SUM_HEAD = function () { return [L('اللاعب', 'Player'), L('مباريات', 'Matches'), L('دقائق', 'Minutes'), L('أساسي (60+)', 'Starts (60+)'), L('حصص تدريب', 'Sessions'), L('مجموع الحمل', 'Total load'), L('متوسط الجاهزية (28 يومًا)', 'Readiness avg (28d)'), L('إصابات', 'Injuries'), L('أيام الغياب بالإصابة', 'Days lost'), L('الحالة الآن', 'Status now')]; };
  function sumRow(x) { return [x.name, x.mp, x.mins, x.starts, x.sessions, x.load, x.well === null ? '—' : x.well, x.inj, x.lost, x.av]; }

  /* آخر أربعة أسابيع للفريق: الحمل والجاهزية والإصابات */
  function teamRecentWeeks(injuries) {
    const out = [];
    for (let k = 3; k >= 0; k--) {
      const to = addDays(today(), -7 * k), from = addDays(to, -6);
      const ms = members();
      const load = ms.length ? ms.reduce(function (s, e) { return s + dailyLoads(e, from, to).reduce(function (a, b) { return a + b; }, 0); }, 0) / ms.length : 0;
      const ws = [];
      for (let d = from; d <= to; d = addDays(d, 1)) ms.forEach(function (e) { const w = wLog(e, d); const sc = w ? wScore(w.wellness) : null; if (sc !== null) ws.push(sc); });
      const inj = (injuries || []).filter(function (x) { const c = String(x.createdAt || '').slice(0, 10); return c >= from && c <= to; }).length;
      const mt = matches().filter(function (m) { return m.date >= from && m.date <= to; });
      out.push({ label: shortDate(from) + ' - ' + shortDate(to), load: Math.round(load), well: ws.length ? Math.round(ws.reduce(function (a, b) { return a + b; }, 0) / ws.length * 10) / 10 : null, inj: inj,
        matches: mt.map(function (m) { return (m.opponent || '—') + (resultText(m) ? ' (' + resultText(m) + ')' : ''); }).join('، ') });
    }
    return out;
  }

  function table(head, rows, cls) {
    const tb = el('table', 'sqp-table' + (cls ? ' ' + cls : ''));
    const hr = el('tr');
    head.forEach(function (h) { hr.appendChild(el('th', '', h)); });
    tb.appendChild(hr);
    rows.forEach(function (r) { const tr = el('tr'); r.forEach(function (c) { tr.appendChild(el('td', '', c === null || c === undefined ? '—' : String(c))); }); tb.appendChild(tr); });
    return tb;
  }

  function downloadCsv(filename, sections) {
    const esc = function (v) { const s = v === null || v === undefined ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const lines = [];
    sections.forEach(function (sec, i) {
      if (i) lines.push('');
      lines.push(esc(sec.title));
      lines.push(sec.head.map(esc).join(','));
      sec.rows.forEach(function (r) { lines.push(r.map(esc).join(',')); });
    });
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function escHtml(s) { return String(s === null || s === undefined ? '—' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function htmlTable(head, rows) {
    return '<table><tr>' + head.map(function (h) { return '<th>' + escHtml(h) + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + escHtml(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }
  function playerLoadRows() {
    return members().map(function (e) { const s = playerStats(e); return [name(e), s.acute, s.chronic, s.acwr === null ? '—' : round1(s.acwr), s.ewma === null ? '—' : round1(s.ewma), s.monotony === null ? '—' : round1(s.monotony), s.strain === null ? '—' : Math.round(s.strain), flagText(s.flag)]; });
  }
  const LOAD_HEAD = function () { return [L('اللاعب', 'Player'), L('حمل 7 أيام', '7-day load'), L('المزمن', 'Chronic'), 'ACWR', 'EWMA', L('الرتابة', 'Monotony'), L('الإجهاد', 'Strain'), L('الإشارة', 'Flag')]; };
  const WEEK_HEAD = function () { return [L('الأسبوع', 'Week'), L('متوسط حمل اللاعب', 'Avg load per player'), L('متوسط الجاهزية من 25', 'Avg readiness /25'), L('إصابات جديدة', 'New injuries'), L('المباريات', 'Matches')]; };
  function weekRow(w) { return [w.label, w.load, w.well === null ? '—' : w.well, w.inj, w.matches || '—']; }

  function printReport(injuries) {
    const win = window.open('', '_blank');
    if (!win) { B().msg(L('اسمح بفتح النوافذ المنبثقة لطباعة التقرير.', 'Allow pop-ups to print the report.')); return; }
    const dir = ar() ? 'rtl' : 'ltr';
    const nx = nextMatch(today());
    const html = '<!doctype html><html lang="' + (ar() ? 'ar' : 'en') + '" dir="' + dir + '"><head><meta charset="utf-8"><title>' + escHtml(sq().name) + '</title>' +
      '<style>body{font-family:Tahoma,Arial,sans-serif;margin:24px;color:#111}h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:20px 0 6px}p{margin:2px 0;color:#444;font-size:12px}table{border-collapse:collapse;width:100%;font-size:12px}th,td{border:1px solid #ccc;padding:5px 6px;text-align:start}th{background:#f1f5f2}@media print{button{display:none}}</style></head><body>' +
      '<button onclick="print()">' + escHtml(L('طباعة أو حفظ PDF', 'Print or save as PDF')) + '</button>' +
      '<h1>' + escHtml(L('تقرير الفريق: ', 'Team report: ') + sq().name) + '</h1>' +
      '<p>' + escHtml(L('تاريخ التقرير: ', 'Date: ') + today() + (nx ? L(' · المباراة القادمة أمام ', ' · Next match vs ') + (nx.opponent || '—') + ' ' + nx.date : '')) + '</p>' +
      '<h2>' + escHtml(L('آخر أربعة أسابيع', 'Last four weeks')) + '</h2>' + htmlTable(WEEK_HEAD(), teamRecentWeeks(injuries).map(weekRow)) +
      '<h2>' + escHtml(L('حمل كل لاعب الآن', 'Player load now')) + '</h2>' + htmlTable(LOAD_HEAD(), playerLoadRows()) +
      '<h2>' + escHtml(L('ملخص الموسم حتى اليوم', 'Season to date')) + '</h2>' + htmlTable(SUM_HEAD(), seasonSummary(injuries).map(sumRow)) +
      '<p style="margin-top:14px">' + escHtml(L('مؤشرات الحمل إشارات للمتابعة وليست حكمًا قاطعًا. حمل المباراة = الدقائق × مجهود المباراة.', 'Load figures are prompts to check, not verdicts. Match load = minutes × match RPE.')) + '</p>' +
      '</body></html>';
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
  function exportCsv(injuries) {
    const weeks = teamWeeks().rows.filter(function (r) { return r.actual !== null; });
    downloadCsv((sq().name || 'team') + '-' + today() + '.csv', [
      { title: L('ملخص الموسم حتى اليوم', 'Season to date'), head: SUM_HEAD(), rows: seasonSummary(injuries).map(sumRow) },
      { title: L('حمل كل لاعب الآن', 'Player load now'), head: LOAD_HEAD(), rows: playerLoadRows() },
      { title: L('آخر أربعة أسابيع', 'Last four weeks'), head: WEEK_HEAD(), rows: teamRecentWeeks(injuries).map(weekRow) },
      { title: L('الحمل الأسبوعي للفريق', 'Weekly team load'), head: [L('بداية الأسبوع', 'Week start'), L('المخطط من 10', 'Planned /10'), L('الفعلي لمتوسط اللاعب', 'Actual avg per player'), L('مباريات', 'Matches')], rows: weeks.map(function (r) { return [r.from, r.planned || '', Math.round(r.actual), r.matches]; }) },
      { title: L('المباريات', 'Matches'), head: [L('التاريخ', 'Date'), L('الخصم', 'Opponent'), L('المكان', 'Venue'), L('النتيجة', 'Result'), L('مجهود المباراة', 'Match RPE')].concat(members().map(name)), rows: matches().map(function (m) { return [m.date, m.opponent || '', venueName(m.venue), resultText(m), matchRpe(m)].concat(members().map(function (e) { return num((m.mins || {})[e]) || ''; })); }) }
    ]);
  }

  let tlTest = '';
  function renderOverview(pane) {
    const canEdit = B().canEdit();
    const head = el('div', 'sqp-head');
    head.appendChild(el('strong', '', L('خط الموسم', 'Season timeline')));
    head.appendChild(el('p', 'hint-text', L('المراحل من المخطط الموسمي، والأعمدة حمله المخطط، والدوائر المباريات، والمثلثات نوافذ الاختبارات. الأسبوع الحالي محدد بإطار.', 'Periods from the season plan, bars are planned load, circles are matches, triangles are test windows. The current week is outlined.')));
    pane.appendChild(head);
    const scroll = el('div', 'sqp-tl-wrap');
    scroll.appendChild(timelineSvg());
    pane.appendChild(scroll);
    if (!seasonRange().plan) pane.appendChild(el('p', 'hint-text', L('لا يوجد مخطط موسمي، فيظهر الخط بالمباريات والاختبارات فقط.', 'No season plan, so only matches and tests show.')));

    /* نوافذ الاختبارات */
    pane.appendChild(el('div', 'sqp-sub', L('نوافذ الاختبارات', 'Test windows')));
    const wins = testWindows();
    if (!wins.length) pane.appendChild(el('p', 'hint-text', L('حدد مواعيد الاختبارات على الموسم (بداية الإعداد ومنتصفه ونهايته ومنتصف الموسم مثلًا)، ليقارن كل لاعب بنفسه بينها.', 'Set test dates across the season (start, middle and end of pre-season, mid-season) so each player is compared with themselves.')));
    wins.forEach(function (w) {
      const row = el('div', 'sqp-hrow sqp-hrow-top');
      row.appendChild(el('b', '', dayName(w.date) + ' ' + shortDate(w.date)));
      row.appendChild(el('span', '', w.name || L('نافذة اختبارات', 'Test window')));
      const dd = diff(today(), w.date);
      row.appendChild(el('span', 'sqp-muted', dd > 0 ? L('بعد ', 'in ') + daysTxt(dd) : dd === 0 ? L('اليوم', 'today') : L('منذ ', '') + daysTxt(-dd) + L('', ' ago')));
      if (canEdit) row.appendChild(btn(L('حذف', 'Delete'), 'link', async function () {
        try { await B().saveSquad({ testWindows: (sq().testWindows || []).filter(function (x) { return x.id !== w.id; }) }); B().rerender(); } catch (e) { B().msg(L('تعذّر الحفظ: ', 'Could not save: ') + (e && e.message || '')); }
      }));
      pane.appendChild(row);
    });
    if (canEdit) {
      const box = el('details', 'sqp-add');
      box.appendChild(el('summary', '', L('+ إضافة نافذة اختبارات', '+ Add a test window')));
      const g = el('div', 'sqp-grid');
      const fD = field(g, L('التاريخ', 'Date'), 'date', today());
      const fN = field(g, L('الاسم', 'Name'), 'text', '');
      fN.placeholder = L('مثل: بداية الإعداد', 'e.g. Pre-season start');
      box.appendChild(g);
      box.appendChild(btn(L('حفظ', 'Save'), 'primary', async function () {
        if (!fD.value) return;
        const list = (sq().testWindows || []).slice();
        list.push({ id: uid(), date: fD.value, name: fN.value.trim() });
        try { await B().saveSquad({ testWindows: list }); B().rerender(); } catch (e) { B().msg(L('تعذّر الحفظ: ', 'Could not save: ') + (e && e.message || '')); }
      }));
      pane.appendChild(box);
    }

    /* مقارنة اللاعب بنفسه */
    const tests = B().tests ? B().tests() : [];
    pane.appendChild(el('div', 'sqp-sub', L('تطور كل لاعب في الاختبارات', 'Each player\'s test progress')));
    if (!tests.length) pane.appendChild(el('p', 'hint-text', L('أضف الاختبارات ونتائجها من تبويب «الاختبارات»، ثم تظهر المقارنة هنا.', 'Add tests and results in the Tests tab; the comparison shows here.')));
    else {
      if (!tlTest || !tests.some(function (x) { return x.id === tlTest; })) tlTest = tests[0].id;
      const sel = el('select');
      tests.forEach(function (tt) { const o = el('option', '', B().testName(tt)); o.value = tt.id; sel.appendChild(o); });
      sel.value = tlTest;
      sel.addEventListener('change', function () { tlTest = sel.value; B().rerender(); });
      pane.appendChild(sel);
      const tt = tests.filter(function (x) { return x.id === tlTest; })[0];
      const cmp = testCompare(tt);
      const tb = el('table', 'sqp-table');
      const hr = el('tr');
      [L('اللاعب', 'Player')].concat(cmp.cols).concat([L('التغير', 'Change')]).forEach(function (h) { hr.appendChild(el('th', '', h)); });
      tb.appendChild(hr);
      cmp.rows.forEach(function (r) {
        const tr = el('tr');
        tr.appendChild(el('td', '', name(r.email)));
        r.cells.forEach(function (v) { tr.appendChild(el('td', '', v === null ? '—' : String(v))); });
        tr.appendChild(el('td', r.better === true ? 'okc' : r.better === false ? 'warn' : '', r.change === null ? '—' : (r.change > 0 ? '+' : '') + r.change + '%'));
        tb.appendChild(tr);
      });
      pane.appendChild(tb);
      pane.appendChild(el('p', 'hint-text', (tt.better === 'low' ? L('في هذا الاختبار الرقم الأقل أفضل. ', 'Lower is better in this test. ') : '') + L('الأخضر تحسن، والبرتقالي تراجع، مقارنة بأول نتيجة للاعب نفسه. تُحسب نتيجة النافذة من أقرب قياس خلال 10 أيام من موعدها.', 'Green improved, orange declined, against the player\'s own first result. A window takes the closest result within 10 days.')));
    }

    /* ملخص الموسم والتصدير */
    pane.appendChild(el('div', 'sqp-sub', L('ملخص الموسم حتى اليوم', 'Season to date')));
    const sumBox = el('div', 'sqp-scroll');
    sumBox.appendChild(el('p', 'hint-text', L('جارٍ التحميل...', 'Loading...')));
    pane.appendChild(sumBox);
    const actions = el('div', 'sqp-actions');
    pane.appendChild(actions);
    const load = B().isCoach() ? B().squadInjuries().catch(function () { return []; }) : Promise.resolve([]);
    load.then(function (injuries) {
      sumBox.innerHTML = '';
      sumBox.appendChild(table(SUM_HEAD(), seasonSummary(injuries).map(sumRow)));
      pane.appendChild(el('div', 'sqp-sub', L('آخر أربعة أسابيع للفريق', 'Team, last four weeks')));
      pane.appendChild(table(WEEK_HEAD(), teamRecentWeeks(injuries).map(weekRow)));
      actions.appendChild(btn(L('تقرير للطباعة أو PDF', 'Printable report or PDF'), 'primary', function () { printReport(injuries); }));
      actions.appendChild(btn(L('تنزيل ملف Excel (CSV)', 'Download Excel (CSV)'), 'secondary', function () { exportCsv(injuries); }));
    });
  }

  /* ============================================================
     الربط مع app.js
     ============================================================ */
  const TABS = {
    matches: ['المباريات', 'Matches', renderMatches],
    load: ['الأحمال', 'Load', renderLoad],
    health: ['الجاهزية', 'Readiness', renderHealth],
    overview: ['خط الموسم والتقارير', 'Timeline and reports', renderOverview]
  };
  window.adamSquadPro = {
    tabs: function (role) { return role === 'player' ? [] : ['matches', 'load', 'health', 'overview']; },
    has: function (key) { return !!TABS[key]; },
    label: function (key) { return TABS[key] ? TABS[key][ar() ? 0 : 1] : ''; },
    render: function (key, pane) { if (TABS[key] && B() && sq()) TABS[key][2](pane); },
    todayExtra: todayExtra,
    boardChip: boardChip,
    mdTag: function (stamp) { return B() && sq() ? mdTag(stamp) : null; }
  };

  /* التنسيق */
  const css = [
    '.sqp-head strong{display:block;font-size:17px;margin-bottom:4px}',
    '.sqp-sub{font-weight:700;font-size:15px;margin:16px 0 6px}',
    '.sqp-muted{color:var(--muted);font-size:12.5px}',
    '.sqp-md{display:inline-block;min-width:52px;text-align:center;padding:4px 6px;border-radius:8px;font-size:12px;font-weight:800;background:rgba(255,255,255,.07);color:var(--muted);direction:ltr}',
    '.sqp-md.on{background:var(--brand);color:#04200e}',
    '.sqp-md.after{background:rgba(96,165,250,.16);color:#93c5fd}',
    '.sqp-strip{display:flex;flex-direction:column;gap:4px;margin:10px 0}',
    '.sqp-day{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:12px;background:rgba(255,255,255,.04)}',
    '.sqp-day.now{outline:1px solid color-mix(in srgb,var(--brand) 60%,transparent)}',
    '.sqp-day.match{background:color-mix(in srgb,var(--brand) 10%,transparent)}',
    '.sqp-day-date{display:flex;flex-direction:column;min-width:64px;font-size:12px;color:var(--muted)}',
    '.sqp-day-date b{color:var(--ink);font-size:13px}',
    '.sqp-day-main{flex:1;min-width:0}',
    '.sqp-day-title{font-size:14px;font-weight:600}',
    '.sqp-day-focus{font-size:12px;color:var(--muted);margin-top:2px}',
    '.sqp-add,.sqp-card{margin:8px 0;padding:10px 12px;border:1px solid var(--line);border-radius:14px;background:rgba(255,255,255,.03)}',
    '.sqp-add summary,.sqp-card summary{cursor:pointer;font-size:14px}',
    '.sqp-add summary{font-weight:700;color:var(--brand)}',
    '.sqp-res{font-weight:700}',
    '.sqp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:10px 0}',
    '.sqp-grid input,.sqp-grid select{margin:0}',
    '.sqp-mins{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px;margin:8px 0}',
    '.sqp-min-row{display:flex;align-items:center;gap:8px;font-size:13px;padding:4px 8px;border-radius:10px;background:rgba(255,255,255,.04)}',
    '.sqp-min-row span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.sqp-min-row input{width:70px;margin:0;padding:6px}',
    '.sqp-after{margin:10px 0;padding:8px 10px;border-radius:12px;background:rgba(96,165,250,.08);font-size:13px}',
    '.sqp-after p{margin:4px 0}',
    '.sqp-actions{display:flex;gap:8px;margin-top:8px}',
    '.sqp-actions button{flex:1}',
    '.sqp-legend{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--muted);margin:6px 0}',
    '.sqp-legend span::before{content:"";display:inline-block;width:12px;height:10px;margin-inline-end:5px;vertical-align:middle;border-radius:2px}',
    '.sqp-legend .lg-bar::before{background:var(--brand)}',
    '.sqp-legend .lg-line::before{height:3px;background:#f59e0b}',
    '.sqp-legend .lg-dot::before{width:7px;height:7px;border-radius:50%;background:#93c5fd}',
    '.sqp-chart{width:100%;height:auto;display:block;margin:4px 0 8px;direction:ltr}',
    '.sqp-chart .grid{stroke:rgba(255,255,255,.07)}',
    '.sqp-chart .ax{fill:var(--muted);font-size:11px}',
    '.sqp-chart .ax.cur{fill:var(--brand);font-weight:700}',
    '.sqp-chart .bar{fill:color-mix(in srgb,var(--brand) 70%,transparent)}',
    '.sqp-chart .bar.cur{fill:var(--brand)}',
    '.sqp-chart .bar.soft{fill:color-mix(in srgb,var(--brand) 40%,transparent)}',
    '.sqp-chart .pline{fill:none;stroke:#f59e0b;stroke-width:2.5}',
    '.sqp-chart .pdot{fill:#f59e0b}',
    '.sqp-chart .mdot{fill:#93c5fd}',
    '.sqp-chart .band{fill:rgba(34,197,94,.10)}',
    '.sqp-chart .rline,.sqp-spark .rline{fill:none;stroke:#f3f5f4;stroke-width:2}',
    '.sqp-table{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0}',
    '.sqp-table th{text-align:start;color:var(--muted);font-weight:600;padding:6px 4px;border-bottom:1px solid var(--line)}',
    '.sqp-table td{padding:7px 4px;border-bottom:1px solid var(--line)}',
    '.sqp-table tr.click{cursor:pointer}',
    '.sqp-table tr.on td{background:rgba(255,255,255,.05)}',
    '.sqp-table tr.f-high td:first-child{box-shadow:inset -3px 0 0 #ef4444}',
    '.sqp-table tr.f-mono td:first-child{box-shadow:inset -3px 0 0 #f59e0b}',
    '.sqp-table tr.f-low td:first-child{box-shadow:inset -3px 0 0 #60a5fa}',
    '[dir=ltr] .sqp-table tr.f-high td:first-child{box-shadow:inset 3px 0 0 #ef4444}',
    '.sqp-table td.warn{color:#f59e0b;font-weight:700}',
    '.sqp-table td.low{color:#93c5fd;font-weight:700}',
    '.sqp-table td.okc{color:var(--brand);font-weight:700}',
    '.sqp-tl-wrap{overflow-x:auto;margin:8px 0;padding-bottom:4px;direction:ltr}',
    '.sqp-tl{display:block;max-width:none}',
    '.sqp-tl .ax{fill:var(--muted);font-size:10px}',
    '.sqp-tl .lbl{fill:var(--ink);font-size:11px;font-weight:700}',
    '.sqp-tl .sep{stroke:rgba(255,255,255,.18)}',
    '.sqp-tl .pbar{fill:#f59e0b;opacity:.75}',
    '.sqp-tl .curw{fill:none;stroke:var(--brand);stroke-width:2;rx:4}',
    '.sqp-tl .mdot2{fill:#93c5fd}',
    '.sqp-tl .tdot{fill:#c084fc}',
    '.sqp-scroll{overflow-x:auto}',
    '.sqp-scroll .sqp-table{min-width:640px}',
    '.sqp-player{margin:10px 0;padding:10px;border-radius:14px;border:1px solid var(--line)}',
    '.sqp-well{margin:10px 0;padding:10px 12px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.03)}',
    '.sqp-well>b{display:block;margin-bottom:4px}',
    '.sqp-q{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:6px 0;border-bottom:1px solid var(--line)}',
    '.sqp-q-name{min-width:96px;font-weight:600;font-size:14px}',
    '.sqp-scale{display:flex;gap:5px}',
    '.card button.sqp-v{width:36px;height:36px;margin:0;padding:0;border-radius:50%;background:rgba(255,255,255,.06);color:var(--ink);border:1px solid var(--line)}',
    '.card button.sqp-v.on{background:var(--brand);color:#04200e;border-color:var(--brand)}',
    '.sqp-q-ends{width:100%;font-size:11.5px;color:var(--muted)}',
    '.sqp-todayline{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:13px;color:var(--muted)}',
    '.sqp-todaysum{display:flex;flex-direction:column;gap:3px;margin:8px 0;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.04);font-size:13px}',
    '.sqp-todaysum .red{color:#f87171}',
    '.sqp-todaysum .amber{color:#fbbf24}',
    '.sqp-chips{display:inline-flex;gap:4px;margin-inline-start:6px;vertical-align:middle}',
    '.sqp-chip{display:inline-block;padding:2px 7px;border-radius:999px;font-size:11.5px;font-weight:700;background:rgba(255,255,255,.07);color:var(--muted)}',
    '.sqp-chip.w-green{background:rgba(34,197,94,.16);color:#4ade80}',
    '.sqp-chip.w-amber,.sqp-chip.av-mod{background:rgba(245,158,11,.16);color:#fbbf24}',
    '.sqp-chip.w-red,.sqp-chip.av-out{background:rgba(239,68,68,.16);color:#f87171}',
    '.sqp-av-note{padding:6px 10px;border-radius:10px;font-size:13px}',
    '.sqp-av-note.av-out{background:rgba(239,68,68,.12)}',
    '.sqp-av-note.av-mod{background:rgba(245,158,11,.12)}',
    '.sqp-hrow,.sqp-injrow{padding:8px 10px;margin:6px 0;border-radius:12px;background:rgba(255,255,255,.04)}',
    '.sqp-injrow.closed{opacity:.55}',
    '.sqp-hrow-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px}',
    '.sqp-spark{width:90px;height:24px;margin-inline-start:auto;direction:ltr}',
    '.sqp-avrow{display:flex;align-items:center;gap:6px;margin-top:6px}',
    '.sqp-avrow select,.sqp-avrow input{margin:0;padding:6px 8px;font-size:13px;width:auto}',
    '.sqp-desc{font-size:13px;margin:6px 0;color:var(--ink)}',
    '.sqp-rtp{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}',
    '.card button.sqp-step{width:auto;margin:0;padding:5px 9px;font-size:12px;border-radius:999px;background:rgba(255,255,255,.05);color:var(--muted);border:1px solid var(--line)}',
    '.card button.sqp-step.done{color:var(--ink);border-color:color-mix(in srgb,var(--brand) 40%,transparent)}',
    '.card button.sqp-step.on{background:var(--brand);color:#04200e;border-color:var(--brand)}'
  ].join('\n');
  const st = document.createElement('style');
  st.id = 'squad-pro-css';
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
})();
