import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas } from '../../core';
import type { LiquidMetalFlowerProps } from './schema';

export const LiquidMetalFlower: React.FC<LiquidMetalFlowerProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timeline (193 frames @ 24fps = 8.04s):
  // 0..38: Floating chrome sphere drops & flattens into molten splash crown
  // 38..95: Liquid rose-gold swirls upward and unfolds into sculptural N-petal flower
  // 95..152: Specular lens flare flashes across flower core
  // 152..193: Clean sculpted metallic emblem hovers gently over glossy floor reflection
  const dropP = interpolate(frame, [16, 40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
  const bloomP = spring({
    frame: frame - 52,
    fps,
    config: { damping: 14, stiffness: 80, mass: 1.1 },
  });
  const flareP = interpolate(frame, [126, 146, 170], [0, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const spherePhase = frame < 54;
  const sphereY = interpolate(dropP, [0, 0.72, 1], [0, 128, 128]);
  const sphereScaleX = interpolate(dropP, [0, 0.7, 0.88, 1], [1, 0.94, 1.48, 1.32]);
  const sphereScaleY = interpolate(dropP, [0, 0.7, 0.88, 1], [1, 1.06, 0.36, 0.44]);

  const petals = content.petalCount;
  const spinDeg = interpolate(bloomP, [0, 1], [-120, 0]);
  const flowerScale = interpolate(bloomP, [0, 1], [0.22, 1]);
  const hoverY = Math.sin(frame * 0.08) * 5;

  return (
    <StageCanvas
      background={theme.background}
      ambientGlow={{
        color: '#1b3a54aa',
        secondaryColor: '#0c1a2866',
        width: 900,
        height: 520,
        blur: 60,
        offsetY: -80,
      }}
    >
      {/* Reflective Studio Floor */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 158,
          background:
            'linear-gradient(180deg, rgba(16, 30, 44, 0.85) 0%, rgba(5, 9, 15, 0.98) 100%)',
          borderTop: '1px solid rgba(148, 163, 184, 0.08)',
        }}
      />

      {/* Sculptural Metallic Stage */}
      <svg width="1024" height="576" viewBox="0 0 1024 576" style={{ position: 'relative', zIndex: 2 }}>
        <defs>
          <radialGradient id="roseChrome" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor={theme.accentSecondary ?? '#fff6ef'} />
            <stop offset="32%" stopColor={theme.accent} />
            <stop offset="68%" stopColor="#6b4434" />
            <stop offset="92%" stopColor="#261611" />
            <stop offset="100%" stopColor="#e8c4ad" />
          </radialGradient>
          <radialGradient id="glassSphere" cx="32%" cy="26%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="28%" stopColor="#94a3b8" stopOpacity="0.35" />
            <stop offset="64%" stopColor="#1e293b" stopOpacity="0.88" />
            <stop offset="88%" stopColor={theme.accent} stopOpacity="0.95" />
            <stop offset="100%" stopColor="#fff3e6" stopOpacity="0.95" />
          </radialGradient>
          <radialGradient id="lensFlare" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="35%" stopColor="#fde6d2" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fde6d2" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Floor soft contact shadow */}
        <ellipse cx="512" cy="442" rx={spherePhase ? 105 * sphereScaleX : 118} ry="18" fill="rgba(0,0,0,0.65)" />

        {/* Phase 1: Floating Liquid Chrome Sphere -> Molten Splash */}
        {spherePhase && (
          <g transform={`translate(512, ${278 + sphereY}) scale(${sphereScaleX}, ${sphereScaleY})`}>
            <circle cx="0" cy="0" r="88" fill="url(#glassSphere)" stroke={theme.accent} strokeWidth="2.5" />
            <ellipse cx="-26" cy="-32" rx="22" ry="12" transform="rotate(-28 -26 -32)" fill="rgba(255,255,255,0.65)" />
          </g>
        )}

        {/* Phase 2..4: Sculpted 5-Petal Rose-Gold Metallic Flower + Floor Reflection */}
        {frame >= 48 && (
          <>
            {/* Soft inverted reflection on studio floor */}
            <g
              transform={`translate(512, 488) scale(${flowerScale}, ${-flowerScale * 0.34}) rotate(${spinDeg})`}
              opacity={0.22 * bloomP}
            >
              {Array.from({ length: petals }).map((_, i) => (
                <ellipse
                  key={`ref-${i}`}
                  cx="0"
                  cy="-72"
                  rx="44"
                  ry="68"
                  transform={`rotate(${(i * 360) / petals})`}
                  fill="url(#roseChrome)"
                />
              ))}
            </g>

            {/* Hero Sculptural Metallic Flower */}
            <g
              transform={`translate(512, ${282 + hoverY}) scale(${flowerScale}) rotate(${spinDeg})`}
              opacity={Math.min(1, bloomP * 1.4)}
            >
              {Array.from({ length: petals }).map((_, i) => {
                const angle = (i * 360) / petals;
                const petalSpread = interpolate(bloomP, [0, 1], [36, 74]);
                return (
                  <g key={i} transform={`rotate(${angle})`}>
                    <ellipse
                      cx="0"
                      cy={-petalSpread}
                      rx="42"
                      ry="68"
                      fill="url(#roseChrome)"
                      stroke="rgba(255,244,235,0.55)"
                      strokeWidth="1.8"
                    />
                    <ellipse
                      cx="-10"
                      cy={-petalSpread - 16}
                      rx="14"
                      ry="30"
                      fill="rgba(255,255,255,0.22)"
                    />
                  </g>
                );
              })}
              {/* Precision sculpted hollow metallic core */}
              <circle cx="0" cy="0" r="24" fill="#0c1824" stroke={theme.accent} strokeWidth="5" />
            </g>

            {/* Anamorphic Specular Lens Flare */}
            {flareP > 0.01 && (
              <g opacity={flareP}>
                <ellipse cx="512" cy={282 + hoverY} rx={290 * flareP} ry={6} fill="url(#lensFlare)" />
                <circle cx="512" cy={282 + hoverY} r={115 * flareP} fill="url(#lensFlare)" />
              </g>
            )}
          </>
        )}
      </svg>

      {content.brandCaption && frame > 135 && (
        <div
          style={{
            position: 'absolute',
            bottom: 42,
            color: theme.ink,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.28em',
            zIndex: 4,
            opacity: interpolate(frame, [135, 160], [0, 0.9], { extrapolateRight: 'clamp' }),
          }}
        >
          {content.brandCaption}
        </div>
      )}
    </StageCanvas>
  );
};
