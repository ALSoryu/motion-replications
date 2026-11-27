import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas } from '../../core';
import type { GalleryHelixProps } from './schema';

export const GalleryHelixEditorial: React.FC<GalleryHelixProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const items = content.items;
  const activeFloat = interpolate(
    frame,
    [0, durationInFrames * 0.88, durationInFrames],
    [0, Math.min(items.length - 1, 3.6), Math.min(items.length - 1, 3.6)],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.35, 0, 0.2, 1),
    }
  );
  const activeIdx = Math.min(items.length - 1, Math.round(activeFloat));
  const activeItem = items[activeIdx] ?? items[0];

  return (
    <StageCanvas background={theme.background}>
      {/* Top Brutalist Editorial Header */}
      <div
        style={{
          position: 'absolute',
          top: 22,
          left: 28,
          right: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            color: theme.ink,
            fontSize: 32,
            fontWeight: 800,
            letterSpacing: '0.02em',
          }}
        >
          {content.masthead}
        </div>
        <div
          style={{
            color: theme.muted,
            fontSize: 10,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            letterSpacing: '0.12em',
          }}
        >
          {content.subMeta}
        </div>
      </div>

      {/* Bottom-Left Compact Tabular Index */}
      <div
        style={{
          position: 'absolute',
          left: 28,
          bottom: 26,
          width: 248,
          display: 'flex',
          flexDirection: 'column',
          gap: 5,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 10,
        }}
      >
        {items.map((item, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <div
              key={item.code}
              style={{
                display: 'grid',
                gridTemplateColumns: '22px 1fr auto',
                gap: 8,
                padding: '3px 0',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                color: isCurrent ? theme.ink : 'rgba(255,255,255,0.34)',
                fontWeight: isCurrent ? 700 : 400,
              }}
            >
              <span style={{ color: isCurrent ? theme.accent : 'inherit' }}>{item.code}</span>
              <span style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {item.title}
              </span>
              <span style={{ opacity: 0.7 }}>{item.category}</span>
            </div>
          );
        })}
      </div>

      {/* Center-Right 3D Spatial Viewport Stack */}
      <div
        style={{
          position: 'absolute',
          left: 270,
          top: 90,
          right: 28,
          bottom: 26,
          perspective: 1000,
        }}
      >
        {items.map((item, idx) => {
          const d = idx - activeFloat;
          if (d < -1.2 || d > 3.2) return null;

          const x = 105 + d * 118;
          const y = 90 + d * 94;
          const z = -Math.abs(d) * 140;
          const scale = Math.max(0.62, 1 - Math.abs(d) * 0.16);
          const opacity = interpolate(Math.abs(d), [0, 1.2, 2.8], [1, 0.78, 0.14], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const isMain = idx === activeIdx;

          return (
            <div
              key={item.code}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: isMain ? 300 : 190,
                height: isMain ? 180 : 210,
                transform: `translate3d(${x}px, ${y}px, ${z}px) scale(${scale})`,
                opacity,
                zIndex: 50 - Math.round(Math.abs(d) * 10),
                background: item.imageUrl
                  ? undefined
                  : `radial-gradient(circle at 65% 35%, ${item.accentB}cc 0%, ${item.accentA} 56%, #050506 100%)`,
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 24px 64px rgba(0,0,0,0.75)',
                overflow: 'hidden',
              }}
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <svg width="100%" height="100%" viewBox="0 0 300 200">
                  {/* Abstract editorial cinema lighting silhouette */}
                  <ellipse cx="185" cy="120" rx="85" ry="110" fill={item.accentB} opacity="0.28" />
                  <path
                    d="M90,200 C115,115 155,75 190,72 C225,70 250,120 265,200 Z"
                    fill="rgba(255,255,255,0.09)"
                  />
                  <path
                    d="M120,200 C145,130 175,92 200,90 C222,88 238,132 248,200 Z"
                    fill="none"
                    stroke={item.accentB}
                    strokeWidth="2"
                    opacity="0.7"
                  />
                </svg>
              )}
            </div>
          );
        })}

        {/* Active Item Editorial Callout (Bottom Right) */}
        <div
          style={{
            position: 'absolute',
            right: 22,
            bottom: 36,
            width: 196,
            borderTop: '1px solid rgba(255,255,255,0.14)',
            paddingTop: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 10,
              letterSpacing: '0.1em',
            }}
          >
            <span style={{ color: theme.accent, fontWeight: 700 }}>{`LOOK ${activeItem.code}`}</span>
            <span style={{ color: theme.muted }}>{`${activeItem.code} / 0${items.length}`}</span>
          </div>
          <div
            style={{
              color: theme.ink,
              fontSize: 24,
              fontWeight: 600,
              marginTop: 6,
              letterSpacing: '-0.02em',
            }}
          >
            {activeItem.title}
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 9.5,
              color: theme.muted,
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>CATEGORY</span>
            <span style={{ color: theme.ink }}>{activeItem.category}</span>
          </div>
        </div>
      </div>
    </StageCanvas>
  );
};
