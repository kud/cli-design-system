# Split pane

A master-detail two-pane layout with a configurable split ratio, optional vertical or horizontal divider, and automatic collapse to a stack on narrow terminals. Status `v0.8.0`.

## Purpose

Full-screen views frequently pair a list or tree on the left with a detail or preview pane on the right. SplitPane owns the sizing math, draws a subtle `dim` divider between panes, and stacks the panes vertically once the width falls below `stackBelow` (default `width.narrow`, 60 columns).

## Anatomy

```
Items            │ Detail
❯ SHOP-312       │ Retry a declined card
  SHOP-318       │ Status: In progress
```

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | divider and panes stay aligned without escape codes |
| ASCII glyph set | `|` replaces `│` and `-` replaces `─` |
| not a TTY, or `TERM=dumb` | static layout without escape codes |

## Cases

| Case | Shows |
| --- | --- |
| `horizontal` | side-by-side panes separated by a Unicode vertical rule at 80 columns |
| `stacked-narrow` | stacked panes separated by a horizontal rule at 40 columns |
| `ascii` | 7-bit ASCII divider |

## Not yet specified

Interactive pane resizing and styled focus-border rules.
