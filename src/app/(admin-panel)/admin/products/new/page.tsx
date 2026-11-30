"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Loader2, Plus, Trash2, Sparkles } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ImageUpload } from "@/components/admin/ImageUpload"

interface UploadedImage {
  url: string
  publicId: string
}

interface SpecRow {
  key: string
  value: string
}

const SPEC_TEMPLATES: Record<string, SpecRow[]> = {
  laptop: [
    { key: "Procesador", value: "" },
    { key: "Memoria RAM", value: "" },
    { key: "Almacenamiento", value: "" },
    { key: "Pantalla", value: "" },
    { key: "Tarjeta Gráfica", value: "" },
    { key: "Sistema Operativo", value: "" },
  ],
  impresora: [
    { key: "Tipo", value: "Multifuncional / Tinta continua" },
    { key: "Conectividad", value: "Wi-Fi, USB" },
    { key: "Velocidad de impresión", value: "" },
    { key: "Resolución máxima", value: "" },
    { key: "Funciones", value: "Imprime, Copia, Escanea" },
  ],
  monitor: [
    { key: "Tamaño", value: "" },
    { key: "Resolución", value: "" },
    { key: "Tasa de refresco", value: "" },
    { key: "Panel", value: "IPS / VA / OLED" },
    { key: "Puertos", value: "HDMI, DisplayPort" },
  ],
}

const productSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  slug: z.string().min(1, "El slug es requerido"),
  description: z.string().min(1, "La descripcion es requerida"),
  price: z.number().min(0, "El precio debe ser mayor a 0"),
  comparePrice: z.number().optional(),
  stock: z.number().min(0, "El stock debe ser mayor o igual a 0"),
  categoryId: z.string().min(1, "La categoria es requerida"),
  brandId: z.string().min(1, "La marca es requerida"),
  isNew: z.boolean(),
  isFeatured: z.boolean(),
})

type ProductFormData = z.infer<typeof productSchema>

interface Category {
  id: string
  name: string
  slug: string
}

interface Brand {
  id: string
  name: string
  slug: string
  logo?: string
}

export default function NewProductPage() {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [images, setImages] = useState<UploadedImage[]>([])
  const [specs, setSpecs] = useState<SpecRow[]>([
    { key: "", value: "" },
  ])

  // Quick-add dialogs
  const [catDialogOpen, setCatDialogOpen] = useState(false)
  const [newCatName, setNewCatName] = useState("")
  const [newCatIcon, setNewCatIcon] = useState("")
  const [creatingCat, setCreatingCat] = useState(false)

  const [brandDialogOpen, setBrandDialogOpen] = useState(false)
  const [newBrandName, setNewBrandName] = useState("")
  const [newBrandLogo, setNewBrandLogo] = useState("")
  const [creatingBrand, setCreatingBrand] = useState(false)

  // Gemini AI
  const [aiContext, setAiContext] = useState("")
  const [generatingAi, setGeneratingAi] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      isNew: false,
      isFeatured: false,
      stock: 0,
      categoryId: "",
      brandId: "",
    },
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesRes, brandsRes] = await Promise.all([
          fetch("/api/categories"),
          fetch("/api/brands"),
        ])

        const categoriesData = await categoriesRes.json()
        const brandsData = await brandsRes.json()

        setCategories(categoriesData || [])
        setBrands(brandsData || [])
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  }

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return
    setCreatingCat(true)
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCatName.trim(),
          slug: generateSlug(newCatName.trim()),
          icon: newCatIcon.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || "Error al crear la categoría")
        return
      }
      setCategories((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)))
      setValue("categoryId", data.id, { shouldValidate: true })
      setNewCatName("")
      setNewCatIcon("")
      setCatDialogOpen(false)
    } catch (error) {
      console.error("Error creating category:", error)
      alert("Error al crear la categoría")
    } finally {
      setCreatingCat(false)
    }
  }

  const handleCreateBrand = async () => {
    if (!newBrandName.trim()) return
    setCreatingBrand(true)
    try {
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newBrandName.trim(),
          slug: generateSlug(newBrandName.trim()),
          logo: newBrandLogo.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || "Error al crear la marca")
        return
      }
      setBrands((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)))
      setValue("brandId", data.id, { shouldValidate: true })
      setNewBrandName("")
      setNewBrandLogo("")
      setBrandDialogOpen(false)
    } catch (error) {
      console.error("Error creating brand:", error)
      alert("Error al crear la marca")
    } finally {
      setCreatingBrand(false)
    }
  }

  const addSpecRow = () => setSpecs((prev) => [...prev, { key: "", value: "" }])

  const removeSpecRow = (index: number) =>
    setSpecs((prev) => prev.filter((_, i) => i !== index))

  const updateSpecRow = (index: number, field: "key" | "value", val: string) => {
    setSpecs((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: val } : row))
    )
  }

  const applyTemplate = (templateKey: string) => {
    const template = SPEC_TEMPLATES[templateKey]
    if (!template) return
    setSpecs(template.map((r) => ({ ...r })))
  }

  const handleGenerateWithGemini = async () => {
    setAiError(null)
    const productName = watch("name")?.trim()
    if (!productName) {
      setAiError("Escribe primero el nombre del producto arriba para que Gemini pueda generar los datos.")
      return
    }

    const catName = categories.find((c) => c.id === watch("categoryId"))?.name || ""
    const brandName = brands.find((b) => b.id === watch("brandId"))?.name || ""

    setGeneratingAi(true)
    try {
      const res = await fetch("/api/admin/ai/product-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: productName,
          category: catName,
          brand: brandName,
          extraContext: aiContext,
        }),
      })
      const result = await res.json()
      if (!res.ok) {
        setAiError(result.error || "No se pudo generar con Gemini")
        return
      }

      if (result.description) {
        setValue("description", result.description, { shouldValidate: true })
      }
      if (Array.isArray(result.specs) && result.specs.length > 0) {
        setSpecs(result.specs)
      }
    } catch {
      setAiError("Error de conexión al llamar a Gemini AI")
    } finally {
      setGeneratingAi(false)
    }
  }

  const onSubmit = async (data: ProductFormData) => {
    if (images.length === 0) {
      alert("Debes agregar al menos una imagen (por URL o subiendo archivo)")
      return
    }

    const specsObject: Record<string, string> = {}
    for (const row of specs) {
      const k = row.key.trim()
      const v = row.value.trim()
      if (k && v) {
        specsObject[k] = v
      }
    }

    setSaving(true)
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          comparePrice:
            data.comparePrice && !Number.isNaN(data.comparePrice)
              ? data.comparePrice
              : null,
          images: images.map((img) => img.url),
          specs: specsObject,
        }),
      })

      if (!response.ok) throw new Error("Error creating product")

      router.push("/admin/products")
    } catch (error) {
      console.error("Error creating product:", error)
      alert("Error al guardar el producto")
    } finally {
      setSaving(false)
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
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/products">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Nuevo Producto</h1>
          <p className="text-muted-foreground">
            Agrega un nuevo producto al catalogo
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Informacion Basica</CardTitle>
            <CardDescription>
              Datos principales, categoria, marca y descripcion del producto
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre</Label>
                <Input
                  id="name"
                  placeholder="Ej: Laptop ASUS ROG Strix G16"
                  {...register("name", {
                    onChange: (e) => {
                      setValue("slug", generateSlug(e.target.value))
                    },
                  })}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug (URL)</Label>
                <Input
                  id="slug"
                  placeholder="laptop-asus-rog-strix-g16"
                  {...register("slug")}
                />
                {errors.slug && (
                  <p className="text-sm text-destructive">{errors.slug.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <Label htmlFor="description">Descripcion</Label>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    placeholder="Detalles extra para IA (opcional, ej: 16GB RAM, RTX 4060)"
                    value={aiContext}
                    onChange={(e) => setAiContext(e.target.value)}
                    className="h-8 w-64 text-xs"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleGenerateWithGemini}
                    disabled={generatingAi}
                  >
                    {generatingAi ? (
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="mr-1.5 h-3.5 w-3.5 text-primary" />
                    )}
                    Generar con Gemini IA
                  </Button>
                </div>
              </div>
              {aiError && (
                <p className="text-xs text-destructive">
                  {aiError}{" "}
                  {aiError.includes("no configurada") && (
                    <Link href="/admin/settings" className="underline font-medium">
                      Ir a Configuración → IA (Gemini)
                    </Link>
                  )}
                </p>
              )}
              <Textarea
                id="description"
                placeholder="Descripcion detallada del producto, características destacadas, compatibilidad..."
                rows={4}
                {...register("description")}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="categoryId">Categoria</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-auto px-2 py-0.5 text-xs text-primary"
                    onClick={() => setCatDialogOpen(true)}
                  >
                    <Plus className="mr-1 h-3 w-3" />
                    Nueva categoría
                  </Button>
                </div>
                <Select
                  value={watch("categoryId")}
                  onValueChange={(value) => setValue("categoryId", value, { shouldValidate: true })}
                >
                  <SelectTrigger id="categoryId">
                    <SelectValue placeholder="Seleccionar categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.categoryId && (
                  <p className="text-sm text-destructive">{errors.categoryId.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="brandId">Marca</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-auto px-2 py-0.5 text-xs text-primary"
                    onClick={() => setBrandDialogOpen(true)}
                  >
                    <Plus className="mr-1 h-3 w-3" />
                    Nueva marca
                  </Button>
                </div>
                <Select
                  value={watch("brandId")}
                  onValueChange={(value) => setValue("brandId", value, { shouldValidate: true })}
                >
                  <SelectTrigger id="brandId">
                    <SelectValue placeholder="Seleccionar marca" />
                  </SelectTrigger>
                  <SelectContent>
                    {brands.map((brand) => (
                      <SelectItem key={brand.id} value={brand.id}>
                        {brand.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.brandId && (
                  <p className="text-sm text-destructive">{errors.brandId.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Especificaciones Técnicas */}
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Especificaciones Tecnicas</CardTitle>
                <CardDescription>
                  Agrega detalles tecnicos (ideal para laptops, impresoras, monitores, componentes)
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyTemplate("laptop")}
                >
                  Plantilla Laptop
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyTemplate("impresora")}
                >
                  Plantilla Impresora
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyTemplate("monitor")}
                >
                  Plantilla Monitor
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {specs.map((row, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  placeholder="Característica (ej: Procesador)"
                  value={row.key}
                  onChange={(e) => updateSpecRow(index, "key", e.target.value)}
                />
                <Input
                  placeholder="Valor (ej: Intel Core i7-13650HX)"
                  value={row.value}
                  onChange={(e) => updateSpecRow(index, "value", e.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeSpecRow(index)}
                  disabled={specs.length === 1}
                  title="Eliminar fila"
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addSpecRow}>
              <Plus className="mr-1.5 h-4 w-4" />
              Agregar especificación
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Precio e Inventario</CardTitle>
            <CardDescription>
              Configura precio y disponibilidad
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="price">Precio (S/)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  {...register("price", { valueAsNumber: true })}
                />
                {errors.price && (
                  <p className="text-sm text-destructive">{errors.price.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="comparePrice">Precio anterior (opcional)</Label>
                <Input
                  id="comparePrice"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  {...register("comparePrice", { valueAsNumber: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Stock</Label>
                <Input
                  id="stock"
                  type="number"
                  placeholder="0"
                  {...register("stock", { valueAsNumber: true })}
                />
                {errors.stock && (
                  <p className="text-sm text-destructive">{errors.stock.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Imagenes</CardTitle>
            <CardDescription>
              Agrega imágenes por URL o sube archivos (máximo 6 imágenes)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ImageUpload
              value={images}
              onChange={setImages}
              maxImages={6}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Opciones</CardTitle>
            <CardDescription>
              Configuraciones adicionales
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isNew"
                checked={watch("isNew")}
                onCheckedChange={(checked) => setValue("isNew", !!checked)}
              />
              <Label htmlFor="isNew" className="font-normal">
                Marcar como producto nuevo
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isFeatured"
                checked={watch("isFeatured")}
                onCheckedChange={(checked) => setValue("isFeatured", !!checked)}
              />
              <Label htmlFor="isFeatured" className="font-normal">
                Mostrar en productos destacados
              </Label>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/products">Cancelar</Link>
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              "Guardar Producto"
            )}
          </Button>
        </div>
      </form>

      {/* Dialog Nueva Categoría */}
      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva Categoría</DialogTitle>
            <DialogDescription>
              Crea una nueva categoría y quedará seleccionada automáticamente.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="newCatName">Nombre</Label>
              <Input
                id="newCatName"
                placeholder="Ej: Impresoras, Laptops..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newCatIcon">Ícono (opcional, nombre Lucide o emoji)</Label>
              <Input
                id="newCatIcon"
                placeholder="Ej: Laptop, Printer"
                value={newCatIcon}
                onChange={(e) => setNewCatIcon(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCatDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateCategory} disabled={creatingCat || !newCatName.trim()}>
              {creatingCat && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear Categoría
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Nueva Marca */}
      <Dialog open={brandDialogOpen} onOpenChange={setBrandDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva Marca</DialogTitle>
            <DialogDescription>
              Agrega una marca con su logo para que aparezca en el catálogo y en la página de inicio.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="newBrandName">Nombre de la marca</Label>
              <Input
                id="newBrandName"
                placeholder="Ej: Epson, HP, Lenovo..."
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newBrandLogo">URL del Logo (opcional)</Label>
              <Input
                id="newBrandLogo"
                type="url"
                placeholder="https://.../logo.png"
                value={newBrandLogo}
                onChange={(e) => setNewBrandLogo(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBrandDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateBrand} disabled={creatingBrand || !newBrandName.trim()}>
              {creatingBrand && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear Marca
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
