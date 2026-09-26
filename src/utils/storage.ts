import { Expense, UserSettings } from '../types/expense';
import { SAMPLE_NORMAL, SAMPLE_EMPTY, SAMPLE_SMALL, SAMPLE_LARGE } from '../data/sampleData';

const EXPENSES_STORAGE_KEY = 'smartspend_expenses_v1';
const SETTINGS_STORAGE_KEY = 'smartspend_settings_v1';
const HAS_INITIALIZED_KEY = 'smartspend_initialized_v1';
const PRE_AUTH_BACKUP_KEY = 'smartspend_backup_pre_auth';

export const DEFAULT_SETTINGS: UserSettings = {
  currencyDisplay: 'Rs.',
  theme: 'dark',
  soundEffects: false,
  soundVolume: 'medium',
};

/**
 * Filter out tombstoned (deleted) records for active UI presentation.
 */
export function getActiveExpenses(expenses: Expense[]): Expense[] {
  return expenses.filter((e) => !e.deletedAt);
}

/**
 * Normalize an expense record to ensure it has valid updatedAt and deletedAt fields.
 */
export function normalizeExpense(e: any): Expense {
  const now = new Date().toISOString();
  return {
    ...e,
    updatedAt: e.updatedAt || e.createdAt || now,
    deletedAt: e.deletedAt || null,
  };
}

/**
 * Load expenses from localStorage.
 * Seeds with normal dataset on first fresh visit so portfolio reviewers immediately see rich data.
 */
export function loadExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
    const hasInitialized = localStorage.getItem(HAS_INITIALIZED_KEY);

    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeExpense);
      }
    }

    if (!hasInitialized) {
      // First visit: Seed normal portfolio dataset
      saveExpenses(SAMPLE_NORMAL);
      localStorage.setItem(HAS_INITIALIZED_KEY, 'true');
      return SAMPLE_NORMAL;
    }

    return [];
  } catch (err) {
    console.error('Error loading expenses from localStorage', err);
    return [];
  }
}

/**
 * Persist expenses list to localStorage.
 */
export function saveExpenses(expenses: Expense[]): void {
  try {
    localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
  } catch (err) {
    console.error('Error saving expenses to localStorage', err);
  }
}

/**
 * Per-user cache key for authenticated accounts.
 */
export function getUserCacheKey(uid: string): string {
  return `smartspend_cache_${uid}_v1`;
}

/**
 * Load cached expenses for a specific authenticated user.
 */
export function loadUserCache(uid: string): Expense[] | null {
  try {
    const raw = localStorage.getItem(getUserCacheKey(uid));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeExpense);
      }
    }
  } catch (err) {
    console.error('Error reading user cache', err);
  }
  return null;
}

/**
 * Save cached expenses for a specific authenticated user.
 */
export function saveUserCache(uid: string, expenses: Expense[]): void {
  try {
    localStorage.setItem(getUserCacheKey(uid), JSON.stringify(expenses));
  } catch (err) {
    console.error('Error writing user cache', err);
  }
}

/**
 * Clear cached data for a specific user upon explicit request.
 */
export function clearUserCache(uid: string): void {
  localStorage.removeItem(getUserCacheKey(uid));
}

/**
 * Migration helper: Check if there are legacy unauthenticated expenses in localStorage.
 */
export function hasUnauthenticatedExpenses(): boolean {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0;
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * Migration helper: Get unauthenticated expenses.
 */
export function getUnauthenticatedExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeExpense);
      }
    }
  } catch (err) {
    console.error('Error reading unauthenticated expenses', err);
  }
  return [];
}

/**
 * Migration safety net: Create a safe non-ephemeral backup of unauthenticated data in localStorage
 * before beginning any cloud migration.
 */
export function backupUnauthenticatedExpenses(): void {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (raw) {
      localStorage.setItem(PRE_AUTH_BACKUP_KEY, raw);
    }
  } catch (err) {
    console.error('Failed to create pre-auth backup', err);
  }
}

/**
 * Migration completion: Clear unauthenticated expenses only AFTER verified cloud upload.
 */
export function clearUnauthenticatedExpenses(): void {
  localStorage.removeItem(EXPENSES_STORAGE_KEY);
}

/**
 * Add a single expense.
 */
export function addExpenseRecord(
  expenseData: Omit<Expense, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>,
  currentExpenses: Expense[]
): { updatedList: Expense[]; newExpense: Expense } {
  const now = new Date().toISOString();
  const newExpense: Expense = {
    ...expenseData,
    id: `exp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  const updatedList = [newExpense, ...currentExpenses];
  saveExpenses(updatedList);
  return { updatedList, newExpense };
}

/**
 * Update an existing expense.
 */
export function updateExpenseRecord(updated: Expense, currentExpenses: Expense[]): Expense[] {
  const now = new Date().toISOString();
  const recordWithTimestamp: Expense = {
    ...updated,
    updatedAt: now,
    deletedAt: null,
  };
  const updatedList = currentExpenses.map((item) =>
    item.id === updated.id ? recordWithTimestamp : item
  );
  saveExpenses(updatedList);
  return updatedList;
}

/**
 * Delete an expense by ID using a tombstone.
 * Setting deletedAt and updatedAt allows sync engines across multiple devices
 * to know this record was explicitly deleted rather than re-inserting it from an older device.
 */
export function deleteExpenseRecord(id: string, currentExpenses: Expense[]): Expense[] {
  const now = new Date().toISOString();
  const updatedList = currentExpenses.map((item) => {
    if (item.id === id) {
      return {
        ...item,
        deletedAt: now,
        updatedAt: now,
      };
    }
    return item;
  });
  saveExpenses(updatedList);
  return updatedList;
}

/**
 * Wipe all expense data.
 */
export function clearAllStorageData(): void {
  localStorage.removeItem(EXPENSES_STORAGE_KEY);
  localStorage.setItem(HAS_INITIALIZED_KEY, 'true');
}

/**
 * Load user settings.
 */
export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Error loading settings', e);
  }
  return DEFAULT_SETTINGS;
}

/**
 * Save user settings.
 */
export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving settings', e);
  }
}

/**
 * Seed dataset for testing and portfolio evaluation (empty, small, normal, large).
 */
export function seedDataset(type: 'empty' | 'small' | 'normal' | 'large'): Expense[] {
  let dataset: Expense[] = [];
  switch (type) {
    case 'empty':
      dataset = SAMPLE_EMPTY;
      break;
    case 'small':
      dataset = SAMPLE_SMALL;
      break;
    case 'normal':
      dataset = SAMPLE_NORMAL;
      break;
    case 'large':
      dataset = SAMPLE_LARGE;
      break;
  }
  saveExpenses(dataset);
  return dataset;
}

/**
 * Export expenses as JSON file.
 */
export function exportExpensesJson(expenses: Expense[]): void {
  const activeOnly = getActiveExpenses(expenses);
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(activeOnly, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `smartspend_backup_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

/**
 * Export expenses as CSV file.
 */
export function exportExpensesCsv(expenses: Expense[]): void {
  const activeOnly = getActiveExpenses(expenses);
  const headers = ['ID', 'Date', 'Category', 'Amount', 'Payment Method', 'Note', 'Created At'];
  const rows = activeOnly.map((e) => [
    e.id,
    e.date,
    e.category,
    e.amount.toString(),
    e.paymentMethod || 'Other',
    `"${(e.note || '').replace(/"/g, '""')}"`,
    e.createdAt,
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `smartspend_report_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * Import expenses from JSON string.
 */
export function parseAndValidateImportJson(jsonText: string): Expense[] {
  const parsed = JSON.parse(jsonText);
  if (!Array.isArray(parsed)) {
    throw new Error('Invalid JSON format: Expected an array of expenses.');
  }

  const now = new Date().toISOString();

  // Validate each item structure
  const validExpenses: Expense[] = parsed.map((item, idx) => {
    if (!item.amount || typeof item.amount !== 'number' || item.amount <= 0) {
      throw new Error(`Item at row ${idx + 1} has an invalid amount.`);
    }
    if (!item.date || typeof item.date !== 'string') {
      throw new Error(`Item at row ${idx + 1} has an invalid date.`);
    }
    if (!item.category) {
      throw new Error(`Item at row ${idx + 1} is missing a category.`);
    }

    return {
      id: item.id || `exp-import-${Date.now()}-${idx}`,
      amount: Number(item.amount),
      category: item.category,
      date: item.date,
      note: item.note || '',
      paymentMethod: item.paymentMethod || 'Cash',
      createdAt: item.createdAt || now,
      updatedAt: item.updatedAt || now,
      deletedAt: item.deletedAt || null,
    };
  });

  return validExpenses;
}
