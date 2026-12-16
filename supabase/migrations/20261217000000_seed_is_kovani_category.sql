-- İş Kovanı: müşterilerin usta/esnaf için bıraktığı iş talepleri (marketplace_listings üzerinde)
INSERT INTO public.marketplace_categories (id, slug, name, description, icon, accent_color, sort_order, status)
VALUES (
  'c1000001-0001-4000-8000-000000000011',
  'is-kovani',
  'İş Kovanı',
  'Müşterilerin usta ve esnaf için bıraktığı iş talepleri',
  'Hexagon',
  '#F59E0B',
  11,
  'active'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.marketplace_listing_types (id, category_id, slug, name, description, field_schema, status, sort_order)
VALUES (
  'a0000012-0001-4000-8000-000000000012',
  'c1000001-0001-4000-8000-000000000011',
  'kovana-is-birak',
  'Kovana İş Bırak',
  'Usta veya esnaftan hizmet talebi',
  '{}'::jsonb,
  'active',
  1
)
ON CONFLICT (id) DO NOTHING;
