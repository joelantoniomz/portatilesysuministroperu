import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getMercadoPagoAccessToken } from "@/lib/store-settings"
import { sendOrderConfirmationEmail } from "@/lib/mailer"

export async function POST(request: NextRequest) {
  try {
    const accessToken = await getMercadoPagoAccessToken()
    if (!accessToken) {
      return NextResponse.json({ error: "Not configured" }, { status: 400 })
    }

    const body = await request.json()
    const paymentId = body?.data?.id || body?.id

    if (body?.type !== "payment" && body?.topic !== "payment") {
      return NextResponse.json({ received: true })
    }

    if (!paymentId) {
      return NextResponse.json({ received: true })
    }

    const paymentRes = await fetch(
      `https://api.mercadopago.com/v1/payments/${encodeURIComponent(String(paymentId))}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    )

    if (!paymentRes.ok) {
      return NextResponse.json({ error: "Payment lookup failed" }, { status: 400 })
    }

    const payment = await paymentRes.json()
    const orderId = payment.external_reference

    if (orderId && payment.status === "approved") {
      await prisma.order.updateMany({
        where: { id: orderId, status: "PENDING" },
        data: {
          status: "CONFIRMED",
          paymentReference: String(payment.id),
        },
      })
      sendOrderConfirmationEmail(orderId).catch((err) =>
        console.error("MP email send error:", err)
      )
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Mercado Pago webhook error:", error)
    return NextResponse.json({ error: "Webhook error" }, { status: 500 })
  }
}
