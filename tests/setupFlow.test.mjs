import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
import vm from "node:vm"
import ts from "typescript"

async function load(path, imports, globals = {}) {
  const source = (await readFile(new URL(path, import.meta.url), "utf8"))
    .replace("import.meta.env.BASE_URL", '"/"')
  const javascript = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText
  const exports = {}
  vm.runInNewContext(javascript, {
    ...globals,
    exports,
    require: (name) => {
      if (!(name in imports)) throw new Error(`Unexpected import: ${name}`)
      return imports[name]
    },
  })
  return exports
}

test("setup requires a platform and category and keeps templates in the chosen category", async () => {
  const state = []
  const renderer = { fitWarnings: [], isRendering: false }
  const partnerLogos = [{ name: "Partner", src: "data:image/png;base64,test" }]
  let renderOptions
  const downloads = []
  const canvasRef = { current: { toBlob: (callback) => callback({}) } }
  let pendingReader
  class FileReader {
    readAsDataURL() { pendingReader = this }
  }
  class Image {
    naturalWidth = 100
    naturalHeight = 100
    set src(value) { this.onload() }
  }
  const document = { createElement: () => ({ click() { downloads.push(this.download) } }) }
  const URL = { createObjectURL: () => "blob:test", revokeObjectURL() {} }
  let hook = 0
  const react = {
    useState(initial) {
      const index = hook++
      if (!(index in state)) state[index] = typeof initial === "function" ? initial() : initial
      return [state[index], (value) => { state[index] = typeof value === "function" ? value(state[index]) : value }]
    },
    useMemo: (fn) => fn(),
    useEffect() {},
    useRef(initial) {
      const index = hook++
      if (!(index in state)) state[index] = { current: initial }
      return state[index]
    },
  }
  const jsx = (type, props) => ({ type, props })
  const Progress = () => {}
  const data = await load("../templates/data.ts", {})
  const { default: App } = await load("../App.tsx", {
    react,
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "./components/Icon": { Icon() {} },
    "./components/Progress": { Progress },
    "./components/TemplateThumbnail": { TemplateThumbnail() {} },
    "./hooks/useCanvasRenderer": { useCanvasRenderer: (options) => { renderOptions = options; return { canvasRef, ...renderer } } },
    "./hooks/usePartnerLogos": { usePartnerLogos: () => ({ partnerLogos, logoError: "", isLogoLoading: false, uploadPartnerLogos() {}, removePartnerLogo() {} }) },
    "./templates/data": data,
  }, { document, URL, FileReader, Image })
  const render = () => { hook = 0; return App() }
  const text = (node) => typeof node === "string" ? node : !node || typeof node !== "object" ? "" : children(node).map(text).join("")
  const children = (node) => [node.props?.children].flat(Infinity)
  const find = (node, predicate) => {
    if (!node || typeof node !== "object") return undefined
    if (predicate(node)) return node
    for (const child of children(node)) {
      const result = find(child, predicate)
      if (result) return result
    }
  }
  const button = (tree, label) => {
    const result = find(tree, (node) => node.type === "button" && text(node).includes(label))
    assert.ok(result, `Missing button: ${label}`)
    return result
  }

  let tree = render()
  assert.equal(find(tree, (node) => node.type === Progress), undefined)
  for (const label of ["LinkedIn", "Instagram", "Facebook", "X", ...data.categories.map((item) => item.title)]) {
    assert.equal(button(tree, label).props["aria-pressed"], false)
  }
  for (const label of ["Data, quotes & events", "People, careers & video", "Carousels"]) {
    const option = button(tree, label)
    assert.equal(option.props.disabled, true)
    assert.match(text(option), /Coming soon/)
  }
  assert.notEqual(button(tree, "Text-led posts").props.disabled, true)
  assert.notEqual(button(tree, "Photo-led posts").props.disabled, true)
  assert.equal(button(tree, "Browse approved templates").props.disabled, true)
  button(tree, "LinkedIn").props.onClick()
  tree = render()
  assert.equal(button(tree, "Browse approved templates").props.disabled, true)
  button(tree, "Text-led posts").props.onClick()
  tree = render()
  assert.equal(button(tree, "Browse approved templates").props.disabled, false)
  button(tree, "Browse approved templates").props.onClick()
  tree = render()
  assert.equal(find(tree, (node) => node.type === Progress), undefined)
  assert.match(button(tree, "Text only + CTA").props.className, /selected/)
  button(tree, "Back").props.onClick()
  tree = render()
  button(tree, "Photo-led posts").props.onClick()
  tree = render()
  button(tree, "Browse approved templates").props.onClick()
  tree = render()
  assert.match(button(tree, "Photo + statement").props.className, /selected/)
  button(tree, "Photo + partner co-brand").props.onClick()
  tree = render()
  button(tree, "Use this template").props.onClick()
  tree = render()
  assert.match(text(tree), /Partner logos/)
  assert.match(text(tree), /Partners Logo Guidelines/)
  assert.match(text(tree), /Location and date/)
  const locationDate = find(tree, (node) => node.type === "textarea" && node.props.rows === 2)
  assert.ok(locationDate)
  locationDate.props.onChange({ target: { value: "Saskatoon, SK · June 2027" } })
  tree = render()
  assert.equal(renderOptions.content.locationDate, "Saskatoon, SK · June 2027")
  assert.ok(find(tree, (node) => node.type === "input" && node.props.multiple))
  assert.doesNotMatch(text(tree), /Supporting copy/)
  const placement = (value) => find(tree, (node) => node.type === "input" && node.props.name === "partner-logo-placement" && node.props.value === value)
  assert.equal(placement("top-right").props.checked, true)
  assert.equal(renderOptions.partnerLogoPlacement, "top-right")
  placement("bottom-band").props.onChange()
  tree = render()
  assert.equal(placement("bottom-band").props.checked, true)
  assert.equal(renderOptions.partnerLogoPlacement, "bottom-band")
  assert.equal(renderOptions.partnerLogos, partnerLogos)
  placement("top-right").props.onChange()
  tree = render()
  assert.equal(renderOptions.partnerLogoPlacement, "top-right")
  assert.equal(renderOptions.partnerLogos, partnerLogos)
  button(tree, "Back").props.onClick()
  tree = render()
  button(tree, "Photo + statement").props.onClick()
  tree = render()
  button(tree, "Use this template").props.onClick()
  tree = render()
  assert.ok(find(tree, (node) => node.type === Progress))
  assert.doesNotMatch(text(tree), /Partners Logo Guidelines/)
  assert.equal(button(tree, "Download PNG").props.disabled, false)
  button(tree, "Download PNG").props.onClick()
  assert.deepEqual(downloads, ["mosaic-photo-body-portrait.png"])

  renderer.isRendering = true
  tree = render()
  assert.equal(button(tree, "Download PNG").props.disabled, true)
  button(tree, "Download PNG").props.onClick()
  renderer.isRendering = false
  renderer.fitWarnings = ["Copy is too long."]
  tree = render()
  assert.equal(button(tree, "Download PNG").props.disabled, true)
  assert.match(text(tree), /Copy is too long/)
  button(tree, "Download PNG").props.onClick()
  renderer.fitWarnings = []
  const upload = find(tree, (node) => node.type === "input" && node.props.type === "file")
  upload.props.onChange({ target: { files: [{}], value: "image.png" } })
  tree = render()
  assert.equal(button(tree, "Download PNG").props.disabled, true)
  button(tree, "Download PNG").props.onClick()
  pendingReader.result = "data:image/png;base64,test"
  pendingReader.onload()
  tree = render()
  assert.equal(button(tree, "Download PNG").props.disabled, true)
  assert.match(text(tree), /Image is too small/)
  button(tree, "Download PNG").props.onClick()
  assert.equal(downloads.length, 1)
})

test("template thumbnails use the same portrait renderer and template defaults", async () => {
  const data = await load("../templates/data.ts", {})
  const jsx = (type, props) => ({ type, props })
  let options
  const ref = {}
  const { TemplateThumbnail } = await load("../components/TemplateThumbnail.tsx", {
    react: { useMemo: (fn) => fn() },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "../hooks/useCanvasRenderer": { useCanvasRenderer: (input) => { options = input; return { canvasRef: ref, fitWarnings: [], isRendering: false } } },
    "../templates/data": data,
  })
  const template = data.templates.find((item) => item.id === "photo-card")
  const thumbnail = TemplateThumbnail({ template })
  assert.equal(options.template, template)
  assert.equal(options.format, "portrait")
  assert.equal(options.content.headline, template.defaults.headline)
  assert.equal(options.content.image, template.defaults.image)
  const canvas = thumbnail.props.children[0]
  assert.equal(canvas.type, "canvas")
  assert.equal(canvas.props.ref, ref)
  assert.match(canvas.props.className, /template-canvas--photo-card/)
})
