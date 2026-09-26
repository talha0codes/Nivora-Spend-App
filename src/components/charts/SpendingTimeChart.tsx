import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { DaySpending } from '../../utils/calculations';
import { formatCurrency } from '../../utils/formatters';
import { Card } from '../ui/Card';
import { EmptyState } from '../common/EmptyState';
import { TrendingUp, BarChart2 } from 'lucide-react';

interface SpendingTimeChartProps {
  data: DaySpending[];
  currencySymbol?: 'Rs.' | 'PKR';
  onAddExpense?: () => void;
}

export const SpendingTimeChart: React.FC<SpendingTimeChartProps> = ({
  data,
  currencySymbol = 'Rs.',
  onAddExpense,
}) => {
  const [range, setRange] = useState<'7' | '14'>('14');

  const filteredData = range === '7' ? data.slice(-7) : data;
  const hasSpending = filteredData.some((d) => d.total > 0);

  // Custom Dark Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const amount = payload[0].value;
      const count = payload[0].payload.count;
      return (
        <div className="bg-neutral-900 border border-neutral-700/80 p-3 rounded-xl shadow-xl shadow-black/80 text-xs">
          <p className="font-semibold text-neutral-300 mb-1">{label}</p>
          <p className="font-mono text-emerald-400 font-bold text-sm">
            {formatCurrency(amount, currencySymbol)}
          </p>
          <p className="text-neutral-500 text-[11px] mt-0.5">
            {count} transaction{count === 1 ? '' : 's'}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card variant="glass" padding="md" className="flex flex-col h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm sm:text-base font-semibold text-neutral-100">
              Spending Over Time
            </h3>
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">
            Daily expenditure trajectory in Pakistani Rupees
          </p>
        </div>

        {/* Range Selector */}
        <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800 self-start sm:self-auto">
          <button
            onClick={() => setRange('7')}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
              range === '7'
                ? 'bg-neutral-800 text-neutral-100 border border-neutral-700/50'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setRange('14')}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
              range === '14'
                ? 'bg-neutral-800 text-neutral-100 border border-neutral-700/50'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Last 14 Days
          </button>
        </div>
      </div>

      {!hasSpending ? (
        <div className="flex-1 flex items-center justify-center py-8">
          <EmptyState
            compact
            icon={<BarChart2 className="w-5 h-5 text-neutral-400" />}
            title="No spending in this timeframe"
            description="Add an expense for this date range to view your daily trend curve."
            actionLabel="Add Expense"
            onAction={onAddExpense}
          />
        </div>
      ) : (
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={filteredData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
              <XAxis
                dataKey="dayLabel"
                stroke="#737373"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#737373"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val)}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="total"
                stroke="#10B981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#spendGradient)"
                activeDot={{ r: 5, fill: '#10B981', stroke: '#052e16', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
};
