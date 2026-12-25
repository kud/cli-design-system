---
colour: none
glyphs: unicode
ground: dark
columns: 80
tty: true
exit: 1
---

Step identity (`id:Label`) and mid-run replanning (`plan`). Steps announced as `check:Run the tests`, `build:Build it`, `publish:Publish it`. `Ran the tests` (id `check`) finishes with `212 tests`, then the plan is replaced with `build:Build it`, `sign:Sign it`, `publish:Publish it`, and `Built it` (id `build`) fails with `src/index.ts: missing export`. The new remaining steps (`Sign it`, `Publish it`) follow as consecutive `not run` lines, and the ending is `stopped` with `Nothing was published.`.
