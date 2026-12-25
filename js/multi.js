// ============ Multiplayer ============
// Friends share a four-letter code and each plays as a famous character from books, history or myth. Everyone sees the question; one player at a time has the box and the clock.
// A right answer brings a new question for the next player. A miss passes the same question on. When someone gets a passed question, everyone who missed it loses a life; when nobody does, nobody loses one.
// The last one with lives wins. The player who opens the lobby runs the game: their page keeps the clock and the lives, and sends everyone the state.
// Party is the same game on one device: every player is local, the wire goes nowhere, and each turn waits for "I'm ready" while the device is passed.
// Nothing is stored anywhere. A page only talks to the others through a "wire": the preview uses the artifact's live room, the live site connects browsers directly (PeerJS).
const MP_SECS = 12, MP_LIVES = 5, MP_MAX = 8, MP_GRACE = 1300, MP_AWAY = 7000, MP_HOLD = 90000, MP_RUN = 1300, MP_SHOT = 1500, MP_HEAT = 2; // SHOT: the brush turns, flicks its paint and the question opens. HEAT: right answers in a row for the next color
const CAST = [["Sherlock Holmes", "the detective of Baker Street"], ["Count Dracula", "the vampire"], ["Franken\u00adstein's monster", "from Mary Shelley's book"], ["Alice", "Alice's Adventures in Wonderland"], ["Peter Pan", "from Neverland"], ["Winnie-the-Pooh", "from the Hundred Acre Wood"], ["Robin Hood", "of Sherwood Forest"], ["Isaac Newton", "the scientist with the apple"], ["Cleopatra", "queen of Egypt"], ["King Tut", "pharaoh of Egypt"], ["Genghis Khan", "of the Mongol Empire"], ["Napoleon", "emperor of France"], ["George Washington", "first US president"], ["Mansa Musa", "ruler of Mali"], ["Zeus", "god of the sky"], ["Poseidon", "god of the sea"], ["Abe Lincoln", "16th US president"], ["Marie Curie", "discoverer of radium"]]; // rows of images/men/cast.png, poses in columns. The storybook characters are drawn as in their first books, which are free to use: no red shirt on Pooh, no bolts on the monster
const MP_LETTERS = "BCDFGHJKLMNPQRSTVWXZ"; // no vowels, so a code never spells a word
const mpSet = () => MP.party || HG?.set || MP.s?.set || { secs: MP_SECS, lives: MP_LIVES, level: 0, cats: [] }; // the host chooses in the lobby, and everyone else gets the choice with the state
const mpSecs = () => mpSet().secs, mpFew = () => MP.party && HG.players.length === 1 ? 1 : 2; // FEW: a game ends with fewer players than this alive
const mpLives = () => mpSet().lives || 1, mpFree = () => mpSet().lives === 0, hit = p => { if (!mpFree()) p.lives--; return !mpFree(); }; // FREE: a game with unlimited lives goes on until someone ends it, or online, until the host does
const mpCode = () => Array.from({ length: 4 }, () => MP_LETTERS[Math.floor(Math.random() * MP_LETTERS.length)]).join("");
const mpClean = s => String(s ?? "").replace(/[^\p{L}\p{N} ._'-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 10);
const MP = { wire: null, code: "", host: false, s: null, end: 0, seen: "", tick: 6, sent: 0, heard: 0, boss: null, busy: false, timers: [] };
const mpKey = (() => { let k; try { k = sessionStorage.getItem("ls2-mp"); if (!k) sessionStorage.setItem("ls2-mp", k = Math.random().toString(36).slice(2)); } catch {} return k || Math.random().toString(36).slice(2); })(); // lets a player who drops out for a moment take their seat back

// ---- wires. Each gives { me, send(message), close() } and calls hear(from, message) and gone(from)
async function roomWire(code, host, hear, gone) {
  const lobby = await claude.use("room"); if (!lobby) throw "off";
  const room = await lobby.join("sog-" + code.toLowerCase());
  const me = await new Promise((ok, no) => { const late = setTimeout(() => no("slow"), 9000); room.onPeers(({ peers, left }) => { const mine = peers.find(p => p.sameTab); if (mine) { clearTimeout(late); ok(mine.peer); } left.forEach(p => gone(p.peer)); }, () => no("off")); });
  room.on("m", m => { if (!m.sameTab) hear(m.peer, m.data); }, () => gone(null));
  if (host) { await new Promise(r => setTimeout(r, 900)); if (room.peers().some(p => !p.sameTab)) { room.leave(); throw "taken"; } }
  return { me, send: m => room.emit("m", m).catch(() => {}), close: () => room.leave() };
}
const loadPeer = () => window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "js/vendor/peerjs.min.js"; s.onload = ok; s.onerror = () => no("off"); document.head.appendChild(s); });
async function peerWire(code, host, hear, gone) {
  await loadPeer(); const id = c => "stroke-of-genius-" + c.toLowerCase(), peer = host ? new Peer(id(code), window.MP_PEER || {}) : new Peer(window.MP_PEER || {}), conns = new Map();
  await new Promise((ok, no) => { const late = setTimeout(() => { peer.destroy(); no("slow"); }, 12000); peer.on("open", () => { clearTimeout(late); ok(); }); peer.on("error", e => { clearTimeout(late); if (!peer.open) peer.destroy(); no(e.type === "unavailable-id" ? "taken" : e.type === "peer-unavailable" ? "none" : "slow"); }); });
  const wear = c => { c.on("open", () => conns.set(c.peer, c)); c.on("data", m => { conns.set(c.peer, c); hear(c.peer, m); }); const off = () => { if (conns.get(c.peer) === c) { conns.delete(c.peer); gone(c.peer); } }; c.on("close", off); c.on("error", off); return c; };
  peer.on("disconnected", () => { if (!peer.destroyed) try { peer.reconnect(); } catch {} }); // only the meeting point dropped, so running games carry on
  if (host) peer.on("connection", wear);
  else await new Promise((ok, no) => { const late = setTimeout(() => { peer.destroy(); no("none"); }, 12000); peer.on("error", e => { if (e.type === "peer-unavailable") { clearTimeout(late); peer.destroy(); no("none"); } }); wear(peer.connect(id(code), { reliable: true })).on("open", () => { clearTimeout(late); ok(); }); });
  return { me: peer.id, send: m => conns.forEach(c => { if (c.open) c.send(m); }), close: () => setTimeout(() => peer.destroy(), 250) }; // the goodbye goes out first
}
const openWire = (...a) => window.claude?.use ? roomWire(...a) : peerWire(...a);

// ---- the host's side: the only place where lives, turns and time are decided
let HG = null;
const seatOf = from => HG.players.find(p => p.id === from), alive = () => HG.players.filter(p => p.lives > 0);
function openHost(me, name) { HG = { set: { ...ONLINE, cats: [...ONLINE.cats] }, phase: "lobby", players: [], n: 0, tid: 0, turn: 0, q: null, tried: [], last: null, end: 0, pids: 0, used: null, said: 0, seen: {}, keys: {}, heard: null }; takeSeat(me, name, mpKey, store.get("mp-who", -1)); MP.timers.push(setInterval(hostTick, 200)); }
function tell() { // everyone gets the whole state every time, so a lost message fixes itself
  const { phase, players, n, tid, turn, last, heard } = HG, q = HG.q && phase !== "lobby" ? { id: HG.q.id, q: HG.q.q, a: HG.q.a, ok: HG.q.ok, show: HG.q.show, cat: HG.q.cat, d: HG.q.d, pic: HG.q.pic } : null;
  const s = { set: HG.set, phase, players, n, tid, turn, last, heard, q, tried: HG.tried, heat: HG.heat || 0, left: Math.round(HG.end - performance.now()) }; HG.said = performance.now(); MP.wire.send({ t: "state", s }); hearState(JSON.parse(JSON.stringify(s)));
}
const freeWho = () => CAST.map((_, k) => k).filter(k => !HG.players.some(p => p.who === k && !p.out));
function takeSeat(from, name, key, who) {
  HG.seen[from] = performance.now(); const old = HG.players.find(p => HG.keys[p.pid] === key && !p.on && !p.out), here = seatOf(from);
  if (old) { old.id = from; old.on = true; } else if (here) { if (!here.on) here.on = true; }
  else {
    if (HG.phase === "lobby" && HG.players.length >= MP_MAX) HG.players = HG.players.filter(p => p.on); // a full lobby gives away the seats of whoever stepped out
    if (HG.players.filter(p => !p.out).length >= MP_MAX) return MP.wire.send({ t: "full", to: from });
    let nice = mpClean(name) || "Player", k = 2; const base = nice; while (HG.players.some(p => p.name.toLowerCase() === nice.toLowerCase())) nice = `${base.slice(0, 8)} ${k++}`;
    const free = freeWho(), p = { pid: ++HG.pids, id: from, name: nice, who: free.includes(who) ? who : free[Math.floor(Math.random() * free.length)] ?? 0, lives: HG.phase === "lobby" ? mpLives() : 0, right: 0, on: true, wait: HG.phase !== "lobby" }; HG.keys[p.pid] = key; HG.players.push(p);
  }
  tell();
}
function hostHears(from, m) {
  if (!HG || !m || typeof m !== "object") return; HG.seen[from] = performance.now(); const p = MP.party ? HG.players.find(p => p.pid === HG.turn) : seatOf(from);
  if (m.t === "hello") return takeSeat(from, m.name, String(m.key), m.who);
  if (!p) return; if (!p.on && !p.out && m.t === "ping") { p.on = true; tell(); }
  if (m.t === "who") { if ((HG.phase === "lobby" || HG.phase === "over") && freeWho().includes(m.who)) { p.who = m.who; tell(); } return; }
  if (m.t === "bye") return quit(p); if (m.t === "gone") return away(p);
  if (m.t === "ready" && HG.phase === "ready") { HG.phase = "ask"; HG.end = performance.now() + mpSecs() * 1000; return tell(); }
  if (HG.phase !== "ask" || p.pid !== HG.turn || m.tid !== HG.tid) return; const g = String(m.g ?? "").slice(0, 70);
  if (m.t === "type") { MP.wire.send({ t: "typed", tid: HG.tid, g }); return typed({ tid: HG.tid, g }); }
  if (m.t === "guess") { if (exact(HG.q, g)) return; HG.heard = { pid: p.pid, g }; tell(); }
  if (m.t === "right") { if (!exact(HG.q, g) && !typo(HG.q, g)) return; p.right++; HG.hard++; HG.heat++; const lost = HG.players.filter(x => x.lives > 0 && HG.tried.includes(x.pid)).filter(hit); const over = alive().length < mpFew();
    HG.last = { kind: "right", pid: p.pid, a: answerTo(HG.q, g), lost: lost.map(x => x.pid), over, secs: Math.round(Math.min(mpSecs(), Math.max(.1, +m.secs || mpSecs())) * 10) / 10, open: true }; HG.next = over ? "over" : "new"; HG.from = p.pid; pause(lost.length ? 3900 : 2800); }
  if (m.t === "miss") miss(p, m.why === "pass" ? "pass" : "time");
}
function pause(ms) { HG.phase = "show"; HG.heard = null; HG.end = performance.now() + ms; tell(); }
function after(pid) { const all = HG.players, at = all.findIndex(p => p.pid === pid); for (let k = 1; k <= all.length; k++) { const p = all[(at + k) % all.length]; if (p.lives > 0 && (p.on || !mpFree())) return p; } return null; } // with unlimited lives nobody drops out, so whoever stepped away is skipped
function miss(p, why) { // nobody pays yet: that waits until someone gets this question, or everyone has had it
  if (mpFew() === 1) { const lost = hit(p) ? [p.pid] : []; HG.last = { kind: "stump", pid: p.pid, why, open: true, lost, over: p.lives < 1 }; HG.heat = 0; HG.next = p.lives < 1 ? "over" : "new"; HG.from = p.pid; return pause(3400); } // playing alone, every miss costs a life
  if (p.lives > 0) HG.tried.push(p.pid); let next = after(p.pid); for (let k = 0; next && HG.tried.includes(next.pid); k++) next = k < HG.players.length ? after(next.pid) : null;
  if (next) { HG.last = { kind: "pass", pid: p.pid, why, next: next.pid }; HG.next = "pass"; return pause(1700); }
  HG.last = { kind: "stump", pid: p.pid, why, open: true }; HG.hard = Math.max(0, HG.hard - 4); HG.heat = 0; HG.next = "new"; HG.from = HG.first; pause(3400); // too hard for everyone, so the next ones ease off
}
function quit(p) { // left for good
  if (HG.phase === "lobby" || HG.phase === "over") { HG.players = HG.players.filter(x => x !== p); return tell(); }
  const mine = HG.phase === "ask" && HG.turn === p.pid; p.on = false; p.out = true; if (p.lives <= 0) return tell(); p.lives = 0;
  if (alive().length < 2) { HG.last = { kind: "left", pid: p.pid, open: true, over: true }; HG.next = "over"; return pause(2400); } mine ? miss(p, "left") : tell();
}
function away(p) { if (!p.on) return; p.on = false; tell(); } // in the lobby the seat is kept for MP_HOLD, so a phone that goes to sleep comes back to it
function newQuestion() {
  if (MP.party) { HG.q = chosenDraw(MP.party.cats, MP.party.level, HG.used, HG.q?.cat); HG.used.add(HG.q.id); MP.party.asked.push(HG.q.id); HG.n++; HG.tried = []; store.set("seen", [...new Set([...store.get("seen", []), HG.q.id])].slice(-900)); return; }
  const { cats, level: fixed } = mpSet(), level = fixed || endlessLevel(LIVE, HG.hard, Math.random), own = cats.length || fixed; if (!own && HG.used.size > BANK.length * .6) HG.used = new Set([...HG.used].slice(-200));
  HG.q = own ? chosenDraw(cats, level, HG.used, HG.q?.cat) : drawOne(LIVE, pools(LIVE), level, Math.random, HG.used, {}); HG.used.add(HG.q.id); (HG.asked ??= []).push(HG.q.id); HG.n++; HG.tried = []; const mine = new Set(store.get("seen", [])); mine.add(HG.q.id); store.set("seen", [...mine].slice(-900));
}
function hostStart() {
  HG.players = HG.players.filter(p => p.on && !p.out); if (HG.players.length < mpFew()) return tell();
  HG.players.forEach(p => Object.assign(p, { lives: mpLives(), right: 0, wait: false })); HG.n = HG.hard = HG.heat = 0; HG.last = null;
  HG.used = new Set([...(MP.party ? MP.party.asked ??= [] : mpSet().cats.length || mpSet().level ? HG.asked ??= [] : store.get("seen", [])), ...dailyIds()]);
  const p = HG.players[MP.party ? 0 : Math.floor(Math.random() * HG.players.length)], run = HG.phase === "lobby" ? MP_RUN : 0; newQuestion(); HG.first = p.pid; turnTo(p, run + MP_SHOT);
}
function turnTo(p, lead) { HG.phase = MP.party ? "ready" : "ask"; HG.turn = p.pid; HG.tid++; HG.heard = null; HG.end = performance.now() + mpSecs() * 1000 + lead; p.on ? tell() : miss(p, "away"); }
function hostTick() {
  if (!HG) return; const now = performance.now();
  for (const p of HG.players) if (p.on && p.id !== MP.wire.me && now - (HG.seen[p.id] || 0) > MP_AWAY) away(p);
  if (HG.phase === "lobby") { const here = HG.players.filter(p => p.on || now - (HG.seen[p.id] || 0) < MP_HOLD); if (here.length < HG.players.length) { HG.players = here; tell(); } }
  if (HG.phase === "ask" && now > HG.end + MP_GRACE) miss(HG.players.find(p => p.pid === HG.turn), "time"); // their page never answered
  else if (HG.phase === "show" && now > HG.end) {
    const next = HG.next === "pass" ? HG.players.find(p => p.pid === HG.last.next && p.lives > 0) || after(HG.turn) : after(HG.from ?? HG.turn);
    if (HG.next === "over" || !next) { HG.phase = "over"; tell(); } else if (alive().length < mpFew()) { HG.phase = "over"; tell(); }
    else if (HG.next === "new") { newQuestion(); HG.first = next.pid; turnTo(next, MP_SHOT); } else turnTo(next, MP_SHOT);
  }
  if (now - HG.said > 2000) tell();
}

// ---- every player's side
const mine = () => MP.s?.players.find(p => MP.party ? p.pid === MP.s.turn : p.id === MP.wire?.me), myTurn = () => MP.s?.phase === "ask" && mine()?.pid === MP.s.turn;
const act = m => { m.tid = MP.s?.tid; MP.host ? hostHears(MP.wire.me, m) : MP.wire?.send(m); };
function hear(from, m) {
  if (!m || typeof m !== "object") return; if (MP.host) return hostHears(from, m);
  if (MP.boss && from !== MP.boss) return; if (m.t === "full" && m.to === MP.wire?.me) return mpFail("That lobby is full.");
  if (m.t === "typed") return typed(m); if (m.t === "end") return mpFail("The host left, so the game is over."); if (m.t === "state" && m.s && Array.isArray(m.s.players)) { MP.boss = from; hearState(m.s); }
}
function gone(from) { if (from === null) return mpFail("The connection was lost."); if (MP.host) { const p = HG && seatOf(from); if (p) away(p); } else if (from === MP.boss) MP.lost = performance.now(); }
function hearState(s) {
  MP.heard = performance.now(); MP.lost = 0; MP.s = s; if (!MP.host && !mine()) return hello(); MP.joined?.();
  const end = performance.now() + s.left, step = `${s.phase}${s.tid}`; if (step !== MP.seen || Math.abs(end - MP.end) > 400) MP.end = end;
  if (step === MP.seen) return paintMulti(); const was = MP.seen; MP.seen = step; mpStep(s, was);
}
function hello() { if (performance.now() - MP.sent < 900) return; MP.sent = performance.now(); MP.wire?.send({ t: "hello", name: MP.name, key: mpKey, who: store.get("mp-who", -1) }); }

async function enterLobby(host, code) {
  if (MP.busy) return; const name = mpClean($("mName").value); if (!name) { mpNote("Type your name first."); return $("mName").focus(); }
  store.set("mp-name", name); if (!host && !/^[A-Z]{4}$/.test(code)) { mpNote("A code has four letters."); return $("mCode").focus(); }
  MP.busy = true; MP.name = name; mpNote(host ? "Opening a lobby..." : "Looking for that lobby..."); const visit = MP.visit = {};
  try {
    for (let k = 0; ; k++) {
      const c = host ? mpCode() : code; Object.assign(MP, { host, code: c, s: null, seen: "", boss: null, lost: 0 });
      try { const w = await openWire(c, host, (f, m) => MP.visit === visit && MP.wire && hear(f, m), f => MP.visit === visit && MP.wire && gone(f)); if (MP.visit !== visit) return w.close(); MP.wire = w; break; } catch (e) { if (e !== "taken" || k > 3) throw e; }
    }
    if (host) openHost(MP.wire.me, name);
    else {
      const found = new Promise((ok, no) => { MP.joined = ok; setTimeout(() => no("none"), 8000); }); MP.sent = 0; hello(); const again = setInterval(hello, 1000); try { await found; } finally { clearInterval(again); MP.joined = null; }
    }
    if (MP.visit !== visit) return; MP.timers.push(setInterval(mpWatch, 2000)); MP.busy = false;
  } catch (e) { if (MP.visit === visit) mpFail(e === "none" ? "No lobby with that code. Check it with your friend." : e === "off" || e?.code ? "Multiplayer can't connect here." : "Couldn't connect. Try again."); }
}
function mpWatch() { // a player checks in every two seconds, and notices when the host goes quiet
  if (MP.host || !MP.wire) return; MP.wire.send({ t: "ping" }); const quiet = performance.now() - MP.heard;
  if (quiet > 20000) mpFail("Lost the connection to the host."); else if (quiet > 6000) { $("mHint").textContent = "Reconnecting..."; hello(); }
}
function closeWire() { MP.timers.forEach(clearInterval); MP.timers = []; cancelAnimationFrame(MP.raf); MP.visit = null; MP.busy = false; const w = MP.wire; MP.wire = null; MP.s = null; MP.seen = ""; MP.party = null; HG = null; if (w) w.close(); document.body.classList.remove("mpgo"); }
function leaveLobby() { if (MP.wire) MP.wire.send({ t: MP.host ? "end" : "bye" }); closeWire(); }
function mpFail(text) { closeWire(); hush(); hideBanner(); mpDoor(); mpNote(text); }
addEventListener("pagehide", () => { if (MP.wire) MP.wire.send({ t: MP.host ? "end" : "gone" }); });

// ---- the screen
(() => {
  const css = document.createElement("style"); css.textContent = `
    #mp h2 { text-shadow: 2px 2px var(--ink); } #mp .go { background: #2b8446; } #mp .mrow { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; margin-top: 6px; }
    #mp .mfield { width: calc(100% - 6px); margin: 3px; font: 700 26px/1.1 Shot, ui-monospace, monospace; color: var(--ink); background: var(--cream); border: 3px solid var(--ink); outline: 3px solid var(--cream) !important; min-height: 54px; padding: 6px 12px; border-radius: 0; } #mp .mfield:focus { outline-color: var(--gold) !important; } #mp .mfield::placeholder { color: #6c6a78; font-weight: 400; font-size: 17px; letter-spacing: 0; }
    #mCode { text-transform: uppercase; letter-spacing: 5px; } #mp label { display: block; font-size: 17px; margin: 16px 0 5px; } #mp .how { font-size: 18px; margin: 8px 0 0; } #mNote { min-height: 1.4em; color: var(--gold); font-weight: 700; margin-top: 12px; }
    #mBig { display: block; text-align: center; font-size: clamp(64px, 22vw, 104px); line-height: 1; letter-spacing: .12em; text-indent: .12em; color: var(--gold); text-shadow: 4px 5px var(--ink); margin: 8px 0 12px; }
    .who, .bg { display: block; width: calc(28px * var(--k)); height: calc(38px * var(--k)); background: url(images/men/cast.png) 0 calc(-38px * var(--k) * var(--c, 0)) / calc(196px * var(--k)) auto no-repeat; image-rendering: pixelated; --k: 2; --w: calc(-28px * var(--k)); } .bg { background-position-x: calc(6 * var(--w)); }
    .who { transform-origin: 50% 100%; animation: mpIdle 2.6s steps(1, end) infinite; animation-delay: calc(var(--c, 0) * -.37s); }
    .who[data-pose="cheer"] { animation: mpCheer .56s steps(1, end) infinite; } .who[data-pose="hurt"] { animation: mpHurt .5s steps(1, end) 3 both; } .who[data-pose="still"] { animation: none; } .who[data-pose="turn"] { animation: mpTurn 1.1s steps(1, end) infinite; } .who[data-pose="run"] { animation: mpRun .28s steps(1, end) infinite; }
    @keyframes mpIdle { 0%, 32% { background-position-x: 0; } 33%, 62% { background-position-x: var(--w); } 63%, 83% { background-position-x: 0; } 84% { background-position-x: calc(2 * var(--w)); } 89%, 100% { background-position-x: 0; } }
    @keyframes mpCheer { 0% { background-position-x: 0; transform: none; } 25% { background-position-x: calc(3 * var(--w)); transform: translateY(calc(-3px * var(--k))); } 50% { background-position-x: calc(3 * var(--w)); transform: translateY(calc(-5px * var(--k))); } 75%, 100% { background-position-x: calc(3 * var(--w)); transform: translateY(calc(-2px * var(--k))); } }
    @keyframes mpHurt { 0% { background-position-x: calc(4 * var(--w)); transform: translateX(calc(-2px * var(--k))); } 33% { background-position-x: calc(4 * var(--w)); transform: translateX(calc(2px * var(--k))); } 66%, 100% { background-position-x: calc(4 * var(--w)); transform: none; } }
    @keyframes mpTurn { 0% { background-position-x: 0; transform: none; } 20% { background-position-x: var(--w); transform: none; } 40% { background-position-x: 0; transform: translateY(calc(-2px * var(--k))); } 60%, 100% { background-position-x: 0; transform: none; } }
    @keyframes mpRun { 0% { background-position-x: calc(5 * var(--w)); transform: translateY(calc(-1px * var(--k))); } 50%, 100% { background-position-x: 0; transform: none; } }
    /* Online or Party, and the party setup */
    .picks { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin: 16px 0 6px; } .picks button { overflow: hidden; font: inherit; color: var(--cream); cursor: pointer; padding: 18px 0 16px; border: 3px solid var(--ink); outline: 3px solid var(--cream); margin: 3px; box-shadow: inset 0 4px 0 #ffffff40, inset 0 -5px 0 #00000045; text-shadow: 2px 2px var(--ink); } #pOnline { background: #2f55b5; } #pParty { background: #a3342b; } .picks button:focus-visible { outline: 3px solid var(--gold) !important; outline-offset: 0 !important; }
    .picks b { display: block; font-size: clamp(30px, 9vw, 46px); line-height: 1; margin: 12px 0 6px; } .picks small { font-size: clamp(14px, 4vw, 20px); white-space: nowrap; letter-spacing: -.3px; } .crew { display: block; --k: 3; width: calc(72px * var(--k)); height: calc(60px * var(--k)); margin-left: calc(50% - 36px * var(--k)); background: 0 0 / calc(288px * var(--k)) 100% no-repeat; image-rendering: pixelated; animation: mpCrew 1.4s steps(4) infinite; } @keyframes mpCrew { to { background-position-x: calc(-288px * var(--k)); } } @media (max-width: 600px) { .crew { --k: 2; } } @media (max-width: 389px) { .picks { gap: 8px; } } @media (max-width: 370px) { .crew { --k: 1.6; } }
    #mReady { min-height: 62px; font-size: 25px; } #mp:not(.ready) #mReady, #mp.ready #mAsk, #mp.ready #mClock, #mp.ready #mSay { display: none; } #mp.ready #mPop { text-align: center; } #mp.ready .phead { justify-content: center; } #mp.ready #mPop #mQ { font-size: clamp(34px, 10vw, 48px); color: var(--gold); margin-bottom: 14px; min-height: 0; } #mp.ready #mHint { display: block; }
    /* the lobby is a gallery: eighteen pictures, and whoever is picked climbs out of theirs */
    .mbar { display: flex; gap: 8px; } .mbar .btn { flex: 1 1 0; min-width: 0; font-size: clamp(17px, 5vw, 22px); padding-left: 6px; padding-right: 6px; } #mWait:empty { display: none; }
    #mSeats { list-style: none; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); margin: 10px 0 16px; padding: 12px 6px 4px; position: relative; overflow: hidden; border: 3px solid var(--ink); background: linear-gradient(#0000 0 8px, #ffffff0d 8px 10px, #0000 10px), linear-gradient(#3a2340, #54304c); }
    #mSeats::before, #mSeats::after { content: ""; position: absolute; z-index: 0; top: -20px; width: 34%; height: 130%; background: linear-gradient(#fff3c43d, #fff3c405); clip-path: polygon(42% 0, 58% 0, 100% 100%, 0 100%); transform-origin: 50% 0; animation: mpBeam 7s ease-in-out infinite alternate; left: 8%; pointer-events: none; } #mSeats::after { left: 58%; animation-duration: 9s; animation-direction: alternate-reverse; }
    @keyframes mpBeam { from { transform: rotate(-20deg); } to { transform: rotate(20deg); } }
    .spot { grid-column: span 2; position: relative; z-index: 1; text-align: center; min-width: 0; padding: 0 2px 8px; } .spot button { all: unset; display: block; width: 100%; cursor: pointer; position: relative; } .spot.full button { cursor: default; } .spot button:focus-visible .frame { outline: 3px solid var(--gold); }
    .frame { position: relative; display: block; box-sizing: content-box; width: calc(28px * var(--k)); height: calc(38px * var(--k)); --k: 2; margin: 0 auto; border: 4px solid var(--gilt); box-shadow: 0 0 0 2px var(--ink), inset 0 0 0 2px var(--ink), 0 5px 0 2px #0000005c; } .frame .bg, .frame .who { position: absolute; inset: 0; --k: inherit; } .frame .bg { filter: brightness(.42) saturate(.6); transition: filter .5s; } .frame .who { filter: brightness(.5) saturate(.5); }
    .spot:not(.full) button:hover .bg, .spot:not(.full) button:hover .who { filter: brightness(.8); } .spot.full .bg { filter: none; } .spot.full .who { filter: drop-shadow(0 3px 0 #00000070); } .spot.full .hop { display: block; transform: translateY(16px) scale(1.12); transform-origin: 50% 100%; } .hop { position: absolute; inset: 0; z-index: 2; }
    .spot.pop .hop { animation: mpPop .95s steps(12, end) both; } @keyframes mpPop { 0% { transform: scale(.9); } 18% { transform: translateY(4px) scale(1.08, .8); } 50% { transform: translateY(-34px) scale(1.15, 1.25); } 78% { transform: translateY(17px) scale(1.12, 1.15); } 86% { transform: translateY(17px) scale(1.34, .82); } 100% { transform: translateY(16px) scale(1.12); } }
    .spot.pop button::after { content: ""; position: absolute; left: 50%; top: calc(38px * 2 + 14px); width: 8px; height: 8px; margin-left: -4px; z-index: 3; opacity: 0; box-shadow: -14px 0 #e9dcc0, 14px 0 #e9dcc0, -22px -5px #c9b894, 22px -5px #c9b894, -8px -3px #fff6dc, 8px -3px #fff6dc; animation: mpDust .5s steps(5, end) .74s both; } @keyframes mpDust { 0% { opacity: 1; transform: scale(.5); } 100% { opacity: 0; transform: scale(1.7, 1.3); } }
    .spot b, .spot small { display: block; line-height: 1.05; overflow-wrap: anywhere; text-shadow: 2px 2px var(--ink); } .spot b { font-size: 17px; margin-top: 24px; min-height: 18px; color: #d9cfe0; font-weight: 400; } .spot.full b { color: var(--cream); font-weight: 700; } .spot.me b { color: var(--gold); } .spot b.long, .spot b.wide, .seat b.long { font-size: 14px; letter-spacing: -.3px; } .spot small { font-size: 14px; color: #d9cfe0; min-height: 15px; }
    #mSeats.off .full .hop { animation: mpOff ${MP_RUN}ms cubic-bezier(.6, 0, .8, .6) both; animation-delay: calc(var(--c) * 10ms); } @keyframes mpOff { 0%, 35% { transform: translateY(16px) scale(1.12); } 100% { transform: translate(640px, 16px) scale(1.12); } }
    /* players during the game */
    #mArena { position: relative; height: 540px; margin: 0 -8px; background: url(images/men/floor.png) 50% 54% / 96% 78% no-repeat; image-rendering: pixelated; --paint: #2f55b5; }
    #mBrush { position: absolute; left: 50%; top: 52%; width: 144px; height: 144px; margin: -72px 0 0 -72px; } #mBrush i { position: absolute; inset: 0; background: url(images/men/brush.png) 0 0 / 576px 144px no-repeat; image-rendering: pixelated; }
    #mBrush .turn { background: none; top: -14px; bottom: 14px; transition: transform .38s steps(7, end); transform: rotate(var(--turn, -90deg)) scaleY(var(--flip, 1)); } #mBrush .bru { background-position-x: -144px; } #mBrush .tip, .splat { background: var(--paint) !important; -webkit-mask: url(images/men/brush.png) -288px 0 / 576px 144px no-repeat; mask: url(images/men/brush.png) -288px 0 / 576px 144px no-repeat; }
    #mBrush.fire .bru { animation: mpFlick .42s steps(9, end) both; } @keyframes mpFlick { 0% { transform: none; } 40% { transform: translateX(-20px) rotate(-38deg); } 58% { transform: translateX(16px) rotate(12deg) scaleX(1.08); } 78% { transform: translateX(4px) rotate(-6deg); } 100% { transform: none; } }
    .splat { position: absolute; width: 144px; height: 144px; margin: -72px 0 0 -72px; z-index: 0; pointer-events: none; -webkit-mask-position-x: -432px; mask-position: -432px 0; animation: mpSplat 2.6s steps(12, end) both; } @keyframes mpSplat { 0% { transform: scale(.25); opacity: 1; } 8% { transform: scale(1.05, .8); } 12%, 60% { transform: scale(.95, .7); opacity: .95; } 100% { transform: scale(.95, .72); opacity: 0; } }
    .blob, .spat { position: absolute; left: 0; top: 0; width: 8px; height: 8px; margin: -4px; background: var(--paint); pointer-events: none; z-index: 4; } .blob { width: 20px; height: 20px; margin: -10px; box-shadow: 0 -4px var(--paint), 0 4px var(--paint), -4px 0 var(--paint), 4px 0 var(--paint), inset 4px 4px #ffffffa0; } .blob.drop { width: 12px; height: 12px; margin: -6px; box-shadow: 0 -3px var(--paint), 0 3px var(--paint), -3px 0 var(--paint), 3px 0 var(--paint), inset 3px 3px #ffffff80; }
    #mRow { list-style: none; position: absolute; inset: 0; margin: 0; }
    .seat { position: absolute; width: 92px; margin: -50px 0 0 -46px; text-align: center; line-height: 1.05; z-index: 1; } .seat .who { margin: 0 auto 2px; --k: 1.5; } .seat b { display: block; font-size: 17px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 2px 2px var(--ink), -1px 0 var(--ink); } .seat b.long { font-size: 14px; } .seat small { font-size: 14px; color: var(--muted); display: block; } .seat small:empty { display: none; }
    .seat::after { content: ""; position: absolute; z-index: -1; left: 50%; top: 48px; width: 52px; height: 14px; margin-left: -26px; background: #0b0b1c80; clip-path: ellipse(50% 50%); } .seat.now::after { background: var(--gold); width: 64px; height: 20px; margin-left: -32px; top: 45px; } .seat.now::before { content: ""; position: absolute; left: 50%; top: -13px; margin-left: -8px; border: 8px solid #0000; border-top-color: var(--gold); border-bottom: 0; animation: mpBob .7s steps(2, end) infinite alternate; } @keyframes mpBob { to { transform: translateY(-5px); } } .seat.dead .who, .seat.dead b { filter: grayscale(1); opacity: .45; } .seat.me b { color: var(--gold); }
    .seat.in .who { animation: mpIn .5s steps(8, end) both; animation-delay: calc(var(--at) * 60ms); } @keyframes mpIn { 0% { transform: translateY(-60px); opacity: 0; background-position-x: calc(3 * var(--w)); } 70% { transform: translateY(0) scale(1.1, 1); opacity: 1; background-position-x: calc(3 * var(--w)); } 80% { transform: scale(1.25, .8); } 100% { transform: none; background-position-x: calc(3 * var(--w)); } }
    /* the question opens out of whoever it hit */
    #mPop { position: absolute; z-index: 3; left: 50%; top: 50%; width: min(400px, 100% - 10px); padding: 14px; background: color-mix(in srgb, var(--mat) 96%, #000); border: 4px solid var(--gilt); box-shadow: 0 0 0 3px var(--ink), inset 0 0 0 3px var(--gilt2), 0 12px 0 #00000055; transform: translate(-50%, calc(-50% + var(--py, 0px))); transition: transform .3s steps(8, end), opacity .12s; } #mPop.shut { transform: translate(calc(-50% + var(--fx, 0px)), calc(-50% + var(--fy, 0px))) scale(.06); opacity: 0; pointer-events: none; } #mPop.snap { transition: none; }
    .phead { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px; } #mPop #mClock { width: 50px; flex: none; } #mPop #mQ { font-size: clamp(23px, 6.4vw, 29px); line-height: 1.12; margin: 0 0 12px; } #mPop #mQ.mid { font-size: clamp(21px, 5.8vw, 26px); } #mPop #mQ.long { font-size: clamp(19px, 5.2vw, 23px); } #mPop .answer { margin: 0; } #mPop .askline { grid-template: "guess guess" auto "quit send" auto / minmax(0, 1fr) minmax(0, 3fr); gap: 10px 8px; } #mPop #mHint { font-size: 17px; line-height: 1.2; min-height: 1.2em; }
    #mp:not(.me) #mHint:empty { display: none; }
    /* what someone else is typing: a speech bubble from their character */
    #mSay { position: absolute; z-index: 4; min-width: 58px; background: var(--cream); border: 3px solid var(--ink); box-shadow: 4px 5px 0 #00000070; padding: 7px 12px 9px; animation: mpSay .24s steps(5, end); } @keyframes mpSay { from { transform: scale(.2); } }
    #mTyped { margin: 0; min-height: 26px; font: 700 24px/26px Shot, ui-monospace, monospace; color: var(--ink); white-space: pre; }
    #mSay i { position: absolute; width: 0; height: 0; border: 0 solid #0000; } #mSay[data-tail=up] i { bottom: 100%; left: var(--tail); border-width: 0 11px 13px; margin: 0 0 1px -11px; border-bottom-color: var(--ink); } #mSay[data-tail=up] i + i { border-width: 0 7px 9px; margin: 0 0 -2px -7px; border-bottom-color: var(--cream); }
    #mSay[data-tail=down] i { top: 100%; left: var(--tail); border-width: 13px 11px 0; margin: 1px 0 0 -11px; border-top-color: var(--ink); } #mSay[data-tail=down] i + i { border-width: 9px 7px 0; margin: -2px 0 0 -7px; border-top-color: var(--cream); }
    #mSay[data-tail=left] i { right: 100%; top: 50%; border-width: 11px 13px 11px 0; margin: -11px 1px 0 0; border-right-color: var(--ink); } #mSay[data-tail=left] i + i { border-width: 7px 9px 7px 0; margin: -7px -2px 0 0; border-right-color: var(--cream); }
    #mSay[data-tail=right] i { left: 100%; top: 50%; border-width: 11px 0 11px 13px; margin: -11px 0 0 1px; border-left-color: var(--ink); } #mSay[data-tail=right] i + i { border-width: 7px 0 7px 9px; margin: -7px 0 0 -2px; border-left-color: var(--cream); }
    #mTyped::after { content: ""; display: inline-block; width: 11px; height: 20px; vertical-align: -3px; margin-left: 2px; background: #2f55b5; animation: mpCaret 1s steps(2, jump-none) infinite; } @keyframes mpCaret { to { opacity: 0; } } #mp.me #mSay, #mp.shown #mSay, #mPop.shut ~ #mSay, #mp:not(.me) #mAsk, #mp.shown #mAsk, #mp.shown #mClock { display: none; }
    #mHeat { display: flex; align-items: center; justify-content: center; gap: 5px; margin: 10px 0 0; font-size: 16px; color: var(--muted); } #mHeat i { width: 14px; height: 14px; border: 2px solid var(--ink); outline: 1px solid #ffffff40; background: #0b0b1c80; } #mHeat span { margin-right: 6px; }
    .hearts { display: flex; justify-content: center; margin-top: 3px; --h: 1.5; } .hearts.many { --h: 1 !important; flex-wrap: wrap; width: 55px; margin: 3px auto 0; } .hearts i { display: block; width: calc(11px * var(--h)); height: calc(10px * var(--h)); background: url(images/men/hearts.png) 0 0 / calc(77px * var(--h)) 100% no-repeat; image-rendering: pixelated; --x: calc(-11px * var(--h)); }
    .hearts .on { animation: mpBeat 1.5s steps(1, end) infinite; animation-delay: calc(var(--n) * .11s); } .hearts .on.last { animation-duration: .7s; } @keyframes mpBeat { 0% { background-position-x: 0; } 10% { background-position-x: var(--x); } 20% { background-position-x: 0; } 28% { background-position-x: var(--x); } 38% { background-position-x: 0; } 62% { background-position-x: calc(2 * var(--x)); } 70%, 100% { background-position-x: 0; } }
    .hearts .risk { animation: mpRisk .5s steps(1, end) infinite; } @keyframes mpRisk { 0% { background-position-x: calc(3 * var(--x)); transform: translateX(-1px); } 50%, 100% { background-position-x: calc(3 * var(--x)); transform: translateX(1px); } }
    .hearts .off { background-position-x: calc(6 * var(--x)); } .hearts .break { animation: mpBreak 1.1s steps(1, end) .8s both; } @keyframes mpBreak { 0% { background-position-x: calc(3 * var(--x)); transform: scale(1.25); } 22% { background-position-x: calc(4 * var(--x)); transform: scale(1.4); } 45% { background-position-x: calc(5 * var(--x)); transform: scale(1.25) translateY(2px); } 65% { background-position-x: calc(5 * var(--x)); transform: translateY(8px); opacity: .6; } 80%, 100% { background-position-x: calc(6 * var(--x)); transform: none; opacity: 1; } }
    #mHero { margin: 4px auto 0; --k: 4; } #mCrown { margin-bottom: 6px; }
    @media (max-width: 480px) { .spot { grid-column: span 3; } .spot:nth-child(17) { grid-column: 4 / span 3; } .frame { --k: 1.6; } .spot b { margin-top: 20px; } .spot.pop button::after { top: 75px; } #mArena { height: 530px; background-size: 100% 74%; } .seat { width: 78px; margin-left: -39px; } .hearts { --h: 1.3; } }
    @media (max-width: 345px) { .seat { width: 68px; margin-left: -34px; } .hearts { --h: 1.15; } .frame { --k: 1.5; } .spot b { font-size: 15px; } .spot { padding: 0 0 6px; } .spot b.long, .spot b.wide { font-size: 12px; letter-spacing: -.6px; } .spot.pop button::after { top: 70px; } }
    ${calm ? "#mp i, #mp .hop, #mSeats::before, #mSeats::after, .seat::before { animation: none !important; } .hearts .risk { background-position-x: calc(3 * var(--x)); } .hearts .break { background-position-x: calc(6 * var(--x)); } .who[data-pose=cheer] { background-position-x: calc(3 * var(--w)); }" : ""}
    #mTurn { font-size: 20px; line-height: 1.1; margin: 0; font-weight: 700; color: var(--muted); text-shadow: 2px 2px var(--ink); } #mTurn.me { color: var(--gold); }
    #mp, #mPop { transition: background-color 1.4s linear; } #mPop:not(.snap) { transition: transform .3s steps(8, end), opacity .12s, background-color 1.4s linear; }
    #mp.open #mQ { color: var(--pop); text-shadow: var(--edge); animation: verdictPop .42s steps(7, end); } #mp.open #mQ small { text-shadow: 2px 2px var(--ink); } #mp.open #mQ small { display: block; font-size: 20px; color: var(--text); font-weight: 400; } #mLeave { display: block; margin: 14px auto 0; font: inherit; font-size: 16px; color: var(--muted); background: none; border: 0; padding: 6px 14px; text-decoration: underline; cursor: pointer; }
    #mWin { text-align: center; } #mWin h2 { font-size: clamp(34px, 11vw, 56px); line-height: 1; margin: 10px 0 14px; color: var(--gold); overflow-wrap: anywhere; } #mList { list-style: none; margin: 0 0 16px; } #mList li { display: flex; justify-content: space-between; gap: 10px; padding: 8px 2px; border-top: 1px solid var(--line); } @media (max-width: 480px) { #mp .art { display: none; } }
    /* phones, on your turn: the pop-up opens at the top and the clock sits in the box, so all of it stays above the keyboard */
    @media (max-width: 600px) { #mp.me:not(.shown) #mPop:not(.shut) { transform: translate(-50%, -264px); } #mp.me:not(.shown) #mPop { padding: 10px 12px; } #mPop .askline { grid-template: "guess guess" auto "quit send" auto / minmax(0, 2fr) minmax(0, 3fr); } #mAsk #mClock { grid-area: guess; justify-self: end; width: 48px; font-size: 26px; margin-right: 12px; color: var(--ink); text-shadow: none; pointer-events: none; z-index: 1; } #mAsk #mGuess { padding-right: 68px; } #mAsk #mClock { --ring: #2f55b5; --track: #0b0b1c26; } #mAsk #mClock.late { color: #c2182c; } #mAsk #mClock.late { --ring: #d81f35; } }`;
  document.head.appendChild(css);
  const m = document.createElement("main"); m.id = "mp"; m.className = "tile hidden"; $("game").after(m);
  m.innerHTML = `<div class="in">
    <section id="mPick"><h2 class="center">Multiplayer</h2><div class="picks"><button id="pOnline"><i class="crew" style="background-image:url(images/men/online.png)"></i><b>Online</b><small>Multiple devices</small></button><button id="pParty"><i class="crew" style="background-image:url(images/men/party.png)"></i><b>Party</b><small>One device</small></button></div></section>
    <section id="mParty" class="hidden setup"><h2>Party</h2><p class="how">Pass one device around and take turns.</p>
      <h3>Players</h3><div class="opts o8" data-set="players">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button type="button" data-v="${n}">${n}</button>`).join("")}</div>
      ${catsHtml()}${dropHtml("pMore", "More settings", moreHtml(false))}
      <button class="btn go begin" id="pStart">Start the party</button></section>
    <section id="mDoor" class="hidden"><h2>Online</h2><p class="how">Take turns answering. Miss, and the question passes on. If someone else gets it, everyone who missed it loses a life. Last one standing wins. Whoever starts the lobby picks the categories and settings.</p>
      <label for="mName">Your name</label><input class="mfield" id="mName" maxlength="10" autocomplete="off" spellcheck="false" placeholder="Up to 10 letters">
      <button class="btn go" id="mOpen" style="margin-top:16px">Start a lobby</button>
      <form id="mJoin" autocomplete="off"><label for="mCode">Or join a friend's lobby</label><div class="mrow" style="margin-top:0"><input class="mfield" id="mCode" maxlength="4" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="Code"><button class="btn">Join</button></div></form>
      <p id="mNote" aria-live="polite"></p></section>
    <section id="mLobby" class="hidden"><h2 class="center">Your code</h2><b id="mBig"></b><div class="mbar"><button class="btn quiet" id="mCopy">Copy</button><button class="btn go" id="mStart">Start game</button></div><div class="setup hidden" id="mRules"><button class="btn quiet more" id="mMore" type="button" aria-expanded="false" aria-controls="mMoreBox"><span>Game settings</span><i></i></button></div><div class="setnow" id="mSetNow"></div><div class="setup hidden" id="mMoreBox">${catsHtml() + moreHtml(true)}</div><p class="center how" id="mWait"></p><p class="center how">Tap a character to play as them.</p><ul id="mSeats"></ul></section>
    <section id="mPlay" class="hidden"><div id="mArena"><div id="mBrush" aria-hidden="true"><i></i><i class="turn"><i class="bru"><i class="tip"></i></i></i></div><ul id="mRow"></ul>
      <div id="mPop" class="shut"><div class="phead"><p id="mTurn" aria-live="polite"></p><div class="clock" id="mClock"><canvas id="mBar" aria-hidden="true"></canvas><span id="mSecs"></span></div></div><div class="picbox" id="mPic"></div><h2 id="mQ"></h2><button class="btn go" id="mReady" type="button">I'm ready</button>
      <form class="answer" id="mAsk" autocomplete="off"><div class="askline"><input id="mGuess" type="text" aria-label="Your answer" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="enter" maxlength="70"><button class="btn" id="mShout">Submit</button><button class="btn quiet" id="mGive" type="button">Give up</button></div></form><p class="hint" id="mHint" aria-live="polite"></p></div><div id="mSay"><p id="mTyped"></p><i></i><i></i></div></div><p id="mHeat"></p></section>
    <section id="mWin" class="hidden"><div id="mCrown"></div><i class="who" id="mHero" data-pose="cheer"></i><h2 id="mWho"></h2><ol id="mList"></ol><button class="btn go" id="mAgain">Play again</button><button class="btn quiet hidden" id="mSetup" style="margin-top:10px">Change game settings</button><p class="how" id="mWait2"></p></section>
    <button id="mLeave">Leave</button></div>`;
})();
const mpNote = t => { $("mNote").textContent = t; };
const mpPart = id => ["mPick", "mParty", "mDoor", "mLobby", "mPlay", "mWin"].forEach(s => $(s).classList.toggle("hidden", s !== id));
addEventListener("resize", () => { if (MP.s && !$("mPlay").classList.contains("hidden")) { row(MP.s); if (MP.s.phase === "ask") placeSay(MP.s.turn); } });
function mpDoor(code = "") { mpPart("mDoor"); mpNote(""); $("mName").value = store.get("mp-name", ""); if (code) $("mCode").value = code; $("mLeave").textContent = "Back"; setSky(0, true); show("mp"); scrollTo(0, 0); }
const nameOf = pid => MP.s.players.find(p => p.pid === pid)?.name || "Someone", isMe = pid => !MP.party && mine()?.pid === pid;
const names = pids => { const a = pids.map(p => isMe(p) ? "you" : nameOf(p)).sort((x, y) => (y === "you") - (x === "you")), t = a.length < 3 ? a.join(" and ") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`; return t[0].toUpperCase() + t.slice(1); };
const wear = (el, who, pose) => { el.style.setProperty("--c", who); if (el.dataset.pose !== pose) el.dataset.pose = pose; };
// Both lists keep their elements between updates, so a new state never restarts an animation.
function gallery(s) {
  const box = $("mSeats");
  if (!box.children.length) { box.innerHTML = CAST.map(([art], k) => `<li class="spot" style="--c:${k}"><button type="button"><span class="frame"><i class="bg"></i><span class="hop"><i class="who" data-pose="still"></i></span></span><b></b><small></small></button></li>`).join(""); [...box.children].forEach((li, k) => li.firstChild.onclick = () => { if (li.classList.contains("full")) return li.classList.contains("me") && greet(li); store.set("mp-who", k); act({ t: "who", who: k }); }); }
  box.classList.remove("off");
  [...box.children].forEach((li, k) => {
    const p = s.players.find(p => p.who === k && !p.out), was = li.dataset.pid || "", now = p ? String(p.pid) : ""; li.classList.toggle("me", !!p && isMe(p.pid));
    const b = li.querySelector("b"), t = p ? p.name : CAST[k][0], sm = p ? p.id === (MP.boss || MP.wire?.me) ? "Host" : isMe(p.pid) ? "You" : p.on ? "Ready" : "Away" : ""; if (b.textContent !== t) b.textContent = t; b.classList.toggle("long", !!p && t.length > 7); b.classList.toggle("wide", !p && /\S{8}/.test(t)); li.querySelector("small").textContent = sm; li.firstChild.setAttribute("aria-label", p ? `${p.name} is ${CAST[k][0]}` : `Play as ${CAST[k].join(", ")}`);
    if (was === now) return; li.dataset.pid = now; li.classList.toggle("full", !!p); li.classList.toggle("pop", !!p); li.querySelector(".who").dataset.pose = p ? "idle" : "still"; if (p) { sfx.move?.(); setTimeout(() => greet(li), 950); }
  });
}
function greet(li) { const w = li.querySelector(".who"); if (!li.classList.contains("full") || w.dataset.pose === "run") return; w.dataset.pose = "cheer"; clearTimeout(li.rest); li.rest = setTimeout(() => { if (w.dataset.pose === "cheer") w.dataset.pose = li.classList.contains("full") ? "idle" : "still"; }, 1120); }
setInterval(() => { if (MP.s?.phase !== "lobby") return; const on = [...document.querySelectorAll("#mSeats .full")]; if (on.length) greet(on[Math.floor(Math.random() * on.length)]); }, 2600); // someone waves now and then
// where everyone stands: a ring on wide screens, two facing arcs on phones so the question fits between them. Turns go clockwise either way
function standAt(k, n) {
  const { clientWidth: w, clientHeight: h } = $("mArena"), wide = w > 480;
  if (wide) { const a = (-90 - (n % 2 ? 0 : 180 / n) + 360 * k / n) * Math.PI / 180, out = v => Math.sign(v) * Math.pow(Math.abs(v), .65); return [w / 2 + out(Math.cos(a)) * (w / 2 - 54), h / 2 + out(Math.sin(a)) * (h / 2 - 62)]; }
  const top = Math.ceil(n / 2), up = k < top, m = up ? top : n - top, i = up ? k : m - 1 - (k - top), x = m === 1 ? .5 : (i + .5) / m, bend = Math.pow(Math.abs(x - .5) * 2, 2) * 18; return [x * w, up ? 58 + bend : h - 48 - bend];
}
function row(s) {
  const box = $("mRow"), list = s.players.filter(p => !p.wait || !p.out), l = s.last, showing = s.phase === "show"; 
  [...box.children].forEach(li => { if (!list.some(p => String(p.pid) === li.dataset.pid)) li.remove(); });
  list.forEach((p, at) => {
    let li = [...box.children].find(x => x.dataset.pid === String(p.pid)); if (!li) { li = document.createElement("li"); li.style.setProperty("--at", at); li.dataset.fresh = 1; li.dataset.pid = p.pid; li.dataset.lives = p.lives; li.innerHTML = `<i class="who"></i><b class="${p.name.length > 7 ? "long" : ""}">${esc(p.name)}</b><small></small><span class="hearts" role="img">${Array.from({ length: mpFree() ? 0 : mpLives() }, (_, n) => `<i style="--n:${n}"></i>`).join("")}</span>`; }
    if (box.children[at] !== li) box.insertBefore(li, box.children[at] || null);
    const [x, y] = standAt(at, list.length), spot = `${Math.round(x)},${Math.round(y)}`; if (li.dataset.spot !== spot) { li.dataset.spot = spot; li.style.left = `${Math.round(x)}px`; li.style.top = `${Math.round(y)}px`; }
    if (li.dataset.fresh) { delete li.dataset.fresh; li.dataset.in = 1; setTimeout(() => { delete li.dataset.in; li.classList.remove("in"); }, 1100); }
    const had = +li.dataset.lives, now = (s.phase === "ask" || s.phase === "ready") && p.pid === s.turn, risk = !mpFree() && s.phase !== "over" && p.lives > 0 && s.tried?.includes(p.pid) && !l?.open; if (p.lives !== had) { li.dataset.lives = p.lives; li.dataset.broke = p.lives < had ? p.lives : ""; } else if (!showing) li.dataset.broke = "";
    li.className = `seat${now ? " now" : ""}${p.lives <= 0 && !(showing && li.dataset.broke !== "") ? " dead" : ""}${isMe(p.pid) ? " me" : ""}${li.dataset.in ? " in" : ""}`;
    const hurt = showing && (l.lost?.includes(p.pid) || l.kind === "pass" && l.pid === p.pid); wear(li.firstChild, p.who, showing && l.kind === "right" && l.pid === p.pid ? "cheer" : hurt ? "hurt" : p.lives <= 0 ? "still" : now ? "turn" : "idle");
    li.querySelector("small").textContent = p.wait ? "Next game" : p.lives <= 0 ? "Out" : p.on ? "" : "Away"; const h = li.querySelector(".hearts"); h.classList.toggle("hidden", !!p.wait); h.setAttribute("aria-label", `${p.lives} lives`); h.classList.toggle("many", mpLives() > 5); if (mpFree()) li.querySelector("small").textContent = `${p.right} right`;
    [...h.children].forEach((e, n) => { const c = n < p.lives ? risk && n === p.lives - 1 ? "risk" : p.lives === 1 ? "on last" : "on" : li.dataset.broke === String(n) ? "break" : "off"; if (e.className !== c) e.className = c; });
  });
}
// ---- the paintbrush turns to a player and flicks its paint; the question opens where it lands
const seatEl = pid => document.querySelector(`#mRow [data-pid="${pid}"]`);
function shut(pid) { // where the pop-up grows from
  const el = $("mPop"), a = $("mArena"), li = seatEl(pid); if (li) { el.style.setProperty("--fx", `${li.offsetLeft + li.offsetWidth / 2 - a.clientWidth / 2}px`); el.style.setProperty("--fy", `${li.offsetTop - a.clientHeight / 2}px`); } el.classList.add("shut");
}
// the speech bubble sits by the character whose turn it is, and the question moves over a little so they never overlap
function placeSay(pid) {
  const say = $("mSay"), li = seatEl(pid), a = $("mArena"); if (!li || myTurn()) return $("mPop").style.setProperty("--py", "0px");
  const w = a.clientWidth, h = a.clientHeight, x = parseFloat(li.style.left), y = parseFloat(li.style.top), tall = 48, high = y < h / 2 + 1, onLeft = x <= w / 2 + 1, side = w > 480 && Math.abs(y - h / 2) >= 40;
  const near = side ? (onLeft ? x : w - x) + 48 : Math.max(8, (onLeft ? x : w - x) - 34), top = side ? y - (high ? 54 : 46) : w > 480 || !high ? y - 66 - tall : y + 66, wide = Math.min(side ? 210 : 280, w - near - 8);
  say.dataset.tail = side ? onLeft ? "left" : "right" : top < y ? "down" : "up"; Object.assign(say.style, { top: `${top}px`, left: onLeft ? `${near}px` : "auto", right: onLeft ? "auto" : `${near}px`, maxWidth: `${wide}px`, transformOrigin: side ? `${onLeft ? 0 : 100}% 50%` : `${onLeft ? "34px" : "calc(100% - 34px)"} ${top < y ? 100 : 0}%` });
  const tail = (onLeft ? x : w - x) - near - 3; say.style.setProperty("--tail", onLeft ? `${tail}px` : `calc(100% - ${tail}px)`); MP.fits = Math.max(6, Math.floor((wide - 44) / 12.2)); showTyped();
  const half = $("mPop").offsetHeight / 2, mid = high ? Math.max(h / 2, top + tall + 14 + half) : Math.min(h / 2, top - 18 - half); $("mPop").style.setProperty("--py", `${Math.round(mid - h / 2)}px`);
}
function fire(pid, land) {
  const c = $("mBrush"), a = $("mArena"), li = seatEl(pid); if (!li || calm) return land();
  const x0 = a.clientWidth / 2, y0 = a.clientHeight * .52 - 14, x1 = parseFloat(li.style.left), y1 = parseFloat(li.style.top) - 14, ang = Math.atan2(y1 - y0, x1 - x0), left = Math.cos(ang) < -.01; let deg = ang * 180 / Math.PI;
  const was = MP.aim ?? -90; while (deg - was > 180) deg -= 360; while (deg - was < -180) deg += 360; MP.aim = deg; c.style.setProperty("--turn", `${deg}deg`); c.style.setProperty("--flip", left ? -1 : 1); tone(240, .26, "triangle", .05, 0, 420);
  const visit = MP.visit, tid = MP.s.tid, ok = () => MP.visit === visit && MP.s?.tid === tid;
  setTimeout(() => {
    if (!ok()) return; c.classList.add("fire"); setTimeout(() => c.classList.remove("fire"), 460); tone(260, .16, "triangle", .1, .06, 1100);
    setTimeout(() => {
      if (!ok()) return; const mx = x0 + Math.cos(ang) * 74, my = y0 + Math.sin(ang) * 74, ms = 250 + Math.hypot(x1 - mx, y1 - my) * .6, side = k => k ? (k % 2 ? 1 : -1) * k * 2.5 : 0; spray(mx, my, 9, 40);
      for (let k = 0; k < 6; k++) { // one big drop of paint, with smaller ones strung out behind it
        const b = document.createElement("i"), dx = -Math.sin(ang) * side(k), dy = Math.cos(ang) * side(k), z = 1.1 - k * .12, hump = k * 3 - 26; b.className = k ? "blob drop" : "blob"; b.style.opacity = 0; a.appendChild(b);
        b.animate([{ transform: `translate(${mx}px, ${my}px) scale(${z * .7})`, opacity: 1 }, { transform: `translate(${(mx + x1) / 2 + dx}px, ${(my + y1) / 2 + dy + hump}px) scale(${z * 1.15})`, opacity: 1 }, { transform: `translate(${x1 + dx}px, ${y1 + dy}px) scale(${z})`, opacity: 1 }], { duration: ms, delay: k * 32, easing: "steps(14, end)" }).onfinish = () => { b.remove(); if (k || !ok()) return; spray(x1, y1, 16, 60); splat(x1, y1 + 22); tone(420, .1, "square", .05, 0, 110); tone(170, .16, "triangle", .16, .02, 60); setTimeout(() => { if (ok()) land(); }, 110); };
      }
      for (let k = 1; k < 5; k++) setTimeout(() => spray(mx + (x1 - mx) * k / 5, my + (y1 - my) * k / 5 - 14, 2, 14), ms * k / 5);
    }, 210);
  }, 330);
}
function splat(x, y) { const e = document.createElement("i"); e.className = "splat"; e.style.left = `${x}px`; e.style.top = `${y}px`; $("mArena").insertBefore(e, $("mRow")); setTimeout(() => e.remove(), 2700); }
function spray(x, y, n, far) { for (let k = 0; k < n; k++) { const e = document.createElement("i"), a = Math.random() * 6.28, d = far * (.35 + Math.random() * .65); e.className = "spat"; $("mArena").appendChild(e); e.animate([{ transform: `translate(${x}px, ${y}px)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * d}px, ${y + Math.sin(a) * d + 10}px) scale(.5)`, opacity: 0 }], { duration: 380 + Math.random() * 200, easing: "steps(7, end)", fill: "both" }).onfinish = () => e.remove(); } }
function typed(m) { if (m.tid !== MP.s?.tid) return; MP.typed = String(m.g ?? "").slice(0, 70); showTyped(); }
const showTyped = () => { if (!myTurn()) $("mTyped").textContent = MP.typed.length > MP.fits ? "…" + MP.typed.slice(1 - MP.fits) : MP.typed; };
let typeAt = 0, typeLater; // what you type goes to everyone, at most about ten times a second
function sendTyping() { clearTimeout(typeLater); const go = () => { if (!myTurn() || MP.done) return; typeAt = performance.now(); act({ t: "type", g: $("mGuess").value }); }, wait = 100 - (performance.now() - typeAt); wait > 0 ? typeLater = setTimeout(go, wait) : go(); }
// the whole lobby shares one sky: right answers in a row bring the next color, a question nobody gets takes it back to blue
const heatSky = h => Math.min(LEVELS.length - 1, Math.floor((h || 0) / MP_HEAT));
function heat(s) { const l = heatSky(s.heat), html = `<span>${s.heat ? `${MP.party ? "Streak" : "Lobby streak"} ${s.heat}` : MP.party ? "Streak" : "Lobby streak"}</span>` + KEYS.map((c, k) => `<i${k <= l ? ` style="background:${c}"` : ""}></i>`).join(""); if ($("mHeat").dataset.t !== html) { $("mHeat").dataset.t = html; $("mHeat").innerHTML = html; } $("mArena").style.setProperty("--paint", ["#4f86f0", "#f5bd2b", "#3fb85a", "#ea4335", "#a55be8", "#ff6fc4"][l]); }
function mpWrite(text, pic) { $("mPic").innerHTML = picture(pic); const q = $("mQ"); q.className = text.length > 70 ? "long" : text.length > 42 ? "mid" : ""; q.textContent = text; q.style.fontSize = ""; for (let z = parseFloat(getComputedStyle(q).fontSize); z > 20 && q.scrollWidth > q.clientWidth; z--) q.style.fontSize = `${z - 1}px`; }

// something changed: a new screen, a new turn, or an answer came in
const mpCanEnd = s => MP.host && mpFree() && !!s && s.phase !== "over" && s.phase !== "lobby";
function mpStep(s, was) {
  loadPic(s.q?.pic); hush(); $("mLeave").textContent = mpCanEnd(s) ? "End the game" : "Leave";
  if (s.phase === "lobby") { hideBanner(); if ($("mp").classList.contains("hidden")) show("mp"); mpPart("mLobby"); $("mp").classList.remove("open", "shown", "me"); setSky(0, true, true); document.querySelectorAll("#mSeats .full .who").forEach(w => w.dataset.pose = "idle"); return paintMulti(); }
  if (s.phase === "ready") { // the device goes to the next player, and the clock waits for them
    const tid = s.tid, visit = MP.visit, el = $("mPop"), ok = () => MP.visit === visit && MP.s?.tid === tid && MP.s.phase === "ready"; hideBanner(); if ($("mp").classList.contains("hidden")) show("mp"); if ($("mPlay").classList.contains("hidden")) { $("mRow").innerHTML = ""; el.classList.add("snap"); } mpPart("mPlay"); shut(s.turn); paintMulti(); setSky(heatSky(s.heat), true, true); $("mGuess").value = "";
    const open = () => { if (!ok()) return; $("mp").classList.remove("open", "shown"); $("mp").classList.add("ready"); el.classList.add("snap"); shut(s.turn); void el.offsetWidth; el.classList.remove("snap"); mpWrite(s.players.length > 1 ? nameOf(s.turn) : "Ready?"); el.style.setProperty("--py", "0px"); el.classList.remove("shut"); tone(520, .08, "triangle", .1); $("mReady").focus({ preventScroll: true }); };
    return calm ? open() : void setTimeout(() => { if (ok()) fire(s.turn, open); }, 60);
  }
  if (s.phase === "ask") {
    const run = was.startsWith("lobby") && !calm, late = MP.party || s.left < mpSecs() * 1000 - 200, visit = MP.visit, tid = s.tid, ok = () => MP.visit === visit && MP.s?.tid === tid && MP.s.phase === "ask"; $("mGuess").value = ""; $("mHint").textContent = ""; $("mClock").classList.remove("late"); MP.tick = 6; MP.done = false; MP.typed = ""; $("mTyped").textContent = "";
    const go = () => {
      if (!ok()) return; if ($("mp").classList.contains("hidden")) show("mp"); if ($("mPlay").classList.contains("hidden")) { $("mRow").innerHTML = ""; $("mPop").classList.add("shut", "snap"); } mpPart("mPlay"); paintMulti(); if (!MP.party) shut(s.turn); setSky(heatSky(s.heat), true, true);
      const open = () => { if (!ok()) return; const el = $("mPop"); if (!MP.party) { el.classList.add("snap"); shut(s.turn); void el.offsetWidth; el.classList.remove("snap"); } $("mp").classList.remove("open", "shown", "ready"); mpWrite(s.q.q, s.q.pic); placeSay(s.turn); el.classList.remove("shut"); if (myTurn()) { tone(660, .09, "triangle", .16); tone(990, .16, "triangle", .16, .09); $("mGuess").focus({ preventScroll: true }); } else tone(520, .08, "triangle", .1); };
      late || calm ? open() : setTimeout(() => { if (ok()) fire(s.turn, open); }, run ? 60 : 0);
    };
    if (run) { gallery(s); $("mSeats").classList.add("off"); document.querySelectorAll("#mSeats .full .who").forEach(w => w.dataset.pose = "run"); [523, 659, 784].forEach((f, i) => tone(f, .12, "square", .06, i * .12)); $("mStart").disabled = true; setTimeout(go, MP_RUN); } else go();
    return mpClockRun();
  }
  if (s.phase === "show") {
    mpPart("mPlay"); const l = s.last, me = isMe(l.pid), who = me ? "You" : nameOf(l.pid); $("mClock").classList.remove("late"); $("mHint").textContent = ""; $("mp").classList.add("shown"); $("mPop").classList.remove("shut"); if (!$("mQ").textContent) mpWrite(s.q.q, s.q.pic); const up = heatSky(s.heat) > V.level; setSky(heatSky(s.heat), true, true); if (up) [523, 659, 784, 1046].forEach((f, i) => tone(f, .1, "square", .05, .25 + i * .07));
    const lost = l.lost || [], dead = lost.filter(id => !(s.players.find(p => p.pid === id)?.lives > 0));
    if (l.kind === "right") { sfx.right(Math.min(12, s.players.find(p => p.pid === l.pid)?.right || 1)); if (lost.length) setTimeout(() => { if (MP.s?.tid !== s.tid) return; if (lost.some(isMe)) { shake(); sfx.wrong(); } else tone(180, .16, "square", .05); }, 850); }
    else if (l.kind === "stump") { sfx.wrong(); }
    else { l.why === "time" ? sfx.time() : sfx.wrong(); if (me) shake(); }
    const cost = mpFree() ? l.kind === "right" ? `${l.secs.toFixed(1)} seconds` : "" : l.kind === "stump" && !lost.length ? "No lives lost" : l.kind === "stump" && MP.party ? dead.length ? "That was your last life" : "You lose a life" : dead.length ? `${esc(names(dead))} ${dead.length > 1 || isMe(dead[0]) ? "are" : "is"} out!` : lost.length ? `${esc(names(lost))} ${lost.length > 1 || isMe(lost[0]) ? "lose" : "loses"} a life` : l.kind === "right" ? `${l.secs.toFixed(1)} seconds` : "";
    if (l.open) { $("mp").classList.add("open"); $("mQ").className = ""; $("mQ").style.fontSize = ""; $("mQ").innerHTML = `<small>${l.kind === "right" ? `${me ? "Yes! It is" : "It is"}` : "The answer was"}</small>${esc(l.a || s.q.show)}<small>${cost}</small>`; $("mGuess").value = ""; }
    return paintMulti();
  }
  if (s.phase === "over") {
    const inIt = s.players.filter(p => !p.wait && !p.out), best = Math.max(...inIt.map(p => p.right)), top = mpFree() ? inIt.filter(p => p.right === best) : null, tie = top?.length > 1, won = top ? tie ? null : top[0] : s.players.find(p => p.lives > 0), rest = [...s.players].filter(p => !p.wait).sort((a, b) => b.lives - a.lives || b.right - a.right), go = () => {
      hideBanner(); $("mp").classList.remove("open", "shown", "me"); $("mPop").classList.add("shut"); mpPart("mWin"); $("mCrown").innerHTML = won ? icon("crown", isMe(won.pid) ? "m" : "g", 84) : ""; $("mWho").textContent = MP.party && s.players.length === 1 ? `${s.players[0].right} right!` : tie ? "It's a tie!" : !won ? "Nobody wins" : isMe(won.pid) ? "You win!" : `${won.name} wins!`;
      $("mList").innerHTML = rest.map(p => `<li><b>${esc(p.name)}${isMe(p.pid) ? " (you)" : ""}</b><span>${p.right} right</span></li>`).join(""); paintMulti(); $("mHero").classList.toggle("hidden", !won); if (won) wear($("mHero"), won.who, "cheer"); };
    if (was && !MP.party && mine() && !mine().wait && typeof track === "function") track("multi", [s.players.filter(p => !p.wait).length, mine().right, won && isMe(won.pid) ? 1 : 0]);
    if (was && MP.party && s.players.length > 1) count({ parties: 1 }); if (was && !MP.party && mine() && !mine().wait) count({ games: 1, wins: won && isMe(won.pid) ? 1 : 0 }); if (was) checkAwards();
    if (!was) show("mp"); go(); if (won && isMe(won.pid)) { splatter(140); sfx.fanfare(); }
  }
}
// the parts that can change at any moment
function paintMulti() {
  const s = MP.s; if (!s) return; const me = mine(), my = myTurn();
  if (s.phase === "lobby") { const n = s.players.filter(p => p.on).length; $("mBig").textContent = MP.code; gallery(s); $("mStart").classList.toggle("hidden", !MP.host); $("mRules").classList.toggle("hidden", !MP.host); if (MP.host) onlinePaint(); else mpSetNow(mpSet()); $("mStart").disabled = n < 2; $("mWait").textContent = MP.host ? n < 2 ? "Waiting for someone to join with your code." : "" : `Waiting for ${s.players.find(p => p.id === MP.boss)?.name || "the host"} to start.`; return; }
  if (s.phase === "over") { $("mSetup").classList.toggle("hidden", !MP.host); if (MP.party) { $("mAgain").classList.remove("hidden"); $("mAgain").disabled = false; $("mWait2").textContent = ""; return; } $("mAgain").classList.toggle("hidden", !MP.host); $("mAgain").disabled = s.players.filter(p => p.on && !p.out).length < 2; $("mWait2").textContent = MP.host ? $("mAgain").disabled ? "Everyone else has left." : "" : "The host can start another game."; return; }
  $("mp").classList.toggle("me", my); (my && matchMedia("(max-width: 600px)").matches ? $("mAsk").firstElementChild : $("mPop").firstElementChild).append($("mClock")); row(s); heat(s);
  const l = s.last, passed = s.phase === "ask" && s.tried?.length; $("mTurn").classList.toggle("me", my);
  const solo = s.players.length === 1; $("mTurn").textContent = s.phase === "ready" ? solo ? `Question ${s.n}` : "Pass it to" : MP.party && s.phase === "ask" ? solo ? "Your question!" : `${nameOf(s.turn)}${s.tried?.length ? ", same question" : "'s question"}` : MP.party && solo ? l?.kind === "right" ? "Correct!" : l?.why === "time" ? "Out of time!" : "You passed" : s.phase === "ask" ? my ? passed ? "It's your turn! Same question" : "Your question!" : passed ? `Passed to ${nameOf(s.turn)}` : `Question for ${nameOf(s.turn)}` : l?.kind === "pass" ? `${isMe(l.pid) ? "You" : nameOf(l.pid)} ${l.why === "time" ? "ran out of time" : l.why === "left" ? "left" : l.why === "away" ? "stepped away" : "passed"}` : l?.kind === "right" ? isMe(l.pid) ? "Correct!" : `${nameOf(l.pid)} got it!` : l?.kind === "stump" ? "Nobody got it!" : `${nameOf(l?.pid)} left`;
  $("mGuess").placeholder = matchMedia("(pointer: coarse)").matches ? "Tap here and type" : "Type and press Enter";
  if (s.phase === "show" && l?.kind === "pass") $("mHint").textContent = `Same question goes to ${isMe(l.next) ? "you" : nameOf(l.next)}`;
  if (s.phase === "ready") $("mHint").textContent = `${s.tried?.length ? "Same question. " : ""}You get ${mpSecs()} seconds.`;
  if (!my && s.phase === "ask") $("mHint").textContent = s.heard ? `${nameOf(s.heard.pid)} tried "${s.heard.g}"` : me?.wait ? "You're in the next game." : mpFree() ? "" : !(me?.lives > 0) ? "You're out. Keep watching!" : s.tried?.includes(me.pid) ? "If someone gets this, you lose a life." : "";
}
function mpClockRun() {
  cancelAnimationFrame(MP.raf); const step = () => {
    const s = MP.s; if (!s || s.phase !== "ask") return; const left = Math.min(mpSecs(), Math.max(0, (MP.end - performance.now()) / 1000)), n = Math.ceil(left), my = myTurn();
    drawRing($("mBar"), left, mpSecs()); $("mSecs").textContent = n; if (n && n <= 5 && n < MP.tick) { $("mClock").classList.add("late"); MP.tick = n; if (my && !MP.done) sfx.tick(n); }
    if (left <= 0) { if (my && !MP.done) { const g = $("mGuess").value.trim(); MP.done = true; hush(); g && (exact(s.q, g) || typo(s.q, g)) ? act({ t: "right", g, secs: mpSecs() }) : act({ t: "miss", why: "time" }); } return; }
    MP.raf = requestAnimationFrame(step);
  }; MP.raf = requestAnimationFrame(step);
}
const mpPick = () => { mpPart("mPick"); $("mLeave").textContent = "Back"; setSky(0, true); show("mp"); scrollTo(0, 0); };
$("hMulti").onclick = mpPick; $("pOnline").onclick = () => mpDoor(); $("pParty").onclick = partyDoor; // these pages open right away, with no slide
// ---- Party: the setup page, then a game where everyone shares this device
const PARTY = { players: 2, secs: MP_SECS, level: 3, ...store.get("party-set", {}), lives: MP_LIVES, cats: [] };
const partyPaint = setupPage($("mParty"), PARTY, "pMore", s => $("pMore").querySelector("small").textContent = setLine(s), () => store.set("party-set", { players: PARTY.players, secs: PARTY.secs, level: PARTY.level }));
function partyDoor() { mpPart("mParty"); partyPaint(); $("mLeave").textContent = "Back"; setSky(0, true); show("mp"); scrollTo(0, 0); }
function partyStart() {
  closeWire(); const kept = PARTY.who || [], who = [...kept, ...CAST.map((_, k) => k).filter(k => !kept.includes(k)).sort(() => Math.random() - .5)]; PARTY.who = null; Object.assign(MP, { party: { ...PARTY }, host: true, code: "", visit: {}, wire: { me: "here", send() {}, close() {} } });
  HG = { phase: "lobby", players: Array.from({ length: PARTY.players }, (_, k) => ({ pid: k + 1, id: "here", name: `Player ${k + 1}`, who: who[k], lives: mpLives(), right: 0, on: true, wait: false })), n: 0, tid: 0, turn: 0, q: null, tried: [], last: null, end: 0, used: null, said: 0, seen: {}, keys: {}, heard: null };
  MP.timers.push(setInterval(hostTick, 200)); hostStart();
}
// ---- Online: the host's settings sit in the lobby, and everyone there sees them change
const ONLINE = { secs: MP_SECS, level: 0, ...store.get("online-set", {}), lives: MP_LIVES, cats: [] };
const mpSetNow = s => { const html = `${MP.host ? "" : `<p>${esc(catNames(s.cats))}</p>`}${setIcons(s)}`; if ($("mSetNow").dataset.t !== html) $("mSetNow").innerHTML = $("mSetNow").dataset.t = html; }; // right below the tile. Guests can't open it, so theirs names the categories too
const onlinePaint = setupPage($("mMoreBox"), ONLINE, "mMore", mpSetNow, () => { store.set("online-set", { secs: ONLINE.secs, level: ONLINE.level }); if (HG?.phase === "lobby") { HG.set = { ...ONLINE, cats: [...ONLINE.cats] }; HG.players.forEach(p => p.lives = mpLives()); tell(); } });
function toLobby() { if (!HG) return; HG.players = HG.players.filter(p => !p.out); HG.players.forEach(p => Object.assign(p, { lives: mpLives(), right: 0, wait: false })); Object.assign(HG, { phase: "lobby", last: null, q: null, tried: [], heat: 0 }); $("mMoreBox").classList.remove("hidden"); $("mMore").setAttribute("aria-expanded", true); tell(); scrollTo(0, 0); } // everyone who hasn't left comes along, even whoever is away for a moment
$("pStart").onclick = () => slide(partyStart); $("mSetup").onclick = () => { if (!MP.party) return toLobby(); PARTY.who = HG.players.map(p => p.who); closeWire(); partyDoor(); }; $("mReady").onclick = () => act({ t: "ready" });
$("mOpen").onclick = () => enterLobby(true); $("mJoin").onsubmit = e => { e.preventDefault(); enterLobby(false, $("mCode").value.trim().toUpperCase()); };
$("mName").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("mCode").value ? $("mJoin").requestSubmit() : $("mCode").focus(); } });
$("mStart").onclick = $("mAgain").onclick = () => { if (MP.host && HG) hostStart(); };
$("mLeave").onclick = () => mpCanEnd(MP.s) ? (hush(), HG.phase = "over", tell()) : MP.wire || !$("mPick").classList.contains("hidden") ? renderHome() : (closeWire(), mpPick());
$("mCopy").onclick = async () => { const link = window.claude?.use ? MP.code : `${location.href.split("#")[0]}#join=${MP.code}`; try { await navigator.clipboard.writeText(link); $("mCopy").textContent = "Copied!"; } catch { $("mCopy").textContent = MP.code; } setTimeout(() => $("mCopy").textContent = mpCopyText, 1600); };
const mpCopyText = $("mCopy").textContent = window.claude?.use ? "Copy the code" : "Copy an invite link";
$("mAsk").onsubmit = e => {
  e.preventDefault(); const g = $("mGuess").value.trim(), s = MP.s; $("mGuess").focus({ preventScroll: true }); if (!s || !myTurn() || MP.done) return;
  if (!g) { $("mHint").textContent = "At least give it a shot!"; return; }
  if (exact(s.q, g)) { MP.done = true; hush(); return act({ t: "right", g, secs: mpSecs() - Math.min(mpSecs(), (MP.end - performance.now()) / 1000) }); }
  if (typo(s.q, g)) { $("mGuess").value = answerTo(s.q, g); $("mHint").textContent = `Did you mean ${$("mGuess").value}? Press Enter again.`; return sfx.close(); }
  $("mHint").textContent = "Not it. Try again!"; $("mGuess").select(); sfx.wrong(); shake(); act({ t: "guess", g });
};
$("mGuess").addEventListener("input", () => { sendTyping(); if (myTurn()) $("mHint").textContent = ""; });
$("mGive").onclick = () => { if (!myTurn() || MP.done) return; MP.done = true; hush(); act({ t: "miss", why: "pass" }); };
$("mCode").addEventListener("input", () => { const c = $("mCode"); c.value = c.value.toUpperCase().replace(/[^A-Z]/g, ""); });
const mpInvite = () => { const m = location.hash.match(/^#join=([a-z]{4})$/i); if (m) { history.replaceState(null, "", location.pathname + location.search); leaveLobby(); mpDoor(m[1].toUpperCase()); $("mName").value ? 0 : $("mName").focus(); } };
addEventListener("hashchange", mpInvite); addEventListener("DOMContentLoaded", mpInvite);
