# Empty state

A list, body, or search view that came back with nothing to show. Status `v0.8.0`.

## Purpose

An empty result is not an error (use Alert for failures). EmptyState confirms what came back empty in bright text behind a muted info glyph, repeats the scope or filter in `muted` so the reader can verify the query, and optionally displays key hints via FooterHints without binding any keys itself.

## Anatomy

```
ℹ Nothing open.

  repo:acme/web · is:open

  r retry  / filter
```

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | plain text with the info glyph and blank line separation |
| ASCII glyph set | `i` replaces `ℹ` |
| not a TTY, or `TERM=dumb` | same plain text without escape codes; hints remain static text |

## Cases

| Case | Shows |
| --- | --- |
| `with-hints` | title, muted scope detail, and footer hints |
| `ascii` | 7-bit ASCII info glyph |

## Not yet specified

Styled run cases and narrow-width hint wrapping.
