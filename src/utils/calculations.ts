import { Category, CATEGORIES, Expense, PaymentMethod } from '../types/expense';

// Reference date for the application
export const REFERENCE_DATE = new Date('2026-09-25T12:00:00Z');

export interface CategorySummary {
  category: Category;
  total: number;
  percentage: number;
  count: number;
}

export interface DaySpending {
  date: string; // YYYY-MM-DD
  dayLabel: string; // e.g. "Sep 22" or "Mon"
  total: number;
  count: number;
}

export interface MonthSpending {
  monthKey: string; // e.g. "2026-09"
  monthLabel: string; // e.g. "September 2026"
  shortLabel: string; // e.g. "Sep"
  total: number;
  count: number;
}

export interface PaymentSummary {
  method: PaymentMethod;
  total: number;
  percentage: number;
  count: number;
}

/**
 * Filter expenses within a date range [startDate, endDate] inclusive
 */
export function getExpensesInDateRange(expenses: Expense[], startDate: string, endDate: string): Expense[] {
  return expenses.filter((e) => e.date >= startDate && e.date <= endDate);
}

/**
 * Total amount spent across an array of expenses
 */
export function calculateTotalSpent(expenses: Expense[]): number {
  return expenses.reduce((sum, item) => sum + item.amount, 0);
}

/**
 * Spending for Today (default 2026-09-25)
 */
export function calculateTodaySpent(expenses: Expense[], todayStr: string = '2026-09-25'): { total: number; count: number } {
  const todayExpenses = expenses.filter((e) => e.date === todayStr);
  return {
    total: calculateTotalSpent(todayExpenses),
    count: todayExpenses.length,
  };
}

/**
 * Spending for This Month (default 2026-09)
 */
export function calculateMonthSpent(
  expenses: Expense[],
  yearMonth: string = '2026-09'
): { total: number; count: number } {
  const monthExpenses = expenses.filter((e) => e.date.startsWith(yearMonth));
  return {
    total: calculateTotalSpent(monthExpenses),
    count: monthExpenses.length,
  };
}

/**
 * Spending for Current Week (past 7 days ending today)
 */
export function calculateCurrentWeekSpent(expenses: Expense[]): { total: number; expenses: Expense[] } {
  const currentWeekDays = getDaysArray(6, 0); // 7 days: [today - 6 ... today]
  const startDate = currentWeekDays[0];
  const endDate = currentWeekDays[currentWeekDays.length - 1];
  const weekExpenses = getExpensesInDateRange(expenses, startDate, endDate);
  return {
    total: calculateTotalSpent(weekExpenses),
    expenses: weekExpenses,
  };
}

/**
 * Spending for Previous Week (7 days prior to current week)
 */
export function calculatePreviousWeekSpent(expenses: Expense[]): { total: number; expenses: Expense[] } {
  const prevWeekDays = getDaysArray(13, 7); // 7 days: [today - 13 ... today - 7]
  const startDate = prevWeekDays[0];
  const endDate = prevWeekDays[prevWeekDays.length - 1];
  const weekExpenses = getExpensesInDateRange(expenses, startDate, endDate);
  return {
    total: calculateTotalSpent(weekExpenses),
    expenses: weekExpenses,
  };
}

/**
 * Get top spending category
 */
export function calculateTopCategory(expenses: Expense[]): {
  category: Category | null;
  total: number;
  percentage: number;
} {
  if (expenses.length === 0) {
    return { category: null, total: 0, percentage: 0 };
  }

  const categoryTotals: Partial<Record<Category, number>> = {};
  let overallTotal = 0;

  for (const exp of expenses) {
    categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    overallTotal += exp.amount;
  }

  let topCategory: Category | null = null;
  let maxTotal = 0;

  for (const cat of CATEGORIES) {
    const amount = categoryTotals[cat] || 0;
    if (amount > maxTotal) {
      maxTotal = amount;
      topCategory = cat;
    }
  }

  const percentage = overallTotal > 0 ? (maxTotal / overallTotal) * 100 : 0;
  return { category: topCategory, total: maxTotal, percentage };
}

/**
 * Breakdown of expenses by category, sorted descending by total amount
 */
export function calculateCategoryBreakdown(expenses: Expense[]): CategorySummary[] {
  const overallTotal = calculateTotalSpent(expenses);
  const map: Partial<Record<Category, { total: number; count: number }>> = {};

  for (const cat of CATEGORIES) {
    map[cat] = { total: 0, count: 0 };
  }

  for (const exp of expenses) {
    const current = map[exp.category] || { total: 0, count: 0 };
    current.total += exp.amount;
    current.count += 1;
    map[exp.category] = current;
  }

  const results: CategorySummary[] = CATEGORIES.map((cat) => {
    const item = map[cat] || { total: 0, count: 0 };
    return {
      category: cat,
      total: item.total,
      percentage: overallTotal > 0 ? (item.total / overallTotal) * 100 : 0,
      count: item.count,
    };
  });

  return results.sort((a, b) => b.total - a.total);
}

/**
 * Breakdown by Payment Method
 */
export function calculatePaymentBreakdown(expenses: Expense[]): PaymentSummary[] {
  const total = calculateTotalSpent(expenses);
  const methods: PaymentMethod[] = ['Cash', 'Card', 'Online', 'Other'];
  const map: Record<PaymentMethod, { total: number; count: number }> = {
    Cash: { total: 0, count: 0 },
    Card: { total: 0, count: 0 },
    Online: { total: 0, count: 0 },
    Other: { total: 0, count: 0 },
  };

  for (const exp of expenses) {
    const method = exp.paymentMethod || 'Other';
    if (map[method]) {
      map[method].total += exp.amount;
      map[method].count += 1;
    }
  }

  return methods.map((m) => ({
    method: m,
    total: map[m].total,
    percentage: total > 0 ? (map[m].total / total) * 100 : 0,
    count: map[m].count,
  }));
}

/**
 * Daily spending aggregation for the past N days (inclusive of today)
 */
export function calculateDailySpending(expenses: Expense[], numDays: number = 14): DaySpending[] {
  const dates = getDaysArray(numDays - 1, 0); // e.g. 14 days
  const dailyMap: Record<string, { total: number; count: number }> = {};

  for (const d of dates) {
    dailyMap[d] = { total: 0, count: 0 };
  }

  for (const exp of expenses) {
    if (dailyMap[exp.date]) {
      dailyMap[exp.date].total += exp.amount;
      dailyMap[exp.date].count += 1;
    }
  }

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return dates.map((d) => {
    const [, month, day] = d.split('-').map(Number);
    return {
      date: d,
      dayLabel: `${day} ${months[month - 1]}`,
      total: dailyMap[d]?.total || 0,
      count: dailyMap[d]?.count || 0,
    };
  });
}

/**
 * Monthly spending aggregation across all recorded expenses
 */
export function calculateMonthlySpending(expenses: Expense[]): MonthSpending[] {
  const map: Record<string, { total: number; count: number }> = {};

  for (const exp of expenses) {
    const monthKey = exp.date.substring(0, 7); // YYYY-MM
    if (!map[monthKey]) {
      map[monthKey] = { total: 0, count: 0 };
    }
    map[monthKey].total += exp.amount;
    map[monthKey].count += 1;
  }

  // Ensure current and previous 2 months exist at least
  const defaultMonths = ['2026-07', '2026-08', '2026-09'];
  for (const m of defaultMonths) {
    if (!map[m]) {
      map[m] = { total: 0, count: 0 };
    }
  }

  const sortedKeys = Object.keys(map).sort();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  return sortedKeys.map((key) => {
    const [year, month] = key.split('-').map(Number);
    return {
      monthKey: key,
      monthLabel: `${monthNames[month - 1]} ${year}`,
      shortLabel: `${months[month - 1]} '${String(year).slice(-2)}`,
      total: map[key].total,
      count: map[key].count,
    };
  });
}

/**
 * Helper to generate an array of YYYY-MM-DD date strings from startDaysAgo down to endDaysAgo
 */
export function getDaysArray(startDaysAgo: number, endDaysAgo: number): string[] {
  const result: string[] = [];
  for (let i = startDaysAgo; i >= endDaysAgo; i--) {
    const d = new Date(REFERENCE_DATE);
    d.setDate(d.getDate() - i);
    result.push(d.toISOString().split('T')[0]);
  }
  return result;
}
