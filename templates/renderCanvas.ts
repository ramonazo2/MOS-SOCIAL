import { asset, maxPartnerLogos, usesSharedHeadlineStyle, type CarouselSlide, type Content, type FormatId, type PartnerLogo, type PartnerLogoPlacement, type StatementBackground, type Template } from "./data"

import { drawCover, drawHeadlineWithBody, drawHeadlineWithCta, drawPatternBackground, drawPhotoStatement, drawStyledHeadline, drawTemplateText, drawTemplateTextWithMetrics, drawTintedPatternBackground, layoutVerticalStack, loadImage, measureTemplateText, readCanvasNumber, readHeadlineStyle } from "./canvasDrawing"

type RenderCanvasOptions = {
  canvas: HTMLCanvasElement
  activeSlide: number
  carouselSlides: CarouselSlide[]
  content: Content
  format: FormatId
  meta: { width: number; height: number }
  partnerLogos?: readonly PartnerLogo[]
  partnerLogoPlacement?: PartnerLogoPlacement
  statementBackground: StatementBackground
  template: Template
  isCurrent: () => boolean
}

function drawContainedImage(context: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number) {
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight)
  const imageWidth = image.naturalWidth * scale
  const imageHeight = image.naturalHeight * scale
  context.drawImage(image, x + (width - imageWidth) / 2, y + (height - imageHeight) / 2, imageWidth, imageHeight)
}

export async function renderCanvas({ canvas, activeSlide, carouselSlides, content, format, meta, partnerLogos = [], partnerLogoPlacement = "top-right", statementBackground, template, isCurrent }: RenderCanvasOptions) {
  const activeContent = template.kind === "carousel" ? carouselSlides[activeSlide] : content
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Could not create a canvas rendering context")
  const styles = getComputedStyle(canvas)
  const drawFittedText = drawTemplateText.bind(null, styles)
  const headlineStyle = usesSharedHeadlineStyle(template.id) ? readHeadlineStyle(canvas, meta.width) : null
  if (headlineStyle) await document.fonts.load(headlineStyle.font)
  for (let index = 0; index < styles.length; index++) {
    const name = styles.item(index)
    if (!/^--copy-.+-font-family$/.test(name)) continue
    const family = styles.getPropertyValue(name).trim()
    const weightName = name.replace(/-font-family$/, "-font-weight")
    const weight = styles.getPropertyValue(weightName).trim() || "400"
    if (!CSS.supports("font-family", family)) throw new Error(`Invalid ${name}: ${family}`)
    if (!CSS.supports("font-weight", weight)) throw new Error(`Invalid ${weightName}: ${weight}`)
    await document.fonts.load(`${weight} 16px ${family}`)
  }
  await document.fonts.ready
  if (partnerLogos.length > maxPartnerLogos) throw new Error(`A maximum of ${maxPartnerLogos} partner logos is allowed`)
  const [logo, photo, pattern, partnerImages] = await Promise.all([
    loadImage(asset("mosaic-logo-tab.png")),
    loadImage(activeContent.image),
    loadImage(asset("pattern-dark.svg")),
    Promise.all(template.id === "photo-partner" ? partnerLogos.map((item) => loadImage(item.src)) : []),
  ])
  if (!isCurrent()) return
  const { width, height } = meta
  canvas.width = width
  canvas.height = height
  const sx = width / 1080
  const sy = height / 1350
  context.clearRect(0, 0, width, height)
  context.fillStyle = "#f8f8f8"
  context.fillRect(0, 0, width, height)

  const carouselRole = template.kind === "carousel" ? activeContent.role : null
  const photoBased = ["photo", "person", "video", "stat-photo"].includes(template.kind) || (template.id === "photo-story" && carouselRole !== "closing") || (template.id === "text-photo-carousel" && carouselRole === "cover")
  if (photoBased) {
    if (template.id === "employee" || template.id === "hiring") {
      const photoHeight = height * (template.id === "employee" ? 0.58 : 0.43)
      context.save()
      context.beginPath()
      context.rect(0, 0, width, photoHeight)
      context.clip()
      drawCover(context, photo, width, photoHeight)
      context.restore()
      context.fillStyle = template.id === "hiring" ? "#80b22f" : "#f8f8f8"
      context.fillRect(0, photoHeight, width, height - photoHeight)
    } else {
      drawCover(context, photo, width, height)
      const photoStatement = template.id === "photo-body"
      const gradientStart = photoStatement ? readCanvasNumber(styles, "--photo-gradient-start", "%", 0, 100) / 100 : .35
      const gradientOpacity = photoStatement ? readCanvasNumber(styles, "--photo-gradient-opacity", "", 0, 1) : .76
      const overlayOpacity = photoStatement ? readCanvasNumber(styles, "--photo-overlay-opacity", "", 0, 1) : .16
      const gradient = context.createLinearGradient(0, height * gradientStart, 0, height)
      gradient.addColorStop(0, "rgba(0,0,0,0)")
      gradient.addColorStop(1, `rgba(0,0,0,${gradientOpacity})`)
      context.fillStyle = gradient
      context.fillRect(0, 0, width, height)
      context.fillStyle = `rgba(0,0,0,${overlayOpacity})`
      context.fillRect(0, 0, width, height)
    }
  } else if (template.id === "text-photo-carousel" && carouselRole !== "cover") {
    const photoHeight = height * .48
    context.fillStyle = "#f8f8f8"
    context.fillRect(0, 0, width, height)
    context.save()
    context.beginPath()
    context.rect(0, 0, width, photoHeight)
    context.clip()
    drawCover(context, photo, width, photoHeight)
    context.restore()
  } else if (template.id === "by-numbers" && carouselRole === "content") {
    const panelHeight = height * .69
    context.fillStyle = activeSlide % 2 === 0 ? "#404656" : "#f8f8f8"
    context.fillRect(0, 0, width, panelHeight)
    context.save()
    context.beginPath()
    context.rect(0, panelHeight, width, height - panelHeight)
    context.clip()
    context.translate(0, panelHeight)
    drawCover(context, photo, width, height - panelHeight)
    context.restore()
  } else if (template.kind === "split") {
    const photoTop = template.id === "text-photo"
    const photoY = photoTop ? 0 : height * .54
    const photoHeight = photoTop ? height * .4 : height - photoY
    context.fillStyle = "#f8f8f8"
    context.fillRect(0, 0, width, height)
    context.save()
    context.beginPath()
    context.rect(0, photoY, width, photoHeight)
    context.clip()
    context.translate(0, photoY)
    drawCover(context, photo, width, photoHeight)
    context.restore()
  } else if (template.kind === "infographic") {
    if (template.id === "infographic-dark") {
      context.fillStyle = "#404656"
      context.fillRect(0, 0, width, height)
    } else {
      context.fillStyle = "#f8f8f8"
      context.fillRect(0, 0, width, height)
      if (template.id === "infographic-site") {
        context.globalAlpha = .16
        drawCover(context, photo, width, height)
        context.globalAlpha = 1
      } else {
        const photoY = height * .67
        context.save()
        context.beginPath()
        context.rect(0, photoY, width, height - photoY)
        context.clip()
        context.translate(0, photoY)
        drawCover(context, photo, width, height - photoY)
        context.restore()
      }
    }
  } else if (template.kind === "recognition") {
    context.fillStyle = "#f8f8f8"
    context.fillRect(0, 0, width, height)
    context.globalAlpha = .07
    context.drawImage(pattern, -width, height * .35, width * 3, height)
    context.globalAlpha = 1
  } else if (template.id === "text-green") {
    drawPatternBackground(context, pattern, width, height, "#80b22f")
  } else if (template.id === "text-heavy") {
    drawTintedPatternBackground(context, pattern, width, height, statementBackground.color, statementBackground.patternOpacity)
  } else if (template.id === "photo-story" && carouselRole === "closing") {
    context.fillStyle = "#80b22f"
    context.fillRect(0, 0, width, height)
    context.globalAlpha = .09
    context.drawImage(pattern, -width, height * .18, width * 3, height)
    context.globalAlpha = 1
  } else if (template.kind === "event") {
    context.fillStyle = "#80b22f"
    context.fillRect(0, 0, width, height)
    context.globalAlpha = .08
    context.drawImage(pattern, -width, height * .18, width * 3, height)
    context.globalAlpha = 1
  } else {
    context.fillStyle = "#404656"
    context.fillRect(0, 0, width, height)
    context.globalAlpha = .11
    context.drawImage(pattern, -width, height * .12, width * 3, height)
    context.globalAlpha = 1
  }

  const logoWidth = width * .148
  const showCarouselLogo = template.kind !== "carousel" || activeSlide === 0 || (template.id !== "text-photo-carousel" && activeSlide === carouselSlides.length - 1)
  if (format !== "story" && showCarouselLogo) {
    context.drawImage(logo, width * .074, 0, logoWidth, logoWidth * (300 / 320))
  }
  if (template.id === "photo-partner" && partnerLogoPlacement === "bottom-band") {
    const bandHeight = height * .14
    const bandTop = height - bandHeight
    context.fillStyle = "#fff"
    context.fillRect(0, bandTop, width, bandHeight)
    if (partnerImages.length) {
      const slotWidth = Math.min(width * .22, width * .9 / partnerImages.length)
      const startX = (width - slotWidth * partnerImages.length) / 2
      const padding = width * .015
      partnerImages.forEach((image, index) => {
        drawContainedImage(context, image, startX + index * slotWidth + padding, bandTop + bandHeight * .16, slotWidth - 2 * padding, bandHeight * .68)
      })
    }
  } else if (template.id === "photo-partner" && partnerImages.length) {
    const slotWidth = logoWidth
    const slotHeight = logoWidth * (300 / 320)
    const gap = width * .012
    const padding = width * .015
    const right = width * (1 - .074)
    partnerImages.forEach((image, index) => {
      const x = right - slotWidth - index * (slotWidth + gap)
      drawContainedImage(context, image, x + padding, padding, slotWidth - 2 * padding, slotHeight - 2 * padding)
    })
  }
  const left = width * .074
  const available = width * .815
  const medium = '"Open Sans:Medium"'
  const regular = '"Open Sans:Regular"'
  const typeScale = {
    eyebrow: 40,
    headline: 96,
    headlineCompact: 64,
    body: 48,
    callToAction: 40,
    minimumHeadline: 52,
    minimumCompact: 40,
    minimumBody: 28,
    minimumUtility: 24,
  }
  const warnings: string[] = []
  const trackFit = (warning: string) => {
    if (warning && !warnings.includes(warning)) warnings.push(warning)
  }

  if (template.kind === "carousel") {
    const isCover = activeContent.role === "cover"
    const isClosing = activeContent.role === "closing"
    if (template.id === "text-photo-carousel" && !isCover) {
      const panelTop = height * .48
      context.fillStyle = "#1e1e1e"
      context.font = `400 ${typeScale.eyebrow}px ${regular}`
      trackFit(drawFittedText(context, `0${activeSlide}`, left, panelTop + 86 * sy, 120 * sx, typeScale.eyebrow * 1.2, 1, typeScale.minimumUtility, "Slide number"))
      context.fillStyle = "#80b22f"
      context.fillRect(left + 125 * sx, panelTop + 54 * sy, 84 * sx, 5 * sy)
      context.fillStyle = "#1e1e1e"
      context.font = `500 ${typeScale.headlineCompact}px ${medium}`
      trackFit(drawFittedText(context, activeContent.headline, left, panelTop + 190 * sy, available, typeScale.headlineCompact * 1.2, 3, typeScale.minimumCompact, "Headline"))
      context.fillStyle = "#4f5858"
      context.font = `400 ${typeScale.body}px ${regular}`
      trackFit(drawFittedText(context, activeContent.body, left, panelTop + 430 * sy, available, typeScale.body * 1.4, 4, typeScale.minimumBody, "Supporting copy"))
    } else if (template.id === "by-numbers" && !isCover && !isClosing) {
      const darkPanel = activeSlide % 2 === 0
      context.fillStyle = "#f0be10"
      context.font = `500 ${240 * sx}px ${medium}`
      trackFit(drawFittedText(context, activeContent.stat, left, height * .34, available, 250 * sy, 1, 72, "Statistic"))
      context.fillStyle = darkPanel ? "#fff" : "#1e1e1e"
      context.font = `500 ${typeScale.headlineCompact}px ${medium}`
      trackFit(drawFittedText(context, activeContent.headline, left, height * .48, available, typeScale.headlineCompact * 1.2, 2, typeScale.minimumCompact, "Supporting heading"))
      context.fillStyle = darkPanel ? "rgba(255,255,255,.78)" : "#454545"
      context.font = `400 36px ${regular}`
      trackFit(drawFittedText(context, activeContent.source, left, height * .59, available, 46, 2, 24, "Source"))
    } else if (isClosing) {
      context.fillStyle = "#d9de90"
      context.fillRect(left, height * .35, 248 * sx, 8 * sy)
      context.fillStyle = "#fff"
      context.font = `500 ${typeScale.headline}px ${medium}`
      trackFit(drawFittedText(context, activeContent.headline, left, height * .46, available, typeScale.headline * 1.2, 3, typeScale.minimumHeadline, "Headline"))
      context.font = `400 ${typeScale.body}px ${regular}`
      trackFit(drawFittedText(context, activeContent.body, left, height * .7, available, typeScale.body * 1.4, 2, typeScale.minimumBody, "Supporting copy"))
      context.fillStyle = "#d9de90"
      context.fillRect(left, height * .8, 560 * sx, 88 * sy)
      context.fillStyle = "#1e1e1e"
      context.font = `400 ${typeScale.callToAction}px ${regular}`
      trackFit(drawFittedText(context, activeContent.cta, left + 28 * sx, height * .8 + 56 * sy, 500 * sx, 48 * sy, 1, typeScale.minimumUtility, "Call to action"))
    } else {
      const baseY = isCover ? height * .58 : height * .61
      if (isCover) {
        context.fillStyle = "#fff"
        context.font = `400 ${typeScale.eyebrow}px ${regular}`
        trackFit(drawFittedText(context, activeContent.eyebrow, left, baseY - 86 * sy, available, 48 * sy, 1, typeScale.minimumUtility, "Eyebrow"))
      } else {
        context.fillStyle = "#d9de90"
        context.font = `500 ${typeScale.headline}px ${medium}`
        context.fillText(String(activeSlide).padStart(2, "0"), left, baseY)
      }
      context.fillStyle = "#d9de90"
      context.fillRect(left, baseY + 42 * sy, 248 * sx, 8 * sy)
      context.fillStyle = "#fff"
      const titleSize = isCover ? typeScale.headline : typeScale.headlineCompact
      context.font = `500 ${titleSize}px ${medium}`
      trackFit(drawFittedText(context, activeContent.headline, left, baseY + 145 * sy, available, titleSize * 1.2, isCover ? 3 : 2, isCover ? typeScale.minimumHeadline : typeScale.minimumCompact, "Headline"))
      if (!isCover) {
        context.font = `400 40px ${regular}`
        trackFit(drawFittedText(context, activeContent.body, left, baseY + 330 * sy, available, 54 * sy, 3, 26, "Supporting copy"))
      }
    }
    context.textAlign = "right"
    context.fillStyle = template.id === "text-photo-carousel" && !isCover ? "#404656" : "#fff"
    context.font = `500 ${28 * sx}px ${medium}`
    context.fillText(`${String(activeSlide + 1).padStart(2, "0")} / ${String(carouselSlides.length).padStart(2, "0")}`, width - left, 72 * sy)
    context.textAlign = "left"
  } else if (template.kind === "photo") {
    const baseY = format === "story" ? height * .58 : height * .55
    if (template.id === "photo-card") {
      const readPercent = (name: string) => readCanvasNumber(styles, name, "%", 0, 100) / 100
      const readScaledX = (name: string) => readCanvasNumber(styles, name, "px", 0) * sx
      const readScaledY = (name: string) => readCanvasNumber(styles, name, "px", 0) * sy
      const readColor = (name: string) => {
        const color = styles.getPropertyValue(name).trim()
        if (!CSS.supports("color", color)) throw new Error(`Invalid ${name}: ${color}`)
        return color
      }
      const cardLeft = width * readPercent("--photo-card-left")
      const cardWidth = width * readPercent("--photo-card-width")
      const cardTop = height * readPercent("--photo-card-top")
      const baseCardHeight = height * readPercent("--photo-card-height")
      const insetX = readScaledX("--photo-card-inset")
      const topPadding = readScaledY("--photo-card-headline-top")
      const headlineHeight = baseCardHeight * readPercent("--photo-card-headline-height")
      const gap = readScaledY("--photo-card-copy-gap")
      const ctaWidth = readScaledX("--photo-card-cta-width")
      const ctaHeight = readScaledY("--photo-card-cta-height")
      const ctaBottom = readScaledY("--photo-card-cta-bottom")
      const contentWidth = cardWidth - insetX * 2
      const headlineLineHeight = typeScale.headline * 1.2
      context.font = `500 ${typeScale.headline}px ${medium}`
      const headlineMeasurement = measureTemplateText(styles, context, activeContent.headline, contentWidth, headlineLineHeight, headlineHeight / headlineLineHeight, typeScale.minimumCompact, "Headline")
      const headlineSlotHeight = Math.max(0, headlineMeasurement.yOffset) + headlineMeasurement.height
      const hasBody = Boolean(activeContent.body.trim())
      const cardHeight = hasBody
        ? baseCardHeight
        : topPadding + headlineSlotHeight + gap + ctaHeight + ctaBottom
      const stackTop = cardTop + topPadding
      const stackBottom = cardTop + cardHeight - ctaBottom
      const bodyLineHeight = 48 * sy
      let bodyMeasurement
      if (hasBody) {
        context.font = `400 36px ${regular}`
        const bodyAvailableHeight = Math.max(0, stackBottom - stackTop - headlineSlotHeight - ctaHeight - gap * 2)
        bodyMeasurement = measureTemplateText(styles, context, activeContent.body, contentWidth, bodyLineHeight, bodyAvailableHeight / bodyLineHeight, typeScale.minimumUtility, "Supporting copy", { breakLongWords: true })
      }
      const slots = layoutVerticalStack(
        stackTop,
        stackBottom,
        gap,
        [{ height: headlineSlotHeight }, ...(bodyMeasurement ? [{ height: bodyMeasurement.height }] : []), { height: ctaHeight }],
      )
      const headlineSlot = slots[0]
      const bodySlot = hasBody ? slots[1] : undefined
      const ctaSlot = slots[slots.length - 1]
      context.fillStyle = readColor("--photo-card-color")
      context.fillRect(cardLeft, cardTop, cardWidth, cardHeight)
      context.font = `500 ${typeScale.headline}px ${medium}`
      const headline = drawTemplateTextWithMetrics(styles, context, activeContent.headline, cardLeft + insetX, headlineSlot.top, contentWidth, headlineLineHeight, headlineHeight / headlineLineHeight, typeScale.minimumCompact, "Headline")
      trackFit(headline.warning)
      if (bodySlot) {
        context.font = `400 36px ${regular}`
        trackFit(drawTemplateText(styles, context, activeContent.body, cardLeft + insetX, bodySlot.top, contentWidth, bodyLineHeight, bodySlot.height / bodyLineHeight, typeScale.minimumUtility, "Supporting copy"))
      }
      context.fillStyle = readColor("--photo-card-cta-color")
      context.fillRect(cardLeft + insetX, ctaSlot.top, ctaWidth, ctaHeight)
      context.font = `400 ${32}px ${regular}`
      const ctaTextX = cardLeft + readScaledX("--photo-card-cta-text-x")
      const ctaTextY = ctaSlot.top + readScaledY("--photo-card-cta-text-y")
      const ctaTextWidth = readScaledX("--photo-card-cta-text-width")
      trackFit(drawTemplateText(styles, context, activeContent.cta, ctaTextX, ctaTextY, ctaTextWidth, 38 * sy, 1, typeScale.minimumUtility, "Call to action"))
    } else if (template.id === "photo-body") {
      const copyLeft = readCanvasNumber(styles, "--photo-copy-left", "%", 0, 100)
      const copyWidth = readCanvasNumber(styles, "--photo-copy-width", "%", 0.01, 100)
      if (copyLeft + copyWidth > 100) throw new Error("Photo statement copy extends beyond the canvas; adjust its CSS layout")
      drawPhotoStatement(context, activeContent, width * copyLeft / 100, width * copyWidth / 100, width, height, styles).forEach(trackFit)
    } else if (template.id === "photo-partner") {
      if (!headlineStyle) throw new Error("Missing headline style for partner template")
      context.fillStyle = "#d9de90"
      context.fillRect(left, baseY, 248 * sx, 8 * sy)
      const top = baseY + (105 - 96 * .8) * sy
      const bottom = partnerLogoPlacement === "bottom-band" ? height * .86 : height
      context.save()
      if (partnerLogoPlacement === "bottom-band") {
        context.beginPath()
        context.rect(0, 0, width, bottom)
        context.clip()
      }
      const locationDate = activeContent.locationDate.trim()
      const detailGap = locationDate ? readCanvasNumber(styles, "--photo-partner-detail-gap", "px", 0) * sx : 0
      const detailLineHeight = 40 * sy * 1.2
      const headlineAvailable = bottom - top - (locationDate ? detailGap + detailLineHeight * 2 : 0)
      const headline = drawStyledHeadline(context, activeContent.headline, left, top, available, headlineAvailable, headlineStyle)
      trackFit(headline.warning)
      if (locationDate) {
        context.font = `400 40px ${regular}`
        trackFit(drawTemplateText(styles, context, locationDate, left, top + headline.height + detailGap, available, detailLineHeight, 2, 24, "Location and date", { alignTop: true, breakLongWords: true }))
      }
      context.restore()
    }
  } else if (template.kind === "text") {
    if (usesSharedHeadlineStyle(template.id)) {
      if (!headlineStyle) throw new Error("Missing headline style for text template")
      const warnings = template.id === "text-green"
        ? drawHeadlineWithCta(context, content.headline, content.cta, left, height * .30, available, width, height, headlineStyle, styles)
        : drawHeadlineWithBody(context, content.headline, content.body, left, height * .30, available, width, height, headlineStyle, {
          body: statementBackground.id === "deep-gray" ? headlineStyle.color : statementBackground.bodyColor,
          divider: "#f0be10",
        }, styles)
      warnings.forEach(trackFit)
    } else {
      const top = height * .34
      context.fillStyle = "#263d40"
      context.font = `500 ${typeScale.headlineCompact}px ${medium}`
      trackFit(drawFittedText(context, content.headline, left, top, available, typeScale.headlineCompact * 1.2, 4, typeScale.minimumCompact, "Headline"))
      context.fillStyle = "#f0be10"
      context.fillRect(left, top + 355 * sy, 125 * sx, 4 * sy)
      context.fillStyle = "#4f5858"
      const bodySize = typeScale.body
      context.font = `400 ${bodySize}px ${regular}`
      trackFit(drawFittedText(context, content.body, left, top + 420 * sy, available, bodySize * 1.4, 8, typeScale.minimumBody, "Supporting copy"))
    }
  } else if (template.kind === "split") {
    if (template.id === "text-photo") {
      if (!headlineStyle) throw new Error("Missing headline style for photo statement")
      drawHeadlineWithBody(context, content.headline, content.body, left, height * .5, available, width, height, headlineStyle, { body: "#4f5858", divider: "#80b22f" }, styles).forEach(trackFit)
    } else {
      const copyTop = height * .18
      context.fillStyle = "#263d40"
      context.font = `500 ${typeScale.headlineCompact}px ${medium}`
      trackFit(drawFittedText(context, content.headline, left, copyTop, available, typeScale.headlineCompact * 1.2, 3, typeScale.minimumCompact, "Headline"))
      context.fillStyle = "#80b22f"
      context.fillRect(left, copyTop + 245 * sy, 160 * sx, 6 * sy)
      context.fillStyle = "#4f5858"
      context.font = `400 ${typeScale.body}px ${regular}`
      trackFit(drawFittedText(context, content.body, left, copyTop + 330 * sy, available, typeScale.body * 1.4, 2, typeScale.minimumBody, "Supporting copy"))
    }
  } else if (template.kind === "infographic") {
    const dark = template.id === "infographic-dark"
    context.fillStyle = dark ? "#fff" : "#263d40"
    context.font = `500 ${typeScale.headlineCompact}px ${medium}`
    trackFit(drawFittedText(context, content.headline, left, height * .22, available, typeScale.headlineCompact * 1.2, 2, typeScale.minimumCompact, "Headline"))
    context.fillStyle = "#f0be10"
    context.fillRect(left, height * .34, 180 * sx, 7 * sy)
    context.fillStyle = dark ? "#fff" : "#263d40"
    context.font = `400 ${typeScale.body}px ${regular}`
    const listWidth = template.id === "infographic-photo" ? available : available * .9
    trackFit(drawFittedText(context, content.body, left, height * .43, listWidth, typeScale.body * 1.55, template.id === "infographic-photo" ? 5 : 7, typeScale.minimumBody, "Statistics"))
  } else if (template.kind === "quote") {
    context.fillStyle = "#f0be10"
    context.font = `500 ${180 * sx}px ${medium}`
    context.fillText("“", left, height * .3)
    context.fillStyle = "#fff"
    context.font = `500 ${typeScale.headlineCompact}px ${medium}`
    trackFit(drawFittedText(context, content.body, left, height * .39, available, typeScale.headlineCompact * 1.25, 5, typeScale.minimumCompact, "Quote"))
    context.save()
    context.beginPath()
    context.arc(left + 70 * sx, height * .79, 62 * sx, 0, Math.PI * 2)
    context.clip()
    context.translate(left + 8 * sx, height * .79 - 62 * sx)
    drawCover(context, photo, 124 * sx, 124 * sx)
    context.restore()
    context.fillStyle = "#fff"
    context.font = `500 ${34}px ${medium}`
    trackFit(drawFittedText(context, content.name, left + 165 * sx, height * .785, available - 165 * sx, 42, 1, typeScale.minimumUtility, "Name"))
    context.fillStyle = "rgba(255,255,255,.72)"
    context.font = `400 ${28}px ${regular}`
    trackFit(drawFittedText(context, content.role, left + 165 * sx, height * .83, available - 165 * sx, 36, 2, 22, "Attribution"))
  } else if (template.kind === "recognition") {
    context.save()
    context.beginPath()
    context.arc(width * .5, height * .36, 210 * sx, 0, Math.PI * 2)
    context.clip()
    context.translate(width * .5 - 210 * sx, height * .36 - 210 * sx)
    drawCover(context, photo, 420 * sx, 420 * sx)
    context.restore()
    context.textAlign = "center"
    context.fillStyle = "#80b22f"
    context.font = `500 ${typeScale.eyebrow}px ${medium}`
    trackFit(drawFittedText(context, content.eyebrow, width / 2, height * .61, available, typeScale.eyebrow * 1.2, 1, typeScale.minimumUtility, "Recognition label"))
    context.fillStyle = "#263d40"
    context.font = `500 ${typeScale.headlineCompact}px ${medium}`
    trackFit(drawFittedText(context, content.name, width / 2, height * .69, available, typeScale.headlineCompact * 1.2, 2, typeScale.minimumCompact, "Honoree"))
    context.fillStyle = "#4f5858"
    context.font = `400 ${typeScale.body}px ${regular}`
    trackFit(drawFittedText(context, content.body, width / 2, height * .81, available, typeScale.body * 1.4, 3, typeScale.minimumBody, "Recognition detail"))
    context.textAlign = "left"
  } else if (template.kind === "video") {
    const centerX = width / 2
    const centerY = height * .42
    context.fillStyle = "rgba(255,255,255,.94)"
    context.beginPath()
    context.arc(centerX, centerY, 72 * sx, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = "#263d40"
    context.beginPath()
    context.moveTo(centerX - 18 * sx, centerY - 30 * sy)
    context.lineTo(centerX + 34 * sx, centerY)
    context.lineTo(centerX - 18 * sx, centerY + 30 * sy)
    context.closePath()
    context.fill()
    context.fillStyle = "#fff"
    context.font = `500 ${typeScale.headline}px ${medium}`
    trackFit(drawFittedText(context, content.headline, left, height * .72, available, typeScale.headline * 1.2, 3, typeScale.minimumHeadline, "Video title"))
  } else if (template.kind === "stat-photo") {
    context.fillStyle = "#f0be10"
    context.font = `500 ${230 * sx}px ${medium}`
    trackFit(drawFittedText(context, content.stat, left, height * .58, available, 250 * sy, 1, 68, "Statistic"))
    context.fillStyle = "#fff"
    context.font = `500 ${typeScale.headlineCompact}px ${medium}`
    trackFit(drawFittedText(context, content.headline, left, height * .69, available, typeScale.headlineCompact * 1.2, 3, typeScale.minimumCompact, "Supporting heading"))
    context.fillStyle = "rgba(255,255,255,.75)"
    context.font = `400 ${32}px ${regular}`
    trackFit(drawFittedText(context, content.source, left, height * .87, available, 40, 2, 22, "Source"))
  } else if (template.kind === "stat") {
    context.fillStyle = "#fff"
    context.font = `400 ${typeScale.eyebrow}px ${regular}`
    trackFit(drawFittedText(context, content.eyebrow, left, height * .28, available, typeScale.eyebrow * 1.2, 1, typeScale.minimumUtility, "Eyebrow"))
    context.fillStyle = "#f0be10"
    context.fillRect(left, height * .33, 248 * sx, 8 * sy)
    context.font = `500 ${260 * sx}px ${medium}`
    trackFit(drawFittedText(context, content.stat, left, height * .58, available, 280 * sy, 1, 64, "Statistic"))
    context.fillStyle = "#fff"
    const supportingSize = typeScale.headlineCompact
    context.font = `500 ${supportingSize}px ${medium}`
    trackFit(drawFittedText(context, content.headline, left, height * .69, available, supportingSize * 1.2, 3, typeScale.minimumCompact, "Supporting heading"))
    context.fillStyle = "rgba(255,255,255,.7)"
    context.font = `400 ${32}px ${regular}`
    trackFit(drawFittedText(context, content.source, left, height * .87, available, 40, 2, 22, "Source"))
  } else if (template.kind === "event") {
    context.fillStyle = "#fff"
    context.font = `400 ${typeScale.eyebrow}px ${regular}`
    trackFit(drawFittedText(context, content.eyebrow, left, height * .28, available, typeScale.eyebrow * 1.2, 1, typeScale.minimumUtility, "Eyebrow"))
    context.font = `500 ${190 * sx}px ${medium}`
    trackFit(drawFittedText(context, content.stat, left, height * .49, available * .42, 205 * sy, 1, 60, "Date"))
    context.fillStyle = "#d9de90"
    context.fillRect(left, height * .54, 248 * sx, 8 * sy)
    context.fillStyle = "#fff"
    const eventHeadlineSize = typeScale.headline
    context.font = `400 ${eventHeadlineSize}px ${regular}`
    trackFit(drawFittedText(context, content.headline, left, height * .66, available, eventHeadlineSize * 1.2, 3, typeScale.minimumHeadline, "Headline"))
    const eventBodySize = typeScale.body
    context.font = `400 ${eventBodySize}px ${regular}`
    trackFit(drawFittedText(context, content.body, left, height * .81, available, eventBodySize * 1.4, 2, typeScale.minimumBody, "Supporting copy"))
    context.fillStyle = "#d9de90"
    context.fillRect(left, height * .86, 500 * sx, 82 * sy)
    context.fillStyle = "#1e1e1e"
    context.font = `400 ${typeScale.callToAction}px ${regular}`
    trackFit(drawFittedText(context, content.cta, left + 28 * sx, height * .86 + 52 * sy, 440 * sx, typeScale.callToAction * 1.2, 1, typeScale.minimumUtility, "Call to action"))
  } else {
    const top = height * (template.id === "employee" ? .68 : .48)
    context.fillStyle = template.id === "hiring" ? "#fff" : "#1e1e1e"
    if (template.id === "employee") {
      context.fillStyle = "#d9de90"
      context.fillRect(left, top - 55 * sy, 360 * sx, 70 * sy)
      context.fillStyle = "#1e1e1e"
      context.font = `400 ${30 * sx}px ${regular}`
      context.fillText("Employee Spotlight", left + 24 * sx, top - 10 * sy)
      context.font = `500 ${typeScale.headlineCompact}px ${medium}`
      trackFit(drawFittedText(context, content.name, left, top + 95 * sy, available, typeScale.headlineCompact * 1.2, 1, typeScale.minimumCompact, "Name"))
      context.font = `400 ${typeScale.body}px ${regular}`
      trackFit(drawFittedText(context, content.role, left, top + 155 * sy, available, typeScale.body * 1.3, 2, typeScale.minimumBody, "Role"))
      context.font = `400 ${40}px ${regular}`
      trackFit(drawFittedText(context, content.body, left, top + 250 * sy, available, 52, 3, 26, "Quote"))
    } else {
      context.fillStyle = "#d9de90"
      context.fillRect(left, top, 248 * sx, 8 * sy)
      context.fillStyle = "#fff"
      context.font = `400 ${42 * sx}px ${regular}`
      context.fillText("We’re hiring", left, top + 68 * sy)
      context.font = `400 ${typeScale.headline}px ${regular}`
      trackFit(drawFittedText(context, content.headline, left, top + 170 * sy, available, typeScale.headline * 1.2, 3, typeScale.minimumHeadline, "Headline"))
      context.font = `400 ${typeScale.body}px ${regular}`
      trackFit(drawFittedText(context, content.body, left, top + 430 * sy, available, typeScale.body * 1.4, 2, typeScale.minimumBody, "Supporting copy"))
      context.fillStyle = "#fff"
      context.fillRect(left, top + 540 * sy, Math.min(600 * sx, available), 86 * sy)
      context.fillStyle = "#1e1e1e"
      context.font = `400 ${typeScale.callToAction}px ${regular}`
      trackFit(drawFittedText(context, content.cta, left + 24 * sx, top + 594 * sy, Math.min(550 * sx, available - 48 * sx), typeScale.callToAction * 1.2, 1, typeScale.minimumUtility, "Call to action"))
    }
  }
  return warnings
}
