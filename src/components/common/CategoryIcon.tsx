import React from 'react';
import {
  Utensils,
  Car,
  GraduationCap,
  ShoppingBag,
  Receipt,
  HeartPulse,
  Film,
  Layers,
} from 'lucide-react';
import { Category } from '../../types/expense';
import { CATEGORY_COLORS } from '../../utils/formatters';

interface CategoryIconProps {
  category: Category;
  size?: 'sm' | 'md' | 'lg';
  withBackground?: boolean;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  size = 'md',
  withBackground = true,
}) => {
  const iconProps = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }[size];

  const containerSizes = {
    sm: 'w-7 h-7 rounded-lg',
    md: 'w-9 h-9 rounded-xl',
    lg: 'w-11 h-11 rounded-2xl',
  }[size];

  const renderIcon = () => {
    switch (category) {
      case 'Food':
        return <Utensils className={iconProps} />;
      case 'Transport':
        return <Car className={iconProps} />;
      case 'Study':
        return <GraduationCap className={iconProps} />;
      case 'Shopping':
        return <ShoppingBag className={iconProps} />;
      case 'Bills':
        return <Receipt className={iconProps} />;
      case 'Health':
        return <HeartPulse className={iconProps} />;
      case 'Entertainment':
        return <Film className={iconProps} />;
      case 'Other':
      default:
        return <Layers className={iconProps} />;
    }
  };

  const style = CATEGORY_COLORS[category] || CATEGORY_COLORS.Other;

  if (!withBackground) {
    return <span className={style.text}>{renderIcon()}</span>;
  }

  return (
    <div
      className={`flex items-center justify-center shrink-0 border ${containerSizes} ${style.bg} ${style.text} ${style.border}`}
    >
      {renderIcon()}
    </div>
  );
};
