import { Category } from '../types/expense';

/**
 * Format currency amount with commas and chosen currency symbol.
 * Default is Pakistani Rupee (Rs. / PKR).
 */
export function formatCurrency(amount: number, symbol: 'Rs.' | 'PKR' = 'Rs.'): string {
  const rounded = Math.round(amount);
  const formattedNumber = new Intl.NumberFormat('en-PK').format(rounded);
  return `${symbol} ${formattedNumber}`;
}

/**
 * Human friendly date formatter (Today, Yesterday, or 25 Sep 2026)
 */
export function formatRelativeDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;

  const targetDate = new Date(year, month - 1, day);
  // Using 2026-09-25 reference
  const today = new Date(2026, 8, 25);
  const diffTime = today.getTime() - targetDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays === -1) return 'Tomorrow';

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${day} ${months[month - 1]} ${year}`;
}

/**
 * Standard short date string: 'Sep 25, 2026'
 */
export function formatStandardDate(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[month - 1]} ${day}, ${year}`;
}

/**
 * Percentage difference formatter with explicit sign and single decimal
 */
export function formatPercentageChange(percent: number): string {
  const sign = percent > 0 ? '+' : '';
  return `${sign}${percent.toFixed(1)}%`;
}

/**
 * Curated domain colors for each expense category (accessible, restrained, premium)
 */
export const CATEGORY_COLORS: Record<Category, { bg: string; text: string; hex: string; border: string }> = {
  Food: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    hex: '#10B981',
    border: 'border-emerald-500/20',
  },
  Transport: {
    bg: 'bg-sky-500/10',
    text: 'text-sky-400',
    hex: '#0284C7',
    border: 'border-sky-500/20',
  },
  Study: {
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-400',
    hex: '#6366F1',
    border: 'border-indigo-500/20',
  },
  Shopping: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    hex: '#F59E0B',
    border: 'border-amber-500/20',
  },
  Bills: {
    bg: 'bg-rose-500/10',
    text: 'text-rose-400',
    hex: '#F43F5E',
    border: 'border-rose-500/20',
  },
  Health: {
    bg: 'bg-teal-500/10',
    text: 'text-teal-400',
    hex: '#14B8A6',
    border: 'border-teal-500/20',
  },
  Entertainment: {
    bg: 'bg-purple-500/10',
    text: 'text-purple-400',
    hex: '#A855F7',
    border: 'border-purple-500/20',
  },
  Other: {
    bg: 'bg-neutral-500/10',
    text: 'text-neutral-400',
    hex: '#737373',
    border: 'border-neutral-500/20',
  },
};
