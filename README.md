# DecorAdd

DecorAdd est une plateforme bilingue français/anglais pour créer et partager des vœux de Noël et du Nouvel An. Les participants choisissent un cadre, ajustent une photo ou une vidéo, donnent leur consentement, puis sauvegardent leur création dans leur espace cloud. Les créations consenties apparaissent sur le mur public.

## Démarrage

1. Copier `.env.example` vers `.env` et renseigner les identifiants Neon, les secrets de session et les trois variables Cloudinary.
2. Installer les dépendances avec `npm install`.
3. Initialiser le schéma avec `npx prisma migrate deploy`, générer le client avec `npx prisma generate`, puis charger les cadres par défaut avec `npm run db:seed`.
4. Lancer `npm run dev`.

Ne commitez jamais `.env`. Utilisez des secrets aléatoires distincts d’au moins 32 caractères pour `ADMIN_SESSION_SECRET` et `SESSION_SECRET`.

## Stockage Cloudinary

Configurez `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` et `CLOUDINARY_API_SECRET` dans `.env` et dans les variables du déploiement. L’API `/api/cloudinary/sign` vérifie la session participant ou administrateur, contrôle le type et la taille, puis signe les paramètres limités au dossier cible. Le navigateur envoie directement les créations JPG/MP4 (50 Mo maximum) et les cadres PNG (10 Mo maximum) vers l’endpoint `auto/upload` de Cloudinary; les fichiers ne transitent pas par les fonctions Vercel.

Après le téléversement, le serveur relit les métadonnées via l’API Cloudinary, vérifie le dossier, le format et la taille, puis enregistre `secure_url`, `public_id`, le type média et les octets dans Neon. Le quota est contrôlé à la signature puis réservé de façon atomique lors de l’enregistrement. Les médias sont livrés par URL CDN Cloudinary; toute personne possédant une URL de livraison peut y accéder. Le mur public utilise `f_auto,q_auto,w_800` et une miniature optimisée pour les vidéos.

Les anciennes ressources Vercel Blob ne sont pas copiées automatiquement. Avant d’appliquer la migration qui renomme `objectKey` en `publicId`, migrez les médias historiques vers Cloudinary et actualisez les URL et identifiants en base, ou archivez-les.

## Sessions et récupération

Au moment de la sauvegarde, le participant fournit un email et/ou un téléphone et accepte le consentement de campagne. Ces informations sont enregistrées avant l’upload. Les coordonnées sont validées côté navigateur **et** côté API : email complet (un `@`, un domaine et une extension valide, fournisseur connu ou professionnel, domaines jetables et fautes fréquentes refusés) et téléphone composé d’un indicatif pays puis d’un numéro national dont la longueur est vérifiée pour le pays choisi. Le numéro est stocké au format international `+indicatif…`.

Lors de la sauvegarde, le participant peut définir un **code PIN secret à 4 chiffres** (optionnel). Il est haché avec `scrypt` (sel aléatoire) et stocké dans `User.pinHash`; il n’est jamais renvoyé en clair. La session reste dans un cookie HttpOnly signé et sécurisé de 30 jours.

Sur `/mes-creations`, aucun code OTP n’est envoyé (ni Resend, ni Twilio) : l’utilisateur saisit l’email ou le téléphone utilisé lors de sa création, complété par son code PIN s’il en a défini un. Si le compte existe et que le PIN correspond (ou si aucun PIN n’a été défini), la session est créée immédiatement et ses créations s’affichent. Sinon, un message l’invite à créer son premier visuel avec un lien vers la galerie.

Dans l’éditeur, le formulaire de contact ne bloque plus un participant dont le compte existe déjà : `/api/auth/lead` retrouve le compte par email/téléphone, le reconnecte automatiquement (le code PIN est demandé uniquement si ce compte en est protégé) puis lance la génération ; si le contact est inconnu, un nouveau compte est créé dans la foulée. Un utilisateur déjà connecté ne revoit jamais ce formulaire : son média est généré directement. Le consentement de publication reste requis, et le message précise que le visuel pourra être supprimé à tout moment depuis « Mes créations » (la suppression y retire aussi la création du mur public).

L’administrateur utilise `ADMIN_EMAIL`, `ADMIN_PASSWORD` et `ADMIN_SESSION_SECRET`. `/admin` offre les statistiques, la modération des créations, la gestion des cadres (ajout, activation, suppression), la liste des participants, l’export CSV des contacts, ainsi que la boîte de réception des messages de contact/réclamation avec changement de statut et export CSV.

## Performance & sécurité (pic de lancement)

- **Cache public** : `/api/templates` et `/api/feed` sont mis en cache côté serveur (Data Cache Next, `unstable_cache`) et côté CDN (`Cache-Control: public, s-maxage=…, stale-while-revalidate=…`). La fiche d'un cadre (`/editor/[templateId]`) est également mise en cache avec le tag `templates`, invalidé automatiquement depuis l'admin lors d'un ajout, d'une activation ou d'une suppression de cadre.
- **Base de données** : client Prisma réutilisé entre les requêtes, `connection_limit=1`, `pool_timeout=10` et `connect_timeout=10` ajoutés automatiquement. Ne pas activer `pgbouncer=true` sur le pooler Neon (les requêtes restent bloquées : P1017/P2024). Pages admin limitées aux 200 dernières créations / 100 derniers messages / 60 derniers participants.
- **Sessions** : `/api/auth/session` valide uniquement le cookie signé (plus de requête base à chaque ouverture de l'éditeur). PIN hachés/vérifiés avec `scrypt` asynchrone.
- **Limitation de débit** (en mémoire, par IP ou utilisateur) : consentement 120/10 min, accès/PIN 120/10 min, contact 30/10 min, connexion admin 10/15 min, signatures de téléversement 40/10 min par utilisateur, finalisation 40/10 min, téléchargements 120/10 min. Middleware : toute requête API annonçant plus de 1 Mo est rejetée en 413.
- **En-têtes de sécurité** : CSP (en production), `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `X-Robots-Tag: noindex` sur `/api`, `poweredByHeader` désactivé. COOP/COEP conservés pour FFmpeg.wasm.
- **Images** : cache optimiseur porté à 30 jours, sortie WebP uniquement, tailles d'appareils ajustées.

## Google Analytics (GA4)

Renseignez `NEXT_PUBLIC_GA_ID` (identifiant de mesure `G-…`) dans `.env` et dans les variables du déploiement. Le composant `GoogleAnalytics` de `@next/third-parties` n’est rendu que lorsque cette variable est définie : aucun script tiers n’est chargé en développement local.

Les événements personnalisés sont envoyés par `trackEvent` (`app/lib/analytics.ts`), qui vérifie la présence de `window.gtag` avant d’appeler `gtag("event", …)` (aucune erreur si GA est bloqué ou absent) :

| Événement | Déclencheur | Paramètres |
| --- | --- | --- |
| `template_selected` | clic sur un cadre (accueil ou `/galerie`) | `template_id`, `template_title`, `category` |
| `lead_submitted` | consentement email/téléphone validé | `has_email`, `has_phone`, `has_pin`, `existing_account` |
| `creation_generated` | export sauvegardé sur Cloudinary/Neon | `media_type`, `template_title` |
| `creation_downloaded` | téléchargement depuis `/creation/[id]` | `media_type` |
| `social_share_clicked` | partage natif, WhatsApp, Facebook ou copie de lien | `platform`, `media_type` |
| `jkm_agency_clicked` | lien site, email ou téléphone JKM Conception dans le footer | `target` |

## Parcours

- `/` : accueil éditorial, sélection de cadres (bestsellers et nouveautés), mur public et aperçu des archives.
- `/galerie` : collection complète des cadres actifs avec recherche et filtres.
- `/editor/[templateId]` : éditeur Canvas 2D et capture du consentement.
- `/creation/[id]` : téléchargement et partage natif (si disponible), avec liens de secours.
- `/feed` : mur public trié du plus récent au plus ancien.
- `/mes-creations` : médias privés, jauge de stockage, suppression et accès direct par email/téléphone (code PIN optionnel).
- `/archives` : 227 photos souvenirs, visionneuse plein écran, téléchargement et pagination progressive.
- `/contact` : formulaire de contact/réclamation (nom, email et/ou téléphone validés, sujet, message) reçu directement dans le dashboard admin.
- `/admin` : tableau de bord privé, messages, modération, cadres et participants.

Les cadres festifs par défaut sont des SVG transparents originaux; l’administrateur peut ajouter ses propres PNG via le dashboard. `MediaRecorder` capture la vidéo dans le navigateur, puis FFmpeg.wasm la convertit en MP4 lorsque le navigateur produit du WebM. Le cœur FFmpeg est copié dans `public/ffmpeg` par les commandes `npm run dev` et `npm run build`.

## Messages de contact (migration)

La table `ContactMessage` est créée par la migration `20261211190000_contact_messages`. La migration `20261216180000_pin_access` ajoute `User.pinHash` et supprime l’ancienne table `LoginCode` (codes OTP). Si `npx prisma migrate deploy` ne peut pas joindre la base depuis un poste local, le script idempotent `node scripts/apply-contact-migration.js` crée la table, puis `npx prisma migrate resolve --applied 20261211190000_contact_messages` enregistre la migration comme appliquée.

## Validation et déploiement

Avant le déploiement, migrez les ressources Blob historiques, appliquez les migrations Prisma, chargez les cadres et renseignez les variables Cloudinary dans Vercel. Vérifiez ensuite `/`, les uploads directs signés, la sauvegarde, le mur public et le dashboard.
