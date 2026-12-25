#!/usr/bin/env python3
"""
Colab Wave 2B Runner — komtis - komu mistis Ep 1 ("Sandal di Depan Kamar 04").
Runs inside ONE Colab Tesla T4 GPU session in two gated phases:

  --phase stills   : Setup NVIDIA EGL ICD (10_nvidia.json -> libEGL_nvidia.so.0),
                     install deps, bundle, render KomtisEp1QcFrames (30 live frames),
                     stitch 3 labeled QC sheets:
                       1. komtis-ep1-qc-sheet1-poses.png (6 panels, 3x2)
                       2. komtis-ep1-qc-sheet2-keybeats.png (8 panels, 4x2)
                       3. komtis-ep1-qc-sheet3-timeline-safezone.png (16 panels, 4x4)
                     Pack into /content/komtis-wave2b-stills.tar.gz for visual inspection.

  --phase rebundle : Re-unpack patched src delta (optional quick fix loop), run typecheck +
                     re-bundle + re-render 3 QC sheets inside the SAME live T4 VM.

  --phase preview  : Render full 3,460f (144.167s @ 24 fps) fast 540x960 review preview
                     (--scale=0.5, --image-format=jpeg, --gl=angle-egl, --concurrency=1,
                     --props='{"previewFast":true,"showSafeZones":false,"includeAudio":false}'),
                     2-pass H.264 encode + mux komtis-ep1-master.wav into crisp < 8 MB
                     (target ~7.3 MiB / <= 7.6 MB) +faststart MP4, verify w/ ffprobe,
                     and save metrics JSON.
"""
import argparse
import json
import os
import platform
import shutil
import subprocess
import sys
import tarfile
import time
from pathlib import Path

ROOT = Path("/content/komtis-wave2b-work")
REPO = ROOT / "3d-motion-video"
REMOTION = REPO / "shows" / "komtis" / "remotion"
AUDIO_WAV = REPO / "shows" / "komtis" / "audio" / "ep1" / "komtis-ep1-master.wav"
OUT = Path("/content/wave2b-out")
BUNDLE = Path("/content/komtis-wave2b-bundle")
ARCHIVE_IN = Path("/content/komtis-wave2b-src.tar.gz")
STILLS_ARCHIVE_OUT = Path("/content/komtis-wave2b-stills.tar.gz")
PASS1_ARCHIVE_OUT = Path("/content/komtis-pass1-stills.tar.gz")
FINAL_MP4 = OUT / "komtis-ep1-sandal-kamar-04-review-540p.mp4"

TOTAL_EP1_FRAMES = 3460
FPS = 24
EXPECTED_DURATION_SEC = TOTAL_EP1_FRAMES / FPS  # 144.1667s
MAX_PREVIEW_BYTES = 7_800_000  # Strictly < 8 MB (both decimal 8,000,000 & safe margin)


def run(cmd, cwd=None, check=True, shell=False, timeout=None):
    label = cmd if shell else " ".join(map(str, cmd))
    print(f"$ {label}", flush=True)
    t0 = time.perf_counter()
    res = subprocess.run(
        cmd, cwd=cwd, check=check, shell=shell, text=True,
        capture_output=False, timeout=timeout,
    )
    dt = time.perf_counter() - t0
    print(f"  -> exit={res.returncode} elapsed={dt:.2f}s", flush=True)
    return res, dt


def wire_nvidia_egl():
    egl_dir = Path("/usr/share/glvnd/egl_vendor.d")
    egl_dir.mkdir(parents=True, exist_ok=True)
    nv_json = egl_dir / "10_nvidia.json"
    candidates = [
        "/usr/lib64-nvidia/libEGL_nvidia.so.0",
        "/usr/lib/x86_64-linux-gnu/libEGL_nvidia.so.0",
    ]
    nv_lib = next((c for c in candidates if Path(c).exists()), None)
    if not nv_lib:
        r = subprocess.run(
            "find /usr/lib /usr/lib64-nvidia /usr/local -name 'libEGL_nvidia.so*' 2>/dev/null | head -n 5",
            shell=True, text=True, capture_output=True,
        )
        for line in r.stdout.splitlines():
            p = line.strip()
            if p and Path(p).exists():
                nv_lib = p
                break
    if not nv_lib:
        raise RuntimeError("Could not find libEGL_nvidia.so.0 on this Colab GPU runtime!")
    nv_json.write_text(
        json.dumps({"file_format_version": "1.0.0", "ICD": {"library_path": nv_lib}}, indent=2)
    )
    print(f"Wired {nv_json} -> {nv_lib}", flush=True)
    run("nvidia-smi --query-gpu=name,memory.total,memory.used,driver_version --format=csv,noheader", shell=True)


def ensure_deps():
    print(f"Host: {platform.platform()} | CPUs: {os.cpu_count()}", flush=True)
    wire_nvidia_egl()

    need_node = True
    if shutil.which("node"):
        ver = subprocess.check_output(["node", "-v"], text=True).strip()
        print(f"Existing node: {ver}", flush=True)
        if int(ver.lstrip("v").split(".")[0]) >= 18:
            need_node = False
    if need_node:
        run("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y -qq nodejs", shell=True)

    run(
        "apt-get update -qq && apt-get install -y -qq "
        "ffmpeg libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 "
        "libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 "
        "libgl1 libegl1 libgles2 libvulkan1 libglib2.0-0 fonts-dejavu-core && "
        "(apt-get install -y -qq libasound2t64 || apt-get install -y -qq libasound2)",
        shell=True,
    )
    run([sys.executable, "-m", "pip", "install", "-q", "pillow", "numpy"])


def unpack_sources():
    for p in [ROOT, OUT, BUNDLE]:
        if p.exists():
            shutil.rmtree(p)
        p.mkdir(parents=True, exist_ok=True)
    with tarfile.open(ARCHIVE_IN, "r:gz") as tar:
        tar.extractall(ROOT)
    print(f"Unpacked {ARCHIVE_IN} -> {REMOTION}", flush=True)


def load_fonts():
    from PIL import ImageFont
    bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    reg = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    return {
        "title": ImageFont.truetype(bold, 34) if Path(bold).exists() else ImageFont.load_default(),
        "sub": ImageFont.truetype(reg, 18) if Path(reg).exists() else ImageFont.load_default(),
        "label": ImageFont.truetype(bold, 19) if Path(bold).exists() else ImageFont.load_default(),
        "desc": ImageFont.truetype(reg, 14) if Path(reg).exists() else ImageFont.load_default(),
    }


def make_grid_sheet(frame_paths, items, cols, rows, pw, ph, title, subtitle, out_path):
    from PIL import Image, ImageDraw
    f = load_fonts()
    pad = 18
    header_h = 98
    label_h = 54
    cw = pad * (cols + 1) + pw * cols
    ch = header_h + pad * (rows + 1) + (ph + label_h) * rows
    sheet = Image.new("RGB", (cw, ch), (11, 10, 14))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([(pad, 22), (pad + 8, header_h - 16)], fill=(217, 147, 59))
    draw.text((pad + 24, 20), title, fill=(228, 213, 183), font=f["title"])
    draw.text((pad + 24, 62), subtitle, fill=(172, 160, 140), font=f["sub"])

    for idx, (fp, (lbl, desc)) in enumerate(zip(frame_paths, items)):
        c = idx % cols
        r = idx // cols
        x = pad + c * (pw + pad)
        y = header_h + pad + r * (ph + label_h + pad)
        img = Image.open(fp).convert("RGB").resize((pw, ph), Image.Resampling.LANCZOS)
        sheet.paste(img, (x, y))
        draw.rectangle([(x, y), (x + pw, y + ph)], outline=(66, 56, 46), width=2)
        draw.rectangle([(x, y + ph), (x + pw, y + ph + label_h)], fill=(20, 18, 24))
        draw.text((x + 12, y + ph + 7), lbl, fill=(217, 147, 59), font=f["label"])
        draw.text((x + 12, y + ph + 31), desc, fill=(205, 194, 174), font=f["desc"])

    sheet.save(out_path, optimize=True)
    print(f"Saved QC sheet: {out_path} ({out_path.stat().st_size / 1024:.1f} KB)", flush=True)


def render_and_stitch_qc():
    qc_dir = OUT / "qc-frames"
    if qc_dir.exists():
        shutil.rmtree(qc_dir)
    qc_dir.mkdir(parents=True, exist_ok=True)

    _, qc_sec = run(
        [
            "npx", "remotion", "render", str(BUNDLE), "KomtisEp1QcFrames",
            str(qc_dir), "--gl=angle-egl", "--concurrency=1",
            "--sequence", "--image-format=png",
            "--props={\"previewFast\":false}",
        ],
        cwd=REMOTION,
        timeout=300,
    )
    files = sorted(qc_dir.glob("*.png"))
    if len(files) != 30:
        raise RuntimeError(f"Expected 30 QC frames, found {len(files)}: {[x.name for x in files[:10]]}")

    # Check non-blank sanity on every QC frame
    import numpy as np
    from PIL import Image
    stats = []
    for i, fp in enumerate(files):
        arr = np.asarray(Image.open(fp).convert("L"), dtype=np.float32)
        stats.append({"idx": i, "meanLuma": round(float(arr.mean()), 2), "std": round(float(arr.std()), 2)})
        if arr.std() < 1.0:
            raise RuntimeError(f"QC frame idx={i} ({fp.name}) appears blank/flat! luma={arr.mean():.2f}, std={arr.std():.2f}")

    # Sheet 1 — 6-panel hero poses (indices 0..5)
    s1_items = [
        ("f350 | WALK-CAUTIOUS", "S04 smooth walk-in corridor (deltaY=0, 6f shadow)"),
        ("f520 | STAND-GLANCE", "S05 OTS outside Door 04 beside both sandals"),
        ("f2090 | CROUCH-DOOR-PEEK", "S17 crouched behind brass grendel in Bedroom 04"),
        ("f1480 | DREAD-FREEZE", "S12 frozen reaction after open-loop twist"),
        ("f1414 | RECOIL-SHOCK", "S12 recoilLeanRad + recoilStepX + shiver (nose-free)"),
        ("f3035 | HALF-SHADOW-CLIMAX", "S29a half-shadow split turning back inside Bedroom 04"),
    ]
    s1_path = OUT / "komtis-ep1-qc-sheet1-poses.png"
    make_grid_sheet(
        files[0:6], s1_items, 3, 2, 540, 960,
        "KOMTIS EP 1 — QC SHEET 1: ALL 6 REAL RAKA POSES",
        "1080x1920 @ 24 fps | T4 HW WebGL (angle-egl) | Y=1440 / 0.0625 grounding | 100% nose-free faces",
        s1_path,
    )

    # Sheet 2 — 8-panel hardest horror beats & transitions (indices 6..13)
    s2_items = [
        ("f150 | DOOR 04 SANDALS INWARD", "S02 N01b: green (mirrored) & navy toes facing Door 04"),
        ("f815 | EASTER EGG WINDOW", "S07 N06: kelir=0.0 icy blue mist + pinpricks behind bars"),
        ("f942 | LAGGING SHADOW #1", "S08 N07: corridor 6f lag + opposite head tilt (+0.30 rad)"),
        ("f1348 | OPEN LOOP FLOOR GAP", "S11 N10b: two bare-foot blockers across amber wedge"),
        ("f1725 | LAGGING SHADOW #2", "S14 N13: Bedroom 04 7f lag + tilted toward bed (-0.34 rad)"),
        ("f2812 | 36f SILENCE DROP", "S27 (f2793..2829): Door 04 easing open, ZERO caption"),
        ("f2948 | SWAP A: NAVY OUTWARD", "S28b N22b: ONLY navy pair outside, flipped toward stairs"),
        ("f3120 | SWAP B: BED GREEN+WET", "S29b N23b: green pair beside mattress + damp footprints"),
    ]
    s2_path = OUT / "komtis-ep1-qc-sheet2-keybeats.png"
    make_grid_sheet(
        files[6:14], s2_items, 4, 2, 460, 818,
        "KOMTIS EP 1 — QC SHEET 2: HARDEST HORROR BEATS & TRANSITIONS",
        "Checks sandal flips, Easter Egg, BOTH lagging shadows, 36f silence drop & swap reveal payoffs",
        s2_path,
    )

    # Sheet 3 — 16-panel full episode contact sheet + symmetric safe zones (indices 14..29)
    s3_items = [
        ("f30 | S01 HOOK [SAFEZONE]", "N01a caption centered 540px"),
        ("f250 | S03 LATCH+04", "N02 plate 04 & brass latch tilt"),
        ("f420 | S04 POST WALK-IN", "N03 standing mid-corridor"),
        ("f660 | S06 GREEN MACRO", "N05 worn strap pointing inward"),
        ("f876 | S07 FLICKER GONE", "Entity vanished on SFX_EASTER_EGG"),
        ("f1090 | S09 NIGHT 2 RACK", "N08 green pair moved to rack"),
        ("f1200 | S10 GRENDEL LOCK", "N09 bolt sliding locked + lamp"),
        ("f1300 | S11 GAP [SAFEZONE]", "N10a open-loop gap opening"),
        ("f1600 | S13 RACK UNTOUCHED", "N12 undisturbed green sandals"),
        ("f1860 | S15 STATIC GAP", "N14 motionless bare-foot shadows"),
        ("f1975 | S16 BED CORNER", "N15 lonely high-angle bedside"),
        ("f2335 | S19a SLIDE AWAY", "N18 shadows gliding out of slit"),
        ("f2685 | S21 GRENDEL OPEN", "N20 brass bolt sliding unlocked"),
        ("f2738 | S24 EMPTY RACK", "N21 rapid cut: rack EMPTY!"),
        ("f3235 | S30 PULLBACK [SZ]", "N24 half-shadow + open hallway"),
        ("f3430 | ENDCARD [SAFEZONE]", "KOMTIS 72f (no @ceritakomu)"),
    ]
    s3_path = OUT / "komtis-ep1-qc-sheet3-timeline-safezone.png"
    make_grid_sheet(
        files[14:30], s3_items, 4, 4, 380, 676,
        "KOMTIS EP 1 — QC SHEET 3: FULL 3,460f TIMELINE & SAFE ZONES",
        "16 live frames f0..f3459 | Green=x:160..920, y:150..1500 | Dashed ivory=540px caption box",
        s3_path,
    )

    stats_path = OUT / "qc-stills-stats.json"
    stats_path.write_text(json.dumps({"qcRenderSec": round(qc_sec, 2), "frames": stats}, indent=2))

    with tarfile.open(STILLS_ARCHIVE_OUT, "w:gz") as tar:
        for p in [s1_path, s2_path, s3_path, stats_path]:
            tar.add(p, arcname=p.name)
    print(f"Packed {STILLS_ARCHIVE_OUT} ({STILLS_ARCHIVE_OUT.stat().st_size / (1024*1024):.2f} MB)", flush=True)


def render_and_stitch_pass1():
    p1_dir = OUT / "pass1-frames"
    if p1_dir.exists():
        shutil.rmtree(p1_dir)
    p1_dir.mkdir(parents=True, exist_ok=True)

    _, p1_sec = run(
        [
            "npx", "remotion", "render", str(BUNDLE), "KomtisEp1Pass1Fixes",
            str(p1_dir), "--gl=angle-egl", "--concurrency=1",
            "--sequence", "--image-format=png",
            "--props={\"previewFast\":false}",
        ],
        cwd=REMOTION,
        timeout=300,
    )
    files = sorted(p1_dir.glob("*.png"))
    if len(files) != 10:
        raise RuntimeError(f"Expected 10 Pass 1 frames, found {len(files)}: {[x.name for x in files]}")

    import numpy as np
    from PIL import Image
    stats = []
    for i, fp in enumerate(files):
        arr = np.asarray(Image.open(fp).convert("L"), dtype=np.float32)
        stats.append({"idx": i, "meanLuma": round(float(arr.mean()), 2), "std": round(float(arr.std()), 2)})
        if arr.std() < 1.0:
            raise RuntimeError(f"Pass 1 frame idx={i} ({fp.name}) appears blank/flat!")

    # Primary 6-panel Pass 1 Fix-Verify Sheet requested by Showrunner (indices 0..5)
    p1_items = [
        ("(a) f150 | S02 GROUNDED SANDALS", "Both pairs flush on tiles (y=0.008) + soft contact shadow"),
        ("(b) f2208 | S18 CLEAN CORRIDOR", "Exterior Door 04: ZERO black foot-blocker cubes"),
        ("(c) f2736 | S24 EMPTY SHOE RACK", "All 3 shelves 100% empty ('kosong')"),
        ("(d) f2808 | S27 SILENCE DROP", "Empty amber hall, empty rack, subtle warm dust motes"),
        ("(e) f2870 | S28a DOOR 04 OPEN", "Door open inward, ZERO clipping w/ navy sandals"),
        ("(f) f3110 | S29b BEDROOM GREEN", "Green pair flush on tiles beside mattress & wet prints"),
    ]
    p1_path = OUT / "komtis-ep1-pass1-fixes.png"
    make_grid_sheet(
        files[0:6], p1_items, 3, 2, 540, 960,
        "KOMTIS EP 1 — PASS 1 FIX-VERIFY SHEET (ALL 5 DEFECTS)",
        "1080x1920 @ 24 fps | T4 HW WebGL (angle-egl) | Zero audio/timing changes | Spotless gate before 3,460f re-render",
        p1_path,
    )

    # Companion 4-panel regression check (indices 6..9)
    reg_items = [
        ("f660 | S06 GREEN MACRO", "Close-up green sandals flush on tiles, dust toned down"),
        ("f1090 | S09 RACK GREEN PAIR", "Night 2 green pair rests cleanly on rack bottom shelf"),
        ("f1348 | S11 INTERIOR GAP", "Bedroom 04 bare-foot shadow blockers preserved"),
        ("f2948 | S28b NAVY OUTWARD", "Navy sandals flat & pointing outward toward stairs"),
    ]
    reg_path = OUT / "komtis-ep1-pass1-regressions.png"
    make_grid_sheet(
        files[6:10], reg_items, 4, 1, 450, 800,
        "KOMTIS EP 1 — PASS 1 REGRESSION SANITY CHECK",
        "Verifies S06 macro, S09 rack shelf placement, S11 interior floor-gap silhouette & S28b swap macro",
        reg_path,
    )

    stats_path = OUT / "pass1-stills-stats.json"
    stats_path.write_text(json.dumps({"pass1RenderSec": round(p1_sec, 2), "frames": stats}, indent=2))
    with tarfile.open(PASS1_ARCHIVE_OUT, "w:gz") as tar:
        for p in [p1_path, reg_path, stats_path]:
            tar.add(p, arcname=p.name)
    print(f"Packed {PASS1_ARCHIVE_OUT} ({PASS1_ARCHIVE_OUT.stat().st_size / (1024*1024):.2f} MB)", flush=True)


def phase_pass1():
    ensure_deps()
    unpack_sources()
    run(["npm", "ci", "--no-audit", "--no-fund"], cwd=REMOTION)
    run(["npm", "run", "typecheck"], cwd=REMOTION)
    run(["node", "scripts/preflight.mjs", "--episode-length", "../audio/ep1/audio-timing.json"], cwd=REMOTION)
    run(["npx", "remotion", "browser", "ensure"], cwd=REMOTION)
    run(["npx", "remotion", "bundle", "src/index.ts", f"--out-dir={BUNDLE}"], cwd=REMOTION)
    render_and_stitch_pass1()


def phase_pass1_rebundle():
    if ARCHIVE_IN.exists():
        with tarfile.open(ARCHIVE_IN, "r:gz") as tar:
            tar.extractall(ROOT)
    run(["npm", "run", "typecheck"], cwd=REMOTION)
    if BUNDLE.exists():
        shutil.rmtree(BUNDLE)
    run(["npx", "remotion", "bundle", "src/index.ts", f"--out-dir={BUNDLE}"], cwd=REMOTION)
    render_and_stitch_pass1()


def phase_stills():
    ensure_deps()
    unpack_sources()
    run(["npm", "ci", "--no-audit", "--no-fund"], cwd=REMOTION)
    run(["npm", "run", "typecheck"], cwd=REMOTION)
    run(["node", "scripts/preflight.mjs", "--episode-length", "../audio/ep1/audio-timing.json"], cwd=REMOTION)
    run(["npx", "remotion", "browser", "ensure"], cwd=REMOTION)
    run(["npx", "remotion", "bundle", "src/index.ts", f"--out-dir={BUNDLE}"], cwd=REMOTION)
    render_and_stitch_qc()


def phase_rebundle():
    # Unpack updated src tarball over existing node_modules (fast fix loop inside same VM!)
    if ARCHIVE_IN.exists():
        with tarfile.open(ARCHIVE_IN, "r:gz") as tar:
            tar.extractall(ROOT)
    run(["npm", "run", "typecheck"], cwd=REMOTION)
    if BUNDLE.exists():
        shutil.rmtree(BUNDLE)
    run(["npx", "remotion", "bundle", "src/index.ts", f"--out-dir={BUNDLE}"], cwd=REMOTION)
    render_and_stitch_qc()


def phase_preview():
    t0 = time.perf_counter()
    raw_mp4 = OUT / "ep1-raw-540p.mp4"
    if raw_mp4.exists():
        raw_mp4.unlink()
    if FINAL_MP4.exists():
        FINAL_MP4.unlink()

    # Render full 3,460f silent video @ 540x960, 24 fps, JPEG frames, T4 HW WebGL (angle-egl, conc=1)
    _, render_sec = run(
        [
            "npx", "remotion", "render", str(BUNDLE), "KomtisEp1",
            str(raw_mp4),
            "--scale=0.5",
            "--image-format=jpeg",
            "--jpeg-quality=86",
            "--codec=h264",
            "--crf=20",
            "--gl=angle-egl",
            "--concurrency=1",
            "--muted",
            "--props={\"previewFast\":true,\"showSafeZones\":false,\"includeAudio\":false}",
        ],
        cwd=REMOTION,
        timeout=3600,
    )
    print(f"Raw 540p video size: {raw_mp4.stat().st_size / (1024*1024):.2f} MB", flush=True)

    # 2-pass libx264 target so final MP4 w/ 48 kHz 96k AAC stereo fits cleanly UNDER 8 MB (~7.35 MB decimal!)
    audio_kbps = 96
    target_total_bytes = 7_350_000  # ~7.01 MiB, comfortably under 8,000,000 bytes!
    target_total_kbps = (target_total_bytes * 8) / (EXPECTED_DURATION_SEC * 1000)
    video_kbps = int(max(220, target_total_kbps - audio_kbps))
    maxrate_kbps = int(video_kbps * 1.45)
    bufsize_kbps = maxrate_kbps * 2
    print(
        f"2-pass mux target: total~{target_total_bytes/1e6:.2f}MB | "
        f"video={video_kbps}k (maxrate {maxrate_kbps}k) + audio={audio_kbps}k AAC 48kHz",
        flush=True,
    )

    passlog = str(OUT / "x264_2pass")
    run([
        "ffmpeg", "-y", "-i", str(raw_mp4),
        "-c:v", "libx264", "-preset", "slow", "-profile:v", "high",
        "-pix_fmt", "yuv420p", "-r", "24", "-vsync", "cfr",
        "-b:v", f"{video_kbps}k", "-maxrate", f"{maxrate_kbps}k", "-bufsize", f"{bufsize_kbps}k",
        "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709", "-color_range", "tv",
        "-pass", "1", "-passlogfile", passlog, "-an", "-f", "null", "/dev/null",
    ])
    run([
        "ffmpeg", "-y", "-i", str(raw_mp4), "-i", str(AUDIO_WAV),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-preset", "slow", "-profile:v", "high",
        "-pix_fmt", "yuv420p", "-r", "24", "-vsync", "cfr",
        "-b:v", f"{video_kbps}k", "-maxrate", f"{maxrate_kbps}k", "-bufsize", f"{bufsize_kbps}k",
        "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709", "-color_range", "tv",
        "-pass", "2", "-passlogfile", passlog,
        "-c:a", "aac", "-b:a", f"{audio_kbps}k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart",
        str(FINAL_MP4),
    ])

    size_bytes = FINAL_MP4.stat().st_size
    if size_bytes >= MAX_PREVIEW_BYTES:
        # Safety retry if bitrate slightly overshot
        retry_v = int(video_kbps * 0.86)
        print(f"Size {size_bytes} >= {MAX_PREVIEW_BYTES}, retrying with video={retry_v}k...", flush=True)
        run([
            "ffmpeg", "-y", "-i", str(raw_mp4), "-i", str(AUDIO_WAV),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "libx264", "-preset", "slow", "-profile:v", "high",
            "-pix_fmt", "yuv420p", "-r", "24", "-vsync", "cfr",
            "-b:v", f"{retry_v}k", "-maxrate", f"{int(retry_v*1.4)}k", "-bufsize", f"{int(retry_v*2.8)}k",
            "-colorspace", "bt709", "-color_trc", "bt709", "-color_primaries", "bt709", "-color_range", "tv",
            "-c:a", "aac", "-b:a", f"{audio_kbps}k", "-ar", "48000", "-ac", "2",
            "-movflags", "+faststart",
            str(FINAL_MP4),
        ])
        size_bytes = FINAL_MP4.stat().st_size

    probe_raw = subprocess.check_output([
        "ffprobe", "-v", "error", "-count_frames",
        "-show_entries", "format=duration,size,bit_rate:stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,nb_read_frames,sample_rate,channels,pix_fmt",
        "-of", "json", str(FINAL_MP4),
    ], text=True)
    probe = json.loads(probe_raw)

    total_sec = time.perf_counter() - t0
    metrics = {
        "renderRawSec": round(render_sec, 2),
        "secPerFrame": round(render_sec / TOTAL_EP1_FRAMES, 3),
        "totalPreviewPhaseSec": round(total_sec, 2),
        "finalPath": str(FINAL_MP4),
        "finalBytes": size_bytes,
        "finalMB": round(size_bytes / (1024 * 1024), 2),
        "videoTargetKbps": video_kbps,
        "audioTargetKbps": audio_kbps,
        "ffprobe": probe,
    }
    mpath = OUT / "preview-metrics.json"
    mpath.write_text(json.dumps(metrics, indent=2))
    print("=== WAVE 2B PREVIEW METRICS ===", flush=True)
    print(json.dumps(metrics, indent=2), flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--phase", choices=["stills", "rebundle", "pass1", "pass1_rebundle", "preview"], required=True)
    args = parser.parse_args()
    if args.phase == "stills":
        phase_stills()
    elif args.phase == "rebundle":
        phase_rebundle()
    elif args.phase == "pass1":
        phase_pass1()
    elif args.phase == "pass1_rebundle":
        phase_pass1_rebundle()
    elif args.phase == "preview":
        phase_preview()


if __name__ == "__main__":
    main()
