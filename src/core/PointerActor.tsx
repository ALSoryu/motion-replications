import React from 'react';

export interface PointerActorProps {
  x: number;
  y: number;
  variant?: 'dark' | 'light';
  scale?: number;
  opacity?: number;
}

export const PointerActor: React.FC<PointerActorProps> = ({
  x,
  y,
  variant = 'light',
  scale = 1,
  opacity = 1,
}) => {
  const fill = variant === 'light' ? '#ffffff' : '#18181b';
  const stroke = variant === 'light' ? '#0a100e' : '#ffffff';

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity,
        transform: `translate(-3px, -2px) scale(${scale})`,
        pointerEvents: 'none',
        filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.45))',
      }}
    >
      <svg width="20" height="22" viewBox="0 0 20 22" fill="none">
        <path
          d="M3.5 2L3.5 16.5L7.4 12.8L10.3 18.6L12.7 17.4L9.8 11.7L15 11.7L3.5 2Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
