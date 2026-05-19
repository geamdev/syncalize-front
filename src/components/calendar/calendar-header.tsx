'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Search, Plus } from 'lucide-react';

interface CalendarHeaderProps {
  currentMonth: Date;
  onMonthPicker: () => void;
  onAddEvent: () => void;
}

export function CalendarHeader({ currentMonth, onMonthPicker, onAddEvent }: CalendarHeaderProps) {
  const start = format(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1), 'MMM d, yyyy');
  const end = format(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0), 'MMM d, yyyy');
  const monthStr = format(currentMonth, 'MMMM yyyy');

  return (
    <div className="px-6 pt-4 pb-2">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-[26px] font-bold text-gray-900 leading-tight">{monthStr}</h1>
          <p className="text-sm text-gray-400 mt-0.5">{start} – {end}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onAddEvent}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add event
          </button>
        </div>
      </div>
    </div>
  );
}