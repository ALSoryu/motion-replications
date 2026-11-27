import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { FramerAiPromptProps } from './schema';

export const FramerAiPrompt: React.FC<FramerAiPromptProps> = ({
  headerTitle,
  placeholder,
  promptText,
  modelName,
  accentColor,
  highlightColor,
  backgroundColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Typing progression across frames 8 -> 78
  const typingProgress = interpolate(frame, [8, 78], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  const charCount = Math.floor(typingProgress * promptText.length);
  const visibleText = promptText.slice(0, charCount);
  const showPlaceholder = charCount === 0;

  // Dramatic macro zoom-in around frames 34 -> 49 (matching reference close-up on "black homepage|")
  const zoomIn = spring({
    frame: frame - 32,
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.9 },
  });
  const zoomOut = spring({
    frame: frame - 48,
    fps,
    config: { damping: 16, stiffness: 105, mass: 0.95 },
  });
  const macroAmount = Math.max(0, zoomIn - zoomOut);

  const cameraScale = interpolate(macroAmount, [0, 1], [1, 2.35]);
  const cameraTx = interpolate(macroAmount, [0, 1], [0, -145]);
  const cameraTy = interpolate(macroAmount, [0, 1], [0, 130]);

  // Continuous luminous rotating conic border angle
  const borderAngle = interpolate(frame, [0, 96], [225, 585]);

  // Subtle ambient glow pulse
  const auraPulse = 0.88 + Math.sin((frame / 96) * Math.PI * 2) * 0.12;

  // Blinking caret (solid while actively typing, blinks once done)
  const caretOpacity =
    charCount < promptText.length
      ? 1
      : Math.floor((frame - 78) / 8) % 2 === 0
        ? 1
        : 0.15;

  // Send button pulse near completion
  const sendGlow = interpolate(frame, [76, 86, 95], [0.55, 1, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Subtle entrance fade/scale
  const introScale = interpolate(frame, [0, 10], [0.97, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const conicGradient = `conic-gradient(from ${borderAngle}deg at 50% 50%, #1d4ed8 0deg, #2563eb 70deg, #60a5fa 118deg, #ffffff 145deg, #93c5fd 172deg, #2563eb 220deg, #1e3a8a 290deg, #1d4ed8 360deg)`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000000',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Helvetica Neue", sans-serif',
      }}
    >
      {/* Ambient deep cobalt-blue radial nebula behind card */}
      <div
        style={{
          position: 'absolute',
          width: 1460,
          height: 860,
          borderRadius: '50%',
          background: `radial-gradient(ellipse at center, rgba(37, 99, 235, 0.48) 0%, rgba(29, 78, 216, 0.24) 40%, rgba(15, 23, 82, 0.08) 64%, transparent 78%)`,
          filter: 'blur(48px)',
          opacity: auraPulse,
          transform: `scale(${cameraScale * 0.95}) translate(${cameraTx * 0.35}px, ${cameraTy * 0.35 + 40}px)`,
        }}
      />

      {/* Camera rig */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 32,
          width: 940,
          transform: `scale(${cameraScale * introScale}) translate(${cameraTx}px, ${cameraTy}px)`,
          transformOrigin: 'center center',
        }}
      >
        {/* Top Row: New Chat dropdown + Add button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            width: '100%',
          }}
        >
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
            <span
              style={{
                color: '#e2e8f0',
                fontSize: 32,
                fontWeight: 500,
                letterSpacing: '-0.015em',
              }}
            >
              {headerTitle}
            </span>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M6.5 9.5L12 15L17.5 9.5"
                stroke="#94a3b8"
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
              <path
                d="M12 5V19M5 12H19"
                stroke="#cbd5e1"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Main Glowing Neon Prompt Card */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: 392,
            borderRadius: 36,
          }}
        >
          {/* Layer 1: Wide diffused electric royal-blue bloom */}
          <div
            style={{
              position: 'absolute',
              inset: -16,
              borderRadius: 48,
              background: conicGradient,
              filter: 'blur(34px)',
              opacity: 0.92,
            }}
          />

          {/* Layer 2: Tighter hot specular electric-blue halo */}
          <div
            style={{
              position: 'absolute',
              inset: -3,
              borderRadius: 39,
              background: conicGradient,
              filter: 'blur(10px)',
              opacity: 0.96,
            }}
          />

          {/* Layer 3: Sharp 4px luminous border wrapper */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 36,
              padding: 4,
              background: conicGradient,
              boxShadow: `0 24px 90px rgba(0,0,0,0.85), 0 0 56px rgba(37, 99, 235, 0.55)`,
            }}
          >
            {/* Inner frosted glass card */}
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
              {/* Prompt text display */}
              <div
                style={{
                  fontSize: 38,
                  lineHeight: 1.36,
                  fontWeight: 450,
                  letterSpacing: '-0.015em',
                  color: showPlaceholder ? 'rgba(191, 219, 254, 0.34)' : '#f8fafc',
                  minHeight: 170,
                }}
              >
                {showPlaceholder ? (
                  <span>{placeholder}</span>
                ) : (
                  <>
                    <span>{visibleText}</span>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 3,
                        height: 44,
                        backgroundColor: '#f8fafc',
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

              {/* Card bottom controls */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 18,
                  borderTop: '1px solid rgba(148, 163, 184, 0.12)',
                }}
              >
                {/* Model selector */}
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

                {/* Action buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  {/* Glowing active send/magic icon */}
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 15,
                      background: `rgba(96, 165, 250, ${0.22 * sendGlow})`,
                      border: `1.5px solid rgba(191, 219, 254, ${0.55 * sendGlow})`,
                      boxShadow: `0 0 ${24 * sendGlow}px rgba(96, 165, 250, ${0.75 * sendGlow})`,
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

                  {/* Plus icon */}
                  <div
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
                      <path
                        d="M12 6V18M6 12H18"
                        stroke="#cbd5e1"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  {/* Arrow-up submit icon */}
                  <div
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
                      <path
                        d="M12 18V6M6.5 11.5L12 6L17.5 11.5"
                        stroke="#cbd5e1"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
