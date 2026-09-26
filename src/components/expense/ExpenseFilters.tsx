import React from 'react';
import { CATEGORIES, FilterState, PAYMENT_METHODS } from '../../types/expense';
import { Search, X, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

interface ExpenseFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onReset: () => void;
}

export const ExpenseFilters: React.FC<ExpenseFiltersProps> = ({
  filters,
  onChange,
  onReset,
}) => {
  const hasActiveFilters =
    filters.search !== '' ||
    filters.category !== 'all' ||
    filters.paymentMethod !== 'all' ||
    filters.dateRange !== 'all' ||
    filters.sortBy !== 'date_desc';

  return (
    <div className="space-y-3 p-4 bg-neutral-900/60 rounded-2xl border border-neutral-800/80">
      {/* Search Bar + Quick Sort */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search by description, note, or category..."
            className="w-full pl-10 pr-9 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-neutral-200 text-xs sm:text-sm placeholder:text-neutral-500 focus:outline-none focus:border-emerald-500/80 focus:ring-1 focus:ring-emerald-500/20"
          />
          {filters.search && (
            <button
              onClick={() => onChange({ ...filters, search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative w-full sm:w-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={filters.sortBy}
              onChange={(e) => onChange({ ...filters, sortBy: e.target.value as FilterState['sortBy'] })}
              className="w-full sm:w-auto pl-8 pr-8 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-neutral-300 text-xs font-medium focus:outline-none focus:border-emerald-500/80 appearance-none cursor-pointer"
            >
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="amount_desc">Highest Amount</option>
              <option value="amount_asc">Lowest Amount</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-neutral-400 hover:text-rose-400 hover:bg-neutral-800 rounded-xl transition-colors shrink-0"
              title="Reset all filters"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Selectors Bar */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-neutral-850">
        <div className="flex items-center gap-1.5 text-xs text-neutral-400 mr-1">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">Filter by:</span>
        </div>

        {/* Category Filter */}
        <select
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value })}
          className="px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 rounded-lg text-neutral-300 text-xs font-medium focus:outline-none focus:border-emerald-500/80 cursor-pointer"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {/* Payment Method Filter */}
        <select
          value={filters.paymentMethod}
          onChange={(e) => onChange({ ...filters, paymentMethod: e.target.value })}
          className="px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 rounded-lg text-neutral-300 text-xs font-medium focus:outline-none focus:border-emerald-500/80 cursor-pointer"
        >
          <option value="all">All Payment Methods</option>
          {PAYMENT_METHODS.map((pm) => (
            <option key={pm} value={pm}>
              {pm}
            </option>
          ))}
        </select>

        {/* Date Range Filter */}
        <select
          value={filters.dateRange}
          onChange={(e) => onChange({ ...filters, dateRange: e.target.value as FilterState['dateRange'] })}
          className="px-2.5 py-1.5 bg-neutral-950 border border-neutral-800 rounded-lg text-neutral-300 text-xs font-medium focus:outline-none focus:border-emerald-500/80 cursor-pointer"
        >
          <option value="all">All Time</option>
          <option value="today">Today</option>
          <option value="this_week">This Week</option>
          <option value="this_month">This Month</option>
          <option value="last_month">Last Month</option>
        </select>
      </div>
    </div>
  );
};
