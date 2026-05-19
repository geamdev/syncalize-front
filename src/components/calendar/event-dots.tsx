'use client';

import { useState, useEffect } from 'react';
import type { CalendarEvent } from './types';

interface EventDotsProps {
  events: CalendarEvent[];
  maxVisible?: number;
  onEventPress?: (event: CalendarEvent) => void;
}

export function EventDots({ events, maxVisible = 3, onEventPress }: EventDotsProps) {
  const [isLarge, setIsLarge] = useState(false);

  useEffect(() => {
    const check = () => setIsLarge(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const visible = events.slice(0, maxVisible);
  const overflow = events.length - maxVisible;

  if (!isLarge) {
    return (
      <div className="flex flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-x-1">
          {visible.map((event) => (
            <button
              key={event.id}
              onClick={(e) => {
                e.stopPropagation();
                onEventPress?.(event);
              }}
              className="w-1.5 h-1.5 rounded-full hover:scale-125 transition-transform"
              style={{ backgroundColor: event.color }}
              title={event.title}
            />
          ))}
        </div>
        {overflow > 0 && (
          <p className="text-[10px] text-gray-400">+{overflow} more</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5">
      {visible.map((event) => (
        <button
          key={event.id}
          onClick={(e) => {
            e.stopPropagation();
            onEventPress?.(event);
          }}
          className="w-full text-left text-[11px] px-1.5 py-0.5 rounded border-l-2 truncate transition-all hover:opacity-80 flex items-center gap-1.5"
          style={{
            backgroundColor: `${event.color}15`,
            borderLeftColor: event.color,
            color: event.color,
          }}
          title={event.title}
        >
          <span
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: event.color }}
          />
          <span className="truncate">{event.title}</span>
        </button>
      ))}
      {overflow > 0 && (
        <p className="text-[10px] text-gray-400">+{overflow} more</p>
      )}
    </div>
  );
}