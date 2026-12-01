-- =============================================================================
-- GİRİŞİMBEE PRE-LAUNCH PRODUCTION CLEANUP SCRIPT
-- =============================================================================
-- Amaç:
--   1. Tüm fake/test ilanları ve bağlı kayıtları kaldırır.
--   2. zamanugurz@gmail.com DIŞINDAKİ tüm kullanıcıları ve profilleri kaldırır.
--   3. Tüm fake şikayetleri, raporları, favorileri, iletişim taleplerini,
--      mesajları, başvuruları, şirketleri, destek/reklam taleplerini temizler.
--   4. Tüm sistem katalog tablolarını (kategoriler, ilan tipleri, paketler,
--      ayarlar, yasal dökümanlar) EKSİKSİZ KORUR.
--
-- Kullanım: Supabase Dashboard -> SQL Editor içine yapıştırıp "Run" deyin.
-- =============================================================================

BEGIN;

DO $$
DECLARE
  v_keep_user_id uuid;
  v_tbl text;
  v_tables_truncate text[] := ARRAY[
    -- İlanlar ve bağlı tüm tablolar
    'public.marketplace_listing_complaints',
    'public.marketplace_listing_contact_requests',
    'public.marketplace_contact_disclosure_grants',
    'public.marketplace_listing_placements',
    'public.marketplace_listing_images',
    'public.marketplace_listing_attachments',
    'public.marketplace_listing_tags',
    'public.marketplace_favorites',
    'public.marketplace_applications',
    'public.marketplace_matches',
    'public.marketplace_messages',
    'public.marketplace_conversation_participants',
    'public.marketplace_conversations',
    'public.marketplace_reports',
    'public.marketplace_activities',
    'public.marketplace_notifications',
    'public.marketplace_follows',
    'public.marketplace_company_follows',
    'public.marketplace_company_members',
    'public.marketplace_verifications',
    'public.marketplace_documents',
    'public.marketplace_payments',
    'public.marketplace_user_packages',
    'public.candidate_user_packages',
    'public.employer_user_packages',
    'public.entrepreneur_user_packages',
    'public.founder_user_packages',
    'public.franchise_user_packages',
    'public.investor_user_packages',
    'public.marketplace_support_inquiries',
    'public.marketplace_ad_inquiries',
    'public.marketplace_market_items',
    'public.cv_extractions',
    'public.marketplace_listings',
    'public.marketplace_companies',
    -- Modül profilleri (fake/test)
    'public.candidate_profiles',
    'public.employer_profiles',
    'public.entrepreneur_profiles',
    'public.founder_profiles',
    'public.franchise_profiles',
    'public.investor_profiles',
    'public.marketplace_profile_modules',
    -- Eski demo tablolar varsa
    'public.favorites',
    'public.alarms'
  ];
BEGIN
  -- 1. Korunacak süper admin hesabını doğrula (yoksa işlemi GÜVENLİCE iptal et)
  SELECT id INTO v_keep_user_id
  FROM auth.users
  WHERE lower(email) = 'zamanugurz@gmail.com'
  LIMIT 1;

  IF v_keep_user_id IS NULL THEN
    RAISE EXCEPTION 'ABORT: zamanugurz@gmail.com auth.users tablosunda bulunamadı! Güvenlik nedeniyle hiçbir veri silinmedi.';
  END IF;

  RAISE NOTICE 'Korunan süper admin ID: % (zamanugurz@gmail.com)', v_keep_user_id;

  -- 2. Tüm fake ilan, favori, şikayet, mesaj, başvuru, şirket ve test kayıtlarını temizle
  FOREACH v_tbl IN ARRAY v_tables_truncate LOOP
    IF to_regclass(v_tbl) IS NOT NULL THEN
      EXECUTE format('DELETE FROM %s', v_tbl);
      RAISE NOTICE 'Temizlendi: %', v_tbl;
    END IF;
  END LOOP;

  -- 3. zamanugurz@gmail.com dışındaki kullanıcı bazlı kayıtları sil
  IF to_regclass('public.marketplace_kvkk_consent_records') IS NOT NULL THEN
    EXECUTE 'DELETE FROM public.marketplace_kvkk_consent_records WHERE user_id IS DISTINCT FROM $1' USING v_keep_user_id;
  END IF;

  IF to_regclass('public.marketplace_legal_consent_events') IS NOT NULL THEN
    EXECUTE 'DELETE FROM public.marketplace_legal_consent_events WHERE user_id IS DISTINCT FROM $1' USING v_keep_user_id;
  END IF;

  IF to_regclass('public.user_consents') IS NOT NULL THEN
    EXECUTE 'DELETE FROM public.user_consents WHERE user_id IS DISTINCT FROM $1' USING v_keep_user_id;
  END IF;

  IF to_regclass('public.user_settings') IS NOT NULL THEN
    EXECUTE 'DELETE FROM public.user_settings WHERE user_id IS DISTINCT FROM $1' USING v_keep_user_id;
  END IF;

  IF to_regclass('public.user_security_logs') IS NOT NULL THEN
    EXECUTE 'DELETE FROM public.user_security_logs WHERE user_id IS DISTINCT FROM $1' USING v_keep_user_id;
  END IF;

  IF to_regclass('public.marketplace_profiles') IS NOT NULL THEN
    EXECUTE 'DELETE FROM public.marketplace_profiles WHERE user_id IS DISTINCT FROM $1' USING v_keep_user_id;
  END IF;

  IF to_regclass('public.profiles') IS NOT NULL THEN
    EXECUTE 'DELETE FROM public.profiles WHERE id IS DISTINCT FROM $1' USING v_keep_user_id;
    -- Süper admin rolünü güvenceye al
    EXECUTE 'UPDATE public.profiles SET role = ''super_admin'' WHERE id = $1' USING v_keep_user_id;
  END IF;

  -- 4. zamanugurz@gmail.com dışındaki tüm auth.users hesaplarını kalıcı olarak kaldır
  DELETE FROM auth.users WHERE id <> v_keep_user_id;

  RAISE NOTICE 'TAMAMLANDI: Yalnızca zamanugurz@gmail.com kaldı, tüm fake veriler temizlendi.';
END $$;

COMMIT;

-- 5. Doğrulama Özeti
SELECT 'auth.users' AS tablo, count(*) AS kalan_kayit FROM auth.users
UNION ALL SELECT 'public.profiles', count(*) FROM public.profiles
UNION ALL SELECT 'public.marketplace_profiles', count(*) FROM public.marketplace_profiles
UNION ALL SELECT 'public.marketplace_listings', count(*) FROM public.marketplace_listings
UNION ALL SELECT 'public.marketplace_companies', count(*) FROM public.marketplace_companies
UNION ALL SELECT 'public.marketplace_favorites', count(*) FROM public.marketplace_favorites
UNION ALL SELECT 'public.marketplace_reports', count(*) FROM public.marketplace_reports
UNION ALL SELECT 'public.marketplace_listing_complaints', count(*) FROM public.marketplace_listing_complaints
UNION ALL SELECT 'public.marketplace_messages', count(*) FROM public.marketplace_messages
UNION ALL SELECT 'public.marketplace_activities', count(*) FROM public.marketplace_activities;
