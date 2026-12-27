import test from 'node:test';
import assert from 'node:assert/strict';

// Deliberately timing-sensitive: it asserts that a 5 ms timer fires within 8 ms.
// On a loaded machine it sometimes does not, which is exactly the kind of test that
// turns a dashboard into a liar if you read the pass rate instead of the failures.
test('the debounce timer fires inside the window', async () => {
  const started = process.hrtime.bigint();
  await new Promise((resolve) => setTimeout(resolve, 5));
  const elapsedMs = Number(process.hrtime.bigint() - started) / 1e6;
  assert.ok(elapsedMs < 8, `timer took ${elapsedMs.toFixed(1)} ms, budget was 8 ms`);
});

test('the debounce collapses repeated calls', async () => {
  let calls = 0;
  let timer = null;
  const debounce = (fn, ms) => () => { clearTimeout(timer); timer = setTimeout(fn, ms); };
  const run = debounce(() => { calls += 1; }, 10);
  run(); run(); run();
  await new Promise((resolve) => setTimeout(resolve, 30));
  assert.equal(calls, 1);
});
