import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  getMercadoPagoAccessToken,
  getOrCreateStoreSettings,
} from "@/lib/store-settings"

interface CartItemInput {
  productId: string
  quantity: number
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
    if (!settings.mercadoPagoEnabled) {
      return NextResponse.json(
        { error: "Mercado Pago está deshabilitado actualmente" },
        { status: 400 }
      )
    }

    const accessToken = await getMercadoPagoAccessToken()
    if (!accessToken) {
      return NextResponse.json(
        {
          error:
            "Mercado Pago no tiene configurado un Access Token. Agrégalo en Administración > Configuración > Pagos.",
        },
        { status: 400 }
      )
    }

    const body = await request.json()
    const items: CartItemInput[] = Array.isArray(body.items) ? body.items : []
    const addressId: string = body.addressId
    const notes: string | undefined =
      typeof body.notes === "string" ? body.notes.slice(0, 500) : undefined

    if (!addressId || items.length === 0) {
      return NextResponse.json(
        { error: "Dirección y productos son requeridos" },
        { status: 400 }
      )
    }

    const address = await prisma.address.findFirst({
      where: { id: addressId, userId: session.user.id },
    })
    if (!address) {
      return NextResponse.json(
        { error: "Dirección de envío no válida" },
        { status: 400 }
      )
    }

    const productIds = items.map((i) => i.productId)
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    })
    const productMap = new Map(dbProducts.map((p) => [p.id, p]))

    let subtotal = 0
    const verifiedItems: {
      productId: string
      name: string
      price: number
      quantity: number
      total: number
      picture_url?: string
    }[] = []

    for (const item of items) {
      const qty = Math.floor(Number(item.quantity))
      const product = productMap.get(item.productId)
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

      const unitPrice = Number(product.price)
      subtotal += unitPrice * qty
      verifiedItems.push({
        productId: product.id,
        name: product.name,
        price: unitPrice,
        quantity: qty,
        total: unitPrice * qty,
        picture_url: product.images?.[0],
      })
    }

    const shipping = subtotal >= 200 ? 0 : 15
    const total = subtotal + shipping

    const orderCount = await prisma.order.count()
    const orderNumber = `ORD-${new Date().getFullYear()}-${String(
      orderCount + 1
    ).padStart(4, "0")}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`

    const order = await prisma.order.create({
      data: {
        orderNumber,
        status: "PENDING",
        subtotal,
        shipping,
        total,
        paymentMethod: "MERCADO_PAGO",
        notes,
        userId: session.user.id,
        addressId: address.id,
        items: {
          create: verifiedItems.map(({ productId, name, price, quantity, total: lineTotal }) => ({
            productId,
            name,
            price,
            quantity,
            total: lineTotal,
          })),
        },
      },
    })

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    const isPublicHttps =
      appUrl.startsWith("https://") && !appUrl.includes("localhost")

    const mpItems = verifiedItems.map((item) => ({
      id: item.productId,
      title: item.name,
      quantity: item.quantity,
      unit_price: item.price,
      currency_id: "PEN",
      picture_url: item.picture_url,
    }))

    if (shipping > 0) {
      mpItems.push({
        id: "shipping",
        title: "Costo de envío",
        quantity: 1,
        unit_price: shipping,
        currency_id: "PEN",
        picture_url: undefined,
      })
    }

    const preferencePayload: Record<string, unknown> = {
      items: mpItems,
      external_reference: order.id,
      payer: {
        email: session.user.email || undefined,
        name: session.user.name || undefined,
      },
      back_urls: {
        success: `${appUrl}/checkout/success?orderNumber=${order.orderNumber}&method=MERCADO_PAGO`,
        failure: `${appUrl}/checkout/cancel`,
        pending: `${appUrl}/checkout/success?orderNumber=${order.orderNumber}&method=MERCADO_PAGO`,
      },
    }

    if (isPublicHttps) {
      preferencePayload.auto_return = "approved"
      preferencePayload.notification_url = `${appUrl}/api/webhook/mercadopago`
    }

    const mpResponse = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(preferencePayload),
    })

    const mpData = await mpResponse.json()
    if (!mpResponse.ok || !mpData.init_point) {
      console.error("Mercado Pago API error:", mpData)
      return NextResponse.json(
        { error: mpData.message || "Error al crear la preferencia de Mercado Pago" },
        { status: 500 }
      )
    }

    await prisma.order.update({
      where: { id: order.id },
      data: { paymentReference: String(mpData.id) },
    })

    return NextResponse.json({
      preferenceId: mpData.id,
      url: mpData.init_point,
      orderNumber: order.orderNumber,
    })
  } catch (error) {
    console.error("Error creating Mercado Pago checkout:", error)
    return NextResponse.json(
      { error: "Error al procesar el pago con Mercado Pago" },
      { status: 500 }
    )
  }
}
