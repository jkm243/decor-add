-- Accès direct aux créations : code PIN optionnel, plus de codes OTP.
-- AddColumn
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "pinHash" TEXT;

-- DropTable
DROP TABLE IF EXISTS "LoginCode";
