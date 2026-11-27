import React, { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas, organicField2D } from '../../core';
import type { TopographyPosterProps } from './schema';

const POSTER_W = 264;
const POSTER_H = 556;

/**
 * Reusable procedural 2D isoline contour generator (marching-squares segments)
 * produces ultra-crisp vector topography lines matching WebGL contour shaders.
 */
function buildContourPaths(
  width: number,
  height: number,
  cols: number,
  rows: number,
  t: number,
  levels: number
): Array<{ d: string; opacity: number; level: number }> {
  const grid: number[][] = [];
  for (let r = 0; r <= rows; r++) {
    const row: number[] = [];
    const ny = (r / rows) * 3.8 - 1.9;
    for (let c = 0; c <= cols; c++) {
      const nx = (c / cols) * 2.2 - 1.1;
      // Sculpt organic diagonal ridge blob inside poster
      const ridge =
        Math.exp(-((nx + 0.12) ** 2 * 1.4 + (ny + 0.55) ** 2 * 0.7)) * 1.2 +
        Math.exp(-((nx - 0.15) ** 2 * 1.2 + (ny - 0.75) ** 2 * 0.9)) * 1.35;
      const val = organicField2D(nx, ny, t) * 0.55 + ridge;
      row.push(val);
    }
    grid.push(row);
  }

  const dx = width / cols;
  const dy = height / rows;
  const out: Array<{ d: string; opacity: number; level: number }> = [];

  for (let li = 0; li < levels; li++) {
    const threshold = -0.35 + (li / (levels - 1)) * 2.1;
    const segs: string[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v0 = grid[r][c];
        const v1 = grid[r][c + 1];
        const v2 = grid[r + 1][c + 1];
        const v3 = grid[r + 1][c];

        const pts: Array<[number, number]> = [];
        const interp = (va: number, vb: number) =>
          Math.abs(vb - va) < 1e-6 ? 0.5 : (threshold - va) / (vb - va);

        if ((v0 < threshold) !== (v1 < threshold)) {
          pts.push([(c + interp(v0, v1)) * dx, r * dy]);
        }
        if ((v1 < threshold) !== (v2 < threshold)) {
          pts.push([(c + 1) * dx, (r + interp(v1, v2)) * dy]);
        }
        if ((v2 < threshold) !== (v3 < threshold)) {
          pts.push([(c + 1 - interp(v2, v3)) * dx, (r + 1) * dy]);
        }
        if ((v3 < threshold) !== (v0 < threshold)) {
          pts.push([c * dx, (r + 1 - interp(v3, v0)) * dy]);
        }

        if (pts.length >= 2) {
          segs.push(
            `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}L${pts[1][0].toFixed(1)},${pts[1][1].toFixed(1)}`
          );
        }
        if (pts.length === 4) {
          segs.push(
            `M${pts[2][0].toFixed(1)},${pts[2][1].toFixed(1)}L${pts[3][0].toFixed(1)},${pts[3][1].toFixed(1)}`
          );
        }
      }
    }

    if (segs.length) {
      out.push({
        d: segs.join(''),
        opacity: 0.24 + (li / levels) * 0.62,
        level: li,
      });
    }
  }
  return out;
}

const GridWindowOverlay: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  backdropColor: string;
}> = ({ x, y, w, h, backdropColor }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={backdropColor} opacity={0.44} />
    <rect x={x} y={y} width={w} height={h} fill="url(#microGrid)" opacity={0.55} />
  </g>
);

export const TopographyPoster: React.FC<TopographyPosterProps> = ({ content, field, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame / fps) * 0.65 * field.speed;

  const contours = useMemo(
    () => buildContourPaths(POSTER_W, POSTER_H, 32, 64, t, field.contourLevels),
    [t, field.contourLevels]
  );

  const sunFloatY = Math.sin(t * 1.1) * 5;
  const barGlowH = 92 + Math.sin(t * 1.4) * 10;

  return (
    <StageCanvas background={theme.background}>
      {/* Main Vertical Editorial Poster Frame */}
      <div
        style={{
          position: 'relative',
          width: POSTER_W,
          height: POSTER_H,
          backgroundColor: theme.surface,
          boxShadow: '0 26px 64px rgba(15, 14, 12, 0.28)',
          overflow: 'hidden',
        }}
      >
        <svg width={POSTER_W} height={POSTER_H} viewBox={`0 0 ${POSTER_W} ${POSTER_H}`}>
          <defs>
            <pattern id="microGrid" width="8" height="8" patternUnits="userSpaceOnUse">
              <path
                d="M 8 0 L 0 0 0 8"
                fill="none"
                stroke="#ff4b3a"
                strokeWidth="0.45"
                opacity="0.48"
              />
            </pattern>
            <radialGradient id="solarOrb" cx="28%" cy="22%" r="76%">
              <stop offset="0%" stopColor={theme.accentSecondary ?? '#9cc4dc'} />
              <stop offset="28%" stopColor="#ff6b57" />
              <stop offset="68%" stopColor={theme.accent} />
              <stop offset="100%" stopColor="#e6291e" />
            </radialGradient>
            <linearGradient id="accentBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff6859" />
              <stop offset="45%" stopColor={theme.accent} />
              <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
            </linearGradient>
            <radialGradient id="terrainGlow" cx="50%" cy="52%" r="52%">
              <stop offset="0%" stopColor="#354b59" stopOpacity="0.48" />
              <stop offset="70%" stopColor="#121b22" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#06080b" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft slate volume glow under contours */}
          <rect width={POSTER_W} height={POSTER_H} fill="url(#terrainGlow)" />

          {/* Procedural Animated Isoline Topography */}
          {contours.map((c) => (
            <path
              key={c.level}
              d={c.d}
              fill="none"
              stroke={c.level % 3 === 0 ? '#7c9bb0' : '#4a6475'}
              strokeWidth={c.level % 4 === 0 ? 1.15 : 0.85}
              opacity={c.opacity}
            />
          ))}

          {/* Twin Translucent Architectural Grid Panels (Upper Left & Right) */}
          <GridWindowOverlay x={4} y={4} w={54} h={246} backdropColor={theme.background} />
          <GridWindowOverlay x={174} y={4} w={86} h={246} backdropColor={theme.background} />

          {/* Red contour accent echo inside grid windows */}
          <g clipPath="url(#gridClip)">
            <defs>
              <clipPath id="gridClip">
                <rect x={4} y={4} width={54} height={246} />
                <rect x={174} y={4} width={86} height={246} />
              </clipPath>
            </defs>
            {contours
              .filter((_, idx) => idx % 2 === 0)
              .map((c) => (
                <path
                  key={`red-${c.level}`}
                  d={c.d}
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="0.9"
                  opacity={c.opacity * 0.72}
                />
              ))}
          </g>

          {/* Floating Vermilion Solar Orb */}
          <circle
            cx={152}
            cy={138 + sunFloatY}
            r={field.sunRadius}
            fill="url(#solarOrb)"
          />

          {/* Bottom-Left Luminous Vertical Signal Bar */}
          <rect
            x={64}
            y={POSTER_H - 122}
            width={11}
            height={barGlowH}
            fill="url(#accentBarGrad)"
          />
        </svg>

        {/* Optional Self-Media Overlay Caption */}
        {(content.headline || content.subline) && (
          <div
            style={{
              position: 'absolute',
              left: 16,
              right: 16,
              bottom: 18,
              color: theme.ink,
            }}
          >
            {content.headline && (
              <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '0.08em' }}>
                {content.headline}
              </div>
            )}
            {content.subline && (
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.68)', marginTop: 2 }}>
                {content.subline}
              </div>
            )}
          </div>
        )}
      </div>
    </StageCanvas>
  );
};
