import * as THREE from 'three';

export interface GeneratedSpriteTextures {
  sprite: THREE.CanvasTexture;
  shadow: THREE.CanvasTexture;
  canvasWidthPx: number;
  canvasHeightPx: number;
  footBaselineYPx: number;
}

/**
 * Generates a crisp flat-geometric Topeng Kelir test sprite matching
 * shows/komtis/characters/style-explorations/komtis-topeng-kelir-scene.png:
 * - Solid matte charcoal-black silhouette (#121216) + thin warm-amber rim outline
 * - Flat pale parchment face (#E4D5B7), STRICTLY 100% nose-free
 * - Hollow pitch-black oval eyes with ONE tiny warm-amber pinprick catchlight per eye
 * - Minimal flat-dash mouth
 * - Exact foot baseline at y = 1004 / 1024 for zero-float Three.js grounding (deltaY === 0)
 *
 * Easily bypassed in production by passing `textureSrc={staticFile('sprites/raka-*.png')}`
 * from Character Forge's final shows/komtis/characters/ep1-sprites/ pack.
 */
export function createTestTopengKelirTextures(options?: {
  headTiltRad?: number;
  rimHex?: string;
}): GeneratedSpriteTextures {
  const w = 512;
  const h = 1024;
  const footY = 996;
  const rimHex = options?.rimHex ?? '#D29444';
  const headTilt = options?.headTiltRad ?? 0;

  const drawSilhouette = (ctx: CanvasRenderingContext2D, mode: 'color' | 'shadow') => {
    const bodyFill = mode === 'color' ? '#121216' : '#060608';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const drawBodyParts = () => {
      // Left leg & flat planted foot
      ctx.beginPath();
      ctx.moveTo(205, 636);
      ctx.lineTo(250, 636);
      ctx.lineTo(246, footY - 24);
      ctx.lineTo(250, footY);
      ctx.lineTo(176, footY);
      ctx.quadraticCurveTo(174, footY - 18, 198, footY - 24);
      ctx.closePath();
      ctx.fill();

      // Right leg & flat planted foot
      ctx.beginPath();
      ctx.moveTo(262, 636);
      ctx.lineTo(311, 636);
      ctx.lineTo(314, footY - 24);
      ctx.quadraticCurveTo(334, footY - 18, 336, footY);
      ctx.lineTo(262, footY);
      ctx.lineTo(264, footY - 24);
      ctx.closePath();
      ctx.fill();

      // Straight pants hip block
      ctx.beginPath();
      ctx.roundRect(194, 570, 128, 86, 12);
      ctx.fill();

      // Left arm hanging relaxed
      ctx.beginPath();
      ctx.moveTo(192, 412);
      ctx.quadraticCurveTo(160, 495, 149, 592);
      ctx.quadraticCurveTo(145, 622, 158, 634);
      ctx.quadraticCurveTo(170, 636, 175, 616);
      ctx.quadraticCurveTo(186, 540, 206, 466);
      ctx.closePath();
      ctx.fill();

      // Right arm hanging relaxed
      ctx.beginPath();
      ctx.moveTo(320, 412);
      ctx.quadraticCurveTo(352, 495, 363, 592);
      ctx.quadraticCurveTo(367, 622, 354, 634);
      ctx.quadraticCurveTo(342, 636, 337, 616);
      ctx.quadraticCurveTo(326, 540, 306, 466);
      ctx.closePath();
      ctx.fill();

      // Short-sleeve tee body + slight hem flare
      ctx.beginPath();
      ctx.moveTo(222, 332);
      ctx.lineTo(290, 332);
      ctx.quadraticCurveTo(326, 344, 346, 396);
      ctx.lineTo(352, 464);
      ctx.lineTo(316, 470);
      ctx.lineTo(326, 586);
      ctx.lineTo(186, 586);
      ctx.lineTo(196, 470);
      ctx.lineTo(160, 464);
      ctx.lineTo(166, 396);
      ctx.quadraticCurveTo(186, 344, 222, 332);
      ctx.closePath();
      ctx.fill();

      // Neck
      ctx.beginPath();
      ctx.rect(236, 302, 40, 46);
      ctx.fill();
    };

    // Pass 1: subtle warm-amber outer silhouette rim (only behind the solid body — zero inner seam lines!)
    if (mode === 'color') {
      ctx.save();
      ctx.strokeStyle = rimHex;
      ctx.lineWidth = 7.0;
      ctx.fillStyle = rimHex;
      const bodyPartsStroke = () => {
        ctx.beginPath();
        ctx.moveTo(205, 636);
        ctx.lineTo(250, 636);
        ctx.lineTo(246, footY - 24);
        ctx.lineTo(250, footY);
        ctx.lineTo(176, footY);
        ctx.quadraticCurveTo(174, footY - 18, 198, footY - 24);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(262, 636);
        ctx.lineTo(311, 636);
        ctx.lineTo(314, footY - 24);
        ctx.quadraticCurveTo(334, footY - 18, 336, footY);
        ctx.lineTo(262, footY);
        ctx.lineTo(264, footY - 24);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(194, 570, 128, 86, 12);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(192, 412);
        ctx.quadraticCurveTo(160, 495, 149, 592);
        ctx.quadraticCurveTo(145, 622, 158, 634);
        ctx.quadraticCurveTo(170, 636, 175, 616);
        ctx.quadraticCurveTo(186, 540, 206, 466);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(320, 412);
        ctx.quadraticCurveTo(352, 495, 363, 592);
        ctx.quadraticCurveTo(367, 622, 354, 634);
        ctx.quadraticCurveTo(342, 636, 337, 616);
        ctx.quadraticCurveTo(326, 540, 306, 466);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(222, 332);
        ctx.lineTo(290, 332);
        ctx.quadraticCurveTo(326, 344, 346, 396);
        ctx.lineTo(352, 464);
        ctx.lineTo(316, 470);
        ctx.lineTo(326, 586);
        ctx.lineTo(186, 586);
        ctx.lineTo(196, 470);
        ctx.lineTo(160, 464);
        ctx.lineTo(166, 396);
        ctx.quadraticCurveTo(186, 344, 222, 332);
        ctx.closePath();
        ctx.stroke();
      };
      bodyPartsStroke();
      ctx.restore();
    }

    // Pass 2: unified matte charcoal-black silhouette (completely eliminates inner seam lines!)
    ctx.fillStyle = bodyFill;
    drawBodyParts();

    // === HEAD (supports independent tilt for creepy lagging shadow!) ===
    ctx.save();
    ctx.translate(256, 260);
    ctx.rotate(headTilt);
    ctx.translate(-256, -260);

    // Subtle curly dark hair silhouette matching komtis-topeng-kelir-scene.png
    const hairPuffs: Array<[number, number, number]> = [
      [256, 152, 74],
      [196, 174, 46],
      [182, 212, 34],
      [214, 134, 42],
      [268, 118, 44],
      [314, 146, 42],
      [330, 192, 40],
      [326, 232, 30],
      [188, 240, 26],
    ];
    if (mode === 'color') {
      ctx.fillStyle = rimHex;
      for (const [hx, hy, hr] of hairPuffs) {
        ctx.beginPath();
        ctx.arc(hx, hy, hr + 4.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = bodyFill;
    for (const [hx, hy, hr] of hairPuffs) {
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main oval silhouette head + ears
    ctx.beginPath();
    ctx.ellipse(256, 228, 72, 92, 0, 0, Math.PI * 2);
    ctx.fill();

    if (mode === 'color') {
      // === LOCKED TOPENG KELIR FACE (#E4D5B7, STRICTLY 100% NOSE-FREE!) ===
      ctx.beginPath();
      ctx.ellipse(256, 240, 58, 74, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#E4D5B7';
      ctx.fill();

      // Subtle dark forehead hair overlap bangs
      ctx.fillStyle = bodyFill;
      ctx.beginPath();
      ctx.arc(230, 170, 34, 0, Math.PI * 2);
      ctx.arc(276, 168, 36, 0, Math.PI * 2);
      ctx.fill();

      // Hollow pitch-black oval eyes (zero sclera, zero nose!)
      ctx.fillStyle = '#0D0C10';
      ctx.beginPath();
      ctx.ellipse(231, 232, 13.5, 22.5, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(281, 232, 13.5, 22.5, 0.04, 0, Math.PI * 2);
      ctx.fill();

      // Tiny warm-amber pinprick catchlight inside each hollow oval eye
      ctx.fillStyle = '#F7C268';
      ctx.beginPath();
      ctx.arc(227, 224, 3.0, 0, Math.PI * 2);
      ctx.arc(277, 224, 3.0, 0, Math.PI * 2);
      ctx.fill();

      // Minimal flat-dash mouth (subtle unsettling blankness)
      ctx.strokeStyle = '#3C3228';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(246, 286);
      ctx.lineTo(268, 286);
      ctx.stroke();
    }

    ctx.restore();
  };

  const cColor = document.createElement('canvas');
  cColor.width = w;
  cColor.height = h;
  drawSilhouette(cColor.getContext('2d')!, 'color');

  const cShadow = document.createElement('canvas');
  cShadow.width = w;
  cShadow.height = h;
  drawSilhouette(cShadow.getContext('2d')!, 'shadow');

  const sprite = new THREE.CanvasTexture(cColor);
  sprite.colorSpace = THREE.SRGBColorSpace;
  sprite.anisotropy = 4;
  sprite.needsUpdate = true;

  const shadow = new THREE.CanvasTexture(cShadow);
  shadow.needsUpdate = true;

  return {
    sprite,
    shadow,
    canvasWidthPx: w,
    canvasHeightPx: h,
    footBaselineYPx: footY,
  };
}

/**
 * Generates a faceless wispy dark mist entity test texture with TWO faint amber pinpricks ONLY
 * (strictly NO pale human face, matching Blueprint v1.0 entity lock).
 */
export function createTestEntityMistTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  // Wispy vertical mist torso fading softly toward bottom
  const bodyGrad = ctx.createLinearGradient(0, 120, 0, 980);
  bodyGrad.addColorStop(0.0, 'rgba(8, 8, 12, 0.92)');
  bodyGrad.addColorStop(0.35, 'rgba(10, 10, 14, 0.86)');
  bodyGrad.addColorStop(0.72, 'rgba(12, 12, 16, 0.45)');
  bodyGrad.addColorStop(1.0, 'rgba(12, 12, 16, 0.0)');

  ctx.save();
  ctx.filter = 'blur(8px)';
  ctx.fillStyle = bodyGrad;
  // Soft rounded tall head silhouette
  ctx.beginPath();
  ctx.ellipse(256, 225, 76, 98, 0, 0, Math.PI * 2);
  ctx.fill();
  // Sloping hunched shoulders & elongated dark mist column
  ctx.beginPath();
  ctx.moveTo(190, 290);
  ctx.quadraticCurveTo(132, 360, 142, 620);
  ctx.quadraticCurveTo(154, 830, 178, 960);
  ctx.lineTo(334, 960);
  ctx.quadraticCurveTo(358, 820, 370, 620);
  ctx.quadraticCurveTo(380, 360, 322, 290);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // TWO faint warm-amber pinprick eyes ONLY (strictly zero pale human mask!)
  for (const ex of [232, 278]) {
    const glow = ctx.createRadialGradient(ex, 226, 1, ex, 226, 16);
    glow.addColorStop(0.0, 'rgba(255, 208, 118, 0.95)');
    glow.addColorStop(0.35, 'rgba(235, 164, 62, 0.35)');
    glow.addColorStop(1.0, 'rgba(235, 164, 62, 0.0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ex, 226, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFE3A3';
    ctx.beginPath();
    ctx.arc(ex, 226, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
