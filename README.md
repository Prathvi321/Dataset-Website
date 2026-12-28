# Mechanical Intelligence CAD Dataset — Website

Frontend-only React + TypeScript + Vite + Tailwind CSS v4 + Three.js showcase and view-only dataset explorer for the **Mechanical Intelligence CAD Dataset**.

- **Website Repo:** `https://github.com/Prathvi321/Dataset-Website`
- **Dataset Repo:** `https://github.com/Prathvi321/Dataset`
- **Hugging Face Dataset:** Configurable via `VITE_HF_DATASET_URL` (default: `https://huggingface.co/datasets/Prathvi321/mechanical-cad-dataset`)

## Tech Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Three.js** (`GLTFLoader`, `OrbitControls`, `RoomEnvironment`, `AnimationMixer`) for interactive 3D `.glb` viewing & animation playback
- **React Router v7** (`BrowserRouter` with `public/_redirects` for Netlify SPA routing)
- **Lucide React** icons

## Local Development

In local development and preview, `vite.config.ts` serves `/dataset/*` directly from `../dataset-repo/` so you can inspect all `.glb`, `.png`, `.svg`, `.mp4`, `.pdf`, `.py`, and `.json` files locally without uploading first.

```bash
npm install
npm run dev
```

Type-check and build for production:

```bash
npx tsc --noEmit
npm run build
```

## Environment Variables

See `.env.example`. In production, heavy dataset assets are streamed directly from Hugging Face's CORS-enabled `resolve/main/` CDN instead of being bundled into `dist/`.

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_DATASET_BASE_URL` | Base URL for streaming dataset files (defaults to `/dataset` locally) | `https://huggingface.co/datasets/<user>/<dataset>/resolve/main` |
| `VITE_HF_DATASET_URL` | Public Hugging Face dataset page URL shown in links | `https://huggingface.co/datasets/<user>/<dataset>` |

> **Security:** Never commit API keys or `HF_TOKEN` into this repository. The website only uses public read-only `resolve/main/` URLs.

## Deploying on Netlify (Free)

1. Push this `website/` directory to `https://github.com/Prathvi321/Dataset-Website`.
2. In **Netlify**, click **Add new site → Import an existing project** and select `Prathvi321/Dataset-Website`.
3. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Add `VITE_DATASET_BASE_URL` and `VITE_HF_DATASET_URL` under **Site configuration → Environment variables**.
5. `public/_redirects` (`/* /index.html 200`) is included so refreshing `/dataset` works cleanly.

## Adding More Data in the Future

1. Add your new machine/parts to `dataset-repo/` following the Stage-5 layout (`machines/`, `parts_library/`, `research/`, `tools/`, `training/`, `validation/`).
2. Push `dataset-repo/` to **Hugging Face** and **GitHub** (`Prathvi321/Dataset`).
3. Update `public/dataset-manifest.json` with the new file tree, machine metadata, and `.npz` summaries.
4. Commit and push `website/` to `Prathvi321/Dataset-Website` — Netlify will automatically rebuild and redeploy.
