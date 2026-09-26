import React from 'react';
import { Screen } from '../../types/expense';
import { LayoutDashboard, ReceiptText, Sliders, Settings, Plus } from 'lucide-react';

interface MobileNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
  onOpenAddExpense: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  currentScreen,
  onNavigate,
  onOpenAddExpense,
}) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-neutral-950/95 backdrop-blur-lg border-t border-neutral-850 px-2 py-2">
      <div className="flex items-center justify-around max-w-md mx-auto">
        <button
          onClick={() => onNavigate('dashboard')}
          aria-label="Dashboard"
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-lg text-[10px] font-medium transition-colors ${
            currentScreen === 'dashboard' ? 'text-emerald-400 font-semibold' : 'text-neutral-400'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => onNavigate('transactions')}
          aria-label="Expenses"
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-lg text-[10px] font-medium transition-colors ${
            currentScreen === 'transactions' ? 'text-emerald-400 font-semibold' : 'text-neutral-400'
          }`}
        >
          <ReceiptText className="w-5 h-5" />
          <span>Expenses</span>
        </button>

        {/* Center Quick Add Action */}
        <button
          onClick={onOpenAddExpense}
          aria-label="Add Expense"
          className="flex items-center justify-center w-11 h-11 -mt-4 rounded-full bg-emerald-500 text-neutral-950 shadow-lg shadow-emerald-500/30 active:scale-95 transition-transform"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        <button
          onClick={() => onNavigate('simulator')}
          aria-label="Simulator"
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-lg text-[10px] font-medium transition-colors ${
            currentScreen === 'simulator' ? 'text-emerald-400 font-semibold' : 'text-neutral-400'
          }`}
        >
          <Sliders className="w-5 h-5" />
          <span>Simulator</span>
        </button>

        <button
          onClick={() => onNavigate('settings')}
          aria-label="Settings"
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-lg text-[10px] font-medium transition-colors ${
            currentScreen === 'settings' || currentScreen === 'about'
              ? 'text-emerald-400 font-semibold'
              : 'text-neutral-400'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
};
