// Keeps demo.gif honest. A GIF can't be compared with the code, so each recording
// is saved with vhs/demo.sha256: a fingerprint of every file it was made from. When
// one of those files changes, the GIF counts as out of date.
//
// Every file in src/ counts, not a picked list of what's on screen, so nothing the
// card shows can be missed. The price is an extra recording after a refactor.
// Dependencies don't count: Dependabot can't push a recording.
//
// The Demo GIF workflow runs this with `--write` right after it records, and
// test/demo.test.ts fails while the committed file is behind.

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const target = new URL('vhs/demo.sha256', root);

export function demoFiles() {
  const src = readdirSync(new URL('src/', root))
    .sort()
    .map((name) => `src/${name}`);
  return [...src, 'vhs/demo.tape'];
}

// One `sha256sum` style line per file. `read` is swapped out in tests.
export function fingerprint(read = (file) => readFileSync(new URL(file, root), 'utf8')) {
  return demoFiles()
    .map((file) => {
      // Windows checkouts may have CRLF line endings.
      const text = read(file).replaceAll('\r\n', '\n');
      return `${createHash('sha256').update(text).digest('hex')}  ${file}\n`;
    })
    .join('');
}

export function recordedFingerprint() {
  try {
    return readFileSync(target, 'utf8').replaceAll('\r\n', '\n');
  } catch {
    return '';
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--write')) writeFileSync(target, fingerprint());
  else console.log(recordedFingerprint() === fingerprint() ? 'current' : 'stale');
}
