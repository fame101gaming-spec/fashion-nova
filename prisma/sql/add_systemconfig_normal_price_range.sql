-- Idempotent patch for SystemConfig normal-tier product price range.
-- Normal-tier evaluators (balance < highBalanceThreshold) should only see
-- products priced inside [normalMinProductPrice, normalMaxProductPrice].
-- Safe to run multiple times.

ALTER TABLE "SystemConfig"
  ADD COLUMN IF NOT EXISTS "normalMinProductPrice" DECIMAL(65, 30) NOT NULL DEFAULT 100;

ALTER TABLE "SystemConfig"
  ADD COLUMN IF NOT EXISTS "normalMaxProductPrice" DECIMAL(65, 30) NOT NULL DEFAULT 400;
