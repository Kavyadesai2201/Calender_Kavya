'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getCurrentSeason } from '@/app/lib/date-utils';

interface SeasonPreviewProps {
  onSeasonChange: (season: string | null) => void;
  isDarkMode: boolean;
}

const seasons = [
  { id: 'winter', emoji: '❄️', label: 'Winter' },
  { id: 'spring', emoji: '🌸', label: 'Spring' },
  { id: 'summer', emoji: '☀️', label: 'Summer' },
  { id: 'autumn', emoji: '🍂', label: 'Autumn' },
];

export default function SeasonPreview({ onSeasonChange, isDarkMode }: SeasonPreviewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState<string | null>(null);
  const currentSeason = getCurrentSeason(new Date());
  const displaySeason = selectedSeason || currentSeason;

  const handleSeasonSelect = (seasonId: string) => {
    if (selectedSeason === seasonId) {
      setSelectedSeason(null);
      onSeasonChange(null);
    } else {
      setSelectedSeason(seasonId);
      onSeasonChange(seasonId);
    }
  };

  const handleReset = () => {
    setSelectedSeason(null);
    onSeasonChange(null);
  };

  return (
    <motion.div
      className={`
        fixed bottom-6 right-6 z-30
        p-4 rounded-2xl backdrop-blur-xl
        ${isDarkMode ? 'bg-white/10 border border-white/20' : 'bg-black/10 border border-black/20'}
      `}
    >
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`
          p-3 rounded-xl font-semibold text-sm
          ${isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-black/5 hover:bg-black/10'}
          transition-all
        `}
      >
        {seasons.find((s) => s.id === displaySeason)?.emoji} Season Preview
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-16 right-0 space-y-2 w-48"
          >
            <div className={`p-3 rounded-xl backdrop-blur-xl ${isDarkMode ? 'bg-white/10 border border-white/20' : 'bg-black/10 border border-black/20'}`}>
              <p className={`text-xs font-semibold mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Auto: {seasons.find((s) => s.id === currentSeason)?.label}
              </p>

              <div className="space-y-2">
                {seasons.map((season) => (
                  <motion.button
                    key={season.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSeasonSelect(season.id)}
                    className={`
                      w-full px-3 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all
                      ${
                        selectedSeason === season.id
                          ? isDarkMode
                            ? 'bg-purple-500 text-white'
                            : 'bg-purple-400 text-white'
                          : isDarkMode
                            ? 'bg-white/5 hover:bg-white/10 text-gray-200'
                            : 'bg-black/5 hover:bg-black/10 text-gray-900'
                      }
                    `}
                  >
                    <span>{season.emoji}</span>
                    <span>{season.label}</span>
                  </motion.button>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleReset}
                className={`
                  w-full mt-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all
                  ${
                    isDarkMode
                      ? 'bg-gray-700 hover:bg-gray-600 text-white'
                      : 'bg-gray-300 hover:bg-gray-200 text-gray-900'
                  }
                `}
              >
                Reset to Auto
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
