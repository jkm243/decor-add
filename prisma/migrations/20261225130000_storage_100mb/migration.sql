-- Chaque compte passe de 50 Mo à 100 Mo de stockage.
ALTER TABLE "User" ALTER COLUMN "storageLimit" SET DEFAULT 104857600;

-- Les comptes existants encore au quota par défaut de 50 Mo passent à 100 Mo.
UPDATE "User" SET "storageLimit" = 104857600 WHERE "storageLimit" = 52428800;
