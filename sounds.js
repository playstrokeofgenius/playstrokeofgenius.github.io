// Every sound cue, in five groups. The live ones are named in config.js. Open the preview with #sounds to hear them all.
// Every sound is made on the spot from simple tones, so there are no audio files. p climbs a little with each right answer in a row.
function hiss(from, to, dur, vol, when = 0) { // a puff of filtered noise that slides from one pitch to another
  try {
    const a = audio(), t = a.currentTime + when, n = Math.ceil(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .15); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(a.destination); s.start(t);
  } catch {}
}
const thud = () => { tone(170, .32, "sine", .4, 0, 45); hiss(400, 90, .12, .25); };
// The countdown beep: twice a second at first, then four times a second for the last three, a little louder each second. hush() drops any beeps still to come when a question ends.
let beeps = [];
function hush() { beeps.forEach(clearTimeout); beeps = []; }
function countBeep(n) { hush(); const k = [4, 4, 4, 2, 2][n - 1], vol = [.12, .095, .075, .06, .05][n - 1], beep = () => tone(900, .04, "square", vol); beep(); for (let i = 1; i < k; i++) beeps.push(setTimeout(beep, i * 1000 / k)); }
const SOUNDS = {
  // n: seconds left, 5 down to 1
  tick: [
    ["classic", "Beep", "Quicker and louder as time runs down", countBeep],
    ["clock", "Tick tock", "An old wall clock", n => { hiss(n % 2 ? 2600 : 1900, n % 2 ? 1800 : 1300, .035, .5); tone(n % 2 ? 1250 : 940, .03, "triangle", .14); }],
    ["heart", "Heartbeat", "Two low thumps", () => { tone(95, .13, "sine", .5, 0, 48); tone(80, .15, "sine", .38, .17, 42); }],
    ["rising", "Rising alarm", "Climbs a step each second", n => { const f = 440 * Math.pow(2, (5 - n) * 2 / 12); tone(f, .09, "square", .05); if (n === 1) tone(f, .09, "square", .05, .14); }],
    ["wood", "Wood block", "A dry, soft knock", n => { tone(n === 1 ? 980 : 720, .055, "sine", .32, 0, n === 1 ? 760 : 560); hiss(1500, 900, .02, .2); }],
  ],
  wrong: [
    ["classic", "Buzzer", "Two harsh, low notes", () => { tone(160, .25, "sawtooth", .09); tone(110, .35, "sawtooth", .09, .12); }],
    ["thud", "Thud", "A low, heavy drop", thud],
    ["bonk", "Soft bonk", "Two quiet notes stepping down", () => { tone(330, .14, "triangle", .16); tone(233, .3, "triangle", .16, .12); }],
    ["splat", "Paint splat", "Wet paint hitting the floor", () => { hiss(2600, 160, .28, .34); tone(120, .2, "sine", .3, .03, 50); }],
    ["nope", "Nuh-uh", "Two short, flat blips", () => { tone(196, .09, "square", .07); tone(185, .16, "square", .07, .13); }],
  ],
  time: [
    ["winddown", "Wind down", "A machine losing power", () => { tone(520, .9, "sawtooth", .07, 0, 55); tone(260, .95, "triangle", .14, 0, 40); }],
    ["trombone", "Sad trombone", "Wah, wah, waaah", () => { tone(233, .2, "sawtooth", .07, 0, 220); tone(208, .2, "sawtooth", .07, .2, 196); tone(185, .6, "sawtooth", .08, .4, 139); }],
    ["scream", "Tiny scream", "A small, wobbly aaah", () => { for (let i = 0; i < 9; i++) tone((840 - i * 50) * (i % 2 ? 1.07 : 1), .09, "sawtooth", .05, i * .065, (840 - (i + 1) * 50) * (i % 2 ? 1 : 1.07)); }],
    ["gong", "Museum gong", "One deep ring that fades", () => { tone(98, 1.7, "sine", .34); tone(147, 1.3, "sine", .14); tone(233, .9, "triangle", .07); tone(311, .5, "triangle", .04); hiss(900, 200, .15, .18); }],
    ["melt", "Melting paint", "Drips sliding down", () => { [660, 520, 400, 290].forEach((f, i) => tone(f, .26, "sine", .2, i * .15, f * .55)); hiss(1200, 150, .8, .12); }],
    ["thud", "Thud", "A low, heavy drop", thud],
  ],
  // p: climbs a little with each right answer in a row
  right: [
    ["classic", "Two beeps", "A quick step up", p => { tone(523 * p); tone(784 * p, .16, "square", .06, .08); }],
    ["coin", "Coin", "A quick arcade coin", p => { tone(988 * p, .07, "square", .06); tone(1319 * p, .38, "square", .06, .07); }],
    ["bell", "Gallery bell", "One soft, clear ring", p => { tone(880 * p, .9, "sine", .16); tone(1760 * p, .6, "sine", .06); tone(2637 * p, .35, "sine", .03); }],
    ["harp", "Harp", "Three gentle notes going up", p => [523, 659, 784].forEach((f, i) => tone(f * p, .5, "triangle", .15, i * .07))],
    ["brush", "Brush and ding", "A swish of paint, then a ding", p => { hiss(700, 5000, .18, .22); tone(1175 * p, .5, "sine", .15, .13); }],
  ],
  // plays while one question slides out and the next slides in, about 1.6 seconds
  move: [
    ["off", "No sound", "Just the picture moving", () => {}],
    ["whoosh", "Whoosh", "Air rushing past", () => { hiss(300, 1800, .7, .16); hiss(1800, 260, .8, .13, .6); }],
    ["stroke", "Brush stroke", "Bristles pulled across canvas", () => { for (let i = 0; i < 6; i++) hiss(1500 + i * 260, 2300 + i * 260, .24, .09, i * .17); }],
    ["wind", "Night wind", "Low and slow, like the sky", () => { hiss(180, 520, 1, .3); hiss(520, 170, .9, .26, .7); }],
    ["glide", "Glide", "A soft note sliding up", () => { tone(196, 1.3, "sine", .12, 0, 392); tone(294, 1.3, "sine", .05, .08, 588); }],
    ["rail", "Gallery rail", "A frame clicking along its track", () => { for (let i = 0; i < 7; i++) { hiss(2200, 1200, .03, .22, .05 + i * .2 + i * i * .004); tone(150, .05, "sine", .14, .05 + i * .2 + i * i * .004); } }],
  ],
};
const soundNow = kind => { const has = k => SOUNDS[kind].find(s => s[0] === k); return has(store.get(kind + "-sound", null)) || has(LIVE[kind]) || SOUNDS[kind][0]; };
