import { prisma } from "@/lib/prisma"
import { decryptSecret } from "@/lib/crypto"

export interface BankTransferInfo {
  bankName: string
  accountHolder: string
  accountNumber: string
  cci: string
  instructions: string
}

export interface DigitalWalletInfo {
  yapeNumber: string
  plinNumber: string
  holderName: string
  qrImageUrl: string
  instructions: string
}

export interface CustomPaymentMethod {
  id: string
  name: string
  type: "gateway" | "wallet" | "bank" | "cash"
  description: string
  instructions: string
  requiresReceipt: boolean
  enabled: boolean
}

export const DEFAULT_BANK_TRANSFER_INFO: BankTransferInfo = {
  bankName: "BCP / Interbank / BBVA",
  accountHolder: "BasicTechShop S.A.C.",
  accountNumber: "191-00000000-0-00",
  cci: "002-191-000000000000-00",
  instructions:
    "Realiza la transferencia y envíanos tu comprobante por WhatsApp o correo indicando tu número de pedido.",
}

export const DEFAULT_DIGITAL_WALLET_INFO: DigitalWalletInfo = {
  yapeNumber: "999 888 777",
  plinNumber: "999 888 777",
  holderName: "BasicTechShop S.A.C.",
  qrImageUrl: "",
  instructions:
    "Escanea el QR o yapea/plinea al número indicado. Incluye tu número de pedido en el mensaje.",
}

export const DEFAULT_CASH_ON_DELIVERY_INFO =
  "Paga en efectivo al momento de recibir tu pedido en la puerta de tu domicilio (válido para Lima Metropolitana)."

export const DEFAULT_STORE_PICKUP_INFO =
  "Recoge tu pedido en nuestra tienda física (Av. Tecnología 123, Lima). Horario: Lunes a Sábado de 9:00 am a 7:00 pm. Puedes pagar en efectivo o tarjeta al recoger."

export const DEFAULT_PAGO_EFECTIVO_INFO =
  "Genera tu código CIP de PagoEfectivo y paga desde tu banca móvil o agente autorizado."

export interface PromoCardConfig {
  badge?: string
  title: string
  description: string
  cta: string
  href: string
  image: string
}

export interface HomePromosConfig {
  card1: PromoCardConfig // Dark card
  card2: PromoCardConfig // Violet card
  card3: PromoCardConfig // Top-right pastel card
  card4: PromoCardConfig // Bottom-right pastel card
  flashTitle: string
  flashCta: string
  flashHref: string
}

export const DEFAULT_HOME_PROMOS: HomePromosConfig = {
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
}

export const DEFAULT_HERO_SLIDES = [
  {
    badge: "Nuevo Lanzamiento",
    title: "RTX Serie 40",
    subtitle: "Potencia Maxima",
    description: "Las tarjetas graficas mas potentes para gaming y creacion de contenido",
    cta: "Ver GPUs",
    href: "/products?category=componentes",
    gradient: "from-violet-900 via-purple-900 to-slate-900",
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800",
    order: 0,
    isActive: true,
  },
  {
    badge: "Hasta 40% OFF",
    title: "Monitores Gaming",
    subtitle: "240Hz QHD",
    description: "La mejor experiencia visual con monitores de alta tasa de refresco",
    cta: "Ver Ofertas",
    href: "/products?category=monitores",
    gradient: "from-blue-900 via-cyan-900 to-slate-900",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800",
    order: 1,
    isActive: true,
  },
  {
    badge: "Bestseller",
    title: "Perifericos Pro",
    subtitle: "Precision Total",
    description: "Teclados mecanicos y mouse gaming de las mejores marcas",
    cta: "Explorar",
    href: "/products?category=teclados",
    gradient: "from-emerald-900 via-teal-900 to-slate-900",
    image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800",
    order: 2,
    isActive: true,
  },
]

export async function getOrCreateStoreSettings() {
  let settings = await prisma.storeSettings.findUnique({
    where: { id: "default" },
  })

  if (!settings) {
    settings = await prisma.storeSettings.create({
      data: {
        id: "default",
        bankTransferInfo: DEFAULT_BANK_TRANSFER_INFO as unknown as object,
        digitalWalletInfo: DEFAULT_DIGITAL_WALLET_INFO as unknown as object,
        cashOnDeliveryInfo: DEFAULT_CASH_ON_DELIVERY_INFO,
      },
    })
  }

  return settings
}

export async function ensureDefaultHeroSlides() {
  const count = await prisma.heroSlide.count()
  if (count === 0) {
    await prisma.heroSlide.createMany({
      data: DEFAULT_HERO_SLIDES,
    })
  }
}

export async function getPublicStoreConfig() {
  const [settings, slides] = await Promise.all([
    getOrCreateStoreSettings(),
    (async () => {
      await ensureDefaultHeroSlides()
      return prisma.heroSlide.findMany({
        where: { isActive: true },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      })
    })(),
  ])

  const bankInfo =
    (settings.bankTransferInfo as unknown as BankTransferInfo | null) ??
    DEFAULT_BANK_TRANSFER_INFO
  const walletInfo =
    (settings.digitalWalletInfo as unknown as DigitalWalletInfo | null) ??
    DEFAULT_DIGITAL_WALLET_INFO

  return {
    store: {
      storeName: settings.storeName,
      storeEmail: settings.storeEmail,
      storePhone: settings.storePhone,
      storeAddress: settings.storeAddress,
      storeDescription: settings.storeDescription,
      currency: settings.currency,
    },
    paymentMethods: {
      stripe: {
        enabled: settings.stripeEnabled,
      },
      mercadoPago: {
        enabled: settings.mercadoPagoEnabled,
        publicKey: settings.mercadoPagoPublicKey || null,
      },
      bankTransfer: {
        enabled: settings.bankTransferEnabled,
        info: bankInfo,
      },
      digitalWallet: {
        enabled: settings.digitalWalletEnabled,
        info: walletInfo,
      },
      cashOnDelivery: {
        enabled: settings.cashOnDeliveryEnabled,
        instructions: settings.cashOnDeliveryInfo || DEFAULT_CASH_ON_DELIVERY_INFO,
      },
      storePickup: {
        enabled: settings.storePickupEnabled,
        instructions: settings.storePickupInfo || DEFAULT_STORE_PICKUP_INFO,
      },
      pagoEfectivo: {
        enabled: settings.pagoEfectivoEnabled,
        instructions: settings.pagoEfectivoInfo || DEFAULT_PAGO_EFECTIVO_INFO,
      },
      customMethods: Array.isArray(settings.customPaymentMethods)
        ? (settings.customPaymentMethods as unknown as CustomPaymentMethod[]).filter(
            (m) => m.enabled
          )
        : [],
    },
    shippingOptions: {
      standard: {
        enabled: settings.standardShippingEnabled,
        rate: Number(settings.standardShippingRate),
        freeThreshold: Number(settings.freeShippingThreshold),
      },
      olva: {
        enabled: settings.olvaEnabled,
        rate: Number(settings.olvaBaseRate),
      },
      shalom: {
        enabled: settings.shalomEnabled,
        rate: Number(settings.shalomBaseRate),
      },
    },
    slides,
    homePromos:
      (settings.homePromos as unknown as HomePromosConfig | null) ??
      DEFAULT_HOME_PROMOS,
  }
}

export async function getStripeSecretKey(): Promise<string | null> {
  const settings = await getOrCreateStoreSettings()
  if (settings.stripeSecretKeyEnc) {
    const decrypted = decryptSecret(settings.stripeSecretKeyEnc)
    if (decrypted && !decrypted.includes("placeholder")) return decrypted
  }
  const envKey = process.env.STRIPE_SECRET_KEY
  if (envKey && !envKey.includes("placeholder")) return envKey
  return null
}

export async function getMercadoPagoAccessToken(): Promise<string | null> {
  const settings = await getOrCreateStoreSettings()
  if (settings.mercadoPagoTokenEnc) {
    const decrypted = decryptSecret(settings.mercadoPagoTokenEnc)
    if (decrypted && !decrypted.includes("placeholder")) return decrypted
  }
  const envKey = process.env.MERCADOPAGO_ACCESS_TOKEN
  if (envKey && !envKey.includes("placeholder")) return envKey
  return null
}

export async function getGeminiConfig(): Promise<{
  apiKey: string | null
  model: string
}> {
  const settings = await getOrCreateStoreSettings()
  let apiKey: string | null = null

  if (settings.geminiApiKeyEnc) {
    const decrypted = decryptSecret(settings.geminiApiKeyEnc)
    if (decrypted && !decrypted.includes("placeholder")) {
      apiKey = decrypted
    }
  }

  if (!apiKey) {
    const envKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
    if (envKey && !envKey.includes("placeholder")) {
      apiKey = envKey
    }
  }

  return {
    apiKey,
    model: settings.geminiModel || "gemini-2.5-flash",
  }
}
