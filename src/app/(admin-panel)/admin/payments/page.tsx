"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Search, Eye, MoreHorizontal, Loader2, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface AdminOrder {
  id: string
  orderNumber: string
  customer: {
    name: string
    email: string
  }
  status: string
  subtotal: number
  shipping: number
  total: number
  paymentMethod: string
  deliveryType?: string
  shippingCarrier?: string | null
  trackingNumber?: string | null
  paymentOperationCode?: string | null
  paymentDate?: string | null
  paymentReceiptUrl?: string | null
  notes?: string | null
  shippingAddress: {
    name: string
    address: string
    city: string
    state: string
    zipCode: string
  }
  items: {
    name: string
    quantity: number
    price: number
    total: number
    image: string
  }[]
  itemCount: number
  createdAt: string
}

const statusConfig: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline"; className: string }
> = {
  pending: { label: "Pendiente", variant: "secondary", className: "" },
  confirmed: { label: "Confirmado", variant: "default", className: "bg-green-600" },
  processing: { label: "En proceso", variant: "outline", className: "" },
  shipped: { label: "Enviado", variant: "outline", className: "" },
  delivered: { label: "Entregado", variant: "default", className: "bg-green-700" },
  cancelled: { label: "Cancelado", variant: "destructive", className: "" },
}

const methodLabels: Record<string, string> = {
  MERCADO_PAGO: "Mercado Pago",
  STRIPE: "Stripe (Tarjeta)",
  CARD: "Tarjeta",
  TRANSFER: "Transferencia",
  WALLET: "Yape / Plin",
  PAGO_EFECTIVO: "PagoEfectivo",
  STORE_PICKUP: "Pago en Tienda",
  CASH_ON_DELIVERY: "Contra entrega",
  card: "Tarjeta",
  transfer: "Transferencia",
  wallet: "Billetera",
}

export default function AdminPaymentsPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null)
  const [newStatus, setNewStatus] = useState("")
  const [trackingInput, setTrackingInput] = useState("")
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/admin/orders?limit=100")
      if (res.ok) {
        const data = await res.json()
        setOrders(data.orders || [])
      }
    } catch (error) {
      console.error("Error loading orders:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const openDetails = (order: AdminOrder) => {
    setSelectedOrder(order)
    setNewStatus(order.status.toUpperCase())
    setTrackingInput(order.trackingNumber || "")
  }

  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus) return
    setUpdatingStatus(true)
    try {
      const res = await fetch(`/api/orders/${selectedOrder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          trackingNumber: trackingInput,
        }),
      })
      if (!res.ok) throw new Error("Error updating status")
      const updated = await res.json()
      setOrders((prev) =>
        prev.map((o) =>
          o.id === selectedOrder.id
            ? { ...o, status: updated.status, trackingNumber: trackingInput || null }
            : o
        )
      )
      setSelectedOrder((prev) =>
        prev ? { ...prev, status: updated.status, trackingNumber: trackingInput || null } : null
      )
    } catch (error) {
      console.error("Error updating order status:", error)
      alert("No se pudo actualizar el estado del pedido")
    } finally {
      setUpdatingStatus(false)
    }
  }

  const filteredOrders = orders.filter((order) => {
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      order.customer.name.toLowerCase().includes(q) ||
      order.customer.email.toLowerCase().includes(q) ||
      order.orderNumber.toLowerCase().includes(q)
    const matchesStatus = statusFilter === "all" || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const confirmedRevenue = orders
    .filter((o) => ["confirmed", "processing", "shipped", "delivered"].includes(o.status))
    .reduce((sum, o) => sum + o.total, 0)

  const pendingAmount = orders
    .filter((o) => o.status === "pending")
    .reduce((sum, o) => sum + o.total, 0)

  const cancelledAmount = orders
    .filter((o) => o.status === "cancelled")
    .reduce((sum, o) => sum + o.total, 0)

  const renderTable = (rows: AdminOrder[]) => (
    <Card>
      <CardContent className="p-0">
        {rows.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No hay registros en esta vista.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pedido</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Método</TableHead>
                <TableHead>Monto</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className="w-[70px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((order) => {
                const st = statusConfig[order.status] || statusConfig.pending
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-sm font-medium">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{order.customer.name}</p>
                        <p className="text-xs text-muted-foreground">{order.customer.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>{methodLabels[order.paymentMethod] || order.paymentMethod}</TableCell>
                    <TableCell className="font-medium">S/ {order.total.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={st.variant} className={st.className}>
                        {st.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(order.createdAt).toLocaleDateString("es-PE")}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openDetails(order)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Ver detalles
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pagos y Pedidos</h1>
        <p className="text-muted-foreground">
          Administra los pagos, pedidos pendientes y confirma transferencias o entregas
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Confirmado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              S/ {confirmedRevenue.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pendiente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-yellow-600">
              S/ {pendingAmount.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Cancelado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-destructive">
              S/ {cancelledAmount.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Pedidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{orders.length}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">Todos ({orders.length})</TabsTrigger>
          <TabsTrigger value="pending">
            Pendientes ({orders.filter((o) => o.status === "pending").length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Confirmados (
            {orders.filter((o) =>
              ["confirmed", "processing", "shipped", "delivered"].includes(o.status)
            ).length}
            )
          </TabsTrigger>
          <TabsTrigger value="cancelled">
            Cancelados ({orders.filter((o) => o.status === "cancelled").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por número de pedido, cliente o email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="pending">Pendiente</SelectItem>
                <SelectItem value="confirmed">Confirmado</SelectItem>
                <SelectItem value="processing">En proceso</SelectItem>
                <SelectItem value="shipped">Enviado</SelectItem>
                <SelectItem value="delivered">Entregado</SelectItem>
                <SelectItem value="cancelled">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {renderTable(filteredOrders)}
        </TabsContent>

        <TabsContent value="pending">
          {renderTable(orders.filter((o) => o.status === "pending"))}
        </TabsContent>

        <TabsContent value="completed">
          {renderTable(
            orders.filter((o) =>
              ["confirmed", "processing", "shipped", "delivered"].includes(o.status)
            )
          )}
        </TabsContent>

        <TabsContent value="cancelled">
          {renderTable(orders.filter((o) => o.status === "cancelled"))}
        </TabsContent>
      </Tabs>

      {/* Dialog Detalles del Pedido */}
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle>Pedido {selectedOrder.orderNumber}</DialogTitle>
                <DialogDescription>
                  Cliente: {selectedOrder.customer.name} ({selectedOrder.customer.email})
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2 text-sm">
                <div className="rounded-lg bg-muted/50 p-3 space-y-1">
                  <p className="font-medium">Dirección de Envío</p>
                  <p className="text-muted-foreground">
                    {selectedOrder.shippingAddress.name}
                    <br />
                    {selectedOrder.shippingAddress.address},{" "}
                    {selectedOrder.shippingAddress.city},{" "}
                    {selectedOrder.shippingAddress.state}{" "}
                    {selectedOrder.shippingAddress.zipCode}
                  </p>
                </div>

                <div className="flex justify-between rounded-lg bg-muted/50 p-3">
                  <span className="font-medium">Método de pago</span>
                  <span>
                    {methodLabels[selectedOrder.paymentMethod] ||
                      selectedOrder.paymentMethod}
                  </span>
                </div>

                <div className="flex justify-between rounded-lg bg-muted/50 p-3">
                  <span className="font-medium">Modalidad / Courier</span>
                  <span>
                    {selectedOrder.deliveryType === "STORE_PICKUP"
                      ? "Recojo en tienda"
                      : selectedOrder.shippingCarrier === "OLVA"
                      ? "Olva Courier"
                      : selectedOrder.shippingCarrier === "SHALOM"
                      ? "Shalom"
                      : "Envío Estándar"}
                  </span>
                </div>

                {(selectedOrder.paymentOperationCode ||
                  selectedOrder.paymentDate ||
                  selectedOrder.paymentReceiptUrl) && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
                    <p className="font-medium text-primary">
                      Verificación de Pago / Comprobante
                    </p>
                    {selectedOrder.paymentOperationCode && (
                      <p className="text-xs">
                        <strong>N° Operación:</strong>{" "}
                        {selectedOrder.paymentOperationCode}
                      </p>
                    )}
                    {selectedOrder.paymentDate && (
                      <p className="text-xs">
                        <strong>Fecha y hora del pago:</strong>{" "}
                        {selectedOrder.paymentDate.replace("T", " ")}
                      </p>
                    )}
                    {selectedOrder.paymentReceiptUrl && (
                      <div className="space-y-1.5 pt-1">
                        <p className="text-xs font-medium">Comprobante adjunto:</p>
                        <a
                          href={selectedOrder.paymentReceiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block relative h-48 w-full overflow-hidden rounded-md border bg-white"
                        >
                          <Image
                            src={selectedOrder.paymentReceiptUrl}
                            alt="Comprobante de pago"
                            fill
                            className="object-contain"
                            unoptimized
                          />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <p className="font-medium">Productos</p>
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-muted">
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
                        <p className="truncate font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          S/ {item.price.toFixed(2)} x {item.quantity}
                        </p>
                      </div>
                      <span className="font-medium">S/ {item.total.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>S/ {selectedOrder.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Envío</span>
                    <span>
                      {selectedOrder.shipping === 0
                        ? "Gratis"
                        : `S/ ${selectedOrder.shipping.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-1">
                    <span>Total</span>
                    <span className="text-primary">S/ {selectedOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <p className="font-medium">N° de Guía / Seguimiento (Olva / Shalom)</p>
                    <Input
                      placeholder="Ej: OLVA-00123456 o SHALOM-987654"
                      value={trackingInput}
                      onChange={(e) => setTrackingInput(e.target.value)}
                    />
                  </div>
                  <p className="font-medium">Actualizar estado del pedido / pago</p>
                  <div className="flex gap-2">
                    <Select value={newStatus} onValueChange={setNewStatus}>
                      <SelectTrigger className="flex-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pendiente</SelectItem>
                        <SelectItem value="CONFIRMED">Confirmado (Pago verificado)</SelectItem>
                        <SelectItem value="PROCESSING">En proceso</SelectItem>
                        <SelectItem value="SHIPPED">Enviado</SelectItem>
                        <SelectItem value="DELIVERED">Entregado</SelectItem>
                        <SelectItem value="CANCELLED">Cancelado</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button onClick={handleUpdateStatus} disabled={updatingStatus}>
                      {updatingStatus ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                      )}
                      Guardar
                    </Button>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedOrder(null)}>
                  Cerrar
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
