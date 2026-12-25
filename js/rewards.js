// Rewards and day results: a streak for days in a row, crowns for right answers, bolts for speed, and the two bell curves.
const METAL = { m: ["Masterpiece", "#7fb4ff", "#1c3a9c", "#ffffff"], p: ["Platinum", "#a8f0f0", "#3c93a8", "#ffffff"], g: ["Gold", "#ffd43c", "#c07c10", "#fff6c0"], s: ["Silver", "#c3c8d6", "#666d82", "#ffffff"], b: ["Bronze", "#e08a4a", "#8a4418", "#ffd2ac"] };
const CROWN_RULES = [["m", 12, "12"], ["p", 10, "10 or 11"], ["g", 8, "8 or 9"], ["s", 6, "6 or 7"], ["b", 4, "4 or 5"]], POINTS = 10;
const BOLT_RULES = [["g", 5, "under 5 seconds"], ["s", 6.5, "under 6.5 seconds"], ["b", 8, "under 8 seconds"]];
const SPEED_MIN = 6; // right answers needed before a day gets a speed rating, so one lucky fast answer is not enough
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
    const [, a, k, w] = METAL[m] || ["", "#46506e", "#333b55", "#59648a"], ink = { a, k, w, c: m === "g" ? "#ff5a7a" : m ? "#8fd0ff" : "#59648a", R: m === "" ? "#46506e" : "#ff4a5a", B: m === "" ? "#46506e" : "#4aa8ff", r: "#e03a2e", o: "#f58a2a", y: "#ffd84a" }, rows = ICON[kind], W = rows[0].length + 2, H = rows.length + 2, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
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
// right: about 7.4 of 12, give or take 2.4. speed: about 7.4 seconds per right answer, give or take 1.9.
const TYPICAL = { right: 7.4, rightSd: 2.4, secs: 7.4, secsSd: 1.9 };
const chance = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), p = .3989423 * Math.exp(-z * z / 2) * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
const pct = z => Math.max(1, Math.min(99, Math.round(chance(z) * 100)));
const avg = times => { const a = times.filter(x => x != null); return a.length ? a.reduce((x, y) => x + y) / a.length : null; };
const rightZ = right => (right - TYPICAL.right) / TYPICAL.rightSd;
const speedZ = secs => (TYPICAL.secs - secs) / TYPICAL.secsSd;

// ---- the results page
const TIER = { m: "#7fb4ff", p: "#a8f0f0", g: "#ffd43c", s: "#c3c8d6", b: "#e08a4a" };
// a block with its corners nipped off by one small pixel, the only pixel look the graphs keep besides fine steps
const nip = (x, y, w, h, fill, more = "") => { const c = Math.min(2, w / 2, h / 2); return `<path d="M${x + c} ${y}H${x + w - c}V${y + c}H${x + w}V${y + h - c}H${x + w - c}V${y + h}H${x + c}V${y + h - c}H${x}V${y + c}H${x + c}Z" fill="${fill}" ${more}/>`; };
const tag = (x, y, text) => { const w = String(text).length * 8.2 + 14, X = Math.max(w / 2 + 2, Math.min(318 - w / 2, x)); return nip(X - w / 2 - 2, y - 2, w + 4, 28, "#0b0b1c") + nip(X - w / 2, y, w, 24, "#fffdf2") + `<text x="${X}" y="${y + 18}" text-anchor="middle" class="tagt">${text}</text>`; };
// a low bell curve in two colors: the players you beat, and the rest. A plain marker stands where you are. zones: medal ranges under the axis
function bell(z, zones = []) {
  const w = 2, base = 84, tall = 70, X = v => (v + 3.2) / 6.4 * 320, x = Math.round(X(Math.max(-3.05, Math.min(3.05, z))) / w) * w, H = px => Math.max(2, Math.round(Math.exp(-(((px / 320 * 6.4 - 3.2)) ** 2) / 2) * tall)); let s = "";
  for (const [p, q, more] of [[0, x, 'fill="var(--rim)"'], [x, 320, 'fill="#fffdf2" opacity=".2"']]) { let d = `M${p} ${base}`; for (let k = p; k < q; k += w) d += `V${base - H(k + w / 2)}H${k + w}`; s += `<path d="${d}V${base}Z" ${more}/>`; }
  s += `<rect x="0" y="${base}" width="320" height="3" fill="#fffdf2"/>`;
  zones.forEach(([a, b, m, t]) => { const p = Math.round(X(Math.max(-3.2, a))), q = Math.round(X(Math.min(3.2, b))); s += nip(p, base + 12, q - p - 2, 24, TIER[m]) + `<text x="${(p + q) / 2 - 1}" y="${base + 29}" text-anchor="middle" class="in tiny">${t}</text>`; });
  s += `<rect x="${x - 3}" y="8" width="6" height="${base - 8}" fill="#0b0b1c"/><rect x="${x - 1}" y="8" width="2" height="${base - 8}" fill="#fffdf2"/>` + nip(x - 7, 0, 14, 14, "#0b0b1c") + nip(x - 5, 2, 10, 10, "#fffdf2");
  return `<svg class="bell" viewBox="0 0 320 ${base + (zones.length ? 38 : 4)}" aria-hidden="true" shape-rendering="crispEdges">${s}</svg>`;
}
// how often a typical player gets each score, with yours lit up and the crowns underneath
function tenLine(right) {
  const STEP = 320 / (ROUND + 1), BW = Math.round(STEP) - 5, X = i => Math.round((i + .5) * STEP), base = 134, share = Array.from({ length: ROUND + 1 }, (_, i) => (i === ROUND ? 1 : chance((i + .5 - TYPICAL.right) / TYPICAL.rightSd)) - (i ? chance((i - .5 - TYPICAL.right) / TYPICAL.rightSd) : 0)); let s = "";
  share.forEach((p, i) => { const m = crownFor(i), h = Math.max(4, Math.min(96, Math.round(p * 560))), me = i === right; s += `<g class="col" data-i="${i}">${(me ? nip(X(i) - BW / 2 - 2, base - h - 2, BW + 4, h + 4, "#fffdf2") : "") + nip(X(i) - BW / 2, base - h, BW, h, m ? TIER[m] : "#ff7a4a", `opacity="${me ? 1 : .5}"`)}</g>` + `<text x="${X(i)}" y="${base + 21}" text-anchor="middle" class="${me ? "num me" : "tiny"}">${i}</text>`; if (me) s += `<rect x="${X(i) - 3}" y="28" width="6" height="${base - h - 30}" fill="#0b0b1c"/><rect x="${X(i) - 1}" y="28" width="2" height="${base - h - 30}" fill="#fffdf2"/>` + tag(X(i), 4, `You ${right}`); });
  s += `<rect x="0" y="${base}" width="320" height="3" fill="#fffdf2"/>`;
  for (const [a, b, m] of CROWN_RULES.map(([m, from], k) => [from, k ? CROWN_RULES[k - 1][1] - 1 : ROUND, m])) { icon("crown", m); const p = X(a) - BW / 2, w = X(b) - X(a) + BW; s += nip(p, 162, w, 30, "#0b0b1c", `opacity=".6"`) + `<rect x="${p}" y="162" width="${w}" height="4" fill="${TIER[m]}"/><image href="${iconCache[(m === "m" ? "master" : "crown") + m][0]}" x="${(X(a) + X(b)) / 2 - 10}" y="169" width="20" height="18.700" style="image-rendering:pixelated"/>`; }
  return `<svg class="bell" viewBox="0 0 320 194" role="img" aria-label="${right} of ${ROUND} right" shape-rendering="crispEdges">${s}<text x="0" y="183">Crowns</text></svg>`;
}
// one line for each question: how long it took, colored by the speed it earned
function eachQ(times) {
  const ROW = 23, L = 30, W = 236, top = Math.max(10, ...times.filter(t => t != null)); let s = "";
  for (let i = 0; i < ROUND; i++) {
    const t = times[i], y = i * ROW, m = boltFor(t), w = t == null ? 0 : Math.max(6, Math.round(t / top * W)); s += `<text x="20" y="${y + 16}" text-anchor="end" class="num">${i + 1}</text>` + nip(L, y + 2, W, 17, "#0b0b1c", `opacity=".35"`);
    s += t == null ? `<text x="${L + 8}" y="${y + 16}" class="miss">Missed</text>` : nip(L, y + 2, w, 17, m ? TIER[m] : "#ff7a8a") + `<text x="318" y="${y + 16}" text-anchor="end" class="num">${t.toFixed(1)}s</text>`;
  }
  return `<svg class="bell" viewBox="0 0 320 ${ROUND * ROW}" aria-hidden="true" shape-rendering="crispEdges">${s}</svg>`;
}
document.addEventListener("click", e => { const on = s => e.target.closest?.(s); if ($("end").classList.contains("hidden") || on("footer")) return; if (pouring && e.timeStamp > pouring.at) pouring.end(); if (on("#seeAll")) return seeResults(); if (slamTimers.length && e.timeStamp > slamAt) clearSlams(); /* not the click that ended the round */ });
const facts = list => `<div class="facts">${list.map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join("")}</div>`;
const better = z => `Better than ${pct(z)}% of players.`;
function dayCard({ correct, times = [], streak, from = null }) {
  const secs = avg(times), r = crownFor(correct), b = boltFor(correct >= SPEED_MIN ? secs : null), sec = secs == null ? "" : secs.toFixed(1), hits = times.filter(t => t != null);
  const won = [["crown", r, r === "m" ? "Masterpiece" : r ? `${METAL[r][0]} crown` : "No crown yet", `${correct} of ${ROUND} right`], ["bolt", b, b ? `${METAL[b][0]} speed` : "No speed yet", secs == null ? "Right answers only" : correct < SPEED_MIN ? `Needs ${SPEED_MIN} right` : `${sec} sec average`], ["fire", streak ? "g" : "", `${streak} day streak`, streak ? "Come back tomorrow" : "Starts today"]];
  const tile = (k, m, t, s) => `<div class="c-${k}" data-k="${k}" data-m="${m}"><canvas class="tsky" data-tint="${k}" width="60" height="64" aria-hidden="true"></canvas><span class="spot">${icon(k, m, 62)}</span><b>${t}</b><small>${s}</small></div>`;
  return `<div class="won starry">${won.map(w => tile(...w)).join("")}</div>
    <div id="shareAt"></div><button class="btn" id="seeAll" type="button" aria-expanded="false" aria-controls="dayMore"><span>See results</span><i aria-hidden="true"></i></button>
    <div id="dayMore" class="hidden"><section class="graph g-right" data-m="${r}"><h3><span>Right answers</span><b>${correct} of ${ROUND}</b></h3><p>${better(rightZ(correct))}</p>${tenLine(correct)}</section>${levelCard(from ?? P.xp, from == null ? null : dayPoints(correct, streak), streakSays(streak), correct)}${secs == null ? "" : `<section class="graph g-fast" id="speedChart"><h3><span>Your speed</span></h3><p>${better(speedZ(secs))}</p><div class="pace"><b>${sec}s</b><span>Fastest ${Math.min(...hits).toFixed(1)}s<br>Slowest ${Math.max(...hits).toFixed(1)}s</span></div>${bell(speedZ(secs), BOLT_RULES.map(([m, v], i) => [speedZ(v), i ? speedZ(BOLT_RULES[i - 1][1]) : 3.2, m, i ? v + "s" : `Under ${v}s`]).reverse())}</section>`}<section class="graph g-each"><h3><span>Question by question</span></h3><p>Seconds for each right answer. Shorter is faster. Pink is 8 seconds or more.</p>${eachQ(times)}${facts(BOLT_RULES.map(([m, , how]) => [`${icon("bolt", m, 22)} ${hits.filter(t => boltFor(t) === m).length}`, { g: "under 5 sec", s: "5 to 6.5 sec", b: "6.5 to 8 sec" }[m]]))}</section>
    <p class="fine">Player comparisons are estimates, not live scores.</p><section class="graph g-ans hidden" id="dayAns"><h3><span>Your answers</span></h3><ol class="recap" id="dayRecap"></ol></section></div>`;
}

// ---- the end of a round. The crown, the bolt and the flame pop up big and slam into the empty spots in their tiles, and the tiles turn into Starry Nights. A click skips to the end. See results is what sends the golden line down
const SLAM = 750, FOLD = 1100, SPARKS = { crown: m => [METAL[m][1], METAL[m][3], METAL[m][2], "#ffd43c"], bolt: m => [METAL[m][1], METAL[m][3], "#fffdf2"], fire: () => ["#e03a2e", "#f58a2a", "#ffd84a", "#fffdf2"] }, GOLDS = ["#c9962e", "#ffd43c", "#fff0b0", "#8a641e"];
let slamTimers = [], growing = null, slamAt = 0;
function clearSlams() { slamTimers.forEach(clearTimeout); slamTimers = []; $("slams")?.remove(); document.querySelectorAll("#day .won > *").forEach(e => e.classList.remove("empty")); $("day").querySelector(".won")?.classList.add("starry"); growing?.stop(); }
function sparkBox() { let box = $("slams"); if (!box) { box = document.createElement("div"); box.id = "slams"; box.setAttribute("aria-hidden", "true"); document.body.appendChild(box); } return box; }
const cardOf = () => $("day").closest(".tile");
function slamWins() {
  clearSlams(); if (calm) return; const tiles = [...document.querySelectorAll("#day .won > *")].map(el => ({ el, ico: el.querySelector(".ico"), kind: el.dataset.k, m: el.dataset.m })).filter(x => x.m); if (!tiles.length) return;
  slamAt = performance.now(); tiles[0].el.parentNode.classList.remove("starry"); tiles.forEach(x => x.el.classList.add("empty")); const box = sparkBox();
  const later = (f, ms) => slamTimers.push(setTimeout(() => $("end").classList.contains("hidden") || !tiles[0].el.isConnected ? clearSlams() : f(), ms));
  later(() => { // the page has to stop sliding first
    const wait = Math.max(0, slideEnd - performance.now()) + 60, low = tiles[0].el.getBoundingClientRect().bottom + scrollY + 26 - innerHeight; if (low > scrollY) later(() => scrollTo({ top: low, behavior: "smooth" }), Math.max(0, wait - 350));
    const go = wait + (low > scrollY ? 250 : 0); tiles.forEach((x, k) => later(() => slam(x, box), go + k * SLAM)); later(() => tiles[0].el.parentNode.classList.add("starry"), go + tiles.length * SLAM + 30); later(clearSlams, go + tiles.length * SLAM + 1100);
  }, 0);
}
// The card can stand cut off at any height, with its golden bottom edge drawn there, and that edge can travel. Whatever is under the card moves along with it.
// The edge is a loose swarm of golden pixels, thick at the bar with only a few strays, that settles into the frame when it lands
function grow(card, from) {
  let y = from(), raf = 0, over = false; const line = document.createElement("canvas"), box = sparkBox(), CELL = 4, ROWS = 24, side = Math.min(30, Math.floor(card.getBoundingClientRect().left)), cols = Math.floor((card.offsetWidth + side * 2) / CELL), wave = Array.from({ length: cols }, () => Math.random() * 3 - 1.5); line.className = "goldline"; line.width = cols; line.height = ROWS; line.style.width = `${cols * CELL}px`; line.style.height = `${ROWS * CELL}px`; box.appendChild(line);
  const swarm = wild => { // about a third of the cells change each time: it fizzes without flashing
    const x = line.getContext("2d"), rim = side / CELL, all = !line.dataset.on; line.dataset.on = 1;
    for (let c = 0; c < cols; c++) {
      wave[c] = Math.max(-1.6, Math.min(1.6, wave[c] + Math.random() * 1.6 - .8)); const out = Math.max(0, rim - c, c - (cols - 1 - rim)), mid = ROWS / 2 + wave[c] * wild;
      for (let y = 0; y < ROWS; y++) { if (!all && Math.random() > .3) continue; x.clearRect(c, y, 1, 1); const d = Math.abs(y - mid), odds = (d < 3.4 ? .95 : Math.exp(-(d - 3.4) / (.5 + .5 * wild)) * .55) * Math.exp(-out / 2); if (Math.random() < odds) { x.fillStyle = Math.random() < .1 ? "#fffdf2" : GOLDS[Math.floor(Math.random() * 4)]; x.fillRect(c, y, 1, 1); } }
    }
  };
  const place = (v, deep = 6) => { y = v; const cut = card.offsetHeight - v; const r = card.getBoundingClientRect(); line.style.transform = `translate(${r.left + scrollX - side}px, ${r.top + scrollY + v - ROWS * CELL / 2}px)`; card.style.clipPath = `inset(-40px -40px ${cut - deep}px -40px)`; card.style.marginBottom = `${24 - cut}px`; };
  const fleck = (x, n, wide, drop) => { const r = card.getBoundingClientRect(); for (let k = 0; k < n; k++) { const e = document.createElement("i"), z = 4 + 3 * Math.floor(Math.random() * 3), X = r.left + scrollX + 14 + Math.random() * (r.width - 40), Y = r.top + scrollY + y, dx = (Math.random() - .5) * wide, dy = drop * (.3 + Math.random()); e.style.cssText = `width:${z}px;height:${z}px;background:${GOLDS[Math.floor(Math.random() * 3)]};box-shadow:0 0 0 2px #0b0b1c80`; box.appendChild(e); e.animate([{ transform: `translate(${X}px, ${Y}px)`, opacity: 1 }, { transform: `translate(${X + dx}px, ${Y + dy * .3}px)`, opacity: 1, offset: .4 }, { transform: `translate(${X + dx * 1.3}px, ${Y + dy}px) scale(.4)`, opacity: 0 }], { duration: 500 + Math.random() * 400, easing: "steps(9, end)", fill: "both" }).onfinish = () => e.remove(); } };
  const stop = () => { if (over) return; over = true; cancelAnimationFrame(raf); line.remove(); card.style.clipPath = card.style.marginBottom = ""; if (growing === me) growing = null; };
  const me = { stop, at: () => y, run(to, ms, done) {
    const a = y, t0 = performance.now(), melt = 300; let last = 0;
    fleck(null, 10, 40, 34); tone(880, .3, "square", .05, 0, 220); tone(220, ms / 1000, "triangle", .04, .2, 660);
    const step = now => {
      if (over || !card.isConnected) return stop(); const b = to(), p = Math.max(0, Math.min(1, (now - t0 - melt) / ms)), e = p < .1 ? p * p * 5 : p - .05, v = a + (b - a) * e / .95; place(p < 1 ? v : b);
      if (now - last > 55) { last = now; const wild = Math.min(1, (now - t0) / melt, (1 - p) * 6); swarm(wild); if (Math.random() < .5) fleck(null, 1, 24, 34); }
      if (p < 1) return raf = requestAnimationFrame(step); stop(); fleck(null, 10, 40, 30); tone(130, .16, "triangle", .16, 0, 60); tone(1047, .16, "triangle", .07, .03); done?.();
    }; raf = requestAnimationFrame(step);
  } }; return me;
}
function seeResults() { // opens the rest of the results, or folds them away again
  const more = $("dayMore"), b = $("seeAll"), card = cardOf(), open = b.getAttribute("aria-expanded") !== "true", was = card.offsetHeight; clearSlams(); b.setAttribute("aria-expanded", String(open)); b.querySelector("span").textContent = open ? "Hide results" : "See results"; b.classList.toggle("up", open);
  if (calm) return void more.classList.toggle("hidden", !open), open && dayPour();
  if (open) { more.classList.remove("hidden"); growing = grow(card, () => was); scrollBy({ top: b.getBoundingClientRect().top - Math.min(110, innerHeight * .16), behavior: "smooth" }); growing.run(() => card.offsetHeight, Math.max(3200, Math.min(5500, (card.offsetHeight - was) * 3.2)), () => setTimeout(clearSlams, 950)); dayPour(growing); return; }
  more.classList.add("hidden"); const small = card.offsetHeight; more.classList.remove("hidden"); growing = grow(card, () => was); growing.run(() => small, FOLD, () => { more.classList.add("hidden"); setTimeout(clearSlams, 950); });
}
function slam({ el, ico, kind, m }, box) {
  const r = ico.getBoundingClientRect(), x1 = r.left + scrollX + r.width / 2, y1 = r.top + scrollY + r.height / 2, x0 = innerWidth / 2 + scrollX, tall = Math.max(130, Math.min(innerWidth * .56, 300, el.getBoundingClientRect().top - 34)), y0 = Math.max(tall / 2 + 20, el.getBoundingClientRect().top - tall / 2 - 12) + scrollY, big = tall / r.height, c = ico.cloneNode(); /* big and above the tiles, so the empty spots stay in view */ box.appendChild(c);
  const at = (x, y, z, turn = 0) => `translate(${x - r.width / 2}px, ${y - r.height / 2}px) rotate(${turn}deg) scale(${z})`;
  tone(330, .1, "square", .05, 0, 880);
  c.animate([{ transform: at(x0, y0, big * .1, -14), opacity: 0 }, { transform: at(x0, y0, big * 1.14, 5), opacity: 1, offset: .15, easing: "ease-out" }, { transform: at(x0, y0, big, 0), offset: .23, easing: "ease-in-out" }, { transform: at(x0, y0 - 8, big * 1.03, 2), offset: .5, easing: "ease-in-out" }, { transform: at(x0, y0 - 26, big * 1.12, -5), offset: .76, easing: "cubic-bezier(.7, 0, 1, .6)" }, { transform: at(x1, y1, 1, 0), opacity: 1 }], { duration: SLAM, fill: "both" }).onfinish = () => {
    c.remove(); if (!el.isConnected) return; el.classList.remove("empty"); ico.animate([{ transform: "scale(1.5, .55)" }, { transform: "scale(.85, 1.25)" }, { transform: "scale(1.08, .95)" }, { transform: "none" }], { duration: 230 });
    el.animate([{ transform: "translateY(9px) scale(.95)", filter: "brightness(2.2)" }, { transform: "translateY(-4px) scale(1.03)", filter: "brightness(1.3)", offset: .45 }, { transform: "none", filter: "none" }], { duration: 240 });
    el.closest(".tile").animate([0, 6, -4, 2, 0].map(y => ({ translate: `0 ${y}px` })), { duration: 200 }); tone(120, .2, "square", .13, 0, 38); tone(70, .24, "triangle", .3, 0, 36); tone({ crown: 1047, bolt: 1319, fire: 1568 }[kind], .22, "triangle", .1, .03);
    sparks(kind, m, x1, y1, box, 950);
  };
}
function sparks(kind, m, x, y, box, ms) { // gems and glints fly off the crown, streaks off the bolt, embers off the flame
  const cols = SPARKS[kind](m), n = 36, fly = (e, frames, t) => { box.appendChild(e); e.animate(frames, { duration: t, easing: "cubic-bezier(.15, .7, .5, 1)", fill: "both" }).onfinish = () => e.remove(); };
  const ring = document.createElement("i"); ring.style.cssText = `width:60px;height:60px;margin:-30px;border:6px solid ${cols[0]}`; fly(ring, [{ transform: `translate(${x}px, ${y}px) rotate(45deg) scale(.5)`, opacity: 1 }, { transform: `translate(${x}px, ${y}px) rotate(45deg) scale(2.6)`, opacity: 0 }], ms * .7);
  for (let k = 0; k < n; k++) {
    const e = document.createElement("i"), a = (k + Math.random() * .8) / n * Math.PI * 2, far = 60 + Math.random() * 95, z = 4 + Math.floor(Math.random() * 3) * 3, dx = Math.cos(a) * far, dy = Math.sin(a) * far, up = kind === "fire" ? -70 - Math.random() * 70 : kind === "crown" ? 34 : 0, turn = kind === "bolt" ? a * 180 / Math.PI : 0, w = kind === "bolt" ? z * 3.4 : z;
    e.style.cssText = `width:${w}px;height:${z}px;margin:${-z / 2}px ${-w / 2}px;background:${cols[k % cols.length]};` + (kind === "crown" && k % 3 === 0 ? `background:none;width:4px;height:4px;box-shadow:0 0 0 2px #fffdf2, 6px 0 ${cols[0]}, -6px 0 ${cols[0]}, 0 6px ${cols[0]}, 0 -6px ${cols[0]};` : "box-shadow:0 0 0 2px #0b0b1c90;");
    fly(e, [{ transform: `translate(${x + dx * .15}px, ${y + dy * .15}px) rotate(${turn}deg)`, opacity: 1 }, { transform: `translate(${x + dx * .8}px, ${y + dy * .8 + up * .4}px) rotate(${turn}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${x + dx}px, ${y + dy + up}px) rotate(${turn}deg) scale(.3)`, opacity: 0 }], ms * (.7 + Math.random() * .3));
  }
}

// ---- the level-up bar. After a daily the graph's bars break off and fly into it, after an Unlimited run the total does
const rankSays = li => li.top ? "Top rank" : `${li.into.toLocaleString("en-US")} / ${li.need.toLocaleString("en-US")} points`;
const times = x => x === 2 ? "double points" : `×${x} points`;
const streakSays = streak => streak > 10 ? `Your ${streak} day streak pays ${times(2)}. Keep it going!` : `${streak > 1 ? `Your ${streak} day streak pays ${times(streakTimes(streak))}. ` : ""}Come back tomorrow for ${times(streakTimes(streak + 1))}.`;
// flies: how many pieces carry the points over, when it isn't one each
const levelCard = (xp, gain, note = "", flies = 0) => { const li = levelInfo(xp); return `<section class="graph g-level" data-from="${xp}" data-gain="${gain ?? ""}" data-flies="${flies}"><h3><span class="lname">${title(li.l)}</span><b class="lgain">${gain == null ? "" : `+${gain}`}</b></h3><div class="lbar"><i style="width:${li.part * 100}%"></i></div><p class="lsays">Rank ${li.l}: ${rankSays(li)}</p>${note && gain != null ? `<p class="lnote">${note}</p>` : ""}</section>`; };
let pouring = null;
// from: the element each point flies out of, by number. The points are already saved, so leaving or tapping only skips the show
function pour(card, source, wide) {
  pouring?.end(); const from = +card.dataset.from, gain = +card.dataset.gain, bar = card.querySelector(".lbar"), fill = bar.firstElementChild; card.dataset.gain = ""; if (!gain) return;
  const n = +card.dataset.flies || Math.min(gain, 40), at = k => from + Math.round(gain * k / n), GAP = Math.max(45, Math.min(170, 2600 / n)), FLY = 640, timers = [], box = document.createElement("div"); box.className = "slams"; box.setAttribute("aria-hidden", "true"); document.body.appendChild(box);
  const put = xp => { const li = levelInfo(xp), was = +fill.dataset.l || levelInfo(from).l; fill.dataset.l = li.l; fill.style.width = `${li.part * 100}%`; card.querySelector(".lname").textContent = title(li.l); card.querySelector(".lsays").textContent = `Rank ${li.l}: ${rankSays(li)}`; if (li.l > was) card.classList.add("up"); return li.l > was; };
  if (put(from), calm) { put(from + gain); box.remove(); return; }
  const me = pouring = { at: performance.now(), end() { if (pouring === me) pouring = null; timers.forEach(clearTimeout); box.remove(); document.querySelectorAll(".col.gone").forEach(c => c.classList.remove("gone")); put(from + gain); } };
  const gone = () => !card.isConnected || $("end").classList.contains("hidden") || card.offsetParent === null, later = (f, ms) => timers.push(setTimeout(() => gone() ? me.end() : f(), ms));
  const launch = k => {
    const el = source(k), a = el.getBoundingClientRect(), b = bar.getBoundingClientRect(), W = wide ? Math.min(26, a.width) : a.width, H = wide ? 26 : a.height, x0 = a.left + scrollX + (wide ? Math.random() * Math.max(0, a.width - W) : 0), y0 = a.top + scrollY + (wide ? a.height / 2 - 13 : 0), x1 = b.left + scrollX + b.width * Math.max(.03, levelInfo(at(k)).part) - W / 2, y1 = b.top + scrollY + b.height / 2 - H / 2, up = 26 + Math.random() * 26, e = document.createElement("i"), small = 14 / Math.max(W, H);
    const ink = wide ? ["#ffd43c", "#fff0b0", "#cf9cff"][k % 3] : el.querySelector("path:last-of-type").getAttribute("fill"); e.style.cssText = `width:${W}px;height:${H}px;background:${ink};box-shadow:0 0 0 2px #0b0b1c, inset 0 3px 0 #ffffff80`; box.appendChild(e); if (!wide) el.classList.add("gone");
    const go = (x, y, sx, sy) => `translate(${x}px, ${y}px) scale(${sx}, ${sy})`; tone(300 + k * 26, .09, "square", .035, 0, 520 + k * 26);
    e.animate([{ transform: go(x0, y0, 1, 1) }, { transform: go(x0, y0 + 4, 1.15, .86), offset: .14, easing: "ease-out" }, { transform: go(x0 + (x1 - x0) * .25, y0 - up, .8, 1.1), offset: .5, easing: "cubic-bezier(.6, 0, 1, .7)" }, { transform: go(x1, y1, small * 1.6, small) }], { duration: FLY, fill: "both" }).onfinish = () => { if (pouring !== me) return; e.remove(); if (gone()) return me.end(); land(k, x1 + W / 2, y1 + H / 2, ink); };
  };
  const land = (k, x, y, ink) => {
    const up = put(at(k)); tone(520 + k % 24 * 42, .1, "triangle", .1); bar.animate([{ filter: "brightness(1.9)", transform: "scaleY(1.22)" }, { filter: "none", transform: "none" }], { duration: 170, easing: "steps(4, end)" });
    const bits = up ? 34 : 6; for (let j = 0; j < bits; j++) { const s = document.createElement("i"), a = Math.random() * Math.PI * 2, far = (up ? 50 : 16) + Math.random() * (up ? 120 : 26), z = 4 + 3 * Math.floor(Math.random() * 2); s.style.cssText = `width:${z}px;height:${z}px;background:${up ? GOLDS[j % 3] : ink};box-shadow:0 0 0 2px #0b0b1c80`; box.appendChild(s); s.animate([{ transform: `translate(${x}px, ${y}px)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * far}px, ${y + Math.sin(a) * far * .7}px) scale(.4)`, opacity: 0 }], { duration: up ? 800 : 360, easing: "steps(9, end)", fill: "both" }).onfinish = () => s.remove(); }
    if (up) { sfx.fanfare(); card.animate([{ filter: "brightness(1.8)", scale: 1.03 }, { filter: "none", scale: 1 }], { duration: 380, easing: "steps(6, end)" }); }
    if (k === n) { document.querySelectorAll(".col.gone").forEach(c => c.classList.remove("gone")); later(me.end, 900); }
  };
  const low = card.getBoundingClientRect().bottom + 20 - innerHeight; if (low > 0) scrollBy({ top: low, behavior: "smooth" }); // the whole bar has to be in view first
  for (let k = 1; k <= n; k++) later(() => launch(k), (low > 0 ? 450 : 120) + k * GAP);
}
function dayPour(line) { // waits until the golden line has passed the bar
  const card = document.querySelector("#day .g-level"); if (!card?.dataset.gain) return; const go = () => pour(card, k => document.querySelector(`#day .col[data-i="${k}"]`)); if (!line) return go();
  const wait = () => { if (!card.isConnected || card.offsetParent === null) return; if (line === growing && line.at() < card.getBoundingClientRect().bottom - cardOf().getBoundingClientRect().top + 50) return requestAnimationFrame(wait); go(); }; wait();
}
// ---- the end of an Unlimited run: the total, the level-up bar, and a little pixel tile for every question
const TICK = { ok: ["#1f8f4a", "#5fe08a", [[2, 5], [3, 6], [4, 7], [5, 6], [6, 5], [7, 4], [8, 3], [2, 6], [3, 7], [4, 8], [5, 7], [6, 6], [7, 5], [8, 4]]], no: ["#a3263a", "#ff7a8a", [3, 4, 5, 6, 7].flatMap(k => [[k, k], [10 - k, k]])] };
const tickTile = ok => { const [a, b, dots] = TICK[ok ? "ok" : "no"]; return `<svg viewBox="0 0 11 11" role="img" aria-label="${ok ? "Right" : "Wrong"}" shape-rendering="crispEdges"><path fill="#0b0b1c" d="M1 0H10V1H11V10H10V11H1V10H0V1H1Z"/><path fill="${a}" d="M1 1H10V10H1Z"/><path fill="${b}" d="M1 1H10V2H1Z"/>${dots.map(([x, y]) => `<path fill="#fffdf2" d="M${x} ${y}h1v1h-1z"/>`).join("")}</svg>`; };
function runCard(grid, from, score) {
  const oks = grid.map(g => !/🟥|⬛/u.test(g)), n = oks.filter(Boolean).length; $("finalScore").textContent = score.toLocaleString("en-US"); $("grid").innerHTML = oks.map(tickTile).join(""); $("runLevel").innerHTML = levelCard(from, runPoints(score));
  setTimeout(() => { if (!$("end").classList.contains("hidden") && !$("run").classList.contains("hidden")) pour($("runLevel").firstElementChild, () => $("finalScore").firstElementChild || $("finalScore"), true); }, calm ? 0 : Math.max(0, slideEnd - performance.now()) + 700);
}

// ---- the man on the big button
const manImg = new Image(); manImg.src = "images/men/scream.png";
function drawMan(t, still) {
  const im = manImg, c = $("man"); if (!im.complete || !im.naturalWidth || !c.offsetParent) return; const n = im.naturalHeight;
  // the host mostly rests, blinks now and then, and lets out a scream every few seconds
  const u = t % 7, f = still ? 0 : u < 2.6 ? [2, 3, 4, 5, 6, 4, 6, 4, 6, 5, 3, 2][Math.min(11, Math.floor(u * 4.6))] : u % 2.3 < .14 ? 1 : 0;
  if (f === drawMan.f) return; drawMan.f = f; if (c.width !== n) c.width = c.height = n; const x = c.getContext("2d"); x.clearRect(0, 0, n, n); x.drawImage(im, f * n, 0, n, n, 0, 0, n, n);
}
