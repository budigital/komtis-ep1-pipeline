#!/usr/bin/env python3
"""Quick 60s probe on an active Colab T4 VM: wire NVIDIA EGL/Vulkan ICDs and test true GPU WebGL speed."""
import json
import subprocess
import time
from pathlib import Path

BUNDLE = Path("/content/komtis-wave2a-bundle")
REMOTION = Path("/content/komtis-wave2a-work/3d-motion-video/shows/komtis/remotion")
OUT = Path("/content/wave2a-out/nvidia-probe")
OUT.mkdir(parents=True, exist_ok=True)
REF_SWANGLE = Path("/content/wave2a-out/gl-probes/probe_swangle.png")


def sh(cmd, cwd=None, timeout=120):
    print(f"$ {cmd}", flush=True)
    t0 = time.perf_counter()
    r = subprocess.run(cmd, shell=True, cwd=cwd, text=True, capture_output=True, timeout=timeout)
    dt = time.perf_counter() - t0
    out = (r.stdout + "\n" + r.stderr).strip()
    if out:
        print("\n".join(out.splitlines()[-15:]), flush=True)
    print(f"  -> exit={r.returncode} dt={dt:.2f}s", flush=True)
    return r.returncode, dt, out


# 1) Inspect NVIDIA EGL / Vulkan libs
sh("find /usr -name '*EGL_nvidia*' -o -name '*nvidia*icd*' 2>/dev/null | head -n 40")
sh("ls -la /usr/share/glvnd/egl_vendor.d/ /etc/vulkan/icd.d/ /dev/dri/ /dev/nvidia* 2>/dev/null || true")

# 2) Check WebGL renderer string with existing setup vs Chromium flags
egl_vendor_dir = Path("/usr/share/glvnd/egl_vendor.d")
egl_vendor_dir.mkdir(parents=True, exist_ok=True)
nv_egl = egl_vendor_dir / "10_nvidia.json"
_, _, found = sh("find /usr/lib /usr/local -name 'libEGL_nvidia.so*' 2>/dev/null | head -n 5")
nv_lib = None
for line in found.splitlines():
    if "libEGL_nvidia.so" in line and Path(line.strip()).exists():
        nv_lib = line.strip()
        break

if nv_lib and not nv_egl.exists():
    nv_egl.write_text(json.dumps({"file_format_version": "1.0.0", "ICD": {"library_path": nv_lib}}, indent=2))
    print(f"Wrote {nv_egl} -> {nv_lib}", flush=True)
elif not nv_lib:
    print("No libEGL_nvidia.so found on VM — container only exposes CUDA, not EGL/GL!", flush=True)

# 3) Try Vulkan ICD if libGLX_nvidia exists
_, _, glx_found = sh("find /usr/lib /usr/local -name 'libGLX_nvidia.so*' 2>/dev/null | head -n 3")
print("GLX nvidia:", glx_found.strip(), flush=True)

# 4) Quick probe: check actual WEBGL_debug_renderer_info via Remotion Chromium if accessible
sh("ls -la /content/komtis-wave2a-work/3d-motion-video/shows/komtis/remotion/node_modules/.remotion/chrome-headless-shell/ 2>/dev/null || true")

# 5) Test 1-frame still + 24f preview on any available NVIDIA-backed mode
import numpy as np
from PIL import Image

ref_arr = np.asarray(Image.open(REF_SWANGLE).convert("RGB"), dtype=np.float32) if REF_SWANGLE.exists() else None

for gl in ["angle-egl", "egl", "vulkan"]:
    still_p = OUT / f"nv_probe_{gl}.png"
    rc, dt, _ = sh(
        f"npx remotion still {BUNDLE} KomtisEp1RealSpritesCheck {still_p} --frame=0 --gl={gl} --image-format=png",
        cwd=REMOTION,
        timeout=90,
    )
    if rc == 0 and still_p.exists():
        arr = np.asarray(Image.open(still_p).convert("RGB"), dtype=np.float32)
        luma = float((0.299 * arr[..., 0] + 0.587 * arr[..., 1] + 0.114 * arr[..., 2]).mean())
        diff = float(np.abs(arr - ref_arr).mean()) if ref_arr is not None else -1.0
        print(f"  [STILL {gl}] dt={dt:.2f}s luma={luma:.2f} diffVsSwangle={diff:.2f}", flush=True)
        # If dramatically faster than 21s still OR nvidia lib was just added, run 24f bench!
        if dt < 18.0 or (gl == "angle-egl" and nv_lib):
            out_mp4 = OUT / f"nv_bench_preview_{gl}_c1.mp4"
            rc2, dt2, _ = sh(
                f"npx remotion render {BUNDLE} KomtisEp1RealSpritesBench24f {out_mp4} "
                f"--gl={gl} --scale=0.5 --image-format=jpeg --codec=h264 --concurrency=1 "
                f"--props='{{\"previewFast\":true}}'",
                cwd=REMOTION,
                timeout=180,
            )
            if rc2 == 0:
                print(f"  [24F PREVIEW {gl}] dt={dt2:.2f}s ({dt2/24:.3f}s/f) proj3480={(dt2/24)*3480/60:.1f} min", flush=True)

# 6) Check Remotion headless-shell chromium GPU flags test (direct GLES/ANGLE Vulkan or angle-egl w/ env)
sh("nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader")

# 7) Also test concurrency=1 pure software baseline WITHOUT previewFast? No, wait: test `gl=angle-egl` + shadow/dof=preview vs `remotion --scale=0.5`!
# Test ultra-fast `egl` / `angle-egl` with `DISABLE_GPU=0`? Print environment GL vars:
sh("env | grep -iE 'GL|EGL|CUDA|VK|NVIDIA|DISPLAY|XDG' || true")
