import { readFileSync, readdirSync, existsSync } from "node:fs"
import { renderParity } from "./parity.mjs"

const root = new URL("../", import.meta.url)
const read = (path) => readFileSync(new URL(path, root), "utf8")
const failures = []
const fail = (message) => failures.push(message)

const tokens = JSON.parse(read("foundations/tokens.json"))
const roles = JSON.parse(read("foundations/glyph-roles.json"))

const glyphsPath = new URL("node_modules/@kud/glyphs/glyphs.json", root)
if (!existsSync(glyphsPath)) fail("@kud/glyphs is not installed: run npm install")
else {
  const json = JSON.parse(readFileSync(glyphsPath, "utf8"))
  const names = new Set(Object.keys(json.glyphs ?? json))
  for (const [role, name] of Object.entries(roles.roles))
    if (!names.has(name)) fail(`glyph role ${role}: "${name}" is not in @kud/glyphs`)
}

const lightness = (hex) => {
  const channel = (i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const y = 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2)
  return y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : (24389 / 27) * y
}
const { roles: colorRoles, rules } = tokens.color
for (const [a, b] of rules.distinctByLightness) {
  const gap = Math.abs(lightness(colorRoles[a].hex) - lightness(colorRoles[b].hex))
  if (gap < rules.minLightnessGap) fail(`${a} and ${b} differ by L* ${gap.toFixed(1)}, under ${rules.minLightnessGap}`)
}
for (const state of Object.values(tokens.states)) {
  if (!colorRoles[state.color]) fail(`state colour "${state.color}" is not a colour role`)
  if (state.glyph && !roles.roles[state.glyph]) fail(`state glyph "${state.glyph}" is not a glyph role`)
}

const frontMatter = (text, file) => {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text)
  if (!match) { fail(`${file}: no front-matter`); return {} }
  return Object.fromEntries(match[1].split("\n").map((line) => line.split(/:\s*/, 2)))
}

for (const component of readdirSync(new URL("components/", root))) {
  const dir = `components/${component}/cases/`
  if (!existsSync(new URL(`components/${component}/spec.md`, root))) fail(`${component}: no spec.md`)
  const seen = new Map()
  for (const file of readdirSync(new URL(dir, root)).filter((f) => f.endsWith(".md"))) {
    const name = file.slice(0, -3)
    const props = frontMatter(read(dir + file), dir + file)
    for (const key of ["colour", "glyphs", "ground"]) if (!props[key]) fail(`${dir}${file}: missing ${key}`)
    const plainPath = `${dir}${name}.80.txt`
    if (!existsSync(new URL(plainPath, root))) { fail(`${plainPath}: missing`); continue }
    const plain = read(plainPath)
    if (!plain.endsWith("\n") || plain.endsWith("\n\n")) fail(`${plainPath}: must end with exactly one newline`)
    const env = `${props.colour}/${props.glyphs}/${props.ground}`
    const key = `${env}:${plain}`
    if (seen.has(key)) fail(`state collision in ${component}: ${seen.get(key)} and ${name} print the same plain text`)
    seen.set(key, name)
    const styledPath = `${dir}${name}.80.styled.txt`
    if (existsSync(new URL(styledPath, root))) {
      const styled = read(styledPath).replace(/\n$/, "")
      if (!/^(\{(fg=\d+)?( ?bg=\d+)?( ?b)?\}[^{}]*\{\/\}|[^{}]+)+$/.test(styled)) fail(`${styledPath}: not valid run notation`)
      if (styled.replace(/\{[^}]*\}/g, "") !== plain.replace(/\n$/, "")) fail(`${styledPath}: its text differs from the plain case`)
    }
  }
}

if (read("docs/parity.md") !== renderParity()) fail("docs/parity.md is stale: run npm run parity")

if (failures.length) {
  for (const message of failures) console.error(`✗ ${message}`)
  process.exit(1)
}
console.log("✓ spec checks pass")
