# A test metrics dashboard, and the 99.5% that hid a flake

Twenty runs of this suite produced 220 test results and a pass rate of 99.5%. That number says nothing useful. The dashboard says the one failure came from a single test that failed once in twenty runs, which is a flake, and that one test in the suite takes 45.8% of the total runtime.

This is a metrics dashboard built from real JUnit XML: it runs the suite repeatedly, keeps the XML, and reads it back with a parser small enough to audit.

## What is here

- `suite/` - nine `node:test` tests across six files. Two of them are there to be measured, not to pass:
  - `export-reader` reads a file that `export-writer` produces, in a different test file, with no ordering guarantee. That is the flake.
  - `bulk-import` validates 40,000 records, which is real work and makes it the slowest test in the suite.
- `src/parse.mjs` - a JUnit XML reader with no dependencies. It handles testcases nested in `<testsuite>` blocks and the flat shape `node --test --test-reporter=junit` writes.
- `src/metrics.mjs` - pass rate, failures by test, flaky tests (passed in some runs and failed in others), runtime share, pass rate per run.
- `scripts/collect.mjs` - runs the suite N times, one JUnit file per run.
- `scripts/report.mjs` - writes `results/metrics.md` and `results/dashboard.html`.
- `test/metrics.test.mjs` - 7 tests for the parser and the metrics, including the case that matters: a flake and a test that always fails must not be counted the same way.

## The numbers

From `results/metrics.md`, 20 runs on this machine:

| metric | value |
| --- | --- |
| test results | 220 |
| pass rate | 99.5% (219 passed, 1 failed) |
| flaky tests | 1 |
| slowest test | `a bulk import validates 40000 records`, 676 ms, 45.8% of suite runtime |

Failures by test:

| test | failed | of runs | flaky |
| --- | --- | --- | --- |
| the reader finds the shared export | 1 | 20 | yes |

Three things the pass rate hides and the dashboard shows:

1. One failure in 220 is a flake, not a regression. A dashboard that only reports pass rate sends you hunting for a change that broke something; the failure table names the test and how many runs it failed in, which is the difference between "fix the race" and "find the commit".
2. One test is 45.8% of the suite. Trimming it would cut more wall time than any parallelisation.
3. A test that fails in every run is not flaky, and the two must not be reported the same way. `test/metrics.test.mjs` asserts exactly that.

## How to run it

```bash
npm test                  # 7 tests for the parser and metrics
node scripts/collect.mjs 20
node scripts/report.mjs   # writes results/metrics.md and results/dashboard.html
```

## What this does not do

- The XML comes from one machine. Flake rates on a shared CI runner are higher and noisier.
- No history. Each `collect` run replaces `results/runs/`, so there is no trend across days, only across the runs in one collection.
- No coverage or requirement traceability, and no linking of a failure to a commit.
- The dashboard is one static HTML file with inline CSS. No chart library, so the trend is a table rather than a line.
- Nothing is called over the network. The suite, the collection and the report are all local.

## Links

- Repository: https://github.com/Gsj0/test-metrics-dashboard
- Tags: #QA #Testing #Metrics #JUnit
- Write-up: https://dev.to/usifz/a-995-pass-rate-hid-one-flake-and-a-test-that-eats-half-the-suite-1j5j
- Bluesky: https://bsky.app/profile/usifz.bsky.social/post/3n5ngz4fg4k2h
- X post: pending (X is quiet this week)
