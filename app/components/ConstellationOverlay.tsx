'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useMemo } from 'react';

interface ConstellationOverlayProps {
  startDate: number | null;
  endDate: number | null;
  calendarDays: (number | null)[];
  isDarkMode: boolean;
}

export default function ConstellationOverlay({
  startDate,
  endDate,
  calendarDays,
  isDarkMode,
}: ConstellationOverlayProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Pre-calculate dot positions
  const dotPositions = useMemo(() => {
    if (!containerRef.current) return {};

    const positions: Record<number, { x: number; y: number }> = {};
    const cells = containerRef.current.querySelectorAll('[data-date-cell]');

    cells.forEach((cell) => {
      const dateStr = cell.getAttribute('data-date-cell');
      if (dateStr) {
        const day = parseInt(dateStr);
        const rect = (cell as HTMLElement).getBoundingClientRect();
        const containerRect = containerRef.current!.getBoundingClientRect();

        positions[day] = {
          x: rect.left - containerRect.left + rect.width / 2,
          y: rect.top - containerRect.top + rect.height / 2,
        };
      }
    });

    return positions;
  }, [calendarDays]);

  // Build constellation path
  const getConstellationPath = () => {
    if (!startDate || !endDate) return '';

    const s = Math.min(startDate, endDate);
    const e = Math.max(startDate, endDate);
    const selectedDates = Array.from({ length: e - s + 1 }, (_, i) => s + i);

    const points = selectedDates
      .map((day) => dotPositions[day])
      .filter(Boolean)
      .map((pos) => `${pos.x},${pos.y}`)
      .join(' L ');

    return points ? `M ${points}` : '';
  };

  const constellationPath = getConstellationPath();
  const hasSelection = startDate !== null && endDate !== null;

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none">
      <AnimatePresence mode="wait">
        {hasSelection && (
          <motion.svg
            ref={svgRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 w-full h-full"
            viewBox={`0 0 ${containerRef.current?.offsetWidth || 0} ${containerRef.current?.offsetHeight || 0}`}
            preserveAspectRatio="none"
          >
            <defs>
              <filter id="constellation-glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Glowing line path */}
            <motion.path
              d={constellationPath}
              stroke="#A78BFA"
              strokeWidth="2"
              fill="none"
              filter="url(#constellation-glow)"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ strokeDashoffset: 1000, strokeDasharray: 1000 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
              style={{ opacity: isDarkMode ? 0.8 : 0.7 }}
            />

            {/* Constellation dots with twinkling effect */}
            {startDate && endDate && (
              <>
                {Array.from({ length: Math.abs(endDate - startDate) + 1 }).map((_, idx) => {
                  const day = Math.min(startDate, endDate) + idx;
                  const pos = dotPositions[day];

                  if (!pos) return null;

                  const isStart = day === startDate || day === endDate;
                  const radius = isStart ? 4 : 2.5;

                  return (
                    <motion.circle
                      key={`dot-${day}`}
                      cx={pos.x}
                      cy={pos.y}
                      r={radius}
                      fill={isStart ? 'white' : '#A78BFA'}
                      filter="url(#constellation-glow)"
                      animate={{ opacity: [0.7, 1, 0.7] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: idx * 0.1,
                      }}
                    />
                  );
                })}
              </>
            )}
          </motion.svg>
        )}
      </AnimatePresence>
    </div>
  );
}
