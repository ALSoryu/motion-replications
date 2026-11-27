import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas, seededHash } from '../../core';
import type { AiThinkingMatrixProps, MatrixPattern } from './schema';

const GRID_N = 6;

/** Reusable Object-Oriented DotMatrixActor with 8 distinct algorithmic states */
const DotMatrixActor: React.FC<{
  pattern: MatrixPattern;
  frame: number;
  size: number;
  accent: string;
  dimColor: string;
}> = ({ pattern, frame, size, accent, dimColor }) => {
  const t = frame * 0.095;
  const cell = size / GRID_N;
  const half = (GRID_N - 1) / 2;

  const cells: React.ReactNode[] = [];
  for (let r = 0; r < GRID_N; r++) {
    for (let c = 0; c < GRID_N; c++) {
      const dx = c - half;
      const dy = r - half;
      const dist = Math.hypot(dx, dy);
      // Clip to circular matrix silhouette (matching reference circular dot-cluster)
      if (dist > half + 0.35) continue;

      const angle = Math.atan2(dy, dx);
      let intensity = 0.2;
      let scale = 1;

      switch (pattern) {
        case 'thinking': {
          const wave = Math.sin(dx * 0.9 + dy * 0.7 - t * 1.4);
          intensity = wave > 0.15 ? 1 : wave > -0.35 ? 0.32 : 0.08;
          break;
        }
        case 'searching': {
          const beam = ((angle - t * 1.35 + Math.PI * 6) % (Math.PI * 2));
          intensity = beam < 0.85 ? 1 : beam < 1.8 ? 0.3 : 0.1;
          break;
        }
        case 'exploring': {
          const ring = Math.sin(dist * 2.4 - t * 1.8);
          intensity = ring > 0.25 ? 1 : 0.16;
          scale = ring > 0.25 ? 1 : 0.75;
          break;
        }
        case 'deciding': {
          const tick = Math.floor(frame / 7);
          const checker = (r + c + tick) % 2 === 0;
          const h = seededHash(r * 31 + c * 17 + tick * 7) % 10;
          intensity = checker && h > 2 ? 1 : h > 7 ? 0.45 : 0.1;
          break;
        }
        case 'generating': {
          const sweep = ((c + r * 0.5 - t * 2.2) % 4 + 4) % 4;
          intensity = sweep < 1.3 ? 1 : sweep < 2.2 ? 0.35 : 0.1;
          scale = sweep < 1.3 ? 1 : 0.7;
          break;
        }
        case 'extracting': {
          const pulse = Math.sin(dist * 2.1 + t * 2.1);
          const shrink = 0.55 + Math.max(0, pulse) * 0.45;
          intensity = pulse > 0 ? 1 : 0.22;
          scale = shrink;
          break;
        }
        case 'accelerating': {
          const spin = Math.cos(angle * 2 - t * 2.7 + dist * 0.6);
          intensity = spin > 0.35 ? 1 : spin > -0.2 ? 0.32 : 0.08;
          scale = spin > 0.35 ? 1.05 : 0.8;
          break;
        }
        case 'defining': {
          const borderFocus = Math.abs(dist - (1.4 + Math.sin(t) * 0.7));
          intensity = borderFocus < 0.65 ? 1 : 0.18;
          break;
        }
      }

      const inset = cell * (1 - scale * 0.82) * 0.5;
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={c * cell + inset}
          y={r * cell + inset}
          width={cell * scale * 0.82}
          height={cell * scale * 0.82}
          rx={1.5}
          fill={intensity > 0.65 ? accent : dimColor}
          opacity={intensity}
        />
      );
    }
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {cells}
    </svg>
  );
};

export const AiThinkingMatrix: React.FC<AiThinkingMatrixProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Phase 1 (0 -> 244): 4x2 Full Matrix Showcase
  // Phase 2 (244 -> 488): Large Centered Hero Spotlight cycling through spotlightIndices
  const splitFrame = Math.floor(durationInFrames * 0.5);
  const isOverview = frame < splitFrame;

  const overviewOpacity = interpolate(frame, [0, 14, splitFrame - 12, splitFrame], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const spotlightDuration = (durationInFrames - splitFrame) / Math.max(1, content.spotlightIndices.length);
  const spotlightRel = Math.max(0, frame - splitFrame);
  const spotlightSlot = Math.min(
    content.spotlightIndices.length - 1,
    Math.floor(spotlightRel / spotlightDuration)
  );
  const slotLocalFrame = spotlightRel - spotlightSlot * spotlightDuration;
  const activeStateIdx = content.spotlightIndices[spotlightSlot] ?? 0;
  const activeState = content.states[activeStateIdx] ?? content.states[0];

  const heroEnter = spring({
    frame: slotLocalFrame,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.8 },
  });
  const heroExit = interpolate(
    slotLocalFrame,
    [spotlightDuration - 10, spotlightDuration],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <StageCanvas background={theme.background}>
      {isOverview ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 156px)',
            rowGap: 72,
            columnGap: 52,
            opacity: overviewOpacity,
          }}
        >
          {content.states.slice(0, 8).map((item, idx) => (
            <div
              key={`${item.label}-${idx}`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 20,
              }}
            >
              <DotMatrixActor
                pattern={item.pattern}
                frame={frame}
                size={68}
                accent={theme.accent}
                dimColor={theme.accentSecondary ?? '#52525b'}
              />
              <span
                style={{
                  color: theme.muted,
                  fontSize: 15,
                  fontWeight: 500,
                  letterSpacing: '0.02em',
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 44,
            opacity: Math.min(1, heroEnter) * heroExit,
            transform: `scale(${interpolate(heroEnter, [0, 1], [0.86, 1])})`,
          }}
        >
          <DotMatrixActor
            pattern={activeState.pattern}
            frame={frame}
            size={156}
            accent={theme.accent}
            dimColor={theme.accentSecondary ?? '#52525b'}
          />
          <span
            style={{
              color: theme.ink,
              fontSize: 28,
              fontWeight: 500,
              letterSpacing: '0.02em',
            }}
          >
            {activeState.label}
            {activeState.pattern === 'accelerating' ? '...' : ''}
          </span>
        </div>
      )}
    </StageCanvas>
  );
};
