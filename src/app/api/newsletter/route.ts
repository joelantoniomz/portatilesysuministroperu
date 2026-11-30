import { NextRequest, NextResponse } from "next/server"
import { sendNewsletterWelcomeEmail } from "@/lib/mailer"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const email = typeof body.email === "string" ? body.email.trim() : ""

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Ingresa un correo electrónico válido" },
        { status: 400 }
      )
    }

    const result = await sendNewsletterWelcomeEmail(email)
    return NextResponse.json({
      success: true,
      emailSent: result.sent,
      message: result.sent
        ? "¡Gracias por suscribirte! Te enviamos un correo de bienvenida."
        : "Suscripción registrada. (Configura el servidor SMTP en Admin > Configuración > Correo para enviar correos reales).",
    })
  } catch (error) {
    console.error("Error in newsletter subscription:", error)
    return NextResponse.json(
      { error: "No se pudo procesar la suscripción" },
      { status: 500 }
    )
  }
}
