'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { format } from 'date-fns';

interface MonthPickerProps {
  visible: boolean;
  currentMonth: Date;
  onSelect: (month: Date) => void;
  onClose: () => void;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function MonthPicker({ visible, currentMonth, onSelect, onClose }: MonthPickerProps) {
  const [selectedYear, setSelectedYear] = useState(currentMonth.getFullYear());

  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-xs shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSelectedYear((y) => y - 1)}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-lg text-gray-600">←</span>
            </button>
            <span className="text-base font-semibold text-gray-900 min-w-[60px] text-center">
              {selectedYear}
            </span>
            <button
              onClick={() => setSelectedYear((y) => y + 1)}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
            >
              <span className="text-lg text-gray-600">→</span>
            </button>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 p-4">
          {MONTHS.map((month, index) => {
            const monthDate = new Date(selectedYear, index, 1);
            const isSelected =
              currentMonth.getMonth() === index && currentMonth.getFullYear() === selectedYear;
            return (
              <button
                key={month}
                onClick={() => {
                  onSelect(monthDate);
                  onClose();
                }}
                className={`py-3 rounded-xl text-sm font-medium transition-all ${
                  isSelected
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {month.slice(0, 3)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}