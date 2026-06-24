-- Idempotent: evaluation batch fields on User and Order
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "evaluationBatchId" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "batchNextSlot" INTEGER NOT NULL DEFAULT 1;

ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "evaluationSlot" INTEGER;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "evaluationBatchId" TEXT;
