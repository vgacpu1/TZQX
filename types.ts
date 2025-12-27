
export interface DailyEntry {
  id: string;
  date: string; // ISO string
  value: number;
}

export type AppTheme = 'emerald' | 'violet' | 'rose' | 'slate' | 'amber';

export interface InvestmentProfile {
  initialCapital: number;
  entries: DailyEntry[];
  theme?: AppTheme;
  darkMode?: boolean;
}

export interface PerformanceStats {
  currentValue: number;
  totalGain: number;
  gainPercentage: number;
  dailyChange: number;
  dailyChangePercentage: number;
}
