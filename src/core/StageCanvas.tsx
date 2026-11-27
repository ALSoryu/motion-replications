import React from 'react';
import { AbsoluteFill } from 'remotion';

export interface StageCanvasProps {
  background: string;
  ambientGlow?: {
    color: string;
    secondaryColor?: string;
    width?: number;
    height?: number;
    opacity?: number;
    offsetY?: number;
    blur?: number;
  };
  fontFamily?: string;
  children: React.ReactNode;
}

export const StageCanvas: React.FC<StageCanvasProps> = ({
  background,
  ambientGlow,
  fontFamily = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Inter", sans-serif',
  children,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: background,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        fontFamily,
      }}
    >
      {ambientGlow && (
        <div
          style={{
            position: 'absolute',
            width: ambientGlow.width ?? 1200,
            height: ambientGlow.height ?? 720,
            borderRadius: '50%',
            background: `radial-gradient(ellipse at center, ${ambientGlow.color} 0%, ${
              ambientGlow.secondaryColor ?? 'transparent'
            } 46%, transparent 76%)`,
            filter: `blur(${ambientGlow.blur ?? 44}px)`,
            opacity: ambientGlow.opacity ?? 0.85,
            transform: `translateY(${ambientGlow.offsetY ?? 0}px)`,
            pointerEvents: 'none',
          }}
        />
      )}
      {children}
    </AbsoluteFill>
  );
};
