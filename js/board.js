// ============ Leaderboard ============
// Public boards in two tabs. Daily: today, this week and all time. Unlimited: most correct answers, and the best ratio of right to wrong. Nobody is on them until they join with a nickname and a character.
// A row is { n: nickname, c: character, r: right answers, s: hundredths of a second in all (a miss counts as the full clock), st: days played, k: the number that ranks it }. In the Unlimited rows st is the best run, and for the ratio s is the wrong answers.
// Rows live in the game's Firebase database at <board>/scores/<player>. The database's own rules check every row, and only its owner can change it.
const BOARD_TOP = 25, BOARD_SKILL = 1e8, BOARD_MIN = 200, boardWeek = () => Math.floor((today() + 2) / 7); // weeks start on Monday, like the difficulty
const boardTime = s => s < 10000 ? `${(s / 100).toFixed(1)}s` : s < 360000 ? `${Math.floor(s / 6000)}m ${Math.floor(s / 100) % 60}s` : `${Math.floor(s / 360000)}h ${Math.floor(s / 6000) % 60}m`, boardNum = x => x.toLocaleString("en-US");
const BOARDS = {
  day: { group: "Daily", tab: "Today", path: () => `daily/${today()}`, about: () => `Daily #${today()}. New board in <span class="cd"></span>`, value: x => [`${x.r}/${ROUND}`, boardTime(x.s)], tie: "Most correct answers wins, and speed breaks ties. A miss counts as 15 seconds." },
  week: { group: "Daily", tab: "This week", path: () => `weekly/${boardWeek()}`, about: () => "Every daily since Monday, added up", value: x => [boardNum(x.r), boardTime(x.s)], tie: "Most correct answers wins, and speed breaks ties. A miss counts as 15 seconds." },
  ever: { group: "Daily", tab: "All time", path: () => "alltime/all", about: () => "Every daily, added up", value: x => [boardNum(x.r), boardTime(x.s)], tie: "Most correct answers wins, and speed breaks ties. A miss counts as 15 seconds." },
  most: { group: "Unlimited", tab: "All time", path: () => "unlimited/most", about: () => "Most correct answers, every run added up", value: x => [boardNum(x.r), x.st ? `best run ${x.st}` : "correct"], tie: "Only the default game settings count." },
  ratio: { group: "Unlimited", tab: "Best ratio", path: () => "unlimited/ratio", about: () => "Correct answers for every wrong one", value: x => [x.s ? `${(x.r / x.s).toFixed(1)}:1` : "Perfect", `${boardNum(x.r)} of ${boardNum(x.r + x.s)}`], tie: `You need ${BOARD_MIN} questions answered to get on. Only the default game settings count.` },
};
const BD = { tab: "day", wire: null, seen: {}, me: store.get("lb-me", null), sent: store.get("lb-sent", {}), sending: false, asked: 0 };

// ---- nicknames: short, plain letters, nothing rude (the list is scrambled so it can't be read here)
const NAME_OK = /^[A-Za-z0-9À-ÿ](?:[A-Za-z0-9À-ÿ _.'-]{0,12}[A-Za-z0-9À-ÿ.])$/;
const RUDE = atob("ZnVjayBzaGl0IGN1bnQgbmlnZ2VyIG5pZ2dhIGZhZ2dvdCBiaXRjaCB3aG9yZSBzbHV0IHBlbmlzIHZhZ2luYSBkaWxkbyBwdXNzeSBibG93am9iIHdhbmsgaml6eiByZXRhcmQgaGl0bGVyIG5hemkgcmFwaXN0IHBvcm4gYXNzaG9sZSBraWtlIGNoaW5rIHRyYW5ueSBtb2xlc3QgcGVkbw==").split(" "), RUDE_WORD = new Set(atob("ZmFnIGNvY2sgZGljayBjdW0gdGl0cyBhc3Mgc2V4IHJhcGUga2trIGFuYWwgY29vbiBzcGljIGR5a2UgdHdhdCBob2UgYXJzZSB0aXQgZnVrIGZ1YyBmY2sgc2h0IGJ0Y2g=").split(" "));
function rude(name) {
  const plain = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[013457]/g, d => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t" })[d]), all = plain.replace(/[^a-z]/g, ""), once = all.replace(/(.)\1+/g, "$1");
  return RUDE.some(w => all.includes(w) || once.includes(w)) || plain.split(/[^a-z]+/).some(w => RUDE_WORD.has(w)) || RUDE_WORD.has(all);
}
const nameTrouble = n => n.length < 2 ? "Use at least 2 letters." : !NAME_OK.test(n) ? "Use up to 14 letters and numbers." : rude(n) ? "Pick a different nickname." : "";

// ---- the live site's database, over plain web requests. A player gets an anonymous account when they join, which is what keeps others from changing their scores
const fireBoard = (() => {
  const KEY = "AIzaSyDnYQ4xMB_rmKZPrrJ3QuSUK2qq0VvR-eY", ROOT = "projects/stroke-of-genius-8d594/databases/(default)/documents", URL_ = `https://firestore.googleapis.com/v1/${ROOT}`; let pass = null;
  const ask = async (url, body, method = "POST", token) => { const r = await fetch(url, { method, headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) }, ...(body && { body: JSON.stringify(body) }) }); if (!r.ok) throw Object.assign(new Error("board"), { status: r.status }); return r.json(); };
  const pack = row => ({ fields: Object.fromEntries(Object.entries(row).map(([k, v]) => [k, typeof v === "number" ? { integerValue: String(v) } : { stringValue: v }])) });
  const open = d => ({ id: d.name.split("/").pop(), ...Object.fromEntries(Object.entries(d.fields).map(([k, v]) => [k, v.integerValue != null ? +v.integerValue : v.stringValue])) });
  async function signIn() {
    if (pass && pass.until > Date.now()) return pass; const kept = store.get("lb-auth", null);
    if (kept) try { const r = await ask(`https://securetoken.googleapis.com/v1/token?key=${KEY}`, { grant_type: "refresh_token", refresh_token: kept.refresh }); store.set("lb-auth", { uid: r.user_id, refresh: r.refresh_token }); return pass = { uid: r.user_id, token: r.id_token, until: Date.now() + 3e6 }; } catch (e) { if (e.status !== 400) throw e; } // a refused account is replaced, a lost connection is not
    const r = await ask(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${KEY}`, { returnSecureToken: true }); store.set("lb-auth", { uid: r.localId, refresh: r.refreshToken }); store.set("lb-sent", BD.sent = {}); return pass = { uid: r.localId, token: r.idToken, until: Date.now() + 3e6 };
  }
  const count = async (path, where) => { const r = await ask(`${URL_}/${path}:runAggregationQuery`, { structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: "scores" }], ...where }, aggregations: [{ alias: "n", count: {} }] } }); return +r[0].result.aggregateFields.n.integerValue; };
  return {
    me: () => store.get("lb-auth", null)?.uid,
    top: async (path, n) => (await ask(`${URL_}/${path}:runQuery`, { structuredQuery: { from: [{ collectionId: "scores" }], orderBy: [{ field: { fieldPath: "k" }, direction: "DESCENDING" }], limit: n } })).filter(x => x.document).map(x => open(x.document)),
    size: path => count(path, {}),
    above: (path, v) => count(path, { where: { fieldFilter: { field: { fieldPath: "k" }, op: "GREATER_THAN", value: { integerValue: String(v) } } } }),
    put: async (path, row) => { const p = await signIn(); await ask(`${URL_}/${path}/scores/${p.uid}`, pack(row), "PATCH", p.token); },
    drop: async path => { const p = await signIn(); await ask(`${URL_}/${path}/scores/${p.uid}`, null, "DELETE", p.token); },
  };
})();
BD.wire = fireBoard; // the preview swaps in sample players

// ---- your own scores
const boardKey = (r, s) => r * BOARD_SKILL + BOARD_SKILL - 1 - s, boardSecs = times => Math.round(times.reduce((a, t) => a + (t == null ? LIVE.seconds : Math.min(t, LIVE.seconds)), 0) * 100);
const boardDaily = () => P.daily && P.daily.day === today() && P.daily.times?.length === ROUND ? { r: P.daily.correct ?? P.daily.times.filter(t => t != null).length, s: boardSecs(P.daily.times) } : null;
function boardDays() { // finished dailies are added up in the browser, once each: this week's one by one, and a running total for all time
  let w = store.get("lb-week", null), all = store.get("lb-ever", null); if (!w || w.w !== boardWeek()) w = { w: boardWeek(), days: {} }; const d = boardDaily(), sum = Object.values(w.days);
  all ??= { r: sum.reduce((a, x) => a + x[0], 0), s: sum.reduce((a, x) => a + x[1], 0), st: sum.length, last: Math.max(0, ...Object.keys(w.days)) };
  if (d && all.last < today()) { all = { r: all.r + d.r, s: all.s + d.s, st: all.st + 1, last: today() }; } if (d) { w.days[today()] = [d.r, d.s]; store.set("lb-week", w); store.set("lb-ever", all); }
  const now = Object.values(w.days); return { week: { r: now.reduce((a, x) => a + x[0], 0), s: now.reduce((a, x) => a + x[1], 0), st: now.length }, ever: all };
}
// Unlimited is counted answer by answer, so walking away from a run doesn't hide a miss. t is every right answer there has been, r and w are the right and wrong ones since the leaderboard began
const boardFree = () => store.get("lb-free", null) || { t: Math.max(DONE.total, P.endless), r: 0, w: 0 };
function boardAnswer(g, ok) { if (g.mode !== "endless" || !plainRun(C.set)) return; const f = boardFree(); ok ? (f.t++, f.r++) : f.w++; store.set("lb-free", f); }
function boardRows() { // path to row, for everything you have a score in
  if (!BD.me) return {}; const row = (r, s, st, k = boardKey(r, s)) => ({ n: BD.me.n, c: BD.me.c, r, s, k, st }), d = boardDaily(), { week, ever } = boardDays(), f = boardFree(), out = {};
  if (d) out[BOARDS.day.path()] = row(d.r, d.s, 1); if (week.st) out[BOARDS.week.path()] = row(week.r, week.s, week.st); if (ever.st) out[BOARDS.ever.path()] = row(ever.r, ever.s, ever.st);
  if (f.t) out[BOARDS.most.path()] = row(f.t, 0, Math.min(P.endless, f.t)); if (f.r + f.w >= BOARD_MIN) out[BOARDS.ratio.path()] = row(f.r, f.w, 0, Math.floor(f.r * 1e6 / (f.r + f.w))); return out;
}
async function boardSend() { // sends what changed since last time. Whatever fails goes again on the next visit
  if (!BD.me || BD.sending) return; BD.sending = true; let ok = true;
  for (const [path, row] of Object.entries(boardRows())) { const sign = JSON.stringify(row); if (BD.sent[path] === sign) continue; try { await BD.wire.put(path, row); BD.sent[path] = sign; delete BD.seen[path]; } catch { ok = false; } }
  for (const p of Object.keys(BD.sent)) if (p.startsWith("daily/") && +p.slice(6) < today() - 7 || p.startsWith("weekly/") && +p.slice(7) < boardWeek() - 1) delete BD.sent[p]; // old boards are done with
  store.set("lb-sent", BD.sent); BD.sending = false; return ok;
}
function boardPlayed(g) { if (g.mode === "daily") { boardDays(); boardInviteSoon(); } boardSend().then(() => boardPlace("day")).then(boardBadge).catch(() => {}); }

// ---- reading a board
async function boardRead(id) {
  const path = BOARDS[id].path(), old = BD.seen[path], mine = BD.wire.me(); let got = old;
  if (!old || Date.now() - old.at > 45000) { const [top, size] = await Promise.all([BD.wire.top(path, BOARD_TOP), BD.wire.size(path)]); got = BD.seen[path] = { top, size, at: Date.now() }; }
  const rows = []; got.top.forEach((x, i) => rows.push({ ...x, me: x.id === mine, n: nameTrouble(String(x.n)) ? "Mystery guest" : x.n, c: Math.min(17, Math.max(0, x.c | 0)), rank: i && rows[i - 1].k === x.k ? rows[i - 1].rank : i + 1 }));
  let own = rows.find(x => x.me); if (!own) { const r = boardRows()[path]; if (r && BD.sent[path]) own = { ...r, me: true, rank: await BD.wire.above(path, r.k) + 1 }; }
  return { rows, own, size: got.size };
}
async function boardPlace(id) { if (!BD.me || !boardDaily()) return; const { own } = await boardRead(id); if (own) store.set("lb-place", { day: today(), rank: own.rank }); }
function boardBadge() { const p = store.get("lb-place", null); $("boardCount").textContent = !BD.me ? "Join" : p && p.day === today() ? `#${p.rank}` : "Top 25"; }

// ---- the page
document.head.insertAdjacentHTML("beforeend", `<style>
  #shelf { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; margin: 0 7px 34px; } #shelf > button { width: 100%; height: 80px; margin: 0; padding: 0 4px; grid-template: "b b" auto "i n" auto / 1fr 1fr; align-content: center; gap: 5px 9px; } #shelf span { grid-area: i; justify-self: end; line-height: 0; } #shelf b { grid-area: b; justify-self: center; font-size: clamp(20px, 5.9vw, 27px); } #shelf small { grid-area: n; justify-self: start; font-size: 16px; line-height: 1.15; }
  #hBoard { --strip: #0f7484; --hi: #d0fbffa0; --side: #80e8f080; --low: #04343e90; --lip: #073c46; } .podicon { display: block; width: 36px; height: 28px; image-rendering: pixelated; }
  #board .tile { --mat: #2b1038; border: 5px solid var(--gilt); box-shadow: 0 0 0 3px var(--ink), inset 0 0 0 3px var(--gilt2), 0 10px 18px 3px #00000080; margin: 3px 3px 24px; padding: 3px; } #board .tile > .in { padding: 14px 12px 16px; } #board h2 { text-shadow: 2px 2px var(--ink); }
  #boardBack { font: inherit; font-size: 17px; color: var(--cream); background: #0000004a; border: 0; min-height: 44px; padding: 2px 14px; cursor: pointer; }
  .btabs { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin: 12px 3px 0; } .bsubs { display: flex; margin: 12px 3px 0; background: #0b0b1c66; border: 3px solid var(--ink); } .bsubs button { flex: 1 1 0; font: inherit; font-size: clamp(16px, 4.6vw, 19px); line-height: 1; min-height: 44px; padding: 2px 0; color: var(--muted); background: none; border: 0; cursor: pointer; white-space: nowrap; } .bsubs button[aria-pressed=true] { background: #7a5414; color: var(--cream); text-shadow: 2px 2px var(--ink); } .btabs button { font: inherit; font-size: clamp(20px, 5.8vw, 24px); line-height: 1; min-height: 50px; padding: 2px 0; color: var(--cream); cursor: pointer; background: #0b0b1c66; border: 3px solid var(--ink); outline: 2px solid #8a7aa0; } .btabs button[aria-selected=true] { background: #8a1e34; outline: 3px solid var(--gold); text-shadow: 2px 2px var(--ink); }
  #board :is(button, input):focus-visible { outline: 3px solid var(--gold) !important; outline-offset: 2px !important; } #boardAbout { text-align: center; margin: 14px 0 0; font-size: 17px; color: var(--muted); }
  .podium { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: end; margin: 6px 3px 16px; text-align: center; } .podium > div { display: flex; flex-direction: column; align-items: center; min-width: 0; } .podium .who { --k: 2.5; margin-bottom: -5px; position: relative; z-index: 1; } .podium .p1 .who { --k: 3; } .podium .p1 .ico { margin-bottom: 3px; }
  .step { width: 100%; padding: 9px 3px 7px; border: 3px solid var(--ink); background: linear-gradient(#ffffff40 0 5px, transparent 5px), linear-gradient(var(--top), var(--low)); line-height: 1; text-shadow: none; color: #14101f; } .p1 .step { height: 128px; --top: #ffd43c; --low: #c98412; } .p2 .step { height: 106px; --top: #dfe3ec; --low: #8f96aa; } .p3 .step { height: 92px; --top: #eb9a5c; --low: #a85a26; } .podium > .p2 { order: 1; } .podium > .p1 { order: 2; } .podium > .p3 { order: 3; } .step b { display: block; font-size: clamp(16px, 4.5vw, 22px); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .step strong { display: block; white-space: nowrap; font-size: clamp(20px, 5.6vw, 27px); margin-top: 5px; } .step small { display: block; font-size: 15px; margin-top: 2px; } .p1 .step b { margin-top: 5px; } .podium .me .step { outline: 3px solid #fffdf2; }
  .brows { list-style: none; margin: 0 3px; padding: 0; } .brows li { display: grid; grid-template-columns: 38px 34px minmax(0, 1fr) auto; gap: 8px; align-items: center; min-height: 48px; padding: 3px 9px 3px 4px; border-top: 2px solid #ffffff1c; font-size: 20px; line-height: 1; } .brows li:nth-child(odd) { background: #0b0b1c4a; } .brows .no { text-align: right; color: var(--muted); font-size: 19px; } .brows .who { --k: 1; animation: none; } .brows b { font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.2; } .brows .val { text-align: right; white-space: nowrap; } .brows .val small { display: block; color: var(--muted); font-size: 15px; margin-top: 2px; } .brows li.me { background: #7a5414; outline: 3px solid var(--gold); position: relative; } .brows li.me :is(.no, small) { color: var(--cream); } .brows li.gap { display: block; min-height: 0; text-align: center; color: var(--muted); background: none; padding: 4px; }
  #boardNote { text-align: center; color: var(--muted); font-size: 16px; line-height: 1.25; margin: 14px 0 0; } #boardWait { text-align: center; padding: 46px 10px; font-size: 21px; line-height: 1.3; } #boardWait .btn { margin-top: 16px; }
  .bme { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 12px; align-items: center; } .bme .who { --k: 1.5; } .bme b { display: block; font-size: 23px; line-height: 1.1; overflow-wrap: anywhere; } .bme small { font-size: 16px; color: var(--muted); line-height: 1.2; display: block; } #board .bme .btn { width: auto; min-height: 48px; font-size: 20px; padding: 4px 16px; background: #8a1e34; }
  #prize .bform { text-align: left; } #prize .bform label { display: block; font-size: 18px; margin: 14px 0 6px; } #prize .bform input { width: calc(100% - 6px); margin: 3px; font: 700 26px/1.1 Shot, ui-monospace, monospace; color: var(--ink); background: var(--cream); border: 3px solid var(--ink); outline: 3px solid var(--cream); min-height: 54px; padding: 6px 12px; border-radius: 0; } #prize .bform input:focus { outline-color: var(--gold); } #prize .bform p { font-size: 16px; line-height: 1.25; margin: 6px 0 0; } #boardErr { color: var(--gold); min-height: 1.3em; }
  .call { display: flex; align-items: center; gap: 26px; margin: 22px 4px 14px; } #caller { position: relative; flex: none; width: 108px; height: 108px; background: url(images/men/scream.png) 0 0 / 800% 100% no-repeat; image-rendering: pixelated; } #prize #callSays { position: relative; flex: 1; margin: 0; padding: 12px; background: var(--cream); color: var(--ink); border: 3px solid var(--ink); font-size: 22px; line-height: 1.1; text-shadow: none; } #callSays::before { content: ""; position: absolute; left: -12px; top: 50%; width: 9px; height: 9px; background: var(--cream); box-shadow: 0 0 0 3px var(--ink); clip-path: inset(-3px 0 -3px -3px); } #prize .bform .center { text-align: center; } #prize :is(#boardJoin, #callSee) { background: #2b8446; } #prize :is(.call ~ form #boardJoin, #callSee) { border: 3px solid var(--ink); outline: 3px solid var(--cream); margin: 3px 3px 14px; width: calc(100% - 6px); } #prize .bform h2 { text-align: center; } #callName { margin-top: 13px !important; } .call ~ form #boardErr { margin: 2px 0 4px !important; } @media (max-width: 350px) { .call { gap: 22px; margin: 16px 0 10px; } #caller { width: 84px; height: 84px; } #prize #callSays { font-size: 18px; padding: 8px; } }
  .bcast { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; } .bcast button { padding: 4px 0 2px; background: #0b0b1c66; border: 2px solid var(--ink); outline: 2px solid transparent; cursor: pointer; display: grid; place-items: center; min-height: 48px; } .bcast button[aria-pressed=true] { background: #7a5414; outline-color: var(--gold); } .bcast .who { --k: 1; animation: none; } #boardJoin { background: #2b8446; margin-top: 12px; } #boardQuit { font: inherit; font-size: 16px; color: var(--muted); background: none; border: 0; text-decoration: underline; cursor: pointer; min-height: 44px; width: 100%; }
</style>`);
const podIcon = `<svg class="podicon" viewBox="0 0 14 11" shape-rendering="crispEdges" aria-hidden="true"><path fill="#0b0b1c" d="M4 0h6v4h4v7H0V3h4z"/><path fill="#ffd43c" d="M5 1h4v9H5z"/><path fill="#dfe3ec" d="M1 4h3v6H1z"/><path fill="#eb9a5c" d="M10 6h3v4h-3z"/><path fill="#8a4c08" d="M6 3h1V2h1v5H7V4H6z"/></svg>`;
$("hCase").insertAdjacentHTML("beforebegin", `<div id="shelf"><button id="hBoard"><span>${podIcon}</span><b>Leaderboard</b><small id="boardCount"></small></button></div>`); $("shelf").append($("hCase")); // the two share one row
$("case").insertAdjacentHTML("afterend", `<main class="hidden" id="board"><section class="tile"><div class="in"><div class="casehead"><h2>Leaderboard</h2><button id="boardBack">Back</button></div><div class="btabs" role="tablist"><button role="tab" data-group="Daily">Daily</button><button role="tab" data-group="Unlimited">Unlimited</button></div><div class="bsubs" id="boardSubs"></div><p id="boardAbout"></p><div id="boardBody" aria-live="polite"></div><p id="boardNote"></p></div></section><section class="tile"><div class="in" id="boardMe"></div></section></main>`);
const who = (c, pose = "still") => `<i class="who" data-pose="${pose}" style="--c:${c}"></i>`;
function boardMine() {
  const has = Object.keys(boardRows()).length;
  $("boardMe").innerHTML = `<div class="bme">${who(BD.me ? BD.me.c : Math.max(0, store.get("mp-who", 4)))}<div>${BD.me ? `<b>${esc(BD.me.n)}</b><small>${has ? "Your scores go up by themselves" : "Play a daily or Unlimited to get on the board"}</small>` : `<b>Want your name up here?</b><small>Pick a nickname and a character. It's free.</small>`}</div><button class="btn" id="boardEdit">${BD.me ? "Change" : "Join"}</button></div>`; $("boardEdit").onclick = boardForm;
}
async function boardShow(id = BD.tab) {
  BD.tab = id; const b = BOARDS[id], asked = ++BD.asked, here = () => asked === BD.asked && !$("board").classList.contains("hidden"); document.querySelectorAll(".btabs button").forEach(t => t.setAttribute("aria-selected", t.dataset.group === b.group));
  $("boardSubs").innerHTML = Object.entries(BOARDS).filter(([, x]) => x.group === b.group).map(([k, x]) => `<button data-id="${k}" aria-pressed="${k === id}">${x.tab}</button>`).join(""); $("boardSubs").querySelectorAll("button").forEach(t => t.onclick = () => boardGo(t.dataset.id)); $("boardAbout").innerHTML = b.about(); $("boardNote").textContent = ""; tickClock(); boardMine();
  if (!BD.seen[b.path()]) $("boardBody").innerHTML = `<p id="boardWait">Hanging the scores...</p>`;
  let got; try { got = await boardRead(id); } catch { if (here()) { $("boardBody").innerHTML = `<div id="boardWait">Couldn't reach the leaderboard.<button class="btn" id="boardAgain">Try again</button></div>`; $("boardAgain").onclick = () => boardShow(id); } return; }
  if (!here()) return; const { rows, own, size } = got; if (id === "day" && own) { store.set("lb-place", { day: today(), rank: own.rank }); boardBadge(); }
  if (!rows.length) { $("boardBody").innerHTML = `<p id="boardWait">Nobody's up here yet. First place is wide open.</p>`; $("boardNote").textContent = b.tie; return; }
  const done = boardFree().r + boardFree().w, val = x => b.value(x), li = x => `<li class="${x.me ? "me" : ""}"><span class="no">${x.rank}</span>${who(x.c)}<b>${esc(x.n)}</b><span class="val">${val(x)[0]}<small>${val(x)[1]}</small></span></li>`;
  $("boardBody").innerHTML = `<div class="podium">${rows.slice(0, 3).map((x, i) => `<div class="p${i + 1} ${x.me ? "me" : ""}">${i ? "" : icon("crown", "g", 34)}${who(x.c, i ? "idle" : "cheer")}<div class="step"><b>${esc(x.n)}</b><strong>${val(x)[0]}</strong><small>${val(x)[1]}</small></div></div>`).join("")}</div><ol class="brows">${rows.slice(3).map(li).join("")}${own && !rows.some(x => x.me) ? `<li class="gap" aria-hidden="true">...</li>${li(own)}` : ""}</ol>`;
  $("boardNote").textContent = `${size > 1 ? `${size.toLocaleString("en-US")} players${own && (size - own.rank) / size >= .2 ? `, and you're ahead of ${Math.floor((size - own.rank) / size * 100)}% of them` : ""}. ` : ""}${id === "ratio" && !own && done ? `You've answered ${boardNum(done)} so far. ` : ""}${b.tie}`;
}
async function boardEnter(n, c) { const was = BD.me; BD.me = { n, c }; if (!await boardSend()) { BD.me = was; return false; } store.set("lb-me", BD.me); BD.seen = {}; sfx.fanfare(); return true; }
function boardForm() {
  let c = BD.me ? BD.me.c : store.get("mp-who", -1); if (!(c >= 0 && c < 18)) c = Math.floor(Math.random() * 18);
  prize(`<h2>${BD.me ? "Change your name" : "Join the leaderboard"}</h2><form class="bform" autocomplete="off"><label for="boardName">Nickname</label><input id="boardName" maxlength="14" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" value="${esc(BD.me ? BD.me.n : store.get("mp-name", ""))}"><p class="muted">Everyone can see it, so skip your full name.</p><label id="boardPick">Character</label><div class="bcast" role="group" aria-labelledby="boardPick">${CAST.map(([name], i) => `<button type="button" data-c="${i}" aria-label="${esc(name)}">${who(i)}</button>`).join("")}</div><p id="boardErr" role="alert"></p><button class="btn" id="boardJoin">${BD.me ? "Save" : "Join"}</button>${BD.me ? `<button type="button" id="boardQuit">Leave the leaderboard</button>` : ""}</form>`);
  const mark = () => document.querySelectorAll(".bcast button").forEach(x => x.setAttribute("aria-pressed", +x.dataset.c === c)); mark(); document.querySelectorAll(".bcast button").forEach(x => x.onclick = () => { c = +x.dataset.c; mark(); });
  const err = t => $("boardErr").textContent = t, busy = on => ["boardJoin", "boardQuit"].forEach(i => { if ($(i)) $(i).disabled = on; });
  $("prizeIn").querySelector("form").onsubmit = async e => {
    e.preventDefault(); const n = $("boardName").value.trim().replace(/\s+/g, " "), bad = nameTrouble(n); if (bad) return err(bad); busy(true); err("Saving...");
    if (!await boardEnter(n, c)) { busy(false); return err("Couldn't save that. Try again in a moment."); }
    $("prize").close(); boardShow().then(boardBadge);
  };
  if ($("boardQuit")) $("boardQuit").onclick = async () => { // takes every row of yours down
    if ($("boardQuit").dataset.sure !== "1") { $("boardQuit").dataset.sure = "1"; $("boardQuit").textContent = "Tap again to take your scores down"; return; }
    busy(true); try { for (const p of Object.keys(BD.sent)) { await BD.wire.drop(p); delete BD.sent[p]; } } catch { store.set("lb-sent", BD.sent); busy(false); return err("Couldn't do that. Try again in a moment."); }
    BD.me = null; store.set("lb-me", null); store.set("lb-sent", BD.sent = {}); store.set("lb-place", null); BD.seen = {}; $("prize").close(); boardShow().then(boardBadge);
  };
}
// ---- the Scream's invitation: 10 seconds into the results of the daily, for anyone who isn't on the leaderboard. Once a day, and never again after three no thanks. lb-ask is { day last asked, times turned down }
const INVITE_WAIT = 10000, INVITE_MAX = 3; let inviteDue = 0;
const caller = { f: 0, draw() { const el = $("caller"); if (!el) return; const u = performance.now() / 1000 % 5; caller.f = calm ? 5 : u < 2.6 ? [2, 3, 4, 5, 6, 4, 6, 4, 6, 5, 3, 2][Math.min(11, Math.floor(u * 4.6))] : 0; el.style.backgroundPositionX = `${caller.f / 7 * 100}%`; if ($("prize").open) setTimeout(caller.draw, 110); } }; // the same scream he gives on the home page
function boardInviteSoon(sample = false) {
  clearTimeout(inviteDue); const ask = store.get("lb-ask", { day: 0, no: 0 }); if (!sample && (BD.me || ask.day === today() || ask.no >= INVITE_MAX)) return;
  const due = () => { if ($("end").classList.contains("hidden") || $("day").classList.contains("hidden")) return; if (document.querySelector("dialog[open]")) { inviteDue = setTimeout(due, 3000); return; } if (!sample) store.set("lb-ask", { day: today(), no: ask.no + 1 }); boardInvite(); };
  inviteDue = setTimeout(due, INVITE_WAIT);
}
function boardInvite() {
  const got = boardDaily(), says = t => $("callSays").textContent = t; let c = BD.me ? BD.me.c : store.get("mp-who", -1); if (!(c >= 0 && c < 18)) c = Math.floor(Math.random() * 18);
  prize(`<div class="call"><i id="caller" role="img" aria-label="The Scream"></i><p id="callSays">AAAAH! Nobody knows who painted this!</p></div><form class="bform" autocomplete="off"><h2>Sign your work</h2><p class="center">${got ? `You got ${got.r} of ${ROUND} today. ` : ""}Pick a nickname to get on the leaderboard.</p><input id="callName" aria-label="Nickname" placeholder="Nickname" maxlength="14" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" value="${esc(BD.me ? BD.me.n : store.get("mp-name", ""))}"><p class="muted center">Everyone can see it, so no full names.</p><p id="boardErr" class="center" role="alert"></p><button class="btn" id="boardJoin">Put me on the board</button></form>`);
  $("prizeBack").textContent = "Not now"; $("prizeBack").classList.add("quiet"); caller.draw(); sfx.close(); if (matchMedia("(pointer: fine)").matches) $("callName").focus({ preventScroll: true }); // on a phone the keyboard waits for a tap
  $("prizeIn").querySelector("form").onsubmit = async e => {
    e.preventDefault(); const err = t => $("boardErr").textContent = t, n = $("callName").value.trim().replace(/\s+/g, " "), bad = nameTrouble(n); if (bad) return err(bad);
    $("boardJoin").disabled = true; err("Saving..."); if (!await boardEnter(n, c)) { $("boardJoin").disabled = false; return err("Couldn't save that. Try again in a moment."); }
    let own = null; try { ({ own } = await boardRead("day")); if (own) store.set("lb-place", { day: today(), rank: own.rank }); } catch {} boardBadge(); if (!$("prize").open) return;
    says(own ? `AAAAH! You're number ${own.rank} today!` : "AAAAH! You're on the board!"); $("prizeIn").querySelector("form").outerHTML = `<h2>Nice to meet you, ${esc(n)}</h2><p>Your scores go up by themselves from now on. You can change your name or pick a character on the leaderboard.</p><button class="btn" id="callSee">See the leaderboard</button>`;
    $("prizeBack").textContent = "Back to my results"; $("callSee").onclick = () => { $("prize").close(); renderBoard(); }; $("callSee").focus({ preventScroll: true });
  };
}
const boardGo = id => { boardShow(id); tone(660, .05, "triangle", .08); };
function renderBoard() { show("board"); scrollTo(0, 0); boardSend().then(ok => ok && boardShow()); boardShow(); }
$("hBoard").onclick = renderBoard; $("boardBack").onclick = renderHome; document.querySelectorAll(".btabs button").forEach(t => t.onclick = () => boardGo(t.dataset.group === "Daily" ? "day" : "most"));
if (P.daily && BD.me) boardSend().then(() => boardPlace("day")).then(boardBadge).catch(() => {}); boardBadge();
