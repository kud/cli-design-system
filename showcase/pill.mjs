// The pill, drawn by every kit side by side, from the spec's own cases.
// Each row is one variant; each column pair is shui and ink-ui in one
// configuration (Nerd Font, ASCII, NO_COLOR). Run through `npm run shots`,
// which captures this frame into docs/shots/pill.png.
import { execFileSync } from "node:child_process"
import { readdirSync, readFileSync } from "node:fs"
import { stripVTControlCharacters } from "node:util"
import React from "react"
import { renderToString } from "ink"
import { Pill, ThemeProvider, createTheme, detectEnvironment } from "@kud/ink-ui"

const root = new URL("../", import.meta.url)
const cases = new URL("components/pill/cases/", root)
const shuiDir = process.env.SHUI_DIR ?? new URL(".cache/shui", root).pathname
const spec = JSON.parse(readFileSync(new URL("implementations.json", root)))

const configs = [
  { glyphs: "nerd", colour: "ansi256", label: "Nerd Font" },
  { glyphs: "ascii", colour: "ansi256", label: "ASCII" },
  { glyphs: "nerd", colour: "none", label: "NO_COLOR" },
]

const frontMatter = (source) =>
  Object.fromEntries(
    (/^---\n([\s\S]*?)\n---/.exec(source)?.[1] ?? "")
      .split("\n")
      .map((line) => {
        const at = line.indexOf(":")
        return [line.slice(0, at).trim(), line.slice(at + 1).trim()]
      }),
  )

// One input per variant, in the order the spec's table lists them.
const order = [
  "success",
  "error",
  "warning",
  "info",
  "accent",
  "muted",
  "group",
]
const variants = order.map((variant) => {
  const file = readdirSync(cases).find((name) => name === `${variant}-nerd.md`)
  return frontMatter(readFileSync(new URL(file, cases), "utf8"))
})

const shui = ({ variant, text }, { glyphs, colour }) => {
  const env = { ...process.env, SHUI_ICONS: glyphs }
  if (colour === "none") {
    env.NO_COLOR = "1"
    delete env.FORCE_COLOR
  } else {
    env.FORCE_COLOR = "1"
    delete env.NO_COLOR
  }
  return execFileSync(
    "zsh",
    [
      "-fc",
      'source "$1"/shui.zsh; shift; shui "$@"',
      "_",
      shuiDir,
      "pill",
      variant,
      text,
    ],
    { env, encoding: "utf8" },
  )
}

const inkUi = ({ variant, text }, { glyphs, colour }) => {
  const theme =
    colour === "none"
      ? createTheme({ name: "plain", icons: glyphs })
      : createTheme({
          capabilities: { ...detectEnvironment(), colorLevel: colour },
          background: "dark",
          icons: glyphs,
        })
  return renderToString(
    React.createElement(
      ThemeProvider,
      { theme },
      React.createElement(Pill, { variant }, text),
    ),
  )
}

const width = (s) => stripVTControlCharacters(s).length
const pad = (s, n) => s + " ".repeat(Math.max(0, n - width(s)))
const dim = (s) => `\x1b[2m${s}\x1b[22m`
const bold = (s) => `\x1b[1m${s}\x1b[22m`

const label = 11
const cell = 11
const gap = "    "

const lines = []
lines.push(`  ${bold("pill")}  ${dim(`· cli-design-system ${spec.spec}`)}`)
lines.push("")
lines.push(
  "  " +
    pad("", label) +
    configs.map((c) => pad(dim(c.label), cell * 2)).join(gap),
)
lines.push(
  "  " +
    pad(dim("variant"), label) +
    configs
      .map(() => pad(dim("shui"), cell) + pad(dim("ink-ui"), cell))
      .join(gap),
)
lines.push("  " + dim("─".repeat(label + cell * 6 + gap.length * 2)))
for (const input of variants) {
  lines.push(
    "  " +
      pad(input.variant, label) +
      configs
        .map((c) => pad(shui(input, c), cell) + pad(inkUi(input, c), cell))
        .join(gap),
  )
}
lines.push("")
lines.push(`  ${dim("Same cases, same plain text, two kits: zsh and Ink.")}`)

process.stdout.write(lines.join("\n") + "\n")
