export type VisemeShape = 'rest';

export type KomtisSpeaker = 'Narrator';

export type KomtisExpression = 'NEUTRAL' | 'HUSHED' | 'TENSE' | 'WHISPER' | 'DREAD';

export interface TimingWord {
  word: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface TimingViseme {
  viseme: VisemeShape;
  startFrame: number;
  endFrame: number;
  startSec?: number;
  endSec?: number;
}

export interface TimingLine {
  id: string;
  speaker: KomtisSpeaker;
  text: string;
  caption: string;
  delivery: string;
  expression: KomtisExpression;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  words: TimingWord[];
  visemes: TimingViseme[];
}

export interface TimingSfx {
  id: string;
  name: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export interface AudioTimingManifest {
  schemaVersion: '1.0';
  showId?: string;
  episodeId: string;
  fps: 24;
  durationSec: number;
  durationFrames: number;
  masterAudio: string;
  lines: TimingLine[];
  sfx: TimingSfx[];
}

export const KOMTIS_EPISODE_FRAME_BUDGET = {
  fps: 24,
  minSec: 120,
  maxSec: 150,
  minFrames: 2880,
  maxFrames: 3600,
  endCardFrames: 72,
} as const;
