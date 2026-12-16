import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
import vm from "node:vm"
import ts from "typescript"

test("logo uploads enforce the limit, preserve valid logos on errors, and support removal", async () => {
  const state = []
  let hook = 0
  const react = {
    useState(initial) {
      const index = hook++
      if (!(index in state)) state[index] = initial
      return [state[index], (value) => { state[index] = typeof value === "function" ? value(state[index]) : value }]
    },
    useRef(initial) {
      const index = hook++
      if (!(index in state)) state[index] = { current: initial }
      return state[index]
    },
  }
  class FileReader {
    readAsDataURL(file) {
      queueMicrotask(() => {
        this.result = `data:image/png;base64,${file.name}`
        this.onload()
      })
    }
  }
  class Image {
    naturalWidth = 100
    naturalHeight = 50
    set src(value) {
      queueMicrotask(() => value.endsWith("broken.png") ? this.onerror() : this.onload())
    }
  }
  const source = await readFile(new URL("../hooks/usePartnerLogos.ts", import.meta.url), "utf8")
  const javascript = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS } }).outputText
  const exports = {}
  vm.runInNewContext(javascript, {
    exports, FileReader, Image,
    require: (name) => {
      if (name === "react") return react
      if (name === "../templates/data") return { maxPartnerLogos: 4 }
      throw new Error(`Unexpected import: ${name}`)
    },
  })
  const render = () => { hook = 0; return exports.usePartnerLogos() }
  const file = (name, type = "image/png") => ({ name, type })

  let result = render()
  const pending = result.uploadPartnerLogos([file("one.png"), file("two.png")])
  result = render()
  assert.equal(result.isLogoLoading, true)
  await pending
  result = render()
  assert.equal(result.isLogoLoading, false)
  assert.deepEqual(Array.from(result.partnerLogos, (logo) => logo.name), ["one.png", "two.png"])

  await result.uploadPartnerLogos([file("3.png"), file("4.png"), file("5.png")])
  result = render()
  assert.match(result.logoError, /up to 4/)
  assert.equal(result.partnerLogos.length, 2)

  await result.uploadPartnerLogos([file("bad.txt", "text/plain")])
  result = render()
  assert.match(result.logoError, /image files/)
  await result.uploadPartnerLogos([file("broken.png")])
  result = render()
  assert.match(result.logoError, /broken.png/)
  assert.equal(result.partnerLogos.length, 2)

  result.removePartnerLogo(0)
  result = render()
  assert.deepEqual(Array.from(result.partnerLogos, (logo) => logo.name), ["two.png"])
  await result.uploadPartnerLogos([file("3.png"), file("4.png"), file("5.png")])
  result = render()
  assert.equal(result.partnerLogos.length, 4)
  assert.equal(result.logoError, "")
})
