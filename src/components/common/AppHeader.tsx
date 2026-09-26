import React, { useState, useRef, useEffect } from 'react';
import { GoogleUser, Screen, SyncStatus, ThemeMode } from '../../types/expense';
import { Button } from '../ui/Button';
import { BrandLogo } from './BrandLogo';
import {
  Plus,
  LayoutDashboard,
  ReceiptText,
  BarChart3,
  Sliders,
  Settings,
  Info,
  Check,
  RefreshCw,
  AlertTriangle,
  WifiOff,
  LogOut,
  ChevronDown,
  Sun,
  Moon,
  Laptop,
} from 'lucide-react';

interface AppHeaderProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
  onOpenAddExpense: () => void;
  expenseCount: number;
  user: GoogleUser | null;
  syncStatus: SyncStatus;
  lastSynced: Date | null;
  theme: ThemeMode;
  onToggleTheme: (theme: ThemeMode) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  currentScreen,
  onNavigate,
  onOpenAddExpense,
  expenseCount,
  user,
  syncStatus,
  lastSynced,
  theme,
  onToggleTheme,
  onOpenAuth,
  onSignOut,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setIsThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: Screen; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'transactions', label: 'Transactions', icon: <ReceiptText className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'simulator', label: 'Simulator', icon: <Sliders className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
    { id: 'about', label: 'About', icon: <Info className="w-4 h-4" /> },
  ];

  const formatLastSyncTime = () => {
    if (!lastSynced) return null;
    const diffSecs = Math.floor((Date.now() - lastSynced.getTime()) / 1000);
    if (diffSecs < 10) return 'Just now';
    if (diffSecs < 60) return `${diffSecs}s ago`;
    const mins = Math.floor(diffSecs / 60);
    if (mins < 60) return `${mins}m ago`;
    return lastSynced.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Section 8: Polished Cloud Sync Status UI
  const renderSyncBadge = () => {
    if (!user) return null;

    const timeLabel = formatLastSyncTime();

    switch (syncStatus) {
      case 'syncing':
        return (
          <div
            title="Synchronizing changes with your private Google Drive file"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-[11px] font-medium"
          >
            <RefreshCw className="w-3 h-3 animate-spin" />
            <span className="hidden sm:inline">⟳ Syncing...</span>
          </div>
        );
      case 'synced':
        return (
          <div
            title={timeLabel ? `Last successful sync: ${timeLabel}` : 'All changes safely saved to Google Drive'}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] font-medium cursor-help"
          >
            <Check className="w-3 h-3 stroke-[2.5]" />
            <span className="hidden sm:inline">✓ Synced</span>
            {timeLabel && <span className="hidden lg:inline text-[10px] text-emerald-400/80">({timeLabel})</span>}
          </div>
        );
      case 'offline':
        return (
          <div
            title="Working offline. Changes are saved locally and will sync when reconnected."
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-800 border border-neutral-700 text-neutral-400 text-[11px] font-medium"
          >
            <WifiOff className="w-3 h-3" />
            <span className="hidden sm:inline">Offline</span>
          </div>
        );
      case 'error':
        return (
          <div
            title="Sync needs attention. Check your network or reconnect your Google Drive session."
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-400 text-[11px] font-medium cursor-help"
          >
            <AlertTriangle className="w-3 h-3" />
            <span className="hidden sm:inline">⚠ Sync needs attention</span>
          </div>
        );
      default:
        return null;
    }
  };

  const getThemeIcon = () => {
    switch (theme) {
      case 'dark':
        return <Moon className="w-3.5 h-3.5 text-neutral-300" />;
      case 'light':
        return <Sun className="w-3.5 h-3.5 text-amber-400" />;
      case 'system':
        return <Laptop className="w-3.5 h-3.5 text-sky-400" />;
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-800/80 bg-neutral-950/80 backdrop-blur-xl transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Zone 1: SmartSpend Custom Brand Mark */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none group"
            aria-label="SmartSpend Dashboard"
          >
            <BrandLogo size="sm" className="group-hover:scale-105 transition-transform" />
            <div>
              <span className="text-base sm:text-lg font-bold tracking-tight text-neutral-100 group-hover:text-sky-400 transition-colors">
                NIVORA SPEND
              </span>
            </div>
          </button>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-neutral-900/60 p-1 rounded-xl border border-neutral-800/80">
          {navItems.map((item) => {
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all select-none whitespace-nowrap ${
                  isActive
                    ? 'bg-neutral-800 text-neutral-100 shadow-sm border border-neutral-700/60 font-semibold'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/40'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.id === 'transactions' && expenseCount > 0 && (
                  <span className="text-[10px] tabular-nums font-mono px-1.5 py-0.2 rounded-md bg-neutral-700/50 text-neutral-300">
                    {expenseCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Sync Status + Theme Switcher + Account / Sign In + Primary Action */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Cloud Sync Status Badge */}
          {renderSyncBadge()}

          {/* Theme Switcher Dropdown */}
          <div className="relative" ref={themeRef}>
            <button
              onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
              title={`Current Theme: ${theme}`}
              aria-label="Appearance Mode"
              className="p-2 rounded-xl border border-neutral-800 bg-neutral-900/60 hover:bg-neutral-850 hover:border-neutral-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {getThemeIcon()}
            </button>

            {isThemeMenuOpen && (
              <div className="absolute right-0 mt-2 w-36 bg-neutral-900 border border-neutral-800 rounded-xl shadow-xl shadow-black/80 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs">
                <button
                  onClick={() => {
                    onToggleTheme('dark');
                    setIsThemeMenuOpen(false);
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between ${
                    theme === 'dark' ? 'text-emerald-400 font-semibold bg-emerald-500/10' : 'text-neutral-300 hover:bg-neutral-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Moon className="w-3.5 h-3.5" />
                    <span>Dark</span>
                  </span>
                  {theme === 'dark' && <Check className="w-3 h-3" />}
                </button>

                <button
                  onClick={() => {
                    onToggleTheme('light');
                    setIsThemeMenuOpen(false);
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between ${
                    theme === 'light' ? 'text-emerald-400 font-semibold bg-emerald-500/10' : 'text-neutral-300 hover:bg-neutral-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Sun className="w-3.5 h-3.5" />
                    <span>Light</span>
                  </span>
                  {theme === 'light' && <Check className="w-3 h-3" />}
                </button>

                <button
                  onClick={() => {
                    onToggleTheme('system');
                    setIsThemeMenuOpen(false);
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between ${
                    theme === 'system' ? 'text-emerald-400 font-semibold bg-emerald-500/10' : 'text-neutral-300 hover:bg-neutral-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Laptop className="w-3.5 h-3.5" />
                    <span>System</span>
                  </span>
                  {theme === 'system' && <Check className="w-3 h-3" />}
                </button>
              </div>
            )}
          </div>

          {/* User Account or Sign In */}
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                aria-label="User Account Menu"
                className="flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-xl border border-neutral-800 bg-neutral-900/60 hover:bg-neutral-850 hover:border-neutral-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Google Account'}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center">
                    {(user.displayName || user.email || 'U')[0].toUpperCase()}
                  </div>
                )}
                <span className="text-xs font-medium text-neutral-200 max-w-[80px] sm:max-w-[100px] truncate hidden sm:inline">
                  {user.displayName?.split(' ')[0] || user.email?.split('@')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-neutral-900 border border-neutral-800 rounded-xl shadow-xl shadow-black/80 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3.5 py-2 border-b border-neutral-800">
                    <p className="text-xs font-semibold text-neutral-200 truncate">
                      {user.displayName || 'Google User'}
                    </p>
                    <p className="text-[11px] text-neutral-400 truncate">{user.email}</p>
                  </div>

                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      onNavigate('settings');
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-neutral-300 hover:text-neutral-100 hover:bg-neutral-800/60 flex items-center gap-2"
                  >
                    <Settings className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Settings & Cloud Storage</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      onNavigate('about');
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-neutral-300 hover:text-neutral-100 hover:bg-neutral-800/60 flex items-center gap-2"
                  >
                    <Info className="w-3.5 h-3.5 text-sky-400" />
                    <span>About SmartSpend</span>
                  </button>

                  <div className="border-t border-neutral-800 my-1" />

                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-neutral-800 bg-neutral-900/60 hover:bg-neutral-800 text-xs font-medium text-neutral-200 hover:text-white transition-all shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Sign In</span>
            </button>
          )}

          {/* Add Expense Button */}
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4 stroke-[2.5]" />}
            onClick={onOpenAddExpense}
            className="shadow-md shadow-emerald-500/20 active:translate-y-0.5"
          >
            <span className="hidden xs:inline">Add Expense</span>
            <span className="xs:hidden">Add</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
