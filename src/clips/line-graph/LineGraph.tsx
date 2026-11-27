import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { LineGraphProps } from './schema';

const CARD_W = 644;
const CARD_H = 360;
const CARD_LEFT = (960 - CARD_W) / 2;
const CARD_TOP = (600 - CARD_H) / 2;

const OdometerDigit: React.FC<{ value: number; color: string }> = ({ value, color }) => {
  // Smooth vertical rolling digit reel (0..9)
  const clamped = ((value % 10) + 10) % 10;
  const digitHeight = 24;

  return (
    <span
      style={{
        display: 'inline-block',
        height: digitHeight,
        width: 11.5,
        overflow: 'hidden',
        position: 'relative',
        verticalAlign: 'middle',
      }}
    >
      <span
        style={{
          display: 'flex',
          flexDirection: 'column',
          transform: `translateY(${-clamped * digitHeight}px)`,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <span
            key={d}
            style={{
              height: digitHeight,
              lineHeight: `${digitHeight}px`,
              textAlign: 'center',
              color,
              fontWeight: 600,
              fontSize: 18,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
};

export const LineGraph: React.FC<LineGraphProps> = ({
  backgroundColor,
  cardColor,
  lineColor,
  negativeColor,
  positiveColor,
  points,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cursor trajectory matching reference timing (146 frames @ 60fps):
  // 0 -> 28: glide down slightly toward P1 (170, 264)
  // 28 -> 42: settle near P1 (-73%)
  // 42 -> 60: move across P2 (272, 198, -30%)
  // 60 -> 76: move across P3 (368, 216, -18%)
  // 76 -> 98: glide smoothly to P4 (472, 162, +72%)
  // 98 -> 146: hold gently on P4
  const cursorX = interpolate(
    frame,
    [0, 28, 42, 60, 76, 96, 146],
    [164, 174, 184, 272, 368, 472, 474],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.37, 0, 0.25, 1),
    }
  );
  const cursorY = interpolate(
    frame,
    [0, 28, 42, 60, 76, 96, 146],
    [186, 206, 214, 192, 206, 166, 166],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.37, 0, 0.25, 1),
    }
  );

  // Smoothly interpolated delta value matching cursor progress
  const activeDelta = interpolate(
    frame,
    [0, 32, 46, 62, 76, 94, 146],
    [-73, -73, -55, -30, -18, 72, 72],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    }
  );

  // Badge entrance (frame 28) & soft fade out near end (frame 134 -> 146)
  const badgeEnter = spring({
    frame: frame - 28,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.7 },
  });
  const badgeFadeOut = interpolate(frame, [132, 145], [1, 0.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const badgeOpacity = Math.min(1, badgeEnter) * badgeFadeOut;
  const badgeScale = interpolate(badgeEnter, [0, 1], [0.72, 1]);

  // Badge position follows slightly below-right of cursor
  const badgeX = interpolate(
    frame,
    [28, 42, 60, 76, 96, 146],
    [214, 218, 286, 378, 502, 504],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.25, 0.85, 0.35, 1),
    }
  );
  const badgeY = interpolate(
    frame,
    [28, 42, 60, 76, 96, 146],
    [224, 224, 222, 222, 212, 212],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.25, 0.85, 0.35, 1),
    }
  );

  // Smooth color transition from negative rose-pink to positive mint-emerald
  const trendColor = interpolateColors(
    activeDelta,
    [-40, 15],
    [negativeColor, positiveColor]
  );

  // Smooth rotating arrow angle: -73 => 180deg (down), -30 => 135deg (down-right), +72 => 0deg (up)
  const arrowAngle = interpolate(activeDelta, [-73, -25, 0, 72], [180, 138, 70, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Polyline & Area SVG path strings
  const linePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const baseY = 310;
  const areaPath =
    `M ${points[0].x} ${baseY} ` +
    points.map((p) => `L ${p.x} ${p.y}`).join(' ') +
    ` L ${points[points.length - 1].x} ${baseY} Z`;

  // Continuous digit values for odometer effect
  const isNegative = activeDelta < 0;
  const absVal = Math.abs(activeDelta);
  const tens = Math.floor(absVal / 10);
  const ones = absVal % 10;

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif',
      }}
    >
      {/* Main Dark Chart Card */}
      <div
        style={{
          position: 'relative',
          width: CARD_W,
          height: CARD_H,
          borderRadius: 18,
          backgroundColor: cardColor,
          border: '1px solid rgba(124, 218, 192, 0.08)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
          overflow: 'hidden',
        }}
      >
        <svg
          width={CARD_W}
          height={CARD_H}
          viewBox={`0 0 ${CARD_W} ${CARD_H}`}
          style={{ display: 'block' }}
        >
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.28" />
              <stop offset="78%" stopColor={lineColor} stopOpacity="0.04" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
            </linearGradient>
            <filter id="nodeGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle horizontal dashed grid lines */}
          {[78, 142, 206, 270].map((gy) => (
            <line
              key={gy}
              x1={66}
              y1={gy}
              x2={580}
              y2={gy}
              stroke="#1d2b26"
              strokeWidth="1"
              strokeDasharray="3 6"
              opacity={0.75}
            />
          ))}

          {/* Gradient Area Fill */}
          <path d={areaPath} fill="url(#areaGrad)" />

          {/* Crisp Mint Polyline */}
          <polyline
            points={linePoints}
            fill="none"
            stroke={lineColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Data Nodes with dynamic proximity highlight */}
          {points.map((pt, i) => {
            const dist = Math.hypot(cursorX - pt.x, cursorY - pt.y);
            const focus = interpolate(dist, [0, 56], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const radius = 5.5 + focus * 2.2;
            return (
              <g key={i}>
                {focus > 0.1 && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={radius + 6}
                    fill={lineColor}
                    opacity={focus * 0.2}
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={radius}
                  fill={cardColor}
                  stroke={focus > 0.5 ? '#c7f9ea' : lineColor}
                  strokeWidth={2 + focus * 0.6}
                  filter={focus > 0.45 ? 'url(#nodeGlow)' : undefined}
                />
              </g>
            );
          })}
        </svg>

        {/* Floating Trend Pill Badge */}
        {frame >= 27 && (
          <div
            style={{
              position: 'absolute',
              left: badgeX,
              top: badgeY,
              transform: `translate(-50%, -50%) scale(${badgeScale})`,
              opacity: badgeOpacity,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px 7px 11px',
              borderRadius: 999,
              backgroundColor: 'rgba(13, 20, 18, 0.94)',
              border: `1px solid ${trendColor}44`,
              boxShadow: `0 10px 28px rgba(0, 0, 0, 0.55), 0 0 20px ${trendColor}22`,
              whiteSpace: 'nowrap',
            }}
          >
            {/* Rotating trend arrow */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              style={{
                transform: `rotate(${arrowAngle}deg)`,
                flexShrink: 0,
              }}
            >
              <path
                d="M8 13V3M8 3L4 7M8 3L12 7"
                stroke={trendColor}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Sign + Rolling Odometer Percentage */}
            <div style={{ display: 'inline-flex', alignItems: 'center' }}>
              <span
                style={{
                  display: 'inline-block',
                  width: isNegative ? 9 : 0,
                  overflow: 'hidden',
                  color: trendColor,
                  fontWeight: 600,
                  fontSize: 18,
                  lineHeight: '24px',
                  opacity: isNegative ? 1 : 0,
                }}
              >
                -
              </span>
              {tens > 0 && <OdometerDigit value={tens} color={trendColor} />}
              <OdometerDigit value={ones} color={trendColor} />
              <span
                style={{
                  color: trendColor,
                  fontWeight: 600,
                  fontSize: 17,
                  lineHeight: '24px',
                  marginLeft: 1,
                }}
              >
                %
              </span>
            </div>
          </div>
        )}

        {/* Crisp Pointer Cursor */}
        <div
          style={{
            position: 'absolute',
            left: cursorX,
            top: cursorY,
            transform: 'translate(-3px, -2px)',
            pointerEvents: 'none',
            filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.65))',
          }}
        >
          <svg width="20" height="22" viewBox="0 0 20 22" fill="none">
            <path
              d="M3.5 2L3.5 16.5L7.4 12.8L10.3 18.6L12.7 17.4L9.8 11.7L15 11.7L3.5 2Z"
              fill="#ffffff"
              stroke="#0a100e"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Hidden reference anchors for clarity (keeps layout strictly centered in 960x600) */}
      <span style={{ position: 'absolute', left: CARD_LEFT, top: CARD_TOP, width: 0, height: 0 }} />
    </AbsoluteFill>
  );
};
