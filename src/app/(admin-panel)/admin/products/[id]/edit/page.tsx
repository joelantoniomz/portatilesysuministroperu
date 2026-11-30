"use client"

import { use, useEffect, useState } from "react"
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

const productSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  slug: z.string().min(1, "El slug es requerido"),
  description: z.string().min(1, "La descripcion es requerida"),
  price: z.number().min(0, "El precio debe ser mayor a 0"),
  comparePrice: z.number().optional().nullable(),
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
}

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()

  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const [images, setImages] = useState<UploadedImage[]>([])
  const [specs, setSpecs] = useState<SpecRow[]>([{ key: "", value: "" }])

  // Gemini AI
  const [aiContext, setAiContext] = useState("")
  const [generatingAi, setGeneratingAi] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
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
    const fetchAll = async () => {
      try {
        const [prodRes, catsRes, brandsRes] = await Promise.all([
          fetch(`/api/products/${encodeURIComponent(id)}`),
          fetch("/api/categories"),
          fetch("/api/brands"),
        ])

        const catsData: Category[] = catsRes.ok ? await catsRes.json() : []
        const brandsData: Brand[] = brandsRes.ok ? await brandsRes.json() : []
        setCategories(catsData)
        setBrands(brandsData)

        if (!prodRes.ok) {
          setNotFound(true)
          return
        }

        const prod = await prodRes.json()

        const prodBrand = String(prod.brand || "").toLowerCase()
        const prodCat = String(prod.category || "").toLowerCase()

        const matchedCat = catsData.find(
          (c) =>
            (c.slug || "").toLowerCase() === prodCat ||
            (c.name || "").toLowerCase() === prodCat
        )
        const matchedBrand = brandsData.find(
          (b) =>
            (b.name || "").toLowerCase() === prodBrand ||
            (b.slug || "").toLowerCase() === prodBrand
        )

        reset({
          name: prod.name || "",
          slug: prod.slug || "",
          description: prod.description || "",
          price: Number(prod.price) || 0,
          comparePrice: prod.originalPrice ? Number(prod.originalPrice) : undefined,
          stock: Number(prod.stock) || 0,
          categoryId: matchedCat?.id || "",
          brandId: matchedBrand?.id || "",
          isNew: Boolean(prod.isNew),
          isFeatured: Boolean(prod.isFeatured),
        })

        const prodImages: string[] = Array.isArray(prod.images) ? prod.images : []
        setImages(
          prodImages.map((url, idx) => ({
            url,
            publicId: `url-existing-${idx}-${Date.now()}`,
          }))
        )

        const specEntries =
          prod.specs && typeof prod.specs === "object"
            ? Object.entries(prod.specs as Record<string, string>).map(([k, v]) => ({
                key: k,
                value: String(v),
              }))
            : []
        setSpecs(specEntries.length > 0 ? specEntries : [{ key: "", value: "" }])
      } catch (err) {
        console.error("Error loading product for edit:", err)
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [id, reset])

  const addSpecRow = () => setSpecs((prev) => [...prev, { key: "", value: "" }])
  const removeSpecRow = (index: number) =>
    setSpecs((prev) => prev.filter((_, i) => i !== index))
  const updateSpecRow = (index: number, field: "key" | "value", val: string) => {
    setSpecs((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: val } : row))
    )
  }

  const handleGenerateWithGemini = async () => {
    setAiError(null)
    const productName = watch("name")?.trim()
    if (!productName) {
      setAiError("Escribe primero el nombre del producto.")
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
      alert("Debes mantener al menos una imagen")
      return
    }

    const specsObject: Record<string, string> = {}
    for (const row of specs) {
      const k = row.key.trim()
      const v = row.value.trim()
      if (k && v) specsObject[k] = v
    }

    setSaving(true)
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          comparePrice:
            data.comparePrice && !Number.isNaN(data.comparePrice)
              ? data.comparePrice
              : null,
          images: images.map((img) => img.url),
          specs: specsObject,
          isActive: true,
        }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.error || "Error al actualizar producto")
      }

      router.push("/admin/products")
    } catch (error) {
      console.error("Error updating product:", error)
      alert("Error al actualizar el producto")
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

  if (notFound) {
    return (
      <div className="space-y-4 py-12 text-center">
        <h1 className="text-2xl font-bold">Producto no encontrado</h1>
        <Button asChild variant="outline">
          <Link href="/admin/products">Volver a Productos</Link>
        </Button>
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
          <h1 className="text-2xl font-bold">Editar Producto</h1>
          <p className="text-muted-foreground">
            Modifica los datos, precios, imágenes y especificaciones del producto
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Información Básica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre</Label>
                <Input id="name" {...register("name")} />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug (URL)</Label>
                <Input id="slug" {...register("slug")} />
                {errors.slug && (
                  <p className="text-sm text-destructive">{errors.slug.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <Label htmlFor="description">Descripción</Label>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    placeholder="Detalles extra para IA (opcional)"
                    value={aiContext}
                    onChange={(e) => setAiContext(e.target.value)}
                    className="h-8 w-56 text-xs"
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
              {aiError && <p className="text-xs text-destructive">{aiError}</p>}
              <Textarea id="description" rows={4} {...register("description")} />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="categoryId">Categoría</Label>
                <Select
                  value={watch("categoryId")}
                  onValueChange={(value) =>
                    setValue("categoryId", value, { shouldValidate: true })
                  }
                >
                  <SelectTrigger id="categoryId">
                    <SelectValue placeholder="Seleccionar categoría" />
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
                <Label htmlFor="brandId">Marca</Label>
                <Select
                  value={watch("brandId")}
                  onValueChange={(value) =>
                    setValue("brandId", value, { shouldValidate: true })
                  }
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

        <Card>
          <CardHeader>
            <CardTitle>Especificaciones Técnicas</CardTitle>
            <CardDescription>
              Edita o agrega características técnicas del producto
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {specs.map((row, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  placeholder="Característica"
                  value={row.key}
                  onChange={(e) => updateSpecRow(index, "key", e.target.value)}
                />
                <Input
                  placeholder="Valor"
                  value={row.value}
                  onChange={(e) => updateSpecRow(index, "value", e.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeSpecRow(index)}
                  disabled={specs.length === 1}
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
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="price">Precio (S/)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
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
                {...register("comparePrice", {
                  setValueAs: (v) => (v === "" || v === null ? undefined : Number(v)),
                })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">Stock</Label>
              <Input
                id="stock"
                type="number"
                {...register("stock", { valueAsNumber: true })}
              />
              {errors.stock && (
                <p className="text-sm text-destructive">{errors.stock.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Imágenes (máximo 6)</CardTitle>
          </CardHeader>
          <CardContent>
            <ImageUpload value={images} onChange={setImages} maxImages={6} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Opciones</CardTitle>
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
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar Cambios
          </Button>
        </div>
      </form>
    </div>
  )
}
