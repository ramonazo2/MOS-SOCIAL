import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
import vm from "node:vm"
import ts from "typescript"

const properties = {
  "--headline-size": "12%",
  "--headline-max-height": "56%",
  "--headline-min-size": "52px",
  "--headline-line-height": "1.12",
  "--headline-letter-spacing": "-5px",
}

class TestImage {
  naturalWidth = 4062
  naturalHeight = 1274
  set src(value) {
    this.path = value
    queueMicrotask(() => this.onload())
  }
}

const fontLoads = []
const environment = {
  Image: TestImage,
  CSS: { supports: () => true },
  document: {
    fonts: { ready: Promise.resolve(), load: async (font) => { fontLoads.push(font); return [] } },
    createElement: (tag) => {
      assert.equal(tag, "canvas")
      return createCanvas()
    },
  },
  getComputedStyle: (canvas) => ({
    length: Object.keys(canvas.properties ?? {}).length,
    item: (index) => Object.keys(canvas.properties ?? {})[index],
    getPropertyValue: (name) => canvas.properties?.[name] ?? (name === "--photo-copy-top" && canvas.format === "story" ? "58%" : name === "--photo-copy-top" && canvas.format === "landscape" ? "40%" : properties[name] ?? ({
      "--photo-copy-top": "55%", "--photo-headline-gap": "24px", "--photo-copy-gap": "24px", "--photo-bottom-margin": "80px",
      "--photo-divider-width": "248px", "--photo-divider-height": "8px", "--photo-divider-color": "#d9de90",
      "--photo-copy-left": "7.4%", "--photo-copy-width": "81.5%", "--photo-gradient-start": "35%", "--photo-gradient-opacity": ".76", "--photo-overlay-opacity": ".16",
      "--copy-headline-size": canvas.format === "landscape" ? "64px" : "",
      "--copy-headline-min-size": canvas.format === "landscape" ? "40px" : "",
      "--copy-supporting-copy-size": canvas.format === "landscape" ? "36px" : "",
      "--copy-eyebrow-size": canvas.format === "landscape" ? "28px" : "",
    })[name] ?? ""),
    color: canvas.backgroundId === "deep-gray" || canvas.backgroundId === "gray-green" ? "#fff" : "#263d40",
    fontStyle: "normal",
    fontWeight: "400",
    fontFamily: '"Open Sans:Regular", sans-serif',
  }),
}

async function loadModule(path, imports = {}) {
  const source = (await readFile(new URL(path, import.meta.url), "utf8"))
    .replace("import.meta.env.BASE_URL", '"/"')
  const javascript = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
  }).outputText
  const exports = {}
  vm.runInNewContext(javascript, {
    ...environment,
    exports,
    require: (name) => {
      if (!(name in imports)) throw new Error(`Unexpected import: ${name}`)
      return imports[name]
    },
  })
  return exports
}

const data = await loadModule("../templates/data.ts")
const drawing = await loadModule("../templates/canvasDrawing.ts")
const renderer = await loadModule("../templates/renderCanvas.ts", {
  "./data": data,
  "./canvasDrawing": drawing,
})

function createCanvas(format = "portrait") {
  const stack = []
  const context = {
    calls: [],
    font: "10px sans-serif",
    fillStyle: "#000",
    letterSpacing: "0px",
    textBaseline: "alphabetic",
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    save() {
      stack.push({ font: this.font, fillStyle: this.fillStyle, letterSpacing: this.letterSpacing, textBaseline: this.textBaseline, globalAlpha: this.globalAlpha, globalCompositeOperation: this.globalCompositeOperation })
    },
    restore() { Object.assign(this, stack.pop()) },
    measureText(text) {
      return { width: Array.from(text).length * Number(this.font.match(/([\d.]+)px/)?.[1] ?? 10) * .5 }
    },
    fillText(...args) { this.calls.push({ type: "text", font: this.font, color: this.fillStyle, baseline: this.textBaseline, args }) },
    fillRect(...args) { this.calls.push({ type: "fill", color: this.fillStyle, composition: this.globalCompositeOperation, alpha: this.globalAlpha, args }) },
    drawImage(...args) { this.calls.push({ type: "image", composition: this.globalCompositeOperation, args }) },
    getImageData() { return { data: new Uint8ClampedArray([0, 0, 0, 26, 0, 0, 0, 13, 0, 0, 0, 0]) } },
    putImageData(image) { this.calls.push({ type: "pixels", alpha: [image.data[3], image.data[7], image.data[11]] }) },
    clearRect() {},
    beginPath() {},
    rect(...args) { this.calls.push({ type: "clip-rect", args }) },
    clip() {},
    translate() {},
    arc() {},
    fill() {},
    moveTo() {},
    lineTo() {},
    closePath() {},
    createLinearGradient(...args) {
      const gradient = { args, stops: [], addColorStop(offset, color) { this.stops.push([offset, color]) } }
      this.calls.push({ type: "gradient", gradient })
      return gradient
    },
  }
  return { context, format, getContext: () => context }
}

test("photo statement keeps its shared headline and photo strip", async () => {
  const template = data.templates.find((item) => item.id === "text-photo")
  const canvas = createCanvas()
  const warnings = await renderer.renderCanvas({
    canvas,
    activeSlide: 0,
    carouselSlides: data.createCarouselSlides(),
    content: { ...data.initialContent, ...template.defaults },
    format: "portrait",
    meta: data.formatMeta.portrait,
    statementBackground: data.statementBackgrounds[0],
    template,
    isCurrent: () => true,
  })
  assert.equal(warnings.length, 0)
  const text = canvas.context.calls.filter((call) => call.type === "text")
  assert.equal(text[0].color, "#263d40")
  assert.equal(text[0].args[2], 675)
  assert.ok(text.some((call) => call.color === "#4f5858"))
  assert.ok(text.at(-1).args[2] < 1350 - 1080 * .074)

  const clip = canvas.context.calls.find((call) => call.type === "clip-rect")
  assert.deepEqual(clip.args, [0, 0, 1080, 540])
  assert.ok(canvas.context.calls.some((call) => call.type === "image" && call.args[0].path.endsWith("photo-operation.jpg")))
})

test("merged photo statement renders optional fields independently in each format", async () => {
  const photoTemplates = data.templates.filter((item) => item.category === "photo")
  assert.deepEqual(Array.from(photoTemplates, (item) => item.id), ["photo-body", "photo-partner", "photo-card"])
  const template = photoTemplates[0]
  for (const format of template.formats) {
    for (const [eyebrow, body] of [["", ""], ["Campaign", ""], ["", "Supporting copy"], ["Campaign", "Supporting copy"]]) {
      const canvas = createCanvas(format)
      const warnings = await renderer.renderCanvas({
        canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
        content: { ...data.initialContent, ...template.defaults, eyebrow, headline: "A clear statement", body },
        format, meta: data.formatMeta[format], statementBackground: data.statementBackgrounds[0], template, isCurrent: () => true,
      })
      assert.equal(warnings.length, 0, `${format}: ${eyebrow}, ${body}`)
      const text = canvas.context.calls.filter((call) => call.type === "text")
      const title = text.find((call) => call.args[0] === "A clear statement")
      const eyebrowText = text.find((call) => call.args[0] === "Campaign")
      const bodyText = text.find((call) => call.args[0] === "Supporting copy")
      assert.ok(title)
      assert.equal(Boolean(eyebrowText), Boolean(eyebrow))
      assert.equal(Boolean(bodyText), Boolean(body))
      if (eyebrowText) assert.ok(eyebrowText.args[2] < title.args[2])
      if (bodyText) {
        const headlineSize = Number(title.font.match(/([\d.]+)px/)[1])
        const bodySize = Number(bodyText.font.match(/([\d.]+)px/)[1])
        assert.ok(bodyText.args[2] >= title.args[2] + headlineSize * 1.2)
        assert.ok(bodyText.args[2] + bodySize * 1.4 <= data.formatMeta[format].height - 80 * data.formatMeta[format].width / 1080 + .001)
      }
    }
  }
})

test("photo statement reports oversized optional copy rather than overlapping the headline", async () => {
  const template = data.templates.find((item) => item.id === "photo-body")
  const canvas = createCanvas()
  const warnings = await renderer.renderCanvas({
    canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
    content: { ...data.initialContent, eyebrow: "", headline: "Headline", body: "support ".repeat(1000) },
    format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, isCurrent: () => true,
  })
  assert.match(warnings.join(" "), /Supporting copy is too long/)
})

test("photo statement uses its CSS typography and layout settings in the rendered canvas", async () => {
  const template = data.templates.find((item) => item.id === "photo-body")
  const canvas = createCanvas()
  canvas.properties = {
    "--photo-copy-top": "45%", "--photo-copy-left": "10%", "--photo-copy-gap": "50px",
    "--photo-gradient-start": "25%", "--photo-gradient-opacity": ".5", "--photo-overlay-opacity": ".2",
    "--copy-headline-size": "120px", "--copy-headline-color": "tomato",
    "--copy-supporting-copy-size": "40px", "--copy-supporting-copy-color": "yellow",
  }
  const warnings = await renderer.renderCanvas({
    canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
    content: { ...data.initialContent, eyebrow: "", headline: "Headline", body: "Supporting copy" },
    format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, isCurrent: () => true,
  })
  assert.equal(warnings.length, 0)
  const title = canvas.context.calls.find((call) => call.type === "text" && call.args[0] === "Headline")
  const body = canvas.context.calls.find((call) => call.type === "text" && call.args[0] === "Supporting copy")
  assert.match(title.font, /120px/)
  assert.equal(title.color, "tomato")
  assert.equal(title.args[1], 108)
  assert.equal(title.args[2], 1350 * .45 + 24)
  assert.match(body.font, /40px/)
  assert.equal(body.color, "yellow")
  assert.equal(body.args[2], title.args[2] + 120 * 1.2 + 50)
  const gradient = canvas.context.calls.find((call) => call.type === "gradient").gradient
  assert.equal(gradient.args[1], 1350 * .25)
  assert.equal(gradient.stops[1][1], "rgba(0,0,0,0.5)")
  assert.ok(canvas.context.calls.some((call) => call.type === "fill" && call.color === "rgba(0,0,0,0.2)"))
})

test("individual template text overrides do not affect another canvas and invalid values are reported", async () => {
  const template = data.templates.find((item) => item.id === "photo-partner")
  const render = (canvas) => renderer.renderCanvas({
    canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
    content: { ...data.initialContent, headline: "Headline", body: "Partner details" },
    format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, isCurrent: () => true,
  })
  const customized = createCanvas()
  customized.properties = { "--copy-headline-size": "80px", "--copy-headline-color": "tomato", "--copy-headline-y-offset": "20px", "--copy-headline-font-family": '"Open Sans:Medium"', "--copy-headline-font-weight": "500" }
  const standard = createCanvas()
  await render(customized)
  await render(standard)
  const headline = (canvas) => canvas.context.calls.find((call) => call.type === "text" && call.args[0] === "Headline")
  assert.match(headline(customized).font, /80px/)
  assert.equal(headline(customized).color, "tomato")
  assert.match(headline(customized).font, /500 80px "Open Sans:Medium"/)
  assert.ok(fontLoads.includes('500 16px "Open Sans:Medium"'))
  assert.equal(headline(customized).args[2], headline(standard).args[2] + 20)
  assert.match(headline(standard).font, /96px/)
  customized.properties["--copy-headline-size"] = "large"
  await assert.rejects(render(customized), /Invalid --copy-headline-size/)
})

test("the CSS text bridge renders every existing template", async () => {
  for (const template of data.templates) {
    const slides = data.createCarouselSlides()
    const indices = template.kind === "carousel" ? [0, 1, slides.length - 1] : [0]
    for (const activeSlide of indices) {
      const canvas = createCanvas()
      await renderer.renderCanvas({
        canvas, activeSlide, carouselSlides: slides,
        content: { ...data.initialContent, ...template.defaults },
        format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, isCurrent: () => true,
      })

      assert.ok(canvas.context.calls.some((call) => call.type === "text"), template.id)
    }
  }
})

test("available templates have usable default portrait previews", async () => {
  const enabled = new Set(data.categories.filter((category) => !category.comingSoon).map((category) => category.id))
  for (const template of data.templates.filter((item) => enabled.has(item.category))) {
    const canvas = createCanvas()
    const warnings = await renderer.renderCanvas({
      canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
      content: { ...data.initialContent, ...template.defaults },
      format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, isCurrent: () => true,
    })
    assert.equal(warnings.length, 0, `${template.name}: ${warnings.join(" ")}`)
  }
})

test("merged statement renders each approved background with its matching multiply pattern", async () => {
  const statements = data.templates.filter((item) => item.category === "text" && item.id === "text-heavy")
  assert.equal(statements.length, 1)
  assert.ok(!data.templates.some((item) => item.id === "text-light"))
  assert.match(await readFile(new URL("../public/assets/social/pattern-dark.svg", import.meta.url), "utf8"), /opacity="0\.1"/)
  const template = statements[0]
  for (const background of data.statementBackgrounds) {
    const canvas = createCanvas()
    canvas.backgroundId = background.id
    const warnings = await renderer.renderCanvas({
      canvas,
      activeSlide: 0,
      carouselSlides: data.createCarouselSlides(),
      content: { ...data.initialContent, ...template.defaults },
      format: "portrait",
      meta: data.formatMeta.portrait,
      statementBackground: background,
      template,
      isCurrent: () => true,
    })
    assert.equal(warnings.length, 0)
    assert.ok(canvas.context.calls.some((call) => call.type === "fill" && call.color === background.color))
    const pattern = canvas.context.calls.find((call) => call.type === "image" && call.args[0].context)
    assert.equal(pattern.composition, "multiply")
    const mask = pattern.args[0].context.calls
    assert.ok(mask.some((call) => call.type === "image" && call.args[0].path.endsWith("pattern-dark.svg")))
    assert.ok(mask.some((call) => call.type === "fill" && call.composition === "source-in" && call.color === background.color && call.alpha === 1))
    const adjustedPixels = mask.find((call) => call.type === "pixels")
    if (background.id === "off-white") assert.deepEqual(adjustedPixels.alpha, [128, 64, 0])
    else assert.equal(adjustedPixels, undefined)
    const text = canvas.context.calls.filter((call) => call.type === "text")
    assert.equal(text[0].color, background.id === "off-white" ? "#263d40" : "#fff")
    assert.ok(text.some((call) => call.color === background.bodyColor))
  }
})
