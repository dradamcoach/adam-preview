/* ============================================================
   ADAM — منطق مشترك للبيانات الحقيقية (بدون DOM وبدون Firebase)
   ------------------------------------------------------------
   الملف ده بيجمع الحاجات اللي شاشات v6 والمدرب محتاجينها من بيانات
   حقيقية، وكله دوال نقية (pure) عشان يتختبر لوحده:

   • أهداف المياه لكل عميل (targets.water) مع الرجوع لـ 8 أكواب
   • مفاتيح العضلات: v6 بيستخدم 'middleback' والتطبيق 'middle back'
   • مفاتيح الأدوات: v6 بيستخدم 'e-z-curl-bar' والمكتبة 'e-z curl bar'
   • سجل الجلسات: جلسة لكل يوم تتمرن فيه، مش بتتمسح بكرة
   • "آخر مرة" و"تطور الحمل" لتمرين معيّن من السجل
   • مؤقت الجلسة (حساب المدة من وقت البداية)

   أي حاجة هنا بتضيف حقول جديدة بس على مستندات موجودة، ومفيش أي حقل
   قديم بيتغيّر شكله — العميل اللي عنده progress قديم بيفضل شغال زي ما هو.
   ============================================================ */

/* ---------- العضلات ---------- */

/* مفاتيح v6 المعتمدة (نفس أسماء الصور في assets/v6/mu) */
export const MUSCLE_KEYS = [
  'chest', 'shoulders', 'biceps', 'forearms', 'abdominals', 'obliques',
  'neck', 'lats', 'traps', 'triceps', 'middleback', 'lowerback',
  'glutes', 'quadriceps', 'hamstrings', 'adductors', 'calves', 'tibialis'
];

/* مكتبة التمارين فيها 'abductors' كمان، وملهاش مربّع في v6 */
export const LIBRARY_ONLY_MUSCLES = ['abductors'];

/*
 * عضلات مالهاش ولا تمرين واحد في المكتبة (اتأكدنا من الـ709: صفر
 * تمرين أساسي وصفر ثانوي). بنفلترها على أقرب مجموعة حقيقية بدل ما
 * العميل يدوس على مربّع ويلاقي المكتبة فاضية.
 */
export const MUSCLE_FALLBACK = {
  obliques: ['abdominals'],
  tibialis: ['calves'],
  abductors: ['glutes']
};

/* 'middle back' → 'middleback' · 'lower back' → 'lowerback' */
export function muscleKey(value) {
  return String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
}

/* العكس: المفتاح اللي المكتبة والتطبيق بيفهموه */
export function appMuscleKey(value) {
  const key = muscleKey(value);
  if (key === 'middleback') return 'middle back';
  if (key === 'lowerback') return 'lower back';
  return key;
}

/* كل مفاتيح المكتبة اللي بتخص العضلة دي (بما فيها البديل) */
export function muscleFilterKeys(value) {
  const key = muscleKey(value);
  const out = [appMuscleKey(key)];
  (MUSCLE_FALLBACK[key] || []).forEach(function (alt) {
    const mapped = appMuscleKey(alt);
    if (out.indexOf(mapped) === -1) out.push(mapped);
  });
  return out;
}

/* قايمة مختارة من العميل: تنظيف وتوحيد وترتيب */
export function normalizeMuscleList(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  list.forEach(function (item) {
    const key = muscleKey(item);
    if (!key) return;
    if (MUSCLE_KEYS.indexOf(key) === -1 && LIBRARY_ONLY_MUSCLES.indexOf(key) === -1) return;
    if (out.indexOf(key) === -1) out.push(key);
  });
  return out;
}

/* ---------- الأدوات ---------- */

/* نفس قيم EQUIPMENT في app.js بالظبط (36 قيمة) */
export const EQUIPMENT_KEYS = [
  'body only', 'dumbbell', 'barbell', 'cable', 'machine', 'bands', 'kettlebells',
  'medicine ball', 'exercise ball', 'foam roll', 'e-z curl bar', 'wall',
  'pullup bar', 'cones', 'smith machine', 'bench', 'mini band', 'box', 'plate',
  'bike', 'landmine', 'ladder', 'sled', 'step', 'skierg', 'sandbag', 'rower',
  'jump rope', 'bosu', 'weight vest', 'battle rope', 'balance board',
  'treadmill', 'suspension', 'hurdles', 'other'
];

export function equipmentSlug(value) {
  return String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_]+/g, '-');
}

export function equipmentKey(value) {
  const slug = equipmentSlug(value);
  for (let i = 0; i < EQUIPMENT_KEYS.length; i++) {
    if (equipmentSlug(EQUIPMENT_KEYS[i]) === slug) return EQUIPMENT_KEYS[i];
  }
  return '';
}

export function normalizeEquipmentList(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  list.forEach(function (item) {
    const key = equipmentKey(item);
    if (!key || out.indexOf(key) !== -1) return;
    out.push(key);
  });
  return out;
}

/* ---------- المياه ---------- */

export const WATER_GOAL_DEFAULT = 8;
export const WATER_GOAL_MAX = 30;

/* هدف المياه الحقيقي للعميل، ولو مش متسجل بيرجع 8 زي الأول */
export function resolveWaterGoal(targets) {
  const raw = targets && targets.water;
  const n = Number(raw);
  if (!isFinite(n) || n <= 0) return WATER_GOAL_DEFAULT;
  return Math.min(WATER_GOAL_MAX, Math.max(1, Math.round(n)));
}

/* القراءة العكسية وقت الحفظ: فاضي أو صفر = مفيش هدف، نسيب الافتراضي */
export function waterTargetForSave(value) {
  if (value === '' || value === null || value === undefined) return 0;
  const n = Number(value);
  if (!isFinite(n) || n <= 0) return 0;
  return Math.min(WATER_GOAL_MAX, Math.max(1, Math.round(n)));
}

/* ---------- مؤقت الجلسة ---------- */

export function elapsedSeconds(startedAt, now) {
  const start = typeof startedAt === 'number' ? startedAt : Date.parse(startedAt);
  const end = now === undefined || now === null ? Date.now() : (typeof now === 'number' ? now : Date.parse(now));
  if (!isFinite(start) || !isFinite(end) || end < start) return 0;
  return Math.round((end - start) / 1000);
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = h ? String(m).padStart(2, '0') : String(m);
  return (h ? h + ':' : '') + mm + ':' + String(s).padStart(2, '0');
}

/* ---------- سجل الجلسات ---------- */

export const SESSION_CAP = 60;
/* حد أمان لحجم مستند progress (Firestore 1MB) — لو السجل كبر بنشيل الأقدم */
export const SESSION_BYTES_CAP = 180000;

function num(value) {
  const n = parseFloat(value);
  return isFinite(n) ? n : 0;
}

function pad2(n) { return String(n).padStart(2, '0'); }

export function dateStamp(date) {
  const d = date instanceof Date ? date : (date ? new Date(date) : new Date());
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

/* مجموعات تمرين واحد في الجلسة: [[كجم، عدة], ...] */
export function compactSets(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map(function (row) {
    return [num(row && row.weight), num(row && row.reps)];
  }).filter(function (pair) { return pair[0] > 0 || pair[1] > 0; });
}

export function exerciseVolume(rows) {
  if (!Array.isArray(rows)) return 0;
  return Math.round(rows.reduce(function (sum, pair) {
    if (!Array.isArray(pair)) return sum;
    return sum + num(pair[0]) * num(pair[1]);
  }, 0));
}

export function topWeight(rows) {
  if (!Array.isArray(rows)) return 0;
  return rows.reduce(function (top, pair) {
    if (!Array.isArray(pair)) return top;
    return Math.max(top, num(pair[0]));
  }, 0);
}

/*
 * جلسة واحدة. setsByExercise = [{ lib, key, name, sets:[{weight,reps}] }]
 * بتحفظ كل تمرين بمجموعاته، وبتشيل التمارين اللي ملهاش ولا مجموعة.
 */
export function makeSession(input) {
  const data = input || {};
  const start = data.startedAt ? (typeof data.startedAt === 'number' ? new Date(data.startedAt) : new Date(data.startedAt)) : new Date();
  const end = data.endedAt ? (typeof data.endedAt === 'number' ? new Date(data.endedAt) : new Date(data.endedAt)) : new Date();
  const exercises = [];
  (Array.isArray(data.setsByExercise) ? data.setsByExercise : []).forEach(function (row) {
    if (!row) return;
    const sets = compactSets(row.sets);
    if (!sets.length) return;
    exercises.push({
      lib: String(row.lib || ''),
      k: String(row.key || ''),
      n: String(row.name || '').slice(0, 80),
      s: sets
    });
  });
  const dur = Number.isFinite(Number(data.durationSec))
    ? Math.max(0, Math.round(Number(data.durationSec)))
    : elapsedSeconds(start.getTime(), end.getTime());
  const volume = exercises.reduce(function (sum, ex) { return sum + exerciseVolume(ex.s); }, 0);
  const top = exercises.reduce(function (best, ex) { return Math.max(best, topWeight(ex.s)); }, 0);
  const pain = data.pain && (num(data.pain.level) > 0 || data.pain.area)
    ? { area: String(data.pain.area || ''), level: Math.max(0, Math.min(10, Math.round(num(data.pain.level)))), note: String(data.pain.note || '').slice(0, 300), k: String(data.pain.k || '') }
    : null;
  return {
    id: String(data.id || ('ss_' + start.getTime())),
    date: String(data.date || dateStamp(start)),
    day: Number.isFinite(Number(data.day)) ? Number(data.day) : null,
    session: Number.isFinite(Number(data.session)) ? Number(data.session) : 0,
    title: String(data.title || '').slice(0, 80),
    start: start.toISOString(),
    end: end.toISOString(),
    dur: dur,
    ex: exercises,
    vol: volume,
    top: top,
    sets: exercises.reduce(function (sum, ex) { return sum + ex.s.length; }, 0),
    pain: pain,
    note: String(data.note || '').slice(0, 500),
    src: String(data.src || 'app')
  };
}

function trimByBytes(list, cap, bytesCap) {
  let out = list.slice(0, cap);
  let size = 0;
  try { size = JSON.stringify(out).length; } catch (e) { size = 0; }
  while (out.length > 1 && size > bytesCap) {
    out = out.slice(0, out.length - 1);
    try { size = JSON.stringify(out).length; } catch (e) { size = 0; }
  }
  return out;
}

/*
 * إضافة جلسة للسجل. السجل مرتّب من الأحدث للأقدم، والجلسة اللي ليها نفس
 * الـid بتتستبدل (يعني إعادة حفظ نفس الجلسة مش بتكررها).
 */
export function appendSession(list, entry, options) {
  const opts = options || {};
  const cap = opts.cap || SESSION_CAP;
  const bytesCap = opts.bytesCap || SESSION_BYTES_CAP;
  const rows = (Array.isArray(list) ? list : []).filter(function (row) {
    return row && typeof row === 'object' && row.id && row.date;
  });
  const out = [];
  let replaced = false;
  rows.forEach(function (row) {
    if (row.id === entry.id) { out.push(entry); replaced = true; } else out.push(row);
  });
  if (!replaced) out.push(entry);
  out.sort(function (a, b) {
    const da = String(a.date) + '|' + String(a.start || '');
    const db = String(b.date) + '|' + String(b.start || '');
    return db < da ? -1 : db > da ? 1 : 0;
  });
  return trimByBytes(out, cap, bytesCap);
}

/* نفس التمرين: بمعرّف المكتبة لو موجود، وإلا بمفتاح الخانة */
function sameExercise(sessionEx, ref) {
  if (!sessionEx || !ref) return false;
  if (ref.lib && sessionEx.lib) return sessionEx.lib === ref.lib;
  return !!ref.key && sessionEx.k === ref.key;
}

/* آخر مرة العميل عمل التمرين ده — للعرض جنب التمرين في الشاشة */
export function lastTimeFor(list, ref) {
  if (!Array.isArray(list) || !ref) return null;
  for (let i = 0; i < list.length; i++) {
    const session = list[i];
    const rows = (session && session.ex) || [];
    for (let j = 0; j < rows.length; j++) {
      if (sameExercise(rows[j], ref)) {
        return {
          date: session.date,
          sessionId: session.id,
          sets: rows[j].s,
          top: topWeight(rows[j].s),
          vol: exerciseVolume(rows[j].s)
        };
      }
    }
  }
  return null;
}

/* تطور الحمل: أقصى وزن والحمل الكلي لكل مرة، من الأقدم للأحدث */
export function trendFor(list, ref, limit) {
  if (!Array.isArray(list) || !ref) return [];
  const out = [];
  list.forEach(function (session) {
    const rows = (session && session.ex) || [];
    rows.forEach(function (row) {
      if (!sameExercise(row, ref)) return;
      out.push({ date: session.date, top: topWeight(row.s), vol: exerciseVolume(row.s), sets: row.s.length });
    });
  });
  out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  const n = Number(limit) > 0 ? Number(limit) : 10;
  return out.slice(-n);
}

/* تعديل جلسة موجودة (ألم أو ملاحظة المدرب) من غير ما نغيّر باقي السجل */
export function patchSession(list, id, patch) {
  if (!Array.isArray(list)) return [];
  return list.map(function (row) {
    if (!row || row.id !== id) return row;
    return Object.assign({}, row, patch || {});
  });
}

/* ملخص سريع للشاشة: عدد الجلسات في آخر ٧ أيام وحجم آخر جلسة */
export function recentSummary(list, today, days) {
  const span = Number(days) > 0 ? Number(days) : 7;
  const base = today ? new Date(today + 'T12:00:00') : new Date();
  const from = new Date(base);
  from.setDate(from.getDate() - (span - 1));
  const fromStamp = dateStamp(from);
  const todayStamp = dateStamp(base);
  let count = 0;
  (Array.isArray(list) ? list : []).forEach(function (row) {
    if (row && row.date >= fromStamp && row.date <= todayStamp) count += 1;
  });
  const last = (Array.isArray(list) && list.length) ? list[0] : null;
  return {
    sessions: count,
    lastDate: last ? last.date : '',
    lastVolume: last ? Number(last.vol) || 0 : 0,
    lastDuration: last ? Number(last.dur) || 0 : 0
  };
}


/* ---------- حجم الشغل اليومي لآخر N يوم (للرسم البياني في v6) ---------- */
export function weekVolume(list, today, days) {
  const span = Number(days) > 0 ? Number(days) : 7;
  const base = today ? new Date(today + 'T12:00:00') : new Date();
  const rows = Array.isArray(list) ? list : [];
  const out = [];
  for (let i = span - 1; i >= 0; i -= 1) {
    const d = new Date(base);
    d.setDate(d.getDate() - i);
    const st = dateStamp(d);
    let vol = 0, sets = 0, n = 0;
    rows.forEach(function (r) {
      if (!r || r.date !== st) return;
      vol += Number(r.vol) || 0;
      sets += Number(r.sets) || 0;
      n += 1;
    });
    out.push({ date: st, vol: vol, sets: sets, n: n });
  }
  return out;
}

/* ---------- حجم الشغل لكل تمرين (بالـlib id) في آخر N يوم — لتوزيع العضلات ---------- */
export function weekLibs(list, today, days) {
  const span = Number(days) > 0 ? Number(days) : 7;
  const base = today ? new Date(today + 'T12:00:00') : new Date();
  const from = new Date(base);
  from.setDate(from.getDate() - (span - 1));
  const fromStamp = dateStamp(from);
  const toStamp = dateStamp(base);
  const rows = Array.isArray(list) ? list : [];
  const map = {};
  rows.forEach(function (r) {
    if (!r || r.date < fromStamp || r.date > toStamp) return;
    (Array.isArray(r.ex) ? r.ex : []).forEach(function (ex) {
      const lib = String((ex && ex.lib) || '');
      if (!lib) return;
      map[lib] = (map[lib] || 0) + exerciseVolume((ex && ex.s) || []);
    });
  });
  return Object.keys(map).map(function (lib) { return { lib: lib, vol: Math.round(map[lib]) }; })
    .sort(function (a, b) { return b.vol - a.vol; })
    .slice(0, 40);
}

/* ---------- تفضيلات العميل (العضلات والأدوات والرياضة) ---------- */

/*
 * clients/{email} هو المكان اللي العميل بيتحفظ فيه. الحقول الجديدة:
 *   focusMuscles : ['chest','middleback']   مفاتيح v6
 *   equipment    : ['dumbbell','bench']     مفاتيح المكتبة
 * مفيش حقل قديم بيتغيّر، ومستند العميل اللي مالوش الحقول دي بيرجع قوايم فاضية.
 */
export function clientPrefsFromDoc(doc) {
  const data = doc || {};
  const gender = String(data.gender || '').toLowerCase();
  const sports = Array.isArray(data.sports) ? data.sports.filter(Boolean) : [];
  return {
    name: String(data.name || '').trim(),
    sex: (gender === 'female' || gender === 'f' || gender === 'أنثى') ? 'f' : 'm',
    sport: String(data.sport || sports[0] || ''),
    sports: sports.length ? sports : (data.sport ? [String(data.sport)] : []),
    muscles: normalizeMuscleList(data.focusMuscles),
    equipment: normalizeEquipmentList(data.equipment),
    trainingDays: Math.max(0, Math.min(7, Math.round(Number(data.trainingDaysPref) || 0)))
  };
}

/* الحقل اللي بيتكتب على مستند العميل لما يختار من شاشة العضلة أو الأدوات */
export function prefsPatch(kind, list, at) {
  const stamp = at || new Date().toISOString();
  if (kind === 'muscles') return { focusMuscles: normalizeMuscleList(list), focusMusclesAt: stamp };
  if (kind === 'equipment') return { equipment: normalizeEquipmentList(list), equipmentAt: stamp };
  if (kind === 'days') {
    const n = Math.max(0, Math.min(7, Math.round(Number(list) || 0)));
    return { trainingDaysPref: n ? String(n) : '', trainingDaysAt: stamp };
  }
  if (kind === 'sports') {
    const sports = Array.isArray(list) ? list.filter(function (x) { return typeof x === 'string' && x; }) : [];
    return { sports: sports, sport: sports[0] || '', sportsAt: stamp };
  }
  throw new Error('unknown prefs kind: ' + kind);
}

/* ---------- تجهيز بيانات شاشات v6 من المستندات الحقيقية ---------- */

function weekdayIndex(date) {
  const d = date ? new Date(date) : new Date();
  return (d.getDay() + 1) % 7; /* السبت = 0 زي التطبيق */
}

function exerciseSetsCount(exercise) {
  if (!exercise) return 0;
  if (Array.isArray(exercise.setDetails) && exercise.setDetails.length) return exercise.setDetails.length;
  const n = parseInt(exercise.sets, 10);
  return isNaN(n) ? 0 : n;
}

function daySections(day) {
  const out = [];
  const sections = (day && day.sections) || {};
  Object.keys(sections).forEach(function (key) {
    (sections[key] || []).forEach(function (exercise, index) {
      out.push({ key: key, index: index, exercise: exercise, slot: 's0|' + key + ':' + index });
    });
  });
  /* الشكل القديم: اليوم فيه exercises[] على طول بدل sections{main:[...]}.
     نفس اللي normalizeDay في app.js بيعمله، وإلا البرامج القديمة تطلع جلسة فاضية. */
  if (!out.length && day && Array.isArray(day.exercises)) {
    day.exercises.forEach(function (exercise, index) {
      out.push({ key: 'main', index: index, exercise: exercise, slot: 's0|main:' + index });
    });
  }
  (day && Array.isArray(day.extraSessions) ? day.extraSessions : []).forEach(function (session) {
    const secs = (session && session.sections) || {};
    Object.keys(secs).forEach(function (key) {
      (secs[key] || []).forEach(function (exercise, index) {
        out.push({ key: key, index: index, exercise: exercise, slot: 'x|' + key + ':' + index });
      });
    });
  });
  return out;
}

/*
 * بيرجع الكائن اللي بيتدي لـ AdamV6.setData بالظبط، مبني من:
 *   client    = clients/{email}
 *   nutrition = nutrition/{email}
 *   workout   = workouts/{email}
 *   progress  = progress/{email}
 *   foodlog   = foodlog/{email}
 * أي مستند ناقص بيتعامل معاه كصفر، مش كخطأ.
 */
export function buildV6Data(input) {
  const docs = input || {};
  const prefs = clientPrefsFromDoc(docs.client);
  const nutrition = docs.nutrition || {};
  const week = (docs.workout && Array.isArray(docs.workout.week)) ? docs.workout.week : [];
  const progress = docs.progress || {};
  const foodDays = (docs.foodlog && docs.foodlog.days) || {};
  const idx = Number.isFinite(Number(docs.todayIndex)) ? Number(docs.todayIndex) : weekdayIndex(docs.today);
  const day = week[idx] || null;
  const rows = daySections(day);
  const dayStamp = docs.today ? String(docs.today).slice(0, 10) : dateStamp(new Date());

  const setsDone = (progress.date === dayStamp && progress.setsDone) ? progress.setsDone : {};
  const actualSets = (progress.date === dayStamp && progress.actualSets) ? progress.actualSets : {};
  const totalSets = rows.reduce(function (sum, row) { return sum + (exerciseSetsCount(row.exercise) || 1); }, 0);
  const doneSets = rows.reduce(function (sum, row) {
    const n = exerciseSetsCount(row.exercise) || 1;
    const raw = setsDone[row.slot];
    const value = raw === -1 ? n : Math.max(0, Math.min(n, Number(raw) || 0));
    return sum + value;
  }, 0);

  const log = foodDays[dayStamp] || {};
  const mealsLogged = (Array.isArray(log.eaten) ? log.eaten.length : 0) + (Array.isArray(log.extra) ? log.extra.length : 0);
  const planItems = (function () {
    const meals = (day && day.meals) || {};
    return Object.keys(meals).reduce(function (sum, key) { return sum + ((meals[key] || []).length); }, 0);
  })();
  const mealsTarget = planItems ? Math.max(1, Math.ceil(planItems * 0.6)) : 0;
  const goal = resolveWaterGoal(nutrition.targets);
  const water = Math.max(0, Math.min(goal, Number(log.water) || 0));

  const sessions = Array.isArray(progress.sessions) ? progress.sessions : [];
  const firstOpen = rows.filter(function (row) {
    const n = exerciseSetsCount(row.exercise) || 1;
    const raw = setsDone[row.slot];
    const value = raw === -1 ? n : Math.max(0, Math.min(n, Number(raw) || 0));
    return value < n;
  })[0] || rows[0] || null;

  let session = null;
  if (firstOpen) {
    const ex = firstOpen.exercise || {};
    const prescribed = Array.isArray(ex.setDetails) && ex.setDetails.length
      ? ex.setDetails.map(function (s) { return { weight: s.weight, reps: s.reps, rest: s.rest }; })
      : Array.from({ length: exerciseSetsCount(ex) || 1 }).map(function () {
        return { weight: ex.load || '', reps: ex.reps || '', rest: ex.rest || '' };
      });
    const actual = actualSets[firstOpen.slot];
    const last = lastTimeFor(sessions, { lib: ex.libId || '', key: firstOpen.slot });
    session = {
      idx: rows.indexOf(firstOpen) + 1,
      total: rows.length,
      slot: firstOpen.slot,
      name: String(ex.name || ''),
      libId: String(ex.libId || ''),
      eq: String(ex.eq || ''),
      muscle: String(ex.primaryMuscles || ''),
      sets: prescribed.map(function (row, i) {
        const done = Array.isArray(actual) ? actual[i] : null;
        return { kg: Number((done && done.weight) || row.weight) || 0, reps: Number((done && done.reps) || row.reps) || 0, rest: row.rest || '' };
      }),
      cur: (function () {
        let n = 0;
        prescribed.forEach(function () { n += 1; });
        const raw = setsDone[firstOpen.slot];
        return raw === -1 ? n : Math.max(0, Math.min(n, Number(raw) || 0));
      })(),
      lastTime: last
    };
  }

  const completedSessions = sessions.length ? sessions[0] : null;

  return {
    lang: docs.lang === 'en' ? 'en' : 'ar',
    name: prefs.name || '',
    sex: prefs.sex,
    picked: prefs.muscles,
    sports: prefs.sports,
    tools: prefs.equipment,
    rings: [
      { key: 'train', done: doneSets, total: totalSets || 0 },
      { key: 'food', done: mealsLogged, total: mealsTarget },
      { key: 'water', done: water, total: goal }
    ],
    water: { done: water, total: goal },
    days: { target: prefs.trainingDays || 0, max: 7 },
    workout: {
      title: String((day && day.title) || (session && session.name) || ''),
      minutes: Math.round(totalSets * 1.9),
      count: rows.length,
      rest: !!(day && day.rest)
    },
    session: session,
    complete: completedSessions ? {
      date: completedSessions.date,
      duration: formatClock(completedSessions.dur),
      loadKg: completedSessions.vol,
      sets: completedSessions.sets,
      pain: completedSessions.pain,
      note: completedSessions.note || ''
    } : null,
    progress: Object.assign(recentSummary(sessions, dayStamp, 7), {
      week: weekVolume(sessions, dayStamp, 7),
      libs: weekLibs(sessions, dayStamp, 7)
    })
  };
}
