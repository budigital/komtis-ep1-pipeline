# komtis - komu mistis (Main Show Blueprint — Locked v1.1)

Status: **Main Show Active (`shows/komtis/`)** — Promoted to `mainShowId: "komtis"` on `2026-12-25` (`ceritakomu` / `shows/komu-studio/` sunset and removed from disk). Finished episodes bundle all manual-upload deliverables into `publish/<episode-slug>/`.

## 1. Core Concept & A/B Rebrand Plan
- **Show Title:** `komtis - komu mistis` (**KOMTIS**)
- **Genre:** Standalone Indonesian atmospheric & psychological horror one-shots (*horor lokal / cerita mistis / urban legend*).
- **World Separation:** Zero story, cast, or tone overlap with `@ceritakomu` slice-of-life. Rebrand-ready: never hard-bake `@ceritakomu` inside 3D scenes or narrator scripts; keep the `KOMTIS` stamp solely on a swappable `72f` end-card layer.
- **A/B Test Rules:** 3 standalone horror one-shots compared against `@ceritakomu` Chapter 1 (3 episodes), staggered by >= 48h in a **`21:00 to 22:30 WIB`** late-night slot and separate TikTok Playlist. Judge by 72h & 7d percentage medians (3s hold, Avg % Watched, Completion, Engagement/Views, Follows/1K). Retire the losing format via **Private (Only me)**, never bulk-delete.

## 2. Format & Technical Specs (Charter v2.0 Pipeline)
- **Aspect Ratio & Frame Rate:** `9:16` (`1080x1920`), locked to **24 fps** across Remotion, Three.js, and `audio-timing.json`.
- **Pilot Runtime:** **`2.0 to 2.5 minutes`** (`120 to 150s` = `2,880 to 3,600 frames` @ `24 fps`). Unlocks `3.0 to 3.5 min` once Ep 1 to 2 prove retention.
- **Safe Zones & Captions:** Symmetric content safe zone `x: 160..920`, `y: 150..1500`; captions centered at `540 px` (`x: 180..900`, `y: 1260..1460`), `<= 28 chars/line`, max 2 lines.
- **Audio & Narration Lock:** **Solo Narrator ONLY** (zero to minimal character dialogue; `viseme: "rest"` only — zero lip-sync overhead). Calm, hushed, low Indonesian storyteller (`115 to 130 WPM`) via Vertex AI `gemini-3.8-flash-tts` (`global`), mixed to `-14.0 LUFS` / `<= -1.0 dBTP` with continuous dark room-tone/sub-bass bed (zero dead air in the first `30s`; reserve the **`1.5s` total silence drop** strictly for the climax reveal).
- **HQ Master & Preview Standard:** Fast `540x960` review preview approved first, then direct Remotion HQ master (`8 to 10 Mbps` H.264 High, `bt709`, `+faststart`) + `< 8 MB` `*-preview.mp4`.

## 3. Locked 2.5D Visual Direction (KOMTIS Style)
Fuses warm backlit amber night glow and solid matte-black silhouettes with simple non-realistic flat geometric 2D figures, tight circular pools of darkness, vertical analog film grain, and punchy 2-line hooks inside our real **foggy 3D miniature Indonesian night rooms** (Step B Three.js + Remotion post-processing: `PCFSoftShadowMap`, `<fog>`, `DepthOfField`, subtle `Bloom`, `ACES_FILMIC`, `Vignette`). *(Do not refer to this style by its retired early label in future docs, briefs, or packaging.)*

### Character & Trademark Locks
- **Proportions:** Ultra-simple flat geometric 2D (`~3.5 to 4-head`), zero realistic anatomy, zero anime/human shading, `3 to 4` pose cutouts per character.
- **Living Humans (KOMTIS Silhouette Trademark):** Solid matte charcoal-black silhouette body (`#121216` to `#1B1A20`) with subtle warm-amber backlight rim + flat pale parchment face (`#E4D5B7`) + **hollow pitch-black oval eyes with one warm-amber pinprick catchlight**. Strictly **100% nose-free** on all expressions (including wide-eyed dread) and blank or minimal flat-dash mouth. Reserve half-shadow face lighting strictly for climax/reveal beats.
- **Supernatural Entities / Ghosts:** Strictly **faceless dark mist silhouettes with two faint amber pinprick eyes only** (never wear the pale human face) so living characters stay immediately distinct.
- **Signature Horror Motif (Lagging Shadow):** The character's 3D cast floor shadow occasionally **lags `4 to 8 frames` behind** or tilts slightly differently as an unmentioned rewatch/comment hook.
- **Approved Visual Proofs (`characters/style-explorations/`, legacy filenames kept intact):**
  - `komtis-topeng-kelir-scene.png`
  - `komtis-topeng-kelir-cast-sheet.png`
  - `komtis-topeng-kelir-cover-mockup.png`

### Cover & Grid System
- Thin **`8 px` vertical left-edge color accent bar** (amber = *kosan*, sickly olive = *jalan malam*, muted crimson = *pamali*) instead of a heavy bottom band.
- Clean upper-middle third so the pale nose-free face stares straight out from the grid.
- Minimal top-safe badge **`KOMTIS · ONE-SHOT`**.
- Punchy 2-line hook inside `x: 160..920` lower third (`4 to 6` words/line: ivory setup + amber/crimson twist).

## 4. Pacing, Retention & FYP Safety Locks
- **Psychological Horror Story Recipe (LOCKED for Ep 2+):** Follow [`docs/psychological-horror-story-recipe.md`](docs/psychological-horror-story-recipe.md) for every Ep 2+ Raw Story and script: 2 AM confessional tone, 10-beat `145s` flow (`0-2s` cold open, `40-55s` evidence break, `105-125s` climax, `125-142s` second-realization consequence), progressive spatial invasion, unacknowledged viewer-first clues, sound-as-story payoffs, short concrete calm Bahasa Indonesia narration (`190–250` spoken words @ `115–130 WPM`), and the mandatory 5-question story gate.
- **`0:00 to 0:02` Cold-Open Hook (LOCKED for Ep 2+):** Starting with **Ep 2 and all later `komtis` episodes**, open cold inside the first **2 seconds** on a punchy action, visual reaction, or conflict/crisis line instead of a gentle setup or slow narrator intro (no intro logo), directly targeting the `0:02` TikTok drop-off. *(Ep 1 keeps its locked `0:00 to 0:05` cold hook.)*
- **Visual Cadence:** Story beats every `12 to 18s`; **camera/framing/light refresh every `4 to 6s`** (`24 to 35` distinct visual shifts per episode), accelerating to **`0.5 to 1.0s` quick cuts** at the climax.
- **`0:40 to 0:55` Mid-Video Open Loop:** Mandatory new mystery/escalation right before the 1-minute swipe cliff.
- **Hidden Background Easter Egg:** At least one subtle unmentioned 2D background clue per episode to fuel timestamp comments and rewatches.
- **Lingering Ambiguous Ending:** Eerie psychological realization (zero cheap jumpscares), debate-sparking final line, and clean swappable `KOMTIS` end-card.
- **TikTok FYP Safety:** Atmospheric/psychological dread only; strictly no graphic gore, realistic violence, self-harm, slurs, real brand names, or `"Budi"`.

## 5. Locked 3-Episode A/B Test Slate (`episodes/pilot-pitches.md`)
All 3 standalone one-shots share **1 modular dark 3D Indonesian set (`komtis-kosan-modular-v1`: corridor + attached small bedroom)** with swapped lighting palettes, small props, and fresh KOMTIS 2D sprite packs:
1. **Ep 1 — *Sandal di Depan Kamar 04*** (`~2:25`, `3,480f`, Raka): Extra sandals outside Door `04` moved away, yet two motionless bare-foot shadows remain under the door; swap payoff. *(Door number aligned to `04` so Ep 3 owns `07`.)*
2. **Ep 2 — *Suara dari Kontrakan Sebelah*** (`~2:28`, `3,552f`, Dina): 2 AM knocks from a room locked for 5 years match Dina's own rhythm before shifting inside her own wardrobe.
3. **Ep 3 — *Jam Kosong di Ujung Lorong*** (`~2:22`, `3,408f`, Tegar): `02:13` blackout reveals an impossible glowing ajar Door `07` where bare concrete wall stood.

## 6. Locked Ep 3+ Lean 4-Checkpoint Production Workflow
Applies to **Episode 3 and all later `komtis` episodes** to minimize token/Colab waste and catch visual/story details early:
1. **Checkpoint 1 — Story + Script + Shot/Sprite/Prop Matrix:** User approves plain-text Raw Story + 5-Question Gate; `script.md` locks a per-shot **Shot -> Sprite Pose -> Prop-in-Hand vs. On-Set** table before any art or code begins.
2. **Checkpoint 2 — Audio & Sprites User Sign-Off (`0` Colab CU):** Sound Stage and Character Forge run first (no early Motion Rig stub scaffolds); Showrunner immediately attaches the inline `< 8 MB` `.mp3` player + sprite contact sheet for user sign-off before Motion Rig starts.
3. **Checkpoint 3 — Build Once -> Key Stills + Script-Detail Diff -> User Sign-Off:** Motion Rig builds **once** with locked audio and sprites, passes local pre-flight, renders **only the ~24–30 shot key stills** (plus optional 0-CU local `ffmpeg` animatic), completes a **shot-by-shot script-detail diff**, and presents the stills to the user BEFORE any full MP4 render.
4. **Checkpoint 4 — Single Render + Range-Only Patches (`--frames`):** After user stills sign-off, render the full episode once; any subsequent shot fixes re-render **only affected `--frames=start-end` ranges** stitched with `ffmpeg`, followed by Showrunner Watch + Listen QC, `< 8 MB` inline preview, HQ master + cover, and `publish/<episode-slug>/` bundle assembly.
