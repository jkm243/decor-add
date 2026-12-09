ALTER TABLE "Template"
ADD COLUMN "slug" TEXT NOT NULL DEFAULT '',
ADD COLUMN "description" TEXT NOT NULL DEFAULT '',
ADD COLUMN "objectKey" TEXT;

UPDATE "Template"
SET
  "slug" = 'legacy-' || "id",
  "title" = CASE WHEN "overlayUrl" = '/decor-flyer.png' THEN 'Cadre archivé' ELSE "title" END,
  "category" = CASE WHEN "overlayUrl" = '/decor-flyer.png' THEN 'Archives' ELSE "category" END,
  "isActive" = CASE WHEN "overlayUrl" = '/decor-flyer.png' THEN false ELSE "isActive" END;

ALTER TABLE "Template" ALTER COLUMN "slug" DROP DEFAULT;
ALTER TABLE "Creation"
ADD COLUMN "objectKey" TEXT,
ALTER COLUMN "downloadCount" SET DEFAULT 0;

CREATE UNIQUE INDEX "Template_slug_key" ON "Template"("slug");
CREATE UNIQUE INDEX "Template_objectKey_key" ON "Template"("objectKey");
CREATE INDEX "Template_isActive_createdAt_idx" ON "Template"("isActive", "createdAt");
CREATE UNIQUE INDEX "Creation_objectKey_key" ON "Creation"("objectKey");
CREATE INDEX "Creation_isPublic_createdAt_idx" ON "Creation"("isPublic", "createdAt");
CREATE INDEX "Creation_userId_createdAt_idx" ON "Creation"("userId", "createdAt");

CREATE TABLE "LoginCode" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LoginCode_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "LoginCode_userId_createdAt_idx" ON "LoginCode"("userId", "createdAt");
ALTER TABLE "LoginCode" ADD CONSTRAINT "LoginCode_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
