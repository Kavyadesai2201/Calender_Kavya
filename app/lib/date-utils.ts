// Holidays data for 2026
export const holidays2026: { [key: string]: string } = {
  '2026-01-01': 'New Year\'s Day',
  '2026-02-14': 'Valentine\'s Day',
  '2026-03-17': 'St. Patrick\'s Day',
  '2026-04-05': 'Easter',
  '2026-07-04': 'Independence Day',
  '2026-10-31': 'Halloween',
  '2026-11-26': 'Thanksgiving',
  '2026-12-25': 'Christmas',
};

export const getHolidayForDate = (year: number, month: number, day: number): string | null => {
  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return holidays2026[dateStr] || null;
};

export const isHoliday = (year: number, month: number, day: number): boolean => {
  return getHolidayForDate(year, month, day) !== null;
};

export const getMonthDays = (year: number, month: number): (number | null)[] => {
  const firstDay = new Date(year, month, 1).getDay();
  const lastDay = new Date(year, month + 1, 0).getDate();

  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= lastDay; i++) {
    days.push(i);
  }
  return days;
};

export const getMonthName = (month: number): string => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return months[month];
};

export const isDateInRange = (date: number, startDate: number | null, endDate: number | null): boolean => {
  if (!startDate || !endDate) return false;
  const s = Math.min(startDate, endDate);
  const e = Math.max(startDate, endDate);
  return date >= s && date <= e;
};

export const isStartDate = (date: number, startDate: number | null): boolean => {
  return date === startDate;
};

export const isEndDate = (date: number, endDate: number | null): boolean => {
  return date === endDate;
};

// Seasonal palette system
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SeasonConfig {
  orb1: string;
  orb2: string;
  orb3: string;
  bgGradient: string;
  bgGradientDark: string;
  accentGlow: string;
  label: string;
}

export const seasonConfigs: Record<Season, SeasonConfig> = {
  spring: {
    orb1: '#86EFAC',
    orb2: '#6EE7B7',
    orb3: '#A7F3D0',
    bgGradient: 'linear-gradient(135deg, #d1fae5, #ecfdf5, #f0fdf4)',
    bgGradientDark: 'linear-gradient(135deg, #064e3b, #065f46, #022c22)',
    accentGlow: 'rgba(52, 211, 153, 0.5)',
    label: '🌸 Spring',
  },
  summer: {
    orb1: '#FDE68A',
    orb2: '#FCA5A5',
    orb3: '#FDBA74',
    bgGradient: 'linear-gradient(135deg, #fef9c3, #fff7ed, #fef3c7)',
    bgGradientDark: 'linear-gradient(135deg, #78350f, #92400e, #451a03)',
    accentGlow: 'rgba(251, 191, 36, 0.5)',
    label: '☀️ Summer',
  },
  autumn: {
    orb1: '#FCA5A5',
    orb2: '#FDBA74',
    orb3: '#FCD34D',
    bgGradient: 'linear-gradient(135deg, #fff7ed, #fef3c7, #fdf2f8)',
    bgGradientDark: 'linear-gradient(135deg, #431407, #7c2d12, #450a0a)',
    accentGlow: 'rgba(249, 115, 22, 0.5)',
    label: '🍂 Autumn',
  },
  winter: {
    orb1: '#BAE6FD',
    orb2: '#C7D2FE',
    orb3: '#E0E7FF',
    bgGradient: 'linear-gradient(135deg, #eff6ff, #f0f9ff, #eef2ff)',
    bgGradientDark: 'linear-gradient(135deg, #0c1445, #0a1628, #1e1b4b)',
    accentGlow: 'rgba(147, 197, 253, 0.5)',
    label: '❄️ Winter',
  },
};

export const getCurrentSeason = (date: Date): Season => {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  // Northern Hemisphere dates
  if ((month === 3 && day >= 20) || (month === 4) || (month === 5) || (month === 6 && day < 21)) {
    return 'spring';
  } else if ((month === 6 && day >= 21) || (month === 7) || (month === 8) || (month === 9 && day < 23)) {
    return 'summer';
  } else if ((month === 9 && day >= 23) || (month === 10) || (month === 11) || (month === 12 && day < 21)) {
    return 'autumn';
  } else {
    return 'winter';
  }
};


