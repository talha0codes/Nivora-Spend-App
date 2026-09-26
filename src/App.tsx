import React, { useState, useEffect } from 'react';
import { Expense, Screen, ThemeMode, UserSettings } from './types/expense';
import {
  loadSettings,
  saveSettings,
  seedDataset,
  clearAllStorageData,
} from './utils/storage';
import { applyTheme } from './utils/theme';
import { useSyncExpenses } from './hooks/useSyncExpenses';
import { AppHeader } from './components/common/AppHeader';
import { MobileNav } from './components/common/MobileNav';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { SettingsPage } from './pages/SettingsPage';
import { AboutPage } from './pages/AboutPage';
import { ExpenseModal } from './components/expense/ExpenseModal';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { Toast } from './components/ui/Toast';
import { AuthModal } from './components/auth/AuthModal';
import { MigrationModal } from './components/auth/MigrationModal';
import { playSound } from './utils/soundEffects';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');
  const [settings, setSettings] = useState<UserSettings>(loadSettings());

  // Apply and listen for Theme changes
  useEffect(() => {
    applyTheme(settings.theme || 'dark');

    if (settings.theme === 'system' && typeof window !== 'undefined' && window.matchMedia) {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const handleSystemThemeChange = () => applyTheme('system');
      media.addEventListener('change', handleSystemThemeChange);
      return () => media.removeEventListener('change', handleSystemThemeChange);
    }
  }, [settings.theme]);

  // Modals & Feedback
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  const showToast = React.useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      setToast({ message, type });
    },
    []
  );

  // Sync and Data Orchestration Engine
  const {
    expenses,
    activeExpenses,
    user,
    syncStatus,
    lastSynced,
    isSyncing,
    needsMigration,
    handleSignIn,
    handleSignOut,
    handleDisconnectDrive,
    handleDeleteCloudData,
    handleMigration,
    triggerManualSync,
    addExpense,
    updateExpense,
    deleteExpense,
    setManualDataset,
  } = useSyncExpenses(settings, showToast);

  // Keyboard shortcut: Pressing 'n' when no modal/input is focused opens Add Expense
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'n' || e.key === 'N') &&
        !isExpenseModalOpen &&
        !deletingExpense &&
        !isAuthModalOpen &&
        !needsMigration &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        setEditingExpense(null);
        setIsExpenseModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isExpenseModalOpen, deletingExpense, isAuthModalOpen, needsMigration]);

  const handleNavigate = (screen: Screen) => {
    if (screen !== currentScreen) {
      playSound('navigate', settings.soundEffects, settings.soundVolume);
      setCurrentScreen(screen);
    }
  };

  const handleOpenAddExpense = () => {
    playSound('modal_open', settings.soundEffects, settings.soundVolume);
    setEditingExpense(null);
    setIsExpenseModalOpen(true);
  };

  const handleOpenEditExpense = (expense: Expense) => {
    playSound('modal_open', settings.soundEffects, settings.soundVolume);
    setEditingExpense(expense);
    setIsExpenseModalOpen(true);
  };

  const handleSaveExpense = (data: {
    amount: number;
    category: any;
    date: string;
    note?: string;
    paymentMethod?: any;
  }) => {
    if (editingExpense) {
      updateExpense({
        ...editingExpense,
        ...data,
      });
      playSound('click', settings.soundEffects, settings.soundVolume);
      showToast('Expense updated successfully');
    } else {
      addExpense(data);
      playSound('add_expense', settings.soundEffects, settings.soundVolume);
      showToast('Expense logged successfully');
    }
    setEditingExpense(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingExpense) return;
    deleteExpense(deletingExpense.id);
    playSound('delete_expense', settings.soundEffects, settings.soundVolume);
    showToast('Expense deleted');
    setDeletingExpense(null);
  };

  const handleCloseExpenseModal = () => {
    playSound('modal_close', settings.soundEffects, settings.soundVolume);
    setIsExpenseModalOpen(false);
    setEditingExpense(null);
  };

  const handleUpdateSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
    showToast('Settings saved');
  };

  const handleToggleTheme = (newTheme: ThemeMode) => {
    handleUpdateSettings({ ...settings, theme: newTheme });
  };

  const handleSeedDataset = (type: 'empty' | 'small' | 'normal' | 'large') => {
    const dataset = seedDataset(type);
    setManualDataset(dataset);
    const labels = {
      empty: 'Empty dataset loaded (0 transactions)',
      small: 'Small sample loaded (5 transactions)',
      normal: 'Normal dataset loaded (24 transactions, 30 days)',
      large: 'Large dataset loaded (36 transactions, 90 days)',
    };
    showToast(labels[type], 'info');
  };

  const handleImportExpenses = (newExpenses: Expense[]) => {
    setManualDataset(newExpenses);
    showToast(`Imported ${newExpenses.length} expenses successfully`);
  };

  const handleClearAllData = () => {
    clearAllStorageData();
    setManualDataset([]);
    showToast('Local device cache cleared', 'info');
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans antialiased pb-20 md:pb-12 transition-colors duration-200">
      {/* Universal Top Bar */}
      <AppHeader
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        onOpenAddExpense={handleOpenAddExpense}
        expenseCount={activeExpenses.length}
        user={user}
        syncStatus={syncStatus}
        lastSynced={lastSynced}
        theme={settings.theme || 'dark'}
        onToggleTheme={handleToggleTheme}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {currentScreen === 'dashboard' && (
          <DashboardPage
            expenses={activeExpenses}
            onNavigate={handleNavigate}
            onOpenAddExpense={handleOpenAddExpense}
            onEditExpense={handleOpenEditExpense}
            onDeleteExpense={setDeletingExpense}
            currencySymbol={settings.currencyDisplay}
          />
        )}

        {currentScreen === 'transactions' && (
          <TransactionsPage
            expenses={activeExpenses}
            onOpenAddExpense={handleOpenAddExpense}
            onEditExpense={handleOpenEditExpense}
            onDeleteExpense={setDeletingExpense}
            currencySymbol={settings.currencyDisplay}
          />
        )}

        {currentScreen === 'analytics' && (
          <AnalyticsPage
            expenses={activeExpenses}
            currencySymbol={settings.currencyDisplay}
            onOpenAddExpense={handleOpenAddExpense}
          />
        )}

        {currentScreen === 'simulator' && (
          <SimulatorPage
            expenses={activeExpenses}
            currencySymbol={settings.currencyDisplay}
          />
        )}

        {currentScreen === 'settings' && (
          <SettingsPage
            expenses={activeExpenses}
            settings={settings}
            user={user}
            syncStatus={syncStatus}
            lastSynced={lastSynced}
            isSyncing={isSyncing}
            onNavigate={handleNavigate}
            onConnectGoogle={() => setIsAuthModalOpen(true)}
            onDisconnectGoogle={handleDisconnectDrive}
            onTriggerSync={triggerManualSync}
            onDeleteCloudData={handleDeleteCloudData}
            onUpdateSettings={handleUpdateSettings}
            onSeedDataset={handleSeedDataset}
            onImportExpenses={handleImportExpenses}
            onClearAllData={handleClearAllData}
          />
        )}

        {currentScreen === 'about' && <AboutPage />}
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileNav
        currentScreen={currentScreen}
        onNavigate={handleNavigate}
        onOpenAddExpense={handleOpenAddExpense}
      />

      {/* Google Connect & Scope Explanation Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onContinueWithGoogle={async () => {
          setIsAuthModalOpen(false);
          await handleSignIn();
        }}
        isConnecting={syncStatus === 'syncing'}
      />

      {/* Safe Migration Modal for pre-existing local data */}
      <MigrationModal
        isOpen={needsMigration}
        expenseCount={expenses.length}
        onSelectOption={(option) => handleMigration(option)}
      />

      {/* Add / Edit Expense Modal */}
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={handleCloseExpenseModal}
        onSave={handleSaveExpense}
        initialData={editingExpense}
        currencySymbol={settings.currencyDisplay}
      />

      {/* Confirm Expense Deletion Dialog */}
      <ConfirmDialog
        isOpen={!!deletingExpense}
        onClose={() => setDeletingExpense(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Expense"
        message={
          deletingExpense
            ? `Are you sure you want to delete this ${deletingExpense.category} expense of ${settings.currencyDisplay} ${deletingExpense.amount}? This action cannot be undone.`
            : 'Are you sure you want to delete this expense?'
        }
        confirmLabel="Delete"
        isDestructive={true}
      />

      {/* Global Toast Feedback */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
