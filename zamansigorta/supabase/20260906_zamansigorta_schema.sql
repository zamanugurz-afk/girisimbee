-- ========================================================================
-- ZAMAN SİGORTA (zamansigorta.com) - SUPABASE POSTGRESQL VERİTABANI ŞEMASI
-- Dosya: 20260906_zamansigorta_schema.sql
-- Sürüm: 1.0 (Production-Ready)
-- ========================================================================

-- 1. UZANTILAR (UUID ve Kripto Desteği)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TEKLİF TALEPLERİ TABLOSU (zs_quote_requests)
CREATE TABLE IF NOT EXISTS public.zs_quote_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_reference VARCHAR(32) NOT NULL UNIQUE,
    category VARCHAR(64) NOT NULL, -- 'arac', 'konut', 'saglik', 'hayat', 'seyahat', 'pati', vb.
    sub_product VARCHAR(64),       -- 'kasko', 'trafik', 'dask', 'tss', 'bes', vb.
    full_name VARCHAR(128) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    email VARCHAR(128),
    identity_number_masked VARCHAR(32), -- KVKK uyumlu maskeli TC/Vergi No
    plate_number VARCHAR(20),          -- Araç sigortaları için plaka
    city VARCHAR(64) DEFAULT 'İstanbul',
    dask_policy_no VARCHAR(32),        -- Konut/DASK poliçe yenileme no
    status VARCHAR(32) NOT NULL DEFAULT 'pending_agent_review', -- 'pending_agent_review', 'offers_calculated', 'converted', 'closed'
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. MÜŞTERİ ADAYLARI & ACENTE CRM TABLOSU (zs_leads)
CREATE TABLE IF NOT EXISTS public.zs_leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quote_request_id UUID REFERENCES public.zs_quote_requests(id) ON DELETE CASCADE,
    assigned_agent_name VARCHAR(128) DEFAULT 'Zaman Sigorta Çağrı Merkezi',
    best_offer_company VARCHAR(64), -- 'Türkiye Sigorta', 'Allianz', 'Anadolu Sigorta', vb.
    best_offer_price NUMERIC(12, 2),
    contact_channel VARCHAR(32) DEFAULT 'phone', -- 'phone', 'whatsapp', 'email'
    call_status VARCHAR(32) DEFAULT 'to_be_called', -- 'to_be_called', 'connected', 'busy', 'sold', 'rejected'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. ANLAŞMALI SİGORTA ŞİRKETLERİ TABLOSU (zs_partner_insurers)
CREATE TABLE IF NOT EXISTS public.zs_partner_insurers (
    id VARCHAR(64) PRIMARY KEY, -- 'turkiye-sigorta', 'allianz', 'anadolu-sigorta', vb.
    name VARCHAR(128) NOT NULL,
    market_share VARCHAR(32),
    rating NUMERIC(2, 1) DEFAULT 4.8,
    phone VARCHAR(32),
    brand_color VARCHAR(16) DEFAULT '#0284C7',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Örnek Şirket Verisi Tohumlama (Seed Data)
INSERT INTO public.zs_partner_insurers (id, name, market_share, rating, phone, brand_color)
VALUES 
    ('turkiye-sigorta', 'Türkiye Sigorta', '%15.8 Pazar Payı', 4.9, '0850 202 20 20', '#002B49'),
    ('allianz', 'Allianz Sigorta', '%12.4 Pazar Payı', 4.8, '0850 399 99 99', '#003781'),
    ('anadolu-sigorta', 'Anadolu Sigorta', '%11.7 Pazar Payı', 4.8, '0850 724 08 50', '#0F2C59'),
    ('aksigorta', 'Aksigorta', '%9.3 Pazar Payı', 4.7, '444 27 27', '#D32F2F'),
    ('sompo-sigorta', 'Sompo Sigorta', '%7.9 Pazar Payı', 4.7, '0850 250 81 81', '#C41230'),
    ('quick-sigorta', 'Quick Sigorta', '%6.2 Pazar Payı', 4.6, '0850 755 1 755', '#FF6F00')
ON CONFLICT (id) DO NOTHING;

-- 5. PERFORMANS İNDEKSLERİ
CREATE INDEX IF NOT EXISTS idx_zs_quote_requests_category ON public.zs_quote_requests(category);
CREATE INDEX IF NOT EXISTS idx_zs_quote_requests_phone ON public.zs_quote_requests(phone);
CREATE INDEX IF NOT EXISTS idx_zs_quote_requests_status ON public.zs_quote_requests(status);
CREATE INDEX IF NOT EXISTS idx_zs_quote_requests_created_at ON public.zs_quote_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_zs_leads_quote_request_id ON public.zs_leads(quote_request_id);

-- 6. GÜVENLİK VE ROW LEVEL SECURITY (RLS) POLİTİKALARI
ALTER TABLE public.zs_quote_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zs_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zs_partner_insurers ENABLE ROW LEVEL SECURITY;

-- Anonim ziyaretçiler teklif oluşturabilir (İnsert izni)
CREATE POLICY "Anonim kullanıcılar teklif talebi gönderebilir" 
ON public.zs_quote_requests
FOR INSERT 
TO anon, authenticated
WITH CHECK (true);

-- Genel kullanıcılar ortak şirket listesini görüntüleyebilir (Read-only)
CREATE POLICY "Herkes aktif sigorta ortaklarını görebilir" 
ON public.zs_partner_insurers
FOR SELECT 
TO anon, authenticated
USING (is_active = true);

-- Yalnızca acente yetkilileri müşteri taleplerini listeleyebilir ve güncelleyebilir
CREATE POLICY "Sadece acente personeli müşteri taleplerini görebilir" 
ON public.zs_quote_requests
FOR SELECT 
TO authenticated
USING (auth.jwt() ->> 'role' = 'insurance_agent' OR auth.jwt() ->> 'role' = 'service_role');
