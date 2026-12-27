# Quote

A fenced block for foreign text: another agent's message, a log excerpt, a model reply. Status `v0.8.0`.

## Purpose

Reach for a quote whenever the screen shows words that do not belong to the app itself. Consumers used to fake a fence with a prefix string, which drops the gutter the moment a line wraps. Drawing the gutter as a left border keeps every wrapped row inside the fence.

## Anatomy

```
  ┆ <label>
  ┆ <body line 1>
  ┆ <body line 2>
```

| Part | Value |
| --- | --- |
| indent | `spacing.sm`, two cells |
| gutter | left border drawn in `dim` (`┆` in Unicode, `:` in ASCII) |
| `label` | optional; first line inside the gutter, in `dim` |
| body | one or more lines, wrapped inside the gutter, in `secondary` |

Quote does not sanitise untrusted text; stripping escape sequences belongs to the caller.

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | same gutter and text, no escape codes |
| ASCII glyph set | `:` replaces `┆` on every row |
| not a TTY, or `TERM=dumb` | plain text with the gutter intact, no escape codes |

## Cases

| Case | Shows |
| --- | --- |
| `labelled` | multi-line quote with an optional dim label |
| `plain` | unlabelled quote under `NO_COLOR` |
| `ascii` | ASCII `:` gutter on every row |

## Not yet specified

Styled run cases and light-ground cases.
