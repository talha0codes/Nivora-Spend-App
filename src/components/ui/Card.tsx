import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'glass' | 'subtle';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  hoverEffect = false,
  className = '',
  ...props
}) => {
  const variantClasses = {
    default: 'bg-neutral-900/80 border border-neutral-800/90 shadow-sm shadow-black/40',
    glass: 'bg-neutral-900/60 backdrop-blur-md border border-neutral-800/80 shadow-md shadow-black/50',
    subtle: 'bg-neutral-900/40 border border-neutral-850',
  };

  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  };

  const hoverClass = hoverEffect
    ? 'transition-all duration-200 hover:border-neutral-700/80 hover:bg-neutral-900/95'
    : '';

  return (
    <div
      className={`rounded-2xl relative overflow-hidden ${variantClasses[variant]} ${paddingClasses[padding]} ${hoverClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
