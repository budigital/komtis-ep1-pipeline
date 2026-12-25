import React from 'react';

export const TIKTOK_SAFE_BOUNDS = {
  width: 1080,
  height: 1920,
  top: 150,
  bottom: 420,
  left: 160,
  right: 160,
  safeX: 160,
  safeY: 150,
  safeWidth: 760, // 1080 - 160 - 160 (symmetric, centered at 540px)
  safeHeight: 1350, // 1920 - 150 - 420
  captionBox: {
    x: 180,
    y: 1260,
    width: 720,
    height: 200,
    bottomOffset: 460, // 1920 - (1260 + 200); center X = 180 + 720/2 = 540px
  },
} as const;

export const TikTokSafeZones: React.FC<{ visible: boolean }> = ({ visible }) => {
  if (!visible) return null;

  const { top, bottom, left, right, safeX, safeY, safeWidth, safeHeight, captionBox } =
    TIKTOK_SAFE_BOUNDS;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: top,
          backgroundColor: 'rgba(255, 59, 48, 0.2)',
          borderBottom: '2px dashed rgba(255, 59, 48, 0.85)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: bottom,
          backgroundColor: 'rgba(255, 59, 48, 0.2)',
          borderTop: '2px dashed rgba(255, 59, 48, 0.85)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top,
          bottom,
          left: 0,
          width: left,
          backgroundColor: 'rgba(255, 149, 0, 0.16)',
          borderRight: '2px dashed rgba(255, 149, 0, 0.8)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top,
          bottom,
          right: 0,
          width: right,
          backgroundColor: 'rgba(255, 149, 0, 0.16)',
          borderLeft: '2px dashed rgba(255, 149, 0, 0.8)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: safeX,
          top: safeY,
          width: safeWidth,
          height: safeHeight,
          border: '3px solid rgba(52, 199, 89, 0.9)',
          boxSizing: 'border-box',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: captionBox.x,
          top: captionBox.y,
          width: captionBox.width,
          height: captionBox.height,
          border: '2px dashed rgba(228, 213, 183, 0.95)',
          boxSizing: 'border-box',
        }}
      />
    </div>
  );
};
