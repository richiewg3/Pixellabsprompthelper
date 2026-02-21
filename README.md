# PixelLab Prompt Helper (React + Vercel AI Gateway)

A React app that recreates your PixelLab GB Studio prompt generator and adds optional AI-powered prompt refinement using **Gemini Flash Lite** via **Vercel AI Gateway**.

## Features

- Prompt builder UI matching your original HTML design.
- Keyword toggles for perspective, style, and vibe.
- Copy-to-clipboard support.
- AI refinement endpoint at `/api/refine-prompt` using:
  - Model: `google/gemini-2.5-flash-lite`
  - API key env var: `AI_GATEWAY_API_KEY`

## Local setup

```bash
npm install
npm run dev
```

Then open the URL shown in terminal (typically `http://localhost:5173`).

## Configure AI Gateway key

### In Vercel (recommended)

1. Open your Vercel project.
2. Go to **Settings → Environment Variables**.
3. Add:
   - `AI_GATEWAY_API_KEY` = your AI Gateway key.
4. Redeploy.

The serverless function `api/refine-prompt.js` reads this variable.

### Local development for API route testing

If you run with Vercel CLI (`vercel dev`), create a `.env.local` file with:

```bash
AI_GATEWAY_API_KEY=...
```

## Scripts

- `npm run dev` – start Vite dev server.
- `npm run build` – production build.
- `npm run lint` – run ESLint.
- `npm run preview` – preview production build.

## Notes

- The React app can generate prompts fully offline.
- The "Refine with Gemini Flash Lite" button requires the `/api/refine-prompt` serverless function and a valid `AI_GATEWAY_API_KEY`.
