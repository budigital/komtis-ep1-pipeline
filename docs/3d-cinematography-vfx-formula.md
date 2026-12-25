# 3D Animation Craft & VFX Formula (`@ceritakomu` Vertical 9:16 Standard)

**Prepared by:** Showrunner  
**Scope:** Camera work, 3D staging, lighting, shadows, stylized VFX, and post-processing for vertical 9:16 (`1080x1920`, `24 fps`) stylized Nendoroid-style 3D animation in Three.js + Remotion.

---

## Executive Takeaway

Real 3D feel does not come from higher polygon counts alone. It comes from **five stacked layers working together**:
1. **3-Plane Depth Staging** (foreground, staggered midground, deeper background)
2. **Dynamic Camera Coverage & Motion** (OTS, 3/4 diagonals, close-ups, slow parallax arcs)
3. **Sculpted Lighting & Grounded Shadows** (lower ambient wash, warm/cool rim separation, real cast shadows)
4. **Stylized Slice-of-Life VFX** (sunbeams, dust motes, sigh puffs, subtle reaction pops)
5. **Deterministic Lens & Color Finish** (ACES filmic tone mapping, soft DoF, subtle bloom, warm/cool grade)

In Episode 1, all 10 shots parked the camera dead-center in front (`x = -0.04..+0.28`, `z = 4.7..7.8m`) with flat front-washed lighting and no cast shadows. Applying this 5-layer formula turns the exact same frozen sculpted character rigs into cinematic 3D animation.

---

## 1. Vertical 9:16 Staging & 3-Plane Depth

Widescreen (16:9) stages characters left-to-right. Vertical 9:16 is narrow, so lining two characters side-by-side on one flat Z-plane shrinks them and kills depth. Instead, **stage along the Z-axis and vertical axis**:

| Depth Plane | Distance from Camera | What Lives Here | Why It Creates 3D Feel |
|---|---|---|---|
| **Foreground (FG)** | `0.6m – 1.4m` | Blurred doorway edge, car window pillar, dashboard, table corner, or listening character's shoulder (OTS) | Immediately frames the lens and creates strong parallax when the camera moves |
| **Midground (MG)** | `1.8m – 3.5m` | Active speaker, reaction character (staggered `0.5m–1.2m` deeper/closer in Z), hero props | Keeps faces large and readable inside `x: 160..920` while showing real volume |
| **Background (BG)** | `4.5m – 12m+` | Room walls, open hallways, street trees, passing traffic bokeh, sky gradient | Uses vertical height (tall walls, windows, sky) plus haze/DoF to sell real space |

### Blocking Rules for 9:16
- **Never park two speaking characters at the same Z coordinate for a whole scene.** Offset them diagonally (e.g., Speaker A at `z = -0.2`, Listener B at `z = -0.9`, angled 35°–45° toward each other).
- **Use the Top-to-Bottom Action Axis:** Place prop action (handing over an envelope, unzipping a bag, grabbing keys) in the lower-middle third while the character's face reacts directly above it.
- **Keep Silhouette Readability:** Even in 3/4 or OTS angles, keep the nose, brow, and mouth clearly readable inside the `x: 160..920` safe column.

---

## 2. Camera Grammar, Lenses & Motion

### Core Shot Kit (No Consecutive Flat Front-On Shots)
Every 95–100s episode should cycle intentionally through **5 shot types** instead of staying on one master wide:

| Shot Type | Typical Distance & FOV | Angle | Best Story Use |
|---|---|---|---|
| **1. Establishing 3/4 Wide** | `4.2m – 5.8m`, `FOV 44°–48°` | 25°–40° off-center, slightly elevated (`y = 1.25–1.45`) | Opening a new location (street, living room, kos hallway) so viewers read the 3D space |
| **2. Over-the-Shoulder (OTS)** | `1.9m – 2.7m`, `FOV 36°–40°` | Behind listener's shoulder (`x = ±0.65..1.1`) looking past them to speaker | Core dialogue engine: instant foreground depth + shared physical space |
| **3. 3/4 Medium Close-Up (MCU)** | `1.6m – 2.2m`, `FOV 32°–36°` | 20°–35° off the character's nose line | Emotional beats, punchlines, warm parent moments |
| **4. Tight Reaction / Prop Insert** | `1.1m – 1.5m`, `FOV 28°–34°` | Slight low or high tilt (`±8°–15°`) | Deadpan Komu stares (`BLUNT`/`FROWN`/`SIGH`), cash envelope, keys, kos rules board |
| **5. High/Low Pushed Angle** | `2.2m – 3.5m`, `FOV 46°–52°` | High (`y = 1.9+`) for overwhelmed/small; Low (`y = 0.55–0.75`) for comedic authority | Comedic exaggeration (e.g., towering suitcase pile, Bapak Kos announcing kos rules) |

### Continuity & Editing Rules
- **Respect the 180-Degree Rule:** Draw an imaginary line between two speakers and keep all OTS/reverse cuts on the same side of that line so characters never flip left/right.
- **Lock Eyelines:** When Character A looks down-right in their OTS shot, Character B must look up-left in the reverse shot.
- **Cut on Reactions & Blinks (L-Cuts / J-Cuts):** Do not only cut when a new speaker opens their mouth. Hold on the listener's deadpan reaction for `12–24f` while the speaker's line lands, or cut `4–6f` early on a breath/blink.
- **Camera Movement = Parallax, Not Pans:** Avoid wide horizontal left-right pans (they feel jittery on vertical phones). Use:
  - **Slow Arc / Orbit (`6°–14°` over 3–5s):** Best single trick to prove a scene is 3D because foreground, character, and background shift at different speeds.
  - **Gentle Dolly-In (`0.25m–0.5m`):** Builds intimacy or comedic realization.
  - **Micro Handheld Drift (optional, `±0.008m` smooth sine):** Adds subtle life during tense or documentary-style comedic beats without breaking deterministic rendering.

---

## 3. Lighting, Shadows & Color Separation

Flat ambient lighting erases 3D volume. Stylized Pixar/Illumination shorts separate every subject from the background using **value contrast + warm/cool temperature contrast + grounded shadows**:

| Lighting Element | Ep 1 Baseline (Too Flat) | New 3D Formula (Ep 2+) |
|---|---|---|
| **Ambient / Hemisphere Fill** | `intensity: 1.25` (washed out all form) | Drop to `0.45 – 0.65` with warm sky / cool-tinted ground bounce |
| **Motivated Key Light** | `intensity: 1.38`, no shadows | `intensity: 2.0 – 2.4`, **45° side-front + elevated**, `castShadow = true` (`2048x2048` shadow map, soft bias) |
| **Front Fill Light** | `intensity: 0.82` dead-front (flattened faces) | Drop to `0.25 – 0.35` or remove; let bounce/environment IBL fill shadows softly |
| **Rim / Kicker Light** | `intensity: 0.22` (invisible) | Boost to `0.95 – 1.45` behind-side with **contrasting temperature** (cool sky blue `#c8deff` against warm indoor key `#ffebd0`, or warm golden sunset rim against cool shade) |
| **Ground Contact & AO** | None (shoes looked pasted onto floor) | Directional cast shadow + subtle **contact AO shadow disc/blob or baked ContactShadows** directly under shoes and props |
| **Atmospheric Depth** | None | Subtle `<fog>` matching background haze (`near: 6.5, far: 18`) so distant walls recede softly |
| **Color Script** | Uniform warm beige everywhere | Shift palette per story beat (e.g., bright golden morning arrival -> cooler shadowy kos hallway -> cozy warm desk lamp evening) |

---

## 4. Stylized 3D VFX (Slice-of-Life + Comedic Polish)

For a cozy Nendoroid slice-of-life show, VFX should feel **tactile, lightweight, and story-motivated**, never noisy superhero explosions. Every VFX element must be **100% deterministic from `frame`** (never `Math.random()` per render frame).

### Tier 1: Always-On Environmental Life (Zero Story Clutter)
- **Window Sunbeams / God Rays:** Soft additive translucent planes/cones angled from windows or doorways (`opacity 0.08–0.16`), catching warm light across the room.
- **Floating Dust Motes:** 25–45 tiny deterministic instanced particles drifting slowly inside sunbeams (driven by `sin/cos(frame / fps + seed)`), giving indoor air tangible depth.
- **Exterior Depth Cues:** Passing soft street light bokeh outside car windows, gentle swaying foliage silhouettes in foreground/background, subtle morning/evening sky gradient.

### Tier 2: Character & Emotion Micro-VFX (Synced to Audio & Acting)
- **Stylized Sigh / Breath Puff:** A small, soft matte-white stylized cloud/wisp puffing out near the mouth (`12–18f` scale + fade) synced to `SIGH` vocal audio.
- **Subtle Comic Emotion Pop Cards (Use Sparingly, 1–3 per ep):** Stylized 2D/3D billboard accents near the head temple for peak comedy beats (tiny blue sweat drop on awkward silence, 3 little shock lines on surprise, warm sparkle on food/cash reveal).
- **Physical Contact Puffs:** Tiny dust puff when a heavy suitcase drops onto the floor or a car door shuts.

---

## 5. Post-Processing & Film Finish (Three.js + Remotion Safe)

All post-processing in Remotion must be **frame-exact deterministic** (zero temporal accumulation / TAA / random per-frame jitter, otherwise 24 fps renders shimmer).

### Recommended Stack for Our Repo (`three@0.170` + `@react-three/fiber@8.17` + `@remotion/three@4.0`)

| Pass / Feature | Purpose | Implementation Path | Remotion Determinism Note |
|---|---|---|---|
| **ACES Filmic Tone Mapping** | Rich highlights, natural contrast, no clipped whites | Built into Three.js (`THREE.ACESFilmicToneMapping`, `exposure: 1.0–1.08`) | 100% deterministic, zero extra packages |
| **PCF Soft Shadow Maps** | Real grounded shadows from key light | Built into Three.js (`shadows`, `castShadow`, `receiveShadow`, `2048x2048`) | 100% deterministic |
| **Environment IBL (PMREM)** | Soft studio/room reflections on matte-vinyl & hair | Built-in `PMREMGenerator` + `RoomEnvironment` or local HDRI | 100% deterministic when loaded before `continueRender` |
| **Subtle Depth of Field (DoF)** | Softly blurs FG shoulder & BG wall while locking focus on speaker | Add `@react-three/postprocessing` + `postprocessing` (`<DepthOfField>`) | Pin `focusDistance` mathematically to `camera.position.distanceTo(speakerPos)` |
| **Soft Bloom** | Gives sunbeams, lamps, and car headlights a warm storybook glow | `<Bloom luminanceThreshold={0.85} intensity={0.35} mipmapBlur />` | 100% deterministic |
| **Subtle Vignette & Grade** | Draws eye to the 9:16 center safe zone + unifies colors | `<Vignette darkness={0.28} offset={0.35} />` + gentle color grade | 100% deterministic; avoid temporal noise/jitter |

> **Important Remotion Rule:** Never use `useFrame()` for camera, animation, or VFX particles, and avoid temporal screen-space passes (like jittered N8AO/TAA) unless temporal dithering is explicitly locked off. Always run headless renders on Colab with `--gl=swangle` (ANGLE SwiftShader) and `EffectComposer` set to `enabled={false}`, `multisampling={0}`, calling `composer.render(0)` explicitly once per frame.

---

## 6. Validated & Locked Production Standard (Step A + Step B Signed Off)

Both rollout phases have been rendered on Colab, inspected by Showrunner, and **locked as the permanent Ep 2+ standard**:

1. **Step A — Core 3D Lighting, Shadows & Camera Grammar (PASSED & LOCKED):**
   - Verified in `shows/komu-studio/remotion/src/lookdev/Lookdev3DStepA.tsx` (`out/lookdev-3d-stepA/lookdev-3d-stepA-contact-sheet.png`, `0.33 CU`).
   - `PCFSoftShadowMap` (`2048x2048`, `bias: -0.0004`, `normalBias: 0.024`, `radius: 3.0`) + soft radial shoe/prop contact shadow discs; hemisphere `0.48`, warm 45° key `2.35`, front fill `0.18`, cool rim `1.42`, subtle `<fog>` (`6.5..18`), layered morning sunbeams (`opacity 0.10–0.14`), and 34 deterministic dust motes.
2. **Step B — Deterministic Lens Polish & Parallax Motion (PASSED & LOCKED):**
   - Verified in `shows/komu-studio/remotion/src/lookdev/Lookdev3DStepB.tsx` (`out/lookdev-3d-stepB/lookdev-3d-stepB-parallax.mp4` + `lookdev-3d-stepB-stills.png`, `0.14 CU`, zero flicker across 48 frames @ 24 fps).
   - **Locked packages:** `@react-three/postprocessing@2.16.3`, `postprocessing@6.36.4`.
   - **Locked composer recipe:** `EffectComposer` (`enabled={false}`, `multisampling={0}`, explicit `composer.render(0)`), renderer `NoToneMapping` so HDR Bloom runs before `ToneMappingMode.ACES_FILMIC`, `DepthOfField` (`worldFocusDistance` locked to `camera.position.distanceTo(speakerHead)`, `worldFocusRange: 0.76–0.78m`, `bokehScale: 2.8`, `resolutionScale: 0.75`), `Bloom` (`mipmapBlur`, `luminanceThreshold: 0.86`, `luminanceSmoothing: 0.22`, `intensity: 0.30`), `Vignette` (`eskil={false}`, `offset: 0.35`, `darkness: 0.25`).
   - **Locked OTS & VFX refinements:** Frame the listener's full shoulder/hijab curve in the foreground on OTS shots, add a warm reverse-OTS bounce (`~1.05`, `#ffe5c4`) so both speakers match brightness, keep OTS parallax arcs to `4°–6°` on longer beats, and angle sigh puffs slightly outward along the exhale vector.

---

## References & Proven Craft Sources
- Pixar / Stylized 3D Cinematography & Staging (silhouette readability, pushed angles, focal length psychology, motivated lighting & color scripts)
- Vertical 9:16 Short-Form Framing Principles (3-plane Z-axis layering, vertical blocking, safe-zone framing, avoiding horizontal pans)
- Dialogue Editing & 3D Camera Continuity (180-degree axis of action, OTS dirty singles, eyeline matching, L/J reaction cuts)
- Remotion + React Three Fiber Deterministic Rendering (`useCurrentFrame()` determinism, WebGL shadow maps, `--gl=angle`, avoiding temporal post-processing flicker)
