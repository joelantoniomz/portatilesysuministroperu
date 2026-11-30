"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import {
  ChevronLeft,
  Check,
  Loader2,
  MapPin,
  Plus,
  CreditCard,
  Building2,
  Smartphone,
  Banknote,
  LogIn,
  ShoppingBag,
  ShieldCheck,
  Store,
  Truck,
  Wallet,
  Upload,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card, CardContent } from "@/components/ui/card"
import { useCartStore } from "@/stores/cart-store"

interface SavedAddress {
  id: string
  label: string
  name: string
  phone: string
  address: string
  city: string
  state: string
  zipCode: string
  isDefault: boolean
}

interface CustomPaymentMethod {
  id: string
  name: string
  type: "gateway" | "wallet" | "bank" | "cash"
  description: string
  instructions: string
  requiresReceipt: boolean
  enabled: boolean
}

interface PaymentConfig {
  stripe: { enabled: boolean }
  mercadoPago: { enabled: boolean; publicKey: string | null }
  bankTransfer: {
    enabled: boolean
    info: {
      bankName: string
      accountHolder: string
      accountNumber: string
      cci: string
      instructions: string
    }
  }
  digitalWallet: {
    enabled: boolean
    info: {
      yapeNumber: string
      plinNumber: string
      holderName: string
      qrImageUrl: string
      instructions: string
    }
  }
  cashOnDelivery: {
    enabled: boolean
    instructions: string
  }
  storePickup: {
    enabled: boolean
    instructions: string
  }
  pagoEfectivo: {
    enabled: boolean
    instructions: string
  }
  customMethods: CustomPaymentMethod[]
}

interface ShippingOptionsConfig {
  standard: { enabled: boolean; rate: number; freeThreshold: number }
  olva: { enabled: boolean; rate: number }
  shalom: { enabled: boolean; rate: number }
}

const steps = [
  { id: 1, name: "Entrega" },
  { id: 2, name: "Pago" },
  { id: 3, name: "Confirmar" },
]

export default function CheckoutPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const items = useCartStore((state) => state.items)
  const clearCart = useCartStore((state) => state.clearCart)

  const [mounted, setMounted] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [loadingData, setLoadingData] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Delivery & Shipping
  const [deliveryType, setDeliveryType] = useState<"SHIPPING" | "STORE_PICKUP">("SHIPPING")
  const [shippingCarrier, setShippingCarrier] = useState<"STANDARD" | "OLVA" | "SHALOM">("STANDARD")
  const [shippingOptions, setShippingOptions] = useState<ShippingOptionsConfig | null>(null)
  const [addresses, setAddresses] = useState<SavedAddress[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<string>("")
  const [showNewAddressForm, setShowNewAddressForm] = useState(false)
  const [newAddress, setNewAddress] = useState({
    label: "Casa",
    name: "",
    phone: "",
    address: "",
    city: "Lima",
    state: "Lima",
    zipCode: "15001",
  })

  // Payment
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig | null>(null)
  const [selectedMethod, setSelectedMethod] = useState<string>("")
  const [notes, setNotes] = useState("")

  // Receipt / Operation details (for Yape/Plin/Transfer/Custom)
  const [operationCode, setOperationCode] = useState("")
  const [paymentDateTime, setPaymentDateTime] = useState("")
  const [receiptUrl, setReceiptUrl] = useState("")
  const [uploadingReceipt, setUploadingReceipt] = useState(false)

  // Invoice / Comprobante
  const [documentType, setDocumentType] = useState<"BOLETA" | "FACTURA" | "NOTA_VENTA">("BOLETA")
  const [customerDocument, setCustomerDocument] = useState("")
  const [customerBusinessName, setCustomerBusinessName] = useState("")

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (status === "loading") return

    const fetchInitialData = async () => {
      try {
        const configRes = await fetch("/api/store/config")
        if (configRes.ok) {
          const configData = await configRes.json()
          const pm: PaymentConfig = configData.paymentMethods
          setPaymentConfig(pm)

          if (configData.shippingOptions) {
            const so: ShippingOptionsConfig = configData.shippingOptions
            setShippingOptions(so)
            if (so.standard.enabled) setShippingCarrier("STANDARD")
            else if (so.olva.enabled) setShippingCarrier("OLVA")
            else if (so.shalom.enabled) setShippingCarrier("SHALOM")
          }

          if (pm.mercadoPago.enabled) setSelectedMethod("MERCADO_PAGO")
          else if (pm.stripe.enabled) setSelectedMethod("STRIPE")
          else if (pm.bankTransfer.enabled) setSelectedMethod("TRANSFER")
          else if (pm.digitalWallet.enabled) setSelectedMethod("WALLET")
          else if (pm.pagoEfectivo?.enabled) setSelectedMethod("PAGO_EFECTIVO")
          else if (pm.cashOnDelivery.enabled) setSelectedMethod("CASH_ON_DELIVERY")
          else if (pm.customMethods?.length) setSelectedMethod(`CUSTOM_${pm.customMethods[0].id}`)
        }

        if (session?.user) {
          const addrRes = await fetch("/api/addresses")
          if (addrRes.ok) {
            const addrData: SavedAddress[] = await addrRes.json()
            setAddresses(addrData)
            if (addrData.length > 0) {
              const def = addrData.find((a) => a.isDefault) || addrData[0]
              setSelectedAddressId(def.id)
              setShowNewAddressForm(false)
            } else {
              setShowNewAddressForm(true)
              setNewAddress((prev) => ({
                ...prev,
                name: session.user?.name || "",
              }))
            }
          }
        }
      } catch (err) {
        console.error("Error loading checkout data:", err)
      } finally {
        setLoadingData(false)
      }
    }

    fetchInitialData()
  }, [session, status])

  const subtotal = items.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  )
  const shipping = (() => {
    if (deliveryType === "STORE_PICKUP") return 0
    if (shippingCarrier === "OLVA" && shippingOptions?.olva.enabled) {
      return shippingOptions.olva.rate
    }
    if (shippingCarrier === "SHALOM" && shippingOptions?.shalom.enabled) {
      return shippingOptions.shalom.rate
    }
    const threshold = shippingOptions?.standard.freeThreshold ?? 200
    const rate = shippingOptions?.standard.rate ?? 15
    return subtotal >= threshold ? 0 : rate
  })()
  const total = subtotal + shipping

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId)

  const selectedCustomMethod =
    selectedMethod.startsWith("CUSTOM_") && paymentConfig?.customMethods
      ? paymentConfig.customMethods.find(
          (m) => `CUSTOM_${m.id}` === selectedMethod
        )
      : null

  const methodRequiresReceipt =
    selectedMethod === "TRANSFER" ||
    selectedMethod === "WALLET" ||
    Boolean(selectedCustomMethod?.requiresReceipt)

  const handleUploadReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingReceipt(true)
    setErrorMsg(null)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/orders/receipt", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(data.error || "No se pudo subir el comprobante.")
        return
      }
      setReceiptUrl(data.url)
    } catch {
      setErrorMsg("Error de conexión al subir el comprobante.")
    } finally {
      setUploadingReceipt(false)
    }
  }

  const handleStep1Next = async () => {
    setErrorMsg(null)
    if (showNewAddressForm) {
      if (
        !newAddress.name.trim() ||
        !newAddress.phone.trim() ||
        !newAddress.address.trim() ||
        !newAddress.city.trim() ||
        !newAddress.state.trim() ||
        !newAddress.zipCode.trim()
      ) {
        setErrorMsg("Por favor completa todos los campos de contacto y dirección.")
        return
      }

      setSubmitting(true)
      try {
        const res = await fetch("/api/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...newAddress,
            isDefault: addresses.length === 0,
          }),
        })
        const created = await res.json()
        if (!res.ok) {
          setErrorMsg(created.error || "No se pudo guardar la dirección.")
          return
        }
        setAddresses((prev) => [created, ...prev])
        setSelectedAddressId(created.id)
        setShowNewAddressForm(false)
        setCurrentStep(2)
      } catch {
        setErrorMsg("Error al guardar la dirección.")
      } finally {
        setSubmitting(false)
      }
    } else {
      if (!selectedAddressId) {
        setErrorMsg("Selecciona una dirección / datos de contacto.")
        return
      }
      setCurrentStep(2)
    }
  }

  const handleStep2Next = () => {
    setErrorMsg(null)
    if (!selectedMethod) {
      setErrorMsg("Selecciona un método de pago.")
      return
    }
    if (methodRequiresReceipt) {
      if (!operationCode.trim() || !paymentDateTime.trim()) {
        setErrorMsg(
          "Por favor ingresa el número de operación y la fecha/hora de tu pago o yapeo."
        )
        return
      }
    }
    setCurrentStep(3)
  }

  const handleConfirmOrder = async () => {
    setErrorMsg(null)
    if (!selectedAddressId || !selectedMethod) return

    setSubmitting(true)
    try {
      if (selectedMethod === "STRIPE") {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({
              id: i.product.id,
              quantity: i.quantity,
            })),
            shippingAddressId: selectedAddressId,
            deliveryType,
            shippingCarrier: deliveryType === "STORE_PICKUP" ? "STORE_PICKUP" : shippingCarrier,
          }),
        })
        const data = await res.json()
        if (!res.ok || !data.url) {
          setErrorMsg(data.error || "Error al iniciar el pago con Stripe.")
          return
        }
        window.location.href = data.url
        return
      }

      if (selectedMethod === "MERCADO_PAGO") {
        const res = await fetch("/api/checkout/mercadopago", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({
              productId: i.product.id,
              quantity: i.quantity,
            })),
            addressId: selectedAddressId,
            notes: notes.trim() || undefined,
          }),
        })
        const data = await res.json()
        if (!res.ok || !data.url) {
          setErrorMsg(data.error || "Error al iniciar el pago con Mercado Pago.")
          return
        }
        clearCart()
        window.location.href = data.url
        return
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddressId,
          paymentMethod: selectedMethod,
          documentType,
          customerDocument: customerDocument.trim() || undefined,
          customerBusinessName: customerBusinessName.trim() || undefined,
          deliveryType,
          shippingCarrier: deliveryType === "STORE_PICKUP" ? "STORE_PICKUP" : shippingCarrier,
          paymentOperationCode: operationCode.trim() || undefined,
          paymentDate: paymentDateTime.trim() || undefined,
          paymentReceiptUrl: receiptUrl || undefined,
          notes: notes.trim() || undefined,
          items: items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
          })),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(data.error || "No se pudo registrar el pedido.")
        return
      }

      clearCart()
      router.push(
        `/checkout/success?orderId=${encodeURIComponent(data.id)}&orderNumber=${encodeURIComponent(
          data.orderNumber
        )}&method=${encodeURIComponent(selectedMethod)}`
      )
    } catch {
      setErrorMsg("Error inesperado al procesar tu pedido. Intenta nuevamente.")
    } finally {
      setSubmitting(false)
    }
  }

  if (!mounted || status === "loading" || loadingData) {
    return (
      <div className="container mx-auto flex items-center justify-center px-4 py-16">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="container mx-auto max-w-md px-4 py-16 text-center">
        <Card>
          <CardContent className="space-y-4 pt-6">
            <LogIn className="mx-auto h-10 w-10 text-primary" />
            <h1 className="text-xl font-bold">Inicia sesión para continuar</h1>
            <p className="text-sm text-muted-foreground">
              Para proteger tus datos de envío y registrar tu pedido de forma segura, inicia sesión en tu cuenta.
            </p>
            <Button asChild className="w-full">
              <Link href="/login?callbackUrl=/checkout">Iniciar Sesión</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto max-w-md px-4 py-16 text-center">
        <Card>
          <CardContent className="space-y-4 pt-6">
            <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground" />
            <h1 className="text-xl font-bold">Tu carrito está vacío</h1>
            <p className="text-sm text-muted-foreground">
              Agrega productos antes de continuar con el checkout.
            </p>
            <Button asChild className="w-full">
              <Link href="/products">Explorar Productos</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const methodLabelMap: Record<string, string> = {
    MERCADO_PAGO: "Mercado Pago",
    STRIPE: "Tarjeta de Crédito / Débito (Stripe)",
    TRANSFER: "Transferencia Bancaria",
    WALLET: "Billetera Digital (Yape / Plin)",
    PAGO_EFECTIVO: "PagoEfectivo",
    CASH_ON_DELIVERY: "Pago en Efectivo / Contra Entrega",
    STORE_PICKUP: "Pago al Recoger en Tienda",
  }

  const displayMethodName = selectedCustomMethod
    ? selectedCustomMethod.name
    : methodLabelMap[selectedMethod] || selectedMethod

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-8">
        <Button variant="ghost" asChild className="-ml-2 mb-4">
          <Link href="/cart">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Volver al Carrito
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Checkout</h1>
      </div>

      {/* Steps indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-center">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-medium transition-colors ${
                    currentStep > step.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : currentStep === step.id
                      ? "border-primary text-primary"
                      : "border-muted-foreground/30 text-muted-foreground"
                  }`}
                >
                  {currentStep > step.id ? <Check className="h-4 w-4" /> : step.id}
                </div>
                <span
                  className={`ml-2 hidden text-sm font-medium sm:block ${
                    currentStep >= step.id ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {step.name}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`mx-4 h-0.5 w-12 sm:w-24 ${
                    currentStep > step.id ? "bg-primary" : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Step Area */}
        <div className="lg:col-span-2">
          <div className="rounded-lg border bg-card p-6 space-y-6">
            {errorMsg && (
              <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                {errorMsg}
              </div>
            )}

            {/* Step 1: Delivery & Shipping */}
            {currentStep === 1 && (
              <div className="space-y-6">
                {paymentConfig?.storePickup?.enabled && (
                  <div className="space-y-3">
                    <h2 className="text-lg font-semibold">Modalidad de Entrega</h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setDeliveryType("SHIPPING")}
                        className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                          deliveryType === "SHIPPING"
                            ? "border-primary bg-primary/5"
                            : "hover:bg-muted/50"
                        }`}
                      >
                        <Truck className="mt-0.5 h-5 w-5 text-primary shrink-0" />
                        <div>
                          <p className="font-medium text-sm">Envío a Domicilio</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {subtotal >= 200
                              ? "Envío gratis por compra mayor a S/ 200"
                              : "Costo de envío S/ 15.00"}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeliveryType("STORE_PICKUP")}
                        className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                          deliveryType === "STORE_PICKUP"
                            ? "border-primary bg-primary/5"
                            : "hover:bg-muted/50"
                        }`}
                      >
                        <Store className="mt-0.5 h-5 w-5 text-blue-600 shrink-0" />
                        <div>
                          <p className="font-medium text-sm">Recojo en Tienda (Gratis)</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Misma ciudad • Recoge directo en tienda
                          </p>
                        </div>
                      </button>
                    </div>
                    {deliveryType === "STORE_PICKUP" && (
                      <div className="rounded-md bg-blue-500/10 p-3 text-xs text-blue-700 dark:text-blue-300">
                        {paymentConfig.storePickup.instructions}
                      </div>
                    )}

                    {deliveryType === "SHIPPING" && shippingOptions && (
                      <div className="space-y-2 pt-2">
                        <Label className="text-sm font-medium">Seleccionar Courier / Agencia de Envío</Label>
                        <div className="grid gap-3 sm:grid-cols-3">
                          {shippingOptions.standard.enabled && (
                            <button
                              type="button"
                              onClick={() => setShippingCarrier("STANDARD")}
                              className={`rounded-lg border p-3 text-left text-xs transition-colors ${
                                shippingCarrier === "STANDARD"
                                  ? "border-primary bg-primary/5"
                                  : "hover:bg-muted/50"
                              }`}
                            >
                              <p className="font-semibold text-sm">Envío Estándar</p>
                              <p className="text-muted-foreground mt-0.5">
                                {subtotal >= shippingOptions.standard.freeThreshold
                                  ? "Gratis"
                                  : `S/ ${shippingOptions.standard.rate.toFixed(2)}`}
                              </p>
                            </button>
                          )}
                          {shippingOptions.olva.enabled && (
                            <button
                              type="button"
                              onClick={() => setShippingCarrier("OLVA")}
                              className={`rounded-lg border p-3 text-left text-xs transition-colors ${
                                shippingCarrier === "OLVA"
                                  ? "border-primary bg-primary/5"
                                  : "hover:bg-muted/50"
                              }`}
                            >
                              <p className="font-semibold text-sm">Olva Courier</p>
                              <p className="text-muted-foreground mt-0.5">
                                S/ {shippingOptions.olva.rate.toFixed(2)} • Nacional
                              </p>
                            </button>
                          )}
                          {shippingOptions.shalom.enabled && (
                            <button
                              type="button"
                              onClick={() => setShippingCarrier("SHALOM")}
                              className={`rounded-lg border p-3 text-left text-xs transition-colors ${
                                shippingCarrier === "SHALOM"
                                  ? "border-primary bg-primary/5"
                                  : "hover:bg-muted/50"
                              }`}
                            >
                              <p className="font-semibold text-sm">Shalom</p>
                              <p className="text-muted-foreground mt-0.5">
                                S/ {shippingOptions.shalom.rate.toFixed(2)} • Agencia / Domicilio
                              </p>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">
                      {deliveryType === "STORE_PICKUP"
                        ? "Datos de Contacto para el Recojo"
                        : "Datos de Envío"}
                    </h2>
                    {addresses.length > 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowNewAddressForm(!showNewAddressForm)}
                      >
                        {showNewAddressForm ? (
                          "Elegir dirección guardada"
                        ) : (
                          <>
                            <Plus className="mr-1.5 h-4 w-4" />
                            Nueva dirección
                          </>
                        )}
                      </Button>
                    )}
                  </div>

                  {!showNewAddressForm && addresses.length > 0 ? (
                    <RadioGroup
                      value={selectedAddressId}
                      onValueChange={setSelectedAddressId}
                      className="space-y-3"
                    >
                      {addresses.map((addr) => (
                        <label
                          key={addr.id}
                          className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                            selectedAddressId === addr.id
                              ? "border-primary bg-primary/5"
                              : "hover:bg-muted/50"
                          }`}
                        >
                          <RadioGroupItem value={addr.id} className="mt-1" />
                          <div className="flex-1 text-sm">
                            <div className="flex items-center gap-2 font-medium">
                              <MapPin className="h-4 w-4 text-primary" />
                              <span>{addr.label}</span>
                              <span className="text-muted-foreground">• {addr.name}</span>
                            </div>
                            <p className="mt-1 text-muted-foreground">
                              {addr.address}, {addr.city}, {addr.state} ({addr.zipCode})
                            </p>
                            <p className="text-xs text-muted-foreground">Tel: {addr.phone}</p>
                          </div>
                        </label>
                      ))}
                    </RadioGroup>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Etiqueta (ej. Casa, Oficina)</Label>
                        <Input
                          value={newAddress.label}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, label: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Nombre completo</Label>
                        <Input
                          value={newAddress.name}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, name: e.target.value })
                          }
                          placeholder="Juan Pérez"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Teléfono / Celular</Label>
                        <Input
                          value={newAddress.phone}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, phone: e.target.value })
                          }
                          placeholder="+51 999 888 777"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Código Postal</Label>
                        <Input
                          value={newAddress.zipCode}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, zipCode: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label>Dirección exacta</Label>
                        <Input
                          value={newAddress.address}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, address: e.target.value })
                          }
                          placeholder="Av. Javier Prado 1234, Dpto 402"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Ciudad / Distrito</Label>
                        <Input
                          value={newAddress.city}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, city: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Departamento / Provincia</Label>
                        <Input
                          value={newAddress.state}
                          onChange={(e) =>
                            setNewAddress({ ...newAddress, state: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleStep1Next} disabled={submitting}>
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Continuar al Pago
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Payment Method */}
            {currentStep === 2 && paymentConfig && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold">Método de Pago</h2>

                <RadioGroup
                  value={selectedMethod}
                  onValueChange={(v) => setSelectedMethod(v)}
                  className="space-y-3"
                >
                  {deliveryType === "STORE_PICKUP" && paymentConfig.storePickup?.enabled && (
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                        selectedMethod === "STORE_PICKUP"
                          ? "border-primary bg-primary/5"
                          : ""
                      }`}
                    >
                      <RadioGroupItem value="STORE_PICKUP" className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 font-medium">
                          <Store className="h-4 w-4 text-blue-600" />
                          Pagar al Recoger en Tienda (Efectivo / POS)
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {paymentConfig.storePickup.instructions}
                        </p>
                      </div>
                    </label>
                  )}

                  {paymentConfig.mercadoPago.enabled && (
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                        selectedMethod === "MERCADO_PAGO" ? "border-primary bg-primary/5" : ""
                      }`}
                    >
                      <RadioGroupItem value="MERCADO_PAGO" className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 font-medium">
                          <CreditCard className="h-4 w-4 text-sky-500" />
                          Mercado Pago
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Paga de forma segura en Mercado Pago con tarjetas, cuotas o Yape.
                        </p>
                      </div>
                    </label>
                  )}

                  {paymentConfig.stripe.enabled && (
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                        selectedMethod === "STRIPE" ? "border-primary bg-primary/5" : ""
                      }`}
                    >
                      <RadioGroupItem value="STRIPE" className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 font-medium">
                          <CreditCard className="h-4 w-4 text-indigo-500" />
                          Tarjeta de Crédito / Débito (Stripe)
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Visa, Mastercard, American Express. Procesado de forma segura por Stripe.
                        </p>
                      </div>
                    </label>
                  )}

                  {paymentConfig.bankTransfer.enabled && (
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                        selectedMethod === "TRANSFER" ? "border-primary bg-primary/5" : ""
                      }`}
                    >
                      <RadioGroupItem value="TRANSFER" className="mt-1" />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 font-medium">
                          <Building2 className="h-4 w-4 text-emerald-500" />
                          Transferencia Bancaria
                        </div>
                        {selectedMethod === "TRANSFER" && (
                          <div className="rounded-md bg-muted p-3 text-xs space-y-1">
                            <p><strong>Banco:</strong> {paymentConfig.bankTransfer.info.bankName}</p>
                            <p><strong>Titular:</strong> {paymentConfig.bankTransfer.info.accountHolder}</p>
                            <p><strong>N° Cuenta:</strong> {paymentConfig.bankTransfer.info.accountNumber}</p>
                            <p><strong>CCI:</strong> {paymentConfig.bankTransfer.info.cci}</p>
                            <p className="text-muted-foreground pt-1">
                              {paymentConfig.bankTransfer.info.instructions}
                            </p>
                          </div>
                        )}
                      </div>
                    </label>
                  )}

                  {paymentConfig.digitalWallet.enabled && (
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                        selectedMethod === "WALLET" ? "border-primary bg-primary/5" : ""
                      }`}
                    >
                      <RadioGroupItem value="WALLET" className="mt-1" />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 font-medium">
                          <Smartphone className="h-4 w-4 text-purple-500" />
                          Billetera Digital (Yape / Plin)
                        </div>
                        {selectedMethod === "WALLET" && (
                          <div className="rounded-md bg-muted p-3 text-xs space-y-1">
                            <p><strong>Titular:</strong> {paymentConfig.digitalWallet.info.holderName}</p>
                            {paymentConfig.digitalWallet.info.yapeNumber && (
                              <p><strong>Yape:</strong> {paymentConfig.digitalWallet.info.yapeNumber}</p>
                            )}
                            {paymentConfig.digitalWallet.info.plinNumber && (
                              <p><strong>Plin:</strong> {paymentConfig.digitalWallet.info.plinNumber}</p>
                            )}
                            <p className="text-muted-foreground pt-1">
                              {paymentConfig.digitalWallet.info.instructions}
                            </p>
                          </div>
                        )}
                      </div>
                    </label>
                  )}

                  {paymentConfig.pagoEfectivo?.enabled && (
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                        selectedMethod === "PAGO_EFECTIVO"
                          ? "border-primary bg-primary/5"
                          : ""
                      }`}
                    >
                      <RadioGroupItem value="PAGO_EFECTIVO" className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 font-medium">
                          <Wallet className="h-4 w-4 text-amber-600" />
                          PagoEfectivo
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {paymentConfig.pagoEfectivo.instructions}
                        </p>
                      </div>
                    </label>
                  )}

                  {deliveryType === "SHIPPING" && paymentConfig.cashOnDelivery.enabled && (
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                        selectedMethod === "CASH_ON_DELIVERY"
                          ? "border-primary bg-primary/5"
                          : ""
                      }`}
                    >
                      <RadioGroupItem value="CASH_ON_DELIVERY" className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 font-medium">
                          <Banknote className="h-4 w-4 text-green-600" />
                          Pago en Efectivo / Contra Entrega
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {paymentConfig.cashOnDelivery.instructions}
                        </p>
                      </div>
                    </label>
                  )}

                  {paymentConfig.customMethods?.map((cm) => {
                    const val = `CUSTOM_${cm.id}`
                    return (
                      <label
                        key={cm.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                          selectedMethod === val ? "border-primary bg-primary/5" : ""
                        }`}
                      >
                        <RadioGroupItem value={val} className="mt-1" />
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2 font-medium">
                            <Wallet className="h-4 w-4 text-primary" />
                            {cm.name}
                          </div>
                          {cm.description && (
                            <p className="text-xs text-muted-foreground">{cm.description}</p>
                          )}
                          {selectedMethod === val && cm.instructions && (
                            <div className="rounded-md bg-muted p-3 text-xs mt-2">
                              {cm.instructions}
                            </div>
                          )}
                        </div>
                      </label>
                    )
                  })}
                </RadioGroup>

                {/* Comprobante y N° de operación para Yape / Plin / Transferencia / Custom */}
                {methodRequiresReceipt && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-4">
                    <div>
                      <h3 className="font-semibold text-sm">
                        Verificación de Pago / Comprobante
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Ingresa los datos de tu operación para que verifiquemos tu pago rápidamente.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="opCode">Número de operación *</Label>
                        <Input
                          id="opCode"
                          placeholder="Ej: 12345678"
                          value={operationCode}
                          onChange={(e) => setOperationCode(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="opDate">Fecha y hora del pago / yapeo *</Label>
                        <Input
                          id="opDate"
                          type="datetime-local"
                          value={paymentDateTime}
                          onChange={(e) => setPaymentDateTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="receiptFile">
                        Subir captura / comprobante de pago (opcional pero recomendado)
                      </Label>
                      <div className="flex items-center gap-3">
                        <input
                          id="receiptFile"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleUploadReceipt}
                          disabled={uploadingReceipt}
                          className="block w-full text-xs file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary-foreground"
                        />
                        {uploadingReceipt && (
                          <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                        )}
                      </div>
                      {receiptUrl && (
                        <div className="flex items-center gap-2 text-xs text-green-600 pt-1">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Comprobante subido correctamente</span>
                          <Upload className="h-3 w-3 hidden" />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Tipo de Comprobante (Boleta / Factura / Nota de Venta) */}
                <div className="rounded-lg border p-4 space-y-3">
                  <Label className="text-sm font-semibold">Comprobante de Compra</Label>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {[
                      { id: "BOLETA", label: "Boleta de Venta" },
                      { id: "FACTURA", label: "Factura (RUC)" },
                      { id: "NOTA_VENTA", label: "Nota de Venta" },
                    ].map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() =>
                          setDocumentType(doc.id as "BOLETA" | "FACTURA" | "NOTA_VENTA")
                        }
                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                          documentType === doc.id
                            ? "border-primary bg-primary/10 text-primary"
                            : "hover:bg-muted/50"
                        }`}
                      >
                        {doc.label}
                      </button>
                    ))}
                  </div>

                  {documentType === "FACTURA" && (
                    <div className="grid gap-3 sm:grid-cols-2 pt-1">
                      <div className="space-y-1">
                        <Label className="text-xs">RUC *</Label>
                        <Input
                          placeholder="20123456789"
                          value={customerDocument}
                          onChange={(e) => setCustomerDocument(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Razón Social *</Label>
                        <Input
                          placeholder="Mi Empresa S.A.C."
                          value={customerBusinessName}
                          onChange={(e) => setCustomerBusinessName(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  {documentType === "BOLETA" && (
                    <div className="space-y-1 pt-1">
                      <Label className="text-xs">DNI (opcional)</Label>
                      <Input
                        placeholder="Ej: 12345678"
                        value={customerDocument}
                        onChange={(e) => setCustomerDocument(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="orderNotes">Notas adicionales (opcional)</Label>
                  <Textarea
                    id="orderNotes"
                    rows={2}
                    placeholder="Ej: Referencia de entrega, horario preferido..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setCurrentStep(1)}>
                    Atrás
                  </Button>
                  <Button onClick={handleStep2Next}>Revisar Pedido</Button>
                </div>
              </div>
            )}

            {/* Step 3: Confirm */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold">Confirmar Pedido</h2>
                <p className="text-sm text-muted-foreground">
                  Revisa los detalles de entrega y pago antes de confirmar.
                </p>

                <div className="rounded-lg bg-muted/50 p-4 text-sm">
                  <h3 className="font-medium">
                    {deliveryType === "STORE_PICKUP"
                      ? "Modalidad: Recojo en Tienda (Misma Ciudad)"
                      : `Dirección de Envío (${selectedAddress?.label || ""})`}
                  </h3>
                  {selectedAddress && (
                    <p className="mt-1 text-muted-foreground">
                      {selectedAddress.name} • {selectedAddress.phone}
                      <br />
                      {selectedAddress.address}, {selectedAddress.city}, {selectedAddress.state}{" "}
                      {selectedAddress.zipCode}
                    </p>
                  )}
                </div>

                <div className="rounded-lg bg-muted/50 p-4 text-sm space-y-1">
                  <h3 className="font-medium">Método de Pago</h3>
                  <p className="text-muted-foreground">{displayMethodName}</p>
                  {methodRequiresReceipt && operationCode && (
                    <p className="text-xs text-muted-foreground">
                      N° Operación: <strong>{operationCode}</strong> • Fecha:{" "}
                      {paymentDateTime.replace("T", " ")}
                      {receiptUrl ? " • Comprobante adjunto ✓" : ""}
                    </p>
                  )}
                </div>

                {notes.trim() && (
                  <div className="rounded-lg bg-muted/50 p-4 text-sm">
                    <h3 className="font-medium">Notas</h3>
                    <p className="mt-1 text-muted-foreground">{notes}</p>
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 text-green-600" />
                  <span>
                    Tus datos personales y de pago se procesan de forma segura y nunca se exponen a terceros.
                  </span>
                </div>

                <div className="flex justify-between pt-2">
                  <Button variant="outline" onClick={() => setCurrentStep(2)}>
                    Atrás
                  </Button>
                  <Button onClick={handleConfirmOrder} disabled={submitting} size="lg">
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {selectedMethod === "STRIPE" || selectedMethod === "MERCADO_PAGO"
                      ? "Continuar al Pago"
                      : "Confirmar Pedido"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Real Cart Summary Sidebar */}
        <div>
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <h2 className="text-lg font-semibold">Resumen del Pedido</h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.product.id} className="flex items-center gap-3 text-sm">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded border bg-muted">
                    {item.product.images?.[0] && (
                      <Image
                        src={item.product.images[0]}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium">{item.product.name}</p>
                    <p className="text-xs text-muted-foreground">Cant: {item.quantity}</p>
                  </div>
                  <span className="font-medium">
                    S/ {(item.product.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>S/ {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {deliveryType === "STORE_PICKUP" ? "Recojo en tienda" : "Envío"}
                </span>
                <span>{shipping === 0 ? "Gratis" : `S/ ${shipping.toFixed(2)}`}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span className="text-primary">S/ {total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
