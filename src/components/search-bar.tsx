'use client';

import { Search } from 'lucide-react';

export function SearchBar() {
  return (
    <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2 flex-1 max-w-sm">
      <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
      <span className="text-sm text-gray-400 flex-1">Search events...</span>
    </div>
  );
}