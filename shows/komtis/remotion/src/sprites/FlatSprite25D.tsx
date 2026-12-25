import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  computeDeterministicEyeJitter,
  getDynamicEyePupilTexture,
  getPupilFreeRakaTexture,
  RakaPoseEyeConfig,
} from './rakaEyeRig';

export interface FlatSpritePoseState {
  position: [number, number, number];
  yawRad?: number;
  tiltZRad?: number;
  /** Shock/scared backward lean pivoted strictly at planted feet (radians, y === 0) */
  recoilLeanRad?: number;
  /** Sharp step-back / jolt displacement along world Z (meters, y === 0) */
  recoilStepZ?: number;
  /** Optional lateral recoil displacement along world X (meters, y === 0) */
  recoilStepX?: number;
  /** Subtle deterministic horizontal micro-tremor amplitude in meters (e.g., 0.005..0.012) */
  fearShiverAmp?: number;
}

export interface PoseCutSegment<T extends string> {
  /** Inclusive frame at which this pose snaps on (1-frame hard cut, zero smear) */
  startFrame: number;
  pose: T;
}

/**
 * Deterministic 1-frame rapid pose-cut selector for horror cues (bulb flickers / scare cuts).
 */
export function getRapidPoseAtFrame<T extends string>(
  frame: number,
  cuts: ReadonlyArray<PoseCutSegment<T>>,
  fallback: T
): T {
  let active = fallback;
  let bestStart = -Infinity;
  for (const cut of cuts) {
    if (frame >= cut.startFrame && cut.startFrame >= bestStart) {
      active = cut.pose;
      bestStart = cut.startFrame;
    }
  }
  return active;
}

/**
 * Deterministic shock/recoil envelope for jump-scare & dread reveals (feet remain planted at y === 0).
 * Snaps to peak over `attackFrames` (default 2f), holds briefly, then settles smoothly.
 */
export function computeShockRecoilEnvelope(
  frame: number,
  triggerFrame: number,
  opts?: { attackFrames?: number; holdFrames?: number; decayFrames?: number }
): number {
  const attack = Math.max(1, opts?.attackFrames ?? 2);
  const hold = Math.max(0, opts?.holdFrames ?? 5);
  const decay = Math.max(1, opts?.decayFrames ?? 14);
  const df = frame - triggerFrame;
  if (df < 0) return 0;
  if (df < attack) {
    const u = df / attack;
    return 1 - (1 - u) * (1 - u);
  }
  if (df < attack + hold) return 1;
  if (df < attack + hold + decay) {
    const u = (df - attack - hold) / decay;
    return (1 - u) * (1 - u);
  }
  return 0;
}

/** Deterministic high-frequency horizontal micro-tremor (zero Math.random(), deltaY === 0). */
function computeFearShiverX(frame: number, amp: number): number {
  if (amp <= 0) return 0;
  return (
    amp *
    (0.62 * Math.sin(frame * 2.47 + 0.7) +
      0.28 * Math.sin(frame * 4.31 + 2.1) +
      0.1 * Math.cos(frame * 6.13 + 0.3))
  );
}

export interface FlatSprite25DProps {
  /** Primary transparent 2D PNG texture (from ep1SpriteManifest / ep1-sprites/*.png) */
  texture: THREE.Texture;
  /** Optional silhouette mask texture for the elongated floor cast shadow */
  shadowTexture?: THREE.Texture | null;
  /** Full-canvas world-space height in meters (e.g., 2.01 m for 1024x1536 Raka -> ~1.62 m visible) */
  heightMeters?: number;
  /** Source canvas height & exact foot-baseline Y px (grounds feet strictly at y = 0.000!) */
  canvasWidthPx?: number;
  canvasHeightPx?: number;
  footBaselineYPx?: number;
  /** Current frame (for deterministic lagging-shadow & shock shiver lookup) */
  frame: number;
  /** Deterministic pose function so the shadow can sample `frame - lagOffsetFrames` */
  getPoseAtFrame: (f: number) => FlatSpritePoseState;
  /** Signature horror motif: shadow lags 4 to 8 frames behind (default 0 = synced) */
  lagOffsetFrames?: number;
  /** Optional independent creepy head/body lean on the cast floor shadow (radians, foot-pivoted!) */
  shadowHeadTiltRad?: number;
  /** Extra horizontal rotation offset on floor shadow silhouette (radians) */
  shadowYawOffsetRad?: number;
  /** Direction vector in XZ toward which floor shadow stretches (from backlight to camera) */
  shadowDirectionXZ?: [number, number];
  /** Shadow stretch length multiplier (e.g. 1.35 for dramatic low-angle backlit corridor!) */
  shadowLengthScale?: number;
  /** Shadow opacity (0..1) */
  shadowOpacity?: number;
  /** Optional convenience shock/scared recoil lean (radians, added on top of pose recoilLeanRad) */
  recoilLeanRad?: number;
  /** Optional convenience sharp recoil step along Z (meters, added on top of pose recoilStepZ) */
  recoilStepZ?: number;
  /** Optional convenience horizontal fear micro-tremor amplitude (meters, added to pose fearShiverAmp) */
  fearShiverAmp?: number;
  /** Enable real Three.js directional cast shadow plane (alpha-tested depth pass) */
  castDirectionalShadow?: boolean;
  /** Disable shadows altogether (e.g., for wispy supernatural mist entities!) */
  disableShadows?: boolean;
  /** Optional sprite opacity (0..1, e.g. 0.55 for distant misty Easter Egg entity) */
  opacity?: number;
  /** Flip sprite horizontally around local Y axis (keeps feet grounded y=0, deltaY===0) */
  flipX?: boolean;
  /** Alpha cutout threshold (use 0.0 for wispy semi-transparent smoke entities!) */
  alphaTest?: number;
  /** Disable depthWrite for soft ghostly smoke entities so feathered wisps never clip hard */
  depthWrite?: boolean;
  /** Optional face-plane emissive tint or brightness multiplier */
  colorTint?: string;
  /** Optional dynamic eye socket calibration & runtime pupil-free masking (Ep 1 v2+) */
  enableDynamicEyes?: boolean;
  eyeRig?: RakaPoseEyeConfig | null;
  /** Viewer-space normalized gaze offset [-1..+1]: +X=viewer right, -X=viewer left, +Y=up, -Y=down */
  eyeLookOffset?: [number, number];
  /** Dynamic amber pupil scale (0.65 terrified pinpoint -> 1.15 normal) */
  eyePupilScale?: number;
  /** Deterministic nervous eye micro-tremor amplitude in normalized socket units */
  eyeJitterAmp?: number;
}

/**
 * Reusable 2.5D upright flat-sprite rig for komtis ("Topeng Kelir").
 * - Plants feet STRICTLY at world y = 0.000 (deltaY === 0, zero floating/pop-ins).
 * - Supports trivially swappable transparent PNG textures from Character Forge.
 * - Includes deterministic frame-locked shock/scared controls (`recoilLeanRad`, `recoilStepZ`,
 *   `fearShiverAmp`) while keeping planted feet strictly pinned on the floor tile.
 * - Drives BOTH an optional real Three.js alpha-tested shadow caster AND an elongated
 *   foot-pivoted ground-projected silhouette shadow with controllable `lagOffsetFrames` (4..8f)
 *   and independent `shadowHeadTiltRad` for the signature lagging-shadow horror motif!
 */
export const FlatSprite25D: React.FC<FlatSprite25DProps> = ({
  texture,
  shadowTexture = null,
  heightMeters = 2.01,
  canvasWidthPx = 1024,
  canvasHeightPx = 1536,
  footBaselineYPx = 1440,
  frame,
  getPoseAtFrame,
  lagOffsetFrames = 0,
  shadowHeadTiltRad = 0,
  shadowYawOffsetRad = 0,
  shadowDirectionXZ = [0.06, 1.0],
  shadowLengthScale = 1.28,
  shadowOpacity = 0.78,
  recoilLeanRad = 0,
  recoilStepZ = 0,
  fearShiverAmp = 0,
  castDirectionalShadow = true,
  disableShadows = false,
  opacity = 1.0,
  flipX = false,
  alphaTest = 0.08,
  depthWrite = true,
  colorTint = '#FFFFFF',
  enableDynamicEyes = false,
  eyeRig = null,
  eyeLookOffset = [0, 0],
  eyePupilScale = 1.0,
  eyeJitterAmp = 0.0,
}) => {
  const aspect = canvasWidthPx / canvasHeightPx;
  const planeW = heightMeters * aspect;
  const planeH = heightMeters;

  const activeTexture = useMemo(() => {
    if (!enableDynamicEyes || !eyeRig) return texture;
    return getPupilFreeRakaTexture(texture, eyeRig);
  }, [enableDynamicEyes, eyeRig, texture]);

  const pupilTex = useMemo(() => {
    if (!enableDynamicEyes || !eyeRig) return null;
    return getDynamicEyePupilTexture();
  }, [enableDynamicEyes, eyeRig]);

  const eyeQuads = useMemo(() => {
    if (!enableDynamicEyes || !eyeRig || !pupilTex) return null;
    const [jx, jy] = computeDeterministicEyeJitter(frame, eyeJitterAmp);
    // Flip horizontal gaze sign so +X always means viewer's RIGHT even when flipX=true!
    const rawViewerX = eyeLookOffset[0] + jx;
    const rawViewerY = eyeLookOffset[1] + jy;
    const localNormX = flipX ? -rawViewerX : rawViewerX;
    const localNormY = rawViewerY;
    // Clamp combined vector strictly inside unit circle for elliptical containment.
    const mag = Math.hypot(localNormX, localNormY);
    const nx = mag > 1 ? localNormX / mag : localNormX;
    const ny = mag > 1 ? localNormY / mag : localNormY;

    const clampedScale = Math.max(0.55, Math.min(1.25, eyePupilScale));
    const quadSizeM = ((eyeRig.pupilQuadPx * clampedScale) / eyeRig.canvasWidthPx) * planeW;

    return [eyeRig.leftEye, eyeRig.rightEye].map((eye, idx) => {
      const restY = eye.cy + (eye.restCenterOffsetYPx ?? 0);
      const px = eye.cx + nx * (eye.rx * eye.maxMoveFracX);
      const py = restY - ny * (eye.ry * eye.maxMoveFracY); // image Y grows downward
      const lx = (px / eyeRig.canvasWidthPx - 0.5) * planeW;
      const ly = (0.5 - py / eyeRig.canvasHeightPx) * planeH;
      return { key: idx === 0 ? 'eye_L' : 'eye_R', x: lx, y: ly, size: quadSizeM };
    });
  }, [
    enableDynamicEyes,
    eyeRig,
    pupilTex,
    frame,
    eyeJitterAmp,
    eyeLookOffset,
    eyePupilScale,
    flipX,
    planeW,
    planeH,
  ]);

  // Offset bottom UV transparent margin BELOW y = 0 so painted feet touch exact floor y = 0.000!
  // For 1024x1536 Raka PNGs with footBaselineYPx=1440: 96/1536 = 0.0625 downward grounding offset.
  const bottomTransparentFrac = Math.max(0, (canvasHeightPx - footBaselineYPx) / canvasHeightPx);
  const footGroundOffsetY = planeH / 2 - bottomTransparentFrac * planeH;

  const resolveState = (f: number) => {
    const p = getPoseAtFrame(f);
    const totalShiverAmp = (p.fearShiverAmp ?? 0) + fearShiverAmp;
    const shiverX = computeFearShiverX(f, totalShiverAmp);
    const x = p.position[0] + (p.recoilStepX ?? 0) + shiverX;
    const z = p.position[2] + (p.recoilStepZ ?? 0) + recoilStepZ;
    const yaw = p.yawRad ?? 0;
    const leanZ = (p.tiltZRad ?? 0) + (p.recoilLeanRad ?? 0) + recoilLeanRad;
    return { x, z, yaw, leanZ };
  };

  const current = resolveState(frame);
  const laggedFrame = Math.max(0, frame - Math.max(0, lagOffsetFrames));
  const lagged = resolveState(laggedFrame);

  // Normalize shadow direction on XZ plane
  const dirLen = Math.hypot(shadowDirectionXZ[0], shadowDirectionXZ[1]) || 1;
  const sx = shadowDirectionXZ[0] / dirLen;
  const sz = shadowDirectionXZ[1] / dirLen;
  const shadowAngleY = Math.atan2(sx, sz) + shadowYawOffsetRad;

  const shadowMap = shadowTexture ?? texture;
  const shadowLen = planeH * shadowLengthScale;

  // Soft radial foot contact shadow disc
  const contactDiscTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(5, 4, 6, 0.88)');
    g.addColorStop(0.45, 'rgba(8, 7, 10, 0.46)');
    g.addColorStop(1.0, 'rgba(8, 7, 10, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);

  const depthMaterial = useMemo(
    () =>
      new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map: shadowMap,
        alphaTest: 0.45,
      }),
    [shadowMap]
  );

  // Rotate +PI/2 around X so local -Y (feet) sits at z = 0 and +Y (head) stretches forward to +Z!
  // Pivoting `shadowHeadTiltRad` on the parent Y group keeps ankles pinned while tilting head/torso.
  const shadowFloorCenterZ = shadowLen / 2 - bottomTransparentFrac * shadowLen;

  return (
    <group name="flat_sprite_25d_root">
      {/* Grounded visible 2D upright sprite (strictly y = 0 floor plane, deltaY === 0!) */}
      <group
        position={[current.x, 0, current.z]}
        rotation={[0, current.yaw, current.leanZ]}
      >
        <group position={[0, footGroundOffsetY, 0]} scale={[flipX ? -1 : 1, 1, 1]}>
          <mesh>
            <planeGeometry args={[planeW, planeH]} />
            <meshBasicMaterial
              map={activeTexture}
              color={colorTint}
              transparent
              opacity={opacity}
              alphaTest={alphaTest}
              depthWrite={depthWrite}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Dynamic Topeng Kelir glowing amber pupils locked inside same transform & flipX parent */}
          {eyeQuads && pupilTex &&
            eyeQuads.map((eq) => (
              <mesh key={eq.key} position={[eq.x, eq.y, 0.004]}>
                <planeGeometry args={[eq.size, eq.size]} />
                <meshBasicMaterial
                  map={pupilTex}
                  color="#FFE8BA"
                  transparent
                  opacity={opacity}
                  depthWrite={false}
                  toneMapped={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            ))}
        </group>

        {/* Grounded contact AO disc strictly under planted feet (deltaY === 0) */}
        {!disableShadows && (
          <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[planeW * 0.48, planeW * 0.3]} />
            <meshBasicMaterial
              map={contactDiscTex}
              transparent
              opacity={0.82 * opacity}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {/* Signature Lagging / Foot-Pivoted Tilted 3D Floor Shadow Rig */}
      {!disableShadows && (
        <group
          name="flat_sprite_lagging_shadow_rig"
          position={[lagged.x, 0, lagged.z]}
        >
          {/* Real Three.js directional alpha-tested shadow caster */}
          {castDirectionalShadow && (
            <mesh
              position={[0, footGroundOffsetY, 0]}
              rotation={[0, lagged.yaw, lagged.leanZ + shadowHeadTiltRad]}
              castShadow
              customDepthMaterial={depthMaterial}
            >
              <planeGeometry args={[planeW, planeH]} />
              <meshBasicMaterial
                map={shadowMap}
                alphaTest={0.45}
                colorWrite={false}
                depthWrite={false}
              />
            </mesh>
          )}

          {/* Crisp elongated backlit floor shadow projection pivoted strictly at the planted ankles */}
          <group position={[0, 0.005, 0]} rotation={[0, shadowAngleY + shadowHeadTiltRad, 0]}>
            <mesh
              position={[0, 0, shadowFloorCenterZ]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[flipX ? -1 : 1, 1, 1]}
            >
              <planeGeometry args={[planeW * 1.08, shadowLen]} />
              <meshBasicMaterial
                map={shadowMap}
                color="#050407"
                transparent
                opacity={shadowOpacity * opacity}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};
