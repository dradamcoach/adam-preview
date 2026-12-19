/* ============================================================================
   ADAM — تحليل التمرين من فيديو
   كل الحساب بيحصل على جهاز العميل. الفيديو مش بيترفع على أي سيرفر.
   الموديول بيدخل نفسه في الواجهة: الشريط، تايلة المدخل، والمدخل في كل تمرين.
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
  ['SHOULDER', 'كتف'], ['LEGS', 'رجل'], ['BACK', 'ضهر'],
  ['CHEST', 'بنش'], ['BICEPS', 'باي'], ['TRICEPS', 'تراي']
];
const AM_PICK = {
  SHOULDER: 'SHOULDER-0652.webp', LEGS: 'LEGS-0204.webp', BACK: 'BACK-0108.webp',
  CHEST: 'CHEST-0003.webp', BICEPS: 'BICEPS-0433.webp', TRICEPS: 'TRICEPS-0564.webp'
};

let LM = null, LM_BUSY = null;
let AM_ABORT = false;
const AM_URLS = [];   /* objectURLs مفتوحة — بتتحرر لما الشاشة تتقفل */
function amFreeUrls() { while (AM_URLS.length) { try { URL.revokeObjectURL(AM_URLS.pop()); } catch (e) {} } }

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

async function amAnalyse(video, onProgress, onFrame) {
  const det = await amLib();
  const dur = Math.min(video.duration || 0, AM_MAX_SEC);
  const step = 1 / AM_FPS;
  const frames = [];
  const n = Math.max(2, Math.min(AM_MAX_FRAMES, Math.round(dur / step)));
  for (let i = 0; i < n; i++) {
    if (AM_ABORT) break;
    await amSeek(video, Math.min(dur - 0.02, i * step));
    let out = null;
    try { out = det.detectForVideo(video, i * 33.4); } catch (e) { out = null; }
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
  return amMetrics(frames);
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

function amMetrics(frames) {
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
  l.id = 'am-css'; l.rel = 'stylesheet'; l.href = 'adam-analysis.css?v=4';
  document.head.appendChild(l);
}

function amOpen(opts) {
  amCss();
  const existing = document.querySelector('.am-host');
  if (existing) return existing;   /* شاشة واحدة بس — مفيش تراكم شاشات فوق بعض */
  const host = amEl('div', 'am-host');
  host.dir = 'rtl';
  host.innerHTML = `
   <div class="am-sheet" role="dialog" aria-modal="true">
     <div class="am-head"><b>تحليل التمرين من فيديو</b><span class="am-head-btns"><button type="button" class="am-min" aria-label="تصغير">تصغير</button><button type="button" class="am-x" aria-label="إغلاق">×</button></span></div>
     <div class="am-body">
       <div class="am-intro">
         <div class="am-t">صوّر أدائك بكاميرا الموبايل</div>
         <div class="am-s">يتم التحليل على جهازك. الفيديو لا يُرفع إلى أي سيرفر.</div>
         <label class="am-pick"><input type="file" accept="video/*" hidden>اختر فيديو التمرين</label>
         <div class="am-hint">أفضل نتيجة: ثبّت الهاتف على حامل، مع ظهور الجسم كاملًا في الكادر وإضاءة واضحة.</div>
       </div>
       <div class="am-run" hidden><div class="am-bar"><i></i></div><div class="am-st">جارٍ التحليل…</div><button type="button" class="am-cancel">إلغاء التحليل</button></div>
       <div class="am-res" hidden></div>
     </div>
   </div>`;
  document.body.appendChild(host);

  let pill = null;
  const setPill = txt => {
    if (!pill) return;
    const n = pill.querySelector('.am-pill-n');
    if (n) n.textContent = txt; else pill.insertAdjacentHTML('afterbegin', '<b class="am-pill-n">' + txt + '</b>');
    pill.classList.toggle('ready', /جاهز/.test(txt));
    pill.style.display = 'flex';
  };
  host.querySelector('.am-min').addEventListener('click', () => {
    host.classList.add('am-min');
    if (!pill) {
      pill = amEl('button', 'am-pill', '<b class="am-pill-n">0%</b>');
      pill.type = 'button';
      const close = amEl('span', 'am-pill-x', '×');
      close.setAttribute('role', 'button');
      close.addEventListener('click', ev => { ev.stopPropagation(); pill.style.display = 'none'; });
      pill.appendChild(close);
      /* سحب بالإصبع + مكان محفوظ */
      try { const sv = localStorage.getItem('adam_pill_pos'); if (sv) { const q = JSON.parse(sv); pill.style.left = q.l + 'px'; pill.style.top = q.t + 'px'; pill.style.right = 'auto'; pill.style.bottom = 'auto'; } } catch (e) {}
      let drag = null;
      pill.addEventListener('pointerdown', ev => {
        if (ev.target === close) return;
        const r = pill.getBoundingClientRect();
        drag = { dx: ev.clientX - r.left, dy: ev.clientY - r.top, moved: false };
        pill.setPointerCapture(ev.pointerId);
      });
      pill.addEventListener('pointermove', ev => {
        if (!drag) return;
        const x = Math.max(4, Math.min(window.innerWidth - pill.offsetWidth - 4, ev.clientX - drag.dx));
        const y = Math.max(4, Math.min(window.innerHeight - pill.offsetHeight - 4, ev.clientY - drag.dy));
        drag.moved = true;
        pill.style.left = x + 'px'; pill.style.top = y + 'px'; pill.style.right = 'auto'; pill.style.bottom = 'auto';
      });
      pill.addEventListener('pointerup', () => {
        if (drag && drag.moved) {
          const r = pill.getBoundingClientRect();
          try { localStorage.setItem('adam_pill_pos', JSON.stringify({ l: Math.round(r.left), t: Math.round(r.top) })); } catch (e) {}
        }
        drag = null;
      });
      pill.addEventListener('click', () => { if (drag && drag.moved) return; host.classList.remove('am-min'); pill.remove(); pill = null; });
      document.body.appendChild(pill);
      /* نحسب ارتفاع أي شريط ثابت تحت ونقف فوقه بمسافة 12px */
      try {
        let topMost = window.innerHeight;
        document.querySelectorAll('body > *').forEach(el => {
          const cs = getComputedStyle(el);
          if (cs.position !== 'fixed' && cs.position !== 'sticky') return;
          const r = el.getBoundingClientRect();
          if (r.height > 0 && r.height < window.innerHeight * 0.4 && r.top > window.innerHeight * 0.6 && r.top < topMost) topMost = r.top;
        });
        const above = window.innerHeight - topMost + 12;
        if (!localStorage.getItem('adam_pill_pos')) pill.style.bottom = Math.max(above, 24) + 'px';
      } catch (e) {}
    }
    setPill('0%');
  });
  host.amPill = setPill;

  const shut = () => {
    if (pill) { pill.remove(); pill = null; }
 const v = host.querySelector('.am-vid video'); if (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} } amFreeUrls(); host.remove(); };
  host.querySelector('.am-x').addEventListener('click', shut);
  ['pointerdown', 'touchstart', 'click'].forEach(ev => host.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  host.addEventListener('click', e => e.stopPropagation());   /* القفل بالزرار × بس */
  const cancel = host.querySelector('.am-cancel');
  if (cancel) cancel.addEventListener('click', () => { AM_ABORT = true; });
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

async function amRun(host, file) {
  const run = host.querySelector('.am-run'), bar = run.querySelector('.am-bar i'), st = run.querySelector('.am-st');
  const res = host.querySelector('.am-res'), intro = host.querySelector('.am-intro');
  intro.hidden = true; run.hidden = false; res.hidden = true;
  AM_ABORT = false;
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
  st.innerHTML = 'جارٍ تجهيز الفيديو…';
  await new Promise(r => {
    if (v.readyState >= 2 && v.videoWidth) return r();
    const f = () => { if (v.readyState >= 2 && v.videoWidth) r(); else setTimeout(f, 80); };
    v.addEventListener('loadeddata', () => r(), { once: true });
    f(); setTimeout(r, 6000);
  });
  let rep;
  try {
    rep = await amAnalyse(v, p => { bar.style.width = Math.round(p * 100) + '%'; st.innerHTML = 'جارٍ التحليل <bdi dir="ltr">' + Math.round(p * 100) + '%</bdi>';
      if (host.amPill) host.amPill(Math.round(p * 100) + '%'); }, pts => amDrawSkel(cv, v, pts));
  } catch (e) {
    st.textContent = 'تعذّر قراءة هذا الفيديو. جرّب فيديو آخر.';
    return;
  }
  if (AM_ABORT) {
    run.hidden = true; res.hidden = false;
    res.innerHTML = '<div class="am-card am-bad"><b>تم إلغاء التحليل</b><p>يمكنك اختيار فيديو آخر في أي وقت.</p></div>';
    return;
  }
  if (v.error || !v.videoWidth) {
    run.hidden = true; res.hidden = false;
    const code = v.error ? v.error.code : 0;
    const why = code === 4 || !v.videoWidth
      ? 'المتصفح مش قادر يقرا صيغة الفيديو ده. جرّب فيديو من الكاميرا مباشرة أو من معرض الصور، أو حوّله لـMP4 (H.264).'
      : 'حصلت مشكلة في تحميل الفيديو. جرّب فيديو تاني.';
    res.innerHTML = `<div class="am-card am-bad"><b>تعذّر استخراج نتيجة من هذا الفيديو</b><p>${why}</p></div>`;
    return;
  }
  run.hidden = true; res.hidden = false;
  rep.videoUrl = url; rep.videoDur = v.duration || 0;
  if (host.amPill) host.amPill('جاهز');
  res.innerHTML = amReport(rep);
  amWire(res, rep);
}

function amReport(r) {
  if (!r.ok) {
    const why = r.reason === 'reps'
      ? 'لا يوجد تكرار كامل واضح في الفيديو. صوّر من الجانب مع ظهور الجسم كاملًا في الكادر.'
      : 'الفيديو قصير أو غير واضح. صوّر مجموعة كاملة من الجانب.';
    return `<div class="am-card am-bad"><b>تعذّر استخراج نتيجة من هذا الفيديو</b><p>${why}</p></div>`;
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
    ? `الأداء ثابت والمدى متساوٍ في ${rep.length} تكرارات. السرعة ${drop < 0 ? 'زادت' : 'نزلت'} ${amNum(Math.abs(drop), 1)}% بس، يعني مفيش تعب واضح لسه في المجموعة.`
    : `الأرقام غير ثابتة بما يكفي للحكم على المجموعة. أعد التصوير من الجانب مع ظهور الجسم كاملًا.`;
  return `
  <div class="am-tabs" id="am-tabs">
    <button type="button" class="on" data-am-tab="overview">نظرة عامة</button>
    <button type="button" data-am-tab="reps">التكرارات</button>
    <button type="button" data-am-tab="overlay">المخطط</button>
    <button type="button" data-am-tab="seen">ما تم قياسه</button>
    <button type="button" data-am-tab="how">طريقة القياس</button>
  </div>

  <div class="am-pane" data-am-pane="overview">
    ${r.videoDur > AM_MAX_SEC + 0.5 ? `<div class="am-card am-note am-cut"><p>الفيديو أطول من 30 ثانية — يتم تحليل أول 30 ثانية فقط، لضمان سرعة التحليل على الهاتف.</p></div>` : ''}
    <div class="am-card am-score">
      <div class="am-ring"><b>${r.reliable ? r.score : '—'}</b><span>${r.reliable ? 'من 100' : 'يحتاج إلى مراجعة'}</span></div>
      <div class="am-kv">
        <div><span>تكرارات تم تحليلها</span><b>${rep.length}</b></div>
        <div><span>تكرارات بمدى كامل</span><b>${r.fullStretch}/${rep.length}</b></div>
        <div><span>متوسط المدى</span><b>${amNum(r.romAvg * 100, 0)} سم</b></div>
        <div><span>سرعة الطلوع</span><b>${amNum(r.vUp, 2)} م/ث</b></div>
        <div><span>سرعة الهبوط</span><b>${amNum(r.vDown, 2)} م/ث</b></div>
        <div><span>تغيّر السرعة</span><b>${rep.length > 1 ? (drop < 0 ? 'زادت ' : 'نزلت ') + amNum(Math.abs(drop), 1) + '%' : '—'}</b></div>
      </div>
    </div>
    <div class="am-card"><div class="am-h">التكرارات <span>اضغط على التكرار لعرض تفاصيله</span></div><div class="am-chips">${chips}</div></div>
    <div class="am-card"><div class="am-h">سرعة الطلوع لكل تكرار <span>م/ث</span></div><div class="am-bars">${bars}</div></div>
    <div class="am-card am-note"><div class="am-h">القراءة</div><p>${verdict}</p></div>
    <div class="am-card"><div class="am-h">حفظ وتصدير</div>
      <div class="am-acts">
        <button type="button" class="am-act primary" data-am-save="1">حفظ على هذا الجهاز</button>
        <button type="button" class="am-act" data-am-image="1">تنزيل صورة التقرير</button>
        <button type="button" class="am-act" data-am-video="1">تصدير فيديو</button>
      </div>
      <div class="am-savehint">الحفظ على هذا الجهاز فقط — ملخص التحليل، بدون فيديو.</div>
      <div class="am-actnote" data-am-actnote="1"></div>
    </div>
  </div>

  <div class="am-pane" data-am-pane="reps" hidden>
    <div class="am-card"><div class="am-h">جدول التكرارات <span>اضغط على الصف لعرض تفاصيله</span></div>
      <table class="am-tbl"><thead><tr><th>تكرار</th><th>طلوع</th><th>هبوط</th><th>زمن الطلوع</th><th>مدى سم</th><th>ميل عن الأفقي</th></tr></thead><tbody>${rows}</tbody></table>
    </div>
    ${rep.length > 1 ? `<div class="am-card"><div class="am-h">أقوى وأضعف تكرار</div>
      <div class="am-kv" style="grid-template-columns:1fr">
        <div><span>أقوى تكرار</span><b>تكرار ${best.n} · ${amNum(best.vUp, 2)} م/ث</b></div>
        <div><span>أضعف تكرار</span><b>تكرار ${worst.n} · ${amNum(worst.vUp, 2)} م/ث</b></div>
        <div><span>الفرق بينهم</span><b>${amNum(Math.abs(best.vUp - worst.vUp), 2)} م/ث</b></div>
      </div>
    </div>` : ''}
  </div>

  <div class="am-pane" data-am-pane="overlay" hidden>
    <div class="am-card">
      <div class="am-h">الأوفرلاي <span>الهيكل والمفاصل والزوايا على الفيديو نفسه</span></div>
      <div class="am-vid"><video src="${r.videoUrl || ''}" muted playsinline preload="metadata"></video><canvas></canvas></div>
      <div class="am-vidbar">
        <button type="button" class="am-play" data-am-play="1">تشغيل</button>
        <div class="am-live"><span>المرحلة</span><b data-am-live="phase">—</b></div>
        <div class="am-live"><span>كوع</span><b data-am-live="elbow">—</b></div>
        <div class="am-live"><span>ميل</span><b data-am-live="tilt">—</b></div>
        <div class="am-live"><span>تكرار</span><b data-am-live="rep">—</b></div>
      </div>
      <div class="am-legend">
        <span><b>1</b>كتف يسار</span><span><b>2</b>كتف يمين</span><span><b>3</b>كوع يسار</span><span><b>4</b>كوع يمين</span>
        <span><b>5</b>رسغ يسار</span><span><b>6</b>رسغ يمين</span><span><b>7</b>حوض يسار</span><span><b>8</b>حوض يمين</span>
      </div>
    </div>
    <div class="am-card am-note"><div class="am-h">ما يظهر على الفيديو</div>
      <ul class="am-list">
        <li>الخط الأخضر الفاتح: الهيكل المستخرج من الصورة — 8 مفاصل فقط (من الكتف إلى الحوض).</li>
        <li>الأرقام على المفاصل مطابقة لمفتاح الأسماء أسفل الفيديو.</li>
        <li>الأرقام المجاورة للكوع تمثل زاوية الكوع في تلك اللحظة، والمجاورة للرسغين تمثل ميل خط الرسغين.</li>
        <li>المرحلة (هبوط / طلوع) محسوبة من اتجاه حركة الرسغين، لا من الصوت ولا من العدّاد.</li>
      </ul></div>
  </div>

  <div class="am-pane" data-am-pane="seen" hidden>
    <div class="am-card"><div class="am-h">أرقام مستخرجة من الفيديو مباشرة</div><ul class="am-list">
      <li>${r.frames} إطار اتقرأ، ${rep.length} تكرارات اتقسمت.</li>
      <li>الكوع فوق: ${amNum(r.elbowBottom, 0)}° لـ ${amNum(r.elbowTop, 0)}° في كل التكرارات.</li>
      <li>ميل خط الرسغين عن الأفقي: ${amNum(r.tiltAvg, 1)}° (تفاوت ${amNum(r.tiltSd, 1)}°).</li>
      <li>مسافة الرسغين عن الكتف: ${amNum(r.barShoulderAvg * 100, 0)} سم.</li>
      <li>المدى: ${amNum(Math.min(...rep.map(x => x.rom)) * 100, 0)} لـ ${amNum(Math.max(...rep.map(x => x.rom)) * 100, 0)} سم.</li>
    </ul></div>
    <div class="am-card am-note"><div class="am-h">ما تم تفسيره</div><p>${verdict}</p>
      <p style="margin-top:6px;opacity:.7">هذه قراءة من الأرقام، وليست قياسًا مباشرًا للعضلة أو للإجهاد.</p></div>
  </div>

  <div class="am-pane" data-am-pane="how" hidden>
    <div class="am-card am-note"><div class="am-h">طريقة القياس</div>
      <p>المسافات محوّلة من بكسل إلى متر على أساس طول الجذع ${TORSO_M} م. السرعة ±10%. ميل البار (عن الأفقي) ومسافة البار عن الكتف محسوبان من خط الرسغين لا من البار نفسه. المدى الكامل محسوب على كوع ≥150°. يُقسَّم التكرار من مسار الرسغين: من أعلى نقطة إلى أقل نقطة.</p></div>
    <div class="am-card am-note"><div class="am-h">ما لا يتم قياسه</div>
      <ul class="am-list">
        <li>البار نفسه لا يُكتشف كجسم — الميل والمسافة محسوبان من الرسغين.</li>
        <li>الإجهاد العضلي غير مقيس، والسرعة مؤشر غير مباشر.</li>
        <li>إذا لم تكن الكاميرا من الجانب، تقل دقة الزوايا.</li>
      </ul></div>
  </div>

  <div class="am-rep-detail" id="am-rep-detail" hidden></div>`;
}

function amRepDetailHtml(r, i) {
  const x = r.reps[i];
  const avg = r.reps.reduce((a, b) => a + b.vUp, 0) / r.reps.length;
  const diff = x.vUp - avg;
  return `<div class="am-card am-detail-head"><b>تكرار ${x.n}</b><button type="button" class="am-x" data-am-close-rep="1">×</button></div>
  <div class="am-card am-score">
    <div class="am-ring" style="border-color:#C6FF00"><b>${amNum(x.vUp, 2)}</b><span>م/ث طلوع</span></div>
    <div class="am-kv">
      <div><span>ميل البار عن الأفقي</span><b>${amNum(x.tilt, 1)}°</b></div>
      <div><span>زاوية الكوع</span><b>${amNum(x.elbowBottom, 0)}° لـ ${amNum(x.elbowTop, 0)}°</b></div>
      <div><span>خط الكتف عن الأفقي</span><b>${amNum(x.shoulder, 1)}°</b></div>
      <div><span>بار ← كتف</span><b>${amNum(x.barShoulder * 100, 0)} سم</b></div>
      <div><span>المدى</span><b>${amNum(x.rom * 100, 0)} سم</b></div>
      <div><span>فرق عن المتوسط</span><b>${diff >= 0 ? '+' : ''}${amNum(diff, 2)}</b></div>
    </div>
  </div>
  <div class="am-card"><div class="am-h">مراحل التكرار <span>ثانية</span></div>
    <div class="am-phases">
      <div style="flex:${Math.max(1, x.tDown)};background:#3E4C42">هبوط ${amNum(x.tDown, 2)}</div>
      <div style="flex:${Math.max(1, x.tUp)};background:#C6FF00;color:#0A0E0C">طلوع ${amNum(x.tUp, 2)}</div>
    </div></div>
  <div class="am-card am-note"><p>ميل البار ومسافة البار عن الكتف مقاسين من خط الرسغين مش من البار نفسه.</p></div>`;
}



/* ---------------------------------------------------------------- الأوفرلاي */
const AM_NAMES = ['كتف يسار', 'كتف يمين', 'كوع يسار', 'كوع يمين', 'رسغ يسار', 'رسغ يمين', 'حوض يسار', 'حوض يمين'];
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
  amTag(ctx, (P[2][0] + P[3][0]) / 2, Math.min(P[2][1], P[3][1]) + 30, 'كوع ' + Math.round((elL + elR) / 2) + '°');
  amTag(ctx, (P[4][0] + P[5][0]) / 2, (P[4][1] + P[5][1]) / 2 - 16, amNum(Math.abs(f.tilt), 1) + '°');
  /* المرحلة */
  const rep = amRepAt(r, v.currentTime);
  const i2 = r.allFrames.indexOf(f);
  const nxt = r.allFrames[Math.min(r.allFrames.length - 1, i2 + 3)];
  const dy = nxt.yM - f.yM;
  const phase = Math.abs(dy) < 0.004 ? 'ثبات' : (dy > 0 ? 'هبوط' : 'طلوع');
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
      live('rep').textContent = s.rep ? (s.rep + ' من ' + r.reps.length) : '—';
    }
    raf = requestAnimationFrame(tick);
  };
  const start = () => { if (!raf) raf = requestAnimationFrame(tick); };
  start();
  if (btn) btn.addEventListener('click', () => {
    if (v.paused) { v.play(); btn.textContent = 'إيقاف مؤقت'; }
    else { v.pause(); btn.textContent = 'تشغيل'; }
  });
  v.addEventListener('ended', () => { if (btn) btn.textContent = 'تشغيل'; });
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
    return { ok: false, msg: 'تعذّر الحفظ على هذا الجهاز — المساحة ممتلئة أو التخزين مقفول في المتصفح.' };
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
  c.direction = 'rtl'; c.textAlign = 'right';
  const rx = W - 110;
  c.fillStyle = '#C6FF00'; c.font = '800 46px Cairo, system-ui, sans-serif';
  c.fillText('تحليل التمرين من فيديو', rx, 160);
  c.fillStyle = 'rgba(243,245,244,.6)'; c.font = '400 26px Cairo, system-ui, sans-serif';
  c.fillText(new Date().toLocaleDateString('ar-EG'), rx, 205);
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
  c.fillText(r.reliable ? 'من 100' : 'يحتاج إلى مراجعة', cx, cy + 70);
  /* الأرقام */
  const rows = [
    ['التكرارات', String(r.reps.length)],
    ['متوسط المدى', Math.round(r.romAvg * 100) + ' سم'],
    ['سرعة الطلوع', amNum(r.vUp, 2) + ' م/ث'],
    ['سرعة الهبوط', amNum(r.vDown, 2) + ' م/ث'],
    ['زاوية الكوع', Math.round(r.elbowBottom) + '° → ' + Math.round(r.elbowTop) + '°'],
    ['ميل البار عن الأفقي', amNum(r.tiltAvg, 1) + '°'],
    ['خط الكتف عن الأفقي', amNum(r.shoulderAvg, 1) + '°']
  ];
  let y = 620;
  c.textAlign = 'right';
  rows.forEach(([k, v]) => {
    c.fillStyle = 'rgba(243,245,244,.6)'; c.font = '400 30px Cairo, system-ui, sans-serif';
    c.fillText(k, W - 110, y);
    c.fillStyle = '#fff'; c.font = '700 30px Cairo, system-ui, sans-serif';
    c.textAlign = 'left'; c.fillText(v, 110, y); c.textAlign = 'right';
    c.strokeStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(110, y + 18); c.lineTo(W - 110, y + 18); c.stroke();
    y += 78;
  });
  c.fillStyle = 'rgba(243,245,244,.45)'; c.font = '400 22px Cairo, system-ui, sans-serif';
  c.textAlign = 'right';
  c.fillText('القياس من خط الرسغين لا من البار نفسه · المسافات على أساس طول الجذع 0.50 م', W - 110, H - 120);
  return cv;
}

async function amExportImage(r, note) {
  const cv = amReportCanvas(r);
  const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
  if (!blob) { note.textContent = 'تعذّر إنشاء الصورة.'; return; }
  const file = new File([blob], 'adam-analysis.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'تحليل التمرين' }); note.textContent = 'تم فتح قائمة المشاركة — احفظ الصورة من هناك.'; return; }
    catch (e) { /* المستخدم قفل */ }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'adam-analysis.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  note.textContent = 'تم تنزيل صورة التقرير.';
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
    if (note) note.textContent = 'تصدير الفيديو غير مدعوم على هذا المتصفح — استخدم صورة التقرير أو سجّل الشاشة.';
  }
  const det = res.querySelector('#am-rep-detail');
  res.addEventListener('click', e => {
    const t = e.target.closest('[data-am-rep]');
    if (t) { det.hidden = false; det.innerHTML = amRepDetailHtml(r, Number(t.getAttribute('data-am-rep'))); det.scrollIntoView({ block: 'start' }); return; }
    if (e.target.closest('[data-am-close-rep]')) { det.hidden = true; det.innerHTML = ''; return; }
    if (e.target.closest('[data-am-save]')) {
      const out = amSaveResult(r);
      if (note) note.textContent = out.ok ? 'تم الحفظ على هذا الجهاز.' : out.msg;
      return;
    }
    if (e.target.closest('[data-am-image]')) { if (note) note.textContent = 'جارٍ تجهيز الصورة…'; amExportImage(r, note || { textContent: '' }); return; }
    if (e.target.closest('[data-am-video]')) { if (note) note.textContent = 'تصدير الفيديو غير مدعوم على هذا المتصفح بعد.'; return; }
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


/* شريط الوضع يتحول دُوّارة صغيرة زي حبّة التحليل */
function amModeChip() {
  const bar = document.getElementById('preview-bar') || document.getElementById('coach-preview-bar');
  if (!bar || bar.classList.contains('am-mchip')) return;
  const note = bar.querySelector('.preview-note, .cpv-note');
  const exit = bar.querySelector('.preview-exit, .cpv-exit');
  if (!note || !exit) return;
  const full = note.textContent || '';
  const short = /شخصي/.test(full) ? 'شخصي' : /معاينة/.test(full) ? 'معاينة' : /عميل/.test(full) ? 'عميل' : /مدرب/.test(full) ? 'مدرب' : 'وضع';
  bar.classList.add('am-mchip');
  const lab = amEl('span', 'am-mchip-lab', short);
  bar.appendChild(lab);
  let pop = null;
  const closePop = () => { if (pop) { pop.remove(); pop = null; } };
  bar.addEventListener('click', ev => {
    ev.stopPropagation();
    if (pop) return closePop();
    pop = amEl('div', 'am-mpop', `<b>${full}</b><button type="button" class="am-mpop-x">العودة إلى حساب العمل</button>`);
    pop.dir = 'rtl';
    document.body.appendChild(pop);
    const r = bar.getBoundingClientRect();
    pop.style.left = Math.max(8, r.left) + 'px';
    pop.style.bottom = (window.innerHeight - r.top + 8) + 'px';
    pop.querySelector('.am-mpop-x').addEventListener('click', e => { e.stopPropagation(); exit.click(); closePop(); });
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
  const coach = [document.getElementById('clients-search'), document.getElementById('coach-screen')]
    .filter(e => e && vis(e))[0];
  if (coach && !document.getElementById('am-tile-coach')) {
    const w = amEl('div', 'am-tile-wrap', amTile('coach')); w.id = 'am-tile-coach'; w.setAttribute('data-lang', lng);
    const box = coach.closest('.card') || coach.parentNode;
    /* في آخر الكارت — مش بين شريط البحث وأيقونة المسح */
    box.appendChild(w);
  }
  /* 4) شريط الوضع → دُوّارة */
  try { amModeChip(); } catch (e) {}
  /* 5) المدخل في كل كارت تمرين */
  document.querySelectorAll('.exc-card').forEach(card => {
    if (card.querySelector('.am-ex-entry') || !vis(card)) return;
    const main = card.querySelector('.exc-main') || card.firstChild;
    const b = amEl('button', 'am-ex-entry', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5 21.5 7v10l-6-3.5"/></svg><span>' + amL('صوّر المجموعة وحلّلها', 'Film this set and analyze it') + '</span>');
    b.type = 'button'; b.setAttribute('data-lang', lng); b.setAttribute('data-am-open', '1');
    if (main && main.nextSibling) card.insertBefore(b, main.nextSibling); else card.appendChild(b);
  });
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

window.ADAM_ANALYSIS = { open: amOpen, analyse: amAnalyse, metrics: amMetrics, decorate: amDecorate, report: amReport, wire: amWire };
