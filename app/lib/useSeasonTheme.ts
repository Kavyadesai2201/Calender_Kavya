'use client';

import { useMemo } from 'react';
import { getCurrentSeason, seasonConfigs } from './date-utils';

export interface SeasonTheme {
  glassBackground: string;
  glassBorder: string;
  accentGlow: string;
  seasonLabel: string;
}

export const useSeasonTheme = (isDarkMode: boolean = true, overrideSeason?: string): SeasonTheme => {
  return useMemo(() => {
    const season = overrideSeason || getCurrentSeason(new Date());
    const config = seasonConfigs[season as keyof typeof seasonConfigs];

    return {
      glassBackground: isDarkMode
        ? `rgba(${season === 'winter' ? '186, 230, 253, 0.07' : season === 'spring' ? '134, 239, 172, 0.08' : season === 'summer' ? '253, 230, 138, 0.1' : '252, 165, 165, 0.08'})`
        : `rgba(${season === 'winter' ? '186, 230, 253, 0.1' : season === 'spring' ? '134, 239, 172, 0.12' : season === 'summer' ? '253, 230, 138, 0.15' : '252, 165, 165, 0.12'})`,
      glassBorder: isDarkMode
        ? `rgba(${season === 'winter' ? '186, 230, 253, 0.2' : season === 'spring' ? '249, 168, 212, 0.25' : season === 'summer' ? '251, 191, 36, 0.3' : '253, 186, 116, 0.25'})`
        : `rgba(${season === 'winter' ? '186, 230, 253, 0.3' : season === 'spring' ? '249, 168, 212, 0.35' : season === 'summer' ? '251, 191, 36, 0.4' : '253, 186, 116, 0.35'})`,
      accentGlow: config.accentGlow,
      seasonLabel: config.label,
    };
  }, [isDarkMode, overrideSeason]);
};
