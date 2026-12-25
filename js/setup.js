// ============ Game settings ============
// The same controls everywhere you set up a game: Party, an Online lobby and Unlimited mode.
// Settings are { cats: [] for General knowledge, lives: 0 for unlimited, level: 0 for a game that gets harder as it goes, secs }
const SET_LEVELS = [[0, "Gets harder as you go"], [2, "Easy"], [3, "Medium"], [4, "Hard"], [5, "Impossible"]];
const levelName = v => v ? SET_LEVELS.find(l => l[0] === v)?.[1].toLowerCase() || "medium" : "gets harder";
const catNames = cats => cats?.length ? cats.map(c => CATS[c]).filter(Boolean).join(", ") : "General knowledge";
const setLine = s => `${s.lives || "Unlimited"} ${s.lives === 1 ? "life" : "lives"}, ${levelName(s.level)}, ${s.secs} seconds`;
// little pixel pictures for the settings line: a heart, a clock, and bars that fill up with the difficulty (all four colors when it climbs)
const pixels = (rows, colors) => `<svg class="px" viewBox="0 0 ${rows[0].length} ${rows.length}" aria-hidden="true" shape-rendering="crispEdges">${rows.flatMap((r, y) => [...r].map((c, x) => colors[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[c]}"/>` : "")).join("")}</svg>`;
const HEART = [".kk...kk.", "krrk.krrk", "krwrkrrrk", "krrrrrrrk", "krrrrrrrk", ".krrrrrk.", "..krrrk..", "...krk...", "....k...."], CLOCK = ["..kkkkk..", ".kwwwwwk.", "kwwwkwwwk", "kwwwkwwwk", "kwwwkkkwk", "kwwwwwwwk", "kwwwwwwwk", ".kwwwwwk.", "..kkkkk.."];
const BARS = [".........kkkk", ".........kddk", ".........kddk", "......kkkkddk", "......kcckddk", "...kkkkcckddk", "...kbbkcckddk", "kkkkbbkcckddk", "kaakbbkcckddk", "kaakbbkcckddk", "kkkkkkkkkkkkk"], BAR_COLORS = ["#5fd068", "#ffd43c", "#ff9238", "#ff4b4b"];
const barsFor = level => pixels(BARS, { k: "#0b0b1c", ...Object.fromEntries([..."abcd"].map((c, n) => [c, !level || n < level - 1 ? BAR_COLORS[level ? level - 2 : n] : "#59607f"])) });
const setIcons = s => { const name = levelName(s.level), one = (pic, text) => `<span>${pic}${text}</span>`; return `<div>${one(pixels(HEART, { k: "#0b0b1c", r: "#f0394a", w: "#ffd9dc" }), `${s.lives || "Unlimited"} ${s.lives === 1 ? "life" : "lives"}`)}${one(barsFor(s.level), name[0].toUpperCase() + name.slice(1))}</div><div>${one(pixels(CLOCK, { k: "#0b0b1c", w: "#fffbe8" }), `${Number(s.secs) || 0} seconds`)}</div>`; };
const optButtons = (key, look, list) => `<div class="opts ${look}" data-set="${key}">${list.map(([v, n]) => `<button type="button" data-v="${v}"${key === "level" && !v ? ' class="wide"' : ""}>${n}</button>`).join("")}</div>`;
const catsHtml = () => `<h3>Categories</h3><div class="opts oc" data-set="cats"><button type="button" class="all" data-v=""><b>General knowledge</b><small>A mix of everything</small></button>${Object.entries(CATS).map(([k, n]) => `<button type="button" data-v="${k}">${n}</button>`).join("")}</div>`;
const moreHtml = climbs => `<h3>Lives</h3>${optButtons("lives", "ol", [1, 3, 5, 10, 0].map(n => [n, n || "Unlimited"]))}<h3>Difficulty</h3>${optButtons("level", "o4", climbs ? SET_LEVELS : SET_LEVELS.slice(1))}<h3>Seconds per question</h3>${optButtons("secs", "o7", [5, 10, 12, 15, 20, 25, 30].map(n => [n, n]))}`;
const dropHtml = (id, name, inside) => `<button class="btn quiet more" id="${id}" type="button" aria-expanded="false" aria-controls="${id}Box"><span>${name}<small></small></span><i></i></button><div id="${id}Box" class="hidden">${inside}</div>`;
// makes the buttons in a page change its settings, and line() shows them in short. Returns a function that paints them again
function setupPage(root, set, more, line, changed) {
  const paint = () => { root.querySelectorAll(".opts button").forEach(b => { const k = b.parentElement.dataset.set, v = b.dataset.v; b.setAttribute("aria-pressed", k === "cats" ? v ? set.cats.includes(v) : !set.cats.length : set[k] === +v); }); line(set); };
  root.addEventListener("click", e => {
    const b = e.target.closest(".opts button"); if (!b) return; const k = b.parentElement.dataset.set, v = b.dataset.v;
    if (k !== "cats") set[k] = +v; else if (!v) set.cats = []; else set.cats = set.cats.includes(v) ? set.cats.filter(c => c !== v) : [...set.cats, v]; // General knowledge, or any of the others together
    if (set.cats.length === Object.keys(CATS).length) set.cats = []; changed(); paint(); tone(520, .05, "triangle", .08);
  });
  $(more).onclick = () => { const shut = $(more + "Box").classList.toggle("hidden"); $(more).setAttribute("aria-expanded", !shut); };
  return paint;
}
// one question from the chosen categories, as close to the wanted level as there is, and new to this device when possible. used: ids this game may not ask again
function chosenDraw(cats, level, used, last) {
  const p = pools(LIVE), want = level === 2 && Math.random() < .3 ? 1 : level, keys = cats.length ? cats : Object.keys(CATS), pick = a => a[Math.floor(Math.random() * a.length)], seen = new Set(store.get("seen", []));
  for (const off of [0, -1, 1, -2, 2, -3, 3, -4, 4]) for (const old of [seen, null]) {
    const open = keys.map(c => (p[c]?.[want + off] || []).filter(q => !used.has(q.id) && !old?.has(q.id))).filter(a => a.length), fresh = open.filter(a => a[0].cat !== last); if (open.length) return pick(pick(fresh.length ? fresh : open));
  }
  used.clear(); return chosenDraw(cats, level, used, last); // everything was asked, so start over
}
const dailyIds = () => [-1, 0, 1].flatMap(d => dailyRound(LIVE, today() + d, rng).map(q => q.id)); // the other modes never give away the daily

document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `
  .setup h3 { font-size: 21px; margin: 18px 0 6px; text-shadow: 2px 2px var(--ink); } .opts { display: grid; gap: 10px; padding: 3px; } .o8 { grid-template-columns: repeat(8, minmax(0, 1fr)); } .o7 { grid-template-columns: repeat(7, minmax(0, 1fr)); } .o4 { grid-template-columns: repeat(4, minmax(0, 1fr)); } .oc { grid-template-columns: repeat(3, minmax(0, 1fr)); } .opts :is(.all, .wide) { grid-column: 1 / -1; } .ol { grid-template-columns: repeat(4, minmax(0, 1fr)) minmax(0, 2.3fr); } .ol button:not(:last-child) { font-size: 26px; }
  #mRules { margin: 10px 0 0; } .setnow { font-size: 16px; line-height: 1.2; margin: 9px 0 14px; } .setnow div { display: flex; justify-content: center; gap: 4px 20px; flex-wrap: wrap; } .setnow div + div { margin-top: 6px; } .setnow span { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; } .setnow p { text-align: center; margin: 0 0 6px; } .px { width: 20px; height: 20px; flex: none; } :is(#mp, #free) .more { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 18px; padding-left: 14px; padding-right: 16px; font-size: 21px; } .more span { text-align: left; } .more small { display: block; font-size: 16px; font-weight: 400; margin-top: 3px; text-align: left; } .more i { flex: none; width: 11px; height: 11px; border: solid var(--cream); border-width: 0 4px 4px 0; transform: translateY(-3px) rotate(45deg); } .more[aria-expanded=true] i { transform: translateY(3px) rotate(225deg); }
  .opts button { font: 700 20px/1.1 Shot, ui-monospace, monospace; color: var(--cream); background: #0b0b1c80; border: 3px solid var(--ink); outline: 2px solid #a9b0cc; min-height: 50px; padding: 4px 3px 6px; cursor: pointer; text-shadow: 2px 2px var(--ink); overflow-wrap: anywhere; } :is(.o8, .o7) button { font-size: 26px; } .opts .all { min-height: 72px; } .opts .all b { display: block; font-size: 28px; } .opts .all small { font-size: 16px; font-weight: 400; }
  .opts button[aria-pressed=true] { background: var(--gold); color: var(--ink); outline: 3px solid var(--cream); text-shadow: none; box-shadow: inset 0 3px 0 #ffffff80, inset 0 -4px 0 #0000002e; } .opts button:focus-visible { outline: 3px solid var(--gold) !important; outline-offset: 1px !important; } :is(#mp, #free) .btn.begin { background: #2b8446; margin-top: 26px; min-height: 64px; font-size: 25px; }
  .setup h2 { text-shadow: 2px 2px var(--ink); } .setup .how { font-size: 18px; margin: 8px 0 0; } #mp #mRules .more { margin-top: 3px; } #fNote.off { color: var(--gold); } .plain { display: block; margin: 14px auto 0; font: inherit; font-size: 16px; color: var(--muted); background: none; border: 0; padding: 6px 14px; text-decoration: underline; cursor: pointer; }
  @media (max-width: 480px) { .o8 { grid-template-columns: repeat(4, minmax(0, 1fr)); } .o4, .oc { grid-template-columns: repeat(2, minmax(0, 1fr)); } .o7 { gap: 6px; } .opts button { font-size: 18px; } }` }));

// ---- Unlimited mode's setup page. It starts on the settings the mode always had, and only those runs count for the record or a leaderboard
const FREE = { secs: LIVE.seconds, level: 0, ...store.get("free", {}), lives: LIVE.lives, cats: [] }, plainRun = s => !s || !s.cats.length && !s.level && s.lives === LIVE.lives && s.secs === LIVE.seconds;
$("game").after(Object.assign(document.createElement("main"), { id: "free", className: "tile hidden setup", innerHTML: `<div class="in"><h2>Unlimited mode</h2><p class="how">Keep going until you run out of lives.</p>${catsHtml()}${dropHtml("fMore", "More settings", moreHtml(true))}<button class="btn begin" id="fStart">Start</button><p class="how center" id="fNote"></p><button class="plain" id="fBack">Back</button></div>` }));
const freePaint = setupPage($("free"), FREE, "fMore", s => $("fMore").querySelector("small").textContent = setLine(s), () => { store.set("free", { secs: FREE.secs, level: FREE.level }); freeNote(); });
function freeNote() { $("fNote").textContent = plainRun(FREE) ? `Changing the default settings turns off leaderboard eligibility.${P.endless ? ` Your record is ${P.endless} right.` : ""}` : `Not eligible for the leaderboard with these settings. The defaults are General knowledge, ${setLine({ lives: LIVE.lives, level: 0, secs: LIVE.seconds })}.`; $("fNote").classList.toggle("off", !plainRun(FREE)); }
function freeDoor() { freePaint(); freeNote(); setSky(0, true); hideBanner(); show("free"); scrollTo(0, 0); }
const freeStart = () => start("endless", { ...LIVE, seconds: FREE.secs, lives: FREE.lives, set: { ...FREE, cats: [...FREE.cats] } });
$("hEndless").onclick = freeDoor; $("fBack").onclick = renderHome; $("fStart").onclick = () => slide(freeStart); // the page opens right away, like the multiplayer pages
