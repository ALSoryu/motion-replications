import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas, seededRandom } from '../../core';
import type { ParticleOrbProps } from './schema';

export const ParticleOrb3D: React.FC<ParticleOrbProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const t = (frame / durationInFrames) * Math.PI * 2;
  const rotY = t * 1.4;
  const rotX = Math.sin(t) * 0.45;

  // Morph inner core smoothly between 3D atomic orbits -> swirling grid -> atomic orbits
  const morph = interpolate(
    frame,
    [0, 70, 140, 220, 300, 396],
    [0, 1, 1, 0, 0, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.37, 0, 0.25, 1),
    }
  );

  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  const project = (x: number, y: number, z: number) => {
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    const fov = 560;
    const scale = fov / (fov - z2);
    return { sx: 480 + x1 * scale, sy: 300 + y2 * scale, z: z2, scale };
  };

  const dots: Array<{ x: number; y: number; r: number; opacity: number; color: string }> = [];

  // 1. Outer breathing spherical particle shell
  const golden = Math.PI * (3 - Math.sqrt(5));
  const shellR = 178 + Math.sin(t * 2) * 5;
  for (let i = 0; i < content.shellParticles; i++) {
    const y0 = 1 - (i / (content.shellParticles - 1)) * 2;
    const r0 = Math.sqrt(Math.max(0, 1 - y0 * y0));
    const th = golden * i;
    const jitter = (seededRandom(i * 19 + 3) - 0.5) * 6;
    const p = project(
      Math.cos(th) * r0 * (shellR + jitter),
      y0 * (shellR + jitter),
      Math.sin(th) * r0 * (shellR + jitter)
    );
    const depthAlpha = interpolate(p.z, [-shellR, shellR], [0.14, 0.78], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    dots.push({ x: p.sx, y: p.sy, r: 1.15 * p.scale, opacity: depthAlpha, color: theme.ink });
  }

  // 2. Inner morphing energy core (Atomic 3-orbit emblem <-> 3D Lattice Cloud)
  for (let i = 0; i < content.coreParticles; i++) {
    // Atomic 3-ring orbit coordinates
    const ring = i % 3;
    const ringT = ((i / content.coreParticles) * Math.PI * 2 * 3) + t * 2;
    const rx = Math.cos(ringT) * 92;
    const ry = Math.sin(ringT) * 34;
    const tilt = (ring * Math.PI) / 3;
    const ax = rx * Math.cos(tilt) - ry * Math.sin(tilt);
    const ay = rx * Math.sin(tilt) + ry * Math.cos(tilt);
    const az = Math.sin(ringT * 2 + ring) * 26;

    // 3D Lattice cube coordinates
    const gx = ((i % 8) - 3.5) * 22;
    const gy = ((Math.floor(i / 8) % 6) - 2.5) * 24;
    const gz = (Math.floor(i / 48) - 2) * 26;

    const x = ax * (1 - morph) + gx * morph;
    const y = ay * (1 - morph) + gy * morph;
    const z = az * (1 - morph) + gz * morph;

    const p = project(x, y, z);
    dots.push({
      x: p.sx,
      y: p.sy,
      r: 1.55 * p.scale,
      opacity: interpolate(p.z, [-120, 120], [0.35, 0.95], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }),
      color: i % 2 === 0 ? theme.accent : theme.accentSecondary ?? theme.accent,
    });
  }

  return (
    <StageCanvas background={theme.background}>
      <svg width="960" height="600" viewBox="0 0 960 600">
        {dots.map((d, idx) => (
          <circle key={idx} cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={d.r.toFixed(2)} fill={d.color} opacity={d.opacity} />
        ))}
      </svg>
      {content.caption && (
        <div
          style={{
            position: 'absolute',
            bottom: 34,
            color: theme.muted,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 12,
            letterSpacing: '0.2em',
          }}
        >
          {content.caption}
        </div>
      )}
    </StageCanvas>
  );
};
