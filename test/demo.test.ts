// demo.gif is the first thing people see on npm and GitHub. It once kept showing an
// old job title for days after the card had changed, so a stale one now fails here.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { demoFiles, fingerprint, recordedFingerprint } from '../scripts/demo-sources.mjs';

test('demo.gif was recorded from the code as it is now', () => {
  assert.equal(
    recordedFingerprint(),
    fingerprint(),
    'demo.gif is out of date. The Demo GIF workflow re-records it on the pull request; ' +
      'if it did not, run it on this branch from the Actions tab.',
  );
});

test('a change to any file behind the recording makes it out of date', () => {
  const read = (file: string) =>
    readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const files = demoFiles();
  assert.ok(files.includes('src/card.ts') && files.includes('src/data.ts'));
  for (const changed of files) {
    const edited = fingerprint(
      (file: string) => read(file) + (file === changed ? ' ' : ''),
    );
    assert.notEqual(edited, fingerprint(), changed);
  }
});
