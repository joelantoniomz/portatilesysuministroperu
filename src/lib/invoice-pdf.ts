import { jsPDF } from "jspdf"

export interface InvoiceData {
  storeName: string
  storeRuc?: string | null
  storeAddress?: string | null
  storePhone?: string | null
  storeEmail?: string | null
  orderNumber: string
  createdAt: string
  documentType: string // "BOLETA" | "FACTURA" | "NOTA_VENTA"
  customerName: string
  customerEmail: string
  customerDocument?: string | null
  customerBusinessName?: string | null
  shippingAddress: string
  paymentMethod: string
  deliveryType?: string
  shippingCarrier?: string | null
  subtotal: number
  shipping: number
  total: number
  items: {
    name: string
    quantity: number
    price: number
    total: number
  }[]
}

const DOC_TITLES: Record<string, string> = {
  FACTURA: "FACTURA DE VENTA",
  BOLETA: "BOLETA DE VENTA",
  NOTA_VENTA: "NOTA DE VENTA",
}

export function buildInvoicePdf(data: InvoiceData): jsPDF {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
  const pageW = doc.internal.pageSize.getWidth()

  // Violet header bar
  doc.setFillColor(109, 40, 217)
  doc.rect(0, 0, pageW, 28, "F")

  doc.setTextColor(255, 255, 255)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(18)
  doc.text(data.storeName || "BasicTechShop", 14, 13)

  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  if (data.storeAddress) doc.text(data.storeAddress, 14, 19)
  if (data.storePhone || data.storeEmail) {
    doc.text(
      [data.storePhone, data.storeEmail].filter(Boolean).join("  |  "),
      14,
      24
    )
  }

  // Document box top right
  const docTitle = DOC_TITLES[data.documentType] || "COMPROBANTE DE VENTA"
  doc.setFillColor(255, 255, 255)
  doc.roundedRect(pageW - 78, 5, 64, 18, 2, 2, "F")
  doc.setTextColor(109, 40, 217)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(9.5)
  doc.text(docTitle, pageW - 46, 11.5, { align: "center" })
  doc.setTextColor(24, 24, 27)
  doc.setFontSize(9)
  if (data.storeRuc) {
    doc.text(`RUC: ${data.storeRuc}`, pageW - 46, 16, { align: "center" })
  }
  doc.text(data.orderNumber, pageW - 46, 20.5, { align: "center" })

  // Customer & Order metadata
  let y = 38
  doc.setTextColor(24, 24, 27)
  doc.setFontSize(9.5)
  doc.setFont("helvetica", "bold")
  doc.text("DATOS DEL CLIENTE", 14, y)
  doc.text("DETALLES DEL PEDIDO", 120, y)

  y += 6
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.text(
    `Cliente / Razón Social: ${data.customerBusinessName || data.customerName}`,
    14,
    y
  )
  doc.text(
    `Fecha: ${new Date(data.createdAt).toLocaleDateString("es-PE")}`,
    120,
    y
  )

  y += 5
  doc.text(
    `${data.documentType === "FACTURA" ? "RUC" : "DNI / Doc"}: ${
      data.customerDocument || "-"
    }`,
    14,
    y
  )
  doc.text(`Pago: ${data.paymentMethod}`, 120, y)

  y += 5
  doc.text(`Email: ${data.customerEmail}`, 14, y)
  doc.text(
    `Entrega: ${
      data.deliveryType === "STORE_PICKUP"
        ? "Recojo en tienda"
        : "Envío a domicilio"
    }`,
    120,
    y
  )

  y += 5
  const addrLines = doc.splitTextToSize(`Dirección: ${data.shippingAddress}`, 100)
  doc.text(addrLines, 14, y)
  y += addrLines.length * 4.5 + 6

  // Table Header
  doc.setFillColor(243, 244, 246)
  doc.rect(14, y, pageW - 28, 8, "F")
  doc.setFont("helvetica", "bold")
  doc.setFontSize(8.5)
  doc.setTextColor(24, 24, 27)
  doc.text("CANT.", 17, y + 5.5)
  doc.text("DESCRIPCIÓN", 35, y + 5.5)
  doc.text("P. UNIT", 148, y + 5.5, { align: "right" })
  doc.text("IMPORTE", pageW - 17, y + 5.5, { align: "right" })

  y += 12
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)

  for (const item of data.items) {
    if (y > 250) {
      doc.addPage()
      y = 20
    }
    doc.text(String(item.quantity), 19, y)
    const nameLines = doc.splitTextToSize(item.name, 95)
    doc.text(nameLines, 35, y)
    doc.text(`S/ ${item.price.toFixed(2)}`, 148, y, { align: "right" })
    doc.text(`S/ ${item.total.toFixed(2)}`, pageW - 17, y, { align: "right" })

    const rowHeight = Math.max(6, nameLines.length * 4.5)
    y += rowHeight + 2
    doc.setDrawColor(229, 231, 235)
    doc.line(14, y - 1, pageW - 14, y - 1)
    y += 2
  }

  // Totals
  y += 4
  const totalsX = pageW - 75
  doc.setFontSize(9)
  doc.text("Subtotal:", totalsX, y)
  doc.text(`S/ ${data.subtotal.toFixed(2)}`, pageW - 17, y, { align: "right" })

  y += 5
  doc.text("Envío:", totalsX, y)
  doc.text(
    data.shipping === 0 ? "Gratis" : `S/ ${data.shipping.toFixed(2)}`,
    pageW - 17,
    y,
    { align: "right" }
  )

  if (data.documentType === "FACTURA" || data.documentType === "BOLETA") {
    const base = data.total / 1.18
    const igv = data.total - base
    y += 5
    doc.setTextColor(100, 116, 139)
    doc.text("Op. Gravada:", totalsX, y)
    doc.text(`S/ ${base.toFixed(2)}`, pageW - 17, y, { align: "right" })
    y += 5
    doc.text("IGV (18%):", totalsX, y)
    doc.text(`S/ ${igv.toFixed(2)}`, pageW - 17, y, { align: "right" })
  }

  y += 7
  doc.setFillColor(109, 40, 217)
  doc.roundedRect(totalsX - 4, y - 5, pageW - totalsX - 10, 9, 1.5, 1.5, "F")
  doc.setTextColor(255, 255, 255)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(10.5)
  doc.text("TOTAL:", totalsX, y + 1)
  doc.text(`S/ ${data.total.toFixed(2)}`, pageW - 17, y + 1, { align: "right" })

  // Footer note
  doc.setTextColor(100, 116, 139)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(8)
  doc.text(
    "Gracias por su compra en BasicTechShop. Conserve este comprobante para efectos de garantía.",
    pageW / 2,
    282,
    { align: "center" }
  )

  return doc
}

export function generateInvoicePdfBuffer(data: InvoiceData): Buffer {
  const doc = buildInvoicePdf(data)
  const arrayBuffer = doc.output("arraybuffer")
  return Buffer.from(arrayBuffer)
}
