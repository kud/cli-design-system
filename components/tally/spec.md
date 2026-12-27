# Tally

A single-line end-of-run count summary joining state segments (`✓ 3 new · ⚠ 1 left as-is`). Status `v0.8.0`.

## Purpose

Commands that touch multiple items end with a concise count receipt. Tally pairs each count with a state glyph and a caller-supplied word, drops zero counts by default (unless `--zero` is set), and prints a calm empty phrase (`nothing to do` by default) when every count is zero.

## Anatomy

```
✓ 3 new · ⚠ 1 left as-is
```

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | glyph, count, and word carry each state without escape codes |
| ASCII glyph set | segments join with `, ` and use 7-bit marks (`+`, `!`, `x`, `i`) |
| not a TTY, or `TERM=dumb` | plain text with no escape codes |

## Cases

| Case | Shows |
| --- | --- |
| `mixed-unicode` | non-zero segments joined with middot in Unicode |
| `mixed-ascii` | non-zero segments joined with comma in ASCII |
| `empty` | all-zero fallback phrase |

## Not yet specified

Styled run cases and narrow-width wrapping.
