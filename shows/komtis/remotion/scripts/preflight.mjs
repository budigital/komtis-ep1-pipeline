import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REMOTION_ROOT = path.resolve(__dirname, '..');
const SHOW_ROOT = path.resolve(REMOTION_ROOT, '..');
const REPO_ROOT = path.resolve(SHOW_ROOT, '..', '..');

const SHOW_JSON_PATH = path.join(SHOW_ROOT, 'show.json');
const SCHEMA_PATH = path.join(REPO_ROOT, 'pipeline', 'schemas', 'audio-timing.schema.json');
const SAFE_ZONES_PATH = path.join(REMOTION_ROOT, 'src', 'TikTokSafeZones.tsx');
const DEFAULT_ANCHORS_PATH = path.join(SHOW_ROOT, 'sets', 'komtis-kosan-modular-v1-anchors.json');
const STUB_MANIFEST_PATH = path.join(__dirname, 'stub-audio-timing.json');

const EXPECTED_SAMPLE_RATE = 48000;
const DURATION_TOLERANCE_SEC = 0.05;
const MIN_BREATH_GAP_FRAMES = 6;

function loadShowConfig(showPath = SHOW_JSON_PATH) {
  if (!fs.existsSync(showPath)) {
    throw new Error(`Missing show.json at ${showPath}`);
  }
  const show = JSON.parse(fs.readFileSync(showPath, 'utf8'));
  const specs = show.specs ?? {};
  const captions = specs.safeZones?.captions ?? {};
  const cast = show.cast ?? {};
  const pipeline = show.pipeline ?? {};

  return {
    show,
    showId: show.id ?? 'komtis',
    fps: specs.fps ?? 24,
    width: specs.width ?? 1080,
    height: specs.height ?? 1920,
    minEpisodeFrames: specs.defaultEpisodeFrames ?? 2880,
    maxEpisodeFrames: specs.maxEpisodeFrames ?? 3600,
    captionCenterX: captions.centerX ?? 540,
    captionXMin: captions.xMin ?? 180,
    captionXMax: captions.xMax ?? 900,
    captionYMin: captions.yMin ?? 1260,
    captionYMax: captions.yMax ?? 1460,
    maxCharsPerLine: captions.maxCharsPerLine ?? 28,
    maxLines: captions.maxLines ?? 2,
    speakers: new Set(cast.speakers ?? ['Narrator']),
    voiceOffSpeakers: new Set(cast.voiceOffSpeakers ?? ['Narrator']),
    expressions: new Set(
      cast.expressions ?? ['NEUTRAL', 'HUSHED', 'TENSE', 'WHISPER', 'DREAD']
    ),
    visemes: new Set(pipeline.visemes ?? ['rest']),
  };
}

function loadSharedSchema(schemaPath = SCHEMA_PATH) {
  if (!fs.existsSync(schemaPath)) {
    throw new Error(`Missing canonical schema: ${schemaPath}`);
  }
  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
  if (schema.properties?.fps?.const !== 24) {
    throw new Error(`Schema ${schemaPath} fps const must be 24`);
  }
  return schema;
}

function loadAnchorsBounds(anchorsPath = DEFAULT_ANCHORS_PATH) {
  if (!fs.existsSync(anchorsPath)) {
    return null;
  }
  return JSON.parse(fs.readFileSync(anchorsPath, 'utf8'));
}

function validateSafeZoneMath(cfg) {
  const errors = [];
  if (!fs.existsSync(SAFE_ZONES_PATH)) {
    return [`Missing safe-zones source: ${SAFE_ZONES_PATH}`];
  }
  const source = fs.readFileSync(SAFE_ZONES_PATH, 'utf8');
  const blockMatch = source.match(/captionBox\s*:\s*\{([\s\S]*?)\}/);
  if (!blockMatch) return [`Could not locate captionBox in ${SAFE_ZONES_PATH}`];

  const num = (key) => {
    const m = blockMatch[1].match(new RegExp(`${key}\\s*:\\s*(\\d+)`));
    return m ? Number(m[1]) : null;
  };
  const x = num('x');
  const y = num('y');
  const width = num('width');
  const height = num('height');
  const bottomOffset = num('bottomOffset');
  if ([x, y, width, height, bottomOffset].some((v) => v === null)) {
    return [`Incomplete numeric captionBox fields in ${SAFE_ZONES_PATH}`];
  }
  const center = x + width / 2;
  if (center !== cfg.captionCenterX) {
    errors.push(`captionBox center is ${center} px (expected ${cfg.captionCenterX} px)`);
  }
  if (x < cfg.captionXMin || x + width > cfg.captionXMax) {
    errors.push(`captionBox x=${x}..${x + width} exceeds ${cfg.captionXMin}..${cfg.captionXMax}`);
  }
  if (y < cfg.captionYMin || y + height > cfg.captionYMax) {
    errors.push(`captionBox y=${y}..${y + height} exceeds ${cfg.captionYMin}..${cfg.captionYMax}`);
  }
  if (cfg.height - (y + height) !== bottomOffset) {
    errors.push(`captionBox bottomOffset=${bottomOffset} disagrees with ${cfg.height - (y + height)}`);
  }

  // Symmetric left/right safe margin check (x: 160..920)
  const leftM = source.match(/left\s*:\s*(\d+)/);
  const rightM = source.match(/right\s*:\s*(\d+)/);
  if (leftM && rightM) {
    const l = Number(leftM[1]);
    const r = Number(rightM[1]);
    if (l !== r || l !== 160) {
      errors.push(`Symmetric safe margins expected left=160, right=160 (got ${l}, ${r})`);
    }
  }
  return errors;
}

export function assertZoneWallClearance(anchorsDoc) {
  const errors = [];
  if (!anchorsDoc) {
    return ['Missing komtis-kosan-modular-v1-anchors.json'];
  }
  const requiredAnchors = [
    'CORRIDOR_MID',
    'DOOR_04_OUTSIDE',
    'DOOR_04_FLOOR_GAP',
    'SHOE_RACK_END',
    'END_WINDOW_BARS',
    'BEDROOM_04_INSIDE',
    'BEDROOM_04_BED_CORNER',
  ];
  const anchors = anchorsDoc.anchors ?? {};
  const zones = anchorsDoc.zones ?? {};

  for (const name of requiredAnchors) {
    const a = anchors[name];
    if (!a) {
      errors.push(`Missing required anchor "${name}"`);
      continue;
    }
    const zone = zones[a.zone];
    if (!zone) {
      errors.push(`Anchor "${name}" references unknown zone "${a.zone}"`);
      continue;
    }
    const r = a.clearanceRadius ?? 0.14;
    const p = a.position;
    if (p.y < zone.floorY - 1e-6) {
      errors.push(`Anchor "${name}" y=${p.y} dips below floorY=${zone.floorY}`);
    }
    if (p.x - r < zone.minX - 1e-4 || p.x + r > zone.maxX + 1e-4) {
      errors.push(
        `Anchor "${name}" x=${p.x} (r=${r}) violates zone "${a.zone}" X=[${zone.minX}, ${zone.maxX}]`
      );
    }
    if (p.z - r < zone.minZ - 1e-4 || p.z + r > zone.maxZ + 1e-4) {
      errors.push(
        `Anchor "${name}" z=${p.z} (r=${r}) violates zone "${a.zone}" Z=[${zone.minZ}, ${zone.maxZ}]`
      );
    }
  }
  return errors;
}

function validateAudioTiming(manifest, cfg, schema, opts = { checkFullEpisodeLength: false }) {
  const errors = [];
  const warnings = [];
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    return { errors: ['Manifest root must be a JSON object'], warnings };
  }

  for (const key of schema.required ?? []) {
    if (!(key in manifest)) errors.push(`Missing required top-level key "${key}"`);
  }
  const allowedTop = new Set(Object.keys(schema.properties ?? {}));
  for (const key of Object.keys(manifest)) {
    if (allowedTop.size > 0 && !allowedTop.has(key)) {
      errors.push(`Unexpected top-level property "${key}" (additionalProperties=false)`);
    }
  }
  if (manifest.schemaVersion !== '1.0') {
    errors.push(`schemaVersion must be "1.0", got ${JSON.stringify(manifest.schemaVersion)}`);
  }
  if (manifest.showId !== undefined && manifest.showId !== cfg.showId) {
    errors.push(`showId ${JSON.stringify(manifest.showId)} !== show.json "${cfg.showId}"`);
  }
  if (manifest.fps !== cfg.fps) {
    errors.push(`fps must be ${cfg.fps}, got ${JSON.stringify(manifest.fps)}`);
  }
  if (!Number.isInteger(manifest.durationFrames) || manifest.durationFrames < 1) {
    errors.push(`durationFrames must be positive integer`);
  } else {
    if (manifest.durationFrames !== Math.round(manifest.durationSec * cfg.fps)) {
      errors.push(
        `durationFrames (${manifest.durationFrames}) !== Math.round(durationSec * ${cfg.fps})`
      );
    }
    if (
      opts.checkFullEpisodeLength &&
      (manifest.durationFrames < cfg.minEpisodeFrames ||
        manifest.durationFrames > cfg.maxEpisodeFrames)
    ) {
      errors.push(
        `durationFrames (${manifest.durationFrames}) outside komtis range (${cfg.minEpisodeFrames}..${cfg.maxEpisodeFrames}f)`
      );
    }
  }

  const maxFrames = Number.isInteger(manifest.durationFrames) ? manifest.durationFrames : Infinity;
  let prevLine = null;
  for (let i = 0; i < (manifest.lines ?? []).length; i++) {
    const line = manifest.lines[i];
    const tag = `lines[${i}] (${line?.id ?? '?'})`;
    if (!cfg.speakers.has(line.speaker)) {
      errors.push(`${tag}: invalid speaker ${JSON.stringify(line.speaker)}`);
    }
    if (!cfg.expressions.has(line.expression)) {
      errors.push(`${tag}: invalid expression ${JSON.stringify(line.expression)}`);
    }
    if (typeof line.caption !== 'string' || !line.caption.trim()) {
      errors.push(`${tag}: empty caption`);
    } else {
      const capLines = line.caption.split('\n');
      if (capLines.length > cfg.maxLines) {
        errors.push(`${tag}: caption has ${capLines.length} lines (max ${cfg.maxLines})`);
      }
      capLines.forEach((c, idx) => {
        if (c.length === 0) errors.push(`${tag}: empty caption line ${idx + 1}`);
        if (c.length > cfg.maxCharsPerLine) {
          errors.push(
            `${tag}: caption line ${idx + 1} is ${c.length} chars (max ${cfg.maxCharsPerLine}): ${JSON.stringify(c)}`
          );
        }
      });
    }
    if (
      !Number.isInteger(line.startFrame) ||
      !Number.isInteger(line.endFrame) ||
      line.startFrame < 0 ||
      line.startFrame >= line.endFrame ||
      line.endFrame > maxFrames
    ) {
      errors.push(`${tag}: invalid frame bounds ${line.startFrame}..${line.endFrame}`);
    }
    if (prevLine && line.startFrame < prevLine.endFrame) {
      errors.push(`${tag}: overlaps previous line ${prevLine.id}`);
    } else if (prevLine && line.startFrame - prevLine.endFrame < MIN_BREATH_GAP_FRAMES) {
      warnings.push(
        `${tag}: breath gap after ${prevLine.id} is ${line.startFrame - prevLine.endFrame}f (< ${MIN_BREATH_GAP_FRAMES}f)`
      );
    }
    prevLine = line;

    if (!Array.isArray(line.visemes) || line.visemes.length === 0) {
      errors.push(`${tag}: visemes must be non-empty`);
    } else {
      let prevEnd = -1;
      const voiceOff = cfg.voiceOffSpeakers.has(line.speaker);
      line.visemes.forEach((v, vi) => {
        if ('shape' in v) {
          errors.push(`${tag}.visemes[${vi}]: legacy "shape" disallowed; use "viseme"`);
        }
        if (!cfg.visemes.has(v.viseme)) {
          errors.push(`${tag}.visemes[${vi}]: invalid viseme ${JSON.stringify(v.viseme)}`);
        }
        if (voiceOff && v.viseme !== 'rest') {
          errors.push(`${tag}.visemes[${vi}]: ${line.speaker} must emit "rest" only`);
        }
        if (
          !Number.isInteger(v.startFrame) ||
          !Number.isInteger(v.endFrame) ||
          v.startFrame < 0 ||
          v.startFrame >= v.endFrame ||
          v.endFrame > maxFrames
        ) {
          errors.push(`${tag}.visemes[${vi}]: invalid frame bounds`);
        }
        if (v.startFrame < prevEnd) {
          errors.push(`${tag}.visemes[${vi}]: overlaps previous viseme`);
        }
        prevEnd = v.endFrame;
      });
    }
  }
  return { errors, warnings };
}

function validateMasterAudio(manifestPath, manifest, fps) {
  const errors = [];
  const warnings = [];
  const episodeDir = path.dirname(manifestPath);
  const candidates = [
    path.resolve(episodeDir, manifest.masterAudio),
    path.resolve(REMOTION_ROOT, 'public', manifest.masterAudio),
  ];
  const audioFile = candidates.find((p) => fs.existsSync(p));
  if (!audioFile) {
    warnings.push(`Master audio not found on disk (${candidates[0]}); skipped ffprobe check`);
    return { errors, warnings };
  }
  try {
    const raw = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'stream=sample_rate,codec_type', '-show_entries', 'format=duration', '-of', 'json', audioFile],
      { encoding: 'utf8' }
    );
    const probe = JSON.parse(raw);
    const stream = (probe.streams ?? []).find((s) => s.codec_type === 'audio');
    if (Number(stream?.sample_rate ?? 0) !== EXPECTED_SAMPLE_RATE) {
      errors.push(`Master audio sample rate must be ${EXPECTED_SAMPLE_RATE} Hz`);
    }
    const expected = manifest.durationFrames / fps;
    if (Math.abs(Number(probe.format?.duration ?? 0) - expected) > DURATION_TOLERANCE_SEC) {
      errors.push(`Master audio duration mismatch vs durationFrames/${fps}`);
    }
  } catch (err) {
    warnings.push(`ffprobe failed: ${err.message}`);
  }
  return { errors, warnings };
}

function checkNoCeritakomuBranding() {
  const errors = [];
  const filesToScan = [
    path.join(REMOTION_ROOT, 'src', 'KomtisEndCard.tsx'),
    path.join(REMOTION_ROOT, 'src', 'CaptionOverlay.tsx'),
  ];
  for (const f of filesToScan) {
    if (!fs.existsSync(f)) continue;
    const text = fs.readFileSync(f, 'utf8');
    if (/@?ceritakomu/i.test(text)) {
      errors.push(`Rebrand leak: found "@ceritakomu" reference inside ${f}`);
    }
  }
  return errors;
}

function runSelfTest(cfg, schema) {
  const bad = {
    schemaVersion: '1.0',
    showId: cfg.showId,
    episodeId: 'self-test-bad',
    fps: 24,
    durationSec: 2.0,
    durationFrames: 48,
    masterAudio: 'audio/stub.wav',
    lines: [
      {
        id: 'BAD1',
        speaker: 'Narrator',
        text: 'Ini terlalu panjang.',
        caption: 'Ini terlalu panjang sekali untuk satu baris caption',
        delivery: 'hushed',
        expression: 'INVALID_EXPR',
        startSec: 0,
        endSec: 2.0,
        startFrame: 0,
        endFrame: 48,
        words: [],
        visemes: [{ shape: 'A', viseme: 'A', startFrame: 0, endFrame: 48 }],
      },
    ],
    sfx: [],
  };
  const res = validateAudioTiming(bad, cfg, schema, { checkFullEpisodeLength: false });
  const wallBad = assertZoneWallClearance({
    zones: { corridor: { minX: -0.95, maxX: 0.95, minZ: -6.8, maxZ: 3.2, floorY: 0 } },
    anchors: { CORRIDOR_MID: { zone: 'corridor', position: { x: 0.94, y: 0, z: 0 }, clearanceRadius: 0.14 } },
  });
  const errors = [];
  if (res.errors.length < 4) errors.push(`Self-test expected >=4 manifest errors, got ${res.errors.length}`);
  if (wallBad.length === 0) errors.push('Self-test failed to detect corridor wall clipping');
  return errors;
}

function main() {
  const args = process.argv.slice(2);
  let targetArg = null;
  let anchorsArg = null;
  let checkEpisodeLength = false;
  let doSelfTest = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--anchors' && args[i + 1]) anchorsArg = path.resolve(process.cwd(), args[++i]);
    else if (args[i] === '--episode-length') checkEpisodeLength = true;
    else if (args[i] === '--self-test') doSelfTest = true;
    else if (!args[i].startsWith('--') && !targetArg) targetArg = args[i];
  }

  const manifestPath = targetArg ? path.resolve(process.cwd(), targetArg) : STUB_MANIFEST_PATH;
  const anchorsPath = anchorsArg ?? DEFAULT_ANCHORS_PATH;
  const cfg = loadShowConfig();
  const schema = loadSharedSchema();
  const anchorsDoc = loadAnchorsBounds(anchorsPath);

  const errors = [];
  const warnings = [];

  if (!fs.existsSync(manifestPath)) {
    errors.push(`Missing manifest: ${manifestPath}`);
  } else {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const t = validateAudioTiming(manifest, cfg, schema, { checkFullEpisodeLength: checkEpisodeLength });
    errors.push(...t.errors);
    warnings.push(...t.warnings);
    const a = validateMasterAudio(manifestPath, manifest, cfg.fps);
    errors.push(...a.errors);
    warnings.push(...a.warnings);
  }
  errors.push(...validateSafeZoneMath(cfg));
  errors.push(...assertZoneWallClearance(anchorsDoc));
  errors.push(...checkNoCeritakomuBranding());
  if (doSelfTest) errors.push(...runSelfTest(cfg, schema));

  console.log(`Show config:   ${SHOW_JSON_PATH} (${cfg.showId}, ${cfg.fps} fps)`);
  console.log(`Shared schema: ${SCHEMA_PATH}`);
  console.log(`Anchors file:  ${anchorsPath}`);
  console.log(`Target:        ${manifestPath}`);
  if (warnings.length) {
    console.log(`\nWARNINGS (${warnings.length}):`);
    warnings.forEach((w) => console.log(`  - [WARN] ${w}`));
  }
  if (errors.length) {
    console.error(`\nFAILED (${errors.length} error(s)):`);
    errors.forEach((e) => console.error(`  - [FAIL] ${e}`));
    process.exit(1);
  }
  console.log('\nPASS: All komtis pre-flight checks passed (0 errors).');
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isCli) main();
