import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas } from '../../core';
import type { BlueprintPerspectiveProps } from './schema';

/** 6x6 modular architectural pixel glyphs for perspective projection */
const GLYPH_MATRICES: Record<string, string[]> = {
  A: [
    '011110',
    '110011',
    '111111',
    '110011',
    '110011',
    '000000',
  ],
  F: [
    '111111',
    '110000',
    '111110',
    '110000',
    '110000',
    '000000',
  ],
  G: [
    '011110',
    '110000',
    '110111',
    '110011',
    '011110',
    '000000',
  ],
  H: [
    '110011',
    '110011',
    '111111',
    '110011',
    '110011',
    '000000',
  ],
  E: [
    '111111',
    '110000',
    '111110',
    '110000',
    '111111',
    '000000',
  ],
  S: [
    '011111',
    '110000',
    '011110',
    '000011',
    '111110',
    '000000',
  ],
  I: [
    '111111',
    '001100',
    '001100',
    '001100',
    '111111',
    '000000',
  ],
  X: [
    '110011',
    '011110',
    '001100',
    '011110',
    '110011',
    '000000',
  ],
  P: [
    '111110',
    '110011',
    '111110',
    '110000',
    '110000',
    '000000',
  ],
  R: [
    '111110',
    '110011',
    '111110',
    '110110',
    '110011',
    '000000',
  ],
  O: [
    '011110',
    '110011',
    '110011',
    '110011',
    '011110',
    '000000',
  ],
};

/**
 * Reusable PerspectiveFanGrid Actor:
 * Projects a 6x6 modular glyph + radial structural grid onto a breathing polar trapezoid.
 */
const PerspectiveFanGrid: React.FC<{
  centerX: number;
  pivotY: number;
  direction: 'up' | 'down';
  spreadDeg: number;
  innerR: number;
  outerR: number;
  glyphChar: string;
  ink: string;
  lineColor: string;
}> = ({ centerX, pivotY, direction, spreadDeg, innerR, outerR, glyphChar, ink, lineColor }) => {
  const rows = 6;
  const cols = 6;
  const matrix = GLYPH_MATRICES[glyphChar.toUpperCase()] ?? GLYPH_MATRICES.A;
  const sign = direction === 'up' ? -1 : 1;

  const project = (colFrac: number, rowFrac: number): [number, number] => {
    const theta = ((colFrac - 0.5) * 2 * spreadDeg * Math.PI) / 180;
    const r =
      direction === 'up'
        ? outerR - rowFrac * (outerR - innerR)
        : innerR + rowFrac * (outerR - innerR);
    return [centerX + Math.sin(theta) * r, pivotY + sign * Math.cos(theta) * r];
  };

  const polygons: React.ReactNode[] = [];
  const wireframes: React.ReactNode[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p0 = project(c / cols, r / rows);
      const p1 = project((c + 1) / cols, r / rows);
      const p2 = project((c + 1) / cols, (r + 1) / rows);
      const p3 = project(c / cols, (r + 1) / rows);
      const pts = `${p0[0].toFixed(1)},${p0[1].toFixed(1)} ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)} ${p3[0].toFixed(1)},${p3[1].toFixed(1)}`;
      const filled = matrix[r]?.[c] === '1';

      wireframes.push(
        <polygon
          key={`w-${r}-${c}`}
          points={pts}
          fill={filled ? 'none' : 'rgba(239, 232, 207, 0.04)'}
          stroke={lineColor}
          strokeWidth="1.2"
        />
      );
      if (filled) {
        polygons.push(<polygon key={`f-${r}-${c}`} points={pts} fill={ink} />);
      }
    }
  }

  // Metric guide labels (ASC / CAP / X / BASE / DESC)
  const metricLabels = [
    { label: 'ASC', frac: 0.04 },
    { label: 'CAP', frac: 0.16 },
    { label: 'X', frac: 0.36 },
    { label: 'BASE', frac: 0.78 },
    { label: 'DESC', frac: 0.96 },
  ];

  return (
    <g>
      {wireframes}
      {polygons}
      {metricLabels.map((m) => {
        const [, y] = project(0.5, m.frac);
        return (
          <text
            key={m.label}
            x={36}
            y={y + 5}
            fill={ink}
            opacity={0.78}
            fontSize="16"
            fontWeight="700"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            {m.label}
          </text>
        );
      })}
    </g>
  );
};

export const BlueprintPerspective: React.FC<BlueprintPerspectiveProps> = ({
  content,
  motion,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = frame / durationInFrames;
  const wave = (1 - Math.cos(progress * Math.PI * 2 * motion.cycles)) / 2; // 0 -> 1 -> 0 smooth breathe
  const spreadDeg = 7 + wave * (motion.maxFanDeg - 7);
  const scaleLabel = (0.25 + wave * 2.95).toFixed(2);

  const cycleIdx = Math.floor(progress * motion.cycles);
  const topGlyph = content.glyphsTop[cycleIdx % content.glyphsTop.length] ?? 'A';
  const bottomGlyph = content.glyphsBottom[cycleIdx % content.glyphsBottom.length] ?? 'H';

  const lineColor = theme.border ?? 'rgba(239, 232, 207, 0.36)';

  return (
    <StageCanvas
      background={theme.background}
      fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    >
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* Top Telemetry HUD */}
        <text
          x={36}
          y={52}
          fill={theme.ink}
          opacity={0.85}
          fontSize="18"
          fontWeight="700"
          letterSpacing="1.2"
        >
          {content.hudText} · LIVE ×{scaleLabel}
        </text>

        {/* Top Fan Perspective Grid (flares upward) */}
        <PerspectiveFanGrid
          centerX={560}
          pivotY={1180}
          direction="up"
          spreadDeg={spreadDeg}
          innerR={310}
          outerR={1060 - wave * 180}
          glyphChar={topGlyph}
          ink={theme.ink}
          lineColor={lineColor}
        />

        {/* Bottom Fan Perspective Grid (flares downward) */}
        <PerspectiveFanGrid
          centerX={560}
          pivotY={740}
          direction="down"
          spreadDeg={spreadDeg}
          innerR={310}
          outerR={1060 - wave * 180}
          glyphChar={bottomGlyph}
          ink={theme.ink}
          lineColor={lineColor}
        />

        {/* Bottom architectural dimension ticks */}
        {['1.3', '3.1', '3.4', '3.2'].map((num, idx) => (
          <text
            key={idx}
            x={330 + idx * 145}
            y={1840}
            fill={theme.ink}
            opacity={0.7}
            fontSize="17"
            fontWeight="700"
            textAnchor="middle"
          >
            {num}
          </text>
        ))}
      </svg>
    </StageCanvas>
  );
};
