// Every sound cue in the game, made on the spot from simple tones, so there are no audio files.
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
  tick: countBeep, // n: seconds left, 5 down to 1
  wrong: () => { tone(160, .25, "sawtooth", .09); tone(110, .35, "sawtooth", .09, .12); },
  time: thud,
  right: p => { tone(523 * p); tone(784 * p, .16, "square", .06, .08); }, // p climbs a little with each right answer in a row
  move: () => { tone(196, 1.3, "sine", .12, 0, 392); tone(294, 1.3, "sine", .05, .08, 588); }, // while one question slides out and the next slides in, about 1.6 seconds
};
