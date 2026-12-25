import * as THREE from 'three';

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

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

export interface KosanTexturePack {
  wallMap: THREE.CanvasTexture;
  wallRoughness: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  tileMap: THREE.CanvasTexture;
  tileRoughness: THREE.CanvasTexture;
  tileBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodRoughness: THREE.CanvasTexture;
  ceilingMap: THREE.CanvasTexture;
  glowBeamMap: THREE.CanvasTexture;
  doorGapSpillCleanMap: THREE.CanvasTexture;
  doorGapSpillBlockedMap: THREE.CanvasTexture;
  nightSkyWindowMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  doorPlates: Record<string, THREE.CanvasTexture>;
}

/**
 * Deterministic weathered damp concrete plaster textures (Indonesian kosan corridor walls).
 */
function buildConcreteWallTextures(): {
  map: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;
  const [cMap, ctx] = makeCanvas(w, h);
  const [cRough, rCtx] = makeCanvas(w, h);
  const [cBump, bCtx] = makeCanvas(w, h);
  const rng = mulberry32(0x41a7c311);

  // Base aged grey-taupe plaster (slightly lifted so damp mottling reads clearly under low light)
  ctx.fillStyle = '#736D63';
  ctx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#D8D8D8';
  rCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Vertical damp seepage gradient near floor & subtle water darkening near ceiling
  const dampGrad = ctx.createLinearGradient(0, 0, 0, h);
  dampGrad.addColorStop(0.0, 'rgba(30, 28, 25, 0.55)');
  dampGrad.addColorStop(0.16, 'rgba(65, 62, 55, 0.08)');
  dampGrad.addColorStop(0.68, 'rgba(65, 62, 55, 0.0)');
  dampGrad.addColorStop(0.88, 'rgba(38, 37, 32, 0.36)');
  dampGrad.addColorStop(1.0, 'rgba(24, 24, 20, 0.65)');
  ctx.fillStyle = dampGrad;
  ctx.fillRect(0, 0, w, h);

  // Blotchy damp concrete patches & plaster peeling marks
  for (let i = 0; i < 150; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const rad = 18 + rng() * 68;
    const isDamp = y > h * 0.62 ? rng() > 0.28 : rng() > 0.6;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    if (isDamp) {
      g.addColorStop(0, `rgba(42, 40, 35, ${(0.08 + rng() * 0.14).toFixed(2)})`);
      g.addColorStop(1, 'rgba(42, 40, 35, 0)');
      // Damp spots are slightly glossier (lower roughness)
      const rg = rCtx.createRadialGradient(x, y, 2, x, y, rad);
      rg.addColorStop(0, 'rgba(130, 130, 130, 0.35)');
      rg.addColorStop(1, 'rgba(130, 130, 130, 0)');
      rCtx.fillStyle = rg;
      rCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    } else {
      g.addColorStop(0, `rgba(116, 108, 96, ${(0.06 + rng() * 0.1).toFixed(2)})`);
      g.addColorStop(1, 'rgba(116, 108, 96, 0)');
    }
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    const bg = bCtx.createRadialGradient(x, y, 2, x, y, rad * 0.7);
    const tone = rng() > 0.5 ? 158 : 102;
    bg.addColorStop(0, `rgba(${tone},${tone},${tone},0.22)`);
    bg.addColorStop(1, `rgba(${tone},${tone},${tone},0)`);
    bCtx.fillStyle = bg;
    bCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // Vertical rain/humidity streaks descending from ceiling line
  for (let i = 0; i < 42; i++) {
    const x = rng() * w;
    const len = 45 + rng() * 190;
    const sw = 1.5 + rng() * 5;
    const sg = ctx.createLinearGradient(x, 0, x, len);
    sg.addColorStop(0, `rgba(34, 31, 28, ${(0.14 + rng() * 0.2).toFixed(2)})`);
    sg.addColorStop(1, 'rgba(34, 31, 28, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, 0, sw, len);
  }

  // Rising damp stains near bottom edge
  for (let i = 0; i < 28; i++) {
    const x = rng() * w;
    const len = 35 + rng() * 115;
    const sw = 12 + rng() * 34;
    const sg = ctx.createLinearGradient(x, h, x, h - len);
    sg.addColorStop(0, `rgba(34, 35, 30, ${(0.24 + rng() * 0.2).toFixed(2)})`);
    sg.addColorStop(1, 'rgba(34, 35, 30, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x - sw / 2, h - len, sw, len);
  }

  // Fine surface grit & hairline plaster cracks
  for (let i = 0; i < 2600; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const v = rng() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},0.035)`;
    ctx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = `rgba(${v},${v},${v},0.10)`;
    bCtx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.strokeStyle = 'rgba(32, 29, 25, 0.35)';
  ctx.lineWidth = 1;
  for (let c = 0; c < 6; c++) {
    let cx = rng() * w;
    let cy = rng() * h * 0.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      cx += (rng() - 0.5) * 26;
      cy += 10 + rng() * 22;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  const wrap = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.2, 1.0);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };
  return {
    map: wrap(cMap, true),
    roughness: wrap(cRough, false),
    bump: wrap(cBump, false),
  };
}

/**
 * Glossy, slightly worn Indonesian ceramic tile floor (contrasting smooth tiles vs matte grout).
 */
function buildTileFloorTextures(): {
  map: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 512;
  const tiles = 4; // 4x4 grid per repeat
  const cell = size / tiles;
  const [cMap, ctx] = makeCanvas(size, size);
  const [cRough, rCtx] = makeCanvas(size, size);
  const [cBump, bCtx] = makeCanvas(size, size);
  const rng = mulberry32(0x7a931ef3);

  // Dark dirty recessed grout base (matte dark so it never glows brighter than tiles!)
  ctx.fillStyle = '#141210';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#EAEAEA'; // rough matte grout (~0.92 effective roughness)
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#222222'; // recessed grout
  bCtx.fillRect(0, 0, size, size);

  const grout = 4;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const x = tx * cell + grout / 2;
      const y = ty * cell + grout / 2;
      const s = cell - grout;
      const shade = Math.round(112 + (rng() - 0.5) * 18);
      const r = shade + 6;
      const g = shade + 1;
      const b = shade - 7;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, s, s);

      // Subtle glossy ceramic inner sheen + worn scuffs
      const tg = ctx.createLinearGradient(x, y, x + s, y + s);
      tg.addColorStop(0, 'rgba(255,245,225,0.08)');
      tg.addColorStop(0.5, 'rgba(0,0,0,0.03)');
      tg.addColorStop(1, 'rgba(30,25,20,0.09)');
      ctx.fillStyle = tg;
      ctx.fillRect(x, y, s, s);

      // Balanced worn ceramic sheen (0.42..0.56 roughness: keeps warm wet-tile streaks without blinding hotspot!)
      const rv = Math.round(108 + rng() * 34);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 2, y + 2, s - 4, s - 4);

      // Raised flat tile in bump map
      bCtx.fillStyle = '#CCCCCC';
      bCtx.fillRect(x + 2, y + 2, s - 4, s - 4);

      // Minor foot-traffic scuff specks
      for (let k = 0; k < 22; k++) {
        const sx = x + rng() * s;
        const sy = y + rng() * s;
        const sr = 4 + rng() * 14;
        const sc = ctx.createRadialGradient(sx, sy, 1, sx, sy, sr);
        sc.addColorStop(0, 'rgba(38, 33, 27, 0.14)');
        sc.addColorStop(1, 'rgba(38, 33, 27, 0)');
        ctx.fillStyle = sc;
        ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);

        rCtx.fillStyle = 'rgba(195,195,195,0.22)';
        rCtx.fillRect(sx - sr / 2, sy - sr / 2, sr, sr);
      }
    }
  }

  const wrap = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    // 1 tile ~ 0.34m so corridor width (1.9m) gets ~5.5 tiles across, matching reference!
    tex.repeat.set(3.6, 8.8);
    tex.anisotropy = 4;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };
  return {
    map: wrap(cMap, true),
    roughness: wrap(cRough, false),
    bump: wrap(cBump, false),
  };
}

/**
 * Aged dark teak/mahogany wood grain for kosan bedroom doors & shoe rack.
 */
function buildWoodTextures(): { map: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const w = 256;
  const h = 512;
  const [cMap, ctx] = makeCanvas(w, h);
  const [cRough, rCtx] = makeCanvas(w, h);
  const rng = mulberry32(0x28df001b);

  ctx.fillStyle = '#4B3221';
  ctx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#A8A8A8';
  rCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 180; i++) {
    const x = rng() * w;
    const sw = 1 + rng() * 5;
    const dark = rng() > 0.45;
    ctx.fillStyle = dark
      ? `rgba(34, 20, 12, ${(0.09 + rng() * 0.16).toFixed(2)})`
      : `rgba(116, 78, 49, ${(0.06 + rng() * 0.12).toFixed(2)})`;
    ctx.fillRect(x, 0, sw, h);

    rCtx.fillStyle = dark ? 'rgba(130,130,130,0.2)' : 'rgba(195,195,195,0.2)';
    rCtx.fillRect(x, 0, sw, h);
  }

  // Hand-oil darkening near mid-handle zone
  const wear = ctx.createRadialGradient(w * 0.8, h * 0.54, 10, w * 0.8, h * 0.54, 120);
  wear.addColorStop(0, 'rgba(20, 12, 8, 0.42)');
  wear.addColorStop(1, 'rgba(20, 12, 8, 0)');
  ctx.fillStyle = wear;
  ctx.fillRect(0, 0, w, h);

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;
  const roughness = new THREE.CanvasTexture(cRough);
  roughness.needsUpdate = true;
  return { map, roughness };
}

function buildCeilingTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rng = mulberry32(0x1105c44d);
  ctx.fillStyle = '#4A463F';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const r = 16 + rng() * 44;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rng() > 0.45 ? 'rgba(30,28,25,0.18)' : 'rgba(92,86,78,0.10)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Weathered Indonesian kosan door number plate canvas (easily swappable with ep1-sprites/door-plates/*.png).
 */
export function buildDoorPlateTexture(label: string): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 128);
  // Oxidized dark bronze/enamel plate
  ctx.fillStyle = '#1E1A16';
  ctx.fillRect(0, 0, 256, 128);
  // Inner distressed border
  ctx.strokeStyle = '#9D7B4A';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 232, 104);
  // Corner mounting rivets
  ctx.fillStyle = '#6D5635';
  for (const [rx, ry] of [
    [28, 28],
    [228, 28],
    [28, 100],
    [228, 100],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Crisp parchment digits
  ctx.fillStyle = '#E4D5B7';
  ctx.font = 'bold 68px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 67);

  // Subtle top grime
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(15, 12, 10, 0.35)');
  g.addColorStop(0.5, 'rgba(15, 12, 10, 0.0)');
  g.addColorStop(1, 'rgba(15, 12, 10, 0.25)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function buildGlowBeamTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, 'rgba(255, 196, 102, 0.52)');
  g.addColorStop(0.32, 'rgba(240, 162, 68, 0.28)');
  g.addColorStop(0.72, 'rgba(218, 126, 40, 0.10)');
  g.addColorStop(1.0, 'rgba(200, 110, 32, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);

  // Soft lateral falloff mask via destination-in
  ctx.globalCompositeOperation = 'destination-in';
  const h = ctx.createLinearGradient(0, 0, 256, 0);
  h.addColorStop(0.0, 'rgba(0,0,0,0)');
  h.addColorStop(0.22, 'rgba(0,0,0,1)');
  h.addColorStop(0.78, 'rgba(0,0,0,1)');
  h.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = h;
  ctx.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Floor-gap light wedge spilling under Door 04 into Bedroom 04.
 * When `withFootBlockers = true`, carves two eerie motionless bare-foot shadow lanes!
 */
function buildDoorGapSpillTexture(withFootBlockers: boolean): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const [c, ctx] = makeCanvas(w, h);
  ctx.clearRect(0, 0, w, h);

  // Trapezoidal amber wedge widening slightly into the bedroom (top=door gap, bottom=far floor)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.17, 0);
  ctx.lineTo(w * 0.83, 0);
  ctx.lineTo(w * 0.99, h);
  ctx.lineTo(w * 0.01, h);
  ctx.closePath();
  ctx.clip();

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, 'rgba(255, 206, 118, 0.96)');
  grad.addColorStop(0.14, 'rgba(242, 168, 72, 0.68)');
  grad.addColorStop(0.45, 'rgba(202, 122, 42, 0.28)');
  grad.addColorStop(0.85, 'rgba(165, 92, 28, 0.06)');
  grad.addColorStop(1.0, 'rgba(140, 74, 20, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (withFootBlockers) {
    // Carve two crisp dark shadow streaks breaking the amber light right behind the door gap!
    ctx.globalCompositeOperation = 'destination-out';
    ctx.filter = 'blur(3.5px)';
    // Left bare-foot shadow blocker (elongated trapezoid away from light)
    ctx.fillStyle = 'rgba(0,0,0,0.96)';
    ctx.beginPath();
    ctx.moveTo(w * 0.34, 0);
    ctx.lineTo(w * 0.44, 0);
    ctx.lineTo(w * 0.42, h * 0.98);
    ctx.lineTo(w * 0.23, h * 0.98);
    ctx.closePath();
    ctx.fill();

    // Right bare-foot shadow blocker
    ctx.beginPath();
    ctx.moveTo(w * 0.56, 0);
    ctx.lineTo(w * 0.66, 0);
    ctx.lineTo(w * 0.77, h * 0.98);
    ctx.lineTo(w * 0.58, h * 0.98);
    ctx.closePath();
    ctx.fill();
    ctx.filter = 'none';
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildNightSkyWindowTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#132030');
  g.addColorStop(0.45, '#273A50');
  g.addColorStop(0.82, '#3D5268');
  g.addColorStop(1.0, '#233142');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Faint misty moon glow off upper-left
  const m = ctx.createRadialGradient(160, 145, 16, 160, 145, 220);
  m.addColorStop(0.0, 'rgba(182, 206, 228, 0.55)');
  m.addColorStop(0.45, 'rgba(116, 146, 174, 0.24)');
  m.addColorStop(1.0, 'rgba(50, 70, 92, 0)');
  ctx.fillStyle = m;
  ctx.fillRect(0, 0, 512, 512);

  // Misty horizontal fog strata
  const rng = mulberry32(0x33bb8811);
  for (let i = 0; i < 16; i++) {
    const y = 180 + rng() * 290;
    const h = 18 + rng() * 54;
    const fg = ctx.createLinearGradient(0, y, 0, y + h);
    fg.addColorStop(0, 'rgba(150, 174, 198, 0)');
    fg.addColorStop(0.5, `rgba(146, 172, 198, ${(0.08 + rng() * 0.1).toFixed(2)})`);
    fg.addColorStop(1, 'rgba(150, 174, 198, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, y, 512, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildContactShadowTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(8, 7, 6, 0.72)');
  g.addColorStop(0.45, 'rgba(10, 9, 8, 0.36)');
  g.addColorStop(1.0, 'rgba(10, 9, 8, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createKosanTexturePack(): KosanTexturePack {
  const wall = buildConcreteWallTextures();
  const tile = buildTileFloorTextures();
  const wood = buildWoodTextures();
  const doorPlates: Record<string, THREE.CanvasTexture> = {};
  for (const num of ['01', '02', '03', '04', '05', '06', '07']) {
    doorPlates[num] = buildDoorPlateTexture(num);
  }
  return {
    wallMap: wall.map,
    wallRoughness: wall.roughness,
    wallBump: wall.bump,
    tileMap: tile.map,
    tileRoughness: tile.roughness,
    tileBump: tile.bump,
    woodMap: wood.map,
    woodRoughness: wood.roughness,
    ceilingMap: buildCeilingTexture(),
    glowBeamMap: buildGlowBeamTexture(),
    doorGapSpillCleanMap: buildDoorGapSpillTexture(false),
    doorGapSpillBlockedMap: buildDoorGapSpillTexture(true),
    nightSkyWindowMap: buildNightSkyWindowTexture(),
    contactShadowMap: buildContactShadowTexture(),
    doorPlates,
  };
}
