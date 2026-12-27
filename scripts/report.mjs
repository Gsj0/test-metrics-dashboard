#!/usr/bin/env node
// Reads every JUnit XML in results/runs, writes results/metrics.md and results/dashboard.html.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseJUnit } from '../src/parse.mjs';
import { summarise, renderMarkdown } from '../src/metrics.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runDir = path.join(root, 'results', 'runs');
if (!existsSync(runDir)) {
  console.error('no results/runs directory: run `npm run collect` first');
  process.exit(1);
}
const files = readdirSync(runDir).filter((f) => f.endsWith('.xml')).sort();
const runs = files.map((file, i) => ({
  run: i + 1,
  results: parseJUnit(readFileSync(path.join(runDir, file), 'utf8')),
}));

const summary = summarise(runs);
writeFileSync(path.join(root, 'results', 'metrics.md'), renderMarkdown(summary) + '\n');

const pct = (n) => `${(n * 100).toFixed(1)}%`;
const rows = summary.tests.map((t) => `
    <tr class="${t.flaky ? 'flaky' : t.fail > 0 ? 'bad' : ''}">
      <td>${escapeHtml(t.name)}</td>
      <td class="num">${t.pass}</td>
      <td class="num">${t.fail}</td>
      <td class="num">${t.timeMs} ms</td>
      <td>${t.flaky ? 'flaky' : t.fail > 0 ? 'failing' : 'stable'}</td>
    </tr>`).join('');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Test metrics: ${summary.runs} runs</title>
<style>
  body { font: 15px/1.5 -apple-system, system-ui, sans-serif; margin: 2rem auto; max-width: 860px; color: #1b1b1b; }
  h1 { font-size: 1.4rem; } h2 { font-size: 1.05rem; margin-top: 2rem; }
  .cards { display: flex; gap: 1rem; flex-wrap: wrap; }
  .card { border: 1px solid #ddd; border-radius: 8px; padding: .8rem 1rem; min-width: 130px; }
  .card b { display: block; font-size: 1.5rem; }
  table { border-collapse: collapse; width: 100%; margin-top: .6rem; }
  th, td { text-align: left; border-bottom: 1px solid #eee; padding: .35rem .5rem; }
  td.num { text-align: right; font-variant-numeric: tabular-nums; }
  tr.flaky td:last-child { color: #9a5b00; font-weight: 600; }
  tr.bad td:last-child { color: #a11; font-weight: 600; }
  .note { color: #555; font-size: .9rem; }
</style>
</head>
<body>
<h1>Test metrics over ${summary.runs} runs</h1>
<p class="note">Generated from the JUnit XML of ${summary.runs} real runs of the suite in <code>suite/</code>. No external service is called.</p>
<div class="cards">
  <div class="card"><b>${pct(summary.passRate)}</b>pass rate</div>
  <div class="card"><b>${summary.total}</b>test results</div>
  <div class="card"><b>${summary.failed}</b>failures</div>
  <div class="card"><b>${summary.flakyTests.length}</b>flaky tests</div>
  <div class="card"><b>${summary.slowest[0] ? pct(summary.slowest[0].share) : '0%'}</b>of runtime in one test</div>
</div>
<h2>Per test</h2>
<table>
  <thead><tr><th>test</th><th>pass</th><th>fail</th><th>time</th><th>status</th></tr></thead>
  <tbody>${rows}
  </tbody>
</table>
<h2>Pass rate per run</h2>
<table>
  <thead><tr><th>run</th><th>total</th><th>failed</th><th>pass rate</th></tr></thead>
  <tbody>${summary.perRun.map((r) => `<tr><td>${r.run}</td><td class="num">${r.total}</td><td class="num">${r.failed}</td><td class="num">${pct(r.passRate)}</td></tr>`).join('')}
  </tbody>
</table>
</body>
</html>
`;
writeFileSync(path.join(root, 'results', 'dashboard.html'), html);
console.log(renderMarkdown(summary));
console.log(`\nwrote results/metrics.md and results/dashboard.html from ${summary.runs} runs`);

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
