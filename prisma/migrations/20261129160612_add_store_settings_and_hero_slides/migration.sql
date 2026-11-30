-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "paymentReference" TEXT;

-- CreateTable
CREATE TABLE "store_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "storeName" TEXT NOT NULL DEFAULT 'BasicTechShop',
    "storeEmail" TEXT NOT NULL DEFAULT 'info@basictechshop.com',
    "storePhone" TEXT NOT NULL DEFAULT '+51 999 888 777',
    "storeAddress" TEXT NOT NULL DEFAULT 'Av. Tecnologia 123, Lima',
    "storeDescription" TEXT NOT NULL DEFAULT 'Tu tienda de tecnologia de confianza',
    "timezone" TEXT NOT NULL DEFAULT 'america-lima',
    "currency" TEXT NOT NULL DEFAULT 'pen',
    "stripeEnabled" BOOLEAN NOT NULL DEFAULT true,
    "stripePublicKey" TEXT,
    "stripeSecretKeyEnc" TEXT,
    "mercadoPagoEnabled" BOOLEAN NOT NULL DEFAULT false,
    "mercadoPagoPublicKey" TEXT,
    "mercadoPagoTokenEnc" TEXT,
    "bankTransferEnabled" BOOLEAN NOT NULL DEFAULT true,
    "bankTransferInfo" JSONB,
    "digitalWalletEnabled" BOOLEAN NOT NULL DEFAULT true,
    "digitalWalletInfo" JSONB,
    "cashOnDeliveryEnabled" BOOLEAN NOT NULL DEFAULT true,
    "cashOnDeliveryInfo" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hero_slides" (
    "id" TEXT NOT NULL,
    "badge" TEXT NOT NULL DEFAULT 'Destacado',
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "cta" TEXT NOT NULL DEFAULT 'Ver Productos',
    "href" TEXT NOT NULL DEFAULT '/products',
    "gradient" TEXT NOT NULL DEFAULT 'from-violet-900 via-purple-900 to-slate-900',
    "image" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hero_slides_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "hero_slides_order_idx" ON "hero_slides"("order");
