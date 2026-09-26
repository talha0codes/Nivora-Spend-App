import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Category, CATEGORIES, Expense, PaymentMethod, PAYMENT_METHODS } from '../../types/expense';
import { CategoryIcon } from '../common/CategoryIcon';
import { Calendar, CreditCard, Banknote, Globe, HelpCircle } from 'lucide-react';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (expenseData: {
    amount: number;
    category: Category;
    date: string;
    note?: string;
    paymentMethod?: PaymentMethod;
  }) => void;
  initialData?: Expense | null;
  currencySymbol?: 'Rs.' | 'PKR';
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  currencySymbol = 'Rs.',
}) => {
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<Category>('Food');
  const [date, setDate] = useState<string>('2026-09-25');
  const [note, setNote] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');

  const [errors, setErrors] = useState<{
    amount?: string;
    date?: string;
  }>({});

  useEffect(() => {
    if (initialData) {
      setAmount(initialData.amount.toString());
      setCategory(initialData.category);
      setDate(initialData.date);
      setNote(initialData.note || '');
      setPaymentMethod(initialData.paymentMethod || 'Cash');
    } else {
      // Defaults for new expense
      setAmount('');
      setCategory('Food');
      setDate('2026-09-25');
      setNote('');
      setPaymentMethod('Cash');
    }
    setErrors({});
  }, [initialData, isOpen]);

  const validate = (): boolean => {
    const newErrors: { amount?: string; date?: string } = {};

    const numericAmount = parseFloat(amount);
    if (!amount || isNaN(numericAmount) || numericAmount <= 0) {
      newErrors.amount = 'Please enter a valid amount greater than 0';
    } else if (numericAmount > 10000000) {
      newErrors.amount = 'Amount exceeds maximum limit';
    }

    if (!date) {
      newErrors.date = 'Date is required';
    } else {
      const parts = date.split('-');
      if (parts.length !== 3 || parts[0].length !== 4) {
        newErrors.date = 'Please enter a valid date';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      amount: parseFloat(amount),
      category,
      date,
      note: note.trim() || undefined,
      paymentMethod,
    });
    onClose();
  };

  const getPaymentIcon = (method: PaymentMethod) => {
    switch (method) {
      case 'Cash':
        return <Banknote className="w-3.5 h-3.5" />;
      case 'Card':
        return <CreditCard className="w-3.5 h-3.5" />;
      case 'Online':
        return <Globe className="w-3.5 h-3.5" />;
      case 'Other':
      default:
        return <HelpCircle className="w-3.5 h-3.5" />;
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Expense' : 'Add Expense'}
      subtitle={initialData ? 'Update transaction details' : 'Record a personal expense in PKR'}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Amount Input */}
        <div>
          <label htmlFor="amount" className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
            Amount ({currencySymbol}) *
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-neutral-400 select-none">
              {currencySymbol}
            </span>
            <input
              id="amount"
              type="number"
              step="any"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              autoFocus={!initialData}
              className={`w-full pl-12 pr-4 py-2.5 bg-neutral-950 border rounded-xl text-neutral-100 text-lg font-mono tabular-nums placeholder:text-neutral-600 focus:outline-none focus:ring-2 transition-all ${
                errors.amount
                  ? 'border-rose-500/80 focus:ring-rose-500/50'
                  : 'border-neutral-800 focus:border-emerald-500/80 focus:ring-emerald-500/20'
              }`}
            />
          </div>
          {errors.amount && <p className="text-xs text-rose-400 mt-1.5">{errors.amount}</p>}
        </div>

        {/* Category Picker */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
            Category *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all select-none ${
                    isSelected
                      ? 'border-emerald-500/80 bg-emerald-500/10 text-neutral-100 shadow-sm'
                      : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                  }`}
                >
                  <CategoryIcon category={cat} size="sm" />
                  <span className="text-xs font-medium truncate">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date and Payment Method */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="date" className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
              Date *
            </label>
            <div className="relative">
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`w-full px-3.5 py-2.5 bg-neutral-950 border rounded-xl text-neutral-100 text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.date
                    ? 'border-rose-500/80 focus:ring-rose-500/50'
                    : 'border-neutral-800 focus:border-emerald-500/80 focus:ring-emerald-500/20'
                }`}
              />
              <Calendar className="w-4 h-4 text-neutral-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {errors.date && <p className="text-xs text-rose-400 mt-1.5">{errors.date}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {PAYMENT_METHODS.map((method) => {
                const isSelected = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border text-xs font-medium transition-all ${
                      isSelected
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-400'
                        : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-300'
                    }`}
                  >
                    {getPaymentIcon(method)}
                    <span>{method}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Note Input */}
        <div>
          <label htmlFor="note" className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
            Note / Description <span className="text-neutral-500 text-[11px] normal-case">(optional)</span>
          </label>
          <input
            id="note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Lunch with team, Groceries, Electricity bill"
            maxLength={100}
            className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-neutral-100 text-sm placeholder:text-neutral-600 focus:outline-none focus:border-emerald-500/80 focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-800/80">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm">
            {initialData ? 'Save Changes' : 'Record Expense'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
