import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { getOrCreateStoreSettings } from "@/lib/store-settings"
import { generateInvoicePdfBuffer } from "@/lib/invoice-pdf"

type Params = Promise<{ id: string }>

export async function GET(
  request: NextRequest,
  { params }: { params: Params }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { id } = await params
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true } },
        address: true,
        items: true,
      },
    })

    if (!order) {
      return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 })
    }

    if (order.userId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const settings = await getOrCreateStoreSettings()
    const pdfBuffer = generateInvoicePdfBuffer({
      storeName: settings.storeName,
      storeRuc: settings.storeRuc,
      storeAddress: settings.storeAddress,
      storePhone: settings.storePhone,
      storeEmail: settings.storeEmail,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt.toISOString(),
      documentType: order.documentType || "BOLETA",
      customerName: order.user.name,
      customerEmail: order.user.email,
      customerDocument: order.customerDocument,
      customerBusinessName: order.customerBusinessName,
      shippingAddress: `${order.address.address}, ${order.address.city}, ${order.address.state}`,
      paymentMethod: order.paymentMethod,
      deliveryType: order.deliveryType,
      shippingCarrier: order.shippingCarrier,
      subtotal: Number(order.subtotal),
      shipping: Number(order.shipping),
      total: Number(order.total),
      items: order.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        price: Number(i.price),
        total: Number(i.total),
      })),
    })

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${order.documentType || "BOLETA"}-${order.orderNumber}.pdf"`,
      },
    })
  } catch (error) {
    console.error("Error generating invoice PDF:", error)
    return NextResponse.json(
      { error: "Error al generar el comprobante PDF" },
      { status: 500 }
    )
  }
}
