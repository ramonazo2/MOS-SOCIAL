/**
 * Shared types for the Mosaic Social Brand Asset Generator
 */

export type Platform = "LinkedIn" | "Instagram" | "Facebook" | "X"
export type CategoryId = "text" | "photo" | "data" | "people" | "carousel"
export type TemplateId =
  | "text-green" | "text-photo" | "text-heavy" | "text-light"
  | "infographic-dark" | "infographic-site" | "infographic-photo"
  | "photo-body" | "photo-eyebrow" | "photo-short" | "photo-partner" | "photo-card"
  | "text-photo-bottom" | "text-photo-pair" | "employee" | "hiring" | "video"
  | "quote" | "big-stat" | "stat-photo" | "event" | "recognition"
  | "text-photo-carousel" | "photo-story" | "by-numbers"
export type FormatId = "portrait" | "square" | "story" | "landscape"
export type Step = 1 | 2 | 3 | 4

export type Content = {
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

export type Category = {
  id: CategoryId
  title: string
  description: string
}
