import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';

export type TorchlightVignetteMode = 'peephole' | 'corridor' | 'macro' | 'window' | 'off';

export interface HorrorOverlaysProps {
  /** Selepas Terang-style circular torchlight / peephole vignette */
  vignetteMode?: TorchlightVignetteMode;
  /** Optional subtle center offset in % (e.g., shift torchlight toward Door 04) */
  centerXPercent?: number;
  centerYPercent?: number;
  /** Deterministic analog film grain intensity (0..1, default 0.14) */
  grainOpacity?: number;
  /** Deterministic faint vertical film scratch lines (0..1, default 0.12) */
  scratchOpacity?: number;
  /** Explicit seed override for deterministic per-shot frame grain */
  grainFrameOverride?: number;
}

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
 * Generates a deterministic monochrome analog grain SVG data URL (tileable 160x160).
 * Using discrete frame-indexed SVG patterns avoids Math.random() flicker in Remotion.
 */
function buildGrainTileSvgDataUri(seed: number): string {
  const rng = mulberry32(seed);
  const w = 160;
  const h = 160;
  let dots = '';
  // Vertical analog grain clusters + fine silver halide specks
  for (let i = 0; i < 620; i++) {
    const x = Math.floor(rng() * w);
    const y = Math.floor(rng() * h);
    const isVert = rng() > 0.78;
    const rw = isVert ? 1 : 1 + (rng() > 0.85 ? 1 : 0);
    const rh = isVert ? 2 + Math.floor(rng() * 5) : 1;
    const bright = rng() > 0.48;
    const fill = bright ? '#E8E0CE' : '#0B0A0E';
    const op = (0.14 + rng() * 0.28).toFixed(2);
    dots += `<rect x="${x}" y="${y}" width="${rw}" height="${rh}" fill="${fill}" fill-opacity="${op}"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${dots}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Pre-generates 8 distinct deterministic grain frames so playback feels genuinely organic
 * at 24 fps while staying 100% repeatable across headless Colab renders.
 */
const GRAIN_TILES = Array.from({ length: 8 }, (_, idx) =>
  buildGrainTileSvgDataUri(0x517cc1b7 + idx * 7919)
);

const VIGNETTE_CONFIG: Record<
  Exclude<TorchlightVignetteMode, 'off'>,
  { rx: string; ry: string; innerStop: string; midStop: string; outerAlpha: number; edgeAlpha: number }
> = {
  peephole: {
    // Matches komtis-topeng-kelir-scene.png vertical oval peephole border while keeping lagging floor shadow readable!
    rx: '69%',
    ry: '64%',
    innerStop: '58%',
    midStop: '82%',
    outerAlpha: 0.92,
    edgeAlpha: 0.99,
  },
  corridor: {
    rx: '72%',
    ry: '64%',
    innerStop: '48%',
    midStop: '79%',
    outerAlpha: 0.86,
    edgeAlpha: 0.96,
  },
  macro: {
    rx: '78%',
    ry: '68%',
    innerStop: '46%',
    midStop: '80%',
    outerAlpha: 0.78,
    edgeAlpha: 0.94,
  },
  window: {
    rx: '70%',
    ry: '62%',
    innerStop: '44%',
    midStop: '78%',
    outerAlpha: 0.88,
    edgeAlpha: 0.97,
  },
};

export const HorrorOverlays: React.FC<HorrorOverlaysProps> = ({
  vignetteMode = 'peephole',
  centerXPercent = 50,
  centerYPercent = 47,
  grainOpacity = 0.14,
  scratchOpacity = 0.11,
  grainFrameOverride,
}) => {
  const currentFrame = useCurrentFrame();
  const f = grainFrameOverride ?? currentFrame;

  const tileIndex = Math.abs(f) % GRAIN_TILES.length;
  const grainOffsetX = ((f * 37) % 160);
  const grainOffsetY = ((f * 53) % 160);

  // Deterministic faint vertical analog film scratches (0..2 subtle hairlines per frame)
  const scratches = useMemo(() => {
    const rng = mulberry32(0x9e3779b9 + Math.floor(f / 2) * 1013);
    const items: Array<{ xPx: number; width: number; topPx: number; heightPx: number; opacity: number }> = [];
    const count = rng() > 0.42 ? (rng() > 0.72 ? 2 : 1) : 0;
    for (let i = 0; i < count; i++) {
      items.push({
        xPx: 140 + Math.floor(rng() * 800),
        width: rng() > 0.7 ? 2 : 1,
        topPx: Math.floor(rng() * 480),
        heightPx: 620 + Math.floor(rng() * 1200),
        opacity: 0.35 + rng() * 0.5,
      });
    }
    return items;
  }, [f]);

  // Subtle deterministic film gate breathing (barely noticeable <= 0.015 amplitude)
  const breathShift = Math.sin(f * 0.21) * 0.45;
  const vCfg = vignetteMode !== 'off' ? VIGNETTE_CONFIG[vignetteMode] : null;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Soft circular / oval torchlight vignette */}
      {vCfg && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(ellipse ${vCfg.rx} ${vCfg.ry} at ${centerXPercent}% ${(
              centerYPercent + breathShift
            ).toFixed(2)}%, rgba(0,0,0,0) 0%, rgba(4,4,6,0.06) ${vCfg.innerStop}, rgba(5,4,8,${vCfg.outerAlpha}) ${vCfg.midStop}, rgba(3,3,5,${vCfg.edgeAlpha}) 100%)`,
          }}
        />
      )}

      {/* Subtle top-bottom dark cinematic crush matching peephole lens falloff */}
      {vignetteMode === 'peephole' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            boxShadow: 'inset 0 0 180px 80px rgba(3, 3, 5, 0.85)',
          }}
        />
      )}

      {/* Deterministic tileable analog film grain */}
      {grainOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: -160,
            backgroundImage: `url("${GRAIN_TILES[tileIndex]}")`,
            backgroundRepeat: 'repeat',
            backgroundSize: '160px 160px',
            transform: `translate(${grainOffsetX}px, ${grainOffsetY}px)`,
            opacity: grainOpacity,
            mixBlendMode: 'soft-light',
          }}
        />
      )}

      {/* Faint vertical analog film dust/scratch streaks */}
      {scratchOpacity > 0 &&
        scratches.map((s, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: s.xPx,
              top: s.topPx,
              width: s.width,
              height: s.heightPx,
              background:
                'linear-gradient(180deg, rgba(228,213,183,0) 0%, rgba(228,213,183,0.45) 30%, rgba(228,213,183,0.22) 75%, rgba(228,213,183,0) 100%)',
              opacity: scratchOpacity * s.opacity,
            }}
          />
        ))}
    </div>
  );
};
