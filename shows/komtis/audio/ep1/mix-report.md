# KOMTIS Episode 1 (*Sandal di Depan Kamar 04*) — Audio Mix & QC Report

- **Show:** `komtis - komu mistis` (`shows/komtis/`)
- **Episode ID:** `ep1-sandal-kamar-04`
- **Provider:** Google Cloud Vertex AI ONLY (`gemini-3.8-flash-tts`, `global`, project `<GCP_PROJECT_ID>`, `GEMINI_PLATFORM_API_KEY`). Zero AI Studio or OpenBot credits used.
- **Voice Lock:** `Charon` (`cand1-charon`, locked in `shows/komtis/audio/voice-cast.json`, `viseme: "rest"` only).
- **Schema Pre-Flight:** `node shows/komtis/remotion/scripts/preflight.mjs --episode-length shows/komtis/audio/ep1/audio-timing.json` -> **PASS (`0` errors, `0` warnings)**.

## Master Specs & Loudness Verification (Updated — Loudness & Clarity Boost v2)
- **Total Runtime:** **`144.167s` (`3,460 frames` @ `24 fps`, exact `6,920,000` samples @ `48 kHz`)** — cleanly inside `120–150s` (`2,880–3,600f`).
  - Lead-in ambient bed: `f0–f6` (`0.00–0.25s`, zero dead air from frame 0)
  - Story body (`N01–N25` incl. `36f` silence drop): `f6–f3388` (`0.25–141.17s`)
  - Swappable `KOMTIS` end-card tail: `f3388–f3460` (`72f` / `3.000s`)
- **Before / After Loudness & Dynamics (`ffprobe` / `ffmpeg loudnorm`):**

| File | Before (v1) | After (v2 Boost) | Change |
| :--- | :--- | :--- | :--- |
| `komtis-ep1-master.wav` | `-14.23 LUFS` / `-1.37 dBTP` / `3.60 LRA` (`144.133s`, `6,918,400` samp) | **`-11.09 LUFS` / `-1.33 dBTP` / `2.70 LRA`** (`144.167s`, `6,920,000` samp) | **`+3.14 dB`**, exact `3,460f` |
| `komtis-ep1-master.mp3` | `-14.50 LUFS` / `-1.28 dBTP` / `3.50 LRA` (`3,460,652 B`) | **`-11.35 LUFS` / `-1.18 dBTP` / `2.70 LRA`** (`3,461,228 B`) | **`+3.15 dB`**, `<= -1.0 dBTP` |

- **EQ, Compression & Bus Balance (Re-mastered from locked `N01–N25` stems; zero TTS re-generation, zero timing changes):**
  - **Voice Bus (Charon):** `highpass=f=75:poles=2` (cleans sub-rumble mud), `-1.2 dB @ 260 Hz` (`Q=1.2`, trims boxiness while keeping baritone warmth), `+2.3 dB @ 3.1 kHz` (`Q=1.1`, hushed consonant clarity for small/phone speakers at 40% volume), `-0.8 dB @ 6.0 kHz` (`Q=2.0`, avoids harshness/sibilance), smooth optical-style compression `2.8:1` (`threshold=-21dB`, `attack=12ms`, `release=140ms`, `knee=6`, `makeup=+2.2dB`).
  - **SFX & Ambient Bed Buses:** Discrete Foley SFX (grendel clicks, rubber squeak, tile footsteps, bulb flicker, switch click) lifted `+2.4 dB` (`1.32x`) with gentler speech ducking (`-1.8 dB`); ambient drone high-passed at `40 Hz` and ducked deeper (`-5.7 dB` under voice, `0.92x` bed level) so pauses breathe without mud.
  - **Master Limiter:** `+11.80 dB` calibrated gain into a `4x` oversampled true-peak limiter (`limit=0.855` / `-1.36 dBFS`, `attack=3ms`, `release=50ms`), zero clipping or pumping.
- **Locked Climax Total Silence Drop (`SILENCE_DROP_CLIMAX`):** **`f2793–f2829` (`116.375s–117.875s`, exact `36 frames` / `1.500s`)** — verified **`0.000000`** max absolute amplitude across the entire WAV window (`20 ms` cosine fade-out, `4 ms` micro fade-in, zero click/pop) and **`-91.0 dB` mean / `-91.0 dB` max** on the encoded MP3.
- **v2 Listen Verification (`komtis-ep1-master.mp3`):** Directly listened to `N01–N03` (`0:00–0:22`), `N08–N11` (`0:42–1:05`), `N17–N18` (`1:30–1:44`), and `N20–N25` + silence drop + end-card (`1:50–2:24`). Crisp hushed-voice clarity, zero harshness/clipping, organic Foley clicks/squeaks intact, eerie horror mood preserved.
- **Files Saved (`shows/komtis/audio/ep1/`):**
  - `komtis-ep1-master.wav` (`26.40 MiB` / `27,680,044 B`, `48 kHz` stereo PCM, exact `6,920,000` samples / `3,460f`)
  - `komtis-ep1-master.mp3` (`3.30 MiB` / `3,461,228 B`, `48 kHz` stereo `192 kbps`, attached)
  - `audio-timing.json` (`29` caption blocks, UNTOUCHED)
  - `captions.srt` (`29` synced SRT blocks, UNTOUCHED)
  - `mix-report.md` (this file)

## Per-Stem Listen-Gate Log (`N01–N25`)
Every raw stem was listened to directly before mixing; 17 overly slow Pass 1 takes (`58–88 WPM`) were re-rolled for tighter natural pacing (plus fixing slight `sen-dal` -> crisp `san-dal` in `N23`). Full `komtis-ep1-master.mp3` was also listened to end-to-end.

| Stem | Frames (`24 fps`) | Time (`s`) | Expr | Listen Check |
| :--- | :--- | :--- | :--- | :--- |
| `N01` | `f6–f200` | `0.25–8.33` | `HUSHED` | v1 kept (natural chilling cold hook, bridges Shots 01–02); 100% verbatim |
| `N02` | `f207–f315` | `8.63–13.13` | `HUSHED` | v1 kept; 100% verbatim, crisp `dinding lorong` |
| `N03` | `f322–f470` | `13.42–19.58` | `NEUTRAL` | v1 kept; 100% verbatim, clear `kamar nol empat` |
| `N04` | `f477–f611` | `19.88–25.46` | `NEUTRAL` | v1 kept; 100% verbatim, crisp `sandal jepit hijau kusam` |
| `N05` | `f618–f762` | `25.75–31.75` | `HUSHED` | r2 reroll; tighter natural pacing, 100% verbatim |
| `N06` | `f769–f879` | `32.04–36.63` | `NEUTRAL` | v1 kept; 100% verbatim, understated tone |
| `N07` | `f886–f1003` | `36.92–41.79` | `HUSHED` | v1 kept; 100% verbatim, smooth eerie close |
| `N08` | `f1012–f1148` | `42.17–47.83` | `NEUTRAL` | v1 kept; 100% verbatim, crisp `rak sepatu` |
| `N09` | `f1155–f1257` | `48.13–52.38` | `NEUTRAL` | r2 reroll; crisp `grendel pintu kamar nol empat`, 100% verbatim |
| `N10` | `f1265–f1400` | `52.71–58.33` | `TENSE` | r2 reroll (9.67s -> 6.50s); crisp `celah bawah pintu kamar nol empat` |
| `N11` | `f1407–f1545` | `58.63–64.38` | `TENSE` | r2 reroll (8.37s -> 6.19s); 100% verbatim |
| `N12` | `f1552–f1657` | `64.67–69.04` | `HUSHED` | v1 kept; 100% verbatim, quiet dread |
| `N13` | `f1664–f1790` | `69.33–74.58` | `NEUTRAL` | r2 reroll; 100% verbatim, restrained tone |
| `N14` | `f1797–f1928` | `74.88–80.33` | `TENSE` | r2 reroll (8.08s -> 6.63s); 100% verbatim |
| `N15` | `f1935–f2024` | `80.63–84.33` | `TENSE` | r2 reroll (5.22s -> 4.01s); 100% verbatim |
| `N16` | `f2031–f2166` | `84.63–90.25` | `TENSE` | r2 reroll; 100% verbatim |
| `N17` | `f2173–f2286` | `90.54–95.25` | `HUSHED` | v1 kept; 100% verbatim |
| `N18` | `f2294–f2470` | `95.58–102.92` | `HUSHED` | v1 kept; 100% verbatim, natural slow drift |
| `N19` | `f2477–f2595` | `103.21–108.13` | `TENSE` | r2 reroll; 100% verbatim |
| `N20` | `f2602–f2688` | `108.42–112.00` | `TENSE` | r2 reroll (4.73s -> 3.87s); crisp `grendel pintu` |
| `N21` | `f2697–f2793` | `112.38–116.38` | `DREAD` | r2 reroll (6.25s -> 4.32s); tight clipped *"Kosong."* |
| `N22` | `f2829–f2989` | `117.88–124.54` | `DREAD` | r2 reroll; hits cold after `36f` silence drop, 100% verbatim |
| `N23` | `f2996–f3159` | `124.83–131.63` | `DREAD` | r2 reroll (9.22s -> 7.59s); fixed crisp `san-dal`, 100% verbatim |
| `N24` | `f3167–f3306` | `131.96–137.75` | `DREAD` | v1 kept; deep haunting setup, 100% verbatim |
| `N25` | `f3313–f3388` | `138.04–141.17` | `DREAD` | v1 kept; chilling downward final punchline, 100% verbatim |

## Notes for Motion Rig (Wave 2B Assembly)
- Use `shows/komtis/audio/ep1/audio-timing.json` as the single source of truth for shot boundaries, caption cues (`29` blocks, `<= 28 chars/line`), and the locked **`36f` silence drop (`f2793–f2829`)**.
- Bridge `N01` (`f6–f200`) smoothly across Shots 01 and 02.
- End-card (`KOMTIS — KOMU MISTIS`) occupies `f3388–f3460` (`72f` / `3.000s`).
