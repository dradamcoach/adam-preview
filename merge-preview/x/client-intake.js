/*
 * استبيان العميل بعد التسجيل — أسئلة قليلة تكمّل شاشة البيانات الأولى.
 *
 * يظهر مرة واحدة للعميل المسجَّل الذي أكمل بياناته (healthConsentAt موجود)
 * ولم يُجب بعد (intakeAt غير موجود). «لاحقًا» يؤجله يومًا.
 *
 * أين تُحفظ الإجابات:
 *  - مكان التمرين والأدوات والمستوى وطريقة التواصل → clients/{email}
 *    (بيانات تدريب عادية، ليست صحية)
 *  - أسئلة السلامة (على نمط PAR-Q+) → health/{email}.conditions
 *    كحالات تحتاج إذن طبيب (chest_pain / faint_dizzy / supervised)
 *  - الأدوية ورقم الطوارئ → health/{email}.note
 *  مستند health صلاحياته أضيق: العميل وفريقه المتابع وإدارة ADAM فقط.
 *  لا نضيف حقولًا جديدة إلى مستند health، فقط conditions و note الموجودان.
 *
 * التصميم يعيد استخدام تنسيق شاشة اختيار نوع الحساب (account-type.css).
 */
import { getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, arrayUnion } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const LATER_KEY = 'adam-intake-later';
const PLACES = ['gym', 'home', 'outdoor', 'mixed'];
const LEVELS = ['beginner', 'intermediate', 'advanced'];
const CONTACTS = ['whatsapp', 'call', 'app'];
const SAFETY = ['chest_pain', 'faint_dizzy', 'supervised'];

const TX = {
  ar: {
    kicker: 'برنامجك',
    title: 'أسئلة سريعة لتجهيز برنامجك',
    sub: 'دقيقة واحدة تساعد فريقك على بناء برنامج يناسبك بأمان.',
    place_q: 'أين تتمرن غالبًا؟',
    place_gym: 'في الجيم', place_home: 'في البيت', place_outdoor: 'في الخارج (حديقة أو ملعب)', place_mixed: 'أكثر من مكان',
    equip_q: 'ما الأدوات المتاحة لك؟ (اختياري)',
    equip_ph: 'مثل: دمبلز، أحبال مقاومة، عقلة',
    level_q: 'ما مستوى خبرتك في التمرين؟',
    level_beginner: 'مبتدئ (أقل من 6 أشهر)', level_intermediate: 'متوسط (من 6 أشهر إلى سنتين)', level_advanced: 'متقدم (أكثر من سنتين)',
    contact_q: 'كيف تفضّل أن يتواصل معك فريقك؟',
    contact_whatsapp: 'واتساب', contact_call: 'مكالمة هاتفية', contact_app: 'رسائل داخل التطبيق',
    safety_h: 'أسئلة السلامة قبل التمرين',
    safety_s: 'أجب بصدق. أي إجابة بـ«نعم» تعني أن فريقك سينتظر إذن طبيبك قبل بدء البرنامج.',
    safety_chest_pain: 'هل تشعر بألم في الصدر أثناء المجهود أو النشاط البدني؟',
    safety_faint_dizzy: 'هل فقدت وعيك أو شعرت بدوخة شديدة خلال آخر 12 شهرًا؟',
    safety_supervised: 'هل قال لك طبيب ألا تتمرن إلا تحت إشراف طبي؟',
    yes: 'نعم', no: 'لا',
    meds_q: 'هل تتناول أدوية بانتظام؟ اكتب أسماءها (اختياري)',
    emerg_q: 'اسم ورقم شخص نتواصل معه في حالة الطوارئ (اختياري)',
    privacy: 'إجابات السلامة والأدوية ورقم الطوارئ تُحفظ مع بياناتك الصحية، ولا يراها إلا أنت وفريقك المتابع وإدارة ADAM.',
    save: 'حفظ', saving: 'جارٍ الحفظ…', later: 'لاحقًا',
    need: 'أجب عن الأسئلة المعلَّمة بنجمة',
    failed: 'تعذّر الحفظ، حاول مرة أخرى.',
    done_h: 'شكرًا لك',
    done_s: 'وصلت إجاباتك إلى فريقك.',
    done_wait: 'لأنك أجبت بـ«نعم» في أسئلة السلامة، سينتظر فريقك إذن طبيبك قبل بدء البرنامج.',
    close: 'متابعة',
    note_meds: 'الأدوية',
    note_emerg: 'للطوارئ',
    lang: 'EN',
    // للمدرب
    cb_place: 'مكان التمرين', cb_equip: 'الأدوات المتاحة', cb_level: 'مستوى الخبرة', cb_contact: 'التواصل المفضّل'
  },
  en: {
    kicker: 'Your plan',
    title: 'Quick questions to set up your plan',
    sub: 'One minute that helps your team build a plan that fits you safely.',
    place_q: 'Where do you usually train?',
    place_gym: 'At the gym', place_home: 'At home', place_outdoor: 'Outdoors (park or field)', place_mixed: 'More than one place',
    equip_q: 'What equipment do you have? (optional)',
    equip_ph: 'e.g. dumbbells, resistance bands, pull-up bar',
    level_q: 'How experienced are you with training?',
    level_beginner: 'Beginner (under 6 months)', level_intermediate: 'Intermediate (6 months to 2 years)', level_advanced: 'Advanced (over 2 years)',
    contact_q: 'How would you like your team to reach you?',
    contact_whatsapp: 'WhatsApp', contact_call: 'Phone call', contact_app: 'In-app messages',
    safety_h: 'Safety questions before training',
    safety_s: 'Answer honestly. Any "yes" means your team waits for your doctor\'s clearance before starting the plan.',
    safety_chest_pain: 'Do you feel chest pain during exertion or physical activity?',
    safety_faint_dizzy: 'Have you fainted or felt severely dizzy in the last 12 months?',
    safety_supervised: 'Has a doctor told you to exercise only under medical supervision?',
    yes: 'Yes', no: 'No',
    meds_q: 'Do you take medication regularly? List them (optional)',
    emerg_q: 'Emergency contact name and number (optional)',
    privacy: 'Your safety answers, medication and emergency contact are kept with your health data, seen only by you, your own team and ADAM admins.',
    save: 'Save', saving: 'Saving…', later: 'Later',
    need: 'Answer the questions marked with a star',
    failed: 'Could not save, please try again.',
    done_h: 'Thank you',
    done_s: 'Your answers reached your team.',
    done_wait: 'Because you answered "yes" to a safety question, your team will wait for your doctor\'s clearance before starting the plan.',
    close: 'Continue',
    note_meds: 'Medication',
    note_emerg: 'Emergency contact',
    lang: 'العربية',
    cb_place: 'Training place', cb_equip: 'Equipment', cb_level: 'Experience', cb_contact: 'Preferred contact'
  }
};

function lang() {
  const l = document.documentElement.lang || localStorage.getItem('adam-lang') || 'en';
  return l === 'en' ? 'en' : 'ar';
}
function T(key, l) {
  const L = l || lang();
  return (TX[L] && TX[L][key]) || TX.ar[key] || key;
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/*
 * سطور لبطاقة «بيانات العميل» عند المدرب: [{label, value}]
 * app.js يستوردها، فلا تتكرر الترجمة هناك
 */
export function intakeBits(data, l) {
  const L = l === 'en' ? 'en' : 'ar';
  if (!data) return [];
  const out = [];
  if (PLACES.indexOf(data.trainingPlace) !== -1) out.push({ label: T('cb_place', L), value: T('place_' + data.trainingPlace, L) });
  if (data.equipment) out.push({ label: T('cb_equip', L), value: String(data.equipment).slice(0, 120) });
  if (LEVELS.indexOf(data.fitnessLevel) !== -1) out.push({ label: T('cb_level', L), value: T('level_' + data.fitnessLevel, L) });
  if (CONTACTS.indexOf(data.contactPref) !== -1) out.push({ label: T('cb_contact', L), value: T('contact_' + data.contactPref, L) });
  return out;
}

const st = { place: '', equip: '', level: '', contact: '', safety: {}, meds: '', emerg: '', msg: '', busy: false, done: false, waitDoctor: false };
let root = null;
let me = '';
let prevNote = '';
let healthRead = false;  // لا نكتب الملاحظة إلا لو قرأنا السابقة، حتى لا نمسحها

function readInputs() {
  if (!root) return;
  const g = function (id) { const el = root.querySelector('#ci-' + id); return el ? el.value : ''; };
  st.equip = g('equip'); st.meds = g('meds'); st.emerg = g('emerg');
}

function opts(group, keys, prefix, cur) {
  return '<div class="ci-opts" role="group">' + keys.map(function (k) {
    const on = cur === k;
    return '<button type="button" class="ci-opt' + (on ? ' on' : '') + '" data-ci-group="' + group + '" data-val="' + k + '" aria-pressed="' + on + '">' + esc(T(prefix + k)) + '</button>';
  }).join('') + '</div>';
}

function q(label, required, inner) {
  return '<div class="ci-q"><p class="ci-label">' + esc(label) + (required ? ' *' : '') + '</p>' + inner + '</div>';
}

function text(id, label, val, ph, area) {
  const input = area
    ? '<textarea class="at-input" id="ci-' + id + '" rows="2" maxlength="300">' + esc(val) + '</textarea>'
    : '<input class="at-input" id="ci-' + id + '" type="text" maxlength="160" value="' + esc(val) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '>';
  return '<label class="at-field ci-q" for="ci-' + id + '"><span>' + esc(label) + '</span>' + input + '</label>';
}

function render() {
  if (!root) return;
  let bodyHtml;
  if (st.done) {
    bodyHtml = '<div class="at-done"><span class="at-done-icon"><svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="5 12.5 10 17.5 19 7"></polyline></svg></span>' +
      '<h1 class="at-h1" id="ci-title">' + esc(T('done_h')) + '</h1><p class="at-sub">' + esc(T('done_s')) + '</p>' +
      (st.waitDoctor ? '<p class="at-sub ci-warn">' + esc(T('done_wait')) + '</p>' : '') + '</div>';
  } else {
    bodyHtml = '<span class="at-kicker">' + esc(T('kicker')) + '</span>' +
      '<h1 class="at-h1" id="ci-title">' + esc(T('title')) + '</h1><p class="at-sub">' + esc(T('sub')) + '</p>' +
      q(T('place_q'), true, opts('place', PLACES, 'place_', st.place)) +
      text('equip', T('equip_q'), st.equip, T('equip_ph')) +
      q(T('level_q'), true, opts('level', LEVELS, 'level_', st.level)) +
      q(T('contact_q'), true, opts('contact', CONTACTS, 'contact_', st.contact)) +
      '<h2 class="ci-h2">' + esc(T('safety_h')) + '</h2><p class="at-sub">' + esc(T('safety_s')) + '</p>' +
      SAFETY.map(function (k) {
        return q(T('safety_' + k), true, opts('safety:' + k, ['yes', 'no'], '', st.safety[k]));
      }).join('') +
      text('meds', T('meds_q'), st.meds, '', true) +
      text('emerg', T('emerg_q'), st.emerg) +
      '<p class="ci-privacy">' + esc(T('privacy')) + '</p>';
  }
  root.innerHTML =
    '<div class="at-panel" role="dialog" aria-modal="true" aria-labelledby="ci-title">' +
      '<div class="at-top"><span class="at-back-space"></span><span></span>' +
        '<button type="button" class="at-lang" data-ci-act="lang">' + esc(T('lang')) + '</button></div>' +
      '<div class="at-body">' + bodyHtml + '</div>' +
      '<div class="at-foot">' +
        '<p class="at-msg" aria-live="polite">' + esc(st.msg) + '</p>' +
        (st.done
          ? '<button type="button" class="at-btn" data-ci-act="close">' + esc(T('close')) + '</button>'
          : '<button type="button" class="at-btn" data-ci-act="save"' + (st.busy ? ' disabled' : '') + '>' + esc(st.busy ? T('saving') : T('save')) + '</button>' +
            '<button type="button" class="at-link at-link-quiet" data-ci-act="later">' + esc(T('later')) + '</button>') +
      '</div>' +
    '</div>';
}

function close() {
  if (!root) return;
  root.remove();
  root = null;
  document.documentElement.classList.remove('at-open');
}

async function save() {
  readInputs();
  const missing = !st.place || !st.level || !st.contact || SAFETY.some(function (k) { return !st.safety[k]; });
  if (missing) { st.msg = T('need'); render(); return; }
  st.busy = true; st.msg = ''; render();
  const db = getFirestore(getApp());
  try {
    // الصحة أولًا: لو فشلت لا نعلّم الاستبيان كمكتمل، فيظهر مرة أخرى
    const yes = SAFETY.filter(function (k) { return st.safety[k] === 'yes'; });
    const lines = [];
    if (st.meds.trim()) lines.push(TX.ar.note_meds + ': ' + st.meds.trim().slice(0, 300));
    if (st.emerg.trim()) lines.push(TX.ar.note_emerg + ': ' + st.emerg.trim().slice(0, 160));
    const health = {};
    if (yes.length) health.conditions = arrayUnion.apply(null, yes);
    if (lines.length && healthRead) health.note = (prevNote ? prevNote.replace(/\s+$/, '') + '\n' : '') + lines.join('\n');
    if (Object.keys(health).length) await setDoc(doc(db, 'health', me), health, { merge: true });

    await setDoc(doc(db, 'clients', me), {
      trainingPlace: st.place,
      equipment: st.equip.trim().slice(0, 160),
      fitnessLevel: st.level,
      contactPref: st.contact,
      intakeAt: new Date().toISOString()
    }, { merge: true });
    st.waitDoctor = yes.length > 0;
    st.busy = false; st.done = true; render();
  } catch (e) {
    st.busy = false; st.msg = T('failed'); render();
  }
}

function onClick(e) {
  const opt = e.target.closest('[data-ci-group]');
  if (opt) {
    readInputs();
    const g = opt.getAttribute('data-ci-group');
    const v = opt.getAttribute('data-val');
    if (g.indexOf('safety:') === 0) st.safety[g.slice(7)] = v;
    else st[g] = v;
    st.msg = '';
    render();
    return;
  }
  const act = e.target.closest('[data-ci-act]');
  if (!act) return;
  const a = act.getAttribute('data-ci-act');
  if (a === 'lang') { readInputs(); const b = document.getElementById('lang-btn'); if (b) b.click(); render(); return; }
  if (a === 'later') {
    try { localStorage.setItem(LATER_KEY, String(Date.now())); } catch (err) { /* وضع التصفح الخاص */ }
    close();
    return;
  }
  if (a === 'close') { close(); return; }
  if (a === 'save' && !st.busy) save();
}

function open() {
  if (root) return;
  root = document.createElement('div');
  root.id = 'client-intake-screen';
  root.className = 'at-screen';
  root.addEventListener('click', onClick);
  document.body.appendChild(root);
  document.documentElement.classList.add('at-open');
  render();
}

function laterActive() {
  try {
    const t = Number(localStorage.getItem(LATER_KEY)) || 0;
    return t && (Date.now() - t) < 24 * 60 * 60 * 1000;
  } catch (e) { return false; }
}

function hidden(id) {
  const el = document.getElementById(id);
  return !el || el.classList.contains('hidden');
}

// ننتظر حتى يصل العميل إلى شاشته، لا أثناء التسجيل أو اختيار الفريق
function openWhenReady(tries) {
  if (!me || root) return;
  if (document.querySelector('.at-screen')) { setTimeout(function () { openWhenReady(tries - 1); }, 2000); return; }
  if (!hidden('client-screen') && hidden('onboarding-screen') && hidden('team-screen')) { open(); return; }
  if (tries > 0) setTimeout(function () { openWhenReady(tries - 1); }, 2000);
}

async function check(user) {
  me = '';
  close();
  if (!user || !user.email || laterActive()) return;
  const email = user.email.toLowerCase();
  try {
    const db = getFirestore(getApp());
    const snap = await getDoc(doc(db, 'clients', email));
    if (!snap.exists()) return;
    const d = snap.data() || {};
    if (!d.healthConsentAt || d.intakeAt) return;
    /* العميل الجديد أنهى استبيان التسجيل للتو: لا نفتح استبيانًا ثانيًا فوقه في نفس الجلسة.
       يظهر في زيارة لاحقة بعد 24 ساعة من التسجيل */
    const signedAt = Date.parse(d.healthConsentAt) || 0;
    if (signedAt && Date.now() - signedAt < 24 * 60 * 60 * 1000) return;
    me = email;
    if (d.trainingPlace) st.place = d.trainingPlace;
    if (d.fitnessLevel) st.level = d.fitnessLevel;
    if (d.contactPref) st.contact = d.contactPref;
    if (d.equipment) st.equip = d.equipment;
    try {
      const h = await getDoc(doc(db, 'health', email));
      healthRead = true;
      if (h.exists()) {
        const hd = h.data() || {};
        prevNote = String(hd.note || '');
        (Array.isArray(hd.conditions) ? hd.conditions : []).forEach(function (k) {
          if (SAFETY.indexOf(k) !== -1) st.safety[k] = 'yes';
        });
      }
    } catch (e) { /* لو تعذّرت القراءة نكمل بدون الملاحظة السابقة */ }
    openWhenReady(300);
  } catch (e) { /* لا نعطّل التطبيق لو تعذّر التحقق */ }
}

function boot() {
  if (!getApps().length) { setTimeout(boot, 200); return; }
  onAuthStateChanged(getAuth(getApp()), check);
}

boot();
