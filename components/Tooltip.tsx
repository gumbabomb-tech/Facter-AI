import React from 'react';
import { FactError } from '../types';

interface TooltipProps {
  visible: boolean;
  x: number;
  y: number;
  error: FactError | null;
}

const Tooltip: React.FC<TooltipProps> = ({ visible, x, y, error }) => {
  if (!visible || !error) return null;

  return (
    <div 
      className="fixed z-50 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      style={{ top: y + 24, left: Math.min(x - 20, window.innerWidth - 340) }} // Simple boundary check for right edge
    >
      <div className="bg-red-50 dark:bg-red-900/20 px-4 py-2 border-b border-red-100 dark:border-red-900/30 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500 dark:text-red-400">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <span className="font-semibold text-red-700 dark:text-red-300 text-sm">Fact Check</span>
      </div>
      <div className="p-4">
        <div className="mb-2">
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Correction</p>
          <p className="text-gray-900 dark:text-gray-100 font-medium">{error.correction}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold">Explanation</p>
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">{error.explanation}</p>
        </div>
        {error.sourceUrl && (
          <div className="mt-3 pt-2 border-t border-gray-100 dark:border-gray-700">
            <a href={error.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1">
              Verify Source
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                <polyline points="15 3 21 3 21 9"></polyline>
                <line x1="10" y1="14" x2="21" y2="3"></line>
              </svg>
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tooltip;