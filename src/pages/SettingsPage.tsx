import React, { useRef, useState } from 'react';
import { Expense, GoogleUser, Screen, SyncStatus, ThemeMode, UserSettings } from '../types/expense';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { BrandLogo } from '../components/common/BrandLogo';
import {
  exportExpensesJson,
  exportExpensesCsv,
  parseAndValidateImportJson,
} from '../utils/storage';
import {
  Coins,
  Database,
  Download,
  Upload,
  Trash2,
  ShieldCheck,
  FileSpreadsheet,
  CheckCircle,
  Cloud,
  RefreshCw,
  LogOut,
  AlertTriangle,
  HardDrive,
  Sun,
  Moon,
  Laptop,
  GraduationCap,
  MapPin,
  Info,
  ArrowRight,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { playSound } from '../utils/soundEffects';

interface SettingsPageProps {
  expenses: Expense[];
  settings: UserSettings;
  user: GoogleUser | null;
  syncStatus: SyncStatus;
  lastSynced: Date | null;
  isSyncing: boolean;
  onNavigate?: (screen: Screen) => void;
  onConnectGoogle: () => void;
  onDisconnectGoogle: () => void;
  onTriggerSync: () => void;
  onDeleteCloudData: () => Promise<boolean>;
  onUpdateSettings: (newSettings: UserSettings) => void;
  onSeedDataset: (type: 'empty' | 'small' | 'normal' | 'large') => void;
  onImportExpenses: (newExpenses: Expense[]) => void;
  onClearAllData: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  expenses,
  settings,
  user,
  syncStatus,
  lastSynced,
  isSyncing,
  onNavigate,
  onConnectGoogle,
  onDisconnectGoogle,
  onTriggerSync,
  onDeleteCloudData,
  onUpdateSettings,
  onSeedDataset,
  onImportExpenses,
  onClearAllData,
}) => {
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);
  const [isConfirmDisconnectOpen, setIsConfirmDisconnectOpen] = useState(false);
  const [isConfirmDeleteCloudOpen, setIsConfirmDeleteCloudOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = parseAndValidateImportJson(content);
        onImportExpenses(parsed);
        setImportSuccess(`Successfully imported ${parsed.length} expenses.`);
        setImportError(null);
      } catch (err: any) {
        setImportError(err.message || 'Failed to parse JSON file.');
        setImportSuccess(null);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatLastSynced = () => {
    if (!lastSynced) return 'Never';
    const now = new Date().getTime();
    const diffSecs = Math.floor((now - lastSynced.getTime()) / 1000);
    if (diffSecs < 10) return 'Just now';
    if (diffSecs < 60) return `${diffSecs} seconds ago`;
    const mins = Math.floor(diffSecs / 60);
    if (mins === 1) return '1 minute ago';
    if (mins < 60) return `${mins} minutes ago`;
    return lastSynced.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-4xl mx-auto animate-in fade-in duration-200">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-neutral-100 tracking-tight">
          Settings & Account
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
          Manage your Google Drive cloud synchronization, preferences, and data portability
        </p>
      </div>

      {/* 1. Cloud Storage Management */}
      <Card variant="glass" padding="md" className="space-y-4 border-emerald-500/20 bg-neutral-900/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-neutral-100">Google Drive Cloud Storage</h2>
              <p className="text-xs text-neutral-400">
                Encrypted, private storage inside your own personal Google Drive account
              </p>
            </div>
          </div>

          {user && (
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Connected
            </span>
          )}
        </div>

        {user ? (
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-neutral-950/80 border border-neutral-800">
              <div className="flex items-center gap-3">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Google Account'}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-xl object-cover border border-neutral-700"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 font-bold text-sm flex items-center justify-center">
                    {(user.displayName || user.email || 'U')[0].toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-semibold text-neutral-200">
                    {user.displayName || 'Google Account'}
                  </h3>
                  <p className="text-xs text-neutral-400 font-mono">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="text-xs text-neutral-400">Last synced:</span>
                <span className="text-xs font-mono font-semibold text-neutral-200">
                  {formatLastSynced()}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                variant="primary"
                size="sm"
                icon={<RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />}
                onClick={onTriggerSync}
                disabled={isSyncing}
              >
                <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                icon={<LogOut className="w-3.5 h-3.5" />}
                onClick={() => setIsConfirmDisconnectOpen(true)}
              >
                <span>Disconnect Google Drive</span>
              </Button>

              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={() => setIsConfirmDeleteCloudOpen(true)}
              >
                <span>Delete Cloud File</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-neutral-200">
                Cross-device synchronization is currently inactive
              </p>
              <p className="text-xs text-neutral-400 max-w-lg leading-relaxed">
                Connect your Google account to automatically synchronize your expenses with your personal Google Drive file. SmartSpend uses the narrowest <code className="text-emerald-400 font-mono text-[11px]">drive.file</code> scope and cannot read any unrelated files.
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              icon={<Cloud className="w-4 h-4" />}
              onClick={onConnectGoogle}
              className="shrink-0"
            >
              Connect with Google
            </Button>
          </div>
        )}
      </Card>

      {/* 2. Appearance & Theme Mode */}
      <Card variant="default" padding="md" className="space-y-4">
        <div className="flex items-center gap-2">
          <Moon className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-neutral-100">Appearance Theme</h2>
        </div>
        <p className="text-xs text-neutral-400">
          Choose your interface mode. Dark mode delivers a refined cinematic experience; Light mode provides high-contrast daylight clarity; System automatically matches your operating system.
        </p>

        <div className="grid grid-cols-3 gap-3 pt-1">
          <button
            onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
            className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
              settings.theme === 'dark'
                ? 'border-emerald-500/80 bg-emerald-500/10 text-neutral-100'
                : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-xs sm:text-sm">Dark</span>
            </div>
            <span className="text-[11px] text-neutral-500 mt-2 block">Cinematic deep</span>
          </button>

          <button
            onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
            className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
              settings.theme === 'light'
                ? 'border-emerald-500/80 bg-emerald-500/10 text-neutral-100'
                : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="font-semibold text-xs sm:text-sm">Light</span>
            </div>
            <span className="text-[11px] text-neutral-500 mt-2 block">Daylight clean</span>
          </button>

          <button
            onClick={() => onUpdateSettings({ ...settings, theme: 'system' })}
            className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
              settings.theme === 'system'
                ? 'border-emerald-500/80 bg-emerald-500/10 text-neutral-100'
                : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Laptop className="w-4 h-4 text-sky-400" />
              <span className="font-semibold text-xs sm:text-sm">System</span>
            </div>
            <span className="text-[11px] text-neutral-500 mt-2 block">OS automatic</span>
          </button>
        </div>
      </Card>

      {/* 3. Sound Effects & Audio Experience */}
      <Card variant="default" padding="md" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {settings.soundEffects ? (
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Volume2 className="w-5 h-5" />
              </div>
            ) : (
              <div className="p-2 rounded-xl bg-neutral-800 text-neutral-400 border border-neutral-700">
                <VolumeX className="w-5 h-5" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-neutral-100">Sound Effects</h2>
                <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                  settings.soundEffects
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-neutral-800 text-neutral-400 border border-neutral-700'
                }`}>
                  {settings.soundEffects ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Subtle Web Audio chimes for clicks, navigation, expense logs, and sync milestones.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              const nextState = !settings.soundEffects;
              onUpdateSettings({ ...settings, soundEffects: nextState });
              if (nextState) {
                playSound('toggle', true, settings.soundVolume);
              }
            }}
            aria-label="Toggle Sound Effects"
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
              settings.soundEffects ? 'bg-emerald-500' : 'bg-neutral-800'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                settings.soundEffects ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {settings.soundEffects && (
          <div className="pt-3 border-t border-neutral-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-150">
            <span className="text-xs text-neutral-300 font-medium">Feedback Volume:</span>
            <div className="flex items-center gap-2">
              {(['low', 'medium', 'high'] as const).map((vol) => (
                <button
                  key={vol}
                  onClick={() => {
                    onUpdateSettings({ ...settings, soundVolume: vol });
                    playSound('click', true, vol);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${
                    settings.soundVolume === vol
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {vol}
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* 4. Currency & Display Preferences */}
      <Card variant="default" padding="md" className="space-y-4">
        <div className="flex items-center gap-2">
          <Coins className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-neutral-100">Currency & Formatting</h2>
        </div>
        <p className="text-xs text-neutral-400">
          SmartSpend defaults to Pakistani Rupees (PKR). Choose your preferred prefix symbol across the interface.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <button
            onClick={() => onUpdateSettings({ ...settings, currencyDisplay: 'Rs.' })}
            className={`p-3 rounded-xl border text-left transition-all ${
              settings.currencyDisplay === 'Rs.'
                ? 'border-emerald-500/80 bg-emerald-500/10 text-neutral-100'
                : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <span className="block text-sm font-bold font-mono">Rs. 1,500</span>
            <span className="text-[11px] text-neutral-400 mt-1 block">Abbreviated (Default)</span>
          </button>

          <button
            onClick={() => onUpdateSettings({ ...settings, currencyDisplay: 'PKR' })}
            className={`p-3 rounded-xl border text-left transition-all ${
              settings.currencyDisplay === 'PKR'
                ? 'border-emerald-500/80 bg-emerald-500/10 text-neutral-100'
                : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <span className="block text-sm font-bold font-mono">PKR 1,500</span>
            <span className="text-[11px] text-neutral-400 mt-1 block">ISO Code</span>
          </button>
        </div>
      </Card>

      {/* 3. Interactive Dataset Switcher */}
      <Card variant="default" padding="md" className="space-y-4">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-sky-400" />
          <h2 className="text-base font-semibold text-neutral-100">
            Portfolio Dataset Switcher
          </h2>
        </div>
        <p className="text-xs text-neutral-400">
          Instantly switch between preset sample datasets to evaluate empty states, small datasets, normal monthly logs, or 90-day comprehensive historical data.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <button
            onClick={() => onSeedDataset('empty')}
            className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
              expenses.length === 0
                ? 'border-sky-500/80 bg-sky-500/10 text-neutral-100'
                : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
            }`}
          >
            <div>
              <span className="font-semibold text-sm text-neutral-200 block">Empty State</span>
              <span className="text-xs text-neutral-400 mt-1 block">0 transactions</span>
            </div>
            <span className="text-[10px] text-sky-400 mt-2 font-mono">Test zero data views</span>
          </button>

          <button
            onClick={() => onSeedDataset('small')}
            className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
              expenses.length === 5
                ? 'border-sky-500/80 bg-sky-500/10 text-neutral-100'
                : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
            }`}
          >
            <div>
              <span className="font-semibold text-sm text-neutral-200 block">Small Dataset</span>
              <span className="text-xs text-neutral-400 mt-1 block">5 transactions</span>
            </div>
            <span className="text-[10px] text-sky-400 mt-2 font-mono">Test baseline insights</span>
          </button>

          <button
            onClick={() => onSeedDataset('normal')}
            className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
              expenses.length >= 20 && expenses.length <= 30
                ? 'border-sky-500/80 bg-sky-500/10 text-neutral-100'
                : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
            }`}
          >
            <div>
              <span className="font-semibold text-sm text-neutral-200 block">Normal (Default)</span>
              <span className="text-xs text-neutral-400 mt-1 block">24 transactions (30 days)</span>
            </div>
            <span className="text-[10px] text-emerald-400 mt-2 font-mono">Rich trends & surges</span>
          </button>

          <button
            onClick={() => onSeedDataset('large')}
            className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
              expenses.length > 30
                ? 'border-sky-500/80 bg-sky-500/10 text-neutral-100'
                : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
            }`}
          >
            <div>
              <span className="font-semibold text-sm text-neutral-200 block">Large Dataset</span>
              <span className="text-xs text-neutral-400 mt-1 block">36 transactions (90 days)</span>
            </div>
            <span className="text-[10px] text-indigo-400 mt-2 font-mono">Multi-month comparisons</span>
          </button>
        </div>
      </Card>

      {/* 4. Export & Import */}
      <Card variant="default" padding="md" className="space-y-4">
        <div className="flex items-center gap-2">
          <Download className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-semibold text-neutral-100">Backup & Export</h2>
        </div>
        <p className="text-xs text-neutral-400">
          Save an offline backup copy of all your expenses or export them to a spreadsheet-compatible CSV file.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button
            variant="secondary"
            size="sm"
            icon={<Download className="w-4 h-4" />}
            onClick={() => exportExpensesJson(expenses)}
            disabled={expenses.length === 0}
          >
            Export JSON Backup
          </Button>

          <Button
            variant="secondary"
            size="sm"
            icon={<FileSpreadsheet className="w-4 h-4" />}
            onClick={() => exportExpensesCsv(expenses)}
            disabled={expenses.length === 0}
          >
            Export CSV Report
          </Button>

          <div>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
              id="json-file-input"
            />
            <Button
              variant="outline"
              size="sm"
              icon={<Upload className="w-4 h-4" />}
              onClick={() => fileInputRef.current?.click()}
            >
              Import JSON File
            </Button>
          </div>
        </div>

        {importSuccess && (
          <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{importSuccess}</span>
          </div>
        )}

        {importError && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400">
            <span>{importError}</span>
          </div>
        )}
      </Card>

      {/* 5. Danger Zone: Clear Local Data */}
      <Card variant="default" padding="md" className="space-y-4 border-rose-500/30 bg-rose-950/10">
        <div className="flex items-center gap-2 text-rose-400">
          <Trash2 className="w-5 h-5" />
          <h2 className="text-base font-semibold text-neutral-100">Clear Local Device Data</h2>
        </div>
        <p className="text-xs text-neutral-400">
          Permanently remove all logged transactions and reset this browser's local cache. This does NOT delete files stored in your Google Drive.
        </p>

        <div className="pt-1">
          <Button
            variant="danger"
            size="sm"
            icon={<Trash2 className="w-4 h-4" />}
            onClick={() => setIsConfirmClearOpen(true)}
            disabled={expenses.length === 0}
          >
            Wipe Local Cache
          </Button>
        </div>
      </Card>

      {/* 6. About SmartSpend & Developer Profile */}
      <Card variant="glass" padding="md" className="space-y-4 border-emerald-500/20 bg-neutral-900/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo size="md" />
            <div>
              <h2 className="text-base font-bold text-neutral-100">NIVORA SPEND</h2>
              <p className="text-xs text-sky-400 font-medium">Personal Finance & Spending Intelligence</p>
            </div>
          </div>

          {onNavigate && (
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={() => onNavigate('about')}
            >
              <span>Full About Page</span>
            </Button>
          )}
        </div>

        <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800 space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
            Designed & Developed by
          </span>
          <p className="text-sm font-bold text-neutral-100">Muhammad Talha</p>
          <div className="space-y-1 text-xs text-neutral-300">
            <p className="flex items-center gap-2">
              <GraduationCap className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Student of AI</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>BBSUTSD Tech University, Khairpur Mirs</span>
            </p>
          </div>
          <p className="text-[11px] text-neutral-400 pt-1 border-t border-neutral-850">
            Technology: React • TypeScript • Vite • Tailwind CSS • Recharts • Google Authentication • Google Drive Sync
          </p>
        </div>
      </Card>

      {/* 7. Product & Privacy Info */}
      <Card variant="subtle" padding="md" className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
            Privacy & Architecture Guarantee
          </h3>
        </div>
        <div className="text-xs text-neutral-400 space-y-1.5 leading-relaxed">
          <p>• SmartSpend uses Google's official OAuth identity provider. No passwords are ever stored.</p>
          <p>• Drive access is restricted to the narrowest <code className="text-emerald-400 font-mono text-[11px]">drive.file</code> scope for your personal ledger only.</p>
          <p>• Zero third-party telemetry, no external database trackers, and no backend API keys in client code.</p>
          <p>• Smart Insights calculations run 100% deterministically on your local machine.</p>
        </div>
      </Card>

      {/* Disconnect Google Drive Dialog */}
      <ConfirmDialog
        isOpen={isConfirmDisconnectOpen}
        onClose={() => setIsConfirmDisconnectOpen(false)}
        onConfirm={onDisconnectGoogle}
        title="Disconnect Google Drive"
        message="Disconnecting stops SmartSpend from accessing this account's cloud data. Your existing Google Drive file (smartspend_data.json) will NOT be deleted."
        confirmLabel="Disconnect"
        cancelLabel="Cancel"
        isDestructive={false}
      />

      {/* Delete Cloud Data Dialog */}
      <ConfirmDialog
        isOpen={isConfirmDeleteCloudOpen}
        onClose={() => setIsConfirmDeleteCloudOpen(false)}
        onConfirm={async () => {
          await onDeleteCloudData();
        }}
        title="Delete Google Drive Cloud Data"
        message="Are you sure you want to permanently delete smartspend_data.json from your Google Drive? This will remove cloud synchronization across all devices. This action cannot be undone."
        confirmLabel="Yes, Delete Cloud File"
        cancelLabel="Cancel"
        isDestructive={true}
      />

      {/* Clear Local Data Dialog */}
      <ConfirmDialog
        isOpen={isConfirmClearOpen}
        onClose={() => setIsConfirmClearOpen(false)}
        onConfirm={onClearAllData}
        title="Confirm Local Data Wipe"
        message="Are you sure you want to wipe all stored expenses on this device? If you are signed in, you can re-sync from Google Drive at any time."
        confirmLabel="Yes, Wipe Local Data"
        cancelLabel="Cancel"
        isDestructive={true}
      />
    </div>
  );
};
