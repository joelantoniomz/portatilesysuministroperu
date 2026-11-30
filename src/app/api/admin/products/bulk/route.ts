import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

function toSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

interface BulkProductInput {
  name: string
  description?: string
  price: number
  comparePrice?: number | null
  stock?: number
  category: string
  brand: string
  images?: string[]
  specs?: Record<string, string>
  isNew?: boolean
  isFeatured?: boolean
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const body = await request.json()
    const items: BulkProductInput[] = Array.isArray(body.products) ? body.products : []

    if (items.length === 0) {
      return NextResponse.json(
        { error: "No se recibieron productos para importar" },
        { status: 400 }
      )
    }

    if (items.length > 200) {
      return NextResponse.json(
        { error: "El máximo por lote es de 200 productos" },
        { status: 400 }
      )
    }

    // Cache existing categories and brands by lowercase name/slug
    const [existingCats, existingBrands] = await Promise.all([
      prisma.category.findMany(),
      prisma.brand.findMany(),
    ])

    const catMap = new Map<string, string>()
    for (const c of existingCats) {
      catMap.set(c.name.toLowerCase(), c.id)
      catMap.set(c.slug.toLowerCase(), c.id)
    }

    const brandMap = new Map<string, string>()
    for (const b of existingBrands) {
      brandMap.set(b.name.toLowerCase(), b.id)
      brandMap.set(b.slug.toLowerCase(), b.id)
    }

    let createdCount = 0
    const errors: string[] = []

    for (let idx = 0; idx < items.length; idx++) {
      const item = items[idx]
      const name = typeof item.name === "string" ? item.name.trim() : ""
      const price = Number(item.price)
      const catName = typeof item.category === "string" ? item.category.trim() : ""
      const brandName = typeof item.brand === "string" ? item.brand.trim() : ""

      if (!name || Number.isNaN(price) || price <= 0 || !catName || !brandName) {
        errors.push(`Fila ${idx + 1}: faltan campos obligatorios (nombre, precio, categoría o marca)`)
        continue
      }

      // Resolve or create category
      let categoryId =
        catMap.get(catName.toLowerCase()) || catMap.get(toSlug(catName))
      if (!categoryId) {
        const catSlug = toSlug(catName) || `cat-${Date.now()}`
        const createdCat = await prisma.category.create({
          data: { name: catName, slug: catSlug },
        })
        categoryId = createdCat.id
        catMap.set(catName.toLowerCase(), categoryId)
        catMap.set(catSlug, categoryId)
      }

      // Resolve or create brand
      let brandId =
        brandMap.get(brandName.toLowerCase()) || brandMap.get(toSlug(brandName))
      if (!brandId) {
        const brandSlug = toSlug(brandName) || `brand-${Date.now()}`
        const createdBrand = await prisma.brand.create({
          data: { name: brandName, slug: brandSlug },
        })
        brandId = createdBrand.id
        brandMap.set(brandName.toLowerCase(), brandId)
        brandMap.set(brandSlug, brandId)
      }

      // Ensure unique slug
      const baseSlug = toSlug(name) || `producto-${Date.now()}`
      let slug = baseSlug
      const existingSlug = await prisma.product.findUnique({ where: { slug } })
      if (existingSlug) {
        slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`
      }

      await prisma.product.create({
        data: {
          name,
          slug,
          description: item.description?.trim() || name,
          price,
          comparePrice:
            item.comparePrice && !Number.isNaN(Number(item.comparePrice))
              ? Number(item.comparePrice)
              : null,
          stock: Math.max(0, Math.floor(Number(item.stock) || 0)),
          images: Array.isArray(item.images) ? item.images.filter(Boolean).slice(0, 6) : [],
          specs: item.specs && typeof item.specs === "object" ? item.specs : {},
          isNew: Boolean(item.isNew),
          isFeatured: Boolean(item.isFeatured),
          categoryId,
          brandId,
        },
      })

      createdCount++
    }

    return NextResponse.json(
      {
        createdCount,
        totalReceived: items.length,
        errors,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error in bulk product import:", error)
    return NextResponse.json(
      { error: "Error en la importación masiva de productos" },
      { status: 500 }
    )
  }
}
