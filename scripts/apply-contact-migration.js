/**
 * Applique la table des messages de contact quand `prisma migrate` ne peut pas
 * joindre la base depuis un poste local (réseau/SSL). Idempotent : relancer le
 * script ne casse rien si la table existe déjà.
 *
 * Usage : node scripts/apply-contact-migration.js
 */
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const statements = [
  `DO $$ BEGIN
     CREATE TYPE "MessageStatus" AS ENUM ('NEW', 'IN_PROGRESS', 'RESOLVED');
   EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
  `CREATE TABLE IF NOT EXISTS "ContactMessage" (
     "id" TEXT NOT NULL,
     "name" TEXT NOT NULL,
     "email" TEXT,
     "phone" TEXT,
     "subject" TEXT NOT NULL,
     "message" TEXT NOT NULL,
     "status" "MessageStatus" NOT NULL DEFAULT 'NEW',
     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
     "handledAt" TIMESTAMP(3),
     CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
   );`,
  `CREATE INDEX IF NOT EXISTS "ContactMessage_status_createdAt_idx"
     ON "ContactMessage"("status", "createdAt");`,
];

async function main() {
  for (const statement of statements) {
    await prisma.$executeRawUnsafe(statement);
  }
  await prisma.$queryRawUnsafe('SELECT COUNT(*) FROM "ContactMessage"');
  console.log("ContactMessage table ready.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
