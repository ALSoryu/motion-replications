import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { StageCanvas } from '../../core';
import type { CoverflowCardData, OddLightsProps } from './schema';

/** Modular Stylized Studio Lamp Illustration (easily replaceable by card.imageUrl) */
const LampObject: React.FC<{ shape: CoverflowCardData['shape']; color: string }> = ({
  shape,
  color,
}) => {
  return (
    <svg width="180" height="220" viewBox="0 0 180 220" fill="none">
      {/* Soft studio tabletop shadow */}
      <ellipse cx="90" cy="196" rx="46" ry="8" fill="rgba(0,0,0,0.12)" />

      {shape === 'dome' && (
        <>
          <path d="M90 194 C122 186 122 135 90 120" stroke={color} strokeWidth="6" strokeLinecap="round" />
          <ellipse cx="90" cy="194" rx="28" ry="5" fill={color} />
          <path d="M40 124 C40 68 140 68 140 124 Z" fill={color} />
          <ellipse cx="90" cy="124" rx="50" ry="10" fill="#8f1316" />
        </>
      )}

      {shape === 'desk' && (
        <>
          <ellipse cx="96" cy="194" rx="30" ry="6" fill="#d4cfc4" />
          <rect x="92" y="102" width="8" height="92" rx="4" fill="#e5e1d8" />
          <path d="M54 96 L112 72 L124 108 L64 128 Z" fill={color} stroke="#b8b2a6" strokeWidth="2" />
          <ellipse cx="59" cy="112" rx="10" ry="18" transform="rotate(-20 59 112)" fill="#f8f6f0" />
        </>
      )}

      {shape === 'cone' && (
        <>
          <rect x="66" y="186" width="48" height="10" rx="3" fill={color} />
          <rect x="86" y="142" width="8" height="46" fill={color} />
          <polygon points="90,54 118,146 62,146" fill={color} />
          <polygon points="82,82 98,82 104,102 76,102" fill="#ffffff" />
          <polygon points="73,114 107,114 112,132 68,132" fill="#ffffff" />
        </>
      )}

      {shape === 'pleated' && (
        <>
          <ellipse cx="90" cy="194" rx="28" ry="6" fill={color} />
          <rect x="86" y="114" width="8" height="80" fill={color} />
          <polygon points="56,64 124,64 146,126 34,126" fill={color} />
          {[48, 62, 76, 90, 104, 118, 132].map((x) => (
            <line key={x} x1={90 + (x - 90) * 0.65} y1="64" x2={x} y2="126" stroke="rgba(0,0,0,0.16)" strokeWidth="2" />
          ))}
        </>
      )}

      {shape === 'origami' && (
        <>
          <ellipse cx="90" cy="194" rx="26" ry="5" fill="#2c4e75" />
          <rect x="87" y="120" width="6" height="74" fill="#2c4e75" />
          <polygon points="90,62 134,88 122,126 58,126 46,88" fill={color} />
          <polygon points="90,62 112,126 68,126" fill="rgba(255,255,255,0.18)" />
          <polygon points="90,62 134,88 112,126" fill="rgba(0,0,0,0.15)" />
        </>
      )}

      {shape === 'oval' && (
        <>
          <ellipse cx="90" cy="194" rx="26" ry="5" fill="#c97b80" />
          <rect x="86" y="126" width="8" height="68" fill="#d48c90" />
          <ellipse cx="90" cy="96" rx="44" ry="38" fill={color} />
          <ellipse cx="78" cy="84" rx="14" ry="10" fill="rgba(255,255,255,0.28)" />
        </>
      )}

      {shape === 'minimal' && (
        <>
          <ellipse cx="90" cy="194" rx="30" ry="5" fill="#18181b" />
          <rect x="87" y="88" width="6" height="106" fill="#27272a" />
          <path d="M52 104 C52 72 128 72 128 104 Z" fill={color} />
        </>
      )}
    </svg>
  );
};

export const OddLightsCoverflow: React.FC<OddLightsProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Smooth Coverflow sweep across cards: 0 -> 4 -> 0 (matching reference loop!)
  const activeFloat = interpolate(
    frame,
    [0, durationInFrames * 0.35, durationInFrames * 0.55, durationInFrames * 0.85, durationInFrames],
    [0.1, 3.2, 4.1, 0.2, 0.1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.37, 0, 0.22, 1),
    }
  );

  const activeIdx = Math.round(activeFloat);
  const total = content.cards.length;

  return (
    <StageCanvas background={theme.background}>
      {/* 3D Perspective Coverflow Stage */}
      <div
        style={{
          position: 'relative',
          width: 960,
          height: 360,
          perspective: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: -64,
        }}
      >
        {content.cards.map((card, i) => {
          const offset = i - activeFloat;
          const absOffset = Math.abs(offset);
          const sign = Math.sign(offset);

          const translateX = offset === 0 ? 0 : sign * (108 + absOffset * 88);
          const translateZ = -Math.min(280, absOffset * 95);
          const rotateY = -Math.max(-52, Math.min(52, offset * 34));
          const scale = Math.max(0.76, 1 - absOffset * 0.08);
          const zIndex = 100 - Math.round(absOffset * 10);
          const opacity = interpolate(absOffset, [3.6, 5], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          return (
            <div
              key={card.id}
              style={{
                position: 'absolute',
                width: 238,
                height: 316,
                background:
                  'linear-gradient(180deg, #e7e7e4 0%, #dcdcd8 72%, #efefe9 72%, #f5f5f2 100%)',
                boxShadow:
                  absOffset < 0.5
                    ? '0 28px 60px rgba(0,0,0,0.42)'
                    : '0 18px 34px rgba(0,0,0,0.28)',
                transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                transformStyle: 'preserve-3d',
                zIndex,
                opacity,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {card.imageUrl ? (
                <img
                  src={card.imageUrl}
                  alt={card.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <LampObject shape={card.shape} color={card.accentColor} />
              )}
            </div>
          );
        })}
      </div>

      {/* Iconic Bottom Editorial Serif Masthead */}
      <div
        style={{
          position: 'absolute',
          left: 34,
          right: 34,
          bottom: 24,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          color: theme.ink,
        }}
      >
        <div
          style={{
            fontFamily: 'Georgia, "Times New Roman", "Didot", serif',
            fontSize: 82,
            lineHeight: 0.94,
            letterSpacing: '-0.03em',
          }}
        >
          <span style={{ fontWeight: 400 }}>{content.brandLeft} </span>
          <span style={{ fontStyle: 'italic', fontWeight: 400 }}>{content.brandItalic}</span>
        </div>

        <div
          style={{
            textAlign: 'right',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 11,
            letterSpacing: '0.14em',
            opacity: 0.8,
            paddingBottom: 10,
          }}
        >
          <div>{`0${(activeIdx % total) + 1} / 0${total}`}</div>
          <div style={{ marginTop: 3 }}>{content.catalogTag}</div>
        </div>
      </div>
    </StageCanvas>
  );
};
