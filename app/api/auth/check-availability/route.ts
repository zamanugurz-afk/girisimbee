import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { ok, apiError } from '@/lib/api/response';
import { checkRateLimit, getClientIpFromRequest } from '@/lib/api/rate-limit';
import {
  isReservedUsername,
  normalizeTurkishPhone,
  normalizeUsername,
} from '@/lib/domain/phone';

const bodySchema = z.object({
  email: z.string().trim().optional(),
  username: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  taxNumber: z.string().trim().optional(),
});

const LIMIT_PER_WINDOW = 25;
const WINDOW_MS = 5 * 60 * 1000;

export interface RegistrationAvailabilityResult {
  available: boolean;
  conflicts: {
    email?: string;
    username?: string;
    phone?: string;
    taxNumber?: string;
  };
  dbRpcActive: boolean;
}

type RpcResultRow = {
  email_taken?: boolean;
  username_taken?: boolean;
  phone_taken?: boolean;
  tax_number_taken?: boolean;
};

/**
 * POST /api/auth/check-availability
 *
 * Pre-signup uniqueness check for email, username, normalized phone, and corporate tax number.
 * Uses the SECURITY DEFINER RPC `check_registration_uniqueness` when available so `auth.users`
 * is checked without exposing PII, and falls back to public profile/company tables if the RPC
 * migration has not yet been applied.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Geçersiz istek gövdesi.', 400);
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return apiError('Geçersiz kontrol parametreleri.', 400);
  }

  const ip = getClientIpFromRequest(request);
  const limited = checkRateLimit(`check-availability:${ip}`, LIMIT_PER_WINDOW, WINDOW_MS);
  if (!limited.ok) {
    const res = apiError(
      'Çok fazla kontrol isteği gönderdiniz. Lütfen birkaç dakika sonra tekrar deneyin.',
      429,
      { code: 'RATE_LIMITED' },
    );
    res.headers.set('Retry-After', String(limited.retryAfterSec));
    return res;
  }

  const email = parsed.data.email ? parsed.data.email.trim().toLowerCase() : null;
  const username = parsed.data.username ? normalizeUsername(parsed.data.username) : null;
  const phone = parsed.data.phone ? normalizeTurkishPhone(parsed.data.phone) : null;
  const taxNumber = parsed.data.taxNumber
    ? parsed.data.taxNumber.replace(/\D/g, '') || null
    : null;

  const conflicts: RegistrationAvailabilityResult['conflicts'] = {};

  if (username && isReservedUsername(username)) {
    conflicts.username =
      'Bu kullanıcı adı sistem tarafından ayrılmıştır. Lütfen farklı bir kullanıcı adı seçin.';
  }

  const supabase = createClient();
  let dbRpcActive = false;

  const rpc = await supabase.rpc('check_registration_uniqueness', {
    p_email: email,
    p_username: username,
    p_phone: phone,
    p_tax_number: taxNumber,
  });

  if (!rpc.error && rpc.data && typeof rpc.data === 'object') {
    dbRpcActive = true;
    const data = rpc.data as RpcResultRow;
    if (data.email_taken) {
      conflicts.email =
        'Bu e-posta adresi ile zaten bir hesap bulunuyor. Giriş yapın veya şifrenizi sıfırlayın.';
    }
    if (data.username_taken && !conflicts.username) {
      conflicts.username =
        'Bu kullanıcı adı zaten alınmış. Lütfen farklı bir kullanıcı adı seçin.';
    }
    if (data.phone_taken) {
      conflicts.phone =
        'Bu telefon numarası başka bir üyelikte kayıtlı. Aynı numara ile tekrar kayıt olunamaz.';
    }
    if (data.tax_number_taken) {
      conflicts.taxNumber =
        'Bu vergi numarası ile kayıtlı bir şirket hesabı zaten mevcut.';
    }
  } else {
    if (rpc.error) {
      console.warn(
        '[check-availability] RPC check_registration_uniqueness unavailable, using fallback:',
        rpc.error.message,
      );
    }

    // Fallback: check public marketplace_profiles for username / phone
    if (username && !conflicts.username) {
      const { data: byUser } = await supabase
        .from('marketplace_profiles')
        .select('id')
        .ilike('username', username)
        .is('deleted_at', null)
        .limit(1);
      if (Array.isArray(byUser) && byUser.length > 0) {
        conflicts.username =
          'Bu kullanıcı adı zaten alınmış. Lütfen farklı bir kullanıcı adı seçin.';
      }
    }

    if (phone) {
      const digits10 = phone.startsWith('+90') ? phone.slice(3) : phone.replace(/\D/g, '');
      const candidates = Array.from(
        new Set([phone, `0${digits10}`, digits10, `90${digits10}`].filter(Boolean)),
      );
      const { data: byPhone } = await supabase
        .from('marketplace_profiles')
        .select('id')
        .in('phone', candidates)
        .is('deleted_at', null)
        .limit(1);
      if (Array.isArray(byPhone) && byPhone.length > 0) {
        conflicts.phone =
          'Bu telefon numarası başka bir üyelikte kayıtlı. Aynı numara ile tekrar kayıt olunamaz.';
      }
    }
  }

  const available = Object.keys(conflicts).length === 0;
  return ok<RegistrationAvailabilityResult>({
    available,
    conflicts,
    dbRpcActive,
  });
}
