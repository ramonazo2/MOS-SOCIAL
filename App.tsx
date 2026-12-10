import { useEffect, useMemo, useRef, useState } from "react"

type Platform = "LinkedIn" | "Instagram" | "Facebook" | "X"
type CategoryId = "text" | "photo" | "data" | "people" | "carousel"
type TemplateId =
  | "text-green" | "text-photo" | "text-heavy" | "text-light"
  | "infographic-dark" | "infographic-site" | "infographic-photo"
  | "photo-body" | "photo-eyebrow" | "photo-short" | "photo-partner" | "photo-card"
  | "text-photo-bottom" | "text-photo-pair" | "employee" | "hiring" | "video"
  | "quote" | "big-stat" | "stat-photo" | "event" | "recognition"
  | "text-photo-carousel" | "photo-story" | "by-numbers"
type FormatId = "portrait" | "square" | "story" | "landscape"
type Step = 1 | 2 | 3 | 4

type Content = {
  eyebrow: string
  headline: string
  body: string
  cta: string
  stat: string
  source: string
  name: string
  role: string
  image: string
}

type CarouselSlide = Content & {
  role: "cover" | "content" | "closing"
}

type Template = {
  id: TemplateId
  category: CategoryId
  name: string
  useFor: string
  kind: "text" | "photo" | "stat" | "event" | "person" | "carousel" | "split" | "infographic" | "quote" | "recognition" | "video" | "stat-photo"
  formats: FormatId[]
  fields: (keyof Content)[]
  defaults: Partial<Content>
}

const asset = (path: string) => `${import.meta.env.BASE_URL}assets/social/${path}`

const categories: { id: CategoryId; title: string; description: string }[] = [
  { id: "text", title: "Text-led posts", description: "Copy-first templates when there is no strong photo." },
  { id: "photo", title: "Photo-led posts", description: "Lead with a strong image and a concise message." },
  { id: "data", title: "Data, quotes & events", description: "Numbers, voices and dates at a glance." },
  { id: "people", title: "People, careers & video", description: "Put Mosaic people and stories front and center." },
  { id: "carousel", title: "Carousels", description: "Guided multi-slide stories and explainers." },
]

const templates: Template[] = [
  {
    id: "text-green", category: "text", name: "Text only + CTA",
    useFor: "Announcements, reminders and campaign messages without a strong photo.",
    kind: "text", formats: ["portrait", "square", "story"],
    fields: ["headline", "cta"],
    defaults: { headline: "Headline three lines max", cta: "Learn more" },
  },
  {
    id: "text-heavy", category: "text", name: "Official statement",
    useFor: "Policy positions, responses and longer official messages.",
    kind: "text", formats: ["portrait"],
    fields: ["headline", "body"],
    defaults: { headline: "A clear statement with quiet authority", body: "Add the supporting message here. Keep it direct, factual and easy to read on a phone." },
  },
  {
    id: "text-photo", category: "text", name: "Photo strip + statement",
    useFor: "Copy-heavy explainers about operations, products and sustainability.",
    kind: "split", formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: { headline: "Mined with precision. Delivered with purpose.", body: "Add the supporting explanation here.", image: asset("photo-operation.jpg") },
  },
  {
    id: "text-light", category: "text", name: "Statement · Off-White",
    useFor: "A lighter official statement for community and corporate updates.",
    kind: "text", formats: ["portrait"],
    fields: ["headline", "body"],
    defaults: { headline: "A clear statement with quiet authority", body: "Add the supporting message here. Keep it direct, factual and easy to read on a phone." },
  },
  {
    id: "infographic-dark", category: "data", name: "Stat list · Deep Gray",
    useFor: "Facility facts with three or four concise statistics.",
    kind: "infographic", formats: ["portrait"],
    fields: ["headline", "body"],
    defaults: { headline: "Riverview Facility Facts", body: "XX  Facility opened\nXX  Employees working daily\nXX  Tons of product produced\nXX  Tons transported daily" },
  },
  {
    id: "infographic-site", category: "data", name: "Stat list on site photo",
    useFor: "Facts tied to one place with a faded site image.",
    kind: "infographic", formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: { headline: "Riverview Facility Facts", body: "XX  Facility opened\nXX  Employees working daily\nXX  Tons of product produced\nXX  Tons transported daily", image: asset("photo-infographic.jpg") },
  },
  {
    id: "infographic-photo", category: "data", name: "Stat list + photo",
    useFor: "Three facts with a supporting photo band.",
    kind: "infographic", formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: { headline: "Riverview Facility Facts", body: "XX  Facility opened\nXX  Employees working daily\nXX  Tons of product produced", image: asset("photo-operation.jpg") },
  },
  {
    id: "photo-body", category: "photo", name: "Photo + headline + body",
    useFor: "Awareness days, quick facts and campaign posts.",
    kind: "photo", formats: ["portrait", "square", "story", "landscape"],
    fields: ["headline", "body", "image"],
    defaults: { headline: "Helping the world grow the food it needs.", body: "From mine to field, our work supports growers and nourishes communities." },
  },
  {
    id: "photo-short", category: "photo", name: "Photo + short statement",
    useFor: "Brand moments, holidays and values posts where the photo carries the story.",
    kind: "photo", formats: ["portrait", "landscape"],
    fields: ["headline", "image"],
    defaults: { headline: "Growing progress together.", image: asset("photo-short.jpg") },
  },
  {
    id: "photo-eyebrow", category: "photo", name: "Photo + eyebrow + headline",
    useFor: "Observances, named days and campaign launches.",
    kind: "photo", formats: ["portrait"],
    fields: ["eyebrow", "headline", "image"],
    defaults: { eyebrow: "Observance or campaign name", headline: "Headline for the day or moment", image: asset("photo-eyebrow.jpg") },
  },
  {
    id: "photo-partner", category: "photo", name: "Photo + partner co-brand",
    useFor: "Partnerships and sponsorship impact stories.",
    kind: "photo", formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: { headline: "Headline about the partnership or impact", body: "Partner · Location, State or Province", image: asset("photo-partner.jpg") },
  },
  {
    id: "photo-card", category: "photo", name: "Photo + colour card + CTA",
    useFor: "Programs, registrations, resources and other action-led posts.",
    kind: "photo", formats: ["portrait"],
    fields: ["headline", "body", "cta", "image"],
    defaults: { headline: "Headline two or three lines max", body: "One supporting line of copy.", cta: "Learn more at mosaicco.com", image: asset("photo-card.jpg") },
  },
  {
    id: "text-photo-bottom", category: "people", name: "Text top + photo bottom",
    useFor: "Seasonal messages, commitments and thank-you posts.",
    kind: "split", formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: { headline: "Headline two lines max", body: "One supporting line of copy", image: asset("photo-team.jpg") },
  },
  {
    id: "text-photo-pair", category: "people", name: "Text top + photo pair",
    useFor: "Two sites, teams or before-and-after moments.",
    kind: "split", formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: { headline: "Headline two lines max", body: "One supporting line of copy", image: asset("photo-site.jpg") },
  },
  {
    id: "big-stat", category: "data", name: "Big stat",
    useFor: "One headline number: investment, volunteer hours, safety or production.",
    kind: "stat", formats: ["portrait"],
    fields: ["eyebrow", "stat", "headline", "source"],
    defaults: { eyebrow: "Community impact", stat: "XX%", headline: "What this number means, two lines max", source: "Source: add source and year" },
  },
  {
    id: "event", category: "data", name: "Event + save the date",
    useFor: "Community events, career fairs, ag days and activations.",
    kind: "event", formats: ["portrait"],
    fields: ["eyebrow", "stat", "headline", "body", "cta"],
    defaults: { eyebrow: "Save the date", stat: "05", headline: "Event name", body: "December · Friday · 10 a.m.", cta: "Register: link in bio" },
  },
  {
    id: "stat-photo", category: "data", name: "Stat on photo",
    useFor: "A headline number tied to a place or operation.",
    kind: "stat-photo", formats: ["portrait"],
    fields: ["stat", "headline", "source", "image"],
    defaults: { stat: "XX M", headline: "What this number means", source: "Source: add source and year", image: asset("photo-stat.jpg") },
  },
  {
    id: "recognition", category: "data", name: "Recognition + congratulations",
    useFor: "Awards, graduations, retirements and safety milestones.",
    kind: "recognition", formats: ["portrait"],
    fields: ["eyebrow", "name", "body", "image"],
    defaults: { eyebrow: "Congratulations", name: "Honoree or team name", body: "Recognized for what they achieved.", image: asset("photo-recognition.png") },
  },
  {
    id: "employee", category: "people", name: "Employee spotlight",
    useFor: "Meet-the-team stories, milestones and safety recognition.",
    kind: "person", formats: ["portrait"],
    fields: ["name", "role", "body", "image"],
    defaults: { name: "First Last", role: "Job title · Site, State or Province", body: "“A short quote in their own words.”" },
  },
  {
    id: "hiring", category: "people", name: "Hiring + careers",
    useFor: "Open roles, co-op, SkillBridge and readiness programs.",
    kind: "person", formats: ["portrait"],
    fields: ["headline", "body", "cta", "image"],
    defaults: { headline: "Job title or program name", body: "Location · Full-time", cta: "Apply at mosaicco.com/careers" },
  },
  {
    id: "video", category: "people", name: "Video cover",
    useFor: "Feed cover for videos and Reels.",
    kind: "video", formats: ["portrait"],
    fields: ["headline", "image"],
    defaults: { headline: "Video title, two lines max", image: asset("photo-video.jpg") },
  },
  {
    id: "quote", category: "data", name: "Quote + testimonial",
    useFor: "Employee, farmer, partner or community voices.",
    kind: "quote", formats: ["portrait"],
    fields: ["body", "name", "role", "image"],
    defaults: { body: "“Quote text goes here. Keep it concise so it reads easily on a phone.”", name: "First Last", role: "Title, Site or Organization", image: asset("headshot.png") },
  },
  {
    id: "photo-story", category: "carousel", name: "Photo story",
    useFor: "Site stories, partnership recaps and process walk-throughs.",
    kind: "carousel", formats: ["portrait"],
    fields: ["eyebrow", "headline", "image"],
    defaults: { eyebrow: "Inside Mosaic", headline: "Carousel headline three lines max" },
  },
  {
    id: "text-photo-carousel", category: "carousel", name: "Text-led + photos",
    useFor: "Partnership round-ups, multi-site updates and explainers.",
    kind: "carousel", formats: ["portrait"],
    fields: ["eyebrow", "headline", "image"],
    defaults: { eyebrow: "Program update", headline: "Carousel headline three lines max" },
  },
  {
    id: "by-numbers", category: "carousel", name: "By the numbers",
    useFor: "Site facts, year-in-review, economic impact and safety milestones.",
    kind: "carousel", formats: ["portrait"],
    fields: ["eyebrow", "headline", "stat", "source"],
    defaults: { eyebrow: "By the numbers", headline: "Topic, site or year in review", stat: "XX%", source: "Add one line of context or source" },
  },
]

const formatMeta: Record<FormatId, { label: string; size: string; width: number; height: number }> = {
  portrait: { label: "4:5 Feed Post", size: "1080 × 1350", width: 1080, height: 1350 },
  square: { label: "1:1 Square", size: "1080 × 1080", width: 1080, height: 1080 },
  story: { label: "9:16 Story", size: "1080 × 1920", width: 1080, height: 1920 },
  landscape: { label: "1.91:1 Landscape", size: "1200 × 628", width: 1200, height: 628 },
}

function outputsFor(template: Template, selectedPlatforms: Platform[]) {
  const outputs: FormatId[] = ["portrait"]
  const includesMeta = selectedPlatforms.includes("Instagram") || selectedPlatforms.includes("Facebook")
  if (includesMeta && template.formats.includes("story") && template.category !== "carousel") {
    outputs.push("story")
  }
  return outputs
}

const initialContent: Content = {
  eyebrow: "Mosaic update",
  headline: "Helping the world grow the food it needs.",
  body: "From mine to field, our work supports growers and nourishes communities.",
  cta: "Learn more",
  stat: "XX%",
  source: "Source: add source and year",
  name: "First Last",
  role: "Job title · Site, State or Province",
  image: asset("photo-field.jpg"),
}

function createCarouselSlides(): CarouselSlide[] {
  return [
    { ...initialContent, role: "cover", eyebrow: "Inside Mosaic", headline: "A closer look at how we help the world grow" },
    { ...initialContent, role: "content", stat: "01", headline: "Start with the story", body: "Add two or three lines of supporting copy that move the story forward.", image: asset("photo-operation.jpg") },
    { ...initialContent, role: "content", stat: "02", headline: "Show the impact", body: "Keep each slide focused on one clear point for easy reading." },
    { ...initialContent, role: "content", stat: "03", headline: "Bring it to life", body: "Use an approved image and concise copy to complete the story.", image: asset("photo-person.jpg") },
    { ...initialContent, role: "closing", headline: "Growing progress together", body: "Learn more about Mosaic’s work.", cta: "Learn more at mosaicco.com" },
  ]
}

function Icon({ name, size = 18 }: { name: "arrow" | "back" | "check" | "download" | "lock" | "image"; size?: number }) {
  const paths = {
    arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
    back: <><path d="M19 12H5m5-5-5 5 5 5" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    download: <><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="1" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="1" /><circle cx="9" cy="10" r="2" /><path d="m4 18 5-5 3 3 3-4 5 6" /></>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function Progress({ step }: { step: Step }) {
  const labels = ["Platforms & purpose", "Choose template", "Design", "Review"]
  return (
    <ol className="progress" aria-label="Creation progress">
      {labels.map((label, index) => {
        const number = index + 1
        return (
          <li key={label} className={number === step ? "active" : number < step ? "complete" : ""}>
            <span>{number < step ? <Icon name="check" size={12} /> : number}</span>
            <b>{label}</b>
          </li>
        )
      })}
    </ol>
  )
}

function TemplateThumbnail({ template }: { template: Template }) {
  return (
    <div className={`template-thumb thumb-${template.id}`}>
      <img className="thumb-logo" src={asset("mosaic-logo-tab.png")} alt="" />
      {(template.kind === "stat" || template.kind === "stat-photo" || template.kind === "infographic") && <strong>XX%</strong>}
      {template.kind === "event" && <strong>05</strong>}
      {(template.kind === "person" || template.kind === "recognition") && <span className="thumb-card" />}
      {template.kind === "quote" && <strong className="thumb-quote">“</strong>}
      {template.kind === "video" && <span className="thumb-play">▶</span>}
      {template.kind === "carousel" && <span className="thumb-counter">01 / 05</span>}
      <span className="thumb-copy" />
    </div>
  )
}

function wrapText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = []
  for (const paragraph of text.trim().split(/\n/)) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean)
    let line = ""
    for (const word of words) {
      const next = line ? `${line} ${word}` : word
      if (line && context.measureText(next).width > maxWidth) {
        lines.push(line)
        line = word
      } else line = next
    }
    if (line) lines.push(line)
  }
  return lines
}

function loadImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = source
  })
}

function drawCover(context: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const sw = width / scale
  const sh = height / scale
  context.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, 0, 0, width, height)
}

function drawFittedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  lineHeight: number,
  regionLines: number,
  minimumSize: number,
  label: string,
) {
  const initialFont = context.font
  const match = initialFont.match(/(\d+(?:\.\d+)?)px/)
  const initialSize = match ? Number(match[1]) : minimumSize
  const height = lineHeight * regionLines
  for (let size = initialSize; size >= minimumSize; size -= 1) {
    context.font = initialFont.replace(/(\d+(?:\.\d+)?)px/, `${size}px`)
    const lines = wrapText(context, text, width)
    const fittedLineHeight = lineHeight * (size / initialSize)
    if (lines.length * fittedLineHeight <= height && lines.every((line) => context.measureText(line).width <= width)) {
      lines.forEach((line, index) => context.fillText(line, x, y + index * fittedLineHeight))
      return ""
    }
  }

  context.fillStyle = "rgba(137,42,30,.9)"
  context.fillRect(x, y - minimumSize, width, Math.min(height, minimumSize * 2.7))
  context.fillStyle = "#fff"
  context.font = `500 ${Math.max(16, minimumSize * .72)}px "Open Sans:Medium"`
  context.fillText(`${label} is too long — shorten to preview`, x + 16, y + 8)
  return `${label} is too long for this template at its minimum readable size.`
}

function App() {
  const [step, setStep] = useState<Step>(1)
  const [platforms, setPlatforms] = useState<Platform[]>(["LinkedIn"])
  const [category, setCategory] = useState<CategoryId>("photo")
  const [templateId, setTemplateId] = useState<TemplateId>("photo-body")
  const [format, setFormat] = useState<FormatId>("portrait")
  const [content, setContent] = useState<Content>(initialContent)
  const [carouselSlides, setCarouselSlides] = useState<CarouselSlide[]>(createCarouselSlides)
  const [activeSlide, setActiveSlide] = useState(0)
  const [imageError, setImageError] = useState("")
  const [fitWarnings, setFitWarnings] = useState<string[]>([])
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const template = templates.find((item) => item.id === templateId) ?? templates[2]
  const filteredTemplates = useMemo(() => templates.filter((item) => item.category === category), [category])
  const meta = formatMeta[format]
  const generatedOutputs = useMemo(() => outputsFor(template, platforms), [platforms, template])
  const activeContent = template.kind === "carousel" ? carouselSlides[activeSlide] : content
  const activeFields: (keyof Content)[] = template.kind !== "carousel"
    ? template.fields
    : activeContent.role === "cover"
      ? ["eyebrow", "headline", "image"]
      : activeContent.role === "closing" && template.id !== "text-photo-carousel"
        ? ["headline", "body", "cta"]
        : template.id === "by-numbers"
          ? ["stat", "headline", "source", "image"]
          : ["headline", "body", "image"]

  const selectTemplate = (item: Template) => {
    setTemplateId(item.id)
    setFormat("portrait")
    setContent((current) => ({ ...current, ...item.defaults }))
    if (item.kind === "carousel") {
      setCarouselSlides(createCarouselSlides())
      setActiveSlide(0)
    }
  }

  useEffect(() => {
    if (!generatedOutputs.includes(format)) setFormat("portrait")
  }, [generatedOutputs, format])

  useEffect(() => {
    let active = true
    const render = async () => {
      const canvas = canvasRef.current
      if (!canvas) return
      canvas.width = meta.width
      canvas.height = meta.height
      const context = canvas.getContext("2d")
      if (!context) return
      await document.fonts.ready
      const [logo, photo, pattern] = await Promise.all([
        loadImage(asset("mosaic-logo-tab.png")),
        loadImage(activeContent.image),
        loadImage(asset("pattern-dark.svg")),
      ])
      if (!active) return
      const { width, height } = meta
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
          const gradient = context.createLinearGradient(0, height * .35, 0, height)
          gradient.addColorStop(0, "rgba(0,0,0,0)")
          gradient.addColorStop(1, "rgba(0,0,0,.76)")
          context.fillStyle = gradient
          context.fillRect(0, 0, width, height)
          context.fillStyle = "rgba(0,0,0,.16)"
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
      } else if (template.id === "text-light" || template.kind === "recognition") {
        context.fillStyle = "#f8f8f8"
        context.fillRect(0, 0, width, height)
        context.globalAlpha = .07
        context.drawImage(pattern, -width, height * .35, width * 3, height)
        context.globalAlpha = 1
      } else if ((template.kind === "text" && template.id === "text-green") || (template.id === "photo-story" && carouselRole === "closing")) {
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
        const baseY = format === "story" ? height * .58 : template.id === "photo-short" ? height * .66 : height * .55
        if (template.id === "photo-card") {
          const cardTop = height * .51
          context.fillStyle = "#80b22f"
          context.fillRect(left, cardTop, available, height * .36)
          context.fillStyle = "#fff"
          context.font = `500 ${typeScale.headlineCompact}px ${medium}`
          trackFit(drawFittedText(context, activeContent.headline, left + 42 * sx, cardTop + 100 * sy, available - 84 * sx, typeScale.headlineCompact * 1.2, 3, typeScale.minimumCompact, "Headline"))
          context.font = `400 ${36}px ${regular}`
          trackFit(drawFittedText(context, activeContent.body, left + 42 * sx, cardTop + 315 * sy, available - 84 * sx, 48 * sy, 2, typeScale.minimumUtility, "Supporting copy"))
          context.fillStyle = "#d9de90"
          context.fillRect(left + 42 * sx, cardTop + 390 * sy, 570 * sx, 72 * sy)
          context.fillStyle = "#1e1e1e"
          context.font = `400 ${32}px ${regular}`
          trackFit(drawFittedText(context, activeContent.cta, left + 65 * sx, cardTop + 437 * sy, 520 * sx, 38 * sy, 1, typeScale.minimumUtility, "Call to action"))
        } else {
        if (template.id === "photo-eyebrow") {
          context.fillStyle = "#fff"
          context.font = `400 ${typeScale.eyebrow}px ${regular}`
          trackFit(drawFittedText(context, activeContent.eyebrow, left, baseY - 52 * sy, available, typeScale.eyebrow * 1.2, 1, typeScale.minimumUtility, "Eyebrow"))
        }
        context.fillStyle = "#d9de90"
        context.fillRect(left, baseY, 248 * sx, 8 * sy)
        context.fillStyle = "#fff"
        const headlineSize = format === "landscape" ? typeScale.headlineCompact : typeScale.headline
        context.font = `400 ${headlineSize}px ${regular}`
        trackFit(drawFittedText(context, activeContent.headline, left, baseY + 105 * sy, available, headlineSize * 1.2, template.id === "photo-short" || format === "story" ? 3 : 2, typeScale.minimumHeadline, "Headline"))
        if (template.id !== "photo-short" && template.id !== "photo-eyebrow") {
          const bodySize = typeScale.body
          context.font = `400 ${bodySize}px ${regular}`
          trackFit(drawFittedText(context, activeContent.body, left, baseY + 360 * sy, available, bodySize * 1.4, template.id === "photo-partner" ? 2 : 4, typeScale.minimumBody, template.id === "photo-partner" ? "Partner details" : "Supporting copy"))
        }
        }
      } else if (template.kind === "text") {
        const lightTemplate = template.id === "text-light"
        const top = height * .34
        context.fillStyle = lightTemplate ? "#263d40" : "#fff"
        const statementTemplate = template.id === "text-heavy" || lightTemplate
        const headlineSize = statementTemplate ? typeScale.headlineCompact : typeScale.headline
        context.font = `${statementTemplate ? 500 : 400} ${headlineSize}px ${statementTemplate ? medium : regular}`
        trackFit(drawFittedText(context, content.headline, left, top, available, headlineSize * 1.2, 4, statementTemplate ? typeScale.minimumCompact : typeScale.minimumHeadline, "Headline"))
        if (statementTemplate) {
          context.fillStyle = "#f0be10"
          context.fillRect(left, top + 355 * sy, 125 * sx, 4 * sy)
          context.fillStyle = lightTemplate ? "#4f5858" : "#fff"
          const bodySize = typeScale.body
          context.font = `400 ${bodySize}px ${regular}`
          trackFit(drawFittedText(context, content.body, left, top + 420 * sy, available, bodySize * 1.4, 8, typeScale.minimumBody, "Supporting copy"))
        } else {
          context.fillStyle = "#d9de90"
          context.fillRect(left, height * .72, 480 * sx, 92 * sy)
          context.fillStyle = "#1e1e1e"
          const ctaSize = typeScale.callToAction
          context.font = `400 ${ctaSize}px ${regular}`
          trackFit(drawFittedText(context, content.cta, left + 32 * sx, height * .72 + 58 * sy, 416 * sx, ctaSize * 1.2, 1, typeScale.minimumUtility, "Call to action"))
        }
      } else if (template.kind === "split") {
        const copyTop = template.id === "text-photo" ? height * .5 : height * .18
        context.fillStyle = "#263d40"
        context.font = `500 ${typeScale.headlineCompact}px ${medium}`
        trackFit(drawFittedText(context, content.headline, left, copyTop, available, typeScale.headlineCompact * 1.2, 3, typeScale.minimumCompact, "Headline"))
        context.fillStyle = "#80b22f"
        context.fillRect(left, copyTop + 245 * sy, 160 * sx, 6 * sy)
        context.fillStyle = "#4f5858"
        context.font = `400 ${typeScale.body}px ${regular}`
        trackFit(drawFittedText(context, content.body, left, copyTop + 330 * sy, available, typeScale.body * 1.4, 2, typeScale.minimumBody, "Supporting copy"))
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
      setFitWarnings((current) => current.join("|") === warnings.join("|") ? current : warnings)
    }
    render().catch((error) => console.error("Could not render template", error))
    return () => { active = false }
  }, [activeSlide, carouselSlides, content, format, meta, step, template])

  const update = (key: keyof Content, value: string) => {
    if (template.kind === "carousel") {
      setCarouselSlides((slides) => slides.map((slide, index) => index === activeSlide ? { ...slide, [key]: value } : slide))
      return
    }
    setContent((current) => ({ ...current, [key]: value }))
  }

  const addCarouselSlide = () => {
    if (carouselSlides.length >= 20) return
    const insertAt = activeContent.role === "closing" ? carouselSlides.length - 1 : Math.max(1, activeSlide + 1)
    const newSlide: CarouselSlide = {
      ...initialContent,
      role: "content",
      stat: "XX%",
      headline: template.id === "by-numbers" ? "What this number means" : "New slide title",
      body: "Add supporting copy that moves the story forward.",
      source: "Add one line of context or source",
    }
    setCarouselSlides((slides) => [...slides.slice(0, insertAt), newSlide, ...slides.slice(insertAt)])
    setActiveSlide(insertAt)
  }

  const removeCarouselSlide = () => {
    if (activeContent.role !== "content" || carouselSlides.length <= 3) return
    setCarouselSlides((slides) => slides.filter((_, index) => index !== activeSlide))
    setActiveSlide((slide) => Math.max(0, slide - 1))
  }

  const uploadImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== "string") return
      const image = new Image()
      image.onload = () => {
        if (Math.min(image.naturalWidth, image.naturalHeight) < 1080) {
          setImageError("Image is too small. Use an approved image with at least 1080 px on its shortest side.")
          return
        }
        setImageError("")
        update("image", reader.result as string)
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
    event.target.value = ""
  }

  const download = () => {
    const canvas = canvasRef.current
    if (!canvas || imageError || fitWarnings.length) return
    canvas.toBlob((blob) => {
      if (!blob) return
      const link = document.createElement("a")
      link.download = `mosaic-${template.id}-${format}.png`
      link.href = URL.createObjectURL(blob)
      link.click()
      URL.revokeObjectURL(link.href)
    }, "image/png")
  }

  const goBack = () => setStep((current) => Math.max(1, current - 1) as Step)

  return (
    <main className={`app app-step-${step}`}>
      <header className="app-header">
        <div className="app-brand"><img src={asset("mosaic-logo-tab.png")} alt="Mosaic" /><div><strong>Social Studio</strong><span>Approved social graphics</span></div></div>
        <Progress step={step} />
        <div className="header-lock"><Icon name="lock" size={14} /> Brand settings locked</div>
      </header>

      {step === 1 && (
        <section className="flow-page">
          <div className="page-heading"><p>Step 1 of 4</p><h1>Where will you share this?</h1><span>Choose one or more platforms and the purpose of your post. We’ll only show approved templates that fit.</span></div>
          <div className="setup-block">
            <div className="block-heading"><span>01</span><div><h2>Select platforms</h2><p>You can select more than one.</p></div></div>
            <div className="platform-grid">
              {(["LinkedIn", "Instagram", "Facebook", "X"] as Platform[]).map((item) => {
                const selected = platforms.includes(item)
                return <button key={item} className={selected ? "selected" : ""} onClick={() => setPlatforms((current) => selected ? current.filter((platform) => platform !== item) : [...current, item])}><span className="selection-box">{selected && <Icon name="check" size={13} />}</span><strong>{item}</strong><small>{item === "Instagram" || item === "Facebook" ? "Feed · Stories" : "Feed posts"}</small></button>
              })}
            </div>
          </div>
          <div className="setup-block">
            <div className="block-heading"><span>02</span><div><h2>What are you creating?</h2><p>This filters the approved template library.</p></div></div>
            <div className="category-grid">
              {categories.map((item) => <button key={item.id} className={category === item.id ? "selected" : ""} onClick={() => setCategory(item.id)}><span className="radio"><i /></span><strong>{item.title}</strong><small>{item.description}</small></button>)}
            </div>
          </div>
          <div className="page-footer"><p><Icon name="lock" size={14} /> Layout, typography, logo and brand styling stay locked.</p><button className="primary-button" disabled={!platforms.length} onClick={() => setStep(2)}>Browse approved templates <Icon name="arrow" size={16} /></button></div>
        </section>
      )}

      {step === 2 && (
        <section className="flow-page template-page">
          <button className="back-button" onClick={goBack}><Icon name="back" size={16} /> Back</button>
          <div className="page-heading"><p>Step 2 of 4</p><h1>Choose an approved template.</h1><span>{categories.find((item) => item.id === category)?.title} · {platforms.join(", ")}</span></div>
          <div className="template-grid">
            {filteredTemplates.map((item) => <button className={`template-card ${templateId === item.id ? "selected" : ""}`} key={item.id} onClick={() => selectTemplate(item)}><TemplateThumbnail template={item} /><span className="template-copy"><span><strong>{item.name}</strong>{templateId === item.id && <i><Icon name="check" size={12} /></i>}</span><small>{item.useFor}</small><em>{outputsFor(item, platforms).map((id) => formatMeta[id].label).join(" + ")}</em></span></button>)}
          </div>
          <div className="page-footer"><p>Only fields shown by the selected template can be edited.</p><button className="primary-button" onClick={() => setStep(3)}>Use this template <Icon name="arrow" size={16} /></button></div>
        </section>
      )}

      {(step === 3 || step === 4) && (
        <section className="editor-layout">
          <aside className="editor-panel">
            <div className="panel-top"><button className="back-button" onClick={goBack}><Icon name="back" size={16} /> Back</button><span>{step === 3 ? "Edit content" : "Review & validate"}</span></div>
            {step === 3 ? (
              <div className="panel-scroll">
                <div className="locked-note"><Icon name="lock" size={15} /><div><strong>{template.name}{template.kind === "carousel" ? ` · Slide ${activeSlide + 1} of ${carouselSlides.length}` : ""}</strong><span>Design settings are locked to the approved template.</span></div></div>
                <div className="field-group"><p>We’ll create</p><div className="output-summary">{generatedOutputs.map((id) => <div key={id}><span className={`ratio ratio-${id}`} /><span><b>{formatMeta[id].label}</b><small>{formatMeta[id].size}{id === "story" ? " · No logo tab" : ""}</small></span><Icon name="check" size={14} /></div>)}</div></div>
                <div className="field-group"><p>Replace content</p>
                  {activeFields.map((field) => field === "image" ? (
                    <div className="image-field" key={field}><span>Approved image</span><button onClick={() => fileRef.current?.click()}><Icon name="image" size={16} /> Replace image</button><input ref={fileRef} hidden type="file" accept="image/*" onChange={uploadImage} />{imageError && <small className="error">{imageError}</small>}</div>
                  ) : (
                    <label className="editor-field" key={field}><span><b>{field === "body" ? "Supporting copy" : field.charAt(0).toUpperCase() + field.slice(1)}</b><small>Fits automatically</small></span>{field === "body" ? <textarea rows={4} value={activeContent[field]} onChange={(event) => update(field, event.target.value)} /> : <input value={activeContent[field]} onChange={(event) => update(field, event.target.value)} />}</label>
                  ))}
                  {fitWarnings.map((warning) => <div className="copy-warning" role="alert" key={warning}>{warning} Shorten the copy before export.</div>)}
                </div>
              </div>
            ) : (
              <div className="panel-scroll review-panel">
                <div className="validation-card passed"><Icon name="check" size={17} /><div><strong>Template structure</strong><span>Logo, layout, type and overlays are locked.</span></div></div>
                <div className={`validation-card ${fitWarnings.length ? "failed" : "passed"}`}><Icon name={fitWarnings.length ? "image" : "check"} size={17} /><div><strong>Copy fit</strong><span>{fitWarnings.length ? fitWarnings.join(" ") : "All copy fits its template regions at a readable size."}</span></div></div>
                <div className={`validation-card ${imageError ? "failed" : "passed"}`}><Icon name={imageError ? "image" : "check"} size={17} /><div><strong>Image resolution</strong><span>{imageError || "Image meets the 1080 px minimum."}</span></div></div>
                <div className="governance-note"><strong>Before publishing</strong><ul><li>Add platform alt text</li><li>Complete Sprout tagging</li><li>Follow the social approval workflow</li></ul></div>
              </div>
            )}
          </aside>
          <div className="preview-workspace">
            <div className="preview-toolbar"><div><span className="status-dot" /> {step === 3 ? "Live preview" : "Ready to export"}</div>{generatedOutputs.length > 1 ? <div className="preview-output-tabs" aria-label="Preview generated outputs">{generatedOutputs.map((id) => <button key={id} className={format === id ? "active" : ""} onClick={() => setFormat(id)}>{formatMeta[id].label}</button>)}</div> : <strong>{formatMeta[format].label} · {formatMeta[format].size}</strong>}</div>
            <div className="canvas-stage"><div className={`canvas-shell canvas-${format}`}><canvas ref={canvasRef} /></div></div>
            {template.kind === "carousel" && (
              <nav className="carousel-navigator" aria-label="Carousel slides">
                <button className="carousel-arrow" disabled={activeSlide === 0} onClick={() => setActiveSlide((slide) => Math.max(0, slide - 1))}><Icon name="back" size={15} /> Previous</button>
                <div className="slide-thumbnails">
                  {carouselSlides.map((slide, index) => (
                    <button key={index} className={activeSlide === index ? "active" : ""} onClick={() => setActiveSlide(index)}>
                      <span className={`slide-mini slide-mini-${slide.role} ${template.id === "by-numbers" ? "numbers" : ""}`}>{String(index + 1).padStart(2, "0")}</span>
                      <small>{slide.role === "cover" ? "Cover" : slide.role === "closing" ? "Closing" : `Slide ${index + 1}`}</small>
                    </button>
                  ))}
                </div>
                <button className="carousel-arrow next" disabled={activeSlide === carouselSlides.length - 1} onClick={() => setActiveSlide((slide) => Math.min(carouselSlides.length - 1, slide + 1))}>Next <Icon name="arrow" size={15} /></button>
                <div className="carousel-management">
                  <span>{carouselSlides.length} slides · Maximum 20</span>
                  <button disabled={carouselSlides.length >= 20} onClick={addCarouselSlide}>+ Add slide</button>
                  <button disabled={activeContent.role !== "content" || carouselSlides.length <= 3} onClick={removeCarouselSlide}>Remove slide</button>
                </div>
              </nav>
            )}
            <div className="editor-footer">
              <div><strong>{template.name}</strong><span>{platforms.join(" · ")}</span></div>
              {step === 3 ? <button className="primary-button" onClick={() => setStep(4)}>Review & validate <Icon name="arrow" size={16} /></button> : <button className="primary-button" disabled={!!imageError || !!fitWarnings.length} onClick={download}><Icon name="download" size={17} /> Download PNG</button>}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

export default App
