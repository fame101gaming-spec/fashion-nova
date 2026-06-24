-- Idempotent: upper bound for high-balance random General product prices (see highBalanceRandomGeneralPriceWhere).
ALTER TABLE "SystemConfig"
  ADD COLUMN IF NOT EXISTS "highBalanceGeneralMaxProductPrice" DECIMAL(65, 30) NOT NULL DEFAULT 25000;
