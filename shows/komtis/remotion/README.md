# komtis - komu mistis Remotion 2.5D Engine (`shows/komtis/remotion/`)

Reusable 2.5D horror animation engine locked to **`1080x1920`**, **`24 fps`**, symmetric safe zones **`x: 160..920`**, bottom captions centered at **`540 px`** (`<= 28 chars/line`, max 2 lines), **Solo Narrator (`viseme: "rest"`)**, and the validated **Step B deterministic post-processing stack** (`@react-three/postprocessing@2.16.3`, `postprocessing@6.36.4`, `multisampling={0}`, explicit `composer.render(0)`, `--gl=swangle`).

## Key Modules
- `src/sets/KosanModularSet.tsx` + `src/sets/kosanTextures.ts`: Modular 3D dark Indonesian kosan set (`komtis-kosan-modular-v1`, Zone A corridor + Zone B Bedroom `04`). Frozen coordinates live in `../sets/komtis-kosan-modular-v1-anchors.json`.
- `src/sprites/FlatSprite25D.tsx`: Grounded upright 2D sprite rig (`deltaY === 0`) with dual-layer lagging floor shadow (`lagOffsetFrames` `4..8f` + independent `shadowHeadTiltRad`).
- `src/sprites/createTestTopengKelirTexture.ts`: Deterministic vector/canvas test textures matching the locked *Topeng Kelir* proof. Swap seamlessly to Character Forge's final PNGs in `shows/komtis/characters/ep1-sprites/*.png` by copying them to `public/sprites/` and loading via `THREE.TextureLoader` + `staticFile()`.
- `src/overlays/HorrorOverlays.tsx`: Deterministic circular torchlight/peephole vignette + frame-seeded vertical analog film grain & dust scratches (zero `Math.random()` flicker).
- `src/KomtisEndCard.tsx`: Swappable `72f` (`3.0s`) `KOMTIS — KOMU MISTIS` end-card (zero hardcoded main-channel handle).
- `scripts/preflight.mjs`: Fail-fast validator checking `../show.json`, shared `pipeline/schemas/audio-timing.schema.json`, `540 px` caption math, zone wall clearance, and zero rebrand leaks.

## Local Pre-Flight
```bash
npm ci
npm run typecheck
npm run preflight
npm run preflight:self-test
```

## Colab Rendering (Locked Fast T4 Hardware WebGL Recipe)
Before invoking Remotion on a Colab **T4 GPU** runtime, wire the NVIDIA EGL vendor file (Colab ships `libEGL_nvidia.so.0` under `/usr/lib64-nvidia/` without `10_nvidia.json` in `/usr/share/glvnd/egl_vendor.d/`):

```bash
echo '{"file_format_version":"1.0.0","ICD":{"library_path":"/usr/lib64-nvidia/libEGL_nvidia.so.0"}}' > /usr/share/glvnd/egl_vendor.d/10_nvidia.json
```

Then render with **`--gl=angle-egl --concurrency=1`** (verified `diffVsSwangle = 0.20`, `meanAbsFrameDelta = 0.030`, `~17.5–21.8 min` / `~0.39–0.48 CU` for `3,480f` `540x960` preview and `~19.0–31.0 min` / `~0.42–0.68 CU` for `3,480f` `1080x1920` HQ master — **~37x faster** than Wave 1 CPU `--gl=swangle`!). Render stills first, inspect QC sheet, then render the `540x960` preview (`--scale=0.5 --image-format=jpeg --props='{"previewFast":true}'`) before the `1080x1920` HQ master (`8–10 Mbps H.264 High, bt709, +faststart`). Always stop Colab VMs right after downloading outputs and verify `0` active sessions.

## Manual upload and cleanup

Use a single T4 session for HQ frames. Download each completed chunk of up to 600 frames before rendering the next one. Shut down the session after the final download, confirm zero active VMs and record usage. Assemble and encode locally.

Keep one full-quality master in [publish/<episode-slug>/](../../../publish/), alongside the matching master WAV, approved cover PNG, `captions.srt` and `CAPTIONS_AND_SCHEDULE.txt`. See [Episode 1](../../../publish/ep01-sandal-kamar-04/) for filenames. Generate the smaller browser upload copy only on request.

Compare the published files with the approved originals before removing temporary exports. Confirm the frame count, audio duration and caption timing. Keep the final chat preview and spot check in `../out/<episode>/`. Remove obsolete renders, staging archives, pass logs and chunk files after sign-off. Preserve the render inputs under `public/` and `src/`.
