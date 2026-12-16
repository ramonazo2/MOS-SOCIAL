import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
import ts from "typescript"

const source = await readFile(new URL("../templates/canvasDrawing.ts", import.meta.url), "utf8")
const javascript = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
}).outputText
const drawing = await import(`data:text/javascript;base64,${Buffer.from(javascript).toString("base64")}`)

function cssStyle(overrides = {}) {
  const properties = {
    "--headline-size": "12%",
    "--headline-max-height": "56%",
    "--headline-min-size": "52px",
    "--headline-line-height": "1.12",
    "--headline-letter-spacing": "0px",
    ...overrides,
  }
  return {
    getPropertyValue: (name) => properties[name] ?? "",
    color: "#fff",
    fontStyle: "normal",
    fontWeight: "400",
    fontFamily: '"Open Sans:Regular", sans-serif',
  }
}

function canvasContext() {
  const stack = []
  return {
    calls: [],
    font: "10px sans-serif",
    fillStyle: "#000",
    letterSpacing: "0px",
    textBaseline: "alphabetic",
    save() {
      stack.push({ font: this.font, fillStyle: this.fillStyle, letterSpacing: this.letterSpacing, textBaseline: this.textBaseline })
    },
    restore() { Object.assign(this, stack.pop()) },
    measureText(text) {
      return { width: Array.from(text).length * Number(this.font.match(/([\d.]+)px/)[1]) * .5 }
    },
    fillText(...args) { this.calls.push({ type: "text", font: this.font, color: this.fillStyle, args }) },
    fillRect(...args) { this.calls.push({ type: "rect", color: this.fillStyle, args }) },
  }
}

test("headline CSS controls exported font, color, and sizing", (t) => {
  const previous = globalThis.getComputedStyle
  t.after(() => { globalThis.getComputedStyle = previous })
  const styles = cssStyle({ "--headline-size": "15%", "--headline-letter-spacing": "-1px" })
  styles.color = "rgb(255, 0, 0)"
  styles.fontWeight = "500"
  globalThis.getComputedStyle = () => styles

  const style = drawing.readHeadlineStyle({}, 1080)
  assert.equal(style.size, 162)
  assert.equal(style.maxHeight, 604.8)
  assert.equal(style.letterSpacing, "-1px")
  const context = canvasContext()
  assert.deepEqual(drawing.drawHeadlineWithCta(context, "Headline", "Learn more", 80, 405, 880, 1080, 1350, style), [])
  const headline = context.calls.find((call) => call.type === "text" && call.args[0] === "Headline")
  assert.match(headline.font, /500 162px/)
  assert.equal(headline.color, "rgb(255, 0, 0)")
})

test("headline fits more than three lines and wraps long words without overlapping CTA", (t) => {
  const previous = globalThis.getComputedStyle
  t.after(() => { globalThis.getComputedStyle = previous })
  globalThis.getComputedStyle = () => cssStyle()
  const style = drawing.readHeadlineStyle({}, 1080)
  for (const height of [1080, 1350, 1920]) {
    const context = canvasContext()
    const top = height * .3
    const warnings = drawing.drawHeadlineWithCta(context, "One\nTwo\nThree\nFour", "Learn more", 80, top, 880, 1080, height, style)
    assert.deepEqual(warnings, [])
    const lines = context.calls.filter((call) => call.type === "text")
    assert.equal(lines.length, 5)
    const size = Number(lines[0].font.match(/([\d.]+)px/)[1])
    const maxHeight = Math.min(style.maxHeight, height - top - 1080 * (.035 + .088 + .074))
    assert.ok(size * style.lineHeight * 4 <= maxHeight)
    assert.ok(size === style.size || (size + 1) * style.lineHeight * 4 > maxHeight)
    const cta = context.calls.find((call) => call.type === "rect" && call.color === "#d9de90")
    assert.ok(cta.args[1] >= lines[3].args[2] + size * style.lineHeight)
    assert.ok(cta.args[1] + cta.args[3] <= height - 1080 * .074 + .001)

    const longWordContext = canvasContext()
    const word = `max${"x".repeat(35)}`
    assert.deepEqual(drawing.drawHeadlineWithCta(longWordContext, `Headline three lines ${word}`, "Learn more", 80, top, 880, 1080, height, style), [])
    const wordLines = longWordContext.calls.filter((call) => call.type === "text").slice(0, -1)
    assert.equal(wordLines.map((call) => call.args[0]).join("").replace(/\s/g, ""), `Headlinethreelines${word}`)
    assert.ok(Number(wordLines[0].font.match(/([\d.]+)px/)[1]) > 100)
  }
})

test("invalid headline CSS is reported", (t) => {
  const previous = globalThis.getComputedStyle
  t.after(() => { globalThis.getComputedStyle = previous })
  globalThis.getComputedStyle = () => cssStyle({ "--headline-size": "invalid" })
  assert.throws(() => drawing.readHeadlineStyle({}, 1080), /Invalid --headline-size/)
})

test("official statement uses shared headline styling and flows supporting copy beneath it", (t) => {
  const previous = globalThis.getComputedStyle
  t.after(() => { globalThis.getComputedStyle = previous })
  globalThis.getComputedStyle = () => cssStyle({ "--headline-size": "15%", "--headline-letter-spacing": "-5px" })
  const style = drawing.readHeadlineStyle({}, 1080)
  const context = canvasContext()
  const top = 1350 * .3
  const colors = { body: "#fff", divider: "#f0be10" }
  const warnings = drawing.drawHeadlineWithBody(context, "One\nTwo\nThree\nFour", "Supporting copy", 80, top, 880, 1080, 1350, style, colors)
  assert.deepEqual(warnings, [])
  const text = context.calls.filter((call) => call.type === "text")
  assert.equal(text.length, 5)
  const headlineSize = Number(text[0].font.match(/([\d.]+)px/)[1])
  assert.ok(headlineSize > 100 && headlineSize <= style.size)
  const headlineBottom = text[3].args[2] + headlineSize * style.lineHeight
  const divider = context.calls.find((call) => call.type === "rect" && call.color === "#f0be10")
  assert.ok(divider.args[1] >= headlineBottom)
  assert.ok(text[4].args[2] > divider.args[1])
  assert.ok(text[4].args[2] - headlineBottom <= 1080 * .035 + .001)
  assert.ok(text[4].args[2] + 48 * 1.4 <= 1350 - 1080 * .074)

  const emptyBody = canvasContext()
  assert.deepEqual(drawing.drawHeadlineWithBody(emptyBody, "Headline", "", 80, top, 880, 1080, 1350, style, colors), [])
  assert.ok(!emptyBody.calls.some((call) => call.type === "rect"))
})

test("official statement reports overflow without overlapping content", (t) => {
  const previous = globalThis.getComputedStyle
  t.after(() => { globalThis.getComputedStyle = previous })
  globalThis.getComputedStyle = () => cssStyle()
  const style = drawing.readHeadlineStyle({}, 1080)
  const longHeadline = canvasContext()
  const colors = { body: "#fff", divider: "#f0be10" }
  const headlineWarnings = drawing.drawHeadlineWithBody(longHeadline, "x".repeat(1000), "Supporting copy", 80, 405, 880, 1080, 1350, style, colors)
  assert.match(headlineWarnings[0], /Headline is too long/)
  assert.ok(!longHeadline.calls.some((call) => call.type === "text" && call.args[0] === "Supporting copy"))

  const longBody = canvasContext()
  const bodyWarnings = drawing.drawHeadlineWithBody(longBody, "Headline", "support ".repeat(1000), 80, 405, 880, 1080, 1350, style, colors)
  assert.match(bodyWarnings[0], /Supporting copy is too long/)
})

test("light and photo statements keep their palette and fit below the photo strip", (t) => {
  const previous = globalThis.getComputedStyle
  t.after(() => { globalThis.getComputedStyle = previous })
  const styles = cssStyle()
  styles.color = "#263d40"
  globalThis.getComputedStyle = () => styles
  const style = drawing.readHeadlineStyle({}, 1080)

  for (const [top, divider] of [[405, "#f0be10"], [675, "#80b22f"]]) {
    const context = canvasContext()
    const colors = { body: "#4f5858", divider }
    const warnings = drawing.drawHeadlineWithBody(context, "One\nTwo\nThree", "Supporting copy", 80, top, 880, 1080, 1350, style, colors)
    assert.deepEqual(warnings, [])
    const text = context.calls.filter((call) => call.type === "text")
    assert.equal(text[0].color, "#263d40")
    assert.equal(text[3].color, "#4f5858")
    assert.equal(text[0].args[2], top)
    assert.ok(context.calls.some((call) => call.type === "rect" && call.color === divider))
    const headlineSize = Number(text[0].font.match(/([\d.]+)px/)[1])
    assert.ok(text[3].args[2] >= text[2].args[2] + headlineSize * style.lineHeight)
    assert.ok(text[3].args[2] + 48 * 1.4 <= 1350 - 1080 * .074)
  }
})
