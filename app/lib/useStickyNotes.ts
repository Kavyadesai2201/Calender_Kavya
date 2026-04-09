'use client';

import { useState, useCallback, useEffect } from 'react';

export type NoteColor = 'Amber' | 'Rose' | 'Violet' | 'Sky' | 'Mint';

export interface StickyNote {
  id: string;
  text: string;
  color: NoteColor;
  date: number;
  month: number;
  year: number;
  createdAt: number;
}

export const NOTE_COLORS: Record<NoteColor, string> = {
  Amber: '#FDE68A',
  Rose: '#FDA4AF',
  Violet: '#C4B5FD',
  Sky: '#BAE6FD',
  Mint: '#86EFAC',
};

export const NOTE_HOVER_BG_DARK: Record<NoteColor, string> = {
  Amber: 'rgba(253,230,138,0.12)',
  Rose: 'rgba(253,164,175,0.12)',
  Violet: 'rgba(196,181,253,0.12)',
  Sky: 'rgba(186,230,253,0.12)',
  Mint: 'rgba(134,239,172,0.12)',
};

export const NOTE_HOVER_BG_LIGHT: Record<NoteColor, string> = {
  Amber: 'rgba(253,230,138,0.82)',
  Rose: 'rgba(253,164,175,0.82)',
  Violet: 'rgba(196,181,253,0.82)',
  Sky: 'rgba(186,230,253,0.82)',
  Mint: 'rgba(134,239,172,0.82)',
};

export function useStickyNotes(year: number, month: number) {
  const [stickyNotes, setStickyNotes] = useState<StickyNote[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('stickyNotes');
    if (saved) {
      try {
        setStickyNotes(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const saveNotes = useCallback((notes: StickyNote[]) => {
    setStickyNotes(notes);
    localStorage.setItem('stickyNotes', JSON.stringify(notes));
  }, []);

  const addStickyNote = useCallback((date: number, text: string, color: NoteColor) => {
    const newNote: StickyNote = {
      id: Math.random().toString(36).substring(2, 9),
      text,
      color,
      date,
      month,
      year,
      createdAt: Date.now(),
    };
    
    setStickyNotes((prev) => {
      const updated = [...prev, newNote];
      localStorage.setItem('stickyNotes', JSON.stringify(updated));
      return updated;
    });
  }, [month, year]);

  const deleteStickyNote = useCallback((id: string) => {
    setStickyNotes((prev) => {
      const updated = prev.filter(n => n.id !== id);
      localStorage.setItem('stickyNotes', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getNotesForDate = useCallback((date: number) => {
    return stickyNotes.filter(n => n.date === date && n.month === month && n.year === year);
  }, [stickyNotes, month, year]);

  return { stickyNotes, addStickyNote, deleteStickyNote, getNotesForDate };
}
