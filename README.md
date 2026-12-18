# StatReel — Browser-Native Visual Clip Studio

Create studio-grade animated comparison and explainer clips directly in the browser with **zero server rendering cost**.

## Included Features
- **3 Deterministic Templates + 5 Themes (4 Dark + Editorial Paper Light)**
  - **Animated Bar Showdown**: Staggered bar race, count-up numbers, rank badges, and 1-click Sort High → Low.
  - **Head-to-Head Stat Card**: Split-screen VS cards, distinct dual-contender color pairs, center-outward duel gauges, live win tally, non-overlapping `WIN` pills, and final verdict banner.
  - **Kinetic Step Explainer**: Beat-synced vertical spine (`9:16`) or top horizontal progress rail (`16:9`) with travelling spark, smooth spotlight focus, and finale hold.
- **3 Motion Feel Presets**: `Snappy`, `Smooth`, and `Bouncy` across all templates.
- **Zero-Server H.264 MP4 Export**: Powered by `mediabunny` + WebCodecs `CanvasSource`. Renders pixel-identical frames locally in the browser without uploading files or running FFmpeg servers.
- **Built-In Free-vs-Pro Growth Loop**:
  - **Free**: Unlimited `720p / 30fps` MP4 exports with a subtle corner watermark (`Made with statreel.app`).
  - **Pro**: Zero watermark, `1080p / 60fps` exports, and custom brand hex accent override.
- **Pre-Launch Ready**:
  - `localStorage` auto-save + 1-click reset.
  - Shareable compliance pages at `/terms`, `/privacy`, and `/refunds`.
  - Serverless license verification at `POST /api/verify-license` (supports **Dodo Payments**, **Polar.sh**, and optional server-side `STATIC_PRO_KEYS`).
  - SVG favicon, 1200×630 Open Graph / Twitter card (`public/og-image.png`), and optional Plausible / PostHog analytics loader.

## Local Development (Windows)
```cmd
npm install
npm run dev
```
*(In local dev mode only, `FOUNDER-2026` can be used inside the Upgrade modal to preview 1080p60 clean exports. It is stripped out of production builds.)*

## Production Build
```cmd
npm run build
npm run preview
```

## Going Live & Connecting Payments (Cloudflare Workers, Netlify, or Vercel)
1. **Deploy**: Connect this Git repo to **Cloudflare Workers** (`wrangler.jsonc` + `worker/index.js` included — build command: `npm run build`, deploy command: `npx wrangler deploy`), **Netlify** (`netlify.toml`), or **Vercel** (`vercel.json`). All three serve `dist/` with SPA routing for `/terms`, `/privacy`, and `/refunds` while wiring `POST /api/verify-license` to the serverless handler.
2. **Environment Variables on Cloudflare Workers**:
   - **Settings → Build → Build variables and secrets** (for Vite build-time values): `VITE_APP_DOMAIN`, `VITE_SUPPORT_EMAIL`, `VITE_PRO_FOUNDING_PASS_URL`, optional `VITE_PRO_CHECKOUT_URL`, optional `VITE_PLAUSIBLE_DOMAIN` / `VITE_POSTHOG_KEY`.
   - **Settings → Variables and Secrets** (for Worker runtime): `LICENSE_PROVIDER` (`dodo` or `polar`), `DODO_ENV=live` (or `POLAR_ORGANIZATION_ID` + `POLAR_ENV=live`), and optional secret `STATIC_PRO_KEYS`.
3. **Create Product & Enable License Keys**:
   - **Dodo Payments**: Create a **$12 Founding Pass** product with License Keys enabled and set the return URL to `https://yourdomain.com/?license_key={license_key}`.
   - **Polar.sh**: Create your product with License Keys enabled and set the return URL to `https://yourdomain.com/?key={license_key}`.
