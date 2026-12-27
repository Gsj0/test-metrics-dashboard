#!/usr/bin/env node
// Runs the suite N times, keeping the JUnit XML each time. Real runs, real timings:
// the flaky test in suite/debounce.test.mjs fails when the machine is busy, and the
// dashboard is supposed to make that visible instead of averaging it away.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runs = Number(process.argv[2] ?? 20);
mkdirSync(path.join(root, 'results', 'runs'), { recursive: true });

for (let i = 1; i <= runs; i += 1) {
  const out = path.join(root, 'results', 'runs', `run-${String(i).padStart(2, '0')}.xml`);
  try {
    execFileSync(
      process.execPath,
      ['--test', '--test-reporter=junit', `--test-reporter-destination=${out}`, 'suite/*.test.mjs'],
      { cwd: root, stdio: 'pipe' },
    );
  } catch {
    // A failing run is data, not an error: the XML is written either way.
  }
  process.stdout.write(`run ${i}/${runs}\n`);
}
console.log(`wrote ${runs} XML files to results/runs/`);
