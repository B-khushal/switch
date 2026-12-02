import React, { useState } from 'react';
import AdminLayout from './AdminLayout';
import { getPlatformSettings, savePlatformSettings, appendAuditLog, PlatformSettings } from '../../../services/adminStore';
import { getAdminUser } from '../../../services/authService';
import { CheckCircle2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<PlatformSettings>(() => getPlatformSettings());
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings.companyName.trim()) {
      setError('Company name is required.');
      return;
    }
    if (!settings.senderEmail.includes('@') || !settings.senderEmail.includes('.')) {
      setError('Please enter a valid confirmation sender email.');
      return;
    }
    setError('');
    savePlatformSettings({
      ...settings,
      companyName: settings.companyName.trim(),
      senderEmail: settings.senderEmail.trim(),
    });
    appendAuditLog('Platform Settings Saved', 'settings', getAdminUser().email, settings.companyName.trim());
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <AdminLayout title="Platform Settings">
      <div className="space-y-6 max-w-4xl">
        <form onSubmit={handleSave} className="bg-white p-5 sm:p-6 rounded-[28px] border border-black/5 shadow-sm space-y-6">
          <h2 className="font-bold text-base text-[#111111] border-b border-black/5 pb-3">Branding & Notification Rules</h2>

          {error && <div role="alert" className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-bold">{error}</div>}
          {saved && (
            <div role="status" className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={15} /> Settings saved successfully.
            </div>
          )}

          <div className="space-y-4 text-xs font-medium">
            <div>
              <label htmlFor="settings-company" className="block font-bold text-black/70 uppercase tracking-wider text-[11px] mb-1">Company Name</label>
              <input
                id="settings-company"
                type="text"
                required
                value={settings.companyName}
                onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 focus:border-brand outline-none font-bold"
              />
            </div>

            <div>
              <label htmlFor="settings-email" className="block font-bold text-black/70 uppercase tracking-wider text-[11px] mb-1">Confirmation Email Sender</label>
              <input
                id="settings-email"
                type="email"
                required
                value={settings.senderEmail}
                onChange={(e) => setSettings({ ...settings, senderEmail: e.target.value })}
                className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 focus:border-brand outline-none font-bold"
              />
            </div>

            <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAFAFA] border border-black/5 cursor-pointer">
              <span>Send 24-Hour Automated Email Reminder</span>
              <input
                type="checkbox"
                checked={settings.emailReminder24h}
                onChange={(e) => setSettings({ ...settings, emailReminder24h: e.target.checked })}
                className="accent-brand rounded w-4 h-4 shrink-0"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAFAFA] border border-black/5 cursor-pointer">
              <span>Send 1-Hour Automated WhatsApp Reminder</span>
              <input
                type="checkbox"
                checked={settings.whatsappReminder1h}
                onChange={(e) => setSettings({ ...settings, whatsappReminder1h: e.target.checked })}
                className="accent-brand rounded w-4 h-4 shrink-0"
              />
            </label>
          </div>

          <button type="submit" className="px-6 py-3 rounded-xl bg-brand hover:bg-orange-600 text-white font-bold text-xs shadow-md cursor-pointer">
            {saved ? 'Settings Saved!' : 'Save Settings'}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}
