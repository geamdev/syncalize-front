export type Provider = 'GOOGLE' | 'MICROSOFT' | 'APPLE';

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
}

export interface Account {
  id: string;
  provider: Provider;
  providerAccountId: string;
  syncEnabled: boolean;
  lastSyncedAt: string | null;
  createdAt: string;
}

export interface Calendar {
  id: string;
  providerCalendarId: string;
  name: string;
  color: string;
  timezone: string;
  isPrimary: boolean;
  syncEnabled: boolean;
}

export interface CalendarEvent {
  id: string;
  providerEventId: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  location: string | null;
  isAllDay: boolean;
  isRecurring: boolean;
  recurrenceRule: string | null;
  attendees: Record<string, unknown> | null;
  calendarColor?: string;
}

export type ViewMode = 'day' | 'week' | 'month';

export interface CalendarFilter {
  accountId?: string;
  syncEnabled?: boolean;
}

export interface EventFilter {
  calendarId?: string;
  startDate?: string;
  endDate?: string;
}