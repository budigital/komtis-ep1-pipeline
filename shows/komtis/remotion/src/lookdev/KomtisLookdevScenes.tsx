import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import {
  Bloom,
  DepthOfField,
  EffectComposer,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import type {
  DepthOfFieldEffect,
  EffectComposer as PostEffectComposer,
} from 'postprocessing';
import { ToneMappingMode } from 'postprocessing';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { createKosanTexturePack, KosanTexturePack } from '../sets/kosanTextures';
import { KosanModularSet } from '../sets/KosanModularSet';
import {
  createTestEntityMistTexture,
  createTestTopengKelirTextures,
  GeneratedSpriteTextures,
} from '../sprites/createTestTopengKelirTexture';
import {
  ENTITY_MIST_SPEC,
  LoadedEp1SpritePack,
  RAKA_SPRITE_MANIFEST,
  RakaPoseId,
  useEp1SpritePack,
} from '../sprites/ep1SpriteManifest';
import {
  computeShockRecoilEnvelope,
  FlatSprite25D,
  FlatSpritePoseState,
  getRapidPoseAtFrame,
} from '../sprites/FlatSprite25D';
import { HorrorOverlays, TorchlightVignetteMode } from '../overlays/HorrorOverlays';
import { TikTokSafeZones } from '../TikTokSafeZones';

export type LookdevPanelId =
  | 'panel_1_corridor_wide'
  | 'panel_2_door04_macro'
  | 'panel_3_bedroom04_gap'
  | 'panel_4_end_window';

interface LookdevShotSpec {
  id: LookdevPanelId;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  fov: number;
  focusTarget: [number, number, number];
  worldFocusRange: number;
  bgColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientIntensity: number;
  ambientColor: string;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  kelirBacklightIntensity: number;
  overheadFlicker: number;
  endWindowMistIntensity: number;
  bedroomLampIntensity: number;
  door02FgOpenYaw: number;
  door04OpenYaw: number;
  showDoorGapLight: boolean;
  showDoorGapFootBlockers: boolean;
  showExtraSandalOutside: boolean;
  showRakaSandalOutside: boolean;
  showExtraSandalOnRack: boolean;
  showHeroSprite: boolean;
  heroLagFrames: number;
  heroShadowTilted: boolean;
  heroShadowHeadTiltRad?: number;
  heroPoseId?: RakaPoseId;
  heroPos?: [number, number, number];
  heroYawRad?: number;
  sandalTiltXRad?: number;
  entityMode: 'doorway' | 'window' | 'off';
  vignetteMode: TorchlightVignetteMode;
  vignetteCenterY: number;
  grainOpacity: number;
  grainSeedFrame: number;
}

const SHOT_SPECS: Record<LookdevPanelId, LookdevShotSpec> = {
  // Panel 1: Iconic Corridor 3/4 Wide matching komtis-topeng-kelir-scene.png
  panel_1_corridor_wide: {
    id: 'panel_1_corridor_wide',
    cameraPos: [0.24, 1.44, 1.38],
    cameraTarget: [-0.04, 0.96, -3.55],
    fov: 45,
    focusTarget: [0.06, 1.08, -3.38],
    worldFocusRange: 2.3,
    bgColor: '#191618',
    fogColor: '#292420',
    fogNear: 3.2,
    fogFar: 14.0,
    ambientIntensity: 0.28,
    ambientColor: '#7A7063',
    hemiSky: '#CFA878',
    hemiGround: '#2A2D34',
    hemiIntensity: 0.48,
    kelirBacklightIntensity: 1.26,
    overheadFlicker: 0.56,
    endWindowMistIntensity: 0.35,
    bedroomLampIntensity: 0.0,
    door02FgOpenYaw: 0.85,
    door04OpenYaw: 0.0,
    showDoorGapLight: true,
    showDoorGapFootBlockers: false,
    showExtraSandalOutside: true,
    showRakaSandalOutside: true,
    showExtraSandalOnRack: false,
    showHeroSprite: true,
    heroLagFrames: 6,
    heroShadowTilted: true,
    heroShadowHeadTiltRad: 0.14,
    heroPoseId: 'stand-glance',
    heroPos: [0.06, 0, -3.38],
    heroYawRad: -0.04,
    sandalTiltXRad: -0.34,
    entityMode: 'doorway',
    vignetteMode: 'peephole',
    vignetteCenterY: 50,
    grainOpacity: 0.14,
    grainSeedFrame: 11,
  },
  // Panel 2: Low macro outside Hero Door 04 (sandals + glossy tiles + door bottom gap + latch/keyhole + plate 04)
  panel_2_door04_macro: {
    id: 'panel_2_door04_macro',
    cameraPos: [0.68, 0.44, -0.1],
    cameraTarget: [-0.88, 0.68, -1.72],
    fov: 54,
    focusTarget: [-0.66, 0.24, -1.7],
    worldFocusRange: 1.75,
    bgColor: '#1A1716',
    fogColor: '#28231E',
    fogNear: 2.8,
    fogFar: 12.5,
    ambientIntensity: 0.32,
    ambientColor: '#82735E',
    hemiSky: '#DCBA82',
    hemiGround: '#2D2722',
    hemiIntensity: 0.52,
    kelirBacklightIntensity: 1.1,
    overheadFlicker: 0.85,
    endWindowMistIntensity: 0.3,
    bedroomLampIntensity: 0.0,
    door02FgOpenYaw: 0.0,
    door04OpenYaw: 0.0,
    showDoorGapLight: true,
    showDoorGapFootBlockers: false,
    showExtraSandalOutside: true,
    showRakaSandalOutside: true,
    showExtraSandalOnRack: false,
    showHeroSprite: false,
    heroLagFrames: 0,
    heroShadowTilted: false,
    sandalTiltXRad: -0.44,
    entityMode: 'off',
    vignetteMode: 'macro',
    vignetteCenterY: 50,
    grainOpacity: 0.12,
    grainSeedFrame: 23,
  },
  // Panel 3: Bedroom 04 interior looking toward Door 04 floor-gap + two bare-foot shadow blockers + crouched Raka
  panel_3_bedroom04_gap: {
    id: 'panel_3_bedroom04_gap',
    cameraPos: [-3.48, 0.9, -2.52],
    cameraTarget: [-1.08, 0.66, -1.78],
    fov: 62,
    focusTarget: [-1.34, 0.44, -1.94],
    worldFocusRange: 2.1,
    bgColor: '#10151E',
    fogColor: '#151B26',
    fogNear: 2.1,
    fogFar: 9.0,
    ambientIntensity: 0.3,
    ambientColor: '#4E6582',
    hemiSky: '#6380A6',
    hemiGround: '#1F1B17',
    hemiIntensity: 0.44,
    kelirBacklightIntensity: 1.15,
    overheadFlicker: 0.94,
    endWindowMistIntensity: 0.4,
    bedroomLampIntensity: 0.28,
    door02FgOpenYaw: 0.0,
    door04OpenYaw: 0.0,
    showDoorGapLight: true,
    showDoorGapFootBlockers: true,
    showExtraSandalOutside: false,
    showRakaSandalOutside: false,
    showExtraSandalOnRack: true,
    showHeroSprite: true,
    heroLagFrames: 0,
    heroShadowTilted: false,
    heroShadowHeadTiltRad: 0.0,
    heroPoseId: 'crouch-door-peek',
    heroPos: [-1.56, 0, -2.24],
    heroYawRad: -1.18,
    entityMode: 'off',
    vignetteMode: 'corridor',
    vignetteCenterY: 52,
    grainOpacity: 0.14,
    grainSeedFrame: 37,
  },
  // Panel 4: Barred end-window misty shot (Easter Egg framing check)
  panel_4_end_window: {
    id: 'panel_4_end_window',
    cameraPos: [0.1, 1.38, -4.25],
    cameraTarget: [0.0, 1.54, -8.55],
    fov: 46,
    focusTarget: [0.0, 1.56, -8.15],
    worldFocusRange: 2.1,
    bgColor: '#131C28',
    fogColor: '#213042',
    fogNear: 2.1,
    fogFar: 11.2,
    ambientIntensity: 0.28,
    ambientColor: '#526C8A',
    hemiSky: '#7898B8',
    hemiGround: '#1C222A',
    hemiIntensity: 0.5,
    kelirBacklightIntensity: 0.0,
    overheadFlicker: 0.14,
    endWindowMistIntensity: 1.56,
    bedroomLampIntensity: 0.0,
    door02FgOpenYaw: 0.0,
    door04OpenYaw: 0.0,
    showDoorGapLight: false,
    showDoorGapFootBlockers: false,
    showExtraSandalOutside: false,
    showRakaSandalOutside: false,
    showExtraSandalOnRack: true,
    showHeroSprite: false,
    heroLagFrames: 0,
    heroShadowTilted: false,
    entityMode: 'window',
    vignetteMode: 'window',
    vignetteCenterY: 46,
    grainOpacity: 0.14,
    grainSeedFrame: 53,
  },
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic drifting dust motes inside corridor/alcove light beams (zero Math.random()!). */
const DustMotesHorrorVFX: React.FC<{
  frame: number;
  fps: number;
  color?: string;
  zMin?: number;
  zMax?: number;
  count?: number;
}> = ({ frame, fps, color = '#F6CF88', zMin = -6.8, zMax = -0.6, count = 36 }) => {
  const motes = useMemo(() => {
    const rng = mulberry32(0x8831ac55);
    return Array.from({ length: count }, () => ({
      x: (rng() - 0.5) * 1.45,
      y: 0.25 + rng() * 2.15,
      z: zMin + rng() * (zMax - zMin),
      phase: rng() * Math.PI * 2,
      speed: 0.35 + rng() * 0.55,
      radius: 0.0028 + rng() * 0.0036,
    }));
  }, [count, zMin, zMax]);

  const t = frame / fps;
  return (
    <group name="dust_motes_horror_vfx">
      {motes.map((m, idx) => {
        const px = m.x + Math.sin(t * m.speed + m.phase) * 0.055;
        const py = m.y + Math.cos(t * m.speed * 0.7 + m.phase) * 0.04;
        const pz = m.z + Math.sin(t * m.speed * 0.4 + m.phase * 1.3) * 0.03;
        return (
          <mesh key={idx} position={[px, py, pz]}>
            <sphereGeometry args={[m.radius, 6, 6]} />
            <meshBasicMaterial color={color} transparent opacity={0.28} />
          </mesh>
        );
      })}
    </group>
  );
};

interface LookdevSceneDriverProps {
  spec: LookdevShotSpec;
  cameraPosOverride?: [number, number, number];
  heroPoseFn: (f: number) => FlatSpritePoseState;
  textures: KosanTexturePack;
  heroTex?: GeneratedSpriteTextures;
  heroTiltedShadowTex?: GeneratedSpriteTextures;
  entityTex?: THREE.CanvasTexture;
  realSpritePack?: LoadedEp1SpritePack | null;
  realHeroPoseId?: RakaPoseId;
  shadowMapSize?: number;
  dofResolutionScale?: number;
  frame: number;
  fps: number;
  handle: number;
}

const LookdevSceneDriver: React.FC<LookdevSceneDriverProps> = ({
  spec,
  cameraPosOverride,
  heroPoseFn,
  textures,
  heroTex,
  heroTiltedShadowTex,
  entityTex,
  realSpritePack = null,
  realHeroPoseId,
  shadowMapSize = 2048,
  dofResolutionScale = 0.75,
  frame,
  fps,
  handle,
}) => {
  const { gl, scene, camera } = useThree();
  const composerRef = useRef<PostEffectComposer | null>(null);
  const dofRef = useRef<DepthOfFieldEffect | null>(null);
  const compiledRef = useRef(false);
  const focusVec = useMemo(() => new THREE.Vector3(), []);

  const camPos = cameraPosOverride ?? spec.cameraPos;

  const applyAll = () => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    // EffectComposer applies ACES Filmic via <ToneMapping />, keep renderer NoToneMapping
    gl.toneMapping = THREE.NoToneMapping;

    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = spec.fov;
    persp.position.set(camPos[0], camPos[1], camPos[2]);
    persp.lookAt(spec.cameraTarget[0], spec.cameraTarget[1], spec.cameraTarget[2]);
    persp.updateProjectionMatrix();

    focusVec.set(spec.focusTarget[0], spec.focusTarget[1], spec.focusTarget[2]);
    const focusDist = persp.position.distanceTo(focusVec);
    if (dofRef.current) {
      dofRef.current.cocMaterial.worldFocusDistance = focusDist;
      dofRef.current.cocMaterial.worldFocusRange = spec.worldFocusRange;
    }
  };

  useLayoutEffect(applyAll);

  useEffect(() => {
    // Re-run deterministic composer.render(0) on EVERY frame so Bloom, DoF, ACES & Vignette never drop after f0!
    // Compile shaders ONLY once on mount to avoid redundant frame overhead.
    applyAll();
    if (!compiledRef.current) {
      gl.compile(scene, camera);
      compiledRef.current = true;
    }
    let cancelled = false;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      if (cancelled) return;
      applyAll();
      if (composerRef.current) {
        composerRef.current.render(0);
      } else {
        gl.render(scene, camera);
      }
      gl.getContext().finish();
      raf2 = requestAnimationFrame(() => {
        if (!cancelled) {
          continueRender(handle);
        }
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame, handle]);

  const entityDoorwayPoseFn = useMemo(
    () => (): FlatSpritePoseState => ({ position: [0.34, 0, -6.36], yawRad: -0.1 }),
    []
  );
  const entityWindowPoseFn = useMemo(
    () => (): FlatSpritePoseState => ({ position: [0.06, 0, -7.85], yawRad: 0.0 }),
    []
  );

  return (
    <>
      <color attach="background" args={[spec.bgColor]} />
      <fog attach="fog" args={[spec.fogColor, spec.fogNear, spec.fogFar]} />

      <ambientLight color={spec.ambientColor} intensity={spec.ambientIntensity} />
      <hemisphereLight args={[spec.hemiSky, spec.hemiGround, spec.hemiIntensity]} />

      {/* Subtle directional key casting grounded soft shadows on tiles & props */}
      <directionalLight
        position={[0.45, 2.55, -5.8]}
        intensity={spec.id === 'panel_4_end_window' ? 0.55 : 1.28}
        color={spec.id === 'panel_4_end_window' ? '#7AA2CA' : '#FFB966'}
        castShadow
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-left={-2.8}
        shadow-camera-right={2.8}
        shadow-camera-top={3.2}
        shadow-camera-bottom={-1.8}
        shadow-camera-near={0.5}
        shadow-camera-far={12.0}
        shadow-bias={-0.0004}
        shadow-normalBias={0.022}
        shadow-radius={3.0}
      />

      {/* Cool contrasting rim light in corridor/bedroom */}
      <directionalLight
        position={[-1.4, 2.1, 2.4]}
        intensity={spec.id === 'panel_3_bedroom04_gap' ? 0.25 : 0.48}
        color="#6E8DB0"
      />

      <KosanModularSet
        textures={textures}
        door02FgOpenYaw={spec.door02FgOpenYaw}
        door04OpenYaw={spec.door04OpenYaw}
        kelirBacklightIntensity={spec.kelirBacklightIntensity}
        overheadFlicker={spec.overheadFlicker}
        endWindowMistIntensity={spec.endWindowMistIntensity}
        bedroomLampIntensity={spec.bedroomLampIntensity}
        showDoorGapLight={spec.showDoorGapLight}
        showDoorGapFootBlockers={spec.showDoorGapFootBlockers}
        showExtraSandalOutside={spec.showExtraSandalOutside}
        showRakaSandalOutside={spec.showRakaSandalOutside}
        showExtraSandalOnRack={spec.showExtraSandalOnRack}
        extraSandalTexture={realSpritePack?.sandalExtra ?? null}
        rakaSandalTexture={realSpritePack?.sandalRaka ?? null}
        sandalBillboardTargetXZ={realSpritePack ? [camPos[0], camPos[2]] : null}
        sandalSpriteTiltXRad={spec.sandalTiltXRad ?? -0.38}
        doorPlateOverrides={realSpritePack?.doorPlates}
      />

      {/* Hero Flat 2D Topeng Kelir Sprite + Signature Lagging/Foot-Pivoted Tilted Floor Shadow */}
      {spec.showHeroSprite && (() => {
        const poseId = realHeroPoseId ?? spec.heroPoseId ?? 'stand-glance';
        if (realSpritePack) {
          const meta = RAKA_SPRITE_MANIFEST[poseId];
          const tex = realSpritePack.raka[poseId];
          return (
            <FlatSprite25D
              texture={tex}
              shadowTexture={tex}
              heightMeters={meta.heightMeters}
              canvasWidthPx={meta.canvasWidthPx}
              canvasHeightPx={meta.canvasHeightPx}
              footBaselineYPx={meta.footBaselineYPx}
              frame={frame}
              getPoseAtFrame={heroPoseFn}
              lagOffsetFrames={spec.heroLagFrames}
              shadowHeadTiltRad={spec.heroShadowTilted ? (spec.heroShadowHeadTiltRad ?? 0.14) : 0}
              shadowDirectionXZ={[-0.08, 1.0]}
              shadowLengthScale={1.34}
              shadowOpacity={0.82}
              castDirectionalShadow={spec.id !== 'panel_3_bedroom04_gap'}
              disableShadows={spec.id === 'panel_3_bedroom04_gap'}
            />
          );
        }
        if (!heroTex) return null;
        return (
          <FlatSprite25D
            texture={heroTex.sprite}
            shadowTexture={
              spec.heroShadowTilted && heroTiltedShadowTex ? heroTiltedShadowTex.shadow : heroTex.shadow
            }
            heightMeters={1.58}
            canvasWidthPx={heroTex.canvasWidthPx}
            canvasHeightPx={heroTex.canvasHeightPx}
            footBaselineYPx={heroTex.footBaselineYPx}
            frame={frame}
            getPoseAtFrame={heroPoseFn}
            lagOffsetFrames={spec.heroLagFrames}
            shadowDirectionXZ={[-0.08, 1.0]}
            shadowLengthScale={1.34}
            shadowOpacity={0.82}
            castDirectionalShadow
          />
        );
      })()}

      {/* Faceless Mist Entity (TWO faint amber pinpricks ONLY — soft smoke preserves feathered wisps!) */}
      {spec.entityMode === 'doorway' && (realSpritePack?.entityMist ?? entityTex) && (
        <FlatSprite25D
          texture={realSpritePack ? realSpritePack.entityMist : entityTex!}
          heightMeters={realSpritePack ? ENTITY_MIST_SPEC.heightMeters : 1.74}
          canvasWidthPx={realSpritePack ? ENTITY_MIST_SPEC.canvasWidthPx : 512}
          canvasHeightPx={realSpritePack ? ENTITY_MIST_SPEC.canvasHeightPx : 1024}
          footBaselineYPx={realSpritePack ? ENTITY_MIST_SPEC.footBaselineYPx : 960}
          frame={frame}
          getPoseAtFrame={entityDoorwayPoseFn}
          disableShadows
          alphaTest={realSpritePack ? 0.0 : 0.08}
          depthWrite={!realSpritePack}
          opacity={realSpritePack ? 0.88 : 0.9}
        />
      )}
      {spec.entityMode === 'window' && (realSpritePack?.entityMist ?? entityTex) && (
        <FlatSprite25D
          texture={realSpritePack ? realSpritePack.entityMist : entityTex!}
          heightMeters={realSpritePack ? 2.04 : 1.86}
          canvasWidthPx={realSpritePack ? ENTITY_MIST_SPEC.canvasWidthPx : 512}
          canvasHeightPx={realSpritePack ? ENTITY_MIST_SPEC.canvasHeightPx : 1024}
          footBaselineYPx={realSpritePack ? ENTITY_MIST_SPEC.footBaselineYPx : 960}
          frame={frame}
          getPoseAtFrame={entityWindowPoseFn}
          disableShadows
          alphaTest={realSpritePack ? 0.0 : 0.08}
          depthWrite={!realSpritePack}
          opacity={realSpritePack ? 0.84 : 0.78}
        />
      )}

      {/* Deterministic Atmospheric Dust Motes */}
      <DustMotesHorrorVFX
        frame={frame}
        fps={fps}
        color={spec.id === 'panel_4_end_window' ? '#A4C1DC' : '#F8CF8A'}
        zMin={spec.id === 'panel_4_end_window' ? -8.4 : -6.6}
        zMax={spec.id === 'panel_4_end_window' ? -4.8 : -0.6}
        count={spec.id === 'panel_3_bedroom04_gap' ? 18 : 34}
      />

      {/* Validated Deterministic Step B Post-Processing Stack */}
      <EffectComposer ref={composerRef} enabled={false} multisampling={0}>
        <DepthOfField
          ref={dofRef}
          worldFocusDistance={3.2}
          worldFocusRange={spec.worldFocusRange}
          bokehScale={2.6}
          resolutionScale={dofResolutionScale}
        />
        <Bloom
          mipmapBlur
          luminanceThreshold={0.86}
          luminanceSmoothing={0.22}
          intensity={0.3}
        />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette eskil={false} offset={0.34} darkness={0.32} />
      </EffectComposer>
    </>
  );
};

/**
 * 4-frame Look-Dev Stills Composition (f0..f3 = 4 hero angles of komtis-kosan-modular-v1).
 */
export const KomtisLookdevStills: React.FC<{ showSafeZones?: boolean }> = ({
  showSafeZones = false,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const panelOrder: LookdevPanelId[] = [
    'panel_1_corridor_wide',
    'panel_2_door04_macro',
    'panel_3_bedroom04_gap',
    'panel_4_end_window',
  ];
  const spec = SHOT_SPECS[panelOrder[Math.min(3, Math.max(0, frame))]];

  const textures = useMemo(() => createKosanTexturePack(), []);
  const heroTex = useMemo(() => createTestTopengKelirTextures({ headTiltRad: 0 }), []);
  const heroTiltedShadowTex = useMemo(
    () => createTestTopengKelirTextures({ headTiltRad: 0.28 }),
    []
  );
  const entityTex = useMemo(() => createTestEntityMistTexture(), []);

  const handle = useMemo(() => delayRender(`KomtisLookdevStills frame ${frame}`), [frame]);

  const heroPoseFn = useMemo(
    () => (): FlatSpritePoseState => ({ position: [0.06, 0, -3.38], yawRad: -0.04 }),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: spec.bgColor }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="soft"
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.NoToneMapping,
        }}
        camera={{ position: spec.cameraPos, fov: spec.fov, near: 0.08, far: 40 }}
      >
        <LookdevSceneDriver
          spec={spec}
          heroPoseFn={heroPoseFn}
          textures={textures}
          heroTex={heroTex}
          heroTiltedShadowTex={heroTiltedShadowTex}
          entityTex={entityTex}
          frame={frame}
          fps={fps}
          handle={handle}
        />
      </ThreeCanvas>

      <HorrorOverlays
        vignetteMode={spec.vignetteMode}
        centerXPercent={50}
        centerYPercent={spec.vignetteCenterY}
        grainOpacity={spec.grainOpacity}
        scratchOpacity={0.11}
        grainFrameOverride={spec.grainSeedFrame}
      />

      <TikTokSafeZones visible={showSafeZones} />
    </AbsoluteFill>
  );
};

/**
 * 24-frame (1.0s @ 24 fps) Animated Benchmark Clip:
 * Tests slow dolly-in, walking sprite with 6-frame lagging tilted shadow, dust motes,
 * deterministic fluorescent bulb flicker, and zero-shimmer analog film grain.
 */
export const KomtisLookdevBenchmark24f: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const textures = useMemo(() => createKosanTexturePack(), []);
  const heroTex = useMemo(() => createTestTopengKelirTextures({ headTiltRad: 0 }), []);
  const heroTiltedShadowTex = useMemo(
    () => createTestTopengKelirTextures({ headTiltRad: 0.24 }),
    []
  );
  const entityTex = useMemo(() => createTestEntityMistTexture(), []);

  const handle = useMemo(() => delayRender(`KomtisLookdevBenchmark24f frame ${frame}`), [frame]);

  const baseSpec = SHOT_SPECS.panel_1_corridor_wide;
  // Subtle steady 4% deterministic hum across 24f so flicker test cleanly validates zero post-processing shimmer
  const flicker = 0.56 + Math.sin(frame * 0.27) * 0.02;
  const spec: LookdevShotSpec = {
    ...baseSpec,
    overheadFlicker: flicker,
    grainSeedFrame: frame,
  };

  const t = Math.max(0, Math.min(1, frame / 23));
  const cameraPosOverride: [number, number, number] = [
    0.24 - t * 0.06,
    1.44 - t * 0.03,
    1.42 - t * 0.36,
  ];

  // Smooth slow forward drift on corridor tile so lagOffsetFrames=6 visually separates shadow!
  const heroPoseFn = useMemo(
    () =>
      (f: number): FlatSpritePoseState => {
        const u = Math.max(0, Math.min(1, f / 23));
        return {
          position: [0.06 - u * 0.08, 0, -3.52 + u * 0.34],
          yawRad: -0.04 + u * 0.03,
        };
      },
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: spec.bgColor }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="soft"
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.NoToneMapping,
        }}
        camera={{ position: cameraPosOverride, fov: spec.fov, near: 0.08, far: 40 }}
      >
        <LookdevSceneDriver
          spec={spec}
          cameraPosOverride={cameraPosOverride}
          heroPoseFn={heroPoseFn}
          textures={textures}
          heroTex={heroTex}
          heroTiltedShadowTex={heroTiltedShadowTex}
          entityTex={entityTex}
          frame={frame}
          fps={fps}
          handle={handle}
        />
      </ThreeCanvas>

      <HorrorOverlays
        vignetteMode="peephole"
        centerXPercent={50}
        centerYPercent={50}
        grainOpacity={0.14}
        scratchOpacity={0.11}
        grainFrameOverride={frame}
      />
    </AbsoluteFill>
  );
};

/**
 * Real-Sprite Wave 2A 4-Panel Verification Sheet Composition:
 *   f0: Corridor 3/4 wide w/ real raka-stand-glance.png + softened floor hotspot + 6f lagging tilted shadow + entity-mist-pinpricks.png
 *   f1: Door 04 low macro w/ real door-04.png plate + grounded real sandal PNGs
 *   f2: Bedroom 04 floor-gap wide w/ bare-foot shadow blockers + real raka-crouch-door-peek.png
 *   f3: Barred end-window Easter Egg w/ kelirBacklight=0.0 icy blue mist + real entity-mist-pinpricks.png
 */
export const KomtisEp1RealSpritesCheck: React.FC<{
  showSafeZones?: boolean;
  previewFast?: boolean;
}> = ({ showSafeZones = false, previewFast = false }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const panelOrder: LookdevPanelId[] = [
    'panel_1_corridor_wide',
    'panel_2_door04_macro',
    'panel_3_bedroom04_gap',
    'panel_4_end_window',
  ];
  const spec = SHOT_SPECS[panelOrder[Math.min(3, Math.max(0, frame))]];

  const textures = useMemo(() => createKosanTexturePack(), []);
  const spritePack = useEp1SpritePack();
  const handle = useMemo(() => delayRender(`KomtisEp1RealSpritesCheck frame ${frame}`), [frame]);

  const heroPoseFn = useMemo(
    () => (): FlatSpritePoseState => ({
      position: spec.heroPos ?? [0.06, 0, -3.38],
      yawRad: spec.heroYawRad ?? -0.04,
    }),
    [spec.heroPos, spec.heroYawRad]
  );

  return (
    <AbsoluteFill style={{ backgroundColor: spec.bgColor }}>
      {spritePack && (
        <ThreeCanvas
          width={width}
          height={height}
          shadows="soft"
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.NoToneMapping,
          }}
          camera={{ position: spec.cameraPos, fov: spec.fov, near: 0.08, far: 40 }}
        >
          <LookdevSceneDriver
            spec={spec}
            heroPoseFn={heroPoseFn}
            textures={textures}
            realSpritePack={spritePack}
            realHeroPoseId={spec.heroPoseId}
            shadowMapSize={previewFast ? 1024 : 2048}
            dofResolutionScale={previewFast ? 0.5 : 0.75}
            frame={frame}
            fps={fps}
            handle={handle}
          />
        </ThreeCanvas>
      )}

      <HorrorOverlays
        vignetteMode={spec.vignetteMode}
        centerXPercent={50}
        centerYPercent={spec.vignetteCenterY}
        grainOpacity={spec.grainOpacity}
        scratchOpacity={0.11}
        grainFrameOverride={spec.grainSeedFrame}
      />

      <TikTokSafeZones visible={showSafeZones} />
    </AbsoluteFill>
  );
};

export interface Ep1BenchProps {
  previewFast?: boolean;
  shadowMapSize?: number;
  dofResolutionScale?: number;
  /** Optional shock-cut demonstration mode (switches poses via getRapidPoseAtFrame + recoil + shiver) */
  enableShockDemo?: boolean;
}

/**
 * 24-frame (1.0s @ 24 fps) Real-Sprite GPU Speed Benchmark & Flicker Check Composition.
 */
export const KomtisEp1RealSpritesBench24f: React.FC<Ep1BenchProps> = ({
  previewFast = false,
  shadowMapSize,
  dofResolutionScale,
  enableShockDemo = false,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const textures = useMemo(() => createKosanTexturePack(), []);
  const spritePack = useEp1SpritePack();
  const handle = useMemo(() => delayRender(`KomtisEp1RealSpritesBench24f frame ${frame}`), [frame]);

  const resolvedShadow = shadowMapSize ?? (previewFast ? 1024 : 2048);
  const resolvedDof = dofResolutionScale ?? (previewFast ? 0.5 : 0.75);

  const baseSpec = SHOT_SPECS.panel_1_corridor_wide;
  const flicker = 0.56 + Math.sin(frame * 0.27) * 0.02;
  const spec: LookdevShotSpec = {
    ...baseSpec,
    overheadFlicker: flicker,
    grainSeedFrame: frame,
  };

  const t = Math.max(0, Math.min(1, frame / 23));
  const cameraPosOverride: [number, number, number] = [
    0.24 - t * 0.06,
    1.44 - t * 0.03,
    1.42 - t * 0.36,
  ];

  const activePose: RakaPoseId = enableShockDemo
    ? getRapidPoseAtFrame<RakaPoseId>(
        frame,
        [
          { startFrame: 0, pose: 'stand-glance' },
          { startFrame: 9, pose: 'recoil-shock' },
          { startFrame: 18, pose: 'half-shadow-climax' },
        ],
        'stand-glance'
      )
    : 'stand-glance';

  const heroPoseFn = useMemo(
    () =>
      (f: number): FlatSpritePoseState => {
        const u = Math.max(0, Math.min(1, f / 23));
        const recoilEnv = enableShockDemo
          ? computeShockRecoilEnvelope(f, 9, { attackFrames: 2, holdFrames: 5, decayFrames: 8 })
          : 0;
        const shiverAmp = enableShockDemo && f >= 9 ? 0.008 : 0;
        return {
          position: [0.06 - u * 0.08, 0, -3.52 + u * 0.34],
          yawRad: -0.04 + u * 0.03,
          recoilLeanRad: -0.11 * recoilEnv,
          recoilStepZ: 0.14 * recoilEnv,
          fearShiverAmp: shiverAmp,
        };
      },
    [enableShockDemo]
  );

  return (
    <AbsoluteFill style={{ backgroundColor: spec.bgColor }}>
      {spritePack && (
        <ThreeCanvas
          width={width}
          height={height}
          shadows="soft"
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.NoToneMapping,
          }}
          camera={{ position: cameraPosOverride, fov: spec.fov, near: 0.08, far: 40 }}
        >
          <LookdevSceneDriver
            spec={spec}
            cameraPosOverride={cameraPosOverride}
            heroPoseFn={heroPoseFn}
            textures={textures}
            realSpritePack={spritePack}
            realHeroPoseId={activePose}
            shadowMapSize={resolvedShadow}
            dofResolutionScale={resolvedDof}
            frame={frame}
            fps={fps}
            handle={handle}
          />
        </ThreeCanvas>
      )}

      <HorrorOverlays
        vignetteMode="peephole"
        centerXPercent={50}
        centerYPercent={50}
        grainOpacity={0.14}
        scratchOpacity={0.11}
        grainFrameOverride={frame}
      />
    </AbsoluteFill>
  );
};
