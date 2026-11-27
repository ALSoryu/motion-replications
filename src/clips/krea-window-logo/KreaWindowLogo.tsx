import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas } from '../../core';
import type { KreaWindowLogoProps } from './schema';

const GLYPH_STYLES = [
  {
    color: '#1d4ed8',
    fontFamily: 'Georgia, serif',
    textShadow: '6px 6px 0 #1e3a8a, 10px 14px 18px rgba(29,78,216,0.32)',
    fontWeight: 900,
  },
  {
    color: '#f97316',
    fontFamily: '"Arial Black", Impact, sans-serif',
    textShadow: '5px 5px 0 #c2410c, 0 0 18px rgba(249,115,22,0.35)',
    fontWeight: 900,
  },
  {
    color: '#ec4899',
    fontFamily: '"SF Pro Rounded", "Arial Rounded MT Bold", sans-serif',
    textShadow: '0 6px 0 #be185d, 0 14px 20px rgba(236,72,153,0.38)',
    fontWeight: 900,
  },
  {
    color: '#84cc16',
    fontFamily: '"Arial Black", sans-serif',
    textShadow: '4px 5px 0 #4d7c0f, 0 0 18px rgba(163,230,53,0.55)',
    fontWeight: 900,
  },
  {
    color: '#27272a',
    fontFamily: 'Georgia, "Times New Roman", serif',
    textShadow: '7px 7px 0 #71717a, 12px 14px 24px rgba(0,0,0,0.22)',
    fontWeight: 900,
  },
];

/** Reusable FloatingWindowTile Actor (macOS window chrome + 3D styled letter) */
const FloatingWindowTile: React.FC<{
  char: string;
  styleIndex: number;
  x: number;
  y: number;
  rotate: number;
  scale: number;
  opacity: number;
  width?: number;
  height?: number;
}> = ({ char, styleIndex, x, y, rotate, scale, opacity, width = 200, height = 248 }) => {
  const st = GLYPH_STYLES[styleIndex % GLYPH_STYLES.length];
  return (
    <div
      style={{
        position: 'absolute',
        width,
        height,
        borderRadius: 16,
        backgroundColor: '#ffffff',
        border: '1.5px solid #e4e4e7',
        boxShadow: '0 22px 48px rgba(0, 0, 0, 0.11)',
        transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Traffic light header bar */}
      <div
        style={{
          height: 30,
          padding: '0 12px',
          borderBottom: '1px solid #f1f5f9',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          backgroundColor: '#fafafa',
        }}
      >
        <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#ff5f56' }} />
        <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#ffbd2e' }} />
        <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#27c93f' }} />
      </div>
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: width * 0.62,
          lineHeight: 1,
          color: st.color,
          fontFamily: st.fontFamily,
          fontWeight: st.fontWeight,
          textShadow: st.textShadow,
        }}
      >
        {char}
      </div>
    </div>
  );
};

export const KreaWindowLogo: React.FC<KreaWindowLogoProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timeline (210 frames @ 30fps = 7.0s):
  // 0 -> 108: Floating windows fly in and cycle vibrant 3D typographic styles
  // 108 -> 140: Windows vanish, letters snap into clean dark wordmark
  // 140 -> 174: Hero final letter window pops huge (matching reference frame 5!)
  // 174 -> 210: Clean minimal final wordmark lockup
  const letters = content.letters;
  const count = letters.length;
  const styleCycle = Math.floor(frame / 11);

  const windowsActive = frame < 110;
  const heroPopActive = frame >= 136 && frame < 176;
  const cleanLockupActive = frame >= 106;

  const heroPopSpring = spring({
    frame: frame - 138,
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.85 },
  });
  const heroPopOut = interpolate(frame, [168, 176], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const lockupScale = spring({
    frame: frame - 108,
    fps,
    config: { damping: 16, stiffness: 130, mass: 0.9 },
  });

  return (
    <StageCanvas background={theme.background}>
      {/* Phase 1: Floating 3D Typographic Windows */}
      {windowsActive && (
        <div
          style={{
            position: 'relative',
            width: 1200,
            height: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {letters.map((char, i) => {
            const enter = spring({
              frame: frame - i * 5,
              fps,
              config: { damping: 13, stiffness: 125, mass: 0.9 },
            });
            const exit = interpolate(frame, [98, 110], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.in(Easing.cubic),
            });
            const spread = (i - (count - 1) / 2) * 168;
            const yOffset = (i % 2 === 0 ? -42 : 48) + Math.sin(frame * 0.08 + i) * 8;
            const startY = i % 2 === 0 ? -420 : 420;
            const x = interpolate(enter, [0, 1], [spread * 1.8, spread]);
            const y = interpolate(enter, [0, 1], [startY, yOffset]);
            const rot = interpolate(enter, [0, 1], [i % 2 === 0 ? -24 : 24, (i - 2) * 3.5]);

            return (
              <FloatingWindowTile
                key={i}
                char={char}
                styleIndex={i + styleCycle}
                x={x}
                y={y}
                rotate={rot}
                scale={interpolate(enter, [0, 1], [0.5, 1]) * exit}
                opacity={Math.min(1, enter) * exit}
              />
            );
          })}
        </div>
      )}

      {/* Phase 2 & 4: Clean Minimal Brand Wordmark */}
      {cleanLockupActive && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 28,
            transform: `scale(${interpolate(lockupScale, [0, 1], [0.85, 1])})`,
          }}
        >
          <span
            style={{
              fontSize: heroPopActive ? 132 : 96,
              fontWeight: 700,
              letterSpacing: '-0.04em',
              color: theme.ink,
              transition: 'font-size 0.1s',
            }}
          >
            {heroPopActive
              ? content.finalWordmark.replace(/\s+\S+$/, '')
              : content.finalWordmark}
          </span>

          {/* Phase 3: Giant Hero Window Accent Pop */}
          {heroPopActive && (
            <div style={{ position: 'relative', width: 320, height: 420 }}>
              <FloatingWindowTile
                char={letters[content.heroIndex] ?? letters[letters.length - 1]}
                styleIndex={4}
                x={0}
                y={0}
                rotate={0}
                width={320}
                height={420}
                scale={interpolate(heroPopSpring, [0, 1], [0.7, 1]) * heroPopOut}
                opacity={Math.min(1, heroPopSpring) * heroPopOut}
              />
            </div>
          )}
        </div>
      )}
    </StageCanvas>
  );
};
