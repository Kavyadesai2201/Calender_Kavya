'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { getCurrentSeason } from './date-utils';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SeasonConfig {
  id: Season;
  label: string;
  emoji: string;
  bgGradientLight: string;
  bgGradientDark: string;
  orbs: Array<{ color: string; size: string; duration: string; position: string }>;
  texturePattern: string;
  glassLight: { bg: string; border: string };
  glassDark: { bg: string; border: string };
  accentGlow: string;
}

export const seasonConfigs: Record<Season, SeasonConfig> = {
  spring: {
    id: 'spring',
    label: 'Spring',
    emoji: '🌸',
    bgGradientLight: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 40%, #f5f3ff 100%)',
    bgGradientDark: 'linear-gradient(135deg, #052e16 0%, #064e3b 50%, #1e1b4b 100%)',
    orbs: [
      { color: '#86EFAC', size: '600px', duration: '25s', position: 'top-left' },
      { color: '#F9A8D4', size: '500px', duration: '30s', position: 'center-right' },
      { color: '#A5F3FC', size: '400px', duration: '20s', position: 'bottom-center' },
    ],
    texturePattern: 'radial-gradient(circle, rgba(134, 239, 172, 0.06) 1px, transparent 1px)',
    glassLight: {
      bg: 'rgba(240, 253, 244, 0.45)',
      border: '1px solid rgba(134, 239, 172, 0.35)',
    },
    glassDark: {
      bg: 'rgba(5, 46, 22, 0.55)',
      border: '1px solid rgba(134, 239, 172, 0.2)',
    },
    accentGlow: 'rgba(134, 239, 172, 0.5)',
  },
  summer: {
    id: 'summer',
    label: 'Summer',
    emoji: '☀️',
    bgGradientLight: 'linear-gradient(135deg, #fffbeb 0%, #fff7ed 40%, #fdf2f8 100%)',
    bgGradientDark: 'linear-gradient(135deg, #451a03 0%, #78350f 50%, #4a044e 100%)',
    orbs: [
      { color: '#FDE68A', size: '650px', duration: '22s', position: 'top-center' },
      { color: '#FCA5A5', size: '480px', duration: '28s', position: 'bottom-right' },
      { color: '#FDBA74', size: '420px', duration: '35s', position: 'top-left' },
    ],
    texturePattern: 'repeating-linear-gradient(0deg, rgba(253, 230, 138, 0.07) 0px, transparent 1px, transparent 20px, rgba(253, 230, 138, 0.07) 21px)',
    glassLight: {
      bg: 'rgba(255, 251, 235, 0.50)',
      border: '1px solid rgba(253, 186, 116, 0.4)',
    },
    glassDark: {
      bg: 'rgba(69, 26, 3, 0.55)',
      border: '1px solid rgba(253, 186, 116, 0.2)',
    },
    accentGlow: 'rgba(251, 191, 36, 0.55)',
  },
  autumn: {
    id: 'autumn',
    label: 'Autumn',
    emoji: '🍂',
    bgGradientLight: 'linear-gradient(135deg, #fff7ed 0%, #fef3c7 40%, #fdf4ff 100%)',
    bgGradientDark: 'linear-gradient(135deg, #431407 0%, #7c2d12 50%, #3b0764 100%)',
    orbs: [
      { color: '#FB923C', size: '600px', duration: '28s', position: 'top-right' },
      { color: '#FCD34D', size: '520px', duration: '33s', position: 'bottom-left' },
      { color: '#C084FC', size: '450px', duration: '24s', position: 'center' },
    ],
    texturePattern: 'repeating-linear-gradient(45deg, rgba(251, 146, 60, 0.05) 0px, transparent 1px, transparent 10px, rgba(251, 146, 60, 0.05) 11px)',
    glassLight: {
      bg: 'rgba(255, 247, 237, 0.50)',
      border: '1px solid rgba(251, 146, 60, 0.35)',
    },
    glassDark: {
      bg: 'rgba(67, 20, 7, 0.55)',
      border: '1px solid rgba(251, 146, 60, 0.2)',
    },
    accentGlow: 'rgba(249, 115, 22, 0.55)',
  },
  winter: {
    id: 'winter',
    label: 'Winter',
    emoji: '❄️',
    bgGradientLight: 'linear-gradient(135deg, #eff6ff 0%, #f0f9ff 40%, #eef2ff 100%)',
    bgGradientDark: 'linear-gradient(135deg, #0c1445 0%, #0a1628 50%, #1e1b4b 100%)',
    orbs: [
      { color: '#BAE6FD', size: '620px', duration: '30s', position: 'top-left' },
      { color: '#C7D2FE', size: '500px', duration: '26s', position: 'center-right' },
      { color: '#E0E7FF', size: '400px', duration: '38s', position: 'bottom-center' },
    ],
    texturePattern: 'radial-gradient(circle, rgba(186, 230, 253, 0.06) 1px, transparent 1px)',
    glassLight: {
      bg: 'rgba(239, 246, 255, 0.50)',
      border: '1px solid rgba(186, 230, 253, 0.45)',
    },
    glassDark: {
      bg: 'rgba(12, 20, 69, 0.55)',
      border: '1px solid rgba(199, 210, 254, 0.2)',
    },
    accentGlow: 'rgba(147, 197, 253, 0.55)',
  },
};

interface SeasonContextType {
  activeSeason: Season;
  realSeason: Season;
  setActiveSeason: (season: Season | 'auto') => void;
  isOverridden: boolean;
  config: SeasonConfig;
  isClient: boolean;
}

const SeasonContext = createContext<SeasonContextType | undefined>(undefined);

export function SeasonProvider({ children }: { children: ReactNode }) {
  const [activeSeason, setActiveSeason_State] = useState<Season>('spring');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const savedPreference = localStorage.getItem('preferredSeason');
    if (savedPreference === 'auto' || !savedPreference) {
      const realSeason = getCurrentSeason(new Date());
      setActiveSeason_State(realSeason);
    } else if (savedPreference && seasonConfigs[savedPreference as Season]) {
      setActiveSeason_State(savedPreference as Season);
    }
  }, []);

  const realSeason = getCurrentSeason(new Date());
  const isOverridden = activeSeason !== realSeason;

  const setActiveSeason = useCallback((season: Season | 'auto') => {
    if (season === 'auto') {
      const auto = getCurrentSeason(new Date());
      setActiveSeason_State(auto);
      localStorage.setItem('preferredSeason', 'auto');
    } else {
      setActiveSeason_State(season);
      localStorage.setItem('preferredSeason', season);
    }
  }, []);

  const value: SeasonContextType = {
    activeSeason,
    realSeason,
    setActiveSeason,
    isOverridden,
    config: seasonConfigs[activeSeason],
    isClient,
  };

  return <SeasonContext.Provider value={value}>{children}</SeasonContext.Provider>;
}

export const useSeasonalTheme = () => {
  const context = useContext(SeasonContext);
  if (!context) {
    throw new Error('useSeasonalTheme must be used within SeasonProvider');
  }
  return context;
};
