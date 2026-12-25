---
colour: none
glyphs: unicode
ground: dark
columns: 40
unwrapped-lines: 12
tty: true
exit: 0
---

Notes and raw output at 40 columns (below the 54-column alignment threshold, so the note starts two spaces after the rail). Title `Commit`, one announced step `Commit`.

Note text (four lines, second empty):

```text
feat(parser): accept a trailing comma in every list

- keep the old error for a double comma, because scripts match on it
- see https://example.com/issues/a-very-long-address/that-cannot-fit/412
```

Raw output printed untouched between entries (unfolded in the fixture; the terminal wraps it):

```text
hook: lint passed, 12 files checked, nothing to fix
```

Then `Commit` finishes with `1a2b3c4`, and the ending is `done` with `1 commit created.`.
