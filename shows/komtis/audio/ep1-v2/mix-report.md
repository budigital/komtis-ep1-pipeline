# KOMTIS Episode 1 v2 (*Sandal di Depan Kamar 04* — Horror Upgrade) — Audio Mix & QC Report

- **Show:** `komtis - komu mistis` (`shows/komtis/`)
- **Episode ID:** `ep1-sandal-kamar-04` (**v2 Horror Upgrade**; v1 `shows/komtis/audio/ep1/` and `shows/komtis/remotion/` left untouched)
- **Provider:** Google Cloud Vertex AI ONLY (`gemini-3.8-flash-tts`, `global`, project `<GCP_PROJECT_ID>`, `GEMINI_PLATFORM_API_KEY`). Zero AI Studio or OpenBot credits used.
- **Voice Lock:** `Charon` (`cand1-charon`, locked in `shows/komtis/audio/voice-cast.json`, `viseme: "rest"` only).
- **Schema Pre-Flight:** `node shows/komtis/remotion/scripts/preflight.mjs --episode-length shows/komtis/audio/ep1-v2/audio-timing.json` -> **PASS (`0` errors, `0` warnings)**.

## Changes in This Horror Upgrade Pass
1. **Re-voiced `N11` Only (Verbatim `"sedikit pun"`):**
   - Synthesized via Vertex AI `gemini-3.8-flash-tts` (`Charon`, tense close-mic whisper matching Wave 2).
   - Listen-verified 100% verbatim: `"Raka menahan napas. Nggak berani bersuara sedikit pun."`
   - Fit cleanly at `f1455..f1535` (`60.625s..63.958s`, exact `6f` gap before `N12` at `f1541`), keeping **all other 23 Charon stems (`N01–N10`, `N12–N24`), the locked `36f` silence drop (`f2735..f2771`), `endCardStartFrame: 3470`, and exact `3,542f` total runtime 100% unchanged!**
   - Updated `N11a` (`f1455..f1487`, `"Raka menahan napas."`) and `N11b` (`f1501..f1535`, `"Nggak berani bersuara\nsedikit pun."`, `<= 28 chars/line`, `max 2 lines`) in `audio-timing.json` and `captions.srt`.
2. **Real CC0 Wet-Rubber-on-Floor-Tiles Screech SFX (User-Approved Slower & Creepier Pass):**
   - Replaced synthetic filtered-noise squeaks with **real CC0 Public Domain foley** (`sneaker_skid.wav` by `shakaharu`, [Freesound #68247](https://freesound.org/people/shakaharu/sounds/68247/)), shaped with smooth pitch-linked slowdown and cold corridor tile reverb into 3 clean 48 kHz stereo stems in `sfx-wet-screech/`:
     - `01-kick-skid-screech.wav` — **REMOVED from master** at `f548` (`0:22.833s`) per user review (`"0:23 has unnecessary squeaky sfx, remove it"`). Hollow wooden rack thud (`f582` / `0:24.250s`) kept intact. Stem left in `sfx-wet-screech/` only for archive.
     - `02-corridor-drag-screech.wav` (`2.52s`, `0.50x -> 0.40x`) at `f696` corridor drag + short slices layered on wet stops (`f1112`) and receding steps (`f1681`).
     - `03-close-mic-behind-ear-screech.wav` (`2.41s`, `0.54x -> 0.41x`, stereo hard-right -> center-left) at `f2324` behind Raka's ear.
   - Listen-verified in isolation (`wet-rubber-tile-screech-audition.mp3`) AND in full mix across `0:21–0:33`, `0:45–0:52`, `1:10–1:22`, and `1:35–1:43`.
3. **Major Psychological Horror Soundscape Upgrade (FYP-Safe, Zero Clipping):**
   - Stronger 3-wave dynamic contrast: sub-drone drops hard (`-8.5` to `-9.5 dB`) during False Relief #1 (`N07–N08`) and False Relief #2 (`N13–N14`).
   - Added dissonant bowed-metal/cello swells (`Wave 1`, `Wave 2`, `Wave 3 max`), sharper electrical fluorescent *BZZT-TZT!* flickers (`N02`, `f832` vanish cue, `N20` strobe), heavier violent brass handle press & wood door rattle (`f1296`), organic cold ghostly breath-wind (`f2028`, `f2536`), louder crisp indoor *tik... tik...* water drops (`f2239`), racing muffled heartbeat (`f2419`), deep post-silence horror sub-boom & bowed cello sting (`f2771`), and final dark lingering horror drone sting (`f3424..f3542`).

## Master Specs & Loudness Verification
- **Total Runtime:** **`147.583s` (`3,542 frames` @ `24 fps`, exact `7,084,000` samples @ `48 kHz`)**
  - Lead-in ambient bed: `f0–f6` (`0.00–0.25s`)
  - Story body (`N01–N24` incl. `36f` silence drop): `f6–f3470` (`0.25–144.58s`)
  - Swappable `KOMTIS` EndCard tail: `f3470–f3542` (`72f` / `3.000s`)
- **Loudness & Dynamics (Phone-Friendly `40%`-Volume Standard):**
  - `komtis-ep1-v2-master.wav` (`27.02 MiB` / `48 kHz` stereo PCM): **`-11.51 LUFS`** integrated | **`-1.34 dBTP`** true peak (`<= -1.0 dBTP`) | **`3.20` LRA**
  - `komtis-ep1-v2-master.mp3` (`3.38 MiB` / `48 kHz` stereo `192 kbps`): **`-11.78 LUFS`** integrated | **`-1.26 dBTP`** true peak (`<= -1.0 dBTP`) | **`3.30` LRA**
- **Locked Climax Total Silence Drop (`SILENCE_DROP_CLIMAX`):** **`f2735..f2771` (`113.958s..115.458s`, exact `36f` / `1.500s`)** — verified **`0.000000`** WAV max absolute amplitude and **`-91.0 dB` mean / `-91.0 dB` max** on MP3.

## Exact Frame-Locked SFX Cue Sheet (for Motion Rig Sync)

| SFX ID | Frames (`24 fps`) | Time (`s`) | Description |
| :--- | :--- | :--- | :--- |
| `AMB_CORRIDOR_3WAVE` | `f0..f2735` | `0.000..113.958` | Dynamic 3-wave horror sub-drone, fluorescent hum, night crickets (**`+4.5 dB`** per user review #5; hard-cut at `N15`) |
| `SFX_HOOK_FLICKER` | `f309..f314` | `12.875..13.083` | Ominous fluorescent bulb *bzzt* flicker |
| `SFX_STEPS_RAKA` | `f326..f374` | `13.583..15.583` | Tired tile footsteps |
| `SFX_SANDAL_KICK_SQUEAK_RACK` | `f582..f593` | `24.250..24.708` | **Hollow wooden rack thud only (`f548` kick skid-screech removed per user review)** |
| `SFX_BOWED_SWELL_W1` | `f684..f823` | `28.500..34.292` | Rising dissonant bowed-metal / horror cello swell into window glimpse |
| `SFX_WET_DRAG_SQUEAK_W1` | `f696..f722` | `29.000..30.083` | **Slow eerie wet-rubber corridor drag squeak behind Raka** |
| `SFX_WINDOW_VANISH_FLICKER` | `f832..f840` | `34.667..35.000` | **Sharp electrical fluorescent `BZZT-TZT!` vanish cue** |
| `SFX_GRENDEL_LOCK` | `f998..f1063` | `41.583..44.292` | Relieved exhale, crisp brass *grendel* lock & wall switch click |
| `SFX_WET_FEET_STOP` | `f1112..f1189` | `46.333..49.542` | **Wet steps w/ damp rubber tile squeak stopping + dark sub-drop** |
| `SFX_HANDLE_VIOLENT_RATTLE` | `f1296..f1340` | `54.000..55.833` | **Heavy violent brass handle press & wood door rattle against grendel** |
| `SFX_BOWED_SWELL_W2` | `f1455..f1628` | `60.625..67.833` | Rising dissonant bowed cello tension + deeper heartbeat (`N11–N12`) |
| `SFX_HANDLE_RELEASE` | `f1650..f1656` | `68.750..69.000` | Metallic lever spring-back release click |
| `SFX_STEPS_RECEDE_RELIEF2` | `f1681..f1955` | `70.042..81.458` | **Receding wet steps w/ subtle damp rubber squeaks + relieved sigh** |
| `SFX_GHOST_BREATH_CORNER` | `f2028..f2086` | `84.500..86.917` | **Organic cold ghostly breath-wind in dark corner** (after cricket cut) |
| `SFX_WATER_DROP_INSIDE` | `f2239..f2264` | `93.292..94.333` | Crisp indoor water droplets *tik... tik...* |
| `SFX_BOWED_SWELL_W3_MAX` | `f2278..f2735` | `94.917..113.958` | Escalating dissonant bowed horror tension into climax |
| `SFX_HERO_RUBBER_SQUEAK_EAR` | `f2324..f2358` | `96.833..98.250` | **HERO close-mic stereo-panned wet-rubber squeak right behind ear** |
| `SFX_HEARTBEAT_CLIMAX` | `f2419..f2628` | `100.792..109.500` | Racing muffled heartbeat (~105–115 BPM) + frantic latch rip (`f2612`) |
| `SFX_GHOST_BREATH_CLOSE` | `f2536..f2584` | `105.667..107.667` | Second cold ghostly breath right before latch rip |
| `SFX_CLIMAX_STROBE` | `f2648..f2657` | `110.333..110.708` | Harsh fluorescent strobe crackle before silence |
| `SILENCE_DROP_CLIMAX` | `f2735..f2771` | `113.958..115.458` | **Exact `36f` (`1.500s`) `0.000000` total silence drop** |
| `SFX_POST_SILENCE_STING` | `f2771..f2877` | `115.458..119.875` | **Deep horror sub-boom & low bowed cello sting** on `N21` entry |
| `SFX_REVEAL_DROP` | `f3145..f3154` | `131.042..131.417` | Echoing wet drip beside pillow |
| `SFX_FINAL_HORROR_STING` | `f3424..f3542` | `142.667..147.583` | Lingering dark horror drone sting on `"sebelum bantalmu ikut basah."` |
| `AMB_ENDCARD_WIND` | `f3470..f3542` | `144.583..147.583` | Cold ghostly wind fade through `KOMTIS` EndCard |

## Listen Verification & Deliverables (`shows/komtis/audio/ep1-v2/`)
- **Isolated `N11` Listen Gate:** Listened directly to raw Vertex AI take — 100% verbatim `"Raka menahan napas. Nggak berani bersuara sedikit pun."`, matching Wave 2 close-mic whisper.
- **Real CC0 Wet-Rubber Screech Listen Gate:** Replaced earlier synthetic sweeps with real CC0 foley (`Freesound #68247`), slowed and darkened with corridor tile reverb after user feedback, approved via `wet-rubber-tile-screech-audition.mp3`.
- **Full Master Listen Gate:** Listened across every replaced beat (`0:21–0:33`, `0:45–0:52`, `1:10–1:22`, `1:35–1:43`) in rebuilt `komtis-ep1-v2-master.mp3` — verified crisp phone-volume Charon voice, realistic slow eerie rubber-on-tile screeches cutting cleanly through the horror bed, zero clipping/pops, exact `36f` silence drop (`0.000000`), and `audio-timing.json` / `captions.srt` / `remotion/` untouched.
- **Deliverables:** `komtis-ep1-v2-master.wav`, `komtis-ep1-v2-master.mp3` (attached), `wet-rubber-tile-screech-audition.mp3`, `sfx-wet-screech/*.wav`, `audio-timing.json` (`54` synced blocks, `preflight` PASS `0` errors), `captions.srt`, `mix-report.md`.
