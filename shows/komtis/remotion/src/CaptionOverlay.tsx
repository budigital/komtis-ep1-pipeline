import React from 'react';
import { useCurrentFrame } from 'remotion';
import { AudioTimingManifest } from './audioTiming';
import { TIKTOK_SAFE_BOUNDS } from './TikTokSafeZones';

const FONT_STACK = "'Inter', 'Helvetica Neue', system-ui, -apple-system, sans-serif";

export const CaptionOverlay: React.FC<{
  timing: AudioTimingManifest;
  accentHex?: string;
  frameOverride?: number;
}> = ({ timing, accentHex = '#D9933B', frameOverride }) => {
  const hookFrame = useCurrentFrame();
  const frame = frameOverride ?? hookFrame;
  const activeLine = timing.lines.find(
    (line) => frame >= line.startFrame && frame < line.endFrame
  );
  if (!activeLine) return null;

  const { captionBox } = TIKTOK_SAFE_BOUNDS;

  return (
    <div
      style={{
        position: 'absolute',
        left: captionBox.x,
        bottom: captionBox.bottomOffset,
        width: captionBox.width,
        minHeight: captionBox.height,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
        pointerEvents: 'none',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
          maxWidth: captionBox.width,
          padding: '18px 26px',
          background:
            'radial-gradient(ellipse 92% 78% at 50% 56%, rgba(8, 7, 10, 0.56) 0%, rgba(8, 7, 10, 0.28) 60%, rgba(8, 7, 10, 0) 100%)',
        }}
      >
        <div
          style={{
            width: 58,
            height: 2.5,
            borderRadius: 99,
            backgroundColor: accentHex,
            opacity: 0.9,
            boxShadow: '0 0 8px rgba(217, 147, 59, 0.45), 0 1px 4px rgba(0, 0, 0, 0.9)',
          }}
        />
        <div
          style={{
            fontFamily: FONT_STACK,
            fontSize: 36,
            fontWeight: 600,
            lineHeight: 1.28,
            letterSpacing: '0.015em',
            color: '#F2E8D5',
            textShadow:
              '0 0 6px rgba(8, 7, 10, 0.95), 0 2px 10px rgba(6, 5, 8, 0.98), 0 5px 22px rgba(6, 5, 8, 0.9)',
            whiteSpace: 'pre-line',
          }}
        >
          {activeLine.caption}
        </div>
      </div>
    </div>
  );
};
