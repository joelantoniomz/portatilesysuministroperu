import { NextRequest, NextResponse } from "next/server"
import { GoogleGenAI, Type } from "@google/genai"
import { auth } from "@/lib/auth"
import { getGeminiConfig } from "@/lib/store-settings"

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const { apiKey, model } = await getGeminiConfig()
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Gemini API Key no configurada. Agrégala en Administración > Configuración > IA (Gemini) o en .env (GEMINI_API_KEY).",
        },
        { status: 400 }
      )
    }

    const body = await request.json()
    const name = typeof body.name === "string" ? body.name.trim() : ""
    const category = typeof body.category === "string" ? body.category.trim() : ""
    const brand = typeof body.brand === "string" ? body.brand.trim() : ""
    const extraContext =
      typeof body.extraContext === "string" ? body.extraContext.trim() : ""

    if (!name) {
      return NextResponse.json(
        { error: "Ingresa primero el nombre del producto" },
        { status: 400 }
      )
    }

    const ai = new GoogleGenAI({ apiKey })

    const prompt = `Eres un experto en tecnología y redactor de e-commerce para una tienda de computación (BasicTechShop).
Genera en español:
1) Una descripción comercial clara, atractiva y técnica (2 a 3 párrafos breves, sin markdown ni asteriscos) para el siguiente producto.
2) Una lista de especificaciones técnicas clave (entre 5 y 8 pares clave-valor concretos y reales/precisos según el modelo; si algún dato exacto no se indica, usa valores estándar o descriptivos del modelo).

Datos del producto:
- Nombre: ${name}
${category ? `- Categoría: ${category}` : ""}
${brand ? `- Marca: ${brand}` : ""}
${extraContext ? `- Detalles adicionales: ${extraContext}` : ""}`

    const candidateModels = Array.from(
      new Set([
        model || "gemini-2.5-flash",
        "gemini-2.5-flash",
        "gemini-3.8-flash",
        "gemini-4-argon",
        "gemini-2.0-flash",
      ])
    )

    let rawText: string | undefined
    let lastError: unknown = null
    let usedModel = model

    for (const candidate of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: candidate,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                description: {
                  type: Type.STRING,
                  description: "Descripción comercial y técnica del producto en español",
                },
                specs: {
                  type: Type.ARRAY,
                  description: "Lista de especificaciones técnicas clave-valor",
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      key: {
                        type: Type.STRING,
                        description: "Nombre de la especificación (ej: Procesador, Memoria RAM)",
                      },
                      value: {
                        type: Type.STRING,
                        description: "Valor de la especificación (ej: Intel Core i7-13650HX, 16GB DDR5)",
                      },
                    },
                    required: ["key", "value"],
                  },
                },
              },
              required: ["description", "specs"],
            },
          },
        })

        if (response.text) {
          rawText = response.text
          usedModel = candidate
          break
        }
      } catch (err) {
        lastError = err
        console.warn(`Gemini model ${candidate} failed, trying fallback...`, err)
      }
    }

    if (!rawText) {
      throw lastError instanceof Error
        ? lastError
        : new Error("No se recibió respuesta de ningún modelo Gemini disponible")
    }

    const parsed = JSON.parse(rawText) as {
      description?: string
      specs?: { key: string; value: string }[]
    }

    return NextResponse.json({
      description: parsed.description || "",
      specs: Array.isArray(parsed.specs) ? parsed.specs : [],
      modelUsed: usedModel,
    })
  } catch (error) {
    console.error("Error generating product details with Gemini:", error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Error al generar con Gemini: ${error.message}`
            : "Error al generar contenido con Gemini",
      },
      { status: 500 }
    )
  }
}
