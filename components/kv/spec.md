# Key-value summary (kv)

A compact, aligned block of label/value facts printed inline without colons. Status `v0.8.0`.

## Purpose

Reach for `kv` when a command prints a short group of configuration or receipt facts (`Profile`, `Sync folder`, `Branch`). Alignment pairs each key with its value, so no colon is drawn; keys are `muted` and values are bright, because the value is what the reader came for.

## Anatomy

```
  Profile      default-release
  Sync folder  ~/pCloud
```

- Default indent is 2 cells; 2 spaces separate the longest key from the value column.
- An overflowing key still keeps a 2-space gap before its value.
- Zero pairs prints nothing.

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | same aligned columns, no escape codes |
| ASCII glyph set | identical; pure text |
| not a TTY, or `TERM=dumb` | plain aligned text without escape codes |

## Cases

| Case | Shows |
| --- | --- |
| `aligned` | two pairs aligned to the longest key |
| `compact` | zero indent with explicit key width |

## Not yet specified

Styled run cases and multi-line value wrapping.
