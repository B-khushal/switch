import React, { useMemo } from 'react';
import { AdminMetrics, BookingRecord } from '../../types/booking';
import { TrendingUp, DollarSign, Clock, BarChart2 } from 'lucide-react';

interface AnalyticsViewProps {
  metrics: AdminMetrics;
  bookings?: BookingRecord[];
}

function buildDistribution(items: string[]): { label: string; count: number; pct: number }[] {
  if (items.length === 0) return [];
  const counts = new Map<string, number>();
  for (const item of items) {
    const key = item || 'Unspecified';
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([label, count]) => ({
      label,
      count,
      pct: Math.round((count / items.length) * 100),
    }));
}

export default function AnalyticsView({ metrics, bookings = [] }: AnalyticsViewProps) {
  const metricCards = [
    {
      title: 'Total Bookings',
      value: metrics.totalBookings,
      subtitle: `${metrics.upcomingCount} upcoming · ${metrics.completedCount} completed`,
      icon: BarChart2,
      color: 'text-blue-500',
    },
    {
      title: 'Est. Pipeline Value',
      value: metrics.revenueInfluenced,
      subtitle: 'Sum of active client budgets',
      icon: DollarSign,
      color: 'text-emerald-500',
    },
    {
      title: 'Active Retention Rate',
      value: metrics.conversionRate,
      subtitle: `${metrics.cancelledCount} cancelled · ${metrics.noShowCount} no-show`,
      icon: TrendingUp,
      color: 'text-amber-500',
    },
    {
      title: 'Avg Session Length',
      value: metrics.avgDuration > 0 ? `${metrics.avgDuration} mins` : '—',
      subtitle: `Team utilization ${metrics.utilizationRate}`,
      icon: Clock,
      color: 'text-purple-500',
    },
  ];

  const slotBreakdown = useMemo(() => buildDistribution(bookings.map((b) => b.timeSlot)), [bookings]);
  const typeBreakdown = useMemo(() => buildDistribution(bookings.map((b) => b.meetingTitle)), [bookings]);
  const hostBreakdown = useMemo(() => buildDistribution(bookings.map((b) => b.assignedTeamMember?.name || 'Unassigned')), [bookings]);
  const statusBreakdown = useMemo(() => buildDistribution(bookings.map((b) => b.status)), [bookings]);

  const renderBreakdownCard = (
    title: string,
    rows: { label: string; count: number; pct: number }[],
    barClass: string
  ) => (
    <div className="bg-white p-6 rounded-[28px] border border-black/5 shadow-sm space-y-4">
      <h3 className="font-bold text-[#111111] text-base">{title}</h3>
      {rows.length === 0 ? (
        <div className="py-8 text-center text-xs font-semibold text-black/40 bg-[#FAFAFA] rounded-2xl border border-dashed border-black/10">
          No booking data in this range yet.
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between gap-2 text-xs font-bold text-[#111111]">
                <span className="truncate capitalize">{item.label}</span>
                <span className="text-brand shrink-0">
                  {item.pct}% ({item.count})
                </span>
              </div>
              <div className="w-full h-2 bg-black/5 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${barClass}`} style={{ width: `${item.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white p-6 rounded-[24px] border border-black/5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-black/40">{card.title}</span>
                <div className={`p-2 rounded-xl bg-black/5 ${card.color}`}>
                  <Icon size={18} />
                </div>
              </div>
              <div className="text-3xl font-bold text-[#111111] tracking-tight">{card.value}</div>
              <div className="text-[11px] font-semibold text-black/50">{card.subtitle}</div>
            </div>
          );
        })}
      </div>

      {/* Live Analytics Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderBreakdownCard('Popular Time Slots', slotBreakdown, 'bg-brand')}
        {renderBreakdownCard('Session Type Distribution', typeBreakdown, 'bg-indigo-600')}
        {renderBreakdownCard('Bookings by Host', hostBreakdown, 'bg-emerald-600')}
        {renderBreakdownCard('Status Breakdown', statusBreakdown, 'bg-[#111111]')}
      </div>
    </div>
  );
}
