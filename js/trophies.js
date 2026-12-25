// ============ Trophy case ============
// Twelve awards: six for the daily, three for Unlimited, three for Multiplayer. Each is one picture that changes color as it grows:
// bronze, silver, gold, platinum, and at the top painted like The Starry Night. Tap one to see its levels.
Object.assign(ICON, {
  star: [".....w.....", ".....w.....", "....waa....", "....waa....", "wwwwaaaaaak", ".waaaaaaak.", "..waaaaak..", "..waaaaak..", ".waaakaaak.", ".waak.kaak.", ".kk.....kk."],
  days: ["..k.....k..", ".wkwwwwwkw.", "waaaaaaaaak", "kkkkkkkkkkk", "wwawawawawk", "waaaaaaaaak", "wwawawawawk", "waaaaaaaaak", "wwawawawaak", "waaaaaaaaak", "kkkkkkkkkkk"],
  watch: ["....kkk....", ".....a.....", "...waaaa.k.", "..awwwwwak.", ".awwwkwwwa.", ".awwwkwwwk.", ".awwwkkwwk.", ".awwwwwwwk.", "..awwwwwk..", "...akkkk..."],
  road: ["........waa", "........wak", "........wak", ".....waawak", ".....wakwak", ".....wakwak", "..waawakwak", "..wakwakwak", "waakwakwakk", "wakkwakwakk", "kkkkkkkkkkk"],
  check: ["..........wa", ".........waa", "........waak", ".......waak.", "wa....waak..", "waa..waak...", "kaaawaak....", ".kaaaak.....", "..kaak......", "...kk......."],
  palette: ["...waaaa...", ".waaaaaaa..", "waRaaaBaaa.", "waaaaaaaaak", "wYaaaa..aak", "waaaaa..ak.", ".aaGaaaak..", "..kaaakk...", "...kkk....."],
  cup: ["waaaaaaaaak", "a.waaaaak.k", "a.waawaak.k", "a.wawwwak.k", ".awaawaaka.", "..waaaaak..", "...waaak...", "....wak....", "....wak....", "..waaaaak..", "..kkkkkkk.."],
  globe: ["...waaaa...", ".waakaakaa.", ".aakaaakaa.", "wkkkkkkkkkk", "waakaaakaak", "waakaaakaak", "wkkkkkkkkkk", ".aakaaakak.", ".aaakaakak.", "...akkkk..."],
  telly: ["..k.....k..", "...k...k...", "....k.k....", "waaaaaaaaaa", "akkkkkkkkaa", "akwwkkkkkRa", "akwkkkkkkaa", "akkkkkkkkYa", "akkkkkkkkaa", "aaaaaaaaaak", ".kk.....kk."],
});
// the award pictures. The crown, bolt and flame keep their own look, and the flame burns in its color
const awardInk = { b: ["#8a4418", "#c8703a", "#f0a868", "#ffe0c0"], s: ["#5c6378", "#8f97ad", "#c3c8d6", "#ffffff"], g: ["#b5700c", "#e8a41c", "#ffd43c", "#fff6c0"], p: ["#2c7f96", "#5cc0cc", "#a8f0f0", "#ffffff"], m: ["#1c3a9c", "#3f7fe8", "#8fc4ff", "#ffe66a"] }, awardCache = {};
function awardIcon(kind, m, size, label = "") {
  if (kind === "crown") return icon("crown", m, size, label); if (kind === "bolt") return icon("bolt", m, size, label);
  const key = kind + m; if (!awardCache[key]) {
    const rows = ICON[kind], W = rows[0].length + 2, H = rows.length + 2, c = document.createElement("canvas"), x = c.getContext("2d"), [, a, k, w] = METAL[m] || ["", "#46506e", "#333b55", "#59648a"], ink = { a, k, w, c: a, ...(m ? { R: "#ff4a5a", B: "#4aa8ff", G: "#4fd070", Y: "#ff9238" } : { R: k, B: k, G: k, Y: k }) }; c.width = W; c.height = H;
    if (kind === "fire") [ink.r, ink.o, ink.y, ink.w] = m ? awardInk[m] : ["#333b55", "#46506e", "#59648a", "#59648a"];
    const at = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== ".", night = (i, j) => (i * 7 + j * 5) % 11 === 0 ? "#ffe66a" : (i + 2 * j) % 5 < 2 ? "#8fc4ff" : (i + j) % 3 ? "#3f7fe8" : "#2f62cf";
    for (let j = -1; j <= rows.length; j++) for (let i = -1; i < W - 1; i++) { const o = at(i, j); if (!o && !(at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))) continue; x.fillStyle = !o ? "#0b0b1c" : m === "m" && rows[j][i] === "a" ? night(i, j) : ink[rows[j][i]]; x.fillRect(i + 1, j + 1, 1, 1); }
    awardCache[key] = [c.toDataURL(), W, H];
  }
  const [src, W, H] = awardCache[key]; return `<img class="ico" src="${src}" style="height:${size}px;width:${Math.round(size * W / H)}px" alt="${label}">`;
}

// ---- what is counted besides the crowns, bolts and streak that rewards.js keeps. Old trophies still count toward the new awards
const DONE = { quick: 0, row: 0, total: 0, wins: 0, games: 0, parties: 0, ...(o => ({ row: o.combo10 ? 10 : o.combo5 ? 5 : 0, quick: o.speed ? 1 : 0 }))(store.get("badges", {})), ...store.get("done", {}) };
const count = (more, most = {}) => { for (const k in more) DONE[k] += more[k]; for (const k in most) DONE[k] = Math.max(DONE[k], most[k]); store.set("done", DONE); };
const LADDER = ["b", "s", "g", "p", "m"], steps = (...n) => n.map((v, k) => [LADDER[k], v]);
const bestOf = (rules, won) => { const up = [...rules].reverse(), k = up.map(([m]) => won[m] > 0).lastIndexOf(true); return k + 1; };
const AWARDS = [ // [id, picture, name, value now, steps, how a step reads, how many times each step was won]. Unlimited counts only runs on the default settings
  ["crown", "crown", "Best crown", () => bestOf(CROWN_RULES, WON.crowns), [...CROWN_RULES].reverse().map(([m], k) => [m, k + 1]), k => `${[...CROWN_RULES].reverse()[k - 1][2]} right`, m => WON.crowns[m]],
  ["bolt", "bolt", "Best speed", () => bestOf(BOLT_RULES, WON.bolts), [...BOLT_RULES].reverse().map(([m], k) => [m, k + 1]), k => `${[...BOLT_RULES].reverse()[k - 1][2][0].toUpperCase()}${[...BOLT_RULES].reverse()[k - 1][2].slice(1)}`, m => WON.bolts[m]],
  ["streak", "fire", "Best streak", () => WON.bestStreak, steps(3, 7, 14, 30, 100), n => `${n} days in a row`],
  ["perfect", "star", "Perfect days", () => WON.crowns.m, steps(1, 3, 7, 15, 30), n => n === 1 ? "1 perfect day" : `${n} perfect days`],
  ["days", "days", "Dailies played", () => WON.days, steps(1, 10, 30, 100, 365), n => n === 1 ? "1 daily" : `${n} dailies`],
  ["quick", "watch", "Quick answers", () => DONE.quick, steps(5, 25, 75, 200, 500), n => `${n} under 5 sec`],
  ["run", "road", "Longest run", () => P.endless, steps(10, 25, 50, 75, 100), n => `${n} right in one run`],
  ["row", "check", "Right in a row", () => DONE.row, steps(5, 10, 15, 25, 40), n => `${n} in a row`],
  ["total", "palette", "Total right", () => DONE.total, steps(50, 250, 500, 1000, 2500), n => `${n.toLocaleString("en-US")} in Unlimited`],
  ["wins", "cup", "Online wins", () => DONE.wins, steps(1, 5, 15, 40, 100), n => n === 1 ? "1 win" : `${n} wins`],
  ["games", "globe", "Online games", () => DONE.games, steps(1, 10, 25, 75, 150), n => n === 1 ? "1 game" : `${n} games`],
  ["parties", "telly", "Parties", () => DONE.parties, steps(1, 5, 15, 30, 60), n => n === 1 ? "1 party" : `${n} parties`],
].map(([id, pic, name, value, tiers, says, times]) => ({ id, pic, name, value, tiers, says, times }));
const tierOf = a => a.tiers.filter(t => a.value() >= t[1]).length, metalOf = a => a.tiers[tierOf(a) - 1]?.[0] || "";
const wonCount = () => AWARDS.filter(tierOf).length;
// after a game: did any award go up a color? The first visit only takes note of what is already won
let tiersNow = store.get("tiers", null);
const noteAwards = () => store.set("tiers", tiersNow = Object.fromEntries(AWARDS.map(a => [a.id, tierOf(a)])));
function checkAwards() {
  const up = AWARDS.filter(a => tierOf(a) > (tiersNow[a.id] || 0)); noteAwards(); if (!up.length) return;
  toast(up.length === 1 ? `${awardIcon(up[0].pic, metalOf(up[0]), 26)} ${METAL[metalOf(up[0])][0]}: ${up[0].name}` : `${up.slice(0, 5).map(a => awardIcon(a.pic, metalOf(a), 26)).join(" ")}<br>${up.length} awards went up in your trophy case`); sfx.fanfare();
}

// ---- the page
const rankAt = l => (l - 1) * l * 60; // the points it takes to reach a rank
function renderCase() {
  const li = levelInfo(P.xp);
  $("caseBody").innerHTML = `<section class="tile"><div class="in"><div class="casehead"><h2>Trophy case</h2><button id="caseTop">Back</button></div><p class="muted">${wonCount()} of ${AWARDS.length} awards</p>
      <details class="rankbox"><summary><span class="rank"><b>Rank ${li.l}: ${title(li.l)}</b><small>${rankSays(li)}</small><i class="fold" aria-hidden="true"></i></span><span class="bar"><i style="width:${li.part * 100}%"></i></span></summary>
        <ol>${RANKS.map((r, k) => `<li class="${li.l > k + 1 ? "got" : li.l === k + 1 ? "got now" : ""}"><span>${k + 1}</span><b>${r}</b><small>${rankAt(k + 1).toLocaleString("en-US")} pts</small></li>`).join("")}</ol></details>
      <div class="awards">${AWARDS.map(a => { const m = metalOf(a); return `<button class="award" data-id="${a.id}" data-m="${m}" aria-label="${a.name}, ${m ? METAL[m][0] : "not earned yet"}">${awardIcon(a.pic, m, 54)}<b>${a.name}</b></button>`; }).join("")}</div></div></section><button class="btn" id="caseBack">Back</button>`;
  $("caseTop").onclick = $("caseBack").onclick = renderHome; document.querySelectorAll("#case .award").forEach(b => b.onclick = () => openAward(AWARDS.find(a => a.id === b.dataset.id))); show("case"); scrollTo(0, 0);
}
const prize = html => { $("prizeIn").innerHTML = html + `<button class="btn" id="prizeBack">Back</button>`; $("prizeBack").onclick = () => $("prize").close(); if (!$("prize").open) $("prize").showModal(); $("prize").scrollTop = 0; $("prizeBack").focus({ preventScroll: true }); tone(660, .08, "triangle", .1); };
function openAward(a) {
  const t = tierOf(a), m = metalOf(a), v = a.value(), n = a.tiers[t], list = [...a.tiers].reverse();
  const state = a.times ? n ? `Next: ${METAL[n[0]][0]}, ${a.says(n[1]).toLowerCase()}` : "This is as high as it goes" : n ? `${v.toLocaleString("en-US")} of ${n[1].toLocaleString("en-US")} for ${METAL[n[0]][0].toLowerCase()}` : `${v.toLocaleString("en-US")} so far. This is as high as it goes`;
  prize(`<div class="big-ico">${awardIcon(a.pic, m, 150, a.name)}</div><h2>${a.name}</h2><p class="tier" style="color:${m ? METAL[m][1] : "var(--muted)"}">${m ? METAL[m][0] : "Not earned yet"}</p>${a.times ? "" : `<span class="bar"><i style="width:${n ? Math.min(100, v / n[1] * 100) : 100}%"></i></span>`}<p class="muted">${state}</p>
    <ul class="ladder">${list.map(([k, need], i) => `<li class="${a.times ? a.times(k) ? "got" : "" : v >= need ? "got" : ""}">${awardIcon(a.pic, k, 30)}<b>${METAL[k][0]}</b><span>${a.says(need)}${a.times && a.times(k) ? `<small>Won ${a.times(k)} ${a.times(k) === 1 ? "time" : "times"}</small>` : ""}</span></li>`).join("")}</ul>`);
}
$("prize").onclick = e => { if (e.target === $("prize")) $("prize").close(); };
