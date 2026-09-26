import React, { useState, useMemo } from 'react';
import { Expense, Category, CATEGORIES } from '../types/expense';
import { Card } from '../components/ui/Card';
import { formatCurrency, CATEGORY_COLORS } from '../utils/formatters';
import { calculateCategoryBreakdown, calculateMonthSpent } from '../utils/calculations';
import { CategoryIcon } from '../components/common/CategoryIcon';
import {
  Sliders,
  PiggyBank,
  TrendingDown,
  Calendar,
  Sparkles,
  ShieldAlert,
  Info,
  Layers,
  ArrowRight,
} from 'lucide-react';

interface SimulatorPageProps {
  expenses: Expense[];
  currencySymbol?: 'Rs.' | 'PKR';
}

export const SimulatorPage: React.FC<SimulatorPageProps> = ({
  expenses,
  currencySymbol = 'Rs.',
}) => {
  // Category breakdown for current month (or all time if month is small)
  const categoryBreakdown = useMemo(() => calculateCategoryBreakdown(expenses), [expenses]);
  const monthStats = useMemo(() => calculateMonthSpent(expenses, '2026-09'), [expenses]);

  // Selected Category ('all' or specific Category)
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('Food');
  // Percentage to reduce (5% to 50%)
  const [reductionPercent, setReductionPercent] = useState<number>(15);

  // Baseline calculation for simulation
  const currentBaseSpend = useMemo(() => {
    if (selectedCategory === 'all') {
      return monthStats.total > 0 ? monthStats.total : 15000;
    }
    const cat = categoryBreakdown.find((c) => c.category === selectedCategory);
    return cat ? cat.total : 0;
  }, [selectedCategory, categoryBreakdown, monthStats.total]);

  // Projected savings
  const monthlySaving = Math.round((currentBaseSpend * reductionPercent) / 100);
  const yearlySaving = monthlySaving * 12;
  const newMonthlySpend = Math.max(0, currentBaseSpend - monthlySaving);

  return (
    <div className="space-y-6 sm:space-y-8 max-w-4xl mx-auto animate-in fade-in duration-200">
      <div>
        <div className="flex items-center gap-2 text-emerald-400 mb-1">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Financial Simulation Tool
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-neutral-100 tracking-tight">
          What-If Savings Simulator
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
          Model hypothetical budget cuts to discover potential monthly and annual savings.
        </p>
      </div>

      {/* Safety Banner */}
      <div className="p-3.5 rounded-xl bg-neutral-900/60 border border-neutral-800 text-xs text-neutral-400 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <span>
          <strong className="text-neutral-200">Simulation Mode:</strong> This tool only calculates hypothetical scenarios. It will <strong className="text-neutral-200">never</strong> alter, delete, or overwrite your actual recorded transactions.
        </span>
      </div>

      {/* Main Interactive Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-2 space-y-6">
          <Card variant="glass" padding="md" className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-2">
                1. Select Category to Optimize
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedCategory === 'all'
                      ? 'border-emerald-500/80 bg-emerald-500/10 text-neutral-100'
                      : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                  }`}
                >
                  <span className="font-semibold text-xs block truncate">Total Budget</span>
                  <span className="text-[11px] font-mono text-neutral-400 block mt-0.5">
                    {formatCurrency(monthStats.total, currencySymbol)}
                  </span>
                </button>

                {CATEGORIES.map((cat) => {
                  const catData = categoryBreakdown.find((c) => c.category === cat);
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'border-emerald-500/80 bg-emerald-500/10 text-neutral-100'
                          : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                      }`}
                    >
                      <CategoryIcon category={cat} size="sm" withBackground={false} />
                      <div className="min-w-0">
                        <span className="font-semibold text-xs block truncate">{cat}</span>
                        <span className="text-[10px] font-mono text-neutral-400 block truncate">
                          {formatCurrency(catData?.total || 0, currencySymbol)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slider Control */}
            <div className="pt-2 border-t border-neutral-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  2. Target Reduction Percentage
                </label>
                <span className="font-mono text-lg font-bold text-emerald-400">
                  {reductionPercent}%
                </span>
              </div>

              <input
                type="range"
                min="5"
                max="60"
                step="5"
                value={reductionPercent}
                onChange={(e) => setReductionPercent(Number(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none"
              />

              <div className="flex justify-between text-[10px] text-neutral-500 font-mono">
                <span>5% (Conservative)</span>
                <span>25% (Moderate)</span>
                <span>50%+ (Aggressive)</span>
              </div>
            </div>

            {/* Simulation Context Comparison */}
            <div className="p-4 rounded-xl bg-neutral-950/70 border border-neutral-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Current Monthly Baseline:</span>
                <span className="font-mono font-semibold text-neutral-200">
                  {formatCurrency(currentBaseSpend, currencySymbol)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Target Adjusted Spend:</span>
                <span className="font-mono font-semibold text-sky-400">
                  {formatCurrency(newMonthlySpend, currencySymbol)}
                </span>
              </div>
              <div className="w-full h-2 bg-neutral-800 rounded-full overflow-hidden mt-1">
                <div
                  className="h-full bg-emerald-500 transition-all duration-200"
                  style={{ width: `${100 - reductionPercent}%` }}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Results Projection Card */}
        <div className="lg:col-span-1 space-y-4">
          <Card variant="glass" padding="md" className="border-emerald-500/30 bg-emerald-950/10 space-y-5">
            <div className="flex items-center gap-2 text-emerald-400">
              <PiggyBank className="w-5 h-5" />
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                Simulated Savings
              </h3>
            </div>

            {/* Monthly Saving */}
            <div className="p-4 rounded-xl bg-neutral-950/80 border border-emerald-500/20 space-y-1">
              <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                Potential Monthly Saving
              </span>
              <p className="text-2xl font-bold font-mono text-emerald-400 tabular-nums">
                {formatCurrency(monthlySaving, currencySymbol)}
              </p>
              <p className="text-[11px] text-neutral-400">
                Retained every month at {reductionPercent}% reduction
              </p>
            </div>

            {/* Yearly Saving */}
            <div className="p-4 rounded-xl bg-neutral-950/80 border border-sky-500/20 space-y-1">
              <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
                Potential Yearly Accumulation
              </span>
              <p className="text-2xl font-bold font-mono text-sky-400 tabular-nums">
                {formatCurrency(yearlySaving, currencySymbol)}
              </p>
              <p className="text-[11px] text-neutral-400">
                Compound annual impact over 12 months
              </p>
            </div>

            <div className="p-3 rounded-lg bg-neutral-900/60 border border-neutral-800 text-[11px] text-neutral-400 leading-relaxed">
              💡 By redirecting <strong className="text-neutral-200">{formatCurrency(monthlySaving, currencySymbol)}</strong> each month into an emergency fund or savings account, you can build an annual reserve of <strong className="text-neutral-200">{formatCurrency(yearlySaving, currencySymbol)}</strong>.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
