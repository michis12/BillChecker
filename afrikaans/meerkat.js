/* Stokkie, das Erdmännchen: reines SVG, Gefühle und Outfits als Bausteine */
const D = "#4a2618", F = "#e3a35f", FS = "#cc8747", C = "#fbe3bd", N = "#2a130c";

const eye = (x, k) => ({
  open: `<g class="blink"><ellipse cx="${x}" cy="84" rx="12" ry="13.500" fill="#fff"/><circle cx="${x + (x < 100 ? 2 : -2)}" cy="85" r="8.500" fill="${N}"/><circle cx="${x + (x < 100 ? 5 : 1)}" cy="81" r="3" fill="#fff"/></g>`,
  big: `<ellipse cx="${x}" cy="83" rx="14" ry="16" fill="#fff"/><circle cx="${x}" cy="84" r="6" fill="${N}"/><circle cx="${x + 2}" cy="81" r="2" fill="#fff"/>`,
  up: `<ellipse cx="${x}" cy="84" rx="12" ry="13.500" fill="#fff"/><circle cx="${x + 4}" cy="78" r="8" fill="${N}"/><circle cx="${x + 6}" cy="75" r="3" fill="#fff"/>`,
  sad: `<ellipse cx="${x}" cy="85" rx="12" ry="13" fill="#fff"/><circle cx="${x}" cy="89" r="8.500" fill="${N}"/><circle cx="${x + 3}" cy="85" r="3.500" fill="#fff"/><circle cx="${x - 3}" cy="92" r="2" fill="#fff"/>`,
  smile: `<path d="M${x - 11} 88q11 -16 22 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  shut: `<path d="M${x - 11} 84q11 11 22 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  heart: `<path d="M${x} 97q-16 -11 -13 -21q4 -8 13 1q9 -9 13 -1q3 10 -13 21z" fill="#ff4f7b"/>`,
  star: `<path d="M${x} 70l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1z" fill="#ffd23f"/>`,
}[k]);
const brow = k => ({
  worry: `<path d="M58 66l18 -8M142 66l-18 -8" stroke="${D}" stroke-width="5" stroke-linecap="round"/>`,
  angry: `<path d="M58 58l20 9M142 58l-20 9" stroke="${D}" stroke-width="6" stroke-linecap="round"/>`,
  raise: `<path d="M60 58q9 -8 18 -3M140 53q-9 -8 -18 -3" stroke="${D}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
}[k] || "");
const mouth = k => ({
  smile: `<path d="M88 119q12 11 24 0" stroke="${N}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  laugh: `<path d="M84 116h32q-2 21 -16 21t-16 -21z" fill="${N}"/><path d="M91 131q9 -8 18 0q-4 6 -9 6t-9 -6z" fill="#ff7a8a"/>`,
  sad: `<path d="M89 125q11 -10 22 0" stroke="${N}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  cry: `<path d="M86 131q14 -22 28 0q-14 6 -28 0z" fill="${N}"/><path d="M92 130q8 -5 16 0q-8 3 -16 0z" fill="#ff7a8a"/>`,
  o: `<ellipse cx="100" cy="124" rx="7" ry="9" fill="${N}"/>`,
  wavy: `<path d="M84 123q5 -7 10 0t10 0t11 0" stroke="${N}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  flat: `<path d="M91 121h18" stroke="${N}" stroke-width="4" stroke-linecap="round"/>`,
}[k]);
const arm = (d, x, y) => `<path d="${d}" stroke="${FS}" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="8" fill="${D}"/>`;
const arms = k => ({
  rest: arm("M71 165q-6 22 15 29", 88, 195) + arm("M129 165q6 22 -15 29", 112, 195),
  up: arm("M71 165q-26 -8 -33 -39", 37, 122) + arm("M129 165q26 -8 33 -39", 163, 122),
  wave: arm("M71 165q-6 22 15 29", 88, 195) + `<g class="wave">${arm("M129 165q26 -8 35 -36", 165, 125)}</g>`,
  face: arm("M71 167q-10 -14 -2 -36", 70, 128) + arm("M129 167q10 -14 2 -36", 130, 128),
  hip: arm("M71 163q-26 14 -3 34", 72, 198) + arm("M129 163q26 14 3 34", 128, 198),
  think: arm("M71 165q-6 22 15 29", 88, 195) + arm("M129 167q10 -14 -9 -30", 118, 135),
  down: arm("M71 165q-13 22 -8 43", 63, 210) + arm("M129 165q13 22 8 43", 137, 210),
}[k]);
const tear = (x, d) => `<path class="tear" style="animation-delay:${d}s" d="M${x} 98q-8 12 0 16q8 -4 0 -16z" fill="#4fc3f7"/>`;
const extra = {
  tears: tear(66, 0) + tear(134, .5),
  sweat: `<path d="M152 50q-9 14 0 18q9 -4 0 -18z" fill="#4fc3f7"/><path d="M42 58q-7 11 0 14q7 -3 0 -14z" fill="#4fc3f7"/>`,
  zzz: `<g class="zzz" fill="none" stroke="#8fb8ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M146 44h13l-13 15h13"/><path d="M168 20h10l-10 12h10"/></g>`,
  hearts: `<g class="float" fill="#ff4f7b"><path d="M32 60q-14 -10 -11 -18q4 -7 11 1q7 -8 11 -1q3 8 -11 18z"/><path d="M170 44q-11 -8 -9 -14q3 -6 9 1q6 -7 9 -1q2 6 -9 14z"/></g>`,
  spark: `<g class="float" fill="#ffd23f"><path d="M26 66l4 -13 4 13 13 4 -13 4 -4 13 -4 -13 -13 -4z"/><path d="M168 40l3 -10 3 10 10 3 -10 3 -3 10 -3 -10 -10 -3z"/></g>`,
  steam: `<g class="float" stroke="#ff7043" stroke-width="5" fill="none" stroke-linecap="round"><path d="M42 40q-8 -8 0 -16M158 40q8 -8 0 -16"/></g>`,
  quest: `<path d="M158 34q0 -12 11 -12t11 11q0 7 -8 10q-3 2 -3 7M169 60v1" stroke="#ff8a3d" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  ice: `<path d="M34 28q66 -28 132 0l10 190q-76 22 -152 0z" fill="#a9e4ff" opacity=".52"/><path d="M50 42l-4 60M66 36l-2 28M150 48l5 90" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/><path d="M44 214l5 18 7 -16 7 22 9 -20M130 218l7 18 6 -20 7 14 4 -18" fill="#c9efff" stroke="#c9efff" stroke-width="3"/>`,
};
export const FEEL = {
  happy: ["open", "", "smile", "rest", ""], wave: ["open", "raise", "laugh", "wave", ""],
  cheer: ["smile", "raise", "laugh", "up", "spark"], proud: ["shut", "raise", "smile", "hip", "spark"],
  love: ["heart", "", "laugh", "face", "hearts"], star: ["star", "raise", "laugh", "up", "spark"],
  think: ["up", "raise", "flat", "think", "quest"], worried: ["sad", "worry", "wavy", "face", ""],
  panic: ["big", "worry", "o", "face", "sweat"], sad: ["sad", "worry", "sad", "down", ""],
  cry: ["sad", "worry", "cry", "down", "tears"], angry: ["open", "angry", "wavy", "hip", "steam"],
  sleep: ["shut", "", "flat", "rest", "zzz"], frozen: ["big", "worry", "wavy", "rest", "ice"],
};
export const WEAR = {
  hut: { n: "Safarihut", p: 150, s: `<path d="M36 54q64 -26 128 0q-10 12 -64 12t-64 -12z" fill="#b98a4a"/><path d="M62 48q2 -40 38 -40t38 40q-38 -14 -76 0z" fill="#d5a55e"/><path d="M61 49q39 -15 78 0l-1 -11q-38 -13 -76 0z" fill="#6b3f1f"/>` },
  brille: { n: "Sonnenbrille", p: 200, s: `<path d="M50 74h100v6q-2 24 -24 24q-18 0 -22 -20h-8q-4 20 -22 20q-22 0 -24 -24z" fill="#1d1a2b"/><path d="M58 80l12 14M110 80l12 14" stroke="#6f6b9c" stroke-width="5" stroke-linecap="round"/>` },
  schal: { n: "Bokke-Schal", p: 250, s: `<path d="M64 140q36 20 72 0l3 14q-39 21 -78 0z" fill="#0b7a4b"/><path d="M112 154l20 -5 8 46 -20 4z" fill="#0b7a4b"/><path d="M116 172l20 -4 2 9 -20 4z" fill="#ffc53d"/><path d="M80 148l3 13M98 151v13" stroke="#ffc53d" stroke-width="6"/>` },
  blume: { n: "Protea-Blüte", p: 300, s: `<g transform="translate(140 38) rotate(18)"><path d="M0 14q-26 -8 -22 -28q12 2 14 10q0 -14 8 -20q8 6 8 20q2 -8 14 -10q4 20 -22 28z" fill="#ff7aa0"/><path d="M0 12q-10 -8 0 -24q10 16 0 24z" fill="#ffe0e8"/></g>` },
  kopf: { n: "Kopfhörer", p: 400, s: `<path d="M34 84q0 -66 66 -66t66 66" stroke="#5b3df5" stroke-width="10" fill="none"/><rect x="22" y="70" width="20" height="36" rx="10" fill="#7d64ff"/><rect x="158" y="70" width="20" height="36" rx="10" fill="#7d64ff"/>` },
  krone: { n: "Löwenkrone", p: 800, s: `<path d="M62 46l-6 -38 22 18 22 -26 22 26 22 -18 -6 38q-38 -12 -76 0z" fill="#ffc53d"/><path d="M62 46q38 -12 76 0l1 -9q-39 -12 -78 0z" fill="#e59a12"/><circle cx="100" cy="24" r="5" fill="#ff4f7b"/>` },
};
export const meerkat = (feel = "happy", wear = "", cls = "") => {
  const [e, b, m, a, x] = FEEL[feel] || FEEL.happy, glass = wear === "brille", w = WEAR[wear]?.s || "";
  return `<svg class="meer m-${feel} ${cls}" viewBox="0 0 200 244" role="img" aria-label="Stokkie, das Erdmännchen">
<ellipse cx="100" cy="234" rx="50" ry="7" fill="#000" opacity=".13"/>
<path class="tail" d="M132 220q44 6 44 -44" stroke="${FS}" stroke-width="12" fill="none" stroke-linecap="round"/><path class="tail" d="M176 184v-9" stroke="${D}" stroke-width="12" stroke-linecap="round"/>
<g class="breath"><path d="M62 232Q50 168 72 134h56q22 34 10 98z" fill="${F}"/><path d="M128 134q22 34 10 98h-18q10 -50 -4 -98z" fill="${FS}" opacity=".55"/><path d="M79 230q-9 -48 6 -82h30q15 34 6 82z" fill="${C}"/>
<ellipse cx="78" cy="231" rx="19" ry="8" fill="${D}"/><ellipse cx="122" cy="231" rx="19" ry="8" fill="${D}"/>
<g class="head"><circle cx="43" cy="66" r="14" fill="${D}"/><circle cx="157" cy="66" r="14" fill="${D}"/>
<path d="M36 86Q36 26 100 26t64 60q0 32 -24 46q-18 11 -40 11t-40 -11Q36 118 36 86z" fill="${F}"/><path d="M70 34q30 -13 60 0q-8 20 -30 20t-30 -20z" fill="${FS}" opacity=".45"/>
<ellipse cx="68" cy="85" rx="21" ry="23" transform="rotate(14 68 85)" fill="${D}"/><ellipse cx="132" cy="85" rx="21" ry="23" transform="rotate(-14 132 85)" fill="${D}"/>
${glass && !["shut", "smile"].includes(e) ? "" : eye(69, e) + eye(131, e)}${brow(b)}
<path d="M72 118q0 -22 28 -22t28 22q-2 24 -28 24t-28 -24z" fill="${C}"/>
<path d="M89 102q11 -7 22 0q-2 11 -11 11t-11 -11z" fill="${N}"/><path d="M93 103q5 -3 9 -1" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".6"/>${mouth(m)}
${["cheer", "love", "proud", "star", "wave"].includes(feel) ? `<ellipse cx="50" cy="112" rx="9" ry="6" fill="#ff8a7a" opacity=".6"/><ellipse cx="150" cy="112" rx="9" ry="6" fill="#ff8a7a" opacity=".6"/>` : ""}${wear === "schal" ? "" : w}</g>
${wear === "schal" ? w : ""}${arms(a)}</g>${extra[x] || ""}</svg>`;
};
