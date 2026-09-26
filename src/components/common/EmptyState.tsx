import React from 'react';
import { Button } from '../ui/Button';
import { FolderKanban, Plus } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? 'py-8 px-4' : 'py-14 px-6'
      } rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/30`}
    >
      <div className="w-12 h-12 rounded-2xl bg-neutral-800/80 border border-neutral-700/50 flex items-center justify-center text-neutral-400 mb-4 shadow-inner">
        {icon || <FolderKanban className="w-6 h-6 text-neutral-400" />}
      </div>
      <h3 className="text-base font-semibold text-neutral-200 tracking-tight">{title}</h3>
      <p className="text-xs sm:text-sm text-neutral-400 max-w-sm mt-1 mb-5 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" icon={<Plus className="w-4 h-4" />} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
