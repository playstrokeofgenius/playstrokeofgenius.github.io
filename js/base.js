// ============ Helpers ============
const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem("ls2-" + k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("ls2-" + k, JSON.stringify(v)); } catch {} },
};
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
function rng(seed) { return () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296; }

// ============ Pictures ============
// Some questions show a picture. Each is drawn 120 pixels wide, flags 90 tall and everything else 120.
const PICS = {}, picFile = name => `images/pics/${name}.png`;
function loadPic(name) { // fetch a picture before it is needed, and try again if the connection drops
  if (!name) return { ok: true }; if (PICS[name]) return PICS[name];
  const p = PICS[name] = { ok: false, src: picFile(name) }, img = new Image(); let tries = 0;
  img.onload = () => { p.ok = true; p.src = img.src; document.querySelectorAll(".pic").forEach(el => { if (el.dataset.pic === name && el.src !== img.src) el.src = img.src; }); };
  img.onerror = () => { if (++tries < 5) setTimeout(() => img.src = `${picFile(name)}?again=${tries}`, 400 * tries); else delete PICS[name]; };
  img.src = p.src; return p;
}
function picture(name, cls = "") { // its size is known from the start, so nothing moves when it arrives
  if (!name) return ""; const flag = name.startsWith("flag-");
  return `<img class="pic ${flag ? "flag" : ""} ${cls}" data-pic="${esc(name)}" src="${esc(loadPic(name).src)}" width="120" height="${flag ? 90 : 120}" decoding="sync" alt="The picture for this question" draggable="false">`;
}
function sizePics() { // every picture pixel covers a whole number of screen pixels, so the edges stay even. Phones go by the screen, not the window, so the keyboard never resizes anything
  const r = devicePixelRatio || 1, phone = innerWidth <= 600, short = phone && screen.height < 700, want = phone ? short ? 1 : 1.34 : Math.min(1.7, Math.max(1, innerHeight * .002)), whole = x => Math.max(1, Math.round(x * r) / r), root = document.documentElement;
  root.style.setProperty("--p", whole(want)); root.style.setProperty("--pf", whole(want * (short ? 1 : 1.25))); root.classList.toggle("short", short);
}
