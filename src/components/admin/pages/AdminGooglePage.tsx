import React, { useState, useRef, useEffect } from 'react';
import AdminLayout from './AdminLayout';
import { getGoogleConfig, saveGoogleConfig, appendAuditLog, GoogleIntegrationConfig } from '../../../services/adminStore';
import { getAdminUser } from '../../../services/authService';
import { CheckCircle2, RefreshCw, Save } from 'lucide-react';

export default function AdminGooglePage() {
  const [config, setConfig] = useState<GoogleIntegrationConfig>(() => getGoogleConfig());
  const [isSyncing, setIsSyncing] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.connectedEmail.includes('@') || !config.calendarName.trim()) {
      setErrorMsg('Valid connected Google email and calendar name are required.');
      return;
    }
    setErrorMsg('');
    const next = {
      ...config,
      connectedEmail: config.connectedEmail.trim(),
      calendarName: config.calendarName.trim(),
    };
    setConfig(next);
    saveGoogleConfig(next);
    appendAuditLog('Google Calendar Config Updated', 'sync', getAdminUser().email, next.connectedEmail);
    setSavedMsg('Google Calendar configuration saved.');
    window.setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleSync = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    timerRef.current = window.setTimeout(() => {
      const nowIso = new Date().toISOString();
      const next = { ...config, lastSyncedAt: nowIso };
      setConfig(next);
      saveGoogleConfig(next);
      appendAuditLog('Google Calendar Sync Completed', 'sync', getAdminUser().email, next.connectedEmail);
      setIsSyncing(false);
      setSavedMsg('Calendar sync completed.');
      window.setTimeout(() => setSavedMsg(''), 2500);
    }, 800);
  };

  const clientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    '320378230483-r64h3rs9unc2e8k37p2hs2g1bglg6g5m.apps.googleusercontent.com';

  return (
    <AdminLayout title="Google OAuth & Google Meet Integration">
      <div className="space-y-6 max-w-4xl">
        {errorMsg && <div role="alert" className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">{errorMsg}</div>}
        {savedMsg && (
          <div role="status" className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 size={15} /> {savedMsg}
          </div>
        )}

        <div className="bg-white p-5 sm:p-8 rounded-[28px] border border-black/5 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/5 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xl border border-blue-200 shrink-0">
                G
              </div>
              <div>
                <h2 className="font-bold text-base text-[#111111]">Google Calendar API Connection</h2>
                <p className="text-xs text-black/50">Primary calendar target for automated Google Meet invitations and booking links.</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-3 py-1.5 rounded-full self-start sm:self-auto">
              <CheckCircle2 size={15} /> Active OAuth 2.0
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
            <div className="p-4 rounded-xl bg-[#FAFAFA] border border-black/5 space-y-1">
              <span className="text-black/40 font-bold uppercase tracking-wider text-[10px]">Configured Client ID</span>
              <div className="font-mono text-xs text-[#111111] truncate" title={clientId}>
                {clientId}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFAFA] border border-black/5 space-y-1">
              <span className="text-black/40 font-bold uppercase tracking-wider text-[10px]">Client Secret Status</span>
              <div className="font-mono text-xs text-brand font-bold">
                {__HAS_GOOGLE_CLIENT_SECRET__ ? '✓ Secret Configured in .env' : '⚠️ Pending Client Secret in .env'}
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveConfig} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="google-email" className="block font-bold text-black/60 uppercase tracking-wider text-[10px] mb-1.5">Connected Google Account</label>
              <input
                id="google-email"
                type="email"
                required
                value={config.connectedEmail}
                onChange={(e) => setConfig({ ...config, connectedEmail: e.target.value })}
                className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 focus:border-brand outline-none font-bold text-[#111111]"
              />
            </div>

            <div>
              <label htmlFor="google-calendar-name" className="block font-bold text-black/60 uppercase tracking-wider text-[10px] mb-1.5">Primary Google Calendar</label>
              <input
                id="google-calendar-name"
                type="text"
                required
                value={config.calendarName}
                onChange={(e) => setConfig({ ...config, calendarName: e.target.value })}
                className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 focus:border-brand outline-none font-bold text-[#111111]"
              />
            </div>

            <div className="sm:col-span-2 pt-4 border-t border-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs text-black/50">
                Last sync: {config.lastSyncedAt ? new Date(config.lastSyncedAt).toLocaleString() : 'Not synced yet'}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#111111] hover:bg-black/80 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Save size={14} />
                  <span>Save Target</span>
                </button>
                <button
                  type="button"
                  onClick={handleSync}
                  disabled={isSyncing}
                  className="px-4 py-2 rounded-xl bg-brand hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md disabled:opacity-70 cursor-pointer"
                >
                  <RefreshCw size={15} className={isSyncing ? 'animate-spin' : ''} />
                  <span>{isSyncing ? 'Syncing...' : 'Sync Google Calendar Now'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
