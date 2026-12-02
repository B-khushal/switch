import React, { useMemo, useState } from 'react';
import { BookingRecord } from '../../types/booking';
import { Calendar, Clock, Video, Building2, ChevronLeft, ChevronRight } from 'lucide-react';

interface AdminCalendarViewProps {
  bookings: BookingRecord[];
  onSelectBooking: (booking: BookingRecord) => void;
}

function toISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function AdminCalendarView({ bookings, onSelectBooking }: AdminCalendarViewProps) {
  const [viewMode, setViewMode] = useState<'agenda' | 'day' | 'week'>('agenda');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());

  const shiftAnchor = (days: number) => {
    setAnchorDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + days);
      return next;
    });
  };

  const anchorStr = toISODate(anchorDate);
  const weekEnd = useMemo(() => {
    const end = new Date(anchorDate);
    end.setDate(end.getDate() + 6);
    return toISODate(end);
  }, [anchorDate]);

  const visibleBookings = useMemo(() => {
    const sorted = [...bookings].sort((a, b) => `${a.date} ${a.timeSlot}`.localeCompare(`${b.date} ${b.timeSlot}`));
    if (viewMode === 'agenda') return sorted;
    if (viewMode === 'day') return sorted.filter((b) => b.date === anchorStr);
    return sorted.filter((b) => b.date >= anchorStr && b.date <= weekEnd);
  }, [bookings, viewMode, anchorStr, weekEnd]);

  return (
    <div className="space-y-6">
      {/* View Switcher & Date Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-black/5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-brand" />
            <h2 className="font-bold text-[#111111] text-sm">Meeting Schedule</h2>
          </div>

          {viewMode !== 'agenda' && (
            <div className="flex items-center gap-1.5 bg-[#FAFAFA] px-2 py-1 rounded-xl border border-black/5">
              <button
                type="button"
                onClick={() => shiftAnchor(viewMode === 'day' ? -1 : -7)}
                aria-label="Previous period"
                className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => setAnchorDate(new Date())}
                className="px-2 py-0.5 text-[11px] font-bold text-brand hover:underline cursor-pointer"
              >
                Today
              </button>
              <span className="text-xs font-bold text-[#111111] px-1">
                {viewMode === 'day' ? anchorStr : `${anchorStr} → ${weekEnd}`}
              </span>
              <button
                type="button"
                onClick={() => shiftAnchor(viewMode === 'day' ? 1 : 7)}
                aria-label="Next period"
                className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {(['agenda', 'day', 'week'] as const).map((mode) => (
            <button
              type="button"
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                viewMode === mode
                  ? 'bg-brand text-white shadow-sm'
                  : 'bg-[#FAFAFA] text-black/60 hover:bg-black/5'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Schedule List */}
      <div className="space-y-3">
        {visibleBookings.length === 0 ? (
          <div className="text-center py-12 px-4 bg-white rounded-2xl border border-black/5 text-black/50 text-sm font-semibold">
            {viewMode === 'agenda'
              ? 'No scheduled meetings yet.'
              : `No meetings scheduled for ${viewMode === 'day' ? anchorStr : `${anchorStr} to ${weekEnd}`}.`}
          </div>
        ) : (
          visibleBookings.map((booking) => (
            <button
              type="button"
              key={booking.id}
              onClick={() => onSelectBooking(booking)}
              className="w-full text-left bg-white p-5 rounded-2xl border border-black/5 shadow-sm hover:shadow-md hover:border-brand/30 transition-all cursor-pointer flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 text-brand font-bold text-sm flex flex-col items-center justify-center border border-brand/20 shrink-0">
                  <span>{booking.duration}m</span>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/5 text-black/60 font-mono">
                      {booking.id}
                    </span>
                    <span className="text-xs font-bold text-brand uppercase tracking-wider">
                      {booking.meetingTitle}
                    </span>
                  </div>

                  <h3 className="font-bold text-[#111111] text-base truncate">{booking.customer.fullName}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-black/60 mt-1">
                    <span className="flex items-center gap-1 font-semibold">
                      <Building2 size={13} className="text-brand" /> {booking.customer.company || 'Private Client'}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-semibold">
                      <Clock size={13} className="text-brand" /> {booking.date} @ {booking.timeSlot}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center shrink-0">
                <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-xl text-xs font-bold border border-blue-200/50">
                  <Video size={14} />
                  <span>Google Meet</span>
                </div>
                <span className="text-xs font-bold uppercase px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {booking.status}
                </span>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
