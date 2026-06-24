ALTER INDEX "MemberPasswordResetRequest_email_idx" RENAME TO "MemberPasswordResetRequest_submittedIdentifier_idx";
ALTER TABLE "MemberPasswordResetRequest" RENAME COLUMN "email" TO "submittedIdentifier";
