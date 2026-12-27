# Help

The shared `--help` and usage layout for both shell (`shui usage`) and Node (`@kud/ink-ui` `Help` / `renderHelp`) CLIs. Status `v0.8.0`.

## Purpose

Every tool declares its help once and prints the same structure: a one-line title (`name · summary`), followed by `Usage` (direct and interactive forms), `Commands`, `Options` (ending with `-h, --help  show this help` unless opted out), `Examples`, optional caller groups, and an optional `See` footer.

## Anatomy

```
tmp · temporary file manager

Usage
  direct       tmp <command> [options]
  interactive  tmp · opens a picker

Commands
  open        open tmp folder in Finder
  clean       move all contents to trash

Options
  -y, --yes   do not ask
  --dry-run   list what would be trashed, touch nothing
  -h, --help  show this help

Examples
  tmp clean --dry-run · list what would be trashed
  tmp prune --older 14

See ambre tools --help
```

- Indent is 2 cells; the term column sizes to the widest term in each section with a floor of 10 cells and a 2-space gap.
- Descriptions wrap with a hanging indent to the terminal width (default 80) and stop wrapping when fewer than 20 columns remain.

## Degradation

| Condition | Output |
| --- | --- |
| `NO_COLOR`, or colour depth `none` | same layout and text, no escape codes |
| ASCII glyph set | `-` replaces `·` in title, interactive note, and example notes |
| not a TTY, or `TERM=dumb` | plain text at 80 columns unless width is specified |

## Cases

| Case | Shows |
| --- | --- |
| `full` | complete help screen at 80 columns in Unicode |
| `full-ascii` | complete help screen with 7-bit ASCII separators |
| `wrap-44` | hanging-indent description wrapping at 44 columns |

## Not yet specified

Styled run cases and light-ground token alignment for the heading hue.
