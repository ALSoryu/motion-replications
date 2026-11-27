import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PointerActor, StageCanvas, evaluateWaypoints } from '../../core';
import type { WarpOverlayProps } from './schema';

export const WarpOverlay: React.FC<WarpOverlayProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timeline (359 frames @ 60fps = 6.0s):
  // 0..85: Pointer glides to top-right trash button
  // 85..130: Crimson radial liquid warp overlay expands from button across entire phone!
  // 130..270: Confirmation dialog hovers cleanly over glowing red frosted warp backdrop
  // 270..359: Pointer clicks Cancel/Delete & warp retracts cleanly back to Inbox!
  const pointer = evaluateWaypoints(frame, [
    { frame: 0, x: 520, y: 420 },
    { frame: 68, x: 576, y: 142 },
    { frame: 96, x: 576, y: 142 },
    { frame: 230, x: 572, y: 318 },
    { frame: 274, x: 480, y: 368 },
    { frame: 359, x: 545, y: 410 },
  ]);

  const warpOpen = spring({
    frame: frame - 88,
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.9 },
  });
  const warpClose = spring({
    frame: frame - 278,
    fps,
    config: { damping: 18, stiffness: 135, mass: 0.85 },
  });
  const warpAmount = Math.max(0, Math.min(1, warpOpen - warpClose));
  const waveRadius = interpolate(warpAmount, [0, 1], [0, 560]);

  return (
    <StageCanvas background={theme.background}>
      {/* Centered Dark-Mode iPhone Shell */}
      <div
        style={{
          position: 'relative',
          width: 248,
          height: 492,
          borderRadius: 42,
          backgroundColor: theme.surface,
          border: '8px solid #1f2222',
          boxShadow: '0 28px 70px rgba(0,0,0,0.6)',
          overflow: 'hidden',
          color: theme.ink,
        }}
      >
        {/* Dynamic Island */}
        <div
          style={{
            position: 'absolute',
            top: 10,
            left: '50%',
            marginLeft: -32,
            width: 64,
            height: 16,
            borderRadius: 99,
            backgroundColor: '#000000',
            zIndex: 10,
          }}
        />

        {/* Base Inbox Layer (blurs slightly as warp expands) */}
        <div
          style={{
            padding: '44px 16px 18px',
            filter: `blur(${(warpAmount * 5).toFixed(1)}px)`,
            transform: `scale(${1 - warpAmount * 0.04})`,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 18,
            }}
          >
            <span style={{ fontSize: 19, fontWeight: 700 }}>{content.screenTitle}</span>
            <span
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                backgroundColor: '#272a2a',
                display: 'grid',
                placeItems: 'center',
                fontSize: 12,
              }}
            >
              🗑
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {content.items.map((it, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 8,
                  paddingBottom: 12,
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700 }}>{it.title}</div>
                  <div style={{ fontSize: 9.5, color: theme.muted, marginTop: 3, lineHeight: 1.35 }}>
                    {it.preview}
                  </div>
                </div>
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 4,
                    flexShrink: 0,
                    backgroundColor: it.selected ? '#3b82f6' : 'transparent',
                    border: it.selected ? 'none' : '1.5px solid #3f3f46',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 9,
                  }}
                >
                  {it.selected ? '✓' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Liquid Radial Warp Overlay */}
        {warpAmount > 0.01 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(circle at 86% 12%, ${theme.accent}f2 0%, #b91c1ce8 52%, ${theme.accentSecondary ?? '#ea580c'}dd 100%)`,
              clipPath: `circle(${waveRadius}px at 86% 12%)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 24px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                opacity: interpolate(warpAmount, [0.35, 0.85], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                transform: `scale(${interpolate(warpAmount, [0.35, 1], [0.86, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })})`,
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 700, color: '#ffffff' }}>
                {content.confirmTitle}
              </div>
              <div
                style={{
                  fontSize: 11.5,
                  color: 'rgba(255,255,255,0.88)',
                  lineHeight: 1.5,
                  marginTop: 8,
                }}
              >
                {content.confirmMessage}
              </div>
              <div
                style={{
                  marginTop: 22,
                  display: 'inline-block',
                  padding: '8px 28px',
                  borderRadius: 999,
                  backgroundColor: '#ffffff',
                  color: theme.accent,
                  fontSize: 13,
                  fontWeight: 800,
                  boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
                }}
              >
                {content.confirmCta}
              </div>
              <div style={{ marginTop: 12, fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>
                {content.cancelCta}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stage Pointer Actor */}
      <PointerActor x={pointer.x} y={pointer.y} variant="light" scale={0.95} />
    </StageCanvas>
  );
};
