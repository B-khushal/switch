import React, { useMemo, useState } from 'react';
import AdminLayout from './AdminLayout';
import { getAuditLogs, clearAuditLogs, AuditLogEntry } from '../../../services/adminStore';
import { Search, Filter, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE = 10;

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>(() => getAuditLogs());
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((l) => {
      const matchSearch =
        !q ||
        l.event.toLowerCase().includes(q) ||
        l.user.toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q) ||
        (l.details || '').toLowerCase().includes(q);
      const matchCat = categoryFilter === 'all' || l.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [logs, searchQuery, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageLogs = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage]
  );

  const handleClear = () => {
    clearAuditLogs();
    setLogs([]);
    setConfirmClear(false);
    setPage(1);
  };

  return (
    <AdminLayout title="System Activity & Audit Logs">
      <div className="space-y-5 max-w-5xl">
        {/* Controls */}
        <div className="bg-white p-4 rounded-2xl border border-black/5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/40" aria-hidden="true" />
            <input
              type="text"
              aria-label="Search audit logs"
              placeholder="Search event, user, log ID..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#FAFAFA] border border-black/10 focus:border-brand text-xs font-semibold outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <Filter size={14} className="text-black/40" aria-hidden="true" />
              <select
                aria-label="Filter logs by category"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-[#FAFAFA] border border-black/10 text-xs font-semibold py-2 px-3 rounded-xl outline-none cursor-pointer"
              >
                <option value="all">All Categories</option>
                <option value="auth">Authentication</option>
                <option value="booking">Bookings</option>
                <option value="team">Team</option>
                <option value="settings">Settings</option>
                <option value="sync">Calendar Sync</option>
                <option value="security">Security</option>
              </select>
            </div>

            {logs.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="px-3 py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Clear Logs</span>
              </button>
            )}
          </div>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-[28px] border border-black/5 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFA] border-b border-black/5 text-[11px] font-bold uppercase tracking-wider text-black/50">
                  <th className="py-4 px-5">Log ID</th>
                  <th className="py-4 px-5">Category</th>
                  <th className="py-4 px-5">Event Description</th>
                  <th className="py-4 px-5">Actor</th>
                  <th className="py-4 px-5 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 text-xs font-medium">
                {pageLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 px-6 text-center text-black/40 font-semibold">
                      No matching audit log events recorded.
                    </td>
                  </tr>
                ) : (
                  pageLogs.map((log) => (
                    <tr key={`${log.id}-${log.timestamp}`} className="hover:bg-orange-50/30 transition-colors">
                      <td className="py-3.5 px-5 font-mono font-bold text-brand whitespace-nowrap">{log.id}</td>
                      <td className="py-3.5 px-5">
                        <span className="px-2 py-0.5 rounded-md bg-black/5 text-[10px] font-bold uppercase tracking-wider text-black/60">
                          {log.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-[#111111]">{log.event}</div>
                        {log.details && <div className="text-[11px] text-black/50">{log.details}</div>}
                      </td>
                      <td className="py-3.5 px-5 text-black/60">{log.user}</td>
                      <td className="py-3.5 px-5 font-mono text-right text-black/50 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-black/5 text-xs font-bold">
            <span className="text-black/50">Page {safePage} of {totalPages}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-xl bg-[#FAFAFA] border border-black/10 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-xl bg-[#FAFAFA] border border-black/10 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Confirm Clear Modal */}
        {confirmClear && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-[24px] max-w-sm w-full p-6 shadow-2xl space-y-4">
              <h3 className="font-bold text-base text-[#111111]">Clear Audit Logs?</h3>
              <p className="text-xs text-black/60">This clears all locally stored audit trail entries.</p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setConfirmClear(false)} className="px-4 py-2 rounded-xl bg-[#FAFAFA] border border-black/10 text-xs font-bold cursor-pointer">Cancel</button>
                <button type="button" onClick={handleClear} className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer">Clear All</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
