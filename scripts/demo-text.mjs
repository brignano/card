// Keeps demo.gif honest. A GIF can't be compared with the code, so each recording
// is saved with vhs/demo.txt: everything the card would show at that moment. If
// what the card shows changes later, the two differ and the GIF is out of date.
//
// The Demo GIF workflow runs this with `--write` right after it records, and
// test/demo.test.ts fails while the committed file is behind.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { stripVTControlCharacters } from 'node:util';
import { bannerArt } from '../src/bannerArt.ts';
import { renderCard } from '../src/cardBox.ts';
import { funFacts, liveFact, menuFact, taglines } from '../src/data.ts';
import { buildChoices } from '../src/menu.ts';
import { dark } from '../src/tokens.ts';
import { buildVCard } from '../src/vcard.ts';

const target = new URL('../vhs/demo.txt', import.meta.url);
const tape = new URL('../vhs/demo.tape', import.meta.url);

// What a recording depends on. The live GitHub stats are left out: they change on
// their own, and an old follower count doesn't make the recording wrong.
export function demoText() {
  const sections = {
    Banner: bannerArt['ANSI Shadow'].join('\n'),
    Taglines: taglines.join('\n'),
    Card: stripVTControlCharacters(renderCard({ live: null, columns: 100 })),
    Facts: [...funFacts, liveFact, menuFact].join('\n'),
    Menu: buildChoices()
      .map((c) => `${c.name}: ${c.description}`)
      .join('\n'),
    'Contact QR code': buildVCard().replaceAll('\r\n', '\n'),
    Colours: JSON.stringify(dark, null, 2),
    Tape: readFileSync(tape, 'utf8')
      .split('\n')
      .filter((line) => line && !line.startsWith('#'))
      .join('\n'),
  };
  return [
    'What demo.gif was recorded from. Written by the Demo GIF workflow; do not edit.',
    ...Object.entries(sections).map(([name, text]) => `## ${name}\n\n${text.trimEnd()}`),
  ]
    .join('\n\n')
    .concat('\n');
}

export function recordedText() {
  try {
    return readFileSync(target, 'utf8');
  } catch {
    return '';
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--write')) writeFileSync(target, demoText());
  else console.log(recordedText() === demoText() ? 'current' : 'stale');
}
