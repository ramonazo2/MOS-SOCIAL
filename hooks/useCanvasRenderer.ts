import { useLayoutEffect, useRef, useState } from "react"
import { type CarouselSlide, type Content, type FormatId, type PartnerLogo, type PartnerLogoPlacement, type StatementBackground, type Step, type Template } from "../templates/data"
import { renderCanvas } from "../templates/renderCanvas"

export function useCanvasRenderer({ activeSlide, carouselSlides, content, format, meta, partnerLogos, partnerLogoPlacement, statementBackground, step, template }: {
  activeSlide: number
  carouselSlides: CarouselSlide[]
  content: Content
  format: FormatId
  meta: { width: number; height: number }
  partnerLogos?: readonly PartnerLogo[]
  partnerLogoPlacement?: PartnerLogoPlacement
  statementBackground: StatementBackground
  step: Step
  template: Template
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [fitWarnings, setFitWarnings] = useState<string[]>([])
  const [isRendering, setIsRendering] = useState(false)

  useLayoutEffect(() => {
    let active = true
    let revision = 0
    let frame = 0
    const render = async () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const currentRevision = ++revision
      const isCurrent = () => active && revision === currentRevision
      setIsRendering(true)
      try {
        const warnings = await renderCanvas({ canvas, activeSlide, carouselSlides, content, format, meta, partnerLogos, partnerLogoPlacement, statementBackground, template, isCurrent })
        if (isCurrent() && warnings) setFitWarnings((current) => current.join("|") === warnings.join("|") ? current : warnings)
      } catch (error) {
        if (!isCurrent()) return
        console.error("Could not render template", error)
        setFitWarnings(["Could not render template. Check the browser console for details."])
      } finally {
        if (isCurrent()) setIsRendering(false)
      }
    }
    void render()
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => { void render() })
    })
    observer.observe(document.head, { childList: true, subtree: true, characterData: true, attributes: true })
    return () => {
      active = false
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [activeSlide, carouselSlides, content, format, meta, partnerLogos, partnerLogoPlacement, statementBackground, step, template])

  return { canvasRef, fitWarnings, isRendering }
}
