/** Synthesised sound effects (Web Audio), so there are no audio files to load. */
let context = null;

/** Must first be called from a user gesture to satisfy autoplay rules. */
export function unlockAudio() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context ??= new AudioContextClass();
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  } catch {
    return null;
  }
}

/** Builds each event from the game's own motif (semitone offsets). */
function patternFor(name, motif) {
  const top = motif.at(-1);
  const patterns = {
    click: { notes: [motif[0]], step: 0.05, length: 0.06, level: 0.5 },
    start: { notes: motif, step: 0.08, length: 0.12, level: 0.8 },
    correct: { notes: [top, top + 5], step: 0.07, length: 0.12, level: 0.8 },
    wrong: { notes: [motif[1] - 9, motif[0] - 11], step: 0.11, length: 0.16, level: 0.8 },
    complete: { notes: [...motif, motif[1]], step: 0.1, length: 0.16, level: 0.8 },
    win: { notes: [...motif, ...motif.map((n) => n + 12)], step: 0.09, length: 0.22, level: 1 },
    lose: { notes: [...motif].reverse().map((n) => n - 12), step: 0.16, length: 0.26, level: 1 },
  };
  return patterns[name];
}

export function playTone(frequency, { wave = 'sine', delay = 0, length = 0.15, level = 1, volume = 0.6 } = {}) {
  const ctx = unlockAudio();
  if (!ctx || volume <= 0) return;
  try {
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.22 * level * volume), start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + length + 0.02);
  } catch {
    // Audio is decorative: a playback failure must never break a game.
  }
}

/** `voice` = { root: Hz, wave, motif, tempo } gives each game its own sound. */
export function playEffect(name, voice, volume) {
  const pattern = patternFor(name, voice.motif);
  if (!pattern) return;
  pattern.notes.forEach((semitone, i) => {
    playTone(voice.root * 2 ** (semitone / 12), {
      wave: voice.wave,
      delay: i * pattern.step * voice.tempo,
      length: pattern.length,
      level: pattern.level,
      volume,
    });
  });
}
