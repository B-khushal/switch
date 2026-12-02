import React, { useState } from 'react';
import { TeamMember } from '../../types/booking';
import { CheckCircle2, Plus, Trash2, X } from 'lucide-react';

interface TeamManagementProps {
  teamMembers: TeamMember[];
  onToggleVacation: (memberId: string) => void;
  onAddMember?: (member: Omit<TeamMember, 'id' | 'rating' | 'avatar'>) => void;
  onUpdateWeight?: (memberId: string, delta: number) => void;
  onRemoveMember?: (memberId: string) => void;
}

export default function TeamManagement({
  teamMembers,
  onToggleVacation,
  onAddMember,
  onUpdateWeight,
  onRemoveMember,
}: TeamManagementProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    role: '',
    email: '',
    department: 'Growth Strategy',
    timezone: 'Asia/Kolkata (IST)',
    roundRobinWeight: 7,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim() || !form.email.includes('@')) {
      setError('Name, role, and a valid email address are required.');
      return;
    }
    setError('');
    onAddMember?.({
      name: form.name.trim(),
      role: form.role.trim(),
      email: form.email.trim(),
      department: form.department.trim() || 'Growth Strategy',
      timezone: form.timezone,
      isGoogleConnected: true,
      vacationMode: false,
      roundRobinWeight: form.roundRobinWeight,
    });
    setForm({ name: '', role: '', email: '', department: 'Growth Strategy', timezone: 'Asia/Kolkata (IST)', roundRobinWeight: 7 });
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-black/5 shadow-sm">
        <div>
          <h2 className="font-bold text-[#111111] text-base">Round Robin & Team Availability</h2>
          <p className="text-xs text-black/60 mt-0.5">
            Manage strategists, round-robin weights, and vacation modes. Changes apply immediately to booking assignment.
          </p>
        </div>

        {onAddMember && (
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-brand text-white font-bold text-xs shadow-md hover:bg-orange-600 transition-colors inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus size={15} />
            <span>Add Strategist</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {teamMembers.map((member) => (
          <div
            key={member.id}
            className="bg-white p-6 rounded-[24px] border border-black/5 shadow-sm space-y-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    width={56}
                    height={56}
                    loading="lazy"
                    decoding="async"
                    className="w-14 h-14 rounded-full object-cover border-2 border-brand/20 shadow-sm shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#111111] text-base truncate">{member.name}</h3>
                    <p className="text-xs text-brand font-semibold truncate">{member.role}</p>
                    <p className="text-[11px] text-black/40 font-mono mt-0.5 truncate">{member.email}</p>
                  </div>
                </div>
                {onRemoveMember && teamMembers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setConfirmRemoveId(member.id)}
                    aria-label={`Remove ${member.name}`}
                    className="p-1.5 rounded-lg text-black/35 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <div className="space-y-2.5 pt-3 border-t border-black/5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-black/50 font-semibold">Google Calendar:</span>
                  <span className="flex items-center gap-1 font-bold text-emerald-600">
                    <CheckCircle2 size={14} /> Connected
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-black/50 font-semibold">Round Robin Weight:</span>
                  <div className="flex items-center gap-1.5">
                    {onUpdateWeight && (
                      <button
                        type="button"
                        onClick={() => onUpdateWeight(member.id, -1)}
                        disabled={member.roundRobinWeight <= 1}
                        aria-label={`Decrease weight for ${member.name}`}
                        className="w-6 h-6 rounded-md bg-black/5 hover:bg-black/10 disabled:opacity-30 font-bold cursor-pointer"
                      >
                        -
                      </button>
                    )}
                    <span className="font-bold text-[#111111] bg-black/5 px-2.5 py-0.5 rounded-md min-w-[44px] text-center">
                      {member.roundRobinWeight}/10
                    </span>
                    {onUpdateWeight && (
                      <button
                        type="button"
                        onClick={() => onUpdateWeight(member.id, 1)}
                        disabled={member.roundRobinWeight >= 10}
                        aria-label={`Increase weight for ${member.name}`}
                        className="w-6 h-6 rounded-md bg-black/5 hover:bg-black/10 disabled:opacity-30 font-bold cursor-pointer"
                      >
                        +
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-black/50 font-semibold">Rating:</span>
                  <span className="font-bold text-amber-500">★ {member.rating.toFixed(1)}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-black/5 flex items-center justify-between">
              <span className="text-xs font-bold text-black/70">
                Vacation Mode {member.vacationMode ? '(Paused)' : '(Active)'}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={member.vacationMode}
                aria-label={`Toggle vacation mode for ${member.name}`}
                onClick={() => onToggleVacation(member.id)}
                className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                  member.vacationMode ? 'bg-amber-500' : 'bg-black/15'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    member.vacationMode ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Strategist Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-black/5 pb-3">
              <h3 className="font-bold text-base text-[#111111]">Add Team Strategist</h3>
              <button type="button" onClick={() => setShowAddModal(false)} aria-label="Close modal" className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            {error && <div role="alert" className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-bold">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Full Name *</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Priya Sharma" className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 outline-none focus:border-brand font-semibold" />
              </div>
              <div>
                <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Role / Title *</label>
                <input type="text" required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g. Senior Brand Strategist" className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 outline-none focus:border-brand font-semibold" />
              </div>
              <div>
                <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Email *</label>
                <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="priya@theswitchit.in" className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 outline-none focus:border-brand font-semibold" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Department</label>
                  <input type="text" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 font-semibold" />
                </div>
                <div>
                  <label className="block font-bold text-black/60 uppercase text-[10px] mb-1">Weight (1–10)</label>
                  <input type="number" min={1} max={10} value={form.roundRobinWeight} onChange={(e) => setForm({ ...form, roundRobinWeight: Number(e.target.value) })} className="w-full p-2.5 rounded-xl bg-[#FAFAFA] border border-black/10 font-semibold" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-xl bg-[#FAFAFA] border border-black/10 font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-brand hover:bg-orange-600 text-white font-bold shadow-md cursor-pointer">Add Strategist</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Remove Confirmation Modal */}
      {confirmRemoveId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-base text-[#111111]">Remove Strategist?</h3>
            <p className="text-xs text-black/60">They will no longer receive new round-robin booking assignments.</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmRemoveId(null)} className="px-4 py-2 rounded-xl bg-[#FAFAFA] border border-black/10 text-xs font-bold cursor-pointer">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  onRemoveMember?.(confirmRemoveId);
                  setConfirmRemoveId(null);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
