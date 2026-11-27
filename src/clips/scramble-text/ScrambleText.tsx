import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ScrambleTextProps } from './schema';

function seededHash(n: number): number {
  let x = (n ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

export const ScrambleText: React.FC<ScrambleTextProps> = ({
  text,
  backgroundColor,
  textColor,
  glyphColor,
  fontSize,
  glyphSet,
  waves,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const chars = Array.from(text);
  const glyphs = Array.from(glyphSet);
  const centerIndex = (chars.length - 1) / 2;

  const waveLength = durationInFrames / waves;
  const waveIndex = Math.floor(frame / waveLength);
  const localFrame = frame % waveLength;

  // Within each wave (~131 frames @ 60fps):
  // - Ripple starts immediately at center and spreads outward (stagger = 5.5 frames per step from center)
  // - Each character scrambles for 38 frames, cycling glyphs every 3 frames
  // - Resolves cleanly from center outward back to crisp text, then holds ~58 frames!
  const staggerPerStep = 5.5;
  const scrambleDuration = 38;
  const tickFrames = 3;

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily:
          '"SF Mono", "JetBrains Mono", ui-monospace, Menlo, Monaco, Consolas, monospace',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize,
          fontWeight: 700,
          letterSpacing: '0.015em',
          lineHeight: 1.2,
          userSelect: 'none',
        }}
      >
        {chars.map((char, i) => {
          if (char === ' ') {
            return (
              <span key={i} style={{ display: 'inline-block', width: '0.6ch' }}>
                &nbsp;
              </span>
            );
          }

          const distFromCenter = Math.abs(i - centerIndex);
          const startFrame = 4 + distFromCenter * staggerPerStep;
          const endFrame = startFrame + scrambleDuration;
          const isScrambling = localFrame >= startFrame && localFrame < endFrame;

          let renderedChar = char;
          let opacity = 1;
          let color = textColor;

          if (isScrambling) {
            const tick = Math.floor((localFrame - startFrame) / tickFrames);
            const h = seededHash(waveIndex * 10007 + i * 313 + tick * 97);
            renderedChar = glyphs[h % glyphs.length] || char;
            color = glyphColor;
            opacity = 0.86 + (h % 14) / 100;
          }

          return (
            <span
              key={i}
              style={{
                display: 'inline-flex',
                justifyContent: 'center',
                alignItems: 'center',
                width: '1.08ch',
                color,
                opacity,
              }}
            >
              {renderedChar}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
