# komtis - komu mistis | Episode 1: "Sandal di Depan Kamar 04" (Production Script v1.0)

- **Show:** `komtis - komu mistis` (`shows/komtis/`) — standalone Indonesian atmospheric horror anthology
- **Episode ID:** `ep1-sandal-kamar-04` (A/B Test Batch 1 of 3)
- **Modular 3D Set:** `komtis-kosan-modular-v1` (Corridor + Door `04` + Far Shoe Rack + Barred End Window + Raka's Bedroom Interior)
- **Aspect / Frame Rate:** `9:16` (`1080x1920`), **24 fps locked**
- **Total Runtime:** **`145.0s` (`3,480 frames`, `f0–f3479`)** — strictly within `120–150s` (`2,880–3,600f`)
  - Story Body: `0:00.0–2:22.0` (`f0–f3407`, `3,408f`)
  - Swappable End-Card (`KOMTIS — KOMU MISTIS`): `2:22.0–2:25.0` (`f3408–f3479`, `72f`)
- **Voice Policy:** **Solo Narrator ONLY** (`viseme: "rest"` on every line; zero character dialogue; zero lip-sync)
- **TTS Spec:** Vertex AI `gemini-3.8-flash-tts` (`global`), `speechMetadata.style` below, **`115–130 WPM`**, **`15%` breath headroom** built into every line slot
- **Safe Zones:** Content `x: 160..920, y: 150..1500`; Bottom captions centered at **`540 px`** (`x: 180..900, y: 1260..1460`), **`<= 28 chars/line`, max 2 lines**
- **FYP Safety:** Atmospheric/psychological dread only. Zero gore, blood, violence, self-harm, slurs, real brands, `"Budi"`, or `@ceritakomu` references. Door `07` is **NOT** referenced in Ep 1 (reserved for Ep 3).

---

## Vertex AI Narrator Direction (`speechMetadata.style`)

> `"Calm, low-pitched, hushed Indonesian late-night horror storyteller. Speak naturally and intimately as if sharing a quiet secret in a dim hallway at 2 AM. Measured steady pace (115-130 WPM), subtle downward inflection at sentence endings, crisp clear Indonesian pronunciation, zero theatrical screaming, zero radio-announcer boom, zero breath distortion."`

### Phonetic & Pronunciation Notes (Sound Stage)
| Term | Spoken Guide | Notes |
| :--- | :--- | :--- |
| `kosan` | `ko-san` | Casual, natural, slightly soft `o` |
| `kamar 04` (written `kamar nol empat`) | `ka-mar nol em-pat` | Always spell out `"nol empat"` in TTS text so it never reads `"empat"` or `"zero four"` |
| `sandal jepit hijau kusam` | `san-dal je-pit hi-jau ku-sam` | Crisp `t` on `jepit`; flat weary tone on `kusam` |
| `grendel pintu` | `gren-del pin-tu` | Clear `e` (*e pepet*, soft `gren-del`, not `gre-ndel`) |
| `rak sepatu` | `rak se-pa-tu` | Crisp `k` stop |
| `celah bawah pintu` | `ce-lah ba-wah pin-tu` | Soft audible `h` on `celah` and `bawah` |

---

## Locked Set Anchors & Sprite / Prop Callouts

### Set Anchors (`komtis-kosan-modular-v1`)
- `CORRIDOR_MID` — Mid-hallway looking down toward far window (flickering warm overhead bulb `#D9B878`, cool blue-gray fog `#36485E`)
- `DOOR_04_OUTSIDE` — Exterior threshold of Room `04` with `door-04.png` plate & brass latch/keyhole
- `DOOR_04_FLOOR_GAP` — Low floor-level crack under Door `04` catching hallway bulb spill
- `SHOE_RACK_END` — Simple wooden communal shoe rack at the far end of the corridor
- `END_WINDOW_BARS` — Dark barred window at the dead end of the hallway behind the flickering bulb
- `BEDROOM_04_INSIDE` — Small dim interior of Room `04` (desk/lamp edge, inner door latch, light switch)
- `BEDROOM_04_BED_CORNER` — Tight shadowed corner beside Raka's thin floor mattress/bed

### Production 2D Sprites & Hero Props (`Topeng Kelir` Locked)
- **Living Human (100% nose-free, pale `#E4D5B7` face, hollow black oval eyes + amber pinprick, planted feet `deltaY=0`):**
  - `raka-walk-cautious`
  - `raka-stand-glance`
  - `raka-crouch-door-peek`
  - `raka-dread-freeze` *(half-shadow face lighting used ONLY at climax reveal)*
- **Supernatural Entity (strictly faceless dark mist + 2 faint amber pinpricks ONLY):**
  - `entity-mist-pinpricks`
- **Hero Props:**
  - `prop-sandal-extra` — Worn dusty muted-green rubber *sandal jepit* pair
  - `prop-sandal-raka` — Raka's dark charcoal/navy *sandal jepit* pair
  - `door-04` — Weathered numbered door plate (`04`)

---

## Audio Bed Map (Global Continuity)
- **`0:00.0–0:30.0` (`f0–f720`):** **ZERO dead air.** Continuous warm low sub-bass drone (`-26 dB`), distant night crickets (`-30 dB`), faint fluorescent hallway hum (`-28 dB`).
- **`0:30.0–1:55.5` (`f720–f2771`):** Subtle slow tension swell; crickets fade back slightly once Raka steps inside Room `04`; room tone deepens to muffled hallway buzz + faint slow heartbeat pulse (`-32 dB`) from `1:20` onward.
- **`1:55.5–1:57.0` (`f2772–f2807`, `36f` = `1.5s`):** **LOCKED TOTAL SILENCE DROP.** Hard-cut ALL ambience, drone, hum, and SFX to true silence strictly as Raka eases Door `04` open a crack.
- **`1:57.0–2:22.0` (`f2808–f3407`):** Deep hollow sub-bass impact tail fading slowly under the swap reveal and final line.
- **`2:22.0–2:25.0` (`f3408–f3479`):** Soft eerie wind tail fading cleanly under the `KOMTIS` end-card.
- **Loudness Target:** `-14.0 LUFS` / `<= -1.0 dBTP`.

---

## Full 24 fps Production Script (3,480 Frames / 145.0s)

> **Reading Guide:** Every beat carries explicit `ANCHOR`, shot duration (`4–6s` refresh cadence; `0.5–1.0s` at climax), sprite/prop callout, lighting shift, SFX, exact verbatim Bahasa Indonesia narrator text, `viseme: "rest"`, and pre-broken caption lines (`<= 28 chars/line`, max 2 lines). Note: Narrator lines intentionally include **`15%` breath headroom** inside each frame window.

---

### STAGE 1 — Cold Hook & Forbidden Rule (`0:00.0–0:18.0`, `f0–f431`)

#### Shot 01 | `0:00.0–0:05.5` (`f0–f131`, `132f`) | `ANCHOR: CORRIDOR_MID -> DOOR_04_OUTSIDE`
- **Visual / Camera:** Zero intro card. Immediate slow 3D dolly push-in down the dim flickering amber *kosan* corridor (`#D9B878` bulb + cool `#36485E` fog) toward Door `04` (`door-04`). Soft FG doorframe silhouette on left edge for 3-plane depth. Planted `prop-sandal-extra` sits quietly beside `prop-sandal-raka` on the floor tiles.
- **Sprites / Props:** `door-04`, `prop-sandal-extra` (facing inward), `prop-sandal-raka`
- **SFX / Ambience:** Instant low sub-bass drone + night crickets + faint fluorescent buzz (zero dead air from `f0`).
- **Line `N01` (`f6–f122`, `viseme: "rest"`, ~18 words, ~5.5s w/ pause):**
  - *Spoken:* "Kalau kamu baru pindah ke kosan ini, dan ada sandal jepit hijau kusam di depan pintumu... jangan pernah dipindahkan."
  - *Caption:*
    - `N01a` (`f6–f62`):
      ```
      Kalau ada sandal jepit hijau
      di depan pintu kosanmu...
      ```
    - `N01b` (`f64–f122`):
      ```
      ...jangan pernah
      kamu pindahkan.
      ```

#### Shot 02 | `0:05.5–0:11.0` (`f132–f263`, `132f`) | `ANCHOR: DOOR_04_OUTSIDE`
- **Visual / Camera:** Tight low macro angle hovering above the floor tiles outside Door `04`. Warm bulb pool catches the dust on `prop-sandal-extra`; its toes point **straight inward** toward the door crack. Slight slow push-in (`4°` arc).
- **Sprites / Props:** `prop-sandal-extra`, `prop-sandal-raka`, `door-04` base edge
- **SFX:** Very faint bulb electrical hum tick.
- **Line `N02` (`f136–f252`, `viseme: "rest"`, ~10 words):**
  - *Spoken:* "Itu aturan pertama yang nggak pernah tertulis di dinding lorong."
  - *Caption:*
    ```
    Aturan itu nggak tertulis
    di dinding lorong.
    ```

#### Shot 03 | `0:11.0–0:18.0` (`f264–f431`, `168f`) | `ANCHOR: CORRIDOR_MID`
- **Visual / Camera:** Medium-wide 3/4 corridor angle looking back toward the entrance. **Smooth walk-in (zero pop-in):** Raka enters from behind the FG pillar edge carrying a thin tote silhouette, moving slowly along the wall.
- **Sprites / Props:** `raka-walk-cautious` (`deltaY=0` grounded shadow)
- **SFX:** Soft muffled footsteps on cool tile (`3` spaced steps).
- **Line `N03` (`f274–f416`, `viseme: "rest"`, ~13 words):**
  - *Spoken:* "Malam pertama Raka di kamar nol empat, suasana lorong sudah sepi sekali."
  - *Caption:*
    ```
    Malam pertama Raka
    di kamar nol empat.
    ```

---

### STAGE 2 — Relatable Normalcy, First Crack & Easter Egg (`0:18.0–0:40.0`, `f432–f959`)

#### Shot 04 | `0:18.0–0:23.0` (`f432–f551`, `120f`) | `ANCHOR: DOOR_04_OUTSIDE`
- **Visual / Camera:** OTS past Raka's left shoulder (`raka-stand-glance`), looking down at his own dark `prop-sandal-raka` sitting right beside the dusty green `prop-sandal-extra`. Slight amber rim on his flat matte body.
- **Sprites / Props:** `raka-stand-glance`, `prop-sandal-extra`, `prop-sandal-raka`
- **SFX:** Footsteps stop cleanly; subtle cloth rustle.
- **Line `N04` (`f440–f540`, `viseme: "rest"`, ~12 words):**
  - *Spoken:* "Di samping sandal jepit milik Raka, ada sepasang sandal jepit hijau kusam."
  - *Caption:*
    ```
    Di samping sandal Raka,
    ada sandal hijau kusam.
    ```

#### Shot 05 | `0:23.0–0:28.5` (`f552–f683`, `132f`) | `ANCHOR: DOOR_04_OUTSIDE`
- **Visual / Camera:** Close-up on the worn green rubber strap and cracked heel of `prop-sandal-extra`. Shallow DoF blurs `door-04` behind it; one tiny dust mote drifts through the amber pool.
- **Sprites / Props:** `prop-sandal-extra`
- **SFX:** Subtle hollow wooden creak from far upstairs.
- **Line `N05` (`f560–f672`, `viseme: "rest"`, ~11 words):**
  - *Spoken:* "Ujungnya mengarah masuk ke pintu. Seperti pemiliknya masih menunggu di luar."
  - *Caption:*
    ```
    Ujungnya menghadap pintu,
    seperti sedang menunggu.
    ```

#### Shot 06 | `0:28.5–0:34.5` (`f684–f827`, `144f`) | `ANCHOR: END_WINDOW_BARS` (**HIDDEN EASTER EGG**)
- **Visual / Camera:** Reverse 3/4 wide past Raka's head looking down the long foggy corridor toward `END_WINDOW_BARS`.
  - **HIDDEN EASTER EGG (`0:29.0–0:34.0`, `f696–f816` — UNMENTIONED BY NARRATOR):** Behind the dark barred window at the far end, barely visible through blue-gray fog, **`entity-mist-pinpricks`** stands completely motionless with **two faint warm-amber pinprick eyes**. On a quick overhead bulb flicker at **`f816`**, it vanishes cleanly into the dark haze.
- **Sprites / Props:** `raka-stand-glance` (FG/mid), `entity-mist-pinpricks` (deep BG, low opacity `0.55` inside window recess)
- **SFX:** One tiny fluorescent flicker *zz-t* at `f816`.
- **Line `N06` (`f696–f810`, `viseme: "rest"`, ~11 words):**
  - *Spoken:* "Raka cuma mengira itu punya tetangga yang lupa membawa pulang sandalnya."
  - *Caption:*
    ```
    Raka kira itu punya
    tetangga yang lupa bawa.
    ```

#### Shot 07 | `0:34.5–0:40.0` (`f828–f959`, `132f`) | `ANCHOR: DOOR_04_OUTSIDE` (**SUBTLE SHADOW BEAT #1**)
- **Visual / Camera:** Side 3/4 medium shot as Raka steps gingerly *around* the green pair to unlock `door-04` and slip inside. Low warm angle catches his **cast 3D floor shadow**, which **lags `6 frames` behind** his arm reaching for the key (unmentioned subtle cue). Clean cut to inside at `f959`.
- **Sprites / Props:** `raka-walk-cautious`, `prop-sandal-extra`, `prop-sandal-raka`
- **SFX:** Key jingle, soft brass lock turn, quiet wooden door close (`f948`).
- **Line `N07` (`f836–f942`, `viseme: "rest"`, ~9 words):**
  - *Spoken:* "Malam itu, ia melangkah melewatinya... lalu menutup pintu rapat-rapat."
  - *Caption:*
    ```
    Ia melangkah melewatinya,
    lalu menutup pintu rapat.
    ```

---

### STAGE 3 — Mandatory Mid-Video Open Loop (`0:40.0–0:55.5`, `f960–f1331`)

#### Shot 08 | `0:40.0–0:45.0` (`f960–f1079`, `120f`) | `ANCHOR: SHOE_RACK_END`
- **Visual / Camera:** Night two. Dimmer, slightly cooler corridor light (`#C9A96E` bulb + thicker `#2E3E52` fog). Low dolly push following Raka walking from Door `04` toward `SHOE_RACK_END`. Camera settles on `prop-sandal-extra` pushed neatly onto the bottom shelf of the rack.
- **Sprites / Props:** `raka-walk-cautious`, `prop-sandal-extra` (now resting on `SHOE_RACK_END`)
- **SFX:** Soft rubber sole scuff against tile + light wooden rack bump (`f1056`).
- **Line `N08` (`f966–f1070`, `viseme: "rest"`, ~12 words):**
  - *Spoken:* "Malam kedua, Raka risih. Ia menggeser sandal itu ke rak sepatu di ujung lorong."
  - *Caption:*
    ```
    Raka menggesernya ke rak
    sepatu di ujung lorong.
    ```

#### Shot 09 | `0:45.0–0:49.5` (`f1080–f1187`, `108f`) | `ANCHOR: BEDROOM_04_INSIDE`
- **Visual / Camera:** Inside Room `04` looking back at the closed wooden door. Raka slides the brass **`grendel pintu`** shut cleanly and flips the wall light switch off (`f1152`), plunging the bedroom into dark blue-gray shadow with only warm hallway light leaking underneath.
- **Sprites / Props:** `raka-stand-glance` (dim silhouette rim)
- **SFX:** Crisp metallic **`grendel pintu`** slide-clack (`f1116`), plastic wall switch *klik* (`f1152`).
- **Line `N09` (`f1088–f1176`, `viseme: "rest"`, ~10 words):**
  - *Spoken:* "Ia mengunci grendel pintu kamar nol empat, lalu mematikan lampu."
  - *Caption:*
    ```
    Ia mengunci grendel pintu,
    lalu mematikan lampu.
    ```

#### Shot 10 | `0:49.5–0:55.5` (`f1188–f1331`, `144f`) | `ANCHOR: DOOR_04_FLOOR_GAP` (**OPEN LOOP TWIST**)
- **Visual / Camera:** Tight floor-level macro aimed directly at `DOOR_04_FLOOR_GAP`. The thin horizontal strip of warm amber hallway light suddenly gets cut by **two dark motionless bare-foot shadows** standing right outside—zero motion, zero footsteps. Slow creepy push-in toward the dark gap.
- **Sprites / Props:** `door-04` interior bottom edge, two shadow-blocker silhouettes cast under the gap (no pop-in; slide cleanly in from frame edge over `10f` while bulb dims slightly)
- **SFX:** Low sub-bass pitch drop (`f1212`) — **NO** footstep sound at all.
- **Line `N10` (`f1196–f1320`, `viseme: "rest"`, ~14 words):**
  - *Spoken:* "Tapi dari celah bawah pintu kamar nol empat... bayangan dua telapak kaki diam menunggu."
  - *Caption:*
    - `N10a` (`f1196–f1258`):
      ```
      Dari celah bawah pintu
      kamar nol empat...
      ```
    - `N10b` (`f1260–f1320`):
      ```
      ...dua bayangan kaki
      diam saja menunggu.
      ```

---

### STAGE 4 — Rationalization & Slow-Burn Escalation (`0:55.5–1:48.0`, `f1332–f2591`)

#### Shot 11 | `0:55.5–1:00.5` (`f1332–f1451`, `120f`) | `ANCHOR: BEDROOM_04_INSIDE`
- **Visual / Camera:** Tight 3/4 medium shot of Raka frozen halfway to his bed (`raka-stand-glance`), flat pale `Topeng Kelir` face catching only a thin amber sliver from under the door.
- **Sprites / Props:** `raka-stand-glance`
- **SFX:** Faint distant cricket hum fades lower; subtle heartbeat pulse starts very softly (`-34 dB`).
- **Line `N11` (`f1340–f1442`, `viseme: "rest"`, ~11 words):**
  - *Spoken:* "Padahal sandal jepit hijau kusam tadi masih kosong di ujung lorong."
  - *Caption:*
    ```
    Padahal sandal hijau itu
    masih kosong di ujung.
    ```

#### Shot 12 | `1:00.5–1:05.5` (`f1452–f1571`, `120f`) | `ANCHOR: SHOE_RACK_END`
- **Visual / Camera:** Quick eerie cutaway back out to `SHOE_RACK_END`. The dusty green `prop-sandal-extra` sits totally undisturbed on the dark bottom shelf while cool fog curls gently past it.
- **Sprites / Props:** `prop-sandal-extra` on `SHOE_RACK_END`
- **SFX:** Dry distant hallway hum.
- **Line `N12` (`f1460–f1558`, `viseme: "rest"`, ~9 words):**
  - *Spoken:* "Tak ada siapa pun yang memakainya. Tak ada suara langkah."
  - *Caption:*
    ```
    Tak ada yang memakainya.
    Tak ada suara langkah.
    ```

#### Shot 13 | `1:05.5–1:11.0` (`f1572–f1703`, `132f`) | `ANCHOR: BEDROOM_04_INSIDE` (**SIGNATURE LAGGING SHADOW BEAT**)
- **Visual / Camera:** Medium-wide interior framing showing Raka's silhouette stepping back from the door and pausing awkwardly, tilting his head right toward the wall. **Signature `Topeng Kelir` motif (unmentioned):** his 3D cast floor shadow stretches behind him toward the bed—**lagging `7 frames` behind** and tilting its head **left** instead of right.
- **Sprites / Props:** `raka-stand-glance` (`deltaY=0`, lagging shadow `7f` offset + opposite head tilt)
- **SFX:** Soft fabric brush + slow quiet exhale.
- **Line `N13` (`f1582–f1692`, `viseme: "rest"`, ~11 words):**
  - *Spoken:* "Raka mencoba tenang. Mungkin cuma penghuni lain yang berdiri main ponsel."
  - *Caption:*
    ```
    Ia coba tenang. Mungkin
    cuma penghuni lain.
    ```

#### Shot 14 | `1:11.0–1:16.5` (`f1704–f1835`, `132f`) | `ANCHOR: DOOR_04_FLOOR_GAP`
- **Visual / Camera:** Low extreme close-up on `DOOR_04_FLOOR_GAP`. The two shadow feet haven't shifted a single millimeter. Amber dust motes hang completely still in the slit light.
- **Sprites / Props:** `door-04` floor gap + static two-foot shadow blockers
- **SFX:** Tiny subtle clock-tick distant pulse (`1` tick/sec).
- **Line `N14` (`f1712–f1822`, `viseme: "rest"`, ~10 words):**
  - *Spoken:* "Lima menit lewat. Sepuluh menit lewat. Bayangan itu tak bergeser."
  - *Caption:*
    ```
    Sepuluh menit lewat.
    Bayangan itu tak geser.
    ```

#### Shot 15 | `1:16.5–1:22.0` (`f1836–f1967`, `132f`) | `ANCHOR: BEDROOM_04_BED_CORNER`
- **Visual / Camera:** High-angle lonely shot looking down at Raka sitting stiff on the corner of his thin mattress in deep slate shadow, knees together, staring straight toward the door.
- **Sprites / Props:** `raka-crouch-door-peek` (seated-angle framing on bed edge)
- **SFX:** Soft mattress fabric creak; sub-bass rises subtly (`-24 dB`).
- **Line `N15` (`f1844–f1952`, `viseme: "rest"`, ~10 words):**
  - *Spoken:* "Kaki manusia biasa pasti bergoyang kalau berdiri selama itu."
  - *Caption:*
    ```
    Kaki manusia biasa
    tak mungkin se-diam itu.
    ```

#### Shot 16 | `1:22.0–1:27.5` (`f1968–f2099`, `132f`) | `ANCHOR: BEDROOM_04_INSIDE`
- **Visual / Camera:** Low dolly creeping across the cold tiled floor toward the door as Raka eases up and crouches right behind the inner brass latch.
- **Sprites / Props:** `raka-crouch-door-peek` (moving closer via clean cut or slow slide on crouched stance? Keep **clean cut** from bed edge to crouched behind door — zero sliding!)
- **SFX:** Two ultra-soft bare-foot steps inside Room `04` over transition (`f1956–f1976`).
- **Line `N16` (`f1980–f2088`, `viseme: "rest"`, ~10 words):**
  - *Spoken:* "Rasa penasaran akhirnya mengalahkan takut. Raka merunduk mendekati pintu."
  - *Caption:*
    ```
    Raka akhirnya merunduk
    mendekati pintu kamarnya.
    ```

#### Shot 17 | `1:27.5–1:33.0` (`f2100–f2231`, `132f`) | `ANCHOR: DOOR_04_OUTSIDE`
- **Visual / Camera:** Exterior cutaway of `DOOR_04_OUTSIDE`. Empty dim hallway—no human body visible at all—yet the corridor light flickers softly and an unseen dark shadow pool lingers right on the tile where feet would stand.
- **Sprites / Props:** `door-04` exterior, empty tile pool
- **SFX:** Faint fluorescent starter hum rising slightly.
- **Line `N17` (`f2108–f2218`, `viseme: "rest"`, ~10 words):**
  - *Spoken:* "Tiba-tiba terdengar suara karet sandal bergesek pelan di luar."
  - *Caption:*
    ```
    Tiba-tiba karet sandal
    bergesek pelan di luar.
    ```

#### Shot 18 | `1:33.0–1:38.5` (`f2232–f2363`, `132f`) | `ANCHOR: DOOR_04_FLOOR_GAP`
- **Visual / Camera:** Tight insert on `DOOR_04_FLOOR_GAP`. The two dark foot shadows turn slowly **inward**, wait one beat, then glide back out of the amber light strip toward the corridor end.
- **Sprites / Props:** `door-04` floor gap (shadow blockers glide out slowly over `48f`)
- **SFX:** Slow eerie rubber sole squeak across concrete tile (`f2256–f2316`).
- **Line `N18` (`f2240–f2348`, `viseme: "rest"`, ~11 words):**
  - *Spoken:* "Lalu menjauh... pelan sekali... sampai lorong depan pintunya kembali terang."
  - *Caption:*
    ```
    Lalu menjauh pelan,
    hingga celah kembali terang.
    ```

#### Shot 19 | `1:38.5–1:44.0` (`f2364–f2495`, `132f`) | `ANCHOR: BEDROOM_04_INSIDE`
- **Visual / Camera:** Close 3/4 shot on Raka's flat pale `Topeng Kelir` face (100% nose-free), hollow black eyes with pinpoint amber reflections staring at the brass `grendel pintu`.
- **Sprites / Props:** `raka-crouch-door-peek`
- **SFX:** Heartbeat pulse slightly faster (`~78 BPM`, muffled `-28 dB`).
- **Line `N19` (`f2372–f2482`, `viseme: "rest"`, ~10 words):**
  - *Spoken:* "Seharusnya Raka tetap diam di dalam sampai pagi datang."
  - *Caption:*
    ```
    Seharusnya Raka diam
    saja sampai pagi datang.
    ```

#### Shot 20 | `1:44.0–1:48.0` (`f2496–f2591`, `96f`) | `ANCHOR: BEDROOM_04_INSIDE`
- **Visual / Camera:** Tight macro on the brass **`grendel pintu`**. Raka's black silhouette hand rests silently against the latch. Cool blue shadows darken the vignette ring tighter.
- **Sprites / Props:** `door-04` interior latch detail
- **SFX:** Tiny metallic latch tremor; sub-bass tension swell peaks.
- **Line `N20` (`f2502–f2582`, `viseme: "rest"`, ~8 words):**
  - *Spoken:* "Tapi tangannya terlanjur membuka grendel pintu itu."
  - *Caption:*
    ```
    Tapi tangannya terlanjur
    membuka grendel pintu.
    ```

---

### STAGE 5 — Climax Rapid Cuts, 1.5s Silence Drop & Ambiguous Swap Reveal (`1:48.0–2:25.0`, `f2592–f3479`)

#### Rapid Cut Burst (`1:48.0–1:55.5`, `f2592–f2771`, `180f` — **`0.5–1.0s` cuts**)
- **Shot 21 | `f2592–f2615` (`1.0s`, `24f`) | `ANCHOR: BEDROOM_04_INSIDE`:** Brass `grendel pintu` slides open cleanly (*klak!*).
- **Shot 22 | `f2616–f2633` (`0.75s`, `18f`) | `ANCHOR: CORRIDOR_MID`:** Overhead flickering bulb strobes hard amber-to-dark-to-amber.
- **Shot 23 | `f2634–f2651` (`0.75s`, `18f`) | `ANCHOR: SHOE_RACK_END`:** Tight flash on `SHOE_RACK_END` — **completely EMPTY**. Green sandals are gone.
- **Shot 24 | `f2652–f2669` (`0.75s`, `18f`) | `ANCHOR: END_WINDOW_BARS`:** Far barred window — dark fog swirling empty.
- **Shot 25 | `f2670–f2687` (`0.75s`, `18f`) | `ANCHOR: DOOR_04_FLOOR_GAP`:** Exterior slit light widens as door starts to crack open.
- **Shot 26 | `f2688–f2711` (`1.0s`, `24f`) | `ANCHOR: BEDROOM_04_INSIDE`:** Raka's **half-shadow `Topeng Kelir` face** (`raka-dread-freeze`, 100% nose-free!) — hollow black eyes catching sharp amber pinprick.
- **Shot 27 | `f2712–f2771` (`2.5s`, `60f` -> tight build):** Slow creeping door hinge crack widening outward from inside view. All SFX build to one crisp cutoff right at `f2771`.
  - **Line `N21` (short clipped voice over rapid climax, `f2600–f2672`, `viseme: "rest"`, ~6 words):**
    - *Spoken:* "Kosong. Rak sepatu di ujung... kosong."
    - *Caption:*
      ```
      Kosong. Rak sepatu di
      ujung lorong... kosong.
      ```

#### LOCKED `1.5s` TOTAL SILENCE DROP (`1:55.5–1:57.0`, `f2772–f2807`, `36f`)
- **Shot 28 | `1:55.5–1:57.0` (`f2772–f2807`, `36f`) | `ANCHOR: DOOR_04_OUTSIDE`:**
  - **AUDIO:** **100% TRUE SILENCE (`-inf dB`).** Zero drone, zero crickets, zero hum, zero footsteps, zero voice.
  - **Visual:** Door `04` eases open halfway. Frame holds dead still looking down into the empty flickering corridor.

#### Swap Reveal (`1:57.0–2:12.0`, `f2808–f3167`, `360f`)
- **Shot 29 | `1:57.0–2:04.0` (`f2808–f2975`, `168f`) | `ANCHOR: DOOR_04_OUTSIDE`:**
  - **SFX:** Deep hollow bass bloom drops softly at `f2808` (no loud cheap screech).
  - **Visual:** Camera tilts slowly down to the tile outside Door `04`. **`prop-sandal-raka`** (his own dark charcoal/navy sandals) now sit neatly side-by-side—**pointing OUTWARD toward the stairs**, slightly scuffed as if just walked in.
  - **Line `N22` (`f2820–f2964`, `viseme: "rest"`, ~13 words):**
    - *Spoken:* "Di luar tak ada siapa-siapa. Hanya sandal jepit milik Raka... sudah rapi menghadap tangga."
    - *Caption:*
      - `N22a` (`f2820–f2890`):
        ```
        Di luar tak ada siapa-siapa.
        Hanya sandal milik Raka...
        ```
      - `N22b` (`f2892–f2964`):
        ```
        ...sudah rapi menghadap
        keluar ke arah tangga.
        ```

- **Shot 30 | `2:04.0–2:12.0` (`f2976–f3167`, `192f`) | `ANCHOR: BEDROOM_04_BED_CORNER`:**
  - **Visual:** Slow chilling rack-focus cut back inside Room `04`, tilting down past Raka's frozen dark silhouette (`raka-dread-freeze`) onto the floor beside his thin mattress. **`prop-sandal-extra`** (the worn dusty green pair) is resting neatly **inside his bedroom**, leaving faint dark damp footprints on the cool tile.
  - **SFX:** Faint slow drip/room-tone breath fading behind the voice.
  - **Line `N23` (`f2986–f3154`, `viseme: "rest"`, ~15 words):**
    - *Spoken:* "Dan saat ia menoleh ke belakang... sandal jepit hijau kusam itu sudah ada di samping kasurnya."
    - *Caption:*
      - `N23a` (`f2986–f3068`):
        ```
        Saat ia menoleh ke dalam...
        sandal hijau kusam itu...
        ```
      - `N23b` (`f3070–f3154`):
        ```
        ...sudah basah terparkir
        di samping kasurnya.
        ```

#### Lingering Ambiguous Final Line (`2:12.0–2:22.0`, `f3168–f3407`, `240f`)
- **Shot 31 | `2:12.0–2:22.0` (`f3168–f3407`, `240f`) | `ANCHOR: BEDROOM_04_BED_CORNER -> CORRIDOR_MID`:**
  - **Visual:** Slow haunting pull-back from Raka's half-shadow `raka-dread-freeze` face out through the doorway into the amber corridor fog. His cast floor shadow remains **tilted slightly toward the stairs**, lagging faintly even as he stays frozen. Gradual dark vignette close down to near-black at `f3407`.
  - **Line `N24` (`f3180–f3284`, `viseme: "rest"`, ~10 words):**
    - *Spoken:* "Masalahnya bukan siapa yang berdiri di luar kamar Raka malam itu..."
    - *Caption:*
      ```
      Masalahnya bukan siapa
      di luar kamar Raka...
      ```
  - **Line `N25` (`f3296–f3396`, `viseme: "rest"`, ~8 words — slow chilling downward cadence):**
    - *Spoken:* "...tapi siapa yang tadi pagi keluar pakai sandalnya."
    - *Caption:*
      ```
      ...tapi siapa yang pagi itu
      keluar pakai sandalnya.
      ```

#### Swappable End-Card (`2:22.0–2:25.0`, `f3408–f3479`, `72f` = `3.0s`)
- **Visual:** Clean 2D Remotion dark editorial overlay (`KOMTIS — KOMU MISTIS`, thin vertical amber hairline bar inside `x: 160..920`, zero `@ceritakomu` handle anywhere). Swappable layer for instant rebrand readiness.
- **Audio:** Hollow wind tail fades smoothly to clean zero by `f3479`.

---

## Packaging Pack (TikTok Cover & Upload Copy)

### Locked `Topeng Kelir` Cover Spec (`1080x1920`, Amber Kosan Theme)
- **Left Vertical Accent Bar:** `8 px` warm amber (`x: 152..160`)
- **Top-Safe Pill:** `KOMTIS · ONE-SHOT`
- **Visual Focus:** Clean upper-middle third showing Raka's pale nose-free `Topeng Kelir` face staring forward out of the foggy amber corridor, `prop-sandal-extra` faintly lit below.
- **Lower-Third 2-Line Hook (`x: 160..920`, ivory setup + amber twist):**
  - Line 1 (ivory): `Sandal itu bukan milikku.`
  - Line 2 (amber): `Lalu siapa di balik pintu?`

### Suggested TikTok Caption & Comment Bait (`21:00–22:30 WIB` Slot)
> *"Kalau ketemu sandal tambahan di depan pintu kosan malam-malam... mending jangan disentuh. 🕯️ Ada yang sadar sesuatu di lorong sebelum detik ke-35? Tulis timestamp-nya di komentar."*
>
> `#ceritahoror #hororindonesia #ceritakosan #mistis #hororpendek #urbanlegendindonesia`

---

## Pre-Flight Script Verification Checklist
- [x] Runtime: **`145.0s` / `3,480f` @ `24 fps`** (strictly inside `120–150s` / `2,880–3,600f`), ends with `72f` swappable `KOMTIS` end-card.
- [x] Solo Narrator ONLY (`N01–N25`, `viseme: "rest"` on every line; zero character dialogue; **`272` spoken words**, `114.9` effective WPM over `142s` with deliberate eerie gaps and `15%` breath headroom).
- [x] Door Number Consistency: **Kamar `04` / `door-04` ONLY** throughout — zero references to `07`.
- [x] Explicit Payoff Naming: `sandal jepit hijau kusam`, `rak sepatu di ujung lorong`, `celah bawah pintu kamar nol empat`, `grendel pintu`, `sandal jepit milik Raka`.
- [x] `0:00–0:05` Cold Hook, zero dead air in first `30s`, `0:40–0:55` Open Loop, `~0:29–0:34` unmentioned `entity-mist-pinpricks` Easter egg, unmentioned `6–7f` lagging shadow beats, `0.5–1.0s` climax rapid cuts, **`1.5s` (`36f`) total silence drop** (`f2772–f2807`), swap reveal, ambiguous final line.
- [x] Exact `ANCHOR` tags, Raka's 4 locked sprite names, `entity-mist-pinpricks`, hero props, planted feet (`deltaY=0`), zero mid-shot pop-ins.
- [x] TikTok FYP-safe: zero gore, violence, self-harm, slurs, real brands, `"Budi"`, or `@ceritakomu`.
