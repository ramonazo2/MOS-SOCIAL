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
    if (value.includes("partner-logo-tall")) {
      this.naturalWidth = 100
      this.naturalHeight = 200
    }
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
      "--photo-card-left": "7.4%", "--photo-card-width": "81.5%", "--photo-card-top": "51%", "--photo-card-height": "36%", "--photo-card-color": "#80b22f",
      "--photo-card-inset": "42px", "--photo-card-headline-top": "72px", "--photo-card-headline-height": "40%", "--photo-card-copy-gap": "12px",
      "--photo-card-cta-bottom": "36px", "--photo-card-cta-width": "570px", "--photo-card-cta-height": "72px", "--photo-card-cta-text-x": "65px", "--photo-card-cta-text-y": "47px", "--photo-card-cta-text-width": "520px", "--photo-card-cta-color": "#d9de90",
      "--photo-partner-detail-gap": "24px",
      "--copy-headline-min-size": "52px", "--copy-supporting-copy-size": "48px", "--copy-supporting-copy-min-size": "28px",
      "--copy-headline-size": canvas.format === "landscape" ? "64px" : "",
      "--copy-headline-min-size": canvas.format === "landscape" ? "40px" : "",
      "--copy-supporting-copy-size": canvas.format === "landscape" ? "36px" : "",
      "--copy-eyebrow-size": canvas.format === "landscape" ? "28px" : "",
    })[name] ?? ""),
    color: canvas.textColor ?? (canvas.backgroundId === "deep-gray" || canvas.backgroundId === "gray-green" ? "#fff" : "#263d40"),
    fontStyle: canvas.fontStyle ?? "normal",
    fontWeight: canvas.fontWeight ?? "400",
    fontFamily: canvas.fontFamily ?? '"Open Sans:Regular", sans-serif',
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
    fillText(...args) { this.calls.push({ type: "text", font: this.font, color: this.fillStyle, letterSpacing: this.letterSpacing, baseline: this.textBaseline, args }) },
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
  const canvas = { context, format, getContext: () => context }
  context.canvas = canvas
  return canvas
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
  const template = data.templates.find((item) => item.id === "photo-card")
  const render = (canvas) => renderer.renderCanvas({
    canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
    content: { ...data.initialContent, headline: "Headline", body: "Partner details", cta: "Learn more at mosaicco.com" },
    format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, isCurrent: () => true,
  })
  const customized = createCanvas()
  customized.properties = { "--copy-headline-size": "80px", "--copy-headline-color": "tomato", "--copy-headline-y-offset": "20px", "--copy-headline-font-family": '"Open Sans:Medium"', "--copy-headline-font-weight": "500", "--copy-supporting-copy-color": "yellow", "--copy-call-to-action-color": "black", "--photo-card-color": "#334455", "--photo-card-cta-color": "orange", "--photo-card-height": "40%" }
  const standard = createCanvas()
  await render(customized)
  await render(standard)
  const headline = (canvas) => canvas.context.calls.find((call) => call.type === "text" && call.args[0] === "Headline")
  assert.match(headline(customized).font, /80px/)
  assert.equal(headline(customized).color, "tomato")
  assert.match(headline(customized).font, /500 80px "Open Sans:Medium"/)
  assert.ok(fontLoads.includes('500 16px "Open Sans:Medium"'))
  assert.equal(headline(customized).args[2], headline(standard).args[2] + 20)
  const body = customized.context.calls.find((call) => call.type === "text" && call.args[0] === "Partner details")
  const cta = customized.context.calls.find((call) => call.type === "fill" && call.color === "orange")
  const headlineGap = body.args[2] - (headline(customized).args[2] + 80 * 1.2)
  const bodyGap = cta.args[1] - (body.args[2] + 36 * 48 / 36)
  assert.ok(Math.abs(headlineGap - bodyGap) < .001)
  assert.equal(body.color, "yellow")
  const card = customized.context.calls.find((call) => call.type === "fill" && call.color === "#334455")
  assert.equal(card.args[3], data.formatMeta.portrait.height * .4)
  assert.equal(customized.context.calls.find((call) => call.type === "fill" && call.color === "orange") !== undefined, true)
  assert.equal(customized.context.calls.find((call) => call.type === "text" && call.args[0] === "Learn more at mosaicco.com").color, "black")
  assert.match(headline(standard).font, /96px/)
  customized.properties["--copy-headline-size"] = "large"
  await assert.rejects(render(customized), /Invalid --copy-headline-size/)
})

test("photo card scales two- and three-line headlines to fill its headline area", async () => {
  const template = data.templates.find((item) => item.id === "photo-card")
  const render = async (headline) => {
    const canvas = createCanvas()
    await renderer.renderCanvas({
      canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
      content: { ...data.initialContent, headline, body: "Supporting copy" },
      format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, isCurrent: () => true,
    })
    const title = canvas.context.calls.find((call) => call.type === "text" && call.args[0] === "Line one")
    const body = canvas.context.calls.find((call) => call.type === "text" && call.args[0] === "Supporting copy")
    return { title, body }
  }
  const twoLines = await render("Line one\nLine two")
  const threeLines = await render("Line one\nLine two\nLine three")
  const fontSize = (title) => Number(title.font.match(/([\d.]+)px/)[1])
  const cardHeight = data.formatMeta.portrait.height * .36
  const headlineArea = cardHeight * .4
  assert.ok(fontSize(twoLines.title) > fontSize(threeLines.title))
  assert.ok(fontSize(twoLines.title) * 1.2 * 2 <= headlineArea)
  assert.ok(fontSize(twoLines.title) * 1.2 * 2 >= headlineArea * .97)
  assert.ok(fontSize(threeLines.title) * 1.2 * 3 <= headlineArea)
  assert.ok(fontSize(threeLines.title) * 1.2 * 3 >= headlineArea * .97)
  assert.ok(twoLines.body.args[2] > twoLines.title.args[2])
  assert.ok(threeLines.body.args[2] > threeLines.title.args[2])
})

test("photo card scales supporting copy to its available space", async () => {
  const template = data.templates.find((item) => item.id === "photo-card")
  const render = async (body) => {
    const canvas = createCanvas()
    canvas.properties = { "--copy-headline-size": "80px", "--copy-headline-min-size": "52px", "--copy-headline-line-height": "1.2", "--copy-supporting-copy-size": "40px", "--copy-supporting-copy-min-size": "28px", "--copy-supporting-copy-line-height": "1" }
    const warnings = await renderer.renderCanvas({
      canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
      content: { ...data.initialContent, headline: "A clear\nheadline", body },
      format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, isCurrent: () => true,
    })
    const bodyStart = canvas.context.calls.find((call) => call.type === "text" && call.args[0].includes("Supporting"))
    const cta = canvas.context.calls.find((call) => call.type === "fill" && call.color === "#d9de90")
    const bodyLines = canvas.context.calls.filter((call) => call.type === "text" && call.args[1] === bodyStart.args[1] && call.args[2] >= bodyStart.args[2] && call.args[2] < cta.args[1])
    const headlineLines = canvas.context.calls.filter((call) => call.type === "text" && ["A clear", "headline"].includes(call.args[0]))
    return { warnings, bodyLines, headlineLines, ctaTop: cta.args[1] }
  }
  const shortCopy = await render("Supporting copy")
  const wrappingCopy = await render("Supporting copy ".repeat(8))
  const fontSize = (call) => Number(call.font.match(/([\d.]+)px/)[1])
  const gapAfterHeadline = ({ headlineLines, bodyLines }) => bodyLines[0].args[2] - (headlineLines.at(-1).args[2] + fontSize(headlineLines.at(-1)) * 1.2)
  const gapAfterBody = ({ bodyLines, ctaTop }) => ctaTop - (bodyLines.at(-1).args[2] + fontSize(bodyLines.at(-1)))
  assert.equal(shortCopy.warnings.length, 0)
  assert.equal(wrappingCopy.warnings.length, 0)
  assert.equal(shortCopy.bodyLines.length, 1)
  assert.ok(wrappingCopy.bodyLines.length > shortCopy.bodyLines.length)
  assert.ok(fontSize(shortCopy.bodyLines[0]) > fontSize(wrappingCopy.bodyLines[0]))
  assert.ok(fontSize(shortCopy.bodyLines[0]) <= 48)
  assert.ok(fontSize(wrappingCopy.bodyLines[0]) >= 28)
  assert.ok(Math.abs(gapAfterHeadline(shortCopy) - gapAfterBody(shortCopy)) < .001)
  assert.ok(Math.abs(gapAfterHeadline(wrappingCopy) - gapAfterBody(wrappingCopy)) < .001)
})

test("photo card hugs headline and CTA when supporting copy is blank", async () => {
  const template = data.templates.find((item) => item.id === "photo-card")
  const canvas = createCanvas()
  const warnings = await renderer.renderCanvas({
    canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
    content: { ...data.initialContent, headline: "A clear\nheadline", body: "", cta: "Learn more at mosaicco.com" },
    format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, isCurrent: () => true,
  })
  const card = canvas.context.calls.find((call) => call.type === "fill" && call.color === "#80b22f")
  const cta = canvas.context.calls.find((call) => call.type === "fill" && call.color === "#d9de90")
  const headlineLines = canvas.context.calls.filter((call) => call.type === "text" && ["A clear", "headline"].includes(call.args[0]))
  const body = canvas.context.calls.find((call) => call.type === "text" && call.args[0].includes("Supporting"))
  assert.equal(warnings.length, 0)
  assert.equal(body, undefined)
  assert.equal(headlineLines.length, 2)
  assert.equal(cta.args[1] + cta.args[3], card.args[1] + card.args[3] - 36 * data.formatMeta.portrait.width / 1080)
  const headlineFontSize = Number(headlineLines[0].font.match(/([\d.]+)px/)[1])
  assert.ok(Math.abs(cta.args[1] - (headlineLines[1].args[2] + headlineFontSize * 1.2) - 12 * data.formatMeta.portrait.height / 1350) < .001)
})

test("partner headline uses independent text-led CSS controls", async () => {
  const template = data.templates.find((item) => item.id === "photo-partner")
  const render = (canvas, partnerLogoPlacement) => renderer.renderCanvas({
    canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
    content: { ...data.initialContent, headline: "First line\nSecond line" },
    format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, partnerLogoPlacement, isCurrent: () => true,
  })
  for (const placement of ["top-right", "bottom-band"]) {
    const canvas = createCanvas()
    canvas.properties = {
      "--headline-size": "10%", "--headline-max-height": "30%",
      "--headline-min-size": "40px", "--headline-line-height": "1.3", "--headline-letter-spacing": "-2px",
    }
    canvas.textColor = "tomato"
    canvas.fontFamily = '"Open Sans:Medium"'
    canvas.fontWeight = "500"
    canvas.fontStyle = "italic"
    assert.equal((await render(canvas, placement)).length, 0)
    const headline = canvas.context.calls.find((call) => call.type === "text" && call.args[0] === "First line")
    const secondLine = canvas.context.calls.find((call) => call.type === "text" && call.args[0] === "Second line")
    assert.equal(headline.font, 'italic 500 108px "Open Sans:Medium"')
    assert.equal(headline.color, "tomato")
    assert.equal(headline.letterSpacing, "-2px")
    assert.ok(Math.abs(secondLine.args[2] - headline.args[2] - 108 * 1.3) < 1e-9)
    assert.ok(fontLoads.includes('italic 500 108px "Open Sans:Medium"'))
    canvas.properties["--headline-max-height"] = "1%"
    assert.match((await render(canvas, placement)).join(" "), /Headline is too long/)
    canvas.properties["--headline-size"] = "large"
    await assert.rejects(render(canvas, placement), /Invalid --headline-size/)
  }
})

test("photo partner renders optional location and date in at most two lines below the headline", async () => {
  const template = data.templates.find((item) => item.id === "photo-partner")
  const canvas = createCanvas()
  const warnings = await renderer.renderCanvas({
    canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
    content: { ...data.initialContent, headline: "Partner impact", locationDate: "Saskatoon, SK · June 2027\nCommunity opening" },
    format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, partnerLogoPlacement: "bottom-band", isCurrent: () => true,
  })
  const headline = canvas.context.calls.find((call) => call.type === "text" && call.args[0] === "Partner impact")
  const details = canvas.context.calls.filter((call) => call.type === "text" && ["Saskatoon, SK · June 2027", "Community opening"].includes(call.args[0]))
  assert.equal(warnings.length, 0)
  assert.equal(details.length, 2)
  assert.ok(details[0].args[2] > headline.args[2])
  assert.equal(details[1].args[2] - details[0].args[2], 40 * 1.2)
  assert.ok(details[1].args[2] < data.formatMeta.portrait.height * .86)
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

test("top-right partner logos have no background and retain their layout without distortion", async () => {
  const template = data.templates.find((item) => item.id === "photo-partner")
  assert.deepEqual(Array.from(template.fields), ["headline", "locationDate", "image"])
  const allLogos = Array.from({ length: 4 }, (_, index) => ({
    name: `Logo ${index + 1}`,
    src: `partner-logo-${index === 0 ? "tall" : index}`,
  }))
  const render = (canvas, partnerLogos) => renderer.renderCanvas({
    canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
    content: { ...data.initialContent, ...template.defaults, body: "Partner copy should not appear" },
    format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template, partnerLogos, isCurrent: () => true,
  })
  let firstLogoPosition
  for (let count = 0; count <= 4; count++) {
    const canvas = createCanvas()
    const warnings = await render(canvas, allLogos.slice(0, count))
    assert.equal(warnings.length, 0)
    const images = canvas.context.calls.filter((call) => call.type === "image" && call.args[0].path.startsWith("partner-logo-"))
    assert.equal(images.length, count)
    assert.ok(!canvas.context.calls.some((call) => call.type === "fill" && call.color === "#fff"))
    assert.ok(!canvas.context.calls.some((call) => call.type === "text" && call.args[0].includes("Partner copy")))
    for (let index = 0; index < count; index++) {
      const [, x, y, width, height] = images[index].args
      const slotWidth = 1080 * .148
      const slotHeight = slotWidth * (300 / 320)
      const gap = 1080 * .012
      const padding = 1080 * .015
      const slotX = 1080 * (1 - .074) - slotWidth - index * (slotWidth + gap)
      assert.ok(x >= slotX + padding - 1e-9 && x + width <= slotX + slotWidth - padding + 1e-9)
      assert.ok(y >= padding - 1e-9 && y + height <= slotHeight - padding + 1e-9)
      assert.ok(x >= 1080 * (.074 + .148))
      if (index > 0) assert.ok(x + width < images[index - 1].args[1])
      assert.ok(Math.abs(width / height - images[index].args[0].naturalWidth / images[index].args[0].naturalHeight) < 1e-10)
    }
    if (count === 1) firstLogoPosition = images[0].args.slice(1)
    if (count > 1) assert.deepEqual(images[0].args.slice(1), firstLogoPosition)
  }
  await assert.rejects(render(createCanvas(), [...allLogos, allLogos[0]]), /maximum of 4/)
})

test("bottom band keeps up to four partner logos contained and ordered", async () => {
  const template = data.templates.find((item) => item.id === "photo-partner")
  const allLogos = Array.from({ length: 4 }, (_, index) => ({
    name: `Logo ${index + 1}`,
    src: `partner-logo-${index === 0 ? "tall" : index}`,
  }))
  for (let count = 0; count <= 4; count++) {
    const canvas = createCanvas()
    const warnings = await renderer.renderCanvas({
      canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
      content: { ...data.initialContent, ...template.defaults, headline: "A partnership with a longer headline that fits" },
      format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template,
      partnerLogos: allLogos.slice(0, count), partnerLogoPlacement: "bottom-band", isCurrent: () => true,
    })
    assert.equal(warnings.length, 0)
    const band = canvas.context.calls.find((call) => call.type === "fill" && call.color === "#fff" && call.args[0] === 0 && call.args[2] === 1080)
    assert.equal(band.args[1], 1161)
    assert.ok(Math.abs(band.args[3] - 189) < .001)
    const images = canvas.context.calls.filter((call) => call.type === "image" && call.args[0].path.startsWith("partner-logo-"))
    assert.equal(images.length, count)
    let previousEnd = 0
    for (let index = 0; index < count; index++) {
      const [image, x, y, width, height] = images[index].args
      assert.equal(image.path, allLogos[index].src)
      assert.ok(x >= previousEnd && x + width <= 1080)
      assert.ok(y >= band.args[1] && y + height <= 1350)
      assert.ok(Math.abs(width / height - image.naturalWidth / image.naturalHeight) < 1e-10)
      previousEnd = x + width
    }
    assert.ok(canvas.context.calls.some((call) => call.type === "clip-rect" && call.args[3] === band.args[1]))
    for (const call of canvas.context.calls.filter((item) => item.type === "text")) {
      assert.ok(call.args[2] < band.args[1])
    }
  }
})

test("bottom band reports oversized copy without drawing into the band", async () => {
  const template = data.templates.find((item) => item.id === "photo-partner")
  for (const [headline, properties] of [
    ["long ".repeat(1000), {}],
    ["Headline", { "--headline-max-height": "1%" }],
  ]) {
    const canvas = createCanvas()
    canvas.properties = properties
    const warnings = await renderer.renderCanvas({
      canvas, activeSlide: 0, carouselSlides: data.createCarouselSlides(),
      content: { ...data.initialContent, ...template.defaults, headline },
      format: "portrait", meta: data.formatMeta.portrait, statementBackground: data.statementBackgrounds[0], template,
      partnerLogoPlacement: "bottom-band", isCurrent: () => true,
    })
    assert.match(warnings.join(" "), /Headline/)
    assert.ok(canvas.context.calls.some((call) => call.type === "clip-rect" && call.args[3] === 1161))
    for (const call of canvas.context.calls.filter((item) => item.type === "text")) assert.ok(call.args[2] < 1161)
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
