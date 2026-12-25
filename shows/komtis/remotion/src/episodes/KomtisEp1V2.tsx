import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import {
  AbsoluteFill,
  Audio,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import ep1V2TimingRaw from '../data/ep1-v2-audio-timing.json';
import { AudioTimingManifest } from '../audioTiming';
import { createKosanTexturePack } from '../sets/kosanTextures';
import { useEp1SpritePack } from '../sprites/ep1SpriteManifest';
import { HorrorOverlays } from '../overlays/HorrorOverlays';
import { CaptionOverlay } from '../CaptionOverlay';
import { KomtisEndCard } from '../KomtisEndCard';
import { TikTokSafeZones } from '../TikTokSafeZones';
import { Ep1SceneDriver, KomtisEp1Props } from './KomtisEp1';
import {
  EP1_V2_END_CARD_DURATION,
  EP1_V2_END_CARD_START,
  resolveEp1V2StateAtFrame,
} from './ep1V2Timeline';

const EP1_V2_TIMING = ep1V2TimingRaw as unknown as AudioTimingManifest;

/**
 * Full komtis Episode 1 v2 ("Sandal di Depan Kamar 04" — 3-Wave Horror)
 * 3,542 frames / 147.583s @ 24 fps. Reuses Ep1SceneDriver & all v1 Pass 1 fixes intact.
 */
export const KomtisEp1V2: React.FC<KomtisEp1Props> = ({
  previewFast = false,
  showSafeZones = false,
  includeAudio = true,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {includeAudio && <Audio src={staticFile('audio/ep1-v2/komtis-ep1-v2-master.wav')} />}
      <KomtisEp1V2FrameView
        frame={frame}
        previewFast={previewFast}
        showSafeZones={showSafeZones}
      />
    </>
  );
};

const KomtisEp1V2FrameView: React.FC<{
  frame: number;
  previewFast: boolean;
  showSafeZones: boolean;
}> = ({ frame, previewFast, showSafeZones }) => {
  const { width, height, fps } = useVideoConfig();
  const isEndCardOnly = frame >= EP1_V2_END_CARD_START;
  const state = useMemo(() => resolveEp1V2StateAtFrame(frame), [frame]);
  const textures = useMemo(() => createKosanTexturePack(), []);
  const spritePack = useEp1SpritePack();

  const handle = useMemo(
    () => (isEndCardOnly ? null : delayRender(`KomtisEp1V2 frame ${frame}`)),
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

      {!isEndCardOnly && (state.horrorFlashOpacity ?? 0) > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#C8D8EA',
            opacity: state.horrorFlashOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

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

      {/* Centered 540px captions (auto-hidden during f2735..f2770 silence drop & f3470..f3541 EndCard) */}
      {!isEndCardOnly && (
        <CaptionOverlay timing={EP1_V2_TIMING} accentHex="#D9933B" frameOverride={frame} />
      )}

      {/* Swappable 72f KOMTIS — KOMU MISTIS EndCard */}
      <KomtisEndCard
        startFrame={EP1_V2_END_CARD_START}
        durationFrames={EP1_V2_END_CARD_DURATION}
        theme="kosan"
        brandStamp="KOMTIS — KOMU MISTIS"
        badgeText="KOMTIS · ONE-SHOT"
        titleText="SELESAI"
        subtitleText="Cek dulu belakangmu... sebelum bantalmu ikut basah."
        frameOverride={frame}
      />

      <TikTokSafeZones visible={showSafeZones} />
    </AbsoluteFill>
  );
};

/** Fast 2-frame sanity check: f1510 cover-mouth MCU (eye-mask + darting eyes) & f590 dark hall under-rack sandal. */
export const EP1_V2_SANITY_FRAMES = [1510, 590] as const;

export const KomtisEp1V2Sanity2f: React.FC<{ previewFast?: boolean }> = ({
  previewFast = true,
}) => {
  const idx = useCurrentFrame();
  const targetFrame = EP1_V2_SANITY_FRAMES[Math.min(EP1_V2_SANITY_FRAMES.length - 1, Math.max(0, idx))];
  return (
    <KomtisEp1V2FrameView
      frame={targetFrame}
      previewFast={previewFast}
      showSafeZones={false}
    />
  );
};
