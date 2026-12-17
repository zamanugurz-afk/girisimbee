export const IS_KOVANI_CATEGORY_ID = 'c1000001-0001-4000-8000-000000000011';
export const IS_KOVANI_LISTING_TYPE_ID = 'a0000012-0001-4000-8000-000000000012';

export const IS_KOVANI_CONFIG = {
  openDays: 7,
  maxJobItems: 10,
  noteMaxLength: 500,
  maxCreatesPerDay: 10,
} as const;

export type IsKovaniUrgency = 'urgent' | 'this_week' | 'flexible';

export const IS_KOVANI_URGENCY_LABELS: Record<IsKovaniUrgency, string> = {
  urgent: 'Acil (Bugün)',
  this_week: 'Bu Hafta',
  flexible: 'Esnek',
};

export interface IsKovaniJob {
  id: string;
  title: string;
  professionId: string;
  professionTitle: string;
  jobItemIds: string[];
  jobTitles: string[];
  urgency: IsKovaniUrgency;
  city: string;
  district: string;
  lat: number | null;
  lng: number | null;
  note: string;
  createdAt: string;
  ownerMasked: string;
  isMine: boolean;
}

export function maskPersonName(first?: string | null, last?: string | null, display?: string | null): string {
  const parts = [first, last].filter((p): p is string => Boolean(p && p.trim()));
  const source = parts.length > 0 ? parts : (display ?? '').trim().split(/\s+/).filter(Boolean);
  if (source.length === 0) return 'Gizli Üye';
  const head = source[0];
  const firstMasked = `${head.charAt(0).toLocaleUpperCase('tr-TR')}***`;
  if (source.length === 1) return firstMasked;
  const tail = source[source.length - 1];
  return `${firstMasked} ${tail.charAt(0).toLocaleUpperCase('tr-TR')}.`;
}
