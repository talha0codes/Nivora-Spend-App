import React from 'react';
import { Expense } from '../../types/expense';
import { formatCurrency, formatRelativeDate } from '../../utils/formatters';
import { CategoryIcon } from '../common/CategoryIcon';
import { Edit2, Trash2 } from 'lucide-react';

interface ExpenseRowProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  currencySymbol?: 'Rs.' | 'PKR';
  compact?: boolean;
}

export const ExpenseRow: React.FC<ExpenseRowProps> = ({
  expense,
  onEdit,
  onDelete,
  currencySymbol = 'Rs.',
  compact = false,
}) => {
  return (
    <div
      className={`group flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl hover:bg-neutral-800/40 transition-colors border border-transparent hover:border-neutral-800/60 ${
        compact ? 'py-2.5' : ''
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <CategoryIcon category={expense.category} size={compact ? 'sm' : 'md'} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-neutral-200 truncate">
              {expense.note || expense.category}
            </span>
          </div>
          {/* Metadata strictly following Zero-Pill rule: clean text with typographic dot separators */}
          <div className="flex items-center gap-1.5 text-xs text-neutral-400 mt-0.5">
            <span>{expense.category}</span>
            <span aria-hidden="true" className="text-neutral-600">
              ·
            </span>
            <span>{formatRelativeDate(expense.date)}</span>
            {expense.paymentMethod && (
              <>
                <span aria-hidden="true" className="text-neutral-600">
                  ·
                </span>
                <span>{expense.paymentMethod}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="text-sm sm:text-base font-semibold font-mono tabular-nums text-neutral-100">
          {formatCurrency(expense.amount, currencySymbol)}
        </span>

        {/* Hover / focus quick actions */}
        <div className="flex items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(expense)}
            aria-label={`Edit ${expense.note || expense.category}`}
            className="p-1.5 text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800 rounded-lg transition-colors focus:opacity-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(expense)}
            aria-label={`Delete ${expense.note || expense.category}`}
            className="p-1.5 text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors focus:opacity-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-rose-400"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
