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
  Audio,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import ep1TimingRaw from '../data/ep1-audio-timing.json';
import { AudioTimingManifest } from '../audioTiming';
import { createKosanTexturePack, KosanTexturePack } from '../sets/kosanTextures';
import { KosanModularSet } from '../sets/KosanModularSet';
import {
  ENTITY_LOOM_SPEC,
  ENTITY_MIST_SPEC,
  LoadedEp1SpritePack,
  RAKA_SPRITE_MANIFEST,
  useEp1SpritePack,
} from '../sprites/ep1SpriteManifest';
import { RAKA_EYE_RIG } from '../sprites/rakaEyeRig';
import { FlatSprite25D, FlatSpritePoseState } from '../sprites/FlatSprite25D';
import { HorrorOverlays } from '../overlays/HorrorOverlays';
import { CaptionOverlay } from '../CaptionOverlay';
import { KomtisEndCard } from '../KomtisEndCard';
import { TikTokSafeZones } from '../TikTokSafeZones';
import {
  EP1_END_CARD_DURATION,
  EP1_END_CARD_START,
  Ep1FrameState,
  resolveEp1StateAtFrame,
} from './ep1Timeline';

const EP1_TIMING = ep1TimingRaw as unknown as AudioTimingManifest;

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

/**
 * Deterministic drifting dust motes kept slightly off dead-center in the foreground corridor
 * (Wave 2A polish: ensures zero bright speck lands directly over Raka's dark trousers).
 */
export const OffCenterDustMotes: React.FC<{
  frame: number;
  fps: number;
  color: string;
  zMin: number;
  zMax: number;
  count: number;
  opacity: number;
}> = ({ frame, fps, color, zMin, zMax, count, opacity }) => {
  const motes = useMemo(() => {
    const rng = mulberry32(0x63d941ab);
    return Array.from({ length: count }, (_, idx) => {
      const side = idx % 2 === 0 ? 1 : -1;
      // Push corridor foreground motes outside |x| < 0.28 so center silhouette stays clean
      const rawOffset = 0.28 + rng() * 0.48;
      return {
        x: side * rawOffset,
        y: 0.26 + rng() * 2.1,
        z: zMin + rng() * (zMax - zMin),
        phase: rng() * Math.PI * 2,
        speed: 0.32 + rng() * 0.5,
        // Delicate ambient air motes (~50% smaller than Wave 2B)
        radius: 0.001 + rng() * 0.0013,
      };
    });
  }, [count, zMin, zMax]);

  const t = frame / fps;
  return (
    <group name="dust_motes_offcenter_vfx">
      {motes.map((m, idx) => {
        const px = m.x + Math.sin(t * m.speed + m.phase) * 0.04;
        const py = m.y + Math.cos(t * m.speed * 0.7 + m.phase) * 0.036;
        const pz = m.z + Math.sin(t * m.speed * 0.4 + m.phase * 1.3) * 0.025;
        return (
          <mesh key={idx} position={[px, py, pz]}>
            <sphereGeometry args={[m.radius, 6, 6]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={opacity}
              depthWrite={false}
              toneMapped
            />
          </mesh>
        );
      })}
    </group>
  );
};

interface Ep1SceneDriverProps {
  state: Ep1FrameState;
  textures: KosanTexturePack;
  spritePack: LoadedEp1SpritePack;
  frame: number;
  fps: number;
  shadowMapSize: number;
  dofResolutionScale: number;
  handle: number;
}

export const Ep1SceneDriver: React.FC<Ep1SceneDriverProps> = ({
  state,
  textures,
  spritePack,
  frame,
  fps,
  shadowMapSize,
  dofResolutionScale,
  handle,
}) => {
  const { gl, scene, camera } = useThree();
  const composerRef = useRef<PostEffectComposer | null>(null);
  const dofRef = useRef<DepthOfFieldEffect | null>(null);
  const compiledRef = useRef(false);
  const focusVec = useMemo(() => new THREE.Vector3(), []);

  const applyAll = () => {
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.NoToneMapping;

    const shakeAmp = state.cameraShakeAmp ?? 0;
    const shX = shakeAmp > 0 ? Math.sin(frame * 17.3 + 0.4) * shakeAmp : 0;
    const shY = shakeAmp > 0 ? Math.cos(frame * 23.7 + 1.1) * shakeAmp * 0.7 : 0;

    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = state.fov;
    persp.position.set(
      state.cameraPos[0] + shX,
      state.cameraPos[1] + shY,
      state.cameraPos[2]
    );
    persp.lookAt(
      state.cameraTarget[0] + shX * 0.4,
      state.cameraTarget[1] + shY * 0.4,
      state.cameraTarget[2]
    );
    persp.updateProjectionMatrix();

    focusVec.set(state.focusTarget[0], state.focusTarget[1], state.focusTarget[2]);
    const focusDist = persp.position.distanceTo(focusVec);
    if (dofRef.current) {
      dofRef.current.cocMaterial.worldFocusDistance = focusDist;
      dofRef.current.cocMaterial.worldFocusRange = state.worldFocusRange;
      dofRef.current.bokehScale = state.bokehScale;
    }
  };

  useLayoutEffect(applyAll);

  useEffect(() => {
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

  const entityPoseFn = useMemo(
    () => (): FlatSpritePoseState => ({
      position: state.entityPos,
      yawRad: state.entityYawRad ?? 0.0,
    }),
    [state.entityPos, state.entityYawRad]
  );

  const isLoomEntity = state.entityVariant === 'loom';
  const activeEntitySpec = isLoomEntity ? ENTITY_LOOM_SPEC : ENTITY_MIST_SPEC;
  const activeEntityTex = isLoomEntity ? spritePack.entityLoomHorror : spritePack.entityMist;
  const activeEntityHeight =
    state.entityHeightMeters ??
    (state.entityMode === 'window' && !isLoomEntity ? 2.06 : activeEntitySpec.heightMeters);

  const rakaMeta = RAKA_SPRITE_MANIFEST[state.rakaPoseId];
  const rakaTex = spritePack.raka[state.rakaPoseId];

  return (
    <>
      <color attach="background" args={[state.bgColor]} />
      <fog attach="fog" args={[state.fogColor, state.fogNear, state.fogFar]} />

      <ambientLight color={state.ambientColor} intensity={state.ambientIntensity} />
      <hemisphereLight args={[state.hemiSky, state.hemiGround, state.hemiIntensity]} />

      <directionalLight
        position={state.keyDirPos}
        intensity={state.keyDirIntensity}
        color={state.keyDirColor}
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

      <directionalLight
        position={[-1.4, 2.1, 2.4]}
        intensity={state.rimDirIntensity}
        color={state.rimDirColor}
      />

      <KosanModularSet
        textures={textures}
        door02FgOpenYaw={state.door02FgOpenYaw}
        door04OpenYaw={state.door04OpenYaw}
        grendelBoltLocked={state.grendelBoltLocked}
        door04HandleTiltRad={state.door04HandleTiltRad ?? 0}
        showPillowFootprintTrail={state.showPillowFootprintTrail ?? false}
        kelirBacklightIntensity={state.kelirBacklightIntensity}
        overheadFlicker={state.overheadFlicker}
        endWindowMistIntensity={state.endWindowMistIntensity}
        bedroomLampIntensity={state.bedroomLampIntensity}
        bedroomInteriorFillScale={state.bedroomInteriorFillScale}
        showDoorGapLight={state.showDoorGapLight}
        showDoorGapFootBlockerMeshes={state.showDoorGapFootBlockerMeshes}
        footBlockersProgress={state.footBlockersProgress}
        doorGapLightIntensity={state.doorGapLightIntensity}
        showExtraSandalOutside={state.showExtraSandalOutside}
        showRakaSandalOutside={state.showRakaSandalOutside}
        extraSandalOutsideFlipX={state.extraSandalOutsideFlipX}
        rakaSandalOutsideFlipX={state.rakaSandalOutsideFlipX}
        showExtraSandalOnRack={state.showExtraSandalOnRack}
        extraSandalOnRackPlacement={state.extraSandalOnRackPlacement ?? 'shelf'}
        extraSandalUnderRackPos={state.extraSandalUnderRackPos}
        extraSandalUnderRackRotY={state.extraSandalUnderRackRotY}
        darkHallwayMode={state.darkHallwayMode ?? false}
        rackVisibilityFillIntensity={state.rackVisibilityFillIntensity ?? 0.0}
        slidingExtraSandalPos={state.slidingExtraSandalPos ?? null}
        slidingExtraSandalRotY={state.slidingExtraSandalRotY ?? 0}
        showSpareRackSlippers={state.showSpareRackSlippers}
        showExtraSandalBesideBed={state.showExtraSandalBesideBed}
        door04MacroFillIntensity={state.door04MacroFillIntensity}
        extraSandalTexture={spritePack.sandalExtra}
        rakaSandalTexture={spritePack.sandalRaka}
        sandalBillboardTargetXZ={[state.cameraPos[0], state.cameraPos[2]]}
        sandalSpriteTiltXRad={state.sandalTiltXRad}
        doorPlateOverrides={spritePack.doorPlates}
      />

      {state.showRaka && (
        <FlatSprite25D
          texture={rakaTex}
          shadowTexture={rakaTex}
          heightMeters={rakaMeta.heightMeters}
          canvasWidthPx={rakaMeta.canvasWidthPx}
          canvasHeightPx={rakaMeta.canvasHeightPx}
          footBaselineYPx={rakaMeta.footBaselineYPx}
          frame={frame}
          getPoseAtFrame={state.getRakaPoseAtFrame}
          flipX={state.rakaFlipX}
          opacity={state.rakaOpacity}
          lagOffsetFrames={state.rakaLagFrames}
          shadowHeadTiltRad={state.rakaShadowHeadTiltRad}
          shadowDirectionXZ={state.rakaShadowDirectionXZ}
          shadowLengthScale={state.rakaShadowLengthScale}
          shadowOpacity={state.rakaShadowOpacity}
          disableShadows={state.rakaDisableShadows}
          castDirectionalShadow={state.rakaCastDirectionalShadow}
          enableDynamicEyes={state.enableDynamicEyes ?? false}
          eyeRig={state.enableDynamicEyes ? RAKA_EYE_RIG[state.rakaPoseId] : null}
          eyeLookOffset={state.eyeLookOffset ?? [0, 0]}
          eyePupilScale={state.eyePupilScale ?? 1.0}
          eyeJitterAmp={state.eyeJitterAmp ?? 0.0}
        />
      )}

      {state.entityMode !== 'off' && (
        <FlatSprite25D
          texture={activeEntityTex}
          heightMeters={activeEntityHeight}
          canvasWidthPx={activeEntitySpec.canvasWidthPx}
          canvasHeightPx={activeEntitySpec.canvasHeightPx}
          footBaselineYPx={activeEntitySpec.footBaselineYPx}
          frame={frame}
          getPoseAtFrame={entityPoseFn}
          flipX={state.entityFlipX ?? false}
          disableShadows
          alphaTest={0.0}
          depthWrite={false}
          opacity={state.entityOpacity}
        />
      )}

      <OffCenterDustMotes
        frame={frame}
        fps={fps}
        color={state.dustColor}
        zMin={state.dustZMin}
        zMax={state.dustZMax}
        count={state.dustCount}
        opacity={state.dustOpacity}
      />

      <EffectComposer ref={composerRef} enabled={false} multisampling={0}>
        <DepthOfField
          ref={dofRef}
          worldFocusDistance={3.2}
          worldFocusRange={state.worldFocusRange}
          bokehScale={state.bokehScale}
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

export interface KomtisEp1Props {
  previewFast?: boolean;
  showSafeZones?: boolean;
  includeAudio?: boolean;
}

const KomtisEp1FrameView: React.FC<{
  frame: number;
  previewFast: boolean;
  showSafeZones: boolean;
}> = ({ frame, previewFast, showSafeZones }) => {
  const { width, height, fps } = useVideoConfig();
  const isEndCardOnly = frame >= EP1_END_CARD_START;
  const state = useMemo(() => resolveEp1StateAtFrame(frame), [frame]);
  const textures = useMemo(() => createKosanTexturePack(), []);
  const spritePack = useEp1SpritePack();

  // Hold render only while the 3D scene is active (EndCard f3388..f3459 renders pure 2D instantly!)
  const handle = useMemo(
    () => (isEndCardOnly ? null : delayRender(`KomtisEp1 frame ${frame}`)),
    [frame, isEndCardOnly]
  );

  const shadowMapSize = previewFast ? 1024 : 2048;
  const dofResolutionScale = previewFast ? 0.5 : 0.75;

  return (
    <AbsoluteFill style={{ backgroundColor: isEndCardOnly ? '#08070A' : state.bgColor }}>
      {!isEndCardOnly && spritePack && handle !== null && (
        <ThreeCanvas
          width={width}
          height={height}
          shadows="soft"
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.NoToneMapping,
          }}
          camera={{ position: state.cameraPos, fov: state.fov, near: 0.08, far: 40 }}
        >
          <Ep1SceneDriver
            state={state}
            textures={textures}
            spritePack={spritePack}
            frame={frame}
            fps={fps}
            shadowMapSize={shadowMapSize}
            dofResolutionScale={dofResolutionScale}
            handle={handle}
          />
        </ThreeCanvas>
      )}

      {/* Smooth dark veil transition into pure 2D EndCard (f3366..f3387) */}
      {!isEndCardOnly && state.fadeToBlackOpacity > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#08070A',
            opacity: state.fadeToBlackOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      <HorrorOverlays
        vignetteMode={isEndCardOnly ? 'corridor' : state.vignetteMode}
        centerXPercent={state.vignetteCenterX}
        centerYPercent={isEndCardOnly ? 50 : state.vignetteCenterY}
        grainOpacity={isEndCardOnly ? 0.1 : state.grainOpacity}
        scratchOpacity={isEndCardOnly ? 0.06 : state.scratchOpacity}
        grainFrameOverride={frame}
      />

      {/* Centered 540px captions (auto-hidden during f2793..f2828 silence drop & f3388..f3459 EndCard) */}
      {!isEndCardOnly && (
        <CaptionOverlay timing={EP1_TIMING} accentHex="#D9933B" frameOverride={frame} />
      )}

      {/* Swappable 72f KOMTIS — KOMU MISTIS EndCard */}
      <KomtisEndCard
        startFrame={EP1_END_CARD_START}
        durationFrames={EP1_END_CARD_DURATION}
        theme="kosan"
        brandStamp="KOMTIS — KOMU MISTIS"
        badgeText="KOMTIS · ONE-SHOT"
        titleText="SELESAI"
        subtitleText="Jangan pindahkan sandal di depan pintumu."
        frameOverride={frame}
      />

      <TikTokSafeZones visible={showSafeZones} />
    </AbsoluteFill>
  );
};

/**
 * Full komtis Episode 1 ("Sandal di Depan Kamar 04") — 3,460 frames / 144.167s @ 24 fps.
 */
export const KomtisEp1: React.FC<KomtisEp1Props> = ({
  previewFast = false,
  showSafeZones = false,
  includeAudio = true,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {includeAudio && <Audio src={staticFile('audio/ep1/komtis-ep1-master.wav')} />}
      <KomtisEp1FrameView
        frame={frame}
        previewFast={previewFast}
        showSafeZones={showSafeZones}
      />
    </>
  );
};

export interface QcEntry {
  frame: number;
  safeZones: boolean;
}

/**
 * Single source of truth for the 30-frame Stills-First QC Pack (6 + 8 + 16 frames).
 * Rendered via ONE persistent Chromium session inside Colab T4 HW WebGL (`KomtisEp1QcFrames`).
 */
export const EP1_QC_ENTRIES: ReadonlyArray<QcEntry> = [
  // Sheet 1 — 6-panel hero pose & reaction check (0..5)
  { frame: 350, safeZones: false },  // walk-cautious
  { frame: 520, safeZones: false },  // stand-glance (OTS beside sandals)
  { frame: 2090, safeZones: false }, // crouch-door-peek (Bedroom 04 behind latch)
  { frame: 1480, safeZones: false }, // dread-freeze
  { frame: 1414, safeZones: false }, // recoil-shock
  { frame: 3035, safeZones: false }, // half-shadow-climax (swap reveal Bedroom 04)

  // Sheet 2 — 8-panel hardest horror beats & transitions (6..13)
  { frame: 150, safeZones: false },  // Door 04 sandals BOTH INWARD
  { frame: 815, safeZones: false },  // Barred window Easter Egg (kelir=0.0, entity behind bars)
  { frame: 942, safeZones: false },  // Lagging shadow #1 corridor (6f lag + tilt)
  { frame: 1348, safeZones: false }, // Open loop bare-foot shadow blockers
  { frame: 1725, safeZones: false }, // Lagging shadow #2 Bedroom 04 (7f lag + tilt)
  { frame: 2812, safeZones: false }, // Locked 36f silence drop: Door 04 opening into empty corridor
  { frame: 2948, safeZones: false }, // Swap reveal A: outward navy sandals
  { frame: 3120, safeZones: false }, // Swap reveal B: bed-corner green sandals + wet footprints

  // Sheet 3 — 16-frame full episode contact sheet + symmetric safe zones on live captioned frames (14..29)
  { frame: 30, safeZones: true },    // S01 cold hook + N01a caption [SAFE ZONE]
  { frame: 250, safeZones: false },  // S03 plate 04 & latch + N02
  { frame: 420, safeZones: false },  // S04 post walk-in + N03
  { frame: 660, safeZones: false },  // S06 green sandal macro + N05
  { frame: 876, safeZones: false },  // S07 flicker frame entity vanished + N06
  { frame: 1090, safeZones: false }, // S09 Night 2 shoe rack w/ green sandal + N08
  { frame: 1200, safeZones: false }, // S10 Bedroom 04 grendel locking + N09
  { frame: 1300, safeZones: true },  // S11 open loop gap opening + N10a [SAFE ZONE]
  { frame: 1600, safeZones: false }, // S13 undisturbed rack cutaway + N12
  { frame: 1860, safeZones: false }, // S15 static floor gap + N14
  { frame: 1975, safeZones: false }, // S16 lonely bed corner high angle + N15
  { frame: 2335, safeZones: false }, // S19a shadows sliding away + N18
  { frame: 2685, safeZones: false }, // S21 grendel unlocking + N20
  { frame: 2738, safeZones: false }, // S24 rapid cut EMPTY rack + N21
  { frame: 3235, safeZones: true },  // S30 haunting pull-back + N24 [SAFE ZONE]
  { frame: 3430, safeZones: true },  // EndCard KOMTIS — KOMU MISTIS [SAFE ZONE]
];

export const KomtisEp1QcFrames: React.FC<{ previewFast?: boolean }> = ({
  previewFast = false,
}) => {
  const idx = useCurrentFrame();
  const entry = EP1_QC_ENTRIES[Math.min(EP1_QC_ENTRIES.length - 1, Math.max(0, idx))];
  return (
    <KomtisEp1FrameView
      frame={entry.frame}
      previewFast={previewFast}
      showSafeZones={entry.safeZones}
    />
  );
};

/**
 * Targeted Pass 1 Fix-Verify frames (6 requested + 4 regression sanity checks = 10 frames).
 */
export const EP1_PASS1_ENTRIES: ReadonlyArray<QcEntry> = [
  // Primary 6-panel Pass 1 Fix-Verify Sheet (0..5)
  { frame: 150, safeZones: false },  // (a) S02 grounded sandals flush on tiles facing Door 04
  { frame: 2208, safeZones: false }, // (b) S18 clean corridor outside Door 04 (NO black cubes!)
  { frame: 2736, safeZones: false }, // (c) S24 100% empty shoe rack (zero sandals on any shelf!)
  { frame: 2808, safeZones: false }, // (d) S27 silence drop with subtle dust + empty rack
  { frame: 2870, safeZones: false }, // (e) S28a Door 04 open with ZERO sandal clipping
  { frame: 3110, safeZones: false }, // (f) S29b Bedroom 04 green sandals flush on tiles beside mattress
  // Regression sanity checks (6..9)
  { frame: 660, safeZones: false },  // S06 green sandal macro flush on tiles
  { frame: 1090, safeZones: false }, // S09 Night 2 green pair placed cleanly on rack bottom shelf
  { frame: 1348, safeZones: false }, // S11 inside Bedroom 04 floor-gap foot silhouettes preserved
  { frame: 2948, safeZones: false }, // S28b navy sandals flat pointing outward
];

export const KomtisEp1Pass1Fixes: React.FC<{ previewFast?: boolean }> = ({
  previewFast = false,
}) => {
  const idx = useCurrentFrame();
  const entry = EP1_PASS1_ENTRIES[Math.min(EP1_PASS1_ENTRIES.length - 1, Math.max(0, idx))];
  return (
    <KomtisEp1FrameView
      frame={entry.frame}
      previewFast={previewFast}
      showSafeZones={entry.safeZones}
    />
  );
};
