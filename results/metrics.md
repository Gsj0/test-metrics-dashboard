# Test metrics from repeated runs

Runs read: 20
Test results: 220
Pass rate: 99.5% (219 passed, 1 failed, 0 skipped)

## Failures by test

| test | failed | of runs | flaky |
| --- | --- | --- | --- |
| the reader finds the shared export | 1 | 20 | yes |

## Runtime share

| test | total time | share of suite |
| --- | --- | --- |
| a bulk import validates 40000 records | 676 ms | 45.8% |
| the debounce collapses repeated calls | 608 ms | 41.2% |
| the debounce timer fires inside the window | 111 ms | 7.5% |

## Pass rate per run

| run | total | failed | pass rate |
| --- | --- | --- | --- |
| 1 | 11 | 1 | 90.9% |
| 2 | 11 | 0 | 100.0% |
| 3 | 11 | 0 | 100.0% |
| 4 | 11 | 0 | 100.0% |
| 5 | 11 | 0 | 100.0% |
| 6 | 11 | 0 | 100.0% |
| 7 | 11 | 0 | 100.0% |
| 8 | 11 | 0 | 100.0% |
| 9 | 11 | 0 | 100.0% |
| 10 | 11 | 0 | 100.0% |
| 11 | 11 | 0 | 100.0% |
| 12 | 11 | 0 | 100.0% |
| 13 | 11 | 0 | 100.0% |
| 14 | 11 | 0 | 100.0% |
| 15 | 11 | 0 | 100.0% |
| 16 | 11 | 0 | 100.0% |
| 17 | 11 | 0 | 100.0% |
| 18 | 11 | 0 | 100.0% |
| 19 | 11 | 0 | 100.0% |
| 20 | 11 | 0 | 100.0% |
