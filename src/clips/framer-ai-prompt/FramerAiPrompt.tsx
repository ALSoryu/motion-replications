import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { CameraRig, LuminousBorder, StageCanvas } from '../../core';
import type { FramerAiPromptProps } from './schema';

const ChatHeaderBar: React.FC<{ title: string; ink: string; muted: string }> = ({
  title,
  ink,
  muted,
}) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24, width: '100%' }}>
    <div
      style={{
        flex: 1,
        height: 84,
        borderRadius: 20,
        background:
          'linear-gradient(180deg, rgba(38, 41, 58, 0.78) 0%, rgba(28, 31, 46, 0.78) 100%)',
        border: '1.5px solid rgba(148, 163, 184, 0.14)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
    >
      <span style={{ color: ink, fontSize: 32, fontWeight: 500, letterSpacing: '-0.015em' }}>
        {title}
      </span>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M6.5 9.5L12 15L17.5 9.5"
          stroke={muted}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>

    <div
      style={{
        width: 84,
        height: 84,
        borderRadius: 20,
        background:
          'linear-gradient(180deg, rgba(38, 41, 58, 0.78) 0%, rgba(28, 31, 46, 0.78) 100%)',
        border: '1.5px solid rgba(148, 163, 184, 0.14)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
    >
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
        <path d="M12 5V19M5 12H19" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </div>
  </div>
);

const PromptActionBar: React.FC<{ modelName: string; sendGlow: number }> = ({
  modelName,
  sendGlow,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 18,
      borderTop: '1px solid rgba(148, 163, 184, 0.12)',
    }}
  >
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        color: 'rgba(203, 213, 225, 0.72)',
        fontSize: 29,
        fontWeight: 500,
      }}
    >
      <span>{modelName}</span>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M7 10L12 15L17 10"
          stroke="rgba(203, 213, 225, 0.65)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>

    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div
        style={{
          width: 60,
          height: 60,
          borderRadius: 15,
          background: `rgba(96, 165, 250, ${0.24 * sendGlow})`,
          border: `1.5px solid rgba(191, 219, 254, ${0.58 * sendGlow})`,
          boxShadow: `0 0 ${24 * sendGlow}px rgba(96, 165, 250, ${0.78 * sendGlow})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path
            d="M20.5 4.5L10.5 14.5M20.5 4.5L14 20.5L10.5 14.5M20.5 4.5L4.5 11L10.5 14.5"
            stroke="#ffffff"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {[
        <path key="plus" d="M12 6V18M6 12H18" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />,
        <path
          key="up"
          d="M12 18V6M6.5 11.5L12 6L17.5 11.5"
          stroke="#cbd5e1"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />,
      ].map((icon, idx) => (
        <div
          key={idx}
          style={{
            width: 60,
            height: 60,
            borderRadius: 15,
            background: 'rgba(148, 163, 184, 0.12)',
            border: '1px solid rgba(148, 163, 184, 0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            {icon}
          </svg>
        </div>
      ))}
    </div>
  </div>
);

export const FramerAiPrompt: React.FC<FramerAiPromptProps> = ({ content, theme, camera }) => {
  const frame = useCurrentFrame();

  const typingProgress = interpolate(frame, [8, 78], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  const charCount = Math.floor(typingProgress * content.promptText.length);
  const visibleText = content.promptText.slice(0, charCount);
  const showPlaceholder = charCount === 0;

  const borderAngle = interpolate(frame, [0, 96], [225, 585]);
  const auraPulse = 0.88 + Math.sin((frame / 96) * Math.PI * 2) * 0.12;
  const caretOpacity =
    charCount < content.promptText.length ? 1 : Math.floor((frame - 78) / 8) % 2 === 0 ? 1 : 0.15;
  const sendGlow = interpolate(frame, [76, 86, 95], [0.55, 1, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <StageCanvas
      background={theme.background}
      ambientGlow={{
        color: `${theme.accent}78`,
        secondaryColor: `${theme.accent}36`,
        width: 1460,
        height: 860,
        blur: 48,
        opacity: auraPulse,
        offsetY: 40,
      }}
    >
      <CameraRig
        introScaleFrom={0.97}
        introFrames={10}
        macroPush={
          camera.enableMacroPush
            ? { inFrame: 32, outFrame: 48, scale: camera.macroScale, tx: -145, ty: 130 }
            : undefined
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, width: 940 }}>
          <ChatHeaderBar title={content.headerTitle} ink={theme.ink} muted={theme.muted} />
          <LuminousBorder
            angleDeg={borderAngle}
            accentColor={theme.accent}
            highlightColor={theme.accentSecondary}
            width="100%"
            height={392}
            borderRadius={36}
            borderWidth={4}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 32,
                background:
                  'linear-gradient(150deg, rgba(30, 42, 108, 0.94) 0%, rgba(14, 21, 58, 0.97) 52%, rgba(22, 34, 88, 0.94) 100%)',
                boxShadow:
                  'inset 0 1.5px 2px rgba(191, 219, 254, 0.45), inset 0 -28px 56px rgba(37, 99, 235, 0.28)',
                padding: '38px 36px 28px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div
                style={{
                  fontSize: 38,
                  lineHeight: 1.36,
                  fontWeight: 450,
                  letterSpacing: '-0.015em',
                  color: showPlaceholder ? 'rgba(191, 219, 254, 0.34)' : theme.ink,
                  minHeight: 170,
                }}
              >
                {showPlaceholder ? (
                  <span>{content.placeholder}</span>
                ) : (
                  <>
                    <span>{visibleText}</span>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 3,
                        height: 44,
                        backgroundColor: theme.ink,
                        marginLeft: 3,
                        verticalAlign: 'middle',
                        borderRadius: 2,
                        opacity: caretOpacity,
                        boxShadow: '0 0 10px rgba(255,255,255,0.8)',
                      }}
                    />
                  </>
                )}
              </div>
              <PromptActionBar modelName={content.modelName} sendGlow={sendGlow} />
            </div>
          </LuminousBorder>
        </div>
      </CameraRig>
    </StageCanvas>
  );
};
