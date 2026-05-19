'use client';

import { cn } from '@/lib/utils';

const FILTERS = ['All events', 'Shared', 'Public', 'Archived'] as const;

interface FilterTabsProps {
  selected: 'all' | 'shared' | 'public' | 'archived';
  onChange: (filter: 'all' | 'shared' | 'public' | 'archived') => void;
}

export function FilterTabs({ selected, onChange }: FilterTabsProps) {
  return (
    <div className="flex items-center gap-2 p-1 bg-gray-100 rounded-full">
      {FILTERS.map((filter) => {
        const key = filter.toLowerCase().replace(' events', '') as 'all' | 'shared' | 'public' | 'archived';
        const isSelected = selected === key;
        return (
          <button
            key={filter}
            onClick={() => onChange(key)}
            className={cn(
              'px-4 py-1.5 rounded-full text-sm transition-all',
              isSelected
                ? 'bg-white text-gray-900 font-medium shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {filter}
          </button>
        );
      })}
    </div>
  );
}