'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { X, Calendar } from 'lucide-react';

interface AddEventModalProps {
  visible: boolean;
  currentMonth: Date;
  onClose: () => void;
  onSave: (title: string, date: Date) => void;
}

export function AddEventModal({ visible, currentMonth, onClose, onSave }: AddEventModalProps) {
  const [title, setTitle] = useState('');

  if (!visible) return null;

  const handleSave = () => {
    if (title.trim()) {
      onSave(title.trim(), currentMonth);
      setTitle('');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">New Event</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title"
              autoFocus
              className="w-full text-lg border-b border-gray-200 pb-3 bg-transparent focus:outline-none focus:border-gray-400 transition-colors placeholder:text-gray-300"
            />
          </div>

          <div className="flex items-center gap-3 py-3 border-b border-gray-100">
            <Calendar className="w-5 h-5 text-gray-400" />
            <span className="text-sm text-gray-700">
              {format(currentMonth, 'EEEE, MMMM d, yyyy')}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-semibold text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}