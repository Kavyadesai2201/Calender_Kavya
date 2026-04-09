'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Plus } from 'lucide-react';

interface HolidayCreatorProps {
  onClose: () => void;
  isDarkMode: boolean;
  month: number;
  year: number;
}

export default function HolidayCreator({
  onClose,
  isDarkMode,
  month,
  year,
}: HolidayCreatorProps) {
  const [day, setDay] = useState('');
  const [name, setName] = useState('');

  const handleCreate = () => {
    if (day && name) {
      setDay('');
      setName('');
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-[100] p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md ${isDarkMode ? 'glass-card-dark' : 'glass-card'} p-8 glow-on-hover`}
      >
        <div className="flex justify-between items-center mb-6">
          <h2
            className={`text-2xl font-bold tracking-wide ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}
          >
            Create a Holiday ✨
          </h2>
          <motion.button
            whileHover={{ rotate: 90, scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className={`p-2 rounded-xl ${
              isDarkMode
                ? 'hover:bg-white/10 text-gray-400'
                : 'hover:bg-black/10 text-gray-600'
            }`}
          >
            <X size={24} />
          </motion.button>
        </div>

        <div className="space-y-4">
          <div>
            <label
              className={`block text-sm font-semibold mb-2 ${
                isDarkMode ? 'text-gray-300' : 'text-slate-700'
              }`}
            >
              Day
            </label>
            <input
              type="number"
              min="1"
              max="31"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              placeholder="Select day (1-31)"
              className={`w-full px-4 py-2 rounded-lg transition-all focus:outline-none focus:ring-2 ${
                isDarkMode
                  ? 'bg-slate-700 text-white placeholder-gray-500 focus:ring-blue-600 border border-slate-600'
                  : 'bg-slate-100 text-slate-900 placeholder-slate-400 focus:ring-blue-500 border border-slate-300'
              }`}
            />
          </div>

          <div>
            <label
              className={`block text-sm font-semibold mb-2 ${
                isDarkMode ? 'text-gray-300' : 'text-slate-700'
              }`}
            >
              Holiday Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., My Birthday"
              className={`w-full px-4 py-2 rounded-lg transition-all focus:outline-none focus:ring-2 ${
                isDarkMode
                  ? 'bg-slate-700 text-white placeholder-gray-500 focus:ring-blue-600 border border-slate-600'
                  : 'bg-slate-100 text-slate-900 placeholder-slate-400 focus:ring-blue-500 border border-slate-300'
              }`}
            />
          </div>

          <p
            className={`text-sm ${
              isDarkMode ? 'text-gray-400' : 'text-slate-600'
            }`}
          >
            Creating holiday for {new Date(year, month).toLocaleDateString('en-US', {
              month: 'long',
              year: 'numeric',
            })}{' '}
            {day && `on day ${day}`}
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleCreate}
          disabled={!day || !name}
          className={`w-full mt-6 py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
            day && name
              ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg'
              : isDarkMode
              ? 'bg-slate-700 text-gray-500 cursor-not-allowed'
              : 'bg-slate-300 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Plus size={18} />
          Create Holiday
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
