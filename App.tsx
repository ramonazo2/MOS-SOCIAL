import { useEffect, useMemo, useRef, useState } from "react"
import { Icon } from "./components/Icon"
import { Progress } from "./components/Progress"
import { TemplateThumbnail } from "./components/TemplateThumbnail"
import { useCanvasRenderer } from "./hooks/useCanvasRenderer"
import { usePartnerLogos } from "./hooks/usePartnerLogos"
import { asset, categories, createCarouselSlides, formatMeta, initialContent, maxPartnerLogos, outputsFor, statementBackgrounds, templates, type CarouselSlide, type CategoryId, type Content, type FormatId, type PartnerLogoPlacement, type Platform, type StatementBackground, type Step, type Template, type TemplateId } from "./templates/data"

function App() {
  const [step, setStep] = useState<Step>(1)
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [category, setCategory] = useState<CategoryId | null>(null)
  const [templateId, setTemplateId] = useState<TemplateId>("photo-body")
  const [format, setFormat] = useState<FormatId>("portrait")
  const [statementBackground, setStatementBackground] = useState<StatementBackground>(statementBackgrounds[0])
  const [content, setContent] = useState<Content>({ ...initialContent, eyebrow: "" })
  const [carouselSlides, setCarouselSlides] = useState<CarouselSlide[]>(createCarouselSlides)
  const [activeSlide, setActiveSlide] = useState(0)
  const [imageError, setImageError] = useState("")
  const [isImageLoading, setIsImageLoading] = useState(false)
  const [partnerLogoPlacement, setPartnerLogoPlacement] = useState<PartnerLogoPlacement>("top-right")
  const { partnerLogos, logoError, isLogoLoading, uploadPartnerLogos, removePartnerLogo } = usePartnerLogos()
  const fileRef = useRef<HTMLInputElement>(null)
  const imageUploadRevision = useRef(0)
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

  const selectCategory = (id: CategoryId) => {
    if (category !== id) {
      const firstTemplate = templates.find((item) => item.category === id)
      if (firstTemplate) selectTemplate(firstTemplate)
    }
    setCategory(id)
  }

  useEffect(() => {
    if (!generatedOutputs.includes(format)) setFormat("portrait")
  }, [generatedOutputs, format])

  const { canvasRef, fitWarnings, isRendering } = useCanvasRenderer({ activeSlide, carouselSlides, content, format, meta, partnerLogos: template.id === "photo-partner" ? partnerLogos : undefined, partnerLogoPlacement, statementBackground, step, template })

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
    const revision = ++imageUploadRevision.current
    const fail = (message: string) => {
      if (revision !== imageUploadRevision.current) return
      setImageError(message)
      setIsImageLoading(false)
    }
    setImageError("")
    setIsImageLoading(true)
    const reader = new FileReader()
    reader.onload = () => {
      if (revision !== imageUploadRevision.current) return
      if (typeof reader.result !== "string") {
        fail("Could not read the image. Please try another file.")
        return
      }
      const source = reader.result
      const image = new Image()
      image.onload = () => {
        if (revision !== imageUploadRevision.current) return
        if (Math.min(image.naturalWidth, image.naturalHeight) < 1080) {
          fail("Image is too small. Use an approved image with at least 1080 px on its shortest side.")
          return
        }
        setImageError("")
        update("image", source)
        setIsImageLoading(false)
      }
      image.onerror = () => fail("Could not load the image. Please try another file.")
      image.src = source
    }
    reader.onerror = () => fail("Could not read the image. Please try another file.")
    reader.readAsDataURL(file)
    event.target.value = ""
  }

  const download = () => {
    const canvas = canvasRef.current
    if (!canvas || isRendering || isImageLoading || (template.id === "photo-partner" && isLogoLoading) || imageError || fitWarnings.length) return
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
      {step === 3 && <header className="app-header"><Progress step={step} /></header>}

      {step === 1 && (
        <section className="flow-page">
          <div className="page-heading"><h1>Where will you share this?</h1><span>Choose one or more platforms and the purpose of your post. We’ll only show approved templates that fit.</span></div>
          <div className="setup-block">
            <div className="block-heading"><span>01</span><div><h2>Select platforms</h2><p>You can select more than one.</p></div></div>
            <div className="platform-grid">
              {(["LinkedIn", "Instagram", "Facebook", "X"] as Platform[]).map((item) => {
                const selected = platforms.includes(item)
                return <button key={item} aria-pressed={selected} className={selected ? "selected" : ""} onClick={() => setPlatforms((current) => selected ? current.filter((platform) => platform !== item) : [...current, item])}><span className="selection-box">{selected && <Icon name="check" size={13} />}</span><strong>{item}</strong><small>{item === "Instagram" || item === "Facebook" ? "Feed · Stories" : "Feed posts"}</small></button>
              })}
            </div>
          </div>
          <div className="setup-block">
            <div className="block-heading"><span>02</span><div><h2>What are you creating?</h2><p>This filters the approved template library.</p></div></div>
            <div className="category-grid">
              {categories.map((item) => <button key={item.id} disabled={item.comingSoon} aria-pressed={category === item.id} className={category === item.id ? "selected" : ""} onClick={() => selectCategory(item.id)}><span className="radio"><i /></span><strong>{item.title}</strong><small>{item.description}</small>{item.comingSoon && <span className="category-coming-soon">Coming soon</span>}</button>)}
            </div>
          </div>
          <div className="page-footer"><button className="primary-button" disabled={!platforms.length || !category} onClick={() => setStep(2)}>Browse approved templates <Icon name="arrow" size={16} /></button></div>
        </section>
      )}

      {step === 2 && (
        <section className="flow-page template-page">
          <button className="back-button" onClick={goBack}><Icon name="back" size={16} /> Back</button>
          <div className="page-heading"><h1>Choose an approved template.</h1><span>{categories.find((item) => item.id === category)?.title} · {platforms.join(", ")}</span></div>
          <div className="template-grid">
            {filteredTemplates.map((item) => <button className={`template-card ${templateId === item.id ? "selected" : ""}`} key={item.id} onClick={() => selectTemplate(item)}><TemplateThumbnail template={item} /><span className="template-copy"><span><strong>{item.name}</strong>{templateId === item.id && <i><Icon name="check" size={12} /></i>}</span><small>{item.useFor}</small><em>{outputsFor(item, platforms).map((id) => formatMeta[id].label).join(" + ")}</em></span></button>)}
          </div>
          <div className="page-footer"><button className="primary-button" onClick={() => setStep(3)}>Use this template <Icon name="arrow" size={16} /></button></div>
        </section>
      )}

      {step === 3 && (
        <section className="editor-layout">
          <aside className="editor-panel">
            <div className="panel-top"><button className="back-button" onClick={goBack}><Icon name="back" size={16} /> Back</button><span>Edit content</span></div>
              <div className="panel-scroll">
                <div className="locked-note"><Icon name="lock" size={15} /><div><strong>{template.name}{template.kind === "carousel" ? ` · Slide ${activeSlide + 1} of ${carouselSlides.length}` : ""}</strong><span>{template.id === "text-heavy" ? "Choose an approved background; layout and typography stay locked." : "Design settings are locked to the approved template."}</span></div></div>
                <div className="field-group"><p>We’ll create</p><div className="output-summary">{generatedOutputs.map((id) => <div key={id}><span className={`ratio ratio-${id}`} /><span><b>{formatMeta[id].label}</b><small>{formatMeta[id].size}{id === "story" ? " · No logo tab" : ""}</small></span><Icon name="check" size={14} /></div>)}</div></div>
                {template.id === "text-heavy" && (
                  <div className="field-group">
                    <fieldset className="background-options">
                      <legend>Background color</legend>
                      <div>{statementBackgrounds.map((option) => (
                        <label key={option.id}>
                          <input className="sr-only" type="radio" name="statement-background" checked={statementBackground.id === option.id} onChange={() => setStatementBackground(option)} />
                          <span><i style={{ backgroundColor: option.color }} />{option.label}</span>
                        </label>
                      ))}</div>
                    </fieldset>
                  </div>
                )}
                <div className="field-group"><p>Replace content</p>
                  {activeFields.map((field) => {
                    if (field === "image") return <div className="image-field" key={field}><span>Approved image</span><button onClick={() => fileRef.current?.click()}><Icon name="image" size={16} /> Replace image</button><input ref={fileRef} hidden type="file" accept="image/*" onChange={uploadImage} />{imageError && <small className="error">{imageError}</small>}</div>
                    const isLocationDate = field === "locationDate"
                    const label = field === "body" ? "Supporting copy" : isLocationDate ? "Location and date" : field.charAt(0).toUpperCase() + field.slice(1)
                    const isOptional = isLocationDate || template.id === "photo-body" && (field === "eyebrow" || field === "body")
                    return <label className="editor-field" key={field}><span><b>{label}</b><small>{isLocationDate ? "Optional · Up to 2 lines" : isOptional ? "Optional · Leave blank to omit" : "Fits automatically"}</small></span>{field === "body" || isLocationDate ? <textarea rows={isLocationDate ? 2 : 4} value={activeContent[field]} onChange={(event) => update(field, event.target.value)} /> : <input value={activeContent[field]} onChange={(event) => update(field, event.target.value)} />}</label>
                  })}
                  {template.id === "photo-partner" && (
                    <div className="partner-logos">
                      <div className="partner-logos-heading"><strong>Partner logos</strong><span>{partnerLogos.length} / {maxPartnerLogos}</span></div>
                      <p>Add up to four logos. Transparent PNGs work best.</p>
                      <fieldset className="logo-placement-options">
                        <legend>Logo placement</legend>
                        <div>
                          <label><input type="radio" name="partner-logo-placement" value="top-right" checked={partnerLogoPlacement === "top-right"} onChange={() => setPartnerLogoPlacement("top-right")} /> Top right</label>
                          <label><input type="radio" name="partner-logo-placement" value="bottom-band" checked={partnerLogoPlacement === "bottom-band"} onChange={() => setPartnerLogoPlacement("bottom-band")} /> Bottom white band</label>
                        </div>
                      </fieldset>
                      <label className={`partner-logo-upload ${isLogoLoading || partnerLogos.length >= maxPartnerLogos ? "disabled" : ""}`}>
                        <Icon name="image" size={16} /> {isLogoLoading ? "Loading logos…" : "Add partner logos"}
                        <input className="sr-only" type="file" accept="image/*" multiple disabled={isLogoLoading || partnerLogos.length >= maxPartnerLogos} onChange={(event) => {
                          const files = Array.from(event.currentTarget.files ?? [])
                          event.currentTarget.value = ""
                          void uploadPartnerLogos(files)
                        }} />
                      </label>
                      {logoError && <small className="error" role="alert">{logoError}</small>}
                      {partnerLogos.length > 0 && <ul className="partner-logo-list">{partnerLogos.map((logo, index) => (
                        <li key={`${logo.name}-${index}`}><img src={logo.src} alt="" /><span>{logo.name}</span><button type="button" disabled={isLogoLoading} aria-label={`Remove ${logo.name}`} onClick={() => removePartnerLogo(index)}>Remove</button></li>
                      ))}</ul>}
                    </div>
                  )}
                  {fitWarnings.map((warning) => <div className="copy-warning" role="alert" key={warning}>{warning} Shorten the copy before export.</div>)}
                </div>
                {template.id === "photo-partner" && <div className="governance-note"><strong>Partners Logo Guidelines</strong><ul><li>PNG Format</li><li>Keep an eye out for contrast, if a colored logo doesnt go well go for a full white or full black logo</li></ul></div>}
              </div>
          </aside>
          <div className="preview-workspace">
            <div className="preview-toolbar"><div><span className="status-dot" /> Live preview</div>{generatedOutputs.length > 1 ? <div className="preview-output-tabs" aria-label="Preview generated outputs">{generatedOutputs.map((id) => <button key={id} className={format === id ? "active" : ""} onClick={() => setFormat(id)}>{formatMeta[id].label}</button>)}</div> : <strong>{formatMeta[format].label} · {formatMeta[format].size}</strong>}</div>
            <div className="canvas-stage"><div className={`canvas-shell canvas-${format}`}><canvas ref={canvasRef} className={`template-canvas template-canvas--${template.id} template-canvas--format-${format} ${template.id === "text-heavy" ? `statement-background--${statementBackground.id}` : ""}`} /></div></div>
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
              <button className="primary-button" disabled={isRendering || isImageLoading || (template.id === "photo-partner" && isLogoLoading) || !!imageError || !!fitWarnings.length} onClick={download}><Icon name="download" size={17} /> Download PNG</button>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

export default App
