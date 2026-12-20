// One pattern frame, painted from the spec itself: the styled frame where one
// exists, else the plain one. Colours come from the token hex values, written as
// 24-bit escapes, so the terminal theme can't shift them. This is a spec render,
// not a kit render: it switches to the kits once shui and ink-ui have the
// pattern's components. Run through `npm run shots`, which captures each frame
// into docs/shots/patterns/<pattern>-<frame>.png.
//
//   node showcase/pattern.mjs <pattern> <frame> [columns]
import { existsSync, readFileSync } from "node:fs"

const root = new URL("../", import.meta.url)
const [pattern, frame, columns = "80"] = process.argv.slice(2)
if (!pattern || !frame) {
  console.error("usage: node showcase/pattern.mjs <pattern> <frame> [columns]")
  process.exit(2)
}

const tokens = JSON.parse(readFileSync(new URL("foundations/tokens.json", root)))
const hexByIndex = new Map()
for (const group of [tokens.color.roles, tokens.color.ink])
  for (const { ansi256, hex } of Object.values(group)) if (ansi256 != null) hexByIndex.set(ansi256, hex)
const background = tokens.color.backgrounds.dark.hex

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(";")
const sgr = (attrs) => {
  const codes = []
  for (const attr of attrs.split(" ")) {
    const [key, value] = attr.split("=")
    if (key === "b") codes.push("1")
    else codes.push(`${key === "fg" ? 38 : 48};2;${rgb(hexByIndex.get(+value) ?? background)}`)
  }
  return `\x1b[${codes.join(";")}m`
}

const frames = new URL(`patterns/${pattern}/frames/`, root)
const styled = new URL(`${frame}.${columns}.styled.txt`, frames)
const plain = new URL(`${frame}.${columns}.txt`, frames)
if (!existsSync(plain)) {
  console.error(`no frame ${pattern}/${frame} at ${columns} columns`)
  process.exit(1)
}
const source = readFileSync(existsSync(styled) ? styled : plain, "utf8").replace(/\n$/, "")
const painted = existsSync(styled)
  ? source.replace(/\{\/\}/g, "\x1b[0m").replace(/\{([^}]*)\}/g, (_, attrs) => sgr(attrs))
  : source

const label = `${sgr(`fg=${tokens.color.roles.muted.ansi256}`)}spec render · ${pattern} · ${frame}\x1b[0m`
process.stdout.write(`${label}\n\n${painted}\n`)
