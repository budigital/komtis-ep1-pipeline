import * as THREE from 'three';
import { RakaPoseId } from './ep1SpriteManifest';

export interface RakaEyeSocketSpec {
  /** Measured eye oval center X in 1024x1536 PNG pixel space */
  cx: number;
  /** Measured eye oval center Y in 1024x1536 PNG pixel space */
  cy: number;
  /** Measured horizontal semi-axis radius in pixels */
  rx: number;
  /** Measured vertical semi-axis radius in pixels */
  ry: number;
  /** Measured baked static amber pinprick center X in pixels */
  pupilCx: number;
  /** Measured baked static amber pinprick center Y in pixels */
  pupilCy: number;
  /** Erase radius around (pupilCx, pupilCy) to wipe baked amber pinprick & halo cleanly */
  eraseRadiusPx: number;
  /** Measured flat matte socket interior color matching surrounding dark pixels (0% seam) */
  socketBgHex: string;
  /** True when the socket merges directly into the half-shadow black side of the face */
  shadowMerged?: boolean;
  /** Safe normalized horizontal travel fraction of rx (clamps pupil cleanly inside socket) */
  maxMoveFracX: number;
  /** Safe normalized vertical travel fraction of ry (clamps pupil cleanly inside socket) */
  maxMoveFracY: number;
  /** Optional safe rest center shift Y (pixels) for slanted angry brows */
  restCenterOffsetYPx?: number;
}

export interface RakaPoseEyeConfig {
  canvasWidthPx: number;
  canvasHeightPx: number;
  /** Base glowing pupil sprite quad diameter in PNG pixels at pupilScale = 1.0 */
  pupilQuadPx: number;
  leftEye: RakaEyeSocketSpec;
  rightEye: RakaEyeSocketSpec;
}

/**
 * Exact programmatically measured eye sockets & baked amber pinprick centers across all 9
 * Raka Topeng Kelir 1024x1536 RGBA sprites (calibrated via ffmpeg raw RGBA + connected-component bbox).
 *
 * Note on raka-half-shadow-climax.png:
 *   - Vertical shadow-to-pale split lies at x = 578..580 px.
 *   - Left eye is shadow-merged into pure #000000 (pinprick at 535.0, 397.6); using rx=23.5 keeps
 *     the moving pupil >= 20 px clear of the vertical shadow edge.
 *   - Right eye sits inside a crisp #151319 oval socket at (621.5, 404.5).
 */
export const RAKA_EYE_RIG: Record<RakaPoseId, RakaPoseEyeConfig> = {
  'walk-cautious': {
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    pupilQuadPx: 22,
    leftEye: {
      cx: 580.0, cy: 399.5, rx: 24.5, ry: 39.0,
      pupilCx: 580.2, pupilCy: 399.7, eraseRadiusPx: 13.0,
      socketBgHex: '#17161B', maxMoveFracX: 0.54, maxMoveFracY: 0.48,
    },
    rightEye: {
      cx: 668.0, cy: 409.5, rx: 20.5, ry: 38.0,
      pupilCx: 666.8, pupilCy: 410.2, eraseRadiusPx: 13.0,
      socketBgHex: '#17161B', maxMoveFracX: 0.52, maxMoveFracY: 0.48,
    },
  },
  'stand-glance': {
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    pupilQuadPx: 22,
    leftEye: {
      cx: 535.0, cy: 398.5, rx: 23.5, ry: 39.0,
      pupilCx: 534.6, pupilCy: 399.1, eraseRadiusPx: 13.0,
      socketBgHex: '#16151B', maxMoveFracX: 0.54, maxMoveFracY: 0.48,
    },
    rightEye: {
      cx: 621.0, cy: 406.0, rx: 19.5, ry: 37.5,
      pupilCx: 620.6, pupilCy: 406.3, eraseRadiusPx: 13.0,
      socketBgHex: '#16151B', maxMoveFracX: 0.52, maxMoveFracY: 0.48,
    },
  },
  'annoyed-scowl': {
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    pupilQuadPx: 22,
    leftEye: {
      cx: 542.5, cy: 403.5, rx: 29.0, ry: 34.0,
      pupilCx: 548.4, pupilCy: 409.4, eraseRadiusPx: 13.0,
      socketBgHex: '#18171C', maxMoveFracX: 0.46, maxMoveFracY: 0.34,
      restCenterOffsetYPx: 8,
    },
    rightEye: {
      cx: 623.0, cy: 411.5, rx: 21.5, ry: 31.0,
      pupilCx: 628.3, pupilCy: 414.9, eraseRadiusPx: 13.0,
      socketBgHex: '#18171B', maxMoveFracX: 0.44, maxMoveFracY: 0.34,
      restCenterOffsetYPx: 7,
    },
  },
  'kick-sandal': {
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    pupilQuadPx: 22,
    leftEye: {
      cx: 547.5, cy: 415.5, rx: 29.0, ry: 34.0,
      pupilCx: 553.2, pupilCy: 426.1, eraseRadiusPx: 13.0,
      socketBgHex: '#1A181D', maxMoveFracX: 0.46, maxMoveFracY: 0.34,
      restCenterOffsetYPx: 8,
    },
    rightEye: {
      cx: 629.0, cy: 423.5, rx: 21.5, ry: 31.0,
      pupilCx: 632.1, pupilCy: 432.6, eraseRadiusPx: 13.0,
      socketBgHex: '#19171C', maxMoveFracX: 0.44, maxMoveFracY: 0.34,
      restCenterOffsetYPx: 7,
    },
  },
  'crouch-door-peek': {
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    pupilQuadPx: 22,
    leftEye: {
      cx: 585.0, cy: 510.0, rx: 24.5, ry: 38.5,
      pupilCx: 586.9, pupilCy: 511.5, eraseRadiusPx: 14.0,
      socketBgHex: '#17151C', maxMoveFracX: 0.54, maxMoveFracY: 0.48,
    },
    rightEye: {
      cx: 672.5, cy: 515.0, rx: 20.0, ry: 37.5,
      pupilCx: 674.3, pupilCy: 516.2, eraseRadiusPx: 14.0,
      socketBgHex: '#17161B', maxMoveFracX: 0.52, maxMoveFracY: 0.48,
    },
  },
  'cover-mouth': {
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    pupilQuadPx: 23,
    leftEye: {
      cx: 507.0, cy: 396.5, rx: 24.5, ry: 39.0,
      pupilCx: 512.4, pupilCy: 399.9, eraseRadiusPx: 14.0,
      socketBgHex: '#19171C', maxMoveFracX: 0.54, maxMoveFracY: 0.48,
    },
    rightEye: {
      cx: 594.0, cy: 397.0, rx: 19.5, ry: 38.5,
      pupilCx: 594.4, pupilCy: 400.0, eraseRadiusPx: 14.0,
      socketBgHex: '#19171C', maxMoveFracX: 0.52, maxMoveFracY: 0.48,
    },
  },
  'dread-freeze': {
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    pupilQuadPx: 22,
    leftEye: {
      cx: 528.5, cy: 396.0, rx: 24.0, ry: 38.5,
      pupilCx: 528.5, pupilCy: 396.8, eraseRadiusPx: 12.5,
      socketBgHex: '#18171C', maxMoveFracX: 0.54, maxMoveFracY: 0.48,
    },
    rightEye: {
      cx: 616.0, cy: 396.5, rx: 19.5, ry: 38.0,
      pupilCx: 615.6, pupilCy: 397.1, eraseRadiusPx: 12.5,
      socketBgHex: '#17161A', maxMoveFracX: 0.52, maxMoveFracY: 0.48,
    },
  },
  'recoil-shock': {
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    pupilQuadPx: 23,
    leftEye: {
      cx: 493.0, cy: 410.0, rx: 22.5, ry: 43.5,
      pupilCx: 500.1, pupilCy: 412.4, eraseRadiusPx: 13.5,
      socketBgHex: '#18171D', maxMoveFracX: 0.52, maxMoveFracY: 0.5,
    },
    rightEye: {
      cx: 578.0, cy: 410.5, rx: 18.5, ry: 43.0,
      pupilCx: 582.2, pupilCy: 412.6, eraseRadiusPx: 13.5,
      socketBgHex: '#19171D', maxMoveFracX: 0.48, maxMoveFracY: 0.5,
    },
  },
  'half-shadow-climax': {
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    pupilQuadPx: 23,
    leftEye: {
      cx: 535.0, cy: 398.0, rx: 23.5, ry: 39.5,
      pupilCx: 535.0, pupilCy: 397.6, eraseRadiusPx: 12.0,
      socketBgHex: '#000000', shadowMerged: true,
      maxMoveFracX: 0.52, maxMoveFracY: 0.48,
    },
    rightEye: {
      cx: 621.5, cy: 404.5, rx: 20.0, ry: 38.0,
      pupilCx: 620.9, pupilCy: 404.9, eraseRadiusPx: 13.0,
      socketBgHex: '#151319', maxMoveFracX: 0.5, maxMoveFracY: 0.48,
    },
  },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

const maskedTexCache = new WeakMap<THREE.Texture, THREE.CanvasTexture>();

/**
 * Deterministically clones a loaded Raka THREE.Texture onto an offscreen canvas and paints
 * strictly over the baked static amber pinprick + glow pixels inside each measured hollow black
 * eye socket with its own exact matte socket RGB (0% seam, zero pale-face or brow clipping).
 */
export function getPupilFreeRakaTexture(
  sourceTex: THREE.Texture,
  rig: RakaPoseEyeConfig
): THREE.Texture {
  const cached = maskedTexCache.get(sourceTex);
  if (cached) return cached;

  const img = sourceTex.image as HTMLImageElement | HTMLCanvasElement | ImageBitmap | undefined;
  if (!img) return sourceTex;

  try {
    const w = rig.canvasWidthPx;
    const h = rig.canvasHeightPx;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return sourceTex;

    ctx.drawImage(img as CanvasImageSource, 0, 0, w, h);

    // Edit strictly a small patch around each eye's baked pupil for speed & precision.
    for (const eye of [rig.leftEye, rig.rightEye]) {
      const [br, bg, bb] = hexToRgb(eye.socketBgHex);
      const rPad = Math.ceil(eye.eraseRadiusPx + 2);
      const x0 = Math.max(0, Math.floor(eye.pupilCx - rPad));
      const y0 = Math.max(0, Math.floor(eye.pupilCy - rPad));
      const x1 = Math.min(w - 1, Math.ceil(eye.pupilCx + rPad));
      const y1 = Math.min(h - 1, Math.ceil(eye.pupilCy + rPad));
      const pw = x1 - x0 + 1;
      const ph = y1 - y0 + 1;
      if (pw <= 0 || ph <= 0) continue;

      const patch = ctx.getImageData(x0, y0, pw, ph);
      const d = patch.data;
      const innerRx = Math.max(4, eye.rx - 2.5);
      const innerRy = Math.max(4, eye.ry - 2.5);

      for (let py = 0; py < ph; py++) {
        const gy = y0 + py;
        for (let px = 0; px < pw; px++) {
          const gx = x0 + px;
          const dp = Math.hypot(gx - eye.pupilCx, gy - eye.pupilCy);
          if (dp > eye.eraseRadiusPx) continue;

          // Keep strictly inside the dark socket interior (and clear of half-shadow split x=578).
          const ex = (gx - eye.cx) / innerRx;
          const ey = (gy - eye.cy) / innerRy;
          if (!eye.shadowMerged && ex * ex + ey * ey > 1.0) continue;
          if (eye.shadowMerged && gx >= 572) continue;

          const idx = (py * pw + px) * 4;
          const r = d[idx];
          const g = d[idx + 1];
          const b = d[idx + 2];
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          const warmth = r - b;

          // Replace only brighter/warmer pinprick + soft orange halo pixels, preserving socket grain.
          if (luma > 28 || warmth > 5) {
            const feather = dp > eye.eraseRadiusPx - 2.5
              ? Math.max(0, Math.min(1, (eye.eraseRadiusPx - dp) / 2.5))
              : 1.0;
            d[idx] = Math.round(r * (1 - feather) + br * feather);
            d[idx + 1] = Math.round(g * (1 - feather) + bg * feather);
            d[idx + 2] = Math.round(b * (1 - feather) + bb * feather);
          }
        }
      }
      ctx.putImageData(patch, x0, y0);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = sourceTex.anisotropy;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    maskedTexCache.set(sourceTex, tex);
    return tex;
  } catch {
    return sourceTex;
  }
}

let cachedPupilTex: THREE.CanvasTexture | null = null;

/**
 * Shared crisp radial glowing amber pinprick pupil texture matching Character Forge's Topeng Kelir
 * painted pupils (#FFE5B0 bright core -> #E59432 warm amber halo -> transparent edge).
 */
export function getDynamicEyePupilTexture(): THREE.CanvasTexture {
  if (cachedPupilTex) return cachedPupilTex;
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 240, 206, 1.0)');
  grad.addColorStop(0.19, 'rgba(255, 229, 176, 1.0)');
  grad.addColorStop(0.36, 'rgba(229, 148, 50, 0.92)');
  grad.addColorStop(0.58, 'rgba(196, 110, 30, 0.36)');
  grad.addColorStop(0.8, 'rgba(165, 84, 20, 0.08)');
  grad.addColorStop(1.0, 'rgba(165, 84, 20, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedPupilTex = tex;
  return tex;
}

/**
 * Deterministic nervous micro-tremor for terrified eye close-ups (ZERO Math.random()).
 */
export function computeDeterministicEyeJitter(
  frame: number,
  amp: number
): [number, number] {
  if (amp <= 0) return [0, 0];
  const jx =
    amp *
    (0.65 * Math.sin(frame * 2.93 + 0.5) + 0.35 * Math.cos(frame * 5.17 + 1.8));
  const jy =
    amp *
    (0.6 * Math.cos(frame * 3.41 + 1.2) + 0.4 * Math.sin(frame * 6.07 + 0.4));
  return [jx, jy];
}
