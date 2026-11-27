import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { OdometerNumber, StageCanvas } from '../../core';
import type { FintechArcDialProps } from './schema';

/** Reusable Precision Curved Arc Gauge Dial Actor */
const PrecisionArcDial: React.FC<{ value: number; maxValue: number; ink: string }> = ({
  value,
  maxValue,
  ink,
}) => {
  const ticks = 41;
  const cx = 195;
  const cy = 285;
  const radius = 215;
  const rotationOffset = -(value / maxValue) * 44;

  return (
    <svg width="390" height="125" viewBox="0 0 390 125">
      <g transform={`rotate(${rotationOffset.toFixed(2)} ${cx} ${cy})`}>
        {Array.from({ length: ticks }).map((_, i) => {
          const deg = -48 + i * 2.4;
          const rad = ((deg - 90) * Math.PI) / 180;
          const isMajor = i % 5 === 0;
          const r1 = radius - (isMajor ? 18 : 10);
          const r2 = radius;
          const x1 = cx + Math.cos(rad) * r1;
          const y1 = cy + Math.sin(rad) * r1;
          const x2 = cx + Math.cos(rad) * r2;
          const y2 = cy + Math.sin(rad) * r2;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={ink}
              strokeWidth={isMajor ? 2 : 1.1}
              opacity={isMajor ? 0.8 : 0.34}
              strokeLinecap="round"
            />
          );
        })}
      </g>
      {/* Center fixed indicator needle */}
      <line x1={cx} y1={52} x2={cx} y2={88} stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
      <text
        x={cx}
        y={114}
        textAnchor="middle"
        fill="rgba(255,255,255,0.72)"
        fontSize="13"
        fontWeight="700"
      >
        {Math.round(value)}
      </text>
    </svg>
  );
};

export const FintechArcDial: React.FC<FintechArcDialProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timeline (360 frames @ 60fps = 6.0s):
  // 0..130: Precision curved arc dial smoothly sweeps 0 -> targetAmount
  // 130..275: Security verification dark sheet slides up & unblurs 5 green checkmarks
  // 275..360: Final "Safe to send" verified confirmation sheet with green ring & Send CTA
  const amount = interpolate(frame, [12, 112], [0, content.targetAmount], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const remaining = Math.max(0, content.startBalance - amount);

  const sheetEnter = spring({
    frame: frame - 134,
    fps,
    config: { damping: 16, stiffness: 135, mass: 0.9 },
  });
  const confirmEnter = spring({
    frame: frame - 274,
    fps,
    config: { damping: 15, stiffness: 140, mass: 0.85 },
  });

  const checksDone = Math.min(
    content.securityChecks.length,
    Math.max(0, Math.floor((frame - 146) / 22) + 1)
  );
  const showSheet = frame >= 132;
  const showFinal = frame >= 272;

  return (
    <StageCanvas background={theme.background}>
      {/* Sleek Dark-Mode iPhone Frame */}
      <div
        style={{
          position: 'relative',
          width: 470,
          height: 920,
          borderRadius: 64,
          backgroundColor: '#0c0c0e',
          border: '12px solid #18181b',
          boxShadow: '0 32px 84px rgba(0,0,0,0.22)',
          overflow: 'hidden',
          padding: '22px 22px 28px',
          display: 'flex',
          flexDirection: 'column',
          color: theme.ink,
        }}
      >
        {/* Status bar + Dynamic Island */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 10px',
            fontSize: 14,
            fontWeight: 700,
          }}
        >
          <span>9:41</span>
          <div style={{ width: 104, height: 26, borderRadius: 99, backgroundColor: '#000000' }} />
          <span style={{ opacity: 0.85 }}>5G ▮▮▮</span>
        </div>

        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 22,
            padding: '0 4px',
          }}
        >
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              backgroundColor: '#1c1c20',
              display: 'grid',
              placeItems: 'center',
              fontSize: 16,
            }}
          >
            ‹
          </span>
          <span style={{ fontSize: 18, fontWeight: 700 }}>Send</span>
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              backgroundColor: '#1c1c20',
              display: 'grid',
              placeItems: 'center',
              fontSize: 15,
            }}
          >
            ⛶
          </span>
        </div>

        {/* Balance Pill */}
        <div
          style={{
            marginTop: 28,
            padding: '12px 16px',
            borderRadius: 18,
            backgroundColor: '#18181c',
            border: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 13.5,
          }}
        >
          <span>
            <strong>You</strong>{' '}
            <span style={{ color: theme.muted }}>· {remaining.toFixed(2)} left</span>
          </span>
          <span style={{ fontWeight: 700, color: '#e4e4e7' }}>Max</span>
        </div>

        {/* Precision Dial Transfer Card */}
        <div
          style={{
            marginTop: 12,
            borderRadius: 28,
            background: 'linear-gradient(180deg, #242429 0%, #151518 100%)',
            border: '1px solid rgba(255,255,255,0.1)',
            padding: '20px 18px 14px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #6366f1, #ec4899)',
                }}
              />
              <div>
                <div style={{ fontSize: 14.5, fontWeight: 700 }}>{content.recipientName}</div>
                <div style={{ fontSize: 11.5, color: theme.muted }}>{content.recipientAddr}</div>
              </div>
            </div>
            <div
              style={{
                padding: '6px 12px',
                borderRadius: 99,
                backgroundColor: 'rgba(59,130,246,0.18)',
                border: '1px solid rgba(59,130,246,0.38)',
                fontSize: 12.5,
                fontWeight: 700,
              }}
            >
              ● {content.currency} ▾
            </div>
          </div>

          {/* Large Odometer Readout */}
          <div style={{ marginTop: 34, marginBottom: 6 }}>
            <OdometerNumber
              value={amount}
              color={amount > 0.5 ? '#ffffff' : '#71717a'}
              fontSize={64}
              showSign={false}
            />
          </div>
          <div style={{ fontSize: 15, color: theme.muted, marginBottom: 20 }}>
            ${amount.toFixed(2)} ⇅
          </div>

          <PrecisionArcDial value={amount} maxValue={content.targetAmount * 1.2} ink="#ffffff" />
        </div>

        {/* Phase 2 & 3: Bottom Security Sheet Overlay */}
        {showSheet && (
          <div
            style={{
              position: 'absolute',
              left: 16,
              right: 16,
              bottom: 18,
              borderRadius: 34,
              background: 'linear-gradient(180deg, #25252b 0%, #141417 100%)',
              border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: '0 -16px 50px rgba(0,0,0,0.65)',
              padding: '24px 22px',
              transform: `translateY(${interpolate(sheetEnter, [0, 1], [380, 0])}px)`,
            }}
          >
            {!showFinal ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{content.recipientName}</div>
                    <div style={{ fontSize: 12.5, color: theme.muted }}>
                      Checking {checksDone} of {content.securityChecks.length}
                    </div>
                  </div>
                  <span style={{ opacity: 0.55 }}>✕</span>
                </div>

                <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {content.securityChecks.map((line, i) => {
                    const revealed = i < checksDone;
                    return (
                      <div
                        key={i}
                        style={{
                          fontSize: 18,
                          fontWeight: 650,
                          lineHeight: 1.4,
                          color: revealed ? '#ffffff' : 'rgba(255,255,255,0.32)',
                          filter: revealed ? 'none' : 'blur(4px)',
                        }}
                      >
                        <span style={{ color: theme.accent, marginRight: 6 }}>✓</span>
                        {line}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  opacity: Math.min(1, confirmEnter * 1.4),
                  transform: `scale(${interpolate(confirmEnter, [0, 1], [0.95, 1])})`,
                }}
              >
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: '50%',
                    border: `4px solid ${theme.accent}`,
                    padding: 4,
                    boxShadow: `0 0 28px ${theme.accent}55`,
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #6366f1, #ec4899)',
                    }}
                  />
                </div>
                <div style={{ marginTop: 12, fontSize: 17, fontWeight: 700 }}>
                  {content.recipientName}
                </div>
                <div style={{ fontSize: 12.5, color: theme.accent, fontWeight: 600, marginTop: 3 }}>
                  Safe to send · {content.recipientAddr}
                </div>

                <div style={{ marginTop: 22, fontSize: 44, fontWeight: 800, letterSpacing: '-0.03em' }}>
                  {content.targetAmount}{' '}
                  <span style={{ color: theme.muted, fontWeight: 700 }}>{content.currency}</span>
                </div>
                <div style={{ fontSize: 13, color: theme.muted, marginTop: 4 }}>
                  {content.feeText}
                </div>

                <div
                  style={{
                    marginTop: 24,
                    width: '100%',
                    padding: '15px 0',
                    borderRadius: 999,
                    backgroundColor: '#ffffff',
                    color: '#111111',
                    fontSize: 16,
                    fontWeight: 800,
                  }}
                >
                  Send {content.targetAmount} {content.currency}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </StageCanvas>
  );
};
