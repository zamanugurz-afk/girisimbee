import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { AUTH_ROUTES } from '@/features/authentication/constants/routes';
import { canonicalizeSiteOrigin } from '@/lib/site-url';
import { authCookieOptions } from '@/lib/supabase/cookie-options';
import { ok, apiError } from '@/lib/api/response';

/**
 * POST /api/auth/verify-email
 *
 * Supports two cross-device, anti-prefetch verification modes:
 * 1) Form POST with `token_hash` (+ optional `type`): consumes the one-time token ONLY on
 *    explicit user button click (so Gmail/iOS/Outlook link-preview GET prefetch can never burn it)
 *    and redirects to `/auth/verify-success`.
 * 2) JSON POST with `{ email, token }` (6-digit OTP code from email): verifies the account inline
 *    and sets session cookies immediately.
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const origin = canonicalizeSiteOrigin(url.origin);
  const contentType = request.headers.get('content-type') || '';

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    if (contentType.includes('application/json')) {
      return apiError('Sunucu yapılandırması eksik.', 500);
    }
    return NextResponse.redirect(
      new URL(`${AUTH_ROUTES.verifyError}?reason=config_missing`, origin),
      303,
    );
  }

  const cookieStore = cookies();

  // Mode 2: JSON 6-digit OTP code verification
  if (contentType.includes('application/json')) {
    let body: { email?: string; token?: string } = {};
    try {
      body = (await request.json()) as { email?: string; token?: string };
    } catch {
      return apiError('Geçersiz istek gövdesi.', 400);
    }

    const email = (body.email ?? '').trim().toLowerCase();
    const token = (body.token ?? '').replace(/\s+/g, '').trim();
    if (!email || !email.includes('@')) {
      return apiError('Geçerli bir e-posta adresi girin.', 400);
    }
    if (!/^\d{6,8}$/.test(token)) {
      return apiError('E-postanızdaki 6 haneli doğrulama kodunu girin.', 400);
    }

    const response = ok({ verified: true, redirectTo: AUTH_ROUTES.verifySuccess });
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookieOptions: authCookieOptions(url.hostname),
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    // Try Supabase canonical 'email' first, then 'signup' for compatibility across SDK/GoTrue versions.
    let { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    if (error) {
      const retry = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'signup',
      });
      error = retry.error;
    }

    if (error) {
      console.error('[verify-email] OTP code verification failed', error.message);
      return apiError(
        'Doğrulama kodu geçersiz veya süresi dolmuş. Lütfen yeni bir doğrulama e-postası isteyin.',
        400,
      );
    }

    return response;
  }

  // Mode 1: Form POST with token_hash from /auth/confirm-email
  let tokenHash = '';
  let rawType = 'signup';
  try {
    const form = await request.formData();
    const rawHash = form.get('token_hash');
    const typeVal = form.get('type');
    tokenHash = typeof rawHash === 'string' ? rawHash.trim() : '';
    if (typeof typeVal === 'string' && typeVal.trim()) {
      rawType = typeVal.trim();
    }
  } catch {
    return NextResponse.redirect(
      new URL(`${AUTH_ROUTES.verifyError}?reason=missing_code`, origin),
      303,
    );
  }

  if (!tokenHash) {
    return NextResponse.redirect(
      new URL(`${AUTH_ROUTES.verifyError}?reason=missing_code`, origin),
      303,
    );
  }

  const successRedirect = NextResponse.redirect(
    new URL(AUTH_ROUTES.verifySuccess, origin),
    303,
  );

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookieOptions: authCookieOptions(url.hostname),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
          successRedirect.cookies.set(name, value, options);
        });
      },
    },
  });

  // Supabase SSR canonical type for Confirm Signup token_hash is 'email', while older
  // GoTrue builds accept 'signup'. Try the primary type and automatically fall back so
  // both `type=signup` and `type=email` templates succeed reliably.
  const candidateTypes: Array<'email' | 'signup' | 'magiclink' | 'email_change'> =
    rawType === 'email_change'
      ? ['email_change', 'email']
      : rawType === 'magiclink'
        ? ['magiclink', 'email']
        : ['email', 'signup'];

  let lastError: { message?: string } | null = null;
  let verified = false;

  for (const candidateType of candidateTypes) {
    const { error } = await supabase.auth.verifyOtp({
      type: candidateType,
      token_hash: tokenHash,
    });
    if (!error) {
      verified = true;
      break;
    }
    lastError = error;
    console.warn('[verify-email] token_hash verifyOtp attempt failed', {
      type: candidateType,
      message: error.message,
    });
  }

  if (!verified) {
    console.error('[verify-email] all token_hash verifyOtp attempts failed', {
      rawType,
      message: lastError?.message,
    });
    return NextResponse.redirect(
      new URL(`${AUTH_ROUTES.verifyError}?reason=exchange_failed`, origin),
      303,
    );
  }

  return successRedirect;
}
