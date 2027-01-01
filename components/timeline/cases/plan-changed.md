---
columns: 80
colour: none
glyphs: unicode
ground: dark
tty: true
exit: 1
---

Steps announced as `check:Run the tests`, `build:Build it`, `publish:Publish it`; `Ran the tests` (`id: check`) finishes with `212 tests`, `plan` replaces the remaining steps with `build:Build it`, `sign:Sign it`, `publish:Publish it`, and `Built it` (`id: build`) fails with `src/index.ts: missing export`; `Sign it` and `Publish it` pack as `not run`, ending `stopped` with `Nothing was published.`.
