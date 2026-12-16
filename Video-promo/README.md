# DecorAdd — Vidéo de lancement (45 s)

Projet HyperFrames (HTML + GSAP + FFmpeg) : 1920×1080 à 30 fps, 45 s (1350 frames), 5 scènes.

## Livrables

- `renders/decor-add-promo-16x9.mp4` — master 16:9 (1920×1080, 30 fps, AAC, 45 s)
- `renders/decor-add-promo-9x16.mp4` — déclinaison 9:16 (1080×1920) dérivée du master

## Structure

- `index.html` — composition racine : variables, fond soyeux animé, hôtes des 5 scènes, musique (`assets/music.m4a`, fondu entrant 1 s, fondu sortant 2 s)
- `compositions/s1-heritage.html` — 0:00–0:09 archives 2017→2021 + texte machine à écrire
- `compositions/s2-choc.html` — 0:09–0:15 balayage doré, PLUS BEAU. / PLUS RAPIDE. / EN DIRECT., logo DECOR-ADD 2026
- `compositions/s3-demo.html` — 0:15–0:30 phone mockup 3D + curseur : galerie, éditeur photo/vidéo, sauvegarde cloud et partage
- `compositions/s4-wall.html` — 0:30–0:38 mur infini multi-colonnes + bandeau « REJOINS LE MUR OFFICIEL DE LA CAMPAGNE »
- `compositions/s5-cta.html` — 0:38–0:42 CTA crème + barre d'adresse `decor-add.com`, 0:42–0:45 signature JKM Conception

## Variables de configuration

- `siteUrl` (sur la scène 5, défaut `decor-add.com`) : adresse affichée dans la barre d'adresse.
- `format` (sur la racine, valeurs `16:9` / `9:16`) : format d'export visé. Le master HyperFrames est en 16:9 ; la version 9:16 est dérivée du master avec un habillage bordeaux `#420C0E`.

## Regénérer

```bash
npx hyperframes check          # lint + runtime + layout + contraste
npx hyperframes render --quality looks -o renders/decor-add-promo-16x9.mp4
```

La version 9:16 se régénère depuis le master :

```bash
ffmpeg -i renders/decor-add-promo-16x9.mp4 -vf "scale=1080:-2,pad=1080:1920:0:(oh-ih)/2:color=0x420c0e" -c:v libx264 -preset medium -crf 18 -c:a copy -movflags +faststart renders/decor-add-promo-9x16.mp4
```

## Notes sur les assets

- Les cadres de la galerie du téléphone viennent de `assets/cadres/` (vrais PNG 1080×1920) et les aperçus de l'éditeur / du cloud sont les vraies créations traitées de `assets/exemples resultats/` (`blob (2).jpg`, `blob (3).jpg`).
- `assets/ui/` était vide : l'interface du téléphone (galerie, éditeur, sauvegarde cloud) a été reconstruite en HTML/CSS avec les vrais cadres, les vraies couleurs et la police Manrope, plutôt que des captures inventées.
- `assets/archives/` ne contenait pas de fichiers nommés 2017/2019 : les photos d'archives disponibles (Noel, 2018, 2021) portent les badges 2017, 2018, 2019 et 2021.
- La piste fournie est `assets/music.m4a` (aucun `music.mp3`).
- Le lien final utilisé dans la vidéo est `decor-add.com` (paramètre `siteUrl`).
