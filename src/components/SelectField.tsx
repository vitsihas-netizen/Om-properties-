import type { SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  compact?: boolean;
}

export function SelectField({ compact = false, className = '', children, ...props }: SelectFieldProps) {
  return (
    <div className={`relative ${compact ? 'inline-block' : 'w-full'}`}>
      <select
        {...props}
        className={`appearance-none ${
          compact ? 'pl-3 pr-9 py-1.5 text-[12px]' : 'w-full pl-3.5 pr-10 py-2.5'
        } cursor-pointer ${className}`}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#5E646C] dark:text-[#A3A8B0] stroke-[1.6] ${
          compact ? 'right-2.5 w-3.5 h-3.5' : 'right-3.5 w-4 h-4'
        }`}
      />
    </div>
  );
}
