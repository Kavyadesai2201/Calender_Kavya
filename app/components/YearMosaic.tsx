'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';

type ColorLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

interface ColorJournalData {
  [dateStr: string]: ColorLevel;
}

const colorScale = {
  0: 'rgba(255,255,255,0.05)',
  1: '#4A5568',
  2: '#667EEA',
  3: '#48BB78',
  4: '#ECC94B',
  5: '#ED8936',
  6: '#F56565',
  7: '#9F7AEA',
};

const colorNames = ['Empty', 'Terrible', 'Bad', 'Okay', 'Good', 'Great', 'Amazing', 'Perfect'];

// Read from localStorage once, outside the component, so initial state is correct
function loadColorJournal(): ColorJournalData {
  if (typeof window === 'undefined') return {};
  try {
    const saved = localStorage.getItem('colorJournal');
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

export default function YearMosaic({ isDarkMode }: { isDarkMode: boolean }) {
  // Initialize directly from localStorage — no empty-then-load cycle
  const [colorJournal, setColorJournal] = useState<ColorJournalData>(loadColorJournal);
  const [selectedTile, setSelectedTile] = useState<string | null>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const mosaicRef = useRef<HTMLDivElement>(null);

  // Persist every time colorJournal changes
  useEffect(() => {
    try {
      localStorage.setItem('colorJournal', JSON.stringify(colorJournal));
    } catch {
      console.warn('Could not save color journal to localStorage');
    }
  }, [colorJournal]);

  const handleTileClick = (dateStr: string) => {
    setSelectedTile(selectedTile === dateStr ? null : dateStr);
  };

  const setColorLevel = (dateStr: string, level: ColorLevel) => {
    setColorJournal((prev) => ({
      ...prev,
      [dateStr]: level,
    }));
    setSelectedTile(null);
  };

  const exportAsImage = async () => {
    if (!mosaicRef.current) return;
    try {
      const canvas = await html2canvas(mosaicRef.current, {
        backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
        scale: 2,
      });
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = 'my-year-2026.png';
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const tiles: Array<{ dateStr: string; day: number; month: number; level: ColorLevel }> = [];
  const year = 2026;

  for (let month = 0; month < 12; month++) {
    const lastDay = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= lastDay; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      tiles.push({ dateStr, day, month, level: colorJournal[dateStr] ?? 0 });
    }
  }

  const monthLabels = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        rounded-2xl p-6 space-y-4
        ${isDarkMode ? 'bg-white/5 border border-white/10' : 'bg-black/5 border border-black/10'}
        backdrop-blur-xl
      `}
    >
      <div className="flex items-center justify-between">
        <h3 className={`text-xl font-bold tracking-wide ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          📊 MY YEAR IN COLOR · 2026
        </h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={exportAsImage}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-blue-500 text-white text-sm font-semibold transition-all"
        >
          📥 Export
        </motion.button>
      </div>

      <div
        className="overflow-x-auto"
        onMouseEnter={() => setIsScrolling(true)}
        onMouseLeave={() => setIsScrolling(false)}
      >
        <div
          ref={mosaicRef}
          className={`inline-flex gap-6 min-w-max p-4 rounded-xl ${isDarkMode ? 'bg-slate-900/30' : 'bg-white/50'}`}
        >
          {monthLabels.map((monthLabel, monthIdx) => (
            <div key={monthLabel} className="flex flex-col gap-2 items-center">
              <div className={`text-xs font-bold tracking-widest ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {monthLabel}
              </div>
              <div className="grid gap-0.5" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(20px, 1fr))' }}>
                {tiles
                  .filter((t) => t.month === monthIdx)
                  .map((tile) => {
                    const isSelected = selectedTile === tile.dateStr;
                    const color = colorScale[tile.level];
                    return (
                      <motion.button
                        key={tile.dateStr}
                        whileHover={{ scale: 1.4 }}
                        whileTap={{ scale: 1.2 }}
                        onClick={() => handleTileClick(tile.dateStr)}
                        className="w-5 h-5 rounded-sm transition-all focus:outline-none focus:ring-2 focus:ring-purple-500"
                        style={{
                          backgroundColor: color,
                          boxShadow: isSelected
                            ? `0 0 12px ${tile.level > 0 ? color : 'rgba(168, 85, 247, 0.5)'}`
                            : tile.level > 0
                              ? `0 0 8px ${color}40`
                              : 'none',
                          zIndex: isSelected ? 20 : 'auto',
                        }}
                        title={`${tile.dateStr}: ${colorNames[tile.level]}`}
                      />
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Color picker popover */}
      <AnimatePresence>
        {selectedTile && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`
              p-4 rounded-xl space-y-3
              ${isDarkMode ? 'bg-white/10 border border-white/20' : 'bg-black/5 border border-black/10'}
            `}
          >
            <p className={`text-sm font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
              {selectedTile} · Today's Vibe
            </p>
            <div className="flex gap-2 flex-wrap">
              {([0, 1, 2, 3, 4, 5, 6, 7] as ColorLevel[]).map((level) => (
                <motion.button
                  key={level}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setColorLevel(selectedTile, level)}
                  className="relative h-8 w-8 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-offset-2"
                  style={{ backgroundColor: colorScale[level] }}
                  title={colorNames[level]}
                >
                  {colorJournal[selectedTile] === level && (
                    <motion.div
                      layoutId="colorSelector"
                      className="absolute inset-0 rounded-full ring-2 ring-white"
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Color legend */}
      <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
        <p className="font-semibold mb-2">Color Scale</p>
        <div className="grid grid-cols-4 gap-2">
          {colorNames.map((name, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: colorScale[idx as ColorLevel] }} />
              <span className="text-xs">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
