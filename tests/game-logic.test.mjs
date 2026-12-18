import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYERS, UNIVERSAL_LOGIC, PERSONAL_QUESTIONS, verifyAnswer, buildSessionDeck } from '../src/data/questions.js';
import { ROUND1_GIFTS, INITIAL_BOX_IDS, CUSTOMS_TIER_NAMES, CUSTOMS_TRACKS } from '../src/data/gifts.js';
import { CHEST_CODE, CHEST_CLUES } from '../src/chest.js';

test('Every question accepts its own display answer and variants while rejecting wrong answers', () => {
  const all = [
    ...UNIVERSAL_LOGIC,
    ...Object.values(PERSONAL_QUESTIONS).flat(),
  ];
  assert.ok(all.length >= 45, `Expected at least 45 questions, got ${all.length}`);

  for (const q of all) {
    assert.ok(q.prompt.length > 10 && q.prompt.length <= 160, `Prompt length check failed for ${q.id}: ${q.prompt.length}`);
    assert.ok(verifyAnswer(q.displayAnswer, q), `Display answer failed for ${q.id}: ${q.displayAnswer}`);
    for (const acc of q.accepted) {
      assert.ok(verifyAnswer(acc, q), `Accepted variant "${acc}" failed for ${q.id}`);
      assert.ok(verifyAnswer(`  ${acc.toUpperCase()}! `, q), `Trimmed uppercase "${acc}" failed for ${q.id}`);
    }
    assert.equal(verifyAnswer('completely wrong potato 99999', q), false, `False positive on ${q.id}`);
  }
});

test('Personalized pools match Susanne preferences (no HP for Susanne/Caroline, no math for Caroline)', () => {
  for (const q of [...PERSONAL_QUESTIONS.Susanne, ...PERSONAL_QUESTIONS.Caroline]) {
    assert.equal(q.category.toLowerCase().includes('harry potter'), false, `Unexpected HP question ${q.id}`);
  }
  for (let run = 0; run < 20; run++) {
    for (const mode of ['blended', 'logic']) {
      const deck = buildSessionDeck(mode);
      for (const q of deck.Caroline) {
        assert.equal(Boolean(q.isMath), false, `Math question ${q.id} leaked to Caroline in ${mode}`);
      }
    }
  }
});

test('Smart fuzzy verifier handles typos, honorifics, symbols, and strict short answers', () => {
  const pemberley = PERSONAL_QUESTIONS.Susanne.find((q) => q.id === 'ps-1');
  assert.equal(verifyAnswer('Pemberley', pemberley), true);
  assert.equal(verifyAnswer('pemberly', pemberley), true);
  assert.equal(verifyAnswer('netherfield', pemberley), false);

  const collins = PERSONAL_QUESTIONS.Caroline.find((q) => q.id === 'pc-2');
  assert.equal(verifyAnswer('Mr. Collins', collins), true);
  assert.equal(verifyAnswer('collins', collins), true);
  assert.equal(verifyAnswer('darcy', collins), false);

  const bombadil = PERSONAL_QUESTIONS.Ashley.find((q) => q.id === 'pa-4');
  assert.equal(verifyAnswer('Tom Bombadil', bombadil), true);
  assert.equal(verifyAnswer('bombadil', bombadil), true);
  assert.equal(verifyAnswer('gandalf', bombadil), false);

  const vagus = PERSONAL_QUESTIONS.Megan.find((q) => q.id === 'pm-4');
  assert.equal(verifyAnswer('Vagus nerve', vagus), true);
  assert.equal(verifyAnswer('vagus', vagus), true);
  assert.equal(verifyAnswer('optic nerve', vagus), false);

  const hatQ = UNIVERSAL_LOGIC.find((q) => q.id === 'u17');
  assert.equal(verifyAnswer('$10', hatQ), true);
  assert.equal(verifyAnswer('10', hatQ), true);
  assert.equal(verifyAnswer('20', hatQ), false);
});

test('Session deck generates non-repeating assignments for all players in every mode', () => {
  for (const mode of ['blended', 'logic', 'personal']) {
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
