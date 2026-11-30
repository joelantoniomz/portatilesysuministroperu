import { NextResponse } from "next/server"
import { getPublicStoreConfig } from "@/lib/store-settings"

export async function GET() {
  try {
    const config = await getPublicStoreConfig()
    return NextResponse.json(config)
  } catch (error) {
    console.error("Error fetching public store config:", error)
    return NextResponse.json(
      { error: "Error al obtener la configuración de la tienda" },
      { status: 500 }
    )
  }
}
