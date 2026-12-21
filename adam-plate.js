/*
 * ADAM: صورة الطبق
 *
 * - العميل يصوّر طبقه من شاشة الأكل، ويختار الوجبة، ويكتب ملاحظة إن أراد.
 * - المدرب أو أحد فريق العميل يراجع الصورة، ويختار الأصناف ويكتب الجرامات،
 *   ثم يؤكّد الكميات أو يطلب صورة أخرى.
 * - الكميات المؤكّدة تُضاف إلى أكل اليوم عند العميل تلقائيًا مرة واحدة.
 * - لا يخمّن الموقع السعرات من الصورة: الأرقام من المدرب ومن مكتبة الأطعمة.
 *
 * يعتمد على window.__adamPlate في app.js.
 */

const PHOTO_MAX_SIDE = 960;
const PHOTO_MAX_CHARS = 380000;
const CLIENT_DAYS = 3;
const COACH_DAYS = 14;

/* ------------------------------------------------------------ النصوص */
const TX = {
  ar: {
    card_title: 'صورة طبقك',
    card_hint: 'صوّر طبقك قبل الأكل، وسيراجع مدربك الكميات ويؤكّدها، ثم تُضاف إلى أكل اليوم.',
    take: 'صوّر طبقك',
    send_title: 'أرسل صورة الطبق',
    meal: 'الوجبة',
    note: 'ملاحظة لمدربك (اختيارية)',
    note_ph: 'مثل: نصف الأرز فقط، أو الدجاج مشوي',
    send: 'أرسلها إلى المدرب',
    sending: 'جارٍ الإرسال...',
    sent: 'وصلت الصورة إلى مدربك.',
    no_coach: 'لا يوجد مدرب مرتبط بحسابك بعد، لذلك لا يمكن إرسال الصورة الآن.',
    failed: 'تعذّر الإرسال. تحقّق من الاتصال وحاول مرة أخرى.',
    bad_image: 'تعذّر فتح الصورة. جرّب صورة أخرى.',
    pending: 'بانتظار مراجعة المدرب',
    confirmed: 'أكّد المدرب الكميات',
    retake: 'المدرب يطلب صورة أخرى',
    added: 'أُضيفت إلى أكل اليوم',
    remove: 'احذف',
    remove_q: 'هل تريد حذف هذه الصورة؟',
    coach_says: 'ملاحظة المدرب:',
    you_said: 'ملاحظة العميل:',
    empty_client: 'لا توجد صور أطباق في آخر ثلاثة أيام.',
    close: 'إغلاق',
    kcal: 'سعرة', p: 'بروتين', c: 'كارب', f: 'دهون', g: 'جم',
    today: 'اليوم', yesterday: 'أمس',
    /* المدرب */
    coach_title: 'صور أطباق العميل',
    coach_hint: 'العميل يصوّر طبقه، وأنت تحدد الأصناف والجرامات. الأرقام تُحسب من مكتبة الأطعمة، ولا يخمّن الموقع شيئًا من الصورة.',
    coach_empty: 'لم يرسل العميل صور أطباق في آخر أسبوعين.',
    review: 'راجع',
    review_title: 'مراجعة صورة الطبق',
    search: 'ابحث عن صنف وأضفه',
    no_match: 'لا يوجد صنف بهذا الاسم.',
    grams: 'جم',
    items_empty: 'أضف الأصناف التي تراها في الطبق، واكتب جرامات كل صنف.',
    total: 'المجموع',
    coach_note: 'ملاحظة للعميل (اختيارية)',
    confirm: 'أكّد الكميات',
    ask_retake: 'اطلب صورة أخرى',
    need_items: 'أضف صنفًا واحدًا على الأقل قبل التأكيد.',
    need_note: 'اكتب للعميل ما المطلوب في الصورة الجديدة.',
    saved: 'تم الحفظ، وسيرى العميل الكميات في أكل اليوم.',
    retake_saved: 'أُرسل طلب صورة أخرى إلى العميل.',
    banner_one: 'صورة طبق واحدة بانتظار مراجعتك',
    banner_many: 'صور أطباق بانتظار مراجعتك: {n}',
    pending_title: 'صور الأطباق بانتظار المراجعة',
    pending_empty: 'لا توجد صور بانتظار المراجعة.',
    loading: 'جارٍ التحميل...'
  },
  en: {
    card_title: 'Photo of your plate',
    card_hint: 'Take a photo of your plate before you eat. Your coach checks the portions and confirms them, then they are added to today\'s food.',
    take: 'Photograph your plate',
    send_title: 'Send your plate photo',
    meal: 'Meal',
    note: 'Note for your coach (optional)',
    note_ph: 'e.g. only half the rice, grilled chicken',
    send: 'Send to my coach',
    sending: 'Sending...',
    sent: 'Your coach has the photo.',
    no_coach: 'No coach is linked to your account yet, so the photo cannot be sent now.',
    failed: 'Could not send. Check your connection and try again.',
    bad_image: 'Could not open the photo. Try another one.',
    pending: 'Waiting for your coach',
    confirmed: 'Portions confirmed by your coach',
    retake: 'Your coach asks for another photo',
    added: 'Added to today\'s food',
    remove: 'Delete',
    remove_q: 'Delete this photo?',
    coach_says: 'Coach note:',
    you_said: 'Client note:',
    empty_client: 'No plate photos in the last three days.',
    close: 'Close',
    kcal: 'kcal', p: 'Protein', c: 'Carbs', f: 'Fat', g: 'g',
    today: 'Today', yesterday: 'Yesterday',
    coach_title: 'Client plate photos',
    coach_hint: 'The client photographs the plate and you set the foods and grams. Numbers come from the food library; the site does not guess anything from the photo.',
    coach_empty: 'No plate photos from this client in the last two weeks.',
    review: 'Review',
    review_title: 'Review plate photo',
    search: 'Search a food to add',
    no_match: 'No food with that name.',
    grams: 'g',
    items_empty: 'Add the foods you see on the plate and the grams of each.',
    total: 'Total',
    coach_note: 'Note for the client (optional)',
    confirm: 'Confirm portions',
    ask_retake: 'Ask for another photo',
    need_items: 'Add at least one food before confirming.',
    need_note: 'Tell the client what the new photo should show.',
    saved: 'Saved. The client will see the portions in today\'s food.',
    retake_saved: 'The client was asked for another photo.',
    banner_one: '1 plate photo waiting for your review',
    banner_many: '{n} plate photos waiting for your review',
    pending_title: 'Plate photos waiting for review',
    pending_empty: 'No photos are waiting for review.',
    loading: 'Loading...'
  }
};

function H() { return window.__adamPlate || null; }
function lang() { const h = H(); return h && h.lang() === 'ar' ? 'ar' : 'en'; }
function T(k) { return (TX[lang()] && TX[lang()][k]) || TX.en[k] || k; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
function num(v) { const n = Number(String(v || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })); return isFinite(n) ? n : 0; }
function lastDays(n) {
  const out = [];
  const d = new Date();
  for (let i = 0; i < n; i++) {
    const x = new Date(d);
    x.setDate(d.getDate() - i);
    out.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'));
  }
  return out;
}
function dayLabel(day) {
  const ds = lastDays(2);
  if (day === ds[0]) return T('today');
  if (day === ds[1]) return T('yesterday');
  try {
    const p = day.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(lang() === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  } catch (e) { return day; }
}
/* صورة الصنف من مكتبة ADAM إن وُجدت (تختفي لو فشل تحميلها) */
function fimg(id) {
  const h = H();
  const src = h && h.foodPhoto ? h.foodPhoto(id) : '';
  return src ? '<img class="apl-fimg" src="' + esc(src) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">' : '';
}
function sortPlates(list) {
  const rank = { pending: 0, retake: 1, confirmed: 2 };
  return list.slice().sort(function (a, b) {
    return (rank[a.status] - rank[b.status]) || ((b.createdAt || 0) - (a.createdAt || 0));
  });
}

/* ------------------------------------------------------------ الأنماط */
function css() {
  if (document.getElementById('adam-plate-css')) return;
  const st = document.createElement('style');
  st.id = 'adam-plate-css';
  st.textContent = [
    '.apl-card{margin:12px 0;min-width:0}',
    '.apl-card h3{display:flex;align-items:center;gap:8px}',
    '.apl-card h3 svg,.apl-card h3 .ui-icon{inline-size:20px;block-size:20px;flex:none}',
    '#apl-client-card .apl-take{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;padding:8px 12px;margin:0;border:1px solid var(--brand);border-radius:12px;background:var(--brand);color:#06130a;font-weight:800}',
    '#apl-client-card .apl-take .ui-icon{inline-size:22px;block-size:22px;flex:none;filter:brightness(.2)}',
    '#apl-client-card .hint-text{margin:6px 0 12px;line-height:1.7;overflow-wrap:anywhere}',
    '#apl-client-card .apl-empty{color:var(--muted);font-size:.82rem;margin:0}',
    '.apl-list{display:flex;flex-direction:column;gap:10px;margin-top:10px}',
    '.apl-item{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line,rgba(255,255,255,.1));border-radius:14px;padding:10px;background:rgba(255,255,255,.03);text-align:start}',
    '.apl-thumb{width:72px;height:72px;min-width:72px;border-radius:12px;object-fit:cover;background:#0b0d0e}',
    '.apl-body{flex:1;min-width:0;font-size:13px;line-height:1.5}',
    '.apl-top{display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;font-weight:700;font-size:14px}',
    '.apl-chip{display:inline-block;font-size:12px;font-weight:600;border-radius:999px;padding:2px 9px;margin:4px 0;background:rgba(255,255,255,.07)}',
    '.apl-chip.pending{color:#f59e0b;background:rgba(245,158,11,.12)}',
    '.apl-chip.confirmed{color:var(--brand,#22c55e);background:rgba(34,197,94,.12)}',
    '.apl-chip.retake{color:#f87171;background:rgba(248,113,113,.12)}',
    '.apl-items{margin:4px 0 0;padding:0;list-style:none;opacity:.9}',
    '.apl-items li{display:flex;align-items:center;gap:6px;margin:2px 0}',
    '.apl-fimg{width:28px;height:28px;min-width:28px;border-radius:8px;object-fit:cover;background:rgba(255,255,255,.06)}',
    '.apl-note{opacity:.75;margin-top:2px;word-break:break-word}',
    '.apl-actions{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap}',
    '.apl-actions button{width:auto;min-height:34px;padding:6px 14px;margin:0;font-size:13px}',
    '.apl-empty{opacity:.7;font-size:13px;margin:8px 0 0}',
    '.apl-banner{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin:0 0 12px;padding:12px 14px;border-radius:14px;border:1px solid rgba(245,158,11,.35);background:rgba(245,158,11,.1);color:inherit;font:inherit;font-weight:700;cursor:pointer;text-align:start}',
    '.apl-banner svg{width:22px;height:22px;min-width:22px}',
    '#adam-plate{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;justify-content:center}',
    '#adam-plate.hidden{display:none}',
    '#adam-plate .apl-sheet{width:100%;max-width:560px;max-height:94vh;overflow:auto;background:var(--surface,#0f1213);color:var(--ink,#f3f5f4);border-radius:20px 20px 0 0;border:1px solid var(--line,rgba(255,255,255,.08));padding:14px 16px 22px;box-sizing:border-box;text-align:start}',
    '#adam-plate .apl-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}',
    '#adam-plate .apl-head b{font-size:16px}',
    '#adam-plate .apl-x{width:34px;height:34px;min-width:34px;padding:0;margin:0;border-radius:50%;border:1px solid var(--line,rgba(255,255,255,.1));background:transparent;color:inherit;font-size:18px;cursor:pointer}',
    '#adam-plate .apl-photo{width:100%;max-height:46vh;object-fit:contain;border-radius:14px;background:#000;display:block}',
    '#adam-plate label{display:block;font-size:12px;opacity:.75;margin:10px 0 4px}',
    '#adam-plate input,#adam-plate select,#adam-plate textarea{width:100%;box-sizing:border-box;min-height:42px;padding:8px 12px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.12));background:var(--field,#0b0d0e);color:inherit;font:inherit;font-size:15px}',
    '#adam-plate textarea{min-height:64px;resize:vertical}',
    '#adam-plate .apl-btn{display:block;width:100%;min-height:44px;margin-top:12px;padding:10px 14px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.12));background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:15px;cursor:pointer}',
    '#adam-plate .apl-btn.pri{background:var(--brand,#22c55e);border-color:transparent;color:#04130a;font-weight:700}',
    '#adam-plate .apl-btn[disabled]{opacity:.5}',
    '#adam-plate .apl-msg{font-size:13px;margin-top:8px;min-height:18px}',
    '#adam-plate .apl-msg.ok{color:var(--brand,#22c55e)}',
    '#adam-plate .apl-msg.err{color:#f87171}',
    '#adam-plate .apl-res{max-height:200px;overflow:auto;border:1px solid var(--line,rgba(255,255,255,.08));border-radius:12px;margin-top:6px}',
    '#adam-plate .apl-res:empty{display:none}',
    '#adam-plate .apl-li{display:block;width:100%;margin:0;text-align:start;padding:9px 12px;border:0;border-radius:0;border-bottom:1px solid var(--line,rgba(255,255,255,.06));background:transparent;color:inherit;font:inherit;font-size:14px;cursor:pointer;min-height:0}',
    '#adam-plate .apl-li small{opacity:.6;margin-inline-start:6px}',
    '#adam-plate .apl-li{display:flex;align-items:center;gap:8px}',
    '#adam-plate .apl-fimg{width:36px;height:36px;min-width:36px}',
    '#adam-plate .apl-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line,rgba(255,255,255,.06))}',
    '#adam-plate .apl-row .apl-n{flex:1;min-width:0;font-size:14px}',
    '#adam-plate .apl-row .apl-n small{display:block;opacity:.65;font-size:12px}',
    '#adam-plate .apl-row input{width:84px;min-height:38px;text-align:center}',
    '#adam-plate .apl-row button{width:34px;min-width:34px;height:34px;min-height:34px;padding:0;margin:0;border-radius:50%;border:1px solid var(--line,rgba(255,255,255,.12));background:transparent;color:inherit;cursor:pointer}',
    '#adam-plate .apl-mac{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}',
    '#adam-plate .apl-mac div{text-align:center;border-radius:10px;background:rgba(255,255,255,.05);padding:6px 2px;font-size:12px}',
    '#adam-plate .apl-mac b{display:block;font-size:15px}',
    '#adam-plate .apl-two{display:flex;gap:8px}',
    '#adam-plate .apl-two .apl-btn{flex:1}'
  ].join('\n');
  document.head.appendChild(st);
}

const ICON_CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/></svg>';
const ICON_PLATE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/></svg>';

/* ------------------------------------------------------------ النافذة */
let root = null;

function ensureRoot() {
  css();
  if (root) return root;
  root = document.createElement('div');
  root.id = 'adam-plate';
  root.className = 'hidden';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.addEventListener('click', function (e) { if (e.target === root) close(); });
  document.body.appendChild(root);
  return root;
}

function shell(title, inner) {
  const r = ensureRoot();
  r.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
  r.innerHTML = '<div class="apl-sheet"><div class="apl-head"><b>' + esc(title) + '</b><button type="button" class="apl-x" data-ap="close" aria-label="' + esc(T('close')) + '">×</button></div><div class="apl-in">' + inner + '</div></div>';
  r.classList.remove('hidden');
  r.querySelector('[data-ap="close"]').addEventListener('click', close);
  return r.querySelector('.apl-in');
}

function close() { if (root) { root.classList.add('hidden'); root.innerHTML = ''; } }

function macroGrid(t) {
  return '<div class="apl-mac">' +
    '<div><b>' + Math.round(t.kcal || 0) + '</b>' + esc(T('kcal')) + '</div>' +
    '<div><b>' + (t.protein || 0).toFixed(1) + '</b>' + esc(T('p')) + '</div>' +
    '<div><b>' + (t.carbs || 0).toFixed(1) + '</b>' + esc(T('c')) + '</div>' +
    '<div><b>' + (t.fat || 0).toFixed(1) + '</b>' + esc(T('f')) + '</div></div>';
}

/* ------------------------------------------------------------ ضغط الصورة */
function compress(file) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onerror = function () { reject(new Error('read')); };
    reader.onload = function () {
      const img = new Image();
      img.onerror = function () { reject(new Error('decode')); };
      img.onload = function () {
        let w = img.width, h = img.height;
        const s = Math.min(1, PHOTO_MAX_SIDE / Math.max(w, h));
        w = Math.round(w * s); h = Math.round(h * s);
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const cx = cv.getContext('2d');
        cx.fillStyle = '#0e1729';
        cx.fillRect(0, 0, w, h);
        cx.drawImage(img, 0, 0, w, h);
        let q = 0.72;
        let out = cv.toDataURL('image/jpeg', q);
        while (out.length > PHOTO_MAX_CHARS && q > 0.3) { q -= 0.1; out = cv.toDataURL('image/jpeg', q); }
        if (out.length > PHOTO_MAX_CHARS) {
          const cv2 = document.createElement('canvas');
          cv2.width = Math.round(w * 0.7); cv2.height = Math.round(h * 0.7);
          cv2.getContext('2d').drawImage(cv, 0, 0, cv2.width, cv2.height);
          out = cv2.toDataURL('image/jpeg', 0.6);
        }
        resolve(out);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function pickPhoto(onPicked) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.style.display = 'none';
  document.body.appendChild(input);
  input.addEventListener('change', function () {
    const f = input.files && input.files[0];
    input.remove();
    if (f) onPicked(f);
  });
  input.click();
}

/* ------------------------------------------------------------ العميل */
let clientPlates = [];
let clientLoading = false;
let clientLoadedAt = 0;

function openSend(file) {
  const h = H();
  if (!h) return;
  const body = shell(T('send_title'), '<p class="apl-msg">' + esc(T('loading')) + '</p>');
  compress(file).then(function (photo) {
    const meals = h.mealKeys().map(function (k) { return '<option value="' + esc(k) + '">' + esc(h.mealName(k)) + '</option>'; }).join('');
    body.innerHTML =
      '<img class="apl-photo" alt="" src="' + esc(photo) + '">' +
      '<label>' + esc(T('meal')) + '</label><select data-ap="meal">' + meals + '</select>' +
      '<label>' + esc(T('note')) + '</label><textarea data-ap="note" maxlength="300" placeholder="' + esc(T('note_ph')) + '"></textarea>' +
      '<button type="button" class="apl-btn pri" data-ap="send">' + esc(T('send')) + '</button>' +
      '<p class="apl-msg" data-ap="msg"></p>';
    body.querySelector('[data-ap="meal"]').value = h.guessMeal();
    const btn = body.querySelector('[data-ap="send"]');
    const msg = body.querySelector('[data-ap="msg"]');
    btn.addEventListener('click', async function () {
      btn.disabled = true;
      msg.className = 'apl-msg';
      msg.textContent = T('sending');
      try {
        const res = await h.create({ day: h.today(), meal: body.querySelector('[data-ap="meal"]').value, note: body.querySelector('[data-ap="note"]').value, photo: photo });
        if (res && res.error === 'no-coach') { msg.className = 'apl-msg err'; msg.textContent = T('no_coach'); return; }
        if (!res || !res.id) throw new Error('no id');
        msg.className = 'apl-msg ok';
        msg.textContent = T('sent');
        setTimeout(close, 900);
        loadClient(true);
      } catch (e) {
        btn.disabled = false;
        msg.className = 'apl-msg err';
        msg.textContent = T('failed');
      }
    });
  }).catch(function () {
    body.innerHTML = '<p class="apl-msg err">' + esc(T('bad_image')) + '</p>';
  });
}

function itemsHtml(p) {
  const h = H();
  if (!Array.isArray(p.items) || !p.items.length) return '';
  const tot = p.total || (h ? h.totals(p.items) : { kcal: 0 });
  return '<ul class="apl-items">' + p.items.map(function (it) {
    return '<li>' + fimg(it.foodId) + '<span>' + esc(it.name) + ' · ' + Math.round(it.grams) + ' ' + esc(T('g')) + '</span></li>';
  }).join('') + '</ul><div>' + esc(T('total')) + ': ' + Math.round(tot.kcal || 0) + ' ' + esc(T('kcal')) +
    ' · ' + esc(T('p')) + ' ' + Math.round(tot.protein || 0) + ' · ' + esc(T('c')) + ' ' + Math.round(tot.carbs || 0) + ' · ' + esc(T('f')) + ' ' + Math.round(tot.fat || 0) + '</div>';
}

function plateRow(p, mode) {
  const h = H();
  const li = document.createElement('div');
  li.className = 'apl-item';
  let who = '';
  if (mode === 'pending' && p._name) who = '<span>' + esc(p._name) + '</span>';
  li.innerHTML =
    '<img class="apl-thumb" alt="" data-ap="thumb">' +
    '<div class="apl-body">' +
      '<div class="apl-top"><span>' + esc(h.mealName(p.meal)) + ' · ' + esc(dayLabel(p.day)) + '</span>' + who + '</div>' +
      '<span class="apl-chip ' + esc(p.status) + '">' + esc(T(p.status)) + (mode === 'client' && p.status === 'confirmed' && h.inLog(p.id) ? ' · ' + esc(T('added')) : '') + '</span>' +
      (p.note ? '<div class="apl-note">' + esc(mode === 'client' ? '' : T('you_said') + ' ') + esc(p.note) + '</div>' : '') +
      (p.status === 'confirmed' ? itemsHtml(p) : '') +
      (p.coachNote ? '<div class="apl-note">' + esc(T('coach_says')) + ' ' + esc(p.coachNote) + '</div>' : '') +
      '<div class="apl-actions"></div>' +
    '</div>';
  const thumb = li.querySelector('[data-ap="thumb"]');
  h.photo(p.id).then(function (src) { if (src) { thumb.src = src; p._photo = src; } });
  const actions = li.querySelector('.apl-actions');
  if (mode === 'client') {
    if (p.status === 'retake') {
      const again = document.createElement('button');
      again.type = 'button';
      again.textContent = T('take');
      again.addEventListener('click', function () { pickPhoto(openSend); });
      actions.appendChild(again);
    }
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'secondary';
    del.textContent = T('remove');
    del.addEventListener('click', async function () {
      if (!window.confirm(T('remove_q'))) return;
      del.disabled = true;
      try { await h.remove(p.id); } catch (e) { del.disabled = false; return; }
      loadClient(true);
    });
    actions.appendChild(del);
  } else {
    const rv = document.createElement('button');
    rv.type = 'button';
    rv.textContent = T('review');
    rv.addEventListener('click', function () { openReview(p); });
    actions.appendChild(rv);
  }
  return li;
}

function clientCard() {
  const box = document.getElementById('client-nutrition');
  if (!box) return null;
  let card = document.getElementById('apl-client-card');
  if (!card) {
    card = document.createElement('div');
    card.id = 'apl-client-card';
    card.className = 'add-box apl-card';
    const meals = document.getElementById('cnut-meals');
    if (meals) box.insertBefore(card, meals); else box.appendChild(card);
  }
  return card;
}

function renderClient() {
  css();
  const card = clientCard();
  if (!card) return;
  card.setAttribute('data-lang', lang());
  card.innerHTML =
    '<h3>' + ICON_PLATE + '<span>' + esc(T('card_title')) + '</span></h3>' +
    '<p class="hint-text">' + esc(T('card_hint')) + '</p>' +
    '<button type="button" class="apl-take"><img class="ui-icon" src="icons-t/camera.webp" alt="" aria-hidden="true"><span>' + esc(T('take')) + '</span></button>' +
    '<div class="apl-list"></div>';
  card.querySelector('.apl-take').addEventListener('click', function () { pickPhoto(openSend); });
  const list = card.querySelector('.apl-list');
  if (!clientPlates.length) {
    if (clientLoadedAt) list.innerHTML = '<p class="apl-empty">' + esc(T('empty_client')) + '</p>';
    return;
  }
  sortPlates(clientPlates).forEach(function (p) { list.appendChild(plateRow(p, 'client')); });
}

async function loadClient(force) {
  const h = H();
  if (!h || !h.self() || clientLoading) return;
  if (!force && clientLoadedAt && Date.now() - clientLoadedAt < 60000) return;
  clientLoading = true;
  try {
    clientPlates = await h.listMine(lastDays(CLIENT_DAYS));
    await h.addToLog(clientPlates);
    clientLoadedAt = Date.now();
    h.cleanupMine();
  } catch (e) { /* نعرض ما لدينا */ }
  clientLoading = false;
  renderClient();
}

/* ------------------------------------------------------------ المدرب */
let coachFor = '';
let coachPlates = [];
let coachLoading = false;
let pendingCount = -1;
let pendingCheckedAt = 0;

function coachCard() {
  const panel = document.getElementById('nutrition-panel');
  if (!panel) return null;
  let card = document.getElementById('apl-coach-card');
  if (!card) {
    card = document.createElement('div');
    card.id = 'apl-coach-card';
    card.className = 'add-box apl-card';
    const lib = document.getElementById('nut-lib-box');
    if (lib) panel.insertBefore(card, lib); else panel.insertBefore(card, panel.firstChild);
  }
  return card;
}

function renderCoach() {
  const card = coachCard();
  if (!card) return;
  card.setAttribute('data-lang', lang());
  card.innerHTML =
    '<h3>' + ICON_PLATE + '<span>' + esc(T('coach_title')) + '</span></h3>' +
    '<p class="hint-text">' + esc(T('coach_hint')) + '</p>' +
    '<div class="apl-list"></div>';
  const list = card.querySelector('.apl-list');
  if (coachLoading) { list.innerHTML = '<p class="apl-empty">' + esc(T('loading')) + '</p>'; return; }
  if (!coachPlates.length) { list.innerHTML = '<p class="apl-empty">' + esc(T('coach_empty')) + '</p>'; return; }
  sortPlates(coachPlates).forEach(function (p) { list.appendChild(plateRow(p, 'coach')); });
}

async function loadCoach(email) {
  const h = H();
  if (!h || !email) return;
  coachFor = email;
  coachLoading = true;
  renderCoach();
  let list = [];
  try { list = await h.listForClient(email); } catch (e) { list = []; }
  if (coachFor !== email) return;
  const keep = lastDays(COACH_DAYS);
  coachPlates = list.filter(function (p) { return p.status === 'pending' || keep.indexOf(p.day) !== -1; });
  coachLoading = false;
  renderCoach();
}

function renderBanner() {
  const search = document.getElementById('clients-search');
  if (!search || !search.parentNode) return;
  let b = document.getElementById('apl-banner');
  if (pendingCount <= 0) { if (b) b.remove(); return; }
  if (!b) {
    b = document.createElement('button');
    b.type = 'button';
    b.id = 'apl-banner';
    b.className = 'apl-banner';
    b.addEventListener('click', openPending);
    search.parentNode.insertBefore(b, search);
  }
  const text = pendingCount === 1 ? T('banner_one') : T('banner_many').replace('{n}', pendingCount);
  if (b.getAttribute('data-text') === text) return;
  b.setAttribute('data-text', text);
  b.innerHTML = '<span>' + esc(text) + '</span>' + ICON_PLATE;
}

async function checkPending(force) {
  const h = H();
  if (!h || !h.isCoach()) return;
  if (!force && Date.now() - pendingCheckedAt < 120000) return;
  pendingCheckedAt = Date.now();
  try {
    const list = await h.listPending();
    pendingCount = list.length;
  } catch (e) { pendingCount = 0; }
  renderBanner();
}

async function openPending() {
  const h = H();
  const body = shell(T('pending_title'), '<p class="apl-msg">' + esc(T('loading')) + '</p>');
  let list = [];
  try { list = await h.listPending(); } catch (e) { list = []; }
  pendingCount = list.length;
  renderBanner();
  if (!list.length) { body.innerHTML = '<p class="apl-empty">' + esc(T('pending_empty')) + '</p>'; return; }
  for (let i = 0; i < list.length; i++) list[i]._name = (await h.clientName(list[i].clientEmail)) || list[i].clientEmail;
  body.innerHTML = '<div class="apl-list"></div>';
  const box = body.querySelector('.apl-list');
  sortPlates(list).forEach(function (p) { box.appendChild(plateRow(p, 'pending')); });
}

function openReview(p) {
  const h = H();
  let rows = Array.isArray(p.items) ? p.items.map(function (it) { return Object.assign({}, it); }) : [];
  const body = shell(T('review_title'),
    '<img class="apl-photo" alt="" data-ap="photo">' +
    '<div class="apl-note" style="margin-top:8px">' + esc(h.mealName(p.meal)) + ' · ' + esc(dayLabel(p.day)) + (p._name ? ' · ' + esc(p._name) : '') + '</div>' +
    (p.note ? '<div class="apl-note">' + esc(T('you_said')) + ' ' + esc(p.note) + '</div>' : '') +
    '<label>' + esc(T('search')) + '</label><input type="search" data-ap="q" autocomplete="off">' +
    '<div class="apl-res" data-ap="res"></div>' +
    '<div data-ap="rows"></div>' +
    '<div data-ap="sum"></div>' +
    '<label>' + esc(T('coach_note')) + '</label><textarea data-ap="cnote" maxlength="300"></textarea>' +
    '<button type="button" class="apl-btn pri" data-ap="ok">' + esc(T('confirm')) + '</button>' +
    '<button type="button" class="apl-btn" data-ap="retake">' + esc(T('ask_retake')) + '</button>' +
    '<p class="apl-msg" data-ap="msg"></p>');
  const photo = body.querySelector('[data-ap="photo"]');
  if (p._photo) photo.src = p._photo; else h.photo(p.id).then(function (src) { if (src) photo.src = src; });
  body.querySelector('[data-ap="cnote"]').value = p.coachNote || '';
  const q = body.querySelector('[data-ap="q"]');
  const res = body.querySelector('[data-ap="res"]');
  const rowsBox = body.querySelector('[data-ap="rows"]');
  const sum = body.querySelector('[data-ap="sum"]');
  const msg = body.querySelector('[data-ap="msg"]');

  function drawRows() {
    rowsBox.innerHTML = rows.length ? '' : '<p class="apl-empty">' + esc(T('items_empty')) + '</p>';
    rows.forEach(function (it, i) {
      const r = document.createElement('div');
      r.className = 'apl-row';
      const m = h.totals([it]);
      r.innerHTML = fimg(it.foodId) + '<div class="apl-n">' + esc(it.name) + '<small>' + Math.round(m.kcal) + ' ' + esc(T('kcal')) + '</small></div>' +
        '<input type="number" inputmode="decimal" min="1" step="5" value="' + esc(it.grams) + '" aria-label="' + esc(T('grams')) + '"><span>' + esc(T('grams')) + '</span>' +
        '<button type="button" aria-label="' + esc(T('remove')) + '">×</button>';
      r.querySelector('input').addEventListener('input', function (e) {
        it.grams = Math.max(0, num(e.target.value));
        r.querySelector('small').textContent = Math.round(h.totals([it]).kcal) + ' ' + T('kcal');
        drawSum();
      });
      r.querySelector('button').addEventListener('click', function () { rows.splice(i, 1); drawRows(); });
      rowsBox.appendChild(r);
    });
    drawSum();
  }
  function drawSum() {
    sum.innerHTML = rows.length ? macroGrid(h.totals(rows)) : '';
  }
  q.addEventListener('input', function () {
    const found = h.foods(q.value);
    res.innerHTML = '';
    if (q.value.trim() && !found.length) { res.innerHTML = '<div class="apl-li">' + esc(T('no_match')) + '</div>'; return; }
    found.forEach(function (f) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'apl-li';
      b.innerHTML = fimg(f.id) + '<span>' + esc(f.name) + '</span><small>' + Math.round(f.c100) + ' ' + esc(T('kcal')) + ' / 100 ' + esc(T('g')) + '</small>';
      b.addEventListener('click', function () {
        rows.push({ name: f.name, foodId: f.id, grams: 100, c100: f.c100, p100: f.p100, cb100: f.cb100, f100: f.f100 });
        q.value = '';
        res.innerHTML = '';
        drawRows();
        const inputs = rowsBox.querySelectorAll('input');
        if (inputs.length) { inputs[inputs.length - 1].focus(); inputs[inputs.length - 1].select(); }
      });
      res.appendChild(b);
    });
  });
  drawRows();

  async function save(status) {
    const note = body.querySelector('[data-ap="cnote"]').value.trim();
    const good = rows.filter(function (it) { return Number(it.grams) > 0; });
    if (status === 'confirmed' && !good.length) { msg.className = 'apl-msg err'; msg.textContent = T('need_items'); return; }
    if (status === 'retake' && !note) { msg.className = 'apl-msg err'; msg.textContent = T('need_note'); return; }
    body.querySelectorAll('.apl-btn').forEach(function (b) { b.disabled = true; });
    msg.className = 'apl-msg';
    msg.textContent = T('sending');
    try {
      const patch = await h.review(p.id, { status: status, items: good, coachNote: note });
      Object.assign(p, patch);
      msg.className = 'apl-msg ok';
      msg.textContent = status === 'retake' ? T('retake_saved') : T('saved');
      setTimeout(close, 1000);
      if (coachFor) loadCoach(coachFor);
      checkPending(true);
    } catch (e) {
      body.querySelectorAll('.apl-btn').forEach(function (b) { b.disabled = false; });
      msg.className = 'apl-msg err';
      msg.textContent = T('failed');
    }
  }
  body.querySelector('[data-ap="ok"]').addEventListener('click', function () { save('confirmed'); });
  body.querySelector('[data-ap="retake"]').addEventListener('click', function () { save('retake'); });
}

/* ------------------------------------------------------------ التركيب */
function visible(el) { return !!(el && !el.classList.contains('hidden') && el.offsetParent !== null); }

function tick() {
  const h = H();
  if (!h) return;

  /* العميل */
  const cn = document.getElementById('client-nutrition');
  if (h.self() && visible(cn)) {
    const card = document.getElementById('apl-client-card');
    if (!card || card.getAttribute('data-lang') !== lang()) renderClient();
    loadClient(false);
  } else {
    const card = document.getElementById('apl-client-card');
    if (card && !h.self()) card.remove();
  }

  /* المدرب داخل تغذية العميل */
  const panel = document.getElementById('nutrition-panel');
  if (h.isCoach() && visible(panel)) {
    const c = h.currentClient();
    const card = document.getElementById('apl-coach-card');
    if (c.email && c.email !== coachFor) loadCoach(c.email);
    else if (!card || card.getAttribute('data-lang') !== lang()) renderCoach();
  }

  /* شريط الصور المنتظرة في قائمة العملاء */
  const search = document.getElementById('clients-search');
  if (h.isCoach() && visible(search)) {
    checkPending(false);
    renderBanner();
  }
}

function init() {
  let t = 0;
  const run = function () { if (t) return; t = setTimeout(function () { t = 0; try { tick(); } catch (e) { /* لا نوقف الصفحة */ } }, 350); };
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'lang'] });
  new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  run();
}

window.ADAM_PLATE = { refresh: function () { clientLoadedAt = 0; pendingCheckedAt = 0; tick(); }, close: close };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
