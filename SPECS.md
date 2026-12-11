# Cahier des Charges Technique : Plateforme Communautaire "Decor-Add" (Campagne Noël & Nouvel An)

## 1. Contexte et Objectif du Projet
Faire évoluer le projet statique actuel (`index.html`, `script.js`, `style.css` utilisant Canvas 2D et FFmpeg WebAssembly) vers une application web full-stack hébergée sur **Vercel**.
L'application permet aux utilisateurs de personnaliser des photos ou vidéos avec des cadres festifs (Noël, Nouvel An), de les sauvegarder sur le cloud, de les partager sur leurs réseaux sociaux mobiles, et de les afficher dans un mur communautaire public.

## 2. Stack Technique Imposée
- **Framework :** Next.js 14+ (App Router, TypeScript, Tailwind CSS)
- **Base de données :** Neon (PostgreSQL Serverless) avec **Prisma ORM**
- **Stockage Cloud Médias :** Cloudinary (`cloudinary`) avec `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` et `CLOUDINARY_API_SECRET`, pour les cadres PNG et les créations (JPG/MP4).
- **Authentification :** Auth.js (NextAuth) ou système léger par session/JWT avec capture obligatoire des coordonnées.
- **Moteur Graphique (Existant à migrer) :** Conserver la logique client-side de `script.js` (Canvas 2D + FFmpeg.wasm) pour le rendu et l'export sans surcharger le serveur.

## 3. Règles Métier & Exigences Fonctionnelles

### A. Capture Obligatoire de Leads (Email / Téléphone) & Consentement
- Avant de pouvoir télécharger ou sauvegarder une création, l'utilisateur **doit obligatoirement** renseigner son **Email** et/ou son **Numéro de téléphone** (validation stricte : au moins un des deux champs requis, format valide).
- **Consentement Campagne :** Une case à cocher obligatoire stipulant que l'utilisateur accepte les conditions de la campagne et autorise la société à afficher et utiliser publiquement les visuels générés.
- Un compte/profil est automatiquement créé ou lié dans Neon via l'email/téléphone saisi pour permettre à l'utilisateur de retrouver son historique.

### B. Galerie de Templates & Éditeur Canvas (Client-Side)
- **Page d'accueil :** Grille présentant les templates actifs (Noël, Nouvel An, etc.).
- **Éditeur :**
  - Import photo ou vidéo depuis le téléphone/PC.
  - Contrôles existants : Zoom, Décalage X, Décalage Y.
  - Rendu en direct avec le cadre PNG transparent choisi.
  - Export local en `.jpg` (image) ou `.mp4` (vidéo via FFmpeg.wasm).
  - **Configuration critique :** Configurer les headers `Cross-Origin-Opener-Policy: same-origin` et `Cross-Origin-Embedder-Policy: require-corp` dans `next.config.mjs` pour maintenir la compatibilité FFmpeg WebAssembly.

### C. Stockage Cloud & Quotas par Utilisateur
- Dès que l'utilisateur sauvegarde son visuel, le navigateur l'envoie directement vers Cloudinary avec une signature générée par `/api/cloudinary/sign`; les fonctions Vercel n'acheminent pas les fichiers.
- **Gestion de quota :** Chaque utilisateur dispose d'une limite de stockage (ex: `50 Mo` par défaut, configurable en base).
- Avant tout upload, l'API vérifie `user.storageUsed + fileSize <= user.storageLimit`. Si dépassé, afficher une alerte invitant l'utilisateur à supprimer d'anciennes créations dans son espace "Mes Créations".
- **Espace "Mes Créations" :** Page permettant à l'utilisateur (identifié par son session cookie / email / téléphone) de revoir, re-télécharger ou supprimer ses fichiers (libérant ainsi son quota).

### D. Partage Mobile Natif vers les Réseaux Sociaux
- Sur l'écran de résultat (après génération), intégrer des boutons de partage direct optimisés mobile :
  1. **Bouton Partage Universel (`navigator.share`) :** Utilise l'API Web Share native du téléphone pour envoyer directement le **fichier image/vidéo** vers WhatsApp, Instagram Stories, TikTok, Facebook, Telegram, etc.
  2. **Boutons de repli (Fallback Desktop/Navigateurs anciens) :** Liens directs (`https://whatsapp.com...`, partage Facebook, copie du lien de la création).

### E. Feed Général (Mur Public de la Campagne)
- Page `/feed` (ou section principale) affichant en grille masonry/carrée toutes les dernières créations générées par les participants (images et aperçus vidéos).
- Chargement optimisé (pagination ou infinite scroll) trié par date décroissante.
- Puisque les utilisateurs signent le consentement de campagne, toutes les créations valides apparaissent sur le feed (sauf si masquées par l'admin).

### F. Dashboard Administrateur (`/admin`)
- Route protégée accessible uniquement par l'administrateur (via variable d'environnement `ADMIN_EMAIL` ou rôle `ADMIN` en base).
- **Statistiques en temps réel :**
  - Nombre total de photos/vidéos générées.
  - Nombre total de téléchargements et partages.
  - Nombre total de leads capturés (emails / téléphones) avec bouton **Export CSV** des contacts.
  - Espace stockage total utilisé sur le cloud.
- **Vision Globale & Modération :**
  - L'admin voit **absolument toutes les créations** (même celles masquées du feed public).
  - Bouton pour masquer/afficher une création sur le feed public ou la supprimer définitivement de Cloudinary.
- **Gestion des Templates :** Formulaire pour uploader de nouveaux cadres PNG transparents (Noël/Nouvel An), définir leur nom, catégorie, et les activer/désactiver.

## 4. Modèle de Données Prisma (Pour Neon PostgreSQL)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String     @id @default(cuid())
  email         String?    @unique
  phone         String?    @unique
  consentGiven  Boolean    @default(false)
  consentDate   DateTime?
  role          Role       @default(USER)
  storageUsed   Int        @default(0) // en octets
  storageLimit  Int        @default(52428800) // 50 Mo par défaut
  creations     Creation[]
  createdAt     DateTime   @default(now())
}

model Template {
  id         String     @id @default(cuid())
  title      String
  category   String     // ex: "Noël", "Nouvel An"
  overlayUrl String     // secure_url Cloudinary du PNG
  publicId   String?    @unique
  fileSize   Int        @default(0) // octets
  isActive   Boolean    @default(true)
  creations  Creation[]
  createdAt  DateTime   @default(now())
}

model Creation {
  id            String    @id @default(cuid())
  userId        String
  user          User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  templateId    String
  template      Template  @relation(fields: [templateId], references: [id])
  mediaUrl      String    // secure_url Cloudinary du fichier
  publicId      String?   @unique
  mediaType     MediaType // IMAGE ou VIDEO
  fileSize      Int       // taille en octets
  isPublic      Boolean   @default(true)
  downloadCount Int       @default(1)
  shareCount    Int       @default(0)
  createdAt     DateTime  @default(now())
}

enum Role {
  USER
  ADMIN
}

enum MediaType {
  IMAGE
  VIDEO
}
```

## 5. Instructions d'Exécution pour Copilot
1. Analyse les fichiers existants (`index.html`, `script.js`, `style.css`, `vercel.json`) pour extraire toute la logique de manipulation Canvas et FFmpeg.
2. Initialise la structure Next.js (App Router) avec Prisma et le schéma ci-dessus.
3. Crée les routes API (`/api/auth/lead`, `/api/cloudinary/sign`, `/api/creations`, `/api/admin/stats`, `/api/admin/templates`).
4. Refactorise l'éditeur en composant React `<MediaEditor />` avec modale de capture Email/Téléphone + Consentement avant l'export final.
5. Implémente le composant de partage mobile natif (`navigator.share` avec `files: [generatedFile]`).
6. Crée les pages `/feed`, `/my-creations` et `/admin` (avec export CSV des emails/téléphones).
