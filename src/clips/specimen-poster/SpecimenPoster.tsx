import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas } from '../../core';
import type { SpecimenPosterProps } from './schema';

/** Procedural 3D-Rotating Engraved Serpentine Ribbon Specimen (cross-hatched archival ink) */
const EngravedSpecimenActor: React.FC<{ angle: number; ink: string }> = ({ angle, ink }) => {
  const segments = 140;
  const pts: Array<{ x: number; y: number; z: number; r: number }> = [];

  for (let i = 0; i <= segments; i++) {
    const u = i / segments; // 0 = head, 1 = tail
    const theta = u * Math.PI * 5.2 + angle;
    const envelope = Math.sin(u * Math.PI);
    const coilR = (14 + envelope * 74) * (1 - u * 0.25);
    const x3 = Math.cos(theta) * coilR;
    const z3 = Math.sin(theta) * coilR;
    const y = 160 + u * 560;
    const radius = u < 0.06 ? 12 + u * 120 : Math.max(3, (1 - u * 0.82) * 20);
    pts.push({ x: 300 + x3, y, z: z3, r: radius });
  }

  // Painter's sort back-to-front by z for genuine 3D occlusion
  const sorted = pts.map((p, idx) => ({ ...p, idx })).sort((a, b) => a.z - b.z);

  return (
    <svg width="600" height="820" viewBox="0 0 600 820">
      {sorted.map((p) => {
        const shade = interpolate(p.z, [-90, 90], [0.95, 0.15], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        return (
          <g key={p.idx}>
            <circle cx={p.x} cy={p.y} r={p.r} fill="#f3f2ed" stroke={ink} strokeWidth="2.1" />
            {/* Engraved woodcut cross-hatch shading line */}
            <line
              x1={p.x - p.r * 0.65}
              y1={p.y - p.r * 0.3}
              x2={p.x + p.r * 0.55}
              y2={p.y + p.r * 0.45}
              stroke={ink}
              strokeWidth={1.1 + shade * 1.4}
              opacity={0.35 + shade * 0.65}
            />
            {p.idx % 3 === 0 && (
              <circle
                cx={p.x + p.r * 0.25}
                cy={p.y - p.r * 0.2}
                r={Math.max(1.2, p.r * 0.16)}
                fill={ink}
                opacity={0.6}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const SpecimenPoster: React.FC<SpecimenPosterProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const rotAngle = (frame / durationInFrames) * Math.PI * 2;
  const metaReveal = interpolate(frame, [6, 36], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const revealText = (str: string, delayFrac = 0) => {
    const p = interpolate(metaReveal, [delayFrac, Math.min(1, delayFrac + 0.65)], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return str.slice(0, Math.round(p * str.length));
  };

  return (
    <StageCanvas
      background={theme.background}
      fontFamily='"SF Mono", ui-monospace, Menlo, Consolas, monospace'
    >
      {/* Subtle Archival Paper Micro-Grid */}
      <svg
        width="1080"
        height="1080"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.45 }}
      >
        <defs>
          <pattern id="paperGrid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(26,26,24,0.06)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1080" height="1080" fill="url(#paperGrid)" />
      </svg>

      {/* Top 3-Column Roman Catalog Header */}
      <div
        style={{
          position: 'absolute',
          top: 76,
          width: 420,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          textAlign: 'center',
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: '0.12em',
          color: theme.ink,
          lineHeight: 1.5,
        }}
      >
        {content.topColumns.map((col, idx) => (
          <div key={idx}>
            <div>{revealText(col.top, idx * 0.08)}</div>
            <div style={{ color: theme.muted }}>{revealText(col.bottom, idx * 0.1)}</div>
          </div>
        ))}
      </div>

      {/* Left & Right Archival Margin Annotations */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          top: '50%',
          transform: 'translateY(-50%)',
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: '0.12em',
          color: theme.ink,
          lineHeight: 1.5,
          opacity: metaReveal,
        }}
      >
        <div>{content.leftLabel.line1}</div>
        <div style={{ color: theme.muted }}>{content.leftLabel.line2}</div>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 84,
          top: '50%',
          transform: 'translateY(-50%)',
          textAlign: 'right',
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: '0.12em',
          color: theme.ink,
          lineHeight: 1.5,
          opacity: metaReveal,
        }}
      >
        <div>{content.rightLabel.line1}</div>
        <div style={{ color: theme.muted }}>{content.rightLabel.line2}</div>
      </div>

      {/* Center Rotating Archival Specimen */}
      {content.specimenImageUrl ? (
        <img
          src={content.specimenImageUrl}
          alt="specimen"
          style={{
            width: 520,
            height: 620,
            objectFit: 'contain',
            transform: `perspective(900px) rotateY(${(frame / durationInFrames) * 360}deg)`,
          }}
        />
      ) : (
        <EngravedSpecimenActor angle={rotAngle} ink={theme.ink} />
      )}

      {/* Bottom 3-Column Archival Provenance Footer */}
      <div
        style={{
          position: 'absolute',
          bottom: 76,
          width: 440,
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          textAlign: 'center',
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: '0.12em',
          color: theme.ink,
          lineHeight: 1.5,
          opacity: metaReveal,
        }}
      >
        {content.bottomColumns.map((col, idx) => (
          <div key={idx}>
            <div>{col.top || '\u00A0'}</div>
            <div style={{ color: theme.muted }}>{col.bottom}</div>
          </div>
        ))}
      </div>
    </StageCanvas>
  );
};
