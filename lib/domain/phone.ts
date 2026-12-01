/**
 * Canonical Turkish phone normalization and validation.
 *
 * Ensures "5527132986", "05527132986", "0552 713 29 86", "+90 552 713 29 86"
 * all collapse to a single canonical E.164 key: "+905527132986"
 * so duplicate phone registrations can never slip through via formatting tricks.
 */

const TR_MOBILE_E164_REGEX = /^\+905\d{9}$/;

/**
 * Normalizes a Turkish phone input into canonical E.164 format (+90XXXXXXXXXX)
 * when possible; otherwise returns stripped digits with optional leading +.
 */
export function normalizeTurkishPhone(raw: string): string {
  const cleaned = raw.trim().replace(/[\s\-().]/g, '');
  if (!cleaned) return '';

  const digits = cleaned.startsWith('+') ? cleaned.slice(1) : cleaned;
  if (!/^\d+$/.test(digits)) return cleaned;

  if (digits.startsWith('0090') && digits.length === 14) {
    return `+90${digits.slice(4)}`;
  }
  if (digits.startsWith('90') && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return `+90${digits.slice(1)}`;
  }
  if (digits.length === 10 && /^[1-9]/.test(digits)) {
    return `+90${digits}`;
  }

  return cleaned.startsWith('+') ? `+${digits}` : digits;
}

/**
 * Validates a Turkish GSM mobile number (05XX XXX XX XX) and rejects
 * obviously fake all-identical digit tails (e.g. 05555555555, 05000000000).
 */
export function isValidTurkishMobilePhone(raw: string): boolean {
  const normalized = normalizeTurkishPhone(raw);
  if (!TR_MOBILE_E164_REGEX.test(normalized)) return false;

  // Tail after "+905" (9 digits) — reject all-identical digits (000000000, 111111111, etc.)
  const tailAfter5 = normalized.slice(4);
  if (/^(\d)\1{8}$/.test(tailAfter5)) return false;

  return true;
}

/**
 * Reserved usernames that cannot be registered by regular accounts.
 */
export const RESERVED_USERNAMES = new Set([
  'admin',
  'administrator',
  'superadmin',
  'super-admin',
  'root',
  'system',
  'moderator',
  'staff',
  'support',
  'destek',
  'help',
  'yardim',
  'info',
  'bilgi',
  'noreply',
  'official',
  'resmi',
  'girisimbee',
  'girisimco',
  'api',
  'auth',
  'login',
  'giris',
  'register',
  'kayit',
  'dashboard',
  'panel',
  'profil',
  'profile',
  'company',
  'sirket',
  'ilan',
  'kesfet',
  'mesajlarim',
]);

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isReservedUsername(raw: string): boolean {
  return RESERVED_USERNAMES.has(normalizeUsername(raw));
}
