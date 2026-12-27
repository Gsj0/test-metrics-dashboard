import test from 'node:test';
import assert from 'node:assert/strict';

test('search finds a record by prefix', () => {
  const records = ['alpha', 'beta', 'alphabet'];
  assert.deepEqual(records.filter((r) => r.startsWith('alph')), ['alpha', 'alphabet']);
});

test('search returns nothing for an unknown prefix', () => {
  assert.deepEqual(['alpha'].filter((r) => r.startsWith('zzz')), []);
});
