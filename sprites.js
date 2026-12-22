// Living paintings. Each strip of art has one small thing going on, and it belongs to the picture:
// part of the painting itself moves, or a small figure painted in that picture's own colors goes about its day.
const INKS = { K: "#0b0b1c", W: "#fffdf2", R: "#e03a2e", N: "#7a4a26", T: "#e6b98a", L: "#c9ccd8" };
const PIX = {
  screamA: ["..TTTT..", ".TTTTTT.", ".TKTTKT.", "TTTTTTTT", "TTTKKTTT", "T.TKKT.T", ".T.TT.T.", "..KKKK..", ".KKKKKK."],
  screamB: ["..TTTT..", ".TTTTTT.", ".TKTTKT.", "TTTTTTTT", "TTKKKKTT", "T.KKKK.T", ".TTKKTT.", "..KKKK..", ".KKKKKK."],
  brush: ["........NN", ".......NN.", "......NN..", ".....LL...", "....LL....", "...RR.....", "..RRR.....", ".RRR......"],
  eyesA: ["WWW.WWW", "WKW.WKW", "WWW.WWW"],
  eyesB: [".......", "KKK.KKK", "......."],
  // figures for the paintings (see SCENES for the colors)
  manA: ["..aa..", ".aaaa.", "..bb..", ".aaaa.", ".aaaa.", ".aaaa.", ".aaaa.", ".aaaa.", "..aa..", ".a..a."], manB: ["..aa..", ".aaaa.", "..bb..", ".aaaa.", ".aaaa.", ".aaaa.", ".aaaa.", ".aaaa.", "..aa..", "..aa.."],
  howlA: ["..bbb..", ".bbbbb.", ".babab.", ".bbbbb.", "bbbabbb", "b.bbb.b", ".aaaaa.", "..aaa..", "..aaa..", ".aaaa.."], howlB: ["..bbb..", ".bbbbb.", ".babab.", ".bbabb.", "bbaaabb", "b.bab.b", ".aaaaa.", "..aaa..", "..aaa..", "..aaaa."],
  cat: ["a...a.......", "aaaaa.......", "abaab.......", "aaaaa.......", ".aaaaaaaa...", ".aaaaaaaaa..", ".aaaaaaaaa..", ".aa.aa.aaa.."],
  frog: [".aa...aa.", "abaaaaaba", "aaaaaaaaa", "accccccca", "aaccccaaa", "aa.....aa"], leap: ["..aa..aa...", ".abaaaaba..", ".aaaaaaaaa.", "..cccccaaaa", ".a...a...aa", "a...a.....a"],
  snailA: ["...bbb...", "a.bbcbb..", "a.bcbcb..", "aaabbbaa.", ".aaaaaaaa"], snailB: ["...bbb...", "a.bbcbb..", ".abcbcb..", "aaabbbaaa", "..aaaaaaa"],
  bugA: ["aa...aa", "aca.aca", ".aabaa.", "..cbc..", ".aabaa.", ".a...a."], bugB: ["..a.a..", "..aca..", "..aba..", "..cbc..", "..aba..", "..a.a.."],
  gullA: ["aa.....aa", "..aa.aa..", "....a...."], gullB: ["....a....", "..aaaaa..", "aa.....aa"],
  fireA: ["...a....", "...aa...", ".a.aaa..", ".aabbaa.", "aabbbba.", "abbccbaa", "abcccbba", ".bcccbb."], fireB: ["....a...", "..aa....", "..aaa.a.", ".aabbaa.", ".abbbbaa", "aabccbba", "abbcccba", ".bbcccb."],
};
function stamp(x, rows, px, py, edge = false, flip = false, ink = INKS) {
  px = Math.round(px); py = Math.round(py); const w = Math.max(...rows.map(r => r.length));
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < w; i++) { const c = rows[j][flip ? w - 1 - i : i]; if (c && c !== ".") { x.fillStyle = ink[c]; x.fillRect(px + i, py + j, 1, 1); } }
}
const dot = (x, c, a, b, w = 1, h = 1) => { x.fillStyle = INKS[c] || c; x.fillRect(Math.round(a), Math.round(b), w, h); };
// the little icons on buttons
const ACTS = {
  brush(x, t, w, h) { const a = (t * 1.2 | 0) % 4; dot(x, "R", 2, h - 3, 3 + a * 2, 2); stamp(x, PIX.brush, 2 + a * 2, h - 11, false); },
  eyes(x, t, w, h) { stamp(x, t % 2.8 < .18 ? PIX.eyesB : PIX.eyesA, 4, h / 2 - 1, false); const l = Math.sin(t * .9) > 0 ? 1 : -1; if (t % 2.8 >= .18) for (const o of [4, 8]) { dot(x, "W", o + 1, h / 2, 1, 1); dot(x, "K", o + 1 + l, h / 2, 1, 1); } },
  mouth(x, t, w, h) { stamp(x, t % 3 < 1.2 ? PIX.screamB : PIX.screamA, 4, h - 10, false); },
  arrow(x, t, w, h) { const o = (t * 2 | 0) % 3; for (let i = 0; i < 4; i++) { dot(x, "W", 5 + o + i, h / 2 - 4 + i, 3, 1); dot(x, "W", 5 + o + i, h / 2 + 3 - i, 3, 1); } },
};

// ---- tools for moving the paint itself. x is the strip, p is { img, d (its pixels) }, positions are strip pixels (300 by 48)
const lum = (p, i) => p.d[i * 4] * .3 + p.d[i * 4 + 1] * .55 + p.d[i * 4 + 2] * .15;
// a patch of the picture rises and falls, fading out at its sides so there is no seam
function swell(x, p, x0, x1, y0, y1, amp, t, lean = .05) { x.save(); x.beginPath(); x.rect(x0, y0, x1 - x0, y1 - y0); x.clip(); for (let i = x0; i < x1; i++) { const d = Math.round(amp * Math.sin(Math.PI * (i - x0) / (x1 - x0)) * Math.sin(t - i * lean)); if (d) x.drawImage(p.img, i, y0, 1, y1 - y0, i, y0 + d, 1, y1 - y0); } x.restore(); }
// a star breathes: rings of its own paint get brighter, moving outward
function glow(x, p, cx, cy, r, t, col = "255,236,150") { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j), X = cx + i, Y = cy + j; if (d > r || X < 0 || Y < 0 || X > 299 || Y > 47) continue; const k = (1 - d / r) * (.55 + .45 * Math.sin(t - d * .55)) * (lum(p, Y * 300 + X) > 110 ? .8 : .3); x.fillStyle = `rgba(${col},${k.toFixed(2)})`; x.fillRect(X, Y, 1, 1); } }
function lamp(x, cx, cy, k) { x.fillStyle = `rgba(255,190,60,${(k * .22).toFixed(2)})`; x.fillRect(cx - 2, cy - 1, 7, 5); x.fillRect(cx - 1, cy - 2, 5, 7); x.fillStyle = `rgba(255,214,90,${k.toFixed(2)})`; x.fillRect(cx, cy, 3, 3); }
const WINDOWS = [[144, 31], [203, 31], [219, 24], [182, 35], [236, 34], [160, 36]], ease = q => q < 0 ? 0 : q > 1 ? 1 : q * q * (3 - 2 * q);
// height of the hill against the orange sky in The Scream
const ridge = (p, i) => { i = Math.round(i); if (!p.ridge) { const y = Array.from({ length: 300 }, (_, X) => { for (let j = 4; j < 48; j++) { const o = (j * 300 + X) * 4; if (p.d[o] < 150 || p.d[o] - p.d[o + 2] < 60) return j; } return 47; }); p.ridge = y.map((_, k) => Math.round(y.slice(Math.max(0, k - 5), k + 6).reduce((a, b) => a + b) / y.slice(Math.max(0, k - 5), k + 6).length)); } return p.ridge[i]; };
const along = (pts, i) => { for (let k = 1; k < pts.length; k++) if (i <= pts[k][0]) { const [a, b] = pts[k - 1], [c, d] = pts[k]; return b + (d - b) * (i - a) / (c - a); } return pts[pts.length - 1][1]; };

// back(x, t, p) moves the painting's own paint. act(x, t, p) paints a small figure, which then gets the picture's colors, grain and a soft shadow.
const SCENES = {
  boat: { back(x, t, p) { swell(x, p, 208, 282, 4, 48, 2.6, t * .9); for (let i = 0; i < 8; i++) { const q = (t * .07 + i * .137) % 1; x.fillStyle = `rgba(251,244,220,${(1 - q).toFixed(2)})`; x.fillRect(Math.round(128 + i * 3.4 + q * 12 + Math.sin(t * .6 + i) * 2), Math.round(8 + (i * 5) % 11 + q * 24), 1, 1); } } },
  walkers: { act(x, t, p) { const s = t * 2.2 % 116, d = s < 58, o = 118 + (d ? s : 116 - s), f = (t * 1.8 | 0) % 2; for (const k of [0, 9]) stamp(x, f ^ (k > 0) ? PIX.manA : PIX.manB, o + k, ridge(p, o + k + 3) - 9, 0, 0, { a: "#07100f", b: "#c98a5a" }); } },
  scream: { act(x, t, p) { const f = t % 2.4 < 1.5; stamp(x, f ? PIX.howlB : PIX.howlA, 186, ridge(p, 189) - 8, 0, 0, { a: "#07100f", b: "#e6b98a" }); if (f) for (let i = 0; i < 2; i++) { const r = 8 + i * 5 + (t * 4 % 5); for (let a = -.9; a < .95; a += .13) dot(x, "#f7a04a", 189.5 + Math.cos(a) * r, ridge(p, 189) - 4 + Math.sin(a) * r * .8 - r * .35); } } },
  storm: { back(x, t, p) { swell(x, p, 188, 274, 0, 48, 3, t * 1.2, .035); x.fillStyle = "rgba(235,240,215,.38)"; for (let i = 0; i < 14; i++) { const q = (t * .5 + i * .29) % 1, X = 292 - (i * 23) % 105 - q * 9, Y = q * 50 - 4; x.fillRect(Math.round(X), Math.round(Y), 1, 2); x.fillRect(Math.round(X) - 1, Math.round(Y) + 2, 1, 2); } if (t % 3 < .3) { x.fillStyle = "rgba(255,246,196,.85)"; [[276, 0], [275, 3], [273, 6], [276, 8], [274, 11], [272, 14], [274, 16], [272, 19]].forEach(([a, b]) => x.fillRect(a, b, 1, 3)); } } },
  star: { back(x, t, p) { glow(x, p, 211, 8, 13, t * 1.1); glow(x, p, 98, 30, 9, t * 1.1 + 2); glow(x, p, 267, 3, 24, t * .8 + 4); } },
  windows: { back(x, t) { WINDOWS.forEach(([a, b], i) => lamp(x, a, b, .35 + .6 * ease(1.1 + 1.6 * Math.sin(t * .35 + i * 2.1)))); for (let i = 0; i < 5; i++) { const q = (t * .06 + i / 5) % 1; x.fillStyle = `rgba(170,200,220,${((1 - q) * .5).toFixed(2)})`; x.fillRect(Math.round(188 + q * 14 + Math.sin(t * .5 + i * 2) * 1.5), Math.round(26 - q * 22), q > .4 ? 3 : 2, q > .4 ? 2 : 1); } } },
  lightsout: { back(x, t) { WINDOWS.forEach(([a, b], i) => lamp(x, a, b, 1 - ease((t - .3 - i * .32) * 4))); } },
  painter: { back(x, t, p) { const cx = 254, cy = 11; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) if (i * i + j * j < 40) { const a = Math.round(t * .5 / .26) * .26, u = Math.round(cx + i * Math.cos(a) - j * Math.sin(a)), v = Math.round(cy + i * Math.sin(a) + j * Math.cos(a)); x.drawImage(p.img, u, v, 1, 1, cx + i, cy + j, 1, 1); } },
    act(x, t) { const c = t % 9, n = Math.floor(ease(c / 5) * 26), col = ["#c8341c", "#6670b8", "#e8c232"][Math.floor(t / 9) % 3], at = k => [203 + k, 16 - Math.sin(k / 26 * Math.PI) * 8 + k * .15]; if (c < 8) for (let k = 0; k <= n; k++) { const [a, b] = at(k); dot(x, col, a, b, 1, k > 3 && k < 23 ? 3 : 2); } if (c < 6) { const [a, b] = at(n); for (let i = 0; i < 9; i++) dot(x, i < 2 ? col : i < 4 ? "#1b1420" : "#7a3c1c", a + i * .7, b - i, 2, 1); } } },
  flame: { act(x, t) { stamp(x, (t * 4 | 0) % 2 ? PIX.fireA : PIX.fireB, 187, 31, 0, 0, { a: "#c8341c", b: "#ee7a22", c: "#f0d040" }); for (let i = 0; i < 2; i++) { const q = (t * .5 + i * .5) % 1; dot(x, "#ee7a22", 190 + i * 3 + Math.sin(t * 2 + i) * 2, 30 - q * 16); } } },
  cat: { act(x, t) { const k = Math.round(Math.sin(t * 1.3) * 1.6), px = 252, py = 29, ink = { a: "#0a0a10", b: t % 5 < .2 ? "#0a0a10" : "#f0c030" }; stamp(x, PIX.cat, px, py, 0, 0, ink); for (const [i, j] of [[10, 4], [11, 3], [11 + (k > 0) - (k < 0), 2], [11 + k, 1], [11 + k, 0]]) dot(x, ink.a, px + i, py + j); } },
  slowcoach: { act(x, t) { stamp(x, (t * 1.2 | 0) % 2 ? PIX.snailA : PIX.snailB, 272 - t * 1.6 % 34, 32, 0, 0, { a: "#15151c", b: "#0a0a10", c: "#eab820" }); } },
  frog: { back(x, t) { const c = t % 5, side = Math.floor(t / 5) % 2, [a, b] = side ? [257, 44] : [213, 38], q = (c - .9) / 1.6; if (q > 0 && q < 1) { x.fillStyle = `rgba(240,235,255,${((1 - q) * .6).toFixed(2)})`; for (let k = 0; k < 26; k++) x.fillRect(Math.round(a + Math.cos(k / 26 * 6.283) * (5 + q * 9)), Math.round(b + Math.sin(k / 26 * 6.283) * (1.5 + q * 3)), 1, 1); } },
    act(x, t) { const c = t % 5, side = Math.floor(t / 5) % 2, q = ease(c / .9), [a, b] = side ? [213, 257] : [257, 213], [d, e] = side ? [33, 39] : [39, 33], up = c < .9, ink = { a: "#4c8a3c", b: "#f4f0ff", c: "#23502c" }; stamp(x, up ? PIX.leap : PIX.frog, a + (b - a) * q - 4, d + (e - d) * q - (up ? Math.sin(q * Math.PI) * 15 : 0) - (!up && t % 2.4 < .5 ? 0 : 0), 0, !side, ink); } },
  snail: { act(x, t) { const q = t * 1.3 % 44, X = 228 - q; stamp(x, (t * 1.2 | 0) % 2 ? PIX.snailA : PIX.snailB, X - 4, along([[182, 47], [205, 29], [230, 46]], X) - 5, 0, 0, { a: "#b09a3a", b: "#9c2c10", c: "#e8e0c8" }); } },
  // Overruled: Leger's red wedge comes down like a stamp
  stomp: { back(x, t, p) { const c = t % 2.4, d = Math.round(c < .25 ? c * 32 : c < 1.1 ? 8 : 8 * (1 - ease((c - 1.1) / .8))), red = (X, Y) => { const o = (Math.max(0, Y) * 300 + X) * 4; return p.d[o] > 95 && p.d[o] - p.d[o + 1] > 55; }; if (d) for (let X = 206; X < 228; X++) for (let Y = 0; Y < 32; Y++) if (red(X, Y - d)) x.drawImage(p.img, X, Math.max(0, Y - d), 1, 1, X, Y, 1, 1); if (c > .25 && c < .5) { x.fillStyle = "#0c0c0c"; [[211, 33], [214, 35], [224, 35], [227, 33]].forEach(([a, b]) => x.fillRect(a, b, 2, 1)); } } },
  butterfly: { act(x, t) { const c = t % 9, f = c < 4 ? 1 : c > 7 ? 1 : 0, k = c < 4 ? 1 - ease(c / 4) : ease((c - 7) / 2); stamp(x, (t * (f ? 5 : 1) | 0) % 2 ? PIX.bugA : PIX.bugB, 236 + k * 22 + Math.sin(t * 1.4) * k * 5, 22 - k * 10 + Math.sin(t * 2.3) * k * 5, 0, 0, { a: "#c8501c", b: "#1c1030", c: "#e0a02c" }); } },
  sunrise: { back(x, t, p) { const cy = 38 - ease(t / 1.8) * 24; for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) { const d = Math.hypot(i, j), X = 197 + i, Y = Math.round(cy) + j; if (d > 11.5 || Y < 0 || Y > 40) continue; const o = (Y * 300 + X) * 4, r = p.d[o], b = p.d[o + 2]; if (r > 222 || b > r - 8) continue; x.fillStyle = d < 7.5 ? (i + j < -5 ? "#ffe88a" : "#f2b632") : `rgba(246,190,70,${d < 9.5 ? .5 : .25})`; x.fillRect(X, Y, 1, 1); } } },
  gull: { act(x, t) { for (const k of [0, 1.1, 2.3]) { const a = t * .45 + k * .5; stamp(x, ((t + k) * 1.6 | 0) % 3 ? PIX.gullA : PIX.gullB, 192 + Math.cos(a) * 34, 10 + Math.sin(a * 2) * 5 + k * 2, 0, 0, { a: "#1c3a5c" }); } } },
};
const HOME = { wave: "boat", fuji: "none", scream: "walkers", wreck: "storm", starry: "star", village: "windows", kandinsky: "painter", mondrian: "cat", lilies: "frog", leger: "snail", matisse: "butterfly" };
SCENES.none = { back(x, t, p) { swell(x, p, 168, 290, 10, 48, 2, t * .8, .06); } };
const BIG = { wave: "The Great Wave, Hokusai, 1831", fuji: "Mount Fuji, Hokusai, 1831", scream: "The Scream, Munch, 1893", wreck: "Shipwreck, Turner, about 1810", starry: "The Starry Night, Van Gogh, 1889", village: "The Starry Night, Van Gogh, 1889", kandinsky: "Composition VII, Kandinsky, 1913", lilies: "Water Lilies, Monet, about 1916", mondrian: "Composition, Mondrian, 1913", leger: "Contrast of Forms, Léger, 1913", matisse: "Woman with a Hat, Matisse, 1905" };
const stripImg = {}, stages = new Map();
async function loadStrips() {
  await Promise.all(Object.entries(STRIPS).map(async ([k, src]) => { const img = new Image(); img.src = src; await img.decode(); const c = document.createElement("canvas"); c.width = 300; c.height = 48; const x = c.getContext("2d"); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, 300, 48).data, pal = new Map(); for (let i = 0; i < d.length; i += 4) pal.set(d[i] << 16 | d[i + 1] << 8 | d[i + 2], [d[i], d[i + 1], d[i + 2]]); stripImg[k] = { img, d, pal: [...pal.values()], near: new Map() }; }));
}
const watcher = new IntersectionObserver(es => es.forEach(e => { const s = stages.get(e.target); if (s) s.on = e.isIntersecting; }));
// fill every <div class="art" data-art data-act> and <canvas class="spr" data-act> with its picture and performer
function hang(root = document) {
  root.querySelectorAll(".art:not([data-hung])").forEach(d => { d.dataset.hung = 1; const c = document.createElement("canvas"); c.width = 300; c.height = 48; c.setAttribute("aria-hidden", "true"); d.prepend(c); if (d.dataset.label !== "off") d.insertAdjacentHTML("beforeend", `<small>${BIG[d.dataset.art]}</small>`); stages.set(c, { act: d.dataset.act || HOME[d.dataset.art], art: d.dataset.art, on: true, o: d.closest("#banner") ? 0 : Math.random() * 4 }); watcher.observe(c); });
  root.querySelectorAll("canvas.spr:not([data-hung])").forEach(c => { c.dataset.hung = 1; c.width = 18; c.height = 16; stages.set(c, { act: c.dataset.act, on: true, o: Math.random() * 3 }); watcher.observe(c); });
}
const layer = Object.assign(document.createElement("canvas"), { width: 300, height: 48 }).getContext("2d", { willReadFrequently: true });
// repaint a figure with the picture's own colors and grain, and let it cast a soft shadow on the paint around it
function blend(x, p) {
  const im = layer.getImageData(0, 0, 300, 48), d = im.data, on = i => d[i * 4 + 3] === 255; x.fillStyle = "rgba(8,8,24,.34)";
  for (let i = 0; i < 14400; i++) if (!on(i)) { const c = i % 300; if (c && on(i - 1) || c < 299 && on(i + 1) || i > 299 && on(i - 300) || i < 14100 && on(i + 300)) x.fillRect(c, i / 300 | 0, 1, 1); }
  for (let i = 0; i < 14400; i++) if (on(i)) { const o = i * 4, key = d[o] << 16 | d[o + 1] << 8 | d[o + 2]; let q = p.near.get(key);
    if (!q) { let best = 1e9; for (const c of p.pal) { const e = (c[0] - d[o]) ** 2 * .3 + (c[1] - d[o + 1]) ** 2 * .5 + (c[2] - d[o + 2]) ** 2 * .2; if (e < best) { best = e; q = c; } } q = q.map((v, k) => v * .6 + d[o + k] * .4); p.near.set(key, q); }
    const g = .88 + ((i * 7919 ^ i >> 3) % 23) / 23 * .24; x.fillStyle = `rgb(${q[0] * g | 0},${q[1] * g | 0},${q[2] * g | 0})`; x.fillRect(i % 300, i / 300 | 0, 1, 1); }
}
function perform(t, still) {
  for (const [c, s] of stages) {
    if (!c.isConnected) { stages.delete(c); watcher.unobserve(c); continue; } if (!s.on || !c.offsetParent && c.closest("#banner") === null || still && s.done) continue; s.done = true;
    s.t0 ??= t; const T = still ? 3 : t - s.t0 + s.o, x = c.getContext("2d");
    if (!s.art) { x.clearRect(0, 0, c.width, c.height); ACTS[s.act]?.(x, T, c.width, c.height); continue; }
    const p = stripImg[s.art], sc = SCENES[s.act]; if (!p) { s.done = false; s.t0 = null; continue; } x.drawImage(p.img, 0, 0); if (sc.back) { x.save(); sc.back(x, T, p); x.restore(); }
    if (sc.act) { layer.clearRect(0, 0, 300, 48); sc.act(layer, T, p); blend(x, p); }
  }
}
