---
colour: none
glyphs: unicode
ground: dark
columns: 40
tty: true
exit: 1
---

Narrow-window failure at 40 columns. `Check` finishes with `212 tests`, then `Build` fails with `exit 1` and a second line `src/index.ts: missing export` that wraps under column 15. `Publish` follows as `not run` and the ending is `stopped` with `Nothing was published.`.
