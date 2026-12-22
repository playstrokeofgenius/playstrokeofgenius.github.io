// Rewards and day results: a streak for days in a row, crowns for right answers, bolts for speed, and the two bell curves.
const METAL = { m: ["Masterpiece", "#7fb4ff", "#1c3a9c", "#ffffff"], p: ["Platinum", "#a8f0f0", "#3c93a8", "#ffffff"], g: ["Gold", "#ffd43c", "#c07c10", "#fff6c0"], s: ["Silver", "#c3c8d6", "#666d82", "#ffffff"], b: ["Bronze", "#e08a4a", "#8a4418", "#ffd2ac"] };
const CROWN_RULES = [["m", 15, "15"], ["p", 13, "13 or 14"], ["g", 11, "11 or 12"], ["s", 9, "9 or 10"], ["b", 6, "6 to 8"]];
const BOLT_RULES = [["g", 5, "under 5 seconds"], ["s", 6.5, "under 6.5 seconds"], ["b", 8, "under 8 seconds"]];
const SPEED_MIN = 8; // right answers needed before a day gets a speed rating, so one lucky fast answer is not enough
const crownFor = right => (CROWN_RULES.find(r => right >= r[1]) || [""])[0];
const boltFor = secs => secs == null ? "" : (BOLT_RULES.find(r => secs < r[1]) || [""])[0];

// ---- little pixel icons
const ICON = {
  crown: ["......a......", ".....aca.....", "a.....a.....a", "ca...waa...ac", "aa..waaaa..aa", "waa.waaaa.aak", "waaawaaaaaaak", "waaaaaaaaaaak", ".waaaaaaaaak.", ".kkkkkkkkkkk.", ".waRaaBaaRak.", ".wwaaaaaaakk."],
  // the masterpiece crown: arches painted like The Starry Night, a star on top, and a jewel for every sky color
  master: ["........w........", ".......wyw.......", "......wyyyw......", "R......wyw......P", "yR...nnnwnnn...Py", "yy..nbbnynbbn..yy", "yyynbcbbybbcbnyyy", "yynbcYcbybcYcbnyy", "yynbbcbbybbcbbnyy", ".ynnbbbbybbbbnny.", ".yyyyyyyyyyyyyyy.", ".oSoYoGoWoRoPoSo.", ".yyyyyyyyyyyyyyy.", ".ooooooooooooooo."],
  bolt: ["....aaaaa", "...wwaaa.", "...waaa..", "..waaa...", "..waaaaaa", ".waaaaaa.", ".kkkaaa..", "...aaa...", "..aaak...", "..aak....", ".aak.....", ".ak......", ".k......."],
  fire: [".....r.....", "....rr.....", "....rrr..r.", ".r.rrrrr.r.", ".rrroorrrr.", "rrooooorrrr", "rrooyyoorr.", "rooyyyyoorr", "rooyyyyyoor", "rroyywwyorr", ".royywwyor.", "..ryywwyr.."],
};
const iconCache = {};
function icon(kind, m = "g", size = 24, label = "") {
  if (kind === "crown" && m === "m") kind = "master";
  const key = kind + m; if (!iconCache[key]) {
    const [, a, k, w] = METAL[m] || ["", "#46506e", "#333b55", "#59648a"], ink = { a, k, w, c: m === "g" ? "#ff5a7a" : "#8fd0ff", R: m === "" ? "#46506e" : "#ff4a5a", B: m === "" ? "#46506e" : "#4aa8ff", r: "#e03a2e", o: "#f58a2a", y: "#ffd84a" }, rows = ICON[kind], W = rows[0].length + 2, H = rows.length + 2, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    if (kind === "fire" && !m) Object.assign(ink, { r: "#333b55", o: "#46506e", y: "#59648a", w: "#59648a" }); else if (kind === "fire") ink.w = "#fffdf2";
    if (kind === "master") Object.assign(ink, m ? { w: "#fffdf2", y: "#ffd43c", o: "#c07c10", n: "#12205c", b: "#2f62cf", c: "#8fc4ff", Y: "#ffe66a", R: "#ff4a5a", P: "#b070f0", G: "#4fd070", S: "#3f8cff", W: "#fffdf2" } : Object.fromEntries([..."wyonbcYRPGSW"].map(k => [k, "yw".includes(k) ? "#59648a" : "no".includes(k) ? "#333b55" : "#46506e"])));
    const at = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== "."; for (let j = -1; j <= rows.length; j++) for (let i = -1; i < W - 1; i++) { const o = at(i, j); if (!o && !(at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))) continue; x.fillStyle = o ? ink[rows[j][i]] : "#0b0b1c"; x.fillRect(i + 1, j + 1, 1, 1); }
    iconCache[key] = [c.toDataURL(), W, H];
  }
  const [src, W, H] = iconCache[key]; return `<img class="ico" src="${src}" style="height:${size}px;width:${Math.round(size * W / H)}px" alt="${label}">`;
}

// ---- what has been won so far. pace is the running total of seconds and right answers across every daily
function paceOf(times) { const a = times.filter(t => t != null); return { secs: a.reduce((x, y) => x + y, 0), n: a.length }; }
const WON = { crowns: { m: 0, p: 0, g: 0, s: 0, b: 0, ...(store.get("crowns5", null) || (o => ({ m: o.g || 0, g: o.s || 0, s: o.b || 0 }))(store.get("crowns", {}))) }, bolts: { g: 0, s: 0, b: 0, ...store.get("bolts", {}) }, bestStreak: store.get("bestStreak", 0), days: store.get("days", 0), pace: store.get("pace", null) || paceOf((store.get("daily", null) || {}).times || []) };
function winDay(right, secs, streak, times) {
  const p = paceOf(times); WON.pace = { secs: WON.pace.secs + p.secs, n: WON.pace.n + p.n }; store.set("pace", WON.pace);
  const r = crownFor(right), b = boltFor(right >= SPEED_MIN ? secs : null); if (r) WON.crowns[r]++; if (b) WON.bolts[b]++; WON.days++; WON.bestStreak = Math.max(WON.bestStreak, streak);
  store.set("crowns5", WON.crowns); store.set("bolts", WON.bolts); store.set("days", WON.days); store.set("bestStreak", WON.bestStreak);
}
const paceNow = () => WON.pace.n ? WON.pace.secs / WON.pace.n : null;
const crownIcon = (m, won, size) => icon(m === "m" ? "master" : "crown", won ? m : "", size, METAL[m][0]);
const tally = won => CROWN_RULES.map(([m]) => `<span class="${won[m] ? "" : "none"}">${crownIcon(m, won[m], 22)}<b>${won[m]}</b></span>`).join("");

// ---- how a day compares. There is no server collecting scores, so this is a best guess at a typical player, not real people.
// right: about 9 of 15, give or take 2.9. speed: about 8.2 seconds per right answer, give or take 2.2.
const TYPICAL = { right: 9.2, rightSd: 2.9, secs: 8.2, secsSd: 2.2 };
const chance = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), p = .3989423 * Math.exp(-z * z / 2) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
const pct = z => Math.max(1, Math.min(99, Math.round(chance(z) * 100)));
const avg = times => { const a = times.filter(x => x != null); return a.length ? a.reduce((x, y) => x + y) / a.length : null; };
// every right answer is worth 1 point plus up to 1 more for speed, so the top of the curve is right AND fast
const worth = (right, secs) => right * (2 - Math.min(LIVE.seconds, secs ?? LIVE.seconds) / LIVE.seconds);
const overallZ = (right, secs) => { const T = TYPICAL, mid = worth(T.right, T.secs), sd = Math.hypot(T.rightSd * (2 - T.secs / LIVE.seconds), T.right * T.secsSd / LIVE.seconds); return (worth(right, secs) - mid) / sd; };
const speedZ = secs => (TYPICAL.secs - secs) / TYPICAL.secsSd;

// ---- the results page
const BANDS = ["#5b7cf0", "#35b8c8", "#5fd07a", "#ffd43c", "#ff943c", "#ff5a86"], SHARE = ["2%", "14%", "34%", "34%", "14%", "2%"]; // one color per step away from average, and how many people land there
const TIER = { m: "#7fb4ff", p: "#a8f0f0", g: "#ffd43c", s: "#c3c8d6", b: "#e08a4a" };
const tag = (x, y, text, w) => { const X = Math.max(w / 2 + 1, Math.min(319 - w / 2, x)); return `<rect x="${X - w / 2 - 2}" y="${y - 2}" width="${w + 4}" height="24" fill="#0b0b1c"/><rect x="${X - w / 2}" y="${y}" width="${w}" height="20" fill="#fffdf2"/><text x="${X}" y="${y + 16}" text-anchor="middle" class="tagt">${text}</text>`; };
// a bell curve in six colored steps. ticks: labels under -2, -1, 0, +1, +2. zones: medal ranges drawn under the axis
function bell(z, { you, ticks, low, high, zones = [] }) {
  const N = 80, w = 4, base = 142, X = v => (v + 3.2) / 6.4 * 320, at = Math.max(-3.05, Math.min(3.05, z)), x = Math.round(X(at)); let s = "";
  for (const y of [1, 2, 3, 4]) s += `<rect x="0" y="${base - y * 24}" width="320" height="1" fill="#ffffff" opacity=".13"/>`;
  for (let i = 0; i < N; i++) { const v = (i + .5) / N * 6.4 - 3.2, h = Math.max(3, Math.round(Math.exp(-v * v / 2) * 98 / 2) * 2), c = BANDS[Math.max(0, Math.min(5, Math.floor(v) + 3))]; s += `<rect x="${i * w}" y="${base - h}" width="${w}" height="${h}" fill="${c}" opacity="${v <= at ? 1 : .32}"/><rect x="${i * w}" y="${base - h}" width="${w}" height="3" fill="${v <= at ? "#fffdf2" : c}" opacity="${v <= at ? .85 : 1}"/>`; }
  SHARE.forEach((t, i) => { const v = [-2.55, -1.42, -.5, .5, 1.42, 2.55][i], tail = i === 0 || i === 5; if (Math.abs(X(v) - x) > 20) s += `<text x="${X(v)}" y="${tail ? base - 16 : base - 7}" text-anchor="middle" class="${tail ? "" : v <= at ? "in" : "dimin"}">${t}</text>`; });
  s += `<rect x="0" y="${base}" width="320" height="3" fill="#fffdf2"/>`;
  [-2, -1, 0, 1, 2].forEach((v, i) => { s += `<rect x="${X(v) - 1}" y="${base}" width="3" height="9" fill="#fffdf2"/><text x="${X(v)}" y="${base + 24}" text-anchor="middle" class="num">${ticks[i]}</text>`; });
  for (let y = 48; y < base; y += 8) s += `<rect x="159" y="${y}" width="2" height="4" fill="#0b0b1c" opacity=".7"/>`;
  s += `<text x="0" y="${base + 42}">${low}</text><text x="160" y="${base + 42}" text-anchor="middle">Average</text><text x="320" y="${base + 42}" text-anchor="end">${high}</text>`;
  zones.forEach(([a, b, m, t]) => { const p = Math.round(X(Math.max(-3.2, a))), q = Math.round(X(Math.min(3.2, b))); s += `<rect x="${p}" y="${base + 50}" width="${q - p - 2}" height="20" fill="${TIER[m]}"/><text x="${(p + q) / 2 - 1}" y="${base + 65}" text-anchor="middle" class="in">${t}</text>`; });
  s += `<rect x="${x - 4}" y="26" width="8" height="${base - 24}" fill="#0b0b1c"/><rect x="${x - 2}" y="26" width="4" height="${base - 26}" fill="#fffdf2"/>` + tag(x, 4, `You ${you}`, 40 + String(you).length * 10);
  return `<svg class="bell" viewBox="0 0 320 ${zones.length ? 214 : 190}" aria-hidden="true" shape-rendering="crispEdges">${s}</svg>`;
}
// how typical scores spread from 0 to 15, with the line underneath
function tenLine(right) {
  const STEP = 290 / ROUND, BW = STEP - 3, X = i => 15 + i * STEP, base = 92, share = Array.from({ length: ROUND + 1 }, (_, i) => (i === ROUND ? 1 : chance((i + .5 - TYPICAL.right) / TYPICAL.rightSd)) - (i ? chance((i - .5 - TYPICAL.right) / TYPICAL.rightSd) : 0)); let s = "";
  share.forEach((p, i) => { const m = crownFor(i), h = Math.max(3, Math.round(p * 620)); s += `<rect x="${X(i) - BW / 2}" y="${base - h}" width="${BW}" height="${h}" fill="${m ? TIER[m] : "#ff7a4a"}" opacity="${i === right ? 1 : .42}"/>${i === right ? `<rect x="${X(i) - BW / 2}" y="${base - h}" width="${BW}" height="3" fill="#fffdf2"/><text x="${Math.max(14, Math.min(306, X(i)))}" y="${base - h - 5}" text-anchor="middle" class="num">${Math.max(1, Math.round(p * 100))}%</text>` : ""}`; });
  s += `<rect x="12" y="103" width="296" height="8" fill="#0b0b1c"/><rect x="15" y="105" width="290" height="4" fill="#ffffff" opacity=".35"/><rect x="15" y="105" width="${right * STEP}" height="4" fill="#fffdf2"/>`;
  for (let i = 0; i <= ROUND; i++) s += `<rect x="${X(i) - 1.5}" y="101" width="3" height="12" fill="${i <= right ? "#fffdf2" : "#b08a8a"}"/>` + (i % 5 || Math.abs(i - right) < 2 ? "" : `<text x="${X(i)}" y="133" text-anchor="middle" class="num">${i}</text>`);
  s += `<rect x="${X(right) - 9}" y="97" width="18" height="20" fill="#0b0b1c"/><rect x="${X(right) - 6}" y="100" width="12" height="14" fill="#ffd43c"/>` + tag(X(right), 118, right, 24);
  for (const [a, b, m] of CROWN_RULES.map(([m, from], k) => [from, k ? CROWN_RULES[k - 1][1] - 1 : ROUND, m])) { icon("crown", m); s += `<rect x="${X(a) - BW / 2}" y="146" width="${(b - a) * STEP + BW}" height="24" fill="#0b0b1c" opacity=".55"/><rect x="${X(a) - BW / 2}" y="143" width="${(b - a) * STEP + BW}" height="4" fill="${TIER[m]}"/><image href="${iconCache[(m === "m" ? "master" : "crown") + m][0]}" x="${(X(a) + X(b)) / 2 - 10}" y="149" width="20" height="18.700" style="image-rendering:pixelated"/>`; }
  return `<svg class="bell" viewBox="0 0 320 172" role="img" aria-label="${right} of ${ROUND} right" shape-rendering="crispEdges">${s}<text x="0" y="163">Crowns</text></svg>`;
}
// one bar for each question, eight to a row: how long it took and which speed it earned
const PER = 8;
const eachQ = times => Array.from({ length: Math.ceil(ROUND / PER) }, (_, k) => barRow(times, k * PER)).join("");
function barRow(times, from) {
  const X = i => 54 + i * 35, base = 138, H = 122, top = Math.max(9, ...times.filter(t => t != null)), y = v => Math.round(base - v / top * H); let s = "", lines = "";
  for (let i = 0; i < PER && from + i < ROUND; i++) {
    const t = times[from + i], m = boltFor(t); s += `<text x="${X(i)}" y="${base + 20}" text-anchor="middle" class="num">${from + i + 1}</text>`;
    if (t == null) { s += [[0, 0], [4, 4], [8, 8], [12, 12], [12, 0], [8, 4], [4, 8], [0, 12]].map(([a, b]) => `<rect x="${X(i) - 8 + a}" y="${base - 22 + b}" width="4" height="4" fill="#ff5a6a"/>`).join(""); continue; }
    const h = Math.max(4, base - y(t)), tall = h > 26; s += `<rect x="${X(i) - 13}" y="${base - h - 2}" width="26" height="${h + 2}" fill="#0b0b1c"/><rect x="${X(i) - 11}" y="${base - h}" width="22" height="${h}" fill="${m ? TIER[m] : "#ff7a8a"}"/><rect x="${X(i) - 11}" y="${base - h}" width="22" height="3" fill="#ffffff" opacity=".6"/><text x="${X(i)}" y="${tall ? base - h + 18 : base - h - 6}" text-anchor="middle" class="${tall ? "in" : "num"} tiny">${t.toFixed(1)}</text>`;
  }
  for (const [m, v] of BOLT_RULES) { lines += `<text x="30" y="${y(v) + 5}" text-anchor="end" class="tiny" style="fill:${TIER[m]}">${v}s</text>`; for (let x = 33; x < 320; x += 8) lines += `<rect x="${x}" y="${y(v)}" width="4" height="2" fill="${TIER[m]}" opacity=".75"/>`; }
  return `<svg class="bell" viewBox="0 0 320 162" aria-hidden="true" shape-rendering="crispEdges">${lines}${s}<rect x="33" y="${base}" width="287" height="3" fill="#fffdf2"/></svg>`;
}
const facts = list => `<div class="facts">${list.map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join("")}</div>`;
const steps = z => Math.abs(z) < .15 ? "Right at average" : `${Math.abs(z).toFixed(1)} steps ${z > 0 ? "above" : "below"}`;
function dayCard({ correct, times = [], streak }) {
  const secs = avg(times), r = crownFor(correct), b = boltFor(correct >= SPEED_MIN ? secs : null), zAll = overallZ(correct, secs), all = pct(zAll), zs = secs == null ? 0 : speedZ(secs), fast = secs == null ? null : pct(zs), sec = secs == null ? "" : secs.toFixed(1), T = TYPICAL;
  const hits = times.filter(t => t != null), PT = 50 / ROUND, ptsRight = Math.round(correct * PT), ptsFast = Math.round(worth(correct, secs) * PT) - ptsRight, mid = worth(T.right, T.secs) * PT, sd = Math.hypot(T.rightSd * (2 - T.secs / LIVE.seconds), T.right * T.secsSd / LIVE.seconds) * PT, SZ = v => (T.secs - v) / T.secsSd;
  const won = [["crown", r, r === "m" ? "Masterpiece" : r ? `${METAL[r][0]} crown` : "No crown yet", `${correct} of ${ROUND} right`], ["bolt", b, b ? `${METAL[b][0]} speed` : "No speed yet", secs == null ? "Right answers only" : correct < SPEED_MIN ? `Needs ${SPEED_MIN} right` : `${sec} sec average`], ["fire", streak ? "g" : "", `${streak} day streak`, streak ? "Come back tomorrow" : "Starts today"]];
  return `<div class="won">${won.map(([k, m, t, s]) => `<div class="c-${k}">${icon(k, m, 62)}<b>${t}</b><small>${s}</small></div>`).join("")}</div>
    <section class="graph g-all"><h3><span>Overall</span><b>${all}%</b></h3><p>Right and fast together. You beat about ${all} in 100 typical players.</p>${bell(zAll, { you: ptsRight + ptsFast, ticks: [-2, -1, 0, 1, 2].map(v => Math.max(0, Math.round(mid + v * sd))), low: "Lower score", high: "Higher score" })}${facts([[ptsRight + ptsFast, "score out of 100"], [ptsRight, "from right answers"], [ptsFast, "from speed"]])}<p class="key">${steps(zAll)}. Each color is one step from average, with how many people land there.</p></section>
    <section class="graph g-fast"><h3><span>Speed</span><b>${fast == null ? "None" : fast + "%"}</b></h3>${fast == null ? `<p>Get one right to see your speed.</p>` : `<p>Right answers only. You were faster than about ${fast} in 100 typical players.</p>${bell(zs, { you: sec + "s", ticks: [-2, -1, 0, 1, 2].map(v => (T.secs - v * T.secsSd).toFixed(1) + "s"), low: "Slower", high: "Faster", zones: BOLT_RULES.map(([m, v], i) => [SZ(v), i ? SZ(BOLT_RULES[i - 1][1]) : 3.2, m, i ? v + "s" : `Under ${v}s`]).reverse() })}${facts([[sec + "s", "your average"], [Math.min(...hits).toFixed(1) + "s", "fastest"], [Math.max(...hits).toFixed(1) + "s", "slowest"]])}`}</section>
    <section class="graph g-each"><h3><span>Question by question</span></h3><p>Seconds for each right answer. An X is a miss.</p>${eachQ(times)}${facts(BOLT_RULES.map(([m, , how]) => [`${icon("bolt", m, 22)} ${hits.filter(t => boltFor(t) === m).length}`, { g: "under 5 sec", s: "5 to 6.5 sec", b: "6.5 to 8 sec" }[m]]))}</section>
    <section class="graph g-right"><h3><span>Right answers</span><b>${correct} of ${ROUND}</b></h3><p>${r === "m" ? "Every single one. A masterpiece." : (([m, n]) => `${n - correct} more for ${m === "m" ? "a Masterpiece" : `the ${METAL[m][0].toLowerCase()} crown`}.`)([...CROWN_RULES].reverse().find(x => x[1] > correct))} Bars show how often a typical player gets each score.</p>${tenLine(correct)}</section>
    <p class="fine">Percentages are estimates against a typical player, not live scores from other people.</p>`;
}

// ---- the man on the big button
const MEN = { scream: ["The Scream", "Your host, from Munch's painting"] };
const manImg = {}; let manNow = LIVE.man; if (!MEN[manNow]) manNow = "scream";
for (const k in MEN) { manImg[k] = new Image(); manImg[k].src = `men/${k}.png`; }
function setMan(k) { manNow = MEN[k] ? k : "scream"; $("hDaily").dataset.man = manNow; drawMan.f = -1; }
function drawMan(t, still) {
  const im = manImg[manNow], c = $("man"); if (!im.complete || !im.naturalWidth || !c.offsetParent) return; const n = im.naturalHeight;
  // the host mostly rests, blinks now and then, and lets out a scream every few seconds
  const u = t % 7, f = still ? 0 : manNow !== "scream" ? Math.floor(t * 3) % 8 : u < 2.6 ? [2, 3, 4, 5, 6, 4, 6, 4, 6, 5, 3, 2][Math.min(11, Math.floor(u * 4.6))] : u % 2.3 < .14 ? 1 : 0;
  if (f === drawMan.f) return; drawMan.f = f; if (c.width !== n) c.width = c.height = n; const x = c.getContext("2d"); x.clearRect(0, 0, n, n); x.drawImage(im, f * n, 0, n, n, 0, 0, n, n);
}
