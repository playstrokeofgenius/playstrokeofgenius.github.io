// Sound cues for right and wrong answers. The live ones are "right" and "wrong" in config.js. Open the preview with #sounds to hear them all.
// Every sound is made on the spot from simple tones, so there are no audio files. p climbs a little with each right answer in a row.
function hiss(from, to, dur, vol, when = 0) { // a puff of filtered noise that slides from one pitch to another
  try {
    const a = audio(), t = a.currentTime + when, n = Math.ceil(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .15); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(a.destination); s.start(t);
  } catch {}
}
const SOUNDS = {
  right: [
    ["classic", "Two beeps", "The one you have now", p => { tone(523 * p); tone(784 * p, .16, "square", .06, .08); }],
    ["coin", "Coin", "A quick arcade coin", p => { tone(988 * p, .07, "square", .06); tone(1319 * p, .38, "square", .06, .07); }],
    ["bell", "Gallery bell", "One soft, clear ring", p => { tone(880 * p, .9, "sine", .16); tone(1760 * p, .6, "sine", .06); tone(2637 * p, .35, "sine", .03); }],
    ["harp", "Harp", "Three gentle notes going up", p => [523, 659, 784].forEach((f, i) => tone(f * p, .5, "triangle", .15, i * .07))],
    ["sparkle", "Sparkle", "A fast twinkle, like a star", p => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f * p, .16, "triangle", .11, i * .045))],
    ["brush", "Brush and ding", "A swish of paint, then a ding", p => { hiss(700, 5000, .18, .22); tone(1175 * p, .5, "sine", .15, .13); }],
  ],
  wrong: [
    ["classic", "Buzzer", "The one you have now", () => { tone(160, .25, "sawtooth", .09); tone(110, .35, "sawtooth", .09, .12); }],
    ["thud", "Thud", "A low, heavy drop", () => { tone(170, .32, "sine", .4, 0, 45); hiss(400, 90, .12, .25); }],
    ["bonk", "Soft bonk", "Two quiet notes stepping down", () => { tone(330, .14, "triangle", .16); tone(233, .3, "triangle", .16, .12); }],
    ["trombone", "Sad trombone", "Wah, wah, waaah", () => { tone(233, .2, "sawtooth", .07, 0, 220); tone(208, .2, "sawtooth", .07, .2, 196); tone(185, .6, "sawtooth", .08, .4, 139); }],
    ["splat", "Paint splat", "Wet paint hitting the floor", () => { hiss(2600, 160, .28, .34); tone(120, .2, "sine", .3, .03, 50); }],
    ["scream", "Tiny scream", "A small, wobbly aaah", () => { for (let i = 0; i < 7; i++) tone((780 - i * 55) * (i % 2 ? 1.07 : 1), .09, "sawtooth", .05, i * .065, (780 - (i + 1) * 55) * (i % 2 ? 1 : 1.07)); }],
  ],
};
const soundNow = kind => { const has = k => SOUNDS[kind].find(s => s[0] === k); return has(store.get(kind + "-sound", null)) || has(LIVE[kind]) || SOUNDS[kind][0]; };
