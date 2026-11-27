import React from 'react';
import { useCurrentFrame } from 'remotion';
import { PointerActor, StageCanvas, evaluateWaypoints } from '../../core';
import type { MagneticFilingsProps } from './schema';

const CARD_SIZE = 446;

export const MagneticFilings: React.FC<MagneticFilingsProps> = ({
  grid,
  content,
  waypoints,
  theme,
}) => {
  const frame = useCurrentFrame();
  const pointer = evaluateWaypoints(frame, waypoints);

  const pad = 34;
  const inner = CARD_SIZE - pad * 2;
  const stepX = inner / (grid.cols - 1);
  const stepY = inner / (grid.rows - 1);

  const needles: React.ReactNode[] = [];
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      const cx = pad + c * stepX;
      const cy = pad + r * stepY;
      const dx = pointer.x - cx;
      const dy = pointer.y - cy;
      const dist = Math.hypot(dx, dy);

      let angleRad = Math.atan2(dy, dx);
      if (grid.fieldMode === 'vortex') {
        angleRad += Math.PI / 2;
      } else if (grid.fieldMode === 'repel') {
        angleRad += Math.PI;
      }

      const angleDeg = (angleRad * 180) / Math.PI;
      const proximity = Math.max(0, 1 - dist / 160);
      const opacity = 0.55 + proximity * 0.45;
      const strokeW = 1.45 + proximity * 0.55;

      needles.push(
        <g key={`${r}-${c}`} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${angleDeg.toFixed(1)})`}>
          <line
            x1={-grid.needleLength / 2}
            y1={0}
            x2={grid.needleLength / 2}
            y2={0}
            stroke={theme.ink}
            strokeWidth={strokeW}
            strokeLinecap="round"
            opacity={opacity}
          />
        </g>
      );
    }
  }

  const isDark = theme.surface.startsWith('#0') || theme.surface.startsWith('#1');

  return (
    <StageCanvas background={theme.background}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div
          style={{
            position: 'relative',
            width: CARD_SIZE,
            height: CARD_SIZE,
            borderRadius: 14,
            backgroundColor: theme.surface,
            border: `1px solid ${theme.border ?? 'rgba(0,0,0,0.06)'}`,
            boxShadow: isDark
              ? '0 24px 60px rgba(0,0,0,0.5)'
              : '0 14px 40px rgba(0,0,0,0.05)',
          }}
        >
          <svg width={CARD_SIZE} height={CARD_SIZE} viewBox={`0 0 ${CARD_SIZE} ${CARD_SIZE}`}>
            {needles}
          </svg>
          <PointerActor x={pointer.x} y={pointer.y} variant={isDark ? 'light' : 'dark'} scale={0.9} />
        </div>
        {content.caption && (
          <div
            style={{
              color: theme.muted,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.14em',
            }}
          >
            {content.caption}
          </div>
        )}
      </div>
    </StageCanvas>
  );
};
