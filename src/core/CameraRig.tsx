import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface CameraMacroPush {
  inFrame: number;
  outFrame: number;
  scale: number;
  tx: number;
  ty: number;
}

export interface CameraRigProps {
  introScaleFrom?: number;
  introFrames?: number;
  macroPush?: CameraMacroPush;
  children: React.ReactNode;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  introScaleFrom = 1,
  introFrames = 10,
  macroPush,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const introScale =
    introScaleFrom === 1 || introFrames <= 0
      ? 1
      : interpolate(frame, [0, introFrames], [introScaleFrom, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  let scale = introScale;
  let tx = 0;
  let ty = 0;

  if (macroPush) {
    const pushIn = spring({
      frame: frame - macroPush.inFrame,
      fps,
      config: { damping: 18, stiffness: 120, mass: 0.9 },
    });
    const pushOut = spring({
      frame: frame - macroPush.outFrame,
      fps,
      config: { damping: 16, stiffness: 105, mass: 0.95 },
    });
    const amount = Math.max(0, pushIn - pushOut);
    scale *= interpolate(amount, [0, 1], [1, macroPush.scale]);
    tx = interpolate(amount, [0, 1], [0, macroPush.tx]);
    ty = interpolate(amount, [0, 1], [0, macroPush.ty]);
  }

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
        transformOrigin: 'center center',
      }}
    >
      {children}
    </div>
  );
};
