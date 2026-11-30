import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const url = request.nextUrl.searchParams.get("url")
    if (!url) {
      return NextResponse.json({ error: "URL requerida" }, { status: 400 })
    }

    let parsed: URL
    try {
      parsed = new URL(url)
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return NextResponse.json({ error: "Protocolo inválido" }, { status: 400 })
      }
    } catch {
      return NextResponse.json({ error: "URL inválida" }, { status: 400 })
    }

    const res = await fetch(parsed.toString(), {
      headers: { "User-Agent": "BasicTechShop-CatalogPDF/1.0" },
    })
    if (!res.ok) {
      return NextResponse.json({ error: "No se pudo obtener imagen" }, { status: 400 })
    }

    const contentType = res.headers.get("content-type") || "image/jpeg"
    const arrayBuffer = await res.arrayBuffer()
    const base64 = Buffer.from(arrayBuffer).toString("base64")
    const format = contentType.includes("png") ? "PNG" : "JPEG"

    return NextResponse.json({
      dataUrl: `data:${contentType};base64,${base64}`,
      format,
    })
  } catch {
    return NextResponse.json({ error: "Error proxy imagen" }, { status: 500 })
  }
}
