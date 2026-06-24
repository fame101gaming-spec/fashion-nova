-- Cap for high-balance random General: min(balance - ε, this value). Default keeps large wallets sensible.
ALTER TABLE "SystemConfig" ADD COLUMN IF NOT EXISTS "highBalanceGeneralMaxProductPrice" DECIMAL(65, 30) NOT NULL DEFAULT 25000;
