-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "shippingCarrier" TEXT,
ADD COLUMN     "trackingNumber" TEXT;

-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "freeShippingThreshold" DECIMAL(10,2) NOT NULL DEFAULT 200.00,
ADD COLUMN     "olvaApiKeyEnc" TEXT,
ADD COLUMN     "olvaApiUrl" TEXT,
ADD COLUMN     "olvaBaseRate" DECIMAL(10,2) NOT NULL DEFAULT 18.00,
ADD COLUMN     "olvaClientCode" TEXT,
ADD COLUMN     "olvaEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "shalomApiKeyEnc" TEXT,
ADD COLUMN     "shalomApiUrl" TEXT,
ADD COLUMN     "shalomBaseRate" DECIMAL(10,2) NOT NULL DEFAULT 12.00,
ADD COLUMN     "shalomClientCode" TEXT,
ADD COLUMN     "shalomEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "standardShippingEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "standardShippingRate" DECIMAL(10,2) NOT NULL DEFAULT 15.00;
