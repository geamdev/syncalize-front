'use client';

import { useState } from 'react';
import { X, MapPin, Link as LinkIcon, FileText, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import type { CalendarEvent } from './types';

interface EventDetailModalProps {
  event: CalendarEvent | null;
  visible: boolean;
  onClose: () => void;
}

export function EventDetailModal({ event, visible, onClose }: EventDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'attendees'>('details');

  if (!visible || !event) return null;

  const getEventLink = (): string | null => {
    if (!event.providerMetadata) return null;
    let meta = event.providerMetadata;
    if (typeof meta === 'string') {
      try { meta = JSON.parse(meta); } catch { return null; }
    }
    if (meta?.hangoutLink) return meta.hangoutLink;
    if (meta?.meetUrl) return meta.meetUrl;
    if (meta?.onlineMeetingUrl) return meta.onlineMeetingUrl;
    if (event.location?.includes('meet.google.com')) return event.location;
    return null;
  };

  const formatEventTime = () => {
    const start = event.startTime instanceof Date ? event.startTime : new Date(event.startTime);
    const end = event.endTime instanceof Date ? event.endTime : new Date(event.endTime);
    if (event.isAllDay) return 'All day';
    return `${format(start, 'h:mm a')} – ${format(end, 'h:mm a')}`;
  };

  const eventLink = getEventLink();
  const startDate = event.startTime instanceof Date ? event.startTime : new Date(event.startTime);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-semibold text-gray-900 truncate pr-4">{event.title}</h2>
            <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {format(startDate, 'EEE, MMM d')} · {formatEventTime()}
              </span>
              {event.calendar && (
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-medium"
                  style={{ backgroundColor: `${event.calendar.color}20`, color: event.calendar.color }}
                >
                  {event.calendar.name}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'details'
                ? 'border-gray-900 text-gray-900'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Details
          </button>
          <button
            onClick={() => setActiveTab('attendees')}
            className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'attendees'
                ? 'border-gray-900 text-gray-900'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Attendees
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-64 overflow-y-auto">
          {activeTab === 'details' && (
            <>
              {event.location && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-gray-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-0.5">Location</p>
                    <p className="text-sm text-gray-900">{event.location}</p>
                  </div>
                </div>
              )}

              {eventLink && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <LinkIcon className="w-5 h-5 text-gray-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-0.5">Meeting Link</p>
                    <a
                      href={eventLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-700 underline break-all"
                    >
                      {eventLink}
                    </a>
                  </div>
                </div>
              )}

              {event.description && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-gray-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-0.5">Description</p>
                    <p className="text-sm text-gray-900 whitespace-pre-wrap">{event.description}</p>
                  </div>
                </div>
              )}

              {!event.location && !eventLink && !event.description && (
                <p className="text-center text-sm text-gray-400 py-4">No additional details</p>
              )}
            </>
          )}

          {activeTab === 'attendees' && (
            <div className="text-center text-sm text-gray-400 py-4">No attendees data</div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}