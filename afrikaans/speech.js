/* Aussprache-Check direkt am Gerät, ohne KI und ohne Server:
   Aufnahme → MFCC-Klangmerkmale → Vergleich per Dynamic Time Warping mit dem Vorbild
   und mit anderen Wörtern. Das Gesagte muss dem richtigen Wort ähnlicher sein als den anderen. */
const SR = 16000, N = 512, HOP = 160, WIN = 400, MEL = 26, CEP = 13;
export const resample = (x, sr) => {
  if (sr === SR) return x; const r = sr / SR, o = new Float32Array(Math.floor(x.length / r)), w = Math.max(1, Math.round(r));
  for (let i = 0; i < o.length; i++) { const p = i * r | 0; let s = 0, n = 0; for (let k = 0; k < w && p + k < x.length; k++) { s += x[p + k]; n++; } o[i] = s / n; } return o;
};
const fft = (re, im) => {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const a = -2 * Math.PI / l, h = l >> 1; for (let i = 0; i < n; i += l) for (let k = 0; k < h; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), q = i + k + h, xr = re[q] * c - im[q] * s, xi = re[q] * s + im[q] * c; re[q] = re[i + k] - xr; im[q] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi; } }
};
const mel = f => 2595 * Math.log10(1 + f / 700), inv = m => 700 * (10 ** (m / 2595) - 1);
const FB = (() => { const lo = mel(120), hi = mel(6500), p = Array.from({ length: MEL + 2 }, (_, i) => inv(lo + (hi - lo) * i / (MEL + 1)) * N / SR); return Array.from({ length: MEL }, (_, m) => { const f = []; for (let k = Math.ceil(p[m]); k < p[m + 2]; k++) f.push([k, k < p[m + 1] ? (k - p[m]) / (p[m + 1] - p[m]) : (p[m + 2] - k) / (p[m + 2] - p[m + 1])]); return f; }); })();
const HAM = Float32Array.from({ length: WIN }, (_, i) => .54 - .46 * Math.cos(2 * Math.PI * i / (WIN - 1)));
export const trim = x => {
  const f = 320, e = []; for (let i = 0; i + f <= x.length; i += f) { let s = 0; for (let k = 0; k < f; k++) s += x[i + k] ** 2; e.push(Math.sqrt(s / f)); }
  if (!e.length) return x.slice(0, 0); const srt = [...e].sort((a, b) => a - b), noise = srt[srt.length * .1 | 0], peak = srt[srt.length * .97 | 0], th = Math.max(noise * 2.2, peak * .09, .002);
  let a = e.findIndex(v => v > th), b = e.length - 1; while (b > 0 && e[b] <= th) b--; if (a < 0) return x.slice(0, 0); return x.slice(Math.max(0, a - 2) * f, Math.min(e.length, b + 3) * f);
};
export const feats = (x, sr) => {
  x = trim(resample(x, sr)); const T = Math.floor((x.length - WIN) / HOP) + 1; if (T < 12) return null;
  const c = []; for (let t = 0; t < T; t++) {
    const re = new Float64Array(N), im = new Float64Array(N), o = t * HOP; for (let i = 0; i < WIN; i++) re[i] = (x[o + i] - .97 * (o + i ? x[o + i - 1] : 0)) * HAM[i]; fft(re, im);
    const m = FB.map(f => { let s = 1e-7; for (const [k, w] of f) s += w * (re[k] ** 2 + im[k] ** 2); return Math.log(s); });
    c.push(Array.from({ length: CEP - 1 }, (_, q) => { let s = 0; for (let k = 0; k < MEL; k++) s += m[k] * Math.cos(Math.PI * (q + 1) * (k + .5) / MEL); return s * (1 + 5.5 * Math.sin(Math.PI * (q + 1) / 22)) / 6; }));
  }
  const d = CEP - 1, full = c.map((v, t) => [...v, ...v.map((_, k) => 1.6 * (c[Math.min(T - 1, t + 2)][k] - c[Math.max(0, t - 2)][k]))]);
  for (let k = 0; k < 2 * d; k++) { let m = 0, s = 0; for (const v of full) m += v[k]; m /= T; for (const v of full) s += (v[k] - m) ** 2; s = Math.sqrt(s / T) || 1; for (const v of full) v[k] = (v[k] - m) / s; } return full;
};
export const dtw = (a, b) => {
  const n = a.length, m = b.length, r = Math.max(n, m) * .3, I = 1e9; let p = new Float64Array(m + 1).fill(I); p[0] = 0;
  for (let i = 1; i <= n; i++) { const q = new Float64Array(m + 1).fill(I), c = i * m / n; for (let j = Math.max(1, Math.floor(c - r)); j <= Math.min(m, Math.ceil(c + r)); j++) { let s = 0; const u = a[i - 1], v = b[j - 1]; for (let k = 0; k < u.length; k++) s += (u[k] - v[k]) ** 2; s = Math.sqrt(s / u.length); q[j] = Math.min(p[j - 1] + 2 * s, p[j] + s, q[j - 1] + s); } p = q; }
  return p[m] / (n + m);
};
// Ergebnis 0–100: Rang gegenüber anderen Wörtern plus absolute Nähe.
// Tiefe und hohe Stimmen: Aufnahme wird mit mehreren Stimmlagen probiert, die beste zählt (auch für die Vergleichswörter).
export const VOICES = [.8, .88, 1, 1.12];
export const variants = (x, sr) => VOICES.map(w => feats(x, sr / w)).filter(Boolean);
export const rate = (vars, ref, decoys) => {
  const cs = vars.map(v => dtw(v, ref)), c = Math.min(...cs), me = vars[cs.indexOf(c)], d = decoys.map(x => Math.min(...vars.map(v => dtw(v, x)))), mean = d.reduce((a, b) => a + b, 0) / (d.length || 1);
  return { c, z: d.length ? (mean - c) / mean : 0, rank: d.filter(x => x < c).length, len: Math.min(me.length, ref.length) / Math.max(me.length, ref.length) };
};
export const score = r => { const s = 100 / (1 + Math.exp(-(r.z * CAL.z + (CAL.c - r.c) * CAL.k + CAL.b))); return Math.round(Math.max(3, Math.min(99, s * (r.len < .4 ? .6 : 1)))); };
export const CAL = { z: 14, c: .95, k: 6, b: .2 };

// ---------- Mikrofon ----------
let ctx; export const actx = () => { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== "running") ctx.resume().catch(() => { }); return ctx; };
export const record = async (max, onLevel) => { // endet von selbst nach einer Sprechpause
  const c = actx(), st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
  const src = c.createMediaStreamSource(st), pr = c.createScriptProcessor(2048, 1, 1), buf = []; let n = 0, spoke = 0, quiet = 0, floor = .01, stop;
  const done = new Promise(r => stop = r), t0 = Date.now();
  pr.onaudioprocess = e => {
    const x = e.inputBuffer.getChannelData(0); buf.push(new Float32Array(x)); n += x.length; let s = 0; for (const v of x) s += v * v; s = Math.sqrt(s / x.length); onLevel?.(Math.min(1, s * 9));
    const dt = x.length / c.sampleRate; if (n < c.sampleRate * .25) floor = Math.max(.004, Math.min(floor, s)); if (s > Math.max(.012, floor * 3)) { spoke += dt; quiet = 0; } else if (spoke > .15) quiet += dt;
    if (quiet > .85 || Date.now() - t0 > max * 1000) stop();
  };
  src.connect(pr); pr.connect(c.destination);
  return { stop, result: done.then(() => { pr.disconnect(); src.disconnect(); st.getTracks().forEach(t => t.stop()); const o = new Float32Array(n); let p = 0; for (const b of buf) { o.set(b, p); p += b.length; } return { x: o, sr: c.sampleRate, spoke }; }) };
};
export const replay = ({ x, sr }) => { const c = actx(), b = c.createBuffer(1, x.length, sr); b.getChannelData(0).set(x); const s = c.createBufferSource(), g = c.createGain(); let m = .01; for (const v of x) m = Math.max(m, Math.abs(v)); g.gain.value = Math.min(12, .85 / m); s.buffer = b; s.connect(g).connect(c.destination); s.start(); };
// Browser-Erkennung (Chrome, Android): kostenlos, aber der Ton geht dabei an den Browser-Anbieter
export const SpeechRec = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
export const recognise = () => { const r = new SpeechRec(); r.lang = "af-ZA"; r.maxAlternatives = 5; r.interimResults = false; let end; const p = new Promise((ok, no) => { let got; r.onresult = e => got = [...e.results[0]].map(a => a.transcript); r.onerror = e => no(e.error); r.onend = () => got ? ok(got) : no("no-speech"); end = () => r.stop(); setTimeout(() => { try { r.abort(); } catch { } no("timeout"); }, 9000); }); r.start(); return { stop: end, result: p }; };
