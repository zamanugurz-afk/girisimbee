import type { UserId } from '@/lib/domain/ids';
import { getAccountService, getProfileService } from '@/lib/persistence/container';
import { createClient as getSupabaseBrowserClient } from '@/lib/supabase/client';

/**
 * Resolve phone for listing publish — checks marketplace profile, account profile,
 * and Supabase Auth user/metadata phone (saved during registration).
 */
export async function resolvePublishContactPhone(userId: UserId): Promise<string | null> {
  let marketplacePhone: string | null = null;
  let accountPhone: string | null = null;
  let authMetadataPhone: string | null = null;

  try {
    const profile = await getProfileService().getByUserId(userId);
    marketplacePhone = profile?.phone?.trim() || null;
  } catch {
    /* optional */
  }

  try {
    const account = await getAccountService().getProfile(userId);
    accountPhone = account?.phone?.trim() || null;
  } catch {
    /* optional — mock account stack may not match */
  }

  if (!marketplacePhone && !accountPhone && typeof window !== 'undefined') {
    try {
      const supabase = getSupabaseBrowserClient();
      const { data } = await supabase.auth.getUser();
      const meta = (data?.user?.user_metadata ?? {}) as Record<string, unknown>;
      const raw =
        data?.user?.phone ||
        meta.phone ||
        meta.phoneNumber ||
        meta.contactPhone ||
        meta.gsm ||
        '';
      authMetadataPhone = String(raw ?? '').trim() || null;
    } catch {
      /* optional */
    }
  }

  return marketplacePhone || accountPhone || authMetadataPhone || null;
}

/** Persist phone onto marketplace_profiles so listing publish can read it. */
export async function syncMarketplaceProfilePhone(
  userId: UserId,
  phone: string,
): Promise<string> {
  const normalized = phone.trim();
  if (!normalized) {
    throw new Error('Telefon numarası gerekli.');
  }

  const service = getProfileService();
  let profile = await service.getByUserId(userId);
  if (!profile) {
    profile = await service.ensureProfile(userId, 'Kullanıcı');
  }
  await service.update(profile.id, { phone: normalized });

  try {
    await getAccountService().updateProfile(userId, { phone: normalized });
  } catch {
    /* account profiles row may lag behind marketplace */
  }

  if (typeof window !== 'undefined') {
    try {
      const supabase = getSupabaseBrowserClient();
      await supabase.auth.updateUser({ data: { phone: normalized } });
    } catch {
      /* best-effort auth metadata sync */
    }
  }

  return normalized;
}
