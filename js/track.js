// ============ Visit log ============
// One small record per visit: which games were played, how they went and how long the page was in use. No names, no guesses, nothing typed.
// A browser gets a random label the first time, which is all that ties its visits together. In the preview the records go to the page's own storage. On the live site they go to the game's Firebase database, which takes new records and lets nobody read them.
const VISIT = (() => {
  const at = new Date(), pad = n => String(n).padStart(2, "0"), first = !store.get("pid", null); if (first) store.set("pid", Array.from({ length: 5 }, () => "BCDFGHJKLMNPQRSTVWXZ23456789"[Math.floor(Math.random() * 28)]).join(""));
  let from = ""; try { const h = document.referrer && new URL(document.referrer).hostname.replace(/^www\./, ""); from = h && h !== location.hostname && !/claude/.test(h) ? h : ""; } catch {}
  const w = Math.min(screen.width, screen.height), touch = matchMedia("(pointer: coarse)").matches;
  return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), p: store.get("pid", "?"), first, day: `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`, hour: at.getHours(), at: Date.now(), secs: 0, dev: !touch ? "Computer" : w >= 700 ? "Tablet" : "Phone", tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "", from, streak: P.streak || 0, daily: null, unl: [], mp: [] };
})();
let visitSink = null, visitDirty = true, visitBusy = false, lastTouch = performance.now();
function track(what, g) {
  if (what === "start" && g.mode === "daily") VISIT.daily = { n: today(), len: g.qs.length, done: false, r: g.correct, q: g.qs.map(q => [q.id, null, null]) };
  if (what === "answer" && g.mode === "daily" && VISIT.daily) { const q = VISIT.daily.q[g.i]; if (q) { q[1] = g.ok ? 1 : 0; q[2] = g.secs == null ? null : Math.round(g.secs * 10) / 10; } VISIT.daily.r = g.right; } // a daily picked up again keeps the count from before
  if (what === "end" && g.mode === "daily" && VISIT.daily) { VISIT.daily.done = true; VISIT.streak = P.streak; }
  if (what === "end" && g.mode === "endless" && VISIT.unl.length < 40) VISIT.unl.push(g.correct);
  if (what === "multi" && VISIT.mp.length < 40) VISIT.mp.push(g); // [players, right answers, won]
  visitDirty = true; if (what !== "answer") saveVisit();
}
if (location.hostname === "playstrokeofgenius.github.io") visitSink = async v => { // one record per visit, written over as the visit goes on. keepalive lets the last one finish after the page closes
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/stroke-of-genius-8d594/databases/(default)/documents/visits/${v.id}`, { method: "PATCH", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: { at: { integerValue: String(v.at) }, v: { stringValue: JSON.stringify(v) } } }) }); if (!r.ok) throw r.status;
};
async function saveVisit() { if (!visitSink || !visitDirty || visitBusy || VISIT.secs < 3) return; visitBusy = true; visitDirty = false; try { await visitSink(JSON.parse(JSON.stringify(VISIT))); } catch { visitDirty = true; } visitBusy = false; }
for (const e of ["pointerdown", "pointermove", "keydown", "scroll"]) addEventListener(e, () => lastTouch = performance.now(), { passive: true });
setInterval(() => { if (document.visibilityState === "visible" && performance.now() - lastTouch < 60000) { VISIT.secs += 5; if (VISIT.secs % 60 === 0 || VISIT.secs === 5) { visitDirty = true; saveVisit(); } else visitDirty = true; } }, 5000); // time counts only while someone is really here
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveVisit(); });
