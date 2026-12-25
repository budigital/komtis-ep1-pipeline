import React, { useMemo } from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { TIKTOK_SAFE_BOUNDS } from './TikTokSafeZones';

export type KomtisThemeAccent = 'kosan' | 'jalanMalam' | 'pamali';

const THEME_ACCENT_HEX: Record<KomtisThemeAccent, string> = {
  kosan: '#D9933B', // warm amber
  jalanMalam: '#7D8B52', // sickly olive
  pamali: '#9E3E3B', // muted crimson
};

export interface KomtisEndCardProps {
  /** Frame where card starts fading in; defaults to durationInFrames - durationFrames */
  startFrame?: number;
  /** Locked 72f (3.0s @ 24 fps) default */
  durationFrames?: number;
  /** Swappable brand stamp — never hardcode the main-channel handle here */
  brandStamp?: string;
  /** Minimal episode badge */
  badgeText?: string;
  /** Episode title or closing whisper line */
  titleText?: string;
  /** Short atmospheric closing line / teaser */
  subtitleText?: string;
  /** Left 8px accent bar theme color */
  theme?: KomtisThemeAccent;
  /** Optional explicit frame override for batched QC stills */
  frameOverride?: number;
}

const FONT_STACK = "'Inter', 'Helvetica Neue', system-ui, -apple-system, sans-serif";

/**
 * Swappable 72f KOMTIS — KOMU MISTIS End Card.
 * Stays strictly inside symmetric safe zone x: 160..920, y: 150..1500.
 * Zero main-channel branding baked in so the show stays cleanly rebrand-ready.
 */
export const KomtisEndCard: React.FC<KomtisEndCardProps> = ({
  startFrame,
  durationFrames = 72,
  brandStamp = 'KOMTIS — KOMU MISTIS',
  badgeText = 'KOMTIS · ONE-SHOT',
  titleText = 'SELESAI',
  subtitleText = 'Jangan pindahkan sandal di depan pintumu.',
  theme = 'kosan',
  frameOverride,
}) => {
  const hookFrame = useCurrentFrame();
  const frame = frameOverride ?? hookFrame;
  const { durationInFrames } = useVideoConfig();

  const cardStart = startFrame ?? Math.max(0, durationInFrames - durationFrames);
  if (frame < cardStart) return null;

  const localFrame = frame - cardStart;
  const accentHex = THEME_ACCENT_HEX[theme];

  const bgOpacity = interpolate(localFrame, [0, 22], [0, 0.9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const contentOpacity = interpolate(localFrame, [10, 32], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const contentY = interpolate(localFrame, [10, 34], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const barScaleY = interpolate(localFrame, [6, 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const { safeX, safeY, safeWidth, safeHeight } = TIKTOK_SAFE_BOUNDS;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: FONT_STACK,
      }}
    >
      {/* Full-frame darkness veil */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse at 50% 48%, rgba(16, 15, 20, ${
            bgOpacity * 0.92
          }) 0%, rgba(8, 7, 10, ${Math.min(0.98, bgOpacity * 1.12)}) 100%)`,
        }}
      />

      {/* Safe-zone lockup (centered inside x: 160..920) */}
      <div
        style={{
          position: 'absolute',
          left: safeX,
          top: safeY,
          width: safeWidth,
          height: safeHeight,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 44px',
          boxSizing: 'border-box',
          textAlign: 'center',
          opacity: contentOpacity,
          transform: `translateY(${contentY.toFixed(2)}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            gap: 24,
            textAlign: 'left',
            maxWidth: 640,
          }}
        >
          {/* Signature 8px vertical color-coded bar */}
          <div
            style={{
              width: 8,
              borderRadius: 4,
              backgroundColor: accentHex,
              transformOrigin: 'center top',
              transform: `scaleY(${barScaleY.toFixed(3)})`,
              boxShadow: `0 0 18px ${accentHex}66`,
              flexShrink: 0,
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                display: 'inline-flex',
                alignSelf: 'flex-start',
                padding: '6px 14px',
                borderRadius: 6,
                backgroundColor: 'rgba(228, 213, 183, 0.08)',
                border: `1px solid ${accentHex}88`,
                color: '#E4D5B7',
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
              }}
            >
              {badgeText}
            </div>
            <div
              style={{
                fontSize: 64,
                fontWeight: 800,
                lineHeight: 1.06,
                letterSpacing: '0.08em',
                color: '#E4D5B7',
                textShadow: '0 4px 20px rgba(0, 0, 0, 0.75)',
              }}
            >
              {titleText}
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 500,
                lineHeight: 1.35,
                color: 'rgba(228, 213, 183, 0.86)',
                maxWidth: 520,
              }}
            >
              {subtitleText}
            </div>
            <div
              style={{
                marginTop: 18,
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: '0.22em',
                color: accentHex,
                textTransform: 'uppercase',
              }}
            >
              {brandStamp}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const useThemeAccentHex = (theme: KomtisThemeAccent = 'kosan') =>
  useMemo(() => THEME_ACCENT_HEX[theme], [theme]);
