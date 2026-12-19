# DecorAdd — Reel facecam 9:16 (25 s)

Montage vertical 1080×1920, 30 fps, 25 s (750 frames) : rush facecam + overlays promo + écran de fin JKM Conception.

## Livrable

- `renders/decor-add-reel-9x16.mp4` — 1080×1920, 30 fps, 25,0 s, H.264 + AAC

## Structure

- `index.html` — racine 1080×1920, 25 s : 3 hôtes de scènes + 2 pistes musique
  - `music-bed` : `assets/music.mp3` à **15 %** de 0 à 21 s (sous la voix)
  - `music-outro` : même piste à **100 %** de 21 à 25 s (fondu sortant 1,6 s)
- `compositions/reel.html` — 0:00 → 0:21
  - `assets/facecam-tracked.mp4` : rush recadré en 1080×1920 avec **suivi du visage** (YuNet/OpenCV, voir `scripts/track_facecam.py`), audio d'origine à 100 %
  - vignettes bordeaux `#420C0E` haut/bas pour la lisibilité
  - pilule `✦ DECOR-ADD 2026` (0–21 s)
  - 0:00–0:05 : « CETTE ANNÉE ON TAPE ENCORE PLUS FORT »
  - 0:05–0:09,7 : cartes archives 2017/2018/2019/2021 en cascade, sortie à 0:09
  - 0:11–0:16 : mockup téléphone (galerie + éditeur avec vraie création traitée), flash doré + « Sauvegardé dans le cloud » + icônes WhatsApp / Instagram / TikTok à 0:15
  - 0:16–0:21 : `100 % EN DIRECT • SANS ATTENDRE` + barre d'adresse animée `decor-add.com`
- `compositions/outro-cta.html` — 0:21 → 0:23 : fond crème, **CRÉE TON VISUEL GRATUITEMENT**, `decor-add.com`
- `compositions/outro-jkm.html` — 0:23 → 0:25 : fond bordeaux, logo `assets/logo-jkm.svg`, `jkmconception.com`

## Source du rush

Le rush fourni est `Video-promo/assets/Rush/DECORADD.mp4` (1920×1080, 30 fps, 22,03 s). Il a été copié ici en `assets/facecam.mp4` et n'est utilisé que sur 0–21 s. La musique fournie `music.m4a` a été convertie en `assets/music.mp3`.

Le cadrage vertical est généré par `scripts/track_facecam.py` : détection du visage (YuNet) toutes les 3 images, rejet des sauts aberrants, lissage gaussien, recadrage 608×1080 centré sur le visage puis mise à l'échelle 1080×1920, audio original conservé. Relancer :

```bash
python scripts/track_facecam.py
```

(Le modèle `scripts/face_detection_yunet.onnx` et OpenCV sont nécessaires.)

## Regénérer

```bash
npx hyperframes check
npx hyperframes render --quality looks -o renders/decor-add-reel-9x16.mp4
```
