"use client"

import { use, useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Loader2, MapPin, CreditCard, Package, FileDown, Truck, CheckCircle2, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface OrderDetailData {
  id: string
  orderNumber: string
  status: string
  subtotal: number
  shipping: number
  total: number
  paymentMethod: string
  deliveryType?: string
  shippingCarrier?: string | null
  trackingNumber?: string | null
  notes?: string | null
  createdAt: string
  shippingAddress: {
    name: string
    phone: string
    address: string
    city: string
    state: string
    zipCode: string
  }
  items: {
    productId: string
    slug: string
    name: string
    quantity: number
    price: number
    total: number
    image: string
  }[]
}

const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "outline" | "destructive" }
> = {
  pending: { label: "Pendiente", variant: "secondary" },
  confirmed: { label: "Confirmado", variant: "default" },
  processing: { label: "En proceso", variant: "outline" },
  shipped: { label: "Enviado", variant: "outline" },
  delivered: { label: "Entregado", variant: "default" },
  cancelled: { label: "Cancelado", variant: "destructive" },
}

const methodLabels: Record<string, string> = {
  MERCADO_PAGO: "Mercado Pago",
  STRIPE: "Tarjeta (Stripe)",
  CARD: "Tarjeta",
  TRANSFER: "Transferencia Bancaria",
  WALLET: "Billetera Digital (Yape / Plin)",
  CASH_ON_DELIVERY: "Pago en Efectivo / Contra Entrega",
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const [order, setOrder] = useState<OrderDetailData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.error || "No se pudo cargar el pedido")
        }
        return res.json()
      })
      .then((data) => setOrder(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <Card>
        <CardContent className="py-12 text-center space-y-4">
          <Package className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="text-lg font-semibold">Pedido no disponible</h2>
          <p className="text-sm text-muted-foreground">
            {error || "No encontramos el pedido solicitado."}
          </p>
          <Button asChild variant="outline">
            <Link href="/profile/orders">Volver a Mis Pedidos</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const status = statusConfig[order.status] || statusConfig.pending

  return (
    <div className="space-y-6">
      {/* Línea de tiempo del envío (antes del número de orden) */}
      {order.status !== "cancelled" && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Truck className="h-4 w-4 text-primary" />
                Seguimiento del Pedido y Envío
              </CardTitle>
              <Badge variant="outline">
                {order.deliveryType === "STORE_PICKUP"
                  ? "Recojo en tienda"
                  : order.shippingCarrier === "OLVA"
                  ? "Vinculado a Olva Courier"
                  : order.shippingCarrier === "SHALOM"
                  ? "Vinculado a Shalom"
                  : "Envío Estándar"}
              </Badge>
            </div>
            {order.trackingNumber && (
              <CardDescription>
                N° de Guía / Seguimiento:{" "}
                <strong className="text-primary">{order.trackingNumber}</strong>
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {(() => {
              const stepIndexMap: Record<string, number> = {
                pending: 0,
                confirmed: 1,
                processing: 2,
                shipped: 3,
                delivered: 4,
              }
              const currentIdx = stepIndexMap[order.status] ?? 0
              const timeline = [
                "Pedido recibido",
                "Pago confirmado",
                "Preparando",
                order.deliveryType === "STORE_PICKUP"
                  ? "Listo en tienda"
                  : "En camino / Enviado",
                "Entregado",
              ]
              return (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {timeline.map((label, idx) => {
                    const done = idx <= currentIdx
                    return (
                      <div
                        key={label}
                        className={`flex items-center gap-2 rounded-lg border p-2.5 text-xs ${
                          done
                            ? "border-primary/40 bg-primary/10 text-primary font-medium"
                            : "text-muted-foreground"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                        ) : (
                          <Clock className="h-4 w-4 shrink-0" />
                        )}
                        <span>{label}</span>
                      </div>
                    )
                  })}
                </div>
              )
            })()}
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/profile/orders">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h2 className="text-xl font-bold">{order.orderNumber}</h2>
            <p className="text-sm text-muted-foreground">
              Realizado el{" "}
              {new Date(order.createdAt).toLocaleDateString("es-PE", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={`/api/orders/${encodeURIComponent(order.id)}/invoice`} target="_blank" rel="noopener noreferrer">
              <FileDown className="mr-1.5 h-4 w-4" />
              Descargar Comprobante PDF
            </a>
          </Button>
          <Badge variant={status.variant}>{status.label}</Badge>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Productos</CardTitle>
          <CardDescription>Detalle de artículos incluidos en tu pedido</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${item.slug || item.productId}`}
                  className="font-medium text-sm hover:underline truncate block"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-muted-foreground">
                  S/ {item.price.toFixed(2)} x {item.quantity}
                </p>
              </div>
              <p className="font-medium text-sm">S/ {item.total.toFixed(2)}</p>
            </div>
          ))}

          <Separator />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>S/ {order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Envío</span>
              <span>
                {order.shipping === 0 ? "Gratis" : `S/ ${order.shipping.toFixed(2)}`}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between font-bold text-base">
              <span>Total</span>
              <span className="text-primary">S/ {order.total.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="h-4 w-4 text-primary" />
              Dirección de Envío
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">{order.shippingAddress.name}</p>
            <p>{order.shippingAddress.address}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.zipCode}
            </p>
            <p>Tel: {order.shippingAddress.phone}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <CreditCard className="h-4 w-4 text-primary" />
              Método de Pago
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p className="font-medium text-foreground">
              {methodLabels[order.paymentMethod] || order.paymentMethod}
            </p>
            {order.notes && (
              <div>
                <p className="text-xs font-medium text-foreground">Notas:</p>
                <p>{order.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
