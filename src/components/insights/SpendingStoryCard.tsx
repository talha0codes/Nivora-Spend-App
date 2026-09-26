import React from 'react';
import { Expense } from '../../types/expense';
import { Card } from '../ui/Card';
import { formatCurrency } from '../../utils/formatters';
import {
  calculateMonthSpent,
  calculateTopCategory,
  calculateTotalSpent,
  calculateCurrentWeekSpent,
  calculatePreviousWeekSpent,
} from '../../utils/calculations';
import { Sparkles, BookOpen, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';

interface SpendingStoryCardProps {
  expenses: Expense[];
  currencySymbol?: 'Rs.' | 'PKR';
}

export const SpendingStoryCard: React.FC<SpendingStoryCardProps> = ({
  expenses,
  currencySymbol = 'Rs.',
}) => {
  // If fewer than 2 expenses, deterministic insufficient data fallback
  if (expenses.length < 2) {
    return (
      <Card variant="glass" padding="md" className="border-indigo-500/20 bg-indigo-950/10">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
            <BookOpen className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-semibold text-neutral-200">Spending Story</h3>
        </div>
        <p className="text-xs text-neutral-400 leading-relaxed">
          Not enough data yet to generate a meaningful spending story. Log a few more expenses to unlock your financial narrative.
        </p>
      </Card>
    );
  }

  // 1. Month spending
  const monthData = calculateMonthSpent(expenses, '2026-09');
  const prevMonthData = calculateMonthSpent(expenses, '2026-08');

  // 2. Month-over-month comparison
  let momStory = '';
  let momTrend: 'up' | 'down' | 'neutral' = 'neutral';
  if (prevMonthData.total > 0 && monthData.total > 0) {
    const diff = monthData.total - prevMonthData.total;
    const pct = Math.abs((diff / prevMonthData.total) * 100).toFixed(0);
    if (diff > 0) {
      momStory = `Your spending increased ${pct}% compared with last month.`;
      momTrend = 'up';
    } else if (diff < 0) {
      momStory = `Your spending decreased ${pct}% compared with last month.`;
      momTrend = 'down';
    } else {
      momStory = 'Your spending remained identical to last month.';
    }
  }

  // 3. Top category
  const topCat = calculateTopCategory(expenses);
  const topCategoryStory = topCat.category
    ? `${topCat.category} was your largest spending category (${topCat.percentage.toFixed(0)}% of total).`
    : '';

  // 4. Largest single expense
  let maxExpense: Expense | null = null;
  for (const e of expenses) {
    if (!maxExpense || e.amount > maxExpense.amount) {
      maxExpense = e;
    }
  }
  const largestExpenseStory = maxExpense
    ? `Your largest single expense was ${formatCurrency(maxExpense.amount, currencySymbol)}${
        maxExpense.note ? ` for "${maxExpense.note}"` : ''
      }.`
    : '';

  // 5. Total volume
  const totalSpent = calculateTotalSpent(expenses);

  return (
    <Card variant="glass" padding="md" className="border-indigo-500/30 bg-gradient-to-br from-indigo-950/20 via-neutral-900/60 to-neutral-900/40 relative overflow-hidden group">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-neutral-100 flex items-center gap-1.5">
              <span>Spending Story</span>
              <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                September 2026
              </span>
            </h3>
            <p className="text-[11px] text-neutral-400">
              Deterministic data narrative from your actual expense history
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
        {/* Story Point 1: Monthly Total */}
        <div className="p-3.5 rounded-xl bg-neutral-950/60 border border-neutral-800/80 space-y-1">
          <span className="text-[11px] font-medium text-neutral-400 block uppercase tracking-wider">
            Monthly Overview
          </span>
          <p className="text-xs sm:text-sm text-neutral-200 font-medium leading-relaxed">
            This month you spent{' '}
            <strong className="text-emerald-400 font-bold font-mono">
              {formatCurrency(monthData.total, currencySymbol)}
            </strong>{' '}
            across {monthData.count} transactions.
          </p>
          {momStory && (
            <p className="text-[11px] text-neutral-400 pt-1 flex items-center gap-1">
              {momTrend === 'up' ? (
                <TrendingUp className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              ) : momTrend === 'down' ? (
                <TrendingDown className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : null}
              <span>{momStory}</span>
            </p>
          )}
        </div>

        {/* Story Point 2: Category Dominance */}
        <div className="p-3.5 rounded-xl bg-neutral-950/60 border border-neutral-800/80 space-y-1">
          <span className="text-[11px] font-medium text-neutral-400 block uppercase tracking-wider">
            Category Lead
          </span>
          <p className="text-xs sm:text-sm text-neutral-200 font-medium leading-relaxed">
            {topCategoryStory}
          </p>
          {topCat.total > 0 && (
            <p className="text-[11px] text-neutral-400 pt-1 font-mono">
              Total category spend: {formatCurrency(topCat.total, currencySymbol)}
            </p>
          )}
        </div>

        {/* Story Point 3: Peak Transaction */}
        <div className="p-3.5 rounded-xl bg-neutral-950/60 border border-neutral-800/80 space-y-1">
          <span className="text-[11px] font-medium text-neutral-400 block uppercase tracking-wider">
            Single Outlay Peak
          </span>
          <p className="text-xs sm:text-sm text-neutral-200 font-medium leading-relaxed">
            {largestExpenseStory}
          </p>
          {maxExpense && (
            <p className="text-[11px] text-neutral-400 pt-1">
              Recorded on {maxExpense.date} in {maxExpense.category}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
};
