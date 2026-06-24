-- AlterTable (IF NOT EXISTS: safe if columns were added via db:patch-systemconfig-normal-price-range first)
ALTER TABLE "SystemConfig" ADD COLUMN IF NOT EXISTS "normalMinProductPrice" DECIMAL(65, 30) NOT NULL DEFAULT 100;
ALTER TABLE "SystemConfig" ADD COLUMN IF NOT EXISTS "normalMaxProductPrice" DECIMAL(65, 30) NOT NULL DEFAULT 400;
