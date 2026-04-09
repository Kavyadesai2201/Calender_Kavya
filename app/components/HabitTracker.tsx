'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ChevronDown, Trophy, Flame } from 'lucide-react';
import {
  useHabits,
  Habit,
  HabitColor,
  HABIT_COLORS,
  HABIT_COLOR_MAP,
  MAX_HABITS,
} from '@/app/lib/useHabits';

interface HabitTrackerProps {
  isDarkMode: boolean;
  year: number;
  month: number;
}

const COLOR_LABELS: Record<HabitColor, string> = {
  violet: 'Violet',
  teal: 'Teal',
  rose: 'Rose',
  amber: 'Amber',
  sky: 'Sky',
};

export default function HabitTracker({ isDarkMode, year, month }: HabitTrackerProps) {
  const {
    habits,
    addHabit,
    deleteHabit,
    getStreak,
    getMonthSummary,
  } = useHabits();

  const [isOpen, setIsOpen] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState<HabitColor>('violet');

  const summary = getMonthSummary(year, month);

  const handleAdd = () => {
    if (!newName.trim()) return;
    addHabit(newName.trim(), newColor);
    setNewName('');
    setNewColor('violet');
    setShowAddForm(false);
  };

  return (
    <div className={`${isDarkMode ? 'glass-card-dark' : 'glass-card'} p-6 glow-on-hover`}>
      {/* Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between mb-2"
      >
        <h2
          className={`text-lg font-sans font-medium tracking-normal flex items-center gap-2 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          <Flame className="w-5 h-5 text-orange-400" />
          Habit Streaks
        </h2>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <ChevronDown className={`w-5 h-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            {/* ── Summary Card ── */}
            {habits.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mb-4 p-3 rounded-xl text-sm space-y-1 ${
                  isDarkMode ? 'bg-white/5 border border-white/10' : 'bg-black/5 border border-black/10'
                }`}
              >
                {summary.bestStreak && (
                  <div className={`flex items-center gap-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span className="font-medium">Best this month:</span>
                    <span
                      className="font-bold"
                      style={{ color: HABIT_COLOR_MAP[summary.bestStreak.habit.color].fill }}
                    >
                      {summary.bestStreak.habit.name}
                    </span>
                    <span className="text-orange-400 font-bold">🔥 {summary.bestStreak.days}</span>
                    <span className="text-xs opacity-60">days</span>
                  </div>
                )}
                <div className={`flex items-center gap-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  <span className="text-amber-400">✦</span>
                  <span className="font-medium">Perfect days this month:</span>
                  <span className="font-bold">{summary.perfectDays}</span>
                </div>
              </motion.div>
            )}

            {/* ── Habit List ── */}
            <div className="space-y-2 mb-3">
              <AnimatePresence mode="popLayout">
                {habits.map((habit) => {
                  const streak = getStreak(habit.id);
                  const isAtBest = streak.current > 0 && streak.current === streak.best;
                  return (
                    <motion.div
                      key={habit.id}
                      initial={{ opacity: 0, x: -20, scale: 0.95 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 40, scale: 0.9 }}
                      layout
                      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                        isDarkMode ? 'bg-white/5' : 'bg-black/5'
                      }`}
                      style={{
                        ...(isAtBest && streak.current >= 2 && {
                          boxShadow: `0 0 12px ${HABIT_COLOR_MAP[habit.color].rgba} 0.35), inset 0 0 0 1px ${HABIT_COLOR_MAP[habit.color].rgba} 0.5)`,
                          animation: 'pulse-glow-habit 2s ease-in-out infinite',
                        }),
                      }}
                    >
                      {/* Color dot */}
                      <span
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: HABIT_COLOR_MAP[habit.color].fill }}
                      />
                      {/* Name */}
                      <span
                        className={`flex-1 text-sm font-medium truncate ${
                          isDarkMode ? 'text-gray-200' : 'text-gray-800'
                        }`}
                      >
                        {habit.name}
                      </span>
                      {/* Streak */}
                      {streak.current >= 2 && (
                        <span className="text-sm font-bold text-orange-400 flex items-center gap-0.5">
                          🔥 {streak.current}
                        </span>
                      )}
                      {streak.best >= 2 && (
                        <span
                          className={`text-[11px] whitespace-nowrap ${
                            isDarkMode ? 'text-gray-500' : 'text-gray-400'
                          }`}
                        >
                          Best: {streak.best}
                        </span>
                      )}
                      {/* Delete */}
                      <motion.button
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => deleteHabit(habit.id)}
                        className={`p-1 rounded-lg transition-colors ${
                          isDarkMode ? 'hover:bg-red-500/20 text-red-400' : 'hover:bg-red-100 text-red-500'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </motion.button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* ── Empty state ── */}
            {habits.length === 0 && !showAddForm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                className={`text-center py-6 text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}
              >
                Track up to 5 daily habits
              </motion.div>
            )}

            {/* ── Add habit form ── */}
            <AnimatePresence>
              {showAddForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3 mb-3 overflow-hidden"
                >
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value.slice(0, 20))}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                    placeholder="Habit name (max 20 chars)"
                    maxLength={20}
                    autoFocus
                    className={`w-full px-3 py-2 rounded-xl text-sm transition-all focus:outline-none focus:ring-2 ${
                      isDarkMode
                        ? 'bg-white/5 text-white placeholder-gray-500 focus:ring-purple-500 border border-white/10'
                        : 'bg-black/5 text-gray-900 placeholder-gray-400 focus:ring-purple-500 border border-black/10'
                    }`}
                  />
                  {/* Color picker */}
                  <div className="flex gap-2 items-center">
                    <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Color:</span>
                    {HABIT_COLORS.map((c) => (
                      <motion.button
                        key={c}
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setNewColor(c)}
                        className={`w-6 h-6 rounded-full transition-all ${
                          newColor === c ? 'scale-110' : 'opacity-50 hover:opacity-80'
                        }`}
                        style={{
                          backgroundColor: HABIT_COLOR_MAP[c].fill,
                          ...(newColor === c && { outline: `2px solid ${HABIT_COLOR_MAP[c].fill}`, outlineOffset: '2px' }),
                        }}
                        title={COLOR_LABELS[c]}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleAdd}
                      disabled={!newName.trim()}
                      className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${
                        newName.trim()
                          ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:shadow-lg'
                          : isDarkMode
                          ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                          : 'bg-black/5 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      Save
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => { setShowAddForm(false); setNewName(''); }}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                        isDarkMode ? 'bg-white/5 text-gray-400 hover:bg-white/10' : 'bg-black/5 text-gray-600 hover:bg-black/10'
                      }`}
                    >
                      Cancel
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Add / Max reached ── */}
            {habits.length < MAX_HABITS ? (
              !showAddForm && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowAddForm(true)}
                  className={`w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                    isDarkMode
                      ? 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10'
                      : 'bg-black/5 text-gray-700 hover:bg-black/10 border border-black/10'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  Add Habit
                </motion.button>
              )
            ) : (
              <p className={`text-center text-xs py-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                Maximum 5 habits reached
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inline keyframe for gold glow on best-streak rows */}
      <style jsx global>{`
        @keyframes pulse-glow-habit {
          0%, 100% { box-shadow: 0 0 8px rgba(245, 158, 11, 0.2); }
          50% { box-shadow: 0 0 18px rgba(245, 158, 11, 0.45), inset 0 0 0 1px rgba(245, 158, 11, 0.3); }
        }
      `}</style>
    </div>
  );
}
