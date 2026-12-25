const EPOCH = Date.UTC(2026, 10, 19);
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4 - EPOCH) / 864e5) + 1;
const xpFor = lvl => 100 + (lvl - 1) * 60;
function levelInfo(xp) { let l = 1; while (xp >= xpFor(l)) { xp -= xpFor(l); l++; } return { l, into: xp, need: xpFor(l) }; }
const title = l => RANKS[Math.min(l, RANKS.length - 1)];
// emoji redrawn as chunky pixels so they sit in the painting
const pixCache = {};
function pix(e) {
  if (!pixCache[e]) {
    const c = document.createElement("canvas"); c.width = c.height = 16; const x = c.getContext("2d", { willReadFrequently: true });
    x.font = '13px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e, 8, 9);
    const m = x.getImageData(0, 0, 16, 16), d = m.data; for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i + 3] > 110 ? 255 : 0; for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] / 36) * 36; } x.putImageData(m, 0, 0); pixCache[e] = c.toDataURL();
  }
  return `<img class="pix" src="${pixCache[e]}" alt="">`;
}

const BADGES = [
  ["first", "🎯", "First canvas"], ["perfect", "💎", "Perfect day"], ["combo5", "🔥", "5 in a row"], ["combo10", "🌠", "10 in a row"],
  ["speed", "⚡", "Right in under 5 seconds"], ["streak3", "📅", "3-day streak"], ["streak7", "🏆", "7-day streak"], ["golden", "🌟", "Struck gold"],
  ["endless15", "🌀", "15 right in Unlimited"], ["lvl5", "🧠", "Reach rank 5"], ["lvl10", "👑", "Reach rank 10"], ["k1", "💯", `All ${ROUND} right, all fast`],
  ["top", "🌈", "Rainbow sky"], ["bottom", "😱", "Miss 3 in a row"], ["comeback", "🚀", "4 right after a miss"], ["tourist", "🔮", "Purple sky"],
];

// ============ Stage: sky, host, banners ============
const SKY_EMOJI = ["🔵", "🟡", "🟢", "🔴", "🟣", "🌈"];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const V = { t: 1, sky: 1, level: 0, from: 0, upAt: -9, say: { line: "", at: 0, mood: "" }, drip: -9, dripOut: -9 };
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/°/g, " deg ").replace(/[^ -~]/g, "");
const lastLine = {};
const line = kind => { const a = VOICE[kind]; lastLine[kind] = ((lastLine[kind] ?? Math.floor(Math.random() * a.length) - 1) + 1) % a.length; return a[lastLine[kind]]; };
function say(text, mood = "") { V.say = { line: plain(text), at: V.t, mood }; $("hostSays").textContent = document.body.classList.contains("playing") ? "" : text; }
// a still picture with the word on it; only its little performer moves
const SHOWS = { right: ["lilies", "frog"], fast: ["wreck", "storm"], wrong: ["scream", "scream"], time: ["village", "lightsout"], combo: ["kandinsky", "flame"], gold: ["wave", "sunrise"], up: ["starry", "star"], best: ["matisse", "butterfly"], done: ["wave", "gull"] };
let bannerOff;
function setBanner(text, kind, life = 2.4) { const [art, act] = SHOWS[kind], b = $("banner"); b.innerHTML = `<div class="art" data-label="off" data-art="${art}" data-act="${act}"></div><b>${text}</b>`; b.classList.remove("hidden"); hang(b); perform(V.t, false); clearTimeout(bannerOff); bannerOff = setTimeout(hideBanner, life * 1000); }
function hideBanner() { clearTimeout(bannerOff); $("banner").classList.add("hidden"); }
// each color comes one right answer early, so 11 of 12 already reaches the rainbow: 2, 4, 7, 9, 11
const EARLY = 1, skyFor = correct => correct ? Math.min(LEVELS.length - 1, Math.floor((correct + EARLY) / C.perColor)) : 0;
const MATS = ["#12275a", "#5a3d08", "#0e4229", "#5c1218", "#371a66", "#2d1440"], KEYS = ["#2f55b5", "#b07a10", "#2b8446", "#c0332b", "#7c3bc0", "#a8327c"];
function setPaint() { const s = document.documentElement.style, l = V.level; s.setProperty("--mat", l === "grey" ? "#2a2a33" : MATS[l]); s.setProperty("--key", l === "grey" ? "#555a70" : KEYS[l]); }
function setSky(l, animate, soft = false) { // soft: the whole sky melts from one color to the next, for multiplayer, where the painting stays put. Otherwise the color sweeps in, or waits on the next slide
  if (l === V.level && animate) return; V.soft = soft; V.from = animate ? V.level : l; V.level = l; V.upAt = animate && !calm ? V.t : -9; setPaint();
}
const ctxs = Object.fromEntries(["world", "drip", "host"].map(i => [i, $(i).getContext("2d")])), frame = new ImageData(W, H), frameBuf = new Uint32Array(frame.data.buffer);
// The sky is one long strip: the painting, then copy after copy of it. Some copies have the cypress, whose left edge hides the join.
// In the others the painting carries on past its right edge: the hill comes down the far side and meets the village, so the tree only passes about once every three slides.
const PAN = { s: 1, away: false, mixed: false, step: 0, safe: 0, loop: 0, trees: 0, tiles: null, cut: null, strip: null, buf: null };
const TREE = [[0, 53], [36, 53], [46, 58], [72, 63], [96, 66], [102, 75], [108, 77], [116, 80], [126, 87], [134, 95], [146, 98], [159, 99]]; // the tree's right edge: row, column
const HILL = [[0, 88], [18, 92], [25, 100], [48, 115], [255, 115]]; // the hill's top, counted back from the painting's right edge
const lineAt = (line, at) => { const n = Math.max(1, line.findIndex(p => p[0] >= at)), [a, b] = line[n - 1], [c, d] = line[n]; return b + (d - b) * clamp((at - a) / (c - a), 0, 1); };
function joinSky() {
  const a = A.starry, m = A.starry_f, light = i => { const [R, g, b] = a.rgb[a.d[i]]; return R * .3 + g * .55 + b * .15; }, dark = i => light(i) < 48 && a.rgb[a.d[i]][2] < 62, cut = [];
  // slivers of sky right beside the tree were marked as tree, so they never took the sky's color. Hand them back
  for (let pass = 0; pass < 14; pass++) for (const i of Array.from({ length: 128 * 100 }, (_, n) => ((n / 100) | 0) * W + n % 100).filter(i => m.b[i] < 20 && light(i) >= 48 && [i - 1, i + 1, i - W, i + W].some(k => m.b[k] >= 20))) { m.b[i] = 255; m.d[i] = m.g[i] = 127; }
  for (let y = 0; y < H; y++) { let edge = 24; while (m.b[y * W + edge] >= 20) edge++; let at = edge; for (let x = y > 118 ? edge : edge - 6; x < edge + 13; x++) if ([0, 1, 2].every(k => dark(y * W + x + k))) { at = x; break; } cut.push(at); }
  const safe = PAN.safe = Math.max(50, ...cut), step = PAN.step = W - safe, tree = new Uint16Array(step * H), open = new Uint16Array(step * H);
  for (let y = 0; y < H; y++) {
    const right = lineAt(TREE, y) + 1;
    for (let k = 0; k < step; k++) {
      const i = y * step + k, own = y * W + k, before = y * W + step + k; tree[i] = k < cut[y] ? before : own;
      const u = clamp((k - safe) / 48, 0, 1), from = lineAt(HILL, k - safe), hill = from + 18 * u * u * (3 - 2 * u), g = clamp((k - safe) / 24, 0, 1), glow = 27 * (1 - g * g * (3 - 2 * g)), turn = Math.max(0, W - 1 - Math.max(0, k - safe)); // turn: back over the hill the way we came
      const star = Math.abs(y - 21) < 11, near = y * W + (star ? 120 - k : Math.round(2 * right - k)), join = 35 + bay(k, y) * 6 + rnd((y >> 1) + 9) * 9;
      if (k >= right + bay(k, y) * 3) open[i] = own; // past the tree
      else if (y >= hill) open[i] = k < safe ? before : clamp(Math.round(y - hill + from), 0, H - 1) * W + turn; // the hill
      else if (hill - y < glow) open[i] = k < safe ? before : clamp(Math.round(from - (hill - y) * 27 / glow), 0, H - 1) * W + turn; // the glow lying along it
      else open[i] = k < join ? before : near; // open sky, carried over from the tree's right
    }
  }
  // the rainbow's bands have to meet at the join as well
  for (let y = 0; y < H; y++) { const Y = (y - 47) * 1.15, l = 70, q = 131, turnBy = .5 - Math.atan2(Y, l) / TAU - Math.atan2(Y, q) / TAU + .0055 * (Math.hypot(l, Y) - Math.hypot(q, Y)); for (let x = 150; x < W; x++) { const u = (x - 150) / (W - 151); HUE[y * W + x] += turnBy * u * u * (3 - 2 * u); } }
  PAN.tiles = [tree, open]; PAN.cut = cut; layStrip(); drift(skySize().home);
}
// how many copies until the tree comes around again depends on how much of the painting one slide covers
function layStrip() {
  const { step, safe } = PAN, trees = Math.max(1, Math.round((skySize().v + 60) * 3 / step)); if (trees === PAN.trees) return;
  PAN.trees = trees; PAN.loop = trees * step; PAN.strip = new ImageData(PAN.loop + safe + W * 4, H); PAN.buf = new Uint32Array(PAN.strip.data.buffer); $("world").width = PAN.strip.width;
}
// edge: during a slide into a new color, everything left of it keeps the old color (was). The edge is ragged, like brush strokes. way -1 is the same thing going back
const RAG = 28, ragged = new Float32Array(N).map((_, i) => rnd((i / W >> 1) + 5) * .6 + bay(i % W, i / W | 0) * .4);
function blitSky(was, edge = 0, way = 1) {
  const { step, trees, tiles, buf, strip } = PAN, wide = strip.width;
  for (let y = 0; y < H; y++) for (let x = 0, to = y * wide; x < wide; x++, to++) {
    const n = x / step | 0, i = n ? tiles[n % trees ? 1 : 0][y * step + x - n * step] : y * W + x, d = was ? x - edge - RAG * ragged[y * W + x % W] : 1; buf[to] = (way > 0 ? d >= 0 : d < 0) || !was ? F[i] : was[i];
  }
  ctxs.world.putImageData(strip, 0, 0);
}
// s: screen pixels per painted pixel. v: how much of the painting fits across. home: where the title page looks
const skySize = () => { const { clientWidth: w, clientHeight: h } = $("skybox"), s = Math.max(w / W, h / H), v = w / s; return { s, v, home: (W - v) * .47 }; };
// The painting always passes by slowly, on every page. A slide moves #pan on top of that, so the sky never stops and starts.
const DRIFT = 4; // painted pixels a second
let drifting = null;
const shiftOf = id => new DOMMatrix(getComputedStyle($(id)).transform).m41, skyAt = () => -(shiftOf("world") + shiftOf("pan")) / PAN.s;
function drift(x, sliding) {
  const { s } = skySize(), { loop, safe } = PAN, el = $("world"), at = x => `translateX(${-x * s}px)`; PAN.s = s; while (!sliding && x >= safe + loop) x -= loop;
  if (drifting) { drifting.onfinish = null; drifting.cancel(); drifting = null; } el.style.width = `${PAN.strip.width * s}px`; el.style.height = `${H * s}px`; el.style.transform = at(x); if (calm) return;
  if (sliding) return void (drifting = el.animate([{ transform: at(x) }, { transform: at(x + DRIFT * 10) }], { duration: 10000, fill: "both" })); // no wrapping around in the middle of a slide
  const start = x < safe; // the first stretch is only ever seen from the title page; after it the strip goes around for good
  drifting = el.animate([{ transform: at(start ? x : safe) }, { transform: at(start ? safe : safe + loop) }], { duration: (start ? safe - x : loop) / DRIFT * 1000, iterations: start ? 1 : Infinity, fill: "both" });
  if (start) drifting.onfinish = () => drift(safe); else drifting.currentTime = (x - safe) / DRIFT * 1000;
}
addEventListener("resize", () => { if (!PAN.cut) return; const x = PAN.away ? skyAt() : skySize().home; skyMoves.forEach(m => m.cancel()); skyMoves = []; slideEnd = 0; layStrip(); V.painted = null; drift(x); });
const blitTo = (id, y = 0) => { frameBuf.set(F); ctxs[id].putImageData(frame, 0, -y); };
let stageLast = 0, skyLast = 0, actLast = 0, dripOn = false, spoken = "";
function drawStage(now) {
  requestAnimationFrame(drawStage); if (now - stageLast < 40) return;
  const dt = (now - stageLast) / 1000; V.t += Math.min(.1, dt); stageLast = now;
  const t = V.t, still = calm ? 1 : t, m = V.say.mood;
  // the sky drifts slowly ("sky" in config.js sets how fast, 0 holds it still) and is only repainted a few times a second
  const sweep = V.upAt > 0 ? (t - V.upAt) / (V.level === "grey" ? 1 : 1.7) : 2; const moving = now < slideEnd; if (moving) V.upAt += V.upAt > 0 ? Math.min(.1, dt) : 0; else if (!calm) V.sky += Math.min(.1, dt) * C.sky * .035;
  if (moving ? V.upAt < 0 && V.painted !== V.level : sweep < 1.4 || now - skyLast > 120 || V.painted !== V.level) { skyLast = now; V.painted = V.level; if (!PAN.cut) joinSky(); V.soft && sweep < 1.2 ? meltSky(sweep / 1.2) : sky(V.sky, V.level, V.from, V.soft ? 2 : sweep); blitSky(); }
  if (!/\b(dev|fonts|logos|playing)\b/.test(document.body.className)) {
    F.fill(0); const n = talk(still, calm ? 99 : t - V.say.at, V.say.line, m === "sad" ? "grey" : m === "gold" ? "gold" : V.level, m === "gold" ? "happy" : m), txt = V.say.line.slice(0, n); blitTo("host", 83); if (txt !== spoken) $("hostText").textContent = spoken = txt;
  }
  if (now - actLast > 110) { actLast = now; perform(t, calm); drawMan(t, calm); }
  twinkle(now, t);
  const dr = V.drip > 0 && !calm && (V.dripOut < 0 || t - V.dripOut < 1);
  if (dr || dripOn) { F.fill(0); if (dr) drips(t - V.drip, V.dripOut > 0 ? t - V.dripOut : 0); blitTo("drip"); dripOn = dr; if (!dr) V.drip = V.dripOut = -9; }
}

// the three tiles on the results page are small windows on the Starry Night, each in its own color, dark to light. The painting holds still; only its own pixels twinkle
const TINTS = { crown: [[8, 20, 74], [32, 78, 180], [150, 196, 250]], bolt: [[34, 10, 70], [104, 44, 176], [214, 170, 255]], fire: [[118, 66, 4], [208, 138, 14], [255, 226, 110]] }, VIEWS = { crown: [150, 14], bolt: [84, 8], fire: [186, 6] };
let starLast = 0;
function stillSky(c) { // paints one tile's piece of the sky once and picks which of its pixels twinkle, the lighter ones more often
  const w = c.width, h = c.height, k = c.dataset.tint, [a, b, z] = TINTS[k], [x0, y0] = VIEWS[k], img = c.getContext("2d").createImageData(w, h), out = new Uint32Array(img.data.buffer), spots = []; sky(40, 0);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = F[(y0 + y) * W + x0 + x], l = ((v & 255) * 77 + (v >> 8 & 255) * 150 + (v >> 16 & 255) * 29) >> 8, p = Math.max(0, Math.min(1, (l - 30) / 190)), low = p < .55, q = low ? p / .55 : (p - .55) / .45, m = (low ? a : b).map((n, i) => Math.round(n + ((low ? b : z)[i] - n) * q));
    out[y * w + x] = (255 << 24 | m[2] << 16 | m[1] << 8 | m[0]) >>> 0;
    if (Math.random() < .05 + .3 * p) spots.push({ at: y * w + x, m, to: Math.random() < .75 ? z.map(n => n + (255 - n) * .35) : a, late: Math.random() * 7, pace: 1.2 + Math.random() * 2.2 });
  }
  c.still = { img, out, spots };
}
function twinkle(now, t) {
  if (now - starLast < 90 || $("end").classList.contains("hidden")) return; starLast = now;
  for (const c of document.querySelectorAll("#day .tsky")) {
    const r = c.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || calm && c.still) continue; if (!c.still) stillSky(c);
    const { img, out, spots } = c.still; for (const s of spots) { const o = calm ? 0 : Math.pow(Math.max(0, Math.sin(t * s.pace + s.late)), 2) * .75, [r1, g1, b1] = s.m.map((n, i) => Math.round(n + (s.to[i] - n) * o)); out[s.at] = (255 << 24 | b1 << 16 | g1 << 8 | r1) >>> 0; }
    c.getContext("2d").putImageData(img, 0, 0);
  }
}

// ============ Slide ============
// Every move forward travels right along the painting, so the old screen leaves to the left. Going home travels back to the start.
// One gentle curve moves the sky, the card and the banner together. The sky holds still inside its frame until it lands.
const SLIDE = 1600, EASE = { duration: SLIDE, easing: "cubic-bezier(.45, 0, .35, 1)", fill: "both" }; let slideEnd = 0, skyMoves = [];
function slideSky(way = 1) {
  if (!PAN.cut) return; const { s, v, home } = skySize(), { loop, safe } = PAN; let from = skyAt(); PAN.away = way > 0; if (PAN.mixed) wholeSky();
  const was = V.painted, recolor = !calm && was != null && was !== V.level, extra = recolor ? RAG : 0; while (from - loop >= safe) from -= loop; // one loop along, the strip is exactly the same again
  if (way < 0 && from >= safe) while (from < home + v + extra) from += loop;
  const go = way > 0 ? v + extra : home - from; skyMoves.forEach(m => m.cancel()); skyMoves = []; if (calm) return drift(from + go);
  if (recolor && (way > 0 || -go >= v + extra)) { sky(V.sky, was); const old = F.slice(); sky(V.sky, V.level); V.painted = V.level; V.upAt = -9; blitSky(old, way > 0 ? from + v : from - RAG, way); PAN.mixed = true; } // the new color is already waiting on the next stretch of sky
  drift(from, true); slideEnd = performance.now() + SLIDE;
  const moves = skyMoves = [$("pan").animate([{ transform: "translateX(0)" }, { transform: `translateX(${-go * s}px)` }], EASE), $("drip").animate([{ transform: "none" }, { transform: `translateX(${-100 * way}%)` }], EASE)];
  moves[0].onfinish = () => { const x = skyAt(); if (PAN.mixed) wholeSky(); moves.forEach(m => m.cancel()); skyMoves = []; drift(x); };
}
function meltSky(p) { // every pixel moves from its old color to its new one at the same pace
  const k = Math.round((1 - Math.cos(Math.max(0, p) * Math.PI)) * 128), j = 256 - k; sky(V.sky, V.from); const old = F.slice(); sky(V.sky, V.level);
  for (let i = 0; i < F.length; i++) { const a = old[i], b = F[i]; if (a !== b) F[i] = (0xff000000 | ((a & 0xff00ff) * j + (b & 0xff00ff) * k) / 256 & 0xff00ff | ((a & 0xff00) * j + (b & 0xff00) * k) / 256 & 0xff00) >>> 0; }
}
function wholeSky() { PAN.mixed = false; sky(V.sky, V.painted); blitSky(); }
function slide(change) {
  const screen = () => ["home", "game", "end", "mp"].map($).find(e => e && !e.classList.contains("hidden")), root = getComputedStyle(document.documentElement), ghosts = [];
  if (!calm) for (const old of [screen(), $("banner")]) if (old && !old.classList.contains("hidden")) { // a still copy of what is leaving, in the colors it had
    const r = old.getBoundingClientRect(), from = old.querySelectorAll("canvas"), g = old.cloneNode(true); g.querySelectorAll("canvas").forEach((c, i) => { if (from[i].width) c.getContext("2d").drawImage(from[i], 0, 0); });
    g.inert = true; g.setAttribute("aria-hidden", "true"); g.style.cssText += `;position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;margin:0;transform:none;z-index:${old.id === "banner" ? 2 : 1};pointer-events:none`;
    for (const v of ["--mat", "--key"]) g.style.setProperty(v, root.getPropertyValue(v)); ghosts.push(g);
  }
  change(); slideSky(); sfx.move(); if (calm) return; const far = $("skybox").clientWidth;
  for (const g of ghosts) { document.body.appendChild(g); g.animate([{ transform: "none" }, { transform: `translateX(${-far}px)` }], EASE).onfinish = () => g.remove(); }
  const now = screen(), land = (e, at = "") => { const m = e.animate([{ transform: `translateX(${far}px) ` + at }, { transform: "translateX(0) " + at }], EASE); m.onfinish = () => m.cancel(); };
  if (now) land(now); if (!$("banner").classList.contains("hidden")) land($("banner"), "translateX(-50%)");
  if (now && now.id === "game") G.t0 += SLIDE; // the clock starts once the question has landed
}

// a small shake for a miss: the card and the sky jolt a few pixels and settle
function shake() {
  if (calm) return; const at = [0, -5, 5, -4, 3, -1, 0], o = { duration: 320, easing: "linear" };
  ($("game").classList.contains("hidden") && $("mp") || $("game")).animate(at.map(x => ({ translate: `${x}px 0` })), o); for (const id of ["skybox", "drip"]) $(id).animate(at.map(x => ({ translate: `${-x * .6}px 0`, scale: "1.02" })), o);
}

// ============ Sound ============
let ac;
const audio = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); return ac; };
function tone(freq, dur = .12, type = "square", vol = .07, when = 0, to) {
  try { const a = audio(), t = a.currentTime + when, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02); } catch {}
}
const sfx = {
  right: c => soundNow("right")[3](Math.pow(2, Math.min(c - 1, 11) / 12)), wrong: () => soundNow("wrong")[3](), time: () => soundNow("time")[3](), tick: n => soundNow("tick")[3](n), move: () => soundNow("move")[3](),
  close: () => { tone(420, .08); tone(420, .08, "square", .07, .12); },
  fanfare: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .22, "square", .07, i * .1)),
};

// ============ Paint splatter ============
const cv = $("fx"), cx = cv.getContext("2d"); let bits = [], raf;
function splatter(n = 100) {
  if (calm) return; cv.width = Math.ceil(innerWidth / 4); cv.height = Math.ceil(innerHeight / 4); cv.style.cssText = "width:100%;height:100%;image-rendering:pixelated";
  const cols = ["#2f55b5", "#f5bd2b", "#3fa84e", "#d8342a", "#8f45d0", "#fffff7"];
  for (let i = 0; i < n; i++) bits.push({ x: Math.random() * cv.width, y: -Math.random() * 50, v: .5 + Math.random() * 1.2, s: 1 + Math.random() * 3 | 0, c: cols[i % 6] }); if (!raf) spill();
}
function spill() { cx.clearRect(0, 0, cv.width, cv.height); bits = bits.filter(b => b.y < cv.height); for (const b of bits) { b.y += b.v; cx.fillStyle = b.c; cx.fillRect(b.x | 0, b.y | 0, b.s, b.s + (b.v * 3 | 0)); } raf = bits.length ? requestAnimationFrame(spill) : null; }
let toastAt = 0;
function toast(html) { const wait = Math.max(0, toastAt - Date.now()); toastAt = Date.now() + wait + 2600; setTimeout(() => { const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html; document.body.appendChild(t); setTimeout(() => t.remove(), 3400); }, wait); }

// ============ Progress ============
const P = { xp: store.get("xp", 0), streak: store.get("streak", 0), lastDay: store.get("lastDay", 0), best: store.get("best120", 0), endless: store.get("endless", 0), badges: store.get("badges", {}), daily: store.get("daily", null) };
if (P.daily && P.daily.n !== ROUND) P.daily = null; // saved when the daily had a different number of questions
if (P.lastDay && today() - P.lastDay > 1) { P.streak = 0; store.set("streak", 0); }
function award(id) {
  if (P.badges[id] || (G && G.mode === "test")) return; P.badges[id] = true; store.set("badges", P.badges);
  const b = BADGES.find(b => b[0] === id); toast(`${pix(b[1])} New in your trophy case: ${b[2]}`); sfx.fanfare();
}
function show(id) { if (id !== "end") clearSlams(); ["home", "case", "game", "end", "mp"].forEach(s => $(s)?.classList.toggle("hidden", s !== id)); document.body.classList.toggle("playing", id === "game" || id === "mp"); document.body.classList.toggle("title", id === "home"); document.body.classList.toggle("ended", id === "end"); document.body.classList.toggle("athome", id === "home" || id === "case"); }
const halfway = () => { const s = store.get("canvas", null); return s && s.n === ROUND && s.day === today() && !(P.daily && P.daily.day === s.day) ? s : null; };

function renderHome() {
  scrollTo(0, 0);
  if (G) { G.over = true; cancelAnimationFrame(G.raf); } hush(); if (typeof leaveLobby === "function") leaveLobby();
  const d = today(), played = P.daily && P.daily.day === d, half = halfway();
  $("oneline").innerHTML = `<i>${ROUND}</i> questions. <i>${LIVE.seconds}</i> seconds each. ${CROWN_RULES[0][1] === ROUND ? `All ${ROUND}` : `${CROWN_RULES[0][1]} right`} is a <i>masterpiece.</i>`;
  const big = LIVE.lead === "daily"; $("go").textContent = played ? "See results" : big ? "Paint the way" : "Today's challenge";
  $("dailyText").innerHTML = played ? `${big ? "Next one in " : ""}<span class="cd"></span>` : half ? big ? `${half.i} of ${ROUND} done, keep going` : `${half.i}/${ROUND}` : big ? "Today's challenge" : ""; setMan(manNow);
  $("rFire").innerHTML = `<span class="${P.streak ? "" : "none"}">${icon("fire", P.streak ? "g" : "", 24)}<b>${P.streak}</b></span>`; $("rCrown").innerHTML = tally(WON.crowns); const pace = paceNow(), pm = boltFor(pace); $("rBolt").innerHTML = `<span class="${pace == null ? "none" : ""}">${icon("bolt", pm, 24, pm ? METAL[pm][0] : "")}<b>${pace == null ? "--" : pace.toFixed(1) + "s"}</b></span>`;
  $("caseIcon").innerHTML = icon("crown", "g", 28); $("caseCount").textContent = `${BADGES.filter(b => P.badges[b[0]]).length}/${BADGES.length}`;
  if (V.drip > 0) V.dripOut = V.t; setSky(0); if (PAN.away) slideSky(-1); hideBanner(); say(line(played ? "played" : half ? "resume" : "welcome")); if (typeof hangPainting === "function") hangPainting(); show("home"); tickClock();
}
function renderCase() {
  const li = levelInfo(P.xp), cell = (pic, name, n, on) => `<div class="${on ? "" : "none"}">${pic}<b>${n}</b><small>${name}</small></div>`;
  $("caseBody").innerHTML = `<h3>Crowns</h3><div class="shelf five c-crown">${CROWN_RULES.map(([m]) => cell(crownIcon(m, WON.crowns[m], 34), METAL[m][0], WON.crowns[m], WON.crowns[m])).join("")}</div>
    <h3>Speed</h3><div class="shelf c-bolt">${BOLT_RULES.map(([m]) => cell(icon("bolt", WON.bolts[m] ? m : "", 34), METAL[m][0], WON.bolts[m], WON.bolts[m])).join("")}</div>
    <h3>Streak</h3><div class="shelf two c-fire">${cell(icon("fire", P.streak ? "g" : "", 34), "Now", P.streak, P.streak)}${cell(icon("fire", WON.bestStreak ? "g" : "", 34), "Longest", WON.bestStreak, WON.bestStreak)}</div>`;
  $("caseNotes").innerHTML = `Crowns, by right answers in a daily: ${CROWN_RULES.map(([m, , how]) => `${METAL[m][0]} ${how}`).join(", ")}. Speed, by average time on right answers with at least ${SPEED_MIN} right: ${BOLT_RULES.map(([m, , how]) => `${METAL[m][0]} ${how}`).join(", ")}. Streak: days played in a row. Miss a day and it starts over.${paceNow() == null ? "" : ` Your all-time average is ${paceNow().toFixed(1)} seconds.`} Longest unlimited run: ${P.endless} right.`;
  $("lvlName").textContent = `Rank ${li.l}: ${title(li.l)}`; $("lvlXp").textContent = `${li.into} / ${li.need} paint`; requestAnimationFrame(() => $("xpFill").style.width = li.into / li.need * 100 + "%");
  $("badges").innerHTML = BADGES.map(([id, e, n]) => `<div class="badge ${P.badges[id] ? "got" : ""}">${pix(e)}${n}</div>`).join(""); $("badgeCount").textContent = `${BADGES.filter(b => P.badges[b[0]]).length} of ${BADGES.length} found`; show("case"); scrollTo(0, 0);
}
// The three ways to play. "lead" in config.js picks the big tile with the man on it: "daily" (then Unlimited, Multiplayer) or "multi" (then Today's challenge, Unlimited)
$("modes").innerHTML = (() => {
  const lead = (id, kind, words) => `<button class="lead m-${kind}" id="${id}"><canvas id="man" width="72" height="72" aria-hidden="true"></canvas><span class="say">${words}</span></button>`, slim = (id, kind, words) => `<button class="btn slim m-${kind}" id="${id}">${words}</button>`;
  const daily = `<b id="go"></b><small id="dailyText"></small>`, free = `<button class="btn" id="hEndless">Unlimited mode</button>`;
  return LIVE.lead === "multi" ? lead("hMulti", "multi", "<b>Multiplayer</b><small>Play with friends</small>") + slim("hDaily", "daily", daily) + free : lead("hDaily", "daily", daily) + free + slim("hMulti", "multi", "<b>Multiplayer</b>");
})();
$("hDaily").onclick = () => P.daily && P.daily.day === today() ? showToday() : slide(() => start("daily"));
$("hEndless").onclick = () => slide(() => start("endless")); $("logo").onclick = $("caseBack").onclick = $("caseTop").onclick = renderHome; $("hCase").onclick = renderCase;

// ============ Game ============
const MULTS = [1, 1, 1.5, 1.5, 2, 2, 2.5, 2.5, 3];
let G, C = LIVE; // C = settings in play; a dev panel test round swaps in your draft

function start(mode, cfg = LIVE) {
  C = cfg; let qs = [];
  if (mode !== "endless") {
    const r = mode === "daily" ? rng(today() * 7919) : Math.random; for (let i = 0; i < 9; i++) r();
    qs = (mode === "daily" ? dailyRound(C, today(), rng) : makeRound(C, r)).map(x => ({ ...x })); 
  }
  G = { mode, qs, i: 0, score: 0, combo: 0, maxCombo: 0, lives: C.lives, grid: [], log: [], correct: 0, times: [], used: new Set(store.get("seen", [])), climb: 0, misses: 0, missed: false, fixed: mode !== "endless", pool: pools(C) };
  const half = mode === "daily" && halfway(); if (half && half.ids && half.ids.every(id => BYID.has(id))) G.qs = half.ids.map(id => ({ ...BYID.get(id) })); // a day already started keeps its own questions
  if (half) Object.assign(G, { i: half.i, score: half.score, combo: half.combo, maxCombo: half.maxCombo, correct: half.correct, grid: half.grid, log: half.log, times: half.times || [] });
  if (typeof track === "function") track("start", G); setSky(skyFor(G.correct)); show("game"); scrollTo(0, 0); ask(); say(line(mode === "daily" ? "dailyStart" : mode === "test" ? "test" : "endlessStart"));
}
function endlessQ() {
  if (G.used.size > BANK.length * .6) G.used = new Set([...G.used].slice(-200));
  const q = drawOne(C, G.pool, endlessLevel(C, G.i, Math.random), Math.random, G.used, {}); store.set("seen", [...G.used].slice(-900));
  return { ...q, golden: Math.random() * 100 < C.golden };
}
function marks() {
  $("dots").classList.toggle("round", G.fixed); $("dots").innerHTML = G.fixed ? G.qs.map((_, k) => `<i class="${k < G.grid.length ? (/🟥|⬛/u.test(G.grid[k]) ? "no" : "ok") : k === G.i ? "now" : ""}"></i>`).join("") : Array.from({ length: C.lives }, (_, k) => pix(k < G.lives ? "❤️" : "🖤")).join("") + `<span class="muted">No. ${G.i + 1}</span>`;
  $("liveScore").textContent = G.fixed ? `${G.correct} right` : G.score; $("combo").innerHTML = G.combo >= 2 ? `${pix("🔥")} ${G.combo}${G.fixed ? "" : " in a row"}${G.fixed ? "" : ` ×${MULTS[Math.min(G.combo, MULTS.length - 1)]}`}` : "";
}
function ask() {
  if (!G.fixed) G.qs[G.i] ??= endlessQ(); const q = G.qs[G.i];
  marks(); $("tag").innerHTML = q.golden ? "<b>GOLD PAINT, DOUBLE POINTS</b>" : ""; $("qText").className = q.q.length > 70 ? "long" : q.q.length > 42 ? "mid" : "";
  $("qText").innerHTML = q.q.split(" ").map((w, i) => `<i style="--w:${(i % 7) * .05}s;--d:${18 + (i * 37) % 40}px;--r:${(i * 53) % 25 - 12}deg">${esc(w)}</i>`).join(" ");
  const big = $("qText"); big.style.fontSize = ""; for (let s = parseFloat(getComputedStyle(big).fontSize); s > 20 && big.scrollWidth > big.clientWidth; s -= 1) big.style.fontSize = `${s - 1}px`; // a very long word shrinks its question instead of breaking in two
  $("game").classList.remove("melt"); $("ask").classList.remove("hidden"); $("after").classList.add("hidden"); $("hint").textContent = ""; $("clock").classList.remove("late");
  const inp = $("guess"); inp.value = ""; inp.disabled = false; inp.focus({ preventScroll: true });
  G.locked = false; G.t0 = performance.now(); G.lastTick = 6; runClock();
}
// the ring around the clock, drawn in square pixels: bigger ones on phones, finer ones on computers. It empties clockwise from the top
function drawRing(c, left, total) {
  const z = Math.round(c.clientWidth * Math.min(3, devicePixelRatio || 1)); if (!z) return;
  const phone = innerWidth <= 600, n = phone ? 16 : 24, wide = phone ? 2 : 3, s = Math.max(1, Math.floor(z / n)), o = Math.floor((z - s * n) / 2), gone = 1 - left / total, css = getComputedStyle(c), on = css.getPropertyValue("--ring"), off = css.getPropertyValue("--track"), x = c.getContext("2d");
  if (c.width !== z || c.height !== z) c.width = c.height = z; else x.clearRect(0, 0, z, z);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const dx = i + .5 - n / 2, dy = j + .5 - n / 2, d = Math.hypot(dx, dy); if (d > n / 2 || d <= n / 2 - wide) continue;
    x.fillStyle = (Math.atan2(dx, -dy) / 6.2832 + 1) % 1 >= gone ? on : off; x.fillRect(o + i * s, o + j * s, s, s);
  }
}
function runClock() {
  const run = G; cancelAnimationFrame(G.raf); hush();
  const step = now => {
    if (run !== G || G.locked || G.over) return; const left = Math.min(C.seconds, Math.max(0, C.seconds - (now - G.t0) / 1000)), n = Math.ceil(left);
    drawRing($("timerBar"), left, C.seconds); $("secs").textContent = n;
    if (n && n <= 5 && n < G.lastTick) { if (G.lastTick === 6) { $("clock").classList.add("late"); say(line("hurry"), "sad"); } G.lastTick = n; sfx.tick(n); }
    if (left <= 0) { // typed something but never hit enter? it still counts
      const v = $("guess").value.trim(), q = G.qs[G.i]; return result(!!v && (exact(q, v) || typo(q, v)));
    }
    G.raf = requestAnimationFrame(step);
  };
  G.raf = requestAnimationFrame(step);
}
function nextAsk() { G.i++; setSky(skyFor(G.correct), true); if (V.drip > 0) V.dripOut = V.t; hideBanner(); ask(); const q = G.qs[G.i]; q.golden ? say(line("gold"), "gold") : say(G.i % 3 || V.level === 5 || skyFor(G.correct) === 5 ? line("ask") : `${Math.ceil((skyFor(G.correct) + 1) * C.perColor - EARLY - G.correct)} more for the ${LEVELS[skyFor(G.correct) + 1].name.toLowerCase()} sky!`); }

$("ask").onsubmit = e => {
  e.preventDefault(); if (!G || G.locked) return; const v = $("guess").value.trim(); if (!v) { $("hint").textContent = "At least give it a shot!"; $("guess").focus(); return; }
  const q = G.qs[G.i], now = performance.now();
  if (exact(q, v)) return result(true, now);
  if (typo(q, v)) { // put the right spelling in the box and wait for a second Enter, with the clock still running
    const g = $("guess"); g.value = answerTo(q, v); g.focus({ preventScroll: true }); g.setSelectionRange(g.value.length, g.value.length); $("hint").textContent = `Did you mean ${g.value}? Press Enter again.`; return sfx.close();
  }
  // not it: the question stays open and the clock keeps running, so type again
  $("hint").textContent = "Not it. Try again!"; $("guess").focus({ preventScroll: true }); $("guess").select(); sfx.wrong(); shake();
};
$("guess").addEventListener("input", () => { $("hint").textContent = ""; });
document.documentElement.style.setProperty("--night", `url(${STRIPS.starry})`); // a faint Starry Night behind Submit and Next question
$("giveUp").onclick = () => { if (G && !G.locked && !G.over) result(false, 0, true); };

function gain(q, secs) {
  G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); G.correct++; G.climb++; G.misses = 0;
  const pts = G.fixed ? POINTS : Math.round((50 + Math.round(Math.max(0, C.seconds - secs) / C.seconds * 100)) * MULTS[Math.min(G.combo, MULTS.length - 1)] * (q.golden ? 2 : 1)); G.score += pts; return pts;
}
// right, out of time, or given up. at: when the answer went in
function result(ok, at = performance.now(), gaveUp = false) {
  if (G.locked) return; G.locked = true; cancelAnimationFrame(G.raf); hush();
  const q = G.qs[G.i], secs = Math.min(C.seconds, Math.max(.1, (at - G.t0) / 1000)), guess = gaveUp ? "" : $("guess").value.trim(); $("guess").blur(); $("guess").disabled = true;
  $("ask").classList.add("hidden"); $("after").classList.remove("hidden"); $("hint").textContent = ""; $("clock").classList.remove("late"); $("verdict").className = "verdict" + (ok ? "" : " no");
  if (ok) {
    const before = V.level, pts = gain(q, secs), lv = skyFor(G.correct), tier = boltFor(secs), fast = tier === "g"; sfx.right(G.combo);
    G.grid.push(fast ? "⚡" : "🟩"); $("verdict").innerHTML = `<small>Yes! It is</small><b>${esc(answerTo(q, guess))}</b><small>${G.fixed ? `${tier ? icon("bolt", tier, 22) + " " : ""}${secs.toFixed(1)} seconds` : `+${pts} points`}</small>`; G.times.push(Math.round(secs * 100) / 100);
    if (lv > before) { say(VOICE.up[lv], "scream"); setBanner(LEVELS[lv].name + (lv === 5 ? " sky!" : " unlocked!"), "up", 3.2); sfx.fanfare(); if (lv === 4) award("tourist"); if (lv === 5) { award("top"); splatter(120); } }
    else if (q.golden) { say(line("right"), "gold"); setBanner("Solid gold!", "gold"); }
    else if (G.combo >= 3) { say(line("combo"), "happy"); setBanner(`${G.combo} in a row!`, "combo"); }
    else { say(line(fast ? "fast" : "right"), "happy"); setBanner(fast ? "Lightning!" : "Correct!", fast ? "fast" : "right", 2); }
    if (tier === "g") award("speed"); if (q.golden) award("golden"); if (G.combo === 5) award("combo5"); if (G.combo === 10) award("combo10"); if (G.climb >= 4 && G.missed) award("comeback");
  } else {
    G.combo = G.climb = 0; G.misses++; G.missed = true; G.lives--; G.times.push(null); G.grid.push("🟥");
    $("verdict").innerHTML = `${guess ? `<small>Your last guess</small><b>${esc(guess)}</b>` : `<b>${gaveUp ? "You gave up" : "Too slow"}</b>`}<small>See the answer at the end</small>`; // the right answer stays secret until the round is over
    setSky("grey", true); shake();
    if (gaveUp) { setBanner("Next one!", "wrong", 2.2); sfx.wrong(); }
    else { $("game").classList.add("melt"); V.drip = V.t; V.dripOut = -9; say(line("time"), "scream"); setBanner("Time's up!", "time", 3); sfx.time(); }
    if (G.misses === 3) award("bottom");
  }
  if (typeof track === "function") track("answer", { mode: G.mode, i: G.i, right: G.correct, ok, secs: ok ? G.times.at(-1) : null }); G.log.push({ q: q.q, a: ok ? answerTo(q, guess) : q.show, ok, g: ok ? "" : guess }); marks(); save();
  const last = G.fixed ? G.i + 1 >= G.qs.length : G.lives <= 0; $("nextText").textContent = last ? "See your results" : "Next question"; setTimeout(() => $("nextBtn").focus({ preventScroll: true }), 60);
}
function save() { if (G.mode === "daily") store.set("canvas", { n: ROUND, ids: G.qs.map(q => q.id), day: today(), i: G.i + 1, score: G.score, combo: G.combo, maxCombo: G.maxCombo, correct: G.correct, grid: G.grid, log: G.log, times: G.times }); }
$("nextBtn").onclick = () => { if (!G.locked || G.over) return; (G.fixed ? G.i + 1 >= G.qs.length : G.lives <= 0) ? slide(finish) : slide(nextAsk); };

function finish() {
  if (typeof track === "function") setTimeout(track, 0, "end", G); G.over = true; const daily = G.mode === "daily", test = G.mode === "test", d = today(), lv = skyFor(G.correct), sky = `${SKY_EMOJI[lv]} ${LEVELS[lv].name} sky`;
  const xpGain = test ? 0 : G.fixed ? G.correct * 20 + 25 : Math.round(G.score / 10), before = levelInfo(P.xp); P.xp += xpGain; store.set("xp", P.xp); const after = levelInfo(P.xp); let newBest = false; if (G.fixed && !calm) toastAt = Math.max(toastAt, Date.now() + SLIDE + SLAM * 3 + 600); award("first");
  if (daily) {
    if (P.lastDay !== d) { P.streak = d - P.lastDay === 1 ? P.streak + 1 : 1; P.lastDay = d; store.set("streak", P.streak); store.set("lastDay", d); winDay(G.correct, avg(G.times), P.streak, G.times); }
    if (G.score > P.best) { newBest = P.best > 0; P.best = G.score; store.set("best120", P.best); } P.daily = { n: ROUND, day: d, score: G.score, grid: G.grid.join(""), correct: G.correct, times: G.times, streak: P.streak }; store.set("daily", P.daily);
    if (G.correct === ROUND) { award("perfect"); splatter(150); } if (G.correct === ROUND && boltFor(avg(G.times)) === "g") award("k1"); if (P.streak >= 3) award("streak3"); if (P.streak >= 7) award("streak7");
  } else if (!test) { if (G.correct > P.endless) { newBest = P.endless > 0; P.endless = G.correct; store.set("endless", P.endless); } if (G.correct >= 15) award("endless15"); }
  if (after.l >= 5) award("lvl5"); if (after.l >= 10) award("lvl10");
  if (V.drip > 0) V.dripOut = V.t; setSky(lv, true); show("end"); scrollTo(0, 0);
  const crown = G.fixed && crownFor(G.correct);
  if (crown) setBanner(crown === "m" ? "Masterpiece!" : `${METAL[crown][0]} crown!`, crown === "m" ? "best" : "done", 2.8); else setBanner(newBest && !daily ? "New best!" : lv === 5 ? "Masterpiece!" : daily ? "Canvas done!" : test ? "Test done!" : "The end!", newBest || lv === 5 ? "best" : "done", 2.8); say(newBest ? line("best") : VOICE.end[lv], lv > 2 || newBest ? "happy" : ""); if (newBest) splatter(80);
  $("endTitle").textContent = test ? "Test canvas, nothing saved" : daily ? `Daily challenge #${d}` : `Unlimited mode: ${G.correct} right`;
  $("day").classList.toggle("hidden", !G.fixed); $("run").classList.toggle("hidden", G.fixed); if (G.fixed) $("day").innerHTML = dayCard({ correct: G.correct, times: G.times, streak: P.streak });
  const t0 = performance.now(), fs = $("finalScore"), target = G.score; (function up() { const p = Math.min(1, (performance.now() - t0) / 900); fs.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(up); })(); setTimeout(() => fs.textContent = target, 1000);
  $("newBest").textContent = newBest ? "Your best ever!" : ""; $("skyEnd").textContent = `You painted a ${LEVELS[lv].name.toLowerCase()} sky`; $("grid").textContent = G.grid.slice(0, 60).join("");
  $("endLine").textContent = `${G.correct} of ${G.grid.length} right, ${G.maxCombo} in a row at best${daily ? `, ${P.streak}-day streak` : test ? "" : `, your record is ${P.endless}`}`;
  if (after.l > before.l) { toast(`${pix("🎨")} You are now a ${title(after.l)}!`); sfx.fanfare(); }
  recap(G.log); endButtons(daily ? "daily" : G.mode, G); if (G.fixed) slamWins();
}
function recap(log) { // after a daily the answers go inside the results card; after an unlimited run they have a card of their own
  const inside = !$("day").classList.contains("hidden") && $("dayRecap"), own = $("recap").closest(".tile"), html = log.map(x => `<li class="${x.ok ? "" : "no"}">${esc(x.q)} <b>${esc(x.a)}</b>${x.g && !x.ok ? `<br><span class="muted">You said: ${esc(x.g)}</span>` : ""}</li>`).join("");
  own.classList.toggle("hidden", !!inside || !log.length); (inside || $("recap")).innerHTML = html; if (inside) $("dayAns").classList.toggle("hidden", !log.length);
}
function endButtons(mode, r) {
  const daily = mode === "daily", test = mode === "test", d = today();
  $("endBtns").innerHTML = test ? `<button class="btn" id="eAgain">Another test round</button><button class="btn quiet" id="eDev">Back to the dev panel</button>` : `${daily ? "" : `<button class="btn" id="eEndless">Go again</button>`}${daily ? "" : `<button class="btn quiet" id="eHome">Home</button>`}`;
  const slot = daily && $("shareAt") || $("shareTop"); for (const s of [$("shareTop"), $("shareAt")]) if (s) s.innerHTML = ""; slot.innerHTML = test ? "" : `<button class="btn gild" id="eShare"><canvas class="spr" data-act="brush"></canvas><span>Share</span></button>${daily ? `<button class="btn" id="eHome"><span>Home</span></button>` : ""}`; hang(slot); hang($("endBtns")); $("nextLine").classList.toggle("hidden", !daily); tickClock();
  if (test) { $("eAgain").onclick = () => start("test", C); $("eDev").onclick = openDev; return; }
  if (!daily) $("eEndless").onclick = () => slide(() => start("endless")); $("eHome").onclick = renderHome;
  $("eShare").onclick = async () => {
    const url = location.href.split("#")[0], secs = daily && avg(r.times || []), crown = daily && crownFor(r.correct);
    const text = daily ? `Stroke of Genius #${d}\n${[...(Array.isArray(r.grid) ? r.grid.join("") : r.grid)].map((c, i) => c + (i % 4 === 3 && i < ROUND - 1 ? "\n" : "")).join("")}\n${r.correct * POINTS}/${ROUND * POINTS} points${secs ? `, ${secs.toFixed(1)}s a question` : ""}${crown ? `\n👑 ${METAL[crown][0]}${crown === "m" ? "" : " crown"}` : ""}${P.streak ? `${crown ? ", " : "\n"}🔥 ${P.streak} day streak` : ""}\n${url}` : `Stroke of Genius, unlimited: ${r.correct} right, ${r.score} points. Beat that.\n${url}`;
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); $("eShare").querySelector("span").textContent = "Copied! Go brag."; } } catch {}
  };
}
// today's results again, after it has been played
function showToday() { const c = store.get("canvas", {}), r = P.daily; showDay({ correct: r.correct ?? [...r.grid].filter(x => !/🟥|⬛/u.test(x)).length, times: r.times || [], streak: P.streak, grid: r.grid }, c.day === r.day ? c.log : [], `Daily challenge #${r.day}`); }
function showDay(r, log, name) { $("endTitle").textContent = name; $("day").classList.remove("hidden"); $("run").classList.add("hidden"); $("day").innerHTML = dayCard(r); recap(log || []); endButtons("daily", r); setSky(skyFor(r.correct)); hideBanner(); say(VOICE.end[skyFor(r.correct)]); show("end"); scrollTo(0, 0); }
function tickClock() {
  const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const s = Math.floor((m - n) / 1000), txt = [s / 3600, s % 3600 / 60, s % 60].map(x => String(Math.floor(x)).padStart(2, "0")).join(":");
  $("countdown").textContent = txt; document.querySelectorAll(".cd").forEach(e => e.textContent = txt);
}
setInterval(tickClock, 1000);
renderHome();
