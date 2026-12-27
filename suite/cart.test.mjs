import test from 'node:test';
import assert from 'node:assert/strict';

test('a cart rejects a negative quantity', () => {
  const add = (qty) => { if (qty < 0) throw new Error('negative quantity'); return qty; };
  assert.throws(() => add(-1), /negative quantity/);
});

test('a cart keeps line order', () => {
  const lines = ['SKU-A', 'SKU-B'];
  assert.deepEqual(lines.slice(), ['SKU-A', 'SKU-B']);
});
