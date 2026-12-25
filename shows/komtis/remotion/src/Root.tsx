import React from 'react';
import { AbsoluteFill, Composition } from 'remotion';
import { KOMTIS_EPISODE_FRAME_BUDGET } from './audioTiming';
import {
  KomtisEp1RealSpritesBench24f,
  KomtisEp1RealSpritesCheck,
  KomtisLookdevBenchmark24f,
  KomtisLookdevStills,
} from './lookdev/KomtisLookdevScenes';
import { KomtisEndCard } from './KomtisEndCard';
import { HorrorOverlays } from './overlays/HorrorOverlays';
import {
  EP1_PASS1_ENTRIES,
  EP1_QC_ENTRIES,
  KomtisEp1,
  KomtisEp1Pass1Fixes,
  KomtisEp1QcFrames,
} from './episodes/KomtisEp1';
import { EP1_TOTAL_FRAMES } from './episodes/ep1Timeline';
import { KomtisEp1V2, KomtisEp1V2Sanity2f, EP1_V2_SANITY_FRAMES } from './episodes/KomtisEp1V2';
import { EP1_V2_TOTAL_FRAMES } from './episodes/ep1V2Timeline';

const KomtisEndCardPreview: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#121116' }}>
    <HorrorOverlays vignetteMode="corridor" grainOpacity={0.12} scratchOpacity={0.08} />
    <KomtisEndCard startFrame={0} durationFrames={72} theme="kosan" />
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KomtisLookdevStills"
        component={KomtisLookdevStills}
        durationInFrames={4}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
        defaultProps={{
          showSafeZones: false,
        }}
      />
      <Composition
        id="KomtisLookdevStillsQC"
        component={KomtisLookdevStills}
        durationInFrames={4}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
        defaultProps={{
          showSafeZones: true,
        }}
      />
      <Composition
        id="KomtisLookdevBenchmark24f"
        component={KomtisLookdevBenchmark24f}
        durationInFrames={24}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="KomtisEndCardPreview"
        component={KomtisEndCardPreview}
        durationInFrames={72}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="KomtisEp1RealSpritesCheck"
        component={KomtisEp1RealSpritesCheck}
        durationInFrames={4}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
        defaultProps={{
          showSafeZones: false,
          previewFast: false,
        }}
      />
      <Composition
        id="KomtisEp1RealSpritesBench24f"
        component={KomtisEp1RealSpritesBench24f}
        durationInFrames={24}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
        defaultProps={{
          previewFast: false,
          enableShockDemo: false,
        }}
      />
      <Composition
        id="KomtisEp1ShockRigTest24f"
        component={KomtisEp1RealSpritesBench24f}
        durationInFrames={24}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
        defaultProps={{
          previewFast: false,
          enableShockDemo: true,
        }}
      />
      <Composition
        id="KomtisEp1"
        component={KomtisEp1}
        durationInFrames={EP1_TOTAL_FRAMES}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
        defaultProps={{
          previewFast: false,
          showSafeZones: false,
          includeAudio: true,
        }}
      />
      <Composition
        id="KomtisEp1QcFrames"
        component={KomtisEp1QcFrames}
        durationInFrames={EP1_QC_ENTRIES.length}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
        defaultProps={{
          previewFast: false,
        }}
      />
      <Composition
        id="KomtisEp1Pass1Fixes"
        component={KomtisEp1Pass1Fixes}
        durationInFrames={EP1_PASS1_ENTRIES.length}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
        defaultProps={{
          previewFast: false,
        }}
      />
      <Composition
        id="KomtisEp1V2"
        component={KomtisEp1V2}
        durationInFrames={EP1_V2_TOTAL_FRAMES}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
        defaultProps={{
          previewFast: false,
          showSafeZones: false,
          includeAudio: true,
        }}
      />
      <Composition
        id="KomtisEp1V2Sanity2f"
        component={KomtisEp1V2Sanity2f}
        durationInFrames={EP1_V2_SANITY_FRAMES.length}
        fps={KOMTIS_EPISODE_FRAME_BUDGET.fps}
        width={1080}
        height={1920}
        defaultProps={{
          previewFast: true,
        }}
      />
    </>
  );
};
