import test from 'node:test';
import assert from 'node:assert/strict';
import { parseJUnit } from '../src/parse.mjs';
import { summarise, renderMarkdown } from '../src/metrics.mjs';

const nodeStyle = `<?xml version="1.0" encoding="utf-8"?>
<testsuites>
  <testcase name="a passes" time="0.001" classname="test"/>
  <testcase name="b fails" time="0.002" classname="test">
    <failure message="expected 1 got 2">stack</failure>
  </testcase>
</testsuites>`;

const suiteStyle = `<testsuites>
  <testsuite name="orders.test.mjs" tests="1">
    <testcase name="an order totals" time="0.010" classname="orders"/>
  </testsuite>
</testsuites>`;

test('parses testcases written straight under testsuites', () => {
  const results = parseJUnit(nodeStyle);
  assert.equal(results.length, 2);
  assert.equal(results[0].outcome, 'pass');
  assert.equal(results[1].outcome, 'fail');
  assert.equal(results[1].message, 'expected 1 got 2');
});

test('parses testcases nested in a testsuite and keeps the suite name', () => {
  const results = parseJUnit(suiteStyle);
  assert.equal(results.length, 1);
  assert.equal(results[0].suite, 'orders.test.mjs');
  assert.equal(results[0].time, 0.01);
});

test('a skipped testcase is not counted as a failure', () => {
  const results = parseJUnit('<testsuites><testcase name="s" time="0"><skipped/></testcase></testsuites>');
  assert.equal(results[0].outcome, 'skip');
});

test('summarise separates a flake from a test that always fails', () => {
  const runs = [
    { run: 1, results: [{ name: 'flaky', time: 0.01, outcome: 'pass' }, { name: 'broken', time: 0.01, outcome: 'fail' }] },
    { run: 2, results: [{ name: 'flaky', time: 0.01, outcome: 'fail' }, { name: 'broken', time: 0.01, outcome: 'fail' }] },
  ];
  const summary = summarise(runs);
  assert.deepEqual(summary.flakyTests, ['flaky']);
  const broken = summary.failuresByTest.find((f) => f.name === 'broken');
  assert.equal(broken.flaky, false);
  assert.equal(broken.fail, 2);
});

test('pass rate counts failures, not just runs', () => {
  const runs = [
    { run: 1, results: [{ name: 'a', time: 0.01, outcome: 'pass' }, { name: 'b', time: 0.01, outcome: 'fail' }] },
  ];
  assert.equal(summarise(runs).passRate, 0.5);
});

test('runtime share points at the slowest test', () => {
  const runs = [
    { run: 1, results: [{ name: 'slow', time: 0.9, outcome: 'pass' }, { name: 'fast', time: 0.1, outcome: 'pass' }] },
  ];
  const summary = summarise(runs);
  assert.equal(summary.slowest[0].name, 'slow');
  assert.ok(Math.abs(summary.slowest[0].share - 0.9) < 1e-9);
});

test('the markdown report states the pass rate and the flaky test', () => {
  const runs = [
    { run: 1, results: [{ name: 'x', time: 0.01, outcome: 'pass' }] },
    { run: 2, results: [{ name: 'x', time: 0.01, outcome: 'fail' }] },
  ];
  const md = renderMarkdown(summarise(runs));
  assert.match(md, /Pass rate: 50\.0%/);
  assert.match(md, /\| x \| 1 \| 2 \| yes \|/);
});
