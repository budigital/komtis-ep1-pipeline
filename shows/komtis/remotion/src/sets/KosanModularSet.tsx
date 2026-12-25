import React from 'react';
import * as THREE from 'three';
import { KosanTexturePack } from './kosanTextures';

export interface KosanModularSetProps {
  /** Furniture visibility only. The original shell and Ep 1 layout stay in place. */
  bedroomDressing?: 'original' | 'floorDesk' | 'vacant';
  /** Optional Ep 2 toggle to hide corridor door number plates (default false keeps Ep 1 untouched) */
  hideDoorPlates?: boolean;
  /** Optional Ep 2 bedroom back-window daylight tint override (default 'original' keeps Ep 1 untouched) */
  bedroomWindowMode?: 'original' | 'ep2-night' | 'ep2-afternoon' | 'ep2-morning';
  textures: KosanTexturePack;
  /** Animated swing yaw for Hero Door 04 (0 = closed, -0.22 = cracked ajar, -1.25 = wide open into bedroom) */
  door04OpenYaw?: number;
  /** Foreground Door 02 ajar angle for 3-plane doorway framing (default 0.0 closed) */
  door02FgOpenYaw?: number;
  /** Warm amber Kelir Malam glow intensity behind the far corridor doorway (0..1.4) */
  kelirBacklightIntensity?: number;
  /** Overhead corridor fluorescent tube flicker multiplier (0.05..1.0) */
  overheadFlicker?: number;
  /** Show cool misty night sky backlight through the far barred end window */
  endWindowMistIntensity?: number;
  /** Inside Bedroom 04: bedside lamp on/off glow */
  bedroomLampIntensity?: number;
  /** Show Door 04 bottom gap light bleed + two eerie dark bare-foot shadow blockers */
  showDoorGapLight?: boolean;
  showDoorGapFootBlockers?: boolean;
  /** Toggle 3D foot-blocker meshes (set false when camera views corridor exterior!) */
  showDoorGapFootBlockerMeshes?: boolean;
  /** Optional smooth glide progress (0 = off-edge clear, 1 = standing across Door 04 floor gap) */
  footBlockersProgress?: number;
  /** Optional multiplier for bottom door gap amber light bleed (default 1.0) */
  doorGapLightIntensity?: number;
  /** Optional inner brass grendel slide-bolt state (0 = unlocked/retracted, 1 = locked) */
  grendelBoltLocked?: number;
  /** Optional Door 04 brass lever tilt in radians (0 = level, +0.62 = pressed downward against locked grendel) */
  door04HandleTiltRad?: number;
  /** Optional wet bare-footprint trail leading from green sandals beside bed up to Raka's pillow + damp pillow spot */
  showPillowFootprintTrail?: boolean;
  /** Optional hero sandals outside Door 04 */
  showExtraSandalOutside?: boolean;
  showRakaSandalOutside?: boolean;
  /** Mirror sandal cards horizontally to aim toes inward vs outward toward stairs */
  extraSandalOutsideFlipX?: boolean;
  rakaSandalOutsideFlipX?: boolean;
  /** Optional extra green sandal resting on far shoe rack */
  showExtraSandalOnRack?: boolean;
  /** Optional placement for extra green sandal at rack ('shelf' default keeps Ep 1 v1 untouched) */
  extraSandalOnRackPlacement?: 'shelf' | 'under-rack-crooked';
  /** Optional world position & skewed yaw for crooked floor landing tucked under bottom shelf */
  extraSandalUnderRackPos?: [number, number, number];
  extraSandalUnderRackRotY?: number;
  /** Optional dark-hallway ("lorong gelap") lighting overhaul (default false keeps Ep 1 v1 untouched) */
  darkHallwayMode?: boolean;
  /** Optional faint tight local rim fill near SHOE_RACK_END so dark-hall landings/empty rack read on phones */
  rackVisibilityFillIntensity?: number;
  /** Optional dynamically sliding extra green sandal (kick trajectory across corridor tiles, y=0) */
  slidingExtraSandalPos?: [number, number, number] | null;
  slidingExtraSandalRotY?: number;
  /** Optional spare dark neighbor slippers on middle shelf of far shoe rack (hide on S22..S31 "kosong"!) */
  showSpareRackSlippers?: boolean;
  /** Optional extra green sandal + damp footprints waiting beside Bedroom 04 mattress (climax reveal) */
  showExtraSandalBesideBed?: boolean;
  /** Optional soft low warm fill outside Door 04 so dark navy sandals read crisply */
  door04MacroFillIntensity?: number;
  /** Optional Bedroom 04 cool interior fill multiplier (default 1.0) */
  bedroomInteriorFillScale?: number;
  /** Optional texture overrides for Character Forge's PNGs */
  extraSandalTexture?: THREE.Texture | null;
  rakaSandalTexture?: THREE.Texture | null;
  /** Optional camera XZ target so 3/4 illustrated sandal PNG cards orient toward camera */
  sandalBillboardTargetXZ?: [number, number] | null;
  /** Optional tilt back in radians for 3/4 sandal PNG cards (default -0.38 rad, feet pinned y=0) */
  sandalSpriteTiltXRad?: number;
  doorPlateOverrides?: Partial<Record<string, THREE.Texture>>;
}

/** Deterministic bulb flicker helper (ZERO Math.random()). */
export function getDeterministicBulbFlicker(frame: number, seedOffset = 0): number {
  const f = frame + seedOffset;
  const s1 = Math.sin(f * 0.41);
  const s2 = Math.sin(f * 1.73 + 1.2);
  const s3 = Math.cos(f * 3.19 + 0.7);
  // Mostly steady warm hum with rare sharp dips
  if (s1 > 0.92 && s2 > 0.65) return 0.22;
  if (s2 > 0.96 && s3 < -0.5) return 0.45;
  return 0.94 + 0.06 * s1;
}

const LouveredTransom: React.FC<{
  width: number;
  height: number;
  slatCount?: number;
  woodMat: THREE.MeshStandardMaterial;
  position: [number, number, number];
  rotation?: [number, number, number];
  glowScale?: number;
  spillDirection?: number;
}> = ({ width, height, slatCount = 5, woodMat, position, rotation = [0, 0, 0], glowScale = 0, spillDirection = 0 }) => {
  const step = height / (slatCount + 1);
  return (
    <group position={position} rotation={rotation}>
      {/* Frame */}
      <mesh position={[0, height / 2 - 0.018, 0]} castShadow receiveShadow material={woodMat}>
        <boxGeometry args={[0.06, 0.036, width]} />
      </mesh>
      <mesh position={[0, -height / 2 + 0.018, 0]} castShadow receiveShadow material={woodMat}>
        <boxGeometry args={[0.06, 0.036, width]} />
      </mesh>
      <mesh position={[0, 0, -width / 2 + 0.018]} castShadow receiveShadow material={woodMat}>
        <boxGeometry args={[0.06, height, 0.036]} />
      </mesh>
      <mesh position={[0, 0, width / 2 - 0.018]} castShadow receiveShadow material={woodMat}>
        <boxGeometry args={[0.06, height, 0.036]} />
      </mesh>
      {/* Angled horizontal louver slats */}
      {Array.from({ length: slatCount }).map((_, idx) => {
        const y = -height / 2 + step * (idx + 1);
        return (
          <mesh
            key={idx}
            position={[0, y, 0]}
            rotation={[0, 0, 0.42]}
            castShadow
            receiveShadow
            material={woodMat}
          >
            <boxGeometry args={[0.048, 0.016, width - 0.05]} />
          </mesh>
        );
      })}
      {glowScale > 0 && (
        <mesh
          // Dim spill sits just in front of the solid wall on each side, behind the slats.
          position={[spillDirection ? -0.012 * spillDirection : -0.025, 0, 0]}
          rotation={[0, (spillDirection || 1) * Math.PI / 2, 0]}
        >
          <planeGeometry args={[width - 0.06, height - 0.06]} />
          <meshBasicMaterial color="#F2A842" transparent opacity={0.35 * glowScale} />
        </mesh>
      )}
    </group>
  );
};

const ClosedCorridorDoor: React.FC<{
  label: string;
  position: [number, number, number];
  side: 'left' | 'right';
  textures: KosanTexturePack;
  plateOverride?: THREE.Texture;
  hidePlate?: boolean;
  openYawRad?: number;
  transomGlow?: number;
}> = ({ label, position, side, textures, plateOverride, hidePlate = false, openYawRad = 0, transomGlow = 0 }) => {
  const dir = side === 'left' ? 1 : -1;
  const width = 0.86;
  const height = 2.05;
  const floorGap = 0.024;
  const woodMat = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.woodMap,
        roughnessMap: textures.woodRoughness,
        roughness: 0.78,
        metalness: 0.04,
      }),
    [textures.woodMap, textures.woodRoughness]
  );
  const frameMat = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2B1D13',
        roughness: 0.84,
        metalness: 0.05,
      }),
    []
  );
  const brassMat = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#B89254',
        roughness: 0.36,
        metalness: 0.78,
      }),
    []
  );

  const plateTex = hidePlate ? undefined : (plateOverride ?? textures.doorPlates[label]);

  return (
    <group position={position}>
      {/* Door jamb casing projecting slightly from wall */}
      <mesh position={[dir * 0.018, 1.24, -width / 2 - 0.028]} castShadow receiveShadow material={frameMat}>
        <boxGeometry args={[0.065, 2.52, 0.055]} />
      </mesh>
      <mesh position={[dir * 0.018, 1.24, width / 2 + 0.028]} castShadow receiveShadow material={frameMat}>
        <boxGeometry args={[0.065, 2.52, 0.055]} />
      </mesh>
      <mesh position={[dir * 0.018, 2.49, 0]} castShadow receiveShadow material={frameMat}>
        <boxGeometry args={[0.065, 0.055, width + 0.11]} />
      </mesh>
      <mesh position={[dir * 0.018, 2.1, 0]} castShadow receiveShadow material={frameMat}>
        <boxGeometry args={[0.06, 0.04, width + 0.05]} />
      </mesh>

      {/* Dark recessed backing if ajar */}
      {Math.abs(openYawRad) > 0.01 && (
        <mesh position={[dir * -0.005, 1.04, 0]} rotation={[0, side === 'left' ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[width, height + floorGap]} />
          <meshBasicMaterial color="#0A0A0D" />
        </mesh>
      )}

      {/* Louvered transom above door */}
      <LouveredTransom
        width={width}
        height={0.35}
        slatCount={5}
        woodMat={woodMat}
        position={[dir * 0.015, 2.295, 0]}
        glowScale={transomGlow}
        spillDirection={transomGlow > 0 && transomGlow < 1 ? dir : 0}
      />

      {/* Pivoting door leaf (hinge on -Z edge) */}
      <group position={[dir * 0.01, floorGap, -width / 2]} rotation={[0, openYawRad, 0]}>
        <mesh position={[0, height / 2, width / 2]} castShadow receiveShadow material={woodMat}>
          <boxGeometry args={[0.042, height, width]} />
        </mesh>
        {/* Subtle raised decorative wood panels */}
        <mesh position={[dir * 0.023, 1.46, width / 2]} receiveShadow material={frameMat}>
          <boxGeometry args={[0.012, 0.72, 0.58]} />
        </mesh>
        <mesh position={[dir * 0.023, 0.54, width / 2]} receiveShadow material={frameMat}>
          <boxGeometry args={[0.012, 0.68, 0.58]} />
        </mesh>
        {/* Number Plate */}
        {plateTex && (
          <mesh
            position={[dir * 0.032, 1.56, width / 2]}
            rotation={[0, side === 'left' ? Math.PI / 2 : -Math.PI / 2, 0]}
          >
            <planeGeometry args={[0.19, 0.095]} />
            <meshStandardMaterial map={plateTex} roughness={0.62} metalness={0.22} />
          </mesh>
        )}
        {/* Escutcheon + brass lever */}
        <mesh position={[dir * 0.026, 0.96, width - 0.11]} material={brassMat}>
          <boxGeometry args={[0.012, 0.16, 0.044]} />
        </mesh>
        <mesh position={[dir * 0.05, 0.98, width - 0.14]} material={brassMat}>
          <boxGeometry args={[0.048, 0.022, 0.11]} />
        </mesh>
      </group>
    </group>
  );
};

export interface SandalSpriteGroundConfig {
  canvasHeightPx: number;
  bottomBaselineYPx: number;
  sizeMeters?: number;
  faceYawRad?: number;
  tiltXRad?: number;
  flipX?: boolean;
}

const sandalShadowCache = new WeakMap<THREE.Texture, THREE.CanvasTexture>();

function getSandalSilhouetteShadowTex(sourceTex: THREE.Texture): THREE.CanvasTexture | null {
  const cached = sandalShadowCache.get(sourceTex);
  if (cached) return cached;
  const img = sourceTex.image as HTMLImageElement | HTMLCanvasElement | ImageBitmap | undefined;
  if (!img) return null;
  try {
    const size = 256;
    const tmp = document.createElement('canvas');
    tmp.width = size;
    tmp.height = size;
    const tCtx = tmp.getContext('2d');
    if (!tCtx) return null;
    tCtx.drawImage(img as CanvasImageSource, 0, 0, size, size);
    tCtx.globalCompositeOperation = 'source-in';
    tCtx.fillStyle = '#040305';
    tCtx.fillRect(0, 0, size, size);

    const out = document.createElement('canvas');
    out.width = size;
    out.height = size;
    const oCtx = out.getContext('2d');
    if (!oCtx) return null;
    oCtx.filter = 'blur(5px)';
    oCtx.globalAlpha = 0.88;
    oCtx.drawImage(tmp, 1, 3);
    oCtx.filter = 'blur(2px)';
    oCtx.globalAlpha = 0.65;
    oCtx.drawImage(tmp, 0, 1);

    const tex = new THREE.CanvasTexture(out);
    tex.needsUpdate = true;
    sandalShadowCache.set(sourceTex, tex);
    return tex;
  } catch {
    return null;
  }
}

/**
 * Simple stylized flat-rubber Indonesian sandal jepit prop (grounded strictly on floor/shelf).
 * Supports Character Forge's 3/4 illustrated transparent PNG cutouts laid flush on the tile plane
 * (y = 0.008 m above surface, zero gap/floating) with a tight soft dark contact-shadow oval + blurred
 * silhouette shadow directly beneath at y = 0.003 m.
 */
export const SandalJepitProp: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  variant: 'extra-green' | 'raka-dark';
  texture?: THREE.Texture | null;
  spriteConfig?: SandalSpriteGroundConfig;
}> = ({ position, rotationY = 0, variant, texture, spriteConfig }) => {
  const isExtra = variant === 'extra-green';
  const soleColor = isExtra ? '#4E634D' : '#1E2634';
  const strapColor = isExtra ? '#334232' : '#111620';

  const contactTex = React.useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 96;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 48, 8, 64, 48, 56);
    g.addColorStop(0.0, 'rgba(4, 3, 6, 0.78)');
    g.addColorStop(0.55, 'rgba(6, 5, 8, 0.36)');
    g.addColorStop(1.0, 'rgba(6, 5, 8, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 96);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);

  const silShadowTex = React.useMemo(
    () => (texture ? getSandalSilhouetteShadowTex(texture) : null),
    [texture]
  );

  if (texture) {
    const canvasH = spriteConfig?.canvasHeightPx ?? 1024;
    const bottomY = spriteConfig?.bottomBaselineYPx ?? (isExtra ? 813 : 751);
    const size = spriteConfig?.sizeMeters ?? 0.34;
    const yaw = spriteConfig?.faceYawRad ?? rotationY;
    const tiltX = spriteConfig?.tiltXRad ?? -Math.PI / 2;
    const sx = spriteConfig?.flipX ? -1 : 1;
    const isFlushFlat = tiltX <= -1.35;

    if (isFlushFlat) {
      // Measured PNG opaque bboxes center cleanly at (511, 511) on 1024x1024 canvases:
      // Lay the sole card flush on the tile/shelf surface (y = +0.008 m, zero floating gap!)
      const ovalH = isExtra ? size * 0.56 : size * 0.46;
      return (
        <group position={[position[0], position[1], position[2]]} rotation={[0, yaw, 0]}>
          {/* Tight soft dark contact-shadow oval directly beneath the pair (y = 0.003) */}
          <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[size * 0.86, ovalH]} />
            <meshBasicMaterial map={contactTex} transparent opacity={0.62} depthWrite={false} />
          </mesh>
          {/* Blurred pair-shaped contact silhouette directly beneath the soles (y = 0.0042) */}
          {silShadowTex && (
            <mesh
              position={[0, 0.0042, 0.006]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[sx * 1.01, 1.01, 1]}
            >
              <planeGeometry args={[size, size]} />
              <meshBasicMaterial map={silShadowTex} transparent opacity={0.82} depthWrite={false} />
            </mesh>
          )}
          {/* Flush grounded sandal cutout resting strictly at y = +0.008 m above floor/shelf */}
          <mesh
            position={[0, 0.008, 0]}
            rotation={[tiltX, 0, 0]}
            scale={[sx, 1, 1]}
            receiveShadow
          >
            <planeGeometry args={[size, size]} />
            <meshStandardMaterial
              map={texture}
              transparent
              alphaTest={0.18}
              roughness={0.86}
              metalness={0.02}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      );
    }

    const bottomFrac = Math.max(0, (canvasH - bottomY) / canvasH);
    const planeCenterY = size / 2 - bottomFrac * size;
    const midLiftDist = ((bottomY - canvasH * 0.5) / canvasH) * size;
    const shadowOffsetZ = -midLiftDist * Math.abs(Math.sin(tiltX));

    return (
      <group position={[position[0], position[1], position[2]]} rotation={[0, yaw, 0]}>
        {/* Soft grounded contact AO shadow directly under the pair */}
        <mesh position={[0, 0.003, shadowOffsetZ]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[size * 0.88, size * 0.52]} />
          <meshBasicMaterial map={contactTex} transparent opacity={0.78} depthWrite={false} />
        </mesh>
        {/* Bottom-pivoted reclined 3/4 card -> bottom opaque pixel sits strictly at y = 0.006 */}
        <group position={[0, 0.006, 0]} rotation={[tiltX, 0, 0]}>
          <mesh position={[0, planeCenterY, 0]} scale={[sx, 1, 1]} receiveShadow>
            <planeGeometry args={[size, size]} />
            <meshStandardMaterial
              map={texture}
              transparent
              alphaTest={0.18}
              roughness={0.84}
              metalness={0.02}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-0.068, 0.068].map((offsetZ, i) => (
        <group key={i} position={[0, 0, offsetZ]} rotation={[0, i === 0 ? 0.04 : -0.05, 0]}>
          {/* Rubber sole resting flat at y = 0.0..0.018 */}
          <mesh position={[0, 0.009, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.245, 0.018, 0.095]} />
            <meshStandardMaterial color={soleColor} roughness={0.88} metalness={0.02} />
          </mesh>
          {/* Slightly rounded toe cap */}
          <mesh position={[-0.115, 0.009, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.046, 0.046, 0.018, 12]} />
            <meshStandardMaterial color={soleColor} roughness={0.88} metalness={0.02} />
          </mesh>
          {/* Heel curve */}
          <mesh position={[0.112, 0.009, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.041, 0.041, 0.018, 12]} />
            <meshStandardMaterial color={soleColor} roughness={0.88} metalness={0.02} />
          </mesh>
          {/* V-strap */}
          <mesh position={[-0.032, 0.032, -0.019]} rotation={[0.45, 0.35, -0.15]} castShadow>
            <boxGeometry args={[0.125, 0.012, 0.018]} />
            <meshStandardMaterial color={strapColor} roughness={0.82} />
          </mesh>
          <mesh position={[-0.032, 0.032, 0.019]} rotation={[-0.45, -0.35, -0.15]} castShadow>
            <boxGeometry args={[0.125, 0.012, 0.018]} />
            <meshStandardMaterial color={strapColor} roughness={0.82} />
          </mesh>
          {/* Subtle toe post */}
          <mesh position={[-0.075, 0.024, 0]}>
            <cylinderGeometry args={[0.007, 0.008, 0.02, 8]} />
            <meshStandardMaterial color={strapColor} roughness={0.82} />
          </mesh>
          {/* Subtle dust patches on extra green sandal */}
          {isExtra && (
            <mesh position={[0.05, 0.019, 0.008]} rotation={[-Math.PI / 2, 0, 0.3]}>
              <planeGeometry args={[0.085, 0.055]} />
              <meshBasicMaterial color="#9E937E" transparent opacity={0.28} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

export const KosanModularSet: React.FC<KosanModularSetProps> = ({
  textures,
  bedroomDressing = 'original',
  hideDoorPlates = false,
  bedroomWindowMode = 'original',
  door04OpenYaw = 0,
  door02FgOpenYaw = 0,
  kelirBacklightIntensity = 1.0,
  overheadFlicker = 1.0,
  endWindowMistIntensity = 0.85,
  bedroomLampIntensity = 0.25,
  showDoorGapLight = true,
  showDoorGapFootBlockers = false,
  showDoorGapFootBlockerMeshes = true,
  footBlockersProgress,
  doorGapLightIntensity = 1.0,
  grendelBoltLocked = 1.0,
  door04HandleTiltRad = 0.0,
  showPillowFootprintTrail = false,
  showExtraSandalOutside = true,
  showRakaSandalOutside = true,
  extraSandalOutsideFlipX = true,
  rakaSandalOutsideFlipX = false,
  slidingExtraSandalPos = null,
  slidingExtraSandalRotY = 0,
  showExtraSandalOnRack = false,
  extraSandalOnRackPlacement = 'shelf',
  extraSandalUnderRackPos = [0.58, 0, -5.42],
  extraSandalUnderRackRotY = 1.18,
  darkHallwayMode = false,
  rackVisibilityFillIntensity = 0.0,
  showSpareRackSlippers = true,
  showExtraSandalBesideBed = false,
  door04MacroFillIntensity = 0.0,
  bedroomInteriorFillScale = 1.0,
  extraSandalTexture = null,
  rakaSandalTexture = null,
  sandalBillboardTargetXZ = null,
  sandalSpriteTiltXRad = -Math.PI / 2,
  doorPlateOverrides = {},
}) => {
  const getSandalYaw = (px: number, pz: number, fallback: number) => {
    if (!sandalBillboardTargetXZ) return fallback;
    return Math.atan2(sandalBillboardTargetXZ[0] - px, sandalBillboardTargetXZ[1] - pz);
  };
  const wallMat = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.wallMap,
        roughnessMap: textures.wallRoughness,
        bumpMap: textures.wallBump,
        bumpScale: 0.016,
        roughness: 0.9,
        metalness: 0.02,
      }),
    [textures]
  );
  const darkWallMat = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.wallMap,
        color: '#8D867E',
        roughness: 0.94,
        metalness: 0.02,
      }),
    [textures]
  );
  const baseboardMat = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2A2723',
        roughness: 0.55,
        metalness: 0.06,
      }),
    []
  );
  const woodMat = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.woodMap,
        roughnessMap: textures.woodRoughness,
        roughness: 0.78,
        metalness: 0.04,
      }),
    [textures]
  );
  const frameMat = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2B1D13',
        roughness: 0.84,
        metalness: 0.04,
      }),
    []
  );
  const brassMat = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#C79B54',
        roughness: 0.34,
        metalness: 0.8,
      }),
    []
  );
  const ironBarMat = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#17191E',
        roughness: 0.52,
        metalness: 0.68,
      }),
    []
  );

  const switchBodyMat = React.useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#B4A993', roughness: 0.65 }),
    []
  );
  const switchToggleMat = React.useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#D4C8B0', roughness: 0.5 }),
    []
  );
  const innerSwitchMat = React.useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#8A8172', roughness: 0.72 }),
    []
  );
  const curtainMat = React.useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2E3239', roughness: 0.96 }),
    []
  );

  // Subtle deterministic damp footprint trail texture for Bedroom 04 climax reveal (y=0.0025)
  const wetFootprintsTex = React.useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 128);
    const drawFoot = (cx: number, cy: number, ang: number, sc: number, alpha: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.scale(sc, sc);
      // Damp halo
      const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 38);
      halo.addColorStop(0.0, `rgba(4, 7, 12, ${alpha * 0.85})`);
      halo.addColorStop(0.6, `rgba(8, 13, 20, ${alpha * 0.35})`);
      halo.addColorStop(1.0, 'rgba(6, 9, 14, 0.0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.ellipse(0, 0, 36, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      // Forefoot + heel
      ctx.fillStyle = `rgba(6, 9, 14, ${Math.min(0.95, alpha * 1.1)})`;
      ctx.beginPath();
      ctx.ellipse(10, 0, 15, 9.5, 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-13, 0.5, 10, 7.5, -0.04, 0, Math.PI * 2);
      ctx.fill();
      // Slight wet specular rim
      ctx.strokeStyle = `rgba(110, 145, 185, ${alpha * 0.28})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(10, -1, 14, 8.5, 0.06, 0.2, Math.PI * 1.15);
      ctx.stroke();
      // Toes
      for (let t = 0; t < 4; t++) {
        ctx.beginPath();
        ctx.ellipse(27 - t * 1.1, -6.5 + t * 4.2, 3.2 - t * 0.35, 2.3, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    drawFoot(52, 46, 0.08, 0.92, 0.52);
    drawFoot(108, 80, -0.06, 0.96, 0.64);
    drawFoot(164, 48, 0.05, 1.0, 0.74);
    drawFoot(212, 76, -0.02, 1.02, 0.84);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Deterministic wet bare-footprint trail continuing from green sandals along mattress edge toward pillow (v2)
  const pillowTrailTex = React.useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 192);
    const drawWetPrint = (cx: number, cy: number, ang: number, sc: number, alpha: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.scale(sc, sc);
      const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 42);
      halo.addColorStop(0.0, `rgba(4, 7, 12, ${alpha * 0.88})`);
      halo.addColorStop(0.65, `rgba(10, 16, 24, ${alpha * 0.36})`);
      halo.addColorStop(1.0, 'rgba(6, 9, 14, 0.0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(5, 8, 13, ${Math.min(0.96, alpha * 1.15)})`;
      ctx.beginPath();
      ctx.ellipse(10, 0, 16, 10, 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-14, 0.5, 11, 8, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(120, 160, 200, ${alpha * 0.32})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(10, -1, 15, 9, 0.06, 0.15, Math.PI * 1.15);
      ctx.stroke();
      for (let t = 0; t < 4; t++) {
        ctx.beginPath();
        ctx.ellipse(28 - t * 1.2, -6.8 + t * 4.4, 3.3 - t * 0.35, 2.4, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    // Prints travel right-to-left (-X toward pillow side) then pivot up (-Z) right beside mattress corner
    drawWetPrint(468, 92, Math.PI + 0.06, 0.9, 0.62);
    drawWetPrint(396, 128, Math.PI - 0.06, 0.94, 0.72);
    drawWetPrint(318, 90, Math.PI + 0.08, 0.98, 0.8);
    drawWetPrint(242, 124, Math.PI - 0.08, 1.0, 0.86);
    drawWetPrint(156, 86, -Math.PI * 0.78, 1.02, 0.9);
    drawWetPrint(78, 56, -Math.PI * 0.56, 1.04, 0.95);
    // Subtle dark moisture puddle near final toe prints beside bed corner
    const p = ctx.createRadialGradient(78, 42, 4, 78, 42, 54);
    p.addColorStop(0.0, 'rgba(3, 6, 11, 0.52)');
    p.addColorStop(0.6, 'rgba(8, 13, 21, 0.24)');
    p.addColorStop(1.0, 'rgba(8, 13, 21, 0.0)');
    ctx.fillStyle = p;
    ctx.beginPath();
    ctx.ellipse(78, 42, 52, 34, -0.2, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const wetPillowStainTex = React.useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 68, 6, 64, 68, 50);
    g.addColorStop(0.0, 'rgba(10, 14, 20, 0.78)');
    g.addColorStop(0.55, 'rgba(16, 22, 30, 0.45)');
    g.addColorStop(1.0, 'rgba(16, 22, 30, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, []);

  const effectiveBlockers = Math.max(
    0,
    Math.min(1, footBlockersProgress !== undefined ? footBlockersProgress : showDoorGapFootBlockers ? 1 : 0)
  );
  const clampedGrendel = Math.max(0, Math.min(1, grendelBoltLocked));
  const kelirOn = kelirBacklightIntensity > 0.02;
  const dimCorridor = darkHallwayMode && kelirOn;
  const farTransomGlow = dimCorridor ? 0.3 : darkHallwayMode ? 0 : 1;

  const wallT = 0.12;
  const wallH = 2.85;
  const door04Plate = hideDoorPlates ? undefined : (doorPlateOverrides['04'] ?? textures.doorPlates['04']);

  return (
    <group name="komtis-kosan-modular-v1">
      {/* === CONTINUOUS SATIN-WORN TILED FLOOR (Zone A + Alcove + Zone B) === */}
      <mesh
        position={[-1.3, 0, -2.7]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        name="kosan_tiled_floor"
      >
        <planeGeometry args={[5.0, 12.2]} />
        <meshStandardMaterial
          map={textures.tileMap}
          roughnessMap={textures.tileRoughness}
          bumpMap={textures.tileBump}
          bumpScale={0.006}
          roughness={0.98}
          metalness={0.04}
        />
      </mesh>

      {/* === CONTINUOUS CEILING === */}
      <mesh
        position={[-1.3, wallH, -2.7]}
        rotation={[Math.PI / 2, 0, 0]}
        receiveShadow
        name="kosan_ceiling"
      >
        <planeGeometry args={[5.0, 12.2]} />
        <meshStandardMaterial map={textures.ceilingMap} roughness={0.94} metalness={0.0} />
      </mesh>

      {/* === ZONE A: LEFT CORRIDOR WALL (x = -0.95 inner face, real hole for Hero Door 04!) === */}
      {/* South segment: z = -1.32 .. +3.20 */}
      <mesh position={[-0.95 - wallT / 2, wallH / 2, 0.94]} castShadow receiveShadow material={wallMat}>
        <boxGeometry args={[wallT, wallH, 4.52]} />
      </mesh>
      {/* North segment: z = -6.80 .. -2.18 */}
      <mesh position={[-0.95 - wallT / 2, wallH / 2, -4.49]} castShadow receiveShadow material={wallMat}>
        <boxGeometry args={[wallT, wallH, 4.62]} />
      </mesh>
      {/* Header lintel above Door 04 + transom (y = 2.48 .. 2.85) */}
      <mesh position={[-0.95 - wallT / 2, 2.665, -1.75]} castShadow receiveShadow material={wallMat}>
        <boxGeometry args={[wallT, 0.37, 0.86]} />
      </mesh>
      {/* Baseboard skirting left */}
      <mesh position={[-0.946, 0.05, 0.94]} receiveShadow material={baseboardMat}>
        <boxGeometry args={[0.015, 0.1, 4.52]} />
      </mesh>
      <mesh position={[-0.946, 0.05, -4.49]} receiveShadow material={baseboardMat}>
        <boxGeometry args={[0.015, 0.1, 4.62]} />
      </mesh>

      {/* === ZONE A: RIGHT CORRIDOR WALL (x = +0.95 inner face) === */}
      <mesh position={[0.95 + wallT / 2, wallH / 2, -1.8]} castShadow receiveShadow material={wallMat}>
        <boxGeometry args={[wallT, wallH, 10.0]} />
      </mesh>
      <mesh position={[0.946, 0.05, -1.8]} receiveShadow material={baseboardMat}>
        <boxGeometry args={[0.015, 0.1, 10.0]} />
      </mesh>

      {/* === ZONE A: NEAR BACK WALL (behind camera, keeps light enclosed) === */}
      <mesh position={[0, wallH / 2, 3.26]} receiveShadow material={darkWallMat}>
        <boxGeometry args={[2.14, wallH, wallT]} />
      </mesh>

      {/* === ZONE A: FAR END WALL (z = -6.80) WITH OPEN KELIR PORTAL (x=-0.56..+0.56, y=0..2.38) === */}
      <mesh position={[-0.81, wallH / 2, -6.8 - wallT / 2]} castShadow receiveShadow material={wallMat}>
        <boxGeometry args={[0.5, wallH, wallT]} />
      </mesh>
      <mesh position={[0.81, wallH / 2, -6.8 - wallT / 2]} castShadow receiveShadow material={wallMat}>
        <boxGeometry args={[0.5, wallH, wallT]} />
      </mesh>
      <mesh position={[0, 2.615, -6.8 - wallT / 2]} castShadow receiveShadow material={wallMat}>
        <boxGeometry args={[1.12, 0.47, wallT]} />
      </mesh>
      {/* Portal wood jamb casing */}
      <mesh position={[-0.56, 1.19, -6.8]} castShadow receiveShadow material={frameMat}>
        <boxGeometry args={[0.075, 2.38, 0.15]} />
      </mesh>
      <mesh position={[0.56, 1.19, -6.8]} castShadow receiveShadow material={frameMat}>
        <boxGeometry args={[0.075, 2.38, 0.15]} />
      </mesh>
      <mesh position={[0, 2.37, -6.8]} castShadow receiveShadow material={frameMat}>
        <boxGeometry args={[1.2, 0.065, 0.15]} />
      </mesh>
      <mesh position={[0, 2.02, -6.8]} castShadow receiveShadow material={frameMat}>
        <boxGeometry args={[1.12, 0.045, 0.14]} />
      </mesh>
      {/* Horizontal wood louver slats in far portal transom (matching komtis-topeng-kelir-scene.png!) */}
      <LouveredTransom
        width={1.06}
        height={0.31}
        slatCount={5}
        woodMat={woodMat}
        position={[0, 2.195, -6.8]}
        rotation={[0, Math.PI / 2, 0]}
      />

      {/* === FAR ALCOVE (z = -6.80 .. -8.60) + BARRED END WINDOW === */}
      <mesh position={[-1.08, wallH / 2, -7.7]} receiveShadow material={darkWallMat}>
        <boxGeometry args={[wallT, wallH, 1.9]} />
      </mesh>
      <mesh position={[1.08, wallH / 2, -7.7]} receiveShadow material={darkWallMat}>
        <boxGeometry args={[wallT, wallH, 1.9]} />
      </mesh>
      {/* Alcove back wall (z = -8.60) surrounding barred window opening (x=-0.52..0.52, y=0.96..2.28) */}
      <mesh position={[0, 0.48, -8.6]} receiveShadow material={darkWallMat}>
        <boxGeometry args={[2.28, 0.96, wallT]} />
      </mesh>
      <mesh position={[0, 2.565, -8.6]} receiveShadow material={darkWallMat}>
        <boxGeometry args={[2.28, 0.57, wallT]} />
      </mesh>
      <mesh position={[-0.81, 1.62, -8.6]} receiveShadow material={darkWallMat}>
        <boxGeometry args={[0.58, 1.32, wallT]} />
      </mesh>
      <mesh position={[0.81, 1.62, -8.6]} receiveShadow material={darkWallMat}>
        <boxGeometry args={[0.58, 1.32, wallT]} />
      </mesh>

      {/* Barred End Window Frame & Iron Security Bars (END_WINDOW_BARS) */}
      <group name="END_WINDOW_BARS" position={[0, 1.62, -8.54]}>
        <mesh position={[0, 0.66, 0]} material={frameMat}>
          <boxGeometry args={[1.1, 0.06, 0.12]} />
        </mesh>
        <mesh position={[0, -0.66, 0]} material={frameMat}>
          <boxGeometry args={[1.1, 0.07, 0.14]} />
        </mesh>
        <mesh position={[-0.53, 0, 0]} material={frameMat}>
          <boxGeometry args={[0.06, 1.36, 0.12]} />
        </mesh>
        <mesh position={[0.53, 0, 0]} material={frameMat}>
          <boxGeometry args={[0.06, 1.36, 0.12]} />
        </mesh>
        {/* 5 vertical iron bars */}
        {[-0.36, -0.18, 0.0, 0.18, 0.36].map((bx, i) => (
          <mesh key={i} position={[bx, 0, 0.02]} castShadow material={ironBarMat}>
            <cylinderGeometry args={[0.014, 0.014, 1.3, 8]} />
          </mesh>
        ))}
        {/* 2 horizontal crossbars */}
        {[-0.24, 0.24].map((by, i) => (
          <mesh key={i} position={[0, by, 0.025]} castShadow material={ironBarMat}>
            <boxGeometry args={[1.05, 0.024, 0.022]} />
          </mesh>
        ))}
      </group>

      {/* Misty night sky plane behind the barred window */}
      <mesh position={[0, 1.62, -8.92]}>
        <planeGeometry args={[2.0, 2.0]} />
        <meshBasicMaterial
          map={textures.nightSkyWindowMap}
          color={
            darkHallwayMode
              ? new THREE.Color('#6D8BAA').multiplyScalar(0.08 + endWindowMistIntensity * 0.55)
              : new THREE.Color('#6D8BAA').multiplyScalar(0.3 + endWindowMistIntensity * 0.95)
          }
        />
      </mesh>

      {/* Cool moonlight rim behind barred window (always mounted w/ intensity 0 when amber kelir ON -> zero shader stalls) */}
      <pointLight
        position={[0.0, 1.72, -7.85]}
        intensity={
          !kelirOn && endWindowMistIntensity > 0.2
            ? (darkHallwayMode ? 1.4 : 2.6) * endWindowMistIntensity
            : 0
        }
        distance={darkHallwayMode ? 5.2 : 7.5}
        decay={darkHallwayMode ? 1.9 : 1.6}
        color="#7BA7D1"
      />

      {/* Warm Amber Kelir Malam Backlit Glow — strictly BEHIND END_WINDOW_BARS (z=-8.54) so barred window reads continuously in every hall shot! */}
      <group name="kelir_malam_backlight">
        {kelirOn && (
          <>
            {/* Warm sodium-amber alleyway glow plane BEHIND iron bars (z=-8.80 < -8.54) so all 5 vertical bars + crossbars stay silhouetted from frame 0 */}
            <mesh position={[0, 1.62, -8.8]}>
              <planeGeometry args={[1.85, 2.25]} />
              <meshBasicMaterial
                color="#FFA93E"
                transparent
                opacity={dimCorridor ? 0.875 * kelirBacklightIntensity : Math.min(0.84, 0.72 * kelirBacklightIntensity)}
                depthWrite={false}
              />
            </mesh>
            {/* Subtle warm amber floor haze spilling forward from the far portal */}
            <mesh position={[0, 0.012, -5.45]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.65, 3.8]} />
              <meshBasicMaterial
                map={textures.glowBeamMap}
                color="#FFAF4D"
                transparent
                opacity={Math.min(0.22, 0.15 * kelirBacklightIntensity)}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            {/* Soft directional amber volumetric spill rays (kept low-opacity so iron bars cut crisply through!) */}
            <mesh position={[0.0, 1.32, -6.2]} rotation={[0.38, 0, 0]}>
              <planeGeometry args={[1.05, 2.3]} />
              <meshBasicMaterial
                map={textures.glowBeamMap}
                transparent
                opacity={Math.min(0.14, 0.09 * kelirBacklightIntensity)}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </>
        )}
        {/* Warm amber alleyway key inside alcove behind portal (casts crisp rim around window jambs & shoe rack) */}
        <pointLight
          position={[0.02, 1.72, -7.82]}
          intensity={kelirOn ? (dimCorridor ? 9 : 10.5) * kelirBacklightIntensity : 0}
          distance={12.5}
          decay={1.42}
          color="#FFA23C"
        />
        {/* Subtle bounce light illuminating damp concrete piers flanking far portal */}
        <pointLight
          position={[0.0, 1.48, -5.45]}
          intensity={kelirOn ? 3.2 * kelirBacklightIntensity : 0}
          distance={6.5}
          decay={1.6}
          color="#D9A86C"
        />
      </group>

      {/* === CORRIDOR DOORS (01, 02 FG, 03, 05, 06) === */}
      <ClosedCorridorDoor
        label="01"
        position={[0.95, 0, 0.75]}
        side="right"
        textures={textures}
        plateOverride={doorPlateOverrides['01']}
        hidePlate={hideDoorPlates}
      />
      <ClosedCorridorDoor
        label="02"
        position={[-0.95, 0, 0.75]}
        side="left"
        textures={textures}
        plateOverride={doorPlateOverrides['02']}
        hidePlate={hideDoorPlates}
        openYawRad={door02FgOpenYaw}
      />
      <ClosedCorridorDoor
        label="03"
        position={[0.95, 0, -1.75]}
        side="right"
        textures={textures}
        plateOverride={doorPlateOverrides['03']}
        hidePlate={hideDoorPlates}
      />
      <ClosedCorridorDoor
        label="05"
        position={[0.95, 0, -4.35]}
        side="right"
        textures={textures}
        plateOverride={doorPlateOverrides['05']}
        hidePlate={hideDoorPlates}
        transomGlow={farTransomGlow}
      />
      <ClosedCorridorDoor
        label="06"
        position={[-0.95, 0, -4.35]}
        side="left"
        textures={textures}
        plateOverride={doorPlateOverrides['06']}
        hidePlate={hideDoorPlates}
        transomGlow={farTransomGlow}
      />

      {/* === HERO DOOR 04 (Animated Swing Pivot + Brass Latch + Keyhole Slit + Real 2.8cm Floor Gap) === */}
      <group name="HERO_DOOR_04_ASSEMBLY" position={[-0.95, 0, -1.75]}>
        {/* Outer wood casing corridor side */}
        <mesh position={[0.02, 1.24, -0.46]} castShadow receiveShadow material={frameMat}>
          <boxGeometry args={[0.06, 2.5, 0.06]} />
        </mesh>
        <mesh position={[0.02, 1.24, 0.46]} castShadow receiveShadow material={frameMat}>
          <boxGeometry args={[0.06, 2.5, 0.06]} />
        </mesh>
        <mesh position={[0.02, 2.48, 0]} castShadow receiveShadow material={frameMat}>
          <boxGeometry args={[0.06, 0.06, 0.98]} />
        </mesh>
        {/* Inner wood casing bedroom side */}
        <mesh position={[-0.13, 1.24, -0.46]} receiveShadow material={frameMat}>
          <boxGeometry args={[0.04, 2.5, 0.06]} />
        </mesh>
        <mesh position={[-0.13, 1.24, 0.46]} receiveShadow material={frameMat}>
          <boxGeometry args={[0.04, 2.5, 0.06]} />
        </mesh>
        <mesh position={[-0.13, 2.48, 0]} receiveShadow material={frameMat}>
          <boxGeometry args={[0.04, 0.06, 0.98]} />
        </mesh>
        {/* Mullion bar between door leaf & transom */}
        <mesh position={[-0.06, 2.1, 0]} castShadow receiveShadow material={frameMat}>
          <boxGeometry args={[0.14, 0.042, 0.88]} />
        </mesh>
        {/* Real angled louvered transom above Door 04 */}
        <LouveredTransom
          width={0.84}
          height={0.34}
          slatCount={5}
          woodMat={woodMat}
          position={[-0.055, 2.295, 0]}
        />

        {/* Animated Door 04 Leaf Pivot (hinged at x=-0.99, y=0.028, z=-2.18 world) */}
        <group position={[-0.04, 0.028, -0.43]} rotation={[0, door04OpenYaw, 0]} name="DOOR_04_PIVOT">
          <mesh position={[0, 1.026, 0.43]} castShadow receiveShadow material={woodMat}>
            <boxGeometry args={[0.045, 2.052, 0.86]} />
          </mesh>
          {/* Recessed trim panels both sides */}
          <mesh position={[0.024, 1.46, 0.43]} receiveShadow material={frameMat}>
            <boxGeometry args={[0.012, 0.72, 0.58]} />
          </mesh>
          <mesh position={[0.024, 0.54, 0.43]} receiveShadow material={frameMat}>
            <boxGeometry args={[0.012, 0.68, 0.58]} />
          </mesh>
          <mesh position={[-0.024, 1.46, 0.43]} receiveShadow material={frameMat}>
            <boxGeometry args={[0.012, 0.72, 0.58]} />
          </mesh>
          <mesh position={[-0.024, 0.54, 0.43]} receiveShadow material={frameMat}>
            <boxGeometry args={[0.012, 0.68, 0.58]} />
          </mesh>

          {/* Corridor side Door Plate "04" */}
          {door04Plate && (
            <mesh position={[0.033, 1.56, 0.43]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[0.2, 0.1]} />
              <meshStandardMaterial map={door04Plate} roughness={0.62} metalness={0.22} />
            </mesh>
          )}

          {/* Brass Latch & Keyhole Escutcheon (Corridor side +X) */}
          <mesh position={[0.028, 0.94, 0.72]} material={brassMat}>
            <boxGeometry args={[0.012, 0.19, 0.048]} />
          </mesh>
          <group position={[0.056, 0.98, 0.72]} rotation={[-door04HandleTiltRad, 0, 0]} name="DOOR_04_LEVER_OUTER">
            <mesh position={[-0.014, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={brassMat}>
              <cylinderGeometry args={[0.013, 0.013, 0.028, 10]} />
            </mesh>
            <mesh position={[0, 0, -0.04]} material={brassMat}>
              <boxGeometry args={[0.026, 0.024, 0.12]} />
            </mesh>
          </group>
          {/* Keyhole light slit (corridor & bedroom side) */}
          <mesh position={[0.036, 0.895, 0.72]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.014, 0.036]} />
            <meshBasicMaterial color="#FFB957" />
          </mesh>
          <mesh position={[-0.036, 0.895, 0.72]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.014, 0.036]} />
            <meshBasicMaterial color="#FFB957" />
          </mesh>

          {/* Inner bedroom Brass Latch & Grendel Slide Bolt (animated open/locked + lever tilt!) */}
          <mesh position={[-0.028, 0.94, 0.72]} material={brassMat}>
            <boxGeometry args={[0.012, 0.19, 0.048]} />
          </mesh>
          <group position={[-0.056, 0.98, 0.72]} rotation={[-door04HandleTiltRad, 0, 0]} name="DOOR_04_LEVER_INNER">
            <mesh position={[0.014, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={brassMat}>
              <cylinderGeometry args={[0.013, 0.013, 0.028, 10]} />
            </mesh>
            <mesh position={[0, 0, -0.04]} material={brassMat}>
              <boxGeometry args={[0.026, 0.024, 0.12]} />
            </mesh>
          </group>
          {/* Fixed grendel mounting plate on inner door leaf */}
          <mesh position={[-0.026, 1.15, 0.72]} material={frameMat}>
            <boxGeometry args={[0.01, 0.068, 0.19]} />
          </mesh>
          {/* Sliding brass grendel bolt + knob */}
          <group position={[-0.036, 1.15, 0.685 + clampedGrendel * 0.088]} name="DOOR_04_GRENDEL_BOLT">
            <mesh material={brassMat}>
              <boxGeometry args={[0.018, 0.032, 0.145]} />
            </mesh>
            <mesh position={[-0.016, 0, -0.042]} material={brassMat}>
              <cylinderGeometry args={[0.012, 0.012, 0.028, 10]} />
            </mesh>
          </group>
        </group>

        {/* Fixed brass grendel strike bracket on Bedroom 04 south casing jamb */}
        <mesh position={[-0.072, 1.15, 0.44]} material={brassMat}>
          <boxGeometry args={[0.038, 0.056, 0.032]} />
        </mesh>

        {/* Crisp amber light slit in the 2.8cm bottom floor gap */}
        {showDoorGapLight && doorGapLightIntensity > 0.02 && (
          <>
            <mesh position={[-0.01, 0.014, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.84, 0.026]} />
              <meshBasicMaterial
                color={new THREE.Color('#FFB958').multiplyScalar(Math.min(1.3, doorGapLightIntensity))}
              />
            </mesh>
            {/* Base clean amber wedge spreading inside Bedroom 04 (-X) */}
            <mesh
              position={[-0.86, 0.0048, 0]}
              rotation={[-Math.PI / 2, 0, Math.PI / 2]}
              name="door04_bedroom_gap_spill_clean"
            >
              <planeGeometry args={[1.28, 1.48]} />
              <meshBasicMaterial
                map={textures.doorGapSpillCleanMap}
                transparent
                opacity={Math.min(0.95, 0.9 * doorGapLightIntensity * (1 - effectiveBlockers))}
                depthWrite={false}
              />
            </mesh>
            {/* Smoothly blended blocked wedge with two bare-foot cutouts */}
            {effectiveBlockers > 0.01 && (
              <mesh
                position={[-0.86, 0.0054, 0]}
                rotation={[-Math.PI / 2, 0, Math.PI / 2]}
                name="door04_bedroom_gap_spill_blocked"
              >
                <planeGeometry args={[1.28, 1.48]} />
                <meshBasicMaterial
                  map={textures.doorGapSpillBlockedMap}
                  transparent
                  opacity={Math.min(0.95, 0.92 * doorGapLightIntensity * effectiveBlockers)}
                  depthWrite={false}
                />
              </mesh>
            )}
            {/* Subtle soft glow hugging the corridor threshold outside Door 04 */}
            {effectiveBlockers < 0.85 && (
              <mesh position={[0.1, 0.004, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
                <planeGeometry args={[0.88, 0.16]} />
                <meshBasicMaterial
                  map={textures.doorGapSpillCleanMap}
                  transparent
                  opacity={0.34 * doorGapLightIntensity * (1 - effectiveBlockers * 0.6)}
                  depthWrite={false}
                />
              </mesh>
            )}
          </>
        )}

        {/* Two eerie dark bare-foot / ankle shadow blockers (strictly hidden on corridor exterior cameras!) */}
        {showDoorGapFootBlockerMeshes && effectiveBlockers > 0.01 && (
          <group name="door04_foot_blockers">
            {[-1, 1].map((side, i) => {
              const glideDist = (1 - effectiveBlockers) * 0.56;
              const fz = side * (0.13 + glideDist);
              return (
                <group key={i} position={[0.055, 0, fz]}>
                  <mesh position={[0, 0.06, 0]} castShadow>
                    <cylinderGeometry args={[0.036, 0.042, 0.12, 10]} />
                    <meshStandardMaterial color="#0A0A0D" roughness={0.95} />
                  </mesh>
                  <mesh position={[-0.038, 0.015, 0]} castShadow>
                    <boxGeometry args={[0.13, 0.03, 0.072]} />
                    <meshStandardMaterial color="#0A0A0D" roughness={0.95} />
                  </mesh>
                </group>
              );
            })}
          </group>
        )}
      </group>

      {/* === CORRIDOR CONDUIT PIPE & WALL LIGHT SWITCH === */}
      {/* Horizontal main conduit along upper left wall (rotated along Z axis!) */}
      <mesh position={[-0.935, 2.66, -1.8]} rotation={[Math.PI / 2, 0, 0]} material={ironBarMat}>
        <cylinderGeometry args={[0.011, 0.011, 9.4, 8]} />
      </mesh>
      {/* Vertical drop conduit straight down to the light switch beside Door 02 */}
      <mesh position={[-0.935, 1.98, -0.02]} material={ironBarMat}>
        <cylinderGeometry args={[0.008, 0.008, 1.36, 8]} />
      </mesh>
      {/* Cream aged wall switch beside FG left door */}
      <group position={[-0.94, 1.24, -0.02]}>
        <mesh material={switchBodyMat}>
          <boxGeometry args={[0.022, 0.12, 0.085]} />
        </mesh>
        <mesh position={[0.013, 0.0, 0]} material={switchToggleMat}>
          <boxGeometry args={[0.008, 0.045, 0.032]} />
        </mesh>
      </group>

      {/* === CORRIDOR OVERHEAD FLUORESCENT / BARE BULB FIXTURES === */}
      {[-0.35, -3.35, -5.9].map((bz, idx) => {
        const isFar = idx === 2;
        const isMid = idx === 1;
        const glow = (isFar ? 0.28 : isMid ? 0.48 : 0.68) * overheadFlicker;
        let tubeColor: THREE.Color;
        if (dimCorridor) {
          tubeColor = new THREE.Color(isFar ? '#CEBE9E' : '#DFCCA6').multiplyScalar(glow);
        } else if (darkHallwayMode) {
          // Original cold window and bedroom lighting.
          const coldGlow = (isMid ? 0.34 : 0.72) * overheadFlicker;
          tubeColor = isFar
            ? new THREE.Color('#181A1E')
            : new THREE.Color(isMid ? '#B5BCA8' : '#CED5BF').multiplyScalar(Math.max(0.08, coldGlow));
        } else {
          const originalGlow = (isMid ? 0.9 : 0.65) * overheadFlicker;
          tubeColor = new THREE.Color('#FFE0A6').multiplyScalar(Math.max(0.18, originalGlow));
        }
        return (
          <group key={bz} position={[0, 2.835, bz]}>
            <mesh material={ironBarMat}>
              <boxGeometry args={[0.14, 0.03, 0.62]} />
            </mesh>
            <mesh position={[0, -0.028, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.56, 10]} />
              <meshBasicMaterial color={tubeColor} />
            </mesh>
          </group>
        );
      })}
      {/* Overhead corridor fill point light tied to deterministic flicker */}
      <pointLight
        position={[0, 2.52, darkHallwayMode ? -3.15 : -2.55]}
        intensity={(dimCorridor ? 1.9 : darkHallwayMode ? 1.05 : 4.2) * overheadFlicker}
        distance={dimCorridor ? 6.5 : darkHallwayMode ? 4.4 : 8.5}
        decay={darkHallwayMode ? 2.1 : 1.8}
        color={dimCorridor ? '#D5BC92' : darkHallwayMode ? '#A8B29F' : '#E6C38A'}
      />
      <pointLight
        position={[0, 2.52, darkHallwayMode ? -1.05 : 0.25]}
        intensity={(dimCorridor ? 2.0 : darkHallwayMode ? 2.15 : 2.2) * overheadFlicker}
        distance={dimCorridor ? 6.5 : darkHallwayMode ? 5.2 : 6.0}
        decay={darkHallwayMode ? 2.0 : 2.0}
        color={dimCorridor ? '#D5BC92' : darkHallwayMode ? '#C8D0B9' : '#C9AF89'}
      />
      {/* Faint local rack read light (raised & shifted off camera reflection axis -> zero tile hotspot!) */}
      <pointLight
        position={[0.24, 0.92, -5.48]}
        intensity={rackVisibilityFillIntensity}
        distance={3.2}
        decay={1.9}
        color="#8FA6BE"
      />

      {/* === CORRIDOR SHOE RACK (SHOE_RACK_END) === */}
      <group name="SHOE_RACK_END" position={[0.76, 0, -5.65]}>
        {/* 4 corner legs resting at y = 0.0 */}
        {[
          [-0.14, -0.44],
          [0.14, -0.44],
          [-0.14, 0.44],
          [0.14, 0.44],
        ].map(([lx, lz], idx) => (
          <mesh key={idx} position={[lx, 0.31, lz]} castShadow receiveShadow material={woodMat}>
            <boxGeometry args={[0.034, 0.62, 0.034]} />
          </mesh>
        ))}
        {/* 3 shelf levels (bottom shelf bottom face at y = 0.0875 m clear above floor!) */}
        {[0.1, 0.33, 0.56].map((sy, idx) => (
          <mesh key={idx} position={[0, sy, 0]} castShadow receiveShadow material={woodMat}>
            <boxGeometry args={[0.31, 0.025, 0.9]} />
          </mesh>
        ))}
        {/* Spare slippers on middle shelf (hidden from S22 disappearance beat onward so rack is 100% empty!) */}
        {showSpareRackSlippers && (
          <SandalJepitProp position={[0, 0.3425, -0.22]} rotationY={0.18} variant="raka-dark" />
        )}
        {showExtraSandalOnRack && extraSandalOnRackPlacement === 'shelf' && (
          <SandalJepitProp
            position={[-0.02, 0.1125, 0.1]}
            rotationY={-0.08}
            variant="extra-green"
            texture={extraSandalTexture}
            spriteConfig={{
              canvasHeightPx: 1024,
              bottomBaselineYPx: 813,
              sizeMeters: 0.28,
              faceYawRad: getSandalYaw(0.74, -5.55, -1.45),
              tiltXRad: sandalSpriteTiltXRad,
            }}
          />
        )}
      </group>
      {/* Crooked under-rack floor landing (Ep 1 v2): flush on tiles y=0.008, clear under bottom shelf y=0.0875 */}
      {showExtraSandalOnRack && extraSandalOnRackPlacement === 'under-rack-crooked' && (
        <SandalJepitProp
          position={[extraSandalUnderRackPos[0], 0, extraSandalUnderRackPos[2]]}
          rotationY={extraSandalUnderRackRotY}
          variant="extra-green"
          texture={extraSandalTexture}
          spriteConfig={{
            canvasHeightPx: 1024,
            bottomBaselineYPx: 813,
            sizeMeters: 0.34,
            faceYawRad: extraSandalUnderRackRotY,
            tiltXRad: -Math.PI / 2,
            flipX: extraSandalOutsideFlipX,
          }}
        />
      )}

      {/* === HERO SANDALS OUTSIDE DOOR 04 (shifted clear of Door 04 leaf/jamb arc!) === */}
      {/* Subtle low fill so dark navy prop-sandal-raka always reads clearly against shadows */}
      <pointLight
        position={[-0.06, 0.56, -1.62]}
        intensity={door04MacroFillIntensity}
        distance={2.6}
        decay={1.8}
        color="#E6BA7A"
      />
      {showExtraSandalOutside && (
        <SandalJepitProp
          position={[-0.58, 0, -1.58]}
          rotationY={0.08}
          variant="extra-green"
          texture={extraSandalTexture}
          spriteConfig={{
            canvasHeightPx: 1024,
            bottomBaselineYPx: 813,
            sizeMeters: 0.36,
            faceYawRad: getSandalYaw(-0.58, -1.58, 0.72),
            tiltXRad: sandalSpriteTiltXRad,
            flipX: extraSandalOutsideFlipX,
          }}
        />
      )}
      {slidingExtraSandalPos && (
        <SandalJepitProp
          position={[slidingExtraSandalPos[0], 0, slidingExtraSandalPos[2]]}
          rotationY={slidingExtraSandalRotY}
          variant="extra-green"
          texture={extraSandalTexture}
          spriteConfig={{
            canvasHeightPx: 1024,
            bottomBaselineYPx: 813,
            sizeMeters: 0.34,
            faceYawRad: slidingExtraSandalRotY,
            tiltXRad: -Math.PI / 2,
            flipX: extraSandalOutsideFlipX,
          }}
        />
      )}
      {showRakaSandalOutside && (
        <SandalJepitProp
          position={[-0.52, 0, -1.9]}
          rotationY={-0.14}
          variant="raka-dark"
          texture={rakaSandalTexture}
          spriteConfig={{
            canvasHeightPx: 1024,
            bottomBaselineYPx: 751,
            sizeMeters: 0.36,
            faceYawRad: getSandalYaw(-0.52, -1.9, 0.72),
            tiltXRad: sandalSpriteTiltXRad,
            flipX: rakaSandalOutsideFlipX,
          }}
        />
      )}

      {/* === ZONE B: ATTACHED BEDROOM 04 INTERIOR (x = -1.07 .. -3.65, z = -3.25 .. -0.25) === */}
      <group name="BEDROOM_04_INTERIOR">
        {/* Back wall (x = -3.65) */}
        <mesh position={[-3.65 - wallT / 2, wallH / 2, -1.75]} receiveShadow material={darkWallMat}>
          <boxGeometry args={[wallT, wallH, 3.12]} />
        </mesh>
        {/* North wall (z = -3.25) */}
        <mesh position={[-2.36, wallH / 2, -3.25 - wallT / 2]} receiveShadow material={darkWallMat}>
          <boxGeometry args={[2.7, wallH, wallT]} />
        </mesh>
        {/* South wall (z = -0.25) */}
        <mesh position={[-2.36, wallH / 2, -0.25 + wallT / 2]} receiveShadow material={darkWallMat}>
          <boxGeometry args={[2.7, wallH, wallT]} />
        </mesh>
        {/* Inner bedroom baseboard */}
        <mesh position={[-3.645, 0.05, -1.75]} receiveShadow material={baseboardMat}>
          <boxGeometry args={[0.015, 0.1, 3.0]} />
        </mesh>

        {/* Inner wall switch beside Door 04 */}
        <group position={[-1.08, 1.24, -1.16]}>
          <mesh material={innerSwitchMat}>
            <boxGeometry args={[0.022, 0.12, 0.085]} />
          </mesh>
        </group>

        {/* Low Indonesian kosan floor mattress / bed (BEDROOM_04_BED_CORNER) */}
        <group position={[-2.95, 0, -2.55]} visible={bedroomDressing !== 'vacant'}>
          {/* Wooden low dipan frame */}
          <mesh position={[0, 0.05, 0]} castShadow receiveShadow material={frameMat}>
            <boxGeometry args={[1.22, 0.1, 1.24]} />
          </mesh>
          {/* Foam mattress */}
          <mesh position={[0, 0.17, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.18, 0.14, 1.2]} />
            <meshStandardMaterial color="#252A33" roughness={0.92} />
          </mesh>
          {/* Pillow */}
          <mesh position={[-0.36, 0.28, -0.15]} castShadow receiveShadow>
            <boxGeometry args={[0.34, 0.085, 0.56]} />
            <meshStandardMaterial color="#3A4049" roughness={0.94} />
          </mesh>
          {/* Dark rumpled blanket */}
          <mesh position={[0.16, 0.265, 0.1]} rotation={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.68, 0.06, 0.92]} />
            <meshStandardMaterial color="#1C2029" roughness={0.95} />
          </mesh>
        </group>

        {/* Small wooden desk + dimmed bedside lamp */}
        <group position={[-2.42, 0, -0.58]} visible={bedroomDressing === 'original'}>
          {/* Desk top */}
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow material={woodMat}>
            <boxGeometry args={[0.88, 0.04, 0.52]} />
          </mesh>
          {/* Legs */}
          {[
            [-0.4, -0.22],
            [0.4, -0.22],
            [-0.4, 0.22],
            [0.4, 0.22],
          ].map(([dx, dz], i) => (
            <mesh key={i} position={[dx, 0.35, dz]} castShadow receiveShadow material={frameMat}>
              <boxGeometry args={[0.04, 0.7, 0.04]} />
            </mesh>
          ))}
          {/* Bedside lamp */}
          <group position={[-0.22, 0.74, 0.04]}>
            <mesh position={[0, 0.02, 0]} material={ironBarMat}>
              <cylinderGeometry args={[0.06, 0.07, 0.04, 12]} />
            </mesh>
            <mesh position={[0, 0.14, 0]} material={ironBarMat}>
              <cylinderGeometry args={[0.012, 0.012, 0.24, 8]} />
            </mesh>
            <mesh position={[0, 0.27, 0]}>
              <cylinderGeometry args={[0.068, 0.105, 0.14, 14]} />
              <meshStandardMaterial
                color="#3B3328"
                emissive="#D98A32"
                emissiveIntensity={bedroomLampIntensity * 2.2}
                roughness={0.85}
              />
            </mesh>
            {/* Keep bedside pointLight mounted at intensity=0 when off -> zero shader stalls */}
            <pointLight
              position={[0, 0.22, 0]}
              intensity={bedroomLampIntensity > 0.02 ? bedroomLampIntensity * 2.8 : 0}
              distance={4.2}
              decay={1.8}
              color="#FFAA4D"
            />
          </group>
        </group>

        {/* v2 Reveal Prop: Wet bare-footprint trail leading along mattress edge up to pillow + damp stain on pillow */}
        {showPillowFootprintTrail && (
          <group name="BEDROOM_04_PILLOW_FOOTPRINT_TRAIL">
            <mesh position={[-2.74, 0.0026, -1.69]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.32, 0.42]} />
              <meshBasicMaterial map={pillowTrailTex} transparent opacity={0.94} depthWrite={false} />
            </mesh>
            {/* Subtle dark wet patch flush on pillow top (y=0.28 + 0.085/2 = 0.3225) */}
            <mesh position={[-3.27, 0.3245, -2.54]} rotation={[-Math.PI / 2, 0, 0.18]}>
              <planeGeometry args={[0.24, 0.24]} />
              <meshBasicMaterial map={wetPillowStainTex} transparent opacity={0.86} depthWrite={false} />
            </mesh>
          </group>
        )}

        {/* Swap Reveal Prop: Dusty green extra sandals resting flush beside mattress + damp footprints */}
        {showExtraSandalBesideBed && (
          <group name="BEDROOM_04_SWAP_REVEAL_SANDALS">
            <mesh position={[-1.78, 0.0022, -1.94]} rotation={[-Math.PI / 2, 0, -0.22]}>
              <planeGeometry args={[0.88, 0.42]} />
              <meshBasicMaterial map={wetFootprintsTex} transparent opacity={0.86} depthWrite={false} />
            </mesh>
            <SandalJepitProp
              position={[-2.08, 0, -2.04]}
              rotationY={0.28}
              variant="extra-green"
              texture={extraSandalTexture}
              spriteConfig={{
                canvasHeightPx: 1024,
                bottomBaselineYPx: 813,
                sizeMeters: 0.36,
                faceYawRad: getSandalYaw(-2.08, -2.04, 0.92),
                tiltXRad: sandalSpriteTiltXRad,
                flipX: false,
              }}
            />
          </group>
        )}

        {/* Bedroom Window + Sheer Curtain (far back wall x = -3.63) */}
        <group position={[-3.63, 1.56, -1.06]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.92, 1.12]} />
            {bedroomWindowMode === 'ep2-afternoon' ? (
              <meshBasicMaterial color="#9BA8B4" />
            ) : bedroomWindowMode === 'ep2-morning' ? (
              <meshBasicMaterial color="#E5D5B4" />
            ) : bedroomWindowMode === 'ep2-night' ? (
              <meshBasicMaterial map={textures.nightSkyWindowMap} color="#1A2430" />
            ) : (
              <meshBasicMaterial map={textures.nightSkyWindowMap} color="#2B3E52" />
            )}
          </mesh>
          {/* Cross mullions */}
          <mesh position={[0.015, 0, 0]} material={frameMat}>
            <boxGeometry args={[0.03, 1.14, 0.04]} />
          </mesh>
          <mesh position={[0.015, 0, 0]} material={frameMat}>
            <boxGeometry args={[0.03, 0.04, 0.94]} />
          </mesh>
          {/* Hanging dusty curtains left & right */}
          <mesh position={[0.04, -0.18, -0.44]} material={curtainMat}>
            <boxGeometry args={[0.05, 1.65, 0.22]} />
          </mesh>
          <mesh position={[0.04, -0.18, 0.44]} material={curtainMat}>
            <boxGeometry args={[0.05, 1.65, 0.22]} />
          </mesh>
        </group>

        {/* Cool low ambient blue fill inside Bedroom 04 so bed edge, inner door panel, latch & walls read clearly */}
        <pointLight
          position={[-2.35, 1.55, -1.15]}
          intensity={3.2 * bedroomInteriorFillScale}
          distance={6.0}
          decay={1.6}
          color="#5D7BA0"
        />
        <pointLight
          position={[-2.55, 0.85, -2.55]}
          intensity={1.35 * bedroomInteriorFillScale}
          distance={3.5}
          decay={1.8}
          color="#4A6482"
        />
      </group>
    </group>
  );
};
