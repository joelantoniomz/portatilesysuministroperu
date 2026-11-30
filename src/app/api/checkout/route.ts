import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getOrCreateStoreSettings, getStripeSecretKey } from "@/lib/store-settings"

interface CartItemInput {
  id: string
  quantity: number
}

interface CheckoutBody {
  items: CartItemInput[]
  shippingAddressId?: string
  deliveryType?: string
  shippingCarrier?: string
  metadata?: Record<string, string>
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Debes iniciar sesión para realizar una compra" },
        { status: 401 }
      )
    }

    const settings = await getOrCreateStoreSettings()
    if (!settings.stripeEnabled) {
      return NextResponse.json(
        { error: "El pago con Stripe está deshabilitado actualmente" },
        { status: 400 }
      )
    }

    const stripeSecretKey = await getStripeSecretKey()
    if (!stripeSecretKey) {
      return NextResponse.json(
        {
          error:
            "Stripe no está configurado. Configura la clave secreta en Administración > Configuración > Pagos o en .env",
        },
        { status: 400 }
      )
    }

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2025-12-15.clover",
    })

    const body: CheckoutBody = await request.json()
    const { items, metadata } = body

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "No items in cart" }, { status: 400 })
    }

    const productIds = items.map((i) => i.id)
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    })
    const productMap = new Map(dbProducts.map((p) => [p.id, p]))

    let subtotal = 0
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = []
    const verifiedItems: { id: string; qty: number }[] = []

    for (const item of items) {
      const qty = Math.floor(Number(item.quantity))
      const product = productMap.get(item.id)
      if (!product || !qty || qty <= 0) {
        return NextResponse.json(
          { error: "Producto inválido en el carrito" },
          { status: 400 }
        )
      }
      if (product.stock < qty) {
        return NextResponse.json(
          { error: `Stock insuficiente para ${product.name}` },
          { status: 400 }
        )
      }
      const price = Number(product.price)
      subtotal += price * qty
      verifiedItems.push({ id: product.id, qty })

      lineItems.push({
        price_data: {
          currency: "pen",
          product_data: {
            name: product.name,
            images: product.images?.[0] ? [product.images[0]] : [],
          },
          unit_amount: Math.round(price * 100),
        },
        quantity: qty,
      })
    }

    const shippingCost = (() => {
      if (body.deliveryType === "STORE_PICKUP") return 0
      const carrier = body.shippingCarrier || "STANDARD"
      if (carrier === "OLVA" && settings.olvaEnabled) {
        return Number(settings.olvaBaseRate)
      }
      if (carrier === "SHALOM" && settings.shalomEnabled) {
        return Number(settings.shalomBaseRate)
      }
      const threshold = Number(settings.freeShippingThreshold)
      const stdRate = Number(settings.standardShippingRate)
      return subtotal >= threshold ? 0 : stdRate
    })()

    if (shippingCost > 0) {
      lineItems.push({
        price_data: {
          currency: "pen",
          product_data: {
            name:
              body.shippingCarrier === "OLVA"
                ? "Envío Olva Courier"
                : body.shippingCarrier === "SHALOM"
                ? "Envío Shalom"
                : "Costo de envío",
            images: [],
          },
          unit_amount: Math.round(shippingCost * 100),
        },
        quantity: 1,
      })
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/checkout/cancel`,
      customer_email: session.user.email || undefined,
      metadata: {
        ...metadata,
        userId: session.user.id,
        shippingAddressId: body.shippingAddressId || "",
        deliveryType: body.deliveryType || "SHIPPING",
        shippingCarrier: body.shippingCarrier || "STANDARD",
        items: JSON.stringify(verifiedItems),
      },
      billing_address_collection: "auto",
    })

    return NextResponse.json({
      sessionId: stripeSession.id,
      url: stripeSession.url,
    })
  } catch (error) {
    console.error("Error creating checkout session:", error)
    return NextResponse.json(
      { error: "Error al crear la sesión de pago con Stripe" },
      { status: 500 }
    )
  }
}
