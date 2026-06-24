-- Member forgot-password requests (manual admin resolution)
CREATE TABLE "MemberPasswordResetRequest" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Pending',
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "resolvedById" TEXT,

    CONSTRAINT "MemberPasswordResetRequest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "MemberPasswordResetRequest_email_idx" ON "MemberPasswordResetRequest"("email");
CREATE INDEX "MemberPasswordResetRequest_status_idx" ON "MemberPasswordResetRequest"("status");

ALTER TABLE "MemberPasswordResetRequest" ADD CONSTRAINT "MemberPasswordResetRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
