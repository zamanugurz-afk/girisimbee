# Girisimbee — Kapsamlı Proje ve Mimari Dokümantasyonu (Gemini Context Guide)

Bu doküman, **Girişimbee** platformunun tüm mimarisini, veri tabanı şemasını, iş mantığını, klasör yapısını, 10 kategorili sistemini ve geliştirme kurallarını yapay zekâ (Gemini/LLM) modellerinin doğrudan anlayabileceği ve üzerine güvenle geliştirme yapabileceği formatta özetler.

Ana kılavuz için ayrıca kök dizindeki [GEMINI.md](file:///c:/Users/ugurz/Downloads/project/GEMINI.md) belgesine başvurabilirsiniz.

---

## 1. Proje Genel Bakışı

- **Proje Adı:** Girişimbee (Girisimbee)
- **Sürüm:** v0.3.1 (Production Candidate)
- **Slogan:** "Fikirler Uçuşur, Fırsatlar Doğar."
- **Canlı Domain:** [https://www.girisimbee.com](https://www.girisimbee.com) (Geliştirme: `http://localhost:3000`)
- **Amaç:** Türkiye girişimcilik ekosisteminde yatırımcıları, girişimcileri, kurucu ortak arayanları, kariyer adaylarını, işverenleri, bayilik (franchise) veren/alanları, işletme devredenleri ve dijital/AI çözüm sağlayıcılarını tek bir modern pazar yerinde güvenli ve gizlilik odaklı buluşturmak.

---

## 2. Teknoloji Yığını (Tech Stack)

| Katman | Teknoloji / Kütüphane | Açıklama |
| :--- | :--- | :--- |
| **Framework** | Next.js 13.5.1 (App Router) | Server Components, Client Components, Route Handlers, ISR |
| **Dil** | TypeScript 5.2.2 | Sıkı tip denetimi (`strict: true`), domain tipleri ve DTO mapper katmanı |
| **Stil / UI** | Tailwind CSS 3.3.3 + Radix UI | Modern tema, mikro etkileşimler, responsive grid sistemi, Lucide React |
| **Animasyon** | Framer Motion 10.16.4 | Yumuşak geçişler ve modal etkileşimleri |
| **Veritabanı & Auth** | Supabase (PostgreSQL 15) | Row-Level Security (RLS), Auth Service, Storage Buckets, Triggers |
| **Durum Yönetimi** | Zustand 4.4.1 + TanStack Query 4.35 | İstemci durumu, filtreler, veri senkronizasyonu |
| **Form & Validasyon** | React Hook Form + Zod 3.22 | Tip güvenli form şemaları ve runtime validasyon |
| **Harita & GIS** | Leaflet + React-Leaflet | Yatırım Radarı (Investment Radar) GeoJSON ısı haritası |
| **Test Altyapısı** | Vitest + Playwright | 265 test dosyası, 2.133+ test (%100 başarı) |

---

## 3. Ekosistem Modülleri ve 10 Ana Kategori

Girişimbee 10 ana dikeyde hizmet verir:

1. **Yatırım Arayan Girişimler (`/kategori/yatirim-ara`):**
   - Erken ve büyüme aşaması girişimlerin tohum ve seri A finansman arayışları.
2. **Melek Yatırımcılar & Fonlar (`/kategori/yatirimci`):**
   - Yatırım kriterleri, hedef sektörler ve portföy ilgileri.
3. **Girişim Ortaklığı (`/kategori/ortaklik`):**
   - Kurucu ortak (co-founder), teknik ortak (CTO), büyüme ve operasyon ortağı arayışları.
4. **İş Arayanlar / Yetenek Havuzu (`/is` seek / `/kategori/is-bul`):**
   - Anonim mod, deneyim kartları, yetkinlik çipleri. **Sadece onaylı Şirket Profili olan kullanıcılar iletişim talebi gönderebilir.**
5. **İşe Alım / İşverenler (`/is` hire / `/kategori/ise-al`):**
   - Açık pozisyonlar, aranan nitelikler, hibrit/remote çalışma modeli ve maaş skalası.
6. **Bayilik Verenler (`/kategori/bayilik-ver`):**
   - Şube sayısı, franchise giriş bedeli, lokasyon şartları ve anahtar teslim paketler.
7. **Bayilik Arayanlar (`/kategori/bayilik-al`):**
   - Yatırım bütçesi, hedef şehirler ve tercih edilen sektörler.
8. **İşletme Devredenler (`/kategori/isletme-devret`):**
   - Devren kafe, restoran, otel, fabrika ve e-ticaret işletmeleri (aylık ciro, kar, kira bilgileri).
9. **İşletme Devralanlar (`/kategori/isletme-devral`):**
   - Hazır sermaye, hedef bölge ve devralınmak istenen işletme kriterleri.
10. **Hizmet Verenler & Dijital/AI (`/kategori/hizmetler` & `/kategori/dijital-ai`):**
    - B2B profesyonel hizmetler (hukuk, mali müşavirlik, yazılım) ve yapay zekâ/SaaS çözümleri.

---

## 4. Dizin ve Klasör Yapısı (Folder Architecture)

```text
project/
├── app/                                 # Next.js App Router sayfaları ve API rotaları
│   ├── (auth)/                          # Giriş, Kayıt, Şifre Sıfırlama
│   ├── api/                             # Backend API Route Handlers
│   │   ├── clean-and-seed/              # Canlı veri temizleme & tohumlama
│   │   ├── contact-requests/            # İletişim talepleri ve yetki mekanizması
│   │   ├── conversations/               # Mesajlaşma oturumları API
│   │   ├── listings/                    # İlan sorgulama, filtreleme, oluşturma
│   │   └── radar/                       # GIS yatırım radarı coğrafi sorguları
│   ├── dashboard/                       # Kullanıcı & İlan Yönetim Paneli
│   ├── ilan/[id]/                       # İlan Detay Sayfası
│   ├── is/                              # Kariyer Merkezi (Aday / İşveren birleşik arayüzü)
│   ├── kategori/[slug]/                 # Kategori Liste ve Filtreleme Sayfası
│   ├── kesfet/                          # Keşfet & Arama Motoru
│   ├── mesajlarim/                      # Mesaj Kutusu ve Sohbet Ekranı
│   ├── trend-fikirler/                  # Trend İş Fikirleri Kataloğu
│   ├── yatirim-radari/                  # GIS Yatırım Haritası
│   └── layout.tsx                       # Global Root Layout (Header, Footer, Providers)
├── features/                            # Feature-Driven Domain Katmanı
│   ├── authentication/                  # Auth Context, useAuth hook, RBAC yetkilendirme
│   ├── candidates/                      # CV ayrıştırma motoru, aday profili, deneyim kartları
│   ├── companies/                       # Kurumsal şirket modeli, repository, CompanyRequiredDialog
│   ├── contact-requests/                # İletişim talep motoru, aday gizlilik koruma kapısı
│   ├── listings/                        # İlan Engine, Mappers, Repositories, Filters, DTOs
│   ├── matching/                        # Çapraz eşleştirme motoru (Matching Engine)
│   ├── messaging/                       # Mesajlaşma repository, hooks, websocket/polling UI
│   └── radar/                           # Leaflet tabanlı yatırım radarı bileşenleri
├── components/                          # Paylaşılan UI Bileşenleri
│   ├── ui/                              # Button, Dialog, Badge, Input, Card (Radix tabanlı)
│   └── girisimco/                       # Navbar, Footer, Hero, Marketplace bileşenleri
├── lib/                                 # Altyapı ve Yardımcı Araçlar
│   ├── persistence/                     # Container & Dependency Injection (Mock & Supabase)
│   ├── supabase/                        # Browser, Server ve Service Role Supabase istemcileri
│   └── utils.ts                         # cn (clsx + twMerge), formatlayıcılar
├── supabase/                            # Supabase SQL Migrations ve RLS Politikaları
├── scripts/                             # E2E doğrulama betikleri (.cjs)
└── tests/                               # Vitest birim ve entegrasyon testleri
```

---

## 5. Mimari Kurallar ve Kritik Değişmezler

1. **Süper Vitrin Kategori İzolasyonu:**  
   Her kategori sayfasının süper ilan vitrini sadece o kategoriye (`categorySlug`) ait onaylı süper ilanları göstermelidir. Çapraz kategori sızıntısı engellenmiştir.
2. **Aday İletişim Kapısı (Corporate Company Gate):**  
   İş arayan adayların ilanlarına yalnızca kayıtlı bir **Şirket Profili** bulunan kurumsal kullanıcılar iletişim talebi gönderebilir. Şirketi olmayan kullanıcılara `CompanyRequiredDialog` gösterilir.
3. **Fikrim Var Modülü De-Coupling:**  
   "Fikrim Var, Bütçem Yok" modülü menü ve vitrinden de-couple edilmiştir; `/fikrim-var` rotası `/trend-fikirler` sayfasına yönlendirilir.
4. **Çift Katmanlı Persistence (Dependency Injection):**  
   Veritabanı işlemleri `lib/persistence/container.ts` üzerinden yürütülür. Yeni servislerde hem `Mock*Repository` hem de `Supabase*Repository` güncellenmelidir.
5. **Bakım Modu (Site Gate):**  
   `NEXT_PUBLIC_SITE_MODE=maintenance` durumunda harici trafik `/bakim` sayfasına yönlendirilir; erişim için `gb_preview=1` çerezi gereklidir.

---

## 6. Geliştirme ve Test Komutları

```powershell
# Geliştirme Sunucusu
npm run dev -- -H 0.0.0.0

# Tüm Testleri Koşma (Vitest)
npx vitest run

# İlgili Modül Testlerini Koşma
npx vitest run features/contact-requests
npx vitest run features/candidates
npx vitest run features/listings
```
