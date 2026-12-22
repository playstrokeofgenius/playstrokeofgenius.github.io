// The lettering. "font" in config.js picks one of these.
const FONTS = [
  ["vt323", "VT323", "Old computer terminal. The current one.", 125],
  ["press-start-2p", "Press Start 2P", "Classic arcade. Wide, so long questions wrap (backup pick)", 66],
  ["silkscreen", "Silkscreen", "Tiny pixel capitals, very retro (backup pick)", 82],
  ["handjet", "Handjet", "Neat dot-matrix pixels, easy to read (backup pick)", 125],
];
const face = (family, [key, , , size]) => `@font-face { font-family: "${family}"; src: url(fonts/${key}.woff2) format("woff2"); font-weight: 400 700; size-adjust: ${size}%; font-display: swap; }`;
const fontSheet = document.head.appendChild(document.createElement("style"));
function applyFont(key) { const f = FONTS.find(f => f[0] === key) || FONTS[0]; fontSheet.textContent = face("Shot", f); return f[0]; }
applyFont(LIVE.font);
