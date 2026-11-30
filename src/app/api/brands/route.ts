import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { transformBrand } from "@/lib/transformers"

function toSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

export async function GET() {
  try {
    const brands = await prisma.brand.findMany({
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
      orderBy: { name: "asc" },
    })

    return NextResponse.json(brands.map(transformBrand))
  } catch (error) {
    console.error("Error fetching brands:", error)
    return NextResponse.json(
      { error: "Error fetching brands" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const body = await request.json()
    const name = typeof body.name === "string" ? body.name.trim() : ""
    const slug = typeof body.slug === "string" && body.slug.trim() ? toSlug(body.slug) : toSlug(name)

    if (!name || !slug) {
      return NextResponse.json(
        { error: "El nombre de la marca es requerido" },
        { status: 400 }
      )
    }

    const existing = await prisma.brand.findUnique({ where: { slug } })
    if (existing) {
      return NextResponse.json(
        { error: "Ya existe una marca con ese slug" },
        { status: 409 }
      )
    }

    const brand = await prisma.brand.create({
      data: {
        name,
        slug,
        logo: typeof body.logo === "string" ? body.logo.trim() || null : null,
      },
      include: {
        _count: {
          select: { products: true },
        },
      },
    })

    return NextResponse.json(transformBrand(brand), { status: 201 })
  } catch (error) {
    console.error("Error creating brand:", error)
    return NextResponse.json(
      { error: "Error creating brand" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const body = await request.json()
    if (!body.id) {
      return NextResponse.json({ error: "ID requerido" }, { status: 400 })
    }

    const brand = await prisma.brand.update({
      where: { id: body.id },
      data: {
        ...(typeof body.name === "string" && { name: body.name.trim() }),
        ...(body.logo !== undefined && {
          logo: typeof body.logo === "string" ? body.logo.trim() || null : null,
        }),
      },
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    })

    return NextResponse.json(transformBrand(brand))
  } catch (error) {
    console.error("Error updating brand:", error)
    return NextResponse.json(
      { error: "Error updating brand" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const id = request.nextUrl.searchParams.get("id")
    if (!id) {
      return NextResponse.json({ error: "ID requerido" }, { status: 400 })
    }

    const productCount = await prisma.product.count({ where: { brandId: id } })
    if (productCount > 0) {
      const targetBrand = await prisma.brand.findUnique({ where: { id } })
      if (targetBrand?.slug === "sin-marca") {
        return NextResponse.json(
          { error: "No se puede eliminar 'Sin Marca' mientras tenga productos asociados." },
          { status: 400 }
        )
      }

      const fallbackBrand = await prisma.brand.upsert({
        where: { slug: "sin-marca" },
        update: {},
        create: { name: "Sin Marca", slug: "sin-marca" },
      })

      await prisma.product.updateMany({
        where: { brandId: id },
        data: { brandId: fallbackBrand.id },
      })
    }

    await prisma.brand.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting brand:", error)
    return NextResponse.json(
      { error: "Error al eliminar la marca" },
      { status: 500 }
    )
  }
}
