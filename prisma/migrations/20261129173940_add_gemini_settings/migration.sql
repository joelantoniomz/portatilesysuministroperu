-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "geminiApiKeyEnc" TEXT,
ADD COLUMN     "geminiModel" TEXT NOT NULL DEFAULT 'gemini-2.5-flash';
