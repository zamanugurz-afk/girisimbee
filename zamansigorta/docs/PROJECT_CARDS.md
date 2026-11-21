# ZAMAN SİGORTA (`zamansigorta.com`) — PROJE KARTLARI VE SİSTEM MİMARİSİ

Bu doküman, **Zaman Sigorta** dijital acente platformunun tüm teknik mimarisini, Girisimbee tasarım uyumunu, Vercel dağıtımını, Supabase veritabanı şemasını ve ürün kataloğunu kapsayan resmî proje kartları şartnamesidir.

---

## Proje Kartı 1: ZS-CARD-01 — Proje Tüzüğü ve Sistem Mimarisi
- **Kod**: `ZS-CARD-01`
- **Sorumlu**: Çekirdek Mühendislik & Acente Operasyonları
- **Statü**: Aktif / Üretim Standardında
- **Tasarım Dili**: Girisimbee Glassmorphic 2.0 (Cam Efekti, Yumuşak Gölgeler, 24px Köşe Radiusları, Responsive Izgara)
- **Hedef URL**: `https://zamansigorta.com`
- **İzolasyon Kuralı**: Girisimbee kodlarından bağımsız olarak `zamansigorta/` klasöründe geliştirilmiştir. Next.js rota köprüsü olarak `app/zamansigorta/` üzerinden hem bağımsız hem entegre çalışabilir.

### Temel Mimarî Çözümler:
1. **1. Resimdeki 4'lü Ana Bento Kart Yapısı**:
   - **Araç Sigortaları**: Kasko, Zorunlu Trafik, İMM, Yeşil Kart, Motosiklet, 7/24 Yol Yardım.
   - **Konut Sigortaları**: DASK Deprem, Konut Paket, Kiracı Eşya Güvencesi, Çilingir & Tesisat Asistansı.
   - **Sağlık Sigortaları**: Tamamlayıcı Sağlık (TSS), Özel Sağlık (ÖSS), Yabancı Sağlık, Doğum Teminatı.
   - **Hayat & Emeklilik**: Bireysel Emeklilik (BES %30 Devlet Katkılı), Birikimli Hayat, Ferdi Kaza.
2. **2. Resimdeki Popüler Sigortalar (Dikey Hap Butonlar)**:
   - Seyahat Sağlık Sigortası (30.000 € Schengen Vize Onaylı)
   - Evcil Hayvan (Pati) Sigortası (Muayene, Aşı, Cerrahi)
   - Siber Güvenlik & Dijital Koruma (Kart Sahteciliği, Veri Kurtarma)
   - İşyeri & KOBİ Paket Sigortası (Yangın, Emtia, İş Durması)
   - Elektronik Cihaz & Telefon (Ekran Kırılması, Sıvı Teması)
   - Kefalet & Mesleki Sorumluluk (Banka Teminat Mektubu Muadili Kefalet Senedi)

---

## Proje Kartı 2: ZS-CARD-02 — Vercel Deployment & CDN Koordinasyonu
- **Kod**: `ZS-CARD-02`
- **Altyapı**: Vercel Serverless Edge Network
- **Statü**: Canlıya Almaya Hazır (Production-Ready)
- **Konfigürasyon**: `zamansigorta/vercel.json`

### Domain & DNS Ayarları:
- **Apex Domain**: `zamansigorta.com` -> `76.76.21.21` (A Record)
- **Subdomain**: `www.zamansigorta.com` -> `cname.vercel-dns.com` (CNAME)
- **Vercel Proje Kök Dizini (Root Directory)**:
  - Tek başına bağımsız proje olarak açıldığında: `Root Directory: .` (ya da alt klasör `zamansigorta`)
  - Mevcut Next.js monorepo içinde açıldığında: `/zamansigorta` rotası üzerinden anında yayında.
- **Güvenlik Başlıkları**:
  - `X-Frame-Options: SAMEORIGIN`
  - `X-Content-Type-Options: nosniff`
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`

---

## Proje Kartı 3: ZS-CARD-03 — Supabase Veritabanı & Güvenlik
- **Kod**: `ZS-CARD-03`
- **Veritabanı**: Supabase PostgreSQL 15+
- **Statü**: Yapılandırıldı (Configured)
- **Migration Dosyası**: `zamansigorta/supabase/20260906_zamansigorta_schema.sql`

### Tablolar ve Veri Akışı:
1. **`zs_quote_requests`**: Web formundan gelen anlık teklif talepleri (Branş, TC/Vergi No maskeli, Plaka, İsim, Telefon, Şehir).
2. **`zs_leads`**: Acente çağrı merkezi atanmış müşteri adayları ve en avantajlı poliçe teklifleri.
3. **`zs_partner_insurers`**: Anlaşmalı lisanslı 24+ sigorta şirketi tablosu.
4. **Row Level Security (RLS)**:
   - Müşteriler sadece yeni talep oluşturabilir (`INSERT`).
   - Müşteri verilerini yalnızca yetkili acente rolleri (`insurance_agent`, `service_role`) okuyabilir.

---

## Proje Kartı 4: ZS-CARD-04 — Türkiye'nin Lider Sigorta Şirketleri Portföyü
- **Kod**: `ZS-CARD-04`
- **Kapsam**: 24+ Lisanslı Sigorta Şirketi
- **Öne Çıkan Ortaklar**:
  - **Türkiye Sigorta**: Lider kamu sigortacısı, DASK ve Kaskoda en geniş portföy (%15.8 pazar payı).
  - **Allianz Sigorta**: Özel sağlık ve modüler kaskoda küresel mükemmeliyet (%12.4 pazar payı).
  - **Anadolu Sigorta**: İş Bankası kuruluşu, köklü güven ve yaygın servis ağı (%11.7 pazar payı).
  - **Aksigorta**: Sabancı & Ageas ortaklığı, yeni nesil dijital poliçeler (%9.3 pazar payı).
  - **Sompo Sigorta**: Japon titizliği, en hızlı hasar dosya kapatma oranı (%7.9 pazar payı).
  - **Quick Sigorta**: Kefalet sigortalarında Türkiye lideri ve pratik mikrosigortacılık (%6.2 pazar payı).
  - **HDI, Mapfre, Axa, Ray, Neova**: Niş branşlarda üstün teminat paketleri.

---

## Proje Kartı 5: ZS-CARD-05 — Zaman Sigorta Marka Kimliği & Hareketli Logo
- **Kod**: `ZS-CARD-05`
- **Konsept**: **Chrono-Shield (Zaman Kalkanı)**
- **Sembolizm**:
  - **Zaman (Saat/Kronometre)**: Hızlı teklif, zamanında hasar tazmini, 7/24 kesintisiz koruma.
  - **Kalkan (Shield)**: Riskleri bertaraf eden güvenli sığınak.
  - **10:10 Harmoni Duruşu**: İbrelerin dengesi ve zafer sembolü.
  - **Hareketli Animasyon**:
    - Altın uçlu lazer saniye ibresi 360° döner.
    - Kalkan merkezinden dışarıya düzenli aralıklarla sonar radar dalgası yayılır.
    - Hover anında koruma dalgası parlar ve hızlı teklif modunu tetikler.
- **Bileşen Dosyaları**:
  - `ZamanSigortaLogo.tsx`: Vektörel statik kurumsal logo.
  - `ZamanSigortaAnimatedLogo.tsx`: Hareketli, dönen ibreli ve radar dalgalı logo.
  - `LogoShowcase.tsx`: İnteraktif logo tanıtım ve hız ayar vitrini.
