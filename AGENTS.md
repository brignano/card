# Working on brignano (the `npx brignano` card)

Before every commit: `npm run lint` and `npm run build && npm test`.

## Build

`npm run build` type-checks with `tsc` and bundles with esbuild
(`scripts/build.mjs`) into `dist/`. The published package has no runtime
dependencies, so every package goes in `devDependencies`; a `dependencies`
entry fails `test/pack.test.ts`. The banner lettering in `src/bannerArt.ts` is
generated: after changing the word or the fonts, run `npm run gen:banner`.

Node runs the TypeScript directly (`npm run dev`, `npm test`), so relative
imports end in `.ts`, and `tsc` rejects syntax Node can't strip (enums,
namespaces, parameter properties). The minimum Node is 22.18 (ADR 0004).

## The demo GIF

`demo.gif` is on the npm page and the GitHub readme. When a PR changes
anything in `src/` or the tape, `test/demo.test.ts` fails until the Demo GIF workflow has recorded it
again and pushed `demo.gif` and `vhs/demo.sha256` to the branch, which it does by
itself within a few minutes. Pull before pushing more commits. Never edit
`vhs/demo.sha256` or run `demo-sources.mjs --write` by hand to get green: that hides a
stale GIF.

## Where things live

- `proposals/`: designs and specs, one file each, indexed in
  `proposals/README.md`. Size M work starts here, with no code, and waits for
  Anthony's approval.
- `decisions/`: the decision log (ADRs), indexed in `decisions/README.md`. Read
  it before changing the build or what gets published. A choice a future reader
  would question gets a new ADR in the PR that makes it; ADRs are never edited
  after merge.
- `releases/`: release notes, one file per version.
- There is no `docs/` and no architecture model (ADR 0003).

## How to release

Only when Anthony says "publish X" explicitly, for that exact version.
Approval for one version is not approval for the next, and agents never run
the Release workflow on their own. An npm version can never be reused.

1. **Notes PR.** Write `releases/v<version>.md` and open a PR for Anthony to
   review. Its contents become the GitHub release body verbatim. Merge it to
   `main` before releasing. No version-bump commit is needed (see below).
2. **"publish X".** Wait for Anthony to say it.
3. **Dispatch the Release workflow** (`.github/workflows/release.yml`) on
   `main` with `version` (no leading `v`, like `2.2.0`) and `prerelease`
   (publishes to the `next` npm dist-tag). It checks the version format, that
   the notes file exists, and that the tag, GitHub release and npm version
   don't already exist; then creates the release at `main`'s HEAD and
   dispatches `publish.yml`.
4. **Verify.** Check the Publish run succeeded, then install from the registry
   rather than the repo, outside this checkout (inside it, `npx brignano`
   resolves to the local `dist/`):

   ```bash
   cd "$(mktemp -d)" && npx -y brignano@<version> --version && npx -y brignano@<version> --no-prompt
   ```

   Report the result.

### Version handling

The tag is the version. `package.json` on `main` is not bumped; the dispatched
`publish.yml` rewrites it from the tag in the runner before `npm publish`, so
the published package (and `brignano --version`) report the tag. Expect
`package.json` on `main` to lag the latest release.

### Other paths

- `publish.yml` must keep its filename: npm trusted publishing is configured
  for it by name.
- Publishing a release from the GitHub UI still triggers `publish.yml`
  (`release: published`), but that path does not rewrite `package.json`: it
  fails unless the tag matches the `version` in `package.json`, so it needs a
  bump PR first. Prefer the Release workflow.
