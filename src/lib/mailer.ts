import nodemailer from "nodemailer"
import { prisma } from "@/lib/prisma"
import { decryptSecret } from "@/lib/crypto"
import { getOrCreateStoreSettings } from "@/lib/store-settings"
import { generateInvoicePdfBuffer } from "@/lib/invoice-pdf"

export async function getSmtpTransporter() {
  const settings = await getOrCreateStoreSettings()

  const host = settings.smtpHost || process.env.SMTP_HOST || ""
  const port = settings.smtpPort || Number(process.env.SMTP_PORT) || 587
  const user = settings.smtpUser || process.env.SMTP_USER || ""
  const pass = settings.smtpPassEnc
    ? decryptSecret(settings.smtpPassEnc)
    : process.env.SMTP_PASS || ""
  const fromEmail =
    settings.smtpFromEmail || process.env.SMTP_FROM || user || settings.storeEmail

  if (!host || !user || !pass) {
    return null
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  })

  return { transporter, fromEmail, settings }
}

export async function sendNewsletterWelcomeEmail(toEmail: string) {
  const smtp = await getSmtpTransporter()
  if (!smtp) {
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" }
  }

  await smtp.transporter.sendMail({
    from: `"${smtp.settings.storeName}" <${smtp.fromEmail}>`,
    to: toEmail,
    subject: `¡Bienvenido al Club ${smtp.settings.storeName}!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #6d28d9; margin-top: 0;">¡Gracias por unirte a ${smtp.settings.storeName}!</h2>
        <p>Ahora recibirás nuestras mejores ofertas en laptops, componentes, impresoras y periféricos.</p>
        <p style="color: #6b7280; font-size: 13px;">Si no solicitaste esta suscripción, puedes ignorar este mensaje.</p>
      </div>
    `,
  })

  return { sent: true }
}

export async function sendOrderConfirmationEmail(orderId: string) {
  const smtp = await getSmtpTransporter()
  if (!smtp) {
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" }
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: { select: { name: true, email: true } },
      address: true,
      items: true,
    },
  })

  if (!order || !order.user.email) {
    return { sent: false, reason: "ORDER_NOT_FOUND" }
  }

  const pdfBuffer = generateInvoicePdfBuffer({
    storeName: smtp.settings.storeName,
    storeRuc: smtp.settings.storeRuc,
    storeAddress: smtp.settings.storeAddress,
    storePhone: smtp.settings.storePhone,
    storeEmail: smtp.settings.storeEmail,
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

  const docName =
    order.documentType === "FACTURA"
      ? "Factura"
      : order.documentType === "NOTA_VENTA"
      ? "Nota de Venta"
      : "Boleta de Venta"

  await smtp.transporter.sendMail({
    from: `"${smtp.settings.storeName}" <${smtp.fromEmail}>`,
    to: order.user.email,
    subject: `Confirmación de pedido ${order.orderNumber} (${docName})`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #6d28d9; margin-top: 0;">¡Gracias por tu compra, ${order.user.name}!</h2>
        <p>Hemos registrado tu pedido <strong>${order.orderNumber}</strong>.</p>
        <p><strong>Comprobante:</strong> ${docName}</p>
        <p><strong>Total:</strong> S/ ${Number(order.total).toFixed(2)}</p>
        <p>Adjuntamos tu comprobante en PDF en este correo. También puedes descargarlo en cualquier momento desde <em>Mi Perfil → Mis Pedidos</em>.</p>
      </div>
    `,
    attachments: [
      {
        filename: `${order.documentType || "BOLETA"}-${order.orderNumber}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  })

  return { sent: true }
}
