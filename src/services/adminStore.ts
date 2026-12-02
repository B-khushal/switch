import { BookingRecord, TeamMember, WorkingHours, AdminMetrics } from '../types/booking';
import { INITIAL_TEAM_MEMBERS } from './googleCalendarService';

export interface AuditLogEntry {
  id: string;
  event: string;
  category: 'auth' | 'booking' | 'team' | 'settings' | 'sync' | 'security';
  user: string;
  timestamp: string;
  details?: string;
}

export interface AvailabilityConfig {
  days: WorkingHours[];
  bufferTime: number;
  maxWindow: number;
}

export interface PlatformSettings {
  companyName: string;
  senderEmail: string;
  emailReminder24h: boolean;
  whatsappReminder1h: boolean;
}

export interface GoogleIntegrationConfig {
  connectedEmail: string;
  calendarName: string;
  lastSyncedAt: string | null;
}

const KEYS = {
  TEAM: 'switchit_admin_team',
  AVAILABILITY: 'switchit_admin_availability',
  SETTINGS: 'switchit_admin_settings',
  GOOGLE: 'switchit_admin_google',
  LOGS: 'switchit_admin_logs',
} as const;

export const DEFAULT_AVAILABILITY: AvailabilityConfig = {
  days: [
    { day: 'Monday', enabled: true, startTime: '09:00', endTime: '18:00' },
    { day: 'Tuesday', enabled: true, startTime: '09:00', endTime: '18:00' },
    { day: 'Wednesday', enabled: true, startTime: '09:00', endTime: '18:00' },
    { day: 'Thursday', enabled: true, startTime: '09:00', endTime: '18:00' },
    { day: 'Friday', enabled: true, startTime: '09:00', endTime: '18:00' },
    { day: 'Saturday', enabled: false, startTime: '10:00', endTime: '15:00' },
    { day: 'Sunday', enabled: false, startTime: '10:00', endTime: '15:00' },
  ],
  bufferTime: 15,
  maxWindow: 60,
};

export const DEFAULT_SETTINGS: PlatformSettings = {
  companyName: 'Switch It Agency',
  senderEmail: 'contact@theswitchit.in',
  emailReminder24h: true,
  whatsappReminder1h: true,
};

export const DEFAULT_GOOGLE_CONFIG: GoogleIntegrationConfig = {
  connectedEmail: 'hello.switchit@gmail.com',
  calendarName: 'Switch It Master Booking Calendar',
  lastSyncedAt: null,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// --- Team ---
export function getTeamMembers(): TeamMember[] {
  const stored = safeRead<TeamMember[] | null>(KEYS.TEAM, null);
  return Array.isArray(stored) && stored.length > 0 ? stored : INITIAL_TEAM_MEMBERS;
}

export function saveTeamMembers(members: TeamMember[]): boolean {
  return safeWrite(KEYS.TEAM, members);
}

// --- Availability ---
export function getAvailabilityConfig(): AvailabilityConfig {
  const stored = safeRead<AvailabilityConfig | null>(KEYS.AVAILABILITY, null);
  if (!stored || !Array.isArray(stored.days) || stored.days.length !== 7) {
    return DEFAULT_AVAILABILITY;
  }
  return stored;
}

export function saveAvailabilityConfig(config: AvailabilityConfig): boolean {
  return safeWrite(KEYS.AVAILABILITY, config);
}

// --- Settings ---
export function getPlatformSettings(): PlatformSettings {
  const stored = safeRead<Partial<PlatformSettings> | null>(KEYS.SETTINGS, null);
  return { ...DEFAULT_SETTINGS, ...(stored || {}) };
}

export function savePlatformSettings(settings: PlatformSettings): boolean {
  return safeWrite(KEYS.SETTINGS, settings);
}

// --- Google Integration ---
export function getGoogleConfig(): GoogleIntegrationConfig {
  const stored = safeRead<Partial<GoogleIntegrationConfig> | null>(KEYS.GOOGLE, null);
  return { ...DEFAULT_GOOGLE_CONFIG, ...(stored || {}) };
}

export function saveGoogleConfig(config: GoogleIntegrationConfig): boolean {
  return safeWrite(KEYS.GOOGLE, config);
}

// --- Audit Logs ---
export function getAuditLogs(): AuditLogEntry[] {
  const stored = safeRead<AuditLogEntry[] | null>(KEYS.LOGS, null);
  return Array.isArray(stored) ? stored : [];
}

export function appendAuditLog(
  event: string,
  category: AuditLogEntry['category'],
  user: string,
  details?: string
): AuditLogEntry {
  const existing = getAuditLogs();
  const entry: AuditLogEntry = {
    id: `LOG-${String(Date.now()).slice(-6)}`,
    event,
    category,
    user,
    timestamp: new Date().toISOString(),
    details,
  };
  const updated = [entry, ...existing].slice(0, 200);
  safeWrite(KEYS.LOGS, updated);
  return entry;
}

export function clearAuditLogs(): boolean {
  return safeWrite(KEYS.LOGS, []);
}

// --- Real Computed Metrics (Zero Fabricated Numbers) ---
function parseBudgetMonthlyValue(budgetStr: string): number {
  if (!budgetStr) return 0;
  if (budgetStr.includes('25,000+')) return 25000;
  if (budgetStr.includes('10,000 - $25,000')) return 17500;
  if (budgetStr.includes('5,000 - $10,000')) return 7500;
  if (budgetStr.includes('< $5,000')) return 3500;
  return 0;
}

export function computeRealAdminMetrics(bookings: BookingRecord[]): AdminMetrics {
  let upcomingCount = 0;
  let completedCount = 0;
  let cancelledCount = 0;
  let rescheduledCount = 0;
  let noShowCount = 0;
  let totalDuration = 0;
  let pipelineUSD = 0;

  for (let i = 0; i < bookings.length; i++) {
    const b = bookings[i];
    totalDuration += b.duration || 0;
    switch (b.status) {
      case 'upcoming':
        upcomingCount++;
        pipelineUSD += parseBudgetMonthlyValue(b.customer?.budget || '');
        break;
      case 'completed':
        completedCount++;
        pipelineUSD += parseBudgetMonthlyValue(b.customer?.budget || '');
        break;
      case 'cancelled':
        cancelledCount++;
        break;
      case 'rescheduled':
        rescheduledCount++;
        pipelineUSD += parseBudgetMonthlyValue(b.customer?.budget || '');
        break;
      case 'no-show':
        noShowCount++;
        break;
    }
  }

  const totalBookings = bookings.length;
  const activeOrCompleted = upcomingCount + completedCount + rescheduledCount;
  const conversionPct = totalBookings > 0 ? Math.round((activeOrCompleted / totalBookings) * 1000) / 10 : 0;
  const avgDuration = totalBookings > 0 ? Math.round(totalDuration / totalBookings) : 0;

  const team = getTeamMembers();
  const activeTeam = team.filter((m) => !m.vacationMode && m.isGoogleConnected).length;
  const utilizationPct = team.length > 0 ? Math.round((activeTeam / team.length) * 100) : 0;

  const formattedPipeline =
    pipelineUSD >= 1000
      ? `$${(pipelineUSD / 1000).toFixed(pipelineUSD % 1000 === 0 ? 0 : 1)}k/mo`
      : `$${pipelineUSD}/mo`;

  return {
    totalBookings,
    upcomingCount,
    completedCount,
    cancelledCount,
    rescheduledCount,
    noShowCount,
    revenueInfluenced: formattedPipeline,
    conversionRate: `${conversionPct}%`,
    avgDuration,
    utilizationRate: `${utilizationPct}%`,
  };
}
