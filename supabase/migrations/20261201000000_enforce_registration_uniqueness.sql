-- ============================================================================
-- Girişimbee — Mükerrer Üyelik Engelleme (E-posta, Kullanıcı Adı, Telefon, VKN)
-- Tekrar çalıştırılabilir (idempotent) SQL betiğidir.
-- ============================================================================

-- 1. Türk telefon numarasını tek bir standart formata (+90XXXXXXXXXX) çeviren fonksiyon
CREATE OR REPLACE FUNCTION public.normalize_tr_phone(raw_phone TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  cleaned TEXT;
  digits TEXT;
BEGIN
  IF raw_phone IS NULL THEN
    RETURN NULL;
  END IF;

  cleaned := regexp_replace(trim(raw_phone), '[\s\-().]', '', 'g');
  IF cleaned = '' THEN
    RETURN NULL;
  END IF;

  digits := regexp_replace(cleaned, '^\+', '');
  IF digits !~ '^\d+$' THEN
    RETURN cleaned;
  END IF;

  IF digits ~ '^0090\d{10}$' THEN
    RETURN '+90' || substr(digits, 5);
  ELSIF digits ~ '^90\d{10}$' THEN
    RETURN '+' || digits;
  ELSIF digits ~ '^0\d{10}$' THEN
    RETURN '+90' || substr(digits, 2);
  ELSIF digits ~ '^[1-9]\d{9}$' THEN
    RETURN '+90' || digits;
  END IF;

  RETURN '+' || digits;
END;
$$;

-- 2. Mevcut mükerrer test kayıtlarını temizle (ilk kaydı korur, sonraki kopyaların telefon/kullanıcı adı alanını boşaltır) ve UNIQUE indeksleri ekle
DO $$
BEGIN
  IF to_regclass('public.marketplace_profiles') IS NOT NULL THEN
    -- Aynı telefon numarasına sahip eski/tekrarlı kayıtlarda sadece en eski kaydı koru
    WITH ranked_phones AS (
      SELECT
        id,
        ROW_NUMBER() OVER (
          PARTITION BY public.normalize_tr_phone(phone)
          ORDER BY created_at ASC, id ASC
        ) AS rn
      FROM public.marketplace_profiles
      WHERE deleted_at IS NULL
        AND phone IS NOT NULL
        AND trim(phone) <> ''
    )
    UPDATE public.marketplace_profiles mp
    SET phone = NULL
    FROM ranked_phones rp
    WHERE mp.id = rp.id
      AND rp.rn > 1;

    -- Aynı kullanıcı adına sahip eski/tekrarlı kayıtlarda sadece en eski kaydı koru
    WITH ranked_usernames AS (
      SELECT
        id,
        ROW_NUMBER() OVER (
          PARTITION BY lower(trim(username))
          ORDER BY created_at ASC, id ASC
        ) AS rn
      FROM public.marketplace_profiles
      WHERE deleted_at IS NULL
        AND username IS NOT NULL
        AND trim(username) <> ''
    )
    UPDATE public.marketplace_profiles mp
    SET username = NULL
    FROM ranked_usernames ru
    WHERE mp.id = ru.id
      AND ru.rn > 1;

    CREATE UNIQUE INDEX IF NOT EXISTS marketplace_profiles_username_lower_unique
      ON public.marketplace_profiles (lower(trim(username)))
      WHERE deleted_at IS NULL AND username IS NOT NULL AND trim(username) <> '';

    CREATE UNIQUE INDEX IF NOT EXISTS marketplace_profiles_phone_normalized_unique
      ON public.marketplace_profiles (public.normalize_tr_phone(phone))
      WHERE deleted_at IS NULL AND phone IS NOT NULL AND trim(phone) <> '';
  END IF;
END;
$$;

-- 3. marketplace_companies üzerinde vergi numarası için tekillik (UNIQUE) indeksi (sütun varsa)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'marketplace_companies'
      AND column_name = 'tax_number'
  ) THEN
    CREATE UNIQUE INDEX IF NOT EXISTS marketplace_companies_tax_number_unique
      ON public.marketplace_companies (regexp_replace(tax_number, '\D', '', 'g'))
      WHERE deleted_at IS NULL AND tax_number IS NOT NULL AND trim(tax_number) <> '';
  END IF;
END;
$$;

-- 4. Kayıt öncesi güvenli mükerrerlik kontrol RPC fonksiyonu (yalnızca boolean döner, veri sızdırmaz)
CREATE OR REPLACE FUNCTION public.check_registration_uniqueness(
  p_email TEXT DEFAULT NULL,
  p_username TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_tax_number TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_email TEXT := NULLIF(lower(trim(COALESCE(p_email, ''))), '');
  v_username TEXT := NULLIF(lower(trim(COALESCE(p_username, ''))), '');
  v_phone TEXT := public.normalize_tr_phone(p_phone);
  v_tax TEXT := NULLIF(regexp_replace(COALESCE(p_tax_number, ''), '\D', '', 'g'), '');

  v_email_taken BOOLEAN := FALSE;
  v_username_taken BOOLEAN := FALSE;
  v_phone_taken BOOLEAN := FALSE;
  v_tax_taken BOOLEAN := FALSE;
  v_has_tax_col BOOLEAN := FALSE;
BEGIN
  -- E-posta kontrolü (auth.users)
  IF v_email IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM auth.users u
      WHERE lower(trim(COALESCE(u.email, ''))) = v_email
        AND u.deleted_at IS NULL
    ) INTO v_email_taken;
  END IF;

  -- Kullanıcı adı kontrolü (auth.users metadata + marketplace_profiles)
  IF v_username IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM auth.users u
      WHERE lower(trim(COALESCE(u.raw_user_meta_data->>'username', ''))) = v_username
        AND u.deleted_at IS NULL
    ) INTO v_username_taken;

    IF NOT v_username_taken AND to_regclass('public.marketplace_profiles') IS NOT NULL THEN
      SELECT EXISTS (
        SELECT 1 FROM public.marketplace_profiles mp
        WHERE lower(trim(COALESCE(mp.username, ''))) = v_username
          AND mp.deleted_at IS NULL
      ) INTO v_username_taken;
    END IF;
  END IF;

  -- Telefon numarası kontrolü (auth.users phone + metadata + marketplace_profiles)
  IF v_phone IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM auth.users u
      WHERE u.deleted_at IS NULL
        AND (
          public.normalize_tr_phone(u.phone) = v_phone
          OR public.normalize_tr_phone(u.raw_user_meta_data->>'phone') = v_phone
        )
    ) INTO v_phone_taken;

    IF NOT v_phone_taken AND to_regclass('public.marketplace_profiles') IS NOT NULL THEN
      SELECT EXISTS (
        SELECT 1 FROM public.marketplace_profiles mp
        WHERE mp.deleted_at IS NULL
          AND public.normalize_tr_phone(mp.phone) = v_phone
      ) INTO v_phone_taken;
    END IF;
  END IF;

  -- Vergi numarası kontrolü (kurumsal hesaplar)
  IF v_tax IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'marketplace_companies'
        AND column_name = 'tax_number'
    ) INTO v_has_tax_col;

    IF v_has_tax_col THEN
      EXECUTE
        'SELECT EXISTS (
           SELECT 1 FROM public.marketplace_companies mc
           WHERE mc.deleted_at IS NULL
             AND regexp_replace(COALESCE(mc.tax_number, ''''), ''\D'', '''', ''g'') = $1
         )'
      INTO v_tax_taken
      USING v_tax;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'email_taken', v_email_taken,
    'username_taken', v_username_taken,
    'phone_taken', v_phone_taken,
    'tax_number_taken', v_tax_taken
  );
END;
$$;

REVOKE ALL ON FUNCTION public.check_registration_uniqueness(TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_registration_uniqueness(TEXT, TEXT, TEXT, TEXT) TO anon, authenticated, service_role;

-- 5. Veritabanı seviyesi koruma: Doğrudan API çağrısıyla bile mükerrer kullanıcı adı/telefon kaydını engelle
CREATE OR REPLACE FUNCTION public.prevent_duplicate_registration()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_username TEXT := NULLIF(lower(trim(COALESCE(NEW.raw_user_meta_data->>'username', ''))), '');
  v_phone TEXT := public.normalize_tr_phone(COALESCE(NEW.phone, NEW.raw_user_meta_data->>'phone'));
BEGIN
  IF v_username IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM auth.users u
      WHERE u.id <> NEW.id
        AND u.deleted_at IS NULL
        AND lower(trim(COALESCE(u.raw_user_meta_data->>'username', ''))) = v_username
    ) THEN
      RAISE EXCEPTION 'USERNAME_ALREADY_EXISTS: Bu kullanıcı adı zaten kullanılıyor.'
        USING ERRCODE = '23505';
    END IF;
  END IF;

  IF v_phone IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM auth.users u
      WHERE u.id <> NEW.id
        AND u.deleted_at IS NULL
        AND (
          public.normalize_tr_phone(u.phone) = v_phone
          OR public.normalize_tr_phone(u.raw_user_meta_data->>'phone') = v_phone
        )
    ) THEN
      RAISE EXCEPTION 'PHONE_ALREADY_EXISTS: Bu telefon numarası zaten başka bir hesapta kayıtlı.'
        USING ERRCODE = '23505';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_duplicate_registration ON auth.users;
CREATE TRIGGER trg_prevent_duplicate_registration
  BEFORE INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_duplicate_registration();
