export const BPM = 72;
export const BEATS_PER_BAR = 4;
export const SWING = 0.12;

const QUALITIES = {
  m9: [0, 3, 7, 10, 14],
  m7: [0, 3, 7, 10],
  maj9: [0, 4, 7, 11, 14],
  13: [0, 4, 10, 14, 21],
};

export const PROGRESSIONS = [
  [{ root: 45, quality: 'm9' }, { root: 41, quality: 'maj9' }, { root: 48, quality: 'maj9' }, { root: 43, quality: '13' }],
  [{ root: 50, quality: 'm9' }, { root: 46, quality: 'maj9' }, { root: 41, quality: 'maj9' }, { root: 48, quality: '13' }],
  [{ root: 52, quality: 'm7' }, { root: 45, quality: 'm9' }, { root: 50, quality: 'm9' }, { root: 43, quality: '13' }],
  [{ root: 48, quality: 'maj9' }, { root: 52, quality: 'm7' }, { root: 45, quality: 'm9' }, { root: 50, quality: 'm9' }],
];

export const midiToFreq = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function chordNotes(chord) {
  return QUALITIES[chord.quality]
    .map((offset) => {
      let note = chord.root + 12 + offset;
      while (note > 76) note -= 12;
      return note;
    })
    .sort((a, b) => a - b);
}

export function nextProgression(previous, rand) {
  let index = Math.floor(rand() * PROGRESSIONS.length);
  if (index === previous) index = (index + 1) % PROGRESSIONS.length;
  return index;
}

export function barEvents(chord, rand) {
  const notes = chordNotes(chord);
  const events = [];
  const add = (kind, beat, vel, extra = {}) => events.push({ kind, beat, vel, ...extra });

  add('bass', 0, 0.9, { midi: chord.root - 12, len: 1.6 });
  add('bass', 2.5, 0.65, { midi: rand() < 0.35 ? chord.root - 5 : chord.root - 12, len: 1 });
  add('kick', 0, 1);
  add('kick', 2.5, 0.8);
  if (rand() < 0.3) add('kick', 1.75, 0.5);
  add('snare', 1, 0.6);
  add('snare', 3, 0.65);

  for (let i = 0; i < 8; i++) {
    if (rand() < 0.12) continue;
    add('hat', i / 2 + (i % 2 ? SWING : 0), 0.3 + rand() * 0.35);
  }

  notes.forEach((midi, i) => add('key', i * 0.05, 0.8 - i * 0.04, { midi, len: 3.4 }));
  if (rand() < 0.6) notes.slice(-3).forEach((midi, i) => add('key', 2.5 + SWING + i * 0.04, 0.5, { midi, len: 1.4 }));
  for (const beat of [1.5, 2, 3, 3.5]) {
    if (rand() >= 0.35) continue;
    const note = notes[Math.floor(rand() * notes.length)] + 12;
    add('key', beat + (beat % 1 ? SWING : 0), 0.45, { midi: note > 84 ? note - 12 : note, len: 1.1 });
  }

  return events.sort((a, b) => a.beat - b.beat);
}
