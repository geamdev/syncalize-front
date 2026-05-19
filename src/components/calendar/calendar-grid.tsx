'use client';

import { useMemo, useCallback } from 'react';
import { DayCell } from './day-cell';
import { isSameDay, startOfWeek, endOfWeek, addDays } from 'date-fns';
import type { CalendarEvent } from './types';

interface CalendarGridProps {
  currentMonth: Date;
  events: CalendarEvent[];
  onDayPress: (date: Date) => void;
  onEventPress: (event: CalendarEvent) => void;
  expandedDay: Date | null;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function CalendarGrid({ currentMonth, events, onDayPress, onEventPress, expandedDay }: CalendarGridProps) {
  const days = useMemo(() => {
    const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
    const start = startOfWeek(firstDay, { weekStartsOn: 1 });
    const end = endOfWeek(lastDay, { weekStartsOn: 1 });
    const result: Date[] = [];
    let current = start;
    while (current <= end) {
      result.push(current);
      current = addDays(current, 1);
    }
    return result;
  }, [currentMonth]);

  const getEventsForDay = useCallback((date: Date) => {
    return events.filter((event) => {
      const eventDate = event.startTime instanceof Date ? event.startTime : new Date(event.startTime as string);
      return isSameDay(eventDate, date);
    });
  }, [events]);

  return (
    <div className="flex-1 overflow-hidden">
      <div className="grid grid-cols-7 border-b border-gray-100">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="px-2 py-2 text-center text-[11px] font-medium text-gray-400 uppercase tracking-wide"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 flex-1" style={{ gridTemplateRows: 'repeat(6, minmax(96px, 1fr))' }}>
        {days.map((date, index) => (
          <DayCell
            key={index}
            date={date}
            currentMonth={currentMonth}
            events={getEventsForDay(date)}
            onDayPress={onDayPress}
            onEventPress={onEventPress}
            isExpanded={expandedDay !== null && isSameDay(date, expandedDay)}
          />
        ))}
      </div>
    </div>
  );
}