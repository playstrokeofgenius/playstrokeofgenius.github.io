// ============ Trophy case ============
// Twelve awards: six for the daily, three for Unlimited, three for Multiplayer. Each is one picture that changes color as it grows:
// bronze, silver, gold, platinum, and at the top painted like The Starry Night. Tap one to see it big, with what it means.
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
const UNL = "Only runs on the default settings count.";
const AWARDS = [ // [id, mode, picture, name, what it means, value now, steps, how a step reads]
  ["crown", "Daily", "crown", "Best crown", "The highest crown you have won in a daily challenge. Crowns come from how many of the 12 questions you get right.", () => bestOf(CROWN_RULES, WON.crowns), [...CROWN_RULES].reverse().map(([m], k) => [m, k + 1]), k => `${[...CROWN_RULES].reverse()[k - 1][2]} right`, m => WON.crowns[m]],
  ["bolt", "Daily", "bolt", "Best bolt", `The fastest bolt you have won in a daily challenge. Bolts come from your average time on right answers, and a day needs at least ${SPEED_MIN} right to earn one.`, () => bestOf(BOLT_RULES, WON.bolts), [...BOLT_RULES].reverse().map(([m], k) => [m, k + 1]), k => `${[...BOLT_RULES].reverse()[k - 1][2][0].toUpperCase()}${[...BOLT_RULES].reverse()[k - 1][2].slice(1)}`, m => WON.bolts[m]],
  ["streak", "Daily", "fire", "Best streak", "The most days in a row you have finished the daily challenge. Missing a day starts your streak over, but this award keeps your best.", () => WON.bestStreak, steps(3, 7, 14, 30, 100), n => `${n} days in a row`],
  ["perfect", "Daily", "star", "Perfect days", "How many times you got all 12 questions right in a daily challenge.", () => WON.crowns.m, steps(1, 3, 7, 15, 30), n => n === 1 ? "1 perfect day" : `${n} perfect days`],
  ["days", "Daily", "days", "Dailies played", "How many daily challenges you have finished. They don't need to be in a row.", () => WON.days, steps(1, 10, 30, 100, 365), n => n === 1 ? "1 daily" : `${n} dailies`],
  ["quick", "Daily", "watch", "Quick answers", "How many right answers you gave in under 5 seconds in daily challenges.", () => DONE.quick, steps(5, 25, 75, 200, 500), n => `${n} quick answers`],
  ["run", "Unlimited", "road", "Longest run", `The most questions you got right in one Unlimited run. ${UNL}`, () => P.endless, steps(10, 25, 50, 75, 100), n => `${n} right in one run`],
  ["row", "Unlimited", "check", "Right in a row", `The most questions you got right in a row in Unlimited, without a miss. ${UNL}`, () => DONE.row, steps(5, 10, 15, 25, 40), n => `${n} in a row`],
  ["total", "Unlimited", "palette", "Total right", `Every question you have ever gotten right in Unlimited, added up. ${UNL}`, () => DONE.total, steps(50, 250, 500, 1000, 2500), n => `${n.toLocaleString("en-US")} right`],
  ["wins", "Multiplayer", "cup", "Online wins", "How many online games you have won against friends.", () => DONE.wins, steps(1, 5, 15, 40, 100), n => n === 1 ? "1 win" : `${n} wins`],
  ["games", "Multiplayer", "globe", "Online games", "How many online games you have played to the end, win or lose.", () => DONE.games, steps(1, 10, 25, 75, 150), n => n === 1 ? "1 game" : `${n} games`],
  ["parties", "Multiplayer", "telly", "Parties", "How many Party games with two or more players have been finished on this device.", () => DONE.parties, steps(1, 5, 15, 30, 60), n => n === 1 ? "1 party" : `${n} parties`],
].map(([id, mode, pic, name, about, value, tiers, says, times]) => ({ id, mode, pic, name, about, value, tiers, says, times }));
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
const rankAt = l => Array.from({ length: l - 1 }, (_, k) => xpFor(k + 1)).reduce((a, b) => a + b, 0);
function renderCase() {
  const li = levelInfo(P.xp), next = a => a.tiers[tierOf(a)];
  $("caseBody").innerHTML = `<section class="tile"><div class="in"><div class="casehead"><h2>Trophy case</h2><button id="caseTop">Back</button></div><p class="muted">${wonCount()} of ${AWARDS.length} awards. Tap one to see what it means.</p>
      <button class="rankbox" id="rankBox"><span class="rank"><b>Rank ${li.l}: ${title(li.l)}</b><small>${li.into} / ${li.need} paint</small></span><span class="bar"><i style="width:${li.into / li.need * 100}%"></i></span></button></div></section>`
    + ["Daily", "Unlimited", "Multiplayer"].map(mode => `<section class="tile mode-${mode.toLowerCase()}"><div class="in"><h2>${mode}</h2><div class="awards">${AWARDS.filter(a => a.mode === mode).map(a => { const m = metalOf(a), n = next(a), plain = a.times; return `<button class="award" data-id="${a.id}" data-m="${m}">${awardIcon(a.pic, m, 54)}<b>${a.name}</b><small>${plain ? m ? METAL[m][0] : "Not yet" : n ? `${a.value().toLocaleString("en-US")} / ${n[1].toLocaleString("en-US")}` : a.value().toLocaleString("en-US")}</small></button>`; }).join("")}</div></div></section>`).join("")
    + `<button class="btn" id="caseBack">Back</button>`;
  $("caseTop").onclick = $("caseBack").onclick = renderHome; $("rankBox").onclick = openRank; document.querySelectorAll("#case .award").forEach(b => b.onclick = () => openAward(AWARDS.find(a => a.id === b.dataset.id))); show("case"); scrollTo(0, 0);
}
const prize = html => { $("prizeIn").innerHTML = html + `<button class="btn" id="prizeBack">Back</button>`; $("prizeBack").onclick = () => $("prize").close(); if (!$("prize").open) $("prize").showModal(); $("prize").scrollTop = 0; $("prizeBack").focus({ preventScroll: true }); tone(660, .08, "triangle", .1); };
function openAward(a) {
  const t = tierOf(a), m = metalOf(a), v = a.value(), n = a.tiers[t], list = [...a.tiers].reverse();
  const state = a.times ? n ? `Next: ${METAL[n[0]][0]}, ${a.says(n[1]).toLowerCase()}` : "This is as high as it goes" : n ? `${v.toLocaleString("en-US")} of ${n[1].toLocaleString("en-US")} for ${METAL[n[0]][0].toLowerCase()}` : `${v.toLocaleString("en-US")} so far. This is as high as it goes`;
  prize(`<div class="big-ico">${awardIcon(a.pic, m, 150, a.name)}</div><h2>${a.name}</h2><p class="tier" style="color:${m ? METAL[m][1] : "var(--muted)"}">${m ? METAL[m][0] : "Not earned yet"}</p><p>${a.about}</p>${a.times ? "" : `<span class="bar"><i style="width:${n ? Math.min(100, v / n[1] * 100) : 100}%"></i></span>`}<p class="muted">${state}</p>
    <ul class="ladder">${list.map(([k, need], i) => `<li class="${a.times ? a.times(k) ? "got" : "" : v >= need ? "got" : ""}">${awardIcon(a.pic, k, 30)}<b>${METAL[k][0]}</b><span>${a.says(need)}${a.times && a.times(k) ? `<small>Won ${a.times(k)} ${a.times(k) === 1 ? "time" : "times"}</small>` : ""}</span></li>`).join("")}</ul>`);
}
function openRank() {
  const li = levelInfo(P.xp);
  prize(`<h2>Rank ${li.l}: ${title(li.l)}</h2><p>Your rank shows how much you have played. The daily and Unlimited earn you paint, and enough paint moves you up a rank. You can never lose paint.</p><span class="bar"><i style="width:${li.into / li.need * 100}%"></i></span><p class="muted">${li.need - li.into} more paint for rank ${li.l + 1}${title(li.l + 1) === title(li.l) ? "" : `, ${title(li.l + 1)}`}</p>
    <ul class="ladder rules"><li><b>Daily</b><span>20 paint for each right answer, plus 25 for finishing</span></li><li><b>Unlimited</b><span>1 paint for every 10 points</span></li><li><b>Multiplayer</b><span>No paint yet</span></li></ul>
    <ul class="ladder ranks">${RANKS.slice(1).map((r, k) => `<li class="${li.l > k ? "got" : ""}${li.l === k + 1 || k === RANKS.length - 2 && li.l > k ? " now" : ""}"><b>${k + 1}. ${r}</b><span>${rankAt(k + 1).toLocaleString("en-US")} paint</span></li>`).join("")}</ul>`);
}
$("prize").onclick = e => { if (e.target === $("prize")) $("prize").close(); };
