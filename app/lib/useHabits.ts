'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';

// ── Types ──────────────────────────────────────────────
export type HabitColor = 'violet' | 'teal' | 'rose' | 'amber' | 'sky';

export interface Habit {
  id: string;
  name: string;
  color: HabitColor;
}

/** Map of "YYYY-MM-DD" → array of completed habit IDs */
export type HabitLogs = Record<string, string[]>;

export interface HabitStreak {
  current: number;
  best: number;
}

export interface MonthSummary {
  bestStreak: { habit: Habit; days: number } | null;
  perfectDays: number;
}

// ── Color palette ──────────────────────────────────────
export const HABIT_COLOR_MAP: Record<HabitColor, { fill: string; ring: string; rgba: string }> = {
  violet: { fill: '#8B5CF6', ring: 'ring-violet-400', rgba: 'rgba(139, 92, 246,' },
  teal:   { fill: '#14B8A6', ring: 'ring-teal-400',   rgba: 'rgba(20, 184, 166,' },
  rose:   { fill: '#F43F5E', ring: 'ring-rose-400',   rgba: 'rgba(244, 63, 94,'  },
  amber:  { fill: '#F59E0B', ring: 'ring-amber-400',  rgba: 'rgba(245, 158, 11,' },
  sky:    { fill: '#0EA5E9', ring: 'ring-sky-400',     rgba: 'rgba(14, 165, 233,' },
};

export const HABIT_COLORS: HabitColor[] = ['violet', 'teal', 'rose', 'amber', 'sky'];
export const MAX_HABITS = 5;

// ── Helpers ────────────────────────────────────────────
const toKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const dayKey = (year: number, month: number, day: number): string =>
  `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

// ── Hook ───────────────────────────────────────────────
export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLogs>({});

  // ── Persistence ──
  useEffect(() => {
    try {
      const h = localStorage.getItem('habits');
      if (h) setHabits(JSON.parse(h));
      const l = localStorage.getItem('habitLogs');
      if (l) setLogs(JSON.parse(l));
    } catch { /* ignore corrupt data */ }
  }, []);

  const persistHabits = (next: Habit[]) => {
    setHabits(next);
    localStorage.setItem('habits', JSON.stringify(next));
  };
  const persistLogs = (next: HabitLogs) => {
    setLogs(next);
    localStorage.setItem('habitLogs', JSON.stringify(next));
  };

  // ── CRUD ──
  const addHabit = useCallback((name: string, color: HabitColor) => {
    if (habits.length >= MAX_HABITS) return;
    const newHabit: Habit = { id: `h-${Date.now()}`, name: name.slice(0, 20), color };
    persistHabits([...habits, newHabit]);
  }, [habits]);

  const deleteHabit = useCallback((id: string) => {
    persistHabits(habits.filter((h) => h.id !== id));
    // Also clean logs
    const next = { ...logs };
    for (const key of Object.keys(next)) {
      next[key] = next[key].filter((hid) => hid !== id);
      if (next[key].length === 0) delete next[key];
    }
    persistLogs(next);
  }, [habits, logs]);

  // ── Toggle a habit for a specific date ──
  const toggleHabit = useCallback((dateKey: string, habitId: string) => {
    const next = { ...logs };
    const arr = next[dateKey] ? [...next[dateKey]] : [];
    const idx = arr.indexOf(habitId);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(habitId);
    if (arr.length === 0) delete next[dateKey];
    else next[dateKey] = arr;
    persistLogs(next);
  }, [logs]);

  // ── Is a habit completed on a date? ──
  const isCompleted = useCallback((dateKey: string, habitId: string): boolean => {
    return logs[dateKey]?.includes(habitId) ?? false;
  }, [logs]);

  // ── Streak calculation (backwards from today) ──
  const getStreak = useCallback((habitId: string): HabitStreak => {
    const today = new Date();
    // Current streak
    let current = 0;
    const d = new Date(today);
    while (true) {
      const key = toKey(d);
      if (logs[key]?.includes(habitId)) {
        current++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    // Best streak (scan all logged dates, sorted)
    const sortedKeys = Object.keys(logs).sort();
    let best = 0;
    let run = 0;
    let prev: Date | null = null;
    for (const key of sortedKeys) {
      if (!logs[key].includes(habitId)) continue;
      const [y, m, dd] = key.split('-').map(Number);
      const cur = new Date(y, m - 1, dd);
      if (prev) {
        const diff = (cur.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
        if (Math.round(diff) === 1) {
          run++;
        } else {
          run = 1;
        }
      } else {
        run = 1;
      }
      if (run > best) best = run;
      prev = cur;
    }
    return { current, best: Math.max(best, current) };
  }, [logs]);

  // ── Perfect day check ──
  const isPerfectDay = useCallback((dateKey: string): boolean => {
    if (habits.length === 0) return false;
    const completed = logs[dateKey] ?? [];
    return habits.every((h) => completed.includes(h.id));
  }, [habits, logs]);

  // ── Completed habit IDs for a date ──
  const getCompletedForDate = useCallback((dateKey: string): string[] => {
    return logs[dateKey] ?? [];
  }, [logs]);

  // ── Month summary ──
  const getMonthSummary = useCallback((year: number, month: number): MonthSummary => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let perfectDays = 0;
    let bestStreak: { habit: Habit; days: number } | null = null;

    // Perfect days
    for (let d = 1; d <= daysInMonth; d++) {
      const key = dayKey(year, month, d);
      if (habits.length > 0 && habits.every((h) => (logs[key] ?? []).includes(h.id))) {
        perfectDays++;
      }
    }

    // Best streak this month — for each habit, calculate longest consecutive run within the month
    for (const habit of habits) {
      let run = 0;
      let maxRun = 0;
      for (let d = 1; d <= daysInMonth; d++) {
        const key = dayKey(year, month, d);
        if ((logs[key] ?? []).includes(habit.id)) {
          run++;
          if (run > maxRun) maxRun = run;
        } else {
          run = 0;
        }
      }
      if (!bestStreak || maxRun > bestStreak.days) {
        bestStreak = { habit, days: maxRun };
      }
    }

    if (bestStreak && bestStreak.days === 0) bestStreak = null;

    return { bestStreak, perfectDays };
  }, [habits, logs]);

  // ── Build a day-key helper for external use ──
  const makeDayKey = dayKey;

  return {
    habits,
    logs,
    addHabit,
    deleteHabit,
    toggleHabit,
    isCompleted,
    getStreak,
    isPerfectDay,
    getCompletedForDate,
    getMonthSummary,
    makeDayKey,
  };
}
