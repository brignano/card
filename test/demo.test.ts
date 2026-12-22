// demo.gif is the first thing people see on npm and GitHub. It once kept showing an
// old job title for days after the card had changed, so a stale one now fails here.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { demoText, recordedText } from '../scripts/demo-text.mjs';

test('demo.gif was recorded from the card as it is now', () => {
  assert.equal(
    recordedText(),
    demoText(),
    'demo.gif is out of date. The Demo GIF workflow re-records it on the pull request; ' +
      'if it did not, run it on this branch from the Actions tab.',
  );
});
