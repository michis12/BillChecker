/* Lernlogik: Kurs-Aufbau, Wiederholung nach Vergessenskurve, Übungen zusammenstellen, Antworten prüfen */
export const C = { sec: [], units: [], items: [], by: {}, gloss: {} };
export const load = d => {
  C.gloss = { ...d.g }; let n = 0;
  d.s.forEach((s, si) => {
    C.sec.push({ t: s.t, d: s.d, i: si, from: n, to: n + s.u.length });
    s.u.forEach(u => {
      const o = { ...u, n, sec: si };
      o.w = u.w.map((w, k) => ({ ...w, id: n + "w" + k, u: n, k: "w" }));
      o.s = u.s.map((w, k) => ({ ...w, id: n + "s" + k, u: n, k: "s" }));
      C.units.push(o); C.items.push(...o.w, ...o.s); n++;
    });
  });
  C.items.forEach(i => { C.by[i.id] = i; if (i.k === "w" && !/ /.test(i.a)) C.gloss[i.a.toLowerCase()] ??= i.d; });
};

// ---------- Hilfen ----------
export const shuf = (a, r = Math.random) => { a = [...a]; for (let i = a.length; i > 1;) { const j = r() * i-- | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const norm = s => String(s).replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’'`´]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
export const words = s => s.replace(/[.!?,:„“]/g, "").split(/\s+/).filter(Boolean);
export const lev = (a, b) => { let d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const p = [...d]; d[0] = i; for (let j = 1; j <= b.length; j++) d[j] = Math.min(p[j] + 1, d[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); } return d[b.length]; };

// ---------- Wiederholung: Halbwertszeit pro Eintrag ----------
// h = Tage, bis die Erinnerung auf 50 % fällt. Richtig verlängert, falsch halbiert.
// Mehrmals am selben Tag üben bringt kaum Verlängerung: Abstand zählt, nicht Pauken.
const DAY = 864e5;
export const recall = (m, now = Date.now()) => m ? 2 ** (-(now - m.t) / DAY / m.h) : 0;
export const isDue = (m, now) => m && recall(m, now) < .72;
export const level = m => !m ? 0 : m.h < 1.5 ? 1 : m.h < 4 ? 2 : m.h < 12 ? 3 : m.h < 35 ? 4 : 5;
export const grade = (mem, id, ok, hard, now = Date.now()) => {
  const m = mem[id];
  if (!m) { mem[id] = { h: ok ? .9 : .35, t: now, n: 1, c: +ok, l: +!ok }; return; }
  const gap = (now - m.t) / DAY / m.h;
  if (ok) m.h = Math.min(180, m.h * (1 + Math.min(1, gap / .5) * (hard ? 1.35 : .8) + (gap < .5 ? .04 : 0)));
  else { m.h = Math.max(.3, m.h * .45); m.l = (m.l || 0) + 1; }
  m.t = now; m.n++; m.c += +ok;
};
export const due = (mem, now) => C.items.filter(i => isDue(mem[i.id], now)).sort((a, b) => recall(mem[a.id], now) - recall(mem[b.id], now));
export const known = mem => C.items.filter(i => mem[i.id]);

// ---------- Pfad ----------
// Pro Einheit: Neues in 3er-Häppchen, jede Stufe kommt später noch einmal schwerer zurück.
const PLAN = [["w", 0, 1], ["w", 1, 1], ["w", 0, 2], ["w", 2, 1], ["p"], ["w", 1, 2], ["w", 3, 1], ["w", 2, 2], ["h"], ["s", 0, 1], ["w", 3, 2], ["s", 1, 1], ["s", 0, 2], ["p"], ["s", 2, 1], ["s", 1, 2], ["st"], ["s", 2, 2], ["r"], ["t"]];
export const path = u => PLAN.filter(p => p[0] !== "st" || u.st).map((p, i) => ({ u: u.n, i, k: p[0], g: p[1], lv: p[2] }));
export const group = (u, n) => {
  const a = n.k === "w" ? u.w : u.s, g = n.k === "w" ? 4 : 3, s = Math.floor(a.length / g);
  return a.slice(n.g * s, n.g === g - 1 ? undefined : (n.g + 1) * s);
};
export const NAMES = { w: ["Neue Wörter", "Wörter vertiefen"], s: ["Neue Sätze", "Sätze vertiefen"], p: ["Übung nur für dich"], h: ["Hören und Sprechen"], st: ["Geschichte"], r: ["Große Wiederholung"], t: ["Abschlusstest"] };
export const nodeName = n => NAMES[n.k][(n.lv || 1) - 1];

// ---------- Übungen ----------
const same = (a, b) => a.a.toLowerCase() === b.a.toLowerCase() || a.d === b.d;
const others = (i, n, max) => {
  const p = shuf(C.items.filter(x => x.k === i.k && x.u <= Math.max(max ?? i.u, 1) && !same(x, i))), out = [];
  for (const x of [...p.filter(x => Math.abs(x.u - i.u) < 2), ...p]) if (out.length < n && !out.some(o => same(o, x))) out.push(x);
  return out;
};
const tiles = (i, f) => {
  const w = words(i[f]), have = new Set(w.map(norm)), ex = [];
  for (const o of shuf(others(i, 8))) for (const t of shuf(words(o[f]))) if (ex.length < (w.length < 4 ? 3 : 4) && !have.has(norm(t))) { ex.push(t); have.add(norm(t)); break; }
  const low = (t, k) => f === "d" ? (k ? t : t) : (k === 0 && !/^(Anna|Marlene|Pieter|Ek)$/.test(t) && !/-/.test(t) ? t.toLowerCase() : t);
  return shuf([...w.map(low), ...ex.map(t => f === "a" ? t.replace(/^[A-Z](?=[a-z]*$)/, c => /^(Afrikaans|Engels|Duits|Duitsland|Oostenryk|Anna|Maandag|Dinsdag|Woensdag|Donderdag|Vrydag|Saterdag|Sondag|Kersfees|Suid)/.test(t) ? c : c.toLowerCase()) : t)]);
};
export const mk = (k, i, max) => {
  const e = { k, id: i.id };
  if (k === "pic") { const o = others(i, 40, max).filter(x => x.e && x.e !== i.e); const u = []; for (const x of o) if (u.length < 3 && !u.some(y => y.e === x.e)) u.push(x); if (!i.e || u.length < 3) return mk("af", i, max); e.o = shuf([i, ...u]).map(x => x.id); }
  if (["af", "de", "hear", "cloze"].includes(k) && !e.o) e.o = shuf([i, ...others(i, 3, max)]).map(x => x.id);
  if (k === "tileA") e.o = tiles(i, "a");
  if (k === "tileD" || k === "hearD") e.o = tiles(i, "d");
  if (k === "cloze") {
    const w = words(i.a), c = w.map((t, n) => [t, n]).filter(([t]) => t.length > 2 && !/^(die|en|ek|is)$/i.test(t)), [t, n] = shuf(c.length ? c : [[w.at(-1), w.length - 1]])[0];
    const pool = shuf([...new Set(others(i, 14).flatMap(x => words(x.a)).filter(x => x.length > 2 && norm(x) !== norm(t)).map(x => x.toLowerCase()))]).slice(0, 3);
    e.n = n; e.r = n ? t : t.toLowerCase(); e.o = shuf([e.r, ...pool]);
  }
  if (k === "tf") { e.ok = Math.random() < .5; e.v = e.ok ? i.id : others(i, 1, max)[0].id; }
  return e;
};
const pairs = (list, au) => { const u = []; for (const i of list) if (!u.some(x => same(x, i))) u.push(i); const l = u.slice(0, 5); return { k: "pair", au, l: shuf(l).map(i => i.id), r: shuf(l).map(i => i.id) }; };
// Schwierigkeit passt sich an: Schwaches wird erkannt, Starkes aktiv abgerufen.
export const adapt = (i, m, o) => {
  const l = level(m), sp = o.speak && Math.random() < .22;
  if (sp) return mk("speak", i);
  const K = i.k === "w" ? [["pic", "af", "hear"], ["af", "hear", "de"], ["de", "type", "hear"], ["type", "dict", "de"], ["type", "dict"], ["type", "dict"]]
    : [["tileD", "hear"], ["tileD", "tileA", "cloze"], ["tileA", "cloze", "hearD"], ["tileA", "type", "dict"], ["type", "dict"], ["type", "dict"]];
  return mk(shuf(K[l])[0], i);
};
const olds = (mem, unit, n, skip = []) => {
  const p = C.items.filter(i => mem[i.id] && !skip.includes(i)).sort((a, b) => recall(mem[a.id]) - recall(mem[b.id]));
  const top = shuf(p.slice(0, Math.max(n * 2, 8))); return top.slice(0, n);
};
export const compose = (node, mem, o) => {
  const u = C.units[node.u], q = [], add = (k, i) => q.push(mk(k, i)), sp = i => o.speak ? add("speak", i) : add("hear", i);
  if (node.k === "w" || node.k === "s") {
    const g = group(u, node), old = olds(mem, node.u, node.lv === 1 ? 4 : 5, g), w = node.k === "w";
    if (node.lv === 1 && w) {
      if (!node.g) q.push({ k: "tip", u: node.u });
      g.forEach((i, n) => { q.push({ k: "new", id: i.id }); q.push(mk(i.e ? "pic" : "af", i)); if (n) q.push(mk("hear", g[n - 1])); });
      q.push(pairs([...g, ...old.filter(x => x.k === "w")]));
      if (old[0]) q.push(adapt(old[0], mem[old[0].id], o)); shuf(g).forEach((i, n) => { add("de", i); if (old[n + 1]) q.push(adapt(old[n + 1], mem[old[n + 1].id], o)); });
      sp(g[Math.random() * g.length | 0]); shuf(g).slice(0, 2).forEach(i => add("type", i));
    } else if (w) {
      const a = shuf(g); a.forEach((i, n) => { add(n % 2 ? "de" : "hear", i); if (old[n]) q.push(adapt(old[n], mem[old[n].id], o)); });
      q.push(pairs([...g, ...old.filter(x => x.k === "w")], true)); shuf(g).forEach(i => add("type", i)); sp(a[0]); old.slice(g.length).forEach(i => q.push(adapt(i, mem[i.id], o))); shuf(g).slice(0, 2).forEach(i => add("dict", i));
    } else if (node.lv === 1) {
      g.forEach((i, n) => { add("tileD", i); add(n % 2 ? "hear" : "tileA", i); if (old[n]) q.push(adapt(old[n], mem[old[n].id], o)); });
      shuf(g).forEach(i => add("cloze", i)); sp(g[0]); if (old[3]) q.push(adapt(old[3], mem[old[3].id], o)); shuf(g).slice(0, 2).forEach(i => add("tileA", i));
    } else {
      shuf(g).forEach((i, n) => { add("hearD", i); if (old[n]) q.push(adapt(old[n], mem[old[n].id], o)); });
      shuf(g).forEach(i => add("type", i)); sp(g[1] || g[0]); old.slice(3).forEach(i => q.push(adapt(i, mem[i.id], o))); shuf(g).forEach(i => add("dict", i));
    }
  }
  if (node.k === "p") olds(mem, node.u, 12).forEach(i => q.push(adapt(i, mem[i.id], o)));
  if (node.k === "h") listen(mem, o).forEach(e => q.push(e));
  if (node.k === "r") { const s = [...shuf(u.w).slice(0, 5), ...shuf(u.s).slice(0, 4)], old = olds(mem, node.u, 6, [...u.w, ...u.s]); q.push(pairs(shuf(u.w), true)); shuf([...s, ...old]).forEach(i => q.push(adapt(i, mem[i.id], o))); }
  if (node.k === "t") { shuf(u.w).slice(0, 8).forEach((i, n) => add(["type", "de", "hear", "dict"][n % 4], i)); shuf(u.s).slice(0, 7).forEach((i, n) => add(["type", "tileA", "dict", "hearD"][n % 4], i)); return shuf(q); }
  return q;
};
export const listen = (mem, o) => { const a = olds(mem, 0, 13); return a.map((i, n) => mk(o.speak && n % 2 ? "speak" : i.k === "w" ? (n % 4 ? "hear" : "dict") : (n % 4 ? "hearD" : "dict"), i)); };
export const speakSet = mem => olds(mem, 0, 10).map(i => mk("speak", i));
export const review = (mem, o, n = 15) => { let l = due(mem).slice(0, n); if (l.length < 10) l = [...l, ...olds(mem, 0, 10 - l.length, l)]; return shuf(l).map(i => adapt(i, mem[i.id], o)); };
export const mistakes = mem => known(mem).filter(i => mem[i.id].l && mem[i.id].h < 6).sort((a, b) => mem[b.id].l / mem[b.id].n - mem[a.id].l / mem[a.id].n);

// ---------- Prüfen ----------
const FLOAT = /\b(vandag|nou|asseblief|more|gister|vanaand|ook)\b/g;
export const judge = (e, ans) => { // → {ok, typo}
  const i = C.by[e.id], t = norm(ans);
  if (e.k === "tileD" || e.k === "hearD") return { ok: words(ans).map(norm).sort().join(" ") === words(i.d).map(norm).sort().join(" ") };
  const good = [i.a, ...(i.x || [])].map(norm);
  if (good.includes(t)) return { ok: true, accent: e.k !== "tileA" && ans.trim().replace(/[.!?,]/g, "").toLowerCase().replace(/['`´]/g, "’") !== i.a.replace(/[.!?,]/g, "").toLowerCase() };
  const strip = s => s.replace(FLOAT, "").replace(/\s+/g, " ").trim(), srt = s => s.split(" ").sort().join(" ");
  if (good.some(g => srt(g) === srt(t) && strip(g) === strip(t))) return { ok: true, order: true };
  if (e.k === "tileA") return { ok: false };
  const g = good[0], d = lev(g, t), other = C.items.some(x => x.k === "w" && norm(x.a) === t);
  return { ok: !other && g.length > 4 && d <= (g.length > 14 ? 2 : 1), typo: true };
};
