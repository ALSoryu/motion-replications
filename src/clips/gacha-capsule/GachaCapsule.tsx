import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas } from '../../core';
import type { GachaCapsuleProps } from './schema';

/** Reusable 3D Glossy Token Coin Actor */
const TokenCoin3D: React.FC<{
  ticker: string;
  color: string;
  textColor: string;
  x: number;
  y: number;
  rotateZ: number;
  tiltY: number;
  scale: number;
}> = ({ ticker, color, textColor, x, y, rotateZ, tiltY, scale }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: 92,
      height: 92,
      marginLeft: -46,
      marginTop: -46,
      borderRadius: '50%',
      background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.42), ${color} 52%, #09090b 100%)`,
      border: '4px solid #3f3f46',
      boxShadow: '0 10px 22px rgba(0,0,0,0.28), inset 0 2px 6px rgba(255,255,255,0.45)',
      transform: `scale(${scale}) rotate(${rotateZ}deg) scaleX(${Math.max(0.35, Math.abs(Math.cos(tiltY)))})`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: textColor,
      fontWeight: 900,
      fontSize: ticker.length > 3 ? 20 : 24,
      letterSpacing: '-0.02em',
    }}
  >
    {ticker}
  </div>
);

export const GachaCapsule: React.FC<GachaCapsuleProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timeline (435 frames @ 60fps = 7.25s):
  // 0..270: 5 coins orbit and drop into lower glass capsule one by one (every 48f)
  // 270..330: Upper glass dome lowers smoothly and seals shut onto cobalt blue ring
  // 330..435: Capsule slides upward while crisp total receipt card rises underneath!
  const tokens = content.tokens;
  const landedCount = Math.min(tokens.length, Math.max(0, Math.floor((frame - 36) / 46) + 1));

  const sealProgress = spring({
    frame: frame - 274,
    fps,
    config: { damping: 14, stiffness: 130, mass: 0.9 },
  });
  const receiptProgress = spring({
    frame: frame - 332,
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.9 },
  });

  const capsuleShiftY = interpolate(receiptProgress, [0, 1], [0, -138]);
  const domeOffsetY = interpolate(sealProgress, [0, 1], [-145, 0]);
  const domeTilt = interpolate(sealProgress, [0, 1], [8, 0]);

  const activeToken = tokens[Math.max(0, Math.min(tokens.length - 1, landedCount - 1))];
  const isSealing = frame >= 270 && frame < 332;
  const showReceipt = frame >= 328;

  return (
    <StageCanvas background={theme.background}>
      {/* Sleek iPhone Frame */}
      <div
        style={{
          position: 'relative',
          width: 470,
          height: 920,
          borderRadius: 64,
          backgroundColor: theme.surface,
          border: '12px solid #18181b',
          boxShadow: '0 32px 80px rgba(0,0,0,0.16)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Dynamic Island */}
        <div
          style={{
            marginTop: 18,
            width: 112,
            height: 28,
            borderRadius: 99,
            backgroundColor: '#18181b',
          }}
        />

        {/* 3D Capsule Stage */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 620,
            transform: `translateY(${capsuleShiftY}px)`,
          }}
        >
          {/* Soft floor shadow */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 492,
              width: 180,
              height: 28,
              marginLeft: -90,
              borderRadius: '50%',
              background: 'radial-gradient(ellipse, rgba(0,0,0,0.18), transparent 70%)',
              opacity: interpolate(receiptProgress, [0, 1], [1, 0.25]),
            }}
          />

          {/* Orbiting & Dropping Token Coins */}
          {tokens.map((tok, i) => {
            const dropStart = 20 + i * 46;
            const dropP = interpolate(frame, [dropStart, dropStart + 42], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.25, 0.9, 0.35, 1),
            });
            const preAngle = frame * 0.045 + i * 1.3;
            const startX = 223 + Math.cos(preAngle) * 140;
            const startY = 330 + Math.sin(preAngle) * 70;
            const endX = 223 + (i - 2) * 12;
            const endY = 442 - i * 11;

            const x = interpolate(dropP, [0, 0.45, 1], [startX, 223, endX]);
            const y = interpolate(dropP, [0, 0.42, 1], [startY, 210, endY]);
            const scale = interpolate(dropP, [0, 0.5, 1], [0.95, 1.04, 0.86]);
            const tiltY = dropP < 1 ? (1 - dropP) * Math.PI * 1.6 : 0;

            return (
              <TokenCoin3D
                key={tok.ticker}
                ticker={tok.ticker}
                color={tok.color}
                textColor={tok.textColor}
                x={x}
                y={y}
                rotateZ={(i - 2) * 14 * dropP}
                tiltY={tiltY}
                scale={scale}
              />
            );
          })}

          {/* Lower Glass Bowl (semi-transparent glass front overlay) */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 326,
              width: 176,
              height: 162,
              marginLeft: -88,
              borderRadius: '10px 10px 88px 88px',
              background:
                'linear-gradient(115deg, rgba(255,255,255,0.45) 0%, rgba(226,232,240,0.16) 45%, rgba(148,163,184,0.22) 100%)',
              border: '2px solid rgba(100,116,139,0.4)',
              borderTop: `6px solid ${theme.accent}`,
              boxShadow:
                'inset 10px 0 18px rgba(255,255,255,0.7), inset -8px -10px 22px rgba(15,23,42,0.12)',
              pointerEvents: 'none',
            }}
          />

          {/* Upper Floating Glass Dome (lowers to seal!) */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 172,
              width: 176,
              height: 158,
              marginLeft: -88,
              borderRadius: '88px 88px 10px 10px',
              background:
                'linear-gradient(125deg, rgba(255,255,255,0.62) 0%, rgba(226,232,240,0.2) 55%, rgba(148,163,184,0.26) 100%)',
              border: '2px solid rgba(100,116,139,0.36)',
              borderBottom: '3px solid rgba(100,116,139,0.45)',
              boxShadow: 'inset 12px 10px 22px rgba(255,255,255,0.85)',
              transform: `translateY(${domeOffsetY}px) rotate(${domeTilt}deg)`,
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Bottom Dynamic Status Pill (Phases 1 & 2) */}
        {!showReceipt && (
          <div
            style={{
              position: 'absolute',
              bottom: 58,
              padding: '13px 22px',
              borderRadius: 999,
              backgroundColor: '#18181b',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 16,
              fontWeight: 600,
              boxShadow: '0 14px 32px rgba(0,0,0,0.22)',
            }}
          >
            {isSealing ? (
              <span>🔒 Sealing for {content.recipient}...</span>
            ) : landedCount === 0 ? (
              <span>Picking stocks for {content.recipient}... 0/{tokens.length}</span>
            ) : (
              <>
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    backgroundColor: activeToken.color,
                    display: 'inline-block',
                  }}
                />
                <span>
                  {activeToken.name}{' '}
                  <span style={{ opacity: 0.55 }}>{activeToken.shares}</span>
                </span>
                <span style={{ opacity: 0.45 }}>|</span>
                <span style={{ opacity: 0.85 }}>
                  {landedCount}/{tokens.length}
                </span>
              </>
            )}
          </div>
        )}

        {/* Final Receipt Summary Card (Phase 3) */}
        {showReceipt && (
          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              bottom: 44,
              borderRadius: 28,
              backgroundColor: '#ffffff',
              border: '1px solid #e4e4e7',
              boxShadow: '0 20px 50px rgba(0,0,0,0.09)',
              padding: '28px 24px',
              textAlign: 'center',
              transform: `translateY(${interpolate(receiptProgress, [0, 1], [180, 0])}px)`,
              opacity: Math.min(1, receiptProgress * 1.5),
            }}
          >
            <div style={{ fontSize: 14, color: theme.muted, fontWeight: 600 }}>Total</div>
            <div
              style={{
                fontSize: 48,
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: theme.ink,
                marginTop: 4,
              }}
            >
              {content.totalDisplay}
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                marginTop: 10,
              }}
            >
              <div style={{ display: 'inline-flex' }}>
                {tokens.map((t, i) => (
                  <span
                    key={t.ticker}
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      backgroundColor: t.color,
                      border: '2px solid #ffffff',
                      marginLeft: i > 0 ? -5 : 0,
                    }}
                  />
                ))}
              </div>
              <span style={{ fontSize: 14, color: theme.muted, fontWeight: 600 }}>
                {content.summarySub}
              </span>
            </div>
            <div
              style={{
                margin: '20px 0 18px',
                borderTop: '2px dashed #e4e4e7',
              }}
            />
            <div style={{ fontSize: 17, fontWeight: 700, color: theme.ink }}>
              {content.footerTitle}
            </div>
            <div style={{ fontSize: 13, color: theme.muted, marginTop: 4 }}>
              {content.footerSub}
            </div>
          </div>
        )}
      </div>
    </StageCanvas>
  );
};
