-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "customerBusinessName" TEXT,
ADD COLUMN     "customerDocument" TEXT,
ADD COLUMN     "documentType" TEXT NOT NULL DEFAULT 'BOLETA';

-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "smtpFromEmail" TEXT,
ADD COLUMN     "smtpHost" TEXT,
ADD COLUMN     "smtpPassEnc" TEXT,
ADD COLUMN     "smtpPort" INTEGER NOT NULL DEFAULT 587,
ADD COLUMN     "smtpUser" TEXT,
ADD COLUMN     "storeRuc" TEXT;
