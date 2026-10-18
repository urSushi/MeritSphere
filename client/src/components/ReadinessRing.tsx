import React from 'react';

interface ReadinessRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

export const ReadinessRing: React.FC<ReadinessRingProps> = ({
  score,
  size = 100,
  strokeWidth = 10,
  showLabel = true
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const clampedScore = Math.min(100, Math.max(0, score));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  let colorClass = 'stroke-rose-500 dark:stroke-rose-400';
  let bgFillText = 'text-rose-600 dark:text-rose-400';
  if (clampedScore >= 80) {
    colorClass = 'stroke-emerald-500 dark:stroke-emerald-400';
    bgFillText = 'text-emerald-600 dark:text-emerald-400';
  } else if (clampedScore >= 50) {
    colorClass = 'stroke-amber-500 dark:stroke-amber-400';
    bgFillText = 'text-amber-600 dark:text-amber-400';
  }

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-100 dark:text-slate-800"
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={`${colorClass} transition-all duration-1000 ease-out`}
          fill="transparent"
        />
      </svg>
      {showLabel && (
        <div className="absolute flex flex-col items-center justify-center">
          <span className={`font-extrabold text-base ${bgFillText}`}>
            {clampedScore}%
          </span>
          <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
            Ready
          </span>
        </div>
      )}
    </div>
  );
};
