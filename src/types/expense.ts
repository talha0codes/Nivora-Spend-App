export type Category =
  | 'Food'
  | 'Transport'
  | 'Study'
  | 'Shopping'
  | 'Bills'
  | 'Health'
  | 'Entertainment'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Study',
  'Shopping',
  'Bills',
  'Health',
  'Entertainment',
  'Other',
];

export type PaymentMethod = 'Cash' | 'Card' | 'Online' | 'Other';

export const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'Card', 'Online', 'Other'];

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  date: string; // YYYY-MM-DD
  note?: string;
  paymentMethod?: PaymentMethod;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string for LWW conflict resolution
  deletedAt?: string | null; // ISO string tombstone for cross-device sync
}

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'error' | 'unauthenticated';

export interface GoogleUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export interface CloudSyncPayload {
  version: 1;
  appId: 'smartspend';
  lastUpdated: string;
  deviceOrigin: string;
  expenses: Expense[];
  settings: {
    currencyDisplay: 'Rs.' | 'PKR';
  };
}

export type MigrationOption = 'merge' | 'keep_local' | 'start_fresh';

export type Screen = 'dashboard' | 'transactions' | 'analytics' | 'simulator' | 'settings' | 'about';

export type DateFilterOption = 'all' | 'today' | 'this_week' | 'this_month' | 'last_month' | 'custom';

export interface FilterState {
  search: string;
  category: string; // 'all' | Category
  paymentMethod: string; // 'all' | PaymentMethod
  dateRange: DateFilterOption;
  customStartDate?: string;
  customEndDate?: string;
  sortBy: 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';
}

export interface SmartInsight {
  id: string;
  type: 'increase' | 'decrease' | 'top_category' | 'large_expense' | 'unusual_day' | 'category_surge' | 'neutral';
  title: string;
  description: string;
  metric?: string;
  metricLabel?: string;
  severity: 'info' | 'warning' | 'positive';
  category?: Category;
}

export interface CurrencyConfig {
  code: 'PKR';
  symbol: 'Rs.' | 'PKR';
  position: 'prefix' | 'suffix';
}

export type ThemeMode = 'dark' | 'light' | 'system';

export interface UserSettings {
  currencyDisplay: 'Rs.' | 'PKR';
  theme: ThemeMode;
  soundEffects: boolean;
  soundVolume: 'low' | 'medium' | 'high';
}
