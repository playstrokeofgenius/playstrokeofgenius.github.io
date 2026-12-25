// Picks questions from the bank using the settings in config.js.
const ROUND = 12;
const qid = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const NUMW = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
const TENS = { thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
// boil an answer down to plain words: no accents, punctuation, "the", "it's" or spelled-out numbers
function norm(s) {
  let t = String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’‘"“”]/g, "").replace(/&/g, " and ").replace(/(\d),(?=\d{3})/g, "$1").replace(/[^a-z0-9.]+/g, " ").replace(/\.(?!\d)|(?<!\d)\./g, "").trim();
  t = t.replace(/^(um+|uh+|is it|its|it is|they are|theyre|he is|she is|what is|whats|who is|i think|maybe|probably) /, "").replace(/^(the|a|an) /, "");
  const w = t.split(/\s+/).map(x => x === "hundred" ? "100" : x === "mt" ? "mount" : x === "st" ? "saint" : x === "doctor" ? "dr" : x === "mister" ? "mr" : x in TENS ? String(TENS[x]) : NUMW.includes(x) ? String(NUMW.indexOf(x)) : x);
  for (let i = 0; i < w.length - 1; i++) if (/^[2-9]0$/.test(w[i]) && /^[1-9]$/.test(w[i + 1])) w.splice(i, 2, String(+w[i] + +w[i + 1]));
  return w.join(" ");
}
const tight = s => s.replace(/ /g, ""), single = s => s.replace(/(ie|[^s]e?)s$/, (m, x) => x === "ie" ? "y" : x);
function accepted(line) {
  const out = new Set();
  for (const a of line.split("/")) { out.add(norm(a.replace(/[()]/g, ""))); out.add(norm(a.replace(/\([^)]*\)/g, " "))); }
  out.delete(""); return [...out];
}
const BANK = Object.entries(BANK_TEXT).flatMap(([cat, t]) => t.trim().split("\n").map(l => {
  const [d, q, a, pic] = l.split("|"), show = a.split("/")[0].replace(/[()]/g, "");
  return { id: qid(q + (pic || "")), cat, d: +d, q, a, show: show[0].toUpperCase() + show.slice(1), ok: accepted(a), ...(pic && { pic }) };
}));
if (typeof NEW_ONES !== "undefined") for (const q of BANK) if (NEW_ONES.has(q.q + (q.pic || ""))) q.fresh = true; // still waiting for a yes in the preview
const BYID = new Map(BANK.map(q => [q.id, q]));
const KNOWN = new Set([...BANK.flatMap(q => q.ok.map(tight)), ...DECOYS.split("|").map(x => tight(norm(x)))]);
// does this guess count as is? (plurals, "the", number words and extra words are fine, misspellings are not)
function exact(q, guess) {
  const g = norm(guess), gt = tight(g); if (!gt) return false; const gw = g.split(" ");
  return q.ok.some(a => {
    const at = tight(a), L = at.length; if (gt === at || (L > 3 && single(gt) === single(at))) return true;
    if (/^\d+(\.\d+)?$/.test(at)) { const n = g.match(/\d+(\.\d+)?/g); return !!n && n.length === 1 && n[0] === at; }
    return L > 3 && gw.length <= a.split(" ").length + 3 && !KNOWN.has(gt) && !/ (or|and) /.test(g.replace(a, "")) && ` ${g} `.includes(` ${a} `);
  });
}
// every answer in the game, right or wrong, as something a player might have been trying to spell
let learn; // teaches the typo helper the answers of a reworded question
const VOCAB = (() => {
  const seen = new Set(), out = [], add = (text, cat, id) => { const t = tight(norm(text)); if (t.length < 3 || /\d/.test(t) || seen.has(t)) return; seen.add(t); out.push({ text: text[0].toUpperCase() + text.slice(1), t, words: norm(text).split(" "), cat, id }); };
  learn = (line, cat, id) => { for (const a of line.split("/")) { add(a.replace(/[()]/g, ""), cat, id); const short = a.replace(/\([^)]*\)/g, " ").trim(); if (short) add(short.replace(/\s+/g, " "), cat, id); } };
  for (const q of BANK) learn(q.a, q.cat, q.id);
  for (const w of DECOYS.split("|")) add(w, "", ""); return out;
})();
// ---- choices made by hand (picks.js)
const PICKS = { off: new Set(), days: {}, dealt: [], first: new Set(), unlimited: new Set() };
const lineOf = (q, a, d) => { const show = a.split("/")[0].replace(/[()]/g, "").trim(); return { q, a, d, show: show[0].toUpperCase() + show.slice(1), ok: accepted(a) }; };
function applyPicks({ edits = {}, off = [], days = {}, dealt = [], first = [], unlimited = [] } = {}) {
  for (const q of BANK) {
    const e = edits[q.id]; if (!e && !q.was) continue; q.was ??= { q: q.q, a: q.a, d: q.d, show: q.show, ok: q.ok };
    Object.assign(q, e ? lineOf(e.q, e.a, e.d) : q.was); if (e) { q.ok.forEach(a => KNOWN.add(tight(a))); learn(q.a, q.cat, q.id); } else delete q.was;
  }
  PICKS.off = new Set(off); PICKS.dealt = dealt.map(r => r.split(" ").map(x => x.split(":"))); PICKS.first = new Set(first); PICKS.unlimited = new Set(unlimited); PICKS.days = Object.fromEntries(Object.entries(days).map(([date, ids]) => [dayOf(date), ids]));
}
const DAY1 = Date.UTC(2026, 10, 19), dayOf = date => Math.round((Date.parse(date + "T00:00:00Z") - DAY1) / 864e5) + 1, dateOf = day => new Date(DAY1 + (day - 1) * 864e5).toISOString().slice(0, 10);
applyPicks(typeof PICKED === "undefined" ? {} : PICKED);
const num = (v, lo, hi, d) => Number.isFinite(+v) && v !== null && v !== "" ? Math.min(hi, Math.max(lo, Math.round(+v))) : d;
function cleanConfig(c = {}) {
  const base = { mix: [15, 30, 32, 16, 7], cats: {} };
  const o = {
    mix: base.mix.map((v, i) => num(c.mix?.[i], 0, 100, v)), order: ["shuffle", "waves"].includes(c.order) ? c.order : "ramp",
    seconds: num(c.seconds, 5, 60, 15), perColor: Math.min(5, Math.max(1, Math.round((+c.perColor || 2.4) * 10) / 10)), lives: num(c.lives, 1, 5, 3), golden: num(c.golden, 0, 50, 12), sky: num(c.sky, 0, 6, 1),
    lead: c.lead === "multi" ? "multi" : "daily", // which mode has the big tile on the title page
    cats: Object.fromEntries(Object.keys(CATS).map(k => [k, num(c.cats?.[k], 0, 5, 3)])), tweaks: {},
  };
  if (!o.mix.some(Boolean)) o.mix = base.mix;
  if (!Object.values(o.cats).some(Boolean)) for (const k in o.cats) o.cats[k] = 3;
  for (const [id, t] of Object.entries(c.tweaks || {})) if (t === 0 || (t >= 1 && t <= 5)) o.tweaks[id] = +t;   // 0 = off, 1-5 = new difficulty
  return o;
}
const LIVE = cleanConfig(typeof CONFIG === "undefined" ? {} : CONFIG);
// questions this config allows, grouped by category and difficulty
// all: also the ones turned off by hand, at their first difficulty
function pools(cfg, all = false) {
  const p = {};
  for (const q of BANK) {
    const t = cfg.tweaks[q.id], d = t ?? (all && q.was ? q.was.d : q.d); if (all ? q.fresh : PICKS.off.has(q.id)) continue;
    if (!d || !cfg.cats[q.cat]) continue;
    ((p[q.cat] ??= [, [], [], [], [], []])[d]).push({ ...q, d });
  }
  return p;
}
function weighted(list, r) { let n = r() * list.reduce((a, x) => a + x[1], 0); for (const [k, w] of list) if ((n -= w) < 0) return k; return list[list.length - 1][0]; }
// one question near the wanted difficulty; categories already used this round become less likely
function drawOne(cfg, p, want, r, used, count) {
  for (const strict of [true, false]) for (const off of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
    const d = want + off; if (d < 1 || d > 5) continue;
    const open = Object.keys(p).map(c => [c, p[c][d].filter(q => !strict || !used.has(q.id))]).filter(x => x[1].length);
    if (!open.length) continue;
    const cat = weighted(open.map(([c]) => [c, cfg.cats[c] / (1 + 2 * (count[c] || 0))]), r), list = open.find(x => x[0] === cat)[1];
    const q = list[Math.floor(r() * list.length)];
    used.add(q.id); count[cat] = (count[cat] || 0) + 1; return q;
  }
}
// turn percentages into a whole number of questions per difficulty
function slots(mix, n = ROUND) {
  const t = mix.reduce((a, b) => a + b, 0), raw = mix.map(v => v / t * n), out = raw.map(Math.floor);
  raw.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, n - out.reduce((a, b) => a + b, 0)).forEach(([, i]) => out[i]++);
  return out.flatMap((k, i) => Array(k).fill(i + 1));
}
// puts a round in playing order. ramp: easiest to hardest. waves: three sets that each climb, and each starts a bit harder than the last
// The week gets slightly harder: every two days one question moves up a level, and Monday starts over. It depends only on the date, so it is the same for everyone.
const WAVES = [
  [2, 3, 3, 4, 2, 3, 3, 5, 3, 4, 4, 5], // Monday, Tuesday: 2 easy, 5 medium, 3 hard, 2 brutal
  [2, 3, 3, 4, 2, 3, 4, 5, 3, 4, 4, 5], // Wednesday, Thursday: a medium becomes hard
  [2, 3, 3, 4, 3, 3, 4, 5, 3, 4, 4, 5], // Friday, Saturday: an easy becomes medium
  [2, 3, 4, 4, 3, 3, 4, 5, 3, 4, 4, 5], // Sunday: another medium becomes hard
];
// the daily had 15 questions before this day. Those days are still drawn at their old length, so nothing people have already seen comes back too soon
const WAVES_15 = [[2, 3, 3, 3, 4, 2, 3, 3, 4, 5, 3, 4, 4, 4, 5], [2, 3, 3, 3, 4, 2, 3, 4, 4, 5, 3, 4, 4, 4, 5], [2, 3, 3, 3, 4, 3, 3, 4, 4, 5, 3, 4, 4, 4, 5], [2, 3, 3, 4, 4, 3, 3, 4, 4, 5, 3, 4, 4, 4, 5]];
const TWELVE_FROM = 34, sizeOf = day => day < TWELVE_FROM ? 15 : ROUND;
const stepOf = day => Math.floor((day + 2) % 7 / 2); // day 1 was a Thursday
const harder = (s, step) => { s = [...s]; for (const d of [3, 2, 3].slice(0, step)) { const i = s.lastIndexOf(d); if (i >= 0) s[i]++; } return s; };
function inOrder(cfg, round, step = 0) {
  if (cfg.order === "shuffle") return round;
  const up = [...round].sort((a, b) => a.d - b.d), wave = [WAVES, WAVES_15].find(w => w[step].length === up.length); if (cfg.order !== "waves" || !wave) return up;
  const out = []; wave[step].map((d, i) => [d, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach(([, i], k) => out[i] = up[k]); return out;
}
function makeRound(cfg, r, avoid = new Set(), p = pools(cfg), step = 0, n = ROUND) {
  const used = new Set(avoid), count = {}, s = harder(slots(cfg.mix, n), step);
  if (cfg.order === "shuffle") for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
  return inOrder(cfg, s.map(d => drawOne(cfg, p, d, r, used, count)), step);
}
// everyone gets the same daily, and nothing repeats within two weeks. Days are drawn from the whole bank first, and only then
// are single questions swapped (turned off, or needed for a day chosen by hand), so one change never reshuffles everything.
const GAP = 13;
// Some days changed after they went live. The questions they started with count as used too, so nobody sees them again too soon.
const REPLACED = { 34: ["1hmzir6", "531rst", "xfdckz", "jekrcz", "s398r7", "tr5mjg", "1vly3pk", "32k6bl", "12carit", "13lfc1j", "139jkqi", "14q99yu", "1moug0x", "i7rsik", "10c0ky2"], 35: ["vqbgq2", "tu076p", "19l4d1n", "alsir8", "12wrtwy", "7wicg1", "hjmqra", "1qfzm5a", "ls3t1l", "12zxq2d", "ferajj", "ggniz3",
  "otswjj", "1c8xufi", "103sl9n", "13ehscr", "1x6nxw0", "ctvmw0", "1bxac2p", "1f9vkcp", "7pobqi", "u1pkw", "16i1gmb", "yvbp1k", "ig2swy", "wo7eb2", "zfqird"] /* the second line: turned down while choosing day 35, so they wait two weeks too */,
  37: ["1ourbz0", "1167s33", "vzilyt", "1eaaxtn", "19vew2e", "p0nntm", "13vbx46", "tztpus", "19yy90l", "erkk34", "1m1o9p2", "c8o9th"] /* Christmas had started in the earliest time zones when its 12 were set by hand */ };
const BY_HAND = new Set(["1kp4yr9", "n4qzc3", "svuusp", "ii21sw", "1dj9f8", "1ubzvxn", "117lfrv", "ujh48w", "1jr3esl", "15sj38m", "1mezdz2", "1h0kz2y", "1j9o13y"]); // written for one hand-set day (the rest are for Christmas 2026). Never drawn for another daily, so adding it moves no other day
// ---- the set formula, from this day on. Every daily asks the 12 categories in this order. What changes is how hard each one is:
// one day has easy sports and hard science, another the reverse. The whole day still holds the number of easy, medium, hard and brutal questions that WAVES gives that weekday
const SET_FROM = 35, ORDER = [["geo"], ["fod"], ["scr"], ["sci"], ["spo"], ["wrd"], ["ani"], ["mus"], ["his"], ["brd", "gam"], ["hom"], ["art"]]; // two in one slot take turns
// levels picked by hand, by date and category: { "2026-12-25": { spo: 5, sci: 2 } }. The rest of that day is still filled in by itself
const LEVEL_PLAN = {};
// the level of each slot on one day. Whichever categories have waited longest for a level come first, with a little chance mixed in, so each gets its turn at all four
function levelsFor(d, step, past) {
  const plan = LEVEL_PLAN[dateOf(d)] || {}, out = ORDER.map(cs => cs.map(c => plan[c]).find(Boolean) || 0), left = [...WAVES[step]]; for (const l of out) if (l) { const i = left.indexOf(l); left.splice(i >= 0 ? i : left.indexOf(3) >= 0 ? left.indexOf(3) : 0, 1); }
  const since = (i, l) => { let n = 0; for (let k = past.length - 1; k >= 0 && past[k][i] !== l; k--) n++; return n; }, luck = (i, l) => parseInt(qid(`${d}:${i}:${l}`), 36) % 1000 / 1000;
  for (const l of [5, 2, 4]) for (let k = left.filter(x => x === l).length; k > 0; k--) {
    const open = out.map((v, i) => i).filter(i => !out[i]), kind = open.filter(i => l !== 5 || i > 0 && out[i - 1] !== 5 && out[i + 1] !== 5), from = kind.length ? kind : open; // never brutal first, or twice in a row
    const wait = i => since(i, l) * (l === 5 ? 1 : 1.4) + luck(i, l) * 2.5 - (past.length && past.at(-1)[i] === l ? 9 : 0); out[from.reduce((a, b) => wait(b) > wait(a) ? b : a)] = l;
  }
  return out.map(l => l || 3);
}
function dailyRounds(cfg, last, seeded, auto = 0) { // auto: a day to draw as if nobody had chosen it
  const drop = p => { for (const c in p) p[c] = p[c].map(l => l.filter(q => !BY_HAND.has(q.id) && !PICKS.unlimited.has(q.id))); return p; }, all = drop(pools(cfg, true)), good = Object.values(drop(pools(cfg))), drawn = [], out = [], past = [], seen = new Map(Object.entries(REPLACED).flatMap(([k, ids]) => ids.map(id => [id, +k]))), lists = drop(pools(cfg));
  const chosen = d => d !== auto && PICKS.days[d] ? PICKS.days[d].filter(id => BYID.has(id) && !PICKS.off.has(id)) : null;
  for (let d = 1; d <= last; d++) {
    const old = d !== auto && PICKS.dealt[d - 1]; // a day people have already played stays exactly as it was
    if (old && old.every(([id]) => BYID.has(id))) { const round = old.map(([id, l]) => ({ ...BYID.get(id), d: +l })); if (d >= SET_FROM) past.push(round.map(q => q.d)); out.push(round); round.forEach(q => seen.set(q.id, d)); continue; }
    const step = cfg.order === "waves" ? stepOf(d) : 0, size = sizeOf(d);
    const set = d >= SET_FROM && cfg.order === "waves"; let raw;
    if (set) { const l = levelsFor(d, step, past); raw = ORDER.map((cs, i) => ({ cat: cs[(d + 1) % cs.length], d: l[i] })); }
    else { const r = seeded(d * 7919); for (let i = 0; i < 5; i++) r(); raw = makeRound(cfg, r, new Set(drawn.slice(-GAP).flat()), all, step, size); drawn.push(raw.map(q => q.id)); }
    const mine = chosen(d), taken = new Set(out.slice(-GAP).flat().map(q => q.id)); for (let k = d - GAP; k <= d + GAP; k++) if (k !== d) (chosen(k) || []).forEach(id => taken.add(id)); for (const k in REPLACED) if (d >= +k && d <= +k + GAP && d > 34) REPLACED[k].forEach(id => taken.add(id));
    const used = new Set(mine || []), said = new Set((mine || []).map(id => BYID.get(id).show.toLowerCase())); // said: answers already in this round, so no two questions share one
    const fits = q => { const a = (BYID.get(q.id) || q).show.toLowerCase(); return said.has(a) ? false : !!said.add(a); };
    const spare = (q, slot) => { // the same stand-in every time, from the same category and difficulty when there is one
      const list = good.flatMap(p => p.flat()).filter(x => !taken.has(x.id) && !used.has(x.id) && !said.has(x.show.toLowerCase())), score = x => Math.abs(x.d - q.d) * 10 + (x.cat === q.cat ? 0 : 1) - (x.fresh ? 2 : 0); let best, bs;
      for (const x of list) { const s = [score(x), qid(x.id + ":" + d + ":" + slot)]; if (!best || s[0] < bs[0] || s[0] === bs[0] && s[1] < bs[1]) { best = x; bs = s; } } return best || q;
    };
    let round;
    if (mine) { round = mine.slice(0, size).map(id => ({ ...BYID.get(id) })); for (let i = 0; round.length < size; i++) { const q = spare(raw[round.length], i); used.add(q.id); fits(q); round.push(q); } }
    else if (set) round = raw.map((want, i) => { // the question in this category and level that has been away longest, the ones JVM marked for the daily first. Each day has its own draw among equals, so a new question in the bank barely moves the others
      let best = null, bs; for (const l of [want.d, want.d - 1, want.d + 1]) { for (const q of lists[want.cat]?.[l] || []) { if (taken.has(q.id) || used.has(q.id) || said.has(q.show.toLowerCase())) continue; const s = [seen.get(q.id) || 0, (PICKS.first.has(q.id) ? "0" : "1") + qid(q.id + ":" + d)]; if (!best || s[0] < bs[0] || s[0] === bs[0] && s[1] < bs[1]) { best = q; bs = s; } } if (best) break; }
      const q = best || spare(want, i); used.add(q.id); fits(q); return { ...q }; });
    else { const keep = raw.map(q => PICKS.off.has(q.id) || taken.has(q.id) || !fits(q) ? null : q); keep.forEach(q => q && used.add(q.id)); round = keep.map((q, i) => { if (q) return { ...q, d: cfg.tweaks[q.id] ?? BYID.get(q.id).d }; const x = spare(raw[i], i); used.add(x.id); fits(x); return x; }); round = inOrder(cfg, round, step); }
    if (set) past.push(round.map(q => q.d)); out.push(round); round.forEach(q => seen.set(q.id, d));
  }
  return out;
}
const dailyRound = (cfg, day, seeded) => dailyRounds(cfg, day, seeded)[day - 1];
// Unlimited: starts easy, rises quickly, then levels off near brutal. i: questions already asked. Every 5th question drops one level.
function endlessLevel(cfg, i, r) {
  const d = 2 + 3 * (1 - Math.exp(-i / 20)) - (i % 5 === 4 ? 1 : 0);
  return Math.max(2, Math.min(5, Math.floor(d + r())));
}
