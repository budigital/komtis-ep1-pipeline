#!/usr/bin/env python3
"""
Colab Wave 2A GPU Render-Speed Benchmark & Real-Sprite Verification Sheet Runner
for komtis - komu mistis (Episode 1).

Runs inside ONE Colab T4 GPU session:
  1. Checks GPU/CPU/RAM/EGL/Vulkan ICD availability.
  2. Installs Node 20 (if needed) + Chromium/GL libs + pillow/numpy.
  3. Unpacks shows/komtis/remotion + public/sprites + sets + pipeline/schemas.
  4. Runs npm ci, typecheck, preflight:self-test, browser ensure, remotion bundle.
  5. Probes WebGL backends on 1 still (`angle-egl`, `egl`, `vulkan`, `angle`, `swangle`)
     with pixel sanity check against `swangle` baseline (mean luma + mean abs RGB delta).
  6. Benchmarks 24f animated clip (`KomtisEp1RealSpritesBench24f`) across fastest GPU
     backend (conc=1,2,4) & preview-fast config (`shadow=1024, dof=0.5, scale=0.5, jpeg`)
     vs SwiftShader multi-concurrency baseline (if GPU not usable or for comparison).
  7. Verifies ZERO flicker on 24 HQ frames using the winning fast config.
  8. Renders the 4-panel Real-Sprite Look-Dev Verification Sheet
     (`komtis-ep1-real-sprites-check.png`), safe-zone overlay, and 3-frame shock-rig
     strip (`shock_rig_strip.png` from `KomtisEp1ShockRigTest24f`: f4/f11/f20).
  9. Writes `benchmark-metrics.json` & packs `/content/komtis-wave2a-outputs.tar.gz`.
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

ROOT = Path("/content/komtis-wave2a-work")
REPO = ROOT / "3d-motion-video"
REMOTION = REPO / "shows" / "komtis" / "remotion"
OUT = Path("/content/wave2a-out")
BUNDLE = Path("/content/komtis-wave2a-bundle")
ARCHIVE_IN = Path("/content/komtis-wave2a-src.tar.gz")
ARCHIVE_OUT = Path("/content/komtis-wave2a-outputs.tar.gz")

TOTAL_EP1_FRAMES = 3480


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


def run_capture(cmd, cwd=None, timeout=180):
    label = " ".join(map(str, cmd))
    print(f"$ {label}", flush=True)
    t0 = time.perf_counter()
    try:
        res = subprocess.run(
            cmd, cwd=cwd, text=True, capture_output=True, timeout=timeout
        )
        dt = time.perf_counter() - t0
        tail = "\n".join((res.stdout + "\n" + res.stderr).strip().splitlines()[-12:])
        print(f"  -> exit={res.returncode} elapsed={dt:.2f}s\n{tail}", flush=True)
        return res.returncode, dt, res.stdout + "\n" + res.stderr
    except subprocess.TimeoutExpired as exc:
        dt = time.perf_counter() - t0
        print(f"  -> TIMEOUT after {dt:.2f}s ({exc})", flush=True)
        return 124, dt, "TIMEOUT"


def ensure_deps():
    cpu_count = os.cpu_count() or 1
    ram_gb = 0.0
    try:
        for line in Path("/proc/meminfo").read_text().splitlines():
            if line.startswith("MemTotal:"):
                ram_gb = int(line.split()[1]) / (1024 * 1024)
                break
    except Exception:
        pass
    gpu_info = "none (CPU runtime)"
    if shutil.which("nvidia-smi"):
        try:
            r = subprocess.run(
                ["nvidia-smi", "--query-gpu=name,memory.total,driver_version", "--format=csv,noheader"],
                capture_output=True, text=True, check=True,
            )
            if r.stdout.strip():
                gpu_info = r.stdout.strip()
        except Exception:
            pass
    print(f"Host: {platform.platform()} | CPUs: {cpu_count} | RAM: {ram_gb:.1f} GB", flush=True)
    print(f"GPU: {gpu_info}", flush=True)

    # List EGL / Vulkan vendor ICDs
    for d in ["/usr/share/glvnd/egl_vendor.d", "/etc/vulkan/icd.d", "/usr/share/vulkan/icd.d"]:
        p = Path(d)
        if p.exists():
            print(f"ICD {d}: {[x.name for x in sorted(p.iterdir())]}", flush=True)
        else:
            print(f"ICD {d}: missing", flush=True)

    # Ensure Node 20+
    need_node = True
    if shutil.which("node"):
        try:
            ver = subprocess.check_output(["node", "-v"], text=True).strip()
            print(f"Existing node: {ver}", flush=True)
            if int(ver.lstrip("v").split(".")[0]) >= 18:
                need_node = False
        except Exception:
            pass
    if need_node:
        run("curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y -qq nodejs", shell=True)

    # Install Chromium + GL/EGL/Vulkan runtime libs
    run(
        "apt-get update -qq && apt-get install -y -qq "
        "libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 "
        "libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 "
        "libgl1 libegl1 libgles2 libvulkan1 libglib2.0-0 fonts-dejavu-core && "
        "(apt-get install -y -qq libasound2t64 || apt-get install -y -qq libasound2)",
        shell=True,
    )
    run([sys.executable, "-m", "pip", "install", "-q", "pillow", "numpy"])
    return cpu_count, round(ram_gb, 2), gpu_info


def unpack_sources():
    for p in [ROOT, OUT, BUNDLE]:
        if p.exists():
            shutil.rmtree(p)
        p.mkdir(parents=True, exist_ok=True)
    with tarfile.open(ARCHIVE_IN, "r:gz") as tar:
        tar.extractall(ROOT)
    print(f"Unpacked {ARCHIVE_IN} -> {REMOTION}", flush=True)
    sp = REMOTION / "public" / "sprites"
    print(f"Sprites mounted: {sorted(p.name for p in sp.glob('*.png'))}", flush=True)
    dp = sp / "door-plates"
    print(f"Door plates mounted: {sorted(p.name for p in dp.glob('*.png'))}", flush=True)


def image_stats(img_path, ref_arr=None):
    import numpy as np
    from PIL import Image

    arr = np.asarray(Image.open(img_path).convert("RGB"), dtype=np.float32)
    luma = float((0.299 * arr[..., 0] + 0.587 * arr[..., 1] + 0.114 * arr[..., 2]).mean())
    std = float(arr.std())
    out = {"meanLuma": round(luma, 3), "rgbStd": round(std, 3), "nonBlank": luma > 8.0 and std > 4.0}
    if ref_arr is not None and arr.shape == ref_arr.shape:
        diff = float(np.abs(arr - ref_arr).mean())
        out["meanAbsRgbDiffVsSwangle"] = round(diff, 3)
    return out, arr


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


def stitch_contact_sheet(panel_paths, out_path, winner_label):
    from PIL import Image, ImageDraw, ImageFont

    font_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    font_reg_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    title_font = ImageFont.truetype(font_path, 34) if Path(font_path).exists() else ImageFont.load_default()
    label_font = ImageFont.truetype(font_path, 22) if Path(font_path).exists() else ImageFont.load_default()
    sub_font = ImageFont.truetype(font_reg_path, 18) if Path(font_reg_path).exists() else ImageFont.load_default()
    desc_font = ImageFont.truetype(font_reg_path, 14) if Path(font_reg_path).exists() else sub_font

    pw, ph = 720, 1280
    pad = 24
    header_h = 106
    label_h = 58
    cw = pad * 3 + pw * 2
    ch = header_h + pad * 2 + (ph + label_h) * 2 + pad

    sheet = Image.new("RGB", (cw, ch), (11, 10, 14))
    draw = ImageDraw.Draw(sheet)

    draw.rectangle([(pad, 24), (pad + 8, header_h - 14)], fill=(217, 147, 59))
    draw.text(
        (pad + 24, 24),
        "KOMTIS EP 1 — REAL-SPRITE LOOK-DEV CHECK",
        fill=(228, 213, 183),
        font=title_font,
    )
    draw.text(
        (pad + 24, 67),
        f"1080x1920 @ 24 fps  |  {winner_label}  |  Real Ep 1 sprites + door-04 + sandals + Step B post",
        fill=(168, 156, 136),
        font=sub_font,
    )

    labels = [
        ("1. CORRIDOR 3/4 WIDE (REAL RAKA + MIST)", "raka-stand-glance.png (Y=1440, 0.0625) + softened tile hotspot + 6f tilted shadow + doorway mist"),
        ("2. DOOR 04 LOW MACRO (REAL PLATE + SANDALS)", "door-04.png plate + grounded prop-sandal-extra.png & prop-sandal-raka.png + latch/keyhole"),
        ("3. BEDROOM 04 FLOOR GAP (REAL CROUCH POSE)", "raka-crouch-door-peek.png + low bed + two bare-foot shadow blockers on light wedge"),
        ("4. BARRED END WINDOW (KELIR = 0.0 ICY MIST)", "kelirBacklightIntensity=0.0 (zero amber veil) + iron bars + real entity-mist-pinpricks.png"),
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
        draw.text((x + 14, y + ph + 35), desc, fill=(200, 188, 168), font=desc_font)

    sheet.save(out_path, optimize=True)
    print(f"Saved sheet: {out_path} ({out_path.stat().st_size / 1024:.1f} KB)", flush=True)


def stitch_shock_strip(frame_paths, labels, out_path):
    from PIL import Image, ImageDraw, ImageFont

    font_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    font_reg_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    title_font = ImageFont.truetype(font_path, 28) if Path(font_path).exists() else ImageFont.load_default()
    label_font = ImageFont.truetype(font_path, 20) if Path(font_path).exists() else ImageFont.load_default()
    desc_font = ImageFont.truetype(font_reg_path, 15) if Path(font_reg_path).exists() else ImageFont.load_default()

    pw, ph = 540, 960
    pad = 20
    header_h = 84
    label_h = 54
    cw = pad * 4 + pw * 3
    ch = header_h + ph + label_h + pad

    strip = Image.new("RGB", (cw, ch), (11, 10, 14))
    draw = ImageDraw.Draw(strip)
    draw.rectangle([(pad, 20), (pad + 8, header_h - 16)], fill=(217, 147, 59))
    draw.text((pad + 22, 20), "KOMTIS EP 1 — SHOCK / RECOIL RIG TEST STRIP (deltaY = 0)", fill=(228, 213, 183), font=title_font)
    draw.text((pad + 22, 53), "1-frame pose cuts + recoilLeanRad + recoilStepZ + fearShiverAmp + 6f lagging tilted shadow", fill=(168, 156, 136), font=desc_font)

    for idx, (p, (title, desc)) in enumerate(zip(frame_paths, labels)):
        x = pad + idx * (pw + pad)
        y = header_h
        img = Image.open(p).convert("RGB").resize((pw, ph), Image.Resampling.LANCZOS)
        strip.paste(img, (x, y))
        draw.rectangle([(x, y), (x + pw, y + ph)], outline=(62, 54, 46), width=2)
        draw.rectangle([(x, y + ph), (x + pw, y + ph + label_h)], fill=(20, 18, 24))
        draw.text((x + 12, y + ph + 7), title, fill=(217, 147, 59), font=label_font)
        draw.text((x + 12, y + ph + 32), desc, fill=(200, 188, 168), font=desc_font)

    strip.save(out_path, optimize=True)
    print(f"Saved shock strip: {out_path} ({out_path.stat().st_size / 1024:.1f} KB)", flush=True)


def main():
    t_total = time.perf_counter()
    cpu_count, ram_gb, gpu_info = ensure_deps()
    unpack_sources()

    run(["npm", "ci", "--no-audit", "--no-fund"], cwd=REMOTION)
    run(["npm", "run", "typecheck"], cwd=REMOTION)
    run(["npm", "run", "preflight:self-test"], cwd=REMOTION)
    run(["npx", "remotion", "browser", "ensure"], cwd=REMOTION)

    # Check exact --gl options supported by installed Remotion version
    rc, _, help_out = run_capture(["npx", "remotion", "render", "--help"], cwd=REMOTION, timeout=60)
    gl_help = [ln for ln in help_out.splitlines() if "gl" in ln.lower() or "angle" in ln.lower() or "egl" in ln.lower() or "vulkan" in ln.lower()]
    print("Remotion --gl help lines:\n" + "\n".join(gl_help[:18]), flush=True)

    _, bundle_sec = run(["npx", "remotion", "bundle", "src/index.ts", f"--out-dir={BUNDLE}"], cwd=REMOTION)

    # Step 5: Probe WebGL backends on 1 still (f0 of KomtisEp1RealSpritesCheck)
    probe_dir = OUT / "gl-probes"
    probe_dir.mkdir(parents=True, exist_ok=True)
    backends_to_probe = ["swangle", "angle-egl", "egl", "vulkan", "angle"]
    probe_results = {}
    swangle_ref_arr = None

    for gl in backends_to_probe:
        out_img = probe_dir / f"probe_{gl}.png"
        rc, dt, logs = run_capture(
            [
                "npx", "remotion", "still", str(BUNDLE), "KomtisEp1RealSpritesCheck",
                str(out_img), "--frame=0", f"--gl={gl}", "--image-format=png",
            ],
            cwd=REMOTION,
            timeout=150,
        )
        entry = {"gl": gl, "exitCode": rc, "elapsedSec": round(dt, 2), "ok": False}
        if rc == 0 and out_img.exists() and out_img.stat().st_size > 5000:
            stats, arr = image_stats(out_img, ref_arr=swangle_ref_arr)
            entry.update(stats)
            entry["ok"] = bool(stats["nonBlank"])
            if gl == "swangle":
                swangle_ref_arr = arr
            elif swangle_ref_arr is not None:
                # Reject grossly divergent frames (e.g. missing post-processing / black sprites)
                entry["matchesSwangle"] = stats.get("meanAbsRgbDiffVsSwangle", 999.0) < 12.0
                if not entry["matchesSwangle"]:
                    entry["ok"] = False
        else:
            entry["errorTail"] = "\n".join(logs.splitlines()[-4:])
        probe_results[gl] = entry

    print("\n=== GL BACKEND PROBES ===")
    print(json.dumps(probe_results, indent=2), flush=True)

    # Choose working GPU backends (prefer non-swangle first if ok)
    working_gpu = [gl for gl in ["angle-egl", "egl", "vulkan", "angle"] if probe_results.get(gl, {}).get("ok")]
    fastest_gpu = min(working_gpu, key=lambda g: probe_results[g]["elapsedSec"]) if working_gpu else None
    print(f"Working GPU backends: {working_gpu} | fastest_gpu={fastest_gpu}", flush=True)

    # Step 6: Benchmark 24f matrix
    bench_results = []

    def run_bench(label, gl, extra_args, out_target, is_seq=False, timeout=420):
        cmd = ["npx", "remotion", "render", str(BUNDLE), "KomtisEp1RealSpritesBench24f", str(out_target), f"--gl={gl}"]
        cmd.extend(extra_args)
        rc, dt, logs = run_capture(cmd, cwd=REMOTION, timeout=timeout)
        rec = {
            "label": label,
            "gl": gl,
            "args": extra_args,
            "exitCode": rc,
            "elapsed24fSec": round(dt, 2),
            "secPerFrame": round(dt / 24.0, 3) if rc == 0 else None,
            "projected3480fMin": round((dt / 24.0) * TOTAL_EP1_FRAMES / 60.0, 1) if rc == 0 else None,
            "ok": rc == 0,
        }
        if rc != 0:
            rec["errorTail"] = "\n".join(logs.splitlines()[-4:])
        elif is_seq:
            rec["flicker"] = check_flicker(Path(out_target))
        bench_results.append(rec)
        return rec

    # Preview Fast & HQ benchmarks on fastest GPU (if available)
    if fastest_gpu:
        for conc in [1, 2, 4]:
            out_mp4 = OUT / f"bench_preview_{fastest_gpu}_c{conc}.mp4"
            run_bench(
                f"preview_540x960_fast_{fastest_gpu}_c{conc}",
                fastest_gpu,
                ["--scale=0.5", "--image-format=jpeg", "--codec=h264", f"--concurrency={conc}", "--props={\"previewFast\":true}"],
                out_mp4,
                timeout=360,
            )
        for conc in [1, 2]:
            out_mp4 = OUT / f"bench_hq_mp4_{fastest_gpu}_c{conc}.mp4"
            run_bench(
                f"hq_1080x1920_mp4_{fastest_gpu}_c{conc}",
                fastest_gpu,
                ["--image-format=png", "--codec=h264", f"--concurrency={conc}", "--props={\"previewFast\":false}"],
                out_mp4,
                timeout=420,
            )
        # Also 24f HQ PNG sequence on winning GPU for exact flicker check!
        hq_seq_dir = OUT / f"bench_hq_seq_{fastest_gpu}"
        hq_seq_dir.mkdir(parents=True, exist_ok=True)
        run_bench(
            f"hq_1080x1920_seq_{fastest_gpu}_c1",
            fastest_gpu,
            ["--sequence", "--image-format=png", "--concurrency=1", "--props={\"previewFast\":false}"],
            hq_seq_dir,
            is_seq=True,
            timeout=420,
        )

    # Also test SwiftShader multi-concurrency baseline on preview fast (`--concurrency=2` & `4` if no GPU, else `c2` for comparison!)
    sw_concs = [2, 4] if not fastest_gpu else [2]
    for conc in sw_concs:
        out_mp4 = OUT / f"bench_preview_swangle_c{conc}.mp4"
        run_bench(
            f"preview_540x960_fast_swangle_c{conc}",
            "swangle",
            ["--scale=0.5", "--image-format=jpeg", "--codec=h264", f"--concurrency={conc}", "--props={\"previewFast\":true}"],
            out_mp4,
            timeout=480,
        )
    if not fastest_gpu:
        hq_seq_dir = OUT / "bench_hq_seq_swangle"
        hq_seq_dir.mkdir(parents=True, exist_ok=True)
        run_bench(
            "hq_1080x1920_seq_swangle_c2",
            "swangle",
            ["--sequence", "--image-format=png", "--concurrency=2", "--props={\"previewFast\":false}"],
            hq_seq_dir,
            is_seq=True,
            timeout=540,
        )

    # Determine winning preview & HQ configs
    preview_ok = [b for b in bench_results if b["ok"] and b["label"].startswith("preview_")]
    hq_ok = [b for b in bench_results if b["ok"] and b["label"].startswith("hq_1080x1920_")]
    best_preview = min(preview_ok, key=lambda b: b["secPerFrame"]) if preview_ok else None
    best_hq = min(hq_ok, key=lambda b: b["secPerFrame"]) if hq_ok else None
    winner_gl = (best_hq or best_preview or {"gl": fastest_gpu or "swangle"})["gl"]
    winner_conc = "1"
    if best_hq and "--concurrency=" in " ".join(best_hq["args"]):
        for a in best_hq["args"]:
            if a.startswith("--concurrency="):
                winner_conc = a.split("=", 1)[1]

    # Pick winning flicker check
    flicker_entries = [b for b in bench_results if b.get("flicker")]
    flicker_summary = flicker_entries[0]["flicker"] if flicker_entries else {"note": "none"}

    # Step 8: Render 4-panel Real-Sprite Look-Dev Verification Sheet using winner_gl!
    stills_dir = OUT / "real-sprites-stills"
    stills_dir.mkdir(parents=True, exist_ok=True)
    _, stills_sec = run(
        [
            "npx", "remotion", "render", str(BUNDLE), "KomtisEp1RealSpritesCheck",
            str(stills_dir), f"--gl={winner_gl}", "--sequence", "--image-format=png",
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

    sheet_path = OUT / "komtis-ep1-real-sprites-check.png"
    stitch_contact_sheet(panel_paths, sheet_path, f"GL={winner_gl} (HQ 2048px shadows / DoF 0.75)")

    # Safe-zone check still (panel 1 w/ x:160..920 overlay)
    sz_path = OUT / "safezone_check_panel1.png"
    run(
        [
            "npx", "remotion", "still", str(BUNDLE), "KomtisEp1RealSpritesCheck",
            str(sz_path), "--frame=0", f"--gl={winner_gl}", "--image-format=png",
            "--props={\"showSafeZones\":true}",
        ],
        cwd=REMOTION,
    )

    # 3-frame Shock/Recoil Rig Test Strip (f4, f11, f20 of KomtisEp1ShockRigTest24f)
    shock_dir = OUT / "shock-frames"
    shock_dir.mkdir(parents=True, exist_ok=True)
    shock_frames = []
    for fnum in [4, 11, 20]:
        fp = shock_dir / f"shock_f{fnum:02d}.png"
        run(
            [
                "npx", "remotion", "still", str(BUNDLE), "KomtisEp1ShockRigTest24f",
                str(fp), f"--frame={fnum}", f"--gl={winner_gl}", "--image-format=png",
            ],
            cwd=REMOTION,
        )
        shock_frames.append(fp)
    shock_strip_path = OUT / "shock_rig_strip.png"
    stitch_shock_strip(
        shock_frames,
        [
            ("f04 — STAND-GLANCE", "Pre-scare baseline + planted feet + 6f tilted shadow"),
            ("f11 — RECOIL-SHOCK CUT", "1f pose cut + recoilLeanRad + recoilStepZ + fearShiverAmp"),
            ("f20 — HALF-SHADOW CLIMAX", "1f climax cut + shiver + lingering 6f shadow lag"),
        ],
        shock_strip_path,
    )

    # Copy best preview 24f clip for inline verification
    best_preview_clip = None
    if best_preview:
        for f in OUT.glob("bench_preview_*.mp4"):
            if best_preview["label"].endswith(f.stem.replace("bench_preview_", "")):
                best_preview_clip = OUT / "bench-win-preview-24f.mp4"
                shutil.copy2(f, best_preview_clip)
                break

    total_sec = time.perf_counter() - t_total
    metrics = {
        "host": {"cpus": cpu_count, "ramGb": ram_gb, "gpu": gpu_info},
        "bundleSec": round(bundle_sec, 2),
        "glProbes": probe_results,
        "workingGpuBackends": working_gpu,
        "fastestGpu": fastest_gpu,
        "benchResults": bench_results,
        "bestPreview": best_preview,
        "bestHq": best_hq,
        "winnerGlForStills": winner_gl,
        "winnerConcHint": winner_conc,
        "stills4RealSpritesSec": round(stills_sec, 2),
        "flickerCheck24fHq": flicker_summary,
        "totalScriptSec": round(total_sec, 2),
    }
    metrics_path = OUT / "benchmark-metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2))
    print("\n=== WAVE 2A BENCHMARK METRICS ===")
    print(json.dumps(metrics, indent=2), flush=True)

    # Pack compact outputs archive
    to_pack = [
        sheet_path,
        *panel_paths,
        sz_path,
        shock_strip_path,
        metrics_path,
    ]
    if best_preview_clip and best_preview_clip.exists():
        to_pack.append(best_preview_clip)
    # Also pack gl-probe images for quick fallback visual diff if needed
    for p in sorted(probe_dir.glob("probe_*.png")):
        to_pack.append(p)

    with tarfile.open(ARCHIVE_OUT, "w:gz") as tar:
        for p in to_pack:
            if p.exists():
                arc = f"gl-probes/{p.name}" if p.parent == probe_dir else p.name
                tar.add(p, arcname=arc)
    print(f"Packed {ARCHIVE_OUT} ({ARCHIVE_OUT.stat().st_size / (1024 * 1024):.2f} MB)", flush=True)


if __name__ == "__main__":
    main()
