-- Allow normal-tier evaluations from $50 (matches MIN_EVALUATION_BALANCE).
UPDATE "SystemConfig"
SET "normalMinProductPrice" = 50
WHERE id = 'main' AND "normalMinProductPrice" > 50;
