import { Expense, SmartInsight } from '../types/expense';
import {
  calculateCategoryBreakdown,
  calculateCurrentWeekSpent,
  calculatePreviousWeekSpent,
  calculateTotalSpent,
  getExpensesInDateRange,
  getDaysArray,
} from './calculations';
import { formatCurrency } from './formatters';

/**
 * Generate deterministic Smart Insights based on stored expenses data.
 * Every insight includes underlying numbers and descriptive, objective findings.
 */
export function generateSmartInsights(
  expenses: Expense[],
  currencySymbol: 'Rs.' | 'PKR' = 'Rs.'
): SmartInsight[] {
  // If fewer than 2 expenses or no expenses, return helpful insufficient data state
  if (!expenses || expenses.length === 0) {
    return [
      {
        id: 'insight-empty',
        type: 'neutral',
        title: 'More Data Needed',
        description:
          'Log your personal expenses to start seeing automated spending trends, week-over-week comparisons, and category highlights.',
        severity: 'info',
      },
    ];
  }

  if (expenses.length < 3) {
    return [
      {
        id: 'insight-few',
        type: 'neutral',
        title: 'Building Your Spending Baseline',
        description: `You have logged ${expenses.length} transaction${
          expenses.length === 1 ? '' : 's'
        } totaling ${formatCurrency(
          calculateTotalSpent(expenses),
          currencySymbol
        )}. SmartSpend needs at least 3 transactions across multiple days to detect spending fluctuations and high-spending days.`,
        metric: `${expenses.length}/3 entries`,
        metricLabel: 'Baseline progress',
        severity: 'info',
      },
    ];
  }

  const insights: SmartInsight[] = [];

  // 1. Week-over-Week Comparison
  const currentWeek = calculateCurrentWeekSpent(expenses);
  const prevWeek = calculatePreviousWeekSpent(expenses);

  if (currentWeek.total > 0 && prevWeek.total > 0) {
    const diff = currentWeek.total - prevWeek.total;
    const percentChange = ((diff) / prevWeek.total) * 100;
    const absDiff = Math.abs(diff);

    if (diff > 0) {
      insights.push({
        id: 'insight-wow-increase',
        type: 'increase',
        title: 'Spending Increased Week-over-Week',
        description: `You spent ${formatCurrency(currentWeek.total, currencySymbol)} this past week compared to ${formatCurrency(
          prevWeek.total,
          currencySymbol
        )} the previous week—an increase of ${formatCurrency(absDiff, currencySymbol)} (+${percentChange.toFixed(1)}%).`,
        metric: `+${percentChange.toFixed(1)}%`,
        metricLabel: 'vs prior 7 days',
        severity: 'warning',
      });
    } else if (diff < 0) {
      insights.push({
        id: 'insight-wow-decrease',
        type: 'decrease',
        title: 'Spending Decreased Week-over-Week',
        description: `Great pacing! You spent ${formatCurrency(currentWeek.total, currencySymbol)} over the last 7 days compared to ${formatCurrency(
          prevWeek.total,
          currencySymbol
        )} the week prior, down by ${formatCurrency(absDiff, currencySymbol)} (${percentChange.toFixed(1)}%).`,
        metric: `${percentChange.toFixed(1)}%`,
        metricLabel: 'vs prior 7 days',
        severity: 'positive',
      });
    } else {
      insights.push({
        id: 'insight-wow-flat',
        type: 'neutral',
        title: 'Steady Weekly Spending',
        description: `Your spending this week matches your previous 7 days exactly at ${formatCurrency(
          currentWeek.total,
          currencySymbol
        )}.`,
        metric: '0.0%',
        metricLabel: 'weekly change',
        severity: 'info',
      });
    }
  } else if (currentWeek.total > 0 && prevWeek.total === 0) {
    insights.push({
      id: 'insight-wow-new',
      type: 'neutral',
      title: 'Active Weekly Pace',
      description: `You have recorded ${formatCurrency(
        currentWeek.total,
        currencySymbol
      )} in expenses over the current 7-day period. Keep logging to compare with upcoming weeks.`,
      metric: formatCurrency(currentWeek.total, currencySymbol),
      metricLabel: 'Past 7 days total',
      severity: 'info',
    });
  }

  // 2. Highest Spending Category
  const categoryBreakdown = calculateCategoryBreakdown(expenses).filter((c) => c.total > 0);
  if (categoryBreakdown.length > 0) {
    const top = categoryBreakdown[0];
    const totalSpent = calculateTotalSpent(expenses);
    insights.push({
      id: 'insight-top-category',
      type: 'top_category',
      title: `Top Spending Category: ${top.category}`,
      description: `${top.category} is your largest expense category at ${formatCurrency(
        top.total,
        currencySymbol
      )}, accounting for ${top.percentage.toFixed(1)}% of your total recorded spending across ${top.count} transaction${
        top.count === 1 ? '' : 's'
      }.`,
      metric: `${top.percentage.toFixed(0)}%`,
      metricLabel: 'of all expenses',
      severity: top.percentage > 45 ? 'warning' : 'info',
      category: top.category,
    });
  }

  // 3. Largest Single Expense
  const sortedByAmount = [...expenses].sort((a, b) => b.amount - a.amount);
  if (sortedByAmount.length > 0) {
    const largest = sortedByAmount[0];
    const totalSpent = calculateTotalSpent(expenses);
    const proportion = (largest.amount / totalSpent) * 100;

    insights.push({
      id: 'insight-largest-expense',
      type: 'large_expense',
      title: `Largest Single Expense: ${formatCurrency(largest.amount, currencySymbol)}`,
      description: `Your highest recorded single expense was ${formatCurrency(largest.amount, currencySymbol)} for ${
        largest.category
      }${largest.note ? ` ("${largest.note}")` : ''} on ${largest.date}. This single item represents ${proportion.toFixed(
        1
      )}% of your overall spending.`,
      metric: formatCurrency(largest.amount, currencySymbol),
      metricLabel: `${largest.category}`,
      severity: 'info',
      category: largest.category,
    });
  }

  // 4. Category with Substantially Higher Spending Than Previous Comparable Period
  // Compare recent 14 days vs prior 14 days by category
  const recent14Days = getDaysArray(13, 0);
  const prior14Days = getDaysArray(27, 14);

  const recentExpenses = getExpensesInDateRange(expenses, recent14Days[0], recent14Days[recent14Days.length - 1]);
  const priorExpenses = getExpensesInDateRange(expenses, prior14Days[0], prior14Days[prior14Days.length - 1]);

  if (recentExpenses.length > 0 && priorExpenses.length > 0) {
    const recentCatBreakdown = calculateCategoryBreakdown(recentExpenses);
    const priorCatBreakdown = calculateCategoryBreakdown(priorExpenses);

    let maxSurgeCategory: string | null = null;
    let maxSurgeDelta = 0;
    let maxSurgePercent = 0;
    let recentCatAmount = 0;
    let priorCatAmount = 0;

    for (const rCat of recentCatBreakdown) {
      if (rCat.total === 0) continue;
      const pCat = priorCatBreakdown.find((p) => p.category === rCat.category);
      const priorTotal = pCat ? pCat.total : 0;

      if (priorTotal > 0) {
        const delta = rCat.total - priorTotal;
        const percent = (delta / priorTotal) * 100;
        // Surge threshold: spending grew by at least 40% and by at least Rs. 1,000
        if (delta >= 1000 && percent >= 40 && delta > maxSurgeDelta) {
          maxSurgeDelta = delta;
          maxSurgePercent = percent;
          maxSurgeCategory = rCat.category;
          recentCatAmount = rCat.total;
          priorCatAmount = priorTotal;
        }
      } else if (rCat.total >= 2500) {
        // Category had 0 in prior 14 days and high in recent
        if (rCat.total > maxSurgeDelta) {
          maxSurgeDelta = rCat.total;
          maxSurgePercent = 100;
          maxSurgeCategory = rCat.category;
          recentCatAmount = rCat.total;
          priorCatAmount = 0;
        }
      }
    }

    if (maxSurgeCategory) {
      insights.push({
        id: 'insight-category-surge',
        type: 'category_surge',
        title: `Spike in ${maxSurgeCategory} Spending`,
        description: `${maxSurgeCategory} spending surged to ${formatCurrency(
          recentCatAmount,
          currencySymbol
        )} over the last 14 days (up from ${formatCurrency(
          priorCatAmount,
          currencySymbol
        )} in the prior 14-day window, a +${maxSurgePercent.toFixed(0)}% jump).`,
        metric: `+${maxSurgePercent.toFixed(0)}%`,
        metricLabel: `${maxSurgeCategory} surge`,
        severity: 'warning',
      });
    }
  }

  // 5. Unusually High Spending Days Relative to User's Recent Average
  // Look at daily spending over the last 30 days
  const last30Days = getDaysArray(29, 0);
  const dailyTotals: Record<string, { total: number; expenses: Expense[] }> = {};
  for (const d of last30Days) {
    dailyTotals[d] = { total: 0, expenses: [] };
  }

  let total30Day = 0;
  let activeDaysCount = 0;

  for (const exp of expenses) {
    if (dailyTotals[exp.date]) {
      dailyTotals[exp.date].total += exp.amount;
      dailyTotals[exp.date].expenses.push(exp);
      total30Day += exp.amount;
    }
  }

  for (const d of last30Days) {
    if (dailyTotals[d].total > 0) {
      activeDaysCount++;
    }
  }

  if (activeDaysCount >= 3 && total30Day > 0) {
    const dailyAverage = total30Day / 30; // average daily spend
    let maxHighDayDate: string | null = null;
    let maxHighDayTotal = 0;

    for (const d of last30Days) {
      const dayTotal = dailyTotals[d].total;
      // High day threshold: > 2.0x 30-day average and at least Rs. 2,000
      if (dayTotal >= 2000 && dayTotal >= dailyAverage * 2.0) {
        if (dayTotal > maxHighDayTotal) {
          maxHighDayTotal = dayTotal;
          maxHighDayDate = d;
        }
      }
    }

    if (maxHighDayDate && maxHighDayTotal > 0) {
      const multiplier = (maxHighDayTotal / dailyAverage).toFixed(1);
      insights.push({
        id: 'insight-unusual-day',
        type: 'unusual_day',
        title: `Unusually High Spending Day`,
        description: `On ${maxHighDayDate}, spending peaked at ${formatCurrency(
          maxHighDayTotal,
          currencySymbol
        )}, which is ${multiplier}× your 30-day daily average of ${formatCurrency(
          Math.round(dailyAverage),
          currencySymbol
        )}/day.`,
        metric: `${multiplier}× avg`,
        metricLabel: 'peak day ratio',
        severity: 'warning',
      });
    }
  }

  return insights;
}
