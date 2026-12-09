# DecorAdd

DecorAdd est une plateforme bilingue français/anglais pour créer et partager des vœux de Noël et du Nouvel An. Les participants choisissent un cadre, ajustent une photo ou une vidéo, donnent leur consentement, puis sauvegardent leur création dans leur espace cloud. Les créations consenties apparaissent sur le mur public.

## Démarrage

1. Copier `.env.example` vers `.env` et renseigner les identifiants Neon, les secrets de session et les clés du bucket Cloudflare R2.
2. Installer les dépendances avec `npm install`.
3. Initialiser le schéma avec `npx prisma migrate deploy`, générer le client avec `npx prisma generate`, puis charger les cadres par défaut avec `npm run db:seed`.
4. Lancer `npm run dev`.

Ne commitez jamais `.env`. Utilisez des secrets aléatoires distincts d’au moins 32 caractères pour `ADMIN_SESSION_SECRET` et `SESSION_SECRET`.

## Stockage Cloudflare R2

L’application envoie les médias directement vers R2 via des URL pré-signées. Le serveur n’a pas à recevoir les fichiers dans les fonctions Vercel; les créations sont limitées à 50 Mo par participant. L’administration accepte des cadres PNG transparents de 10 Mo maximum.

Créez un bucket R2 privé et une clé API limitée à ce bucket. Configurez la politique CORS du bucket avec l’origine exacte de l’application (développement et production), les méthodes `GET`, `HEAD` et `PUT`, et les en-têtes autorisés `*`. Les requêtes directes vers R2 sont nécessaires pour l’upload et le partage mobile. Les URL de consultation sont signées et de courte durée.

## Sessions et récupération

Le consentement et les coordonnées sont enregistrés avant la première création. La session du participant est stockée dans un cookie HttpOnly signé. La récupération sur un autre appareil vérifie un code à usage unique envoyé à l’adresse ou au numéro déjà enregistré.

- Email : configurer `RESEND_API_KEY` et `RECOVERY_EMAIL_FROM`.
- SMS : configurer `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` et `TWILIO_FROM_NUMBER`.

L’administrateur utilise `ADMIN_EMAIL`, `ADMIN_PASSWORD` et `ADMIN_SESSION_SECRET`. `/admin` offre les statistiques, l’export CSV, la modération et l’ajout/activation des cadres PNG.

## Parcours

- `/` : galerie de cadres, création, aperçu des derniers médias publics.
- `/editor/[templateId]` : éditeur Canvas 2D et capture du consentement.
- `/creation/[id]` : téléchargement et partage natif (si disponible), avec liens de secours.
- `/feed` : mur public trié du plus récent au plus ancien.
- `/mes-creations` : médias privés, jauge de stockage, suppression et récupération sécurisée.
- `/admin` : tableau de bord privé et gestion des cadres.

Les cadres festifs par défaut sont des SVG transparents originaux; l’administrateur peut ajouter ses propres PNG via le dashboard. `MediaRecorder` capture la vidéo dans le navigateur, puis FFmpeg.wasm la convertit en MP4 lorsque le navigateur produit du WebM. Le cœur FFmpeg est copié dans `public/ffmpeg` par les commandes `npm run dev` et `npm run build`.

## Validation et déploiement

Avant le déploiement, appliquer les migrations, charger les cadres, renseigner les variables Vercel et configurer le CORS R2 pour les origines de production. Vérifier ensuite `/`, l’upload direct, la sauvegarde, le mur public et le dashboard.
