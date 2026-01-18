
export type Language = 'en' | 'de' | 'es' | 'fr' | 'it';
export type Plan = 'Bronze' | 'Silver' | 'Gold';
export type Currency = 'USD' | 'EUR' | 'CHF' | 'GBP';
export type Impact = 'Low' | 'Medium' | 'High';
export type AppTheme = 'OLED' | 'Midnight' | 'Slate';
export type AccentColor = 'cyan' | 'emerald' | 'ruby' | 'amber' | 'violet';

export interface UserAccount {
  id: string;
  name: string;
  initialBalance: number;
  currency: Currency;
  createdAt: string;
}

export interface Trade {
  id: string;
  accountId: string;
  date: string;
  symbol: string;
  market: 'Forex' | 'Index' | 'Crypto' | 'Metals';
  type: 'Long' | 'Short';
  result: 'WIN' | 'LOSE';
  entryPrice?: number;
  exitPrice?: number;
  profit: number;
  percentage: number;
  chartImage?: string;
  signals: string[];
  ratings: {
    positives: string[];
    negatives: string[];
  };
  notes: {
    perfect: string;
    good: string;
    wrong: string;
    improve: string;
  };
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Checklist {
  id: string;
  accountId: string;
  title: string;
  items: ChecklistItem[];
}

export interface AppState {
  isAuthenticated: boolean;
  isOnboardingComplete: boolean;
  user: {
    email?: string;
    name: string; 
    username?: string; 
    plan: Plan;
    expiryDate: string;
    language: Language;
    timezone: string;
    theme: AppTheme;
    accentColor: AccentColor;
    animationsEnabled: boolean;
    privacyMode: boolean;
    subscriptionInterval?: 'Monthly' | '3-Monthly' | 'Yearly';
    isDemo?: boolean;
  };
  accounts: UserAccount[];
  activeAccountId: string;
  trades: Trade[];
  checklists: Checklist[];
}
