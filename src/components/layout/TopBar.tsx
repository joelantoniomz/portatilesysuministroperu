import Link from "next/link"
import { Truck, MapPin, HelpCircle, Package } from "lucide-react"

export function TopBar() {
  return (
    <div className="border-b bg-background text-muted-foreground">
      <div className="container mx-auto px-4">
        <div className="flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Truck className="h-3.5 w-3.5 text-primary" />
            <span>
              Envío gratis en pedidos mayores a{" "}
              <strong className="text-foreground">S/ 200</strong>
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-5">
            <Link
              href="/profile/orders"
              className="flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <Package className="h-3.5 w-3.5" />
              <span>Rastrear Pedido</span>
            </Link>
            <Link
              href="/help"
              className="flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Soporte</span>
            </Link>
            <Link
              href="/contact"
              className="flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Tienda</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
