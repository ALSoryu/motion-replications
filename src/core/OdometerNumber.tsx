import React from 'react';

export interface OdometerNumberProps {
  value: number;
  color: string;
  fontSize?: number;
  suffix?: string;
  showSign?: boolean;
}

const DigitReel: React.FC<{ digit: number; color: string; fontSize: number }> = ({
  digit,
  color,
  fontSize,
}) => {
  const clamped = ((digit % 10) + 10) % 10;
  const h = Math.round(fontSize * 1.33);
  const w = fontSize * 0.64;

  return (
    <span
      style={{
        display: 'inline-block',
        height: h,
        width: w,
        overflow: 'hidden',
        position: 'relative',
        verticalAlign: 'middle',
      }}
    >
      <span
        style={{
          display: 'flex',
          flexDirection: 'column',
          transform: `translateY(${-clamped * h}px)`,
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <span
            key={d}
            style={{
              height: h,
              lineHeight: `${h}px`,
              textAlign: 'center',
              color,
              fontWeight: 600,
              fontSize,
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

export const OdometerNumber: React.FC<OdometerNumberProps> = ({
  value,
  color,
  fontSize = 18,
  suffix = '',
  showSign = true,
}) => {
  const isNeg = value < 0;
  const absVal = Math.abs(value);
  const hundreds = Math.floor(absVal / 100) % 10;
  const tens = Math.floor(absVal / 10) % 10;
  const ones = absVal % 10;
  const lineHeight = `${Math.round(fontSize * 1.33)}px`;

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
      {showSign && (
        <span
          style={{
            display: 'inline-block',
            width: isNeg ? fontSize * 0.5 : 0,
            overflow: 'hidden',
            color,
            fontWeight: 600,
            fontSize,
            lineHeight,
            opacity: isNeg ? 1 : 0,
          }}
        >
          -
        </span>
      )}
      {absVal >= 100 && <DigitReel digit={hundreds} color={color} fontSize={fontSize} />}
      {absVal >= 10 && <DigitReel digit={tens} color={color} fontSize={fontSize} />}
      <DigitReel digit={ones} color={color} fontSize={fontSize} />
      {suffix && (
        <span
          style={{
            color,
            fontWeight: 600,
            fontSize: fontSize * 0.94,
            lineHeight,
            marginLeft: 1,
          }}
        >
          {suffix}
        </span>
      )}
    </span>
  );
};
