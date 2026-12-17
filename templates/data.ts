export type Platform = "LinkedIn" | "Instagram" | "Facebook" | "X"
export type CategoryId = "text" | "photo" | "data" | "people" | "carousel"
export type TemplateId =
  | "text-green" | "text-photo" | "text-heavy"
  | "infographic-dark" | "infographic-site" | "infographic-photo"
  | "photo-body" | "photo-partner" | "photo-card"
  | "text-photo-bottom" | "text-photo-pair" | "employee" | "hiring" | "video"
  | "quote" | "big-stat" | "stat-photo" | "event" | "recognition"
  | "text-photo-carousel" | "photo-story" | "by-numbers"
export type FormatId = "portrait" | "square" | "story" | "landscape"
export type Step = 1 | 2 | 3

export type Content = {
  eyebrow: string
  headline: string
  body: string
  locationDate: string
  cta: string
  stat: string
  source: string
  name: string
  role: string
  image: string
}
export type CarouselSlide = Content & {
  role: "cover" | "content" | "closing"
}

export type Template = {
  id: TemplateId
  category: CategoryId
  name: string
  useFor: string
  kind: "text" | "photo" | "stat" | "event" | "person" | "carousel" | "split" | "infographic" | "quote" | "recognition" | "video" | "stat-photo"
  formats: FormatId[]
  fields: (keyof Content)[]
  defaults: Partial<Content>
}

export function usesSharedHeadlineStyle(id: TemplateId) {
  return id === "text-green" || id === "text-heavy" || id === "text-photo" || id === "photo-partner"
}

export const statementBackgrounds = [
  { id: "deep-gray", label: "Deep gray", color: "#404656", bodyColor: "#fff", patternOpacity: .1 },
  { id: "off-white", label: "Off white", color: "#f8f8f8", bodyColor: "#4f5858", patternOpacity: .5 },
  { id: "gray-green", label: "Gray green", color: "#80a45d", bodyColor: "#fff", patternOpacity: .1 },
] as const

export type StatementBackground = (typeof statementBackgrounds)[number]

export type PartnerLogo = { name: string; src: string }
export type PartnerLogoPlacement = "top-right" | "bottom-band"
export const maxPartnerLogos = 4

export const asset = (path: string) => `${import.meta.env.BASE_URL}assets/social/${path}`

export const categories: { id: CategoryId; title: string; description: string; comingSoon?: boolean }[] = [
  { id: "text", title: "Text-led posts", description: "Copy-first templates when there is no strong photo." },
  { id: "photo", title: "Photo-led posts", description: "Lead with a strong image and a concise message." },
  { id: "data", title: "Data, quotes & events", description: "Numbers, voices and dates at a glance.", comingSoon: true },
  { id: "people", title: "People, careers & video", description: "Put Mosaic people and stories front and center.", comingSoon: true },
  { id: "carousel", title: "Carousels", description: "Guided multi-slide stories and explainers.", comingSoon: true },
]

export const templates: Template[] = [
  {
    id: "text-green", category: "text", name: "Text only + CTA",
    useFor: "Announcements, reminders and campaign messages without a strong photo.",
    kind: "text", formats: ["portrait", "square", "story"],
    fields: ["headline", "cta"],
    defaults: { headline: "Headline three lines max", cta: "Learn more" },
  },
  {
    id: "text-heavy", category: "text", name: "Official statement",
    useFor: "Policy positions, responses and community or corporate updates.",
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
    id: "photo-body", category: "photo", name: "Photo + statement",
    useFor: "Brand moments, observances and campaigns with an optional eyebrow and supporting copy.",
    kind: "photo", formats: ["portrait", "square", "story", "landscape"],
    fields: ["eyebrow", "headline", "body", "image"],
    defaults: { eyebrow: "", headline: "Helping the world grow the food it needs.", body: "From mine to field, our work supports growers and nourishes communities." },
  },
  {
    id: "photo-partner", category: "photo", name: "Photo + partner co-brand",
    useFor: "Partnerships and sponsorship impact stories.",
    kind: "photo", formats: ["portrait"],
    fields: ["headline", "locationDate", "image"],
    defaults: { headline: "Headline about the partnership or impact", locationDate: "", image: asset("photo-partner.jpg") },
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

export const formatMeta: Record<FormatId, { label: string; size: string; width: number; height: number }> = {
  portrait: { label: "4:5 Feed Post", size: "1080 × 1350", width: 1080, height: 1350 },
  square: { label: "1:1 Square", size: "1080 × 1080", width: 1080, height: 1080 },
  story: { label: "9:16 Story", size: "1080 × 1920", width: 1080, height: 1920 },
  landscape: { label: "1.91:1 Landscape", size: "1200 × 628", width: 1200, height: 628 },
}

export function outputsFor(template: Template, selectedPlatforms: Platform[]) {
  const outputs: FormatId[] = ["portrait"]
  const includesMeta = selectedPlatforms.includes("Instagram") || selectedPlatforms.includes("Facebook")
  if (includesMeta && template.formats.includes("story") && template.category !== "carousel") {
    outputs.push("story")
  }
  return outputs
}

export const initialContent: Content = {
  eyebrow: "Mosaic update",
  headline: "Helping the world grow the food it needs.",
  body: "From mine to field, our work supports growers and nourishes communities.",
  locationDate: "",
  cta: "Learn more",
  stat: "XX%",
  source: "Source: add source and year",
  name: "First Last",
  role: "Job title · Site, State or Province",
  image: asset("photo-field.jpg"),
}

export function createCarouselSlides(): CarouselSlide[] {
  return [
    { ...initialContent, role: "cover", eyebrow: "Inside Mosaic", headline: "A closer look at how we help the world grow" },
    { ...initialContent, role: "content", stat: "01", headline: "Start with the story", body: "Add two or three lines of supporting copy that move the story forward.", image: asset("photo-operation.jpg") },
    { ...initialContent, role: "content", stat: "02", headline: "Show the impact", body: "Keep each slide focused on one clear point for easy reading." },
    { ...initialContent, role: "content", stat: "03", headline: "Bring it to life", body: "Use an approved image and concise copy to complete the story.", image: asset("photo-person.jpg") },
    { ...initialContent, role: "closing", headline: "Growing progress together", body: "Learn more about Mosaic’s work.", cta: "Learn more at mosaicco.com" },
  ]
}
