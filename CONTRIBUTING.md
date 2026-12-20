# Contributor checklist

For anyone writing a command-line tool on a kit that implements this spec. Follow it in order: every line is here because something shipped wrong once.

1. **Read the kit before you write.** List each thing the command draws and map it to a component in [`docs/parity.mdx`](docs/parity.mdx).
2. **Nothing hand-drawn.** No `printf "%-20s"`, no raw escape codes, no layout built from `echo`. If no component fits, add one to the kit (docs, example, plain fallback, 40-column behaviour, tests), then use it.
3. **Pick the surface.** Does it own the screen? Full screen, plus a receipt inline on leaving. Otherwise inline, one rail, always closed.
4. **Write the plain output first,** then add emphasis by role: the answer bright, context `secondary`, furniture `muted`.
5. **Every state is a glyph plus a word.** Tokens only, never a hue name.
6. **Waiting means a spinner in the icon slot,** which becomes the result glyph in place. No fixed icon during I/O.
7. **Close on a receipt:** what changed, what's left, the next command. An empty result says so and exits 0.
8. **Errors go to stderr:** what, why, `→ run: …`, raw cause at the end. Exit 0 done, 1 failed, 2 misused.
9. **Offer both modes.** Direct with flags; bare on a TTY opens a picker; bare without a TTY prints usage and exits 2. Destructive steps confirm, and `--yes` skips it.
10. **Help is declared,** never drawn by hand.
11. **Verify like a reader:** run it at 80 and 40 columns, piped through `cat`, with `NO_COLOR=1` and `NO_MOTION=1`. Regenerate screenshots from fixtures.
12. **Ask the brightness question:** is the answer the brightest thing on screen, and does every failure path say why?

## Changing the spec

- Components go into the spec, with cases, before any kit builds them.
- A pattern may land as `status: draft` before its components are specified; it turns `stable` only once each component it composes has cases. Its frames follow [`foundations/system.md`](foundations/system.md#frames): invented content only, plain first, no line ending in spaces, a `-no-color` twin wherever `NO_COLOR` changes the text, a `## Keyboard` section if it is interactive.
- A frame that needs something no component has is a missing component: add it to `implementations.json` as `planned`, then specify it.
- A colour change keeps every text role and pill pair at 4.5:1 on the reference backgrounds ([`foundations/accessibility.md`](foundations/accessibility.md)); a waiver is an open decision, never a fix.

- A change to a case is a change to the contract: bump the minor and say which components moved in the changelog.
- Run `npm test` before opening a pull request; edit `implementations.json` and run `npm run parity` rather than editing `docs/parity.mdx`.

## Spec first for every kit component

This repository is the base; the kits (shui, @kud/ink-ui, any other) interpret it, never the other way round. A new component, or a new variant or behaviour of an existing one, lands here first:

1. Its spec under `components/<name>/spec.md`.
2. Its conformance cases under `components/<name>/cases/`.
3. Its entry in `implementations.json`, then `npm run parity`.
4. A tag.

Only then does a kit implement it, against that tag. A kit pull request that adds a component with no spec here is sent back until the spec exists.
