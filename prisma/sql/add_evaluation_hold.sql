-- Idempotent: EvaluationHold for General evaluation temporary reserve
CREATE TABLE IF NOT EXISTS "EvaluationHold" (
    "userId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "heldAmount" DECIMAL(65,30) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "EvaluationHold_pkey" PRIMARY KEY ("userId")
);

DO $$ BEGIN
  ALTER TABLE "EvaluationHold" ADD CONSTRAINT "EvaluationHold_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
