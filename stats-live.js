// The owner's private numbers. The page itself is public but empty: Firebase only hands over the visits to the owner's own Google account (see the database rules).
const DB = "https://firestore.googleapis.com/v1/projects/stroke-of-genius-8d594/databases/(default)/documents", MOST = 12000;
let who = null, have = 0, turn = 0, refused = false;
const door = (text, button = true) => { $("stats").innerHTML = `<section class="panel" style="max-width:480px;margin:8vh auto 0;text-align:center"><h1>Statistics</h1><p>${esc(text)}</p>${button ? `<button class="btn on" data-s="in" style="margin-top:12px">Sign in with Google</button>` : ""}</section>`; };
async function load() {
  const days = STATS.days, my = ++turn, since = Date.now() - (days * 2 + 1) * 864e5, out = []; STATS.busy = true; STATS.note = ""; drawStats();
  try {
    const key = await gate.token(); let after = null;
    do {
      const r = await fetch(DB + ":runQuery", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + key }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "visits" }], where: { fieldFilter: { field: { fieldPath: "at" }, op: "GREATER_THAN_OR_EQUAL", value: { integerValue: String(since) } } }, orderBy: [{ field: { fieldPath: "at" }, direction: "DESCENDING" }, { field: { fieldPath: "__name__" }, direction: "DESCENDING" }], limit: 300, ...(after && { startAt: { values: after, before: false } }) } }) });
      if (r.status === 403) { if (my === turn) { refused = true; await gate.close(); } return; } if (!r.ok) throw r.status;
      const page = (await r.json()).filter(x => x.document); for (const { document: d } of page) { let v = null; try { v = cleanVisit(JSON.parse(d.fields.v.stringValue)); } catch {} if (v) out.push(v); }
      after = page.length === 300 ? [page.at(-1).document.fields.at, { referenceValue: page.at(-1).document.name }] : null;
    } while (after && out.length < MOST && my === turn);
    if (my !== turn) return; STATS.live = out; have = days; if (after) STATS.note = `Showing the latest ${out.length} visits only.`;
  } catch { if (my !== turn) return; STATS.note = "The numbers couldn't be loaded. Press Refresh to try again."; STATS.live ??= []; }
  STATS.busy = false; drawStats();
}
STATS.act = async what => {
  if (what === "in") { try { await gate.open(); } catch (e) { if (!/popup-closed|cancelled/.test(e?.code || "")) door(e?.code === "auth/popup-blocked" ? "Your browser blocked the sign-in window. Allow pop-ups for this site and try again." : `Sign-in didn't work (${e?.code || "unknown"}). Try again.`); } }
  if (what === "out") { turn++; await gate.close(); } if (what === "again" && !STATS.busy) load(); if (what === "days" && STATS.days > have) load();
};
document.body.classList.add("numbers"); door("Checking who you are.", false);
const gate = SignIn.start(FIREBASE, user => {
  if (user) { if (who === user.uid) return; who = user.uid; STATS.owner = user.email; STATS.src = "live"; STATS.live = null; have = 0; load(); }
  else { who = STATS.owner = STATS.live = null; turn++; door(refused ? "That Google account can't see the numbers. Sign in with the owner's account." : "Sign in to see the numbers."); refused = false; }
});
