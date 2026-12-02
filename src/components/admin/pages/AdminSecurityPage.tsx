import React, { useState } from 'react';
import AdminLayout from './AdminLayout';
import { changeAdminPassword, getAdminUser, getSessionInfo, logoutAdmin } from '../../../services/authService';
import { useNavigate } from '../../../router/router';
import { ShieldCheck, LogOut, CheckCircle2 } from 'lucide-react';

export default function AdminSecurityPage() {
  const navigate = useNavigate();
  const admin = getAdminUser();
  const session = getSessionInfo();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    setSuccessMsg('');

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }

    setIsSubmitting(true);
    const result = await changeAdminPassword(oldPassword, newPassword);
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMsg(result.message);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setErrorMsg(result.message);
    }
  };

  const handleTerminateSession = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  return (
    <AdminLayout title="Security & Authentication Settings">
      <div className="space-y-6 max-w-2xl">
        {/* Session Status Card */}
        <div className="bg-white p-5 sm:p-6 rounded-[28px] border border-black/5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-bold text-sm text-[#111111]">Active Admin Session</h2>
            <p className="text-xs text-black/60">
              Signed in as <span className="font-bold text-[#111111]">{session?.email || admin.email}</span>
            </p>
            {session?.expiresAt && (
              <p className="text-[11px] text-black/45">
                Expires: {new Date(session.expiresAt).toLocaleString()}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleTerminateSession}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white text-xs font-bold transition-colors shrink-0 cursor-pointer"
          >
            <LogOut size={14} />
            <span>Sign Out Session</span>
          </button>
        </div>

        {/* Password Update Form */}
        <div className="bg-white p-5 sm:p-6 rounded-[28px] border border-black/5 shadow-sm space-y-6">
          <div className="flex items-center gap-3 border-b border-black/5 pb-4">
            <ShieldCheck size={24} className="text-brand shrink-0" />
            <div>
              <h2 className="font-bold text-base text-[#111111]">Administrator Password & SHA-256 Verification</h2>
              <p className="text-xs text-black/50">Update credentials for {admin.email} (minimum 8 characters).</p>
            </div>
          </div>

          {errorMsg && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl">{errorMsg}</div>}
          {successMsg && (
            <div role="status" className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-xl flex items-center gap-2">
              <CheckCircle2 size={15} /> {successMsg}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
            <div>
              <label htmlFor="sec-old" className="block font-bold text-black/70 uppercase tracking-wider text-[11px] mb-1">Current Password</label>
              <input
                id="sec-old"
                type="password"
                required
                autoComplete="current-password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 focus:border-brand outline-none font-bold"
              />
            </div>
            <div>
              <label htmlFor="sec-new" className="block font-bold text-black/70 uppercase tracking-wider text-[11px] mb-1">New Password</label>
              <input
                id="sec-new"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 focus:border-brand outline-none font-bold"
              />
            </div>
            <div>
              <label htmlFor="sec-confirm" className="block font-bold text-black/70 uppercase tracking-wider text-[11px] mb-1">Confirm New Password</label>
              <input
                id="sec-confirm"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 focus:border-brand outline-none font-bold"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 rounded-xl bg-brand hover:bg-orange-600 disabled:opacity-60 text-white font-bold text-xs shadow-md cursor-pointer"
            >
              {isSubmitting ? 'Updating...' : 'Update Administrator Password'}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
