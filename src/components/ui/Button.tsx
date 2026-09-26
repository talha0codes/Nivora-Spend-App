import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-medium transition-all duration-150 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 active:scale-[0.98] select-none';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 rounded-lg gap-1.5',
    md: 'text-sm px-4 py-2 rounded-xl gap-2',
    lg: 'text-base px-5 py-2.5 rounded-xl gap-2.5',
  };

  // Section 5, 6, 7: Brief, responsive, non-stuck button interaction glow
  const variantClasses = {
    primary:
      'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-semibold shadow-sm shadow-emerald-500/20 active:shadow-[0_0_18px_rgba(16,185,129,0.55)] active:brightness-105 focus-visible:ring-emerald-400',
    secondary:
      'bg-neutral-800 hover:bg-neutral-750 text-neutral-100 border border-neutral-700/70 hover:border-neutral-600 active:shadow-[0_0_14px_rgba(255,255,255,0.18)] active:border-neutral-500 focus-visible:ring-neutral-400',
    outline:
      'bg-transparent hover:bg-neutral-800/60 text-neutral-300 hover:text-white border border-neutral-750 hover:border-neutral-600 active:shadow-[0_0_14px_rgba(56,189,248,0.3)] active:border-sky-500/60 focus-visible:ring-neutral-400',
    danger:
      'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:border-rose-500/50 active:shadow-[0_0_18px_rgba(244,63,94,0.5)] active:bg-rose-500/25 focus-visible:ring-rose-400',
    ghost:
      'bg-transparent hover:bg-neutral-800/60 text-neutral-400 hover:text-neutral-200 active:bg-neutral-800/90 active:shadow-[0_0_10px_rgba(255,255,255,0.1)] focus-visible:ring-neutral-400',
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </button>
  );
};
