# Grid

A multi-column equal-width grid layout for metric cards, tiles, and dashboard blocks in full-screen TUIs. Status `v0.8.0`.

## Purpose

`Columns` lays out heterogeneous panes with explicit weights; `Grid` arranges uniform items into rows of `columns` equal cells with consistent horizontal and vertical gaps, collapsing cleanly to fewer columns or a single column when the available width narrows.

## Anatomy

```
CPU      12%    RAM      4.2 GB
Disk     64%    Load     0.84
```

- `columns`: target column count (default 2), clamped to at least 1.
- `minColumnWidth`: when `width` is provided, reduces the effective column count so each cell stays at least `minColumnWidth` wide.
- `columnGap` (default 2) and `rowGap` (default 1) separate cells.

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | identical cell alignment with no escape codes |
| ASCII glyph set | pure layout; unaffected by glyph set |
| not a TTY, or `TERM=dumb` | renders statically in reading order without escape codes |

## Cases

| Case | Shows |
| --- | --- |
| `two-column` | four items in a 2x2 grid at 80 columns |
| `collapsed-narrow` | same items stacked into 1 column at 30 columns |

## Not yet specified

Explicit row/column spans and styled borderless cell gutters.
