"use client"

import { useEffect, useState } from "react"
import { jsPDF } from "jspdf"
import {
  FileDown,
  Loader2,
  Palette,
  LayoutTemplate,
  CheckSquare,
  Square,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

interface CategoryItem {
  id: string
  name: string
  slug: string
}

interface ProductItem {
  id: string
  name: string
  brand: string
  category: string
  description: string
  price: number
  originalPrice?: number
  images: string[]
  specs?: Record<string, string>
}

type CatalogDesign = "moderno" | "ejecutivo" | "minimalista"

const COLOR_PRESETS = [
  { name: "Azul Tech", hex: "#2563EB" },
  { name: "Violeta Gaming", hex: "#7C3AED" },
  { name: "Esmeralda", hex: "#059669" },
  { name: "Rojo Carmesí", hex: "#DC2626" },
  { name: "Naranja Pro", hex: "#EA580C" },
  { name: "Negro / Grafito", hex: "#18181B" },
]

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "")
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

async function fetchImageDataUrl(
  url: string
): Promise<{ dataUrl: string; format: "JPEG" | "PNG" } | null> {
  if (!url) return null
  try {
    const res = await fetch(`/api/admin/image-proxy?url=${encodeURIComponent(url)}`)
    if (!res.ok) return null
    const data = await res.json()
    if (!data.dataUrl) return null
    return {
      dataUrl: data.dataUrl,
      format: data.format === "PNG" ? "PNG" : "JPEG",
    }
  } catch {
    return null
  }
}

export default function AdminCatalogPdfPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [products, setProducts] = useState<ProductItem[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [progressMsg, setProgressMsg] = useState("")

  // Customization state
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([])
  const [design, setDesign] = useState<CatalogDesign>("moderno")
  const [primaryColor, setPrimaryColor] = useState("#2563EB")
  const [catalogTitle, setCatalogTitle] = useState("Catálogo Virtual BasicTechShop")
  const [catalogSubtitle, setCatalogSubtitle] = useState(
    "Hardware, Laptops, Impresoras y Periféricos de Alta Tecnología"
  )
  const [includeSpecs, setIncludeSpecs] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [catsRes, prodsRes] = await Promise.all([
          fetch("/api/categories"),
          fetch("/api/products?limit=200"),
        ])
        const catsData: CategoryItem[] = catsRes.ok ? await catsRes.json() : []
        const prodsData = prodsRes.ok ? await prodsRes.json() : { products: [] }

        setCategories(catsData)
        setProducts(prodsData.products || [])
        setSelectedSlugs(catsData.map((c) => c.slug))
      } catch (err) {
        console.error("Error loading catalog data:", err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const toggleCategory = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    )
  }

  const selectAll = () => setSelectedSlugs(categories.map((c) => c.slug))
  const clearAll = () => setSelectedSlugs([])

  const selectedCategories = categories.filter((c) =>
    selectedSlugs.includes(c.slug)
  )

  const handleGeneratePdf = async () => {
    if (selectedCategories.length === 0) {
      alert("Selecciona al menos una categoría para generar el catálogo.")
      return
    }

    setGenerating(true)
    setProgressMsg("Preparando documento PDF...")

    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
      const pageW = doc.internal.pageSize.getWidth()
      const pageH = doc.internal.pageSize.getHeight()
      const [r, g, b] = hexToRgb(primaryColor)

      // 1. PORTADA GENERAL DEL CATÁLOGO
      if (design === "minimalista") {
        doc.setFillColor(255, 255, 255)
        doc.rect(0, 0, pageW, pageH, "F")
        doc.setFillColor(r, g, b)
        doc.rect(0, 0, 14, pageH, "F")
        doc.setTextColor(r, g, b)
        doc.setFontSize(12)
        doc.setFont("helvetica", "bold")
        doc.text("BASICTECHSHOP", 28, 45)
        doc.setTextColor(24, 24, 27)
        doc.setFontSize(30)
        const titleLines = doc.splitTextToSize(catalogTitle, pageW - 45)
        doc.text(titleLines, 28, 75)
        doc.setTextColor(100, 116, 139)
        doc.setFontSize(13)
        doc.setFont("helvetica", "normal")
        const subLines = doc.splitTextToSize(catalogSubtitle, pageW - 45)
        doc.text(subLines, 28, 105)
      } else {
        // Moderno o Ejecutivo portada a color
        doc.setFillColor(r, g, b)
        doc.rect(0, 0, pageW, pageH, "F")
        doc.setFillColor(255, 255, 255)
        doc.setDrawColor(255, 255, 255)
        doc.rect(20, 42, 40, 2, "F")

        doc.setTextColor(255, 255, 255)
        doc.setFontSize(12)
        doc.setFont("helvetica", "bold")
        doc.text("CATÁLOGO OFICIAL", 20, 36)

        doc.setFontSize(32)
        const titleLines = doc.splitTextToSize(catalogTitle, pageW - 40)
        doc.text(titleLines, 20, 75)

        doc.setFontSize(14)
        doc.setFont("helvetica", "normal")
        const subLines = doc.splitTextToSize(catalogSubtitle, pageW - 40)
        doc.text(subLines, 20, 110)

        doc.setFontSize(11)
        doc.text(
          `Categorías incluidas: ${selectedCategories.map((c) => c.name).join(" • ")}`,
          20,
          pageH - 35,
          { maxWidth: pageW - 40 }
        )
        doc.text(
          `Generado el ${new Date().toLocaleDateString("es-PE")}`,
          20,
          pageH - 20
        )
      }

      // 2. RECORRER CADA CATEGORÍA SELECCIONADA
      for (const cat of selectedCategories) {
        const catProducts = products.filter(
          (p) =>
            p.category.toLowerCase() === cat.slug.toLowerCase() ||
            p.category.toLowerCase() === cat.name.toLowerCase()
        )

        if (catProducts.length === 0) continue

        // PORTADA DE CATEGORÍA
        doc.addPage()
        if (design === "minimalista") {
          doc.setFillColor(248, 250, 252)
          doc.rect(0, 0, pageW, pageH, "F")
          doc.setFillColor(r, g, b)
          doc.rect(20, pageH / 2 - 28, 30, 3, "F")
          doc.setTextColor(r, g, b)
          doc.setFontSize(11)
          doc.setFont("helvetica", "bold")
          doc.text("CATEGORÍA", 20, pageH / 2 - 34)
          doc.setTextColor(15, 23, 42)
          doc.setFontSize(34)
          doc.text(cat.name, 20, pageH / 2 - 8)
          doc.setTextColor(100, 116, 139)
          doc.setFontSize(13)
          doc.setFont("helvetica", "normal")
          doc.text(`${catProducts.length} producto(s) disponible(s)`, 20, pageH / 2 + 8)
        } else if (design === "ejecutivo") {
          doc.setFillColor(15, 23, 42)
          doc.rect(0, 0, pageW, pageH, "F")
          doc.setFillColor(r, g, b)
          doc.rect(0, 0, 18, pageH, "F")
          doc.setTextColor(r, g, b)
          doc.setFontSize(12)
          doc.setFont("helvetica", "bold")
          doc.text("SECCIÓN DEL CATÁLOGO", 32, pageH / 2 - 25)
          doc.setTextColor(255, 255, 255)
          doc.setFontSize(34)
          doc.text(cat.name.toUpperCase(), 32, pageH / 2 - 5)
          doc.setTextColor(203, 213, 225)
          doc.setFontSize(13)
          doc.setFont("helvetica", "normal")
          doc.text(
            `${catProducts.length} producto(s) con precios y especificaciones técnicas`,
            32,
            pageH / 2 + 12
          )
        } else {
          // Moderno
          doc.setFillColor(r, g, b)
          doc.rect(0, 0, pageW, 115, "F")
          doc.setTextColor(255, 255, 255)
          doc.setFontSize(11)
          doc.setFont("helvetica", "bold")
          doc.text("CATEGORÍA", 20, 48)
          doc.setFontSize(34)
          doc.text(cat.name, 20, 68)
          doc.setFontSize(13)
          doc.setFont("helvetica", "normal")
          doc.text(`${catProducts.length} producto(s)`, 20, 84)

          doc.setTextColor(51, 65, 85)
          doc.setFontSize(12)
          doc.text(
            "Explora nuestra selección de productos en esta categoría en las siguientes páginas.",
            20,
            140,
            { maxWidth: pageW - 40 }
          )
        }

        // PRODUCTOS DE LA CATEGORÍA
        if (design === "ejecutivo") {
          // Lista detallada (3 productos por página)
          let y = 22
          doc.addPage()

          const drawHeader = () => {
            doc.setFillColor(r, g, b)
            doc.rect(0, 0, pageW, 14, "F")
            doc.setTextColor(255, 255, 255)
            doc.setFontSize(10)
            doc.setFont("helvetica", "bold")
            doc.text(`${catalogTitle}  |  ${cat.name}`, 14, 9)
          }
          drawHeader()

          for (let i = 0; i < catProducts.length; i++) {
            const prod = catProducts[i]
            setProgressMsg(`Procesando ${cat.name}: ${prod.name}...`)

            if (y + 82 > pageH - 12) {
              doc.addPage()
              drawHeader()
              y = 22
            }

            // Card border
            doc.setDrawColor(226, 232, 240)
            doc.setFillColor(255, 255, 255)
            doc.roundedRect(14, y, pageW - 28, 76, 3, 3, "FD")

            // Image
            const imgData = prod.images?.[0]
              ? await fetchImageDataUrl(prod.images[0])
              : null
            if (imgData) {
              try {
                doc.addImage(imgData.dataUrl, imgData.format, 18, y + 6, 48, 48)
              } catch {
                doc.setFillColor(241, 245, 249)
                doc.rect(18, y + 6, 48, 48, "F")
              }
            } else {
              doc.setFillColor(241, 245, 249)
              doc.rect(18, y + 6, 48, 48, "F")
            }

            // Text
            const textX = 72
            const maxTextW = pageW - textX - 18

            doc.setTextColor(r, g, b)
            doc.setFontSize(8.5)
            doc.setFont("helvetica", "bold")
            doc.text(prod.brand.toUpperCase(), textX, y + 11)

            doc.setTextColor(15, 23, 42)
            doc.setFontSize(12)
            const nameLines = doc.splitTextToSize(prod.name, maxTextW - 32).slice(0, 2)
            doc.text(nameLines, textX, y + 17)

            // Price top-right
            doc.setTextColor(r, g, b)
            doc.setFontSize(13)
            doc.setFont("helvetica", "bold")
            doc.text(`S/ ${prod.price.toFixed(2)}`, pageW - 18, y + 16, {
              align: "right",
            })
            if (prod.originalPrice && prod.originalPrice > prod.price) {
              doc.setTextColor(148, 163, 184)
              doc.setFontSize(9)
              doc.setFont("helvetica", "normal")
              doc.text(`Antes: S/ ${prod.originalPrice.toFixed(2)}`, pageW - 18, y + 22, {
                align: "right",
              })
            }

            // Description
            doc.setTextColor(71, 85, 105)
            doc.setFontSize(8.5)
            doc.setFont("helvetica", "normal")
            const descLines = doc.splitTextToSize(prod.description || "", maxTextW).slice(0, 3)
            doc.text(descLines, textX, y + 28)

            // Specs
            if (includeSpecs && prod.specs && Object.keys(prod.specs).length > 0) {
              const specsText = Object.entries(prod.specs)
                .slice(0, 4)
                .map(([k, v]) => `${k}: ${v}`)
                .join("  •  ")
              doc.setTextColor(51, 65, 85)
              doc.setFontSize(8)
              const specLines = doc.splitTextToSize(specsText, maxTextW).slice(0, 2)
              doc.text(specLines, textX, y + 52)
            }

            y += 82
          }
        } else {
          // Moderno / Minimalista: Cuadrícula 2 columnas (4 productos por página)
          doc.addPage()

          const drawPageHeader = () => {
            if (design === "moderno") {
              doc.setFillColor(r, g, b)
              doc.rect(0, 0, pageW, 13, "F")
              doc.setTextColor(255, 255, 255)
            } else {
              doc.setDrawColor(r, g, b)
              doc.line(14, 14, pageW - 14, 14)
              doc.setTextColor(r, g, b)
            }
            doc.setFontSize(10)
            doc.setFont("helvetica", "bold")
            doc.text(`${cat.name} — ${catalogTitle}`, 14, 9)
          }
          drawPageHeader()

          const cardW = (pageW - 36) / 2
          const cardH = 124
          let col = 0
          let rowY = 20

          for (let i = 0; i < catProducts.length; i++) {
            const prod = catProducts[i]
            setProgressMsg(`Procesando ${cat.name}: ${prod.name}...`)

            if (rowY + cardH > pageH - 12) {
              doc.addPage()
              drawPageHeader()
              col = 0
              rowY = 20
            }

            const cardX = 14 + col * (cardW + 8)

            doc.setDrawColor(226, 232, 240)
            doc.setFillColor(255, 255, 255)
            doc.roundedRect(cardX, rowY, cardW, cardH, 3, 3, "FD")

            // Image
            const imgData = prod.images?.[0]
              ? await fetchImageDataUrl(prod.images[0])
              : null
            if (imgData) {
              try {
                doc.addImage(imgData.dataUrl, imgData.format, cardX + 6, rowY + 6, cardW - 12, 46)
              } catch {
                doc.setFillColor(241, 245, 249)
                doc.rect(cardX + 6, rowY + 6, cardW - 12, 46, "F")
              }
            } else {
              doc.setFillColor(241, 245, 249)
              doc.rect(cardX + 6, rowY + 6, cardW - 12, 46, "F")
            }

            // Brand
            doc.setTextColor(r, g, b)
            doc.setFontSize(8)
            doc.setFont("helvetica", "bold")
            doc.text(prod.brand.toUpperCase(), cardX + 6, rowY + 59)

            // Name
            doc.setTextColor(15, 23, 42)
            doc.setFontSize(10.5)
            const nameLines = doc.splitTextToSize(prod.name, cardW - 12).slice(0, 2)
            doc.text(nameLines, cardX + 6, rowY + 65)

            // Price
            doc.setTextColor(r, g, b)
            doc.setFontSize(12)
            doc.setFont("helvetica", "bold")
            doc.text(`S/ ${prod.price.toFixed(2)}`, cardX + 6, rowY + 78)

            if (prod.originalPrice && prod.originalPrice > prod.price) {
              doc.setTextColor(148, 163, 184)
              doc.setFontSize(8.5)
              doc.setFont("helvetica", "normal")
              doc.text(`Antes: S/ ${prod.originalPrice.toFixed(2)}`, cardX + 38, rowY + 78)
            }

            // Description
            doc.setTextColor(71, 85, 105)
            doc.setFontSize(8)
            doc.setFont("helvetica", "normal")
            const descLines = doc
              .splitTextToSize(prod.description || "", cardW - 12)
              .slice(0, 4)
            doc.text(descLines, cardX + 6, rowY + 86)

            // Specs
            if (includeSpecs && prod.specs && Object.keys(prod.specs).length > 0) {
              const specsText = Object.entries(prod.specs)
                .slice(0, 3)
                .map(([k, v]) => `${k}: ${v}`)
                .join(" | ")
              doc.setTextColor(51, 65, 85)
              doc.setFontSize(7.5)
              const specLines = doc.splitTextToSize(specsText, cardW - 12).slice(0, 2)
              doc.text(specLines, cardX + 6, rowY + 108)
            }

            col++
            if (col >= 2) {
              col = 0
              rowY += cardH + 8
            }
          }
        }
      }

      const fileSlug =
        selectedCategories.length === 1
          ? selectedCategories[0].slug
          : "general"
      doc.save(`catalogo-basictech-${fileSlug}.pdf`)
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Error al generar el catálogo PDF.")
    } finally {
      setGenerating(false)
      setProgressMsg("")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Catálogo Virtual en PDF</h1>
          <p className="text-muted-foreground">
            Personaliza el diseño, color y categorías para descargar tu catálogo comercial con portadas por categoría
          </p>
        </div>
        <Button onClick={handleGeneratePdf} disabled={generating} size="lg">
          {generating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <FileDown className="mr-2 h-4 w-4" />
          )}
          {generating ? "Generando PDF..." : "Descargar Catálogo PDF"}
        </Button>
      </div>

      {progressMsg && (
        <div className="rounded-md bg-primary/10 px-4 py-2 text-sm text-primary">
          {progressMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Options */}
        <div className="lg:col-span-2 space-y-6">
          {/* Categories Selection */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Categorías a Incluir</CardTitle>
                <CardDescription>
                  Cada categoría tendrá su propia portada seguida de sus productos
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={selectAll}>
                  <CheckSquare className="mr-1.5 h-3.5 w-3.5" />
                  Todas
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={clearAll}>
                  <Square className="mr-1.5 h-3.5 w-3.5" />
                  Ninguna
                </Button>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {categories.map((cat) => {
                const count = products.filter(
                  (p) =>
                    p.category.toLowerCase() === cat.slug.toLowerCase() ||
                    p.category.toLowerCase() === cat.name.toLowerCase()
                ).length
                const checked = selectedSlugs.includes(cat.slug)
                return (
                  <label
                    key={cat.id}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors ${
                      checked ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleCategory(cat.slug)}
                      />
                      <span className="text-sm font-medium">{cat.name}</span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {count}
                    </Badge>
                  </label>
                )
              })}
            </CardContent>
          </Card>

          {/* Design & Color */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LayoutTemplate className="h-5 w-5 text-primary" />
                Diseño y Color del Catálogo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Plantilla de Diseño</Label>
                <RadioGroup
                  value={design}
                  onValueChange={(v) => setDesign(v as CatalogDesign)}
                  className="grid gap-3 sm:grid-cols-3"
                >
                  <label
                    className={`cursor-pointer rounded-lg border p-3 ${
                      design === "moderno" ? "border-primary bg-primary/5" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2 font-medium text-sm">
                      <RadioGroupItem value="moderno" />
                      Moderno
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Cuadrícula de 2 columnas con tarjetas y portada a color
                    </p>
                  </label>
                  <label
                    className={`cursor-pointer rounded-lg border p-3 ${
                      design === "ejecutivo" ? "border-primary bg-primary/5" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2 font-medium text-sm">
                      <RadioGroupItem value="ejecutivo" />
                      Ejecutivo
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Lista horizontal detallada con portada corporativa oscura
                    </p>
                  </label>
                  <label
                    className={`cursor-pointer rounded-lg border p-3 ${
                      design === "minimalista" ? "border-primary bg-primary/5" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2 font-medium text-sm">
                      <RadioGroupItem value="minimalista" />
                      Minimalista
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Fondo blanco limpio con acentos tipográficos de color
                    </p>
                  </label>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  Color Principal
                </Label>
                <div className="flex flex-wrap items-center gap-2">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.hex}
                      type="button"
                      onClick={() => setPrimaryColor(preset.hex)}
                      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                        primaryColor.toLowerCase() === preset.hex.toLowerCase()
                          ? "border-foreground ring-2 ring-primary/30"
                          : "hover:bg-muted"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: preset.hex }}
                      />
                      {preset.name}
                    </button>
                  ))}
                  <div className="flex items-center gap-2 ml-2">
                    <Label htmlFor="customColor" className="text-xs text-muted-foreground">
                      Personalizado:
                    </Label>
                    <input
                      id="customColor"
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-8 w-10 cursor-pointer rounded border bg-transparent p-0.5"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="catTitle">Título de Portada</Label>
                  <Input
                    id="catTitle"
                    value={catalogTitle}
                    onChange={(e) => setCatalogTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="catSubtitle">Subtítulo</Label>
                  <Input
                    id="catSubtitle"
                    value={catalogSubtitle}
                    onChange={(e) => setCatalogSubtitle(e.target.value)}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox
                  checked={includeSpecs}
                  onCheckedChange={(v) => setIncludeSpecs(!!v)}
                />
                Incluir especificaciones técnicas en cada producto
              </label>
            </CardContent>
          </Card>
        </div>

        {/* Right: Live Cover Preview */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-primary" />
                Vista Previa de Portada
              </CardTitle>
              <CardDescription>Así lucirá el estilo seleccionado</CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className="aspect-[3/4] w-full rounded-lg border shadow-sm overflow-hidden flex flex-col justify-between p-6 transition-colors"
                style={{
                  backgroundColor:
                    design === "minimalista" ? "#ffffff" : primaryColor,
                  color: design === "minimalista" ? "#0f172a" : "#ffffff",
                  borderLeft:
                    design === "minimalista"
                      ? `12px solid ${primaryColor}`
                      : undefined,
                }}
              >
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-widest opacity-80"
                    style={{
                      color: design === "minimalista" ? primaryColor : undefined,
                    }}
                  >
                    {design === "minimalista" ? "BASICTECHSHOP" : "CATÁLOGO OFICIAL"}
                  </p>
                  <h3 className="mt-4 text-xl font-bold leading-tight">
                    {catalogTitle || "Catálogo Virtual"}
                  </h3>
                  <p className="mt-2 text-xs opacity-80">{catalogSubtitle}</p>
                </div>

                <div className="space-y-2">
                  <div className="rounded bg-black/15 px-3 py-2 text-[11px] backdrop-blur-sm">
                    <p className="font-semibold">
                      {selectedCategories.length} categoría(s) seleccionada(s)
                    </p>
                    <p className="opacity-80 truncate">
                      {selectedCategories.map((c) => c.name).join(", ") || "Ninguna"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
