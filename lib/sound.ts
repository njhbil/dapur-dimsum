// Musik dan efek suara dibuat langsung dengan Web Audio, tanpa file.
let ctx: AudioContext | undefined;
let musicGain: GainNode;
let step = 0;
let nextAt = 0;
let on = true;
let ducked = false;

const BEAT = 0.23;
// Melodi pentatonik, 0 = diam.
const MELODY = [
  72, 0, 76, 79, 81, 0, 79, 0, 76, 0, 72, 74, 76, 0, 0, 0,
  74, 0, 76, 79, 84, 0, 81, 0, 79, 76, 74, 0, 72, 0, 0, 0,
  81, 0, 84, 81, 79, 0, 76, 0, 79, 0, 81, 79, 76, 0, 74, 0,
  72, 74, 76, 0, 79, 0, 76, 0, 74, 0, 72, 0, 72, 0, 0, 0,
];
const BASS = [48, 45, 41, 43, 48, 45, 43, 48];
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function tone(midi: number, at: number, length: number, volume: number, type: OscillatorType, out: AudioNode) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = hz(midi);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

function schedule() {
  if (!ctx) return;
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
  while (nextAt < ctx.currentTime + 0.3) {
    const i = step % MELODY.length;
    if (MELODY[i]) tone(MELODY[i], nextAt, 0.4, 0.09, "triangle", musicGain);
    if (i % 4 === 0) tone(BASS[Math.floor(i / 8)] + (i % 8 ? 7 : 0), nextAt, 0.5, 0.11, "sine", musicGain);
    if (i % 2 === 1) tone(108, nextAt, 0.04, 0.008, "square", musicGain);
    step++;
    nextAt += BEAT;
  }
}

// Musik diam saat mikrofon atau suara contoh aktif.
function apply() {
  if (ctx) musicGain.gain.setTargetAtTime(on && !ducked ? 0.8 : 0, ctx.currentTime, 0.05);
}

function play(notes: number[], gap: number, type: OscillatorType = "triangle") {
  if (!ctx) return;
  notes.forEach((n, i) => tone(n, ctx!.currentTime + i * gap, 0.35, 0.18, type, ctx!.destination));
}

/** Nada meluncur dan bergoyang, untuk bunyi kartun. */
function slide(from: number, to: number, length: number, wobble = 0) {
  if (!ctx) return;
  const at = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  if (wobble) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 18;
    depth.gain.value = wobble;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(at);
    lfo.stop(at + length);
  }
  gain.gain.setValueAtTime(0.2, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length);
}

export const Sound = {
  /** Harus dipanggil dari klik pengguna. */
  start() {
    if (!ctx) {
      ctx = new AudioContext();
      musicGain = ctx.createGain();
      musicGain.connect(ctx.destination);
      apply();
      nextAt = ctx.currentTime + 0.1;
      setInterval(schedule, 80);
    }
    void ctx.resume();
  },
  toggle() {
    on = !on;
    apply();
    return on;
  },
  duck(value: boolean) {
    ducked = value;
    apply();
  },
  correct: () => play([72, 76, 79, 84], 0.09),
  wrong: () => slide(420, 140, 0.45, 40),
  boing: () => slide(180, 620, 0.35, 60),
  fanfare: () => play([72, 72, 79, 76, 79, 84, 88], 0.13),
  squish: () => slide(700, 220, 0.25, 90),
};
