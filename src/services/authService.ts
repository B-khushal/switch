import { appendAuditLog } from './adminStore';

// Single Administrator Authentication Service

export interface AdminUserProfile {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar: string;
}

const SEEDED_ADMIN: AdminUserProfile = {
  id: 'adm_01',
  email: 'hello.switchit@gmail.com',
  name: 'Switch It Admin',
  role: 'System Administrator',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=75&w=120',
};

const TOKEN_KEY = 'switchit_admin_jwt_token';
const ADMIN_USER_KEY = 'switchit_admin_user';
const CUSTOM_HASH_KEY = 'switchit_admin_password_hash';

// Pure-JS SHA-256 fallback for non-HTTPS contexts where crypto.subtle is unavailable
function sha256Fallback(ascii: string): string {
  const rightRotate = (value: number, amount: number) => (value >>> amount) | (value << (32 - amount));
  const maxWord = Math.pow(2, 32);
  let result = '';
  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;
  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;
  const isComposite: Record<number, number> = {};

  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  let padded = ascii + '\x80';
  while ((padded.length % 64) - 56) padded += '\x00';
  for (let i = 0; i < padded.length; i++) {
    const j = padded.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash[7] = hash[6];
      hash[6] = hash[5];
      hash[5] = hash[4];
      hash[4] = (hash[3] + temp1) | 0;
      hash[3] = hash[2];
      hash[2] = hash[1];
      hash[1] = hash[0];
      hash[0] = (temp1 + temp2) | 0;
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function hashPassword(input: string): Promise<string> {
  const salted = `switchit_adm_v1:${input}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const bytes = new TextEncoder().encode(salted);
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return sha256Fallback(salted);
    }
  }
  return sha256Fallback(salted);
}

function getActivePasswordHash(): string {
  try {
    return localStorage.getItem(CUSTOM_HASH_KEY) || __ADMIN_PASSWORD_HASH__;
  } catch {
    return __ADMIN_PASSWORD_HASH__;
  }
}

export function isAuthenticated(): boolean {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return false;
    const parts = token.split('.');
    if (parts.length < 2) return false;
    const payload = JSON.parse(atob(parts[1]));
    return typeof payload?.exp === 'number' && payload.exp > Date.now() / 1000;
  } catch {
    return false;
  }
}

export function getSessionInfo(): { email: string; role: string; expiresAt: string } | null {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const payload = JSON.parse(atob(parts[1]));
    if (typeof payload?.exp !== 'number') return null;
    return {
      email: payload.email || SEEDED_ADMIN.email,
      role: payload.role || SEEDED_ADMIN.role,
      expiresAt: new Date(payload.exp * 1000).toISOString(),
    };
  } catch {
    return null;
  }
}

export function getAdminUser(): AdminUserProfile {
  try {
    const user = localStorage.getItem(ADMIN_USER_KEY);
    if (!user) return SEEDED_ADMIN;
    const parsed = JSON.parse(user);
    return parsed && typeof parsed.email === 'string' ? { ...SEEDED_ADMIN, ...parsed } : SEEDED_ADMIN;
  } catch {
    return SEEDED_ADMIN;
  }
}

export function updateAdminProfile(updates: Partial<Pick<AdminUserProfile, 'name' | 'role'>>): AdminUserProfile {
  const current = getAdminUser();
  const updated: AdminUserProfile = {
    ...current,
    name: updates.name?.trim() || current.name,
    role: updates.role?.trim() || current.role,
  };
  try {
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('switchit:admin-profile-updated'));
  } catch {
    // Ignore storage write errors
  }
  appendAuditLog('Administrator Profile Updated', 'settings', updated.email, `Name: ${updated.name}`);
  return updated;
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  if (!currentPassword || !newPassword) {
    return { success: false, message: 'Both current and new passwords are required.' };
  }
  if (newPassword.length < 8) {
    return { success: false, message: 'New password must be at least 8 characters long.' };
  }
  if (currentPassword === newPassword) {
    return { success: false, message: 'New password must be different from your current password.' };
  }

  const currentHash = await hashPassword(currentPassword);
  if (currentHash !== getActivePasswordHash()) {
    appendAuditLog('Password Change Failed (Incorrect Current Password)', 'security', getAdminUser().email);
    return { success: false, message: 'Current password is incorrect.' };
  }

  const nextHash = await hashPassword(newPassword);
  try {
    localStorage.setItem(CUSTOM_HASH_KEY, nextHash);
  } catch {
    return { success: false, message: 'Unable to save updated password hash to browser storage.' };
  }

  appendAuditLog('Administrator Password Updated', 'security', getAdminUser().email);
  return { success: true, message: 'Password updated successfully.' };
}

export async function loginAdmin(
  email: string,
  password: string,
  rememberMe = true
): Promise<{ success: boolean; message?: string }> {
  await new Promise((resolve) => setTimeout(resolve, 200));

  const cleanEmail = email.trim().toLowerCase();
  const validEmail = (import.meta.env.VITE_ADMIN_EMAIL || 'hello.switchit@gmail.com').trim().toLowerCase();

  if (cleanEmail !== validEmail) {
    appendAuditLog('Failed Admin Login Attempt', 'auth', cleanEmail || 'unknown', 'Unknown email');
    return { success: false, message: 'Invalid administrator credentials.' };
  }

  const inputHash = await hashPassword(password);
  if (inputHash !== getActivePasswordHash()) {
    appendAuditLog('Failed Admin Login Attempt', 'auth', validEmail, 'Incorrect password');
    return { success: false, message: 'Incorrect password. Access denied.' };
  }

  const existingProfile = getAdminUser();
  const ttlSeconds = rememberMe ? 86400 * 7 : 86400; // 7 days or 24 hours
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: existingProfile.id,
      email: validEmail,
      role: existingProfile.role,
      exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    })
  );
  const token = `${header}.${payload}.signature_hash_${Date.now()}`;

  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify({ ...existingProfile, email: validEmail }));
  } catch {
    return { success: false, message: 'Unable to persist session in browser storage.' };
  }

  appendAuditLog('Admin Session Authenticated', 'auth', validEmail);
  return { success: true };
}

export function logoutAdmin() {
  const email = getAdminUser().email;
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage access errors
  }
  appendAuditLog('Admin Signed Out', 'auth', email);
}
