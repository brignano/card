// Single source of truth for everything the card, vCard, QR and live modules need.
// Plain (uncolored) values live here; chalk styling is applied at render time.

export const profile = {
  firstName: 'Anthony',
  lastName: 'Brignano',
  fullName: 'Anthony Brignano',
  handle: '@brignano',
  username: 'brignano',
  title: 'Senior Staff Software Engineer',
  org: 'The Hartford',
  email: 'hi@brignano.io',
  website: 'https://brignano.io',
  resume: 'https://brignano.io/resume',
  github: 'https://github.com/brignano',
  linkedin: 'https://linkedin.com/in/brignano',
} as const;

// A list the compiler knows has at least one element, so `pick` can never be
// handed something it has no safe answer for.
export type NonEmpty<T> = readonly [T, ...T[]];

// Rotating taglines — one is picked per run so repeat visitors see variety.
export const taglines: NonEmpty<string> = [
  'My inbox is always open. Ask a question or just say hi — I read everything.',
  'Building reliable systems, mentoring engineers, and shipping things that last.',
  "If it's worth automating, it's worth a clean abstraction. Let's build.",
  'Self-hoster, spec-driven, and unreasonably fond of a tidy terminal.',
  'Good engineering is mostly good taste applied consistently. Say hello.',
];

// Small easter-egg facts, shown below the card.
export const funFacts: NonEmpty<string> = [
  'This card is open source — `npx brignano --help` shows every trick.',
];

// Only makes sense when the menu follows: no QR code is on screen until it's picked there.
export const menuFact =
  'Pick "Show a contact QR code" below to save my details to your phone.';

// Only makes sense when the card actually shows the live GitHub line.
export const liveFact =
  'The live stats above are pulled fresh from GitHub (with a strict timeout).';

// The facts that are true for this run: the live one only with the live line on the card,
// the menu one only when the menu will show.
export function factsFor({
  live,
  interactive,
}: {
  live: boolean;
  interactive: boolean;
}): NonEmpty<string> {
  return [
    ...funFacts,
    ...(live ? [liveFact] : []),
    ...(interactive ? [menuFact] : []),
  ] as NonEmpty<string>;
}

// Picks one item at random. Each call draws its own number, so the tagline and
// the fun fact vary independently; tests pass `random` to stay deterministic.
// The `?? items[0]` fallback is unreachable for a NonEmpty list, but it keeps the
// return type honest under `noUncheckedIndexedAccess` without an assertion.
export function pick<T>(items: NonEmpty<T>, random = Math.random()): T {
  const index = Math.floor(random * items.length);
  return items[index] ?? items[0];
}
