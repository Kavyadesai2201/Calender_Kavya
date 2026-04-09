'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Tag } from 'lucide-react';
import type { Note } from '@/app/lib/useCalendar';

interface NoteSectionProps {
  notes: Note[];
  onAddNote: (text: string, category: Note['category']) => void;
  onDeleteNote: (id: string) => void;
  isDarkMode: boolean;
  selectedDateRange?: { start: number | null; end: number | null };
}

export default function NoteSection({
  notes,
  onAddNote,
  onDeleteNote,
  isDarkMode,
  selectedDateRange,
}: NoteSectionProps) {
  const [noteText, setNoteText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Note['category']>('general');

  const handleAddNote = () => {
    if (noteText.trim()) {
      onAddNote(noteText, selectedCategory);
      setNoteText('');
    }
  };

  const getCategoryColor = (category: Note['category']) => {
    const colors = {
      general: isDarkMode ? 'from-slate-500 to-slate-600' : 'from-slate-400 to-slate-500',
      work: isDarkMode ? 'from-blue-600 to-blue-700' : 'from-blue-500 to-blue-600',
      personal: isDarkMode ? 'from-pink-600 to-pink-700' : 'from-pink-500 to-pink-600',
      reminder: isDarkMode ? 'from-orange-600 to-orange-700' : 'from-orange-500 to-orange-600',
    };
    return colors[category];
  };

  return (
    <div
      className={`${isDarkMode ? 'glass-card-dark' : 'glass-card'} p-6 h-full flex flex-col glow-on-hover`}
    >
      <h2
        className={`text-2xl font-script font-medium mb-4 tracking-normal ${
          isDarkMode ? 'text-white' : 'text-gray-900'
        }`}
        style={{
          fontFamily: 'var(--font-script), serif',
          fontStyle: 'italic',
          opacity: 0.9,
          letterSpacing: '0.01em',
        }}
      >
        Notes
      </h2>

      {/* Date Range Info */}
      {selectedDateRange?.start && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-4 p-3 rounded-xl text-sm ${
            isDarkMode ? 'bg-white/5 text-purple-200' : 'bg-purple-100 text-purple-800'
          }`}
        >
          📅 Notes for:{' '}
          <span className="font-semibold">
            Day {selectedDateRange.start}
            {selectedDateRange.end && ` - ${selectedDateRange.end}`}
          </span>
        </motion.div>
      )}

      {/* Input Section */}
      <div className="mb-4 space-y-3">
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
              handleAddNote();
            }
          }}
          placeholder="Write your note here... (Ctrl+Enter to submit)"
          className={`w-full p-3 rounded-xl resize-none h-24 transition-all focus:outline-none focus:ring-2 ${
            isDarkMode
              ? 'bg-white/5 text-white placeholder-gray-500 focus:ring-purple-500 border border-white/10'
              : 'bg-black/5 text-gray-900 placeholder-gray-400 focus:ring-purple-500 border border-black/10'
          }`}
        />

        {/* Category Selection */}
        <div className="flex gap-2 flex-wrap">
          {(['general', 'work', 'personal', 'reminder'] as const).map((cat) => (
            <motion.button
              key={cat}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? `bg-gradient-to-r ${getCategoryColor(cat)} text-white shadow-lg`
                  : isDarkMode
                  ? 'bg-white/5 text-gray-400 hover:bg-white/10'
                  : 'bg-black/5 text-gray-600 hover:bg-black/10'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </motion.button>
          ))}
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleAddNote}
          disabled={!noteText.trim()}
          className={`w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
            noteText.trim()
              ? `bg-gradient-to-r ${getCategoryColor(selectedCategory)} text-white hover:shadow-lg glow-on-hover`
              : isDarkMode
              ? 'bg-white/5 text-gray-500 cursor-not-allowed'
              : 'bg-black/5 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Plus size={16} />
          Add Note
        </motion.button>
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto space-y-3">
        <AnimatePresence mode="popLayout">
          {notes.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              className={`text-center py-8 text-sm ${
                isDarkMode ? 'text-gray-500' : 'text-gray-400'
              }`}
            >
              No notes yet. Start adding some! 📝
            </motion.div>
          ) : (
            notes.map((note) => (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, y: -20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8, x: 100 }}
                layout
                transition={{ 
                  type: 'spring',
                  stiffness: 300,
                  damping: 25
                }}
                className={`p-4 rounded-xl border-l-4 ${
                  isDarkMode
                    ? 'bg-white/5 border-l-purple-500'
                    : 'bg-black/5 border-l-purple-500'
                } glow-on-hover`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`inline-block px-2 py-1 rounded-lg text-xs font-medium text-white bg-gradient-to-r ${getCategoryColor(
                          note.category
                        )} label-uppercase`}
                        style={{
                          fontFamily: 'var(--font-sans)',
                          letterSpacing: '0.15em',
                        }}
                      >
                        {note.category.split(' ')[0]}
                      </span>
                      {note.dateRange && (
                        <span
                          className={`text-xs ${
                            isDarkMode ? 'text-gray-400' : 'text-gray-500'
                          }`}
                        >
                          📅 {note.dateRange.start}
                          {note.dateRange.end && `-${note.dateRange.end}`}
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-sm break-words font-sans ${
                        isDarkMode ? 'text-gray-200' : 'text-gray-900'
                      }`}
                      style={{ fontFamily: 'var(--font-sans)' }}
                    >
                      {note.text}
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onDeleteNote(note.id)}
                    className={`p-2 rounded-lg transition-all ${
                      isDarkMode
                        ? 'hover:bg-red-500/20 text-red-400'
                        : 'hover:bg-red-100 text-red-600'
                    }`}
                  >
                    <Trash2 size={16} />
                  </motion.button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
