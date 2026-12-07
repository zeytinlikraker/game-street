import test from 'node:test';
import assert from 'node:assert/strict';
import { PROGRESSIONS, BPM, SWING, midiToFreq, chordNotes, nextProgression, barEvents } from '../src/systems/music.js';
import { rng } from '../src/systems/random.js';

test('midi notes map to the right frequencies', () => {
  assert.equal(midiToFreq(69), 440);
  assert.ok(Math.abs(midiToFreq(60) - 261.6256) < 0.001);
});

test('chords stay in a warm range and every progression has four chords', () => {
  assert.ok(BPM >= 60 && BPM <= 90);
  PROGRESSIONS.forEach((progression) => {
    assert.equal(progression.length, 4);
    progression.forEach((chord) => {
      const notes = chordNotes(chord);
      assert.ok(notes.length >= 4);
      assert.ok(notes.every((n) => n >= 40 && n <= 76), JSON.stringify(chord));
      assert.deepEqual(notes, [...notes].sort((a, b) => a - b));
    });
  });
});

test('the next progression is never the one just played', () => {
  const rand = rng(3);
  let current = 0;
  for (let i = 0; i < 200; i++) {
    const next = nextProgression(current, rand);
    assert.notEqual(next, current);
    assert.ok(next >= 0 && next < PROGRESSIONS.length);
    current = next;
  }
});

test('a bar has bass, a downbeat kick, snares on 2 and 4, swung hats and stays inside the bar', () => {
  PROGRESSIONS.flat().forEach((chord, i) => {
    const events = barEvents(chord, rng(i));
    const of = (kind) => events.filter((e) => e.kind === kind);
    assert.ok(of('kick').some((e) => e.beat === 0));
    assert.deepEqual(of('snare').map((e) => e.beat), [1, 3]);
    assert.ok(of('bass').length >= 2 && of('key').length >= 4);
    events.forEach((e) => {
      assert.ok(e.beat >= 0 && e.beat < 4, `${e.kind} at ${e.beat}`);
      assert.ok(e.vel > 0 && e.vel <= 1);
      if (e.midi !== undefined) assert.ok(e.midi >= 28 && e.midi <= 90, `${e.kind} ${e.midi}`);
    });
    of('hat').forEach((h) => assert.ok(h.beat % 1 === 0 || Math.abs((h.beat % 1) - (0.5 + SWING)) < 1e-9));
    assert.deepEqual(events.map((e) => e.beat), [...events.map((e) => e.beat)].sort((a, b) => a - b));
  });
});

test('bars are deterministic for a seed and vary between seeds', () => {
  const chord = PROGRESSIONS[1][2];
  assert.equal(JSON.stringify(barEvents(chord, rng(5))), JSON.stringify(barEvents(chord, rng(5))));
  const variants = new Set(Array.from({ length: 12 }, (_, i) => JSON.stringify(barEvents(chord, rng(i)))));
  assert.ok(variants.size > 6);
});
