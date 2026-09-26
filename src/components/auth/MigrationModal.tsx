import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { MigrationOption } from '../../types/expense';
import { CloudUpload, HardDrive, RefreshCw, ShieldCheck } from 'lucide-react';

interface MigrationModalProps {
  isOpen: boolean;
  expenseCount: number;
  onSelectOption: (option: MigrationOption) => void;
}

export const MigrationModal: React.FC<MigrationModalProps> = ({
  isOpen,
  expenseCount,
  onSelectOption,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => onSelectOption('keep_local')}
      title="Existing Local Expenses Found"
      subtitle={`${expenseCount} transaction${expenseCount === 1 ? '' : 's'} recorded on this device`}
      maxWidth="md"
    >
      <div className="space-y-4">
        <div className="p-3.5 rounded-xl bg-neutral-950/80 border border-neutral-800 text-xs text-neutral-300 leading-relaxed flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            SmartSpend detected offline expenses saved in your browser. Choose how to synchronize them with your private Google Drive cloud storage.
          </span>
        </div>

        <div className="space-y-2.5 pt-1">
          {/* Option 1: Sync & Merge */}
          <button
            onClick={() => onSelectOption('merge')}
            className="w-full p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/10 text-left transition-all group flex items-start gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0 mt-0.5">
              <CloudUpload className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-neutral-100 group-hover:text-emerald-300">
                  Sync Existing Expenses
                </span>
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  Recommended
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Safely merge your {expenseCount} local transaction{expenseCount === 1 ? '' : 's'} into your private Google Drive file. No records will be replaced or lost.
              </p>
            </div>
          </button>

          {/* Option 2: Keep Local Data */}
          <button
            onClick={() => onSelectOption('keep_local')}
            className="w-full p-4 rounded-xl border border-neutral-800 bg-neutral-950/60 hover:bg-neutral-850 text-left transition-all group flex items-start gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
          >
            <div className="p-2 rounded-lg bg-neutral-800 text-neutral-300 shrink-0 mt-0.5">
              <HardDrive className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-semibold text-neutral-200 group-hover:text-neutral-100">
                Keep Local Data Offline
              </span>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Stay signed out from cloud synchronization. All expenses remain strictly stored on this device only.
              </p>
            </div>
          </button>

          {/* Option 3: Start Fresh from Cloud */}
          <button
            onClick={() => onSelectOption('start_fresh')}
            className="w-full p-4 rounded-xl border border-neutral-800 bg-neutral-950/60 hover:bg-neutral-850 text-left transition-all group flex items-start gap-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
          >
            <div className="p-2 rounded-lg bg-neutral-800 text-neutral-300 shrink-0 mt-0.5">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-semibold text-neutral-200 group-hover:text-neutral-100">
                Start Fresh
              </span>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Saves an automatic local backup, clears device cache, and loads only the data currently stored in your Google Drive.
              </p>
            </div>
          </button>
        </div>
      </div>
    </Modal>
  );
};
