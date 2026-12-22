// Picks questions from the bank using the settings in config.js.
const LEVEL_NAMES = ["", "Warm-up", "Easy", "Medium", "Hard", "Brutal"], ROUND = 15;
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
  const [d, q, a] = l.split("|"), show = a.split("/")[0].replace(/[()]/g, "");
  return { id: qid(q), cat, d: +d, q, a, show: show[0].toUpperCase() + show.slice(1), ok: accepted(a) };
}));
if (typeof NEW_ONES !== "undefined") for (const q of BANK) if (NEW_ONES.has(q.q)) q.fresh = true; // still waiting for a yes in the preview
const BYID = new Map(BANK.map(q => [q.id, q]));
const KNOWN = new Set([...BANK.flatMap(q => q.ok.map(tight)), ...DECOYS.split("|").map(x => tight(norm(x)))]);
function editDistance(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i), pp;
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) { n[j] = Math.min(p[j] + 1, n[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n[j] = Math.min(n[j], pp[j - 2] + 1); } pp = p; p = n; }
  return p[b.length];
}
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
// up to three known answers this could be a misspelling of, closest first. They come from the whole game, so a suggestion is not a hint.
function suggest(q, guess) {
  const g = norm(guess), gt = tight(g), n = gt.length; if (n < 3 || /\d/.test(gt) || KNOWN.has(gt) || KNOWN.has(single(gt))) return [];
  const found = [];
  for (const v of VOCAB) {
    const L = v.t.length, room = L < 4 ? 0 : L < 5 ? 1 : L < 8 ? 2 : L < 13 ? 3 : 4; let far = 99;
    if (Math.abs(L - n) <= room) { const d = editDistance(gt, v.t); if (d <= room && d / Math.max(L, n) <= .42) far = d; }
    if (far === 99 && v.words.length > 1 && n > 3) { if (v.words.includes(g) && v.cat === q.cat) far = 2.5; else if (n > 4 && v.cat === q.cat && v.words.some(w => w.length > 4 && editDistance(gt, w) <= 1)) far = 3; }
    if (far < 99) found.push({ v, far: far + (v.t[0] === gt[0] ? 0 : .6) + (v.cat === q.cat ? 0 : .5) });
  }
  found.sort((a, b) => a.far - b.far); const ids = new Set(), out = [], best = found.length ? found[0].far : 0;
  for (const { v, far } of found) { if (out.length === 3 || far > best + 1.6) break; const k = v.id || v.t; if (ids.has(k)) continue; ids.add(k); out.push(v.text); }
  return out;
}
// ---- choices made by hand (picks.js)
const PICKS = { off: new Set(), days: {} };
const lineOf = (q, a, d) => { const show = a.split("/")[0].replace(/[()]/g, "").trim(); return { q, a, d, show: show[0].toUpperCase() + show.slice(1), ok: accepted(a) }; };
function applyPicks({ edits = {}, off = [], days = {} } = {}) {
  for (const q of BANK) {
    const e = edits[q.id]; if (!e && !q.was) continue; q.was ??= { q: q.q, a: q.a, d: q.d, show: q.show, ok: q.ok };
    Object.assign(q, e ? lineOf(e.q, e.a, e.d) : q.was); if (e) { q.ok.forEach(a => KNOWN.add(tight(a))); learn(q.a, q.cat, q.id); } else delete q.was;
  }
  PICKS.off = new Set(off); PICKS.days = Object.fromEntries(Object.entries(days).map(([date, ids]) => [dayOf(date), ids]));
}
const DAY1 = Date.UTC(2026, 10, 19), dayOf = date => Math.round((Date.parse(date + "T00:00:00Z") - DAY1) / 864e5) + 1, dateOf = day => new Date(DAY1 + (day - 1) * 864e5).toISOString().slice(0, 10);
applyPicks(typeof PICKED === "undefined" ? {} : PICKED);
const num = (v, lo, hi, d) => Number.isFinite(+v) && v !== null && v !== "" ? Math.min(hi, Math.max(lo, Math.round(+v))) : d;
function cleanConfig(c = {}) {
  const base = { mix: [15, 30, 32, 16, 7], cats: {} };
  const o = {
    mix: base.mix.map((v, i) => num(c.mix?.[i], 0, 100, v)), order: ["shuffle", "waves"].includes(c.order) ? c.order : "ramp",
    seconds: num(c.seconds, 5, 60, 15), perColor: num(c.perColor, 1, 5, 4), lives: num(c.lives, 1, 5, 3), golden: num(c.golden, 0, 50, 12), sky: num(c.sky, 0, 6, 1),
    man: ["goya", "cigar"].includes(c.man) ? c.man : "scream",
    right: /^[a-z]+$/.test(c.right || "") ? c.right : "classic", wrong: /^[a-z]+$/.test(c.wrong || "") ? c.wrong : "classic",
    logo: /^[a-zA-Z]+$/.test(c.logo || "") ? c.logo : "sixF",
    font: /^[a-z0-9-]+$/.test(c.font || "") ? c.font : "vt323",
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
// puts a round in playing order. ramp: easiest to hardest. waves: three sets of 5 that each climb, and each starts a bit harder than the last
// The week gets slightly harder: every two days one question moves up a level, and Monday starts over. It depends only on the date, so it is the same for everyone.
const WAVES = [
  [2, 3, 3, 3, 4, 2, 3, 3, 4, 5, 3, 4, 4, 4, 5], // Monday, Tuesday: 2 easy, 6 medium, 5 hard, 2 brutal
  [2, 3, 3, 3, 4, 2, 3, 4, 4, 5, 3, 4, 4, 4, 5], // Wednesday, Thursday: a medium becomes hard
  [2, 3, 3, 3, 4, 3, 3, 4, 4, 5, 3, 4, 4, 4, 5], // Friday, Saturday: an easy becomes medium
  [2, 3, 3, 4, 4, 3, 3, 4, 4, 5, 3, 4, 4, 4, 5], // Sunday: another medium becomes hard
];
const stepOf = day => Math.floor((day + 2) % 7 / 2); // day 1 was a Thursday
const harder = (s, step) => { s = [...s]; for (const d of [3, 2, 3].slice(0, step)) { const i = s.lastIndexOf(d); if (i >= 0) s[i]++; } return s; };
function inOrder(cfg, round, step = 0) {
  if (cfg.order === "shuffle") return round;
  const up = [...round].sort((a, b) => a.d - b.d); if (cfg.order !== "waves" || up.length !== WAVES[step].length) return up;
  const out = []; WAVES[step].map((d, i) => [d, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach(([, i], k) => out[i] = up[k]); return out;
}
function makeRound(cfg, r, avoid = new Set(), p = pools(cfg), step = 0) {
  const used = new Set(avoid), count = {}, s = harder(slots(cfg.mix), step);
  if (cfg.order === "shuffle") for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; }
  return inOrder(cfg, s.map(d => drawOne(cfg, p, d, r, used, count)), step);
}
// everyone gets the same daily, and nothing repeats within two weeks. Days are drawn from the whole bank first, and only then
// are single questions swapped (turned off, or needed for a day chosen by hand), so one change never reshuffles everything.
const GAP = 13;
function dailyRounds(cfg, last, seeded, auto = 0) { // auto: a day to draw as if nobody had chosen it
  const all = pools(cfg, true), good = Object.values(pools(cfg)), drawn = [], out = [];
  const chosen = d => d !== auto && PICKS.days[d] ? PICKS.days[d].filter(id => BYID.has(id) && !PICKS.off.has(id)) : null;
  for (let d = 1; d <= last; d++) {
    const step = cfg.order === "waves" ? stepOf(d) : 0;
    const r = seeded(d * 7919); for (let i = 0; i < 5; i++) r(); const raw = makeRound(cfg, r, new Set(drawn.slice(-GAP).flat()), all, step); drawn.push(raw.map(q => q.id));
    const mine = chosen(d), taken = new Set(out.slice(-GAP).flat().map(q => q.id)); for (let k = d + 1; k <= d + GAP; k++) (chosen(k) || []).forEach(id => taken.add(id));
    const used = new Set(mine || []), said = new Set((mine || []).map(id => BYID.get(id).show.toLowerCase())); // said: answers already in this round, so no two questions share one
    const fits = q => { const a = (BYID.get(q.id) || q).show.toLowerCase(); return said.has(a) ? false : !!said.add(a); };
    const spare = (q, slot) => { // the same stand-in every time, from the same category and difficulty when there is one
      const list = good.flatMap(p => p.flat()).filter(x => !taken.has(x.id) && !used.has(x.id) && !said.has(x.show.toLowerCase())), score = x => Math.abs(x.d - q.d) * 10 + (x.cat === q.cat ? 0 : 1) - (x.fresh ? 2 : 0); let best, bs;
      for (const x of list) { const s = [score(x), qid(x.id + ":" + d + ":" + slot)]; if (!best || s[0] < bs[0] || s[0] === bs[0] && s[1] < bs[1]) { best = x; bs = s; } } return best || q;
    };
    let round;
    if (mine) { round = mine.slice(0, ROUND).map(id => ({ ...BYID.get(id) })); for (let i = 0; round.length < ROUND; i++) { const q = spare(raw[round.length], i); used.add(q.id); fits(q); round.push(q); } }
    else { const keep = raw.map(q => PICKS.off.has(q.id) || taken.has(q.id) || !fits(q) ? null : q); keep.forEach(q => q && used.add(q.id)); round = keep.map((q, i) => { if (q) return { ...q, d: cfg.tweaks[q.id] ?? BYID.get(q.id).d }; const x = spare(raw[i], i); used.add(x.id); fits(x); return x; }); round = inOrder(cfg, round, step); }
    out.push(round);
  }
  return out;
}
const dailyRound = (cfg, day, seeded) => dailyRounds(cfg, day, seeded)[day - 1];
// Unlimited: starts easy, rises quickly, then levels off near brutal. i: questions already asked. Every 5th question drops one level.
function endlessLevel(cfg, i, r) {
  const d = 2 + 3 * (1 - Math.exp(-i / 20)) - (i % 5 === 4 ? 1 : 0);
  return Math.max(2, Math.min(5, Math.floor(d + r())));
}
