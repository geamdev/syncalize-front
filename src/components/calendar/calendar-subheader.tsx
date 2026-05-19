'use client';

import { format } from 'date-fns';

interface CalendarSubheaderProps {
  currentMonth: Date;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

export function CalendarSubheader({ currentMonth, onPrev, onNext, onToday }: CalendarSubheaderProps) {
  const month = format(currentMonth, 'MMM').toUpperCase();
  const day = format(currentMonth, 'dd');

  return (
    <div className="flex items-center justify-between px-6 py-3 border-y border-gray-100">
      <div className="flex items-center gap-3">
        <div className="text-center min-w-[48px]">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">{month}</p>
          <p className="text-[32px] font-bold text-gray-900 leading-none">{day}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center bg-gray-100 rounded-full p-1">
          <button
            onClick={onPrev}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
          >
            <span className="text-sm text-gray-600">←</span>
          </button>
          <button
            onClick={onToday}
            className="px-3 py-1.5 text-sm font-medium text-gray-900 hover:bg-gray-200 rounded-full transition-colors"
          >
            Today
          </button>
          <button
            onClick={onNext}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
          >
            <span className="text-sm text-gray-600">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}