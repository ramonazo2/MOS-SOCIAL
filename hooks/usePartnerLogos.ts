import { useRef, useState } from "react"
import { maxPartnerLogos, type PartnerLogo } from "../templates/data"

function readLogo(file: File): Promise<PartnerLogo> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
    reader.onabort = () => reject(new Error(`Reading ${file.name} was interrupted.`))
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error(`Could not read ${file.name}.`))
        return
      }
      const src = reader.result
      const image = new Image()
      image.onload = () => {
        if (!image.naturalWidth || !image.naturalHeight) {
          reject(new Error(`${file.name} is not a valid image.`))
          return
        }
        resolve({ name: file.name, src })
      }
      image.onerror = () => reject(new Error(`Could not load ${file.name} as an image.`))
      image.src = src
    }
    reader.readAsDataURL(file)
  })
}

export function usePartnerLogos() {
  const [partnerLogos, setPartnerLogos] = useState<PartnerLogo[]>([])
  const [logoError, setLogoError] = useState("")
  const [isLogoLoading, setIsLogoLoading] = useState(false)
  const loadingRef = useRef(false)

  const uploadPartnerLogos = async (files: File[]) => {
    if (!files.length || loadingRef.current) return
    if (files.length + partnerLogos.length > maxPartnerLogos) {
      setLogoError(`You can add up to ${maxPartnerLogos} partner logos.`)
      return
    }
    if (files.some((file) => !file.type.startsWith("image/"))) {
      setLogoError("Choose image files for the partner logos.")
      return
    }
    loadingRef.current = true
    setLogoError("")
    setIsLogoLoading(true)
    try {
      const logos = await Promise.all(files.map(readLogo))
      setPartnerLogos((current) => [...current, ...logos])
    } catch (error) {
      setLogoError(error instanceof Error ? error.message : "Could not load the partner logos.")
    } finally {
      loadingRef.current = false
      setIsLogoLoading(false)
    }
  }

  const removePartnerLogo = (index: number) => {
    if (loadingRef.current) return
    setPartnerLogos((current) => current.filter((_, logoIndex) => logoIndex !== index))
    setLogoError("")
  }

  return { partnerLogos, logoError, isLogoLoading, uploadPartnerLogos, removePartnerLogo }
}
