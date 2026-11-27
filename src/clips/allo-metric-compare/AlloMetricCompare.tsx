import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas } from '../../core';
import type { AlloMetricCompareProps } from './schema';

export const AlloMetricCompare: React.FC<AlloMetricCompareProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 3 clean choreographed states across 300 frames (5.0s @ 60fps):
  // State 0 (0..95): Dark unified action card
  // State 1 (95..205): Bold side-by-side metric comparison (4.3 MB vs yellow 11 KB)
  // State 2 (205..300): Interactive yellow slider & character matrix specimen card
  const phase = frame < 92 ? 0 : frame < 200 ? 1 : 2;
  const phaseStart = phase === 0 ? 0 : phase === 1 ? 92 : 200;

  const enter = spring({
    frame: frame - phaseStart,
    fps,
    config: { damping: 16, stiffness: 165, mass: 0.8 },
  });

  // Playful morphing dot on "Allo." brand mark
  const dotScaleX = phase === 2 ? 1.35 : 1;
  const dotY = phase === 1 ? -4 : phase === 2 ? -10 : 0;

  const sliderProgress = interpolate(frame, [215, 285], [0.18, 0.78], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.37, 0, 0.25, 1),
  });

  return (
    <StageCanvas background={theme.background}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: 500,
          gap: 24,
        }}
      >
        {/* Brand Masthead with Playful Morphing Period */}
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'baseline',
              fontSize: 64,
              fontWeight: 800,
              letterSpacing: '-0.045em',
              color: theme.ink,
              lineHeight: 1,
            }}
          >
            <span>{content.brandName}</span>
            <span
              style={{
                display: 'inline-block',
                width: 13,
                height: 13,
                borderRadius: 999,
                backgroundColor: theme.ink,
                marginLeft: 3,
                transform: `translateY(${dotY}px) scaleX(${dotScaleX})`,
              }}
            />
          </div>
          <div style={{ marginTop: 10, fontSize: 13.5, color: theme.muted, fontWeight: 500 }}>
            {content.subtitle}
          </div>
        </div>

        {/* Morphing Bento Stage */}
        <div
          style={{
            width: '100%',
            transform: `scale(${interpolate(enter, [0, 1], [0.94, 1])}) translateY(${interpolate(enter, [0, 1], [12, 0])}px)`,
            opacity: Math.min(1, enter * 1.4),
          }}
        >
          {phase === 0 && (
            <div
              style={{
                borderRadius: 28,
                backgroundColor: theme.ink,
                color: '#ffffff',
                padding: '24px 26px',
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                boxShadow: '0 24px 56px rgba(0,0,0,0.16)',
              }}
            >
              {[
                { k: 'Get the .zip', sub: 'All weights and styles', btn: 'Download ↓' },
                { k: content.secondaryLeft, sub: 'Web fonts for your projects', btn: 'Copy ❐' },
                { k: content.secondaryRight, sub: 'Source files and issues', btn: 'Visit ↗' },
              ].map((row, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: idx > 0 ? 16 : 0,
                    borderTop: idx > 0 ? '1px solid rgba(255,255,255,0.1)' : 'none',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700 }}>{row.k}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.52)', marginTop: 2 }}>
                      {row.sub}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '8px 16px',
                      borderRadius: 999,
                      backgroundColor: '#ffffff',
                      color: theme.ink,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {row.btn}
                  </div>
                </div>
              ))}
            </div>
          )}

          {phase === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {/* Before Metric Card */}
                <div
                  style={{
                    borderRadius: 24,
                    backgroundColor: theme.surface,
                    padding: '22px 22px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: 196,
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 600, color: theme.muted }}>
                    {content.beforeLabel}
                  </div>
                  <div
                    style={{
                      fontSize: 44,
                      fontWeight: 800,
                      letterSpacing: '-0.04em',
                      color: theme.ink,
                    }}
                  >
                    {content.beforeValue}
                  </div>
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      padding: '8px 18px',
                      borderRadius: 999,
                      backgroundColor: theme.ink,
                      color: '#ffffff',
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {content.ctaBefore}
                  </div>
                </div>

                {/* Highlight After Metric Card */}
                <div
                  style={{
                    borderRadius: 24,
                    backgroundColor: theme.accent,
                    padding: '22px 22px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: 196,
                    boxShadow: '0 18px 36px rgba(250, 225, 21, 0.28)',
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 700, color: theme.ink }}>
                    {content.afterLabel}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span style={{ fontSize: 15, fontWeight: 600, color: 'rgba(20,20,19,0.72)' }}>
                      {content.afterPrefix}
                    </span>
                    <span
                      style={{
                        fontSize: 44,
                        fontWeight: 800,
                        letterSpacing: '-0.04em',
                        color: theme.ink,
                      }}
                    >
                      {content.afterValue}
                    </span>
                  </div>
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      padding: '8px 18px',
                      borderRadius: 999,
                      backgroundColor: theme.ink,
                      color: '#ffffff',
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {content.ctaAfter}
                  </div>
                </div>
              </div>

              {/* Bottom secondary row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[content.secondaryLeft, content.secondaryRight].map((txt, idx) => (
                  <div
                    key={idx}
                    style={{
                      borderRadius: 16,
                      border: '1.5px solid #e4e4e7',
                      padding: '12px 18px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: 14,
                      fontWeight: 700,
                      color: theme.ink,
                    }}
                  >
                    <span>{txt}</span>
                    <span style={{ opacity: 0.45 }}>{idx === 0 ? '❐' : '→'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {phase === 2 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 12 }}>
              {/* Left stacked utility pills */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Download', val: `${content.brandName}-1.1.zip` },
                  { label: 'Install', val: content.secondaryLeft },
                  { label: 'Source', val: content.secondaryRight },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      borderRadius: 18,
                      backgroundColor: theme.surface,
                      padding: '14px 18px',
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ fontSize: 12, color: theme.muted, fontWeight: 600 }}>{item.label}</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: theme.ink }}>{item.val}</div>
                  </div>
                ))}
              </div>

              {/* Right Yellow Interactive Specimen Card */}
              <div
                style={{
                  borderRadius: 24,
                  backgroundColor: theme.accent,
                  padding: '20px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: 264,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
                  <span>Customize</span>
                  <span>→</span>
                </div>

                {/* Live character grid responding to slider */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, 1fr)',
                    gap: 6,
                    fontSize: 16,
                    fontWeight: 700,
                    textAlign: 'center',
                    color: theme.ink,
                    padding: '14px 0',
                  }}
                >
                  {Array.from('AaBbCcDdEeFfGg0123456789&%$#').map((ch, idx) => {
                    const active = idx / 28 <= sliderProgress;
                    return (
                      <span key={idx} style={{ opacity: active ? 1 : 0.16 }}>
                        {ch}
                      </span>
                    );
                  })}
                </div>

                {/* Animated Slider Track */}
                <div>
                  <div
                    style={{
                      position: 'relative',
                      height: 6,
                      borderRadius: 99,
                      backgroundColor: 'rgba(20,20,19,0.18)',
                      marginBottom: 14,
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        left: `${sliderProgress * 84}%`,
                        top: -8,
                        width: 28,
                        height: 22,
                        borderRadius: 8,
                        backgroundColor: theme.ink,
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'baseline', gap: 5 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.7 }}>{content.afterPrefix}</span>
                    <span style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em' }}>
                      {content.afterValue}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </StageCanvas>
  );
};
