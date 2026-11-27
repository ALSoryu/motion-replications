import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas, seededHash } from '../../core';
import type { ScrambleTextProps } from './schema';

export const ScrambleText: React.FC<ScrambleTextProps> = ({ content, style, theme }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const chars = Array.from(content.text);
  const glyphs = Array.from(content.glyphSet);
  const centerIndex = (chars.length - 1) / 2;

  const waveLength = durationInFrames / style.waves;
  const waveIndex = Math.floor(frame / waveLength);
  const localFrame = frame % waveLength;

  const scrambleDuration = 38;
  const tickFrames = 3;

  return (
    <StageCanvas
      background={theme.background}
      fontFamily='"SF Mono", "JetBrains Mono", ui-monospace, Menlo, Monaco, Consolas, monospace'
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: style.fontSize,
            fontWeight: 700,
            letterSpacing: '0.015em',
            lineHeight: 1.2,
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
            const startFrame = 4 + distFromCenter * style.staggerPerStep;
            const endFrame = startFrame + scrambleDuration;
            const isScrambling = localFrame >= startFrame && localFrame < endFrame;

            let renderedChar = char;
            let opacity = 1;
            let color = theme.ink;

            if (isScrambling) {
              const tick = Math.floor((localFrame - startFrame) / tickFrames);
              const h = seededHash(waveIndex * 10007 + i * 313 + tick * 97);
              renderedChar = glyphs[h % glyphs.length] || char;
              color = theme.accentSecondary ?? theme.ink;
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
        {content.subtitle && (
          <div style={{ color: theme.muted, fontSize: 18, fontWeight: 500, letterSpacing: '0.12em' }}>
            {content.subtitle}
          </div>
        )}
      </div>
    </StageCanvas>
  );
};
