import React from 'react';
import { ChecklistItem } from '../types/index.js';
import { CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ReadinessChecklistProps {
  items: ChecklistItem[];
  compact?: boolean;
}

export const ReadinessChecklist: React.FC<ReadinessChecklistProps> = ({ items, compact = false }) => {
  return (
    <div className="space-y-2.5">
      {items.map((item) => (
        <div
          key={item.id}
          className={`flex items-start justify-between gap-3 p-3 rounded-xl border transition-all ${
            item.isComplete
              ? 'bg-emerald-50/50 border-emerald-200/80 text-emerald-950 dark:bg-emerald-950/30 dark:border-emerald-800/60 dark:text-emerald-200'
              : 'bg-amber-50/50 border-amber-200/80 text-amber-950 dark:bg-amber-950/30 dark:border-amber-800/60 dark:text-amber-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {item.isComplete ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-xs font-bold leading-snug">
                {item.label}
              </div>
              {item.detail && (
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {item.detail}
                </div>
              )}
            </div>
          </div>

          {!item.isComplete && !compact && item.type === 'DOCUMENT' && (
            <Link
              to="/documents"
              className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 flex items-center gap-1 flex-shrink-0 pt-0.5"
            >
              Upload <ArrowRight className="w-3 h-3" />
            </Link>
          )}

          {!item.isComplete && !compact && item.type === 'PROFILE' && (
            <Link
              to="/profile"
              className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 flex items-center gap-1 flex-shrink-0 pt-0.5"
            >
              Update <ArrowRight className="w-3 h-3" />
            </Link>
          )}
        </div>
      ))}
    </div>
  );
};
