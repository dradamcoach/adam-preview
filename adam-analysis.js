/* ============================================================================
   ADAM — تحليل التمرين من فيديو
   كل الحساب بيحصل على جهاز العميل. الفيديو مش بيترفع على أي سيرفر.
   الموديول بيدخل نفسه في الواجهة: الشريط، تايلة المدخل، ومدخل واحد في شاشة التمرين.
   ============================================================================ */
const AM_VER = '1';
const AM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const AM_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const AM_MOBILE = AM_IOS || /Android/i.test(navigator.userAgent);
const AM_MODEL_DIR = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_';
/* على الموبايل النسخة الخفيفة: 5.5 ميجا بدل 9.4 ميجا — فرق الذاكرة هو اللي بيقتل التاب في سافاري */
const AM_MODEL = AM_MODEL_DIR + (AM_MOBILE ? 'lite' : 'full') + '/float16/1/pose_landmarker_' + (AM_MOBILE ? 'lite' : 'full') + '.task';
const AM_FPS = 12;             /* كفاية لحساب التكرارات والزوايا، وبيقلل الشغل للنص */
const AM_MAX_FRAMES = 360;     /* سقف 30 ثانية عند 12 إطار/ث */
const AM_MAX_SEC = 30;         /* أطول جزء بيتحلل من الفيديو */
const TORSO_M = 0.50;          /* طول الجذع (كتف ← ورك) بالمتر — أساس تحويل البكسل لمتر */
const REP_MIN_ROM = 0.10;      /* أقل مدى بالمتر يتحسب عدّة */
const REP_MIN_SEC = 0.8;       /* أقصر تكرار ممكن — أقل من كده يبقى اهتزاز مش تكرار */
const EXT_MIN_GAP = 0.25;      /* أقل فرق زمني بين قمة وقاع */

const AM_STRIP = [
  ['SHOULDER', 'كتف'], ['LEGS', 'أرجل'], ['BACK', 'ظهر'],
  ['CHEST', 'صدر'], ['BICEPS', 'باي'], ['TRICEPS', 'تراي']
];
const AM_PICK = {
  SHOULDER: 'SHOULDER-0652.webp', LEGS: 'LEGS-0204.webp', BACK: 'BACK-0108.webp',
  CHEST: 'CHEST-0003.webp', BICEPS: 'BICEPS-0433.webp', TRICEPS: 'TRICEPS-0564.webp'
};

let LM = null, LM_BUSY = null;
const AM_URLS = [];   /* objectURLs مفتوحة — بتتحرر لما الشاشة تتقفل */
function amFreeUrls() { while (AM_URLS.length) { try { URL.revokeObjectURL(AM_URLS.pop()); } catch (e) {} } }
/* تحرير رابط واحد بالذات: مسارات الإلغاء والخطأ لازم تسيب الـblob،
   مش تستنى تحليل تاني يمشي على القايمة كلها */
function amDropUrl(url) {
  const i = AM_URLS.indexOf(url);
  if (i !== -1) AM_URLS.splice(i, 1);
  try { URL.revokeObjectURL(url); } catch (e) {}
}

/* لغة الواجهة: مداخل التحليل تتبع لغة التطبيق */
const amEN = () => document.documentElement.lang === 'en' || document.documentElement.dir === 'ltr';
const amL = (ar, en) => amEN() ? en : ar;
const amEl = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const amNum = (v, d) => (v == null || !isFinite(v)) ? '—' : Number(v).toFixed(d == null ? 1 : d);
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const norm90 = a => ((a + 90) % 180 + 180) % 180 - 90;
const angDeg = (a, b, c) => {
  const v1 = Math.atan2(a.y - b.y, a.x - b.x), v2 = Math.atan2(c.y - b.y, c.x - b.x);
  let d = Math.abs(v1 - v2) * 180 / Math.PI; if (d > 180) d = 360 - d; return d;
};

/* ---------------------------------------------------------------- المكتبة */
async function amLib() {
  if (LM) return LM;
  if (LM_BUSY) return LM_BUSY;
  LM_BUSY = (async () => {
    const m = await import(AM_CDN + '/vision_bundle.mjs');
    const fs = await m.FilesetResolver.forVisionTasks(AM_CDN + '/wasm');
    const opt = d => ({
      baseOptions: { modelAssetPath: AM_MODEL, delegate: d },
      runningMode: 'VIDEO', numPoses: 1,
      minPoseDetectionConfidence: 0.5, minTrackingConfidence: 0.5
    });
    /* سافاري على iOS بيكسر التاب مع GPU delegate — CPU هو المسار الآمن هناك */
    if (AM_IOS) { LM = await m.PoseLandmarker.createFromOptions(fs, opt('CPU')); }
    else {
      try { LM = await m.PoseLandmarker.createFromOptions(fs, opt('GPU')); }
      catch (e) { LM = await m.PoseLandmarker.createFromOptions(fs, opt('CPU')); }
    }
    return LM;
  })();
  return LM_BUSY;
}

/* ---------------------------------------------------------------- التحليل */
function amSeek(v, t) {
  return new Promise(res => {
    let done = false;
    const fin = () => { if (!done) { done = true; v.removeEventListener('seeked', fin); res(); } };
    v.addEventListener('seeked', fin);
    v.currentTime = t;
    setTimeout(fin, 400);
  });
}

let AM_TS = 0;   /* المحرك بيفضل عايش بين التحليلات — توقيت الفريمات لازم يزيد دايمًا */
async function amAnalyse(video, onProgress, onFrame, shouldAbort = () => false) {
  const det = await amLib();
  const dur = Math.min(video.duration || 0, AM_MAX_SEC);
  const step = 1 / AM_FPS;
  const frames = [];
  const n = Math.max(2, Math.min(AM_MAX_FRAMES, Math.round(dur / step)));
  const t0 = AM_TS;
  AM_TS += n * 33.4 + 1000;
  /* ===== فحص ظهور الجسم (٧٠٪) — قبل الديكود الكامل وقبل أي حساب تكرارات =====
     لو الجسم مش في الكادر، الرسالة لازم تقول «الجسم مش باين» مش «مفيش تكرارات».
     بنعيّن ٦ لحظات موزّعة على الفيديو، ولو ولا واحدة فيهم فيها جسم بنوقف هنا
     من غير ما نفكّ الفيديو كله. */
  let probeSeen = 0, probeHit = 0;
  {
    const probeN = 6;
    for (let k = 0; k < probeN; k++) {
      if (shouldAbort()) break;
      const at = Math.max(0, Math.min(dur - 0.02, (dur * (k + 0.5)) / probeN));
      await amSeek(video, at);
      let o = null;
      try { o = det.detectForVideo(video, t0 + k * 33.4); } catch (e) { o = null; }
      const p = o && o.landmarks && o.landmarks[0];
      probeSeen++;
      if (p && (p[11]?.visibility ?? 1) > 0.3 && (p[23]?.visibility ?? 1) > 0.3) probeHit++;
    }
    if (!shouldAbort() && probeSeen && probeHit / probeSeen < 0.7) {
      return { ok: false, reason: 'body', frames: probeSeen, sampled: probeSeen };
    }
  }
  for (let i = 0; i < n; i++) {
    if (shouldAbort()) break;
    await amSeek(video, Math.max(0, Math.min(dur - 0.02, i * step)));
    if (shouldAbort()) break;
    let out = null;
    try { out = det.detectForVideo(video, t0 + i * 33.4); } catch (e) { out = null; }
    const pts = out && out.landmarks && out.landmarks[0];
    if (pts) {
      const sh = mid(pts[11], pts[12]), hip = mid(pts[23], pts[24]);
      const torso = dist(sh, hip) || 0.001;
      const mPerUnit = TORSO_M / torso;
      const wl = pts[15], wr = pts[16];
      frames.push({
        t: i * step,
        sh, hip, torso,
        wy: (wl.y + wr.y) / 2,
        wx: (wl.x + wr.x) / 2,
        yM: ((wl.y + wr.y) / 2 - hip.y) * mPerUnit,
        elbow: (angDeg(pts[11], pts[13], pts[15]) + angDeg(pts[12], pts[14], pts[16])) / 2,
        shoulderDeg: norm90(Math.atan2(pts[12].y - pts[11].y, pts[12].x - pts[11].x) * 180 / Math.PI),
        tilt: norm90(Math.atan2(wr.y - wl.y, wr.x - wl.x) * 180 / Math.PI),
        barShoulder: Math.abs(((wl.y + wr.y) / 2) - sh.y) * mPerUnit,
        vis: Math.min(pts[11].visibility ?? 1, pts[15].visibility ?? 1, pts[23].visibility ?? 1),
        pts: [11, 12, 13, 14, 15, 16, 23, 24].map(i => [pts[i].x, pts[i].y])
      });
    }
    if (onFrame) { try { onFrame(pts || null); } catch (e) {} }
    if (onProgress && i % 5 === 0) onProgress(i / n);
  }
  if (onProgress) onProgress(1);
  return amMetrics(frames, n);
}

function amSmooth(a, k) {
  const out = [];
  for (let i = 0; i < a.length; i++) {
    let s = 0, c = 0;
    for (let j = Math.max(0, i - k); j <= Math.min(a.length - 1, i + k); j++) { s += a[j]; c++; }
    out.push(s / c);
  }
  return out;
}

function amMetrics(frames, sampled) {
  /* الجسم مش باين: أقل من ٧٠٪ من اللقطات فيها جسم. الفحص ده قبل أي كلام عن
     التكرارات، عشان الفيديو اللي مفيهوش جسم ما يقولش «مفيش تكرارات». */
  if (sampled && frames.length / sampled < 0.7) return { ok: false, reason: 'body', frames: frames.length, sampled };
  if (frames.length < 10) return { ok: false, reason: 'footage', frames: frames.length };
  const y = amSmooth(frames.map(f => f.yM), 2);
  /* نقاط التحول: أعلى وأقل نقطة في مسار الرسغ */
  const ex = [];
  for (let i = 1; i < y.length - 1; i++) {
    if (y[i] <= y[i - 1] && y[i] <= y[i + 1]) ex.push({ i, k: 'bottom' });
    else if (y[i] >= y[i - 1] && y[i] >= y[i + 1]) ex.push({ i, k: 'top' });
  }
  const clean = [];
  for (const e of ex) {
    const last = clean[clean.length - 1];
    if (last && Math.abs(frames[e.i].t - frames[last.i].t) < EXT_MIN_GAP) {
      /* قمتين قريبين أوي: واحد فيهم اهتزاز — نسيب الأوضح */
      if (last.k === e.k) { if (e.k === 'bottom' ? y[e.i] < y[last.i] : y[e.i] > y[last.i]) clean[clean.length - 1] = e; }
      continue;
    }
    if (!last || last.k !== e.k) clean.push(e);
    else if (e.k === 'bottom' ? y[e.i] < y[last.i] : y[e.i] > y[last.i]) clean[clean.length - 1] = e;
  }
  const reps = [];
  for (let i = 1; i < clean.length - 1; i++) {
    const a = clean[i - 1], b = clean[i], c = clean[i + 1];
    if (b.k !== 'bottom') continue;
    const rom = Math.abs(y[a.i] - y[b.i]);
    if (rom < REP_MIN_ROM) continue;
    if (frames[c.i].t - frames[a.i].t < REP_MIN_SEC) continue;   /* اهتزاز مش تكرار */
    const seg = frames.slice(a.i, c.i + 1);
    const tDown = frames[b.i].t - frames[a.i].t;
    const tUp = frames[c.i].t - frames[b.i].t;
    const peak = Math.max(...seg.map(f => f.elbow));
    const low = Math.min(...seg.map(f => f.elbow));
    reps.push({
      n: reps.length + 1,
      rom, tDown, tUp,
      vDown: rom / Math.max(0.001, tDown),
      vUp: rom / Math.max(0.001, tUp),
      elbowTop: peak, elbowBottom: low,
      tilt: Math.abs(frames[b.i].tilt),
      shoulder: Math.abs(frames[b.i].shoulderDeg),
      barShoulder: frames[b.i].barShoulder,
      iBottom: b.i, iTop: a.i, iStart: a.i, iEnd: c.i
    });
  }
  if (!reps.length) return { ok: false, reason: 'reps', frames: frames.length };
  const roms = reps.map(r => r.rom), vups = reps.map(r => r.vUp), tilts = reps.map(r => r.tilt);
  const mean = a => a.reduce((x, s) => x + s, 0) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };
  const romCV = sd(roms) / mean(roms), tempoCV = sd(vups) / mean(vups);
  const rangeC = Math.max(0, 100 - Math.min(40, romCV * 200));
  const tempoC = Math.max(0, 100 - Math.min(40, tempoCV * 150));
  const levelC = Math.max(0, 100 - Math.min(40, sd(tilts) * 8));
  const score = Math.round(0.4 * rangeC + 0.3 * tempoC + 0.3 * levelC);
  const drop = reps.length > 1 ? (reps[0].vUp - reps[reps.length - 1].vUp) / reps[0].vUp * 100 : 0;
  reps.forEach(rp => {
    const seg = frames.slice(rp.iTop, rp.iBottom + 1);
    rp.curve = seg.map(f => f.yM);
    rp.ptsBottom = frames[rp.iBottom].pts;
    rp.phaseDown = rp.tDown; rp.phaseUp = rp.tUp;
  });
  return {
    ok: true, frames: frames.length, reps, score, allFrames: frames,
    components: { range: Math.round(rangeC), tempo: Math.round(tempoC), level: Math.round(levelC) },
    romAvg: mean(roms), romCV, vDown: mean(reps.map(r => r.vDown)), vUp: mean(vups),
    vFirst: reps[0].vUp, vLast: reps[reps.length - 1].vUp, dropPct: drop,
    tiltAvg: mean(tilts), tiltSd: sd(tilts), elbowTop: mean(reps.map(r => r.elbowTop)),
    elbowBottom: mean(reps.map(r => r.elbowBottom)),
    shoulderAvg: mean(reps.map(r => r.shoulder)), barShoulderAvg: mean(reps.map(r => r.barShoulder)),
    fullStretch: reps.filter(r => r.elbowTop >= 150).length,
    reliable: romCV <= 0.25 && reps.length >= 2
  };
}

/* ---------------------------------------------------------------- الواجهة */
function amCss() {
  if (document.getElementById('am-css')) return;
  const l = document.createElement('link');
  l.id = 'am-css'; l.rel = 'stylesheet'; l.href = 'adam-analysis.css?v=21';
  document.head.appendChild(l);
}

function amOpen(opts) {
  amCss();
  const existing = document.querySelector('.am-host');
  if (existing) { existing.amRestore(); return existing; }
  const host = amEl('div', 'am-host');
  host.dir = amEN() ? 'ltr' : 'rtl';
  host.innerHTML = `
   <div class="am-sheet" role="dialog" aria-modal="true">
     <div class="am-head"><b>${amL('تحليل التمرين من فيديو', 'Workout video analysis')}</b><span class="am-head-btns"><button type="button" class="am-min" aria-label="${amL('تصغير', 'Minimize')}">${amL('تصغير', 'Minimize')}</button><button type="button" class="am-x" aria-label="${amL('إغلاق', 'Close')}">×</button></span></div>
     <div class="am-body">
       <div class="am-intro">
         <div class="am-t">${amL('صوّر أداءك بكاميرا الهاتف', 'Film your set with your phone camera')}</div>
         <div class="am-s">${amL('يتم التحليل على جهازك، ولا يُرفع الفيديو إلى أي خادم.', 'The analysis runs on your device. The video is not uploaded anywhere.')}</div>
         <label class="am-pick"><input type="file" accept="video/*" hidden>${amL('اختر فيديو التمرين', 'Choose a workout video')}</label>
         <div class="am-hint">${amL('لأفضل نتيجة: ثبّت الهاتف على حامل، مع ظهور الجسم كاملًا في الكادر وإضاءة واضحة.', 'For best results: put the phone on a stand, keep your whole body in frame, and use good light.')}</div>
       </div>
       <div class="am-run" hidden><div class="am-bar"><i></i></div><div class="am-st">${amL('جارٍ التحليل…', 'Analyzing…')}</div><button type="button" class="am-cancel">${amL('إلغاء التحليل', 'Cancel analysis')}</button></div>
       <div class="am-res" hidden></div>
     </div>
   </div>`;
  document.body.appendChild(host);

  let pill = null;
  let status = amL('متوقف', 'Paused');
  const restore = () => {
    host.classList.remove('am-min');
    if (pill) { pill.remove(); pill = null; window.ADAM_DOCK?.refresh(); }
  };
  const setPill = txt => {
    status = txt;
    if (!pill) return;
    pill.querySelector('.am-pill-n').textContent = status;
  };
  const shut = () => {
    if (pill) { pill.remove(); pill = null; window.ADAM_DOCK?.refresh(); }
    host.amCanceled = true;
    host.querySelectorAll('video').forEach(v => {
      try { v.pause(); v.removeAttribute('src'); v.load(); } catch (_) {}
    });
    amFreeUrls();
    host.remove();
  };
  host.amPill = setPill;
  host.amRestore = restore;
  host.amClose = shut;
  const minimize = forceFloat => {
    host.classList.add('am-min');
    if (pill) return;
    pill = amEl('div', 'am-pill edge-dock', '<span class="am-pill-label dock-detail">' + amL('تحليل الفيديو', 'Video analysis') + '</span>');
    const resume = amEl('button', 'am-resume', '<b class="am-pill-n" dir="auto"></b>');
    resume.type = 'button'; resume.setAttribute('aria-label', amL('ارجع لتحليل الفيديو', 'Resume video analysis'));
    resume.addEventListener('click', restore);
    const close = amEl('button', 'am-pill-x', '×');
    close.type = 'button'; close.setAttribute('aria-label', amL('إغلاق تحليل الفيديو', 'Close video analysis'));
    close.addEventListener('click', shut);
    pill.append(resume, close);
    const local = document.querySelector('#training-video-entry');
    const onTraining = !forceFloat && local && local.getClientRects().length;
    (onTraining ? local : document.getElementById('site-mode-status')).appendChild(pill);
    window.ADAM_DOCK?.register(pill, 'analysis');
    setPill(status);
    resume.focus({preventScroll:true});
  };
  host.amMinimize = minimize;
  host.querySelector('.am-min').addEventListener('click', () => minimize(false));
  host.querySelector('.am-x').addEventListener('click', shut);
  host.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  ['pointerdown', 'touchstart', 'click'].forEach(ev => host.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  host.addEventListener('click', e => e.stopPropagation());   /* القفل بالزرار × بس */
  const cancel = host.querySelector('.am-cancel');
  if (cancel) cancel.addEventListener('click', () => { host.amCanceled = true; });
  const input = host.querySelector('input[type=file]');
  input.addEventListener('change', async () => {
    const f = input.files && input.files[0];
    if (!f) return;
    await amRun(host, f);
  });
  return host;
}

/* الرسم الحي: هيكل على الفيديو أثناء التحليل — كانفس فوق الفيديو مباشرة،
   من غير أي أب جديد (الأب الجديد كان بيكسر تحميل الفيديو) */
function amDrawSkel(cv, v, lm) {
  if (!cv || !v) return;
  const w = v.clientWidth, h = v.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
  cv.style.top = v.offsetTop + 'px';
  cv.style.left = v.offsetLeft + 'px';
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  /* lm = الـ33 نقطة كاملة من المحرك — بناخد المفاصل اللي بنقيس بيها بس */
  if (!lm || !lm.length) return;
  const vw = v.videoWidth || 1, vh = v.videoHeight || 1;
  const va = vw / vh, ba = w / h;
  let dw = w, dh = h, ox = 0, oy = 0;
  if (va > ba) { dh = w / va; oy = (h - dh) / 2; } else { dw = h * va; ox = (w - dw) / 2; }
  const J = {};
  [[11,'ks'],[12,'ks2'],[13,'ke'],[14,'ke2'],[15,'kw'],[16,'kw2'],[23,'kh'],[24,'kh2'],[25,'kn'],[26,'kn2'],[27,'ka'],[28,'ka2']].forEach(([i,k]) => {
    const p = lm[i]; if (p) J[k] = [ox + p.x * dw, oy + p.y * dh];
  });
  const SEG = [['ks','ks2'],['ks','kh'],['ks2','kh2'],['kh','kh2'],
               ['ks','ke'],['ke','kw'],['ks2','ke2'],['ke2','kw2'],
               ['kh','kn'],['kn','ka'],['kh2','kn2'],['kn2','ka2']];
  ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(198,255,0,.9)';
  ctx.beginPath();
  SEG.forEach(([a,b]) => { if (J[a] && J[b]) { ctx.moveTo(J[a][0], J[a][1]); ctx.lineTo(J[b][0], J[b][1]); } });
  ctx.stroke();
  ctx.fillStyle = '#C6FF00';
  Object.keys(J).forEach(k => { const p = J[k]; ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, Math.PI * 2); ctx.fill(); });
  /* خط البار = الوصلة بين الرسغين */
  if (J.kw && J.kw2) { ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(J.kw[0], J.kw[1]); ctx.lineTo(J.kw2[0], J.kw2[1]); ctx.stroke(); }
}

let AM_RUNNING = false;
async function amRun(host, file) {
  /* تحليل واحد في المرة: تحليلين مع بعض بيكسروا المحرك (توقيت الفريمات) */
  if (AM_RUNNING) return;
  AM_RUNNING = true;
  try { return await amRunOne(host, file); }
  finally { AM_RUNNING = false; }
}

async function amRunOne(host, file) {
  const run = host.querySelector('.am-run'), bar = run.querySelector('.am-bar i'), st = run.querySelector('.am-st');
  const res = host.querySelector('.am-res'), intro = host.querySelector('.am-intro');
  intro.hidden = true; run.hidden = false; res.hidden = true;
  host.amCanceled = false;
  host.amPill(amL('جارٍ التجهيز', 'Preparing'));
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true;
  /* لازم الفيديو يكون في الصفحة وبأبعاد حقيقية — بره الكادر أو بـopacity:0 المحرك مش بيلقط جسم */
  v.className = 'am-runvid';
  v.controls = false; v.disablePictureInPicture = true; v.setAttribute('controlslist', 'nodownload noplaybackrate');
  /* كل تحليل جديد بيبدأ نضيف: نشيل فيديو/كانفس التحليل اللي قبله */
  run.querySelectorAll('.am-runvid,.am-runcv').forEach(n => n.remove());
  run.insertBefore(v, run.firstChild);
  const cv = document.createElement('canvas');
  cv.className = 'am-runcv';
  run.appendChild(cv);
  amFreeUrls();
  /* منفرضش نوع: آيفون بيبعت .mov/HEVC ولو غيّرنا النوع المتصفح بيرفضه */
  const url = URL.createObjectURL(file);
  AM_URLS.push(url);
  v.src = url; v.muted = true; v.playsInline = true;
  await new Promise(r => { v.onloadedmetadata = r; setTimeout(r, 4000); });
  st.innerHTML = amL('جارٍ تجهيز الفيديو…', 'Preparing the video…');
  await new Promise(r => {
    if (v.readyState >= 2 && v.videoWidth) return r();
    const deadline = Date.now() + 6000;
    const f = () => { if (!host.isConnected || host.amCanceled || Date.now() >= deadline || (v.readyState >= 2 && v.videoWidth)) r(); else setTimeout(f, 80); };
    v.addEventListener('loadeddata', () => r(), { once: true });
    f(); setTimeout(r, 6000);
  });
  if (!host.isConnected) { amDropUrl(url); return; }
  let rep;
  try {
    rep = host.amCanceled ? null : await amAnalyse(v, p => { bar.style.width = Math.round(p * 100) + '%'; st.innerHTML = amL('جارٍ التحليل', 'Analyzing') + ' <bdi dir="ltr">' + Math.round(p * 100) + '%</bdi>';
      if (host.amPill) host.amPill(Math.round(p * 100) + '%'); }, pts => amDrawSkel(cv, v, pts), () => host.amCanceled || !host.isConnected);
  } catch (e) {
    amDropUrl(url);
    if (host.isConnected) {
      host.amPill(amL('تعذّر', 'Failed'));
      st.textContent = amL('تعذّرت قراءة هذا الفيديو. جرّب فيديو آخر.', 'Could not read this video. Try another one.');
      intro.hidden = false;
      host.querySelector('input[type=file]').value = '';
    }
    return;
  }
  if (!host.isConnected) { amDropUrl(url); return; }
  if (host.amCanceled) {
    amDropUrl(url);
    host.amPill(amL('ملغي', 'Canceled'));
    intro.hidden = false;
    host.querySelector('input[type=file]').value = '';
    run.hidden = true; res.hidden = false;
    res.innerHTML = '<div class="am-card am-bad"><b>' + amL('تم إلغاء التحليل', 'Analysis canceled') + '</b><p>' + amL('يمكنك اختيار فيديو آخر في أي وقت.', 'You can choose another video any time.') + '</p></div>';
    return;
  }
  if (v.error || !v.videoWidth) {
    amDropUrl(url);
    host.amPill(amL('تعذّر', 'Failed'));
    intro.hidden = false;
    host.querySelector('input[type=file]').value = '';
    run.hidden = true; res.hidden = false;
    const code = v.error ? v.error.code : 0;
    const why = code === 4 || !v.videoWidth
      ? amL('لا يستطيع المتصفح قراءة صيغة هذا الفيديو. جرّب فيديو من الكاميرا مباشرة أو من معرض الصور، أو حوّله إلى MP4 (H.264).', 'This browser cannot read this video format. Try a video straight from the camera or the photo gallery, or convert it to MP4 (H.264).')
      : amL('حدثت مشكلة في تحميل الفيديو. جرّب فيديو آخر.', 'There was a problem loading the video. Try another one.');
    res.innerHTML = `<div class="am-card am-bad"><b>${amL('تعذّر استخراج نتيجة من هذا الفيديو', 'Could not get a result from this video')}</b><p>${why}</p></div>`;
    return;
  }
  run.hidden = true; res.hidden = false;
  rep.videoUrl = url; rep.videoDur = v.duration || 0;
  if (host.amPill) host.amPill(amL('جاهز', 'Ready'));
  res.innerHTML = amReport(rep);
  amWire(res, rep);
}

function amReport(r) {
  if (!r.ok) {
    const why = r.reason === 'body'
      ? amL('الجسم مش باين في الفيديو. قرّب الكاميرا وخلّي جسمك كامل في الكادر، وصوّر من الجانب في نور كافي.', 'Your body is not visible in the video. Move the camera closer so your whole body is in frame, film from the side, in good light.')
      : (r.reason === 'reps'
        ? amL('لا يوجد تكرار كامل واضح في الفيديو. صوّر من الجانب مع ظهور الجسم كاملًا في الكادر.', 'No clear full rep in this video. Film from the side with your whole body in frame.')
        : amL('الفيديو قصير أو غير واضح. صوّر مجموعة كاملة من الجانب.', 'The video is too short or unclear. Film a full set from the side.'));
    return `<div class="am-card am-bad"><b>${amL('تعذّر استخراج نتيجة من هذا الفيديو', 'Could not get a result from this video')}</b><p>${why}</p></div>`;
  }
  const rep = r.reps;
  const chips = rep.map((x, i) => `<button type="button" class="am-chip" data-am-rep="${i}"><b>${x.n}</b><span>${amNum(x.vUp, 2)}</span></button>`).join('');
  const bars = rep.map((x, i) => {
    const h = Math.max(6, Math.round((x.vUp / Math.max(...rep.map(y => y.vUp))) * 52));
    return `<div class="am-bar-col"><b>${amNum(x.vUp, 2)}</b><i style="height:${h}px"></i><span>${x.n}</span></div>`;
  }).join('');
  const rows = rep.map((x, i) => `<tr data-am-rep="${i}"><td>${x.n}</td><td>${amNum(x.vUp, 2)}</td><td>${amNum(x.vDown, 2)}</td><td>${amNum(x.tUp, 2)}</td><td>${amNum(x.rom * 100, 0)}</td><td>${amNum(x.tilt, 1)}°</td></tr>`).join('');
  const best = rep.reduce((a, b) => b.vUp > a.vUp ? b : a);
  const worst = rep.reduce((a, b) => b.vUp < a.vUp ? b : a);
  const drop = r.dropPct;
  const verdict = r.reliable
    ? (amEN() ? `Steady performance with an even range over ${rep.length} reps. Speed ${drop < 0 ? 'rose' : 'dropped'} only ${amNum(Math.abs(drop), 1)}%, so there is no clear fatigue in this set yet.` : `الأداء ثابت والمدى متساوٍ في ${rep.length} تكرارات. ${drop < 0 ? 'زادت' : 'انخفضت'} السرعة ${amNum(Math.abs(drop), 1)}% فقط، أي لا يظهر تعب واضح في المجموعة بعد.`)
    : amL('الأرقام غير ثابتة بما يكفي للحكم على المجموعة. أعد التصوير من الجانب مع ظهور الجسم كاملًا.', 'The numbers are not steady enough to judge this set. Film again from the side with your whole body in frame.');
  return `
  <div class="am-tabs" id="am-tabs">
    <button type="button" class="on" data-am-tab="overview">${amL('نظرة عامة', 'Overview')}</button>
    <button type="button" data-am-tab="reps">${amL('التكرارات', 'Reps')}</button>
    <button type="button" data-am-tab="overlay">${amL('المخطط', 'Overlay')}</button>
    <button type="button" data-am-tab="seen">${amL('ما تم قياسه', 'What was measured')}</button>
    <button type="button" data-am-tab="how">${amL('طريقة القياس', 'How it is measured')}</button>
  </div>

  <div class="am-pane" data-am-pane="overview">
    ${r.videoDur > AM_MAX_SEC + 0.5 ? `<div class="am-card am-note am-cut"><p>${amL('الفيديو أطول من 30 ثانية، فيُحلَّل أول 30 ثانية فقط لضمان سرعة التحليل على الهاتف.', 'The video is longer than 30 seconds, so only the first 30 seconds are analyzed to keep it fast on the phone.')}</p></div>` : ''}
    <div class="am-card am-score">
      <div class="am-ring"><b>${r.reliable ? r.score : '—'}</b><span>${r.reliable ? amL('من 100', 'out of 100') : amL('يحتاج إلى مراجعة', 'Needs review')}</span></div>
      <div class="am-kv">
        <div><span>${amL('تكرارات تم تحليلها', 'Reps analyzed')}</span><b>${rep.length}</b></div>
        <div><span>${amL('تكرارات بمدى كامل', 'Full-range reps')}</span><b>${r.fullStretch}/${rep.length}</b></div>
        <div><span>${amL('متوسط المدى', 'Average range')}</span><b>${amNum(r.romAvg * 100, 0)} ${AM_U.cm()}</b></div>
        <div><span>${amL('سرعة الصعود', 'Lifting speed')}</span><b>${amNum(r.vUp, 2)} ${AM_U.ms()}</b></div>
        <div><span>${amL('سرعة الهبوط', 'Lowering speed')}</span><b>${amNum(r.vDown, 2)} ${AM_U.ms()}</b></div>
        <div><span>${amL('تغيّر السرعة', 'Speed change')}</span><b>${rep.length > 1 ? (drop < 0 ? amL('زادت ', 'up ') : amL('انخفضت ', 'down ')) + amNum(Math.abs(drop), 1) + '%' : '—'}</b></div>
      </div>
    </div>
    <div class="am-card"><div class="am-h">${amL('التكرارات', 'Reps')} <span>${amL('اضغط على التكرار لعرض تفاصيله', 'Tap a rep to see its details')}</span></div><div class="am-chips">${chips}</div></div>
    <div class="am-card"><div class="am-h">${amL('سرعة الصعود لكل تكرار', 'Lifting speed per rep')} <span>${AM_U.ms()}</span></div><div class="am-bars">${bars}</div></div>
    <div class="am-card am-note"><div class="am-h">${amL('القراءة', 'Reading')}</div><p>${verdict}</p></div>
    <div class="am-card"><div class="am-h">${amL('حفظ وتصدير', 'Save and export')}</div>
      <div class="am-acts">
        <button type="button" class="am-act primary" data-am-save="1">${amL('حفظ على هذا الجهاز', 'Save on this device')}</button>
        <button type="button" class="am-act" data-am-image="1">${amL('تنزيل صورة التقرير', 'Download report image')}</button>
        <button type="button" class="am-act" data-am-video="1">${amL('تصدير فيديو', 'Export video')}</button>
      </div>
      <div class="am-savehint">${amL('يُحفظ ملخص التحليل على هذا الجهاز فقط، دون الفيديو.', 'Only the analysis summary is saved, on this device, without the video.')}</div>
      <div class="am-actnote" data-am-actnote="1"></div>
    </div>
  </div>

  <div class="am-pane" data-am-pane="reps" hidden>
    <div class="am-card"><div class="am-h">${amL('جدول التكرارات', 'Reps table')} <span>${amL('اضغط على الصف لعرض تفاصيله', 'Tap a row to see its details')}</span></div>
      <table class="am-tbl"><thead><tr><th>${amL('تكرار', 'Rep')}</th><th>${amL('صعود', 'Up')}</th><th>${amL('هبوط', 'Down')}</th><th>${amL('زمن الصعود', 'Up time')}</th><th>${amL('المدى (سم)', 'Range (cm)')}</th><th>${amL('الميل عن الأفقي', 'Tilt')}</th></tr></thead><tbody>${rows}</tbody></table>
    </div>
    ${rep.length > 1 ? `<div class="am-card"><div class="am-h">${amL('أقوى تكرار وأضعفه', 'Strongest and weakest rep')}</div>
      <div class="am-kv" style="grid-template-columns:1fr">
        <div><span>${amL('أقوى تكرار', 'Strongest rep')}</span><b>${amL('تكرار', 'Rep')} ${best.n} · ${amNum(best.vUp, 2)} ${AM_U.ms()}</b></div>
        <div><span>${amL('أضعف تكرار', 'Weakest rep')}</span><b>${amL('تكرار', 'Rep')} ${worst.n} · ${amNum(worst.vUp, 2)} ${AM_U.ms()}</b></div>
        <div><span>${amL('الفرق بينهما', 'Difference')}</span><b>${amNum(Math.abs(best.vUp - worst.vUp), 2)} ${AM_U.ms()}</b></div>
      </div>
    </div>` : ''}
  </div>

  <div class="am-pane" data-am-pane="overlay" hidden>
    <div class="am-card">
      <div class="am-h">${amL('المخطط على الفيديو', 'Video overlay')} <span>${amL('الهيكل والمفاصل والزوايا على الفيديو نفسه', 'Skeleton, joints and angles on the video itself')}</span></div>
      <div class="am-vid"><video src="${r.videoUrl || ''}" muted playsinline preload="metadata"></video><canvas></canvas></div>
      <div class="am-vidbar">
        <button type="button" class="am-play" data-am-play="1">${amL('تشغيل', 'Play')}</button>
        <div class="am-live"><span>${amL('المرحلة', 'Phase')}</span><b data-am-live="phase">—</b></div>
        <div class="am-live"><span>${amL('كوع', 'Elbow')}</span><b data-am-live="elbow">—</b></div>
        <div class="am-live"><span>${amL('ميل', 'Tilt')}</span><b data-am-live="tilt">—</b></div>
        <div class="am-live"><span>${amL('تكرار', 'Rep')}</span><b data-am-live="rep">—</b></div>
      </div>
      <div class="am-legend">
        ${AM_NAMES().slice(0, 4).map((n, i) => `<span><b>${i + 1}</b>${n}</span>`).join('')}
        ${AM_NAMES().slice(4).map((n, i) => `<span><b>${i + 5}</b>${n}</span>`).join('')}
      </div>
    </div>
    <div class="am-card am-note"><div class="am-h">${amL('ما يظهر على الفيديو', 'What you see on the video')}</div>
      <ul class="am-list">
        <li>${amL('الخط الأخضر الفاتح هو الهيكل المستخرج من الصورة: 8 مفاصل فقط، من الكتف إلى الحوض.', 'The light green line is the skeleton read from the picture: 8 joints only, from shoulders to hips.')}</li>
        <li>${amL('الأرقام على المفاصل مطابقة لمفتاح الأسماء أسفل الفيديو.', 'The numbers on the joints match the key below the video.')}</li>
        <li>${amL('الرقم المجاور للكوع هو زاوية الكوع في تلك اللحظة، والرقم المجاور للرسغين هو ميل خط الرسغين.', 'The number by the elbow is the elbow angle at that moment; the number by the wrists is the tilt of the wrist line.')}</li>
        <li>${amL('المرحلة (هبوط أو صعود) محسوبة من اتجاه حركة الرسغين، لا من الصوت ولا من العدّاد.', 'The phase (down or up) comes from the direction the wrists move, not from sound or a counter.')}</li>
      </ul></div>
  </div>

  <div class="am-pane" data-am-pane="seen" hidden>
    <div class="am-card"><div class="am-h">${amL('أرقام مستخرجة من الفيديو مباشرة', 'Numbers taken straight from the video')}</div><ul class="am-list">
      <li>${amEN() ? `${r.frames} frames read, ${rep.length} reps found.` : `قُرئ ${r.frames} إطارًا، وقُسّمت ${rep.length} تكرارات.`}</li>
      <li>${amEN() ? `Elbow: ${amNum(r.elbowBottom, 0)}° to ${amNum(r.elbowTop, 0)}° across all reps.` : `الكوع: من ${amNum(r.elbowBottom, 0)}° إلى ${amNum(r.elbowTop, 0)}° في كل التكرارات.`}</li>
      <li>${amL('ميل خط الرسغين عن الأفقي', 'Wrist-line tilt from level')}: ${amNum(r.tiltAvg, 1)}° (${amL('تفاوت', 'spread')} ${amNum(r.tiltSd, 1)}°).</li>
      <li>${amL('مسافة الرسغين عن الكتف', 'Wrists to shoulders')}: ${amNum(r.barShoulderAvg * 100, 0)} ${AM_U.cm()}.</li>
      <li>${amL('المدى', 'Range')}: ${amNum(Math.min(...rep.map(x => x.rom)) * 100, 0)} ${amL('إلى', 'to')} ${amNum(Math.max(...rep.map(x => x.rom)) * 100, 0)} ${AM_U.cm()}.</li>
    </ul></div>
    <div class="am-card am-note"><div class="am-h">${amL('ما تم تفسيره', 'What it means')}</div><p>${verdict}</p>
      <p style="margin-top:6px;opacity:.7">${amL('هذه قراءة من الأرقام، وليست قياسًا مباشرًا للعضلة أو للإجهاد.', 'This is a reading of the numbers, not a direct measure of the muscle or of fatigue.')}</p></div>
  </div>

  <div class="am-pane" data-am-pane="how" hidden>
    <div class="am-card am-note"><div class="am-h">${amL('طريقة القياس', 'How it is measured')}</div>
      <p>${amEN() ? `Distances are converted from pixels to meters using a torso length of ${TORSO_M} m. Speed is within ±10%. Bar tilt (from level) and bar-to-shoulder distance come from the wrist line, not the bar itself. A full range means an elbow of 150° or more. Each rep is split from the wrist path, from the highest point to the lowest.` : `تُحوَّل المسافات من بكسل إلى متر على أساس طول الجذع ${TORSO_M} م. دقة السرعة ±10%. ميل البار عن الأفقي ومسافة البار عن الكتف محسوبان من خط الرسغين لا من البار نفسه. المدى الكامل يعني كوعًا بزاوية 150° أو أكثر. يُقسَّم التكرار من مسار الرسغين، من أعلى نقطة إلى أدنى نقطة.`}</p></div>
    <div class="am-card am-note"><div class="am-h">${amL('ما لا يتم قياسه', 'What is not measured')}</div>
      <ul class="am-list">
        <li>${amL('لا يُكتشف البار نفسه كجسم، فالميل والمسافة محسوبان من الرسغين.', 'The bar itself is not detected; tilt and distance come from the wrists.')}</li>
        <li>${amL('الإجهاد العضلي غير مقيس، والسرعة مؤشر غير مباشر.', 'Muscle fatigue is not measured; speed is only an indirect sign.')}</li>
        <li>${amL('إذا لم تكن الكاميرا من الجانب، تقل دقة الزوايا.', 'If the camera is not to the side, angles are less accurate.')}</li>
      </ul></div>
  </div>

  <div class="am-rep-detail" id="am-rep-detail" hidden></div>`;
}

function amRepDetailHtml(r, i) {
  const x = r.reps[i];
  const avg = r.reps.reduce((a, b) => a + b.vUp, 0) / r.reps.length;
  const diff = x.vUp - avg;
  return `<div class="am-card am-detail-head"><b>${amL('تكرار', 'Rep')} ${x.n}</b><button type="button" class="am-x" data-am-close-rep="1">×</button></div>
  <div class="am-card am-score">
    <div class="am-ring" style="border-color:#C6FF00"><b>${amNum(x.vUp, 2)}</b><span>${AM_U.ms()} ${amL('صعود', 'up')}</span></div>
    <div class="am-kv">
      <div><span>${amL('ميل البار عن الأفقي', 'Bar tilt from level')}</span><b>${amNum(x.tilt, 1)}°</b></div>
      <div><span>${amL('زاوية الكوع', 'Elbow angle')}</span><b>${amNum(x.elbowBottom, 0)}° ${amL('إلى', 'to')} ${amNum(x.elbowTop, 0)}°</b></div>
      <div><span>${amL('خط الكتف عن الأفقي', 'Shoulder line from level')}</span><b>${amNum(x.shoulder, 1)}°</b></div>
      <div><span>${amL('من البار إلى الكتف', 'Bar to shoulder')}</span><b>${amNum(x.barShoulder * 100, 0)} ${AM_U.cm()}</b></div>
      <div><span>${amL('المدى', 'Range')}</span><b>${amNum(x.rom * 100, 0)} ${AM_U.cm()}</b></div>
      <div><span>${amL('الفرق عن المتوسط', 'Difference from average')}</span><b>${diff >= 0 ? '+' : ''}${amNum(diff, 2)}</b></div>
    </div>
  </div>
  <div class="am-card"><div class="am-h">${amL('مراحل التكرار', 'Rep phases')} <span>${amL('ثانية', 'seconds')}</span></div>
    <div class="am-phases">
      <div style="flex:${Math.max(1, x.tDown)};background:#3E4C42">${amL('هبوط', 'Down')} ${amNum(x.tDown, 2)}</div>
      <div style="flex:${Math.max(1, x.tUp)};background:#C6FF00;color:#0A0E0C">${amL('صعود', 'Up')} ${amNum(x.tUp, 2)}</div>
    </div></div>
  <div class="am-card am-note"><p>${amL('ميل البار ومسافته عن الكتف مقيسان من خط الرسغين، لا من البار نفسه.', 'Bar tilt and bar-to-shoulder distance are measured from the wrist line, not the bar itself.')}</p></div>`;
}



/* ---------------------------------------------------------------- الأوفرلاي */
const AM_NAMES = () => amEN() ? ['Left shoulder', 'Right shoulder', 'Left elbow', 'Right elbow', 'Left wrist', 'Right wrist', 'Left hip', 'Right hip'] : ['الكتف الأيسر', 'الكتف الأيمن', 'الكوع الأيسر', 'الكوع الأيمن', 'الرسغ الأيسر', 'الرسغ الأيمن', 'الحوض الأيسر', 'الحوض الأيمن'];
/* الوحدات حسب اللغة */
const AM_U = { cm: () => amL('سم', 'cm'), ms: () => amL('م/ث', 'm/s') };
const AM_EDGES = [[0, 1], [0, 2], [2, 4], [1, 3], [3, 5], [0, 6], [1, 7], [6, 7], [2, 3], [4, 5]];

function amNearest(frames, t) {
  if (!frames.length) return null;
  let lo = 0, hi = frames.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (frames[m].t < t) lo = m + 1; else hi = m; }
  const a = frames[Math.max(0, lo - 1)], b = frames[lo];
  return Math.abs(b.t - t) <= Math.abs(a.t - t) ? b : a;
}
function amRepAt(r, t) {
  for (const x of r.reps) {
    if (t >= r.allFrames[x.iStart].t && t <= r.allFrames[x.iEnd].t) return x;
  }
  return null;
}
function amTag(ctx, x, y, txt) {
  ctx.font = '700 10px Cairo, system-ui, sans-serif';
  const w = ctx.measureText(txt).width + 8, h = 14;
  ctx.fillStyle = 'rgba(8,12,10,.82)';
  ctx.beginPath();
  const rr = 4, rx = x - w / 2, ry = y - h / 2;
  ctx.moveTo(rx + rr, ry); ctx.lineTo(rx + w - rr, ry); ctx.quadraticCurveTo(rx + w, ry, rx + w, ry + rr);
  ctx.lineTo(rx + w, ry + h - rr); ctx.quadraticCurveTo(rx + w, ry + h, rx + w - rr, ry + h);
  ctx.lineTo(rx + rr, ry + h); ctx.quadraticCurveTo(rx, ry + h, rx, ry + h - rr);
  ctx.lineTo(rx, ry + rr); ctx.quadraticCurveTo(rx, ry, rx + rr, ry);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#C6FF00'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(txt, x, y + 0.5);
}

function amDrawFrame(cv, v, r) {
  const w = v.clientWidth || 320, h = v.clientHeight || Math.round(320 * (v.videoHeight && v.videoWidth ? v.videoHeight / v.videoWidth : 0.5625));
  const dpr = 2;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const f = amNearest(r.allFrames, v.currentTime);
  if (!f) return null;
  const P = f.pts.map(p => [p[0] * w, p[1] * h]);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(198,255,0,.92)';
  ctx.lineWidth = 2;
  for (const [a, b] of AM_EDGES) {
    ctx.beginPath(); ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); ctx.stroke();
  }
  for (let i = 0; i < P.length; i++) {
    ctx.beginPath(); ctx.arc(P[i][0], P[i][1], 3.4, 0, Math.PI * 2);
    ctx.fillStyle = '#C6FF00'; ctx.fill();
    ctx.beginPath(); ctx.arc(P[i][0], P[i][1], 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(8,12,10,.78)'; ctx.fill();
    ctx.strokeStyle = 'rgba(198,255,0,.85)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.font = '700 8px Cairo, system-ui, sans-serif';
    ctx.fillStyle = '#C6FF00'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), P[i][0], P[i][1] + 0.5);
  }
  /* الزوايا: الكوعين وميل خط الرسغين */
  const elL = amAngle3(f.pts[0], f.pts[2], f.pts[4]);
  const elR = amAngle3(f.pts[1], f.pts[3], f.pts[5]);
  amTag(ctx, (P[2][0] + P[3][0]) / 2, Math.min(P[2][1], P[3][1]) + 30, amL('كوع ', 'Elbow ') + Math.round((elL + elR) / 2) + '°');
  amTag(ctx, (P[4][0] + P[5][0]) / 2, (P[4][1] + P[5][1]) / 2 - 16, amNum(Math.abs(f.tilt), 1) + '°');
  /* المرحلة */
  const rep = amRepAt(r, v.currentTime);
  const i2 = r.allFrames.indexOf(f);
  const nxt = r.allFrames[Math.min(r.allFrames.length - 1, i2 + 3)];
  const dy = nxt.yM - f.yM;
  const phase = Math.abs(dy) < 0.004 ? amL('ثبات', 'Hold') : (dy > 0 ? amL('هبوط', 'Down') : amL('صعود', 'Up'));
  return { elbow: (elL + elR) / 2, tilt: Math.abs(f.tilt), phase, rep: rep ? rep.n : null };
}
function amAngle3(a, b, c) {
  const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]];
  const d = (v1[0] * v2[0] + v1[1] * v2[1]) / ((Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1])) || 1);
  return Math.acos(Math.max(-1, Math.min(1, d))) * 180 / Math.PI;
}


function amOverlay(pane, r) {
  const v = pane.querySelector('.am-vid video'), cv = pane.querySelector('.am-vid canvas');
  const btn = pane.querySelector('[data-am-play]');
  const live = k => pane.querySelector('[data-am-live="' + k + '"]');
  if (!v || !cv || !r.allFrames || !r.allFrames.length) return;
  let raf = 0;
  const tick = () => {
    const s = amDrawFrame(cv, v, r);
    if (s) {
      live('phase').textContent = s.phase;
      live('elbow').textContent = Math.round(s.elbow) + '°';
      live('tilt').textContent = amNum(s.tilt, 1) + '°';
      live('rep').textContent = s.rep ? (s.rep + amL(' من ', ' of ') + r.reps.length) : '—';
    }
    raf = requestAnimationFrame(tick);
  };
  const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
  start();
  if (btn) btn.addEventListener('click', () => {
    if (v.paused) { v.play(); btn.textContent = amL('إيقاف مؤقت', 'Pause'); }
    else { v.pause(); btn.textContent = amL('تشغيل', 'Play'); }
  });
  v.addEventListener('ended', () => { if (btn) btn.textContent = amL('تشغيل', 'Play'); });
}


/* ---------------------------------------------------------------- الحفظ والتصدير */
const AM_STORE = 'adam_analysis_saved';

function amSaveResult(r) {
  const item = {
    at: new Date().toISOString(),
    reps: r.reps.length,
    score: r.reliable ? r.score : null,
    vUp: +r.vUp.toFixed(2),
    rom: Math.round(r.romAvg * 100),
    tilt: +r.tiltAvg.toFixed(1),
    elbowTop: Math.round(r.elbowTop),
    frames: r.frames
  };
  try {
    const raw = localStorage.getItem(AM_STORE);
    const list = raw ? JSON.parse(raw) : [];
    list.unshift(item);
    localStorage.setItem(AM_STORE, JSON.stringify(list.slice(0, 30)));
    return { ok: true };
  } catch (e) {
    return { ok: false, msg: amL('تعذّر الحفظ على هذا الجهاز، فالمساحة ممتلئة أو التخزين مغلق في المتصفح.', 'Could not save on this device. Storage is full or blocked in this browser.') };
  }
}

function amReportCanvas(r) {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = '#0A0E0C'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#111814'; c.fillRect(60, 60, W - 120, H - 120);
  c.strokeStyle = '#1E2A22'; c.lineWidth = 2; c.strokeRect(60, 60, W - 120, H - 120);
  const en = amEN(); c.direction = en ? 'ltr' : 'rtl'; c.textAlign = en ? 'left' : 'right';
  const rx = en ? 110 : W - 110;
  c.fillStyle = '#C6FF00'; c.font = '800 46px Cairo, system-ui, sans-serif';
  c.fillText(amL('تحليل التمرين من فيديو', 'Workout video analysis'), rx, 160);
  c.fillStyle = 'rgba(243,245,244,.6)'; c.font = '400 26px Cairo, system-ui, sans-serif';
  c.fillText(new Date().toLocaleDateString(en ? 'en-GB' : 'ar-EG'), rx, 205);
  /* الدرجة */
  const cx = W / 2, cy = 400, rad = 120;
  c.beginPath(); c.arc(cx, cy, rad, 0, Math.PI * 2); c.strokeStyle = 'rgba(198,255,0,.18)'; c.lineWidth = 18; c.stroke();
  if (r.reliable) {
    c.beginPath(); c.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (r.score / 100));
    c.strokeStyle = '#C6FF00'; c.lineWidth = 18; c.lineCap = 'round'; c.stroke();
  }
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 72px Cairo, system-ui, sans-serif';
  c.fillText(r.reliable ? String(r.score) : '—', cx, cy + 26);
  c.fillStyle = 'rgba(243,245,244,.6)'; c.font = '400 24px Cairo, system-ui, sans-serif';
  c.fillText(r.reliable ? amL('من 100', 'out of 100') : amL('يحتاج إلى مراجعة', 'Needs review'), cx, cy + 70);
  /* الأرقام */
  const rows = [
    [amL('التكرارات', 'Reps'), String(r.reps.length)],
    [amL('متوسط المدى', 'Average range'), Math.round(r.romAvg * 100) + ' ' + AM_U.cm()],
    [amL('سرعة الصعود', 'Lifting speed'), amNum(r.vUp, 2) + ' ' + AM_U.ms()],
    [amL('سرعة الهبوط', 'Lowering speed'), amNum(r.vDown, 2) + ' ' + AM_U.ms()],
    [amL('زاوية الكوع', 'Elbow angle'), Math.round(r.elbowBottom) + '° → ' + Math.round(r.elbowTop) + '°'],
    [amL('ميل البار عن الأفقي', 'Bar tilt from level'), amNum(r.tiltAvg, 1) + '°'],
    [amL('خط الكتف عن الأفقي', 'Shoulder line from level'), amNum(r.shoulderAvg, 1) + '°']
  ];
  let y = 620;
  const kx = en ? 110 : W - 110, vx = en ? W - 110 : 110, ka = en ? 'left' : 'right', va = en ? 'right' : 'left';
  rows.forEach(([k, v]) => {
    c.fillStyle = 'rgba(243,245,244,.6)'; c.font = '400 30px Cairo, system-ui, sans-serif';
    c.textAlign = ka; c.fillText(k, kx, y);
    c.fillStyle = '#fff'; c.font = '700 30px Cairo, system-ui, sans-serif';
    c.textAlign = va; c.fillText(v, vx, y);
    c.strokeStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(110, y + 18); c.lineTo(W - 110, y + 18); c.stroke();
    y += 78;
  });
  c.fillStyle = 'rgba(243,245,244,.45)'; c.font = '400 22px Cairo, system-ui, sans-serif';
  c.textAlign = ka;
  c.fillText(amL('القياس من خط الرسغين لا من البار نفسه · المسافات على أساس طول الجذع 0.50 م', 'Measured from the wrist line, not the bar · distances based on a 0.50 m torso'), rx, H - 120);
  return cv;
}

async function amExportImage(r, note) {
  const cv = amReportCanvas(r);
  const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
  if (!blob) { note.textContent = amL('تعذّر إنشاء الصورة.', 'Could not create the image.'); return; }
  const file = new File([blob], 'adam-analysis.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: amL('تحليل التمرين', 'Workout analysis') }); note.textContent = amL('فُتحت قائمة المشاركة، فاحفظ الصورة من هناك.', 'The share menu is open. Save the image from there.'); return; }
    catch (e) { /* المستخدم قفل */ }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'adam-analysis.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  note.textContent = amL('تم تنزيل صورة التقرير.', 'Report image downloaded.');
}

function amVideoSupported() {
  try {
    return !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream &&
      (MediaRecorder.isTypeSupported('video/mp4') || MediaRecorder.isTypeSupported('video/webm')));
  } catch (e) { return false; }
}

function amWire(res, r) {
  const tabs = res.querySelector('#am-tabs');
  if (tabs) tabs.addEventListener('click', e => {
    const b = e.target.closest('[data-am-tab]'); if (!b) return;
    tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    res.querySelectorAll('.am-pane').forEach(p => {
      const on = p.getAttribute('data-am-pane') === b.getAttribute('data-am-tab');
      p.hidden = !on;
      if (on && p.getAttribute('data-am-pane') === 'overlay') amOverlay(p, r);
    });
  });
  const note = res.querySelector('[data-am-actnote]');
  const vbtn = res.querySelector('[data-am-video]');
  if (vbtn && !amVideoSupported()) {
    vbtn.disabled = true;
    vbtn.classList.add('off');
    if (note) note.textContent = amL('تصدير الفيديو غير مدعوم على هذا المتصفح. استخدم صورة التقرير أو سجّل الشاشة.', 'Video export is not supported in this browser. Use the report image or record the screen.');
  }
  const det = res.querySelector('#am-rep-detail');
  res.addEventListener('click', e => {
    const t = e.target.closest('[data-am-rep]');
    if (t) { det.hidden = false; det.innerHTML = amRepDetailHtml(r, Number(t.getAttribute('data-am-rep'))); det.scrollIntoView({ block: 'start' }); return; }
    if (e.target.closest('[data-am-close-rep]')) { det.hidden = true; det.innerHTML = ''; return; }
    if (e.target.closest('[data-am-save]')) {
      const out = amSaveResult(r);
      if (note) note.textContent = out.ok ? amL('تم الحفظ على هذا الجهاز.', 'Saved on this device.') : out.msg;
      return;
    }
    if (e.target.closest('[data-am-image]')) { if (note) note.textContent = amL('جارٍ تجهيز الصورة…', 'Preparing the image…'); amExportImage(r, note || { textContent: '' }); return; }
    if (e.target.closest('[data-am-video]')) { if (note) note.textContent = amL('تصدير الفيديو غير مدعوم على هذا المتصفح بعد.', 'Video export is not supported in this browser yet.'); return; }
  });
}

/* ---------------------------------------------------------------- المداخل */
function amStrip() {
  return `<section class="am-strip-card" id="am-strip">
    <div class="am-strip-h"><b>حلّل تمرينك من فيديو</b><span>جديد</span></div>
    <div class="am-strip-g">${AM_STRIP.map(([k, ar]) =>
      `<button type="button" class="am-tile" data-am-open="1"><img src="media-adam/${AM_PICK[k]}" alt="" loading="lazy"><span>${ar}</span></button>`).join('')}</div>
    <button type="button" class="am-cta" data-am-open="1">صوّر أو اختر فيديو</button>
  </section>`;
}

function amTile(where) {
  return `<button type="button" class="am-tile-row am-compact" data-am-open="1">
    <span class="am-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5 21.5 7v10l-6-3.5"/></svg></span>
    <span class="am-tx"><b>${where === 'coach' ? amL('حلّل تمرين عميل من فيديو', 'Analyze a client\'s set from video') : amL('حلّل تمرينك من فيديو', 'Analyze your workout from video')}</b><small>${where === 'coach' ? amL('صوّر أداء عميلك ليقيس التطبيق السرعة والزوايا', 'Film your client\'s set to measure speed and angles') : amL('صوّر أداءك ليقيس التطبيق السرعة والزوايا', 'Film your set to measure speed and angles')}</small></span>
    <span class="am-go">${amL('افتح', 'Open')}</span></button>`;
}


/* ---------- دُوّارة الوضع: نفس شكل آدم المعتمد، ومسجّلة في الدوك للسحب ---------- */
function amModeChip() {
  const bar = document.getElementById('preview-bar') || document.getElementById('coach-preview-bar');
  if (!bar) return;
  const note = bar.querySelector('.preview-note, .cpv-note');
  const exit = bar.querySelector('.preview-exit, .cpv-exit');
  if (!note || !exit) return;
  const full = (note.textContent || '').trim();
  const short = /شخصي|personal/i.test(full) ? amL('شخصي', 'Personal')
    : /معاينة|preview/i.test(full) ? amL('معاينة', 'Preview')
    : /عميل|client/i.test(full) ? amL('عميل', 'Client')
    : /مدرب|coach/i.test(full) ? amL('مدرب', 'Coach') : amL('وضع', 'Mode');
  if (!bar.classList.contains('am-mchip')) bar.classList.add('am-mchip');
  let lab = bar.querySelector('.am-mchip-lab');
  if (!lab) { lab = amEl('span', 'am-mchip-lab', short); bar.appendChild(lab); }
  else if (lab.textContent !== short) lab.textContent = short;
  if (bar.dataset.amChipWired === '1') return;
  bar.dataset.amChipWired = '1';
  let dx = 0, dy = 0, moved = false, pop = null;
  const closePop = () => { if (pop) { pop.remove(); pop = null; } };
  bar.addEventListener('pointerdown', ev => { dx = ev.clientX; dy = ev.clientY; moved = false; }, true);
  bar.addEventListener('pointermove', ev => {
    if (Math.hypot(ev.clientX - dx, ev.clientY - dy) > 6) moved = true;
  }, true);
  bar.addEventListener('click', ev => {
    ev.stopPropagation(); ev.preventDefault();
    /* لو الحركة كانت سحب للدوك، مش دوسة */
    if (moved) { moved = false; return; }
    if (pop) return closePop();
    pop = amEl('div', 'am-mpop', '');
    pop.dir = amEN() ? 'ltr' : 'rtl';
    const b = document.createElement('b');
    b.textContent = (note.textContent || '').trim();
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'am-mpop-x';
    x.textContent = (exit.textContent || '').trim();
    pop.append(b, x);
    document.body.appendChild(pop);
    const r = bar.getBoundingClientRect();
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let left = Math.min(Math.max(8, r.left), window.innerWidth - pw - 8);
    let top = r.top - ph - 8;
    if (top < 8) top = r.bottom + 8;
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
    x.addEventListener('click', e => { e.stopPropagation(); exit.click(); closePop(); });
    setTimeout(() => document.addEventListener('click', closePop, { once: true }), 0);
  });
}

function amDecorate() {
  amCss();
  const vis = e => !!(e && (e.offsetWidth || e.offsetHeight || e.getClientRects().length));
  /* لو اللغة اتغيرت، المداخل تتبني من جديد باللغة الجديدة */
  const lng = amEN() ? 'en' : 'ar';
  ['am-tile-home', 'am-tile-coach'].forEach(id => { const o = document.getElementById(id); if (o && o.getAttribute('data-lang') !== lng) o.remove(); });
  document.querySelectorAll('.am-ex-entry').forEach(b => { if (b.getAttribute('data-lang') !== lng) b.remove(); });
  /* الشريط الكبير القديم (6 صور) اتشال من الرئيسية — كفاية تايلة صغيرة واحدة */
  const oldStrip = document.getElementById('am-strip'); if (oldStrip && oldStrip.parentNode) oldStrip.parentNode.remove();
  /* 1) التايلة الصغيرة تحت شريط البحث على طول */
  const search = document.querySelector('#adam-v2 .av2-search');
  if (search && vis(search) && !document.getElementById('am-tile-home')) {
    const w = amEl('div', 'am-tile-wrap am-tile-top', amTile('client')); w.id = 'am-tile-home'; w.setAttribute('data-lang', lng);
    search.parentNode.insertBefore(w, search.nextSibling);
  }
  /* 3) تايلة المدرب — أول مرساة ظاهرة فعلاً (مش أول واحدة في الـDOM) */
  /* كارت «عملائي» نفسه وليس خانة البحث: الخانة تختفي عند المتخصص الذي ليس لديه عملاء بعد،
     فكانت التايلة تختفي بعد تبديل اللغة */
  const cs = document.getElementById('clients-search');
  const coach = [cs && (cs.closest('.card') || cs), document.getElementById('coach-screen')]
    .filter(e => e && vis(e))[0];
  if (coach && !document.getElementById('am-tile-coach')) {
    const w = amEl('div', 'am-tile-wrap', amTile('coach')); w.id = 'am-tile-coach'; w.setAttribute('data-lang', lng);
    const box = coach.closest('.card') || coach.parentNode;
    /* في آخر الكارت — مش بين شريط البحث وأيقونة المسح */
    box.appendChild(w);
  }
  const entry = document.getElementById('training-video-entry');
  const hasWorkout = document.querySelector('#client-sections .exc-card');
  const current = entry && entry.querySelector('.am-ex-entry');
  if (entry && !hasWorkout && current) current.remove();
  if (entry && hasWorkout && !current) {
    const b = amEl('button', 'am-ex-entry', '<img class="ui-icon" src="icons-t/camera.webp" alt="" aria-hidden="true"><span>' + amL('صوّر مجموعة وحلّلها', 'Film a set and analyze it') + '</span>');
    b.type = 'button'; b.setAttribute('data-lang', lng); b.setAttribute('data-am-open', '1');
    entry.prepend(b);
  }
  /* الاحتفاظ بمدخل تمارين التأهيل كما كان، دون تكراره في تمرين اليوم. */
  document.querySelectorAll('#client-rehab .exc-card').forEach(card => {
    if (card.querySelector('.am-ex-entry') || !vis(card)) return;
    const b = amEl('button', 'am-ex-entry', '<img class="ui-icon" src="icons-t/camera.webp" alt="" aria-hidden="true"><span>' + amL('صوّر المجموعة وحلّلها', 'Film this set and analyze it') + '</span>');
    b.type = 'button'; b.setAttribute('data-lang', lng); b.setAttribute('data-am-open', '1');
    const main = card.querySelector('.exc-main');
    if (main) main.after(b); else card.append(b);
  });
  /* 4) دُوّارة الوضع */
  try { amModeChip(); } catch (e) {}
}

document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('.am-host')) return;   /* أي دوسة جوه الشاشة مالهاش علاقة بالفتح */
  const t = e.target.closest && e.target.closest('[data-am-open]');
  if (t) { e.preventDefault(); amOpen({}); }
});

let amT = 0;
function amInit() {
  amDecorate();
  new MutationObserver(() => {
    if (amT) return;
    amT = setTimeout(() => { amT = 0; amDecorate(); }, 500);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
  /* تغيير اللغة: نعيد بناء المداخل بالنص الجديد */
  new MutationObserver(() => { setTimeout(amDecorate, 50); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', amInit);
else amInit();

window.ADAM_ANALYSIS = { close: opts => {
    const host = document.querySelector('.am-host');
    if (!host) return;
    /* لو التحليل شغال فعلًا، التنقّل بيصغّره بدل ما يضيّع الشغل */
    const run = host.querySelector('.am-run');
    const running = !!(run && !run.hidden && !host.amCanceled);
    if (opts && opts.soft && running) { host.amMinimize(true); return; }
    host.amClose();
  }, open: amOpen, analyse: amAnalyse, metrics: amMetrics, decorate: amDecorate, report: amReport, wire: amWire };
