'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

type Mood = 'sad' | 'calm' | 'neutral' | 'happy' | 'excited';

interface MoodTrackerProps {
  isDarkMode: boolean;
  onMoodChange: (mood: Mood) => void;
}

const moods = [
  { emoji: '😔', value: 'sad' as Mood, label: 'Sad' },
  { emoji: '😐', value: 'calm' as Mood, label: 'Calm' },
  { emoji: '🙂', value: 'neutral' as Mood, label: 'Neutral' },
  { emoji: '😊', value: 'happy' as Mood, label: 'Happy' },
  { emoji: '🤩', value: 'excited' as Mood, label: 'Excited' },
];

export default function MoodTracker({ isDarkMode, onMoodChange }: MoodTrackerProps) {
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    // Load mood from localStorage
    const savedMood = localStorage.getItem(`mood-${today}`);
    if (savedMood) {
      setSelectedMood(savedMood as Mood);
      onMoodChange(savedMood as Mood);
    }
  }, [today]);

  const handleMoodSelect = (mood: Mood) => {
    setSelectedMood(mood);
    localStorage.setItem(`mood-${today}`, mood);
    onMoodChange(mood);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="px-6 mb-6"
    >
      <div className="max-w-screen-2xl mx-auto">
        <div className={`
          ${isDarkMode ? 'glass-card-dark' : 'glass-card'}
          px-6 py-4
        `}>
          <p className={`text-sm font-medium mb-3 ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
            How are you feeling today?
          </p>
          
          <div className="flex gap-3 justify-center">
            {moods.map((mood, index) => (
              <motion.button
                key={mood.value}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                whileHover={{ scale: 1.2, y: -5 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleMoodSelect(mood.value)}
                className={`
                  relative p-4 rounded-2xl text-4xl
                  transition-all duration-300
                  ${selectedMood === mood.value
                    ? 'bg-gradient-to-br from-purple-500/30 to-blue-500/30 shadow-glow-purple scale-110'
                    : isDarkMode
                    ? 'bg-white/5 hover:bg-white/10'
                    : 'bg-black/5 hover:bg-black/10'
                  }
                  border ${isDarkMode ? 'border-white/10' : 'border-black/10'}
                `}
                title={mood.label}
              >
                {mood.emoji}
                {selectedMood === mood.value && (
                  <motion.div
                    layoutId="mood-indicator"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-gradient-to-r from-purple-500 to-blue-500"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
