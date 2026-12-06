import React, { useEffect, useState } from 'react';

interface TheatreCurtainsProps {
  onRevealed?: () => void;
}

const SPARKLE_MOTES = [
  { left: '42%', top: '58%', delay: '0ms', size: 'w-1.5 h-1.5' },
  { left: '56%', top: '62%', delay: '220ms', size: 'w-1 h-1' },
  { left: '48%', top: '44%', delay: '120ms', size: 'w-2 h-2' },
  { left: '53%', top: '50%', delay: '340ms', size: 'w-1.5 h-1.5' },
  { left: '45%', top: '66%', delay: '400ms', size: 'w-1 h-1' },
  { left: '59%', top: '46%', delay: '180ms', size: 'w-1.5 h-1.5' },
];

export const TheatreCurtains: React.FC<TheatreCurtainsProps> = ({ onRevealed }) => {
  const [phase, setPhase] = useState<'closed' | 'opening' | 'fading' | 'done'>('closed');

  useEffect(() => {
    const openTimer = setTimeout(() => {
      setPhase('opening');
    }, 150);

    const fadeTimer = setTimeout(() => {
      setPhase('fading');
    }, 1350);

    const doneTimer = setTimeout(() => {
      setPhase('done');
      onRevealed?.();
    }, 1850);

    return () => {
      clearTimeout(openTimer);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onRevealed]);

  if (phase === 'done') return null;

  const isOpening = phase === 'opening' || phase === 'fading';
  const isFading = phase === 'fading';

  const leftVelvetStyle: React.CSSProperties = {
    backgroundImage: `
      linear-gradient(180deg, rgba(18, 2, 5, 0.55) 0%, rgba(0, 0, 0, 0) 28%, rgba(12, 1, 3, 0.65) 100%),
      repeating-linear-gradient(
        90deg,
        #4a040e 0px,
        #8a1122 22px,
        #ba1e35 42px,
        #730a18 66px,
        #3a030a 88px
      )
    `,
    boxShadow: 'inset -24px 0 60px rgba(0, 0, 0, 0.55), 12px 0 40px rgba(0, 0, 0, 0.45)',
  };

  const rightVelvetStyle: React.CSSProperties = {
    backgroundImage: `
      linear-gradient(180deg, rgba(18, 2, 5, 0.55) 0%, rgba(0, 0, 0, 0) 28%, rgba(12, 1, 3, 0.65) 100%),
      repeating-linear-gradient(
        90deg,
        #3a030a 0px,
        #730a18 22px,
        #ba1e35 46px,
        #8a1122 66px,
        #4a040e 88px
      )
    `,
    boxShadow: 'inset 24px 0 60px rgba(0, 0, 0, 0.55), -12px 0 40px rgba(0, 0, 0, 0.45)',
  };

  return (
    <div
      className={`fixed inset-0 z-50 pointer-events-none overflow-hidden transition-opacity duration-500 ease-out ${
        isFading ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      {/* Warm Cinema Backlight Glow Revealed as Curtains Part */}
      <div
        className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${
          isOpening ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(254, 182, 60, 0.22) 0%, rgba(21, 128, 61, 0.08) 38%, rgba(12, 5, 6, 0.45) 75%)',
        }}
      />

      {/* Top Theatre Valance / Pelmet with Scalloped Gold Trim */}
      <div
        className={`absolute top-0 left-0 right-0 h-16 z-30 transition-all duration-[1250ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
        }`}
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, #3b040c 0px, #7e0f1f 36px, #4b050f 72px)',
          borderBottom: '3px solid #FEB63C',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55)',
        }}
      >
        <div
          className="absolute inset-x-0 bottom-0 h-1 opacity-70"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, #FFE08A 50%, transparent 100%)',
          }}
        />
      </div>

      {/* Left Red Velvet Curtain */}
      <div
        className={`absolute top-0 bottom-0 left-0 w-[51%] z-20 origin-left transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening
            ? '-translate-x-full scale-x-[0.82]'
            : 'translate-x-0 scale-x-100'
        }`}
        style={{
          ...leftVelvetStyle,
          borderRight: '3px solid rgba(254, 182, 60, 0.65)',
        }}
      />

      {/* Right Red Velvet Curtain */}
      <div
        className={`absolute top-0 bottom-0 right-0 w-[51%] z-20 origin-right transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening
            ? 'translate-x-full scale-x-[0.82]'
            : 'translate-x-0 scale-x-100'
        }`}
        style={{
          ...rightVelvetStyle,
          borderLeft: '3px solid rgba(254, 182, 60, 0.65)',
        }}
      />

      {/* Floating Golden Bokeh Motes */}
      <div
        className={`absolute inset-0 z-30 transition-opacity duration-500 ${
          isOpening ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {SPARKLE_MOTES.map((mote, i) => (
          <span
            key={i}
            className={`absolute rounded-full bg-[#FFE08A] blur-[0.5px] animate-mote-rise ${mote.size}`}
            style={{
              left: mote.left,
              top: mote.top,
              animationDelay: mote.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
};
