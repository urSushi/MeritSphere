import React from 'react';
import { DeadlineInfo } from '../types/index.js';
import { Clock, AlertCircle } from 'lucide-react';

interface DeadlineBadgeProps {
  deadlineInfo?: DeadlineInfo;
  deadlineString?: string;
}

export const DeadlineBadge: React.FC<DeadlineBadgeProps> = ({ deadlineInfo }) => {
  if (!deadlineInfo) return null;

  if (deadlineInfo.isExpired) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
        <Clock className="w-3.5 h-3.5" />
        Expired
      </span>
    );
  }

  if (deadlineInfo.urgency === 'CRITICAL') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 animate-pulse">
        <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
        {deadlineInfo.daysRemaining === 0 ? 'Due Today!' : `${deadlineInfo.daysRemaining} days left!`}
      </span>
    );
  }

  if (deadlineInfo.urgency === 'WARNING') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
        <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
        {deadlineInfo.daysRemaining} days left
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/80">
      <Clock className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
      {deadlineInfo.daysRemaining} days left
    </span>
  );
};
