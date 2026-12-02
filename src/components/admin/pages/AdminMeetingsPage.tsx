import React, { useEffect, useMemo, useState } from 'react';
import AdminLayout from './AdminLayout';
import { BookingRecord } from '../../../types/booking';
import {
  INITIAL_MEETING_TYPES,
  generateGoogleMeetLink,
  buildGoogleCalendarUrl,
} from '../../../services/googleCalendarService';
import { getTeamMembers, getGoogleConfig, appendAuditLog } from '../../../services/adminStore';
import { getAdminUser } from '../../../services/authService';
import {
  Search,
  Filter,
  Eye,
  Trash2,
  Plus,
  Download,
  RotateCcw,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from 'lucide-react';

interface AdminMeetingsPageProps {
  bookings: BookingRecord[];
  onUpdateBookings: (bookings: BookingRecord[]) => void;
}

const PAGE_SIZE = 8;

const TIME_SLOTS = [
  '09:00 AM', '09:45 AM', '10:30 AM', '11:15 AM',
  '01:30 PM', '02:15 PM', '03:00 PM', '03:45 PM',
  '04:30 PM', '05:30 PM', '06:15 PM', '07:00 PM',
];

export default function AdminMeetingsPage({ bookings, onUpdateBookings }: AdminMeetingsPageProps) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'date-asc' | 'date-desc' | 'name'>('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Create Booking Form State
  const teamMembers = useMemo(() => getTeamMembers(), []);
  const [formError, setFormError] = useState('');
  const [newForm, setNewForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    meetingTypeId: INITIAL_MEETING_TYPES[0].id,
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    timeSlot: '10:30 AM',
    hostId: teamMembers[0]?.id || 'team-1',
    budget: '$10,000 - $25,000 / mo',
    notes: '',
  });

  // Debounce search input (200ms)
  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim().toLowerCase());
      setCurrentPage(1);
    }, 200);
    return () => window.clearTimeout(id);
  }, [searchInput]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const filteredBookings = useMemo(() => {
    const list = bookings.filter((b) => {
      const matchesSearch =
        !debouncedQuery ||
        b.customer.fullName.toLowerCase().includes(debouncedQuery) ||
        b.customer.email.toLowerCase().includes(debouncedQuery) ||
        (b.customer.company || '').toLowerCase().includes(debouncedQuery) ||
        b.id.toLowerCase().includes(debouncedQuery);
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      const matchesType = typeFilter === 'all' || b.meetingTypeId === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'date-asc':
        sorted.sort((a, b) => a.date.localeCompare(b.date));
        break;
      case 'date-desc':
        sorted.sort((a, b) => b.date.localeCompare(a.date));
        break;
      case 'name':
        sorted.sort((a, b) => a.customer.fullName.localeCompare(b.customer.fullName));
        break;
      case 'newest':
      default:
        sorted.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        break;
    }
    return sorted;
  }, [bookings, debouncedQuery, statusFilter, typeFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedBookings = useMemo(
    () => filteredBookings.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredBookings, safePage]
  );

  const hasActiveFilters = Boolean(searchInput || statusFilter !== 'all' || typeFilter !== 'all' || sortBy !== 'newest');

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setStatusFilter('all');
    setTypeFilter('all');
    setSortBy('newest');
    setCurrentPage(1);
  };

  const handleStatusChange = (id: string, nextStatus: BookingRecord['status']) => {
    const updated = bookings.map((b) => (b.id === id ? { ...b, status: nextStatus } : b));
    onUpdateBookings(updated);
    if (selectedBooking?.id === id) {
      setSelectedBooking({ ...selectedBooking, status: nextStatus });
    }
    appendAuditLog(`Booking #${id} marked ${nextStatus}`, 'booking', getAdminUser().email);
    showToast(`Booking #${id} updated to ${nextStatus}.`);
  };

  const handleConfirmDelete = () => {
    if (!confirmDeleteId) return;
    const updated = bookings.filter((b) => b.id !== confirmDeleteId);
    onUpdateBookings(updated);
    if (selectedBooking?.id === confirmDeleteId) setSelectedBooking(null);
    appendAuditLog(`Booking #${confirmDeleteId} deleted`, 'booking', getAdminUser().email);
    showToast(`Booking #${confirmDeleteId} removed.`);
    setConfirmDeleteId(null);
  };

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.fullName.trim() || !newForm.email.includes('@')) {
      setFormError('Please provide a valid client name and email address.');
      return;
    }
    setFormError('');

    const meetingType = INITIAL_MEETING_TYPES.find((t) => t.id === newForm.meetingTypeId) || INITIAL_MEETING_TYPES[0];
    const host = teamMembers.find((m) => m.id === newForm.hostId) || teamMembers[0];
    const bookingId = `BOK-${Math.floor(1000 + Math.random() * 9000)}`;
    const meetLink = generateGoogleMeetLink();

    const record: BookingRecord = {
      id: bookingId,
      meetingTypeId: meetingType.id,
      meetingTitle: meetingType.title,
      duration: meetingType.duration,
      date: newForm.date,
      timeSlot: newForm.timeSlot,
      timezone: 'Asia/Kolkata (IST)',
      googleMeetLink: meetLink,
      googleEventId: `evt_${bookingId.toLowerCase()}`,
      customer: {
        fullName: newForm.fullName.trim(),
        email: newForm.email.trim(),
        phone: newForm.phone.trim(),
        company: newForm.company.trim(),
        website: '',
        budget: newForm.budget,
        industry: 'Technology & SaaS',
        marketingGoals: [],
        notes: newForm.notes.trim(),
      },
      assignedTeamMember: host,
      status: 'upcoming',
      createdAt: new Date().toISOString(),
    };
    record.adminGoogleCalendarUrl = buildGoogleCalendarUrl(record, getGoogleConfig().connectedEmail);
    record.adminGoogleCalendarSynced = true;

    onUpdateBookings([record, ...bookings]);
    appendAuditLog(`Manual Booking Created #${bookingId}`, 'booking', getAdminUser().email, record.customer.fullName);
    setShowCreateModal(false);
    setNewForm((prev) => ({ ...prev, fullName: '', email: '', phone: '', company: '', notes: '' }));
    showToast(`Created booking #${bookingId} for ${record.customer.fullName}.`);
  };

  const handleExportCSV = () => {
    if (filteredBookings.length === 0) return;
    const headers = ['ID', 'Client Name', 'Email', 'Company', 'Session', 'Date', 'Time', 'Host', 'Status'];
    const escape = (v: string) => `"${String(v || '').replace(/"/g, '""')}"`;
    const rows = filteredBookings.map((b) =>
      [b.id, b.customer.fullName, b.customer.email, b.customer.company, b.meetingTitle, b.date, b.timeSlot, b.assignedTeamMember.name, b.status]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `switchit-meetings-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    appendAuditLog('Meetings Exported to CSV', 'booking', getAdminUser().email, `${filteredBookings.length} rows`);
  };

  const getStatusBadgeClasses = (status: BookingRecord['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'cancelled':
      case 'no-show':
        return 'bg-red-50 text-red-700 border border-red-200';
      case 'rescheduled':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      default:
        return 'bg-blue-50 text-blue-700 border border-blue-200';
    }
  };

  return (
    <AdminLayout title="Meeting Management">
      <div className="space-y-5">
        {toast && (
          <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Toolbar: Search, Filters, Sort, Actions */}
        <div className="bg-white p-4 rounded-2xl border border-black/5 shadow-sm space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/40" aria-hidden="true" />
              <input
                type="text"
                aria-label="Search meetings"
                placeholder="Search by client, email, company, or booking ID..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 focus:border-brand text-xs font-semibold text-[#111111] outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2.5 rounded-xl bg-brand hover:bg-orange-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus size={15} />
                <span>Add Booking</span>
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                disabled={filteredBookings.length === 0}
                className="px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] hover:bg-black/5 border border-black/10 text-[#111111] font-bold text-xs flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <Download size={14} />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-black/5">
            <div className="flex items-center gap-1.5">
              <Filter size={14} className="text-black/40" aria-hidden="true" />
              <select
                aria-label="Filter meetings by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-[#FAFAFA] border border-black/10 text-xs font-semibold text-[#111111] py-2 px-3 rounded-xl outline-none cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
                <option value="rescheduled">Rescheduled</option>
                <option value="cancelled">Cancelled</option>
                <option value="no-show">No-Show</option>
              </select>
            </div>

            <select
              aria-label="Filter meetings by type"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-[#FAFAFA] border border-black/10 text-xs font-semibold text-[#111111] py-2 px-3 rounded-xl outline-none cursor-pointer"
            >
              <option value="all">All Session Types</option>
              {INITIAL_MEETING_TYPES.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>

            <div className="flex items-center gap-1.5">
              <ArrowUpDown size={14} className="text-black/40" aria-hidden="true" />
              <select
                aria-label="Sort meetings"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-[#FAFAFA] border border-black/10 text-xs font-semibold text-[#111111] py-2 px-3 rounded-xl outline-none cursor-pointer"
              >
                <option value="newest">Sort: Newest</option>
                <option value="date-asc">Sort: Date (Soonest)</option>
                <option value="date-desc">Sort: Date (Latest)</option>
                <option value="name">Sort: Client Name</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-3 py-2 rounded-xl text-xs font-bold text-brand hover:bg-orange-50 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Clear Filters</span>
              </button>
            )}

            <span className="ml-auto text-[11px] font-bold text-black/40">
              Showing {filteredBookings.length} of {bookings.length}
            </span>
          </div>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden space-y-3">
          {paginatedBookings.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-black/5 text-center text-xs text-black/50 font-semibold">
              No matching meeting bookings found.
            </div>
          ) : (
            paginatedBookings.map((b) => (
              <div key={b.id} className="bg-white p-4 rounded-2xl border border-black/5 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-brand font-mono font-bold text-xs">{b.id}</span>
                    <div className="font-bold text-sm text-[#111111] truncate">{b.customer.fullName}</div>
                    <div className="text-[11px] text-black/50 truncate">{b.customer.email}</div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase shrink-0 ${getStatusBadgeClasses(b.status)}`}>
                    {b.status}
                  </span>
                </div>
                <div className="text-xs text-black/70 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/5">
                  <span className="font-semibold">{b.meetingTitle}</span>
                  <span className="font-bold text-brand">{b.date} · {b.timeSlot}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/5">
                  <select
                    aria-label={`Change status for ${b.id}`}
                    value={b.status}
                    onChange={(e) => handleStatusChange(b.id, e.target.value as BookingRecord['status'])}
                    className="bg-[#FAFAFA] border border-black/10 rounded-lg px-2 py-1.5 text-[11px] font-bold outline-none"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="completed">Completed</option>
                    <option value="rescheduled">Rescheduled</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="no-show">No-Show</option>
                  </select>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(b)}
                      aria-label={`View booking ${b.id}`}
                      className="p-2 rounded-lg bg-[#FAFAFA] text-black/70 hover:bg-brand hover:text-white transition-colors"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(b.id)}
                      aria-label={`Delete booking ${b.id}`}
                      className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop & Tablet Table View (md+) */}
        <div className="hidden md:block bg-white rounded-[24px] border border-black/5 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFA] border-b border-black/5 text-[11px] font-bold uppercase tracking-wider text-black/50">
                  <th className="py-4 px-5">ID & Session</th>
                  <th className="py-4 px-5">Client Profile</th>
                  <th className="py-4 px-5">Date & Time</th>
                  <th className="py-4 px-5">Host</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 text-xs font-medium">
                {paginatedBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 px-6 text-center text-black/40 font-semibold">
                      No matching meeting bookings found.
                    </td>
                  </tr>
                ) : (
                  paginatedBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-orange-50/30 transition-colors">
                      <td className="py-4 px-5 font-bold text-[#111111]">
                        <span className="text-brand font-mono">{b.id}</span>
                        <div className="text-[11px] text-black/50">{b.meetingTitle}</div>
                      </td>
                      <td className="py-4 px-5">
                        <div className="font-bold text-[#111111]">{b.customer.fullName}</div>
                        <div className="text-[11px] text-black/40">{b.customer.email}</div>
                      </td>
                      <td className="py-4 px-5 font-bold text-[#111111] whitespace-nowrap">
                        {b.date}
                        <div className="text-[11px] text-brand font-semibold">{b.timeSlot}</div>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-2">
                          <img
                            src={b.assignedTeamMember.avatar}
                            alt={b.assignedTeamMember.name}
                            width={24}
                            height={24}
                            loading="lazy"
                            decoding="async"
                            className="w-6 h-6 rounded-full object-cover shrink-0"
                          />
                          <span className="font-semibold">{b.assignedTeamMember.name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <select
                          aria-label={`Status for booking ${b.id}`}
                          value={b.status}
                          onChange={(e) => handleStatusChange(b.id, e.target.value as BookingRecord['status'])}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider outline-none cursor-pointer ${getStatusBadgeClasses(b.status)}`}
                        >
                          <option value="upcoming">Upcoming</option>
                          <option value="completed">Completed</option>
                          <option value="rescheduled">Rescheduled</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="no-show">No-Show</option>
                        </select>
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          aria-label={`View booking ${b.id}`}
                          className="p-1.5 rounded-lg bg-[#FAFAFA] hover:bg-brand hover:text-white text-black/60 transition-colors mr-2 cursor-pointer"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(b.id)}
                          aria-label={`Delete booking ${b.id}`}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-600 hover:text-white text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-black/5 shadow-sm text-xs font-bold">
            <span className="text-black/50">Page {safePage} of {totalPages}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-xl bg-[#FAFAFA] border border-black/10 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-xl bg-[#FAFAFA] border border-black/10 disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Selected Booking Details Card */}
        {selectedBooking && (
          <div className="bg-white p-5 sm:p-6 rounded-[28px] border border-black/5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-black/5 pb-3">
              <h3 className="font-bold text-base text-[#111111]">Booking Details #{selectedBooking.id}</h3>
              <button type="button" onClick={() => setSelectedBooking(null)} className="text-xs font-bold text-black/40 hover:text-black cursor-pointer">
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div><span className="text-black/40 font-semibold">Client:</span> <span className="font-bold">{selectedBooking.customer.fullName} ({selectedBooking.customer.email})</span></div>
              <div><span className="text-black/40 font-semibold">Phone / Company:</span> <span className="font-bold">{selectedBooking.customer.phone || 'N/A'} · {selectedBooking.customer.company || 'N/A'}</span></div>
              <div><span className="text-black/40 font-semibold">Session:</span> <span className="font-bold text-brand">{selectedBooking.meetingTitle} ({selectedBooking.duration}m)</span></div>
              <div><span className="text-black/40 font-semibold">Schedule:</span> <span className="font-bold">{selectedBooking.date} @ {selectedBooking.timeSlot}</span></div>
              <div><span className="text-black/40 font-semibold">Budget:</span> <span className="font-bold">{selectedBooking.customer.budget || 'N/A'}</span></div>
              <div className="truncate"><span className="text-black/40 font-semibold">Google Meet:</span> <a href={selectedBooking.googleMeetLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline font-mono">{selectedBooking.googleMeetLink}</a></div>
            </div>
            {selectedBooking.customer.notes && (
              <div className="p-3.5 rounded-xl bg-[#FAFAFA] border border-black/5 text-xs text-black/70">
                <span className="font-bold text-black/40 uppercase text-[10px] block mb-1">Client Notes</span>
                {selectedBooking.customer.notes}
              </div>
            )}
            <div className="pt-3 border-t border-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-emerald-600 font-bold">
                ✓ Calendar Ready ({getGoogleConfig().connectedEmail})
              </span>
              <a
                href={selectedBooking.adminGoogleCalendarUrl || buildGoogleCalendarUrl(selectedBooking, getGoogleConfig().connectedEmail)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-brand text-white font-bold text-xs shadow-md hover:bg-orange-600 transition-colors text-center"
              >
                + Add to Admin Google Calendar
              </a>
            </div>
          </div>
        )}

        {/* Create Booking Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-[28px] max-w-lg w-full p-6 shadow-2xl space-y-5 my-auto">
              <div className="flex items-center justify-between border-b border-black/5 pb-3">
                <h3 className="font-bold text-lg text-[#111111]">Add Manual Booking</h3>
                <button type="button" onClick={() => setShowCreateModal(false)} aria-label="Close modal" className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer">
                  <X size={18} />
                </button>
              </div>
              {formError && <div role="alert" className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-bold">{formError}</div>}
              <form onSubmit={handleCreateBooking} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Client Name *</label>
                    <input type="text" required value={newForm.fullName} onChange={(e) => setNewForm({ ...newForm, fullName: e.target.value })} placeholder="Client full name" className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 outline-none focus:border-brand font-semibold" />
                  </div>
                  <div>
                    <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Email *</label>
                    <input type="email" required value={newForm.email} onChange={(e) => setNewForm({ ...newForm, email: e.target.value })} placeholder="client@company.com" className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 outline-none focus:border-brand font-semibold" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Company</label>
                    <input type="text" value={newForm.company} onChange={(e) => setNewForm({ ...newForm, company: e.target.value })} placeholder="Organization" className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 outline-none focus:border-brand font-semibold" />
                  </div>
                  <div>
                    <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Session Type</label>
                    <select value={newForm.meetingTypeId} onChange={(e) => setNewForm({ ...newForm, meetingTypeId: e.target.value })} className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 font-semibold">
                      {INITIAL_MEETING_TYPES.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Date</label>
                    <input type="date" required value={newForm.date} onChange={(e) => setNewForm({ ...newForm, date: e.target.value })} className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 font-semibold" />
                  </div>
                  <div>
                    <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Time Slot</label>
                    <select value={newForm.timeSlot} onChange={(e) => setNewForm({ ...newForm, timeSlot: e.target.value })} className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 font-semibold">
                      {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Host</label>
                    <select value={newForm.hostId} onChange={(e) => setNewForm({ ...newForm, hostId: e.target.value })} className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 font-semibold">
                      {teamMembers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Notes</label>
                  <textarea rows={2} value={newForm.notes} onChange={(e) => setNewForm({ ...newForm, notes: e.target.value })} placeholder="Optional context..." className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 outline-none focus:border-brand resize-none font-medium" />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 font-bold cursor-pointer">Cancel</button>
                  <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand hover:bg-orange-600 text-white font-bold shadow-md cursor-pointer">Create Booking</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Destructive Action Confirmation Modal */}
        {confirmDeleteId && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-[24px] max-w-sm w-full p-6 shadow-2xl space-y-4">
              <h3 className="font-bold text-base text-[#111111]">Delete Booking #{confirmDeleteId}?</h3>
              <p className="text-xs text-black/60 leading-relaxed">
                This permanently removes the reservation record from the portal. To keep history, change its status to Cancelled instead.
              </p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setConfirmDeleteId(null)} className="px-4 py-2 rounded-xl bg-[#FAFAFA] border border-black/10 text-xs font-bold cursor-pointer">Keep</button>
                <button type="button" onClick={handleConfirmDelete} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer">Delete Permanently</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
