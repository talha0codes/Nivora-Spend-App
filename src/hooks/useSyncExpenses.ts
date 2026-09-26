import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Expense, GoogleUser, MigrationOption, SyncStatus, UserSettings } from '../types/expense';
import {
  loadExpenses,
  saveExpenses,
  loadUserCache,
  saveUserCache,
  hasUnauthenticatedExpenses,
  getUnauthenticatedExpenses,
  backupUnauthenticatedExpenses,
  clearUnauthenticatedExpenses,
  getActiveExpenses,
} from '../utils/storage';
import {
  getAccessToken,
  subscribeToAuthChange,
  signInWithGoogle,
  signOutUser,
} from '../services/auth';
import {
  getOrCreateDriveFileId,
  readDriveData,
  writeDriveData,
  verifyDriveSync,
  mergeExpenseSets,
  deleteDriveFile,
} from '../services/driveSync';
import { playSound } from '../utils/soundEffects';

export function useSyncExpenses(
  settings: UserSettings,
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void
) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('unauthenticated');
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [needsMigration, setNeedsMigration] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const driveFileIdRef = useRef<string | null>(null);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const latestExpensesRef = useRef<Expense[]>([]);
  latestExpensesRef.current = expenses;

  const userRef = useRef<GoogleUser | null>(null);
  userRef.current = user;

  const syncStatusRef = useRef<SyncStatus>('unauthenticated');
  syncStatusRef.current = syncStatus;

  const prevUserRef = useRef<GoogleUser | null>(null);

  // 1. Initial Load: Load local expenses or cache once on mount
  useEffect(() => {
    const local = loadExpenses();
    setExpenses(local);
  }, []);

  // 2. Core Sync Execution
  const executeSync = useCallback(
    async (currentExpenses: Expense[], overrideToken?: string): Promise<boolean> => {
      const currentUser = userRef.current;
      const token = overrideToken || getAccessToken();
      if (!token || !currentUser) {
        setSyncStatus(currentUser ? 'error' : 'unauthenticated');
        return false;
      }

      if (!navigator.onLine) {
        setSyncStatus('offline');
        return false;
      }

      try {
        setIsSyncing(true);
        setSyncStatus('syncing');

        // Locate or create file on Google Drive
        if (!driveFileIdRef.current) {
          driveFileIdRef.current = await getOrCreateDriveFileId(token);
        }

        const fileId = driveFileIdRef.current;
        const remoteData = await readDriveData(fileId, token);
        const remoteExpenses = remoteData?.expenses || [];

        // Record-level merge with tombstones & LWW
        const { merged } = mergeExpenseSets(currentExpenses, remoteExpenses);

        // Upload merged dataset to Google Drive
        const payload = {
          version: 1 as const,
          appId: 'smartspend' as const,
          lastUpdated: new Date().toISOString(),
          deviceOrigin: 'SmartSpend Web',
          expenses: merged,
          settings: {
            currencyDisplay: settings.currencyDisplay,
          },
        };

        await writeDriveData(fileId, payload, token);

        // Independent verification read-back
        const verified = await verifyDriveSync(fileId, merged.length, token);
        if (!verified) {
          throw new Error('Verification read-back mismatch');
        }

        // Save to user's isolated local cache
        saveUserCache(currentUser.uid, merged);
        setExpenses(merged);
        setSyncStatus('synced');
        setLastSynced(new Date());
        playSound('sync_success', settings.soundEffects, settings.soundVolume);
        return true;
      } catch (err: any) {
        console.error('Sync failure:', err?.message || err);
        setSyncStatus('error');
        if (err?.message === 'AUTH_EXPIRED') {
          onShowToast('Google authorization has expired. Please sign in again to continue syncing.', 'error');
        } else {
          onShowToast('Cloud synchronization failed. Changes are kept safe in your local cache.', 'error');
        }
        return false;
      } finally {
        setIsSyncing(false);
      }
    },
    [settings.currencyDisplay, onShowToast]
  );

  const executeSyncRef = useRef(executeSync);
  executeSyncRef.current = executeSync;

  // 3. Debounced Sync Trigger
  const triggerSync = useCallback(
    (updatedExpenses: Expense[]) => {
      const currentUser = userRef.current;
      if (!currentUser) return;

      // Optimistically cache locally first
      saveUserCache(currentUser.uid, updatedExpenses);

      if (!navigator.onLine) {
        setSyncStatus('offline');
        return;
      }

      setSyncStatus('syncing');
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }

      syncTimeoutRef.current = setTimeout(() => {
        executeSyncRef.current(updatedExpenses);
      }, 1200);
    },
    []
  );

  // 4. Network status monitoring - registered once
  useEffect(() => {
    const handleOnline = () => {
      if (userRef.current && syncStatusRef.current === 'offline') {
        triggerSync(latestExpensesRef.current);
      }
    };
    const handleOffline = () => {
      if (userRef.current) {
        setSyncStatus('offline');
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [triggerSync]);

  // 5. Auth State Observer - registered ONCE on mount with stable ref dependencies
  useEffect(() => {
    const unsubscribe = subscribeToAuthChange(async (googleUser, token) => {
      const wasLoggedIn = prevUserRef.current !== null;
      prevUserRef.current = googleUser;
      userRef.current = googleUser;
      setUser(googleUser);

      if (googleUser && token) {
        // Check for pre-existing unauthenticated local data that needs migration
        if (hasUnauthenticatedExpenses()) {
          setNeedsMigration(true);
          return;
        }

        // Load cached user expenses or fetch from cloud
        const cached = loadUserCache(googleUser.uid);
        if (cached && cached.length > 0) {
          setExpenses(cached);
        }

        // Run cloud sync
        await executeSyncRef.current(cached || [], token);
      } else if (googleUser && !token) {
        // Session restored after page refresh; load user-isolated cache
        const cached = loadUserCache(googleUser.uid);
        if (cached && cached.length > 0) {
          setExpenses(cached);
        }
        setSyncStatus('unauthenticated');
      } else if (!googleUser) {
        // Sign-out or initial unauthenticated load
        driveFileIdRef.current = null;
        setSyncStatus('unauthenticated');
        setLastSynced(null);
        setNeedsMigration(false);
        // ONLY reload local expenses if a user was previously logged in and has now explicitly signed out
        if (wasLoggedIn) {
          const local = loadExpenses();
          setExpenses(local);
        }
      }
    });

    return () => {
      unsubscribe();
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, []); // Empty dependency array ensures zero re-subscription loops!

  // 6. Sign In Handler
  const handleSignIn = async () => {
    try {
      setSyncStatus('syncing');
      const { user: authedUser, token } = await signInWithGoogle();
      userRef.current = authedUser;
      prevUserRef.current = authedUser;
      setUser(authedUser);

      if (hasUnauthenticatedExpenses()) {
        setNeedsMigration(true);
        onShowToast('Connected with Google. Checking local expenses...', 'info');
      } else {
        onShowToast(`Signed in as ${authedUser.displayName || authedUser.email}`);
        await executeSyncRef.current(loadUserCache(authedUser.uid) || [], token);
      }
    } catch (err: any) {
      setSyncStatus('unauthenticated');
      onShowToast(err.message || 'Google sign-in could not be completed.', 'error');
    }
  };

  // 7. Migration Decision Handler
  const handleMigration = async (option: MigrationOption) => {
    const currentUser = userRef.current;
    const token = getAccessToken();
    if (!currentUser || !token) {
      setNeedsMigration(false);
      return;
    }

    if (option === 'keep_local') {
      // Stay offline: sign out of cloud, leave local data intact
      await signOutUser();
      setNeedsMigration(false);
      onShowToast('Cloud sync canceled. Keeping expenses offline.', 'info');
      return;
    }

    // Always create a persistent local backup before migration
    backupUnauthenticatedExpenses();

    if (option === 'merge') {
      try {
        setSyncStatus('syncing');
        const localUnauthed = getUnauthenticatedExpenses();

        // Ensure Drive file exists
        const fileId = await getOrCreateDriveFileId(token);
        driveFileIdRef.current = fileId;
        const remoteData = await readDriveData(fileId, token);
        const remoteExpenses = remoteData?.expenses || [];

        // Deterministic merge
        const { merged } = mergeExpenseSets(localUnauthed, remoteExpenses);

        // Upload to Drive
        const payload = {
          version: 1 as const,
          appId: 'smartspend' as const,
          lastUpdated: new Date().toISOString(),
          deviceOrigin: 'SmartSpend Web',
          expenses: merged,
          settings: { currencyDisplay: settings.currencyDisplay },
        };
        await writeDriveData(fileId, payload, token);

        // Verify independent read
        const verified = await verifyDriveSync(fileId, merged.length, token);
        if (!verified) {
          throw new Error('Migration verification failed');
        }

        // Migration confirmed: Clear legacy key and save to user cache
        clearUnauthenticatedExpenses();
        saveUserCache(currentUser.uid, merged);
        setExpenses(merged);
        setNeedsMigration(false);
        setSyncStatus('synced');
        setLastSynced(new Date());
        onShowToast('Successfully synchronized your local expenses to Google Drive!', 'success');
      } catch (err: any) {
        console.error('Migration merge error:', err);
        setSyncStatus('error');
        onShowToast('Cloud sync failed. Your local data remains safely preserved.', 'error');
      }
    } else if (option === 'start_fresh') {
      try {
        setSyncStatus('syncing');
        clearUnauthenticatedExpenses();
        const fileId = await getOrCreateDriveFileId(token);
        driveFileIdRef.current = fileId;
        const remoteData = await readDriveData(fileId, token);
        const remoteExpenses = remoteData?.expenses || [];

        saveUserCache(currentUser.uid, remoteExpenses);
        setExpenses(remoteExpenses);
        setNeedsMigration(false);
        setSyncStatus('synced');
        setLastSynced(new Date());
        onShowToast('Started fresh with your Google Drive data.', 'info');
      } catch (err: any) {
        console.error('Start fresh error:', err);
        setSyncStatus('error');
        onShowToast('Failed to load Google Drive data.', 'error');
      }
    }
  };

  // 8. Sign Out Handler
  const handleSignOut = async () => {
    try {
      await signOutUser();
      driveFileIdRef.current = null;
      setSyncStatus('unauthenticated');
      setLastSynced(null);
      onShowToast("You've been signed out.", 'info');
    } catch (err) {
      console.error('Sign-out error:', err);
    }
  };

  // 9. Disconnect Google Drive Handler (Does NOT delete cloud files)
  const handleDisconnectDrive = async () => {
    await handleSignOut();
    onShowToast('Google Drive disconnected. Your cloud data remains safe in Drive.', 'info');
  };

  // 10. Explicit Delete Cloud Data Handler (Permanent destruction on Drive)
  const handleDeleteCloudData = async (): Promise<boolean> => {
    const currentUser = userRef.current;
    const token = getAccessToken();
    if (!token || !driveFileIdRef.current) return false;

    try {
      await deleteDriveFile(driveFileIdRef.current, token);
      driveFileIdRef.current = null;
      if (currentUser) {
        saveUserCache(currentUser.uid, []);
      }
      setExpenses([]);
      setSyncStatus('synced');
      onShowToast('SmartSpend data deleted from Google Drive.', 'info');
      return true;
    } catch (err) {
      console.error('Failed to delete Drive data:', err);
      onShowToast('Failed to delete Google Drive data.', 'error');
      return false;
    }
  };

  // 11. Local mutations with automatic sync trigger
  const addExpense = (
    data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
  ): Expense => {
    const now = new Date().toISOString();
    const newExpense: Expense = {
      ...data,
      id: `exp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    const updatedList = [newExpense, ...expenses];
    setExpenses(updatedList);

    if (userRef.current) {
      triggerSync(updatedList);
    } else {
      saveExpenses(updatedList);
    }

    return newExpense;
  };

  const updateExpense = (updated: Expense): Expense[] => {
    const now = new Date().toISOString();
    const withTimestamp: Expense = {
      ...updated,
      updatedAt: now,
      deletedAt: null,
    };

    const updatedList = expenses.map((item) =>
      item.id === updated.id ? withTimestamp : item
    );
    setExpenses(updatedList);

    if (userRef.current) {
      triggerSync(updatedList);
    } else {
      saveExpenses(updatedList);
    }

    return updatedList;
  };

  const deleteExpense = (id: string): Expense[] => {
    const now = new Date().toISOString();
    const updatedList = expenses.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          deletedAt: now,
          updatedAt: now,
        };
      }
      return item;
    });

    setExpenses(updatedList);

    if (userRef.current) {
      triggerSync(updatedList);
    } else {
      saveExpenses(updatedList);
    }

    return updatedList;
  };

  const setManualDataset = (dataset: Expense[]) => {
    setExpenses(dataset);
    if (userRef.current) {
      triggerSync(dataset);
    } else {
      saveExpenses(dataset);
    }
  };

  // Stable memoized active expenses list
  const activeExpenses = useMemo(() => getActiveExpenses(expenses), [expenses]);

  return {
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
    triggerManualSync: async () => {
      const token = getAccessToken();
      const currentUser = userRef.current;
      if (!token && currentUser) {
        await handleSignIn();
      } else {
        await executeSyncRef.current(expenses);
      }
    },
    addExpense,
    updateExpense,
    deleteExpense,
    setManualDataset,
  };
}
