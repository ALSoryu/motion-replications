import React from 'react';
import {
  Easing,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  OdometerNumber,
  PointerActor,
  StageCanvas,
  evaluateWaypoints,
} from '../../core';
import type { LineGraphProps } from './schema';

const CARD_W = 644;
const CARD_H = 360;

const TrendPillBadge: React.FC<{
  x: number;
  y: number;
  scale: number;
  opacity: number;
  value: number;
  suffix: string;
  color: string;
  arrowAngle: number;
}> = ({ x, y, scale, opacity, value, suffix, color, arrowAngle }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%, -50%) scale(${scale})`,
      opacity,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '7px 14px 7px 11px',
      borderRadius: 999,
      backgroundColor: 'rgba(13, 20, 18, 0.94)',
      border: `1px solid ${color}44`,
      boxShadow: `0 10px 28px rgba(0, 0, 0, 0.55), 0 0 20px ${color}22`,
      whiteSpace: 'nowrap',
    }}
  >
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      style={{ transform: `rotate(${arrowAngle}deg)`, flexShrink: 0 }}
    >
      <path
        d="M8 13V3M8 3L4 7M8 3L12 7"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <OdometerNumber value={value} color={color} fontSize={18} suffix={suffix} />
  </div>
);

export const LineGraph: React.FC<LineGraphProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pts = content.points;
  const negativeColor = theme.accentSecondary ?? '#e05297';
  const positiveColor = theme.accent;

  const cursor = evaluateWaypoints(frame, [
    { frame: 0, x: pts[1].x - 6, y: pts[1].y - 78 },
    { frame: 28, x: pts[1].x + 4, y: pts[1].y - 58 },
    { frame: 42, x: pts[1].x + 14, y: pts[1].y - 50 },
    { frame: 60, x: pts[2].x, y: pts[2].y - 6 },
    { frame: 76, x: pts[3].x, y: pts[3].y - 10 },
    { frame: 96, x: pts[4].x, y: pts[4].y + 4 },
    { frame: 146, x: pts[4].x + 2, y: pts[4].y + 4 },
  ]);

  const badgePos = evaluateWaypoints(frame, [
    { frame: 28, x: pts[1].x + 44, y: pts[1].y - 40 },
    { frame: 42, x: pts[1].x + 48, y: pts[1].y - 40 },
    { frame: 60, x: pts[2].x + 14, y: pts[2].y + 24 },
    { frame: 76, x: pts[3].x + 10, y: pts[3].y + 6 },
    { frame: 96, x: pts[4].x + 30, y: pts[4].y + 50 },
    { frame: 146, x: pts[4].x + 32, y: pts[4].y + 50 },
  ]);

  const activeDelta = interpolate(
    frame,
    [0, 32, 46, 62, 76, 94, 146],
    [
      pts[1].delta,
      pts[1].delta,
      (pts[1].delta + pts[2].delta) / 2,
      pts[2].delta,
      pts[3].delta,
      pts[4].delta,
      pts[4].delta,
    ],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    }
  );

  const badgeEnter = spring({
    frame: frame - 28,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.7 },
  });
  const badgeFadeOut = interpolate(frame, [132, 145], [1, 0.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const trendColor = interpolateColors(activeDelta, [-40, 15], [negativeColor, positiveColor]);
  const arrowAngle = interpolate(activeDelta, [-73, -25, 0, 72], [180, 138, 70, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const linePoints = pts.map((p) => `${p.x},${p.y}`).join(' ');
  const baseY = 310;
  const areaPath =
    `M ${pts[0].x} ${baseY} ` +
    pts.map((p) => `L ${p.x} ${p.y}`).join(' ') +
    ` L ${pts[pts.length - 1].x} ${baseY} Z`;

  return (
    <StageCanvas background={theme.background}>
      <div
        style={{
          position: 'relative',
          width: CARD_W,
          height: CARD_H,
          borderRadius: 18,
          backgroundColor: theme.surface,
          border: `1px solid ${theme.border ?? 'rgba(124,218,192,0.08)'}`,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
          overflow: 'hidden',
        }}
      >
        {content.title && (
          <div
            style={{
              position: 'absolute',
              top: 20,
              left: 28,
              color: theme.muted,
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: '0.02em',
            }}
          >
            {content.title}
          </div>
        )}

        <svg width={CARD_W} height={CARD_H} viewBox={`0 0 ${CARD_W} ${CARD_H}`} style={{ display: 'block' }}>
          <defs>
            <linearGradient id="areaGradOO" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={positiveColor} stopOpacity="0.28" />
              <stop offset="78%" stopColor={positiveColor} stopOpacity="0.04" />
              <stop offset="100%" stopColor={positiveColor} stopOpacity="0" />
            </linearGradient>
            <filter id="nodeGlowOO" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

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

          <path d={areaPath} fill="url(#areaGradOO)" />
          <polyline
            points={linePoints}
            fill="none"
            stroke={positiveColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {pts.map((pt, i) => {
            const dist = Math.hypot(cursor.x - pt.x, cursor.y - pt.y);
            const focus = interpolate(dist, [0, 56], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const r = 5.5 + focus * 2.2;
            return (
              <g key={i}>
                {focus > 0.1 && (
                  <circle cx={pt.x} cy={pt.y} r={r + 6} fill={positiveColor} opacity={focus * 0.2} />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={r}
                  fill={theme.surface}
                  stroke={focus > 0.5 ? '#c7f9ea' : positiveColor}
                  strokeWidth={2 + focus * 0.6}
                  filter={focus > 0.45 ? 'url(#nodeGlowOO)' : undefined}
                />
              </g>
            );
          })}
        </svg>

        {frame >= 27 && (
          <TrendPillBadge
            x={badgePos.x}
            y={badgePos.y}
            scale={interpolate(badgeEnter, [0, 1], [0.72, 1])}
            opacity={Math.min(1, badgeEnter) * badgeFadeOut}
            value={activeDelta}
            suffix={content.suffix}
            color={trendColor}
            arrowAngle={arrowAngle}
          />
        )}

        <PointerActor x={cursor.x} y={cursor.y} variant="light" />
      </div>
    </StageCanvas>
  );
};
