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
  ["speed", "⚡", "Right in under 4 seconds"], ["streak3", "📅", "3-day streak"], ["streak7", "🏆", "7-day streak"], ["golden", "🌟", "Struck gold"],
  ["endless15", "🌀", "15 right in Unlimited"], ["lvl5", "🧠", "Reach rank 5"], ["lvl10", "👑", "Reach rank 10"], ["k1", "💯", "All 10 right, all fast"],
  ["top", "🌈", "Rainbow sky"], ["bottom", "😱", "Miss 3 in a row"], ["comeback", "🚀", "4 right after a miss"], ["tourist", "🔮", "Purple sky"],
];

// ============ Stage: sky, host, banners ============
const SKY_EMOJI = ["🔵", "🟡", "🟢", "🔴", "🟣", "🌈"];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const V = { t: 1, sky: 1, level: 0, from: 0, upAt: -9, say: { line: "", at: 0, mood: "" }, drip: -9, dripOut: -9 };
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/°/g, " deg ").replace(/[^ -~]/g, "");
const lastLine = {};
const line = kind => { const a = VOICE[kind]; lastLine[kind] = ((lastLine[kind] ?? Math.floor(Math.random() * a.length) - 1) + 1) % a.length; return a[lastLine[kind]]; };
function say(text, mood = "") { V.say = { line: plain(text), at: V.t, mood }; $("hostSays").textContent = text; }
// a still picture with the word on it; only its little performer moves
const SHOWS = { right: ["lilies", "frog"], fast: ["wreck", "storm"], wrong: ["scream", "scream"], skip: ["mondrian", "slowcoach"], time: ["village", "lightsout"], combo: ["kandinsky", "flame"], gold: ["wave", "sunrise"], up: ["starry", "star"], best: ["matisse", "butterfly"], done: ["wave", "gull"], judge: ["leger", "stomp"] };
let bannerOff;
function setBanner(text, kind, life = 2.4) { const [art, act] = SHOWS[kind], b = $("banner"); b.innerHTML = `<div class="art" data-label="off" data-art="${art}" data-act="${act}"></div><b>${text}</b>`; b.classList.remove("hidden"); hang(b); perform(V.t, false); clearTimeout(bannerOff); bannerOff = setTimeout(hideBanner, life * 1000); }
function hideBanner() { clearTimeout(bannerOff); $("banner").classList.add("hidden"); }
const skyFor = correct => Math.min(LEVELS.length - 1, Math.floor(correct / C.perColor));
const MATS = ["#12275a", "#5a3d08", "#0e4229", "#5c1218", "#371a66", "#2d1440"], KEYS = ["#2f55b5", "#b07a10", "#2b8446", "#c0332b", "#7c3bc0", "#a8327c"];
function setPaint() { const s = document.documentElement.style, l = V.level; s.setProperty("--mat", l === "grey" ? "#2a2a33" : MATS[l]); s.setProperty("--key", l === "grey" ? "#555a70" : KEYS[l]); }
function setSky(l, animate) {
  if (l === V.level && animate) return; V.from = animate ? V.level : l; V.level = l; V.upAt = animate && !calm ? V.t : -9; setPaint();
}
function hud() {
  const l = skyFor(G.correct); $("skyName").innerHTML = `${LEVELS[l].name} sky`;
  $("ladder").innerHTML = LEVELS.map((c, k) => `<i class="${k === l ? "me" : ""}" style="${k > l ? "" : `background:${c.key || "linear-gradient(90deg,#e33,#fc3,#3b5,#38f,#a4e)"}`}"></i>`).join("");
}
const ctxs = Object.fromEntries(["world", "drip", "host"].map(i => [i, $(i).getContext("2d")])), frame = new ImageData(W, H), frameBuf = new Uint32Array(frame.data.buffer);
const blitTo = (id, y = 0) => { frameBuf.set(F); ctxs[id].putImageData(frame, 0, -y); };
let stageLast = 0, skyLast = 0, actLast = 0, dripOn = false, spoken = "";
function drawStage(now) {
  requestAnimationFrame(drawStage); if (now - stageLast < 40) return;
  const dt = (now - stageLast) / 1000; V.t += Math.min(.1, dt); stageLast = now;
  const t = V.t, still = calm ? 1 : t, m = V.say.mood;
  // the sky drifts slowly ("sky" in config.js sets how fast, 0 holds it still) and is only repainted a few times a second
  const sweep = V.upAt > 0 ? (t - V.upAt) / (V.level === "grey" ? 1 : 1.7) : 2; if (!calm) V.sky += Math.min(.1, dt) * C.sky * .035;
  if (sweep < 1.4 || now - skyLast > 120 || V.painted !== V.level) { skyLast = now; V.painted = V.level; sky(V.sky, V.level, V.from, sweep); blitTo("world"); }
  if (!false) {
    F.fill(0); const n = talk(still, calm ? 99 : t - V.say.at, V.say.line, m === "sad" ? "grey" : m === "gold" ? "gold" : V.level, m === "gold" ? "happy" : m), txt = V.say.line.slice(0, n); blitTo("host", 83); if (txt !== spoken) $("hostText").textContent = spoken = txt;
  }
  if (now - actLast > 110) { actLast = now; perform(t, calm); drawMan(t, calm); }
  const dr = V.drip > 0 && !calm && (V.dripOut < 0 || t - V.dripOut < 1.2);
  if (dr || dripOn) { F.fill(0); if (dr) drips(t - V.drip, V.dripOut > 0 ? t - V.dripOut : 0); blitTo("drip"); dripOn = dr; if (!dr) V.drip = V.dripOut = -9; }
}

// ============ Sound ============
let ac;
const audio = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); return ac; };
function tone(freq, dur = .12, type = "square", vol = .07, when = 0, to) {
  try { const a = audio(), t = a.currentTime + when, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02); } catch {}
}
const sfx = {
  right: c => { const b = 523 * Math.pow(2, Math.min(c, 12) / 12); tone(b); tone(b * 1.5, .16, "square", .06, .08); }, wrong: () => { tone(160, .25, "sawtooth", .09); tone(110, .35, "sawtooth", .09, .12); },
  melt: () => { tone(700, 1.3, "sawtooth", .08, 0, 60); tone(520, 1.4, "square", .05, .08, 45); }, tick: () => tone(900, .04, "square", .05), close: () => { tone(420, .08); tone(420, .08, "square", .07, .12); },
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
const P = { xp: store.get("xp", 0), streak: store.get("streak", 0), lastDay: store.get("lastDay", 0), best: store.get("best", 0), endless: store.get("endless", 0), badges: store.get("badges", {}), daily: store.get("daily", null) };
if (P.lastDay && today() - P.lastDay > 1) { P.streak = 0; store.set("streak", 0); }
function award(id) {
  if (P.badges[id] || (G && G.mode === "test")) return; P.badges[id] = true; store.set("badges", P.badges);
  const b = BADGES.find(b => b[0] === id); toast(`${pix(b[1])} New in your trophy case: ${b[2]}`); sfx.fanfare();
}
function show(id) { ["home", "case", "game", "end"].forEach(s => $(s).classList.toggle("hidden", s !== id)); document.body.classList.toggle("playing", id === "game"); document.body.classList.toggle("athome", id === "home" || id === "case"); }
const halfway = () => { const s = store.get("canvas", null); return s && s.day === today() && !(P.daily && P.daily.day === s.day) ? s : null; };

function renderHome() {
  scrollTo(0, 0);
  if (G) { G.over = true; cancelAnimationFrame(G.raf); }
  const d = today(), played = P.daily && P.daily.day === d, half = halfway();
  $("oneline").innerHTML = `<i>10</i> questions. <i>${LIVE.seconds}</i> seconds each. All 10 is a <i>masterpiece.</i>`;
  $("go").textContent = played ? "See results" : "Paint the way"; $("dailyText").innerHTML = played ? `Next one in <span class="cd"></span>` : half ? `${half.i} of 10 done, keep going` : "Today's challenge"; setMan(manNow);
  $("rFire").innerHTML = `<span class="${P.streak ? "" : "none"}">${icon("fire", P.streak ? "g" : "", 24)}<b>${P.streak}</b></span>`; $("rCrown").innerHTML = tally(WON.crowns); const pace = paceNow(), pm = boltFor(pace); $("rBolt").innerHTML = `<span class="${pace == null ? "none" : ""}">${icon("bolt", pm, 24, pm ? METAL[pm][0] : "")}<b>${pace == null ? "--" : pace.toFixed(1) + "s"}</b></span>`;
  $("caseIcon").innerHTML = icon("crown", "g", 28); $("caseCount").textContent = `${BADGES.filter(b => P.badges[b[0]]).length}/${BADGES.length}`;
  if (V.drip > 0) V.dripOut = V.t; setSky(0); hideBanner(); say(line(played ? "played" : half ? "resume" : "welcome")); if (typeof hangPainting === "function") hangPainting(); show("home"); tickClock();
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
$("hDaily").onclick = () => P.daily && P.daily.day === today() ? showToday() : start("daily");
$("hEndless").onclick = () => start("endless"); $("logo").onclick = $("caseBack").onclick = $("caseTop").onclick = renderHome; $("hCase").onclick = renderCase;

// ============ Game ============
const MULTS = [1, 1, 1.5, 1.5, 2, 2, 2.5, 2.5, 3];
let G, C = LIVE; // C = settings in play; a dev panel test round swaps in your draft

function start(mode, cfg = LIVE) {
  C = cfg; let qs = [];
  if (mode !== "endless") {
    const r = mode === "daily" ? rng(today() * 7919) : Math.random; for (let i = 0; i < 9; i++) r();
    qs = (mode === "daily" ? dailyRound(C, today(), rng) : makeRound(C, r)).map(x => ({ ...x })); 
  }
  G = { mode, qs, i: 0, score: 0, combo: 0, maxCombo: 0, lives: C.lives, grid: [], log: [], correct: 0, times: [], used: new Set(store.get("seen", [])), climb: 0, misses: 0, missed: false, appealed: false, fixed: mode !== "endless", pool: pools(C) };
  const half = mode === "daily" && halfway(); if (half) Object.assign(G, { i: half.i, score: half.score, combo: half.combo, maxCombo: half.maxCombo, correct: half.correct, grid: half.grid, log: half.log, times: half.times || [] });
  setSky(skyFor(G.correct)); show("game"); scrollTo(0, 0); ask(); say(line(mode === "daily" ? "dailyStart" : mode === "test" ? "test" : "endlessStart"));
}
function endlessQ() {
  if (G.used.size > BANK.length * .6) G.used = new Set([...G.used].slice(-200));
  const q = drawOne(C, G.pool, endlessLevel(C, G.i, Math.random), Math.random, G.used, {}); store.set("seen", [...G.used].slice(-900));
  return { ...q, golden: Math.random() * 100 < C.golden };
}
function marks() {
  $("dots").innerHTML = G.fixed ? G.qs.map((_, k) => `<i class="${k < G.grid.length ? (/🟥|⬛/u.test(G.grid[k]) ? "no" : "ok") : k === G.i ? "now" : ""}"></i>`).join("") : Array.from({ length: C.lives }, (_, k) => pix(k < G.lives ? "❤️" : "🖤")).join("") + `<span class="muted">No. ${G.i + 1}</span>`;
  $("liveScore").textContent = G.fixed ? `${G.correct} right` : G.score; $("combo").innerHTML = G.combo >= 2 ? `${pix("🔥")} ${G.combo}${G.fixed ? "" : " in a row"}${G.fixed ? "" : ` ×${MULTS[Math.min(G.combo, MULTS.length - 1)]}`}` : "";
}
function ask() {
  if (!G.fixed) G.qs[G.i] ??= endlessQ(); const q = G.qs[G.i];
  marks(); hud(); $("tag").innerHTML = `${CATS[q.cat]} · ${MOODS[q.d]}${q.golden ? " · <b>GOLD PAINT, DOUBLE POINTS</b>" : ""}`;
  $("qText").innerHTML = q.q.split(" ").map((w, i) => `<i style="--w:${(i % 7) * .05}s;--d:${18 + (i * 37) % 40}px;--r:${(i * 53) % 25 - 12}deg">${esc(w)}</i>`).join(" ");
  $("game").classList.remove("melt"); $("mean").classList.add("hidden"); $("ask").classList.remove("hidden"); $("after").classList.add("hidden"); $("appeal").classList.add("hidden"); $("hint").textContent = ""; $("clock").classList.remove("late");
  const inp = $("guess"); inp.value = ""; inp.disabled = false; inp.focus({ preventScroll: true });
  G.locked = false; G.sure = ""; G.t0 = performance.now(); G.lastTick = 6; runClock();
}
function runClock() {
  const run = G; G.paused = 0; cancelAnimationFrame(G.raf);
  const step = now => {
    if (run !== G || G.locked || G.over || G.paused) return; const left = Math.max(0, C.seconds - (now - G.t0) / 1000), n = Math.ceil(left);
    $("timerBar").style.width = left / C.seconds * 100 + "%"; $("secs").textContent = n;
    if (n <= 5 && n < G.lastTick) { if (G.lastTick === 6) { $("clock").classList.add("late"); say(line("hurry"), "sad"); } G.lastTick = n; sfx.tick(); }
    if (left <= 0) { // typed something but never hit enter? it still counts
      const v = $("guess").value.trim(), q = G.qs[G.i]; if (v && exact(q, v)) return result(true); const s = v && norm(v) !== G.sure ? suggest(q, v) : []; return s.length ? didYouMean(v, s, true) : result(false, "time");
    }
    G.raf = requestAnimationFrame(step);
  };
  G.raf = requestAnimationFrame(step);
}
// a misspelled answer: offer the closest real ones and let the player say which they meant. The clock waits.
function didYouMean(v, list, outOfTime) {
  G.paused = performance.now(); cancelAnimationFrame(G.raf); $("ask").classList.add("hidden"); $("mean").classList.remove("hidden"); $("hint").textContent = ""; $("guess").blur(); sfx.close(); say(line("mean"), "happy");
  $("meanTitle").textContent = list.length > 1 ? "Did you mean one of these?" : "Did you mean this?";
  $("meanBtns").innerHTML = list.map((x, i) => `<button class="btn" data-i="${i}">${i ? "" : `<canvas class="spr" data-act="eyes"></canvas>`}${esc(x)}</button>`).join("") + `<button class="btn quiet" data-i="keep">No, I meant "${esc(v)}"</button>` + (outOfTime ? "" : `<button class="btn quiet" data-i="again">Let me retype it</button>`); hang($("meanBtns"));
  $("meanBtns").onclick = e => {
    const b = e.target.closest("button"); if (!b || G.locked) return; const i = b.dataset.i; G.t0 += performance.now() - G.paused; G.paused = 0; $("mean").classList.add("hidden");
    if (i === "again") { $("ask").classList.remove("hidden"); const g = $("guess"); g.focus({ preventScroll: true }); g.select(); say(line("retype")); return runClock(); }
    if (i !== "keep") { $("guess").value = list[i]; return result(exact(G.qs[G.i], list[i]), "guess"); }
    result(false, "guess");
  };
  setTimeout(() => $("meanBtns").firstElementChild.focus({ preventScroll: true }), 60);
}
function nextAsk() { G.i++; setSky(skyFor(G.correct), true); if (V.drip > 0) V.dripOut = V.t; hideBanner(); ask(); const q = G.qs[G.i]; q.golden ? say(line("gold"), "gold") : say(G.i % 3 || V.level === 5 || skyFor(G.correct) === 5 ? line("ask") : `${(skyFor(G.correct) + 1) * C.perColor - G.correct} more for the ${LEVELS[skyFor(G.correct) + 1].name.toLowerCase()} sky!`); }

$("ask").onsubmit = e => {
  e.preventDefault(); if (!G || G.locked) return; const v = $("guess").value.trim(); if (!v) { $("hint").textContent = "Scream something first!"; $("guess").focus(); return; }
  const q = G.qs[G.i]; if (exact(q, v)) return result(true, "guess"); const s = suggest(q, v); s.length ? didYouMean(v, s) : result(false, "guess");
};
$("pass").onclick = () => G && !G.locked && result(false, "pass");

function gain(q, secs) {
  G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); G.correct++; G.climb++; G.misses = 0;
  const pts = Math.round((50 + Math.round(Math.max(0, C.seconds - secs) / C.seconds * 100)) * MULTS[Math.min(G.combo, MULTS.length - 1)] * (q.golden ? 2 : 1)); G.score += pts; return pts;
}
function result(ok, how) {
  if (G.locked) return; G.locked = true; cancelAnimationFrame(G.raf);
  const q = G.qs[G.i], secs = (performance.now() - G.t0) / 1000, guess = $("guess").value.trim(); $("guess").blur(); $("guess").disabled = true;
  $("ask").classList.add("hidden"); $("mean").classList.add("hidden"); $("after").classList.remove("hidden"); $("hint").textContent = ""; $("clock").classList.remove("late"); $("verdict").className = "verdict" + (ok ? "" : " no");
  if (ok) {
    const before = V.level, pts = gain(q, secs), lv = skyFor(G.correct), tier = boltFor(secs), fast = tier === "g"; sfx.right(G.combo);
    G.grid.push(fast ? "⚡" : "🟩"); $("verdict").innerHTML = `<small>Yes! It is</small><b>${esc(q.show)}</b><small>${G.fixed ? `${tier ? icon("bolt", tier, 22) + " " : ""}${secs.toFixed(1)} seconds` : `+${pts} points`}</small>`; G.times.push(Math.round(secs * 100) / 100);
    if (lv > before) { setSky(lv, true); say(VOICE.up[lv], "scream"); setBanner(LEVELS[lv].name + (lv === 5 ? " sky!" : " unlocked!"), "up", 3.2); sfx.fanfare(); if (lv === 4) award("tourist"); if (lv === 5) { award("top"); splatter(120); } }
    else if (q.golden) { say(line("right"), "gold"); setBanner("Solid gold!", "gold"); }
    else if (G.combo >= 3) { say(line("combo"), "happy"); setBanner(`${G.combo} in a row!`, "combo"); }
    else { say(line(fast ? "fast" : "right"), "happy"); setBanner(fast ? "Lightning!" : "Correct!", fast ? "fast" : "right", 2); }
    if (secs < 4) award("speed"); if (q.golden) award("golden"); if (G.combo === 5) award("combo5"); if (G.combo === 10) award("combo10"); if (G.climb >= 4 && G.missed) award("comeback");
  } else {
    const time = how === "time"; G.undo = { combo: G.combo, climb: G.climb, misses: G.misses, missed: G.missed }; G.combo = G.climb = 0; G.misses++; G.missed = true; G.lives--; G.times.push(null); G.lastSecs = secs; G.grid.push(time ? "⬛" : "🟥");
    $("verdict").innerHTML = `<small>${time ? "Time ran out. It was" : how === "pass" ? "It was" : "No! It was"}</small><b>${esc(q.show)}</b>${guess && how !== "pass" ? `<small>You ${time ? "were typing" : "said"}: ${esc(guess)}</small>` : ""}`;
    setSky("grey", true);
    if (time) { $("game").classList.add("melt"); V.drip = V.t; V.dripOut = -9; say(line("time"), "scream"); setBanner("Time's up!", "time", 3); sfx.melt(); }
    else { say(line(how === "pass" ? "pass" : "wrong"), "sad"); setBanner(how === "pass" ? "Skipped!" : "Wrong!", how === "pass" ? "skip" : "wrong", 2.2); sfx.wrong(); }
    if (G.misses === 3) award("bottom"); $("appeal").classList.toggle("hidden", !guess || how === "pass" || G.appealed);
  }
  G.log.push({ q: q.q, a: q.show, ok, g: ok ? "" : guess }); marks(); hud(); save();
  const last = G.fixed ? G.i + 1 >= G.qs.length : G.lives <= 0; $("nextText").textContent = last ? "See your results" : "Next question"; setTimeout(() => $("nextBtn").focus({ preventScroll: true }), 60);
}
function save() { if (G.mode === "daily") store.set("canvas", { day: today(), i: G.i + 1, score: G.score, combo: G.combo, maxCombo: G.maxCombo, correct: G.correct, grid: G.grid, log: G.log, times: G.times }); }
// the checker is strict sometimes: once a round, a player can overrule it
$("appeal").onclick = () => {
  const q = G.qs[G.i], guess = $("guess").value.trim(); G.appealed = true; Object.assign(G, G.undo); G.lives++; const pts = gain(q, G.lastSecs); G.grid[G.grid.length - 1] = "🟩"; G.times[G.times.length - 1] = Math.round(G.lastSecs * 100) / 100; Object.assign(G.log[G.log.length - 1], { ok: true });
  store.set("appeals", [...store.get("appeals", []), { id: q.id, q: q.q, a: q.show, g: guess }].slice(-100)); $("game").classList.remove("melt"); if (V.drip > 0) V.dripOut = V.t;
  $("verdict").className = "verdict"; $("verdict").innerHTML = `<small>Overruled! It counts</small><b>${esc(guess)}</b><small>${G.fixed ? "One more right answer" : `+${pts} points`}</small>`; const lv = skyFor(G.correct); setSky(lv, true); say(line("appeal"), "happy"); setBanner("Overruled!", "judge", 2.2); sfx.right(1);
  $("appeal").classList.add("hidden"); marks(); hud(); save(); $("nextText").textContent = (G.fixed ? G.i + 1 >= G.qs.length : G.lives <= 0) ? "See your results" : "Next question"; $("nextBtn").focus();
};
$("nextBtn").onclick = () => { if (!G.locked || G.over) return; (G.fixed ? G.i + 1 >= G.qs.length : G.lives <= 0) ? finish() : nextAsk(); };

function finish() {
  G.over = true; const daily = G.mode === "daily", test = G.mode === "test", d = today(), lv = skyFor(G.correct), sky = `${SKY_EMOJI[lv]} ${LEVELS[lv].name} sky`;
  const xpGain = test ? 0 : Math.round(G.score / 10) + (daily ? 25 : 0), before = levelInfo(P.xp); P.xp += xpGain; store.set("xp", P.xp); const after = levelInfo(P.xp); let newBest = false; award("first");
  if (daily) {
    if (P.lastDay !== d) { P.streak = d - P.lastDay === 1 ? P.streak + 1 : 1; P.lastDay = d; store.set("streak", P.streak); store.set("lastDay", d); winDay(G.correct, avg(G.times), P.streak, G.times); }
    if (G.score > P.best) { newBest = P.best > 0; P.best = G.score; store.set("best", P.best); } P.daily = { day: d, score: G.score, grid: G.grid.join(""), correct: G.correct, times: G.times, streak: P.streak }; store.set("daily", P.daily);
    if (G.correct === 10) { award("perfect"); splatter(150); } if (G.correct === 10 && boltFor(avg(G.times)) === "g") award("k1"); if (P.streak >= 3) award("streak3"); if (P.streak >= 7) award("streak7");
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
  recap(G.log); endButtons(daily ? "daily" : G.mode, G); 
}
function recap(log) { $("recap").closest(".tile").classList.toggle("hidden", !log.length); $("recap").innerHTML = log.map(x => `<li class="${x.ok ? "" : "no"}">${esc(x.q)} <b>${esc(x.a)}</b>${x.g && !x.ok ? `<br><span class="muted">You said: ${esc(x.g)}</span>` : ""}</li>`).join(""); }
function endButtons(mode, r) {
  const daily = mode === "daily", test = mode === "test", d = today();
  $("endBtns").innerHTML = `<button class="btn gild" id="eShare"><canvas class="spr" data-act="brush"></canvas>Share</button>${daily ? "" : `<button class="btn" id="eEndless">Go again</button>`}<button class="btn quiet" id="eHome">Home</button>`;
  hang($("endBtns")); $("nextLine").classList.toggle("hidden", !daily); tickClock();
  if (!daily) $("eEndless").onclick = () => start("endless"); $("eHome").onclick = renderHome;
  $("eShare").onclick = async () => {
    const url = location.href.split("#")[0], secs = daily && avg(r.times || []), crown = daily && crownFor(r.correct);
    const text = daily ? `Stroke of Genius #${d}\n${Array.isArray(r.grid) ? r.grid.join("") : r.grid}\n${r.correct}/10${secs ? `, ${secs.toFixed(1)}s a question` : ""}${crown ? `\n👑 ${METAL[crown][0]}${crown === "m" ? "" : " crown"}` : ""}${P.streak ? `${crown ? ", " : "\n"}🔥 ${P.streak} day streak` : ""}\n${url}` : `Stroke of Genius, unlimited: ${r.correct} right, ${r.score} points. Beat that.\n${url}`;
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); $("eShare").textContent = "Copied! Go brag."; } } catch {}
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
