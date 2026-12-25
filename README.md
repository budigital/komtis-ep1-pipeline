# KOMTIS Episode 1 Production Pipeline (`komtis - komu mistis`)

Clean, standalone snapshot of the **KOMTIS** 2.5D/3D vertical Indonesian horror production pipeline and all source files needed to reproduce and render **Episode 1 (*Sandal di Depan Kamar 04*)** (`v1` and `v2`).

> **Start here if you are an AI agent or new developer:** Read [`HANDOFF.md`](HANDOFF.md) first for the canonical Ep 1 v2 entry point, intentionally excluded folders, local vs. cloud setup notes, and exact verification/render commands.

## What's Included
- **[`HANDOFF.md`](HANDOFF.md)** — Agent/developer onboarding guide, canonical cut (`KomtisEp1V2`), pitfalls to avoid, and reproduction steps.
- **`AGENTS.md`** — Studio Charter v2.0 workflow, QC gates, rendering specs, and creative rules.
- **`SHOWS.json` & `pipeline/`** — Show manifest, shared `audio-timing.schema.json` contract (`24 fps`), and show/cast templates.
- **`docs/3d-cinematography-vfx-formula.md`** — Locked 3D camera, lighting, shadow, and Step B post-processing standard.
- **`shows/komtis/`** — Show blueprint, `show.json`, `sets/komtis-kosan-modular-v1-anchors.json`, Ep 1 scripts (`script.md` & `script-v2.md`), locked voice-cast config, Ep 1 / Ep 1 v2 audio masters + timing manifests, transparent Ep 1 2D sprites + locked style proofs, and the Three.js + Remotion project (`shows/komtis/remotion/`).

Unrelated archived shows, Ep 2+ assets, growth tracking, and rendered video/publish outputs are excluded.

## Quick Start (Verify & Build Locally)
Requires **Node.js 20+** and **ffmpeg / ffprobe**.

```bash
cd shows/komtis/remotion
npm ci
npm run typecheck
npm run preflight
npm run preflight:self-test

# Validate the locked Ep 1 & Ep 1 v2 manifests against audio (ffprobe) + safe zones
node scripts/preflight.mjs public/audio/ep1/audio-timing.json --episode-length
node scripts/preflight.mjs public/audio/ep1-v2/audio-timing.json --episode-length
```

## Preview & Render Ep 1
- **Interactive Remotion Studio:**
  ```bash
  cd shows/komtis/remotion
  npm run studio
  ```
- **Render Ep 1 v2 (final 3,542f @ 24 fps) fast 540x960 preview:**
  ```bash
  npx remotion render src/index.ts KomtisEp1V2 out/ep1-v2-preview.mp4 \
    --gl=swangle --scale=0.5 --image-format=jpeg --codec=h264 \
    --props='{"previewFast":true,"showSafeZones":false,"includeAudio":true}'
  ```
- **Render Ep 1 v2 full 1080x1920 HQ master (or use `scripts/colab_wave2b_ep1.py` on Colab T4 with `--gl=angle-egl`):**
  ```bash
  npx remotion render src/index.ts KomtisEp1V2 out/ep1-v2-hq.mp4 \
    --gl=swangle --codec=h264 --video-bitrate=9M \
    --props='{"previewFast":false,"showSafeZones":false,"includeAudio":true}'
  ```

See [`shows/komtis/remotion/README.md`](shows/komtis/remotion/README.md) for the Colab T4 `--gl=angle-egl` hardware WebGL recipe.
