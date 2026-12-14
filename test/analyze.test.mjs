import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, levelFor } from '../js/analyze.js';
import { EXAMPLES } from '../js/examples.js';

test('every practice scam is flagged, every safe message is low risk', () => {
  for (const ex of EXAMPLES) {
    const r = analyze(ex.text);
    if (ex.scam) assert.notEqual(r.level.id, 'low', `should flag: ${ex.text}`);
    else assert.equal(r.level.id, 'low', `should pass: ${ex.text} (got ${r.flags.map((f) => f.id)})`);
  }
});

test('levels', () => {
  assert.equal(levelFor(0).id, 'low');
  assert.equal(levelFor(14).id, 'low');
  assert.equal(levelFor(15).id, 'medium');
  assert.equal(levelFor(45).id, 'high');
});

test('asking for a login code is caught, even in casual texting', () => {
  const r = analyze('omg sorry i sent u a code by accident can u send me the code real quick');
  assert.ok(r.flags.some((f) => f.id === 'secrets'));
});

test('receiving your own code is fine', () => {
  assert.equal(analyze('Your Discord verification code is 448120. Do not share it.').level.id, 'low');
});

test('curly apostrophes from phones still match', () => {
  const r = analyze('Don’t tell your parents about this, ok?');
  assert.ok(r.flags.some((f) => f.id === 'secrecy'));
});

test('urgency plus a payment request adds a combo bonus', () => {
  const a = analyze('Pay with gift cards.').score;
  const b = analyze('Pay with gift cards immediately.').score;
  assert.ok(b > a + 15);
});

test('highlights never overlap and stay inside the text', () => {
  const text = EXAMPLES[2].text;
  const { highlights } = analyze(text);
  let last = -1;
  for (const h of highlights) {
    assert.ok(h.start >= last && h.end <= text.length && h.start < h.end);
    last = h.end;
  }
});

test('empty input', () => {
  assert.equal(analyze('   ').empty, true);
  assert.equal(analyze('').score, 0);
});
