import React, { useState } from 'react';
import AdminLayout from './AdminLayout';
import AdminCalendarView from '../AdminCalendarView';
import { BookingRecord } from '../../../types/booking';
import { X, Video } from 'lucide-react';

interface AdminCalendarPageProps {
  bookings: BookingRecord[];
}

export default function AdminCalendarPage({ bookings }: AdminCalendarPageProps) {
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);

  return (
    <AdminLayout title="Master Calendar Schedule">
      <AdminCalendarView bookings={bookings} onSelectBooking={setSelectedBooking} />

      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-black/5 pb-3">
              <h3 className="font-bold text-base text-[#111111]">Session #{selectedBooking.id}</h3>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close session details"
                className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div><span className="text-black/40 font-semibold">Client:</span> <span className="font-bold">{selectedBooking.customer.fullName}</span></div>
              <div><span className="text-black/40 font-semibold">Email:</span> <span className="font-bold">{selectedBooking.customer.email}</span></div>
              <div><span className="text-black/40 font-semibold">Meeting:</span> <span className="font-bold text-brand">{selectedBooking.meetingTitle} ({selectedBooking.duration}m)</span></div>
              <div><span className="text-black/40 font-semibold">Date & Time:</span> <span className="font-bold">{selectedBooking.date} @ {selectedBooking.timeSlot}</span></div>
              <div><span className="text-black/40 font-semibold">Host:</span> <span className="font-bold">{selectedBooking.assignedTeamMember.name}</span></div>
              <div><span className="text-black/40 font-semibold">Status:</span> <span className="font-bold uppercase">{selectedBooking.status}</span></div>
            </div>
            <div className="pt-3 border-t border-black/5 flex items-center justify-between gap-2">
              <a
                href={selectedBooking.googleMeetLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
              >
                <Video size={14} /> Launch Google Meet
              </a>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
