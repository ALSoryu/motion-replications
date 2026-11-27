import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { StageCanvas } from '../../core';
import type { TypewriterKeyboardProps } from './schema';

const ROW1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
const ROW2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
const ROW3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];

/** Reusable Skeuomorphic Mechanical Typewriter Key Actor */
const MechanicalKeyActor: React.FC<{
  label: string;
  pressed: boolean;
  width?: number;
  bg?: string;
  color?: string;
}> = ({ label, pressed, width = 38, bg = '#f8f8f6', color = '#18181b' }) => (
  <div
    style={{
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}
  >
    {/* Vintage steel lever stem behind key */}
    <div
      style={{
        position: 'absolute',
        top: -20,
        width: 4,
        height: 26,
        background: 'linear-gradient(90deg, #52525b, #d4d4d8, #3f3f46)',
        borderRadius: 2,
      }}
    />
    {/* Metallic rim + tactile keycap */}
    <div
      style={{
        width,
        height: 38,
        borderRadius: width > 44 ? 14 : '50%',
        background: bg,
        border: '2.5px solid #52525b',
        boxShadow: pressed
          ? '0 1px 2px rgba(0,0,0,0.45), inset 0 3px 6px rgba(0,0,0,0.28)'
          : '0 6px 10px rgba(0,0,0,0.34), inset 0 2px 3px rgba(255,255,255,0.9)',
        transform: pressed ? 'translateY(4px) scale(0.95)' : 'translateY(0px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: label.length > 1 ? 12 : 16,
        fontWeight: 700,
        color,
      }}
    >
      {label}
    </div>
  </div>
);

export const TypewriterKeyboard: React.FC<TypewriterKeyboardProps> = ({ content, theme }) => {
  const frame = useCurrentFrame();

  // Typing cadence across 300 frames (5.0s @ 60fps): ~1 char every 10 frames
  const text = content.typedText.toUpperCase();
  const stepFrames = 10;
  const charIdx = Math.min(text.length, Math.floor(Math.max(0, frame - 16) / stepFrames));
  const localInStep = (frame - 16) % stepFrames;
  const activeKey =
    frame >= 16 && charIdx < text.length && localInStep < 5 ? text[charIdx] : null;
  const visibleText = text.slice(0, charIdx + (localInStep >= 3 && charIdx < text.length ? 1 : 0));

  const caretOpacity = Math.floor(frame / 18) % 2 === 0 ? 1 : 0.15;
  const pressSpace = activeKey === ' ';

  return (
    <StageCanvas background={theme.background}>
      {/* Sleek iPhone Frame */}
      <div
        style={{
          position: 'relative',
          width: 470,
          height: 920,
          borderRadius: 64,
          backgroundColor: '#ffffff',
          border: '12px solid #18181b',
          boxShadow: '0 32px 80px rgba(0,0,0,0.16)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Notes Paper Canvas */}
        <div style={{ padding: '86px 34px 24px', flex: 1 }}>
          <div
            style={{
              fontFamily: '"Courier New", ui-monospace, Menlo, monospace',
              fontSize: 32,
              lineHeight: 1.45,
              fontWeight: 700,
              color: theme.ink,
              letterSpacing: '0.02em',
              wordBreak: 'break-word',
            }}
          >
            <span>{visibleText}</span>
            <span
              style={{
                display: 'inline-block',
                width: 3,
                height: 32,
                backgroundColor: content.deleteKeyColor,
                marginLeft: 3,
                verticalAlign: 'middle',
                opacity: caretOpacity,
              }}
            />
          </div>
        </div>

        {/* Notes Formatting Toolbar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            padding: '12px 18px',
            borderTop: '1px solid #e4e4e7',
            color: '#27272a',
            fontSize: 18,
            fontWeight: 600,
          }}
        >
          <span>Aa</span>
          <span>☰</span>
          <span>⊞</span>
          <span>📎</span>
          <span>✎</span>
        </div>

        {/* Mechanical Typewriter Keyboard Deck */}
        <div
          style={{
            background: 'linear-gradient(180deg, #dcdde0 0%, #cfd1d6 100%)',
            padding: '10px 10px 30px',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.75)',
          }}
        >
          {/* Predictive Suggestion Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              textAlign: 'center',
              fontSize: 14,
              fontWeight: 600,
              color: '#3f3f46',
              padding: '6px 8px 18px',
            }}
          >
            {content.suggestions.slice(0, 3).map((s, i) => (
              <span
                key={i}
                style={{
                  padding: '4px 8px',
                  borderRadius: 8,
                  backgroundColor: i === 1 && frame > 120 ? 'rgba(0,0,0,0.08)' : 'transparent',
                }}
              >
                {s}
              </span>
            ))}
          </div>

          {/* 3 Staggered Mechanical Key Rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 5 }}>
              {ROW1.map((k) => (
                <MechanicalKeyActor key={k} label={k} pressed={activeKey === k} />
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {ROW2.map((k) => (
                <MechanicalKeyActor key={k} label={k} pressed={activeKey === k} />
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <MechanicalKeyActor label="⇧" pressed={false} width={46} />
              {ROW3.map((k) => (
                <MechanicalKeyActor key={k} label={k} pressed={activeKey === k} />
              ))}
              <MechanicalKeyActor
                label="⌫"
                pressed={false}
                width={52}
                bg={`radial-gradient(circle at 35% 30%, #ef4444, ${content.deleteKeyColor})`}
                color="#ffffff"
              />
            </div>

            {/* Bottom Spacebar Row */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
              <MechanicalKeyActor label="123" pressed={false} width={54} />
              <MechanicalKeyActor label="☺" pressed={false} width={40} />
              <MechanicalKeyActor
                label=""
                pressed={pressSpace}
                width={200}
                bg="linear-gradient(180deg, #f4f4f2, #e4e4e0)"
              />
              <MechanicalKeyActor label="↵" pressed={activeKey === '!'} width={72} />
            </div>
          </div>

          {/* Bottom Home Indicator */}
          <div
            style={{
              margin: '24px auto 0',
              width: 140,
              height: 5,
              borderRadius: 99,
              backgroundColor: '#18181b',
              opacity: interpolate(frame, [0, 10], [0.6, 0.9], { extrapolateRight: 'clamp' }),
            }}
          />
        </div>
      </div>
    </StageCanvas>
  );
};
