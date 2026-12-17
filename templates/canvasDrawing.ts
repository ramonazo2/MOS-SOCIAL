function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number, breakLongWords = false) {
  const lines: string[] = []
  for (const paragraph of text.trim().split(/\n/)) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean)
    let line = ""
    for (const word of words) {
      if (breakLongWords && context.measureText(word).width > maxWidth) {
        if (line) line += " "
        for (const character of Array.from(word)) {
          if (line.trim() && context.measureText(line + character).width > maxWidth) {
            lines.push(line.trimEnd())
            line = ""
          }
          line += character
        }
      } else {
        const next = line ? `${line} ${word}` : word
        if (line && context.measureText(next).width > maxWidth) {
          lines.push(line)
          line = word
        } else line = next
      }
    }
    if (line) lines.push(line)
  }
  return lines
}

export function loadImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = source
  })
}

export function drawCover(context: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const sw = width / scale
  const sh = height / scale
  context.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, 0, 0, width, height)
}

export function drawPatternBackground(context: CanvasRenderingContext2D, pattern: HTMLImageElement, width: number, height: number, color: string) {
  context.save()
  context.fillStyle = color
  context.fillRect(0, 0, width, height)
  context.globalCompositeOperation = "multiply"
  drawCover(context, pattern, width, height)
  context.restore()
}

export function drawTintedPatternBackground(context: CanvasRenderingContext2D, pattern: HTMLImageElement, width: number, height: number, color: string, opacity: number) {
  const mask = document.createElement("canvas")
  mask.width = width
  mask.height = height
  const maskContext = mask.getContext("2d")
  if (!maskContext) throw new Error("Could not create a canvas for the background pattern")
  // The SVG's 10% opacity is part of the mask, so normalize it before increasing opacity.
  drawCover(maskContext, pattern, width, height)
  maskContext.globalCompositeOperation = "source-in"
  maskContext.fillStyle = color
  maskContext.fillRect(0, 0, width, height)
  if (opacity !== .1) {
    const image = maskContext.getImageData(0, 0, width, height)
    const scale = Math.round(opacity * 255) / Math.round(.1 * 255)
    for (let index = 3; index < image.data.length; index += 4) image.data[index] *= scale
    maskContext.putImageData(image, 0, 0)
  }

  context.save()
  context.fillStyle = color
  context.fillRect(0, 0, width, height)
  context.globalCompositeOperation = "multiply"
  context.drawImage(mask, 0, 0)
  context.restore()
}

function fitText(
  context: CanvasRenderingContext2D,
  text: string,
  width: number,
  lineHeight: number,
  height: number,
  minimumSize: number,
  breakLongWords = false,
) {
  const initialFont = context.font
  const match = initialFont.match(/(\d+(?:\.\d+)?)px/)
  const initialSize = match ? Number(match[1]) : minimumSize
  for (let size = initialSize; size >= minimumSize; size = Math.max(minimumSize, size - 1)) {
    context.font = initialFont.replace(/(\d+(?:\.\d+)?)px/, `${size}px`)
    const lines = wrapText(context, text, width, breakLongWords)
    const fittedLineHeight = lineHeight * (size / initialSize)
    if (lines.length * fittedLineHeight <= height && lines.every((line) => context.measureText(line).width <= width)) {
      return { lines, lineHeight: fittedLineHeight, height: lines.length * fittedLineHeight }
    }
    if (size === minimumSize) break
  }
  return null
}

function drawFittedTextWithMetrics(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  lineHeight: number,
  regionLines: number,
  minimumSize: number,
  label: string,
  options: { breakLongWords?: boolean; alignTop?: boolean } = {},
) {
  const height = lineHeight * regionLines
  const fitted = fitText(context, text, width, lineHeight, height, minimumSize, options.breakLongWords)
  if (fitted) {
    context.save()
    if (options.alignTop) context.textBaseline = "top"
    fitted.lines.forEach((line, index) => context.fillText(line, x, y + index * fitted.lineHeight))
    context.restore()
    return { warning: "", height: fitted.height }
  }

  const warningHeight = Math.min(height, minimumSize * 2.7)
  context.fillStyle = "rgba(137,42,30,.9)"
  context.fillRect(x, options.alignTop ? y : y - minimumSize, width, warningHeight)
  context.fillStyle = "#fff"
  context.font = `500 ${Math.max(16, minimumSize * .72)}px "Open Sans:Medium"`
  context.fillText(`${label} is too long — shorten to preview`, x + 16, y + (options.alignTop ? minimumSize : 8))
  return { warning: `${label} is too long for this template at its minimum readable size.`, height: warningHeight }
}

export function drawFittedText(...args: Parameters<typeof drawFittedTextWithMetrics>) {
  return drawFittedTextWithMetrics(...args).warning
}

function copyStyle(context: CanvasRenderingContext2D, styles: CSSStyleDeclaration, label: string, lineHeight: number, minimumSize: number) {
  const prefix = `--copy-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
  const value = (name: string) => styles.getPropertyValue(`${prefix}-${name}`).trim()
  const number = (name: string, fallback: number, unit: string, allowNegative = false) => {
    const raw = value(name)
    if (!raw) return fallback
    const match = raw.match(new RegExp(`^(-?\\d+(?:\\.\\d+)?|-?\\.\\d+)${unit}$`))
    if (!match || (!allowNegative && Number(match[1]) <= 0)) throw new Error(`Invalid ${prefix}-${name}: ${raw}`)
    return Number(match[1])
  }
  const match = context.font.match(/(\d+(?:\.\d+)?)px/)
  if (!match) throw new Error(`Invalid canvas font for ${label}: ${context.font}`)
  const originalSize = Number(match[1])
  const size = number("size", originalSize, "px")
  const minSize = number("min-size", minimumSize, "px")
  if (minSize > size) throw new Error(`${prefix}-min-size must not exceed its size`)
  const color = value("color")
  if (color && !CSS.supports("color", color)) throw new Error(`Invalid ${prefix}-color: ${color}`)
  const spacing = value("letter-spacing")
  if (spacing && !/^-?(?:\d+(?:\.\d+)?|\.\d+)px$/.test(spacing)) throw new Error(`Invalid ${prefix}-letter-spacing: ${spacing}`)
  const family = value("font-family")
  if (family && !CSS.supports("font-family", family)) throw new Error(`Invalid ${prefix}-font-family: ${family}`)
  const weight = value("font-weight")
  if (weight && !CSS.supports("font-weight", weight)) throw new Error(`Invalid ${prefix}-font-weight: ${weight}`)
  let font = context.font.replace(/(\d+(?:\.\d+)?)px/, `${size}px`)
  if (family) font = font.replace(/(px(?:\s*\/\s*[\d.]+)?\s+).+$/, `$1${family}`)
  if (weight) {
    const weightPattern = /^((?:italic|oblique)\s+)?(?:normal|bold|[1-9]00)\s+/
    font = weightPattern.test(font)
      ? font.replace(weightPattern, `$1${weight} `)
      : font.replace(/(\d+(?:\.\d+)?px)/, `${weight} $1`)
  }
  return {
    font, size, minSize,
    lineHeight: size * number("line-height", lineHeight / originalSize, ""),
    color, spacing,
    offsetX: number("x-offset", 0, "px", true),
    offsetY: number("y-offset", 0, "px", true),
  }
}

function applyCopyStyle(context: CanvasRenderingContext2D, style: ReturnType<typeof copyStyle>) {
  context.font = style.font
  if (style.color) context.fillStyle = style.color
  if (style.spacing) context.letterSpacing = style.spacing
}

export function drawTemplateText(
  styles: CSSStyleDeclaration,
  context: CanvasRenderingContext2D,
  text: string, x: number, y: number, width: number, lineHeight: number,
  regionLines: number, minimumSize: number, label: string,
  options?: { breakLongWords?: boolean; alignTop?: boolean },
) {
  return drawTemplateTextWithMetrics(styles, context, text, x, y, width, lineHeight, regionLines, minimumSize, label, options).warning
}

export function drawTemplateTextWithMetrics(
  styles: CSSStyleDeclaration,
  context: CanvasRenderingContext2D,
  text: string, x: number, y: number, width: number, lineHeight: number,
  regionLines: number, minimumSize: number, label: string,
  options?: { breakLongWords?: boolean; alignTop?: boolean },
) {
  context.save()
  const style = copyStyle(context, styles, label, lineHeight, minimumSize)
  applyCopyStyle(context, style)
  const result = drawFittedTextWithMetrics(context, text, x + style.offsetX, y + style.offsetY, width, style.lineHeight, lineHeight * regionLines / style.lineHeight, style.minSize, label, options)
  context.restore()
  return { ...result, y: y + style.offsetY }
}

export function measureTemplateText(
  styles: CSSStyleDeclaration,
  context: CanvasRenderingContext2D,
  text: string,
  width: number,
  lineHeight: number,
  regionLines: number,
  minimumSize: number,
  label: string,
  options: { breakLongWords?: boolean } = {},
) {
  context.save()
  const style = copyStyle(context, styles, label, lineHeight, minimumSize)
  applyCopyStyle(context, style)
  const regionHeight = lineHeight * regionLines
  const fitted = fitText(context, text, width, style.lineHeight, regionHeight, style.minSize, options.breakLongWords)
  context.restore()
  return {
    height: fitted?.height ?? Math.min(regionHeight, style.minSize * 2.7),
    yOffset: style.offsetY,
  }
}

export function layoutVerticalStack(
  top: number,
  bottom: number,
  gap: number,
  items: { height: number }[],
) {
  const gapCount = Math.max(0, items.length - 1)
  const itemHeight = items.reduce((total, item) => total + item.height, 0)
  const distributedGap = gapCount ? Math.max(gap, (bottom - top - itemHeight) / gapCount) : 0
  let cursor = top
  return items.map((item) => {
    const slot = { top: cursor, height: item.height }
    cursor += item.height + distributedGap
    return slot
  })
}

export function readCanvasNumber(styles: CSSStyleDeclaration, name: string, unit: string, min: number, max = Infinity) {
  const raw = styles.getPropertyValue(name).trim()
  const match = raw.match(new RegExp(`^(\\d+(?:\\.\\d+)?|\\.\\d+)${unit}$`))
  const result = match ? Number(match[1]) : NaN
  if (!Number.isFinite(result) || result < min || result > max) throw new Error(`Invalid ${name}: ${raw}`)
  return result
}

export function drawPhotoStatement(
  context: CanvasRenderingContext2D,
  content: { eyebrow: string; headline: string; body: string },
  x: number,
  width: number,
  canvasWidth: number,
  canvasHeight: number,
  styles: CSSStyleDeclaration,
) {
  const scale = canvasWidth / 1080
  const read = (name: string, unit: string, min: number, max = Infinity) => readCanvasNumber(styles, name, unit, min, max)
  const baseY = canvasHeight * read("--photo-copy-top", "%", 0, 100) / 100
  const gap = read("--photo-copy-gap", "px", 0) * scale
  const headlineTop = baseY + read("--photo-headline-gap", "px", 0) * scale
  const bottom = canvasHeight - read("--photo-bottom-margin", "px", 0) * scale
  const availableHeight = bottom - headlineTop
  if (availableHeight <= 0) throw new Error("Photo statement has no space for text; adjust its CSS layout")
  const warnings: string[] = []

  context.save()
  context.fillStyle = "#fff"
  if (content.eyebrow.trim()) {
    context.font = `400 40px "Open Sans:Regular"`
    const warning = drawTemplateText(styles, context, content.eyebrow, x, baseY - 16 * scale, width, 48, 1, 24, "Eyebrow")
    if (warning) warnings.push(warning)
  }
  const dividerColor = styles.getPropertyValue("--photo-divider-color").trim()
  if (!CSS.supports("color", dividerColor)) throw new Error(`Invalid --photo-divider-color: ${dividerColor}`)
  context.fillStyle = dividerColor
  context.fillRect(x, baseY, read("--photo-divider-width", "px", 0) * scale, read("--photo-divider-height", "px", 0) * scale)

  let bodyHeight = 0
  let bodyRegion = 0
  context.font = `400 48px "Open Sans:Regular"`
  const bodyStyle = copyStyle(context, styles, "Supporting copy", 48 * 1.4, 28)
  if (content.body.trim()) {
    bodyRegion = Math.min(bodyStyle.lineHeight * 4, availableHeight * .45)
    applyCopyStyle(context, bodyStyle)
    bodyHeight = fitText(context, content.body, width, bodyStyle.lineHeight, bodyRegion, bodyStyle.minSize, true)?.height ?? Math.min(bodyRegion, bodyStyle.minSize * 2.7)
  }

  context.fillStyle = "#fff"
  context.font = `400 96px "Open Sans:Regular"`
  context.letterSpacing = "0px"
  const headlineStyle = copyStyle(context, styles, "Headline", 96 * 1.2, 52)
  applyCopyStyle(context, headlineStyle)
  const headlineRegion = Math.min(headlineStyle.lineHeight * 3, availableHeight - Math.max(0, headlineStyle.offsetY) - (bodyHeight ? bodyHeight + gap : 0))
  if (headlineRegion <= 0) throw new Error("Photo statement has no space for the headline; adjust its CSS layout")
  const headline = drawFittedTextWithMetrics(context, content.headline, x + headlineStyle.offsetX, headlineTop + headlineStyle.offsetY, width, headlineStyle.lineHeight, headlineRegion / headlineStyle.lineHeight, headlineStyle.minSize, "Headline", { alignTop: true, breakLongWords: true })
  if (headline.warning) warnings.push(headline.warning)
  if (content.body.trim() && !headline.warning) {
    context.fillStyle = "#fff"
    context.letterSpacing = "0px"
    applyCopyStyle(context, bodyStyle)
    const body = drawFittedTextWithMetrics(context, content.body, x + bodyStyle.offsetX, headlineTop + headlineStyle.offsetY + headline.height + gap + bodyStyle.offsetY, width, bodyStyle.lineHeight, bodyRegion / bodyStyle.lineHeight, bodyStyle.minSize, "Supporting copy", { alignTop: true, breakLongWords: true })
    if (body.warning) warnings.push(body.warning)
  }
  context.restore()
  return warnings
}

function drawBrandCta(context: CanvasRenderingContext2D, text: string, x: number, top: number, maxWidth: number, canvasWidth: number, styles?: CSSStyleDeclaration) {
  if (!text.trim()) return ""
  const fontSize = canvasWidth * .038
  const paddingX = canvasWidth * .032
  const height = canvasWidth * .088
  context.save()
  context.letterSpacing = "0px"
  context.font = `400 ${fontSize}px "Open Sans:Regular"`
  const textStyle = styles ? copyStyle(context, styles, "Call to action", fontSize * 1.2, 24) : null
  if (textStyle) applyCopyStyle(context, textStyle)
  const boxWidth = Math.min(maxWidth, context.measureText(text).width + paddingX * 2)
  context.fillStyle = "#d9de90"
  context.fillRect(x, top, boxWidth, height)
  context.fillStyle = "#1e1e1e"
  if (textStyle) applyCopyStyle(context, textStyle)
  const warning = drawFittedText(context, text, x + paddingX + (textStyle?.offsetX ?? 0), top + (height + (textStyle?.size ?? fontSize) * .72) / 2 + (textStyle?.offsetY ?? 0), boxWidth - paddingX * 2, textStyle?.lineHeight ?? fontSize * 1.2, 1, textStyle?.minSize ?? 24, "Call to action")
  context.restore()
  return warning
}

type HeadlineStyle = {
  size: number
  maxHeight: number
  minSize: number
  lineHeight: number
  letterSpacing: string
  color: string
  font: string
}

export function readHeadlineStyle(canvas: HTMLCanvasElement, canvasWidth: number): HeadlineStyle {
  const styles = getComputedStyle(canvas)
  const readNumber = (name: string, unit: string) => {
    const value = styles.getPropertyValue(name).trim()
    const match = value.match(new RegExp(`^(\\d+(?:\\.\\d+)?|\\.\\d+)${unit}$`))
    if (!match || Number(match[1]) <= 0) throw new Error(`Invalid ${name}: ${value}`)
    return Number(match[1])
  }
  const size = canvasWidth * readNumber("--headline-size", "%") / 100
  const maxHeight = canvasWidth * readNumber("--headline-max-height", "%") / 100
  const minSize = readNumber("--headline-min-size", "px")
  const lineHeight = readNumber("--headline-line-height", "")
  const letterSpacing = styles.getPropertyValue("--headline-letter-spacing").trim()
  if (!/^-?(?:\d+(?:\.\d+)?|\.\d+)px$/.test(letterSpacing)) throw new Error(`Invalid --headline-letter-spacing: ${letterSpacing}`)
  if (minSize > size) throw new Error("--headline-min-size must not exceed --headline-size")
  return {
    size,
    maxHeight,
    minSize,
    lineHeight,
    letterSpacing,
    color: styles.color,
    font: `${styles.fontStyle} ${styles.fontWeight} ${size}px ${styles.fontFamily}`,
  }
}

export function drawStyledHeadline(context: CanvasRenderingContext2D, headline: string, x: number, top: number, maxWidth: number, maxHeight: number, style: HeadlineStyle) {
  const lineHeight = style.size * style.lineHeight
  context.save()
  context.fillStyle = style.color
  context.font = style.font
  context.letterSpacing = style.letterSpacing
  const result = drawFittedTextWithMetrics(context, headline, x, top, maxWidth, lineHeight, Math.min(style.maxHeight, maxHeight) / lineHeight, style.minSize, "Headline", { breakLongWords: true, alignTop: true })
  context.restore()
  return result
}

export function drawHeadlineWithCta(context: CanvasRenderingContext2D, headline: string, cta: string, x: number, top: number, maxWidth: number, canvasWidth: number, canvasHeight: number, style: HeadlineStyle, styles?: CSSStyleDeclaration) {
  const headlineHeight = canvasHeight - top - canvasWidth * (.035 + .088 + .074)
  const result = drawStyledHeadline(context, headline, x, top, maxWidth, headlineHeight, style)
  const warnings = result.warning
    ? [result.warning]
    : [drawBrandCta(context, cta, x, top + result.height + canvasWidth * .035, maxWidth, canvasWidth, styles)].filter(Boolean)
  return warnings
}

export function drawHeadlineWithBody(context: CanvasRenderingContext2D, headline: string, body: string, x: number, top: number, maxWidth: number, canvasWidth: number, canvasHeight: number, style: HeadlineStyle, colors: { body: string; divider: string }, styles?: CSSStyleDeclaration) {
  const gap = canvasWidth * .035
  const bottom = canvasHeight - canvasWidth * .074
  const bodyFontSize = 48
  const maxBodyHeight = Math.max(0, bottom - top - gap - style.minSize * style.lineHeight)
  context.save()
  context.letterSpacing = "0px"
  context.font = `400 ${bodyFontSize}px "Open Sans:Regular"`
  const bodyStyle = styles ? copyStyle(context, styles, "Supporting copy", bodyFontSize * 1.4, 28) : null
  if (bodyStyle) applyCopyStyle(context, bodyStyle)
  const bodyLineHeight = bodyStyle?.lineHeight ?? bodyFontSize * 1.4
  const bodyMinimumSize = bodyStyle?.minSize ?? 28
  const fittedBody = fitText(context, body, maxWidth, bodyLineHeight, maxBodyHeight, bodyMinimumSize, true)
  const bodyHeight = fittedBody?.height ?? Math.min(maxBodyHeight, bodyMinimumSize * 2.7)
  const headlineHeight = bottom - top - (body.trim() ? gap + bodyHeight : 0)
  const result = drawStyledHeadline(context, headline, x, top, maxWidth, headlineHeight, style)
  const warnings = result.warning ? [result.warning] : []

  if (!result.warning && body.trim()) {
    context.fillStyle = colors.divider
    context.fillRect(x, top + result.height + gap / 2, canvasWidth * .116, canvasWidth * .0037)
    context.fillStyle = colors.body
    context.letterSpacing = "0px"
    context.font = `400 ${bodyFontSize}px "Open Sans:Regular"`
    if (bodyStyle) applyCopyStyle(context, bodyStyle)
    const bodyResult = drawFittedTextWithMetrics(context, body, x + (bodyStyle?.offsetX ?? 0), top + result.height + gap + (bodyStyle?.offsetY ?? 0), maxWidth, bodyLineHeight, maxBodyHeight / bodyLineHeight, bodyMinimumSize, "Supporting copy", { breakLongWords: true, alignTop: true })
    if (bodyResult.warning) warnings.push(bodyResult.warning)
  }
  context.restore()
  return warnings
}
