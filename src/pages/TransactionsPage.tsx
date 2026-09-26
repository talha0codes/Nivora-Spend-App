import React, { useState, useMemo } from 'react';
import { Expense, FilterState } from '../types/expense';
import { formatCurrency } from '../utils/formatters';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ExpenseFilters } from '../components/expense/ExpenseFilters';
import { ExpenseRow } from '../components/expense/ExpenseRow';
import { EmptyState } from '../components/common/EmptyState';
import { Plus, SearchX, Receipt, Download } from 'lucide-react';
import { exportExpensesCsv } from '../utils/storage';

interface TransactionsPageProps {
  expenses: Expense[];
  onOpenAddExpense: () => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expense: Expense) => void;
  currencySymbol: 'Rs.' | 'PKR';
}

const DEFAULT_FILTERS: FilterState = {
  search: '',
  category: 'all',
  paymentMethod: 'all',
  dateRange: 'all',
  sortBy: 'date_desc',
};

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  expenses,
  onOpenAddExpense,
  onEditExpense,
  onDeleteExpense,
  currencySymbol,
}) => {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  // Filter and sort expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp) => {
      // 1. Search text filter
      if (filters.search.trim()) {
        const query = filters.search.toLowerCase();
        const matchesNote = (exp.note || '').toLowerCase().includes(query);
        const matchesCategory = exp.category.toLowerCase().includes(query);
        const matchesPayment = (exp.paymentMethod || '').toLowerCase().includes(query);
        if (!matchesNote && !matchesCategory && !matchesPayment) {
          return false;
        }
      }

      // 2. Category filter
      if (filters.category !== 'all' && exp.category !== filters.category) {
        return false;
      }

      // 3. Payment method filter
      if (filters.paymentMethod !== 'all' && exp.paymentMethod !== filters.paymentMethod) {
        return false;
      }

      // 4. Date range filter
      if (filters.dateRange !== 'all') {
        const todayStr = '2026-09-25';
        if (filters.dateRange === 'today') {
          if (exp.date !== todayStr) return false;
        } else if (filters.dateRange === 'this_week') {
          // Past 7 days: 2026-09-19 to 2026-09-25
          if (exp.date < '2026-09-19' || exp.date > todayStr) return false;
        } else if (filters.dateRange === 'this_month') {
          if (!exp.date.startsWith('2026-09')) return false;
        } else if (filters.dateRange === 'last_month') {
          if (!exp.date.startsWith('2026-08')) return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (filters.sortBy === 'date_desc') {
        return new Date(b.date).getTime() - new Date(a.date).getTime() || b.id.localeCompare(a.id);
      }
      if (filters.sortBy === 'date_asc') {
        return new Date(a.date).getTime() - new Date(b.date).getTime() || a.id.localeCompare(b.id);
      }
      if (filters.sortBy === 'amount_desc') {
        return b.amount - a.amount;
      }
      if (filters.sortBy === 'amount_asc') {
        return a.amount - b.amount;
      }
      return 0;
    });
  }, [expenses, filters]);

  const filteredTotal = useMemo(() => {
    return filteredExpenses.reduce((sum, item) => sum + item.amount, 0);
  }, [filteredExpenses]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-neutral-100 tracking-tight">
            Transactions
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
            Search, filter, and manage your personal spending log
          </p>
        </div>

        <div className="flex items-center gap-2">
          {expenses.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              icon={<Download className="w-4 h-4" />}
              onClick={() => exportExpensesCsv(filteredExpenses)}
              title="Export filtered records to CSV"
            >
              <span className="hidden sm:inline">Export CSV</span>
            </Button>
          )}
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4 stroke-[2.5]" />}
            onClick={onOpenAddExpense}
          >
            Add Expense
          </Button>
        </div>
      </div>

      {/* Filter Component */}
      <ExpenseFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      {/* Filter Stats Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-neutral-900/40 rounded-xl border border-neutral-850 text-xs text-neutral-400">
        <div>
          Showing{' '}
          <span className="font-semibold text-neutral-200 font-mono tabular-nums">
            {filteredExpenses.length}
          </span>{' '}
          of{' '}
          <span className="font-semibold text-neutral-200 font-mono tabular-nums">
            {expenses.length}
          </span>{' '}
          transactions
        </div>
        <div className="flex items-center gap-1.5">
          <span>Subtotal:</span>
          <span className="font-bold text-emerald-400 font-mono tabular-nums text-sm">
            {formatCurrency(filteredTotal, currencySymbol)}
          </span>
        </div>
      </div>

      {/* Transactions List */}
      <Card variant="default" padding="none">
        {expenses.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<Receipt className="w-6 h-6 text-neutral-400" />}
              title="No expenses recorded yet"
              description="Your spending ledger is currently empty. Click below to add your first expense entry."
              actionLabel="Add Expense"
              onAction={onOpenAddExpense}
            />
          </div>
        ) : filteredExpenses.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<SearchX className="w-6 h-6 text-neutral-400" />}
              title="No matching transactions"
              description="No expenses found matching your current filter criteria. Try adjusting your search query or date range."
              actionLabel="Clear Filters"
              onAction={() => setFilters(DEFAULT_FILTERS)}
            />
          </div>
        ) : (
          <div className="divide-y divide-neutral-850 p-2">
            {filteredExpenses.map((expense) => (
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
