import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas } from '../../core';
import type { SphereGalleryProps } from './schema';

export const SphereGallery3D: React.FC<SphereGalleryProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cards = content.cards;
  const n = cards.length;
  const R = content.radius;

  // Smooth orbital spin with graceful deceleration
  const rotY = interpolate(frame, [0, durationInFrames], [0, Math.PI * 2.25], {
    easing: Easing.bezier(0.32, 0.04, 0.28, 1),
  });
  const rotX = Math.sin((frame / durationInFrames) * Math.PI * 2) * 0.38;

  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  // Fibonacci sphere uniform distribution + 3D projection
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const projected = cards.map((card, i) => {
    const y0 = 1 - (i / Math.max(1, n - 1)) * 2;
    const r0 = Math.sqrt(Math.max(0, 1 - y0 * y0));
    const theta = goldenAngle * i;
    const x0 = Math.cos(theta) * r0;
    const z0 = Math.sin(theta) * r0;

    // Rotate around Y then X
    const x1 = x0 * cosY + z0 * sinY;
    const z1 = -x0 * sinY + z0 * cosY;
    const y2 = y0 * cosX - z1 * sinX;
    const z2 = y0 * sinX + z1 * cosX;

    const perspective = 680;
    const depth = z2 * R;
    const scale = perspective / (perspective - depth);
    const sx = x1 * R * scale;
    const sy = y2 * R * scale;
    const yawDeg = Math.atan2(x1, z2) * (180 / Math.PI);
    const pitchDeg = -Math.asin(Math.max(-1, Math.min(1, y2))) * (180 / Math.PI);

    return { card, sx, sy, depth, scale, yawDeg, pitchDeg };
  });

  projected.sort((a, b) => a.depth - b.depth);

  return (
    <StageCanvas background={theme.background}>
      <div
        style={{
          position: 'relative',
          width: 960,
          height: 600,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {projected.map(({ card, sx, sy, depth, scale, yawDeg, pitchDeg }) => {
          const opacity = interpolate(depth, [-R, -R * 0.2, R], [0.22, 0.72, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <div
              key={card.id}
              style={{
                position: 'absolute',
                width: 96,
                height: 124,
                borderRadius: 10,
                backgroundColor: card.bg,
                boxShadow: '0 14px 30px rgba(0,0,0,0.45)',
                transform: `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) perspective(680px) rotateY(${(
                  yawDeg * 0.6
                ).toFixed(1)}deg) rotateX(${(pitchDeg * 0.45).toFixed(1)}deg) scale(${(
                  scale * 0.92
                ).toFixed(3)})`,
                opacity,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {card.imageUrl ? (
                <img
                  src={card.imageUrl}
                  alt={card.label}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <svg width="64" height="94" viewBox="0 0 64 94">
                  {/* Stylized geometric popsicle / product object */}
                  <rect x="28" y="64" width="8" height="24" rx="4" fill="#e6c89c" />
                  <rect x="14" y="10" width="36" height="58" rx="16" fill={card.accent} />
                  <rect x="20" y="18" width="7" height="36" rx="3.5" fill="rgba(255,255,255,0.34)" />
                </svg>
              )}
            </div>
          );
        })}
      </div>
    </StageCanvas>
  );
};
