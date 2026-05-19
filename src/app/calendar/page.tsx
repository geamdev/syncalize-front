'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { gql, useMutation, useQuery } from '@apollo/client';
import { isSameDay } from 'date-fns';
import Link from 'next/link';

import { Sidebar } from '@/components/sidebar';
import { CalendarHeader } from '@/components/calendar/calendar-header';
import { CalendarSubheader } from '@/components/calendar/calendar-subheader';
import { CalendarGrid } from '@/components/calendar/calendar-grid';
import { MonthPicker } from '@/components/calendar/month-picker';
import { AddEventModal } from '@/components/calendar/add-event-modal';
import { EventDetailModal } from '@/components/calendar/event-detail-modal';
import type { CalendarEvent } from '@/components/calendar/types';

const GET_CALENDARS = gql`
  query GetCalendars {
    myCalendars {
      id
      providerCalendarId
      name
      color
      isPrimary
      syncEnabled
      provider
    }
    me {
      id
      name
      email
      accounts {
        id
        provider
      }
    }
  }
`;

const GET_EVENTS = gql`
  query GetEvents {
    myEvents {
      id
      title
      description
      startTime
      endTime
      location
      isAllDay
      calendar {
        id
        name
        color
        provider
      }
      providerMetadata
    }
  }
`;

const SYNC_ALL_ACCOUNTS = gql`
  mutation SyncAllAccounts($accountIds: [String!]!) {
    syncAllAccounts(accountIds: $accountIds) {
      success
      eventsSynced
    }
  }
`;

const EVENT_COLORS: Record<string, string> = {
  GOOGLE: '#93C5FD',
  MICROSOFT: '#86EFAC',
  APPLE: '#C4B5FD',
};

export default function CalendarPage() {
  const { user, isLoading, token } = useAuth();
  const router = useRouter();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [expandedDay, setExpandedDay] = useState<Date | null>(null);
  const [monthPickerVisible, setMonthPickerVisible] = useState(false);
  const [addEventVisible, setAddEventVisible] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [eventDetailVisible, setEventDetailVisible] = useState(false);

  const { data, refetch } = useQuery(GET_CALENDARS, {
    skip: !user,
    fetchPolicy: 'network-only',
  });

  const { data: eventsData, loading: eventsLoading } = useQuery(GET_EVENTS, {
    skip: !user,
    fetchPolicy: 'network-only',
  });

  const [syncAllAccounts] = useMutation(SYNC_ALL_ACCOUNTS);

  useEffect(() => {
    if (!isLoading && !user && !token) {
      router.push('/auth');
    }
  }, [user, isLoading, token, router]);

  useEffect(() => {
    const calendarsData = data?.myCalendars || [];
    if (user?.accounts && user.accounts.length > 0 && calendarsData.length === 0) {
      const accountIds = user.accounts.map((a: any) => a.id);
      syncAllAccounts({ variables: { accountIds } })
        .then(() => refetch())
        .catch(console.error);
    }
  }, [user, data, syncAllAccounts, refetch]);

  const calendars = data?.myCalendars || [];
  const rawEvents: CalendarEvent[] = eventsData?.myEvents || [];

  const events: CalendarEvent[] = rawEvents.map((event) => {
    const provider = event?.calendar?.provider;
    const baseColor = event?.calendar?.color || EVENT_COLORS[provider || ''] || '#93C5FD';
    return {
      ...event,
      startTime: event.startTime instanceof Date ? event.startTime : new Date(event.startTime as string),
      endTime: event.endTime instanceof Date ? event.endTime : new Date(event.endTime as string),
      color: baseColor,
    };
  });

  const navigateMonth = useCallback((direction: 'prev' | 'next') => {
    setCurrentMonth((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
    setExpandedDay(null);
  }, []);

  const goToToday = useCallback(() => {
    setCurrentMonth(new Date());
    setExpandedDay(null);
  }, []);

  const handleDayPress = useCallback((date: Date) => {
    const dayEvents = events.filter((e) => isSameDay(e.startTime, date));

    if (dayEvents.length === 0) {
      setCurrentMonth(new Date(date.getFullYear(), date.getMonth(), 1));
      setAddEventVisible(true);
      return;
    }

    if (expandedDay && isSameDay(date, expandedDay)) {
      setExpandedDay(null);
    } else if (dayEvents.length > 3) {
      setExpandedDay(date);
    } else if (dayEvents.length === 1) {
      setSelectedEvent(dayEvents[0]);
      setEventDetailVisible(true);
    } else {
      setExpandedDay(date);
    }
  }, [events, expandedDay]);

  const handleEventPress = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event);
    setEventDetailVisible(true);
  }, []);

  const handleMonthSelect = useCallback((month: Date) => {
    setCurrentMonth(month);
    setExpandedDay(null);
  }, []);

  const handleAddEvent = useCallback((title: string, date: Date) => {
    console.log('Add event:', title, date);
  }, []);

  if (isLoading || (token && !user)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-6 py-3">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-gray-700">Home</Link>
            <span>›</span>
            <span className="text-gray-900 font-medium">Calendar</span>
          </div>
        </header>

        <main className="flex-1 flex flex-col bg-white rounded-t-3xl shadow-xl overflow-hidden mt-2">
          <CalendarHeader
            currentMonth={currentMonth}
            onMonthPicker={() => setMonthPickerVisible(true)}
            onAddEvent={() => setAddEventVisible(true)}
          />

          <CalendarSubheader
            currentMonth={currentMonth}
            onPrev={() => navigateMonth('prev')}
            onNext={() => navigateMonth('next')}
            onToday={goToToday}
          />

          {eventsLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-teal-500"></div>
            </div>
          ) : calendars.length > 0 ? (
            <>
              <CalendarGrid
                currentMonth={currentMonth}
                events={events}
                onDayPress={handleDayPress}
                onEventPress={handleEventPress}
                expandedDay={expandedDay}
              />

              <div className="px-6 py-4 border-t border-gray-100">
                <h3 className="text-sm font-medium text-gray-500 mb-3">Connected Calendars</h3>
                <div className="flex flex-wrap gap-2">
                  {calendars.map((calendar: any) => {
                    const providerLabel = calendar.provider === 'GOOGLE' ? 'Google' :
                      calendar.provider === 'MICROSOFT' ? 'Outlook' :
                        calendar.provider === 'APPLE' ? 'Apple' : '';
                    return (
                      <div
                        key={calendar.id}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm"
                        style={{ backgroundColor: `${calendar.color}20`, color: calendar.color }}
                      >
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: calendar.color }} />
                        <span className="font-medium">{calendar.name}</span>
                        <span className="text-xs opacity-60">({providerLabel})</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-20">
              <div className="w-24 h-24 rounded-full bg-teal-50 flex items-center justify-center mb-4">
                <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">No calendars connected</h3>
              <p className="text-sm text-gray-400 mb-4">Connect your calendar accounts to see your events</p>
              <Link
                href="/accounts"
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-white text-sm font-medium rounded-lg hover:from-teal-600 hover:to-emerald-600 transition-colors shadow-lg shadow-teal-500/25"
              >
                Connect Account
              </Link>
            </div>
          )}
        </main>
      </div>

      <MonthPicker
        visible={monthPickerVisible}
        currentMonth={currentMonth}
        onSelect={handleMonthSelect}
        onClose={() => setMonthPickerVisible(false)}
      />

      <AddEventModal
        visible={addEventVisible}
        currentMonth={currentMonth}
        onClose={() => setAddEventVisible(false)}
        onSave={handleAddEvent}
      />

      <EventDetailModal
        event={selectedEvent}
        visible={eventDetailVisible}
        onClose={() => {
          setEventDetailVisible(false);
          setSelectedEvent(null);
        }}
      />
    </div>
  );
}