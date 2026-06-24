-- Idempotent: member forgot-password request queue (email / username / phone).
CREATE TABLE IF NOT EXISTS "MemberPasswordResetRequest" (
    "id" TEXT NOT NULL,
    "submittedIdentifier" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "resolvedById" TEXT,
    CONSTRAINT "MemberPasswordResetRequest_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "MemberPasswordResetRequest_submittedIdentifier_idx" ON "MemberPasswordResetRequest"("submittedIdentifier");
CREATE INDEX IF NOT EXISTS "MemberPasswordResetRequest_status_idx" ON "MemberPasswordResetRequest"("status");
DO $$ BEGIN
  ALTER TABLE "MemberPasswordResetRequest"
    ADD CONSTRAINT "MemberPasswordResetRequest_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
