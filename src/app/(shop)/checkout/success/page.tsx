"use client"

import { Suspense, useEffect } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle, Package, ArrowRight, Loader2, FileDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useCartStore } from "@/stores/cart-store"

function SuccessContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")
  const orderNumber = searchParams.get("orderNumber")
  const method = searchParams.get("method")
  const clearCart = useCartStore((state) => state.clearCart)

  useEffect(() => {
    clearCart()
  }, [clearCart])

  const isOfflineMethod =
    method === "TRANSFER" ||
    method === "WALLET" ||
    method === "CASH_ON_DELIVERY" ||
    method === "STORE_PICKUP" ||
    method === "PAGO_EFECTIVO"

  return (
    <div className="container mx-auto max-w-lg px-4 py-12">
      <Card className="text-center">
        <CardHeader className="pb-4">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <CardTitle className="text-2xl">
            {isOfflineMethod ? "¡Pedido registrado!" : "¡Pago exitoso!"}
          </CardTitle>
          <CardDescription>
            {isOfflineMethod
              ? "Tu pedido quedó registrado correctamente y está pendiente de confirmación."
              : "Tu pedido ha sido procesado correctamente."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {orderNumber && (
            <div className="rounded-lg border bg-muted/40 p-3 text-sm">
              Número de pedido: <strong className="text-primary">{orderNumber}</strong>
            </div>
          )}

          {orderId && (
            <Button asChild variant="secondary" className="w-full">
              <a href={`/api/orders/${encodeURIComponent(orderId)}/invoice`} target="_blank" rel="noopener noreferrer">
                <FileDown className="mr-2 h-4 w-4" />
                Descargar Comprobante (Boleta / Factura / Nota)
              </a>
            </Button>
          )}

          <div className="rounded-lg bg-muted p-4">
            <div className="flex items-center justify-center gap-2 text-sm">
              <Package className="h-4 w-4" />
              <span>Puedes hacer seguimiento y descargar tu comprobante en Mis Pedidos</span>
            </div>
          </div>

          <div className="space-y-3">
            <Button asChild className="w-full">
              <Link href="/profile/orders">
                Ver mis pedidos
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" asChild className="w-full">
              <Link href="/products">Seguir comprando</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  )
}
