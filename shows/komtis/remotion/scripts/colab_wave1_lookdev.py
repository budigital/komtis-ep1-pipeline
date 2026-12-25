#!/usr/bin/env python3
"""
Colab Wave 1 Look-Dev & Benchmark Runner for komtis - komu mistis.
Runs inside ONE Colab session:
  1. Installs Node 20 (if needed), Chromium libs, and npm ci.
  2. Runs typecheck + preflight (--self-test).
  3. Bundles Remotion once and ensures headless browser.
  4. Renders 4 look-dev 1080x1920 stills (full Step B post + horror overlays).
  5. Renders 1 safe-zone check still + 1 KOMTIS end-card still.
  6. Benchmarks 24f animated clip at BOTH 540x960 preview and 1080x1920 HQ.
  7. Checks mean luma stability across 24 HQ frames (flicker check).
  8. Stitches komtis-kosan-lookdev-sheet.png + writes benchmark-metrics.json + packs outputs.
"""
import json
import os
import platform
import shutil
import subprocess
import sys
import tarfile
import time
from pathlib import Path

ROOT = Path("/content/komtis-wave1-work")
REPO = ROOT / "3d-motion-video"
REMOTION = REPO / "shows" / "komtis" / "remotion"
OUT = Path("/content/wave1-lookdev-out")
BUNDLE = Path("/content/komtis-bundle")
ARCHIVE_IN = Path("/content/komtis-wave1-src.tar.gz")
ARCHIVE_OUT = Path("/content/komtis-wave1-outputs.tar.gz")


def run(cmd, cwd=None, check=True, shell=False):
    print(f"$ {cmd if shell else ' '.join(map(str, cmd))}", flush=True)
    t0 = time.perf_counter()
    res = subprocess.run(cmd, cwd=cwd, check=check, shell=shell, text=True, capture_output=False)
    dt = time.perf_counter() - t0
    print(f"  -> exit={res.returncode} elapsed={dt:.2f}s", flush=True)
    return res, dt


def ensure_node_and_deps():
    # Check CPU / RAM / GPU info
    cpu_count = os.cpu_count()
    ram_gb = 0.0
    try:
        meminfo = Path("/proc/meminfo").read_text()
        for line in meminfo.splitlines():
            if line.startswith("MemTotal:"):
                ram_gb = int(line.split()[1]) / (1024 * 1024)
                break
    except Exception:
        pass
    print(f"Host: {platform.platform()} | CPUs: {cpu_count} | RAM: {ram_gb:.1f} GB", flush=True)

    gpu_info = "none (CPU runtime)"
    if shutil.which("nvidia-smi"):
        try:
            r = subprocess.run(
                ["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader"],
                capture_output=True, text=True, check=True
            )
            if r.stdout.strip():
                gpu_info = r.stdout.strip()
        except Exception:
            pass
    print(f"GPU: {gpu_info}", flush=True)

    # Check Node version
    need_node = True
    if shutil.which("node"):
        try:
            r = subprocess.run(["node", "-v"], capture_output=True, text=True, check=True)
            ver = r.stdout.strip()
            major = int(ver.lstrip("v").split(".")[0])
            print(f"Existing node: {ver}", flush=True)
            if major >= 18:
                need_node = False
        except Exception:
            pass

    if need_node:
        run(
            "curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y -qq nodejs",
            shell=True,
        )

    # Chromium / Remotion shared libs + pillow
    run(
        "apt-get update -qq && apt-get install -y -qq "
        "libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 "
        "libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 "
        "fonts-dejavu-core && "
        "(apt-get install -y -qq libasound2t64 || apt-get install -y -qq libasound2)",
        shell=True,
    )
    run([sys.executable, "-m", "pip", "install", "-q", "pillow", "numpy"])
    return cpu_count, round(ram_gb, 2), gpu_info


def unpack_sources():
    if ROOT.exists():
        shutil.rmtree(ROOT)
    ROOT.mkdir(parents=True, exist_ok=True)
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True, exist_ok=True)
    if BUNDLE.exists():
        shutil.rmtree(BUNDLE)
    with tarfile.open(ARCHIVE_IN, "r:gz") as tar:
        tar.extractall(ROOT)
    print(f"Unpacked {ARCHIVE_IN} -> {REMOTION}", flush=True)


def stitch_contact_sheet(panel_paths, out_path):
    from PIL import Image, ImageDraw, ImageFont

    font_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    font_reg_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    title_font = ImageFont.truetype(font_path, 34) if Path(font_path).exists() else ImageFont.load_default()
    label_font = ImageFont.truetype(font_path, 22) if Path(font_path).exists() else ImageFont.load_default()
    sub_font = ImageFont.truetype(font_reg_path, 19) if Path(font_reg_path).exists() else ImageFont.load_default()

    # 2x2 grid of 720x1280 panels -> 1512x2760 crisp contact sheet
    pw, ph = 720, 1280
    pad = 24
    header_h = 104
    label_h = 56
    cw = pad * 3 + pw * 2
    ch = header_h + pad * 2 + (ph + label_h) * 2 + pad

    sheet = Image.new("RGB", (cw, ch), (11, 10, 14))
    draw = ImageDraw.Draw(sheet)

    # Header bar + signature amber accent
    draw.rectangle([(pad, 24), (pad + 8, header_h - 14)], fill=(217, 147, 59))
    draw.text(
        (pad + 24, 24),
        "KOMTIS — WAVE 1 LOOK-DEV CONTACT SHEET",
        fill=(228, 213, 183),
        font=title_font,
    )
    draw.text(
        (pad + 24, 66),
        "komtis-kosan-modular-v1  |  1080x1920 @ 24 fps  |  Step B Post (DoF, Bloom, ACES, Vignette) + Deterministic Grain",
        fill=(168, 156, 136),
        font=sub_font,
    )

    labels = [
        ("1. CORRIDOR 3/4 WIDE", "FG Door 02 + amber kelir + Topeng Kelir test sprite + 6f tilted shadow + doorway mist"),
        ("2. DOOR 04 LOW MACRO", "Dusty green + Raka sandals + glossy tiles + bottom gap bleed + latch/keyhole + plate 04"),
        ("3. BEDROOM 04 FLOOR GAP", "Low bed FG + dark corner + 2 bare-foot shadow blockers on corridor light wedge"),
        ("4. BARRED END WINDOW", "Cool misty night backlight + iron bars + faceless mist entity Easter Egg framing"),
    ]

    for idx, (p, (title, desc)) in enumerate(zip(panel_paths, labels)):
        col = idx % 2
        row = idx // 2
        x = pad + col * (pw + pad)
        y = header_h + row * (ph + label_h + pad)
        img = Image.open(p).convert("RGB").resize((pw, ph), Image.Resampling.LANCZOS)
        sheet.paste(img, (x, y))
        draw.rectangle([(x, y), (x + pw, y + ph)], outline=(62, 54, 46), width=2)
        draw.rectangle([(x, y + ph), (x + pw, y + ph + label_h)], fill=(20, 18, 24))
        draw.text((x + 14, y + ph + 8), title, fill=(217, 147, 59), font=label_font)
        draw.text((x + 14, y + ph + 33), desc, fill=(200, 188, 168), font=ImageFont.truetype(font_reg_path, 14) if Path(font_reg_path).exists() else sub_font)

    sheet.save(out_path, optimize=True)
    print(f"Saved contact sheet: {out_path} ({out_path.stat().st_size / 1024:.1f} KB)", flush=True)


def check_flicker(frames_dir):
    import numpy as np
    from PIL import Image

    files = sorted(frames_dir.glob("*.png"))
    if len(files) < 2:
        return {"frameCount": len(files), "note": "insufficient frames"}
    means = []
    for f in files:
        arr = np.asarray(Image.open(f).convert("L"), dtype=np.float32)
        means.append(float(arr.mean()))
    deltas = [abs(means[i] - means[i - 1]) for i in range(1, len(means))]
    return {
        "frameCount": len(means),
        "lumaMin": round(min(means), 3),
        "lumaMax": round(max(means), 3),
        "meanAbsFrameDelta": round(sum(deltas) / len(deltas), 3),
        "maxFrameDelta": round(max(deltas), 3),
        "lumaSeries": [round(m, 2) for m in means],
    }


def main():
    t_total = time.perf_counter()
    cpu_count, ram_gb, gpu_info = ensure_node_and_deps()
    unpack_sources()

    # Install npm deps + validate locally on VM
    run(["npm", "ci", "--no-audit", "--no-fund"], cwd=REMOTION)
    run(["npm", "run", "typecheck"], cwd=REMOTION)
    run(["npm", "run", "preflight:self-test"], cwd=REMOTION)

    # Pre-ensure headless Chromium + bundle once so render timings are clean
    run(["npx", "remotion", "browser", "ensure"], cwd=REMOTION)
    _, bundle_sec = run(
        ["npx", "remotion", "bundle", "src/index.ts", f"--out-dir={BUNDLE}"],
        cwd=REMOTION,
    )

    # 1) Render 4 look-dev stills (1080x1920 PNG, --gl=swangle)
    stills_dir = OUT / "stills"
    stills_dir.mkdir(parents=True, exist_ok=True)
    _, stills_sec = run(
        [
            "npx", "remotion", "render", str(BUNDLE), "KomtisLookdevStills",
            str(stills_dir), "--gl=swangle", "--sequence", "--image-format=png",
            "--concurrency=1",
        ],
        cwd=REMOTION,
    )
    still_files = sorted(stills_dir.glob("*.png"))
    panel_names = [
        "panel_1_corridor_wide.png",
        "panel_2_door04_macro.png",
        "panel_3_bedroom04_gap.png",
        "panel_4_end_window.png",
    ]
    panel_paths = []
    for src, dst_name in zip(still_files[:4], panel_names):
        dst = OUT / dst_name
        shutil.copy2(src, dst)
        panel_paths.append(dst)

    # Safe zone check still (panel 1 w/ x:160..920 overlay) + EndCard check still (f48)
    sz_path = OUT / "safezone_check_panel1.png"
    run(
        [
            "npx", "remotion", "still", str(BUNDLE), "KomtisLookdevStillsQC",
            str(sz_path), "--frame=0", "--gl=swangle", "--image-format=png",
        ],
        cwd=REMOTION,
    )
    ec_path = OUT / "endcard_preview_f48.png"
    run(
        [
            "npx", "remotion", "still", str(BUNDLE), "KomtisEndCardPreview",
            str(ec_path), "--frame=48", "--gl=swangle", "--image-format=png",
        ],
        cwd=REMOTION,
    )

    # 2) Benchmark 24f Preview (540x960 JPEG, --scale=0.5)
    preview_mp4 = OUT / "bench-preview-24f.mp4"
    _, preview_24f_sec = run(
        [
            "npx", "remotion", "render", str(BUNDLE), "KomtisLookdevBenchmark24f",
            str(preview_mp4), "--gl=swangle", "--scale=0.5",
            "--image-format=jpeg", "--codec=h264", "--concurrency=1",
        ],
        cwd=REMOTION,
    )

    # 3) Benchmark 24f HQ PNG frames (1080x1920, exact HQ frame rasterization cost + flicker check)
    hq_frames_dir = OUT / "bench-hq-frames"
    hq_frames_dir.mkdir(parents=True, exist_ok=True)
    _, hq_24f_sec = run(
        [
            "npx", "remotion", "render", str(BUNDLE), "KomtisLookdevBenchmark24f",
            str(hq_frames_dir), "--gl=swangle", "--sequence",
            "--image-format=png", "--concurrency=1",
        ],
        cwd=REMOTION,
    )
    flicker_stats = check_flicker(hq_frames_dir)

    # Stitch contact sheet
    sheet_path = OUT / "komtis-kosan-lookdev-sheet.png"
    stitch_contact_sheet(panel_paths, sheet_path)

    total_sec = time.perf_counter() - t_total
    metrics = {
        "host": {"cpus": cpu_count, "ramGb": ram_gb, "gpu": gpu_info},
        "bundleSec": round(bundle_sec, 2),
        "stills4HqSec": round(stills_sec, 2),
        "stills4HqSecPerFrame": round(stills_sec / 4.0, 2),
        "bench24fPreview540x960Sec": round(preview_24f_sec, 2),
        "bench24fPreviewSecPerFrame": round(preview_24f_sec / 24.0, 2),
        "bench24fHq1080x1920Sec": round(hq_24f_sec, 2),
        "bench24fHqSecPerFrame": round(hq_24f_sec / 24.0, 2),
        "projected3480fPreviewMin": round((preview_24f_sec / 24.0) * 3480 / 60.0, 1),
        "projected3480fHqMin": round((hq_24f_sec / 24.0) * 3480 / 60.0, 1),
        "flickerCheck24fHq": flicker_stats,
        "totalScriptSec": round(total_sec, 2),
    }
    metrics_path = OUT / "benchmark-metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2))
    print("\n=== BENCHMARK METRICS ===")
    print(json.dumps(metrics, indent=2), flush=True)

    # Pack compact outputs tarball
    with tarfile.open(ARCHIVE_OUT, "w:gz") as tar:
        for p in [
            sheet_path,
            *panel_paths,
            sz_path,
            ec_path,
            preview_mp4,
            metrics_path,
        ]:
            if p.exists():
                tar.add(p, arcname=p.name)
    print(f"Packed {ARCHIVE_OUT} ({ARCHIVE_OUT.stat().st_size / (1024*1024):.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
