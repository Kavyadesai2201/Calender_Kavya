'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { useSeasonalTheme, Season, seasonConfigs } from '@/app/lib/useSeasonalTheme';

interface NavBarProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  weatherData?: {
    temperature: number;
    description: string;
    icon: string;
  };
}

const seasons: Array<{ id: Season; emoji: string; label: string }> = [
  { id: 'spring', emoji: '🌸', label: 'Spring' },
  { id: 'summer', emoji: '☀️', label: 'Summer' },
  { id: 'autumn', emoji: '🍂', label: 'Autumn' },
  { id: 'winter', emoji: '❄️', label: 'Winter' },
];

export default function NavBar({ isDarkMode, toggleDarkMode, weatherData }: NavBarProps) {
  const { activeSeason, realSeason, setActiveSeason, isOverridden, config } = useSeasonalTheme();
  const [hoveredSeason, setHoveredSeason] = useState<string | null>(null);

  const realSeasonLabel = seasons.find((s) => s.id === realSeason)?.label ?? 'Spring';

  // Mobile: tap cycles through seasons
  const handleMobileCycle = () => {
    const currentIndex = seasons.findIndex((s) => s.id === activeSeason);
    const nextIndex = (currentIndex + 1) % seasons.length;
    setActiveSeason(seasons[nextIndex].id);
  };

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="sticky top-0 z-50 px-6 py-4"
    >
      <div className="max-w-screen-2xl mx-auto">
        <div className={`
          ${isDarkMode ? 'glass-card-dark' : 'glass-card'} 
          px-6 py-4 flex items-center justify-between
          glow-on-hover
        `}>
          {/* Logo and Title */}
          <div className="flex items-center gap-4">
            <motion.div
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.6 }}
            >
              <svg
                width="40"
                height="40"
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="drop-shadow-glow-purple"
              >
                <defs>
                  <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6C5CE7" />
                    <stop offset="50%" stopColor="#00B4DB" />
                    <stop offset="100%" stopColor="#4FACFE" />
                  </linearGradient>
                </defs>
                <rect x="8" y="6" width="24" height="28" rx="3" fill="url(#logoGradient)" opacity="0.8"/>
                <line x1="8" y1="12" x2="32" y2="12" stroke="white" strokeWidth="2"/>
                <circle cx="14" cy="18" r="1.5" fill="white"/>
                <circle cx="20" cy="18" r="1.5" fill="white"/>
                <circle cx="26" cy="18" r="1.5" fill="white"/>
                <circle cx="14" cy="24" r="1.5" fill="white"/>
                <circle cx="20" cy="24" r="1.5" fill="white"/>
                <circle cx="26" cy="24" r="1.5" fill="white"/>
                <circle cx="14" cy="30" r="1.5" fill="white"/>
                <circle cx="20" cy="30" r="1.5" fill="white"/>
              </svg>
            </motion.div>
            
            <div>
              <h1 className="text-sm font-sans font-semibold bg-gradient-to-r from-purple-400 via-blue-400 to-teal-400 bg-clip-text text-transparent label-uppercase"
                style={{
                  fontFamily: 'var(--font-sans)',
                  letterSpacing: '0.2em',
                }}>
                KAVYA'S CALENDAR
              </h1>
              <p className={`text-xs font-serif font-normal mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontStyle: 'italic',
                  letterSpacing: '-0.01em',
                  textShadow: isDarkMode ? '0 0 20px rgba(255,255,255,0.15)' : 'none',
                }}>
                {today}
              </p>
            </div>
          </div>

          {/* Weather & Controls */}
          <div className="flex items-center gap-4">
            {/* Weather Widget */}
            {weatherData && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`
                  px-4 py-2 rounded-xl
                  ${isDarkMode ? 'bg-white/5' : 'bg-black/5'}
                  border ${isDarkMode ? 'border-white/10' : 'border-black/10'}
                  flex items-center gap-3
                `}
              >
                <span className="text-2xl">{weatherData.icon}</span>
                <div>
                  <p className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {Math.round(weatherData.temperature)}°C
                  </p>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {weatherData.description}
                  </p>
                </div>
              </motion.div>
            )}

            {/* ──── Unified Season Selector ──── */}
            <div className="flex items-center gap-2">
              {/* Auto (Season) label — hidden on mobile, visible on sm+ */}
              <span
                className={`
                  hidden sm:inline-block text-xs font-sans font-normal whitespace-nowrap select-none
                  transition-opacity duration-300
                  ${isOverridden ? 'opacity-40' : 'opacity-70'}
                  ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}
                `}
                style={{
                  fontFamily: 'var(--font-sans)',
                  letterSpacing: '0.01em',
                }}
              >
                Auto ({realSeasonLabel})
              </span>

              {/* ── Desktop capsule (hidden on mobile) ── */}
              <div
                className="hidden sm:flex items-center gap-0.5 px-1.5 py-1 rounded-full transition-all duration-500"
                style={{
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                  border: `1px solid ${config.accentGlow}`,
                  borderRadius: '999px',
                }}
              >
                {seasons.map((s) => {
                  const isActive = activeSeason === s.id;
                  const sConfig = seasonConfigs[s.id];
                  return (
                    <motion.button
                      key={s.id}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setActiveSeason(s.id)}
                      onMouseEnter={() => setHoveredSeason(s.id)}
                      onMouseLeave={() => setHoveredSeason(null)}
                      className="relative flex items-center justify-center w-9 h-9 rounded-full transition-all duration-300"
                      style={{
                        background: isActive
                          ? `radial-gradient(circle, ${sConfig.accentGlow}, transparent 80%)`
                          : 'transparent',
                        boxShadow: isActive
                          ? `0 0 14px ${sConfig.accentGlow}, 0 0 28px ${sConfig.accentGlow.replace(/[\d.]+\)$/, '0.25)')}`
                          : 'none',
                        opacity: isActive ? 1 : 0.4,
                      }}
                      aria-label={`Set season to ${s.label}`}
                    >
                      <span className="text-lg leading-none select-none">{s.emoji}</span>

                      {/* Tooltip */}
                      <AnimatePresence>
                        {hoveredSeason === s.id && (
                          <motion.span
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 6 }}
                            transition={{ duration: 0.15 }}
                            className={`
                              absolute -bottom-8 left-1/2 -translate-x-1/2
                              px-2 py-0.5 rounded-md text-[10px] font-semibold whitespace-nowrap pointer-events-none z-50
                              ${isDarkMode ? 'bg-white/20 text-white' : 'bg-black/20 text-gray-900'}
                              backdrop-blur-xl
                            `}
                          >
                            {s.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  );
                })}
              </div>

              {/* ── Mobile single-emoji button (visible on mobile only) ── */}
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={handleMobileCycle}
                className="sm:hidden flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300"
                style={{
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
                  border: `1px solid ${config.accentGlow}`,
                  borderRadius: '999px',
                  boxShadow: `0 0 12px ${config.accentGlow}`,
                }}
                aria-label="Cycle season"
              >
                <span className="text-lg leading-none select-none">
                  {seasons.find((s) => s.id === activeSeason)?.emoji}
                </span>
              </motion.button>
            </div>

            {/* Dark Mode Toggle */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleDarkMode}
              className={`
                p-3 rounded-xl
                ${isDarkMode ? 'bg-white/10 hover:bg-white/20' : 'bg-black/10 hover:bg-black/20'}
                border ${isDarkMode ? 'border-white/20' : 'border-black/20'}
                transition-all duration-300
                glow-on-hover
              `}
              aria-label="Toggle dark mode"
            >
              <motion.div
                initial={false}
                animate={{ rotate: isDarkMode ? 180 : 0 }}
                transition={{ duration: 0.5 }}
              >
                {isDarkMode ? (
                  <Moon className="w-5 h-5 text-blue-300" />
                ) : (
                  <Sun className="w-5 h-5 text-yellow-500" />
                )}
              </motion.div>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
