import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYERS, UNIVERSAL_LOGIC, HP_QUESTIONS, verifyAnswer, buildSessionDeck } from '../src/data/questions.js';
import { ROUND1_GIFTS, INITIAL_BOX_IDS, CUSTOMS_TIER_NAMES, CUSTOMS_TRACKS } from '../src/data/gifts.js';
import { CHEST_CODE, CHEST_CLUES } from '../src/chest.js';

test('Every question accepts its own display answer and variants while rejecting wrong answers', () => {
  const all = [
    ...UNIVERSAL_LOGIC,
    ...Object.values(HP_QUESTIONS).flat(),
  ];
  assert.ok(all.length >= 36, `Expected at least 36 questions, got ${all.length}`);

  for (const q of all) {
    assert.ok(q.prompt.length > 10 && q.prompt.length <= 145, `Prompt length check failed for ${q.id}: ${q.prompt.length}`);
    assert.ok(verifyAnswer(q.displayAnswer, q), `Display answer failed for ${q.id}: ${q.displayAnswer}`);
    for (const acc of q.accepted) {
      assert.ok(verifyAnswer(acc, q), `Accepted variant "${acc}" failed for ${q.id}`);
      assert.ok(verifyAnswer(`  ${acc.toUpperCase()}! `, q), `Trimmed uppercase "${acc}" failed for ${q.id}`);
    }
    assert.equal(verifyAnswer('completely wrong potato 99999', q), false, `False positive on ${q.id}`);
  }
});

test('Smart fuzzy verifier handles typos, symbols, and strict short answers properly', () => {
  const boxQ = UNIVERSAL_LOGIC.find((q) => q.id === 'u4'); // $5
  assert.equal(verifyAnswer('$5', boxQ), true);
  assert.equal(verifyAnswer('5', boxQ), true);
  assert.equal(verifyAnswer('five dollars', boxQ), true);
  assert.equal(verifyAnswer('10', boxQ), false);
  assert.equal(verifyAnswer('$10', boxQ), false);

  const raceQ = UNIVERSAL_LOGIC.find((q) => q.id === 'u1'); // 2nd
  assert.equal(verifyAnswer('second', raceQ), true);
  assert.equal(verifyAnswer('2nd place', raceQ), true);
  assert.equal(verifyAnswer('1st', raceQ), false);

  const yesNoQ = UNIVERSAL_LOGIC.find((q) => q.id === 'u7'); // No
  assert.equal(verifyAnswer('no', yesNoQ), true);
  assert.equal(verifyAnswer('yes', yesNoQ), false);

  const hedwigQ = HP_QUESTIONS.Caroline.find((q) => q.id === 'hp-c1'); // Hedwig
  assert.equal(verifyAnswer('Hedwig', hedwigQ), true);
  assert.equal(verifyAnswer('hedwg', hedwigQ), true); // 1-char typo forgiven!
  assert.equal(verifyAnswer('dobby', hedwigQ), false);

  const platformQ = HP_QUESTIONS.Susanne.find((q) => q.id === 'hp-s2'); // 9 3/4
  assert.equal(verifyAnswer('9 3/4', platformQ), true);
  assert.equal(verifyAnswer('9.75', platformQ), true);
  assert.equal(verifyAnswer('nine and three quarters', platformQ), true);
  assert.equal(verifyAnswer('10', platformQ), false);
});

test('Session deck generates non-repeating assignments for all players in every mode', () => {
  for (const mode of ['blended', 'logic', 'hp']) {
    const deck = buildSessionDeck(mode);
    const seenIds = new Set();
    for (const p of PLAYERS) {
      assert.equal(deck[p].length, 3);
      for (const q of deck[p]) {
        assert.equal(seenIds.has(q.id), false, `Duplicate question ${q.id} in ${mode} deck`);
        seenIds.add(q.id);
      }
    }
  }
});

test('Gift catalog, Customs 5-tier downgrade ladder, and Escape Chest code are complete', () => {
  for (const id of [...INITIAL_BOX_IDS, 'porsche', 'chickfila']) {
    assert.ok(ROUND1_GIFTS[id], `Missing Round 1 gift ${id}`);
  }
  assert.equal(CUSTOMS_TIER_NAMES.length, 5);
  assert.equal(CUSTOMS_TRACKS.length, 4);
  for (const track of CUSTOMS_TRACKS) {
    assert.equal(track.length, 5);
    for (const item of track) {
      assert.ok(item.icon && item.name && item.subtitle);
    }
  }
  assert.equal(CHEST_CLUES.map((c) => c.digit).join(''), CHEST_CODE);
});
