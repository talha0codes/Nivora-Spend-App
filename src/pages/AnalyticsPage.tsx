import React, { useState } from 'react';
import { Expense } from '../types/expense';
import {
  calculateCategoryBreakdown,
  calculateMonthlySpending,
  calculatePaymentBreakdown,
  calculateTotalSpent,
  calculateCurrentWeekSpent,
  calculatePreviousWeekSpent,
} from '../utils/calculations';
import { formatCurrency, CATEGORY_COLORS } from '../utils/formatters';
import { Card } from '../components/ui/Card';
import { CategoryIcon } from '../components/common/CategoryIcon';
import { EmptyState } from '../components/common/EmptyState';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  BarChart3,
  Calendar,
  CreditCard,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Calculator,
} from 'lucide-react';

interface AnalyticsPageProps {
  expenses: Expense[];
  currencySymbol: 'Rs.' | 'PKR';
  onOpenAddExpense: () => void;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  expenses,
  currencySymbol,
  onOpenAddExpense,
}) => {
  const [viewMode, setViewMode] = useState<'monthly' | 'categories'>('monthly');

  const totalSpent = calculateTotalSpent(expenses);
  const categories = calculateCategoryBreakdown(expenses);
  const monthlyData = calculateMonthlySpending(expenses);
  const paymentMethods = calculatePaymentBreakdown(expenses);

  const currentWeek = calculateCurrentWeekSpent(expenses);
  const prevWeek = calculatePreviousWeekSpent(expenses);
  const weekDiff = currentWeek.total - prevWeek.total;
  const weekPercent = prevWeek.total > 0 ? (weekDiff / prevWeek.total) * 100 : 0;

  // Average expense size
  const averageExpense = expenses.length > 0 ? totalSpent / expenses.length : 0;

  // Custom Dark Tooltip for Monthly Bar Chart
  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-neutral-900 border border-neutral-700/80 p-3 rounded-xl shadow-xl shadow-black/80 text-xs">
          <p className="font-semibold text-neutral-200">{data.monthLabel || label}</p>
          <p className="font-mono text-emerald-400 font-bold text-sm mt-0.5">
            {formatCurrency(payload[0].value, currencySymbol)}
          </p>
          <p className="text-neutral-400 text-[11px] mt-0.5">
            {data.count} transaction{data.count === 1 ? '' : 's'}
          </p>
        </div>
      );
    }
    return null;
  };

  if (expenses.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-neutral-100 tracking-tight">
            Spending Analytics
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
            Visual comparisons, period trends, and category distribution
          </p>
        </div>
        <EmptyState
          icon={<BarChart3 className="w-6 h-6 text-neutral-400" />}
          title="No analytics data available"
          description="Log a few expenses to generate monthly comparisons, weekly pacing, and category allocation insights."
          actionLabel="Add Expense"
          onAction={onOpenAddExpense}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-neutral-100 tracking-tight">
            Spending Analytics
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
            Multi-period comparisons, category deep dives, and payment trends
          </p>
        </div>
      </div>

      {/* Top Key Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="glass" padding="md">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Weekly Pacing</span>
            <Calendar className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono tabular-nums text-neutral-100">
              {formatCurrency(currentWeek.total, currencySymbol)}
            </span>
            {prevWeek.total > 0 && (
              <span
                className={`text-xs font-semibold flex items-center gap-0.5 ${
                  weekDiff > 0 ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {weekDiff > 0 ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                )}
                {Math.abs(weekPercent).toFixed(1)}% vs last wk
              </span>
            )}
          </div>
          <p className="text-[11px] text-neutral-400 mt-1">
            Last 7 days ({currentWeek.expenses.length} transactions)
          </p>
        </Card>

        <Card variant="glass" padding="md">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Transaction</span>
            <Calculator className="w-4 h-4 text-sky-400" />
          </div>
          <span className="text-2xl font-bold font-mono tabular-nums text-neutral-100">
            {formatCurrency(averageExpense, currencySymbol)}
          </span>
          <p className="text-[11px] text-neutral-400 mt-1">
            Mean cost per recorded purchase
          </p>
        </Card>

        <Card variant="glass" padding="md">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Categories</span>
            <Layers className="w-4 h-4 text-indigo-400" />
          </div>
          <span className="text-2xl font-bold font-mono tabular-nums text-neutral-100">
            {categories.filter((c) => c.total > 0).length} / {categories.length}
          </span>
          <p className="text-[11px] text-neutral-400 mt-1">
            Distinct spending buckets utilized
          </p>
        </Card>
      </div>

      {/* Main Chart: Monthly Trends */}
      <Card variant="default" padding="md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-base font-semibold text-neutral-100">Monthly Spending Comparison</h2>
            <p className="text-xs text-neutral-400">
              Aggregated monthly expenses in Pakistani Rupees
            </p>
          </div>
        </div>

        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
              <XAxis dataKey="shortLabel" stroke="#737373" fontSize={12} tickLine={false} />
              <YAxis
                stroke="#737373"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val)}
              />
              <Tooltip content={<CustomBarTooltip />} />
              <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {monthlyData.map((entry, index) => (
                  <Cell
                    key={`bar-${index}`}
                    fill={entry.monthKey === '2026-09' ? '#10B981' : '#3B82F6'}
                    fillOpacity={0.85}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Two Column Section: Category Deep Dive & Payment Methods */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Breakdown Table */}
        <div className="lg:col-span-2">
          <Card variant="default" padding="md" className="h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-semibold text-neutral-100">Category Comparison</h3>
                  <p className="text-xs text-neutral-400">
                    Expenditure volume and transaction count ranked by spending
                  </p>
                </div>
              </div>

              <div className="space-y-3.5">
                {categories.map((cat) => {
                  const color = CATEGORY_COLORS[cat.category] || CATEGORY_COLORS.Other;
                  const avgInCat = cat.count > 0 ? cat.total / cat.count : 0;
                  return (
                    <div key={cat.category} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <div className="flex items-center gap-2">
                          <CategoryIcon category={cat.category} size="sm" />
                          <span className="font-semibold text-neutral-200">{cat.category}</span>
                          <span className="text-[11px] text-neutral-400">
                            ({cat.count} txns · avg {formatCurrency(avgInCat, currencySymbol)})
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-neutral-400 text-xs">
                            {cat.percentage.toFixed(1)}%
                          </span>
                          <span className="font-mono tabular-nums font-bold text-neutral-100">
                            {formatCurrency(cat.total, currencySymbol)}
                          </span>
                        </div>
                      </div>

                      <div className="w-full h-2 bg-neutral-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(cat.percentage, 100)}%`,
                            backgroundColor: color.hex,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>

        {/* Payment Methods Breakdown */}
        <div className="lg:col-span-1">
          <Card variant="default" padding="md" className="h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <h3 className="text-base font-semibold text-neutral-100">Payment Channels</h3>
              </div>
              <p className="text-xs text-neutral-400 mb-4">
                Breakdown by transaction funding method
              </p>

              <div className="space-y-3">
                {paymentMethods.map((pm) => (
                  <div
                    key={pm.method}
                    className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-neutral-200">{pm.method}</span>
                      <span className="font-mono font-bold text-neutral-100">
                        {formatCurrency(pm.total, currencySymbol)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-neutral-400">
                      <span>{pm.count} entries</span>
                      <span className="font-mono">{pm.percentage.toFixed(1)}% of total</span>
                    </div>
                    <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${Math.min(pm.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
