import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

export const SHARED_FILE = path.join(tmpdir(), 'metrics-dashboard-shared.json');

// Writes the file another test file expects to find. Two test files, one shared path,
// no ordering guarantee between them: that is the race this suite is here to show.
test('the writer publishes the shared export', () => {
  writeFileSync(SHARED_FILE, JSON.stringify({ ok: true }));
  assert.ok(true);
});
