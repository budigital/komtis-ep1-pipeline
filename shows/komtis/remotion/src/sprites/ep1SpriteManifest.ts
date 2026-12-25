import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { continueRender, delayRender, staticFile } from 'remotion';

/**
 * Locked Ep 1 Topeng Kelir sprite & prop manifest.
 * All 6 Raka poses share an identical 1024x1536 RGBA canvas with exact foot baseline Y = 1440 px
 * (96 / 1536 = 0.0625 downward UV grounding offset -> feet strictly at world y = 0.000, deltaY === 0).
 */
export type RakaPoseId =
  | 'walk-cautious'
  | 'stand-glance'
  | 'annoyed-scowl'
  | 'kick-sandal'
  | 'crouch-door-peek'
  | 'cover-mouth'
  | 'dread-freeze'
  | 'recoil-shock'
  | 'half-shadow-climax';

export interface SpriteAssetSpec {
  id: string;
  src: string;
  canvasWidthPx: number;
  canvasHeightPx: number;
  footBaselineYPx: number;
  /** World-space full-canvas height (1240 px visible Raka -> ~1.62 m tall on 1536 px canvas) */
  heightMeters: number;
  /** Visible vertical pixel span for reference / QC */
  visibleHeightPx: number;
}

export const RAKA_SPRITE_MANIFEST: Record<RakaPoseId, SpriteAssetSpec> = {
  'walk-cautious': {
    id: 'raka-walk-cautious',
    src: 'sprites/raka-walk-cautious.png',
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    footBaselineYPx: 1440,
    heightMeters: 2.01,
    visibleHeightPx: 1240,
  },
  'stand-glance': {
    id: 'raka-stand-glance',
    src: 'sprites/raka-stand-glance.png',
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    footBaselineYPx: 1440,
    heightMeters: 2.01,
    visibleHeightPx: 1239,
  },
  'annoyed-scowl': {
    id: 'raka-annoyed-scowl',
    src: 'sprites/raka-annoyed-scowl.png',
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    footBaselineYPx: 1440,
    heightMeters: 2.01,
    visibleHeightPx: 1240,
  },
  'kick-sandal': {
    id: 'raka-kick-sandal',
    src: 'sprites/raka-kick-sandal.png',
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    footBaselineYPx: 1440,
    heightMeters: 2.01,
    visibleHeightPx: 1228,
  },
  'crouch-door-peek': {
    id: 'raka-crouch-door-peek',
    src: 'sprites/raka-crouch-door-peek.png',
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    footBaselineYPx: 1440,
    heightMeters: 2.01,
    visibleHeightPx: 1125,
  },
  'cover-mouth': {
    id: 'raka-cover-mouth',
    src: 'sprites/raka-cover-mouth.png',
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    footBaselineYPx: 1440,
    heightMeters: 2.01,
    visibleHeightPx: 1240,
  },
  'dread-freeze': {
    id: 'raka-dread-freeze',
    src: 'sprites/raka-dread-freeze.png',
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    footBaselineYPx: 1440,
    heightMeters: 2.01,
    visibleHeightPx: 1240,
  },
  'recoil-shock': {
    id: 'raka-recoil-shock',
    src: 'sprites/raka-recoil-shock.png',
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    footBaselineYPx: 1440,
    heightMeters: 2.01,
    visibleHeightPx: 1225,
  },
  'half-shadow-climax': {
    id: 'raka-half-shadow-climax',
    src: 'sprites/raka-half-shadow-climax.png',
    canvasWidthPx: 1024,
    canvasHeightPx: 1536,
    footBaselineYPx: 1440,
    heightMeters: 2.01,
    visibleHeightPx: 1240,
  },
};

export const ENTITY_MIST_SPEC: SpriteAssetSpec = {
  id: 'entity-mist-pinpricks',
  src: 'sprites/entity-mist-pinpricks.png',
  canvasWidthPx: 1024,
  canvasHeightPx: 1536,
  footBaselineYPx: 1406,
  heightMeters: 1.98,
  visibleHeightPx: 1308,
};

export const ENTITY_LOOM_SPEC: SpriteAssetSpec = {
  id: 'entity-loom-horror',
  src: 'sprites/entity-loom-horror.png',
  canvasWidthPx: 1024,
  canvasHeightPx: 1536,
  footBaselineYPx: 1435,
  heightMeters: 2.48,
  visibleHeightPx: 1349,
};

export interface SandalPropSpriteSpec {
  id: string;
  src: string;
  canvasWidthPx: number;
  canvasHeightPx: number;
  bottomBaselineYPx: number;
  sizeMeters: number;
}

export const SANDAL_PROP_MANIFEST = {
  extraGreen: {
    id: 'prop-sandal-extra',
    src: 'sprites/prop-sandal-extra.png',
    canvasWidthPx: 1024,
    canvasHeightPx: 1024,
    bottomBaselineYPx: 813,
    sizeMeters: 0.34,
  },
  rakaDark: {
    id: 'prop-sandal-raka',
    src: 'sprites/prop-sandal-raka.png',
    canvasWidthPx: 1024,
    canvasHeightPx: 1024,
    bottomBaselineYPx: 751,
    sizeMeters: 0.34,
  },
} as const satisfies Record<string, SandalPropSpriteSpec>;

export const DOOR_PLATE_IDS = ['01', '02', '03', '04', '05', '06', '07'] as const;
export type DoorPlateId = (typeof DOOR_PLATE_IDS)[number];

export const DOOR_PLATE_MANIFEST: Record<DoorPlateId, string> = {
  '01': 'sprites/door-plates/door-01.png',
  '02': 'sprites/door-plates/door-02.png',
  '03': 'sprites/door-plates/door-03.png',
  '04': 'sprites/door-plates/door-04.png',
  '05': 'sprites/door-plates/door-05.png',
  '06': 'sprites/door-plates/door-06.png',
  '07': 'sprites/door-plates/door-07.png',
};

export interface LoadedEp1SpritePack {
  raka: Record<RakaPoseId, THREE.Texture>;
  entityMist: THREE.Texture;
  entityLoomHorror: THREE.Texture;
  sandalExtra: THREE.Texture;
  sandalRaka: THREE.Texture;
  doorPlates: Record<DoorPlateId, THREE.Texture>;
}

let cachedPackPromise: Promise<LoadedEp1SpritePack> | null = null;
let cachedPackResolved: LoadedEp1SpritePack | null = null;

function loadOneTexture(relPath: string, anisotropy = 4): Promise<THREE.Texture> {
  const loader = new THREE.TextureLoader();
  const url = staticFile(relPath);
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = anisotropy;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      (err) => reject(new Error(`Failed to load sprite texture "${url}": ${String(err)}`))
    );
  });
}

function loadEp1SpritePackOnce(): Promise<LoadedEp1SpritePack> {
  if (cachedPackResolved) return Promise.resolve(cachedPackResolved);
  if (cachedPackPromise) return cachedPackPromise;

  const rakaKeys = Object.keys(RAKA_SPRITE_MANIFEST) as RakaPoseId[];
  cachedPackPromise = Promise.all([
    Promise.all(rakaKeys.map((k) => loadOneTexture(RAKA_SPRITE_MANIFEST[k].src).then((t) => [k, t] as const))),
    loadOneTexture(ENTITY_MIST_SPEC.src),
    loadOneTexture(ENTITY_LOOM_SPEC.src),
    loadOneTexture(SANDAL_PROP_MANIFEST.extraGreen.src),
    loadOneTexture(SANDAL_PROP_MANIFEST.rakaDark.src),
    Promise.all(DOOR_PLATE_IDS.map((id) => loadOneTexture(DOOR_PLATE_MANIFEST[id]).then((t) => [id, t] as const))),
  ]).then(([rakaEntries, entityMist, entityLoomHorror, sandalExtra, sandalRaka, plateEntries]) => {
    const raka = Object.fromEntries(rakaEntries) as Record<RakaPoseId, THREE.Texture>;
    const doorPlates = Object.fromEntries(plateEntries) as Record<DoorPlateId, THREE.Texture>;
    const pack: LoadedEp1SpritePack = {
      raka,
      entityMist,
      entityLoomHorror,
      sandalExtra,
      sandalRaka,
      doorPlates,
    };
    cachedPackResolved = pack;
    return pack;
  });
  return cachedPackPromise;
}

/**
 * Remotion-safe loader for all real Ep 1 transparent sprites, props, and door plates.
 * Caches decoded THREE.Textures across frames so frame rendering never re-fetches PNGs.
 */
export function useEp1SpritePack(): LoadedEp1SpritePack | null {
  const [pack, setPack] = useState<LoadedEp1SpritePack | null>(() => cachedPackResolved);
  const handle = useMemo(() => (cachedPackResolved ? null : delayRender('LoadEp1SpritePack')), []);

  useEffect(() => {
    if (cachedPackResolved) {
      setPack(cachedPackResolved);
      if (handle !== null) continueRender(handle);
      return;
    }
    let cancelled = false;
    loadEp1SpritePackOnce()
      .then((loaded) => {
        if (!cancelled) setPack(loaded);
        if (handle !== null) continueRender(handle);
      })
      .catch((err) => {
        if (handle !== null) continueRender(handle);
        throw err;
      });
    return () => {
      cancelled = true;
    };
  }, [handle]);

  return pack;
}
