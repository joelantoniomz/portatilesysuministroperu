import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { decryptSecret, encryptSecret, maskSecret } from "@/lib/crypto"
import {
  DEFAULT_BANK_TRANSFER_INFO,
  DEFAULT_CASH_ON_DELIVERY_INFO,
  DEFAULT_DIGITAL_WALLET_INFO,
  DEFAULT_PAGO_EFECTIVO_INFO,
  DEFAULT_STORE_PICKUP_INFO,
  DEFAULT_HOME_PROMOS,
  getOrCreateStoreSettings,
} from "@/lib/store-settings"

async function requireAdmin() {
  const session = await auth()
  if (!session?.user || session.user.role !== "ADMIN") {
    return null
  }
  return session
}

export async function GET() {
  try {
    const session = await requireAdmin()
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const settings = await getOrCreateStoreSettings()

    const stripeDecrypted = settings.stripeSecretKeyEnc
      ? decryptSecret(settings.stripeSecretKeyEnc)
      : null
    const mpDecrypted = settings.mercadoPagoTokenEnc
      ? decryptSecret(settings.mercadoPagoTokenEnc)
      : null
    const geminiDecrypted = settings.geminiApiKeyEnc
      ? decryptSecret(settings.geminiApiKeyEnc)
      : null
    const olvaDecrypted = settings.olvaApiKeyEnc
      ? decryptSecret(settings.olvaApiKeyEnc)
      : null
    const shalomDecrypted = settings.shalomApiKeyEnc
      ? decryptSecret(settings.shalomApiKeyEnc)
      : null
    const smtpDecrypted = settings.smtpPassEnc
      ? decryptSecret(settings.smtpPassEnc)
      : null

    const envStripe =
      process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes("placeholder")
        ? process.env.STRIPE_SECRET_KEY
        : null
    const envMp =
      process.env.MERCADOPAGO_ACCESS_TOKEN &&
      !process.env.MERCADOPAGO_ACCESS_TOKEN.includes("placeholder")
        ? process.env.MERCADOPAGO_ACCESS_TOKEN
        : null
    const envGemini =
      process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes("placeholder")
        ? process.env.GEMINI_API_KEY
        : null

    return NextResponse.json({
      storeName: settings.storeName,
      storeEmail: settings.storeEmail,
      storePhone: settings.storePhone,
      storeAddress: settings.storeAddress,
      storeDescription: settings.storeDescription,
      timezone: settings.timezone,
      currency: settings.currency,
      stripeEnabled: settings.stripeEnabled,
      stripePublicKey: settings.stripePublicKey || "",
      hasStripeSecret: Boolean(stripeDecrypted || envStripe),
      stripeSecretMasked: maskSecret(stripeDecrypted || envStripe),
      mercadoPagoEnabled: settings.mercadoPagoEnabled,
      mercadoPagoPublicKey: settings.mercadoPagoPublicKey || "",
      hasMercadoPagoToken: Boolean(mpDecrypted || envMp),
      mercadoPagoTokenMasked: maskSecret(mpDecrypted || envMp),
      bankTransferEnabled: settings.bankTransferEnabled,
      bankTransferInfo: settings.bankTransferInfo ?? DEFAULT_BANK_TRANSFER_INFO,
      digitalWalletEnabled: settings.digitalWalletEnabled,
      digitalWalletInfo: settings.digitalWalletInfo ?? DEFAULT_DIGITAL_WALLET_INFO,
      cashOnDeliveryEnabled: settings.cashOnDeliveryEnabled,
      cashOnDeliveryInfo: settings.cashOnDeliveryInfo ?? DEFAULT_CASH_ON_DELIVERY_INFO,
      storePickupEnabled: settings.storePickupEnabled,
      storePickupInfo: settings.storePickupInfo ?? DEFAULT_STORE_PICKUP_INFO,
      pagoEfectivoEnabled: settings.pagoEfectivoEnabled,
      pagoEfectivoInfo: settings.pagoEfectivoInfo ?? DEFAULT_PAGO_EFECTIVO_INFO,
      customPaymentMethods: Array.isArray(settings.customPaymentMethods)
        ? settings.customPaymentMethods
        : [],
      hasGeminiKey: Boolean(geminiDecrypted || envGemini),
      geminiKeyMasked: maskSecret(geminiDecrypted || envGemini),
      geminiModel: settings.geminiModel || "gemini-2.5-flash",
      standardShippingEnabled: settings.standardShippingEnabled,
      standardShippingRate: Number(settings.standardShippingRate),
      freeShippingThreshold: Number(settings.freeShippingThreshold),
      olvaEnabled: settings.olvaEnabled,
      olvaApiUrl: settings.olvaApiUrl || "",
      olvaClientCode: settings.olvaClientCode || "",
      olvaBaseRate: Number(settings.olvaBaseRate),
      hasOlvaKey: Boolean(olvaDecrypted),
      olvaKeyMasked: maskSecret(olvaDecrypted),
      shalomEnabled: settings.shalomEnabled,
      shalomApiUrl: settings.shalomApiUrl || "",
      shalomClientCode: settings.shalomClientCode || "",
      shalomBaseRate: Number(settings.shalomBaseRate),
      hasShalomKey: Boolean(shalomDecrypted),
      shalomKeyMasked: maskSecret(shalomDecrypted),
      storeRuc: settings.storeRuc || "",
      smtpHost: settings.smtpHost || "",
      smtpPort: settings.smtpPort || 587,
      smtpUser: settings.smtpUser || "",
      smtpFromEmail: settings.smtpFromEmail || "",
      hasSmtpPass: Boolean(smtpDecrypted || process.env.SMTP_PASS),
      smtpPassMasked: maskSecret(smtpDecrypted || process.env.SMTP_PASS),
      homePromos: settings.homePromos ?? DEFAULT_HOME_PROMOS,
    })
  } catch (error) {
    console.error("Error fetching admin settings:", error)
    return NextResponse.json(
      { error: "Error al cargar la configuración" },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await requireAdmin()
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 403 })
    }

    const body = await request.json()
    await getOrCreateStoreSettings()

    const updateData: Record<string, unknown> = {}

    if (typeof body.storeName === "string") updateData.storeName = body.storeName
    if (typeof body.storeEmail === "string") updateData.storeEmail = body.storeEmail
    if (typeof body.storePhone === "string") updateData.storePhone = body.storePhone
    if (typeof body.storeAddress === "string") updateData.storeAddress = body.storeAddress
    if (typeof body.storeDescription === "string")
      updateData.storeDescription = body.storeDescription
    if (typeof body.timezone === "string") updateData.timezone = body.timezone
    if (typeof body.currency === "string") updateData.currency = body.currency

    if (typeof body.stripeEnabled === "boolean")
      updateData.stripeEnabled = body.stripeEnabled
    if (typeof body.stripePublicKey === "string")
      updateData.stripePublicKey = body.stripePublicKey.trim() || null
    if (typeof body.stripeSecretKey === "string" && body.stripeSecretKey.trim()) {
      updateData.stripeSecretKeyEnc = encryptSecret(body.stripeSecretKey.trim())
    }
    if (body.clearStripeSecret === true) {
      updateData.stripeSecretKeyEnc = null
    }

    if (typeof body.mercadoPagoEnabled === "boolean")
      updateData.mercadoPagoEnabled = body.mercadoPagoEnabled
    if (typeof body.mercadoPagoPublicKey === "string")
      updateData.mercadoPagoPublicKey = body.mercadoPagoPublicKey.trim() || null
    if (typeof body.mercadoPagoAccessToken === "string" && body.mercadoPagoAccessToken.trim()) {
      updateData.mercadoPagoTokenEnc = encryptSecret(body.mercadoPagoAccessToken.trim())
    }
    if (body.clearMercadoPagoToken === true) {
      updateData.mercadoPagoTokenEnc = null
    }

    if (typeof body.bankTransferEnabled === "boolean")
      updateData.bankTransferEnabled = body.bankTransferEnabled
    if (body.bankTransferInfo && typeof body.bankTransferInfo === "object")
      updateData.bankTransferInfo = body.bankTransferInfo

    if (typeof body.digitalWalletEnabled === "boolean")
      updateData.digitalWalletEnabled = body.digitalWalletEnabled
    if (body.digitalWalletInfo && typeof body.digitalWalletInfo === "object")
      updateData.digitalWalletInfo = body.digitalWalletInfo

    if (typeof body.cashOnDeliveryEnabled === "boolean")
      updateData.cashOnDeliveryEnabled = body.cashOnDeliveryEnabled
    if (typeof body.cashOnDeliveryInfo === "string")
      updateData.cashOnDeliveryInfo = body.cashOnDeliveryInfo

    if (typeof body.storePickupEnabled === "boolean")
      updateData.storePickupEnabled = body.storePickupEnabled
    if (typeof body.storePickupInfo === "string")
      updateData.storePickupInfo = body.storePickupInfo

    if (typeof body.pagoEfectivoEnabled === "boolean")
      updateData.pagoEfectivoEnabled = body.pagoEfectivoEnabled
    if (typeof body.pagoEfectivoInfo === "string")
      updateData.pagoEfectivoInfo = body.pagoEfectivoInfo

    if (Array.isArray(body.customPaymentMethods))
      updateData.customPaymentMethods = body.customPaymentMethods

    if (typeof body.geminiApiKey === "string" && body.geminiApiKey.trim()) {
      updateData.geminiApiKeyEnc = encryptSecret(body.geminiApiKey.trim())
    }
    if (body.clearGeminiKey === true) {
      updateData.geminiApiKeyEnc = null
    }
    if (typeof body.geminiModel === "string" && body.geminiModel.trim()) {
      updateData.geminiModel = body.geminiModel.trim()
    }

    if (typeof body.standardShippingEnabled === "boolean")
      updateData.standardShippingEnabled = body.standardShippingEnabled
    if (typeof body.standardShippingRate === "number" && body.standardShippingRate >= 0)
      updateData.standardShippingRate = body.standardShippingRate
    if (typeof body.freeShippingThreshold === "number" && body.freeShippingThreshold >= 0)
      updateData.freeShippingThreshold = body.freeShippingThreshold

    if (typeof body.olvaEnabled === "boolean")
      updateData.olvaEnabled = body.olvaEnabled
    if (typeof body.olvaApiUrl === "string")
      updateData.olvaApiUrl = body.olvaApiUrl.trim() || null
    if (typeof body.olvaClientCode === "string")
      updateData.olvaClientCode = body.olvaClientCode.trim() || null
    if (typeof body.olvaBaseRate === "number" && body.olvaBaseRate >= 0)
      updateData.olvaBaseRate = body.olvaBaseRate
    if (typeof body.olvaApiKey === "string" && body.olvaApiKey.trim()) {
      updateData.olvaApiKeyEnc = encryptSecret(body.olvaApiKey.trim())
    }

    if (typeof body.shalomEnabled === "boolean")
      updateData.shalomEnabled = body.shalomEnabled
    if (typeof body.shalomApiUrl === "string")
      updateData.shalomApiUrl = body.shalomApiUrl.trim() || null
    if (typeof body.shalomClientCode === "string")
      updateData.shalomClientCode = body.shalomClientCode.trim() || null
    if (typeof body.shalomBaseRate === "number" && body.shalomBaseRate >= 0)
      updateData.shalomBaseRate = body.shalomBaseRate
    if (typeof body.shalomApiKey === "string" && body.shalomApiKey.trim()) {
      updateData.shalomApiKeyEnc = encryptSecret(body.shalomApiKey.trim())
    }

    if (typeof body.storeRuc === "string")
      updateData.storeRuc = body.storeRuc.trim() || null
    if (typeof body.smtpHost === "string")
      updateData.smtpHost = body.smtpHost.trim() || null
    if (typeof body.smtpPort === "number" && body.smtpPort > 0)
      updateData.smtpPort = body.smtpPort
    if (typeof body.smtpUser === "string")
      updateData.smtpUser = body.smtpUser.trim() || null
    if (typeof body.smtpFromEmail === "string")
      updateData.smtpFromEmail = body.smtpFromEmail.trim() || null
    if (typeof body.smtpPass === "string" && body.smtpPass.trim()) {
      updateData.smtpPassEnc = encryptSecret(body.smtpPass.trim())
    }
    if (body.homePromos && typeof body.homePromos === "object") {
      updateData.homePromos = body.homePromos
    }

    const updated = await prisma.storeSettings.update({
      where: { id: "default" },
      data: updateData,
    })

    return NextResponse.json({
      success: true,
      stripeEnabled: updated.stripeEnabled,
      mercadoPagoEnabled: updated.mercadoPagoEnabled,
      bankTransferEnabled: updated.bankTransferEnabled,
      digitalWalletEnabled: updated.digitalWalletEnabled,
      cashOnDeliveryEnabled: updated.cashOnDeliveryEnabled,
    })
  } catch (error) {
    console.error("Error updating admin settings:", error)
    return NextResponse.json(
      { error: "Error al guardar la configuración" },
      { status: 500 }
    )
  }
}
