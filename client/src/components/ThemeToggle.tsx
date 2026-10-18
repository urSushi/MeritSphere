import React from 'react';
import { useTheme } from '../context/ThemeContext.js';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const [rotating, setRotating] = React.useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setRotating(true);
    toggleTheme();
    setTimeout(() => setRotating(false), 500);
  };

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      title={isDark ? 'Switch to Eye-Comfort Light Theme' : 'Switch to Eye-Comfort Dark Theme'}
      className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 focus:outline-none flex-shrink-0 ${
        isDark
          ? 'bg-slate-800 text-amber-300 border border-slate-700 hover:border-slate-600 hover:bg-slate-700/80 shadow-2xs'
          : 'bg-slate-100 text-amber-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-200/80 shadow-2xs'
      } ${className}`}
    >
      <div
        className={`transition-transform duration-500 ease-out flex items-center justify-center ${
          rotating ? 'rotate-[360deg] scale-110' : 'rotate-0 scale-100'
        }`}
      >
        {isDark ? (
          <Moon className="w-4 h-4 fill-amber-300/20" />
        ) : (
          <Sun className="w-4 h-4 fill-amber-500/20" />
        )}
      </div>
    </button>
  );
};

