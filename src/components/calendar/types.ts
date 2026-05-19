export interface CalendarEvent {
  id: string;
  title: string;
  startTime: Date | string;
  endTime: Date | string;
  color: string;
  description?: string;
  location?: string;
  isAllDay?: boolean;
  calendar?: {
    id: string;
    name: string;
    color: string;
    provider?: string;
  };
  providerMetadata?: any;
}

export const EVENT_COLORS = {
  blue: '#93C5FD',
  green: '#86EFAC',
  orange: '#FCD34D',
  purple: '#C4B5FD',
} as const;