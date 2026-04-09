'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Habit, HABIT_COLOR_MAP } from '@/app/lib/useHabits';

interface HabitPopoverProps {
  habits: Habit[];
  dateKey: string;
  anchorRect: DOMRect | null;
  isOpen: boolean;
  onClose: () => void;
  completedIds: string[];
  onToggle: (dateKey: string, habitId: string) => void;
  isDarkMode: boolean;
  dayLabel: string;         // e.g. "April 8"
}

export default function HabitPopover({
  habits,
  dateKey,
  anchorRect,
  isOpen,
  onClose,
  completedIds,
  onToggle,
  isDarkMode,
  dayLabel,
}: HabitPopoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    // Delay to avoid immediate close from the same click that opened
    const id = setTimeout(() => document.addEventListener('mousedown', handler), 50);
    return () => {
      clearTimeout(id);
      document.removeEventListener('mousedown', handler);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !anchorRect || habits.length === 0) return null;

  // Smart positioning — flip above if near viewport bottom
  const popoverHeight = 44 + habits.length * 44; // rough estimate
  const spaceBelow = window.innerHeight - anchorRect.bottom;
  const flipAbove = spaceBelow < popoverHeight + 16;

  const top = flipAbove
    ? anchorRect.top - popoverHeight - 8
    : anchorRect.bottom + 8;

  // Clamp horizontal so it doesn't overflow viewport
  const popoverWidth = 220;
  let left = anchorRect.left + anchorRect.width / 2 - popoverWidth / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - popoverWidth - 8));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={ref}
          key="habit-popover"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          className="fixed z-[100]"
          style={{
            top: `${top}px`,
            left: `${left}px`,
            width: `${popoverWidth}px`,
          }}
        >
          <div
            className={`rounded-2xl p-3 shadow-xl ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}
            style={{
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              backgroundColor: isDarkMode ? 'rgba(15, 15, 30, 0.85)' : 'rgba(255, 255, 255, 0.85)',
              border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)'}`,
            }}
          >
            {/* Header */}
            <p className={`text-xs font-semibold mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              📅 {dayLabel}
            </p>

            {/* Habit toggle rows */}
            <div className="space-y-1.5">
              {habits.map((habit) => {
                const done = completedIds.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggle(dateKey, habit.id);
                    }}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm transition-all ${
                      done
                        ? isDarkMode
                          ? 'bg-white/10'
                          : 'bg-black/10'
                        : isDarkMode
                        ? 'bg-white/[0.03] hover:bg-white/[0.08]'
                        : 'bg-black/[0.03] hover:bg-black/[0.08]'
                    }`}
                  >
                    {/* Color dot */}
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0 transition-all"
                      style={{
                        backgroundColor: done ? HABIT_COLOR_MAP[habit.color].fill : 'transparent',
                        border: `2px solid ${HABIT_COLOR_MAP[habit.color].fill}`,
                      }}
                    />
                    {/* Name */}
                    <span className="flex-1 text-left truncate">{habit.name}</span>
                    {/* Checkbox */}
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold transition-all ${
                        done
                          ? 'text-white'
                          : isDarkMode
                          ? 'border border-white/20'
                          : 'border border-black/20'
                      }`}
                      style={{
                        backgroundColor: done ? HABIT_COLOR_MAP[habit.color].fill : 'transparent',
                      }}
                    >
                      {done && '✓'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
