# HH Goa 2026 — Builder Pass Generator

A client-side web app that turns an uploaded photo into an official, on-brand
**HH Goa 2026 Builder Pass** — a shareable event-badge graphic, ready to
download and post to X.

Built for the HH Goa 2026 shortlisting task ("Format B: Builder ID Card").

## Flow

1. **Welcome** — short pitch, one CTA.
2. **Upload** — drag & drop, file picker, or mobile camera. Handles JPG, PNG,
   HEIC/HEIF and WebP.
3. **Details + live preview** — enter name and stack/role; a fun "builder
   title" is generated automatically (and can be reshuffled). Zoom/pan
   controls crop the photo without distortion, regardless of its aspect
   ratio. The pass preview updates instantly as you type or adjust the photo.
4. **Generate** — renders the exact same design to an off-screen `<canvas>`
   at 1080×1350 and exports a real PNG.
5. **Result** — download the PNG, or share to X with a pre-filled caption and
   `#FrameInGoa`.

No login, no signup, no server round-trip for the image — everything
(cropping, compositing, export) happens in the browser.

## Why the preview and export always match

`src/utils/canvasRenderer.ts` is the single source of truth: one function
(`renderBuilderPass`) draws the entire pass — background, dashed border,
header, photo crop, decorations, name, role, pill, footer, ID — at the full
1080×1350 export resolution. The live preview and the final PNG both read
from the *same* canvas element, so there is no separate "preview" design
that can drift from the "export" design.

## Tech

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (custom HH Goa theme tokens — deep green / yellow / cream / pink)
- HTML Canvas 2D for rendering and PNG export
- No image-cropping dependency — crop math lives in `src/utils/imageUtils.ts`

```
src/
  components/   Hero, UploadZone, UserDetailsForm, PhotoEditor,
                BuilderPassPreview, GenerateButton, ResultScreen, ShareButtons
  utils/        canvasRenderer, builderTitleGenerator, idGenerator, imageUtils
  App.tsx       step state machine (welcome → upload → details → result)
```

## Local development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the app
and publishes `dist/` to GitHub Pages. Enable **Settings → Pages → Source:
GitHub Actions** once for this repository if it isn't already set.

## Privacy

Your photo is processed entirely locally in your browser. It is never
uploaded anywhere.
