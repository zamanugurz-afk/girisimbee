import { z } from 'zod';
import { withAuth, withOptionalAuth, parseJsonBody } from '@/lib/api/with-auth';
import { ok, created } from '@/lib/api/response';
import { ValidationError, RateLimitError, ForbiddenError, NotFoundError } from '@/lib/domain/errors';
import { createServiceRoleClient } from '@/lib/supabase/service';
import { getProfessionTariffById } from '@/features/professional-tariffs/data/profession-tariff-catalog';
import {
  IS_KOVANI_CATEGORY_ID,
  IS_KOVANI_CONFIG,
  IS_KOVANI_LISTING_TYPE_ID,
  maskPersonName,
  type IsKovaniJob,
  type IsKovaniUrgency,
} from '@/features/is-kovani/config/is-kovani.config';

export const dynamic = 'force-dynamic';

const LIST_SELECT = 'id,title,short_description,city,district,custom_fields,created_at,owner_id,expires_at';

type Row = {
  id: string;
  title: string;
  short_description: string | null;
  city: string | null;
  district: string | null;
  custom_fields: Record<string, unknown> | null;
  created_at: string;
  owner_id: string;
};

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

/** GET — açık İş Kovanı talepleri (müşteri kimliği maskeli) */
export const GET = withOptionalAuth(async (ctx, request) => {
  const url = new URL(request.url);
  const city = url.searchParams.get('city')?.trim() || null;
  const district = url.searchParams.get('district')?.trim() || null;

  const admin = createServiceRoleClient();
  let q = admin
    .from('marketplace_listings')
    .select(LIST_SELECT)
    .eq('category_id', IS_KOVANI_CATEGORY_ID)
    .eq('status', 'published')
    .is('deleted_at', null)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(300);
  if (city) q = q.eq('city', city);
  if (district && district !== 'all') q = q.eq('district', district);

  const { data, error } = await q;
  if (error) throw error;
  const rows = (data ?? []) as Row[];

  const ownerIds = [...new Set(rows.map((r) => r.owner_id))];
  const names = new Map<string, string>();
  if (ownerIds.length > 0) {
    const { data: profiles } = await admin
      .from('profiles')
      .select('user_id,first_name,last_name,display_name')
      .in('user_id', ownerIds);
    for (const p of profiles ?? []) {
      names.set(p.user_id as string, maskPersonName(p.first_name, p.last_name, p.display_name));
    }
  }

  const viewerId = ctx ? String(ctx.userId) : null;
  const jobs: IsKovaniJob[] = rows.map((r) => {
    const cf = r.custom_fields ?? {};
    return {
      id: r.id,
      title: r.title,
      professionId: String(cf.professionId ?? ''),
      professionTitle: String(cf.professionTitle ?? ''),
      jobItemIds: toStringArray(cf.jobItemIds),
      jobTitles: toStringArray(cf.jobTitles),
      urgency: (cf.urgency as IsKovaniUrgency) ?? 'flexible',
      city: r.city ?? '',
      district: r.district ?? '',
      lat: toNumber(cf.lat),
      lng: toNumber(cf.lng),
      note: typeof cf.note === 'string' ? cf.note : '',
      createdAt: r.created_at,
      ownerMasked: names.get(r.owner_id) ?? 'Gizli Üye',
      isMine: viewerId === r.owner_id,
    };
  });

  return ok({ jobs });
});

const createSchema = z.object({
  professionId: z.string().min(1),
  jobItemIds: z.array(z.string().min(1)).min(1).max(IS_KOVANI_CONFIG.maxJobItems),
  urgency: z.enum(['urgent', 'this_week', 'flexible']),
  city: z.string().trim().min(1).max(80),
  district: z.string().trim().min(1).max(80),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
  note: z.string().trim().max(IS_KOVANI_CONFIG.noteMaxLength).optional().default(''),
});

/** POST — müşteri kovana iş bırakır */
export const POST = withAuth(async (ctx, request) => {
  const body = createSchema.parse(await parseJsonBody(request));
  const profession = getProfessionTariffById(body.professionId);
  if (!profession) {
    throw new ValidationError('Meslek bulunamadı.', { professionId: ['Geçersiz meslek.'] });
  }
  const items = body.jobItemIds
    .map((id) => profession.jobItems.find((j) => j.id === id))
    .filter((j): j is NonNullable<typeof j> => Boolean(j));
  if (items.length !== body.jobItemIds.length) {
    throw new ValidationError('İş kalemi bulunamadı.', { jobItemIds: ['Geçersiz iş kalemi.'] });
  }

  const admin = createServiceRoleClient();
  const userId = String(ctx.userId);

  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from('marketplace_listings')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', IS_KOVANI_CATEGORY_ID)
    .eq('owner_id', userId)
    .gte('created_at', dayAgo);
  if ((count ?? 0) >= IS_KOVANI_CONFIG.maxCreatesPerDay) {
    throw new RateLimitError('Bugün çok fazla iş bıraktınız. Lütfen yarın tekrar deneyin.', 86400);
  }

  const { data: profile } = await admin
    .from('profiles')
    .select('phone')
    .eq('user_id', userId)
    .maybeSingle();

  const now = new Date();
  const expires = new Date(now.getTime() + IS_KOVANI_CONFIG.openDays * 24 * 60 * 60 * 1000);
  const title = items.length > 1 ? `${items[0].title} +${items.length - 1} iş` : items[0].title;
  const shortDescription =
    body.note || `${body.district}, ${body.city} bölgesinde ${profession.shortTitle} aranıyor.`;

  const { data, error } = await admin
    .from('marketplace_listings')
    .insert({
      slug: `is-kovani-${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      owner_id: userId,
      category_id: IS_KOVANI_CATEGORY_ID,
      listing_type_id: IS_KOVANI_LISTING_TYPE_ID,
      title,
      short_description: shortDescription,
      long_description: body.note,
      status: 'published',
      workflow_status: 'published',
      city: body.city,
      district: body.district,
      country: 'TR',
      anonymous_mode: true,
      is_urgent: body.urgency === 'urgent',
      contact_phone: (profile?.phone as string | null) ?? null,
      custom_fields: {
        isKovani: true,
        professionId: profession.id,
        professionTitle: profession.shortTitle || profession.title,
        jobItemIds: items.map((j) => j.id),
        jobTitles: items.map((j) => j.title),
        urgency: body.urgency,
        lat: body.lat ?? null,
        lng: body.lng ?? null,
        note: body.note,
      },
      published_at: now.toISOString(),
      expires_at: expires.toISOString(),
    })
    .select('id')
    .single();
  if (error) throw error;

  return created({ id: data.id as string });
});

/** DELETE — müşteri kendi işini kovandan kaldırır (?id=) */
export const DELETE = withAuth(async (ctx, request) => {
  const id = new URL(request.url).searchParams.get('id');
  if (!id) throw new ValidationError('İş seçilmedi.', { id: ['Zorunlu'] });
  const admin = createServiceRoleClient();
  const { data: row } = await admin
    .from('marketplace_listings')
    .select('id,owner_id,category_id')
    .eq('id', id)
    .maybeSingle();
  if (!row || row.category_id !== IS_KOVANI_CATEGORY_ID) throw new NotFoundError('Listing', id);
  if (row.owner_id !== String(ctx.userId)) throw new ForbiddenError('Bu işlem için yetkiniz bulunmuyor.');
  const { error } = await admin
    .from('marketplace_listings')
    .update({ status: 'archived', updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
  return ok({ id });
});
