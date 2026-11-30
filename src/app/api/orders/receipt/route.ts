import { NextRequest, NextResponse } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import crypto from "crypto"
import { auth } from "@/lib/auth"

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
])

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json(
        { error: "No se proporcionó ningún archivo" },
        { status: 400 }
      )
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Solo se permiten imágenes JPG, PNG o WEBP" },
        { status: 400 }
      )
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "El comprobante no debe superar los 5MB" },
        { status: 400 }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const ext = file.type.includes("png")
      ? "png"
      : file.type.includes("webp")
      ? "webp"
      : "jpg"

    const fileName = `receipt-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`
    const uploadDir = path.join(process.cwd(), "public", "uploads", "receipts")

    await mkdir(uploadDir, { recursive: true })
    await writeFile(path.join(uploadDir, fileName), buffer)

    return NextResponse.json({ url: `/uploads/receipts/${fileName}` })
  } catch (error) {
    console.error("Error uploading receipt:", error)
    return NextResponse.json(
      { error: "Error al subir el comprobante" },
      { status: 500 }
    )
  }
}
