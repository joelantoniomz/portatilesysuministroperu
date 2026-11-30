import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import {
  CustomPaymentMethod,
  getOrCreateStoreSettings,
} from "@/lib/store-settings"
import { sendOrderConfirmationEmail } from "@/lib/mailer"

const ALLOWED_LOCAL_METHODS = new Set([
  "TRANSFER",
  "WALLET",
  "CASH_ON_DELIVERY",
  "STORE_PICKUP",
  "PAGO_EFECTIVO",
])

export async function GET() {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        address: true,
      },
      orderBy: { createdAt: "desc" },
    })

    const transformedOrders = orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status.toLowerCase(),
      subtotal: Number(order.subtotal),
      shipping: Number(order.shipping),
      total: Number(order.total),
      paymentMethod: order.paymentMethod,
      deliveryType: order.deliveryType,
      notes: order.notes,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      shippingAddress:
        order.deliveryType === "STORE_PICKUP"
          ? "Recojo en tienda"
          : `${order.address.address}, ${order.address.city}`,
      items: order.items.map((item) => ({
        productId: item.productId,
        name: item.name,
        brand: item.product.brandId,
        price: Number(item.price),
        quantity: item.quantity,
        image: item.product.images[0] || "",
      })),
    }))

    return NextResponse.json(transformedOrders)
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json(
      { error: "Error fetching orders" },
      { status: 500 }
    )
  }
}

interface OrderItemInput {
  productId: string
  quantity: number
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Debes iniciar sesión para realizar un pedido" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const items: OrderItemInput[] = Array.isArray(body.items) ? body.items : []
    const addressId: string = body.addressId
    const paymentMethod: string = body.paymentMethod
    const deliveryType: string =
      body.deliveryType === "STORE_PICKUP" ? "STORE_PICKUP" : "SHIPPING"
    const paymentOperationCode: string | undefined =
      typeof body.paymentOperationCode === "string"
        ? body.paymentOperationCode.trim().slice(0, 100) || undefined
        : undefined
    const paymentDate: string | undefined =
      typeof body.paymentDate === "string"
        ? body.paymentDate.trim().slice(0, 100) || undefined
        : undefined
    const paymentReceiptUrl: string | undefined =
      typeof body.paymentReceiptUrl === "string"
        ? body.paymentReceiptUrl.trim().slice(0, 500) || undefined
        : undefined
    const notes: string | undefined =
      typeof body.notes === "string" ? body.notes.slice(0, 500) : undefined
    const documentType: string = ["BOLETA", "FACTURA", "NOTA_VENTA"].includes(
      String(body.documentType).toUpperCase()
    )
      ? String(body.documentType).toUpperCase()
      : "BOLETA"
    const customerDocument: string | undefined =
      typeof body.customerDocument === "string"
        ? body.customerDocument.trim().slice(0, 20) || undefined
        : undefined
    const customerBusinessName: string | undefined =
      typeof body.customerBusinessName === "string"
        ? body.customerBusinessName.trim().slice(0, 150) || undefined
        : undefined

    if (!addressId || items.length === 0) {
      return NextResponse.json(
        { error: "Dirección y productos son requeridos" },
        { status: 400 }
      )
    }

    const settings = await getOrCreateStoreSettings()
    const customMethods = Array.isArray(settings.customPaymentMethods)
      ? (settings.customPaymentMethods as unknown as CustomPaymentMethod[])
      : []

    let resolvedPaymentLabel = paymentMethod
    let isValidCustom = false

    if (paymentMethod.startsWith("CUSTOM_")) {
      const customId = paymentMethod.replace("CUSTOM_", "")
      const found = customMethods.find((m) => m.id === customId && m.enabled)
      if (found) {
        isValidCustom = true
        resolvedPaymentLabel = found.name
      }
    }

    if (!ALLOWED_LOCAL_METHODS.has(paymentMethod) && !isValidCustom) {
      return NextResponse.json(
        { error: "Método de pago no válido para orden directa" },
        { status: 400 }
      )
    }

    if (
      (paymentMethod === "TRANSFER" && !settings.bankTransferEnabled) ||
      (paymentMethod === "WALLET" && !settings.digitalWalletEnabled) ||
      (paymentMethod === "CASH_ON_DELIVERY" && !settings.cashOnDeliveryEnabled) ||
      (paymentMethod === "STORE_PICKUP" && !settings.storePickupEnabled) ||
      (paymentMethod === "PAGO_EFECTIVO" && !settings.pagoEfectivoEnabled)
    ) {
      return NextResponse.json(
        { error: "El método de pago seleccionado no está disponible" },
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
    const verifiedItems: {
      productId: string
      name: string
      price: number
      quantity: number
      total: number
    }[] = []

    let subtotal = 0
    for (const item of items) {
      const qty = Math.floor(Number(item.quantity))
      if (!qty || qty <= 0) {
        return NextResponse.json(
          { error: "Cantidad de producto inválida" },
          { status: 400 }
        )
      }

      const product = productMap.get(item.productId)
      if (!product) {
        return NextResponse.json(
          { error: "Uno de los productos no está disponible" },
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
      const lineTotal = unitPrice * qty
      subtotal += lineTotal

      verifiedItems.push({
        productId: product.id,
        name: product.name,
        price: unitPrice,
        quantity: qty,
        total: lineTotal,
      })
    }

    const shipping = (() => {
      if (deliveryType === "STORE_PICKUP" || paymentMethod === "STORE_PICKUP") {
        return 0
      }
      const carrier = typeof body.shippingCarrier === "string" ? body.shippingCarrier : "STANDARD"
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
    const resolvedCarrier =
      deliveryType === "STORE_PICKUP" || paymentMethod === "STORE_PICKUP"
        ? "STORE_PICKUP"
        : typeof body.shippingCarrier === "string"
        ? body.shippingCarrier
        : "STANDARD"
    const total = subtotal + shipping

    const order = await prisma.$transaction(async (tx) => {
      const orderCount = await tx.order.count()
      const orderNumber = `ORD-${new Date().getFullYear()}-${String(
        orderCount + 1
      ).padStart(4, "0")}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`

      const created = await tx.order.create({
        data: {
          orderNumber,
          status: "PENDING",
          subtotal,
          shipping,
          total,
          paymentMethod: resolvedPaymentLabel,
          documentType,
          customerDocument,
          customerBusinessName,
          deliveryType,
          shippingCarrier: resolvedCarrier,
          paymentOperationCode,
          paymentDate,
          paymentReceiptUrl,
          notes,
          userId: session.user.id,
          addressId: address.id,
          items: {
            create: verifiedItems,
          },
        },
        include: {
          items: true,
          address: true,
        },
      })

      for (const item of verifiedItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        })
      }

      return created
    })

    // Send confirmation email with PDF invoice asynchronously (non-blocking)
    sendOrderConfirmationEmail(order.id).catch((err) =>
      console.error("Email send error (non-blocking):", err)
    )

    return NextResponse.json(
      {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        total: Number(order.total),
        paymentMethod: order.paymentMethod,
        documentType: order.documentType,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error creating order:", error)
    return NextResponse.json(
      { error: "Error al crear el pedido" },
      { status: 500 }
    )
  }
}
