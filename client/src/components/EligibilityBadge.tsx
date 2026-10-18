import React from 'react';
import { CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

interface EligibilityBadgeProps {
  status: 'Eligible' | 'Partially Eligible' | 'Not Eligible';
  percentage?: number;
}

export const EligibilityBadge: React.FC<EligibilityBadgeProps> = ({ status, percentage }) => {
  if (status === 'Eligible') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80 shadow-sm">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        Eligible {percentage !== undefined ? `(${percentage}%)` : ''}
      </span>
    );
  }

  if (status === 'Partially Eligible') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80 shadow-sm">
        <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
        Partially Eligible {percentage !== undefined ? `(${percentage}%)` : ''}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/80 shadow-sm">
      <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
      Not Eligible {percentage !== undefined ? `(${percentage}%)` : ''}
    </span>
  );
};
