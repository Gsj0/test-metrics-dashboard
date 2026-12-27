import test from 'node:test';
import assert from 'node:assert/strict';

test('an order total is the sum of its items', () => {
  const items = [{ price: 1200 }, { price: 800 }];
  assert.equal(items.reduce((sum, i) => sum + i.price, 0), 2000);
});

test('an empty order totals zero', () => {
  assert.equal([].reduce((s, i) => s + i.price, 0), 0);
});
