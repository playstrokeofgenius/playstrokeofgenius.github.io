// ============ Christmas look ============
// Lights around the title, a Santa hat on the host, snow on the frames and snow falling, on every page of the game. Nothing else depends on this file: take its line out of index.html and the game looks the way it did before.
// The pictures are images/logos/lights-*.png (two of each, taking turns to shine) and images/men/hat.png.
document.head.insertAdjacentHTML("beforeend", `<style>
  #logo { position: relative; } #logo .glow { position: absolute; max-width: none; image-rendering: pixelated; pointer-events: none; } #logo .glow.f { left: -5%; top: -11.245%; width: 110%; height: 122.892%; } #logo .glow.l { left: -4.1667%; top: -37.333%; width: 108.333%; height: 176%; }
  #logo .glow.b { animation: twinkle 1.8s steps(1) infinite; } @keyframes twinkle { 0% { opacity: 0; } 50% { opacity: 1; } } #logo .glow.a { animation: twinkle 1.8s steps(1) infinite reverse; } @media (prefers-reduced-motion: reduce) { #logo .glow { animation: none !important; } #logo .glow.b { opacity: 0; } }
  #logo .glow.l, .playing #logo .glow.f { display: none; } .playing #logo .glow.l { display: block; } header { padding: 12px 0 20px; } .title header { padding-bottom: 10px; } .playing header { padding-bottom: 10px; } .playing :is(#game, #mp, #free) { margin-top: 17px; } .title #logo .full { max-width: min(calc(100vw - 46px), 540px); } #logo .full { max-width: min(80vw, 440px); } .playing #logo .line { width: min(calc(100vw - 84px), 390px); } .oneline { margin-bottom: 49px; } .ended .hostbox { margin-top: 48px; } @media (min-width: 560px) { .ended .hostbox { margin-top: 72px; } } @media (min-width: 560px) { .oneline { margin-bottom: 60px; } }
  .hat { position: absolute; aspect-ratio: 88 / 47; background: url(images/men/hat.png) 0 0 / 400% 100% no-repeat; image-rendering: pixelated; pointer-events: none; z-index: 3; } .lead .hat { left: 8px; bottom: 81.944%; height: 77.028%; } .call .hat { left: 0; top: -34.722%; width: 122.222%; } .hostbox .hat { left: 3.906%; top: -32.468%; width: 34.375%; }
  .snowy { position: relative; } canvas.snow { position: absolute !important; pointer-events: none; image-rendering: pixelated; z-index: 2; max-width: none; margin: 0 !important; }
</style>`);
$("logo").insertAdjacentHTML("beforeend", ["full", "line"].flatMap(n => ["a", "b"].map(k => `<img class="glow ${n[0]} ${k}" src="images/logos/lights-${n}-${k}.png" alt="">`)).join(""));

// ---- the hat follows his head, on the big button and on the results page. images/men/hat.png has four poses: 0 at rest, 1 jumping as he starts to scream, 2 and 3 the end whipping about while he screams
const HAT_POSE = [0, 0, 1, 1, 2, 2, 3], hatTag = '<i class="hat" aria-hidden="true"></i>', hatPose = (el, k, move) => { el.style.backgroundPositionX = `${k * 100 / 3}%`; el.style.transform = move; };
document.querySelector(".hostbox").insertAdjacentHTML("beforeend", hatTag);
(function hatStep() {
  const m = document.querySelector(".lead .hat"), h = document.querySelector(".hostbox .hat"), f = drawMan.f;
  if (m) hatPose(m, HAT_POSE[f] || 0, `translateX(${f === 4 ? 1.136 : f === 6 ? -1.136 : 0}%)`); // f is which picture of him is showing
  if (host.at && h.offsetParent) { const [x, y, mouth] = host.at; hatPose(h, mouth === 8 ? 2 + Math.floor(performance.now() / 217) % 2 : y < 82 ? 1 : 0, `translate(${(x - 10) / .88}%, ${(y - 83) / .47}%)`); }
  const call = document.querySelector("#caller .hat"); if (call) hatPose(call, HAT_POSE[caller.f], "");
  requestAnimationFrame(hatStep);
})();

// ---- snow lies all along the top of each frame, with a thinner layer on its bottom rail. [frames, how far the frame reaches past the box, deepest snow, snow on the bottom rail]
const SNOW_PX = 3, SNOW = [
  [".lead", 7, 5, 2], [".slim, #hEndless, #hCase, #hBoard, #hung", 7, 4, 2], ["#rewards > span", 3, 3, 1],
  ["#game, #mp, #free, #end .tile, #case .tile, #board .tile, #board.tile", 3, 6, 2], ["#end .won > *, #end .graph, .award, #end .btn", 3, 3, 1], [".rankbox summary", 6, 3, 0], [".hostbox", 3, 6, 0],
];
function snowDraw(c, el, out, tall, low, seed) {
  const st = getComputedStyle(el), bt = parseFloat(st.borderTopWidth), bl = parseFloat(st.borderLeftWidth), bb = parseFloat(st.borderBottomWidth), n = Math.floor((el.offsetWidth + out * 2) / SNOW_PX), up = tall + 2; if (n < 12) return;
  const inset = el.classList.contains("hostbox") ? el.offsetHeight * .205 : 0, floor = Math.round((el.offsetHeight - bb + out - inset) / SNOW_PX) + up, h = low ? floor + 2 : up + 7; c.width = n; c.height = h; c.style.cssText = `left:${-bl - out}px;top:${-bt - out - up * SNOW_PX + inset}px;width:${n * SNOW_PX}px;height:${h * SNOW_PX}px`;
  const x = c.getContext("2d"), r = (() => { let s = parseInt(qid(seed), 36) % 233280; return () => (s = (s * 9301 + 49297) % 233280) / 233280; })(); for (let i = 0; i < 4; i++) r();
  const put = (i, y, col) => { x.fillStyle = col; x.fillRect(i, y, 1, 1); }, waves = () => { const w = [[.05, .5], [.13, .3], [.31, .2]].map(([f, a]) => [f * (.8 + r() * .4), a, r() * 7]); return i => w.reduce((v, [f, a, p]) => v + Math.sin(i * f + p) * a, 0) * .5 + .5; };
  const hat = el.querySelector(":scope > .hat"), gap = hat ? [.2, .68].map(k => (hat.offsetLeft + hat.offsetWidth * k + bl + out) / SNOW_PX) : [0, 0]; // his hat covers the rail here
  const deep = waves(), under = waves(); let icicle = 0;
  for (let i = 0; i < n; i++) {
    if (i > gap[0] && i < gap[1]) continue; const edge = Math.min(i, n - 1 - i), top = Math.max(1, Math.round((tall * (.5 + deep(i) * .5)) * Math.min(1, .35 + edge * .2)));
    if (icicle) icicle--; else if (edge > 2 && r() < .07) icicle = 2; const hang = edge < 1 ? 2 : 1 + Math.round(under(i) * 1.6) + (icicle === 2 ? 1 : icicle === 1 ? 3 : 0);
    for (let y = -top; y < hang; y++) put(i, up + y, y === hang - 1 ? "#8fb2e2" : y === -top ? "#ffffff" : y >= hang - 2 ? "#c4d9f6" : r() < .1 ? "#dbe8fb" : "#f6faff");
  }
  if (!low) return; const bank = waves(), a = Math.ceil((out + bl) / SNOW_PX), z = n - a; // on the bottom rail, deeper in the corners
  for (let i = a; i < z; i++) { const edge = Math.min(i - a, z - 1 - i), t = Math.max(1, Math.round(bank(i) * low + Math.max(0, 2.4 - edge * .5))); for (let y = 1; y <= t; y++) put(i, floor - y, y === t ? "#ffffff" : "#d3e4fb"); }
}
const snowWatch = new ResizeObserver(all => all.forEach(({ target: el }) => { const c = [...el.children].find(x => x.matches("canvas.snow")); if (c && el.offsetWidth) snowDraw(c, el, ...c.how); }));
function snowfall() {
  const lead = document.querySelector(".lead"); if (lead && !lead.querySelector(".hat")) lead.insertAdjacentHTML("beforeend", hatTag);
  const call = $("caller"); if (call && !call.firstChild) call.innerHTML = hatTag;
  SNOW.forEach(([sel, out, tall, low], g) => document.querySelectorAll(sel).forEach((el, i) => {
    if (!el.offsetWidth || [...el.children].some(x => x.matches("canvas.snow"))) return; if (getComputedStyle(el).position === "static") el.classList.add("snowy");
    const c = document.createElement("canvas"); c.className = "snow"; c.setAttribute("aria-hidden", "true"); c.how = [out, tall, low, `${g}:${el.id || i}`]; el.append(c); snowDraw(c, el, ...c.how); snowWatch.unobserve(el); snowWatch.observe(el);
  }));
}
let snowDue = 0; new MutationObserver(() => { snowDue ||= setTimeout(() => { snowDue = 0; snowfall(); }, 60); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "open"] }); snowfall();

// ---- falling snow, in the same chunky pixels as the snow on the frames. Most of it falls behind the frames. A few flakes pass in front, except during a question, so nothing gets in the way of the words
document.head.insertAdjacentHTML("beforeend", `<style>.flakes { position: fixed; left: 0; top: 0; pointer-events: none; image-rendering: pixelated; } .flakes.far { z-index: -1; } .flakes.near { z-index: 20; } .playing .flakes.near, :is(.review, .setday) .flakes { display: none; }</style>`);
const FLAKE = [[[0, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]]; // small, medium, and a little star
const flurries = ["far", "near"].map(kind => {
  document.querySelector(".app").insertAdjacentHTML("beforebegin", `<canvas class="flakes ${kind}" aria-hidden="true"></canvas>`); const c = document.querySelector(".flakes." + kind), near = kind === "near", list = [];
  // each flake starts in the emptiest of ten spots, so they fall spread out and don't bunch up
  const roomy = top => { let best, gap = -1; for (let k = 0; k < 10; k++) { const x = Math.random() * c.width, y = top ? -4 : Math.random() * c.height; let near = 1e9; for (const f of list) if (f) { const dx = Math.abs(f.x - x), d = Math.min(dx, c.width - dx) ** 2 + (f.y - y) ** 2; if (d < near) near = d; } if (near > gap) { gap = near; best = { x, y }; } } return best; };
  const make = top => { const size = Math.random() < .58 ? 0 : Math.random() < .7 ? 1 : 2; return { ...roomy(top), size, v: 9 + size * 3 + Math.random() * 3, sway: 1 + Math.random() * 3, beat: .4 + Math.random() * .7, at: Math.random() * 7 }; };
  const fit = () => { c.width = Math.ceil(innerWidth / SNOW_PX); c.height = Math.ceil(innerHeight / SNOW_PX); c.style.width = c.width * SNOW_PX + "px"; c.style.height = c.height * SNOW_PX + "px"; const want = Math.min(near ? 26 : 230, Math.round(c.width * c.height / (near ? 2600 : 290))); while (list.length < want) list.push(make()); list.length = want; };
  fit(); addEventListener("resize", fit);
  return (t, dt) => {
    if (getComputedStyle(c).display === "none") return; const x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height);
    list.forEach((f, i) => { f.y += f.v * dt; if (f.y > c.height + 3) { list[i] = null; f = list[i] = make(true); }; const X = Math.round(f.x + Math.sin(t * f.beat + f.at) * f.sway), Y = Math.round(f.y); x.fillStyle = f.size ? "#ffffff" : near ? "#eaf3ff" : "#c9dcf8"; for (const [a, b] of FLAKE[f.size]) x.fillRect((X + a + c.width) % c.width, Y + b, 1, 1); });
  };
});
let flakeLast = 0; (function flakeStep(ms = 0) { const dt = (ms - flakeLast) / 1000; if (dt >= .05) { flakeLast = ms; flurries.forEach(f => f(ms / 1000, Math.min(dt, .1))); } requestAnimationFrame(flakeStep); })(); // 20 steps a second is plenty for pixels
if (matchMedia("(prefers-reduced-motion: reduce)").matches) document.querySelectorAll(".flakes").forEach(c => c.remove());
