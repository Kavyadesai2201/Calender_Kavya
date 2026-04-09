'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { StickyNote, NOTE_COLORS, NOTE_HOVER_BG_DARK, NOTE_HOVER_BG_LIGHT } from '@/app/lib/useStickyNotes';

interface StickyHoverCardProps {
  day: number;
  monthName: string;
  year: number;
  notes: StickyNote[];
  rect: DOMRect;
  onClose: () => void;
  onDeleteNote: (id: string) => void;
  isDarkMode: boolean;
}

export default function StickyHoverCard({
  day,
  monthName,
  year,
  notes,
  rect,
  onClose,
  onDeleteNote,
  isDarkMode,
}: StickyHoverCardProps) {
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0, originX: 0, originY: 0 });

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    // Smart Positioning
    const cardWidth = 200; // estimated
    const cardHeight = 150; // estimated
    const padding = 10;
    
    let top = rect.top;
    let left = rect.right + padding;
    // Always bottom center
    let originX = 0.5;
    let originY = 1;

    setPosition({ top, left, originX, originY });
  }, [rect]);

  if (!mounted || notes.length === 0) return null;

  const firstNoteColor = notes[0].color;
  const bgColor = isDarkMode ? NOTE_HOVER_BG_DARK[firstNoteColor] : NOTE_HOVER_BG_LIGHT[firstNoteColor];
  const colorHex = NOTE_COLORS[firstNoteColor];

  const cardStyle = {
    top: position.top,
    left: position.left,
    transformOrigin: `${position.originX * 100}% ${position.originY * 100}%`,
    backgroundColor: bgColor,
    borderLeft: `2px solid ${colorHex}99`, // 0.6 opacity (99 hex)
  };

  return createPortal(
    <AnimatePresence>
      <motion.div
        id="sticky-hover-card"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9, transition: { duration: 0 } }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        className={`
          fixed z-50 min-w-[190px] max-w-[230px] rounded-[4px_14px_14px_14px]
          backdrop-blur-[24px] border border-white/10
          shadow-[4px_6px_20px_rgba(0,0,0,0.35),0_1px_3px_rgba(0,0,0,0.2)]
          p-[10px_12px_12px_12px]
        `}
        style={{
          ...cardStyle,
          backgroundImage: `repeating-linear-gradient(
            transparent,
            transparent 22px,
            rgba(255,255,255,0.04) 22px,
            rgba(255,255,255,0.04) 23px
          )`
        }}
        onMouseLeave={onClose}
      >
        {/* Tape Strip at Top */}
        <div 
          className="absolute left-1/2 -top-1 -translate-x-1/2 w-7 h-2 rounded-[2px] bg-white/20 border border-white/15"
        />

        {/* Card Header */}
        <div className="text-[11px] font-serif italic opacity-50 tracking-wide pb-1 mb-2 border-b border-white/10">
          {monthName} {day}, {year}
        </div>

        {/* Notes List */}
        <div className="space-y-2">
          {notes.map(note => (
            <div key={note.id} className="group relative flex items-start gap-2">
              <div 
                className="w-[5px] shrink-0 h-4 rounded-[2px] mt-0.5"
                style={{ backgroundColor: NOTE_COLORS[note.color] }}
              />
              <span className={`text-[13px] leading-relaxed break-words pr-4 ${isDarkMode ? 'text-gray-100' : 'text-gray-900'}`}>
                {note.text}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteNote(note.id);
                }}
                className="absolute right-0 top-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 p-0.5 rounded-full hover:bg-black/20 text-gray-500 hover:text-red-400"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Card Footer */}
        <div className="text-center text-[9px] opacity-30 mt-3 font-medium">
          {notes.length >= 4 ? '4 / 4 notes' : 'click to add more'}
        </div>

      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
