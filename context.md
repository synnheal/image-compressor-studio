Image Compressor Studio — Implementation Plan
Context

Portfolio project: offline-first image compressor & converter :

Convert PNG/JPG → WebP / AVIF

Resize + crop

Batch processing + zip export
Bonus : comparaison avant/après + estimation gain % (taille + dimensions)

Stack (cohérent avec tes autres apps) :

Next.js App Router + React + TypeScript

Tailwind + shadcn/ui

next-intl (EN/FR) + next-themes

State: Zustand

Processing client-side:

WebP: Canvas + toBlob('image/webp', quality)

AVIF: toBlob('image/avif', quality) si support navigateur, sinon fallback

Crop/resize: Canvas 2D

Option perf: Web Workers (compression batch)

Batch export: JSZip + file-saver

Storage: pas obligatoire (option “recent settings” via localStorage)

Project Structure

image-compressor-studio/
├── src/
│ ├── app/
│ │ ├── [locale]/
│ │ │ ├── layout.tsx # NextIntlClientProvider + ThemeProvider
│ │ │ ├── page.tsx # Home: drop zone + presets
│ │ │ ├── studio/page.tsx # Main workspace
│ │ │ └── stats/page.tsx # Optional: history
│ │ ├── layout.tsx
│ │ └── globals.css
│ ├── components/
│ │ ├── ui/ # shadcn
│ │ ├── layout/ # Header, AppShell, WorkspaceLayout
│ │ ├── drop-zone/ # GlobalDropZone, FileDropZone
│ │ ├── gallery/ # ImageGrid, ImageCard, BatchToolbar
│ │ ├── editor/ # PreviewPane, Cropper, ResizePanel
│ │ ├── compare/ # BeforeAfterSlider, SideBySideCompare
│ │ ├── export/ # ExportDialog, ZipProgress
│ │ └── shared/ # ProgressBar, Toasts, LanguageToggle
│ ├── stores/
│ │ ├── images-store.ts # files, previews, selection, job queue
│ │ ├── settings-store.ts # format, quality, resize/crop options
│ │ └── ui-store.ts # theme, locale, compare mode
│ ├── lib/
│ │ ├── image/
│ │ │ ├── loader.ts # validate + decode (createImageBitmap)
│ │ │ ├── transform.ts # resize + crop (canvas drawImage)
│ │ │ ├── encode.ts # toBlob webp/avif/jpeg/png
│ │ │ ├── estimate.ts # estimate size gain %, metadata
│ │ │ └── worker/ # optional: worker encode pipeline
│ │ └── utils/
│ │ ├── bytes.ts # human readable sizes
│ │ ├── naming.ts # output naming conventions
│ │ └── zip.ts # JSZip + download
│ ├── hooks/
│ │ ├── useDropZone.ts
│ │ ├── useBatchQueue.ts # concurrency-limited jobs
│ │ ├── useImagePreview.ts
│ │ └── useKeyboardShortcuts.ts
│ └── types/
│ ├── image.ts # ImageItem, TransformOptions, EncodeOptions
│ └── jobs.ts # BatchJob, ProgressState
├── messages/
│ ├── en.json
│ └── fr.json
├── middleware.ts
└── next.config.ts

Key Architecture Decisions
1) Decode performant avec createImageBitmap

Import file → arrayBuffer → Blob → createImageBitmap(blob)

Donne width/height rapidement et évite charger 10 images via <img>.

2) Pipeline transformation séparé en 2 étapes

transform(bitmap, options) → retourne un canvas (ou ImageData)

encode(canvas, format, quality) → retourne Blob
➡️ Tu peux réutiliser le même transform pour WebP/AVIF/JPG.

3) Batch queue avec limite de concurrence

Concurrency 2–4 pour éviter freeze

Progress global + par image

4) AVIF = feature-detect + fallback

Detect: canvas.toBlob avec image/avif (et vérifier blob.type)

Si non supporté : UI désactive AVIF ou propose WebP.

5) Comparaison avant/après “pro”

Slider avant/après sur une image sélectionnée

Affiche :

tailles (original vs output)

dimensions

gain %

option: “visually lossless” preset

Implementation Phases
Phase 1 — Foundation

Scaffold Next.js + Tailwind + shadcn/ui + TS

Install deps: zustand, next-intl, next-themes, jszip, file-saver, uuid, zod

Setup i18n + theme

AppShell + Studio layout (3 panneaux)

gauche: gallery

centre: preview/compare

droite: settings (format/quality/resize/crop)

GlobalDropZone + FileDropZone

loader.ts:

validate types: jpg/png (+ webp input optionnel)

read size + decode bitmap

DoD

Drop 5 images → gallery affiche thumbs + dimensions + taille.

Phase 2 — Convert (WebP/JPG/PNG) + batch export

encode.ts:

toBlob('image/webp', quality)

toBlob('image/jpeg', quality) (si besoin)

useBatchQueue (concurrency limit)

Batch toolbar:

“Convert All”

“Download Selected”

Zip export (zip.ts) + naming (naming.ts)

DoD

Convert batch WebP → zip download correct, fichiers nommés correctement.

Phase 3 — Resize + Crop

Resize panel:

mode: “keep ratio” + width/height

presets: 1920, 1280, 1024

Cropper:

aspect ratio: free, 1:1, 16:9, 4:3

drag handles + move

crop sur image sélectionnée (non destructif via options)

transform.ts:

calc canvas output size

drawImage avec source rect (crop) → dest rect (resize)

DoD

Crop+resize appliqués à 1 image et au batch, export reflète le résultat.

Phase 4 — Bonus: Avant/Après + estimation gain %

Preview modes:

side-by-side

slider before/after

estimate.ts:

size original (File.size)

size output (Blob.size)

gain% = (1 - out/in) * 100

show per image + global summary (total saved)

Result cards:

“Saved: 63% (2.4MB → 0.9MB)”

DoD

Comparaison fonctionne + gain% correct (arrondi).

Phase 5 — AVIF + presets + polish

AVIF support detect:

enable toggle only if supported

Presets:

“WebP Balanced (q=0.8)”

“WebP Max compression (q=0.6)”

“AVIF High (q=0.5)”

“Lossless (PNG)”

Progress UI:

global progress bar + per item status (queued/processing/done/error)

Error handling:

image trop grande, decode fail, unsupported format

DoD

AVIF activé seulement si ok ; batch ne freeze pas ; erreurs affichées proprement.

Verification Checklist

App démarre, i18n EN/FR, thème OK

Drop 10 PNG/JPG → gallery thumbs + metadata

Convert WebP q=0.8 → zip contient N fichiers, visibles/ouvrables

Resize 1920w keep ratio → dimensions correctes

Crop 1:1 + export → résultat carré correct

Compare slider → montre avant/après

Gain% par image + total saved affichés corrects

AVIF: si supporté, convert OK; sinon désactivé

Offline: couper réseau → tout fonctionne

Risques techniques (et parades)
1) Support AVIF variable

Feature detect + fallback WebP

Dans l’UI : tag “Browser support required”

2) Mémoire (images hautes résolutions)

decode via createImageBitmap

limiter preview size (thumbs)

concurrency 2 pour gros batch

libérer bitmap refs après encode

3) Cropper UX

Si tu veux éviter une lib lourde : cropper maison simple (rect + handles)

Sinon : petite lib (mais ton portfolio est plus clean sans dépendance)

4) Qualité vs taille

Montre “estimated savings” mais précise implicitement : dépend du contenu

Ajoute un toggle “Preview at 100%” pour vérifier artefacts

“Portfolio narrative” (pitch)

Image Compressor Studio est un outil offline-first de conversion et compression (WebP/AVIF) avec traitement batch, resize/crop, comparaison avant/après et estimation des gains en taille — le tout 100% côté client pour la confidentialité.