# Diff

A unified diff block showing file headers, hunk headers, optional old/new line numbers, and `+`/`-` change gutters. Status `v0.8.0`.

## Purpose

Review comments, PR previews, and dry-run previews display unified patches. Diff keeps the `+` and `-` gutter straight by truncating long lines rather than wrapping them; long diffs sit inside a ScrollView. The `+` / `-` markers carry additions and removals without relying on colour, reinforced by the `added` and `removed` colour roles.

## Anatomy

```
src/config.ts
@@ -10,3 +10,3 @@
 10  10   const retries = 3
 11     - const timeout = 5000
     11 + const timeout = 10000
 12  12   export { retries, timeout }
```

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | `+`, `-`, and space gutters carry every change with no escape codes |
| ASCII glyph set | already 7-bit ASCII (`+`, `-`, `@@`) |
| not a TTY, or `TERM=dumb` | plain text with no escape codes |

## Cases

| Case | Shows |
| --- | --- |
| `numbered` | unified hunk with old and new line number columns |
| `compact` | unified hunk without line numbers |

## Not yet specified

Styled run cases, word-level highlights, and side-by-side layout.
