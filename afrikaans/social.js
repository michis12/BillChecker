/* Freunde ohne eigene Datenbank.
   1) Link/QR/Code: enthält den öffentlichen Schlüssel und einen Schnappschuss (geht immer).
   2) Automatisch (freiwillig): Punktestand als signierte Nachricht auf offenen Nostr-Relays.
      Kein Konto, kein eigener Server, kostenlos. Öffentlich lesbar: nur Spitzname und Lernstand. */
import { schnorr, sha256, qrcode } from "./vendor/lib.js";
export const RELAYS = ["wss://relay.damus.io", "wss://nos.lol", "wss://relay.primal.net", "wss://nostr.mom"];
const KIND = 30078, TAG = "stokkie-afrikaans";
const hex = b => [...b].map(x => x.toString(16).padStart(2, "0")).join(""), bin = h => Uint8Array.from(h.match(/../g) || [], x => parseInt(x, 16)), utf = s => new TextEncoder().encode(s);
export const b64 = o => btoa(String.fromCharCode(...utf(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const unb64 = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))));
export const newKey = () => hex(crypto.getRandomValues(new Uint8Array(32)));
export const pub = sk => hex(schnorr.getPublicKey(bin(sk)));
export const sign = (sk, content, tags) => {
  const e = { pubkey: pub(sk), created_at: Math.floor(Date.now() / 1000), kind: KIND, tags: [["d", TAG], ["t", TAG], ...tags], content };
  e.id = hex(sha256(utf(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])))); e.sig = hex(schnorr.sign(bin(e.id), bin(sk))); return e;
};
export const valid = e => { try { return e.kind === KIND && e.tags.some(t => t[0] === "d" && t[1] === TAG) && e.id === hex(sha256(utf(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])))) && schnorr.verify(bin(e.sig), bin(e.id), bin(e.pubkey)); } catch { return false; } };
const int = (v, m) => Math.max(0, Math.min(m, Math.floor(+v) || 0));
export const clean = o => ({ n: String(o?.n || "Freund").replace(/[\u0000-\u001f<>]/g, "").slice(0, 20) || "Freund", x: int(o?.x, 9e6), w: int(o?.w, 2e5), wk: /^\d{4}-\d\d-\d\d$/.test(o?.wk) ? o.wk : "", s: int(o?.s, 9999), u: int(o?.u, 99), o: /^[a-z]{0,8}$/.test(o?.o) ? o.o : "", t: int(o?.t, 4e9), c: o?.c && typeof o.c === "object" ? Object.fromEntries(Object.entries(o.c).slice(0, 30).filter(([k, v]) => /^[0-9a-f]{12}$/.test(k) && /^\d{4}-\d\d-\d\d$/.test(v))) : {} });
export const isPub = p => /^[0-9a-f]{64}$/.test(p);
const talk = (url, ms, start, on) => new Promise(r => { let ws, end = false; const fin = v => { if (end) return; end = true; try { ws.close(); } catch { } r(v); }; const t = setTimeout(() => fin(false), ms); try { ws = new WebSocket(url); } catch { return fin(false); } ws.onopen = () => ws.send(JSON.stringify(start)); ws.onerror = ws.onclose = () => { clearTimeout(t); fin(false); }; ws.onmessage = m => { try { const v = on(JSON.parse(m.data)); if (v !== undefined) { clearTimeout(t); fin(v); } } catch { } }; });
export const publish = async (sk, data, friends, relays = RELAYS) => { const e = sign(sk, JSON.stringify(data), friends.slice(0, 50).map(p => ["p", p])); const r = await Promise.all(relays.map(u => talk(u, 7000, ["EVENT", e], m => m[0] === "OK" && m[1] === e.id ? !!m[2] : undefined))); return r.filter(Boolean).length; };
export const fetchAll = async (me, friends, relays = RELAYS) => { // Freunde + alle, die mich hinzugefügt haben
  const got = {}, base = { kinds: [KIND], "#d": [TAG] }; const f = [{ ...base, "#p": [me], limit: 40 }]; if (friends.length) f.push({ ...base, authors: friends });
  const r = await Promise.all(relays.map(u => talk(u, 7000, ["REQ", "s", ...f], m => { if (m[0] === "EVENT" && m[2]) { const e = m[2]; if ((!got[e.pubkey] || got[e.pubkey].created_at < e.created_at) && e.created_at < Date.now() / 1000 + 600 && valid(e)) got[e.pubkey] = e; } return m[0] === "EOSE" ? true : m[0] === "CLOSED" ? false : undefined; })));
  return { ok: r.filter(Boolean).length, list: Object.values(got).map(e => { try { return { p: e.pubkey, at: e.created_at, me: e.tags.some(t => t[0] === "p" && t[1] === me), d: clean(JSON.parse(e.content)) }; } catch { } }).filter(Boolean) };
};
export const qr = t => { const q = qrcode(0, "M"); q.addData(t); q.make(); const n = q.getModuleCount(); let d = ""; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg viewBox="-3 -3 ${n + 6} ${n + 6}" class="qr" role="img" aria-label="QR-Code"><rect x="-3" y="-3" width="${n + 6}" height="${n + 6}" fill="#fff"/><path d="${d}" fill="#35102a"/></svg>`; };
