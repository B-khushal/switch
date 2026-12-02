import React, { useMemo } from 'react';
import AdminLayout from './AdminLayout';
import { BookingRecord } from '../../../types/booking';
import { computeRealAdminMetrics, getAuditLogs } from '../../../services/adminStore';
import { Clock, Video, Users, ArrowRight, Calendar, PlusCircle, Activity } from 'lucide-react';
import { useNavigate } from '../../../router/router';

interface AdminDashboardPageProps {
  bookings: BookingRecord[];
}

export default function AdminDashboardPage({ bookings }: AdminDashboardPageProps) {
  const navigate = useNavigate();
  const metrics = useMemo(() => computeRealAdminMetrics(bookings), [bookings]);
  const recentLogs = useMemo(() => getAuditLogs().slice(0, 4), [bookings]);

  const upcomingBookings = useMemo(
    () => bookings.filter((b) => b.status === 'upcoming' || b.status === 'rescheduled').slice(0, 5),
    [bookings]
  );

  return (
    <AdminLayout title="Overview Dashboard">
      <div className="space-y-6 lg:space-y-8">
        {/* Metric Cards Grid (100% live computed from actual bookings & team state) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
          <div className="bg-white p-5 sm:p-6 rounded-[24px] border border-black/5 shadow-sm space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-black/40">Total Bookings</span>
            <div className="text-3xl font-bold text-[#111111]">{metrics.totalBookings}</div>
            <div className="text-[11px] font-semibold text-black/50">
              {metrics.completedCount} completed · {metrics.cancelledCount} cancelled
            </div>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-[24px] border border-black/5 shadow-sm space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-black/40">Upcoming Sessions</span>
            <div className="text-3xl font-bold text-brand">{metrics.upcomingCount}</div>
            <div className="text-[11px] font-semibold text-brand">
              {metrics.avgDuration > 0 ? `Avg ${metrics.avgDuration} min duration` : 'No scheduled sessions yet'}
            </div>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-[24px] border border-black/5 shadow-sm space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-black/40">Active Retention Rate</span>
            <div className="text-3xl font-bold text-emerald-600">{metrics.conversionRate}</div>
            <div className="text-[11px] font-semibold text-emerald-600">
              Team availability: {metrics.utilizationRate}
            </div>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-[24px] border border-black/5 shadow-sm space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-black/40">Est. Pipeline Value</span>
            <div className="text-3xl font-bold text-indigo-600">{metrics.revenueInfluenced}</div>
            <div className="text-[11px] font-semibold text-indigo-600">Based on active client budgets</div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Upcoming Meetings */}
          <div className="xl:col-span-2 bg-white p-5 sm:p-6 rounded-[28px] border border-black/5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-black/5 pb-4 gap-3">
              <h2 className="font-bold text-base text-[#111111]">Upcoming Meeting Schedule</h2>
              <button
                type="button"
                onClick={() => navigate('/admin/meetings')}
                className="text-xs font-bold text-brand hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                <span>View All ({bookings.length})</span> <ArrowRight size={14} />
              </button>
            </div>

            {upcomingBookings.length === 0 ? (
              <div className="py-10 px-4 text-center bg-[#FAFAFA] rounded-2xl border border-dashed border-black/10 space-y-3">
                <Calendar className="w-8 h-8 text-black/25 mx-auto" />
                <div>
                  <p className="text-sm font-bold text-[#111111]">No upcoming meetings scheduled</p>
                  <p className="text-xs text-black/50 mt-1">
                    Bookings created through the scheduler or Meetings page appear here automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/admin/meetings')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-white text-xs font-bold shadow-sm hover:bg-orange-600 transition-colors cursor-pointer"
                >
                  <PlusCircle size={14} />
                  <span>Manage or Add Booking</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingBookings.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => navigate('/admin/meetings')}
                    className="p-4 rounded-2xl bg-[#FAFAFA] border border-black/5 hover:border-brand/30 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-orange-50 text-brand font-bold text-xs flex flex-col items-center justify-center shrink-0">
                        <span>{b.duration}m</span>
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#111111] truncate">{b.customer.fullName}</div>
                        <div className="text-xs text-black/50 truncate">
                          {b.meetingTitle} · {b.date} @ {b.timeSlot}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 self-start sm:self-center shrink-0">
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Quick Actions + Recent Audit Activity */}
          <div className="space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-[28px] border border-black/5 shadow-sm space-y-4">
              <h2 className="font-bold text-base text-[#111111] border-b border-black/5 pb-4">Quick Admin Actions</h2>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/admin/meetings')}
                  className="w-full text-left p-3.5 rounded-xl bg-[#FAFAFA] hover:bg-orange-50 hover:text-brand font-bold text-xs border border-black/5 transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>Manage Meetings</span>
                  <Clock size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/admin/team')}
                  className="w-full text-left p-3.5 rounded-xl bg-[#FAFAFA] hover:bg-orange-50 hover:text-brand font-bold text-xs border border-black/5 transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>Round Robin Team</span>
                  <Users size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/admin/google')}
                  className="w-full text-left p-3.5 rounded-xl bg-[#FAFAFA] hover:bg-orange-50 hover:text-brand font-bold text-xs border border-black/5 transition-all flex items-center justify-between cursor-pointer"
                >
                  <span>Google OAuth & Meet</span>
                  <Video size={16} />
                </button>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-[28px] border border-black/5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-black/5 pb-3">
                <h2 className="font-bold text-sm text-[#111111] flex items-center gap-2">
                  <Activity size={15} className="text-brand" />
                  <span>Recent Activity</span>
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/admin/logs')}
                  className="text-[11px] font-bold text-brand hover:underline cursor-pointer"
                >
                  Audit Logs
                </button>
              </div>
              {recentLogs.length === 0 ? (
                <p className="text-xs text-black/40 py-2">No audit events recorded yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {recentLogs.map((log) => (
                    <div key={log.id} className="text-xs border-b border-black/5 last:border-b-0 pb-2 last:pb-0">
                      <div className="font-bold text-[#111111] truncate">{log.event}</div>
                      <div className="text-[11px] text-black/50 flex items-center justify-between gap-2 mt-0.5">
                        <span className="truncate">{log.user}</span>
                        <span className="shrink-0 font-mono text-[10px]">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
