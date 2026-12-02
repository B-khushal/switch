import React, { useState } from 'react';
import AdminLayout from './AdminLayout';
import { getAvailabilityConfig, saveAvailabilityConfig, appendAuditLog, AvailabilityConfig } from '../../../services/adminStore';
import { getAdminUser } from '../../../services/authService';
import { Save, CheckCircle2 } from 'lucide-react';

export default function AdminAvailabilityPage() {
  const [config, setConfig] = useState<AvailabilityConfig>(() => getAvailabilityConfig());
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const updateDay = (index: number, patch: Partial<AvailabilityConfig['days'][number]>) => {
    setConfig((prev) => ({
      ...prev,
      days: prev.days.map((d, i) => (i === index ? { ...d, ...patch } : d)),
    }));
    setSaved(false);
    setError('');
  };

  const handleSave = () => {
    const invalidDay = config.days.find((d) => d.enabled && d.startTime >= d.endTime);
    if (invalidDay) {
      setError(`${invalidDay.day}: end time must be after start time.`);
      return;
    }
    if (!config.days.some((d) => d.enabled)) {
      setError('At least one working day must be enabled.');
      return;
    }

    setError('');
    saveAvailabilityConfig(config);
    appendAuditLog(
      'Working Hours & Availability Updated',
      'settings',
      getAdminUser().email,
      `Buffer: ${config.bufferTime}m, Window: ${config.maxWindow}d`
    );
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <AdminLayout title="Working Hours & Buffer Settings">
      <div className="space-y-6 max-w-4xl">
        {error && (
          <div role="alert" className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
            {error}
          </div>
        )}
        {saved && (
          <div role="status" className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>Availability schedule saved and applied to the public booking calendar.</span>
          </div>
        )}

        <div className="bg-white p-5 sm:p-6 rounded-[28px] border border-black/5 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/5 pb-4">
            <div>
              <h2 className="font-bold text-base text-[#111111]">Weekly Schedule Configuration</h2>
              <p className="text-xs text-black/50">Disabled days are automatically blocked on the public booking calendar.</p>
            </div>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2.5 rounded-xl bg-brand hover:bg-orange-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer shrink-0"
            >
              <Save size={16} />
              <span>{saved ? 'Saved!' : 'Save Schedule'}</span>
            </button>
          </div>

          <div className="space-y-3">
            {config.days.map((item, idx) => (
              <div
                key={item.day}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAFAFA] border border-black/5 text-xs font-semibold"
              >
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={(e) => updateDay(idx, { enabled: e.target.checked })}
                    className="accent-brand rounded w-4 h-4"
                  />
                  <span className="w-24 font-bold text-[#111111]">{item.day}</span>
                </label>

                {item.enabled ? (
                  <div className="flex items-center gap-2 text-black/70 font-mono">
                    <input
                      type="time"
                      aria-label={`${item.day} start time`}
                      value={item.startTime}
                      onChange={(e) => updateDay(idx, { startTime: e.target.value })}
                      className="bg-white border border-black/10 rounded-lg px-2.5 py-1.5 text-xs font-bold"
                    />
                    <span>to</span>
                    <input
                      type="time"
                      aria-label={`${item.day} end time`}
                      value={item.endTime}
                      onChange={(e) => updateDay(idx, { endTime: e.target.value })}
                      className="bg-white border border-black/10 rounded-lg px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                ) : (
                  <span className="text-black/40 font-mono text-xs">Closed</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Buffer & Limits */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white p-6 rounded-[28px] border border-black/5 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-[#111111]">Meeting Buffer Time</h3>
            <p className="text-xs text-black/50">Minimum quiet time required between sessions.</p>
            <select
              aria-label="Meeting buffer time"
              value={config.bufferTime}
              onChange={(e) => setConfig((prev) => ({ ...prev, bufferTime: Number(e.target.value) }))}
              className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 text-xs font-bold"
            >
              <option value={10}>10 Minutes Buffer</option>
              <option value={15}>15 Minutes Buffer (Recommended)</option>
              <option value={30}>30 Minutes Buffer</option>
            </select>
          </div>

          <div className="bg-white p-6 rounded-[28px] border border-black/5 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-[#111111]">Maximum Advance Booking</h3>
            <p className="text-xs text-black/50">How far into the future clients can reserve.</p>
            <select
              aria-label="Maximum advance booking window"
              value={config.maxWindow}
              onChange={(e) => setConfig((prev) => ({ ...prev, maxWindow: Number(e.target.value) }))}
              className="w-full p-3 rounded-xl bg-[#FAFAFA] border border-black/10 text-xs font-bold"
            >
              <option value={30}>30 Days Ahead</option>
              <option value={60}>60 Days Ahead (Default)</option>
              <option value={90}>90 Days Ahead</option>
            </select>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
