'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Target } from 'lucide-react';
import { useSeasonalTheme } from '@/app/lib/useSeasonalTheme';

// ── Types ──────────────────────────────────────────
type GoalColor = 'violet-blue' | 'rose-orange' | 'teal-green';

interface Goal {
  id: string;
  title: string;
  startDate: string;   // ISO date string "YYYY-MM-DD"
  targetDate: string;   // ISO date string "YYYY-MM-DD"
  color: GoalColor;
}

type GoalState = 'active' | 'urgent' | 'completed' | 'overdue';

const MAX_GOALS = 3;

// ── Color presets ──────────────────────────────────
const COLOR_PRESETS: Record<GoalColor, {
  label: string;
  gradient: string;
  start: string;
  end: string;
  ring: string;
  tint: string;
}> = {
  'violet-blue': {
    label: 'Violet → Blue',
    gradient: 'linear-gradient(135deg, #8B5CF6, #3B82F6)',
    start: '#8B5CF6',
    end: '#3B82F6',
    ring: '#8B5CF6',
    tint: 'rgba(139, 92, 246, 0.08)',
  },
  'rose-orange': {
    label: 'Rose → Orange',
    gradient: 'linear-gradient(135deg, #F43F5E, #F97316)',
    start: '#F43F5E',
    end: '#F97316',
    ring: '#F43F5E',
    tint: 'rgba(244, 63, 94, 0.08)',
  },
  'teal-green': {
    label: 'Teal → Green',
    gradient: 'linear-gradient(135deg, #14B8A6, #22C55E)',
    start: '#14B8A6',
    end: '#22C55E',
    ring: '#14B8A6',
    tint: 'rgba(20, 184, 166, 0.08)',
  },
};

// ── Helpers ────────────────────────────────────────
const todayISO = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const daysBetween = (a: string, b: string): number => {
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
};

const formatShortDate = (iso: string): string => {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

function getGoalState(goal: Goal): GoalState {
  const today = todayISO();
  const daysLeft = daysBetween(today, goal.targetDate);
  if (daysLeft < 0) return 'overdue';
  if (daysLeft === 0) return 'completed';
  if (daysLeft <= 7) return 'urgent';
  return 'active';
}

function getProgress(goal: Goal): number {
  const total = daysBetween(goal.startDate, goal.targetDate);
  if (total <= 0) return 100;
  const elapsed = daysBetween(goal.startDate, todayISO());
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
}

// ── Progress Ring SVG ──────────────────────────────
const RING_R = 24;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_R;

function ProgressRing({
  progress,
  color,
  state,
}: {
  progress: number;
  color: string;
  state: GoalState;
}) {
  const offset = RING_CIRCUMFERENCE * (1 - progress / 100);
  const isGold = state === 'completed';
  const strokeColor = isGold ? '#F59E0B' : color;

  return (
    <svg width={60} height={60} viewBox="0 0 60 60" className="flex-shrink-0">
      {/* Background track */}
      <circle
        cx={30}
        cy={30}
        r={RING_R}
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={4}
      />
      {/* Foreground arc */}
      <motion.circle
        cx={30}
        cy={30}
        r={RING_R}
        fill="none"
        stroke={strokeColor}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 0.8, type: 'spring', stiffness: 60, damping: 15 }}
        style={{ transform: 'rotate(-90deg)', transformOrigin: '30px 30px' }}
      />
      {/* Percentage text */}
      <text
        x={30}
        y={30}
        textAnchor="middle"
        dominantBaseline="central"
        fill={strokeColor}
        fontSize={11}
        fontWeight={700}
        fontFamily="system-ui, sans-serif"
      >
        {progress}%
      </text>
    </svg>
  );
}

// ── Main Component ─────────────────────────────────
interface GoalCardsProps {
  isDarkMode: boolean;
}

export default function GoalCards({ isDarkMode }: GoalCardsProps) {
  const { config } = useSeasonalTheme();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [startDate, setStartDate] = useState(todayISO());
  const [color, setColor] = useState<GoalColor>('violet-blue');

  // ── Persistence ──
  useEffect(() => {
    try {
      const stored = localStorage.getItem('goals');
      if (stored) setGoals(JSON.parse(stored));
    } catch { /* ignore */ }
  }, []);

  const persist = (next: Goal[]) => {
    setGoals(next);
    localStorage.setItem('goals', JSON.stringify(next));
  };

  // ── Midnight refresh ──
  useEffect(() => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const msToMidnight = midnight.getTime() - now.getTime();
    const timer = setTimeout(() => {
      // Force a re-render at midnight
      setGoals((prev) => [...prev]);
    }, msToMidnight);
    return () => clearTimeout(timer);
  }, [goals]);

  // ── CRUD ──
  const addGoal = useCallback(() => {
    if (!title.trim() || !targetDate) return;
    const newGoal: Goal = {
      id: `g-${Date.now()}`,
      title: title.trim().slice(0, 30),
      startDate: startDate || todayISO(),
      targetDate,
      color,
    };
    persist([...goals, newGoal]);
    setTitle('');
    setTargetDate('');
    setStartDate(todayISO());
    setColor('violet-blue');
    setShowForm(false);
  }, [goals, title, targetDate, startDate, color]);

  const deleteGoal = useCallback(
    (id: string) => {
      persist(goals.filter((g) => g.id !== id));
    },
    [goals]
  );

  return (
    <div className="space-y-3">
      {/* ── Goal Cards ── */}
      <AnimatePresence mode="popLayout">
        {goals.map((goal) => {
          const state = getGoalState(goal);
          const progress = getProgress(goal);
          const daysLeft = daysBetween(todayISO(), goal.targetDate);
          const preset = COLOR_PRESETS[goal.color];
          const isHovered = hoveredId === goal.id;

          // Border style based on state
          let borderColor = preset.start;
          if (state === 'overdue') borderColor = '#EF4444';
          if (state === 'completed') borderColor = '#F59E0B';

          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, x: -40 }}
              layout
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              onMouseEnter={() => setHoveredId(goal.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`relative rounded-2xl p-4 transition-all duration-300 ${
                state === 'urgent' ? 'animate-pulse-glow' : ''
              }`}
              style={{
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                backgroundColor: isDarkMode
                  ? `rgba(15, 15, 30, 0.6)`
                  : `rgba(255, 255, 255, 0.55)`,
                backgroundImage: `linear-gradient(135deg, ${preset.tint}, transparent)`,
                border: `1px solid ${borderColor}40`,
                boxShadow: state === 'completed'
                  ? '0 0 20px rgba(245, 158, 11, 0.15)'
                  : state === 'urgent'
                  ? `0 0 16px ${preset.start}30`
                  : 'none',
              }}
            >
              {/* Delete button — appears on hover */}
              <AnimatePresence>
                {isHovered && (
                  <motion.button
                    initial={{ opacity: 0, rotate: 0 }}
                    animate={{ opacity: 1, rotate: 90 }}
                    exit={{ opacity: 0, rotate: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => deleteGoal(goal.id)}
                    className={`absolute top-2 right-2 p-1 rounded-lg z-10 ${
                      isDarkMode
                        ? 'hover:bg-red-500/20 text-red-400'
                        : 'hover:bg-red-100 text-red-500'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </motion.button>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-4">
                {/* Progress ring */}
                <ProgressRing progress={progress} color={preset.ring} state={state} />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-script font-medium truncate ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}
                    style={{
                      fontFamily: 'var(--font-script)',
                      fontStyle: 'italic',
                    }}
                  >
                    {goal.title}
                  </p>

                  {/* Status line */}
                  <p
                    className={`text-xs mt-0.5 font-sans font-normal ${
                      state === 'completed'
                        ? 'text-amber-400'
                        : state === 'overdue'
                        ? 'text-red-400'
                        : state === 'urgent'
                        ? 'text-orange-400'
                        : isDarkMode
                        ? 'text-gray-400'
                        : 'text-gray-500'
                    }`}
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {state === 'completed'
                      ? '✅ Goal Reached!'
                      : state === 'overdue'
                      ? `⚠️ ${Math.abs(daysLeft)} day${Math.abs(daysLeft) !== 1 ? 's' : ''} overdue`
                      : `⏳ ${daysLeft} day${daysLeft !== 1 ? 's' : ''} left`}
                  </p>

                  {/* Date range */}
                  <p
                    className={`text-[11px] mt-0.5 font-sans font-normal ${
                      isDarkMode ? 'text-gray-500' : 'text-gray-400'
                    }`}
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    Started {formatShortDate(goal.startDate)} · Due{' '}
                    {formatShortDate(goal.targetDate)}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* ── Add Goal Form ── */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div
              className={`rounded-2xl p-4 space-y-3 ${
                isDarkMode ? 'glass-card-dark' : 'glass-card'
              }`}
            >
              {/* Title */}
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, 30))}
                placeholder="Goal title (max 30 chars)"
                maxLength={30}
                autoFocus
                className={`w-full px-3 py-2 rounded-xl text-sm transition-all focus:outline-none focus:ring-2 ${
                  isDarkMode
                    ? 'bg-white/5 text-white placeholder-gray-500 focus:ring-purple-500 border border-white/10'
                    : 'bg-black/5 text-gray-900 placeholder-gray-400 focus:ring-purple-500 border border-black/10'
                }`}
              />

              {/* Dates */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    className={`text-[10px] font-semibold uppercase tracking-wider mb-1 block ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-500'
                    }`}
                  >
                    Start
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={`w-full px-2 py-1.5 rounded-lg text-xs transition-all focus:outline-none focus:ring-2 ${
                      isDarkMode
                        ? 'bg-white/5 text-white focus:ring-purple-500 border border-white/10 [color-scheme:dark]'
                        : 'bg-black/5 text-gray-900 focus:ring-purple-500 border border-black/10'
                    }`}
                  />
                </div>
                <div>
                  <label
                    className={`text-[10px] font-semibold uppercase tracking-wider mb-1 block ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-500'
                    }`}
                  >
                    Target
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className={`w-full px-2 py-1.5 rounded-lg text-xs transition-all focus:outline-none focus:ring-2 ${
                      isDarkMode
                        ? 'bg-white/5 text-white focus:ring-purple-500 border border-white/10 [color-scheme:dark]'
                        : 'bg-black/5 text-gray-900 focus:ring-purple-500 border border-black/10'
                    }`}
                  />
                </div>
              </div>

              {/* Color presets */}
              <div className="flex gap-2 items-center">
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wider ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  Color:
                </span>
                {(Object.keys(COLOR_PRESETS) as GoalColor[]).map((c) => (
                  <motion.button
                    key={c}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-full transition-all ${
                      color === c ? 'scale-110' : 'opacity-50 hover:opacity-80'
                    }`}
                    style={{
                      background: COLOR_PRESETS[c].gradient,
                      ...(color === c && {
                        outline: `2px solid ${COLOR_PRESETS[c].start}`,
                        outlineOffset: '2px',
                      }),
                    }}
                    title={COLOR_PRESETS[c].label}
                  />
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={addGoal}
                  disabled={!title.trim() || !targetDate}
                  className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${
                    title.trim() && targetDate
                      ? 'bg-gradient-to-r from-violet-500 to-blue-500 text-white hover:shadow-lg'
                      : isDarkMode
                      ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                      : 'bg-black/5 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Save Goal
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setShowForm(false);
                    setTitle('');
                    setTargetDate('');
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                    isDarkMode
                      ? 'bg-white/5 text-gray-400 hover:bg-white/10'
                      : 'bg-black/5 text-gray-600 hover:bg-black/10'
                  }`}
                >
                  Cancel
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Add Goal Button / Max Reached ── */}
      {goals.length < MAX_GOALS ? (
        !showForm && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowForm(true)}
            className="w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all"
            style={{
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
              border: `1px solid ${config.accentGlow}`,
            }}
          >
            <Target className="w-4 h-4" />
            Add Goal
          </motion.button>
        )
      ) : (
        <p
          className={`text-center text-xs py-2 ${
            isDarkMode ? 'text-gray-500' : 'text-gray-400'
          }`}
        >
          Maximum 3 goals · delete one to add more
        </p>
      )}
    </div>
  );
}
