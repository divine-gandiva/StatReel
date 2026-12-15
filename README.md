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

## Going Live & Connecting Payments (Netlify or Vercel)
1. **Deploy**: Connect this Git repo to **Netlify** (`netlify.toml` included) or **Vercel** (`vercel.json` included) — build command: `npm run build`, publish/output directory: `dist`. Both route `/terms`, `/privacy`, and `/refunds` cleanly while wiring `POST /api/verify-license` to the serverless function.
2. **Create Product & Enable License Keys**:
   - **Dodo Payments**: Create a **$19 Founding Pass** product with License Keys enabled, set the return URL to `https://yourdomain.com/?license_key={license_key}`, and set your host's environment variables:
     - `VITE_PRO_FOUNDING_PASS_URL=<your Dodo checkout URL>`
     - `LICENSE_PROVIDER=dodo`
     - `DODO_ENV=live`
   - **Polar.sh**: Create your product with License Keys enabled, set the return URL to `https://yourdomain.com/?key={license_key}`, and set your host's environment variables:
     - `VITE_PRO_FOUNDING_PASS_URL=<your Polar checkout URL>`
     - `LICENSE_PROVIDER=polar`
     - `POLAR_ORGANIZATION_ID=<your Polar org UUID>`
     - `POLAR_ENV=live`
3. **Optional Support & Analytics**: Set `VITE_SUPPORT_EMAIL`, `VITE_PLAUSIBLE_DOMAIN`, or `VITE_POSTHOG_KEY` in Netlify Site Configuration or Vercel Project Settings.
