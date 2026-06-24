-- Idempotent: safe to run multiple times.
-- Fixes Prisma P2022 when schema has User.email / passwordResetToken / passwordResetExpires but DB does not.
-- Run: DATABASE_URL="..." npm run db:patch-user-columns
-- Or paste into Neon / psql.

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "email" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "passwordResetToken" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "passwordResetExpires" TIMESTAMP(3);

CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");
