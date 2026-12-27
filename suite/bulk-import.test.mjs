import test from 'node:test';
import assert from 'node:assert/strict';

// The slow one: 40k records through a validation loop. Not a sleep, real work,
// so the dashboard's duration numbers mean something.
test('a bulk import validates 40000 records', () => {
  const rows = [];
  for (let i = 0; i < 40000; i += 1) rows.push({ id: i, sku: `SKU-${i % 97}`, qty: (i % 5) + 1 });
  const seen = new Set();
  let bad = 0;
  for (const row of rows) {
    if (seen.has(row.id)) bad += 1;
    seen.add(row.id);
    if (row.qty < 1) bad += 1;
    const roundTrip = JSON.parse(JSON.stringify(row));
    if (roundTrip.sku !== row.sku) bad += 1;
  }
  assert.equal(bad, 0);
  assert.equal(seen.size, 40000);
});
