// The 30 paintings. One hangs on the home page each day. Tap it to expand, tap again to turn it to pixels.
// All are public domain. Files are paintings/<key>.jpg (the real one) and paintings/<key>-px.png (the pixel one).
const PAINTINGS = [
  ["starry", "The Starry Night", "Vincent van Gogh", "1889", "Museum of Modern Art, New York", 0.25], ["mona", "Mona Lisa", "Leonardo da Vinci", "about 1503", "The Louvre, Paris", 0.24], ["wave", "The Great Wave off Kanagawa", "Katsushika Hokusai", "about 1831", "Woodblock print, many museums", 0.42],
  ["pearl", "Girl with a Pearl Earring", "Johannes Vermeer", "about 1665", "Mauritshuis, The Hague", 0.4], ["cafe", "Café Terrace at Night", "Vincent van Gogh", "1888", "Kröller-Müller Museum, Otterlo", 0.55], ["kiss", "The Kiss", "Gustav Klimt", "1908", "Belvedere, Vienna", 0.14],
  ["delaware", "Washington Crossing the Delaware", "Emanuel Leutze", "1851", "The Met, New York", 0.42], ["sunflowers", "Sunflowers", "Vincent van Gogh", "1888", "National Gallery, London", 0.35], ["wanderer", "Wanderer above the Sea of Fog", "Caspar David Friedrich", "about 1818", "Hamburger Kunsthalle", 0.4],
  ["jatte", "A Sunday on La Grande Jatte", "Georges Seurat", "1884 to 1886", "Art Institute of Chicago", 0.45], ["scream", "The Scream", "Edvard Munch", "1893", "National Museum, Oslo", 0.64], ["redfuji", "Fine Wind, Clear Morning", "Katsushika Hokusai", "about 1831", "Woodblock print, many museums", 0.45],
  ["supper", "The Last Supper", "Leonardo da Vinci", "1490s", "Santa Maria delle Grazie, Milan", 0.58], ["vincent", "Self-Portrait", "Vincent van Gogh", "1887", "Art Institute of Chicago", 0.38], ["hunters", "The Hunters in the Snow", "Pieter Bruegel the Elder", "1565", "Kunsthistorisches Museum, Vienna", 0.6],
  ["lilies", "Water Lilies", "Claude Monet", "1919", "One of about 250 he painted", 0.5], ["napoleon", "Napoleon Crossing the Alps", "Jacques-Louis David", "1801", "Château de Malmaison, France", 0.25], ["gypsy", "The Sleeping Gypsy", "Henri Rousseau", "1897", "Museum of Modern Art, New York", 0.5],
  ["nightwatch", "The Night Watch", "Rembrandt", "1642", "Rijksmuseum, Amsterdam", 0.55], ["almond", "Almond Blossom", "Vincent van Gogh", "1890", "Van Gogh Museum, Amsterdam", 0.5], ["whistler", "Whistler's Mother", "James McNeill Whistler", "1871", "Musée d'Orsay, Paris", 0.28],
  ["sunrise", "Impression, Sunrise", "Claude Monet", "1872", "Musée Marmottan Monet, Paris", 0.33], ["adele", "Portrait of Adele Bloch-Bauer I", "Gustav Klimt", "1907", "Neue Galerie, New York", 0.17], ["paris", "Paris Street; Rainy Day", "Gustave Caillebotte", "1877", "Art Institute of Chicago", 0.55],
  ["meninas", "Las Meninas", "Diego Velázquez", "1656", "Museo del Prado, Madrid", 0.66], ["temeraire", "The Fighting Temeraire", "J. M. W. Turner", "1839", "National Gallery, London", 0.62], ["milkmaid", "The Milkmaid", "Johannes Vermeer", "about 1658", "Rijksmuseum, Amsterdam", 0.3],
  ["boating", "Luncheon of the Boating Party", "Pierre-Auguste Renoir", "1881", "The Phillips Collection, Washington, D.C.", 0.42], ["kandinsky", "Composition VII", "Wassily Kandinsky", "1913", "Tretyakov Gallery, Moscow", 0.5], ["gleaners", "The Gleaners", "Jean-François Millet", "1857", "Musée d'Orsay, Paris", 0.5],
];
const N_P = PAINTINGS.length, ofDay = () => ((today() - 33) % N_P + N_P) % N_P;
const picCache = {};
function pic(src) { return picCache[src] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete picCache[src]; no(); }; i.src = src; }); }
function hangPainting() {
  const [k, title, artist, , , focus] = PAINTINGS[ofDay()], b = $("hung"), im = b.querySelector("img"); if (b.dataset.k === k) return; b.dataset.k = k;
  // slide the crop so the best part of the painting (focus: 0 top, 1 bottom) shows in the banner
  const aim = () => { const w = im.clientWidth, h = im.clientHeight, H = im.naturalHeight * w / im.naturalWidth; if (w && H > h) im.style.objectPosition = `50% ${Math.max(0, Math.min(100, (focus * H - h / 2) / (H - h) * 100))}%`; };
  im.onload = aim; im.src = `paintings/${k}.jpg`; im.alt = ""; b.setAttribute("aria-label", `Painting of the day: ${title} by ${artist}. Tap to expand`); $("hungName").textContent = title; addEventListener("resize", aim);
}

// ---- the pop-up. First tap opens the real painting. The next tap turns it to pixels, in a wave that starts where you tapped.
let popAt = 0, popPixel = false, popRun = 0, art = null;
const popWords = () => { const [, title] = PAINTINGS[popAt]; $("popSwap").textContent = popPixel ? "Bring back the paint" : "Pixelate it"; $("popHint").textContent = popPixel ? "Tap the painting to bring it back" : "Tap the painting to pixelate it"; $("popArt").setAttribute("aria-label", `${title}, ${popPixel ? "pixel version" : "the real painting"}`); };
async function showPainting(n) {
  popAt = (n + N_P) % N_P; popPixel = false; const [k, title, artist, year, place] = PAINTINGS[popAt], run = ++popRun, c = $("popArt"), x = c.getContext("2d");
  $("popText").innerHTML = `<h2>${esc(title)}</h2><p>${esc(artist)}, ${year}<br>${esc(place)}</p>`; $("popCount").textContent = `${popAt + 1} of ${N_P}`; popWords(); art = null;
  let real, px; try { [real, px] = await Promise.all([pic(`paintings/${k}.jpg`), pic(`paintings/${k}-px.png`)]); } catch { if (run === popRun) $("popHint").textContent = "This one did not load. Try another."; return; }
  if (run !== popRun) return; const w = px.naturalWidth, h = px.naturalHeight, s = Math.max(3, Math.round(640 / Math.max(w, h))); c.width = w * s; c.height = h * s; x.drawImage(real, 0, 0, c.width, c.height);
  const small = document.createElement("canvas"); small.width = w; small.height = h; const sx = small.getContext("2d", { willReadFrequently: true }); sx.drawImage(px, 0, 0); art = { real, px, w, h, s, small, sx, base: sx.getImageData(0, 0, w, h) };
  for (const d of [1, -1]) pic(`paintings/${PAINTINGS[(popAt + d + N_P) % N_P][0]}.jpg`).catch(() => {});
}
// every 4 by 4 patch of pixels takes its turn: it swells into one flat block of color, splits into four, then settles
function pixelate(fx = .5, fy = .5) {
  if (!art) return; const { real, px, w, h, s, base } = art, c = $("popArt"), x = c.getContext("2d"), run = ++popRun, to = popPixel = !popPixel; popWords(); sfx.close();
  const W = c.width, H = c.height, end = () => { if (to) { x.imageSmoothingEnabled = false; x.drawImage(px, 0, 0, W, H); shimmer(run); } else { x.imageSmoothingEnabled = true; x.drawImage(real, 0, 0, W, H); } }; if (calm) return end();
  const from = document.createElement("canvas"); from.width = W; from.height = H; from.getContext("2d").drawImage(c, 0, 0); const next = document.createElement("canvas"); next.width = W; next.height = H; const nx = next.getContext("2d"); nx.imageSmoothingEnabled = !to; nx.drawImage(to ? px : real, 0, 0, W, H);
  const P = 4, b = P * s, far = Math.hypot(Math.max(fx, 1 - fx) * w, Math.max(fy, 1 - fy) * h), list = [], col = (i, j) => { const o = (Math.min(h - 1, j) * w + Math.min(w - 1, i)) * 4, d = base.data; return `rgb(${d[o]},${d[o + 1]},${d[o + 2]})`; };
  for (let j = 0; j < h; j += P) for (let i = 0; i < w; i += P) list.push({ i, j, at: Math.hypot(i + 2 - fx * w, j + 2 - fy * h) / far * 1000 + Math.random() * 170 });
  const t0 = performance.now(), D = 430;
  (function frame(now) {
    if (run !== popRun) return; const t = now - t0; x.imageSmoothingEnabled = false; x.drawImage(from, 0, 0); let busy = false; const hot = [];
    for (const q of list) { const p = (t - q.at) / D; if (p <= 0) { busy = true; continue; } const X = q.i * s, Y = q.j * s; if (p >= 1) { x.drawImage(next, X, Y, b, b, X, Y, b, b); continue; } busy = true; hot.push([q, p, X, Y]); }
    for (const [q, p, X, Y] of hot) {
      if (p < .5) { const g = Math.sin(p / .5 * Math.PI) * s * 1.6; x.fillStyle = "#0b0b1c66"; x.fillRect(X - g / 2 + 3, Y - g / 2 + 4, b + g, b + g); x.fillStyle = col(q.i + 2, q.j + 2); x.fillRect(X - g / 2, Y - g / 2, b + g, b + g); x.fillStyle = "#ffffff55"; x.fillRect(X - g / 2, Y - g / 2, b + g, s); }
      else for (const [a, d] of [[0, 0], [2, 0], [0, 2], [2, 2]]) { x.fillStyle = col(q.i + a + 1, q.j + d + 1); x.fillRect(X + a * s, Y + d * s, b / 2, b / 2); }
    }
    if (busy) requestAnimationFrame(frame); else end();
  })(t0);
}
// once it is pixels, the paint keeps glinting: a few bright pixels twinkle and a soft light rolls across now and then
function shimmer(run) {
  const { w, h, s, base, small, sx } = art, x = $("popArt").getContext("2d"), out = sx.createImageData(w, h), seed = Float32Array.from({ length: w * h }, () => Math.random()); const t0 = performance.now(); let last = 0;
  (function frame(now) {
    if (run !== popRun || !$("popup").open) return; requestAnimationFrame(frame); if (now - last < 90) return; last = now; const t = (now - t0) / 1000, sweep = (t % 5) / 1.6 * (w + h) - 10, d = base.data, o = out.data;
    for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) { const q = i * 4, lum = d[q] + d[q + 1] + d[q + 2]; let g = 0; if (seed[i] > .93 && lum > 230) g = Math.max(0, Math.sin(t * 2.2 + seed[i] * 700)) * 70; const e = Math.abs(k + j - sweep); if (e < 7) g += (1 - e / 7) * 46; g = Math.round(g / 14) * 14; o[q] = Math.min(255, d[q] + g); o[q + 1] = Math.min(255, d[q + 1] + g); o[q + 2] = Math.min(255, d[q + 2] + g * .8); o[q + 3] = 255; }
    sx.putImageData(out, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(small, 0, 0, w * s, h * s);
  })(t0);
}
$("hung").onclick = () => { $("popup").showModal(); showPainting(ofDay()); $("popSwap").focus({ preventScroll: true }); };
$("popNext").onclick = () => showPainting(popAt + 1); $("popPrev").onclick = () => showPainting(popAt - 1); $("popSwap").onclick = () => pixelate();
$("popArt").onclick = e => { const r = $("popArt").getBoundingClientRect(); pixelate((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
$("popClose").onclick = () => $("popup").close(); $("popup").onclick = e => { if (e.target === $("popup")) $("popup").close(); };
$("popup").addEventListener("close", () => { popRun++; }); $("popup").addEventListener("keydown", e => { if (e.key === "ArrowRight") showPainting(popAt + 1); else if (e.key === "ArrowLeft") showPainting(popAt - 1); });
hangPainting();
