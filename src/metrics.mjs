// Metrics a QA lead actually asks for, computed from parsed JUnit results.
// runs is an array of { run, results: [{ name, time, outcome }] }.
export function summarise(runs) {
  const all = runs.flatMap((r) => r.results.map((x) => ({ ...x, run: r.run })));
  const total = all.length;
  const failed = all.filter((r) => r.outcome === 'fail').length;
  const skipped = all.filter((r) => r.outcome === 'skip').length;
  const passed = total - failed - skipped;

  const byTest = new Map();
  for (const result of all) {
    const entry = byTest.get(result.name) ?? { name: result.name, pass: 0, fail: 0, skip: 0, time: 0, messages: new Set() };
    entry[result.outcome] += 1;
    entry.time += result.time;
    if (result.message) entry.messages.add(result.message);
    byTest.set(result.name, entry);
  }

  const tests = [...byTest.values()]
    .map((t) => ({
      name: t.name,
      runs: t.pass + t.fail + t.skip,
      pass: t.pass,
      fail: t.fail,
      timeMs: Math.round(t.time * 1000),
      flaky: t.pass > 0 && t.fail > 0,
      messages: [...t.messages],
    }))
    .sort((a, b) => b.fail - a.fail || b.timeMs - a.timeMs);

  const totalTimeMs = tests.reduce((sum, t) => sum + t.timeMs, 0);
  const slowest = [...tests].sort((a, b) => b.timeMs - a.timeMs).slice(0, 3)
    .map((t) => ({ ...t, share: totalTimeMs ? t.timeMs / totalTimeMs : 0 }));

  const failuresByTest = tests.filter((t) => t.fail > 0)
    .map((t) => ({ name: t.name, fail: t.fail, of: t.runs, flaky: t.flaky }));

  const perRun = runs.map((r) => {
    const t = r.results.length;
    const f = r.results.filter((x) => x.outcome === 'fail').length;
    return { run: r.run, total: t, failed: f, passRate: t ? (t - f) / t : 1 };
  });

  return {
    runs: runs.length,
    total,
    passed,
    failed,
    skipped,
    passRate: total ? passed / total : 1,
    flakyTests: tests.filter((t) => t.flaky).map((t) => t.name),
    failuresByTest,
    slowest,
    totalTimeMs,
    tests,
    perRun,
  };
}

export function renderMarkdown(summary) {
  const pct = (n) => `${(n * 100).toFixed(1)}%`;
  const lines = [
    '# Test metrics from repeated runs',
    '',
    `Runs read: ${summary.runs}`,
    `Test results: ${summary.total}`,
    `Pass rate: ${pct(summary.passRate)} (${summary.passed} passed, ${summary.failed} failed, ${summary.skipped} skipped)`,
    '',
    '## Failures by test',
    '',
    '| test | failed | of runs | flaky |',
    '| --- | --- | --- | --- |',
  ];
  for (const f of summary.failuresByTest) {
    lines.push(`| ${f.name} | ${f.fail} | ${f.of} | ${f.flaky ? 'yes' : 'no'} |`);
  }
  if (summary.failuresByTest.length === 0) lines.push('| none | 0 | 0 | no |');

  lines.push('', '## Runtime share', '', '| test | total time | share of suite |', '| --- | --- | --- |');
  for (const s of summary.slowest) {
    lines.push(`| ${s.name} | ${s.timeMs} ms | ${pct(s.share)} |`);
  }
  lines.push('', '## Pass rate per run', '', '| run | total | failed | pass rate |', '| --- | --- | --- | --- |');
  for (const r of summary.perRun) {
    lines.push(`| ${r.run} | ${r.total} | ${r.failed} | ${pct(r.passRate)} |`);
  }
  return lines.join('\n');
}
