import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { CategorySummary } from '../../utils/calculations';
import { CATEGORY_COLORS, formatCurrency } from '../../utils/formatters';
import { Card } from '../ui/Card';
import { CategoryIcon } from '../common/CategoryIcon';
import { EmptyState } from '../common/EmptyState';
import { PieChart as PieIcon } from 'lucide-react';

interface CategoryBreakdownChartProps {
  categories: CategorySummary[];
  currencySymbol?: 'Rs.' | 'PKR';
  onAddExpense?: () => void;
}

export const CategoryBreakdownChart: React.FC<CategoryBreakdownChartProps> = ({
  categories,
  currencySymbol = 'Rs.',
  onAddExpense,
}) => {
  const activeCategories = categories.filter((c) => c.total > 0);
  const totalAmount = activeCategories.reduce((sum, c) => sum + c.total, 0);

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as CategorySummary;
      return (
        <div className="bg-neutral-900 border border-neutral-700/80 p-3 rounded-xl shadow-xl shadow-black/80 text-xs">
          <p className="font-semibold text-neutral-200">{data.category}</p>
          <p className="font-mono text-emerald-400 font-bold text-sm mt-0.5">
            {formatCurrency(data.total, currencySymbol)}
          </p>
          <p className="text-neutral-400 text-[11px] mt-0.5">
            {data.percentage.toFixed(1)}% of total ({data.count} items)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card variant="glass" padding="md" className="flex flex-col h-full">
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <PieIcon className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm sm:text-base font-semibold text-neutral-100">
            Category Breakdown
          </h3>
        </div>
        <p className="text-xs text-neutral-400 mt-0.5">
          Distribution across spending categories
        </p>
      </div>

      {activeCategories.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-8">
          <EmptyState
            compact
            icon={<PieIcon className="w-5 h-5 text-neutral-400" />}
            title="No category data"
            description="Start recording expenses to view category allocations."
            actionLabel="Add Expense"
            onAction={onAddExpense}
          />
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-between">
          {/* Donut Chart View */}
          <div className="h-44 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<CustomPieTooltip />} />
                <Pie
                  data={activeCategories}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={70}
                  paddingAngle={3}
                  stroke="#171717"
                  strokeWidth={2}
                >
                  {activeCategories.map((entry) => (
                    <Cell
                      key={`cell-${entry.category}`}
                      fill={CATEGORY_COLORS[entry.category]?.hex || '#737373'}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            {/* Center Donut Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] uppercase font-semibold text-neutral-500 tracking-wider">
                Total
              </span>
              <span className="text-xs font-bold font-mono tabular-nums text-neutral-200">
                {formatCurrency(totalAmount, currencySymbol)}
              </span>
            </div>
          </div>

          {/* Category Progress Bars */}
          <div className="space-y-2 mt-4 max-h-48 overflow-y-auto pr-1">
            {activeCategories.slice(0, 5).map((cat) => {
              const colorInfo = CATEGORY_COLORS[cat.category] || CATEGORY_COLORS.Other;
              return (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <CategoryIcon category={cat.category} size="sm" withBackground={false} />
                      <span className="text-neutral-300 font-medium">{cat.category}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-neutral-400 font-mono text-[11px]">
                        {cat.percentage.toFixed(0)}%
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-neutral-200">
                        {formatCurrency(cat.total, currencySymbol)}
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(cat.percentage, 100)}%`,
                        backgroundColor: colorInfo.hex,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
};
