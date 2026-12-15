# StatReel — Browser-Native Visual Clip Studio

Create studio-grade animated comparison and explainer clips directly in the browser with **zero server rendering cost**.

## Included MVP Features
- **3 Deterministic Dark-Mode Templates**
  - **Animated Bar Showdown**: Staggered bar race + count-up numbers + rank badges.
  - **Head-to-Head Stat Card**: Split-screen VS cards, animated duel gauges, `WIN` badges, and final verdict banner.
  - **Kinetic Step Explainer**: Animated glowing timeline spine (9:16) or crisp grid cards (16:9) with sequential spotlight focus.
- **Zero-Server H.264 MP4 Export**: Powered by `mediabunny` + WebCodecs `CanvasSource`. Renders pixel-identical frames in the browser without uploading files or downloading FFmpeg WASM.
- **Built-In Free-vs-Pro Growth Loop**:
  - **Free**: Unlimited `720p / 30fps` MP4 exports with a clean corner watermark (`Made with statreel.app`).
  - **Pro**: Zero watermark, `1080p / 60fps` exports, and custom brand hex accent override.
- **Ready-to-Play Presets**: 4 pre-filled clips (Global SWE Salaries, AI Revenue Leaders, Micro-SaaS vs. Agency, 4-Step Viral Framework).

## Local Development (Windows)
```cmd
npm install
npm run dev
```

## Production Build
```cmd
npm run build
npm run preview
```

## Going Live & Connecting Payments (5-Minute Setup)
1. **Rename / Brand**: Update `src/config/brand.ts` or set `VITE_APP_NAME` and `VITE_APP_DOMAIN`.
2. **Deploy Free**: Connect this Git repo to **Vercel** or **Cloudflare Pages** (build command: `npm run build`, output directory: `dist`). `vercel.json` is already included.
3. **Wire Payments**: Create a $19 Founding Pass (and optional $9/mo plan) on **Dodo Payments**, **Polar.sh**, or **Lemon Squeezy**, set the success redirect URL to `https://yourdomain.com/?pro=success`, and paste the checkout URLs into `VITE_PRO_FOUNDING_PASS_URL` and `VITE_PRO_CHECKOUT_URL` in your hosting env vars.
4. **Local Pro Testing**: Open the **Remove Watermark** modal and enter `FOUNDER-2026` to test 1080p/60fps clean exports locally.
