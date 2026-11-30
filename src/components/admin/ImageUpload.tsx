"use client"

import { useState, useCallback } from "react"
import Image from "next/image"
import { Upload, X, Loader2, ImagePlus, Link as LinkIcon, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface UploadedImage {
  url: string
  publicId: string
}

interface ImageUploadProps {
  value: UploadedImage[]
  onChange: (images: UploadedImage[]) => void
  maxImages?: number
}

export function ImageUpload({ value = [], onChange, maxImages = 6 }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [urlInput, setUrlInput] = useState("")
  const [urlError, setUrlError] = useState<string | null>(null)

  const handleUpload = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return

      const remainingSlots = maxImages - value.length
      if (remainingSlots <= 0) return

      const filesToUpload = Array.from(files).slice(0, remainingSlots)
      setUploading(true)

      try {
        const uploadPromises = filesToUpload.map(async (file) => {
          const formData = new FormData()
          formData.append("file", file)

          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          })

          if (!response.ok) {
            const error = await response.json()
            throw new Error(error.error || "Error al subir imagen")
          }

          return response.json()
        })

        const results = await Promise.all(uploadPromises)
        onChange([...value, ...results])
      } catch (error) {
        console.error("Error uploading images:", error)
      } finally {
        setUploading(false)
      }
    },
    [value, onChange, maxImages]
  )

  const handleAddUrl = () => {
    setUrlError(null)
    const trimmed = urlInput.trim()
    if (!trimmed) return

    if (value.length >= maxImages) {
      setUrlError(`Máximo ${maxImages} imágenes permitidas`)
      return
    }

    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        setUrlError("La URL debe empezar con http:// o https://")
        return
      }
    } catch {
      setUrlError("Ingresa una URL válida (ej. https://...)")
      return
    }

    onChange([
      ...value,
      {
        url: trimmed,
        publicId: `url-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      },
    ])
    setUrlInput("")
  }

  const handleRemove = useCallback(
    async (index: number) => {
      const imageToRemove = value[index]

      if (!imageToRemove.publicId.startsWith("url-")) {
        try {
          await fetch(
            `/api/upload?publicId=${encodeURIComponent(imageToRemove.publicId)}`,
            { method: "DELETE" }
          )
        } catch (error) {
          console.error("Error deleting image from Cloudinary:", error)
        }
      }

      const newImages = value.filter((_, i) => i !== index)
      onChange(newImages)
    },
    [value, onChange]
  )

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)
      handleUpload(e.dataTransfer.files)
    },
    [handleUpload]
  )

  return (
    <div className="space-y-4">
      {/* Preview de imágenes */}
      {value.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          {value.map((image, index) => (
            <div
              key={image.publicId}
              className="group relative aspect-square overflow-hidden rounded-lg border bg-muted"
            >
              <Image
                src={image.url}
                alt={`Imagen ${index + 1}`}
                fill
                className="object-cover"
                unoptimized
              />
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="absolute right-1.5 top-1.5 rounded-full bg-destructive p-1 text-destructive-foreground opacity-0 transition-opacity group-hover:opacity-100"
                title="Eliminar imagen"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              {index === 0 && (
                <span className="absolute bottom-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                  Principal
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Agregar por URL */}
      {value.length < maxImages && (
        <div className="space-y-1.5">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="url"
                placeholder="Pegar URL de imagen (https://...)"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleAddUrl()
                  }
                }}
                className="pl-9"
              />
            </div>
            <Button type="button" variant="secondary" onClick={handleAddUrl}>
              <Plus className="mr-1.5 h-4 w-4" />
              Agregar URL
            </Button>
          </div>
          {urlError && <p className="text-xs text-destructive">{urlError}</p>}
        </div>
      )}

      {/* Zona de carga de archivos */}
      {value.length < maxImages && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={cn(
            "relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-5 transition-colors",
            dragActive
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-muted-foreground/50",
            uploading && "pointer-events-none opacity-50"
          )}
        >
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            disabled={uploading}
            onChange={(e) => handleUpload(e.target.files)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />

          {uploading ? (
            <div className="flex flex-col items-center gap-2 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Subiendo imágenes...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="rounded-full bg-muted p-3">
                <ImagePlus className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium">
                  Arrastra imágenes aquí o{" "}
                  <span className="text-primary underline">selecciona archivos</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  JPG, PNG, WEBP o GIF (máx. 5MB) • {value.length}/{maxImages} imágenes
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" className="mt-1">
                <Upload className="mr-2 h-4 w-4" />
                Subir Imagen
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
