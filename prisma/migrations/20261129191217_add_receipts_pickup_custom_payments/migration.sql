-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "deliveryType" TEXT NOT NULL DEFAULT 'SHIPPING',
ADD COLUMN     "paymentDate" TEXT,
ADD COLUMN     "paymentOperationCode" TEXT,
ADD COLUMN     "paymentReceiptUrl" TEXT;

-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "customPaymentMethods" JSONB,
ADD COLUMN     "pagoEfectivoEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "pagoEfectivoInfo" TEXT,
ADD COLUMN     "storePickupEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "storePickupInfo" TEXT;
