'use client';

import { isSameMonth, isToday } from 'date-fns';
import { EventDots } from './event-dots';
import type { CalendarEvent } from './types';

interface DayCellProps {
  date: Date;
  currentMonth: Date;
  events: CalendarEvent[];
  onDayPress: (date: Date) => void;
  onEventPress: (event: CalendarEvent) => void;
  isExpanded: boolean;
}

export function DayCell({ date, currentMonth, events, onDayPress, onEventPress, isExpanded }: DayCellProps) {
  const isCurrentMonth = isSameMonth(date, currentMonth);
  const isTodayDate = isToday(date);
  const hasOverflow = events.length > 3;

  return (
    <div
      className={`flex flex-col min-h-24 p-2 border-b border-r border-gray-100 transition-colors hover:bg-gray-50 ${
        !isCurrentMonth ? 'bg-gray-50/50' : ''
      } ${isTodayDate ? 'bg-blue-50/30' : ''}`}
    >
      <button
        onClick={() => onDayPress(date)}
        className={`text-sm mb-1 w-6 h-6 rounded-full flex items-center justify-center ${
          isTodayDate
            ? 'bg-gray-900 text-white font-semibold'
            : ''
        } ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-600'}`}
      >
        {date.getDate()}
      </button>

      <div className="flex-1 space-y-0.5 overflow-hidden">
        {events.length > 0 && (
          <>
            <EventDots events={events} maxVisible={3} onEventPress={onEventPress} />
            {hasOverflow && !isExpanded && (
              <p className="text-[10px] text-gray-400">+{events.length - 3} more</p>
            )}
            {isExpanded &&
              events.slice(3).map((event) => (
                <button
                  key={event.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onEventPress(event);
                  }}
                  className="w-full text-left text-[10px] px-1.5 py-0.5 rounded truncate transition-colors hover:opacity-80"
                  style={{ backgroundColor: `${event.color}20`, color: event.color }}
                >
                  {event.title}
                </button>
              ))}
          </>
        )}
      </div>
    </div>
  );
}