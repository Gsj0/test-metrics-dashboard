import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const SHARED_FILE = path.join(tmpdir(), 'metrics-dashboard-shared.json');

// Reads the file the writer test is supposed to have produced. When this file runs
// first, or the file was cleaned up, the read fails: a flake with a real cause.
test('the reader finds the shared export', () => {
  assert.ok(existsSync(SHARED_FILE), 'shared export missing');
  const parsed = JSON.parse(readFileSync(SHARED_FILE, 'utf8'));
  assert.equal(parsed.ok, true);
});
