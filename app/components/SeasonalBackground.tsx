'use client';

import { useSeasonalTheme } from '@/app/lib/useSeasonalTheme';

export default function SeasonalBackground({ isDarkMode = true }: { isDarkMode?: boolean }) {
  const { config, isClient } = useSeasonalTheme();

  if (!isClient) return null;

  const bgGradient = isDarkMode ? config.bgGradientDark : config.bgGradientLight;
  const glassConfig = isDarkMode ? config.glassDark : config.glassLight;

  // Position mapping
  const positionMap: Record<string, { x: string; y: string }> = {
    'top-left': { x: '-50px', y: '-50px' },
    'top-center': { x: '50%', y: '-100px' },
    'top-right': { x: 'calc(100% - 150px)', y: '-50px' },
    'center': { x: '50%', y: '50%' },
    'center-right': { x: 'calc(100% - 100px)', y: '30%' },
    'bottom-left': { x: '-100px', y: 'calc(100% - 150px)' },
    'bottom-center': { x: '50%', y: 'calc(100% - 100px)' },
    'bottom-right': { x: 'calc(100% - 100px)', y: 'calc(100% - 100px)' },
  };

  return (
    <>
      {/* Global styles for animations */}
      <style>{`
        @keyframes orbit-1 {
          0% { transform: translate(0, 0); }
          25% { transform: translate(80px, -60px); }
          50% { transform: translate(40px, 80px); }
          75% { transform: translate(-60px, 40px); }
          100% { transform: translate(0, 0); }
        }

        @keyframes orbit-2 {
          0% { transform: translate(0, 0); }
          25% { transform: translate(-70px, 100px); }
          50% { transform: translate(90px, -40px); }
          75% { transform: translate(-50px, -80px); }
          100% { transform: translate(0, 0); }
        }

        @keyframes orbit-3 {
          0% { transform: translate(0, 0); }
          25% { transform: translate(100px, 50px); }
          50% { transform: translate(-60px, -90px); }
          75% { transform: translate(70px, 70px); }
          100% { transform: translate(0, 0); }
        }

        @keyframes celebration-pulse {
          0% { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7); }
          50% { box-shadow: 0 0 0 20px rgba(255, 255, 255, 0); }
          100% { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0); }
        }

        .seasonal-bg {
          transition: background 1200ms ease-in-out;
        }

        .seasonal-orb {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(80px);
        }

        .seasonal-orb-1 {
          animation: orbit-1 ${config.orbs[0].duration} infinite ease-in-out;
        }

        .seasonal-orb-2 {
          animation: orbit-2 ${config.orbs[1].duration} infinite ease-in-out;
        }

        .seasonal-orb-3 {
          animation: orbit-3 ${config.orbs[2].duration} infinite ease-in-out;
        }

        .celebration-pulse {
          animation: celebration-pulse 1200ms ease-out;
        }
      `}</style>

      {/* Background container */}
      <div
        className="seasonal-bg fixed inset-0 overflow-hidden -z-10"
        style={{
          background: bgGradient,
        }}
      >
        {/* Texture overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-100"
          style={{
            backgroundImage: config.texturePattern,
            backgroundSize: config.id === 'summer' ? 'auto 20px' : config.id === 'autumn' ? 'auto auto' : '20px 20px',
          }}
        />

        {/* Orbs */}
        {config.orbs.map((orb, idx) => {
          const pos = positionMap[orb.position] || { x: '0', y: '0' };
          return (
            <div
              key={`orb-${idx}`}
              className={`seasonal-orb seasonal-orb-${idx + 1}`}
              style={{
                width: orb.size,
                height: orb.size,
                backgroundColor: orb.color,
                left: pos.x,
                top: pos.y,
                opacity: isDarkMode ? 0.3 : 0.18,
                transform: 'translate(-50%, -50%)',
              }}
            />
          );
        })}

        {/* Gradient depth overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isDarkMode
              ? 'radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.3) 100%)'
              : 'radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.1) 100%)',
          }}
        />
      </div>

      {/* Store glass config in dataset for use by other components */}
      <div
        className="hidden"
        data-season-glass={JSON.stringify(glassConfig)}
        data-season-accent={config.accentGlow}
      />
    </>
  );
}
