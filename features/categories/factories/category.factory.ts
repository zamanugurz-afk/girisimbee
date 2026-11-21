import { ids } from '@/lib/domain/ids';
import { timestamps, softDeletable } from '@/lib/domain/factory';
import type { Category, CreateCategoryInput } from '@/features/categories/types/category.entity.types';
import { CATEGORY_SLUG_TO_ID } from '@/features/listings/config/listing-type-config';

/** Seed categories matching homepage intent gateway. */
export const SEED_CATEGORIES: CreateCategoryInput[] = [
  { slug: 'yatirim-bul', name: 'Yatırım Arıyorum', accentColor: '#6366F1', icon: 'TrendingUp', sortOrder: 1 },
  { slug: 'yatirim-yap', name: 'Yatırım Yap', accentColor: '#8B5CF6', icon: 'Wallet', sortOrder: 2 },
  { slug: 'ortak-bul', name: 'Ortak Arıyorum', accentColor: '#F59E0B', icon: 'Handshake', sortOrder: 3 },
  { slug: 'franchise', name: 'Franchise İlanları', accentColor: '#EC4899', icon: 'Store', sortOrder: 4 },
  { slug: 'ise-al', name: 'İşe Alıyorum', accentColor: '#10B981', icon: 'Briefcase', sortOrder: 5 },
  { slug: 'is-bul', name: 'İş Arıyorum', accentColor: '#0EA5E9', icon: 'UserSearch', sortOrder: 6 },
  { slug: 'hizmetler', name: 'Ustalar ve Hizmetler', accentColor: '#6366F1', icon: 'Wrench', sortOrder: 7 },
  { slug: 'dijital-ai', name: 'Dijital ve AI Çözümleri', accentColor: '#8B5CF6', icon: 'Sparkles', sortOrder: 8 },
  { slug: 'isletme-devri', name: 'İşletme Devri', accentColor: '#D97706', icon: 'Building2', sortOrder: 9 },
  { slug: 'genel-ilan', name: 'Genel İlan', accentColor: '#0EA5E9', icon: 'Megaphone', sortOrder: 10 },
];

export function createCategory(overrides: Partial<Category> & Pick<Category, 'slug' | 'name' | 'accentColor'>): Category {
  const ts = timestamps(overrides.createdAt);
  return {
    id: overrides.id ?? ids.category(crypto.randomUUID()),
    slug: overrides.slug,
    name: overrides.name,
    description: overrides.description ?? null,
    icon: overrides.icon ?? null,
    accentColor: overrides.accentColor,
    sortOrder: overrides.sortOrder ?? 0,
    status: overrides.status ?? 'active',
    listingCount: overrides.listingCount ?? 0,
    ...ts,
    ...softDeletable(overrides.deletedAt ?? null),
  };
}

export function createSeedCategories(): Category[] {
  return SEED_CATEGORIES.map((input, i) => {
    const id = CATEGORY_SLUG_TO_ID[input.slug];
    return createCategory({ ...input, ...(id ? { id } : {}), listingCount: (i + 1) * 100 });
  });
}
