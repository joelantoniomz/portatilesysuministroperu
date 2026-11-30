"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import {
  Save,
  Loader2,
  ShieldCheck,
  Plus,
  Trash2,
  Pencil,
  CheckCircle2,
  ImageIcon,
  CreditCard,
  Banknote,
  Building2,
  Smartphone,
  Sparkles,
  Store,
  Wallet,
  Truck,
} from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface BankTransferInfo {
  bankName: string
  accountHolder: string
  accountNumber: string
  cci: string
  instructions: string
}

interface DigitalWalletInfo {
  yapeNumber: string
  plinNumber: string
  holderName: string
  qrImageUrl: string
  instructions: string
}

interface HeroSlide {
  id: string
  badge: string
  title: string
  subtitle: string
  description: string
  cta: string
  href: string
  gradient: string
  image: string
  order: number
  isActive: boolean
}

interface BrandItem {
  id: string
  name: string
  slug: string
  logo?: string
}

interface SimpleProduct {
  id: string
  name: string
  slug: string
  images: string[]
  price: number
}

const GRADIENT_OPTIONS = [
  { label: "Violeta / Púrpura", value: "from-violet-900 via-purple-900 to-slate-900" },
  { label: "Azul / Cian", value: "from-blue-900 via-cyan-900 to-slate-900" },
  { label: "Esmeralda / Teal", value: "from-emerald-900 via-teal-900 to-slate-900" },
  { label: "Naranja / Ámbar", value: "from-orange-900 via-amber-900 to-slate-900" },
  { label: "Gris / Oscuro", value: "from-zinc-900 via-neutral-900 to-slate-950" },
]

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  // General
  const [storeName, setStoreName] = useState("BasicTechShop")
  const [storeEmail, setStoreEmail] = useState("info@basictechshop.com")
  const [storePhone, setStorePhone] = useState("+51 999 888 777")
  const [storeAddress, setStoreAddress] = useState("Av. Tecnologia 123, Lima")
  const [storeDescription, setStoreDescription] = useState("Tu tienda de tecnologia de confianza")
  const [timezone, setTimezone] = useState("america-lima")
  const [currency, setCurrency] = useState("pen")

  // Payments
  const [stripeEnabled, setStripeEnabled] = useState(true)
  const [stripePublicKey, setStripePublicKey] = useState("")
  const [stripeSecretKey, setStripeSecretKey] = useState("")
  const [hasStripeSecret, setHasStripeSecret] = useState(false)
  const [stripeSecretMasked, setStripeSecretMasked] = useState<string | null>(null)

  const [mercadoPagoEnabled, setMercadoPagoEnabled] = useState(false)
  const [mercadoPagoPublicKey, setMercadoPagoPublicKey] = useState("")
  const [mercadoPagoAccessToken, setMercadoPagoAccessToken] = useState("")
  const [hasMercadoPagoToken, setHasMercadoPagoToken] = useState(false)
  const [mercadoPagoTokenMasked, setMercadoPagoTokenMasked] = useState<string | null>(null)

  const [bankTransferEnabled, setBankTransferEnabled] = useState(true)
  const [bankTransferInfo, setBankTransferInfo] = useState<BankTransferInfo>({
    bankName: "",
    accountHolder: "",
    accountNumber: "",
    cci: "",
    instructions: "",
  })

  const [digitalWalletEnabled, setDigitalWalletEnabled] = useState(true)
  const [digitalWalletInfo, setDigitalWalletInfo] = useState<DigitalWalletInfo>({
    yapeNumber: "",
    plinNumber: "",
    holderName: "",
    qrImageUrl: "",
    instructions: "",
  })

  const [cashOnDeliveryEnabled, setCashOnDeliveryEnabled] = useState(true)
  const [cashOnDeliveryInfo, setCashOnDeliveryInfo] = useState("")

  const [storePickupEnabled, setStorePickupEnabled] = useState(true)
  const [storePickupInfo, setStorePickupInfo] = useState("")

  const [pagoEfectivoEnabled, setPagoEfectivoEnabled] = useState(false)
  const [pagoEfectivoInfo, setPagoEfectivoInfo] = useState("")

  interface CustomPaymentMethod {
    id: string
    name: string
    type: "gateway" | "wallet" | "bank" | "cash"
    description: string
    instructions: string
    requiresReceipt: boolean
    enabled: boolean
  }
  const [customPaymentMethods, setCustomPaymentMethods] = useState<CustomPaymentMethod[]>([])
  const [customPayDialogOpen, setCustomPayDialogOpen] = useState(false)
  const [newCustomPay, setNewCustomPay] = useState<{
    name: string
    type: "gateway" | "wallet" | "bank" | "cash"
    description: string
    instructions: string
    requiresReceipt: boolean
  }>({
    name: "",
    type: "wallet",
    description: "",
    instructions: "",
    requiresReceipt: true,
  })

  // Gemini AI
  const [geminiApiKey, setGeminiApiKey] = useState("")
  const [hasGeminiKey, setHasGeminiKey] = useState(false)
  const [geminiKeyMasked, setGeminiKeyMasked] = useState<string | null>(null)
  const [geminiModel, setGeminiModel] = useState("gemini-2.5-flash")

  // Shipping & Couriers
  const [standardShippingEnabled, setStandardShippingEnabled] = useState(true)
  const [standardShippingRate, setStandardShippingRate] = useState("15")
  const [freeShippingThreshold, setFreeShippingThreshold] = useState("200")

  const [olvaEnabled, setOlvaEnabled] = useState(false)
  const [olvaApiUrl, setOlvaApiUrl] = useState("")
  const [olvaClientCode, setOlvaClientCode] = useState("")
  const [olvaBaseRate, setOlvaBaseRate] = useState("18")
  const [olvaApiKey, setOlvaApiKey] = useState("")
  const [hasOlvaKey, setHasOlvaKey] = useState(false)
  const [olvaKeyMasked, setOlvaKeyMasked] = useState<string | null>(null)

  const [shalomEnabled, setShalomEnabled] = useState(false)
  const [shalomApiUrl, setShalomApiUrl] = useState("")
  const [shalomClientCode, setShalomClientCode] = useState("")
  const [shalomBaseRate, setShalomBaseRate] = useState("12")
  const [shalomApiKey, setShalomApiKey] = useState("")
  const [hasShalomKey, setHasShalomKey] = useState(false)
  const [shalomKeyMasked, setShalomKeyMasked] = useState<string | null>(null)

  // Billing & SMTP Email
  const [storeRuc, setStoreRuc] = useState("")
  const [smtpHost, setSmtpHost] = useState("")
  const [smtpPort, setSmtpPort] = useState("587")
  const [smtpUser, setSmtpUser] = useState("")
  const [smtpPass, setSmtpPass] = useState("")
  const [hasSmtpPass, setHasSmtpPass] = useState(false)
  const [smtpPassMasked, setSmtpPassMasked] = useState<string | null>(null)
  const [smtpFromEmail, setSmtpFromEmail] = useState("")

  // Carousel Slides
  const [slides, setSlides] = useState<HeroSlide[]>([])
  const [products, setProducts] = useState<SimpleProduct[]>([])
  const [slideDialogOpen, setSlideDialogOpen] = useState(false)
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null)
  const [slideForm, setSlideForm] = useState({
    badge: "Destacado",
    title: "",
    subtitle: "",
    description: "",
    cta: "Ver Producto",
    href: "/products",
    gradient: GRADIENT_OPTIONS[0].value,
    image: "",
    order: 0,
    isActive: true,
  })
  const [savingSlide, setSavingSlide] = useState(false)

  // Brands
  const [brands, setBrands] = useState<BrandItem[]>([])
  const [brandLogos, setBrandLogos] = useState<Record<string, string>>({})
  const [savingBrandId, setSavingBrandId] = useState<string | null>(null)
  const [newBrandName, setNewBrandName] = useState("")
  const [newBrandLogo, setNewBrandLogo] = useState("")
  const [creatingBrand, setCreatingBrand] = useState(false)

  // Home Promos & Flash Deals
  const [homePromos, setHomePromos] = useState({
    card1: {
      badge: "Oferta Limitada",
      title: "Laptops & Ultrabooks",
      description: "Máximo rendimiento para trabajo y estudio.",
      cta: "Ver Laptops",
      href: "/products?category=computadoras",
      image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600",
    },
    card2: {
      badge: "Mega Oferta",
      title: "Hasta 40% OFF en Audio y Gaming",
      description: "En productos seleccionados de tienda.",
      cta: "Ver Ofertas",
      href: "/products?featured=true",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
    },
    card3: {
      title: "Sonido que te Mueve",
      description: "Audio premium para cada momento.",
      cta: "Ver Audio",
      href: "/products?category=audifonos",
      image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400",
    },
    card4: {
      title: "Monitores & Setup Pro",
      description: "Alta precisión y fluidez visual.",
      cta: "Ver Monitores",
      href: "/products?category=monitores",
      image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400",
    },
    flashTitle: "Ofertas Flash",
    flashCta: "Ver Ofertas",
    flashHref: "/products?featured=true",
  })

  const loadAll = async () => {
    try {
      const [settingsRes, slidesRes, brandsRes, productsRes] = await Promise.all([
        fetch("/api/admin/settings"),
        fetch("/api/admin/slides"),
        fetch("/api/brands"),
        fetch("/api/products?limit=50"),
      ])

      if (settingsRes.ok) {
        const s = await settingsRes.json()
        setStoreName(s.storeName)
        setStoreEmail(s.storeEmail)
        setStorePhone(s.storePhone)
        setStoreAddress(s.storeAddress)
        setStoreDescription(s.storeDescription)
        setTimezone(s.timezone)
        setCurrency(s.currency)

        setStripeEnabled(s.stripeEnabled)
        setStripePublicKey(s.stripePublicKey || "")
        setHasStripeSecret(s.hasStripeSecret)
        setStripeSecretMasked(s.stripeSecretMasked)

        setMercadoPagoEnabled(s.mercadoPagoEnabled)
        setMercadoPagoPublicKey(s.mercadoPagoPublicKey || "")
        setHasMercadoPagoToken(s.hasMercadoPagoToken)
        setMercadoPagoTokenMasked(s.mercadoPagoTokenMasked)

        setBankTransferEnabled(s.bankTransferEnabled)
        if (s.bankTransferInfo) setBankTransferInfo(s.bankTransferInfo)

        setDigitalWalletEnabled(s.digitalWalletEnabled)
        if (s.digitalWalletInfo) setDigitalWalletInfo(s.digitalWalletInfo)

        setCashOnDeliveryEnabled(s.cashOnDeliveryEnabled)
        setCashOnDeliveryInfo(s.cashOnDeliveryInfo || "")

        setStorePickupEnabled(s.storePickupEnabled ?? true)
        setStorePickupInfo(s.storePickupInfo || "")

        setPagoEfectivoEnabled(s.pagoEfectivoEnabled ?? false)
        setPagoEfectivoInfo(s.pagoEfectivoInfo || "")

        setCustomPaymentMethods(
          Array.isArray(s.customPaymentMethods) ? s.customPaymentMethods : []
        )

        setHasGeminiKey(Boolean(s.hasGeminiKey))
        setGeminiKeyMasked(s.geminiKeyMasked || null)
        setGeminiModel(s.geminiModel || "gemini-2.5-flash")

        setStandardShippingEnabled(s.standardShippingEnabled ?? true)
        setStandardShippingRate(String(s.standardShippingRate ?? 15))
        setFreeShippingThreshold(String(s.freeShippingThreshold ?? 200))

        setOlvaEnabled(Boolean(s.olvaEnabled))
        setOlvaApiUrl(s.olvaApiUrl || "")
        setOlvaClientCode(s.olvaClientCode || "")
        setOlvaBaseRate(String(s.olvaBaseRate ?? 18))
        setHasOlvaKey(Boolean(s.hasOlvaKey))
        setOlvaKeyMasked(s.olvaKeyMasked || null)

        setShalomEnabled(Boolean(s.shalomEnabled))
        setShalomApiUrl(s.shalomApiUrl || "")
        setShalomClientCode(s.shalomClientCode || "")
        setShalomBaseRate(String(s.shalomBaseRate ?? 12))
        setHasShalomKey(Boolean(s.hasShalomKey))
        setShalomKeyMasked(s.shalomKeyMasked || null)

        setStoreRuc(s.storeRuc || "")
        setSmtpHost(s.smtpHost || "")
        setSmtpPort(String(s.smtpPort || 587))
        setSmtpUser(s.smtpUser || "")
        setSmtpFromEmail(s.smtpFromEmail || "")
        setHasSmtpPass(Boolean(s.hasSmtpPass))
        setSmtpPassMasked(s.smtpPassMasked || null)

        if (s.homePromos) setHomePromos(s.homePromos)
      }

      if (slidesRes.ok) {
        setSlides(await slidesRes.json())
      }

      if (brandsRes.ok) {
        const bData: BrandItem[] = await brandsRes.json()
        setBrands(bData)
        const map: Record<string, string> = {}
        bData.forEach((b) => {
          map[b.id] = b.logo || ""
        })
        setBrandLogos(map)
      }

      if (productsRes.ok) {
        const pData = await productsRes.json()
        setProducts(pData.products || [])
      }
    } catch (error) {
      console.error("Error loading settings:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleSaveSettings = async () => {
    setSaving(true)
    setSaveMessage(null)
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName,
          storeEmail,
          storePhone,
          storeAddress,
          storeDescription,
          timezone,
          currency,
          stripeEnabled,
          stripePublicKey,
          ...(stripeSecretKey.trim() ? { stripeSecretKey: stripeSecretKey.trim() } : {}),
          mercadoPagoEnabled,
          mercadoPagoPublicKey,
          ...(mercadoPagoAccessToken.trim()
            ? { mercadoPagoAccessToken: mercadoPagoAccessToken.trim() }
            : {}),
          bankTransferEnabled,
          bankTransferInfo,
          digitalWalletEnabled,
          digitalWalletInfo,
          cashOnDeliveryEnabled,
          cashOnDeliveryInfo,
          storePickupEnabled,
          storePickupInfo,
          pagoEfectivoEnabled,
          pagoEfectivoInfo,
          customPaymentMethods,
          geminiModel,
          ...(geminiApiKey.trim() ? { geminiApiKey: geminiApiKey.trim() } : {}),
          standardShippingEnabled,
          standardShippingRate: Number(standardShippingRate) || 0,
          freeShippingThreshold: Number(freeShippingThreshold) || 0,
          olvaEnabled,
          olvaApiUrl,
          olvaClientCode,
          olvaBaseRate: Number(olvaBaseRate) || 0,
          ...(olvaApiKey.trim() ? { olvaApiKey: olvaApiKey.trim() } : {}),
          shalomEnabled,
          shalomApiUrl,
          shalomClientCode,
          shalomBaseRate: Number(shalomBaseRate) || 0,
          ...(shalomApiKey.trim() ? { shalomApiKey: shalomApiKey.trim() } : {}),
          storeRuc,
          smtpHost,
          smtpPort: Number(smtpPort) || 587,
          smtpUser,
          smtpFromEmail,
          ...(smtpPass.trim() ? { smtpPass: smtpPass.trim() } : {}),
          homePromos,
        }),
      })

      if (!res.ok) throw new Error("Error saving settings")

      setStripeSecretKey("")
      setMercadoPagoAccessToken("")
      setGeminiApiKey("")
      setOlvaApiKey("")
      setShalomApiKey("")
      setSmtpPass("")
      await loadAll()
      setSaveMessage("Configuración guardada correctamente")
      setTimeout(() => setSaveMessage(null), 4000)
    } catch (error) {
      console.error("Error saving settings:", error)
      alert("Error al guardar la configuración")
    } finally {
      setSaving(false)
    }
  }

  const openNewSlideModal = () => {
    setEditingSlide(null)
    setSlideForm({
      badge: "Destacado",
      title: "",
      subtitle: "",
      description: "",
      cta: "Ver Producto",
      href: "/products",
      gradient: GRADIENT_OPTIONS[0].value,
      image: "",
      order: slides.length,
      isActive: true,
    })
    setSlideDialogOpen(true)
  }

  const openEditSlideModal = (slide: HeroSlide) => {
    setEditingSlide(slide)
    setSlideForm({
      badge: slide.badge,
      title: slide.title,
      subtitle: slide.subtitle,
      description: slide.description,
      cta: slide.cta,
      href: slide.href,
      gradient: slide.gradient,
      image: slide.image,
      order: slide.order,
      isActive: slide.isActive,
    })
    setSlideDialogOpen(true)
  }

  const handleSelectProductForSlide = (productId: string) => {
    const prod = products.find((p) => p.id === productId)
    if (!prod) return
    setSlideForm((prev) => ({
      ...prev,
      title: prod.name,
      subtitle: `S/ ${prod.price.toFixed(2)}`,
      image: prod.images?.[0] || prev.image,
      href: `/products/${prod.slug || prod.id}`,
      cta: "Comprar Ahora",
    }))
  }

  const handleSaveSlide = async () => {
    if (!slideForm.title.trim() || !slideForm.image.trim()) {
      alert("Título e imagen son requeridos")
      return
    }
    setSavingSlide(true)
    try {
      const method = editingSlide ? "PATCH" : "POST"
      const body = editingSlide ? { id: editingSlide.id, ...slideForm } : slideForm
      const res = await fetch("/api/admin/slides", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error("Error saving slide")
      setSlideDialogOpen(false)
      await loadAll()
    } catch (error) {
      console.error("Error saving slide:", error)
      alert("Error al guardar el slide")
    } finally {
      setSavingSlide(false)
    }
  }

  const handleToggleSlide = async (slide: HeroSlide) => {
    try {
      await fetch("/api/admin/slides", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: slide.id, isActive: !slide.isActive }),
      })
      setSlides((prev) =>
        prev.map((s) => (s.id === slide.id ? { ...s, isActive: !s.isActive } : s))
      )
    } catch (error) {
      console.error("Error toggling slide:", error)
    }
  }

  const handleDeleteSlide = async (id: string) => {
    if (!confirm("¿Eliminar este slide del carrusel?")) return
    try {
      await fetch(`/api/admin/slides?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      setSlides((prev) => prev.filter((s) => s.id !== id))
    } catch (error) {
      console.error("Error deleting slide:", error)
    }
  }

  const handleSaveBrandLogo = async (brandId: string) => {
    setSavingBrandId(brandId)
    try {
      const res = await fetch("/api/brands", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: brandId, logo: brandLogos[brandId] || "" }),
      })
      if (!res.ok) throw new Error("Error updating brand logo")
      const updated = await res.json()
      setBrands((prev) => prev.map((b) => (b.id === brandId ? updated : b)))
    } catch (error) {
      console.error("Error updating brand:", error)
      alert("Error al actualizar logo de la marca")
    } finally {
      setSavingBrandId(null)
    }
  }

  const handleDeleteBrand = async (brandId: string) => {
    try {
      const res = await fetch(`/api/brands?id=${encodeURIComponent(brandId)}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || "No se pudo eliminar la marca")
        return
      }
      setBrands((prev) => prev.filter((b) => b.id !== brandId))
      setSaveMessage("Marca eliminada correctamente")
      setTimeout(() => setSaveMessage(null), 3000)
    } catch (error) {
      console.error("Error deleting brand:", error)
      alert("Error al eliminar la marca")
    }
  }

  const handleCreateBrand = async () => {
    if (!newBrandName.trim()) return
    setCreatingBrand(true)
    try {
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newBrandName.trim(),
          logo: newBrandLogo.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        alert(data.error || "Error al crear la marca")
        return
      }
      setBrands((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)))
      setBrandLogos((prev) => ({ ...prev, [data.id]: data.logo || "" }))
      setNewBrandName("")
      setNewBrandLogo("")
      setSaveMessage("Marca agregada correctamente")
      setTimeout(() => setSaveMessage(null), 3000)
    } catch {
      alert("Error al crear la marca")
    } finally {
      setCreatingBrand(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Configuracion</h1>
          <p className="text-muted-foreground">
            Administra pasarelas de pago, carrusel de inicio, marcas y datos de tu tienda
          </p>
        </div>
        {saveMessage && (
          <div className="flex items-center gap-2 rounded-md bg-green-500/15 px-3 py-1.5 text-sm text-green-600 dark:text-green-400">
            <CheckCircle2 className="h-4 w-4" />
            {saveMessage}
          </div>
        )}
      </div>

      <Tabs defaultValue="payments" className="space-y-6">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="payments">Pagos y Pasarelas</TabsTrigger>
          <TabsTrigger value="shipping">Envíos y Couriers</TabsTrigger>
          <TabsTrigger value="carousel">Carrusel de Inicio</TabsTrigger>
          <TabsTrigger value="promos">Ofertas y Banners</TabsTrigger>
          <TabsTrigger value="brands">Logos de Marcas</TabsTrigger>
          <TabsTrigger value="ai">IA (Gemini)</TabsTrigger>
          <TabsTrigger value="general">General</TabsTrigger>
        </TabsList>

        {/* Payments */}
        <TabsContent value="payments" className="space-y-6">
          <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="font-medium">Seguridad de credenciales y datos</p>
              <p className="text-muted-foreground">
                Las llaves secretas de Stripe y Mercado Pago se cifran (AES-256-GCM) en el servidor y
                nunca se exponen al navegador ni a los clientes. Al comprador solo se le muestran los
                métodos habilitados y las instrucciones públicas de pago.
              </p>
            </div>
          </div>

          {/* Mercado Pago */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-sky-500" />
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      Mercado Pago
                      {hasMercadoPagoToken && (
                        <Badge variant="secondary" className="text-xs">
                          Token configurado ({mercadoPagoTokenMasked})
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>
                      Checkout Pro: tarjetas de crédito/débito, Yape vía MP y cuotas
                    </CardDescription>
                  </div>
                </div>
                <Switch
                  checked={mercadoPagoEnabled}
                  onCheckedChange={setMercadoPagoEnabled}
                />
              </div>
            </CardHeader>
            {mercadoPagoEnabled && (
              <CardContent className="grid gap-4 sm:grid-cols-2 border-t pt-4">
                <div className="space-y-2">
                  <Label htmlFor="mpPublicKey">Public Key (opcional)</Label>
                  <Input
                    id="mpPublicKey"
                    placeholder="APP_USR-..."
                    value={mercadoPagoPublicKey}
                    onChange={(e) => setMercadoPagoPublicKey(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mpToken">
                    Access Token {hasMercadoPagoToken ? "(dejar vacío para mantener el actual)" : ""}
                  </Label>
                  <Input
                    id="mpToken"
                    type="password"
                    placeholder={hasMercadoPagoToken ? "••••••••••••••••" : "APP_USR-..."}
                    value={mercadoPagoAccessToken}
                    onChange={(e) => setMercadoPagoAccessToken(e.target.value)}
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Stripe */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-indigo-500" />
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      Stripe (Tarjetas internacionales)
                      {hasStripeSecret && (
                        <Badge variant="secondary" className="text-xs">
                          Clave configurada ({stripeSecretMasked})
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>
                      Visa, Mastercard, American Express mediante Stripe Checkout
                    </CardDescription>
                  </div>
                </div>
                <Switch checked={stripeEnabled} onCheckedChange={setStripeEnabled} />
              </div>
            </CardHeader>
            {stripeEnabled && (
              <CardContent className="grid gap-4 sm:grid-cols-2 border-t pt-4">
                <div className="space-y-2">
                  <Label htmlFor="stripePublicKey">Publishable Key</Label>
                  <Input
                    id="stripePublicKey"
                    placeholder="pk_test_... o pk_live_..."
                    value={stripePublicKey}
                    onChange={(e) => setStripePublicKey(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stripeSecretKey">
                    Secret Key {hasStripeSecret ? "(dejar vacío para mantener la actual)" : ""}
                  </Label>
                  <Input
                    id="stripeSecretKey"
                    type="password"
                    placeholder={hasStripeSecret ? "••••••••••••••••" : "sk_test_... o sk_live_..."}
                    value={stripeSecretKey}
                    onChange={(e) => setStripeSecretKey(e.target.value)}
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Transferencia Bancaria */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-emerald-500" />
                  <div>
                    <CardTitle>Transferencia Bancaria</CardTitle>
                    <CardDescription>
                      BCP, BBVA, Interbank, Scotiabank (el cliente realiza depósito y el pedido queda pendiente de validación)
                    </CardDescription>
                  </div>
                </div>
                <Switch
                  checked={bankTransferEnabled}
                  onCheckedChange={setBankTransferEnabled}
                />
              </div>
            </CardHeader>
            {bankTransferEnabled && (
              <CardContent className="space-y-4 border-t pt-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Banco(s)</Label>
                    <Input
                      value={bankTransferInfo.bankName}
                      onChange={(e) =>
                        setBankTransferInfo({ ...bankTransferInfo, bankName: e.target.value })
                      }
                      placeholder="BCP / Interbank"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Titular de la cuenta</Label>
                    <Input
                      value={bankTransferInfo.accountHolder}
                      onChange={(e) =>
                        setBankTransferInfo({ ...bankTransferInfo, accountHolder: e.target.value })
                      }
                      placeholder="BasicTechShop S.A.C."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Número de cuenta</Label>
                    <Input
                      value={bankTransferInfo.accountNumber}
                      onChange={(e) =>
                        setBankTransferInfo({ ...bankTransferInfo, accountNumber: e.target.value })
                      }
                      placeholder="191-00000000-0-00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>CCI (Interbancario)</Label>
                    <Input
                      value={bankTransferInfo.cci}
                      onChange={(e) =>
                        setBankTransferInfo({ ...bankTransferInfo, cci: e.target.value })
                      }
                      placeholder="002-191-000000000000-00"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Instrucciones para el cliente</Label>
                  <Textarea
                    rows={2}
                    value={bankTransferInfo.instructions}
                    onChange={(e) =>
                      setBankTransferInfo({ ...bankTransferInfo, instructions: e.target.value })
                    }
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Billeteras Digitales */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Smartphone className="h-5 w-5 text-purple-500" />
                  <div>
                    <CardTitle>Billeteras Digitales (Yape / Plin)</CardTitle>
                    <CardDescription>
                      Pago directo con número o código QR de la tienda
                    </CardDescription>
                  </div>
                </div>
                <Switch
                  checked={digitalWalletEnabled}
                  onCheckedChange={setDigitalWalletEnabled}
                />
              </div>
            </CardHeader>
            {digitalWalletEnabled && (
              <CardContent className="space-y-4 border-t pt-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Número Yape</Label>
                    <Input
                      value={digitalWalletInfo.yapeNumber}
                      onChange={(e) =>
                        setDigitalWalletInfo({ ...digitalWalletInfo, yapeNumber: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Número Plin</Label>
                    <Input
                      value={digitalWalletInfo.plinNumber}
                      onChange={(e) =>
                        setDigitalWalletInfo({ ...digitalWalletInfo, plinNumber: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Nombre del titular</Label>
                    <Input
                      value={digitalWalletInfo.holderName}
                      onChange={(e) =>
                        setDigitalWalletInfo({ ...digitalWalletInfo, holderName: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>URL de imagen QR (opcional)</Label>
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={digitalWalletInfo.qrImageUrl}
                      onChange={(e) =>
                        setDigitalWalletInfo({ ...digitalWalletInfo, qrImageUrl: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Instrucciones</Label>
                  <Textarea
                    rows={2}
                    value={digitalWalletInfo.instructions}
                    onChange={(e) =>
                      setDigitalWalletInfo({ ...digitalWalletInfo, instructions: e.target.value })
                    }
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Pago en Efectivo / Contra Entrega */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Banknote className="h-5 w-5 text-green-600" />
                  <div>
                    <CardTitle>Pago en Efectivo / Contra Entrega</CardTitle>
                    <CardDescription>
                      El cliente paga en efectivo al recibir el producto
                    </CardDescription>
                  </div>
                </div>
                <Switch
                  checked={cashOnDeliveryEnabled}
                  onCheckedChange={setCashOnDeliveryEnabled}
                />
              </div>
            </CardHeader>
            {cashOnDeliveryEnabled && (
              <CardContent className="border-t pt-4">
                <div className="space-y-2">
                  <Label>Condiciones / Instrucciones</Label>
                  <Textarea
                    rows={2}
                    value={cashOnDeliveryInfo}
                    onChange={(e) => setCashOnDeliveryInfo(e.target.value)}
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Recojo en Tienda (misma ciudad) */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Store className="h-5 w-5 text-blue-600" />
                  <div>
                    <CardTitle>Recojo en Tienda (Misma Ciudad)</CardTitle>
                    <CardDescription>
                      El cliente recoge su pedido en tu tienda física sin costo de envío y puede pagar ahí
                    </CardDescription>
                  </div>
                </div>
                <Switch
                  checked={storePickupEnabled}
                  onCheckedChange={setStorePickupEnabled}
                />
              </div>
            </CardHeader>
            {storePickupEnabled && (
              <CardContent className="border-t pt-4">
                <div className="space-y-2">
                  <Label>Dirección y horario de recojo</Label>
                  <Textarea
                    rows={2}
                    value={storePickupInfo}
                    onChange={(e) => setStorePickupInfo(e.target.value)}
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Billetera / PagoEfectivo */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Wallet className="h-5 w-5 text-amber-600" />
                  <div>
                    <CardTitle>PagoEfectivo</CardTitle>
                    <CardDescription>
                      Billetera / Código de pago PagoEfectivo para envíos y compras online
                    </CardDescription>
                  </div>
                </div>
                <Switch
                  checked={pagoEfectivoEnabled}
                  onCheckedChange={setPagoEfectivoEnabled}
                />
              </div>
            </CardHeader>
            {pagoEfectivoEnabled && (
              <CardContent className="border-t pt-4">
                <div className="space-y-2">
                  <Label>Instrucciones de PagoEfectivo</Label>
                  <Textarea
                    rows={2}
                    value={pagoEfectivoInfo}
                    onChange={(e) => setPagoEfectivoInfo(e.target.value)}
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Otras pasarelas / métodos personalizados (Kuki, Culqi, etc.) */}
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Otras Pasarelas y Billeteras (Kuki, Culqi, etc.)</CardTitle>
                <CardDescription>
                  Agrega opciones de pago adicionales que aparecerán en el checkout (recuerda pulsar Guardar Configuración)
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCustomPayDialogOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Agregar Opción de Pago
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {customPaymentMethods.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No hay métodos personalizados agregados. Puedes agregar Kuki, Culqi, Izipay u otras billeteras.
                </p>
              ) : (
                customPaymentMethods.map((method) => (
                  <div
                    key={method.id}
                    className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{method.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {method.type}
                        </Badge>
                        {method.requiresReceipt && (
                          <Badge variant="secondary" className="text-xs">
                            Pide comprobante
                          </Badge>
                        )}
                      </div>
                      {method.description && (
                        <p className="text-xs text-muted-foreground">{method.description}</p>
                      )}
                      {method.instructions && (
                        <p className="text-xs text-muted-foreground">
                          Instrucciones: {method.instructions}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={method.enabled}
                        onCheckedChange={(checked) =>
                          setCustomPaymentMethods((prev) =>
                            prev.map((m) =>
                              m.id === method.id ? { ...m, enabled: checked } : m
                            )
                          )
                        }
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          setCustomPaymentMethods((prev) =>
                            prev.filter((m) => m.id !== method.id)
                          )
                        }
                        title="Eliminar opción"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Dialog open={customPayDialogOpen} onOpenChange={setCustomPayDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Agregar Opción / Pasarela de Pago</DialogTitle>
                <DialogDescription>
                  Configura un nuevo método de pago como Kuki, Culqi, Izipay o una billetera adicional.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Nombre</Label>
                    <Input
                      placeholder="Ej: Kuki, Culqi..."
                      value={newCustomPay.name}
                      onChange={(e) =>
                        setNewCustomPay({ ...newCustomPay, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Tipo</Label>
                    <Select
                      value={newCustomPay.type}
                      onValueChange={(val) =>
                        setNewCustomPay({
                          ...newCustomPay,
                          type: val as "gateway" | "wallet" | "bank" | "cash",
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="wallet">Billetera Digital</SelectItem>
                        <SelectItem value="gateway">Pasarela de Pago</SelectItem>
                        <SelectItem value="bank">Transferencia / Cuenta</SelectItem>
                        <SelectItem value="cash">Efectivo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Descripción corta</Label>
                  <Input
                    placeholder="Ej: Paga rápido con tu billetera Kuki"
                    value={newCustomPay.description}
                    onChange={(e) =>
                      setNewCustomPay({ ...newCustomPay, description: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Instrucciones / Número / Cuenta para el cliente</Label>
                  <Textarea
                    rows={2}
                    placeholder="Ej: Envía el pago al número 999 888 777 y adjunta tu comprobante"
                    value={newCustomPay.instructions}
                    onChange={(e) =>
                      setNewCustomPay({ ...newCustomPay, instructions: e.target.value })
                    }
                  />
                </div>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox
                    checked={newCustomPay.requiresReceipt}
                    onCheckedChange={(v) =>
                      setNewCustomPay({ ...newCustomPay, requiresReceipt: !!v })
                    }
                  />
                  Solicitar comprobante, N° de operación y fecha/hora al cliente
                </label>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCustomPayDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  disabled={!newCustomPay.name.trim()}
                  onClick={() => {
                    setCustomPaymentMethods((prev) => [
                      ...prev,
                      {
                        id: `m-${Date.now()}`,
                        ...newCustomPay,
                        name: newCustomPay.name.trim(),
                        enabled: true,
                      },
                    ])
                    setNewCustomPay({
                      name: "",
                      type: "wallet",
                      description: "",
                      instructions: "",
                      requiresReceipt: true,
                    })
                    setCustomPayDialogOpen(false)
                  }}
                >
                  Agregar (luego pulsa Guardar)
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <div className="flex justify-end">
            <Button onClick={handleSaveSettings} disabled={saving}>
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Guardar Configuración de Pagos
            </Button>
          </div>
        </TabsContent>

        {/* Carousel Management */}
        <TabsContent value="carousel" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Carrusel de la Página de Inicio</CardTitle>
                <CardDescription>
                  Configura los banners, imágenes de productos, textos y enlaces del carrusel principal
                </CardDescription>
              </div>
              <Button onClick={openNewSlideModal}>
                <Plus className="mr-2 h-4 w-4" />
                Agregar Slide
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {slides.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  No hay slides configurados. Agrega uno para mostrarlo en el inicio.
                </p>
              ) : (
                slides.map((slide) => (
                  <div
                    key={slide.id}
                    className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-md bg-muted">
                        <Image
                          src={slide.image}
                          alt={slide.title}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{slide.badge}</Badge>
                          <span className="font-semibold">{slide.title}</span>
                          {slide.subtitle && (
                            <span className="text-sm text-muted-foreground">
                              • {slide.subtitle}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {slide.description}
                        </p>
                        <p className="text-xs text-primary">
                          Botón: &quot;{slide.cta}&quot; → {slide.href}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Switch
                        checked={slide.isActive}
                        onCheckedChange={() => handleToggleSlide(slide)}
                        title={slide.isActive ? "Activo" : "Oculto"}
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => openEditSlideModal(slide)}
                        title="Editar slide"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteSlide(slide.id)}
                        title="Eliminar slide"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tarjetas Promocionales y Ofertas Flash */}
        <TabsContent value="promos" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tarjetas Promocionales y Ofertas Flash (Inicio)</CardTitle>
              <CardDescription>
                Edita los títulos, badges, textos de botones, enlaces e imágenes de las 4 tarjetas promocionales y la sección Ofertas Flash
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Flash Deals header */}
              <div className="rounded-lg border p-4 space-y-3">
                <h4 className="font-semibold text-sm">Sección Ofertas Flash</h4>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Título de sección</Label>
                    <Input
                      value={homePromos.flashTitle}
                      onChange={(e) =>
                        setHomePromos({ ...homePromos, flashTitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Texto del enlace</Label>
                    <Input
                      value={homePromos.flashCta}
                      onChange={(e) =>
                        setHomePromos({ ...homePromos, flashCta: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">URL destino</Label>
                    <Input
                      value={homePromos.flashHref}
                      onChange={(e) =>
                        setHomePromos({ ...homePromos, flashHref: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* 4 Promo Cards */}
              {(
                [
                  { key: "card1", label: "Tarjeta 1 (Negra - Izquierda)", hasBadge: true },
                  { key: "card2", label: "Tarjeta 2 (Violeta - Centro)", hasBadge: true },
                  { key: "card3", label: "Tarjeta 3 (Celeste - Superior Derecha)", hasBadge: false },
                  { key: "card4", label: "Tarjeta 4 (Verde Lima - Inferior Derecha)", hasBadge: false },
                ] as const
              ).map(({ key, label, hasBadge }) => {
                const card = homePromos[key]
                return (
                  <div key={key} className="rounded-lg border p-4 space-y-3">
                    <h4 className="font-semibold text-sm">{label}</h4>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {hasBadge && (
                        <div className="space-y-1">
                          <Label className="text-xs">Etiqueta (Badge)</Label>
                          <Input
                            value={"badge" in card ? card.badge || "" : ""}
                            onChange={(e) =>
                              setHomePromos({
                                ...homePromos,
                                [key]: { ...card, badge: e.target.value },
                              })
                            }
                          />
                        </div>
                      )}
                      <div className="space-y-1">
                        <Label className="text-xs">Título</Label>
                        <Input
                          value={card.title}
                          onChange={(e) =>
                            setHomePromos({
                              ...homePromos,
                              [key]: { ...card, title: e.target.value },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1 sm:col-span-2">
                        <Label className="text-xs">Descripción</Label>
                        <Input
                          value={card.description}
                          onChange={(e) =>
                            setHomePromos({
                              ...homePromos,
                              [key]: { ...card, description: e.target.value },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Texto del Botón</Label>
                        <Input
                          value={card.cta}
                          onChange={(e) =>
                            setHomePromos({
                              ...homePromos,
                              [key]: { ...card, cta: e.target.value },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Enlace destino</Label>
                        <Input
                          value={card.href}
                          onChange={(e) =>
                            setHomePromos({
                              ...homePromos,
                              [key]: { ...card, href: e.target.value },
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1 sm:col-span-2">
                        <Label className="text-xs">URL de Imagen</Label>
                        <Input
                          type="url"
                          value={card.image}
                          onChange={(e) =>
                            setHomePromos({
                              ...homePromos,
                              [key]: { ...card, image: e.target.value },
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                )
              })}

              <div className="flex justify-end">
                <Button onClick={handleSaveSettings} disabled={saving}>
                  {saving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Guardar Ofertas y Banners
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Brands Logo Management */}
        <TabsContent value="brands" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Agregar Nueva Marca y Logo</CardTitle>
              <CardDescription>
                Crea nuevas marcas con su logo para mostrarlas en la tienda y en la sección &quot;Marcas que Confiamos&quot;
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="space-y-1.5 sm:w-56">
                <Label htmlFor="quickBrandName">Nombre de la marca</Label>
                <Input
                  id="quickBrandName"
                  placeholder="Ej: Razer, MSI, HP..."
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 flex-1">
                <Label htmlFor="quickBrandLogo">URL del Logo (opcional)</Label>
                <Input
                  id="quickBrandLogo"
                  type="url"
                  placeholder="https://.../logo.png"
                  value={newBrandLogo}
                  onChange={(e) => setNewBrandLogo(e.target.value)}
                />
              </div>
              <Button
                type="button"
                onClick={handleCreateBrand}
                disabled={creatingBrand || !newBrandName.trim()}
              >
                {creatingBrand ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="mr-2 h-4 w-4" />
                )}
                Agregar Marca
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Logos de Marcas en Inicio</CardTitle>
              <CardDescription>
                Agrega o actualiza la URL del logo de cada marca para mostrarla en la sección &quot;Marcas que Confiamos&quot; de la tienda
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {brands.map((brand) => (
                <div
                  key={brand.id}
                  className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3 sm:w-48 shrink-0">
                    <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded border bg-muted">
                      {brandLogos[brand.id] ? (
                        <Image
                          src={brandLogos[brand.id]}
                          alt={brand.name}
                          fill
                          className="object-contain p-1"
                          unoptimized
                        />
                      ) : (
                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <span className="font-medium">{brand.name}</span>
                  </div>

                  <Input
                    type="url"
                    placeholder="https://.../logo.png"
                    value={brandLogos[brand.id] || ""}
                    onChange={(e) =>
                      setBrandLogos((prev) => ({ ...prev, [brand.id]: e.target.value }))
                    }
                    className="flex-1"
                  />

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleSaveBrandLogo(brand.id)}
                      disabled={savingBrandId === brand.id}
                    >
                      {savingBrandId === brand.id ? (
                        <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="mr-1.5 h-4 w-4" />
                      )}
                      Guardar Logo
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteBrand(brand.id)}
                      title="Eliminar marca"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informacion de la Tienda</CardTitle>
              <CardDescription>
                Configura la informacion basica de tu tienda
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="storeName">Nombre de la tienda</Label>
                  <Input
                    id="storeName"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="storeEmail">Email de contacto</Label>
                  <Input
                    id="storeEmail"
                    type="email"
                    value={storeEmail}
                    onChange={(e) => setStoreEmail(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="storePhone">Telefono</Label>
                  <Input
                    id="storePhone"
                    value={storePhone}
                    onChange={(e) => setStorePhone(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="storeAddress">Direccion</Label>
                  <Input
                    id="storeAddress"
                    value={storeAddress}
                    onChange={(e) => setStoreAddress(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="storeDescription">Descripcion</Label>
                <Input
                  id="storeDescription"
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Zona Horaria y Moneda</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Zona horaria</Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="america-lima">America/Lima (GMT-5)</SelectItem>
                    <SelectItem value="america-bogota">America/Bogota (GMT-5)</SelectItem>
                    <SelectItem value="america-mexico">America/Mexico_City (GMT-6)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Moneda</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pen">Soles (S/)</SelectItem>
                    <SelectItem value="usd">Dolares ($)</SelectItem>
                    <SelectItem value="eur">Euros (EUR)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Facturación (RUC) y Correo SMTP
                {hasSmtpPass && (
                  <Badge variant="secondary" className="text-xs">
                    SMTP configurado ({smtpPassMasked})
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                Configura el RUC para tus Boletas/Facturas PDF y tu servidor SMTP (ej. Gmail con contraseña de aplicación) para enviar correos reales al suscribirse y comprar.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="storeRuc">RUC de la Tienda</Label>
                <Input
                  id="storeRuc"
                  placeholder="20123456789"
                  value={storeRuc}
                  onChange={(e) => setStoreRuc(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtpFromEmail">Email remitente</Label>
                <Input
                  id="smtpFromEmail"
                  type="email"
                  placeholder="tutienda@gmail.com"
                  value={smtpFromEmail}
                  onChange={(e) => setSmtpFromEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtpHost">Servidor SMTP (Host)</Label>
                <Input
                  id="smtpHost"
                  placeholder="smtp.gmail.com"
                  value={smtpHost}
                  onChange={(e) => setSmtpHost(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtpPort">Puerto SMTP</Label>
                <Input
                  id="smtpPort"
                  type="number"
                  placeholder="587"
                  value={smtpPort}
                  onChange={(e) => setSmtpPort(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtpUser">Usuario SMTP (Correo)</Label>
                <Input
                  id="smtpUser"
                  placeholder="tutienda@gmail.com"
                  value={smtpUser}
                  onChange={(e) => setSmtpUser(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="smtpPass">
                  Contraseña / App Password {hasSmtpPass ? "(dejar vacío para mantener)" : ""}
                </Label>
                <Input
                  id="smtpPass"
                  type="password"
                  placeholder={hasSmtpPass ? "••••••••••••••••" : "Contraseña de aplicación"}
                  value={smtpPass}
                  onChange={(e) => setSmtpPass(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSaveSettings} disabled={saving}>
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Guardar Cambios
            </Button>
          </div>
        </TabsContent>

        {/* AI Gemini Settings */}
        <TabsContent value="ai" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle className="flex items-center gap-2">
                    Google Gemini AI
                    {hasGeminiKey && (
                      <Badge variant="secondary" className="text-xs">
                        API Key configurada ({geminiKeyMasked})
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription>
                    Genera automáticamente la descripción y especificaciones técnicas al crear productos nuevos
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="geminiApiKey">
                    Gemini API Key {hasGeminiKey ? "(dejar vacío para mantener la actual)" : ""}
                  </Label>
                  <Input
                    id="geminiApiKey"
                    type="password"
                    placeholder={hasGeminiKey ? "••••••••••••••••" : "AIzaSy..."}
                    value={geminiApiKey}
                    onChange={(e) => setGeminiApiKey(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Se cifra con AES-256-GCM en el servidor y nunca se expone en el navegador. También puedes usar <code>GEMINI_API_KEY</code> en <code>.env</code>.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Modelo de Gemini</Label>
                  <Select value={geminiModel} onValueChange={setGeminiModel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gemini-4-argon">Gemini 4 Argon</SelectItem>
                      <SelectItem value="gemini-4-hydrogen">Gemini 4 Hydrogen</SelectItem>
                      <SelectItem value="gemini-3.8-flash">Gemini 3.8 Flash</SelectItem>
                      <SelectItem value="gemini-2.5-flash">Gemini 2.5 Flash (Recomendado)</SelectItem>
                      <SelectItem value="gemini-2.5-flash-image">Gemini 2.5 Flash Image (Nano Banana)</SelectItem>
                      <SelectItem value="gemini-1.5-flash">Gemini 1.5 Flash</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSaveSettings} disabled={saving}>
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Guardar Configuración de IA
            </Button>
          </div>
        </TabsContent>

        {/* Shipping & Couriers Settings */}
        <TabsContent value="shipping" className="space-y-6">
          <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="font-medium">Integración segura con Couriers (Olva y Shalom)</p>
              <p className="text-muted-foreground">
                Los tokens o API Keys de Olva Courier y Shalom se cifran en el servidor y nunca se exponen en el navegador del cliente.
              </p>
            </div>
          </div>

          {/* Olva Courier */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-amber-500" />
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      Olva Courier
                      {hasOlvaKey && (
                        <Badge variant="secondary" className="text-xs">
                          API Key configurada ({olvaKeyMasked})
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>
                      Envíos a domicilio y agencias a nivel nacional con Olva Courier
                    </CardDescription>
                  </div>
                </div>
                <Switch checked={olvaEnabled} onCheckedChange={setOlvaEnabled} />
              </div>
            </CardHeader>
            {olvaEnabled && (
              <CardContent className="grid gap-4 sm:grid-cols-2 border-t pt-4">
                <div className="space-y-2">
                  <Label htmlFor="olvaApiUrl">URL / Endpoint API de Olva</Label>
                  <Input
                    id="olvaApiUrl"
                    type="url"
                    placeholder="https://api.olvacourier.com/..."
                    value={olvaApiUrl}
                    onChange={(e) => setOlvaApiUrl(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="olvaApiKey">
                    API Key / Token {hasOlvaKey ? "(dejar vacío para mantener)" : ""}
                  </Label>
                  <Input
                    id="olvaApiKey"
                    type="password"
                    placeholder={hasOlvaKey ? "••••••••••••••••" : "Token de Olva Courier"}
                    value={olvaApiKey}
                    onChange={(e) => setOlvaApiKey(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="olvaClientCode">Código de Cliente / RUC</Label>
                  <Input
                    id="olvaClientCode"
                    placeholder="Ej: 20123456789"
                    value={olvaClientCode}
                    onChange={(e) => setOlvaClientCode(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="olvaBaseRate">Tarifa base de envío (S/)</Label>
                  <Input
                    id="olvaBaseRate"
                    type="number"
                    step="0.01"
                    value={olvaBaseRate}
                    onChange={(e) => setOlvaBaseRate(e.target.value)}
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Shalom */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-red-600" />
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      Shalom
                      {hasShalomKey && (
                        <Badge variant="secondary" className="text-xs">
                          API Key configurada ({shalomKeyMasked})
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>
                      Envíos económicos a agencias y domicilios con Shalom
                    </CardDescription>
                  </div>
                </div>
                <Switch checked={shalomEnabled} onCheckedChange={setShalomEnabled} />
              </div>
            </CardHeader>
            {shalomEnabled && (
              <CardContent className="grid gap-4 sm:grid-cols-2 border-t pt-4">
                <div className="space-y-2">
                  <Label htmlFor="shalomApiUrl">URL / Endpoint API de Shalom</Label>
                  <Input
                    id="shalomApiUrl"
                    type="url"
                    placeholder="https://api.shalom.pe/..."
                    value={shalomApiUrl}
                    onChange={(e) => setShalomApiUrl(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shalomApiKey">
                    API Key / Token {hasShalomKey ? "(dejar vacío para mantener)" : ""}
                  </Label>
                  <Input
                    id="shalomApiKey"
                    type="password"
                    placeholder={hasShalomKey ? "••••••••••••••••" : "Token de Shalom"}
                    value={shalomApiKey}
                    onChange={(e) => setShalomApiKey(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shalomClientCode">Usuario / Código de Cliente</Label>
                  <Input
                    id="shalomClientCode"
                    placeholder="Código o usuario Shalom"
                    value={shalomClientCode}
                    onChange={(e) => setShalomClientCode(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shalomBaseRate">Tarifa base de envío (S/)</Label>
                  <Input
                    id="shalomBaseRate"
                    type="number"
                    step="0.01"
                    value={shalomBaseRate}
                    onChange={(e) => setShalomBaseRate(e.target.value)}
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Envío Estándar */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle>Envío Estándar de la Tienda</CardTitle>
                    <CardDescription>
                      Tarifa fija con envío gratis a partir de un monto mínimo
                    </CardDescription>
                  </div>
                </div>
                <Switch
                  checked={standardShippingEnabled}
                  onCheckedChange={setStandardShippingEnabled}
                />
              </div>
            </CardHeader>
            {standardShippingEnabled && (
              <CardContent className="grid gap-4 sm:grid-cols-2 border-t pt-4">
                <div className="space-y-2">
                  <Label htmlFor="standardShippingRate">Costo de envío estándar (S/)</Label>
                  <Input
                    id="standardShippingRate"
                    type="number"
                    step="0.01"
                    value={standardShippingRate}
                    onChange={(e) => setStandardShippingRate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="freeShippingThreshold">Envío gratis desde (S/)</Label>
                  <Input
                    id="freeShippingThreshold"
                    type="number"
                    step="0.01"
                    value={freeShippingThreshold}
                    onChange={(e) => setFreeShippingThreshold(e.target.value)}
                  />
                </div>
              </CardContent>
            )}
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSaveSettings} disabled={saving}>
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Guardar Configuración de Envíos
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialog Crear / Editar Slide */}
      <Dialog open={slideDialogOpen} onOpenChange={setSlideDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingSlide ? "Editar Slide del Carrusel" : "Nuevo Slide del Carrusel"}
            </DialogTitle>
            <DialogDescription>
              Puedes rellenar automáticamente desde un producto existente o ingresar los datos manualmente.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {products.length > 0 && (
              <div className="space-y-2">
                <Label>Importar datos de un producto (opcional)</Label>
                <Select onValueChange={handleSelectProductForSlide}>
                  <SelectTrigger>
                    <SelectValue placeholder="Elegir un producto..." />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} (S/ {p.price.toFixed(2)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <Separator />

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Etiqueta (Badge)</Label>
                <Input
                  value={slideForm.badge}
                  onChange={(e) => setSlideForm({ ...slideForm, badge: e.target.value })}
                  placeholder="Nuevo / Oferta"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Gradiente de fondo</Label>
                <Select
                  value={slideForm.gradient}
                  onValueChange={(val) => setSlideForm({ ...slideForm, gradient: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GRADIENT_OPTIONS.map((g) => (
                      <SelectItem key={g.value} value={g.value}>
                        {g.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Título</Label>
                <Input
                  value={slideForm.title}
                  onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })}
                  placeholder="Ej: Laptops Gamer"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Subtítulo</Label>
                <Input
                  value={slideForm.subtitle}
                  onChange={(e) => setSlideForm({ ...slideForm, subtitle: e.target.value })}
                  placeholder="Ej: Hasta 30% OFF"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Descripción</Label>
              <Textarea
                rows={2}
                value={slideForm.description}
                onChange={(e) => setSlideForm({ ...slideForm, description: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label>URL de Imagen</Label>
              <Input
                type="url"
                value={slideForm.image}
                onChange={(e) => setSlideForm({ ...slideForm, image: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Texto del Botón</Label>
                <Input
                  value={slideForm.cta}
                  onChange={(e) => setSlideForm({ ...slideForm, cta: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Enlace destino</Label>
                <Input
                  value={slideForm.href}
                  onChange={(e) => setSlideForm({ ...slideForm, href: e.target.value })}
                  placeholder="/products"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSlideDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveSlide} disabled={savingSlide}>
              {savingSlide && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingSlide ? "Guardar Cambios" : "Crear Slide"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
