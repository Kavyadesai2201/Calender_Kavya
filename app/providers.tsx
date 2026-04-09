'use client';

import { SeasonProvider } from '@/app/lib/useSeasonalTheme';
import { ReactNode } from 'react';

export function RootProvider({ children }: { children: ReactNode }) {
  return <SeasonProvider>{children}</SeasonProvider>;
}
