import { useMemo } from "react"
import { useCanvasRenderer } from "../hooks/useCanvasRenderer"
import { createCarouselSlides, formatMeta, initialContent, statementBackgrounds, type Template } from "../templates/data"

export function TemplateThumbnail({ template }: { template: Template }) {
  const content = useMemo(() => ({ ...initialContent, ...template.defaults }), [template])
  const carouselSlides = useMemo(createCarouselSlides, [])
  const { canvasRef, fitWarnings, isRendering } = useCanvasRenderer({
    activeSlide: 0,
    carouselSlides,
    content,
    format: "portrait",
    meta: formatMeta.portrait,
    statementBackground: statementBackgrounds[0],
    step: 3,
    template,
  })

  return (
    <div className="template-thumb" aria-hidden="true">
      <canvas ref={canvasRef} className={`template-canvas template-canvas--${template.id} template-canvas--format-portrait ${template.id === "text-heavy" ? "statement-background--deep-gray" : ""}`} />
      {isRendering && <span className="thumb-status">Loading preview…</span>}
      {!isRendering && fitWarnings.length > 0 && <span className="thumb-status">Preview unavailable</span>}
    </div>
  )
}
