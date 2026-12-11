DROP INDEX "Template_objectKey_key";
ALTER TABLE "Template" RENAME COLUMN "objectKey" TO "publicId";
ALTER TABLE "Template" ADD COLUMN "fileSize" INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX "Template_publicId_key" ON "Template"("publicId");

DROP INDEX "Creation_objectKey_key";
ALTER TABLE "Creation" RENAME COLUMN "objectKey" TO "publicId";
CREATE UNIQUE INDEX "Creation_publicId_key" ON "Creation"("publicId");
