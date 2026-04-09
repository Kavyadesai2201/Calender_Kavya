'use client';

import { useState, useCallback } from 'react';

export interface Note {
  id: string;
  text: string;
  category: 'general' | 'work' | 'personal' | 'reminder';
  dateRange?: { start: number; end: number };
  createdAt: Date;
}

export interface Holiday {
  date: number;
  name: string;
}

export const useCalendar = (initialYear: number, initialMonth: number) => {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [startDate, setStartDate] = useState<number | null>(null);
  const [endDate, setEndDate] = useState<number | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showHolidayCreator, setShowHolidayCreator] = useState(false);

  const selectDateRange = useCallback((date: number) => {
    if (startDate === null) {
      setStartDate(date);
    } else if (endDate === null) {
      if (date === startDate) {
        setStartDate(null);
      } else {
        setEndDate(date);
      }
    } else {
      setStartDate(date);
      setEndDate(null);
    }
  }, [startDate, endDate]);

  const addNote = useCallback((text: string, category: Note['category'] = 'general') => {
    const newNote: Note = {
      id: Date.now().toString(),
      text,
      category,
      dateRange: startDate ? { start: startDate, end: endDate || startDate } : undefined,
      createdAt: new Date(),
    };
    setNotes([...notes, newNote]);
    return newNote;
  }, [notes, startDate, endDate]);

  const deleteNote = useCallback((id: string) => {
    setNotes(notes.filter(note => note.id !== id));
  }, [notes]);

  const nextMonth = useCallback(() => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
    setStartDate(null);
    setEndDate(null);
  }, [month, year]);

  const prevMonth = useCallback(() => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
    setStartDate(null);
    setEndDate(null);
  }, [month, year]);

  const resetSelection = useCallback(() => {
    setStartDate(null);
    setEndDate(null);
  }, []);

  return {
    year,
    month,
    startDate,
    endDate,
    notes,
    isDarkMode,
    showHolidayCreator,
    selectDateRange,
    addNote,
    deleteNote,
    nextMonth,
    prevMonth,
    resetSelection,
    setIsDarkMode,
    setShowHolidayCreator,
    setStartDate,
    setEndDate,
  };
};
