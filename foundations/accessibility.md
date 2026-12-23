# Accessibility

A command-line tool is used by people who can't tell red from green, who read through a screen reader, who turn motion off, who never touch a mouse, and who run it in a narrow pane. Each rule below says what the spec requires and how `npm test` checks it, where it can.

## Contrast

Every text colour role reaches WCAG 2.2 AA, 4.5:1, against the reference background of each ground in `tokens.json` (`color.backgrounds`). Every pill ink reaches 4.5:1 on its fill. `track`, `trackHighlight` and `selection` are surfaces, not text, and are left out.

- A full-screen bar (the title row at the top, the key hints at the bottom) draws its text on `track`, not on the ground, so it has its own pair: `bar` 252 for the title and the keys, `barMuted` 247 for the words between them (`move`, `quit`) and the steps not yet reached. Both reach 4.5:1 on `track`, measured on its hex and on index 236's fixed `#303030`: `bar` 8.4:1, `barMuted` 4.8:1. `dim` 245 is 3.7:1 there and never goes on a bar (`rules.contrast.onTrack`).
- `text` 252 is the ink of inked bold (`emphasis.inkedBold`), 10.6:1 on the dark ground. Bare bold stays the default; inked bold is how a tool keeps a terminal's bold colour off a word when it chooses to.

- The dark ground (`#1E1E2E`) is enforced. The light ground (`#FFFFFF`) is declared and reported, not enforced, until the roles have light values.
- The three text greys are three distinct steps from the fixed 256-colour grey ramp, never palette index 8, which themes repaint: `secondary` 250 (8.6:1), `muted` 247 (6.1:1), `dim` 245 (4.8:1) on the dark ground.
- Every pill fill takes black ink: on these fills white stays under 4.5:1.
- At 256 colours, roles, inks and fills never use indices 0 to 15; they use 16 to 255. Those sixteen are the terminal palette, which themes repaint, so a ratio measured on their nominal hex is not what the reader sees: under Catppuccin Mocha palette 0 is `#45475A`, and black ink drawn from it falls to 2.9:1 on the `error` fill. Black ink is index 16 and white ink index 231, the fixed cube's `#000000` and `#FFFFFF`. The 16-colour depth keeps 0 to 15, since that depth is the palette.
- A pair under the threshold either fails the check or sits in `rules.contrast.waivers`, named, with its ratio, as an open decision. A waiver that starts passing fails the check too, so it can't outlive its reason.
- At the 16-colour depth the hues come from the user's own theme, so the spec can't know them. Roles at that depth have to stay readable whatever the hue turns out to be, which is one more reason a glyph and a word always carry the state.

Checked: ratios are computed from the hex values in `tokens.json`, the bar pair on `track` included; every 256-colour index in roles, inks, styled cases and styled frames is 16 to 255; an ink's hex is the fixed value of its index.

## Colour independence

No state is told by hue alone. Each is a glyph, a word and a colour, in that order. Output has to read the same under `NO_COLOR`, on a monochrome terminal and under colour-blind palettes. Pairs that deuteranopia and protanopia collapse, `success` and `error` first, also differ in glyph (`✓`, `✗`), in word (`done`, `failed`) and in lightness (`rules.distinctByLightness`). `accent` and `warning` are the second pair: an orange and an amber read as one colour to many readers, so `warning` is the light yellow 220 (L\* 86.9 against the accent's 69.5), and at 16 colours `warning` is bright yellow (11) where `accent` is yellow (3).

Checked: the lightness gap, and that each pair has two different 16-colour indices; state collisions in cases; pattern frames that change under `NO_COLOR` have a `-no-color` twin.

## Screen readers and plain output

- Without a TTY, or with `TERM=dumb`, there is no spinner and no redraw: one final line instead of a stream of frames.
- Box-drawing and decorative glyphs have an ASCII fallback and never carry meaning alone. A rule is furniture; a tick is a glyph and a word.
- Errors are written as words, in reading order: what failed, why, what to run, the raw cause.

Checked: every component spec's `## Degradation` covers `NO_COLOR`, `ASCII` and no `TTY`; every pattern declares its `non-tty` frames.

## Motion

Honour `NO_MOTION` and `REDUCE_MOTION`. Nothing flashes or blinks. Animation is never the only sign of progress: a step in flight also has a word or a count beside it (`2 of 3`), and the final frame says what happened.

## Keyboard

Every interactive pattern (picker, confirm, any full screen) works from the keyboard alone, shows its keys in a key-hints footer, has a visible focus that does not rely on colour (pointer glyph and bold), and always has a way out (`esc`, `q`, `ctrl-c`). A full screen restores the terminal on exit, whatever the key, and prints a receipt inline.

Checked: an interactive pattern declares `keyboard` and has a `## Keyboard` section; a component in the Input group of the parity matrix has one in its spec.

## Layout

Works at 40 columns. Respects the terminal's width rather than assuming 80. Never truncates meaning silently: a cut is marked with `…`, and what gives way first is decided in the spec, not by the terminal.

Checked: frames stay within the column count in their name.

## Language

Plain words. An error says what happened and what to do next, and the next command can be copied as is. No jargon the reader has to look up to act.

## Where the kits stand

The parity matrix in [`docs/parity.md`](../docs/parity.md) has an Accessibility column with each kit's known gaps. `not audited` means nobody has checked yet.
