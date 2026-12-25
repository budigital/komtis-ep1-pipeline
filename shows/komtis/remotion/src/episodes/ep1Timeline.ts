import {
  computeShockRecoilEnvelope,
  FlatSpritePoseState,
} from '../sprites/FlatSprite25D';
import { RakaPoseId } from '../sprites/ep1SpriteManifest';
import { TorchlightVignetteMode } from '../overlays/HorrorOverlays';
import { getDeterministicBulbFlicker } from '../sets/KosanModularSet';

export const EP1_TOTAL_FRAMES = 3460;
export const EP1_END_CARD_START = 3388;
export const EP1_END_CARD_DURATION = 72;
export const EP1_SILENCE_DROP_START = 2793;
export const EP1_SILENCE_DROP_END = 2829; // exclusive (36f = 1.500s)

export interface Ep1FrameState {
  shotId: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  fov: number;
  focusTarget: [number, number, number];
  worldFocusRange: number;
  bokehScale: number;
  bgColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientIntensity: number;
  ambientColor: string;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  keyDirIntensity: number;
  keyDirColor: string;
  keyDirPos: [number, number, number];
  rimDirIntensity: number;
  rimDirColor: string;
  kelirBacklightIntensity: number;
  overheadFlicker: number;
  endWindowMistIntensity: number;
  bedroomLampIntensity: number;
  bedroomInteriorFillScale: number;
  door02FgOpenYaw: number;
  door04OpenYaw: number;
  grendelBoltLocked: number;
  door04HandleTiltRad?: number;
  showPillowFootprintTrail?: boolean;
  doorGapLightIntensity: number;
  showDoorGapLight: boolean;
  showDoorGapFootBlockerMeshes: boolean;
  footBlockersProgress: number;
  showExtraSandalOutside: boolean;
  showRakaSandalOutside: boolean;
  extraSandalOutsideFlipX: boolean;
  rakaSandalOutsideFlipX: boolean;
  showExtraSandalOnRack: boolean;
  extraSandalOnRackPlacement?: 'shelf' | 'under-rack-crooked';
  extraSandalUnderRackPos?: [number, number, number];
  extraSandalUnderRackRotY?: number;
  darkHallwayMode?: boolean;
  rackVisibilityFillIntensity?: number;
  showSpareRackSlippers: boolean;
  showExtraSandalBesideBed: boolean;
  door04MacroFillIntensity: number;
  sandalTiltXRad: number;
  // Raka hero 2.5D sprite
  showRaka: boolean;
  rakaPoseId: RakaPoseId;
  rakaFlipX: boolean;
  rakaOpacity: number;
  rakaLagFrames: number;
  rakaShadowHeadTiltRad: number;
  rakaShadowDirectionXZ: [number, number];
  rakaShadowLengthScale: number;
  rakaShadowOpacity: number;
  rakaDisableShadows: boolean;
  rakaCastDirectionalShadow: boolean;
  getRakaPoseAtFrame: (f: number) => FlatSpritePoseState;
  // Optional dynamic eye animation inside Raka's hollow black eye sockets (Ep 1 v2+)
  enableDynamicEyes?: boolean;
  eyeLookOffset?: [number, number];
  eyePupilScale?: number;
  eyeJitterAmp?: number;
  // Mist / looming horror entity
  entityMode: 'window' | 'doorway' | 'off';
  entityVariant?: 'mist' | 'loom';
  entityHeightMeters?: number;
  entityYawRad?: number;
  entityFlipX?: boolean;
  entityOpacity: number;
  entityPos: [number, number, number];
  // Optional sliding green sandal kick prop (strictly floor-grounded y=0)
  slidingExtraSandalPos?: [number, number, number] | null;
  slidingExtraSandalRotY?: number;
  // Optional subtle deterministic dread impact FX (zero flicker spam)
  cameraShakeAmp?: number;
  horrorFlashOpacity?: number;
  // VFX & Overlays
  dustColor: string;
  dustZMin: number;
  dustZMax: number;
  dustCount: number;
  dustOpacity: number;
  vignetteMode: TorchlightVignetteMode;
  vignetteCenterX: number;
  vignetteCenterY: number;
  grainOpacity: number;
  scratchOpacity: number;
  fadeToBlackOpacity: number;
}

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
    shotId: 'S01',
    cameraPos: [0.24, 1.44, 1.75],
    cameraTarget: [-0.04, 0.96, -3.55],
    fov: 45,
    focusTarget: [0.0, 1.0, -2.5],
    worldFocusRange: 2.3,
    bokehScale: 2.5,
    bgColor: '#191618',
    fogColor: '#292420',
    fogNear: 3.1,
    fogFar: 13.8,
    ambientIntensity: 0.28,
    ambientColor: '#7A7063',
    hemiSky: '#CFA878',
    hemiGround: '#2A2D34',
    hemiIntensity: 0.48,
    keyDirIntensity: 1.24,
    keyDirColor: '#FFB966',
    keyDirPos: [0.45, 2.55, -5.8],
    rimDirIntensity: 0.46,
    rimDirColor: '#6E8DB0',
    kelirBacklightIntensity: 1.18,
    overheadFlicker: getDeterministicBulbFlicker(frame, 17) * 0.72,
    endWindowMistIntensity: 0.35,
    bedroomLampIntensity: 0.0,
    bedroomInteriorFillScale: 1.0,
    door02FgOpenYaw: 0.85,
    door04OpenYaw: 0.0,
    grendelBoltLocked: 0.0,
    doorGapLightIntensity: 1.0,
    showDoorGapLight: true,
    showDoorGapFootBlockerMeshes: false, // strictly off on exterior corridor shots!
    footBlockersProgress: 0.0,
    showExtraSandalOutside: true,
    showRakaSandalOutside: true,
    extraSandalOutsideFlipX: true, // mirror so green toes point INWARD toward Door 04 (-X)
    rakaSandalOutsideFlipX: false, // native navy toes point INWARD toward Door 04 (-X)
    showExtraSandalOnRack: false,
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
    entityMode: 'off',
    entityOpacity: 0.84,
    entityPos: [0.06, 0, -7.85],
    dustColor: '#DFC191',
    dustZMin: -6.6,
    dustZMax: -1.8,
    dustCount: 22,
    dustOpacity: 0.14,
    vignetteMode: 'peephole',
    vignetteCenterX: 50,
    vignetteCenterY: 50,
    grainOpacity: 0.12,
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

function applyWindowPalette(s: Ep1FrameState): void {
  s.bgColor = '#111A26';
  s.fogColor = '#202E40';
  s.fogNear = 2.1;
  s.fogFar = 11.2;
  s.ambientIntensity = 0.28;
  s.ambientColor = '#526C8A';
  s.hemiSky = '#7898B8';
  s.hemiGround = '#1C222A';
  s.hemiIntensity = 0.5;
  s.keyDirIntensity = 0.55;
  s.keyDirColor = '#7AA2CA';
  s.kelirBacklightIntensity = 0.0; // strictly ZERO amber veil on icy-blue window!
  s.overheadFlicker = 0.12;
  s.endWindowMistIntensity = 1.62;
  s.showDoorGapLight = false;
  s.dustColor = '#8FAAC4';
  s.dustZMin = -8.4;
  s.dustZMax = -5.2;
  s.dustCount = 16;
  s.dustOpacity = 0.13;
  s.vignetteMode = 'window';
  s.vignetteCenterY = 46;
}

/**
 * Resolves exact deterministic 3D/2.5D scene state for every frame f0..f3459 (3,460f @ 24 fps).
 * Synced strictly to shows/komtis/audio/ep1/audio-timing.json.
 */
export function resolveEp1StateAtFrame(rawFrame: number): Ep1FrameState {
  const frame = Math.max(0, Math.min(EP1_TOTAL_FRAMES - 1, rawFrame));
  const s = makeBaseState(frame);

  // === SHOT 01: f0..f107 (4.5s) — Cold Hook Corridor 3/4 Establishing Push-In (N01a f6..104) ===
  if (frame < 108) {
    const t = smooth(spanT(frame, 0, 107));
    s.shotId = 'S01_cold_hook_corridor';
    s.cameraPos = lerp3([0.24, 1.42, 2.38], [0.16, 1.38, 1.18], t);
    s.cameraTarget = lerp3([-0.08, 0.96, -3.6], [-0.14, 0.88, -3.8], t);
    s.fov = 46;
    s.focusTarget = [-0.25, 0.72, -1.9];
    s.worldFocusRange = 3.2;
    s.door02FgOpenYaw = 0.85;
    s.door04MacroFillIntensity = 0.55;
    s.kelirBacklightIntensity = 1.12;
    s.overheadFlicker = getDeterministicBulbFlicker(frame, 4) * 0.66;
    s.entityMode = 'doorway';
    s.entityOpacity = 0.58;
    s.entityPos = [0.34, 0, -6.42];
    s.vignetteMode = 'peephole';
    return s;
  }

  // === SHOT 02: f108..f206 (4.1s) — N01b Bridge: Tight Door 04 Low Sandal Macro (INWARD) ===
  if (frame < 207) {
    const t = smooth(spanT(frame, 108, 206));
    s.shotId = 'S02_door04_sandal_macro';
    s.cameraPos = lerp3([0.66, 0.64, -0.22], [0.56, 0.54, -0.46], t);
    s.cameraTarget = lerp3([-0.62, 0.12, -1.72], [-0.6, 0.06, -1.74], t);
    s.fov = 50;
    s.focusTarget = [-0.55, 0.02, -1.74];
    s.worldFocusRange = 1.4;
    s.bokehScale = 2.6;
    s.door02FgOpenYaw = 0.0;
    s.kelirBacklightIntensity = 0.94;
    s.overheadFlicker = 0.78;
    s.door04MacroFillIntensity = 0.96;
    s.sandalTiltXRad = -Math.PI / 2;
    s.dustCount = 8;
    s.dustOpacity = 0.12;
    s.vignetteMode = 'macro';
    return s;
  }

  // === SHOT 03: f207..f318 (4.7s) — N02 Tilt-Up to Door Plate 04 & Latch (SFX_BULB_TICK f316..321) ===
  if (frame < 319) {
    const t = smooth(spanT(frame, 207, 318));
    s.shotId = 'S03_door04_plate_tilt';
    s.cameraPos = lerp3([0.62, 0.54, -0.66], [0.58, 1.32, -0.78], t);
    s.cameraTarget = lerp3([-0.82, 0.34, -1.72], [-0.92, 1.28, -1.72], t);
    s.fov = 48;
    s.focusTarget = [-0.92, lerp(0.45, 1.38, t), -1.72];
    s.worldFocusRange = 1.65;
    s.door02FgOpenYaw = 0.0;
    s.door04MacroFillIntensity = 0.75;
    s.kelirBacklightIntensity = 0.96;
    const isTick = frame >= 314 && frame <= 318;
    s.overheadFlicker = isTick ? 0.18 : 0.74 + Math.sin(frame * 0.22) * 0.04;
    s.vignetteMode = 'macro';
    return s;
  }

  // === SHOT 04: f319..f474 (6.5s) — N03 Smooth Grounded Walk-In (zero pop-in, SFX_STEPS_CORRIDOR f329..378) ===
  if (frame < 475) {
    const t = smooth(spanT(frame, 319, 474));
    s.shotId = 'S04_raka_walk_in';
    s.cameraPos = lerp3([0.36, 1.38, 1.56], [0.28, 1.36, 1.18], t);
    s.cameraTarget = lerp3([-0.14, 0.98, -2.55], [-0.22, 0.92, -2.45], t);
    s.fov = 46;
    s.focusTarget = [-0.14, 0.96, -1.55];
    s.worldFocusRange = 2.6;
    s.door02FgOpenYaw = 0.85;
    s.door04MacroFillIntensity = 0.65;
    s.kelirBacklightIntensity = 1.08;
    s.overheadFlicker = getDeterministicBulbFlicker(frame, 29) * 0.64;
    s.showRaka = true;
    // Walks in smoothly from behind FG right-side corridor edge/pillar area into mid corridor by f382
    s.rakaPoseId = frame < 382 ? 'walk-cautious' : 'stand-glance';
    s.rakaFlipX = true; // face left toward Door 04 (-X)
    s.rakaLagFrames = 6;
    s.rakaShadowHeadTiltRad = 0.08;
    s.rakaShadowDirectionXZ = [-0.1, 1.0];
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => {
      const wt = easeOutCubic(spanT(f, 319, 382));
      const walking = f >= 319 && f < 382;
      return {
        position: [lerp(0.68, -0.06, wt), 0, lerp(-0.18, -1.48, wt)],
        yawRad: lerp(0.28, -0.18, wt),
        tiltZRad: walking ? walkSwayTilt(f, 0.03, 0.44) : Math.sin(f * 0.09) * 0.006,
      };
    };
    s.vignetteMode = 'peephole';
    return s;
  }

  // === SHOT 05: f475..f614 (5.8s) — N04 OTS Past Raka Down at Both Sandals ===
  if (frame < 615) {
    const t = smooth(spanT(frame, 475, 614));
    s.shotId = 'S05_ots_raka_sandals';
    s.cameraPos = lerp3([0.62, 1.42, 0.36], [0.56, 1.36, 0.14], t);
    s.cameraTarget = lerp3([-0.32, 0.74, -1.72], [-0.36, 0.68, -1.72], t);
    s.fov = 54;
    s.focusTarget = [-0.42, 0.45, -1.7];
    s.worldFocusRange = 2.2;
    s.door02FgOpenYaw = 0.0;
    s.door04MacroFillIntensity = 0.95;
    s.kelirBacklightIntensity = 0.96;
    s.overheadFlicker = 0.72;
    s.sandalTiltXRad = -Math.PI / 2;
    s.showRaka = true;
    s.rakaPoseId = 'stand-glance';
    s.rakaFlipX = true; // looking toward Door 04 (-X)
    s.rakaLagFrames = 0;
    s.rakaShadowDirectionXZ = [0.05, 1.0];
    s.rakaShadowOpacity = 0.76;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => ({
      position: [0.08, 0, -1.66],
      yawRad: -0.22,
      tiltZRad: Math.sin(f * 0.08) * 0.008,
    });
    s.vignetteMode = 'corridor';
    return s;
  }

  // === SHOT 06: f615..f765 (6.3s) — N05 Tight Macro on Dusty Green Extra Sandal (SFX_WOOD_CREAK f623..636) ===
  if (frame < 766) {
    const t = smooth(spanT(frame, 615, 765));
    s.shotId = 'S06_green_sandal_closeup';
    s.cameraPos = lerp3([0.22, 0.42, -0.82], [0.1, 0.35, -0.98], t);
    s.cameraTarget = lerp3([-0.58, 0.04, -1.58], [-0.6, 0.01, -1.58], t);
    s.fov = 44;
    s.focusTarget = [-0.58, 0.02, -1.58];
    s.worldFocusRange = 0.85;
    s.bokehScale = 2.6;
    s.door02FgOpenYaw = 0.0;
    s.showRaka = false;
    s.door04MacroFillIntensity = 0.96;
    s.kelirBacklightIntensity = 0.9;
    s.overheadFlicker = 0.68;
    s.sandalTiltXRad = -Math.PI / 2;
    s.dustZMin = -2.4;
    s.dustZMax = -1.6;
    s.dustCount = 8;
    s.dustOpacity = 0.12;
    s.vignetteMode = 'macro';
    return s;
  }

  // === SHOT 07: f766..f883 (4.9s) — N06 HIDDEN EASTER EGG: Barred End Window (kelir=0.0, vanish f876!) ===
  if (frame < 884) {
    const t = smooth(spanT(frame, 766, 883));
    applyWindowPalette(s);
    s.shotId = 'S07_easter_egg_window';
    s.cameraPos = lerp3([0.1, 1.38, -4.15], [0.04, 1.44, -4.65], t);
    s.cameraTarget = [0.0, 1.54, -8.55];
    s.fov = 46;
    s.focusTarget = [0.0, 1.56, -8.15];
    s.worldFocusRange = 2.0;
    s.showRaka = false;
    s.showExtraSandalOutside = true;
    s.showRakaSandalOutside = true;
    // Hard fluorescent flicker EXACTLY on SFX_EASTER_EGG_FLICKER (f875..f880)
    const flickHard = frame === 875 || frame === 877 || frame === 879;
    s.overheadFlicker = flickHard ? 0.98 : 0.09;
    s.endWindowMistIntensity = flickHard ? 0.72 : 1.62;
    // Entity stands silently behind iron bars f766..f875, vanishes cleanly at f876!
    if (frame < 876) {
      s.entityMode = 'window';
      s.entityOpacity = 0.8;
      s.entityPos = [0.06, 0, -7.88];
    } else {
      s.entityMode = 'off';
    }
    return s;
  }

  // === SHOT 08: f884..f1008 (5.2s) — N07 LAGGING SHADOW BEAT #1 (6f lag, opposite head tilt!) ===
  if (frame < 1009) {
    const t = smooth(spanT(frame, 884, 1008));
    s.shotId = 'S08_lagging_shadow_corridor';
    s.cameraPos = lerp3([0.24, 1.34, 0.92], [0.22, 1.3, 0.36], t);
    s.cameraTarget = [-0.26, 0.78, -2.55];
    s.fov = 48;
    s.focusTarget = [-0.14, 0.76, -2.05];
    s.worldFocusRange = 2.8;
    s.door02FgOpenYaw = 0.85;
    s.kelirBacklightIntensity = 1.05; // dimmed amber lets lagging shadow dominate!
    s.overheadFlicker = getDeterministicBulbFlicker(frame, 61) * 0.54;
    s.door04MacroFillIntensity = 0.5;
    // Door 04 swings open f946..982 and closes sharply at f1001..1006 (SFX_DOOR_CLOSE_N1!)
    const doorSwing =
      frame < 946
        ? 0
        : frame < 974
          ? lerp(0, -0.78, smooth(spanT(frame, 946, 974)))
          : lerp(-0.78, 0, easeOutCubic(spanT(frame, 982, 1005)));
    s.door04OpenYaw = doorSwing;
    // Raka visible until f986 (steps into open Door 04 behind the frame edge, zero pop-in!)
    s.showRaka = frame < 988;
    s.rakaPoseId = frame < 964 ? 'stand-glance' : 'walk-cautious';
    s.rakaFlipX = true; // face left toward Door 04
    s.rakaLagFrames = 6; // SIGNATURE 6f LAGGING SHADOW!
    s.rakaShadowHeadTiltRad = 0.3; // noticeably tilted opposite way on the floor!
    s.rakaShadowDirectionXZ = [0.06, 1.0];
    s.rakaShadowLengthScale = 1.48;
    s.rakaShadowOpacity = 0.9;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => {
      // Gentle lean toward keyhole around f898..950 so 6f lag physically separates body & floor shadow at f942!
      const reach = smooth(spanT(f, 898, 946)) * (1 - smooth(spanT(f, 956, 970)));
      const enter = smooth(spanT(f, 964, 988));
      return {
        position: [lerp(-0.08, -0.26, reach) - enter * 0.62, 0, lerp(-1.82, -1.78, reach)],
        yawRad: -0.14,
        tiltZRad: -0.07 * reach + (f >= 964 ? walkSwayTilt(f, 0.025, 0.4) : 0),
      };
    };
    s.vignetteMode = 'peephole';
    return s;
  }

  // === SHOT 09: f1009..f1152 (6.0s) — N08 Night 2: Move Green Sandal to SHOE_RACK_END (SFX_SANDAL_NUDGE f1055..1071) ===
  if (frame < 1153) {
    const t = smooth(spanT(frame, 1009, 1152));
    s.shotId = 'S09_night2_shoe_rack';
    s.cameraPos = lerp3([0.1, 1.24, -1.62], [0.06, 1.12, -2.92], t);
    s.cameraTarget = lerp3([0.24, 0.78, -5.35], [0.36, 0.68, -5.55], t);
    s.fov = 50;
    s.focusTarget = [0.46, 0.56, -5.38];
    s.worldFocusRange = 2.8;
    s.bgColor = '#14171D';
    s.fogColor = '#212732';
    s.fogNear = 2.4;
    s.fogFar = 11.4;
    s.kelirBacklightIntensity = 0.88; // cooler dimmer Night 2
    s.overheadFlicker = getDeterministicBulbFlicker(frame, 97) * 0.46;
    s.door02FgOpenYaw = 0.0;
    s.showExtraSandalOutside = false; // Raka already picked it up on Night 2!
    s.showRakaSandalOutside = true;
    s.showExtraSandalOnRack = frame >= 1062; // lands cleanly on rack during SFX_SANDAL_NUDGE
    s.showRaka = true;
    s.rakaPoseId = frame < 1072 ? 'walk-cautious' : 'stand-glance';
    s.rakaFlipX = false; // facing right toward SHOE_RACK_END (+X)
    s.rakaLagFrames = 4;
    s.rakaShadowDirectionXZ = [-0.14, 1.0];
    s.rakaShadowOpacity = 0.82;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => {
      const wt = smooth(spanT(f, 1009, 1068));
      return {
        position: [lerp(-0.18, 0.16, wt), 0, lerp(-3.6, -5.08, wt)],
        yawRad: lerp(0.18, 0.28, wt),
        tiltZRad: f < 1072 ? walkSwayTilt(f, 0.025, 0.42) : 0,
      };
    };
    s.vignetteMode = 'corridor';
    return s;
  }

  // === SHOT 10: f1153..f1261 (4.5s) — N09 Inside Bedroom 04: Lock Brass Grendel (f1183..1189) + Switch Off (f1249) ===
  if (frame < 1262) {
    const t = smooth(spanT(frame, 1153, 1261));
    const lampOn = frame < 1249 ? 0.62 : lerp(0.62, 0.0, spanT(frame, 1249, 1252));
    applyBedroomPalette(s, lampOn, lampOn > 0.1 ? 1.35 : 0.95);
    s.shotId = 'S10_bedroom_lock_and_switch';
    s.cameraPos = lerp3([-2.42, 1.24, -1.68], [-2.05, 1.22, -1.56], t);
    s.cameraTarget = [-0.96, 1.08, -1.52];
    s.fov = 52;
    s.focusTarget = [-1.04, 1.12, -1.48];
    s.worldFocusRange = 1.65;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    // Brass grendel bolt slides LOCKED smoothly on SFX_GRENDEL_LOCK (f1182..1190)
    s.grendelBoltLocked = easeOutCubic(spanT(frame, 1181, 1190));
    s.showRaka = true;
    s.rakaPoseId = 'stand-glance';
    s.rakaFlipX = false; // facing Door 04 (+X)
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => ({
      position: [-1.52, 0, -2.06],
      yawRad: -1.12,
      tiltZRad: Math.sin(f * 0.08) * 0.006,
    });
    return s;
  }

  // === SHOT 11: f1262..f1404 (6.0s) — N10a/N10b OPEN LOOP TWIST: Floor Gap + Two Bare-Foot Shadows Glide IN ===
  if (frame < 1405) {
    const t = smooth(spanT(frame, 1262, 1404));
    applyBedroomPalette(s, 0.0, 0.85);
    s.shotId = 'S11_open_loop_floor_gap';
    s.cameraPos = lerp3([-2.38, 0.36, -1.82], [-1.92, 0.28, -1.78], t);
    s.cameraTarget = [-0.92, 0.14, -1.75];
    s.fov = 50;
    s.focusTarget = [-1.06, 0.06, -1.75];
    s.worldFocusRange = 1.25;
    s.bokehScale = 2.7;
    s.grendelBoltLocked = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    // Smooth glide-in (zero pop-in!) right before SFX_OPEN_LOOP_DROP (f1323..1368)
    s.footBlockersProgress = easeOutCubic(spanT(frame, 1300, 1326));
    const dropDim = frame >= 1323 ? 0.82 : 1.0;
    s.doorGapLightIntensity = dropDim;
    s.showRaka = false;
    s.vignetteMode = 'macro';
    s.vignetteCenterY = 54;
    return s;
  }

  // === SHOT 12: f1405..f1548 (6.0s) — N11 Reaction RECOIL-SHOCK -> DREAD-FREEZE ===
  if (frame < 1549) {
    const t = smooth(spanT(frame, 1405, 1548));
    applyBedroomPalette(s, 0.0, 1.15);
    s.shotId = 'S12_raka_recoil_shock';
    s.cameraPos = lerp3([-2.92, 1.2, -1.2], [-2.72, 1.22, -1.32], t);
    s.cameraTarget = [-1.68, 1.04, -2.06];
    s.fov = 52;
    s.focusTarget = [-1.72, 1.14, -2.08];
    s.worldFocusRange = 1.8;
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = true;
    // Sharp 1-frame recoil-shock cut on realization, settles to dread-freeze at f1446
    s.rakaPoseId = frame < 1446 ? 'recoil-shock' : 'dread-freeze';
    s.rakaFlipX = false; // facing Door 04 (+X)
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => {
      const env = computeShockRecoilEnvelope(f, 1407, {
        attackFrames: 2,
        holdFrames: 8,
        decayFrames: 22,
      });
      return {
        position: [-1.72, 0, -2.08],
        yawRad: -1.16,
        recoilLeanRad: -0.1 * env,
        recoilStepX: -0.09 * env,
        fearShiverAmp: f < 1460 ? 0.007 : 0.0025,
      };
    };
    return s;
  }

  // === SHOT 13: f1549..f1660 (4.7s) — N12 Undisturbed Shoe Rack Cutaway ===
  if (frame < 1661) {
    const t = smooth(spanT(frame, 1549, 1660));
    s.shotId = 'S13_shoe_rack_empty_corridor';
    s.cameraPos = lerp3([-0.28, 0.56, -4.35], [-0.14, 0.48, -4.65], t);
    s.cameraTarget = [0.68, 0.24, -5.58];
    s.fov = 46;
    s.focusTarget = [0.72, 0.16, -5.54];
    s.worldFocusRange = 1.4;
    s.bgColor = '#12161C';
    s.fogColor = '#1E2530';
    s.kelirBacklightIntensity = 0.72;
    s.overheadFlicker = 0.36;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = false;
    s.vignetteMode = 'macro';
    return s;
  }

  // === SHOT 14: f1661..f1793 (5.5s) — N13 LAGGING SHADOW BEAT #2 INSIDE BEDROOM 04 (7f lag!) ===
  if (frame < 1794) {
    const t = smooth(spanT(frame, 1661, 1793));
    applyBedroomPalette(s, 0.0, 1.24);
    s.shotId = 'S14_bedroom_lagging_shadow';
    s.cameraPos = lerp3([-3.42, 1.64, -0.72], [-3.22, 1.56, -0.88], t);
    s.cameraTarget = [-1.76, 0.78, -1.94];
    s.fov = 60;
    s.focusTarget = [-1.85, 0.8, -1.94];
    s.worldFocusRange = 2.8;
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 1.0;
    s.doorGapLightIntensity = 1.15;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = true;
    s.rakaPoseId = 'stand-glance';
    s.rakaFlipX = false;
    s.rakaDisableShadows = false;
    s.rakaCastDirectionalShadow = false; // use crisp foot-pivoted floor silhouette shadow!
    s.rakaLagFrames = 7; // SIGNATURE 7f LAGGING SHADOW!
    s.rakaShadowHeadTiltRad = -0.34; // tilted opposite direction toward bed!
    s.rakaShadowDirectionXZ = [-1.0, -0.22]; // stretched away from amber door gap back toward bed!
    s.rakaShadowLengthScale = 1.52;
    s.rakaShadowOpacity = 0.92;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => {
      const pauseShift = smooth(spanT(f, 1690, 1732));
      return {
        position: [lerp(-1.6, -1.84, pauseShift), 0, lerp(-1.82, -1.9, pauseShift)],
        yawRad: -0.98,
        tiltZRad: 0.065 * pauseShift,
      };
    };
    return s;
  }

  // === SHOT 15: f1794..f1931 (5.7s) — N14 Static Shadows Low Extreme Close-Up ===
  if (frame < 1932) {
    const t = smooth(spanT(frame, 1794, 1931));
    applyBedroomPalette(s, 0.0, 0.75);
    s.shotId = 'S15_floor_gap_static';
    s.cameraPos = lerp3([-1.78, 0.22, -2.35], [-1.62, 0.18, -2.18], t);
    s.cameraTarget = [-0.94, 0.08, -1.74];
    s.fov = 48;
    s.focusTarget = [-1.04, 0.04, -1.75];
    s.worldFocusRange = 1.1;
    s.bokehScale = 2.8;
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 1.0;
    s.doorGapLightIntensity = 0.95;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.vignetteMode = 'macro';
    return s;
  }

  // === SHOT 16: f1932..f2027 (4.0s) — N15 High-Angle Lonely Corner Beside Low Mattress ===
  if (frame < 2028) {
    const t = smooth(spanT(frame, 1932, 2027));
    applyBedroomPalette(s, 0.0, 1.12);
    s.shotId = 'S16_bed_corner_lonely';
    s.cameraPos = lerp3([-1.32, 2.28, -0.62], [-1.42, 2.18, -0.78], t);
    s.cameraTarget = [-2.35, 0.62, -2.28];
    s.fov = 56;
    s.focusTarget = [-2.28, 0.68, -2.16];
    s.worldFocusRange = 2.2;
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 1.0;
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

  // === SHOT 17: f2028..f2169 (5.9s) — N16 Low Creeping Dolly Behind Door 04 Latch ===
  if (frame < 2170) {
    const t = smooth(spanT(frame, 2028, 2169));
    applyBedroomPalette(s, 0.0, 1.15);
    s.shotId = 'S17_crouch_behind_latch';
    s.cameraPos = lerp3([-3.42, 0.92, -2.56], [-3.08, 0.88, -2.44], t);
    s.cameraTarget = [-1.08, 0.68, -1.78];
    s.fov = 60;
    s.focusTarget = [-1.42, 0.56, -2.02];
    s.worldFocusRange = 2.0;
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 1.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = true;
    s.rakaPoseId = 'crouch-door-peek';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    s.getRakaPoseAtFrame = (): FlatSpritePoseState => ({
      position: [-1.56, 0, -2.2],
      yawRad: -1.16,
      fearShiverAmp: 0.002,
    });
    return s;
  }

  // === SHOT 18: f2170..f2290 (5.0s) — N17 Empty Exterior Hallway Cutaway (SFX_RUBBER_SQUEAK starts f2209) ===
  if (frame < 2291) {
    const t = smooth(spanT(frame, 2170, 2290));
    s.shotId = 'S18_exterior_empty_door04';
    s.cameraPos = lerp3([0.46, 0.92, -0.35], [0.42, 0.82, -0.62], t);
    s.cameraTarget = [-0.86, 0.72, -1.78];
    s.fov = 50;
    s.focusTarget = [-0.78, 0.55, -1.75];
    s.worldFocusRange = 2.0;
    s.kelirBacklightIntensity = 0.78;
    s.overheadFlicker = getDeterministicBulbFlicker(frame, 131) * 0.48;
    s.door02FgOpenYaw = 0.0;
    s.door04MacroFillIntensity = 0.55;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.showExtraSandalOnRack = true;
    // Keep 3D foot-blocker meshes hidden on exterior corridor camera!
    s.showDoorGapFootBlockerMeshes = false;
    s.footBlockersProgress = 0.0;
    s.showRaka = false;
    s.dustCount = 10;
    s.dustOpacity = 0.12;
    s.vignetteMode = 'peephole';
    return s;
  }

  // === SHOT 19a: f2291..f2378 (3.7s) — N18 Shadows Glide Slowly AWAY (f2291..2352) ===
  if (frame < 2379) {
    const t = smooth(spanT(frame, 2291, 2378));
    applyBedroomPalette(s, 0.0, 0.85);
    s.shotId = 'S19a_shadows_slide_away';
    s.cameraPos = lerp3([-2.02, 0.28, -1.76], [-1.86, 0.25, -1.76], t);
    s.cameraTarget = [-0.94, 0.1, -1.75];
    s.fov = 48;
    s.focusTarget = [-1.06, 0.06, -1.75];
    s.worldFocusRange = 1.25;
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 0.84 * (1 - smooth(spanT(frame, 2291, 2354)));
    s.doorGapLightIntensity = lerp(0.9, 1.22, t);
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.vignetteMode = 'macro';
    return s;
  }

  // === SHOT 19b: f2379..f2473 (4.0s) — N18b Clean Bright Amber Slit Returns ===
  if (frame < 2474) {
    const t = smooth(spanT(frame, 2379, 2473));
    applyBedroomPalette(s, 0.0, 0.9);
    s.shotId = 'S19b_clean_gap_returns';
    s.cameraPos = lerp3([-2.28, 0.34, -2.06], [-2.12, 0.3, -1.96], t);
    s.cameraTarget = [-0.96, 0.12, -1.74];
    s.fov = 46;
    s.focusTarget = [-1.02, 0.05, -1.75];
    s.worldFocusRange = 1.2;
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 0.0;
    s.doorGapLightIntensity = 1.24;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.vignetteMode = 'macro';
    return s;
  }

  // === SHOT 20: f2474..f2598 (5.2s) — N19 Tight 3/4 MCU Pale Nose-Free Face ===
  if (frame < 2599) {
    const t = smooth(spanT(frame, 2474, 2598));
    applyBedroomPalette(s, 0.0, 1.15);
    s.shotId = 'S20_raka_face_mcu';
    s.cameraPos = lerp3([-1.98, 1.14, -1.24], [-1.86, 1.16, -1.36], t);
    s.cameraTarget = [-1.54, 1.18, -2.18];
    s.fov = 42;
    s.focusTarget = [-1.56, 1.2, -2.18];
    s.worldFocusRange = 0.95;
    s.bokehScale = 2.9;
    s.grendelBoltLocked = 1.0;
    s.footBlockersProgress = 0.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = true;
    s.rakaPoseId = frame < 2542 ? 'crouch-door-peek' : 'dread-freeze';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    s.getRakaPoseAtFrame = (): FlatSpritePoseState => ({
      position: [-1.56, 0, -2.18],
      yawRad: -0.78,
      fearShiverAmp: 0.0045,
    });
    return s;
  }

  // === SHOT 21: f2599..f2692 (3.9s) — N20 Brass Grendel Macro Unlocking (SFX_GRENDEL_OPEN f2683..2689) ===
  if (frame < 2693) {
    const t = smooth(spanT(frame, 2599, 2692));
    applyBedroomPalette(s, 0.24, 2.05);
    s.shotId = 'S21_grendel_unlock_macro';
    s.cameraPos = lerp3([-1.78, 1.18, -1.24], [-1.62, 1.17, -1.3], t);
    s.cameraTarget = [-0.99, 1.14, -1.44];
    s.fov = 44;
    s.focusTarget = [-1.01, 1.15, -1.46];
    s.worldFocusRange = 0.85;
    s.bokehScale = 2.7;
    s.keyDirIntensity = 0.9;
    s.keyDirColor = '#D6BA8A';
    // Slide bolt OPEN right on SFX_GRENDEL_OPEN (f2680..2689)
    s.grendelBoltLocked = 1 - easeOutCubic(spanT(frame, 2678, 2689));
    s.footBlockersProgress = 0.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = true;
    s.showRaka = false;
    s.vignetteMode = 'macro';
    return s;
  }

  // === RAPID CUT BURST (f2693..f2792 — 0.75–0.96s cuts across N21!) ===
  // SHOT 22: f2693..f2711 (19f, 0.79s) — Recoil-Shock Flash
  if (frame < 2712) {
    applyBedroomPalette(s, 0.0, 1.28);
    s.shotId = 'S22_rapid_recoil_flash';
    s.cameraPos = [-2.42, 1.22, -1.42];
    s.cameraTarget = [-1.56, 1.12, -2.06];
    s.fov = 44;
    s.focusTarget = [-1.6, 1.18, -2.08];
    s.grendelBoltLocked = 0.0;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false; // disappearance beat onward: rack 100% empty!
    s.showRaka = true;
    s.rakaPoseId = 'recoil-shock';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => ({
      position: [-1.64, 0, -2.08],
      yawRad: -1.06,
      recoilLeanRad: -0.09,
      fearShiverAmp: 0.009,
    });
    s.grainOpacity = 0.16;
    return s;
  }

  // SHOT 23: f2712..f2729 (18f, 0.75s) — Corridor Bulb Strobe (SFX_CLIMAX_STROBE f2713..2717)
  if (frame < 2730) {
    s.shotId = 'S23_rapid_corridor_strobe';
    s.cameraPos = [0.22, 1.4, 1.12];
    s.cameraTarget = [-0.04, 0.96, -4.1];
    s.fov = 48;
    s.focusTarget = [0.0, 1.0, -3.5];
    const strobe = (frame - 2712) % 4 < 2;
    s.kelirBacklightIntensity = strobe ? 1.22 : 0.25;
    s.overheadFlicker = strobe ? 1.0 : 0.12;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false; // rack 100% empty!
    s.door02FgOpenYaw = 0.85;
    s.dustZMin = -6.5;
    s.dustZMax = -2.4;
    s.dustCount = 14;
    s.dustOpacity = 0.13;
    s.grainOpacity = 0.18;
    return s;
  }

  // SHOT 24: f2730..f2749 (20f, 0.83s) — EMPTY SHOE_RACK_END Flash!
  if (frame < 2750) {
    s.shotId = 'S24_rapid_empty_rack';
    s.cameraPos = [-0.14, 0.52, -4.38];
    s.cameraTarget = [0.7, 0.2, -5.58];
    s.fov = 44;
    s.focusTarget = [0.72, 0.14, -5.56];
    s.kelirBacklightIntensity = 0.82;
    s.overheadFlicker = 0.58;
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = false; // GONE!
    s.showSpareRackSlippers = false; // ALL shelves unmistakably 100% EMPTY!
    s.dustZMin = -6.6;
    s.dustZMax = -5.0;
    s.dustCount = 8;
    s.dustOpacity = 0.12;
    s.vignetteMode = 'macro';
    s.grainOpacity = 0.16;
    return s;
  }

  // SHOT 25: f2750..f2769 (20f, 0.83s) — Empty Icy-Blue Barred Window Flash!
  if (frame < 2770) {
    applyWindowPalette(s);
    s.shotId = 'S25_rapid_empty_window';
    s.cameraPos = [0.02, 1.44, -4.75];
    s.cameraTarget = [0.0, 1.56, -8.55];
    s.fov = 44;
    s.focusTarget = [0.0, 1.56, -8.35];
    s.showSpareRackSlippers = false;
    s.entityMode = 'off'; // EMPTY!
    s.grainOpacity = 0.17;
    return s;
  }

  // SHOT 26: f2770..f2792 (23f, 0.96s) — Half-Shadow Climax Flash as Door 04 Cracks Open
  if (frame < EP1_SILENCE_DROP_START) {
    const t = smooth(spanT(frame, 2770, EP1_SILENCE_DROP_START - 1));
    applyBedroomPalette(s, 0.0, 1.24);
    s.shotId = 'S26_rapid_half_shadow_crack';
    s.cameraPos = lerp3([-2.22, 1.18, -1.32], [-2.12, 1.18, -1.36], t);
    s.cameraTarget = [-1.56, 1.18, -2.06];
    s.fov = 40;
    s.focusTarget = [-1.58, 1.22, -2.08];
    s.grendelBoltLocked = 0.0;
    s.door04OpenYaw = lerp(0.0, -0.18, t);
    s.showExtraSandalOutside = false;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showRaka = true;
    s.rakaPoseId = 'half-shadow-climax';
    s.rakaFlipX = false;
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    s.getRakaPoseAtFrame = (): FlatSpritePoseState => ({
      position: [-1.58, 0, -2.08],
      yawRad: -0.78,
      fearShiverAmp: 0.004,
    });
    return s;
  }

  // === SHOT 27: f2793..f2828 (EXACT 36f / 1.500s) — LOCKED TOTAL SILENCE DROP ===
  // Door 04 eases smoothly open straight down the eerily empty flickering amber hallway! ZERO captions!
  if (frame < EP1_SILENCE_DROP_END) {
    const t = smooth(spanT(frame, EP1_SILENCE_DROP_START, EP1_SILENCE_DROP_END - 1));
    applyBedroomPalette(s, 0.0, 0.9);
    s.shotId = 'S27_silence_drop_door_open';
    // Glide through the open doorway straight into the empty amber corridor sightline (zero wall occlusion!)
    s.cameraPos = lerp3([-0.88, 1.32, -1.48], [-0.14, 1.34, -1.56], t);
    s.cameraTarget = lerp3([0.16, 1.08, -5.85], [0.02, 1.06, -6.35], t);
    s.fov = 52;
    s.focusTarget = [0.05, 1.04, -5.6];
    s.worldFocusRange = 4.2;
    s.door04OpenYaw = lerp(-0.55, -1.24, t);
    s.grendelBoltLocked = 0.0;
    s.kelirBacklightIntensity = 1.12;
    s.overheadFlicker = 0.64;
    s.showDoorGapLight = false; // door open!
    s.showDoorGapFootBlockerMeshes = false;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.rakaSandalOutsideFlipX = true; // ALREADY turned outward toward stairs!
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false; // rack 100% empty during silence drop!
    s.showExtraSandalBesideBed = true;
    s.showRaka = false;
    s.dustColor = '#DFC08F';
    s.dustZMin = -6.5;
    s.dustZMax = -3.0;
    s.dustCount = 14;
    s.dustOpacity = 0.13;
    s.grainOpacity = 0.08;
    s.scratchOpacity = 0.04;
    s.vignetteMode = 'peephole';
    return s;
  }

  // === SHOT 28a: f2829..f2910 (3.4s) — N22a Swap Reveal A: Empty Doorway, Only Raka's Sandals ===
  if (frame < 2911) {
    const t = smooth(spanT(frame, 2829, 2910));
    s.shotId = 'S28a_swap_reveal_outside_tilt';
    s.cameraPos = lerp3([0.66, 1.02, -0.28], [0.58, 0.56, -0.58], t);
    s.cameraTarget = lerp3([-0.6, 0.42, -1.8], [-0.54, 0.02, -1.88], t);
    s.fov = 50;
    s.focusTarget = [-0.52, 0.04, -1.9];
    s.worldFocusRange = 1.65;
    s.door04OpenYaw = -1.05;
    s.showDoorGapLight = false;
    s.door02FgOpenYaw = 0.0;
    s.kelirBacklightIntensity = 0.9;
    s.overheadFlicker = 0.62;
    s.door04MacroFillIntensity = 1.1;
    s.showExtraSandalOutside = false; // green pair GONE from outside!
    s.showRakaSandalOutside = true;
    s.rakaSandalOutsideFlipX = true; // flipped OUTWARD toward corridor stairs!
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showExtraSandalBesideBed = true;
    s.sandalTiltXRad = -Math.PI / 2;
    s.dustCount = 10;
    s.dustOpacity = 0.12;
    s.vignetteMode = 'corridor';
    return s;
  }

  // === SHOT 28b: f2911..f2992 (3.4s) — N22b Tight Macro: Navy Sandals Pointing OUTWARD ===
  if (frame < 2993) {
    const t = smooth(spanT(frame, 2911, 2992));
    s.shotId = 'S28b_swap_reveal_raka_outward';
    s.cameraPos = lerp3([0.52, 0.56, -0.82], [0.4, 0.48, -0.96], t);
    s.cameraTarget = [-0.52, 0.02, -1.9];
    s.fov = 46;
    s.focusTarget = [-0.52, 0.02, -1.9];
    s.worldFocusRange = 1.1;
    s.bokehScale = 2.6;
    s.door04OpenYaw = -1.1;
    s.showDoorGapLight = false;
    s.door02FgOpenYaw = 0.0;
    s.kelirBacklightIntensity = 0.9;
    s.overheadFlicker = 0.66;
    s.door04MacroFillIntensity = 1.25;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.rakaSandalOutsideFlipX = true; // pointing OUTWARD toward the stairs!
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showExtraSandalBesideBed = true;
    s.sandalTiltXRad = -Math.PI / 2;
    s.dustCount = 8;
    s.dustOpacity = 0.12;
    s.vignetteMode = 'macro';
    return s;
  }

  // === SHOT 29a: f2993..f3078 (3.6s) — N23a Half-Shadow Climax Turning Back Inside Bedroom 04 ===
  if (frame < 3079) {
    const t = smooth(spanT(frame, 2993, 3078));
    applyBedroomPalette(s, 0.0, 1.48);
    s.shotId = 'S29a_half_shadow_turn_inside';
    // Centered cleanly inside x:160..920; unflipped so amber lit half faces open Door 04 (+X)!
    s.cameraPos = lerp3([-1.24, 1.26, -0.56], [-1.3, 1.24, -0.68], t);
    s.cameraTarget = [-1.96, 1.06, -1.98];
    s.fov = 52;
    s.focusTarget = [-1.96, 1.12, -1.98];
    s.worldFocusRange = 1.6;
    s.door04OpenYaw = -1.1;
    s.showDoorGapLight = false;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.rakaSandalOutsideFlipX = true;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showExtraSandalBesideBed = true;
    s.showRaka = true;
    s.rakaPoseId = 'half-shadow-climax';
    s.rakaFlipX = false; // lit half toward open Door 04 amber corridor light!
    s.rakaDisableShadows = true;
    s.rakaCastDirectionalShadow = false;
    s.getRakaPoseAtFrame = (): FlatSpritePoseState => ({
      position: [-1.96, 0, -1.92],
      yawRad: 0.42,
      fearShiverAmp: 0.0025,
    });
    return s;
  }

  // === SHOT 29b: f3079..f3163 (3.5s) — N23b Swap Reveal B: Dusty Green Sandals + Wet Footprints Beside Mattress ===
  if (frame < 3164) {
    const t = smooth(spanT(frame, 3079, 3163));
    applyBedroomPalette(s, 0.0, 1.66);
    s.shotId = 'S29b_swap_reveal_bed_corner';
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
    s.showExtraSandalBesideBed = true; // green sandal + damp footprints waiting flush beside bed!
    s.sandalTiltXRad = -Math.PI / 2;
    s.showRaka = false;
    s.dustCount = 8;
    s.dustOpacity = 0.12;
    s.vignetteMode = 'macro';
    return s;
  }

  // === SHOT 30: f3164..f3309 (6.1s) — N24 Haunting Pull-Back: Half-Shadow Raka + Tilted Shadow + Open Hallway ===
  if (frame < 3310) {
    const t = smooth(spanT(frame, 3164, 3309));
    applyBedroomPalette(s, 0.0, 1.38);
    s.shotId = 'S30_haunting_pullback';
    s.cameraPos = lerp3([-3.06, 1.34, -0.78], [-3.38, 1.4, -0.74], t);
    s.cameraTarget = lerp3([-1.62, 0.94, -2.0], [-1.48, 0.92, -2.02], t);
    s.fov = 60;
    s.focusTarget = [-1.88, 1.04, -2.0];
    s.worldFocusRange = 2.8;
    s.door04OpenYaw = -1.1;
    s.showDoorGapLight = false;
    s.kelirBacklightIntensity = 0.98;
    s.overheadFlicker = 0.6;
    s.showExtraSandalOutside = false;
    s.showRakaSandalOutside = true;
    s.rakaSandalOutsideFlipX = true;
    s.showExtraSandalOnRack = false;
    s.showSpareRackSlippers = false;
    s.showExtraSandalBesideBed = true;
    s.showRaka = true;
    s.rakaPoseId = 'half-shadow-climax';
    s.rakaFlipX = false;
    s.rakaDisableShadows = false;
    s.rakaCastDirectionalShadow = false;
    s.rakaLagFrames = 7;
    s.rakaShadowHeadTiltRad = 0.28; // tilted toward door/stairs!
    s.rakaShadowDirectionXZ = [1.0, 0.22];
    s.rakaShadowLengthScale = 1.48;
    s.rakaShadowOpacity = 0.88;
    s.getRakaPoseAtFrame = (f: number): FlatSpritePoseState => ({
      position: [-1.88, 0, -2.02],
      yawRad: -0.92,
      tiltZRad: Math.sin(f * 0.06) * 0.008,
    });
    s.vignetteMode = 'peephole';
    return s;
  }

  // === SHOT 31: f3310..f3387 (3.25s) — N25 Ambiguous Final Line + Vignette Fade to Black ===
  const t = smooth(spanT(frame, 3310, EP1_END_CARD_START - 1));
  applyBedroomPalette(s, 0.0, lerp(1.32, 0.4, t));
  s.shotId = 'S31_final_line_fade';
  s.cameraPos = lerp3([-3.38, 1.4, -0.74], [-3.5, 1.44, -0.72], t);
  s.cameraTarget = [-1.48, 0.92, -2.02];
  s.fov = 60;
  s.focusTarget = [-1.88, 1.04, -2.0];
  s.door04OpenYaw = -1.1;
  s.showDoorGapLight = false;
  s.kelirBacklightIntensity = lerp(0.92, 0.35, t);
  s.overheadFlicker = lerp(0.56, 0.2, t);
  s.showExtraSandalOutside = false;
  s.showRakaSandalOutside = true;
  s.rakaSandalOutsideFlipX = true;
  s.showExtraSandalOnRack = false;
  s.showSpareRackSlippers = false;
  s.showRaka = true;
  s.rakaPoseId = 'half-shadow-climax';
  s.rakaFlipX = false;
  s.rakaDisableShadows = false;
  s.rakaCastDirectionalShadow = false;
  s.rakaLagFrames = 7;
  s.rakaShadowHeadTiltRad = 0.3;
  s.rakaShadowDirectionXZ = [1.0, 0.22];
  s.rakaShadowLengthScale = 1.48;
  s.rakaShadowOpacity = 0.88;
  s.getRakaPoseAtFrame = (): FlatSpritePoseState => ({
    position: [-1.86, 0, -2.02],
    yawRad: -0.96,
  });
  s.vignetteMode = 'peephole';
  s.fadeToBlackOpacity = smooth(spanT(frame, 3366, EP1_END_CARD_START - 1));
  return s;
}
