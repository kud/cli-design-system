# List

An indented bulleted summary list with optional state glyph and labelled header. Status `v0.8.0`.

## Purpose

Replace ad-hoc inline strings such as `2 cask(s) failed: a b` with a scannable vertical list. With `--label`, a header line carries the state glyph, the label, and the count `(N)`, and items sit beneath it. Without `--label`, each item carries the state glyph or a bullet. An empty list prints nothing, header included.

## Anatomy

```
  ✗ casks failed (2)
    • firefox
    • zoom
```

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | state glyph and word carry the state without escape codes |
| ASCII glyph set | `-` for bullets and `+`/`x`/`!`/`i` for states |
| not a TTY, or `TERM=dumb` | plain text with no escape codes |

## Cases

| Case | Shows |
| --- | --- |
| `labelled-unicode` | error header with count and Unicode bullets |
| `labelled-ascii` | same labelled list in 7-bit ASCII |
| `plain-ascii` | unlabelled plain items with ASCII bullets |

## Not yet specified

Styled run cases and nested sub-lists.
