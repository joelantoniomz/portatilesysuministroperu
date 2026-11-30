import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { ensureDefaultHeroSlides } from "@/lib/store-settings"

async function requireAdmin() {
  const session = await auth()
  if (!session?.user || session.user.role !== "ADMIN") {
    return null
  }
  return session
}

export async function GET() {
  try {
    const session = await requireAdmin()
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    await ensureDefaultHeroSlides()
    const slides = await prisma.heroSlide.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    })

    return NextResponse.json(slides)
  } catch (error) {
    console.error("Error fetching slides:", error)
    return NextResponse.json(
      { error: "Error al cargar los slides" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAdmin()
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const body = await request.json()
    if (!body.title || !body.image) {
      return NextResponse.json(
        { error: "Título e imagen son requeridos" },
        { status: 400 }
      )
    }

    const count = await prisma.heroSlide.count()
    const slide = await prisma.heroSlide.create({
      data: {
        badge: body.badge || "Destacado",
        title: body.title,
        subtitle: body.subtitle || "",
        description: body.description || "",
        cta: body.cta || "Ver Productos",
        href: body.href || "/products",
        gradient: body.gradient || "from-violet-900 via-purple-900 to-slate-900",
        image: body.image,
        order: typeof body.order === "number" ? body.order : count,
        isActive: body.isActive ?? true,
      },
    })

    return NextResponse.json(slide, { status: 201 })
  } catch (error) {
    console.error("Error creating slide:", error)
    return NextResponse.json(
      { error: "Error al crear el slide" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireAdmin()
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const body = await request.json()
    if (!body.id) {
      return NextResponse.json({ error: "ID requerido" }, { status: 400 })
    }

    const slide = await prisma.heroSlide.update({
      where: { id: body.id },
      data: {
        ...(body.badge !== undefined && { badge: body.badge }),
        ...(body.title !== undefined && { title: body.title }),
        ...(body.subtitle !== undefined && { subtitle: body.subtitle }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.cta !== undefined && { cta: body.cta }),
        ...(body.href !== undefined && { href: body.href }),
        ...(body.gradient !== undefined && { gradient: body.gradient }),
        ...(body.image !== undefined && { image: body.image }),
        ...(body.order !== undefined && { order: body.order }),
        ...(body.isActive !== undefined && { isActive: body.isActive }),
      },
    })

    return NextResponse.json(slide)
  } catch (error) {
    console.error("Error updating slide:", error)
    return NextResponse.json(
      { error: "Error al actualizar el slide" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await requireAdmin()
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const id = request.nextUrl.searchParams.get("id")
    if (!id) {
      return NextResponse.json({ error: "ID requerido" }, { status: 400 })
    }

    await prisma.heroSlide.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting slide:", error)
    return NextResponse.json(
      { error: "Error al eliminar el slide" },
      { status: 500 }
    )
  }
}
