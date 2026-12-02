import React, { useState } from 'react';
import AdminLayout from './AdminLayout';
import { getAdminUser, updateAdminProfile } from '../../../services/authService';
import { CheckCircle2 } from 'lucide-react';

export default function AdminProfilePage() {
  const initialAdmin = getAdminUser();
  const [name, setName] = useState(initialAdmin.name);
  const [role, setRole] = useState(initialAdmin.role);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Full name is required.');
      return;
    }
    setError('');
    updateAdminProfile({ name: name.trim(), role: role.trim() || 'System Administrator' });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <AdminLayout title="Administrator Profile">
      <div className="space-y-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="bg-white p-5 sm:p-6 rounded-[28px] border border-black/5 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <img
              src={initialAdmin.avatar}
              alt={name}
              width={64}
              height={64}
              loading="lazy"
              decoding="async"
              className="w-16 h-16 rounded-full object-cover border-2 border-brand shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-bold text-lg text-[#111111] truncate">{name || initialAdmin.name}</h2>
              <p className="text-xs text-brand font-bold truncate">{role || initialAdmin.role}</p>
              <p className="text-xs text-black/50 truncate">{initialAdmin.email}</p>
            </div>
          </div>

          {error && <div role="alert" className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-bold">{error}</div>}
          {saved && (
            <div role="status" className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={15} /> Profile updated across the admin portal.
            </div>
          )}

          <div className="space-y-3.5 text-xs font-medium pt-4 border-t border-black/5">
            <div>
              <label htmlFor="profile-name" className="block font-bold text-black/70 uppercase tracking-wider text-[11px] mb-1">Full Name</label>
              <input
                id="profile-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 focus:border-brand outline-none font-bold"
              />
            </div>
            <div>
              <label htmlFor="profile-role" className="block font-bold text-black/70 uppercase tracking-wider text-[11px] mb-1">Title / Role</label>
              <input
                id="profile-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 focus:border-brand outline-none font-bold"
              />
            </div>
            <div>
              <label htmlFor="profile-email" className="block font-bold text-black/70 uppercase tracking-wider text-[11px] mb-1">Administrator Email</label>
              <input
                id="profile-email"
                type="email"
                value={initialAdmin.email}
                disabled
                className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 font-bold opacity-60 cursor-not-allowed"
              />
            </div>
          </div>

          <button type="submit" className="px-6 py-3 rounded-xl bg-brand hover:bg-orange-600 text-white font-bold text-xs shadow-md cursor-pointer">
            {saved ? 'Profile Updated!' : 'Update Profile'}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}
