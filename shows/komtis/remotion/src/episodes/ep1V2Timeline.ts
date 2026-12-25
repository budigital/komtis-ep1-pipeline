import {
  computeShockRecoilEnvelope,
  FlatSpritePoseState,
} from '../sprites/FlatSprite25D';
import { getDeterministicBulbFlicker } from '../sets/KosanModularSet';
import { Ep1FrameState } from './ep1Timeline';

export const EP1_V2_TOTAL_FRAMES = 3542;
export const EP1_V2_END_CARD_START = 3470;
export const EP1_V2_END_CARD_DURATION = 72;
export const EP1_V2_SILENCE_DROP_START = 2735;
export const EP1_V2_SILENCE_DROP_END = 2771; // exclusive (36f = 1.500s)

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};
const easeOutCubic = (t: number) => {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
};
const spanT = (frame: number, start: number, end: number) =>
  clamp01((frame - start) / Math.max(1, end - start));

function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/** Smooth grounded walk sway (strictly horizontal/yaw, ZERO vertical Y bounce -> deltaY === 0). */
function walkSwayTilt(f: number, amp = 0.028, speed = 0.42): number {
  return Math.sin(f * speed) * amp;
}

function makeBaseState(frame: number): Ep1FrameState {
  const idlePose = (): FlatSpritePoseState => ({ position: [0.06, 0, -3.38], yawRad: -0.04 });
  return {
    shotId: 'V2_S01',
    cameraPos: [0.24, 1.44, 1.75],
    cameraTarget: [-0.04, 0.96, -3.55],
    fov: 45,
    focusTarget: [0.0, 1.0, -2.5],
    worldFocusRange: 2.3,
    bokehScale: 2.5,
    bgColor: '#0A090D',
    fogColor: '#111016',
    fogNear: 2.0,
    fogFar: 9.6,
    ambientIntensity: 0.13,
    ambientColor: '#3C404A',
    hemiSky: '#525C68',
    hemiGround: '#14151A',
    hemiIntensity: 0.22,
    keyDirIntensity: 0.52,
    keyDirColor: '#B8BFA8',
    keyDirPos: [0.35, 2.35, 0.2],
    rimDirIntensity: 0.26,
    rimDirColor: '#566E8A',
    kelirBacklightIntensity: 0.0,
    overheadFlicker: getDeterministicBulbFlicker(frame, 17) * 0.44,
    endWindowMistIntensity: 0.34,
    bedroomLampIntensity: 0.0,
    bedroomInteriorFillScale: 1.0,
    door02FgOpenYaw: 0.85,
    door04OpenYaw: 0.0,
    grendelBoltLocked: 0.0,
    door04HandleTiltRad: 0.0,
    showPillowFootprintTrail: false,
    doorGapLightIntensity: 0.68,
    showDoorGapLight: true,
    showDoorGapFootBlockerMeshes: false, // strictly off on exterior corridor shots!
    footBlockersProgress: 0.0,
    showExtraSandalOutside: true,
    showRakaSandalOutside: true,
    extraSandalOutsideFlipX: true, // toes inward toward Door 04 (-X)
    rakaSandalOutsideFlipX: false, // toes inward toward Door 04 (-X)
    showExtraSandalOnRack: false,
    extraSandalOnRackPlacement: 'under-rack-crooked',
    extraSandalUnderRackPos: [0.58, 0, -5.42],
    extraSandalUnderRackRotY: 1.18,
    darkHallwayMode: true,
    rackVisibilityFillIntensity: 0.0,
    showSpareRackSlippers: true,
    showExtraSandalBesideBed: false,
    door04MacroFillIntensity: 0.0,
    sandalTiltXRad: -Math.PI / 2, // flush on tile/shelf plane (y = 0.008 m, ZERO floating!)
    showRaka: false,
    rakaPoseId: 'stand-glance',
    rakaFlipX: false,
    rakaOpacity: 1.0,
    rakaLagFrames: 0,
    rakaShadowHeadTiltRad: 0.0,
    rakaShadowDirectionXZ: [-0.08, 1.0],
    rakaShadowLengthScale: 1.34,
    rakaShadowOpacity: 0.84,
    rakaDisableShadows: false,
    rakaCastDirectionalShadow: true,
    getRakaPoseAtFrame: idlePose,
    enableDynamicEyes: true,
    eyeLookOffset: [0, 0],
    eyePupilScale: 1.0,
    eyeJitterAmp: 0.0,
    entityMode: 'off',
    entityVariant: 'loom',
    entityHeightMeters: 2.42,
    entityYawRad: 0.0,
    entityFlipX: false,
    entityOpacity: 0.84,
    entityPos: [0.06, 0, -7.85],
    slidingExtraSandalPos: null,
    slidingExtraSandalRotY: 0,
    cameraShakeAmp: 0,
    horrorFlashOpacity: 0,
    dustColor: '#B8C0CC',
    dustZMin: -6.6,
    dustZMax: -1.8,
    dustCount: 20,
    dustOpacity: 0.1,
    vignetteMode: 'peephole',
    vignetteCenterX: 50,
    vignetteCenterY: 50,
    grainOpacity: 0.14,
    scratchOpacity: 0.09,
    fadeToBlackOpacity: 0.0,
  };
}

function applyBedroomPalette(s: Ep1FrameState, lampOn = 0.0, fillScale = 1.05): void {
  s.bgColor = '#0E131B';
  s.fogColor = '#141A24';
  s.fogNear = 2.0;
  s.fogFar = 9.0;
  s.ambientIntensity = 0.28 + lampOn * 0.16;
  s.ambientColor = lampOn > 0.1 ? '#7B6F60' : '#4E6582';
  s.hemiSky = lampOn > 0.1 ? '#C7A275' : '#6380A6';
  s.hemiGround = '#1C1916';
  s.hemiIntensity = 0.42 + lampOn * 0.14;
  s.keyDirIntensity = 0.55;
  s.keyDirColor = '#8AA8C9';
  s.keyDirPos = [-2.2, 2.2, -0.8];
  s.rimDirIntensity = 0.28;
  s.rimDirColor = '#6B88A8';
  s.bedroomLampIntensity = lampOn;
  s.bedroomInteriorFillScale = fillScale;
  s.showDoorGapFootBlockerMeshes = true; // interior Bedroom 04 gap silhouette enabled!
  s.dustColor = lampOn > 0.15 ? '#DFBF8E' : '#8FA8C4';
  s.dustZMin = -2.9;
  s.dustZMax = -1.2;
  s.dustCount = 10;
  s.dustOpacity = 0.13;
  s.vignetteMode = 'corridor';
  s.vignetteCenterY = 50;
}

// Only corridor cameras use the warm 2 AM fixtures. Keep the bedroom and window palettes isolated.
function applyDimCorridor(s: Ep1FrameState, frame: number, seed = 17): void {
  s.bgColor = '#110F13';
  s.fogColor = '#1B181B';
  s.fogNear = 2.5;
  s.fogFar = 11.8;
  s.ambientIntensity = 0.19;
  s.ambientColor = '#5B544E';
  s.hemiIntensity = 0.32;
  s.hemiSky = '#8F7D66';
  s.hemiGround = '#1D1B1E';
  s.keyDirIntensity = 0.78;
  s.keyDirColor = '#DFB680';
  s.kelirBacklightIntensity = 0.32;
  s.endWindowMistIntensity = 0.48;
  s.overheadFlicker = getDeterministicBulbFlicker(frame, seed) * 0.56;
}

function applyWindowPalette(s: Ep1FrameState): void {
  s.bgColor = '#090C12';
  s.fogColor = '#10151F';
  s.fogNear = 2.0;
  s.fogFar = 9.8;
  s.ambientIntensity = 0.16;
  s.ambientColor = '#3E5168';
  s.hemiSky = '#566E8A';
  s.hemiGround = '#14171D';
  s.hemiIntensity = 0.28;
  s.keyDirIntensity = 0.36;
  s.keyDirColor = '#6B8DB2';
  s.kelirBacklightIntensity = 0.0;
  s.overheadFlicker = 0.06;
  s.endWindowMistIntensity = 1.05;
  s.showDoorGapLight = false;
  s.dustColor = '#7F98B2';
  s.dustZMin = -8.4;
  s.dustZMax = -5.2;
  s.dustCount = 14;
  s.dustOpacity = 0.1;
  s.vignetteMode = 'window';
  s.vignetteCenterY = 46;
}

/**
 * Resolves exact deterministic 3D/2.5D scene state for komtis Ep 1 v2 ("Sandal di Depan Kamar 04").
 * Synced strictly to shows/komtis/audio/ep1-v2/audio-timing.json (3,542f / 147.583s @ 24 fps).
 */
export function resolveEp1V2StateAtFrame(rawFrame: number): Ep1FrameState {
  const frame = Math.max(0, Math.min(EP1_V2_TOTAL_FRAMES - 1, rawFrame));
  const s = makeBaseState(frame);

  // === HOOK (f0..f317, N01..N02, SFX_HOOK_FLICKER f310..f314) ===
  // S01: f0..f119 — Cold Hook Corridor 3/4 Establishing Push-In (dark lorong gelap)
  if (frame < 120) {
    const t = smooth(spanT(frame, 0, 119));
    s.shotId = 'V2_S01_cold_hook_corridor';
    s.cameraPos = lerp3([0.24, 1.42, 2.38], [0.16, 1.38, 1.18], t);
    s.cameraTarget = lerp3([-0.08, 0.96, -3.6], [-0.14, 0.88, -3.8], t);
    s.fov = 46;
    s.focusTarget = [-0.25, 0.72, -1.9];
    s.worldFocusRange = 3.2;
    s.door02FgOpenYaw = 0.85;
    s.door04MacroFillIntensity = 0.44;
    applyDimCorridor(s, frame, 4);
    s.entityMode = 'doorway';
    s.entityVariant = 'loom';
    s.entityHeightMeters = 2.38;
    s.entityOpacity = lerp(0.46, 0.24, smooth(spanT(frame, 75, 119)));
    s.entityPos = [0.34, 0, -7.75];
    s.vignetteMode = 'peephole';
    return s;
  }

  // S02: f120..f205 — N01b Tight Door 04 Low Sandal Macro (both inward)
  if (frame < 206) {
    const t = smooth(spanT(frame, 120, 205));
    s.shotId = 'V2_S02_door04_sandal_macro';
    s.cameraPos = lerp3([0.66, 0.64, -0.22], [0.56, 0.54, -0.46], t);
    s.cameraTarget = lerp3([-0.62, 0.12, -1.72], [-0.6, 0.06, -1.74], t);
    s.fov = 50;
    s.focusTarget = [-0.55, 0.02, -1.74];
    s.worldFocusRange = 1.4;
    s.bokehScale = 2.6;
    s.door02FgOpenYaw = 0.0;
    applyDimCorridor(s, frame);
    s.door04MacroFillIntensity = 0.72;
    s.dustCount = 8;
    s.dustOpacity = 0.1;
    s.vignetteMode = 'macro';
    return s;
  }

  // S03: f206..f317 — N02 Tilt-Up to Door Plate 04 & Latch (SFX_HOOK_FLICKER f310..f314)
  if (frame < 318) {
    const t = smooth(spanT(frame, 206, 317));
    s.shotId = 'V2_S03_door04_plate_tilt';
    s.cameraPos = lerp3([0.62, 0.54, -0.66], [0.58, 1.32, -0.78], t);
    s.cameraTarget = lerp3([-0.82, 0.34, -1.72], [-0.92, 1.28, -1.72], t);
    s.fov = 48;
    s.focusTarget = [-0.92, lerp(0.45, 1.38, t), -1.72];
    s.worldFocusRange = 1.65;
    s.door02FgOpenYaw = 0.0;
    s.door04MacroFillIntensity = 0.62;
    applyDimCorridor(s, frame);
    if (frame >= 310 && frame <= 314) s.overheadFlicker = 0.08;
    s.vignetteMode = 'macro';
    return s;
  }

  // === WAVE 1: RULE BROKEN & FIRST GLIMPSE (f318..f840, N03..N06) ===
  // S04: f318..f470 — N03 Smooth Grounded Walk-In (SFX_STEPS_RAKA f326..f374)
  if (frame < 471) {
    const t = smooth(spanT(frame, 318, 470));
    s.shotId = 'V2_S04_raka_walk_in';
    s.cameraPos = lerp3([0.36, 1.38, 1.56], [0.28, 1.36, 1.18], t);
    s.cameraTarget = lerp3([-0.14, 0.98, -2.55], [-0.22, 0.92, -2.45], t);
    s.fov = 46;
    s.focusTarget = [-0.14, 0.96, -1.55];
    s.worldFocusRange = 2.6;
    s.door02FgOpenYaw = 0.85;
    s.door04MacroFillIntensity = 0.5;
    applyDimCorridor(s, frame, 29);
    s.showRaka = true;
    s.rakaPoseId = frame < 378 ? 'walk-cautious' : 'stand-glance';
    s.rakaFlipX = true;
    s.rakaLagFrames = 6;
    s.rakaShadowHeadTiltRad = 0.08;
    s.rakaShadowDirectionXZ = [-0.1, 1.0];
    s.eyeLookOffset = frame < 378 ? [-0.25, -0.1] : [-0.62, -0.45];
    s.eyePupilScale = 1.0;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => {
      const wt = easeOutCubic(spanT(f, 318, 378));
      const walking = f >= 318 && f < 378;
      return {
        position: [lerp(0.68, -0.06, wt), 0, lerp(-0.18, -1.48, wt)],
        yawRad: lerp(0.28, -0.18, wt),
        tiltZRad: walking ? walkSwayTilt(f, 0.03, 0.44) : Math.sin(f * 0.09) * 0.006,
      };
    };
    s.vignetteMode = 'peephole';
    return s;
  }

  // S05: f471..f547 — N04a Front-3/4 Angry Scowl + Green Sandal Blocking Door 04 (glare down-left -> corridor flick)
  if (frame < 548) {
    const t = smooth(spanT(frame, 471, 547));
    s.shotId = 'V2_S05_raka_annoyed_scowl';
    s.cameraPos = lerp3([-0.32, 1.18, 0.14], [0.06, 1.12, -0.18], t);
    s.cameraTarget = [-0.14, 0.86, -1.72];
    s.fov = 56;
    s.focusTarget = [0.04, 0.94, -1.68];
    s.worldFocusRange = 2.1;
    s.door02FgOpenYaw = 0.0;
    s.door04MacroFillIntensity = 0.72;
    applyDimCorridor(s, frame);
    s.showExtraSandalOutside = true; // stays visible until Raka kicks it on f548!
    s.showRaka = true;
    s.rakaPoseId = 'annoyed-scowl';
    s.rakaFlipX = true; // faces 3/4 left toward green sandal & Door 04
    s.rakaShadowDirectionXZ = [0.05, 1.0];
    s.rakaShadowOpacity = 0.78;
    // Glare down-left at blocking green sandal -> flick annoyedly down-corridor (viewer right) right before kick
    const flickT = smooth(spanT(frame, 518, 526));
    s.eyeLookOffset = [lerp(-0.68, 0.72, flickT), lerp(-0.62, -0.22, flickT)];
    s.eyePupilScale = lerp(0.92, 0.85, flickT);
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => {
      const windUp = smooth(spanT(f, 512, 547));
      return {
        position: [0.18, 0, -1.68],
        yawRad: -0.25,
        tiltZRad: -0.025 * windUp + Math.sin(f * 0.1) * 0.006,
      };
    };
    s.vignetteMode = 'corridor';
    return s;
  }

  // S06a: f548..f563 — N04b Dynamic Kick Launching Green Sandal Down Hall (dark hall, aimed under rack)
  if (frame < 564) {
    const t = smooth(spanT(frame, 548, 563));
    s.shotId = 'V2_S06a_raka_kick_sandal';
    s.cameraPos = lerp3([0.52, 0.94, -0.18], [0.46, 0.88, -0.52], t);
    s.cameraTarget = [-0.08, 0.72, -2.05];
    s.fov = 58;
    s.focusTarget = [-0.18, 0.76, -1.78];
    s.worldFocusRange = 2.6;
    applyDimCorridor(s, frame);
    s.door02FgOpenYaw = 0.0;
    s.door04MacroFillIntensity = 0.64;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.showExtraSandalOnRack = false;
    if (frame < 553) {
      s.slidingExtraSandalPos = [-0.36, 0, -1.76];
      s.slidingExtraSandalRotY = 0.15;
    } else {
      const kt = easeOutCubic(spanT(frame, 553, 563));
      s.slidingExtraSandalPos = [lerp(-0.36, -0.02, kt), 0, lerp(-1.76, -2.55, kt)];
      s.slidingExtraSandalRotY = 0.15 + kt * 2.9;
    }
    s.showRaka = true;
    s.rakaPoseId = 'kick-sandal';
    s.rakaFlipX = false; // kicking leg swings +X / down-hall toward SHOE_RACK_END
    s.rakaLagFrames = 4;
    s.rakaShadowDirectionXZ = [-0.12, 1.0];
    s.rakaShadowOpacity = 0.82;
    s.eyeLookOffset = [0.7, -0.35];
    s.eyePupilScale = 0.88;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => ({
      position: [-0.22, 0, -1.78],
      yawRad: 0.36,
      tiltZRad:
        f < 553
          ? -0.055 * (1 - spanT(f, 548, 553))
          : 0.04 * (1 - smooth(spanT(f, 553, 563))),
    });
    s.vignetteMode = 'corridor';
    return s;
  }

  // S06b: f564..f610 — Track Skidding Green Sandal CROOKEDLY UNDER SHOE_RACK_END (thud EXACT on f582!)
  if (frame < 611) {
    const t = smooth(spanT(frame, 564, 610));
    s.shotId = 'V2_S06b_sandal_skid_to_rack';
    s.cameraPos = lerp3([-0.24, 0.62, -1.86], [-0.14, 0.48, -3.88], t);
    s.cameraTarget = lerp3([0.16, 0.22, -3.85], [0.56, 0.14, -5.54], t);
    s.fov = 52;
    s.focusTarget = [lerp(0.18, 0.6, t), 0.06, lerp(-3.6, -5.46, t)];
    s.worldFocusRange = 2.6;
    applyDimCorridor(s, frame, 97);
    s.rackVisibilityFillIntensity = 0.95; // subtle overhead moonlight rim (zero tile hotspot)
    s.door02FgOpenYaw = 0.0;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.showRaka = false; // Raka stays behind camera at Door 04 — zero teleporting to rack!
    if (frame < 582) {
      const st = easeOutCubic(spanT(frame, 564, 582));
      s.slidingExtraSandalPos = [lerp(-0.02, 0.58, st), 0, lerp(-2.55, -5.42, st)];
      // Ends at exact parked crooked skewed angle 1.18 rad (mod 2*PI) on f582 for zero pop!
      s.slidingExtraSandalRotY = lerp(3.05, 1.18 + Math.PI * 2, st);
      s.showExtraSandalOnRack = false;
    } else {
      s.slidingExtraSandalPos = null;
      s.showExtraSandalOnRack = true;
    }
    s.cameraShakeAmp =
      frame >= 582 && frame <= 587 ? 0.018 * (1 - (frame - 582) / 6) : 0;
    s.vignetteMode = 'corridor';
    return s;
  }

  // S06c: f611..f654 — N05a "Baru saja berbalik..." + Faint Shadow in Dark Far Hall
  if (frame < 655) {
    const t = smooth(spanT(frame, 611, 654));
    s.shotId = 'V2_S06c_raka_turns_away';
    s.cameraPos = lerp3([0.42, 1.32, -0.02], [0.36, 1.3, -0.28], t);
    s.cameraTarget = [-0.04, 0.96, -5.8];
    s.fov = 52;
    s.focusTarget = [-0.14, 0.92, -1.78];
    s.worldFocusRange = 3.0;
    applyDimCorridor(s, frame, 73);
    s.door04MacroFillIntensity = 0.42;
    s.door02FgOpenYaw = 0.0;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.showExtraSandalOnRack = true;
    s.showRaka = true;
    s.rakaPoseId = 'stand-glance';
    s.rakaFlipX = frame < 626;
    s.rakaLagFrames = 5;
    s.rakaShadowHeadTiltRad = 0.14;
    s.rakaShadowDirectionXZ = [-0.08, 1.0];
    s.rakaShadowOpacity = 0.84;
    s.eyeLookOffset = frame < 626 ? [0.45, -0.08] : [-0.3, -0.05];
    s.eyePupilScale = 0.96;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => ({
      position: [-0.18, 0, -1.78],
      yawRad: lerp(0.32, -0.26, smooth(spanT(f, 611, 636))),
      tiltZRad: Math.sin(f * 0.09) * 0.006,
    });
    if (frame >= 618) {
      s.entityMode = 'doorway';
      s.entityVariant = 'loom';
      s.entityHeightMeters = 2.4;
      s.entityPos = [0.42, 0, -7.65];
      s.entityOpacity = lerp(0.18, 0.36, smooth(spanT(frame, 618, 650)));
    }
    s.vignetteMode = 'peephole';
    return s;
  }

  // S07: f655..f758 — N05b Wet Rubber Drag Behind (SFX_WET_DRAG_SQUEAK_W1 f696..f722, eye snap over shoulder!)
  if (frame < 759) {
    const t = smooth(spanT(frame, 655, 758));
    s.shotId = 'V2_S07_wet_drag_lagging_shadow';
    s.cameraPos = lerp3([0.24, 1.32, 0.92], [0.22, 1.28, 0.36], t);
    s.cameraTarget = [-0.24, 0.78, -2.55];
    s.fov = 48;
    s.focusTarget = [-0.14, 0.76, -2.05];
    s.worldFocusRange = 2.8;
    s.door02FgOpenYaw = 0.85;
    s.door04MacroFillIntensity = 0.38;
    applyDimCorridor(s, frame, 61);
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = true;
    s.rakaPoseId = 'stand-glance';
    s.rakaFlipX = true;
    s.rakaLagFrames = 6; // signature 6f lag
    s.rakaShadowHeadTiltRad = 0.34;
    s.rakaShadowDirectionXZ = [0.06, 1.0];
    s.rakaShadowLengthScale = 1.5;
    s.rakaShadowOpacity = 0.92;
    // Snap sharply sideways over shoulder RIGHT on SFX_WET_DRAG_SQUEAK_W1 (f696)!
    const snapT = easeOutCubic(spanT(frame, 695, 700));
    s.eyeLookOffset = [lerp(-0.22, 0.92, snapT), lerp(-0.06, 0.08, snapT)];
    s.eyePupilScale = lerp(0.95, 0.76, snapT);
    s.eyeJitterAmp = frame >= 696 && frame <= 718 ? 0.042 : 0.01;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => {
      const turn = smooth(spanT(f, 670, 720));
      return {
        position: [lerp(-0.08, -0.22, turn), 0, -1.86],
        yawRad: lerp(-0.14, 0.24, turn),
        tiltZRad: -0.05 * turn,
      };
    };
    if (frame >= 690 && frame < 758) {
      const et = smooth(spanT(frame, 690, 745));
      s.entityMode = 'doorway';
      s.entityVariant = 'loom';
      s.entityHeightMeters = 2.44;
      s.entityPos = [0.22, 0, lerp(-7.65, -7.08, et)];
      s.entityOpacity = lerp(0.42, 0.64, et);
    }
    s.vignetteMode = 'peephole';
    return s;
  }

  // S08: f759..f840 — N06 Barred End Window Reveal w/ Looming Horror Entity (dim cold night-sky backlight)
  if (frame < 841) {
    const t = smooth(spanT(frame, 759, 840));
    applyWindowPalette(s);
    s.shotId = 'V2_S08_easter_egg_window';
    s.cameraPos = lerp3([0.1, 1.38, -4.15], [0.04, 1.44, -4.65], t);
    s.cameraTarget = [0.0, 1.54, -8.55];
    s.fov = 46;
    s.focusTarget = [0.0, 1.56, -8.15];
    s.worldFocusRange = 2.0;
    s.showRaka = false;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    const flickHard = frame === 832 || frame === 834 || frame === 836;
    s.overheadFlicker = flickHard ? 0.88 : 0.06;
    s.endWindowMistIntensity = flickHard ? 0.55 : 1.15;
    s.horrorFlashOpacity = frame === 832 ? 0.14 : frame === 834 ? 0.07 : 0;
    s.cameraShakeAmp = frame >= 832 && frame <= 838 ? 0.012 : 0;
    if (frame < 832) {
      s.entityMode = 'window';
      s.entityVariant = 'loom';
      s.entityHeightMeters = 2.52;
      s.entityOpacity = 0.88;
      s.entityPos = [0.06, 0, -7.86];
    } else {
      s.entityMode = 'off';
    }
    return s;
  }

  // === FALSE RELIEF #1 (f841..f1074, N07..N08) ===
  // S09: f841..f954 — N07 Calm Steady Dim Empty Corridor (still dark lorong gelap!)
  if (frame < 955) {
    const t = smooth(spanT(frame, 841, 954));
    s.shotId = 'V2_S09_relief1_empty_hall';
    s.cameraPos = lerp3([0.2, 1.4, 0.9], [0.16, 1.38, 0.45], t);
    s.cameraTarget = [0.0, 1.0, -4.4];
    s.fov = 48;
    s.focusTarget = [0.0, 1.0, -4.0];
    applyDimCorridor(s, frame);
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = false;
    s.dustOpacity = 0.09;
    s.grainOpacity = 0.11;
    s.vignetteMode = 'corridor';
    return s;
  }

  // S10: f955..f1074 — N08 Inside Bedroom 04: Lock Brass Grendel (f998..1016) & Lamp Off (f1056)
  if (frame < 1075) {
    const t = smooth(spanT(frame, 955, 1074));
    const lampOn = frame < 1054 ? 0.68 : lerp(0.68, 0.0, spanT(frame, 1054, 1058));
    applyBedroomPalette(s, lampOn, lampOn > 0.1 ? 1.42 : 0.98);
    s.shotId = 'V2_S10_relief1_lock_and_lamp';
    s.cameraPos = lerp3([-2.42, 1.24, -1.68], [-2.05, 1.22, -1.56], t);
    s.cameraTarget = [-0.96, 1.08, -1.52];
    s.fov = 52;
    s.focusTarget = [-1.04, 1.12, -1.48];
    s.worldFocusRange = 1.65;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.grendelBoltLocked = easeOutCubic(spanT(frame, 998, 1014));
    s.showRaka = true;
    s.rakaPoseId = 'stand-glance';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => ({
      position: [-1.52, 0, -2.06],
      yawRad: -1.12,
      tiltZRad: Math.sin(f * 0.08) * 0.006,
    });
    return s;
  }

  // === WAVE 2 OPEN LOOP: WET FEET + DOOR HANDLE PRESSES DOWN (f1075..f1666, N09..N12) ===
  // S11: f1075..f1253 — N09 Floor Gap Shadows Stop Dead (SFX_WET_FEET_STOP f1111..f1179)
  if (frame < 1254) {
    const t = smooth(spanT(frame, 1075, 1253));
    applyBedroomPalette(s, 0.0, 0.85);
    s.shotId = 'V2_S11_wave2_open_loop_gap';
    s.cameraPos = lerp3([-2.38, 0.36, -1.82], [-1.92, 0.28, -1.78], t);
    s.cameraTarget = [-0.92, 0.14, -1.75];
    s.fov = 50;
    s.focusTarget = [-1.06, 0.06, -1.75];
    s.worldFocusRange = 1.25;
    s.bokehScale = 2.7;
    s.grendelBoltLocked = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    // Slide in smoothly right on SFX_WET_FEET_STOP f1111..f1156
    s.footBlockersProgress = easeOutCubic(spanT(frame, 1110, 1156));
    s.doorGapLightIntensity = frame >= 1156 ? 0.82 : 1.0;
    s.vignetteMode = 'macro';
    s.vignetteCenterY = 54;
    return s;
  }

  // S12: f1254..f1452 — N10 NEW v2 HERO: Inner Brass Handle Slowly Presses Down & Rattles Against Grendel!
  if (frame < 1453) {
    const t = smooth(spanT(frame, 1254, 1452));
    applyBedroomPalette(s, 0.16, 1.9);
    s.shotId = 'V2_S12_wave2_handle_press_down';
    s.cameraPos = lerp3([-1.78, 1.08, -1.18], [-1.58, 1.07, -1.26], t);
    s.cameraTarget = [-1.0, 1.06, -1.46];
    s.fov = 44;
    s.focusTarget = [-1.02, 1.05, -1.46];
    s.worldFocusRange = 0.85;
    s.bokehScale = 2.7;
    s.keyDirIntensity = 0.88;
    s.keyDirColor = '#D9B882';
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    // Violent brass handle press f1296..f1318 & heavy door rattle f1318..f1348 (SFX_HANDLE_VIOLENT_RATTLE f1296..f1340)
    const press = smooth(spanT(frame, 1296, 1326));
    const rattle =
      frame >= 1318 && frame <= 1348
        ? Math.sin((frame - 1318) * 1.45) * 0.055
        : frame > 1348
        ? Math.sin((frame - 1348) * 0.85) * 0.02
        : 0;
    s.door04HandleTiltRad = 0.68 * press + rattle;
    s.cameraShakeAmp =
      frame >= 1308 && frame <= 1342
        ? 0.014 * Math.sin(spanT(frame, 1308, 1342) * Math.PI)
        : 0;
    s.grainOpacity = 0.15;
    s.vignetteMode = 'macro';
    return s;
  }

  // S13: f1453..f1540 — N11 Tight Face & Hands MCU: quick recoil -> cover-mouth w/ darting eyes!
  if (frame < 1541) {
    const t = smooth(spanT(frame, 1453, 1540));
    applyBedroomPalette(s, 0.0, 1.42);
    s.shotId = 'V2_S13_wave2_raka_holds_breath';
    s.cameraPos = lerp3([-3.02, 1.24, -1.49], [-2.83, 1.28, -1.57], t);
    s.cameraTarget = [-1.66, 1.18, -2.08];
    s.fov = 42;
    s.focusTarget = [-1.66, 1.28, -2.08];
    s.worldFocusRange = 1.1;
    s.bokehScale = 2.8;
    s.grendelBoltLocked = 1.0;
    s.door04HandleTiltRad = 0.62 + Math.sin(frame * 0.85) * 0.015;
    s.footBlockersProgress = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = true;
    s.rakaPoseId = frame < 1467 ? 'recoil-shock' : 'cover-mouth';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    // Terrified eye darts between rattling brass handle (right) & door floor gap (down-right)!
    if (frame < 1467) {
      s.eyeLookOffset = [0.8, -0.14];
      s.eyePupilScale = 0.72;
      s.eyeJitterAmp = 0.06;
    } else {
      const dartStops: Array<[number, number, number]> = [
        [1467, 0.88, -0.1],   // rattling handle right
        [1481, 0.72, -0.76],  // floor gap down-right
        [1495, 0.92, -0.06],  // handle again!
        [1506, -0.68, -0.08], // panicked glance left
        [1519, 0.84, -0.12],  // lock back right on handle
        [1531, 0.7, -0.74],   // drop down to floor gap
        [1541, 0.7, -0.74],
      ];
      let ex = 0.88;
      let ey = -0.1;
      for (let i = 0; i < dartStops.length - 1; i++) {
        const [f0, x0, y0] = dartStops[i];
        const [f1, x1, y1] = dartStops[i + 1];
        if (frame >= f0 && frame < f1) {
          const snap = easeOutCubic(spanT(frame, f0, f0 + 4));
          ex = lerp(x0, x1, snap);
          ey = lerp(y0, y1, snap);
          break;
        }
      }
      s.eyeLookOffset = [ex, ey];
      s.eyePupilScale = 0.76;
      s.eyeJitterAmp = 0.048;
    }
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => {
      const env = computeShockRecoilEnvelope(f, 1454, {
        attackFrames: 2,
        holdFrames: 6,
        decayFrames: 16,
      });
      return {
        position: [-1.66, 0, -2.08],
        yawRad: -1.16,
        recoilLeanRad: -0.06 * env,
        recoilStepX: -0.04 * env,
        fearShiverAmp: f < 1478 ? 0.005 : 0.0022,
      };
    };
    return s;
  }

  // S14: f1541..f1666 — N12 Handle Springs Back Up (SFX_HANDLE_RELEASE f1650..f1656)
  if (frame < 1667) {
    const t = smooth(spanT(frame, 1541, 1666));
    applyBedroomPalette(s, 0.14, 1.75);
    s.shotId = 'V2_S14_wave2_handle_release';
    s.cameraPos = lerp3([-1.86, 0.88, -1.16], [-1.74, 0.9, -1.24], t);
    s.cameraTarget = [-1.02, 0.86, -1.5];
    s.fov = 56;
    s.focusTarget = [-1.02, 0.96, -1.46];
    s.worldFocusRange = 1.2;
    s.keyDirIntensity = 0.84;
    s.keyDirColor = '#D9B882';
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    // Snaps smoothly back to level on SFX_HANDLE_RELEASE f1648..f1656!
    const release = easeOutCubic(spanT(frame, 1648, 1656));
    s.door04HandleTiltRad = 0.62 * (1 - release);
    s.vignetteMode = 'macro';
    return s;
  }

  // === FALSE RELIEF #2: IT WALKS AWAY (f1667..f1962, N13..N14) ===
  // S15: f1667..f1829 — N13 Shadows Slide Out & Bright Gap Returns (SFX_STEPS_RECEDE_RELIEF2 f1681..)
  if (frame < 1830) {
    const t = smooth(spanT(frame, 1667, 1829));
    applyBedroomPalette(s, 0.0, 0.9);
    s.shotId = 'V2_S15_relief2_steps_leave';
    s.cameraPos = lerp3([-2.04, 0.28, -1.78], [-1.92, 0.26, -1.76], t);
    s.cameraTarget = [-0.94, 0.1, -1.75];
    s.fov = 48;
    s.focusTarget = [-1.06, 0.06, -1.75];
    s.worldFocusRange = 1.25;
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 1.0 - smooth(spanT(frame, 1681, 1756));
    s.doorGapLightIntensity = lerp(0.86, 1.24, t);
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.vignetteMode = 'macro';
    return s;
  }

  // S16: f1830..f1962 — N14 Signature 7f Lagging Shadow Points at Dark Bed Corner!
  if (frame < 1963) {
    const t = smooth(spanT(frame, 1830, 1962));
    applyBedroomPalette(s, 0.0, 1.24);
    s.shotId = 'V2_S16_relief2_lagging_shadow';
    s.cameraPos = lerp3([-3.42, 1.64, -0.72], [-3.22, 1.56, -0.88], t);
    s.cameraTarget = [-1.76, 0.78, -1.94];
    s.fov = 60;
    s.focusTarget = [-1.85, 0.8, -1.94];
    s.worldFocusRange = 2.8;
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 0.0;
    s.doorGapLightIntensity = 1.15;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = true;
    s.rakaPoseId = 'stand-glance';
    s.rakaFlipX = false;
    s.rakaDisableShadows = false;
    s.rakaCastDirectionalShadow = false;
    s.rakaLagFrames = 7;
    s.rakaShadowHeadTiltRad = -0.34;
    s.rakaShadowDirectionXZ = [-1.0, -0.22];
    s.rakaShadowLengthScale = 1.52;
    s.rakaShadowOpacity = 0.92;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => {
      const pauseShift = smooth(spanT(f, 1860, 1915));
      return {
        position: [lerp(-1.6, -1.84, pauseShift), 0, lerp(-1.82, -1.9, pauseShift)],
        yawRad: -0.98,
        tiltZRad: 0.065 * pauseShift,
      };
    };
    return s;
  }

  // === WAVE 3: SUFFOCATING INSIDE-ROOM DREAD (f1963..f2627, N15..N19) ===
  // S17: f1963..f2104 — N15 High Lonely Bed Corner (crickets hard-cut dead!)
  if (frame < 2105) {
    const t = smooth(spanT(frame, 1963, 2104));
    applyBedroomPalette(s, 0.0, 1.08);
    s.shotId = 'V2_S17_wave3_bed_corner_silent';
    s.cameraPos = lerp3([-1.32, 2.28, -0.62], [-1.42, 2.16, -0.8], t);
    s.cameraTarget = [-2.35, 0.62, -2.28];
    s.fov = 56;
    s.focusTarget = [-2.28, 0.68, -2.16];
    s.worldFocusRange = 2.2;
    s.grendelBoltLocked = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = true;
    s.rakaPoseId = 'crouch-door-peek';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    s.getRakaPoseAtFrame = (): FlatSpritePoseState => ({
      position: [-2.28, 0, -2.14],
      yawRad: 0.72,
      fearShiverAmp: 0.0025,
    });
    return s;
  }

  // S18: f2105..f2274 — N16 Suffocating Face Push-In (JERKS eyes sideways at f2239 water drop!)
  if (frame < 2275) {
    const t = smooth(spanT(frame, 2105, 2274));
    applyBedroomPalette(s, 0.0, 1.24);
    s.shotId = 'V2_S18_wave3_dread_freeze_drop';
    s.cameraPos = lerp3([-2.04, 1.22, -1.2], [-1.84, 1.25, -1.36], t);
    s.cameraTarget = [-1.58, lerp(1.22, 1.26, t), -2.16];
    s.fov = 44;
    s.focusTarget = [-1.58, 1.32, -2.16];
    s.worldFocusRange = 0.95;
    s.bokehScale = 2.9;
    s.grendelBoltLocked = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = true;
    s.rakaPoseId = 'dread-freeze';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    // Frozen forward -> razor-sharp 3f jerk sideways toward dark bedroom corner RIGHT on f2239 water drop!
    const jerk = easeOutCubic(spanT(frame, 2239, 2242));
    s.eyeLookOffset = [lerp(0.12, -0.92, jerk), lerp(-0.04, 0.18, jerk)];
    s.eyePupilScale = lerp(0.9, 0.68, jerk);
    s.eyeJitterAmp = frame >= 2239 ? 0.055 : 0.012;
    s.getRakaPoseAtFrame = (): FlatSpritePoseState => ({
      position: [-1.58, 0, -2.16],
      yawRad: -0.78,
      fearShiverAmp: frame >= 2239 ? 0.004 : 0.0022,
    });
    return s;
  }

  // S19a: f2275..f2323 — N17a Looming Entity Emerges Behind Raka's Back in Dark Corner!
  if (frame < 2324) {
    const t = smooth(spanT(frame, 2275, 2323));
    applyBedroomPalette(s, 0.0, 1.32);
    s.shotId = 'V2_S19a_entity_behind_raka';
    s.cameraPos = lerp3([-1.24, 1.32, -0.96], [-1.34, 1.3, -1.04], t);
    s.cameraTarget = [-2.95, 1.24, -1.62];
    s.fov = 52;
    s.focusTarget = [-2.92, 1.26, -1.56];
    s.worldFocusRange = 1.9;
    s.grendelBoltLocked = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = true;
    s.rakaPoseId = 'dread-freeze';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    s.getRakaPoseAtFrame = (): FlatSpritePoseState => ({
      position: [-1.78, 0, -1.86],
      yawRad: 0.98,
      fearShiverAmp: 0.004,
    });
    s.entityMode = 'doorway';
    s.entityVariant = 'loom';
    s.entityHeightMeters = 2.38;
    s.entityPos = [-3.05, 0, -1.52];
    s.entityYawRad = 1.22;
    s.entityOpacity = lerp(0.0, 0.58, smooth(spanT(frame, 2285, 2323)));
    s.vignetteMode = 'peephole';
    s.grainOpacity = 0.16;
    return s;
  }

  // S19b: f2324..f2416 — N17b Wet Footprint Trail + Close-Mic Rubber Scrape (SFX_HERO_RUBBER_SQUEAK_EAR f2324..f2358)
  if (frame < 2417) {
    const t = smooth(spanT(frame, 2324, 2416));
    applyBedroomPalette(s, 0.0, 1.52);
    s.shotId = 'V2_S19b_wave3_behind_back_scrape';
    s.cameraPos = lerp3([-1.52, 0.72, -1.04], [-1.72, 0.58, -1.22], t);
    s.cameraTarget = lerp3([-2.78, 0.24, -1.68], [-2.68, 0.1, -1.78], t);
    s.fov = 54;
    s.focusTarget = [-2.58, 0.06, -1.74];
    s.worldFocusRange = 1.5;
    s.grendelBoltLocked = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showPillowFootprintTrail = true;
    s.entityMode = 'doorway';
    s.entityVariant = 'loom';
    s.entityHeightMeters = 2.38;
    s.entityPos = [-3.08, 0, -1.48];
    s.entityYawRad = 1.29;
    s.entityOpacity = lerp(0.64, 0.14, smooth(spanT(frame, 2358, 2412)));
    s.cameraShakeAmp = frame >= 2324 && frame <= 2360 ? 0.008 : 0;
    s.vignetteMode = 'macro';
    s.grainOpacity = 0.16;
    return s;
  }

  // S20: f2417..f2526 — N18 Recoil-Shock -> Dread Freeze w/ panicked eye darts toward dark corner!
  if (frame < 2527) {
    const t = smooth(spanT(frame, 2417, 2526));
    applyBedroomPalette(s, 0.0, 1.32);
    s.shotId = 'V2_S20_wave3_recoil_shock';
    s.cameraPos = lerp3([-2.72, 1.24, -1.32], [-2.54, 1.26, -1.42], t);
    s.cameraTarget = [-1.64, 1.18, -2.08];
    s.fov = 45;
    s.focusTarget = [-1.66, 1.28, -2.08];
    s.grendelBoltLocked = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showPillowFootprintTrail = true;
    s.showRaka = true;
    s.rakaPoseId = frame < 2462 ? 'recoil-shock' : 'dread-freeze';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    // Rapid panicked darts glancing behind shoulder toward dark corner on racing heartbeat (f2419)!
    const s20Stops: Array<[number, number, number]> = [
      [2417, -0.88, 0.16],
      [2436, 0.84, -0.06],
      [2452, -0.92, 0.2],
      [2472, 0.78, -0.1],
      [2486, -0.9, 0.14],
      [2508, -0.85, 0.22],
      [2527, -0.85, 0.22],
    ];
    let ex = -0.88;
    let ey = 0.16;
    for (let i = 0; i < s20Stops.length - 1; i++) {
      const [f0, x0, y0] = s20Stops[i];
      const [f1, x1, y1] = s20Stops[i + 1];
      if (frame >= f0 && frame < f1) {
        const snap = easeOutCubic(spanT(frame, f0, f0 + 3));
        ex = lerp(x0, x1, snap);
        ey = lerp(y0, y1, snap);
        break;
      }
    }
    s.eyeLookOffset = [ex, ey];
    s.eyePupilScale = 0.7;
    s.eyeJitterAmp = 0.06;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => {
      const env = computeShockRecoilEnvelope(f, 2418, {
        attackFrames: 2,
        holdFrames: 8,
        decayFrames: 22,
      });
      return {
        position: [-1.66, 0, -2.08],
        yawRad: -1.1,
        recoilLeanRad: -0.08 * env,
        recoilStepX: -0.06 * env,
        fearShiverAmp: f < 2472 ? 0.0075 : 0.0038,
      };
    };
    return s;
  }

  // S21: f2527..f2627 — N19 Frantic Grab for Brass Grendel Unlock
  if (frame < 2628) {
    const t = smooth(spanT(frame, 2527, 2627));
    applyBedroomPalette(s, 0.2, 2.0);
    s.shotId = 'V2_S21_wave3_frantic_grendel';
    s.cameraPos = lerp3([-1.78, 1.18, -1.24], [-1.6, 1.17, -1.3], t);
    s.cameraTarget = [-0.99, 1.14, -1.44];
    s.fov = 44;
    s.focusTarget = [-1.01, 1.15, -1.46];
    s.worldFocusRange = 0.85;
    s.keyDirIntensity = 0.88;
    s.keyDirColor = '#D6BA8A';
    s.grendelBoltLocked = 1 - easeOutCubic(spanT(frame, 2602, 2624));
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showPillowFootprintTrail = true;
    s.vignetteMode = 'macro';
    return s;
  }

  // === CLIMAX RAPID CUT BURST (f2628..f2734, N20a/b/c) ===
  // S22: f2628..f2647 (20f) — Grendel Rips Open / Recoil Flash
  if (frame < 2648) {
    applyBedroomPalette(s, 0.0, 1.3);
    s.shotId = 'V2_S22_rapid_recoil';
    s.cameraPos = [-2.42, 1.22, -1.42];
    s.cameraTarget = [-1.56, 1.12, -2.06];
    s.fov = 44;
    s.focusTarget = [-1.6, 1.18, -2.08];
    s.grendelBoltLocked = 0.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false; // 100% empty from here onward!
    s.showRaka = true;
    s.rakaPoseId = 'recoil-shock';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    s.getRakaPoseAtFrame = (): FlatSpritePoseState => ({
      position: [-1.64, 0, -2.08],
      yawRad: -1.06,
      recoilLeanRad: -0.09,
      fearShiverAmp: 0.009,
    });
    s.grainOpacity = 0.16;
    return s;
  }

  // S23: f2648..f2665 (18f) — Dark Corridor Sickly Fluorescent Strobe
  if (frame < 2666) {
    s.shotId = 'V2_S23_rapid_corridor_strobe';
    s.cameraPos = [0.22, 1.4, 1.12];
    s.cameraTarget = [-0.04, 0.96, -4.1];
    s.fov = 48;
    s.focusTarget = [0.0, 1.0, -3.5];
    const strobe = (frame - 2648) % 4 < 2;
    applyDimCorridor(s, frame);
    if (!strobe) s.overheadFlicker = 0.05;
    s.horrorFlashOpacity = frame === 2648 ? 0.16 : strobe ? 0.07 : 0;
    s.cameraShakeAmp = 0.024;
    if (strobe) {
      s.entityMode = 'doorway';
      s.entityVariant = 'loom';
      s.entityHeightMeters = 2.48;
      s.entityPos = [0.0, 0, -6.95];
      s.entityOpacity = 0.9;
    } else {
      s.entityMode = 'off';
    }
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.door02FgOpenYaw = 0.85;
    s.dustCount = 14;
    s.dustOpacity = 0.11;
    s.grainOpacity = 0.18;
    return s;
  }

  // S24: f2666..f2685 (20f) — EMPTY SHOE_RACK_END (both shelves AND under-rack floor gap 100% empty!)
  if (frame < 2686) {
    s.shotId = 'V2_S24_rapid_empty_rack';
    s.cameraPos = [-0.2, 0.44, -4.28];
    s.cameraTarget = [0.68, 0.16, -5.56];
    s.fov = 46;
    s.focusTarget = [0.68, 0.12, -5.52];
    applyDimCorridor(s, frame);
    s.rackVisibilityFillIntensity = 0.88;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.dustCount = 8;
    s.dustOpacity = 0.1;
    s.vignetteMode = 'macro';
    s.grainOpacity = 0.16;
    return s;
  }

  // S25: f2686..f2703 (18f) — Empty Icy-Blue Barred Window
  if (frame < 2704) {
    applyWindowPalette(s);
    s.shotId = 'V2_S25_rapid_empty_window';
    s.cameraPos = [0.02, 1.44, -4.75];
    s.cameraTarget = [0.0, 1.56, -8.55];
    s.fov = 44;
    s.focusTarget = [0.0, 1.56, -8.35];
    s.showSpareRackSlippers = false;
    s.entityMode = 'off';
    s.grainOpacity = 0.17;
    return s;
  }

  // S26: f2704..f2721 (18f) — Flash of Wet Footprints Heading to Pillow!
  if (frame < 2722) {
    applyBedroomPalette(s, 0.0, 1.72);
    s.shotId = 'V2_S26_rapid_pillow_footprints';
    s.cameraPos = [-1.62, 1.02, -0.96];
    s.cameraTarget = [-2.74, 0.06, -1.86];
    s.fov = 52;
    s.focusTarget = [-2.72, 0.04, -1.72];
    s.grendelBoltLocked = 0.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showExtraSandalBesideBed = true;
    s.showPillowFootprintTrail = true;
    s.vignetteMode = 'macro';
    s.grainOpacity = 0.17;
    return s;
  }

  // S27: f2722..f2734 (13f) — Half-Shadow Climax as Door 04 Cracks Open (frozen pinpoint glare!)
  if (frame < EP1_V2_SILENCE_DROP_START) {
    const t = smooth(spanT(frame, 2722, EP1_V2_SILENCE_DROP_START - 1));
    applyBedroomPalette(s, 0.0, 1.32);
    s.shotId = 'V2_S27_rapid_half_shadow';
    s.cameraPos = lerp3([-2.22, 1.24, -1.32], [-2.12, 1.26, -1.36], t);
    s.cameraTarget = [-1.58, 1.26, -2.08];
    s.fov = 40;
    s.focusTarget = [-1.58, 1.32, -2.08];
    s.grendelBoltLocked = 0.0;
    s.door04OpenYaw = lerp(0.0, -0.18, t);
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showExtraSandalBesideBed = true;
    s.showPillowFootprintTrail = true;
    s.showRaka = true;
    s.rakaPoseId = 'half-shadow-climax';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    const glareSnap = easeOutCubic(spanT(frame, 2722, 2726));
    s.eyeLookOffset = [lerp(0.25, 0.92, glareSnap), -0.05];
    s.eyePupilScale = 0.66;
    s.eyeJitterAmp = 0.036;
    s.getRakaPoseAtFrame = (): FlatSpritePoseState => ({
      position: [-1.58, 0, -2.08],
      yawRad: -0.78,
      fearShiverAmp: 0.004,
    });
    return s;
  }

  // === LOCKED 36f TOTAL SILENCE DROP (f2735..f2770, ZERO CAPTIONS!) ===
  if (frame < EP1_V2_SILENCE_DROP_END) {
    const t = smooth(spanT(frame, EP1_V2_SILENCE_DROP_START, EP1_V2_SILENCE_DROP_END - 1));
    applyBedroomPalette(s, 0.0, 0.9);
    s.shotId = 'V2_S28_silence_drop_door_open';
    s.cameraPos = lerp3([-0.88, 1.32, -1.48], [-0.14, 1.34, -1.56], t);
    s.cameraTarget = lerp3([0.16, 1.08, -5.85], [0.02, 1.06, -6.35], t);
    s.fov = 52;
    s.focusTarget = [0.05, 1.04, -5.6];
    s.worldFocusRange = 4.2;
    s.door04OpenYaw = lerp(-0.55, -1.24, t);
    s.grendelBoltLocked = 0.0;
    applyDimCorridor(s, frame);
    s.showDoorGapLight = false;
    s.showDoorGapFootBlockerMeshes = false;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.rakaSandalOutsideFlipX = true; // pointing outward toward stairs
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false; // 100% empty!
    s.showExtraSandalBesideBed = true;
    s.showPillowFootprintTrail = true;
    s.dustCount = 12;
    s.dustOpacity = 0.1;
    s.grainOpacity = 0.09;
    s.scratchOpacity = 0.04;
    s.vignetteMode = 'peephole';
    return s;
  }

  // === REVEAL & CHILLING ENDING (f2771..f3469, N21..N24) ===
  // S29a: f2771..f2848 — N21a Empty Doorway Tilting Down to Raka's Sandals
  if (frame < 2849) {
    const t = smooth(spanT(frame, 2771, 2848));
    s.shotId = 'V2_S29a_reveal_outside_tilt';
    s.cameraPos = lerp3([0.66, 1.02, -0.28], [0.58, 0.56, -0.58], t);
    s.cameraTarget = lerp3([-0.6, 0.42, -1.8], [-0.54, 0.02, -1.88], t);
    s.fov = 50;
    s.focusTarget = [-0.52, 0.04, -1.9];
    s.worldFocusRange = 1.65;
    s.door04OpenYaw = -1.05;
    s.showDoorGapLight = false;
    s.door02FgOpenYaw = 0.0;
    applyDimCorridor(s, frame);
    s.door04MacroFillIntensity = 0.85;
    s.cameraShakeAmp =
      frame < 2779 ? 0.009 * (1 - (frame - 2771) / 8) : 0;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.rakaSandalOutsideFlipX = true;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showExtraSandalBesideBed = true;
    s.showPillowFootprintTrail = true;
    s.dustCount = 10;
    s.dustOpacity = 0.1;
    s.vignetteMode = 'corridor';
    return s;
  }

  // S29b: f2849..f2937 — N21b/c Tight Macro Navy Sandals Pointing OUTWARD
  if (frame < 2938) {
    const t = smooth(spanT(frame, 2849, 2937));
    s.shotId = 'V2_S29b_reveal_navy_outward';
    s.cameraPos = lerp3([0.52, 0.56, -0.82], [0.4, 0.48, -0.96], t);
    s.cameraTarget = [-0.52, 0.02, -1.9];
    s.fov = 46;
    s.focusTarget = [-0.52, 0.02, -1.9];
    s.worldFocusRange = 1.1;
    s.bokehScale = 2.6;
    s.door04OpenYaw = -1.1;
    s.showDoorGapLight = false;
    s.door02FgOpenYaw = 0.0;
    applyDimCorridor(s, frame);
    s.door04MacroFillIntensity = 0.96;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.rakaSandalOutsideFlipX = true;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showExtraSandalBesideBed = true;
    s.showPillowFootprintTrail = true;
    s.dustCount = 8;
    s.dustOpacity = 0.1;
    s.vignetteMode = 'macro';
    return s;
  }

  // S30a: f2938..f3059 — N22a/b Dusty Green Sandals Flush Inside Beside Mattress
  if (frame < 3060) {
    const t = smooth(spanT(frame, 2938, 3059));
    applyBedroomPalette(s, 0.0, 1.66);
    s.shotId = 'V2_S30a_reveal_green_inside';
    s.cameraPos = lerp3([-1.24, 0.96, -1.08], [-1.38, 0.82, -1.22], t);
    s.cameraTarget = lerp3([-2.02, 0.04, -2.02], [-2.08, 0.01, -2.04], t);
    s.fov = 50;
    s.focusTarget = [-2.08, 0.02, -2.04];
    s.worldFocusRange = 1.25;
    s.bokehScale = 2.5;
    s.door04OpenYaw = -1.1;
    s.showDoorGapLight = false;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.rakaSandalOutsideFlipX = true;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showExtraSandalBesideBed = true;
    s.showPillowFootprintTrail = true;
    s.dustCount = 8;
    s.dustOpacity = 0.12;
    s.vignetteMode = 'macro';
    return s;
  }

  // S30b: f3060..f3172 — N22c Wet Bare-Footprint Trail Leading Right Up to Pillow!
  if (frame < 3173) {
    const t = smooth(spanT(frame, 3060, 3172));
    applyBedroomPalette(s, 0.0, 1.72);
    s.shotId = 'V2_S30b_reveal_pillow_trail';
    s.cameraPos = lerp3([-1.56, 1.18, -0.78], [-2.08, 1.08, -0.74], t);
    s.cameraTarget = lerp3([-2.52, 0.06, -1.86], [-3.18, 0.18, -2.28], t);
    s.fov = 50;
    s.focusTarget = lerp3([-2.62, 0.04, -1.74], [-3.22, 0.24, -2.42], t);
    s.worldFocusRange = 1.4;
    s.bokehScale = 2.4;
    s.door04OpenYaw = -1.1;
    s.showDoorGapLight = false;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.rakaSandalOutsideFlipX = true;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showExtraSandalBesideBed = true;
    s.showPillowFootprintTrail = true;
    // Looming horror shadow behind headboard blinks out cleanly on SFX_REVEAL_DROP (f3145..f3146)
    if (frame < 3146) {
      s.entityMode = 'doorway';
      s.entityVariant = 'loom';
      s.entityHeightMeters = 2.34;
      s.entityYawRad = 0.65;
      s.entityOpacity = lerp(0.46, 0.08, smooth(spanT(frame, 3090, 3146)));
      s.entityPos = [-3.46, 0.0, -2.85];
    }
    s.vignetteMode = 'macro';
    return s;
  }

  // S31: f3173..f3356 — N23 Haunting Pull-Back Past Half-Shadow Raka + Open Stairs Shadow
  if (frame < 3357) {
    const t = smooth(spanT(frame, 3173, 3356));
    applyBedroomPalette(s, 0.0, 1.38);
    s.shotId = 'V2_S31_haunting_pullback';
    s.cameraPos = lerp3([-3.06, 1.34, -0.78], [-3.38, 1.4, -0.74], t);
    s.cameraTarget = lerp3([-1.62, 0.94, -2.0], [-1.48, 0.92, -2.02], t);
    s.fov = 60;
    s.focusTarget = [-1.88, 1.04, -2.0];
    s.worldFocusRange = 2.8;
    s.door04OpenYaw = -1.1;
    s.showDoorGapLight = false;
    s.kelirBacklightIntensity = 0.0;
    s.endWindowMistIntensity = 0.34;
    s.overheadFlicker = 0.4;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.rakaSandalOutsideFlipX = true;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showExtraSandalBesideBed = true;
    s.showPillowFootprintTrail = true;
    s.showRaka = true;
    s.rakaPoseId = 'half-shadow-climax';
    s.rakaFlipX = false;
    s.rakaDisableShadows = false;
    s.rakaCastDirectionalShadow = false;
    s.rakaLagFrames = 7;
    s.rakaShadowHeadTiltRad = 0.28;
    s.rakaShadowDirectionXZ = [1.0, 0.22];
    s.rakaShadowLengthScale = 1.48;
    s.rakaShadowOpacity = 0.88;
    s.eyeLookOffset = [-0.55, 0.08];
    s.eyePupilScale = 0.82;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => ({
      position: [-1.88, 0, -2.02],
      yawRad: -0.92,
      tiltZRad: Math.sin(f * 0.06) * 0.008,
    });
    s.vignetteMode = 'peephole';
    return s;
  }

  // S32: f3357..f3469 — N24 Final Warning Close-Up w/ chilling slow fourth-wall eye lock into camera!
  const t = smooth(spanT(frame, 3357, EP1_V2_END_CARD_START - 1));
  applyBedroomPalette(s, 0.0, lerp(1.38, 0.48, t));
  s.shotId = 'V2_S32_final_warning_fade';
  s.cameraPos = lerp3([-1.4, 1.26, -0.78], [-1.52, 1.27, -0.98], t);
  s.cameraTarget = [-1.96, 1.22, -1.92];
  s.fov = 44;
  s.focusTarget = [-1.96, 1.32, -1.92];
  s.door04OpenYaw = -1.1;
  s.showDoorGapLight = false;
  s.kelirBacklightIntensity = 0.0;
  s.endWindowMistIntensity = lerp(0.32, 0.14, t);
  s.overheadFlicker = lerp(0.38, 0.12, t);
  s.showExtraSandalOutside = false;
  s.showRakaSandalOutside = true;
  s.rakaSandalOutsideFlipX = true;
  s.showExtraSandalOnRack = false;
  s.showSpareRackSlippers = false;
  s.showExtraSandalBesideBed = true;
  s.showPillowFootprintTrail = true;
  s.showRaka = true;
  s.rakaPoseId = 'half-shadow-climax';
  s.rakaFlipX = false;
  s.rakaDisableShadows = true;
  s.rakaCastDirectionalShadow = false;
  // Bone-chilling slow gaze shift from off-axis dark corner -> DEAD-CENTER [0,0] camera eye contact!
  const lockT = smooth(spanT(frame, 3374, 3432));
  s.eyeLookOffset = [lerp(-0.78, 0.0, lockT), lerp(0.14, 0.0, lockT)];
  s.eyePupilScale = lerp(0.94, 0.68, lockT);
  s.eyeJitterAmp = lerp(0.015, 0.0, lockT);
  s.getRakaPoseAtFrame = (): FlatSpritePoseState => ({
    position: [-1.96, 0, -1.92],
    yawRad: 0.42,
    fearShiverAmp: 0.0018,
  });
  // Towering shadow emerges silently behind Raka's shoulder on final sting (f3375..f3443)
  if (frame >= 3375) {
    s.entityMode = 'doorway';
    s.entityVariant = 'loom';
    s.entityHeightMeters = 2.42;
    s.entityPos = [-2.58, 0, -1.56];
    s.entityYawRad = 0.92;
    s.entityOpacity = smooth(spanT(frame, 3375, 3440)) * 0.68;
  }
  s.vignetteMode = 'peephole';
  s.fadeToBlackOpacity = smooth(spanT(frame, 3444, EP1_V2_END_CARD_START - 1));
  return s;
}
