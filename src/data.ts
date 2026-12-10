/**
 * Data: Templates, Categories, and Formatting metadata
 * Updated with messaging-intent focused descriptions
 */

import { type Category, type Template, type FormatId, type Content, type CarouselSlide } from './types'

const asset = (path: string) => `${import.meta.env.BASE_URL}assets/social/${path}`

/**
 * Updated categories with messaging intent focus
 * Instead of visual categories, these describe the goal/outcome
 */
export const categories: Category[] = [
  {
    id: "text",
    title: "Announce or explain",
    description: "Updates, reminders, official statements and copy-first messages."
  },
  {
    id: "photo",
    title: "Lead with a photo",
    description: "Share a strong approved image with a concise message."
  },
  {
    id: "data",
    title: "Share facts, impact or a quote",
    description: "Statistics, testimonials, recognition and important dates."
  },
  {
    id: "people",
    title: "Feature people or opportunities",
    description: "Employee stories, careers, partnerships and video."
  },
  {
    id: "carousel",
    title: "Tell a multi-slide story",
    description: "Walk-throughs, recaps and explainers using a carousel."
  },
]

export const templates: Template[] = [
  {
    id: "text-green",
    category: "text",
    name: "Text only + CTA",
    useFor: "Announcements, reminders and messages without a strong photo.",
    kind: "text",
    formats: ["portrait", "square", "story"],
    fields: ["headline", "cta"],
    defaults: { headline: "Headline three lines max", cta: "Learn more" },
  },
  {
    id: "text-heavy",
    category: "text",
    name: "Official statement",
    useFor: "Policy positions, responses and longer official messages.",
    kind: "text",
    formats: ["portrait"],
    fields: ["headline", "body"],
    defaults: {
      headline: "A clear statement with quiet authority",
      body: "Add the supporting message here. Keep it direct, factual and easy to read on a phone.",
    },
  },
  {
    id: "text-photo",
    category: "text",
    name: "Photo strip + statement",
    useFor: "Copy-heavy explainers about operations, products and sustainability.",
    kind: "split",
    formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: {
      headline: "Mined with precision. Delivered with purpose.",
      body: "Add the supporting explanation here.",
      image: asset("photo-operation.jpg"),
    },
  },
  {
    id: "text-light",
    category: "text",
    name: "Statement · Off-White",
    useFor: "A lighter official statement for community and corporate updates.",
    kind: "text",
    formats: ["portrait"],
    fields: ["headline", "body"],
    defaults: {
      headline: "A clear statement with quiet authority",
      body: "Add the supporting message here. Keep it direct, factual and easy to read on a phone.",
    },
  },
  {
    id: "infographic-dark",
    category: "data",
    name: "Stat list · Deep Gray",
    useFor: "Facility facts with three or four concise statistics.",
    kind: "infographic",
    formats: ["portrait"],
    fields: ["headline", "body"],
    defaults: {
      headline: "Riverview Facility Facts",
      body: "XX  Facility opened\nXX  Employees working daily\nXX  Tons of product produced\nXX  Tons transported daily",
    },
  },
  {
    id: "infographic-site",
    category: "data",
    name: "Stat list on site photo",
    useFor: "Facts tied to one place with a faded site image.",
    kind: "infographic",
    formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: {
      headline: "Riverview Facility Facts",
      body: "XX  Facility opened\nXX  Employees working daily\nXX  Tons of product produced\nXX  Tons transported daily",
      image: asset("photo-infographic.jpg"),
    },
  },
  {
    id: "infographic-photo",
    category: "data",
    name: "Stat list + photo",
    useFor: "Three facts with a supporting photo band.",
    kind: "infographic",
    formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: {
      headline: "Riverview Facility Facts",
      body: "XX  Facility opened\nXX  Employees working daily\nXX  Tons of product produced",
      image: asset("photo-operation.jpg"),
    },
  },
  {
    id: "photo-body",
    category: "photo",
    name: "Photo + headline + body",
    useFor: "Awareness days, quick facts and announcements.",
    kind: "photo",
    formats: ["portrait", "square", "story", "landscape"],
    fields: ["headline", "body", "image"],
    defaults: {
      headline: "Helping the world grow the food it needs.",
      body: "From mine to field, our work supports growers and nourishes communities.",
    },
  },
  {
    id: "photo-short",
    category: "photo",
    name: "Photo + short statement",
    useFor: "Brand moments, holidays and values posts where the photo carries the story.",
    kind: "photo",
    formats: ["portrait", "landscape"],
    fields: ["headline", "image"],
    defaults: { headline: "Growing progress together.", image: asset("photo-short.jpg") },
  },
  {
    id: "photo-eyebrow",
    category: "photo",
    name: "Photo + eyebrow + headline",
    useFor: "Observances, named days and announcements.",
    kind: "photo",
    formats: ["portrait"],
    fields: ["eyebrow", "headline", "image"],
    defaults: {
      eyebrow: "Observance or announcement",
      headline: "Headline for the day or moment",
      image: asset("photo-eyebrow.jpg"),
    },
  },
  {
    id: "photo-partner",
    category: "photo",
    name: "Photo + partner co-brand",
    useFor: "Partnerships and sponsorship impact stories.",
    kind: "photo",
    formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: {
      headline: "Headline about the partnership or impact",
      body: "Partner · Location, State or Province",
      image: asset("photo-partner.jpg"),
    },
  },
  {
    id: "photo-card",
    category: "photo",
    name: "Photo + colour card + CTA",
    useFor: "Programs, registrations, resources and other action-led posts.",
    kind: "photo",
    formats: ["portrait"],
    fields: ["headline", "body", "cta", "image"],
    defaults: {
      headline: "Headline two or three lines max",
      body: "One supporting line of copy.",
      cta: "Learn more at mosaicco.com",
      image: asset("photo-card.jpg"),
    },
  },
  {
    id: "text-photo-bottom",
    category: "people",
    name: "Text top + photo bottom",
    useFor: "Seasonal messages, commitments and thank-you posts.",
    kind: "split",
    formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: {
      headline: "Headline two lines max",
      body: "One supporting line of copy",
      image: asset("photo-team.jpg"),
    },
  },
  {
    id: "text-photo-pair",
    category: "people",
    name: "Text top + photo pair",
    useFor: "Two sites, teams or before-and-after moments.",
    kind: "split",
    formats: ["portrait"],
    fields: ["headline", "body", "image"],
    defaults: {
      headline: "Headline two lines max",
      body: "One supporting line of copy",
      image: asset("photo-site.jpg"),
    },
  },
  {
    id: "big-stat",
    category: "data",
    name: "Big stat",
    useFor: "One headline number: investment, volunteer hours, safety or production.",
    kind: "stat",
    formats: ["portrait"],
    fields: ["eyebrow", "stat", "headline", "source"],
    defaults: {
      eyebrow: "Community impact",
      stat: "XX%",
      headline: "What this number means, two lines max",
      source: "Source: add source and year",
    },
  },
  {
    id: "event",
    category: "data",
    name: "Event + save the date",
    useFor: "Community events, career fairs, ag days and activations.",
    kind: "event",
    formats: ["portrait"],
    fields: ["eyebrow", "stat", "headline", "body", "cta"],
    defaults: {
      eyebrow: "Save the date",
      stat: "05",
      headline: "Event name",
      body: "December · Friday · 10 a.m.",
      cta: "Register: link in bio",
    },
  },
  {
    id: "stat-photo",
    category: "data",
    name: "Stat on photo",
    useFor: "A headline number tied to a place or operation.",
    kind: "stat-photo",
    formats: ["portrait"],
    fields: ["stat", "headline", "source", "image"],
    defaults: {
      stat: "XX M",
      headline: "What this number means",
      source: "Source: add source and year",
      image: asset("photo-stat.jpg"),
    },
  },
  {
    id: "recognition",
    category: "data",
    name: "Recognition + congratulations",
    useFor: "Awards, graduations, retirements and safety milestones.",
    kind: "recognition",
    formats: ["portrait"],
    fields: ["eyebrow", "name", "body", "image"],
    defaults: {
      eyebrow: "Congratulations",
      name: "Honoree or team name",
      body: "Recognized for what they achieved.",
      image: asset("photo-recognition.png"),
    },
  },
  {
    id: "employee",
    category: "people",
    name: "Employee spotlight",
    useFor: "Meet-the-team stories, milestones and safety recognition.",
    kind: "person",
    formats: ["portrait"],
    fields: ["name", "role", "body", "image"],
    defaults: {
      name: "First Last",
      role: "Job title · Site, State or Province",
      body: ""A short quote in their own words."",
    },
  },
  {
    id: "hiring",
    category: "people",
    name: "Hiring + careers",
    useFor: "Open roles, co-op, SkillBridge and readiness programs.",
    kind: "person",
    formats: ["portrait"],
    fields: ["headline", "body", "cta", "image"],
    defaults: {
      headline: "Job title or program name",
      body: "Location · Full-time",
      cta: "Apply at mosaicco.com/careers",
    },
  },
  {
    id: "video",
    category: "people",
    name: "Video cover",
    useFor: "Feed cover for videos and Reels.",
    kind: "video",
    formats: ["portrait"],
    fields: ["headline", "image"],
    defaults: { headline: "Video title, two lines max", image: asset("photo-video.jpg") },
  },
  {
    id: "quote",
    category: "data",
    name: "Quote + testimonial",
    useFor: "Employee, farmer, partner or community voices.",
    kind: "quote",
    formats: ["portrait"],
    fields: ["body", "name", "role", "image"],
    defaults: {
      body: ""Quote text goes here. Keep it concise so it reads easily on a phone."",
      name: "First Last",
      role: "Title, Site or Organization",
      image: asset("headshot.png"),
    },
  },
  {
    id: "photo-story",
    category: "carousel",
    name: "Photo story",
    useFor: "Site stories, partnership recaps and process walk-throughs.",
    kind: "carousel",
    formats: ["portrait"],
    fields: ["eyebrow", "headline", "image"],
    defaults: { eyebrow: "Inside Mosaic", headline: "Carousel headline three lines max" },
  },
  {
    id: "text-photo-carousel",
    category: "carousel",
    name: "Text-led + photos",
    useFor: "Partnership round-ups, multi-site updates and explainers.",
    kind: "carousel",
    formats: ["portrait"],
    fields: ["eyebrow", "headline", "image"],
    defaults: { eyebrow: "Program update", headline: "Carousel headline three lines max" },
  },
  {
    id: "by-numbers",
    category: "carousel",
    name: "By the numbers",
    useFor: "Site facts, year-in-review, economic impact and safety milestones.",
    kind: "carousel",
    formats: ["portrait"],
    fields: ["eyebrow", "headline", "stat", "source"],
    defaults: {
      eyebrow: "By the numbers",
      headline: "Topic, site or year in review",
      stat: "XX%",
      source: "Add one line of context or source",
    },
  },
]

export const formatMeta: Record<FormatId, { label: string; size: string; width: number; height: number }> = {
  portrait: { label: "4:5 Feed Post", size: "1080 × 1350", width: 1080, height: 1350 },
  square: { label: "1:1 Square", size: "1080 × 1080", width: 1080, height: 1080 },
  story: { label: "9:16 Story", size: "1080 × 1920", width: 1080, height: 1920 },
  landscape: { label: "1.91:1 Landscape", size: "1200 × 628", width: 1200, height: 628 },
}

export function outputsFor(template: Template, selectedPlatforms: any[]) {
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
  cta: "Learn more",
  stat: "XX%",
  source: "Source: add source and year",
  name: "First Last",
  role: "Job title · Site, State or Province",
  image: asset("photo-field.jpg"),
}

export function createCarouselSlides(): CarouselSlide[] {
  return [
    {
      ...initialContent,
      role: "cover",
      eyebrow: "Inside Mosaic",
      headline: "A closer look at how we help the world grow",
    },
    {
      ...initialContent,
      role: "content",
      stat: "01",
      headline: "Start with the story",
      body: "Add two or three lines of supporting copy that move the story forward.",
      image: asset("photo-operation.jpg"),
    },
    {
      ...initialContent,
      role: "content",
      stat: "02",
      headline: "Show the impact",
      body: "Keep each slide focused on one clear point for easy reading.",
    },
    {
      ...initialContent,
      role: "content",
      stat: "03",
      headline: "Bring it to life",
      body: "Use an approved image and concise copy to complete the story.",
      image: asset("photo-person.jpg"),
    },
    {
      ...initialContent,
      role: "closing",
      headline: "Growing progress together",
      body: "Learn more about Mosaic's work.",
      cta: "Learn more at mosaicco.com",
    },
  ]
}
