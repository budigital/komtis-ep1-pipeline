# Agent & Developer Handoff — KOMTIS Episode 1 Pipeline

Read this file first before reading `AGENTS.md` or running any commands. It explains what is in this repository, what was intentionally removed, which Episode 1 cut is canonical, and how to reproduce or benchmark Ep 1 without getting tripped up by studio-specific references.

---

## 1. Purpose of This Repository
This is a clean, self-contained extract of our **KOMTIS (`komtis - komu mistis`)** 2.5D/3D vertical Indonesian horror pipeline scoped strictly to **Episode 1 (*Sandal di Depan Kamar 04*)**.

You can use it in two ways:
1. **Reproduce & render Ep 1 directly (zero external API keys required):** All locked Ep 1 scripts, audio masters, `audio-timing.json` files, transparent 2D sprites, 3D modular kosan set, and Remotion compositions are committed and ready to render.
2. **Benchmark regenerating Ep 1 with a local model / agent:** Use the locked specs, schema, anchors, and visual proofs to test whether a local model can rebuild Ep 1's script, sprites, audio timing, or Remotion/Three.js scene at matching quality.

---

## 2. Things That Could Confuse an Agent (Read Carefully)

- **Canonical cut is `KomtisEp1V2` (NOT `KomtisEp1`):**
  - **`KomtisEp1V2`** (`3,542` frames / `147.58s` @ `24 fps`) is the **final published Ep 1 cut** ("3-Wave Horror" revision). Its source files are `episodes/ep1-sandal-kamar-04/script-v2.md`, `audio/ep1-v2/`, `src/data/ep1-v2-audio-timing.json`, `src/episodes/ep1V2Timeline.ts`, and `src/episodes/KomtisEp1V2.tsx`.
  - **`KomtisEp1`** (`3,460` frames / `144.17s` @ `24 fps`) is the earlier v1 cut. **Do not delete `KomtisEp1.tsx`:** `KomtisEp1V2.tsx` imports the shared `Ep1SceneDriver` component and prop types directly from `./KomtisEp1`.
- **Intentionally excluded directories (do NOT treat as missing bugs):**
  - Historical studio docs (`AGENTS.md`, `SHOW_BLUEPRINT.md`, `pipeline/README.md`) mention legacy/sunset shows (`sena`, `ceritakomu`), Ep 2/Ep 3 pitches, `growth/`, `publish/`, `chibi-ragdoll-base/`, `tools/`, and `shows/komtis/out/`. Those were **intentionally omitted** to keep this repo clean for Ep 1 only.
  - `shows/komtis/remotion/src/Root.tsx` has already been cleaned to remove Ep 2 compositions and passes `tsc --noEmit` cleanly.
- **Why audio & sprite files exist in two places:**
  - Canonical production assets live in `shows/komtis/audio/ep1*` and `shows/komtis/characters/ep1-sprites/`.
  - Remotion serves static runtime assets from `shows/komtis/remotion/public/audio/` and `shows/komtis/remotion/public/sprites/` via `staticFile()`.
  - If you regenerate any sprite PNG or audio WAV, copy it into `shows/komtis/remotion/public/...` (and update `src/data/ep1*-audio-timing.json` if timing changed) before rendering.
- **Studio cloud rules vs. local benchmarking:**
  - `AGENTS.md` records our studio's production defaults (Google Colab T4 GPU for rendering, Google Cloud Vertex AI for TTS/images; GCP project IDs have been redacted to `<GCP_PROJECT_ID>`).
  - If you are running this repo on your own machine with a **local model / local GPU**, ignore the Colab-only and Vertex-AI-only rules and keep all **technical, schema, visual, and quality locks** intact.
- **Legacy filenames kept intact:**
  - Three visual reference PNGs in `shows/komtis/characters/style-explorations/` and `src/sprites/createTestTopengKelirTexture.ts` keep legacy filenames so code imports stay intact. Refer to the look as the **KOMTIS 2.5D style**.

---

## 3. Repository Layout

| Path | Role |
| :--- | :--- |
| `AGENTS.md` | Studio Charter v2.0 workflow, safe zones, quality gates, and export specs |
| `SHOWS.json` | Root manifest pointing to `shows/komtis/` and shared `pipeline/` contracts |
| `docs/3d-cinematography-vfx-formula.md` | 3D depth planes, camera rules, lighting/shadows, and Step B post-processing spec |
| `pipeline/schemas/audio-timing.schema.json` | Canonical `24 fps` JSON schema enforced by `preflight.mjs` |
| `pipeline/templates/` | Starter `show.template.json` and `voice-cast.template.json` |
| `shows/komtis/SHOW_BLUEPRINT.md` | KOMTIS format rules, visual locks, pacing cadence, and audio rules |
| `shows/komtis/show.json` | Machine-readable show specs read by `preflight.mjs` |
| `shows/komtis/docs/psychological-horror-story-recipe.md` | Storytelling guide (locked for Ep 2+; useful horror craft reference) |
| `shows/komtis/sets/komtis-kosan-modular-v1-anchors.json` | Frozen 3D room bounds & named coordinate anchors (`CORRIDOR_MID`, `DOOR_04_OUTSIDE`, etc.) |
| `shows/komtis/episodes/ep1-sandal-kamar-04/` | `script.md` (v1) and `script-v2.md` (final v2) |
| `shows/komtis/audio/` | `voice-cast.json`, `ep1/`, and `ep1-v2/` (master WAV/MP3, `audio-timing.json`, `captions.srt`, `mix-report.md`, wet-screech SFX) |
| `shows/komtis/characters/` | `ep1-sprites/` (transparent RGBA character/prop/door-plate PNGs + contact sheets) and `style-explorations/` (3 locked style proofs) |
| `shows/komtis/remotion/` | Self-contained Three.js + Remotion TypeScript engine, pre-flight validator, Colab scripts, and `public/` runtime assets |

---

## 4. Exact Production Order (If Rebuilding Ep 1 From Scratch)

Follow this order so downstream files never drift out of sync:

1. **Story & Script:** Write/approve the plain-text story first, then lock the beat-by-beat script (`script-v2.md`) with explicit set `ANCHOR` tags from `komtis-kosan-modular-v1-anchors.json`, visual shifts every `4-6s`, and pre-broken captions (`<= 28 chars/line`, max 2 lines).
2. **Audio & Timing (`audio-timing.json`):**
   - Solo calm hushed Indonesian Narrator (`115-130 WPM`), `viseme: "rest"` only.
   - Continuous dark room-tone/sub-bass bed (no dead air in first `30s`), reserving the **`36f` (`1.5s`) total silence drop** strictly for the climax reveal.
   - Master to `48 kHz` stereo WAV, `-14.0 LUFS`, `<= -1.0 dBTP`.
   - Validate `audio-timing.json` against `pipeline/schemas/audio-timing.schema.json` using `scripts/preflight.mjs`.
3. **2D Transparent Sprites:**
   - All Raka poses use a `1024x1536` transparent RGBA canvas with an exact **foot baseline at `y = 1440 px`** so `FlatSprite25D.tsx` locks feet to `world y = 0.000` (`deltaY === 0`, zero floating).
   - Living humans: solid matte charcoal-black silhouette (`#121216`-`#1B1A20`), pale parchment face (`#E4D5B7`), hollow black oval eyes with single warm-amber catchlight, **strictly nose-free**.
   - Supernatural entities: faceless dark mist silhouette with two faint amber pinprick eyes only.
4. **3D Scene & Choreography (`shows/komtis/remotion/src/`):**
   - Modular 3D set (`KosanModularSet.tsx`) + grounded 2D sprites with `4-8f` lagging 3D floor shadow (`FlatSprite25D.tsx`) + deterministic analog grain/vignette (`HorrorOverlays.tsx`).
   - Deterministic Step B post-processing: `@react-three/postprocessing@2.16.3`, `postprocessing@6.36.4`, `multisampling={0}`, explicit `composer.render(0)` per frame.
   - Run local fail-fast checks (`typecheck` + `preflight`) before any render.
5. **Stills QC -> Fast Preview -> HQ Master:**
   - Render key QC frames first (`KomtisEp1V2Sanity2f` or `KomtisEp1QcFrames`) and visually verify grounding, safe zones (`x: 160..920`), captions (centered at `540 px`), and lighting.
   - Render a fast `540x960` preview (`--scale=0.5 --image-format=jpeg --props='{"previewFast":true}'`) to review full motion + audio.
   - Render the final `1080x1920`, `24 fps` CFR, `yuv420p`, `H.264 High`, `8-10 Mbps` (`maxrate 12M`), `bt709` (`tv` range), `+faststart`, `AAC 48 kHz ~192 kbps` master.

---

## 5. Step-by-Step Verification & Render Commands

Prerequisites: **Node.js 20+** and **ffmpeg / ffprobe** on `PATH`.

```bash
cd shows/komtis/remotion

# 1. Install exact locked dependencies (important: postprocessing versions are pinned)
npm ci

# 2. Verify TypeScript compiles with 0 errors
npm run typecheck

# 3. Run fail-fast pre-flight validator (stub + self-test + locked Ep 1 v1 & v2 manifests w/ ffprobe audio check)
npm run preflight
npm run preflight:self-test
node scripts/preflight.mjs public/audio/ep1/audio-timing.json --episode-length
node scripts/preflight.mjs public/audio/ep1-v2/audio-timing.json --episode-length
```

### Quick Sanity Render (2 frames, fast check that WebGL works on your machine)
```bash
npx remotion render src/index.ts KomtisEp1V2Sanity2f out/sanity-2f \
  --sequence --gl=swangle --props='{"previewFast":true}'
```

### Choosing the Right `--gl` Backend
- **Linux with NVIDIA GPU (fastest, ~37x faster than CPU):** `--gl=angle-egl --concurrency=1` (if EGL vendor ICD is missing, create `/usr/share/glvnd/egl_vendor.d/10_nvidia.json` pointing to `libEGL_nvidia.so.0` — see `shows/komtis/remotion/README.md`).
- **macOS / Windows with GPU:** `--gl=angle` (or default).
- **Any CPU-only machine (slower, 100% deterministic fallback):** `--gl=swangle`.

### Full Ep 1 v2 Renders (`KomtisEp1V2`, `3,542` frames @ `24 fps`)
- **Fast `540x960` review preview:**
  ```bash
  npx remotion render src/index.ts KomtisEp1V2 out/komtis-ep1-v2-preview.mp4 \
    --gl=swangle --scale=0.5 --image-format=jpeg --codec=h264 \
    --props='{"previewFast":true,"showSafeZones":false,"includeAudio":true}'
  ```
- **Full `1080x1920` HQ Master (matching studio export standard):**
  ```bash
  npx remotion render src/index.ts KomtisEp1V2 out/komtis-ep1-v2-hq-master.mp4 \
    --gl=swangle --codec=h264 --pixel-format=yuv420p --video-bitrate=9M \
    --props='{"previewFast":false,"showSafeZones":false,"includeAudio":true}'
  ```
  *(To strictly enforce `bt709` color metadata, `maxrate 12M`, `AAC 48 kHz 192k`, and `+faststart`, render PNG/JPEG frames or lossless intermediate and finalize with `ffmpeg` using `-c:v libx264 -profile:v high -pix_fmt yuv420p -b:v 9M -maxrate 12M -bufsize 18M -colorspace bt709 -color_trc bt709 -color_primaries bt709 -color_range tv -movflags +faststart -c:a aac -ar 48000 -b:a 192k`.)*

---

## 6. Available Remotion Compositions (`src/Root.tsx`)

| Composition ID | Frames (`24 fps`) | Purpose |
| :--- | :---: | :--- |
| **`KomtisEp1V2`** | `3,542` (`147.58s`) | **Final Ep 1 v2 cut (recommended benchmark target)** |
| `KomtisEp1V2Sanity2f` | `2` | Fast 2-frame sanity check for Ep 1 v2 |
| `KomtisEp1` | `3,460` (`144.17s`) | Earlier Ep 1 v1 cut (kept for reference & shared driver) |
| `KomtisEp1QcFrames` | `30` | 30 key QC frames across Ep 1 |
| `KomtisEp1Pass1Fixes` | `8` | Targeted Pass 1 fix inspection frames |
| `KomtisLookdevStills` / `KomtisLookdevStillsQC` | `4` | Modular 3D kosan lookdev stills (with/without safe zones) |
| `KomtisLookdevBenchmark24f` | `24` | 1-second 3D render speed benchmark |
| `KomtisEp1RealSpritesCheck` / `Bench24f` / `ShockRigTest24f` | `4` / `24` | Real-sprite grounding and shock-rig micro-benchmarks |
| `KomtisEndCardPreview` | `72` (`3.0s`) | Swappable `KOMTIS — KOMU MISTIS` end card |

---

## 7. Non-Negotiable Quality Checklist (Done Criteria)
- `1080x1920`, `24 fps` CFR, `H.264 High`, `8-10 Mbps`, `bt709`, `+faststart`.
- Symmetric content safe zones `x: 160..920`, `y: 150..1500`; captions centered at `540 px` (`x: 180..900`, `<= 28 chars/line`, max 2 lines).
- Zero floating feet (`deltaY === 0`), zero wall/furniture clipping against `komtis-kosan-modular-v1-anchors.json`.
- Zero hardcoded `@ceritakomu` branding inside 3D scenes, captions, or end card (enforced by `preflight.mjs`).
- Audio mixed to `-14.0 LUFS`, `<= -1.0 dBTP`, `48 kHz` stereo, exact frame-accurate sync with `audio-timing.json`.
