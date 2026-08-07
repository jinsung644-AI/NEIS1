import React, { useRef, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import { CalendarEventItem } from '../types';

interface CalendarViewProps {
  events: CalendarEventItem[];
  isDarkMode: boolean;
  onEventClick: (event: CalendarEventItem) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  isDarkMode,
  onEventClick,
}) => {
  const calendarRef = useRef<FullCalendar>(null);

  useEffect(() => {
    if (calendarRef.current) {
      const api = calendarRef.current.getApi();
      api.updateSize();
    }
  }, [events, isDarkMode]);

  // Transform CalendarEventItem to FullCalendar format
  const fcEvents = events.map((item) => ({
    id: item.id,
    title: item.title,
    date: item.date,
    backgroundColor: item.backgroundColor,
    borderColor: item.borderColor,
    textColor: item.textColor,
    extendedProps: {
      category: item.category,
      categoryLabel: item.categoryLabel,
      originalRow: item.originalRow,
      item: item,
    },
  }));

  return (
    <div className={`w-full bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-slate-800 ${isDarkMode ? 'dark-calendar' : 'light-calendar'}`}>
      <style>{`
        .fc {
          --fc-border-color: ${isDarkMode ? 'rgba(51, 65, 85, 0.6)' : '#E5E7EB'};
          --fc-button-bg-color: #000000;
          --fc-button-border-color: #000000;
          --fc-button-hover-bg-color: #1f2937;
          --fc-button-hover-border-color: #1f2937;
          --fc-button-active-bg-color: #2563eb;
          --fc-button-active-border-color: #2563eb;
          --fc-event-resizer-thickness: 8px;
          --fc-page-bg-color: transparent;
          font-family: inherit;
        }
        .dark .fc {
          --fc-button-bg-color: #3b82f6;
          --fc-button-border-color: #3b82f6;
          --fc-button-hover-bg-color: #2563eb;
          --fc-button-hover-border-color: #2563eb;
        }
        .fc .fc-toolbar-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: ${isDarkMode ? '#f8fafc' : '#1D1D1F'};
          letter-spacing: -0.01em;
        }
        @media (min-width: 640px) {
          .fc .fc-toolbar-title {
            font-size: 1.35rem;
          }
        }
        .fc .fc-button {
          border-radius: 9999px !important;
          font-weight: 500 !important;
          font-size: 0.8125rem !important;
          padding: 0.4rem 1rem !important;
          box-shadow: none !important;
          transition: all 0.15s ease;
        }
        .fc-theme-standard td, .fc-theme-standard th {
          border-color: ${isDarkMode ? 'rgba(51, 65, 85, 0.5)' : '#E5E7EB'};
        }
        .fc .fc-col-header-cell-cushion {
          color: ${isDarkMode ? '#94a3b8' : '#6B7280'};
          font-weight: 600;
          font-size: 0.75rem;
          padding: 10px 0;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .fc .fc-daygrid-day-number {
          color: ${isDarkMode ? '#cbd5e1' : '#1D1D1F'};
          font-weight: 600;
          font-size: 0.8125rem;
          padding: 6px 8px;
        }
        .fc .fc-day-today {
          background-color: ${isDarkMode ? 'rgba(30, 58, 138, 0.2)' : '#EFF6FF'} !important;
        }
        .fc .fc-day-today .fc-daygrid-day-number {
          color: #2563eb !important;
          font-weight: 700;
        }
        .fc-daygrid-event {
          border-radius: 0.375rem !important;
          padding: 2px 6px !important;
          margin-top: 2px !important;
          font-size: 0.75rem !important;
          font-weight: 500 !important;
          cursor: pointer !important;
          border-width: 1px !important;
          box-shadow: none !important;
          transition: transform 0.1s ease, box-shadow 0.1s ease !important;
        }
        .fc-daygrid-event:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 4px rgba(0,0,0,0.06) !important;
          z-index: 10 !important;
        }
        .fc-list-day-cushion {
          background-color: ${isDarkMode ? '#0f172a' : '#F9FAFB'} !important;
          color: ${isDarkMode ? '#e2e8f0' : '#1D1D1F'} !important;
        }
        .fc-list-event:hover td {
          background-color: ${isDarkMode ? '#1e293b' : '#F3F4F6'} !important;
        }
      `}</style>


      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, interactionPlugin, listPlugin]}
        initialView="dayGridMonth"
        locale="ko"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,listMonth',
        }}
        buttonText={{
          today: '오늘',
          month: '월간',
          list: '목록',
        }}
        events={fcEvents}
        eventClick={(info) => {
          const item = info.event.extendedProps.item as CalendarEventItem;
          if (item) {
            onEventClick(item);
          }
        }}
        height="auto"
        aspectRatio={1.5}
        dayMaxEvents={3}
        moreLinkText={(num) => `+${num}개 더보기`}
      />
    </div>
  );
};
