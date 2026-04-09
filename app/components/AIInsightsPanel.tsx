'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Sparkles, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';

interface AIInsightsPanelProps {
  isDarkMode: boolean;
  startDate: number | null;
  endDate: number | null;
  notes: Array<{ text: string; category: string }>;
}

export default function AIInsightsPanel({ 
  isDarkMode, 
  startDate, 
  endDate, 
  notes 
}: AIInsightsPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [insights, setInsights] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = async () => {
    if (!startDate || !endDate) {
      setError('Please select a date range first');
      return;
    }

    setLoading(true);
    setError(null);
    setDisplayedText('');
    setInsights('');

    try {
      const response = await fetch('/api/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startDate: new Date(2026, 0, startDate).toISOString(),
          endDate: new Date(2026, 0, endDate).toISOString(),
          notes: notes.map(n => ({ text: n.text, category: n.category })),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch AI insights');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body');
      }

      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        fullText += chunk;
        setInsights(fullText);

        // Typewriter effect
        for (let i = displayedText.length; i < fullText.length; i++) {
          await new Promise(resolve => setTimeout(resolve, 20));
          setDisplayedText(fullText.slice(0, i + 1));
        }
      }

      setLoading(false);
    } catch (err) {
      console.error('AI insights error:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate insights');
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${isDarkMode ? 'glass-card-dark' : 'glass-card'} overflow-hidden`}
    >
      {/* Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ rotate: loading ? 360 : 0 }}
            transition={{ duration: 2, repeat: loading ? Infinity : 0, ease: 'linear' }}
          >
            <Sparkles className="w-5 h-5 text-purple-400" />
          </motion.div>
          <h3 className={`font-script font-normal ${isDarkMode ? 'text-white' : 'text-gray-900'}`}
            style={{
              fontFamily: 'var(--font-script)',
              fontStyle: 'italic',
            }}>
            AI Insights
          </h3>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </button>

      {/* Content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-white/10"
          >
            <div className="p-6 space-y-4">
              {/* Generate Button */}
              {!insights && !loading && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={fetchInsights}
                  disabled={!startDate || !endDate}
                  className={`
                    w-full py-3 px-4 rounded-xl font-semibold
                    ${startDate && endDate
                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:shadow-glow-purple'
                      : 'bg-white/5 text-gray-500 cursor-not-allowed'
                    }
                    transition-all duration-300
                  `}
                >
                  Generate AI Insights
                </motion.button>
              )}

              {/* Loading State */}
              {loading && (
                <div 
                  className={`
                    p-6 rounded-xl
                    ${isDarkMode ? 'bg-white/5' : 'bg-black/5'}
                    border-2 border-transparent
                    animate-pulse-glow
                  `}
                >
                  <div className="flex items-center gap-3">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    >
                      <Sparkles className="w-5 h-5 text-purple-400" />
                    </motion.div>
                    <span className={isDarkMode ? 'text-gray-200' : 'text-gray-900'}>
                      AI is thinking...
                    </span>
                  </div>
                </div>
              )}

              {/* AI Response with Typewriter Effect */}
              {displayedText && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`
                    p-6 rounded-xl
                    ${isDarkMode ? 'bg-gradient-to-br from-purple-500/10 to-blue-500/10' : 'bg-gradient-to-br from-purple-500/5 to-blue-500/5'}
                    border ${isDarkMode ? 'border-purple-500/30' : 'border-purple-500/20'}
                    ${loading ? 'animate-pulse-glow' : ''}
                  `}
                >
                  <div className={`whitespace-pre-wrap font-sans ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}
                    style={{ fontFamily: 'var(--font-sans)', fontWeight: 300 }}>
                    {displayedText}
                    {loading && <span className="typewriter-cursor">|</span>}
                  </div>
                </motion.div>
              )}

              {/* Error State or API Key Missing Info */}
              {error && (
                <div className={`p-4 rounded-xl ${
                  error.includes('API') || error.includes('insights') 
                    ? isDarkMode ? 'bg-blue-500/10 border border-blue-500/30' : 'bg-blue-500/5 border border-blue-500/20'
                    : 'bg-red-500/10 border border-red-500/30'
                }`}>
                  <p className={`text-sm ${
                    error.includes('API') || error.includes('insights')
                      ? isDarkMode ? 'text-blue-300' : 'text-blue-700'
                      : 'text-red-400'
                  }`}>
                    {error.includes('Failed to fetch') 
                      ? '💡 Add your Anthropic API key to .env.local as ANTHROPIC_API_KEY to enable AI insights'
                      : error
                    }
                  </p>
                </div>
              )}

              {/* Regenerate Button */}
              {insights && !loading && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={fetchInsights}
                  className={`
                    w-full py-2 px-4 rounded-xl font-medium text-sm
                    ${isDarkMode ? 'bg-white/10 hover:bg-white/20' : 'bg-black/10 hover:bg-black/20'}
                    transition-all duration-300
                    flex items-center justify-center gap-2
                  `}
                >
                  <RefreshCw className="w-4 h-4" />
                  Regenerate Insights
                </motion.button>
              )}

              {/* Info Text */}
              {!startDate || !endDate ? (
                <p className={`text-xs text-center ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                  Select a date range on the calendar to get AI-powered suggestions
                </p>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
