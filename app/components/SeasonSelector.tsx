'use client';

import { motion } from 'framer-motion';
import { useSeasonalTheme, Season } from '@/app/lib/useSeasonalTheme';

export default function SeasonSelector({ isDarkMode }: { isDarkMode: boolean }) {
  const { activeSeason, realSeason, setActiveSeason, config } = useSeasonalTheme();

  const seasons: Array<{ id: Season; emoji: string; label: string }> = [
    { id: 'spring', emoji: '🌸', label: 'Spring' },
    { id: 'summer', emoji: '☀️', label: 'Summer' },
    { id: 'autumn', emoji: '🍂', label: 'Autumn' },
    { id: 'winter', emoji: '❄️', label: 'Winter' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="fixed top-20 right-6 z-30 flex flex-col items-end gap-2"
    >
      {/* Season selector pill */}
      <div
        className="flex gap-1 px-1 py-1 rounded-full backdrop-blur-[16px] border transition-all duration-1200"
        style={{
          backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
          borderColor: config.accentGlow.replace('0.5', '0.4').replace('0.55', '0.4'),
        }}
      >
        {seasons.map((season) => (
          <motion.button
            key={season.id}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveSeason(season.id)}
            className={`px-3 py-2 rounded-full text-sm font-semibold transition-all duration-500 ${
              activeSeason === season.id
                ? 'text-white shadow-lg'
                : isDarkMode
                  ? 'text-gray-400 opacity-50 hover:opacity-70'
                  : 'text-gray-600 opacity-50 hover:opacity-70'
            }`}
            style={{
              background:
                activeSeason === season.id
                  ? `linear-gradient(135deg, ${config.orbs[0].color}, ${config.orbs[1].color})`
                  : 'transparent',
              boxShadow:
                activeSeason === season.id ? `0 0 20px ${config.accentGlow.slice(0, -1)}0.6)` : 'none',
            }}
          >
            <span className="mr-1">{season.emoji}</span>
            {season.label}
          </motion.button>
        ))}
      </div>

      {/* Auto label */}
      <div
        className="text-xs font-semibold px-3 py-1 rounded-full"
        style={{
          color: isDarkMode ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
        }}
      >
        Auto ({seasons.find((s) => s.id === realSeason)?.label})
      </div>
    </motion.div>
  );
}
