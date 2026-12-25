# komtis - komu mistis | Episode 1 (v2 Rewrite): "Sandal di Depan Kamar 04"

> **Why v2 Exists:** Honest review of v1 showed two gaps: (1) tension felt flat without *false relief* waves, and (2) swapped sandals alone felt like a polite riddle instead of real 2 AM *kosan* dread. **v2** rebuilds the story around a **3-Wave Tension Curve** (Build → False Relief → Higher Spike → False Safety → Suffocating Inside-Room Dread → Climax Silence Drop → Proximity Reveal) using **zero new 3D sets or sprites** (reuses `komtis-kosan-modular-v1` and all 6 existing Raka RGBA poses).

- **Show:** `komtis - komu mistis` (`shows/komtis/`)
- **Episode ID:** `ep1-sandal-kamar-04` (**Draft v2 — pending user approval before re-TTS/re-render**)
- **Modular 3D Set:** `komtis-kosan-modular-v1` (reuses all 7 existing anchors)
- **Aspect / Frame Rate:** `9:16` (`1080x1920`), **24 fps locked**
- **Total Runtime:** **`145.0s` (`3,480 frames`, `f0–f3479`)**
  - Story Body: `0:00.0–2:22.0` (`f0–f3407`, `3,408f`)
  - Swappable End-Card (`KOMTIS — KOMU MISTIS`): `2:22.0–2:25.0` (`f3408–f3479`, `72f`)
- **Voice Policy:** **Solo Narrator ONLY** (`viseme: "rest"` on every line; zero character dialogue; Vertex AI `gemini-3.8-flash-tts`, `115–130 WPM`, `15%` breath headroom)
- **Safe Zones:** Content `x: 160..920, y: 150..1500`; Captions centered at `540 px` (`x: 180..900`), **`<= 28 chars/line`, max 2 lines**, **100% verbatim**
- **FYP Safety:** Atmospheric & psychological Indonesian dread only. Zero gore, blood, violence, self-harm, slurs, real brands, `"Budi"`, `@ceritakomu`, or Door `07`.

---

## Research-Backed Tension-Wave Design (Up → Down → Higher Up)

What actually scares viewers in 2-minute short-form horror (Indonesian *horor kosan* + global micro-horror):
1. **Contrast creates terror (*False Safety*):** Flat tension numbs the audience. You must drop the threat briefly (*"oh, it's just the wind / just a drunk neighbor"*) so the viewer exhales right before the rug pulls out harder.
2. **Invasion of the safest place:** Horror hits hardest when the threat crosses the barrier that *should* protect you (locked door handle slowly turning → footsteps leaving → realizing the wet rubber sound is **already behind you inside the room**, ending right beside your pillow).
3. **Sensory proximity & sound waves (60% of dread):** Low rising sub-bass for build, sudden thinning/quiet for false safety, crisp physical Foley (wet rubber drag, metallic handle press, slow exhale), **`1.5s` dead silence** strictly before the reveal.

```mermaid
flowchart LR
  H["0:00 Hook: Rule & Consequence (HIGH)"] --> W1["0:12-0:34 Wave 1: Sandals + Entity Glimpse (UP)"]
  W1 --> R1["0:34-0:42 False Relief #1: Empty Hall, Safe Lock (DOWN)"]
  R1 --> W2["0:42-1:02 Wave 2 (Open Loop): Feet + Handle Turns (HIGHER)"]
  W2 --> R2["1:02-1:14 False Relief #2: Steps Leave, Gap Bright (DOWN)"]
  R2 --> W3["1:14-1:44 Wave 3: Sound Is INSIDE Room (SUFFOCATING)"]
  W3 --> C["1:44-1:57 Rapid Cuts + 1.5s Silence Drop (APEX)"]
  C --> E["1:57-2:22 Footprints to Pillow + Viewer Warning (LINGER)"]
```

---

## Existing Assets Reused (Zero Wasted Work)
- **Set Anchors:** `CORRIDOR_MID`, `DOOR_04_OUTSIDE`, `DOOR_04_FLOOR_GAP`, `SHOE_RACK_END`, `END_WINDOW_BARS`, `BEDROOM_04_INSIDE`, `BEDROOM_04_BED_CORNER`
- **All 6 Raka Poses (`Topeng Kelir`, nose-free, `deltaY=0`):** `raka-walk-cautious`, `raka-stand-glance`, `raka-crouch-door-peek`, `raka-dread-freeze`, `raka-half-shadow-climax`, `raka-recoil-shock`
- **Entity & Props:** `entity-mist-pinpricks`, `prop-sandal-extra` (dusty green), `prop-sandal-raka` (dark charcoal/navy), `door-04` plate
- **Note for Motion Rig:** Two tiny 2D floor decals elevate v2 massively without mesh rebuilds: (a) **damp dark tile footprint trail** leading from doorway toward mattress edge, (b) subtle **door-handle tilt animation** on `DOOR_04_INSIDE`.

---

## Narrator Direction (`speechMetadata.style`)

> `"Calm, hushed, low-pitched Indonesian late-night horror storyteller with tight emotional control. NOT monotone: drop almost to a restrained whisper on tense close-up moments, soften slightly to sound reassuring during the two false-relief beats, then turn cold, dead-still, and intimate on the final warning. Natural 115-130 WPM pacing with sharp quiet pauses before revelations. Zero screaming, zero cartoonish spooky voice, zero radio boom."`

---

## Audio Wave Map (`-14.0 LUFS` target / `<= -1.0 dBTP`, or boosted `-11.1 LUFS` per preview feedback)
- **`0:00.0–0:30.0` (Zero Dead Air):** Continuous low sub-bass drone (`-26 dB`) + night crickets (`-30 dB`) + fluorescent buzz (`-28 dB`).
- **`0:34.0–0:42.0` (False Relief #1):** Pull sub-bass down `-6 dB`; warm steady crickets & room tone breathe calmly.
- **`0:42.0–1:02.0` (Wave 2 Spike):** Sub-bass swells tight; crisp **wet slap/drip**, **heavy metallic door-handle creak pressing downward against lock**.
- **`1:02.0–1:14.0` (False Relief #2):** Drop sub-bass out slightly; heavy wet steps fade cleanly away down the hall; quiet exhaled sigh.
- **`1:14.0–1:55.0` (Wave 3 Suffocating Build):** Cut crickets completely! Pure claustrophobic bedroom air + low rising drone + **close behind-ear wet rubber *squelch*** + muffled heartbeat accelerating.
- **`1:55.0–1:56.5` (`f2760–f2795`, `36f` = `1.5s`):** **LOCKED TOTAL SILENCE DROP.** Hard-cut ALL sound to true `-inf dB` right as Door `04` cracks open.
- **`1:56.5–2:22.0`:** Deep hollow bass impact fading into cold dead room tone for the pillow-footprint reveal & viewer warning.

---

## Full 24 fps Production Script (3,480 Frames / 145.0s)

> **Caption Rule:** Every caption block below is **100% verbatim** to its spoken line, pre-broken to **`<= 28 chars/line`, max 2 lines**, centered at `540 px`. Sound Stage should align final `startFrame/endFrame` to measured `10 ms` acoustic RMS onsets once v2 TTS is rendered.

---

### HOOK — Immediate Dread & Consequence (`0:00.0–0:11.0`, `f0–f263`) **[TENSION: HIGH]**

#### Shot 01 | `0:00.0–0:06.0` (`f0–f143`) | `ANCHOR: CORRIDOR_MID -> DOOR_04_OUTSIDE`
- **Visual / Camera:** Zero intro logo. Immediate slow creeping push-in through flickering amber fog toward `door-04` and the dusty green `prop-sandal-extra` pressed tight against the door crack (toes pointed INWARD).
- **SFX:** Instant low sub-bass + night crickets + fluorescent buzz (zero dead air from `f0`).
- **Line `N01` (`viseme: "rest"`):**
  - *Spoken:* "Kalau jam dua pagi ada sandal jepit hijau kusam di depan pintumu... jangan pernah kamu sentuh."
  - *Captions:*
    ```
    Kalau jam dua pagi ada
    sandal jepit hijau kusam
    ```
    ```
    di depan pintumu...
    jangan pernah kamu sentuh.
    ```

#### Shot 02 | `0:06.0–0:11.0` (`f144–f263`) | `ANCHOR: DOOR_04_OUTSIDE`
- **Visual / Camera:** Tight low macro tilting up from the green rubber sandals to the dark seam of the wooden door. Slight `4°` push-in; bulb flickers dimly once.
- **SFX:** Low taut cello-like sub-tone swell.
- **Line `N02` (`viseme: "rest"`):**
  - *Spoken:* "Karena begitu kamu pindahin... pemiliknya bakal ngira kamu ngajak dia masuk."
  - *Captions:*
    ```
    Karena begitu kamu pindahin,
    pemiliknya bakal ngira
    ```
    ```
    kamu ngajak dia masuk.
    ```

---

### WAVE 1 — Rule Broken & First Creepy Glimpse (`0:11.0–0:34.0`, `f264–f815`) **[TENSION: UP]**

#### Shot 03 | `0:11.0–0:17.0` (`f264–f407`) | `ANCHOR: CORRIDOR_MID`
- **Visual / Camera:** Medium-wide corridor. Raka enters smoothly from FG pillar (`raka-walk-cautious`, `deltaY=0`), shoulders slumped and exhausted.
- **SFX:** Slow tired footsteps on cool tiles.
- **Line `N03` (`viseme: "rest"`):**
  - *Spoken:* "Malam itu Raka baru pulang lembur ke kamar nol empat. Dia nggak tahu aturan itu."
  - *Captions:*
    ```
    Malam itu Raka baru pulang
    lembur ke kamar nol empat.
    ```
    ```
    Dia nggak tahu aturan itu.
    ```

#### Shot 04 | `0:17.0–0:23.0` (`f408–f551`) | `ANCHOR: DOOR_04_OUTSIDE`
- **Visual / Camera:** OTS past Raka (`raka-stand-glance`) looking down at `prop-sandal-extra` touching his dark `prop-sandal-raka`.
- **SFX:** Tired sigh, soft rubber scrape as Raka nudges the green pair away.
- **Line `N04` (`viseme: "rest"`):**
  - *Spoken:* "Kesal lihat sandal asing menghalangi pintu, dia menendangnya ke rak sepatu di ujung lorong."
  - *Captions:*
    ```
    Kesal lihat sandal asing,
    dia menendangnya ke
    ```
    ```
    rak sepatu di ujung lorong.
    ```

#### Shot 05 | `0:23.0–0:28.0` (`f552–f671`) | `ANCHOR: SHOE_RACK_END`
- **Visual / Camera:** Quick tight shot of `prop-sandal-extra` settling crooked on the bottom shelf of `SHOE_RACK_END`. Fog curls slowly past.
- **SFX:** Hollow wooden thud (`f612`) — echoing a beat too long.
- **Line `N05` (`viseme: "rest"`):**
  - *Spoken:* "Baru saja berbalik... terdengar suara karet basah terseret di belakangnya."
  - *Captions:*
    ```
    Baru saja berbalik...
    terdengar karet basah
    ```
    ```
    terseret di belakangnya.
    ```

#### Shot 06 | `0:28.0–0:34.0` (`f672–f815`) | `ANCHOR: END_WINDOW_BARS` (**HIDDEN EASTER EGG**)
- **Visual / Camera:** Whip-cut reverse angle down the dark foggy hall past Raka (`raka-stand-glance`).
  - **HIDDEN EASTER EGG (`0:28.5–0:33.5`, `f684–f804` — UNMENTIONED):** Deep behind `END_WINDOW_BARS`, **`entity-mist-pinpricks`** stands barely visible in fog (`opacity 0.55`), two tiny amber pinpricks staring straight down the hall. Vanishes cleanly on bulb flicker (`f804`).
- **SFX:** Single wet rubber *srek...* (`f690`), crisp bulb flicker *zz-t* (`f804`).
- **Line `N06` (`viseme: "rest"`):**
  - *Spoken:* "Raka spontan menoleh ke ujung lorong yang gelap."
  - *Captions:*
    ```
    Raka spontan menoleh
    ke ujung lorong yang gelap.
    ```

---

### FALSE RELIEF #1 — Catch Your Breath (`0:34.0–0:42.0`, `f816–f1007`) **[TENSION: DOWN]**

#### Shot 07 | `0:34.0–0:38.0` (`f816–f911`) | `ANCHOR: CORRIDOR_MID`
- **Visual / Camera:** Corridor bulb steadies to warm calm amber. Completely empty hallway. No silhouette, no motion.
- **SFX:** Sub-bass drops `-6 dB`; warm night crickets breathe softly.
- **Line `N07` (`viseme: "rest"`):**
  - *Spoken:* "Kosong. Cuma angin malam dari jendela teralis."
  - *Captions:*
    ```
    Kosong. Cuma angin malam
    dari jendela teralis.
    ```

#### Shot 08 | `0:38.0–0:42.0` (`f912–f1007`) | `ANCHOR: BEDROOM_04_INSIDE`
- **Visual / Camera:** Inside Room `04`. Raka slides the brass **`grendel pintu`** shut cleanly and clicks the room lamp off. Warm safe exhale beat.
- **SFX:** Crisp latch *klak* (`f948`), switch *klik* (`f972`), soft relieved exhale.
- **Line `N08` (`viseme: "rest"`):**
  - *Spoken:* "Raka menghela napas, mengunci grendel pintu, lalu mematikan lampu."
  - *Captions:*
    ```
    Raka menghela napas,
    mengunci grendel pintu,
    ```
    ```
    lalu mematikan lampu.
    ```

---

### WAVE 2 (OPEN LOOP!) — Door Handle Turns (`0:42.0–1:02.0`, `f1008–f1487`) **[TENSION: HIGHER]**

#### Shot 09 | `0:42.0–0:47.5` (`f1008–f1139`) | `ANCHOR: DOOR_04_FLOOR_GAP` (**OPEN LOOP**)
- **Visual / Camera:** Low extreme macro on `DOOR_04_FLOOR_GAP`. The horizontal amber strip suddenly goes dark as **two wet bare-foot shadows slide silently into frame** and lock dead still. Faint dark moisture beads glisten along the tile crack.
- **SFX:** Soft *plak... plak...* wet footsteps **stopping dead** outside (`f1038`), followed by a slow low sub-bass drop (`f1060`).
- **Line `N09` (`viseme: "rest"`):**
  - *Spoken:* "Lima menit kemudian... dua bayangan kaki basah berhenti tepat di celah bawah pintu kamar nol empat."
  - *Captions:*
    ```
    Lima menit kemudian...
    dua bayangan kaki basah
    ```
    ```
    berhenti tepat di celah
    bawah pintu kamar nol empat.
    ```

#### Shot 10 | `0:47.5–0:53.5` (`f1140–f1283`) | `ANCHOR: BEDROOM_04_INSIDE`
- **Visual / Camera:** Tight close-up on the inner brass door handle & `grendel pintu`. **Slowly, deliberately, the handle presses downward**... hits the lock stop with a sharp metallic *klik*... **and stays pressed down** vibrating faintly!
- **SFX:** Heavy slow metal lever creak (`f1168–f1224`), taut rattle against locked `grendel` (`f1228`).
- **Line `N10` (`viseme: "rest"`):**
  - *Spoken:* "Lalu pelan-pelan... gagang pintu di luar ditekan ke bawah. Berhenti... tepat di batas grendel."
  - *Captions:*
    ```
    Lalu pelan-pelan... gagang
    pintu ditekan ke bawah.
    ```
    ```
    Berhenti tepat di grendel.
    ```

#### Shot 11 | `0:53.5–0:58.0` (`f1284–f1391`) | `ANCHOR: BEDROOM_04_INSIDE`
- **Visual / Camera:** Tight 3/4 on Raka (`raka-crouch-door-peek`) frozen halfway across the room, pale `Topeng Kelir` face catching only the thin amber slit from under the door.
- **SFX:** Muffled fast heartbeat enters softly; tiny muffled breath held.
- **Line `N11` (`viseme: "rest"`):**
  - *Spoken:* "Raka menahan napas. Nggak berani bersuara sedikit pun."
  - *Captions:*
    ```
    Raka menahan napas.
    Nggak berani bersuara.
    ```

#### Shot 12 | `0:58.0–1:02.0` (`f1392–f1487`) | `ANCHOR: DOOR_04_FLOOR_GAP`
- **Visual / Camera:** Return to `DOOR_04_FLOOR_GAP` — faint dark shadow toes still haven't blinked or shifted. Wait... then the **door handle slowly clicks back up** (`f1452`).
- **SFX:** Metallic lever spring-back *klik* (`f1452`).
- **Line `N12` (`viseme: "rest"`):**
  - *Spoken:* "Tiga detik terasa seperti satu jam. Lalu gagang itu terlepas."
  - *Captions:*
    ```
    Tiga detik terasa lama.
    Lalu gagang itu terlepas.
    ```

---

### FALSE RELIEF #2 — It Walks Away (`1:02.0–1:14.0`, `f1488–f1775`) **[TENSION: DOWN]**

#### Shot 13 | `1:02.0–1:08.0` (`f1488–f1631`) | `ANCHOR: DOOR_04_FLOOR_GAP`
- **Visual / Camera:** The two dark bare-foot shadows smoothly slide sideways out of the amber light strip. The horizontal gap under Door `04` glows completely bright, clean, and empty again.
- **SFX:** Slow heavy steps receding gradually quieter toward the far corridor (`f1500–f1596`); sub-bass drops away!
- **Line `N13` (`viseme: "rest"`):**
  - *Spoken:* "Suara langkah basahnya menjauh... semakin pelan... sampai celah pintunya kembali terang."
  - *Captions:*
    ```
    Langkah basahnya menjauh...
    sampai celah pintunya
    ```
    ```
    kembali terang.
    ```

#### Shot 14 | `1:08.0–1:14.0` (`f1632–f1775`) | `ANCHOR: BEDROOM_04_INSIDE` (**SIGNATURE LAGGING SHADOW**)
- **Visual / Camera:** Raka visibly drops his shoulders and turns back toward his mattress (`raka-stand-glance`). **Unmentioned trademark motif:** his 3D cast floor shadow **lags `7 frames` behind** and stays pointing toward the *dark bed corner behind him*!
- **SFX:** Quiet warm exhaled relief sigh from darkness; soft room tone settles calm.
- **Line `N14` (`viseme: "rest"`):**
  - *Spoken:* "Aman. Mungkin cuma penghuni mabuk yang salah kamar. Raka mengembuskan napas lega."
  - *Captions:*
    ```
    Aman. Mungkin cuma orang
    yang salah kamar.
    ```
    ```
    Raka mengembuskan
    napas lega.
    ```

---

### WAVE 3 — Suffocating Inside-Room Dread (`1:14.0–1:44.0`, `f1776–f2495`) **[TENSION: MAXIMUM BUILD]**

#### Shot 15 | `1:14.0–1:20.0` (`f1776–f1919`) | `ANCHOR: BEDROOM_04_BED_CORNER`
- **Visual / Camera:** High lonely angle looking down at Raka moving back toward his thin mattress in deep slate shadow. Everything looks peaceful—**except the crickets have stopped completely**.
- **SFX:** Hard subtle fade-out of all exterior night crickets. Only heavy interior room hum remains.
- **Line `N15` (`viseme: "rest"`):**
  - *Spoken:* "Tapi anehnya... suara jangkrik di luar mendadak berhenti total."
  - *Captions:*
    ```
    Tapi anehnya... suara
    jangkrik di luar
    ```
    ```
    mendadak berhenti total.
    ```

#### Shot 16 | `1:20.0–1:26.0` (`f1920–f2063`) | `ANCHOR: BEDROOM_04_INSIDE`
- **Visual / Camera:** Slow suffocating push-in on Raka freezing upright beside the bed (`raka-dread-freeze`, subtle cool rim light). Behind him in deep blurry DoF sits the dark empty mattress corner.
- **SFX:** One faint **wet drop *tik*** — crisp and close inside the room (`f1980`).
- **Line `N16` (`viseme: "rest"`):**
  - *Spoken:* "Kamarnya terlalu sunyi. Sampai Raka sadar... ada suara air menetes di dalam kamar."
  - *Captions:*
    ```
    Kamarnya terlalu sunyi.
    Sampai Raka sadar...
    ```
    ```
    ada air menetes di dalam.
    ```

#### Shot 17 | `1:26.0–1:32.0` (`f2064–f2207`) | `ANCHOR: BEDROOM_04_BED_CORNER`
- **Visual / Camera:** Extreme close-up tilting down across cool dark bedroom tile — **a single dark wet droplet hits the floor**, right beside a faint wet footprint edge!
- **SFX:** Close crisp wet rubber **`srek...`** *directly behind Raka's left ear* (stereo pan right-to-center!).
- **Line `N17` (`viseme: "rest"`):**
  - *Spoken:* "Tepat di belakang punggungnya... bunyi karet sandal basah bergesek pelan."
  - *Captions:*
    ```
    Tepat di belakangnya...
    karet sandal basah
    ```
    ```
    bergesek pelan.
    ```

#### Shot 18 | `1:32.0–1:38.0` (`f2208–f2351`) | `ANCHOR: BEDROOM_04_INSIDE`
- **Visual / Camera:** Sharp recoil cut! Raka jerks backward (`raka-recoil-shock`) staring wide-eyed toward the dark bed corner. Behind him, the **corner shadow** seems slightly taller than the wardrobe edge.
- **SFX:** Rising taut sub-bass drone (`-20 dB`) + rapid muffled heartbeat (`~105 BPM`).
- **Line `N18` (`viseme: "rest"`):**
  - *Spoken:* "Grendel pintunya masih terkunci dari dalam. Jadi apa pun itu..."
  - *Captions:*
    ```
    Grendelnya masih terkunci.
    Jadi apa pun itu...
    ```

#### Shot 19 | `1:38.0–1:44.0` (`f2352–f2495`) | `ANCHOR: BEDROOM_04_INSIDE`
- **Visual / Camera:** Tight shaky-drift angle as Raka whips back toward `door-04` desperate to escape, grabbing the brass `grendel pintu`. Vignette squeezes tightly around his silhouette.
- **SFX:** Frantic rustle + harsh metallic latch scrape (`f2460`).
- **Line `N19` (`viseme: "rest"`):**
  - *Spoken:* "...sudah ada di dalam sebelum pintu tadi ditutup."
  - *Captions:*
    ```
    ...sudah ada di dalam
    sebelum pintu ditutup.
    ```

---

### CLIMAX — Rapid Cuts, `1.5s` Silence Drop & Proximity Reveal (`1:44.0–2:25.0`, `f2496–f3479`)

#### Rapid Cut Burst (`1:44.0–1:55.0`, `f2496–f2759`, **`0.5–1.0s` cuts**)
- **Shot 20 | `f2496–f2519` (`1.0s`):** `BEDROOM_04_INSIDE` — Brass `grendel pintu` rips violently open!
- **Shot 21 | `f2520–f2537` (`0.75s`):** `CORRIDOR_MID` — Overhead bulb strobes harsh amber-black-amber.
- **Shot 22 | `f2538–f2555` (`0.75s`):** `SHOE_RACK_END` — **EMPTY.** Green sandals are gone.
- **Shot 23 | `f2556–f2573` (`0.75s`):** `END_WINDOW_BARS` — Dark foggy bars empty.
- **Shot 24 | `f2574–f2597` (`1.0s`):** `BEDROOM_04_BED_CORNER` — Faint flash of wet dark footprints glistening across floor tile toward the mattress.
- **Shot 25 | `f2598–f2627` (`1.25s`):** `BEDROOM_04_INSIDE` — **`raka-half-shadow-climax`** (half-shadow `Topeng Kelir` face, 100% nose-free, sharp amber pinprick eye glare).
- **Shot 26 | `f2628–f2759` (`5.5s` build):** Slow tense swing of Door `04` opening outward; sub-bass rises to maximum ceiling and hard-cuts dead at `f2759`.
  - **Line `N20` (`f2508–f2630`, `viseme: "rest"`):**
    - *Spoken:* "Raka membuka pintu itu secepat mungkin. Rak sepatu di ujung... kosong."
    - *Captions:*
      ```
      Raka membuka pintu cepat.
      Rak sepatu di ujung...
      ```
      ```
      kosong.
      ```

#### LOCKED `1.5s` TOTAL SILENCE DROP (`1:55.0–1:56.5`, `f2760–f2795`, `36f`)
- **Shot 27 | `f2760–f2795` (`36f`):** `DOOR_04_OUTSIDE` — **100% TRUE SILENCE (`-inf dB`).** Door `04` swings fully open. Frame hangs dead still on the bright empty hallway.

#### Gut-Punch Reveal (`1:56.5–2:12.0`, `f2796–f3167`)
- **Shot 28 | `1:56.5–2:03.5` (`f2796–f2963`) | `ANCHOR: DOOR_04_OUTSIDE`:**
  - **SFX:** Deep hollow bass bloom (`f2796`, restrained—no cheap loud shriek).
  - **Visual:** Camera tilts down to the tile outside Door `04`. **`prop-sandal-raka`** (his own dark sandals) sit neatly side-by-side **facing outward toward the stairs**—like someone already walked out in them.
  - **Line `N21` (`viseme: "rest"`):**
    - *Spoken:* "Di luar tak ada siapa-siapa. Hanya sandal jepit milik Raka... sudah rapi menghadap tangga."
    - *Captions:*
      ```
      Di luar tak ada siapa-siapa.
      ```
      ```
      Hanya sandal jepit
      milik Raka...
      ```
      ```
      sudah rapi menghadap tangga.
      ```

- **Shot 29 | `2:03.5–2:12.0` (`f2964–f3167`) | `ANCHOR: BEDROOM_04_BED_CORNER`:**
  - **Visual:** Slow chilling cut back into Raka's bedroom. **`prop-sandal-extra`** (the dusty green pair) sits dripping wet **right inside his room**—and a trail of **wet dark bare footprints** leads straight from the green sandals **UP beside his pillow** where his head was about to rest! Faint `entity-mist-pinpricks` glow blinks out inside the deep shadow behind the headboard (`f3140`).
  - **SFX:** One faint wet drop *tik* echoing in dead space.
  - **Line `N22` (`viseme: "rest"`):**
    - *Spoken:* "Sementara sandal jepit hijau kusam itu basah di dalam kamar... dengan jejak kaki berhenti tepat di samping bantalnya."
    - *Captions:*
      ```
      Sandal hijau kusam itu
      basah di dalam kamar...
      ```
      ```
      dengan jejak kaki berhenti
      tepat di samping bantalnya.
      ```

#### Chilling Viewer-Directed Ending (`2:12.0–2:22.0`, `f3168–f3407`)
- **Shot 30 | `2:12.0–2:22.0` (`f3168–f3407`) | `ANCHOR: BEDROOM_04_BED_CORNER -> CORRIDOR_MID`:**
  - **Visual:** Slow haunting pull-back past `raka-half-shadow-climax` out through Door `04`. His cast floor shadow stays angled toward the **empty bright corridor stairs**. Vignette closes smoothly to pitch black at `f3407`.
  - **Line `N23` (`viseme: "rest"`):**
    - *Spoken:* "Jadi kalau malam ini kamu dengar langkah berhenti di depan pintumu... jangan dulu lega waktu suaranya pergi."
    - *Captions:*
      ```
      Kalau malam ini ada langkah
      berhenti di depan pintumu...
      ```
      ```
      jangan dulu lega waktu
      suaranya pergi.
      ```
  - **Line `N24` (`viseme: "rest"` — cold slow downward whisper):**
    - *Spoken:* "Cek dulu belakangmu... sebelum bantalmu ikut basah."
    - *Captions:*
      ```
      Cek dulu belakangmu...
      sebelum bantalmu ikut basah.
      ```

#### Swappable End-Card (`2:22.0–2:25.0`, `f3408–f3479`, `72f` = `3.0s`)
- **Visual:** Clean 2D Remotion overlay (`KOMTIS — KOMU MISTIS`, thin vertical amber hairline bar inside `x: 160..920`, zero `@ceritakomu` handle).
- **Audio:** Cold dead room tone fades cleanly to zero.

---

## Packaging & TikTok Hook Update (`21:00–22:30 WIB`)
- **Cover 2-Line Hook (`x: 160..920`, amber left bar):**
  - Line 1 (ivory): `Grendelnya sudah terkunci.`
  - Line 2 (amber): `Kok bantalnya basah?`
- **Caption / Comment Bait:**
  > *"Kalau dengar langkah berhenti di depan pintu kosan jam 2 pagi... jangan langsung lega waktu dia pergi. 🕯️ Ada yang sadar sesuatu di lorong sebelum detik ke-34? Tulis timestamp-nya di komentar."*
  >
  > `#ceritahoror #hororindonesia #ceritakosan #hororpsikologis #mistis #ceritamalam`
