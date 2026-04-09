'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  RotateCw,
} from 'lucide-react';
import {
  getMonthDays,
  getMonthName,
  isDateInRange,
  isStartDate,
  isEndDate,
  isHoliday,
  getHolidayForDate,
} from '@/app/lib/date-utils';
import { useCalendar } from '@/app/lib/useCalendar';
import { useHabits, HABIT_COLOR_MAP } from '@/app/lib/useHabits';
import NoteSection from './NoteSection';
import HolidayCreator from './HolidayCreator';
import ImagePanel from './ImagePanel';
import AnimatedBackground from './AnimatedBackground';
import NavBar from './NavBar';
import AIInsightsPanel from './AIInsightsPanel';
import ConstellationOverlay from './ConstellationOverlay';
import YearMosaic from './YearMosaic';
import SeasonalBackground from './SeasonalBackground';
import HabitTracker from './HabitTracker';
import HabitPopover from './HabitPopover';
import GoalCards from './GoalCards';
import { useStickyNotes, NOTE_COLORS } from '@/app/lib/useStickyNotes';
import StickyHoverCard from './StickyHoverCard';
import StickyPopover from './StickyPopover';

import { useWeather } from './useWeather';

export default function Calendar() {
  const today = new Date();
  const calendarState = useCalendar(today.getFullYear(), today.getMonth());
  const habitData = useHabits();
  const [mounted, setMounted] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<number | null>(null);
  const [showYearMosaic, setShowYearMosaic] = useState(false);
  const [celebrationPulse, setCelebrationPulse] = useState<string | null>(null);
  const calendarGridRef = useRef<HTMLDivElement>(null);

  // Habit popover state
  const [popoverDay, setPopoverDay] = useState<number | null>(null);
  const [popoverRect, setPopoverRect] = useState<DOMRect | null>(null);

  // Sticky notes state
  const { stickyNotes, addStickyNote, deleteStickyNote, getNotesForDate } = useStickyNotes(calendarState.year, calendarState.month);
  const [stickyPopoverDay, setStickyPopoverDay] = useState<number | null>(null);
  const [stickyPopoverRect, setStickyPopoverRect] = useState<DOMRect | null>(null);

  // Sticky hover event state
  const [hoveredCardDay, setHoveredCardDay] = useState<number | null>(null);
  const [hoveredCardRect, setHoveredCardRect] = useState<DOMRect | null>(null);
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);

  const { weather } = useWeather();

  useEffect(() => {
    setMounted(true);
    // Load saved preferences from localStorage
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode) {
      calendarState.setIsDarkMode(savedDarkMode === 'true');
    }
  }, []);

  // Save dark mode preference and apply to document
  useEffect(() => {
    if (mounted) {
      localStorage.setItem('darkMode', String(calendarState.isDarkMode));
      // Apply dark class to html and body
      if (calendarState.isDarkMode) {
        document.documentElement.classList.add('dark');
        document.body.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('dark');
      }
    }
  }, [calendarState.isDarkMode, mounted]);

  const handleDateClick = (day: number, e?: React.MouseEvent) => {
    const isSelectingRange = calendarState.startDate !== null && calendarState.endDate === null;

    calendarState.selectDateRange(day);

    // Check for holidays and trigger celebration pulse
    const holiday = getHolidayForDate(calendarState.year, calendarState.month, day);
    if (holiday) {
      const key = `${calendarState.month}-${day}-${Date.now()}`;
      setCelebrationPulse(key);
      setTimeout(() => setCelebrationPulse(null), 1200);
    }

    if (!isSelectingRange && e) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();

      // Open habit popover if habits exist
      if (habitData.habits.length > 0) {
        setPopoverDay(day);
        setPopoverRect(rect);
      }

      // Open sticky popover unconditionally
      setStickyPopoverDay(day);
      setStickyPopoverRect(rect);
    }
  };

  const closePopover = useCallback(() => {
    setPopoverDay(null);
    setPopoverRect(null);
  }, []);

  const closeStickyPopover = useCallback(() => {
    setStickyPopoverDay(null);
    setStickyPopoverRect(null);
  }, []);

  const handlePrevMonth = () => {
    calendarState.prevMonth();
  };

  const handleNextMonth = () => {
    calendarState.nextMonth();
  };

  const toggleTheme = () => {
    calendarState.setIsDarkMode(!calendarState.isDarkMode);
  };

  const handleCellMouseEnter = (day: number, event: React.MouseEvent) => {
    setHoveredDate(day);
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    if (getNotesForDate(day).length > 0) {
      hoverTimerRef.current = setTimeout(() => {
        setHoveredCardDay(day);
        setHoveredCardRect(rect);
      }, 100);
    }
  };

  const handleCellMouseLeave = (e: React.MouseEvent) => {
    handleDateHoverEnd();
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
    }
    const related = e.relatedTarget as HTMLElement | null;
    if (related && related.closest('#sticky-hover-card')) {
      return;
    }
    setHoveredCardDay(null);
    setHoveredCardRect(null);
  };

  const handleDateHoverEnd = () => {
    setHoveredDate(null);
  };

  if (!mounted) return null;

  const days = getMonthDays(calendarState.year, calendarState.month);
  const monthName = getMonthName(calendarState.month);

  // Container and stagger animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const columnVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <>
      {/* Animated Seasonal Background */}
      <SeasonalBackground isDarkMode={calendarState.isDarkMode} />

      <div className="min-h-screen relative z-10">
        {/* Sticky Navigation Bar */}
        <NavBar
          isDarkMode={calendarState.isDarkMode}
          toggleDarkMode={toggleTheme}
          weatherData={weather || undefined}
        />

        {/* Spacer for navbar height to prevent overlap */}
        <div className="h-4"></div>

        {/* Main Content - Glassmorphic Container */}
        <div className="px-6 pb-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-screen-2xl mx-auto"
          >
            {/* Month Navigation - Prominently styled */}
            <motion.div
              variants={columnVariants}
              className={`
                flex items-center justify-center gap-6 mb-6 py-4 px-6 rounded-2xl
                ${calendarState.isDarkMode ? 'glass-card-dark' : 'glass-card'}
                glow-on-hover
              `}
            >
              <motion.button
                whileHover={{ scale: 1.1, x: -3 }}
                whileTap={{ scale: 0.95 }}
                onClick={handlePrevMonth}
                className={`
                  min-w-[48px] h-[48px] rounded-xl flex items-center justify-center
                  ${calendarState.isDarkMode
                    ? 'bg-white/10 hover:bg-white/20 border border-white/20'
                    : 'bg-black/10 hover:bg-black/20 border border-black/20'
                  }
                  glow-on-hover transition-all
                `}
                aria-label="Previous month"
              >
                <ChevronLeft className={`w-6 h-6 ${calendarState.isDarkMode ? 'text-white' : 'text-gray-900'}`} />
              </motion.button>

              <div className={`flex flex-col items-center justify-center min-w-[220px] ${calendarState.isDarkMode
                  ? 'drop-shadow-[0_2px_8px_rgba(255,255,255,0.3)]'
                  : 'drop-shadow-[0_2px_8px_rgba(0,0,0,0.2)]'
                  }`}>
                <h2
                  className={`text-7xl font-bold tracking-tight text-center font-script ${calendarState.isDarkMode
                    ? 'text-white'
                    : 'text-gray-900'
                    }`}
                  style={{
                    fontFamily: 'var(--font-script), serif',
                    fontStyle: 'italic',
                    letterSpacing: '-0.02em',
                    background: calendarState.isDarkMode
                      ? 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.7) 100%)'
                      : 'linear-gradient(135deg, #1a1a2e 0%, rgba(26,26,46,0.7) 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {monthName}
                </h2>
                <p className={`text-base font-serif font-normal mt-1 ${calendarState.isDarkMode
                  ? 'text-gray-300'
                  : 'text-gray-700'
                  }`}
                  style={{
                    fontFamily: 'var(--font-serif), serif',
                    letterSpacing: '-0.01em',
                    textShadow: calendarState.isDarkMode
                      ? '0 0 20px rgba(255,255,255,0.15)'
                      : 'none'
                  }}>
                  {calendarState.year}
                </p>
              </div>

              <motion.button
                whileHover={{ scale: 1.1, x: 3 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNextMonth}
                className={`
                  min-w-[48px] h-[48px] rounded-xl flex items-center justify-center
                  ${calendarState.isDarkMode
                    ? 'bg-white/10 hover:bg-white/20 border border-white/20'
                    : 'bg-black/10 hover:bg-black/20 border border-black/20'
                  }
                  glow-on-hover transition-all
                `}
                aria-label="Next month"
              >
                <ChevronRight className={`w-6 h-6 ${calendarState.isDarkMode ? 'text-white' : 'text-gray-900'}`} />
              </motion.button>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">{/* Left Column - Image & Actions */}
              <motion.div
                variants={columnVariants}
                className="lg:col-span-3 space-y-4"
              >
                {/* Image Panel with AI & Upload */}
                <ImagePanel
                  isDarkMode={calendarState.isDarkMode}
                  month={calendarState.month + 1}
                  monthName={monthName}
                />

                {/* Action Buttons */}
                <div className="space-y-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => calendarState.setShowHolidayCreator(true)}
                    className="w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white glow-on-hover transition-all"
                  >
                    <Sparkles className="w-4 h-4" />
                    Create Holiday
                  </motion.button>

                  {(calendarState.startDate || calendarState.endDate) && (
                    <motion.button
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={calendarState.resetSelection}
                      className={`
                        w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2
                        ${calendarState.isDarkMode ? 'glass-card-dark' : 'glass-card'}
                        glow-on-hover transition-all
                      `}
                    >
                      <RotateCw className="w-4 h-4" />
                      Clear Selection
                    </motion.button>
                  )}
                </div>

                {/* Goal Countdown Cards */}
                <GoalCards isDarkMode={calendarState.isDarkMode} />
              </motion.div>

              {/* Center Column - Calendar Grid */}
              <motion.div
                variants={columnVariants}
                className="lg:col-span-6"
              >
                <div className={`${calendarState.isDarkMode ? 'glass-card-dark' : 'glass-card'} p-6 glow-on-hover relative`}>
                  {/* Constellation Overlay */}
                  <ConstellationOverlay
                    startDate={calendarState.startDate}
                    endDate={calendarState.endDate}
                    calendarDays={days}
                    isDarkMode={calendarState.isDarkMode}
                  />

                  {/* Day Headers */}
                  <div className="grid grid-cols-7 gap-2 mb-4">
                    {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((day) => (
                      <div
                        key={day}
                        className={`text-center text-xs font-medium py-2 label-uppercase ${calendarState.isDarkMode ? 'text-gray-300' : 'text-gray-700'
                          }`}
                        style={{
                          fontFamily: 'var(--font-sans)',
                          letterSpacing: '0.15em',
                        }}
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Grid with min-height for cells */}
                  <div className="grid grid-cols-7 gap-2 relative" ref={calendarGridRef}>
                    <AnimatePresence mode="wait">
                      {days.map((day, idx) =>
                        day === null ? (
                          <div key={`empty-${idx}`} />
                        ) : (
                          <motion.button
                            key={`${calendarState.month}-${day}`}
                            data-date-cell={day}
                            layout
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            whileHover={{ scale: 1.1, zIndex: 10 }}
                            whileTap={{ scale: 0.95 }}
                            transition={{
                              type: 'spring',
                              stiffness: 300,
                              damping: 20,
                              layout: { duration: 0.3 },
                            }}
                            onClick={(e) => handleDateClick(day, e)}
                            onMouseEnter={(e) => handleCellMouseEnter(day, e)}
                            onMouseLeave={handleCellMouseLeave}
                            className={`
                              calendar-cell group relative
                              ${isStartDate(day, calendarState.startDate) ||
                                isEndDate(day, calendarState.endDate)
                                ? 'bg-gradient-to-br from-purple-500 to-blue-500 text-white shadow-glow-purple ring-2 ring-purple-400'
                                : isDateInRange(
                                  day,
                                  calendarState.startDate,
                                  calendarState.endDate
                                )
                                  ? calendarState.isDarkMode
                                    ? 'bg-white/10 text-purple-200'
                                    : 'bg-purple-100 text-purple-800'
                                  : isHoliday(calendarState.year, calendarState.month, day)
                                    ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-glow-pink ring-2 ring-amber-400'
                                    : calendarState.isDarkMode
                                      ? 'bg-white/5 hover:bg-white/10 text-gray-200'
                                      : 'bg-black/5 hover:bg-black/10 text-gray-900'
                              }
                            `}
                          >
                            {/* Perfect-day indicator */}
                            {habitData.habits.length > 0 &&
                              habitData.isPerfectDay(
                                habitData.makeDayKey(calendarState.year, calendarState.month, day)
                              ) && (
                                <span
                                  className="absolute top-0.5 left-1 text-[10px] leading-none"
                                  style={{
                                    color: '#F59E0B',
                                    filter: 'drop-shadow(0 0 4px rgba(245, 158, 11, 0.6))',
                                  }}
                                >
                                  ✦
                                </span>
                              )}

                            {/* Date number */}
                            <span className="font-serif text-base">{day}</span>

                            {/* Sticky Note Indicator Line */}
                            <AnimatePresence>
                              {getNotesForDate(day).length > 0 && (
                                <motion.div
                                  initial={{ opacity: 0, scaleX: 0 }}
                                  animate={{ opacity: 0.85, scaleX: 1 }}
                                  exit={{ opacity: 0, scaleX: 0, transition: { duration: 0.2, ease: 'easeIn' } }}
                                  transition={{ duration: 0.3, ease: 'easeOut' }}
                                  className="absolute bottom-0 left-0 pointer-events-none transition-opacity duration-200 group-hover:!opacity-100"
                                  style={{
                                    right: 0,
                                    width: 'auto',
                                    height: '5px',
                                    borderRadius: 0,
                                    transformOrigin: 'left center',
                                    backgroundColor: NOTE_COLORS[getNotesForDate(day)[0].color],
                                    zIndex: 2
                                  }}
                                />
                              )}
                            </AnimatePresence>






                            {/* Habit dots */}
                            {habitData.habits.length > 0 && (
                              <div
                                className="absolute flex gap-[2px] items-center flex-row"
                                style={{ top: '4px', right: '4px' }}
                              >
                                {habitData.habits.map((habit) => {
                                  const dk = habitData.makeDayKey(
                                    calendarState.year,
                                    calendarState.month,
                                    day
                                  );
                                  const done = habitData.isCompleted(dk, habit.id);
                                  return (
                                    <span
                                      key={habit.id}
                                      className="block rounded-full"
                                      style={{
                                        width: '4px',
                                        height: '4px',
                                        backgroundColor: done
                                          ? HABIT_COLOR_MAP[habit.color].fill
                                          : `${HABIT_COLOR_MAP[habit.color].rgba} 0.2)`,
                                        border: done
                                          ? 'none'
                                          : `1px solid ${HABIT_COLOR_MAP[habit.color].rgba} 0.35)`,
                                        boxSizing: 'border-box',
                                      }}
                                    />
                                  );
                                })}
                              </div>
                            )}

                            {isHoliday(calendarState.year, calendarState.month, day) && (
                              <motion.div
                                animate={{
                                  y: [0, -3, 0],
                                  rotate: [0, 10, -10, 0],
                                }}
                                transition={{
                                  repeat: Infinity,
                                  duration: 2,
                                  ease: 'easeInOut',
                                }}
                                className="absolute -top-1 right-0 text-lg"
                              >
                                ✨
                              </motion.div>
                            )}
                          </motion.button>
                        )
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Selected Range Info */}
                  <AnimatePresence>
                    {(calendarState.startDate || calendarState.endDate) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className={`
                          mt-6 p-4 rounded-xl
                          ${calendarState.isDarkMode ? 'bg-purple-500/10 border border-purple-500/30' : 'bg-purple-100 border border-purple-300'}
                        `}
                      >
                        <p
                          className={`text-sm font-sans font-medium ${calendarState.isDarkMode ? 'text-purple-200' : 'text-purple-800'
                            }`}
                        >
                          Selected: {monthName} {calendarState.startDate}
                          {calendarState.endDate && calendarState.endDate !== calendarState.startDate && ` - ${calendarState.endDate}`}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Year Mosaic Toggle Button */}
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowYearMosaic(!showYearMosaic)}
                    className="w-full mt-6 py-2 px-4 rounded-lg text-sm font-semibold bg-gradient-to-r from-indigo-500 to-purple-500 text-white transition-all"
                  >
                    {showYearMosaic ? '📊 Hide' : '📊 Show'} Year Mosaic
                  </motion.button>
                </div>
              </motion.div>

              {/* Right Column - Notes & AI Insights */}
              <motion.div
                variants={columnVariants}
                className="lg:col-span-3 space-y-4"
              >
                {/* AI Insights Panel */}
                <AIInsightsPanel
                  isDarkMode={calendarState.isDarkMode}
                  startDate={calendarState.startDate}
                  endDate={calendarState.endDate}
                  notes={calendarState.notes}
                />

                {/* Notes Section */}
                <NoteSection
                  notes={calendarState.notes}
                  onAddNote={calendarState.addNote}
                  onDeleteNote={calendarState.deleteNote}
                  isDarkMode={calendarState.isDarkMode}
                  selectedDateRange={{
                    start: calendarState.startDate,
                    end: calendarState.endDate,
                  }}
                />

                {/* Habit Streak Tracker */}
                <HabitTracker
                  isDarkMode={calendarState.isDarkMode}
                  year={calendarState.year}
                  month={calendarState.month}
                />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Holiday Creator Modal */}
      <AnimatePresence>
        {calendarState.showHolidayCreator && (
          <HolidayCreator
            onClose={() => calendarState.setShowHolidayCreator(false)}
            isDarkMode={calendarState.isDarkMode}
            month={calendarState.month}
            year={calendarState.year}
          />
        )}
      </AnimatePresence>



      {/* Habit Check-off Popover */}
      <HabitPopover
        habits={habitData.habits}
        dateKey={
          popoverDay !== null
            ? habitData.makeDayKey(calendarState.year, calendarState.month, popoverDay)
            : ''
        }
        dayLabel={
          popoverDay !== null
            ? `${getMonthName(calendarState.month)} ${popoverDay}`
            : ''
        }
        anchorRect={popoverRect}
        isOpen={popoverDay !== null}
        onClose={closePopover}
        completedIds={
          popoverDay !== null
            ? habitData.getCompletedForDate(
              habitData.makeDayKey(calendarState.year, calendarState.month, popoverDay)
            )
            : []
        }
        onToggle={habitData.toggleHabit}
        isDarkMode={calendarState.isDarkMode}
      />

      <AnimatePresence>
        {stickyPopoverDay !== null && stickyPopoverRect !== null && (
          <StickyPopover
            day={stickyPopoverDay}
            monthName={getMonthName(calendarState.month)}
            notes={getNotesForDate(stickyPopoverDay)}
            rect={stickyPopoverRect}
            onClose={closeStickyPopover}
            onSave={(text, color) => addStickyNote(stickyPopoverDay, text, color)}
            onDeleteNote={deleteStickyNote}
            isDarkMode={calendarState.isDarkMode}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hoveredCardDay !== null && hoveredCardRect !== null && (
          <StickyHoverCard
            day={hoveredCardDay}
            monthName={getMonthName(calendarState.month)}
            year={calendarState.year}
            notes={getNotesForDate(hoveredCardDay)}
            rect={hoveredCardRect}
            onClose={() => {
              setHoveredCardDay(null);
              setHoveredCardRect(null);
            }}
            onDeleteNote={deleteStickyNote}
            isDarkMode={calendarState.isDarkMode}
          />
        )}
      </AnimatePresence>

      {/* Year Mosaic Modal */}
      <AnimatePresence>
        {showYearMosaic && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowYearMosaic(false)}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-h-[90vh] overflow-auto rounded-2xl ${calendarState.isDarkMode ? 'bg-slate-900' : 'bg-white'
                } shadow-2xl`}
            >
              <div className="p-6">
                <YearMosaic isDarkMode={calendarState.isDarkMode} />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowYearMosaic(false)}
                  className="w-full mt-6 py-2 px-4 rounded-lg text-sm font-semibold bg-gradient-to-r from-gray-600 to-gray-700 text-white transition-all"
                >
                  Close
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
