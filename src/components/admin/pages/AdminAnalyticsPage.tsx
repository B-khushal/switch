import React, { useMemo, useState } from 'react';
import AdminLayout from './AdminLayout';
import AnalyticsView from '../AnalyticsView';
import { BookingRecord } from '../../../types/booking';
import { computeRealAdminMetrics } from '../../../services/adminStore';

interface AdminAnalyticsPageProps {
  bookings: BookingRecord[];
}

export default function AdminAnalyticsPage({ bookings }: AdminAnalyticsPageProps) {
  const [range, setRange] = useState<'all' | '30d' | '7d'>('all');

  const scopedBookings = useMemo(() => {
    if (range === 'all') return bookings;
    const cutoff = Date.now() - (range === '30d' ? 30 : 7) * 86400000;
    return bookings.filter((b) => {
      const ts = new Date(b.createdAt || b.date).getTime();
      return !Number.isNaN(ts) && ts >= cutoff;
    });
  }, [bookings, range]);

  const metrics = useMemo(() => computeRealAdminMetrics(scopedBookings), [scopedBookings]);

  return (
    <AdminLayout title="Analytics & Booking Conversion">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-black/5 shadow-sm">
          <div className="text-xs font-bold text-black/60">
            Live metrics computed directly from stored booking records ({scopedBookings.length} sessions in range).
          </div>
          <div className="flex items-center gap-1.5">
            {([
              { id: 'all', label: 'All Time' },
              { id: '30d', label: 'Last 30 Days' },
              { id: '7d', label: 'Last 7 Days' },
            ] as const).map((opt) => (
              <button
                type="button"
                key={opt.id}
                onClick={() => setRange(opt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  range === opt.id ? 'bg-brand text-white' : 'bg-[#FAFAFA] text-black/60 hover:bg-black/5'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <AnalyticsView metrics={metrics} bookings={scopedBookings} />
      </div>
    </AdminLayout>
  );
}
