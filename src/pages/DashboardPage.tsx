import React from 'react';
import { Expense, Screen } from '../types/expense';
import {
  calculateCategoryBreakdown,
  calculateDailySpending,
  calculateMonthSpent,
  calculateTodaySpent,
  calculateTopCategory,
  calculateTotalSpent,
} from '../utils/calculations';
import { generateSmartInsights } from '../utils/insights';
import { formatCurrency } from '../utils/formatters';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { SpendingTimeChart } from '../components/charts/SpendingTimeChart';
import { CategoryBreakdownChart } from '../components/charts/CategoryBreakdownChart';
import { SmartInsightsCard } from '../components/insights/SmartInsightsCard';
import { SpendingStoryCard } from '../components/insights/SpendingStoryCard';
import { ExpenseRow } from '../components/expense/ExpenseRow';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { EmptyState } from '../components/common/EmptyState';
import {
  Wallet,
  CalendarDays,
  CalendarRange,
  Crown,
  ArrowRight,
  Receipt,
} from 'lucide-react';

interface DashboardPageProps {
  expenses: Expense[];
  onNavigate: (screen: Screen) => void;
  onOpenAddExpense: () => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expense: Expense) => void;
  currencySymbol: 'Rs.' | 'PKR';
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  expenses,
  onNavigate,
  onOpenAddExpense,
  onEditExpense,
  onDeleteExpense,
  currencySymbol,
}) => {
  // 1. Calculations for KPIs
  const totalSpent = calculateTotalSpent(expenses);
  const todayStats = calculateTodaySpent(expenses);
  const monthStats = calculateMonthSpent(expenses);
  const topCategoryInfo = calculateTopCategory(expenses);

  // 2. Chart aggregations
  const dailySpending = calculateDailySpending(expenses, 14);
  const categoryBreakdown = calculateCategoryBreakdown(expenses);
  const smartInsights = generateSmartInsights(expenses, currencySymbol);

  // 3. Recent 5 transactions
  const recentTransactions = [...expenses]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.id.localeCompare(a.id))
    .slice(0, 5);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* 4 Summary Cards (Section 7) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Spent */}
        <Card variant="glass" padding="md" className="group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Total Spent
            </span>
            <div className="p-2 rounded-xl bg-neutral-800/80 text-emerald-400 border border-neutral-700/50">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-neutral-100 tracking-tight">
              {formatCurrency(totalSpent, currencySymbol)}
            </span>
            <p className="text-xs text-neutral-400 mt-1">
              Across {expenses.length} recorded expense{expenses.length === 1 ? '' : 's'}
            </p>
          </div>
        </Card>

        {/* Card 2: Today */}
        <Card variant="glass" padding="md" className="group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Today
            </span>
            <div className="p-2 rounded-xl bg-neutral-800/80 text-sky-400 border border-neutral-700/50">
              <CalendarDays className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-neutral-100 tracking-tight">
              {formatCurrency(todayStats.total, currencySymbol)}
            </span>
            <p className="text-xs text-neutral-400 mt-1">
              {todayStats.count} transaction{todayStats.count === 1 ? '' : 's'} today
            </p>
          </div>
        </Card>

        {/* Card 3: This Month */}
        <Card variant="glass" padding="md" className="group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              This Month
            </span>
            <div className="p-2 rounded-xl bg-neutral-800/80 text-indigo-400 border border-neutral-700/50">
              <CalendarRange className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-neutral-100 tracking-tight">
              {formatCurrency(monthStats.total, currencySymbol)}
            </span>
            <p className="text-xs text-neutral-400 mt-1">
              September 2026 ({monthStats.count} entries)
            </p>
          </div>
        </Card>

        {/* Card 4: Top Category */}
        <Card variant="glass" padding="md" className="group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Top Category
            </span>
            <div className="p-2 rounded-xl bg-neutral-800/80 text-amber-400 border border-neutral-700/50">
              <Crown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            {topCategoryInfo.category ? (
              <div>
                <div className="flex items-center gap-2">
                  <CategoryIcon category={topCategoryInfo.category} size="sm" withBackground={false} />
                  <span className="text-xl sm:text-2xl font-bold text-neutral-100 truncate">
                    {topCategoryInfo.category}
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-1 font-mono tabular-nums">
                  {formatCurrency(topCategoryInfo.total, currencySymbol)} (
                  {topCategoryInfo.percentage.toFixed(0)}% of total)
                </p>
              </div>
            ) : (
              <div>
                <span className="text-xl sm:text-2xl font-bold text-neutral-500">None yet</span>
                <p className="text-xs text-neutral-400 mt-1">No recorded expenses</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Visual Analytics Charts Section (Two columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SpendingTimeChart
            data={dailySpending}
            currencySymbol={currencySymbol}
            onAddExpense={onOpenAddExpense}
          />
        </div>
        <div className="lg:col-span-1">
          <CategoryBreakdownChart
            categories={categoryBreakdown}
            currencySymbol={currencySymbol}
            onAddExpense={onOpenAddExpense}
          />
        </div>
      </div>

      {/* Spending Story Narrative (Section 6) */}
      <SpendingStoryCard expenses={expenses} currencySymbol={currencySymbol} />

      {/* Smart Insights Section (Section 8) */}
      <SmartInsightsCard insights={smartInsights} />

      {/* Recent Transactions Section */}
      <Card variant="default" padding="md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-neutral-100">Recent Transactions</h3>
            <p className="text-xs text-neutral-400">Latest expense entries saved to localStorage</p>
          </div>
          {expenses.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('transactions')}
              className="text-xs text-emerald-400 hover:text-emerald-300"
            >
              <span>View All ({expenses.length})</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          )}
        </div>

        {recentTransactions.length === 0 ? (
          <EmptyState
            icon={<Receipt className="w-6 h-6 text-neutral-400" />}
            title="No transactions logged yet"
            description="Record your first expense such as lunch, bus fare, or groceries to populate your SmartSpend dashboard."
            actionLabel="Add Expense"
            onAction={onOpenAddExpense}
          />
        ) : (
          <div className="divide-y divide-neutral-850">
            {recentTransactions.map((expense) => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                onEdit={onEditExpense}
                onDelete={onDeleteExpense}
                currencySymbol={currencySymbol}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
