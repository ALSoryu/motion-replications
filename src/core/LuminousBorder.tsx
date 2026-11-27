import React from 'react';

export interface LuminousBorderProps {
  angleDeg: number;
  accentColor: string;
  highlightColor?: string;
  borderRadius?: number;
  borderWidth?: number;
  width: number | string;
  height: number | string;
  children: React.ReactNode;
}

export const LuminousBorder: React.FC<LuminousBorderProps> = ({
  angleDeg,
  accentColor,
  highlightColor = '#93c5fd',
  borderRadius = 36,
  borderWidth = 4,
  width,
  height,
  children,
}) => {
  const conic = `conic-gradient(from ${angleDeg}deg at 50% 50%, #1d4ed8 0deg, ${accentColor} 70deg, ${highlightColor} 118deg, #ffffff 145deg, ${highlightColor} 172deg, ${accentColor} 220deg, #1e3a8a 290deg, #1d4ed8 360deg)`;

  return (
    <div style={{ position: 'relative', width, height, borderRadius }}>
      <div
        style={{
          position: 'absolute',
          inset: -16,
          borderRadius: borderRadius + 12,
          background: conic,
          filter: 'blur(34px)',
          opacity: 0.9,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: -3,
          borderRadius: borderRadius + 3,
          background: conic,
          filter: 'blur(10px)',
          opacity: 0.95,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius,
          padding: borderWidth,
          background: conic,
          boxShadow: `0 24px 90px rgba(0,0,0,0.85), 0 0 56px ${accentColor}88`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
