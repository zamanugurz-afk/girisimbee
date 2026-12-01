# GEMINI.md — Girişimbee Yapay Zekâ Geliştirici & Mimari El Kitabı

Bu doküman, **Girişimbee** projesinde çalışacak tüm Google Gemini ve yapay zekâ asistanları için hazırlanmış **resmi bağlam, mimari kılavuz ve operasyon kuralları** belgesidir. Projede kod yazarken, hata ayıklarken veya yeni modül tasarlarken buradaki ilkelere, kurallara ve mimari kalıplara kesinlikle uyulmalıdır.

---

## 1. Proje Kimliği ve Temel Vizyon

- **Proje Adı:** Girişimbee (Girisimbee)
- **Sürüm:** v0.3.1 (Production Candidate)
- **Slogan:** "Fikirler Uçuşur, Fırsatlar Doğar."
- **Canlı / Geliştirme URL:** `http://localhost:3000` / `https://www.girisimbee.com`
- **Tanım:** Melek yatırımcıları, erken aşama girişimleri, kurucu ortak arayanları, iş arayan yetenekleri, işverenleri, bayilik (franchise) ağlarını, devren işletme alıcı/satıcılarını ve dijital/AI çözüm üreticilerini güvenli, gizlilik odaklı ve veri odaklı bir çatı altında toplayan hibrit pazar yeri ve SaaS platformu.

---

## 2. Teknoloji Yığını (Tech Stack)

| Katman | Teknoloji / Kütüphane | Versiyon / Rol |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | v13.5.1 (Node.js 18+ / 20+) |
| **Kütüphane** | React / React DOM | v18.2.0 |
| **Tip Güvenliği** | TypeScript | v5.2.2 (`strict: true`) |
| **Stil & Tasarım** | Tailwind CSS | v3.3.3 + Radix UI Primitives + Lucide React |
| **Animasyon** | Framer Motion | v10.16.4 |
| **Durum Yönetimi** | Zustand & TanStack Query | v4.4.1 & v4.35.3 |
| **Şema & Validasyon** | Zod + React Hook Form | v3.22.2 & v7.45.4 |
| **Veritabanı & Auth** | Supabase (PostgreSQL 15) | `@supabase/supabase-js` v2.38.4, RLS Politikaları |
| **Bağımlılık Enjeksiyonu** | Dual Persistence Container | In-Memory Mock & Supabase Postgres Repositories |
| **Harita & GIS** | Leaflet + React-Leaflet | Yatırım Radarı (Investment Radar) GeoJSON ısı haritası |
| **Test Altyapısı** | Vitest + Playwright | 265 test dosyası, 2.133+ test (%100 geçme oranı) |

---

## 3. Mimari Kurallar ve Değişmezler (Non-Negotiable Rules)

Gemini bu projede çalışırken aşağıdaki kuralları **asla ihlal etmemelidir**:

### 1. Kategori Belirleyiciliği & Süper Vitrin İzolasyonu
- Her kategorinin pazar yeri sayfasındaki (`CategoryMarketplacePage`) "Süper İlanlar (Vitrin)" bileşeni **yalnızca o kategoriye ait onaylı süper ilanları** listelemelidir.
- Çapraz kategori sızıntısı (cross-category bleeding) kesinlikle yasaktır (Örn: İş Arayanlar vitrininde Devren Kafe veya Franchise ilanı görünemez).

### 2. Aday Gizliliği & Şirket Profili Zorunluluğu (Candidate Contact Gate)
- İş arayan yeteneklerin (`is-bul` / `CareerProfilePreview`) ilanlarına yalnızca **sistemde kayıtlı bir Şirket Profili (`CompanyProfile`) bulunan kurumsal hesaplar** iletişim talebi gönderebilir.
- Ziyaretçi (misafir) veya henüz şirket oluşturmamış bireysel kullanıcılar "İletişim Talebi Gönder" butonuna tıkladığında doğrudan `CompanyRequiredDialog` modalı açılmalıdır.
- Telefon numaraları ve tam kimlik bilgileri, taraflar karşılıklı iletişim talebini onaylayana kadar maskelenir (`contact-disclosure.ts`).

### 3. "Fikrim Var, Bütçem Yok" Modülü De-Coupling Kuralı
- "Fikrim Var, Bütçem Yok" modülü menülerden, vitrin kartlarından ve arama alanlarından de-couple edilmiştir.
- `/fikrim-var` rotası `/trend-fikirler` sayfasına yönlendirilir (`redirect('/trend-fikirler')`).
- Altyapı bileşenleri kod tabanında korunmalı ancak kullanıcı açıkça talep etmedikçe ana site navigasyonuna tekrar eklenmemelidir.

### 4. Çift Katmanlı Veri Yönetimi (Dual-Persistence Container)
- Veri erişimi doğrudan `supabase.from(...)` yerine `lib/persistence/container.ts` üzerinden servis edilir.
- Bir özellik eklenirken hem `Mock*Repository` (birim testleri için) hem de `Supabase*Repository` (canlı ortam için) tutarlı tutulmalıdır.

### 5. Bakım Modu ve Önizleme (Site Mode Bypass)
- Çevresel değişken `NEXT_PUBLIC_SITE_MODE=maintenance` olarak ayarlandığında, localhost haricindeki trafik `/bakim` sayfasına yönlendirilir.
- Önizleme için `gb_preview=1` çerezi (cookie) gereklidir.

### 6. Ana Sayfa Mimari Bölüm ve Modül Bütünlüğü Kuralı (Homepage Section & Navigation Lockdown)
- Ana sayfa (`components/girisimco/platform-home.tsx`) platformun merkezidir. Aşağıdaki 4 ana içerik bölümü ve hiyerarşi sırası **kesinlikle korunmalı; hiçbir geliştirme, refactor veya revert sırasında kaldırılamaz, sırası değiştirilemez veya gizlenemez**:
  1. `HomeUnifiedCockpitSection` (`#cockpit-container` — Lokasyon Radarı, İş Kurma Asistanı, Resmi Başvuru Süreci, Hibe ve Teşvik)
  2. `HomeGirisimbeeReferansSection` (`#referans-cockpit-container` & `#referans-section` — Benim Referansım, Ortalama Mesleki Ücretler, Teklif Al ve Karşılaştır)
  3. `HomeMarketSection` (`#market-section`)
  4. `HomeTrendBusinessIdeasSection` (`#trend-ideas-section` — Trend İş Fikirleri)
- Hero bileşeninin sağ modül sütununda (`PlatformHero.tsx` -> `HERO_SIDEBAR_MODULES`) 7 temel modül eksiksiz listelenmelidir:
  1. `location-radar` (`#radar-section`)
  2. `setup-assistant` (`#assistant-section`)
  3. `legal-assistant` (`#legal-section`)
  4. `grants-radar` (`#grants-section`)
  5. `referans-network` / **Benim Referansım** (`#referans-section`)
  6. `trend-ideas` (`#trend-ideas-section`)
  7. `market-solutions` (`/market` veya `#market-section`)
- Merkez 8'li yörünge çemberinde (`hero-network.tsx`) `referans-network` / `Esnaf Referans` düğümü bulunmalı ve `#referans-section` bağlantısını taşımalıdır.
- Bu değişmez mimari kontrat `tests/homepage-structure-contract.test.ts` testi ile güvence altındadır; bu test geçmeden hiçbir değişiklik onaylanamaz.

### 7. 7 Sekmeli Kokpit Tasarım, Senkronizasyon ve Kalıcılık Kuralı (Cockpit Lockdown — Asla Bozulamaz)
Kullanıcı tarafından onaylanan aşağıdaki tüm kokpit kararları kalıcıdır; hiçbir refactor, stil düzeltmesi veya yeni özellik sırasında geri alınamaz veya kaldırılamaz:
- **Sabit Kokpit Ölçüsü:** 7 kokpit sekmesinin tamamı masaüstünde birebir aynı ölçüde (`1292 × 852 px`) `GC_COCKPIT_CARD_HEIGHT_CLASS` ile kilitlidir.
- **Bölümler Arası Eşit Dikey Boşluk:** Hero + 4 Bento (1. Ekran) dışındaki tüm ana sayfa bölümleri arası boşluk eşitlenmiştir (`68px` masaüstü / `42-43px` mobil).
- **Üst Sekme Çubukları ve Dış Çerçeveler:**
  - Aktif sekme kendi vurgu renginde `border-2` ve hafif parıltı taşır; seçili olmayan sekmeler belli belirsiz nötr çerçevededir (`bg-white/60 border border-slate-200/90`).
  - 7 büyük kokpit kartının dış çerçevesi her zaman nötr `border-slate-200/90 dark:border-zinc-800` olarak kalır (renkli dış çerçeve eklenmez).
- **Sekme Rengine Birebir Uyumlu Çift Köşe Renk Geçişi (`blur-3xl`):**
  - Lokasyon Radarı ve Benim Referansım: `bg-amber-500/10` (sağ üst + sol alt)
  - İş Kurma Asistanı ve Ortalama Mesleki Ücretler: `bg-sky-500/10` (sağ üst + sol alt)
  - Resmi Başvuru Süreci: `bg-indigo-500/10` (sağ üst + sol alt)
  - Hibe ve Teşvik Radarı ve Teklif Al ve Karşılaştır: `bg-emerald-500/10` (sağ üst + sol alt)
- **81 İl ve İlçe Seçimi Standardı:** 7 sekmenin tamamında aynı stil, aynı yükseklik (`h-9`) ve aynı formatta (`İstanbul (34)` / `Kadıköy`) 81 il ve ilçe seçicisi bulunur ve seçimler tüm sekmeler arasında anlık senkronize olur.
- **7 Sekme Arası Sektör ve Meslek Senkronizasyonu:**
  - `PlatformHome` her iki kokpiti ortak `<UnifiedCockpitProvider>` ile sarmalar.
  - İş Kurma Asistanı'nda (veya herhangi bir sekmede) seçilen sektör/meslek `features/common/cockpit-sector-sync.ts` üzerinden 55/55 tam eşlemeyle Lokasyon Radarı, Resmi Başvuru Süreci (otomatik sayfa odaklama), Hibe ve Teşvik Radarı (otomatik sayfa odaklama) ve 2. Kokpit sekmelerine anında aktarılır.
- **Nizamlı Grid Estetiği:** `HomeRequestProposalSection.tsx` içindeki hizmet kalemleri dağınık `flex-wrap` yerine eşit genişlikli 2 sütunlu grid (`grid-cols-1 sm:grid-cols-2`) olarak korunur.
- **Koruma Testleri ve Yedek Etiketi:** Her değişiklik sonrası `npx vitest run tests/homepage-structure-contract.test.ts tests/cockpit-sector-sync.test.ts` çalıştırılmalıdır. Onaylı güvenli durum GitHub üzerinde kalıcı etiket (`checkpoint-*`) ile yedekli tutulur.

---

## 4. İlan Kategorileri ve Rota Haritası

Platformda 10 ana kategori ve dinamik alt akışlar mevcuttur:

| Kategori Adı | URL Slug / Rota | İlan Tipi / Modül | İletişim / İşlem Kuralı |
| :--- | :--- | :--- | :--- |
| **Yatırım Arayan Girişimler** | `/kategori/yatirim-ara` | `yatirim` | Girişim sunumu, finansman hedefi, aşama |
| **Melek Yatırımcılar & Fonlar** | `/kategori/yatirimci` | `yatirim` | Yatırım bütçesi, sektör ilgisi, portföy |
| **Girişim Ortaklığı** | `/kategori/ortaklik` | `ortaklik` | Co-founder, CTO, büyüme ortağı arayışı |
| **İş Arayanlar (Adaylar)** | `/is` (`jobFlow=seek`) / `/kategori/is-bul` | `candidates` | **Şirket profili zorunlu**, gizlilik modu, CV |
| **İşe Alım (İşverenler)** | `/is` (`jobFlow=hire`) / `/kategori/ise-al` | `employers` | Pozisyon, maaş skalası, lokasyon |
| **Bayilik Verenler** | `/kategori/bayilik-ver` | `franchise` | Şube sayısı, franchise bedeli, ciro şartı |
| **Bayilik Arayanlar** | `/kategori/bayilik-al` | `franchise` | Bütçe, hedef şehir, sektör tercihi |
| **İşletme Devredenler** | `/kategori/isletme-devret` | `isletme-devri` | Ciro, kira, devir sebebi, fiziki varlıklar |
| **İşletme Devralanlar** | `/kategori/isletme-devral` | `isletme-devri` | Talep edilen bölge, hazır bütçe, sektör |
| **Hizmet Verenler & B2B** | `/kategori/hizmetler` | `hizmetler` | Hukuk, mali müşavirlik, yazılım, tasarım |
| **Dijital & Yapay Zekâ** | `/kategori/dijital-ai` | `dijital-ai` | SaaS ürünleri, mikro AI araçları |

---

## 5. Dizin ve Klasör Mimarisi

```text
c:\Users\ugurz\Downloads\project\
├── app/                                  # Next.js App Router sayfaları & API rotaları
│   ├── (auth)/                           # /giris, /kayit, /sifremi-unuttum
│   ├── api/                              # Backend route handlers (listings, contacts, messages, radar)
│   ├── dashboard/                        # Kullanıcı ve kurumsal yönetim paneli
│   ├── ilan/                             # /ilan/olustur, /ilan/[id], /ilan/duzenle/[id]
│   ├── is/                               # Kariyer ana sayfası (Aday / İşveren seçimi)
│   ├── kategori/[slug]/                  # Kategori listeleme & filtreleme motoru
│   ├── kesfet/                           # Genel arama & keşfet ekranı
│   ├── mesajlarim/                       # Canlı mesajlaşma arayüzü
│   ├── trend-fikirler/                   # Trend iş fikirleri kataloğu
│   └── yatirim-radari/                   # GIS tabanlı interaktif harita analitiği
├── features/                             # Domain bazlı iş mantığı modülleri
│   ├── authentication/                   # RBAC, Auth context, useAuth hook
│   ├── candidates/                       # CV çıkarma motoru, aday profili, deneyim kartları
│   ├── companies/                        # Kurumsal şirket modeli, repository & dialogs
│   ├── contact-requests/                 # İletişim talep motoru, yetki kontrolleri
│   ├── listings/                         # İlan CRUD, mapper'lar, filtreler, vitrin motoru
│   ├── matching/                         # Akıllı girişim/yatırımcı/aday eşleştirme algoritması
│   ├── messaging/                        # Gerçek zamanlı sohbet altyapısı
│   └── radar/                            # Leaflet harita kontrolü ve veri katmanı
├── components/                           # Paylaşılan UI bileşenleri
│   ├── girisimco/                        # Navbar, Footer, Hero, Vitrin, Trend kartları
│   └── ui/                               # Radix tabanlı atomik bileşenler (Button, Modal, Badge...)
├── lib/                                  # Altyapı ve kütüphane konfigürasyonları
│   ├── persistence/                      # Repository container & dependency injection
│   ├── supabase/                         # Browser ve Server Supabase client'ları
│   └── utils.ts                          # Tailwind merge, para/tarih formatlayıcılar
├── supabase/                             # SQL migration dosyaları, RLS kuralları, tohumlama
├── scripts/                              # E2E doğrulama ve veri bakım scriptleri (.cjs)
└── tests/                                # Entegrasyon ve sistem testleri
```

---

## 6. Veritabanı ve Güvenlik Modeli

### Temel Tablolar
1. `marketplace_listings`: Ana ilan tablosu (kategori, tip, başlık, JSONB `custom_fields`, `is_featured`, `is_super_vitrin`).
2. `marketplace_companies`: Kurumsal şirket profilleri (`user_id`, `name`, `tax_number`, `verified`).
3. `marketplace_contact_requests`: İletişim talepleri (`listing_id`, `sender_user_id`, `status`: pending/accepted/rejected).
4. `marketplace_conversations` & `marketplace_messages`: Mesajlaşma oturumları ve sohbet içerikleri.
5. `career_profiles`: Aday yetenek havuzu, ayrıştırılmış CV verileri ve yetkinlikler.
6. `legal_consent_events`: KVKK, İYS ve Kullanıcı Sözleşmesi yasal rıza kayıtları (IP, User-Agent, zaman damgası).

### Kullanıcı Rolleri (RBAC)
- `guest` (Seviye 0): İlanları gezer, filtreler. İletişim veya ilan verme için giriş yapmalıdır.
- `user` (Seviye 1): Standart bireysel üye. İlan verebilir, şirket profili açarsa adaylarla iletişim kurabilir.
- `admin` (Seviye 2): İlan onaylama/reddetme, içerik moderasyonu, vitrin belirleme.
- `super_admin` (Seviye 3): Sistem konfigürasyonu, rol atama, veritabanı temizleme ve denetim logları.

---

## 7. Geliştirme, Test ve Doğrulama Komutları

### Geliştirme Sunucusu Başlatma
```powershell
npm run dev -- -H 0.0.0.0
```

### Testleri Çalıştırma
```powershell
# Tüm test paketini koşma (265 dosya, 2.133+ test)
npx vitest run

# Sadece iletişim talepleri testlerini koşma
npx vitest run features/contact-requests

# Sadece aday ve kariyer testlerini koşma
npx vitest run features/candidates

# Sadece ilan motoru testlerini koşma
npx vitest run features/listings
```

### Playwright Tarayıcı Testleri (Windows)
Windows ortamında Playwright çalıştırırken kurulu Microsoft Edge tarayıcısını kullanın:
```javascript
// scripts/ornek-dogrulama.cjs
const { chromium } = require('playwright');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
```
Çalıştırmak için:
```powershell
node scripts/ornek-dogrulama.cjs
```

---

## 8. Gemini İçin Kodlama Kuralları ve Kritik İpuçları

1. **PowerShell Tırnak Kaçırma Sorunu:**  
   Windows ortamında inline `node -e "..."` komutları tırnak işaretleri nedeniyle hata verebilir. Karmaşık betikler için her zaman `scripts/` altına `.cjs` dosyası yazıp `node scripts/dosya.cjs` şeklinde çalıştırın.
2. **Next.js 13/15 Async Params:**  
   Sayfa bileşenlerinde dinamik rotaları karşılarken `const { slug } = await params;` veya React hook desenine dikkat edin.
3. **Tip Bütünlüğü (Zod & DTO):**  
   Yeni bir ilan alanı eklenirken:
   - `features/listings/types/` altında tipi tanımlayın.
   - `listing-detail.mapper.ts` içine DTO dönüşümünü ekleyin.
   - İlgili form bileşeninde Zod şemasını güncelleyin.
4. **Mevcut Testleri Kırmama Prensibi:**  
   Herhangi bir değişiklik sonrasında ilgili test dosyalarını koşarak geriye dönük uyumluluğun (regression-free) korunduğundan emin olun.
5. **Kullanıcı Gizliliği ve Güvenlik:**  
   İş arayan adayların doğrudan iletişim bilgilerini herkese açık arayüzlerde asla render etmeyin; her zaman `contact-disclosure.ts` yardımcı fonksiyonlarını kullanın.
