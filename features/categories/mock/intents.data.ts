export type {
  CategoryIntentId,
  CategoryIntent,
  CategorySection,
  ContentItem,
  ContentType,
  IntentId,
  IntentConfig,
  IntentSection,
} from '@/features/categories/types/category.types';

export const INTENTS: import('@/features/categories/types/category.types').CategoryIntent[] = [
  {
    id: 'find-investment',
    label: 'Yatırım Arıyorum',
    shortLabel: 'Yatırım',
    description: 'Projeniz için doğru yatırımcıyı keşfedin.',
    accent: '#22C55E',
    accentMuted: 'bg-[#22C55E]/8 text-[#16A34A]',
    sections: [
      {
        id: 'latest-investors',
        title: 'Son Yatırımcılar',
        items: [
          { id: 'fi-1', type: 'person', title: 'Elif Kaya', subtitle: 'Melek Yatırımcı', detail: '500K–2M TL arası', location: 'İstanbul', tag: 'SaaS', timeAgo: '12 dk', initials: 'EK' },
          { id: 'fi-2', type: 'person', title: 'Marcus Chen', subtitle: 'VC Partner', detail: 'Seed ve Series A', location: 'İstanbul', tag: 'Fintech', timeAgo: '28 dk', initials: 'MC' },
          { id: 'fi-3', type: 'person', title: 'Deniz Arslan', subtitle: 'Angel Investor', detail: 'Erken aşama odaklı', location: 'Ankara', tag: 'HealthTech', timeAgo: '1 sa', initials: 'DA' },
          { id: 'fi-4', type: 'person', title: 'Selin Yıldız', subtitle: 'Family Office', detail: '1M–10M TL', location: 'İzmir', tag: 'E-ticaret', timeAgo: '2 sa', initials: 'SY' },
        ],
      },
      {
        id: 'featured-investors',
        title: 'Öne Çıkan Yatırımcılar',
        items: [
          { id: 'fi-5', type: 'person', title: 'Kerem Öztürk', subtitle: 'Serial Entrepreneur', detail: '12 yatırım · 3 exit', location: 'İstanbul', tag: 'Verified', initials: 'KÖ' },
          { id: 'fi-6', type: 'person', title: 'Ayşe Demir', subtitle: 'Growth Fund LP', detail: 'B2B SaaS uzmanı', location: 'İstanbul', tag: 'Featured', initials: 'AD' },
          { id: 'fi-7', type: 'person', title: 'Can Vural', subtitle: 'Tech Angel', detail: 'AI ve Deep Tech', location: 'Ankara', tag: 'Featured', initials: 'CV' },
        ],
      },
      {
        id: 'recently-funded',
        title: 'Son Fonlanan Startuplar',
        items: [
          { id: 'fi-8', type: 'startup', title: 'PayFlow', emoji: '💳', detail: '3.2M TL · Seed', location: 'İstanbul', tag: 'Fintech', timeAgo: '3 gün' },
          { id: 'fi-9', type: 'startup', title: 'GreenRoute', emoji: '🌿', detail: '1.8M TL · Pre-seed', location: 'Ankara', tag: 'CleanTech', timeAgo: '1 hafta' },
          { id: 'fi-10', type: 'startup', title: 'MedAssist AI', emoji: '🏥', detail: '5M TL · Seed', location: 'İzmir', tag: 'HealthTech', timeAgo: '2 hafta' },
        ],
      },
      {
        id: 'investment-tips',
        title: 'Yatırım İpuçları',
        items: [
          { id: 'fi-11', type: 'article', title: 'Pitch deck hazırlarken yapılan 7 hata', meta: '5 dk okuma', tag: 'Rehber' },
          { id: 'fi-12', type: 'article', title: 'Melek yatırımcı ile nasıl iletişim kurulur?', meta: '8 dk okuma', tag: 'Strateji' },
          { id: 'fi-13', type: 'article', title: 'Değerleme: Startupınız ne kadar eder?', meta: '12 dk okuma', tag: 'Finans' },
        ],
      },
    ],
    activity: [
      { emoji: '🟢', text: 'Elif Kaya yeni yatırımcı profili oluşturdu', time: '3 dk önce' },
      { emoji: '💰', text: 'PayFlow 3.2M TL seed yatırım aldı', time: '8 dk önce' },
      { emoji: '🟢', text: '2 yeni melek yatırımcı katıldı', time: '15 dk önce' },
    ],
  },
  {
    id: 'invest',
    label: 'Yatırım Yap',
    shortLabel: 'Yatır',
    description: 'Erken aşama fırsatlarını keşfedin ve değerlendirin.',
    accent: '#2563EB',
    accentMuted: 'bg-[#2563EB]/8 text-[#2563EB]',
    sections: [
      {
        id: 'latest-startups',
        title: 'Son Startuplar',
        items: [
          { id: 'inv-1', type: 'startup', title: 'AI CRM Platformu', emoji: '🚀', detail: '5M TL arıyor · Series A', location: 'İstanbul', tag: 'SaaS', timeAgo: '2 sa' },
          { id: 'inv-2', type: 'startup', title: 'LogiChain', emoji: '📦', detail: '2.5M TL arıyor · Seed', location: 'Ankara', tag: 'Logistics', timeAgo: '4 sa' },
          { id: 'inv-3', type: 'startup', title: 'EduVerse', emoji: '📚', detail: '800K TL arıyor · Pre-seed', location: 'İzmir', tag: 'EdTech', timeAgo: '6 sa' },
          { id: 'inv-4', type: 'startup', title: 'SecureID', emoji: '🔐', detail: '3M TL arıyor · Seed', location: 'İstanbul', tag: 'CyberSec', timeAgo: '8 sa' },
        ],
      },
      {
        id: 'featured-opportunities',
        title: 'Öne Çıkan Fırsatlar',
        items: [
          { id: 'inv-5', type: 'startup', title: 'NeuralPay', emoji: '⚡', detail: '12M TL · Series A · %18 büyüme', location: 'İstanbul', tag: 'Hot', initials: undefined },
          { id: 'inv-6', type: 'startup', title: 'FarmSense', emoji: '🌾', detail: '1.2M TL · Pre-seed · MVP hazır', location: 'Konya', tag: 'Featured' },
          { id: 'inv-7', type: 'startup', title: 'CloudOps', emoji: '☁️', detail: '4M TL · Seed · 40K MRR', location: 'İstanbul', tag: 'Featured' },
        ],
      },
      {
        id: 'active-investors',
        title: 'Aktif Yatırımcılar',
        items: [
          { id: 'inv-8', type: 'person', title: 'Burak Şahin', subtitle: 'Bu hafta 2 yatırım yaptı', detail: 'Fintech · SaaS', location: 'İstanbul', initials: 'BŞ' },
          { id: 'inv-9', type: 'person', title: 'Zeynep Ak', subtitle: 'Son yatırım: 3 gün önce', detail: 'HealthTech · AI', location: 'Ankara', initials: 'ZA' },
          { id: 'inv-10', type: 'person', title: 'Emre Koç', subtitle: 'Portfolio: 18 startup', detail: 'B2B · Marketplace', location: 'İstanbul', initials: 'EK' },
        ],
      },
      {
        id: 'investment-guides',
        title: 'Yatırım Rehberleri',
        items: [
          { id: 'inv-11', type: 'article', title: 'Due diligence checklist: Erken aşama', meta: '10 dk okuma', tag: 'Rehber' },
          { id: 'inv-12', type: 'article', title: 'Term sheet maddelerini anlama', meta: '15 dk okuma', tag: 'Hukuk' },
          { id: 'inv-13', type: 'article', title: 'Portfolio çeşitlendirme stratejileri', meta: '7 dk okuma', tag: 'Strateji' },
        ],
      },
    ],
    activity: [
      { emoji: '🔵', text: 'NeuralPay Series A turunu açtı', time: '5 dk önce' },
      { emoji: '💎', text: 'Burak Şahin FarmSense\'e yatırım yaptı', time: '11 dk önce' },
      { emoji: '🔵', text: '4 yeni startup ilanı eklendi', time: '22 dk önce' },
    ],
  },
  {
    id: 'hire',
    label: 'İş İlanları',
    shortLabel: 'İş',
    description: 'Açık pozisyonları inceleyin; telefon ile iletişime geçin.',
    accent: '#22C55E',
    accentMuted: 'bg-[#22C55E]/8 text-[#16A34A]',
    sections: [
      {
        id: 'latest-jobs',
        title: 'Son İlanlar',
        items: [
          { id: 'fj-1', type: 'job', title: 'Senior Frontend Developer', subtitle: 'TechCorp', detail: '45.000–60.000 TL', location: 'Uzaktan', tag: 'Tam Zamanlı', timeAgo: '30 dk' },
          { id: 'fj-2', type: 'job', title: 'Product Designer', subtitle: 'DesignHub', detail: '50.000–65.000 TL', location: 'Hibrit · İstanbul', tag: 'Hibrit', timeAgo: '1 sa' },
          { id: 'fj-3', type: 'job', title: 'Backend Engineer', subtitle: 'DataFlow', detail: '55.000–70.000 TL', location: 'İstanbul', tag: 'Tam Zamanlı', timeAgo: '2 sa' },
          { id: 'fj-4', type: 'job', title: 'Growth Marketing Lead', subtitle: 'ScaleUp', detail: '40.000–55.000 TL', location: 'Uzaktan', tag: 'Tam Zamanlı', timeAgo: '3 sa' },
        ],
      },
      {
        id: 'recommended-jobs',
        title: 'Önerilen İşler',
        items: [
          { id: 'fj-5', type: 'job', title: 'Staff Engineer', subtitle: 'Unicorn Inc.', detail: '80.000+ TL', location: 'İstanbul', tag: 'Match %94' },
          { id: 'fj-6', type: 'job', title: 'UX Researcher', subtitle: 'ProductLab', detail: '48.000 TL', location: 'Hibrit', tag: 'Match %89' },
          { id: 'fj-7', type: 'job', title: 'DevOps Engineer', subtitle: 'CloudBase', detail: '65.000 TL', location: 'Uzaktan', tag: 'Match %87' },
        ],
      },
      {
        id: 'top-companies',
        title: 'En İyi Şirketler',
        items: [
          { id: 'fj-8', type: 'company', title: 'Getir', emoji: '🛵', detail: '24 açık pozisyon', location: 'İstanbul', tag: 'Tech' },
          { id: 'fj-9', type: 'company', title: 'Insider', emoji: '📊', detail: '18 açık pozisyon', location: 'İstanbul', tag: 'SaaS' },
          { id: 'fj-10', type: 'company', title: 'Peak Games', emoji: '🎮', detail: '12 açık pozisyon', location: 'İstanbul', tag: 'Gaming' },
          { id: 'fj-11', type: 'company', title: 'Trendyol', emoji: '🛍️', detail: '31 açık pozisyon', location: 'İstanbul', tag: 'E-ticaret' },
        ],
      },
      {
        id: 'career-articles',
        title: 'Kariyer Yazıları',
        items: [
          { id: 'fj-12', type: 'article', title: '2026\'da en çok aranan 10 yetenek', meta: '6 dk okuma', tag: 'Trend' },
          { id: 'fj-13', type: 'article', title: 'Maaş müzakeresi: Doğru strateji', meta: '9 dk okuma', tag: 'Kariyer' },
          { id: 'fj-14', type: 'article', title: 'Uzaktan çalışma rehberi', meta: '5 dk okuma', tag: 'Rehber' },
        ],
      },
    ],
    activity: [
      { emoji: '🟢', text: 'TechCorp 3 yeni pozisyon açtı', time: '4 dk önce' },
      { emoji: '💼', text: 'Yeni iş ilanı yayınlandı', time: '9 dk önce' },
      { emoji: '🟢', text: 'Senior Frontend ilanı trending', time: '18 dk önce' },
    ],
  },
  {
    id: 'find-partner',
    label: 'Ortak Arıyorum',
    shortLabel: 'Ortak',
    description: 'İşinizi birlikte büyütecek doğru ortağı bulun.',
    accent: '#8B5CF6',
    accentMuted: 'bg-[#8B5CF6]/8 text-[#7C3AED]',
    sections: [
      {
        id: 'technical-cofounders',
        title: 'Teknik Kurucu Ortaklar',
        items: [
          { id: 'fp-1', type: 'person', title: 'Tolga Aktaş', subtitle: 'CTO Adayı', detail: 'Full-stack · %15–20 equity', location: 'İstanbul', tag: 'Teknik', timeAgo: '1 sa', initials: 'TA' },
          { id: 'fp-2', type: 'person', title: 'Yiğit Polat', subtitle: 'AI/ML Lead', detail: 'PhD · Deep Tech', location: 'Ankara', tag: 'AI', timeAgo: '3 sa', initials: 'YP' },
          { id: 'fp-3', type: 'person', title: 'Arda Kılıç', subtitle: 'Mobile Architect', detail: 'iOS ve Android · 8 yıl', location: 'Uzaktan', tag: 'Mobile', timeAgo: '5 sa', initials: 'AK' },
        ],
      },
      {
        id: 'business-partners',
        title: 'İş Ortakları',
        items: [
          { id: 'fp-4', type: 'person', title: 'Pınar Koç', subtitle: 'Business Dev', detail: 'B2B satış · 10 yıl', location: 'İstanbul', tag: 'Satış', initials: 'PK' },
          { id: 'fp-5', type: 'person', title: 'Murat Sezer', subtitle: 'Operations Lead', detail: 'E-ticaret · Lojistik', location: 'İzmir', tag: 'Operasyon', initials: 'MS' },
          { id: 'fp-6', type: 'person', title: 'Gizem Altın', subtitle: 'Marketing Co-founder', detail: 'Growth · D2C', location: 'İstanbul', tag: 'Pazarlama', initials: 'GA' },
        ],
      },
      {
        id: 'recently-joined',
        title: 'Yeni Katılan Üyeler',
        items: [
          { id: 'fp-7', type: 'person', title: 'Onur Tekin', subtitle: 'Fintech arıyor', detail: 'Backend · Blockchain', location: 'İstanbul', tag: 'Yeni', timeAgo: '2 sa', initials: 'OT' },
          { id: 'fp-8', type: 'person', title: 'Leyla Şen', subtitle: 'HealthTech arıyor', detail: 'Product · UX', location: 'Ankara', tag: 'Yeni', timeAgo: '4 sa', initials: 'LŞ' },
          { id: 'fp-9', type: 'person', title: 'Umut Er', subtitle: 'Marketplace arıyor', detail: 'Full-stack · React', location: 'İstanbul', tag: 'Yeni', timeAgo: '6 sa', initials: 'UE' },
          { id: 'fp-10', type: 'person', title: 'Defne Acar', subtitle: 'EdTech arıyor', detail: 'Content · Curriculum', location: 'Uzaktan', tag: 'Yeni', timeAgo: '8 sa', initials: 'DA' },
        ],
      },
      {
        id: 'success-stories',
        title: 'Başarı Hikayeleri',
        items: [
          { id: 'fp-11', type: 'story', title: 'PayRoute: İki stranger, bir unicorn', detail: 'Platform üzerinden tanıştılar · 18 ay sonra Series A', meta: 'Fintech', tag: 'Hikaye' },
          { id: 'fp-12', type: 'story', title: 'GreenBox: Teknik + iş ortaklığı', detail: 'CTO ve CEO eşleşmesi · 2M TL seed', meta: 'CleanTech', tag: 'Hikaye' },
          { id: 'fp-13', type: 'story', title: 'LearnLoop: Co-founder hikayesi', detail: '3 ayda MVP · 500K kullanıcı', meta: 'EdTech', tag: 'Hikaye' },
        ],
      },
    ],
    activity: [
      { emoji: '🟣', text: 'Tolga Aktaş ortaklık ilanı yayınladı', time: '7 dk önce' },
      { emoji: '🤝', text: 'Yeni ortaklık eşleşmesi: PayRoute', time: '16 dk önce' },
      { emoji: '🟣', text: '5 yeni co-founder profili eklendi', time: '28 dk önce' },
    ],
  },
  {
    id: 'digital-ai',
    label: 'Dijital ve AI Çözümleri',
    shortLabel: 'AI',
    description: 'Yetenek kartlarıyla yazılım, otomasyon ve yapay zeka çözümlerini inceleyin.',
    accent: '#8B5CF6',
    accentMuted: 'bg-[#8B5CF6]/8 text-[#7C3AED]',
    sections: [
      {
        id: 'latest-ai',
        title: 'Öne çıkan çözümler',
        items: [
          {
            id: 'ai-1',
            type: 'startup',
            title: 'Kobi Satışları İçin AI Chatbot',
            subtitle: 'Chatbot ve müşteri desteği',
            detail: 'Abonelik (SaaS)',
            location: 'Uzaktan',
            tag: 'AI',
            timeAgo: '25 dk',
            description: 'WhatsApp ve web üzerinden 7/24 yanıt; insan desteğine eskalasyon ile satış dönüşümünü hızlandırır.',
          },
          {
            id: 'ai-2',
            type: 'startup',
            title: 'Operasyon Otomasyonu Paketi',
            subtitle: 'Otomasyon ve RPA',
            detail: 'Proje bazlı',
            location: 'İstanbul',
            tag: 'KOBİ',
            timeAgo: '1 sa',
            description: 'Tekrarlayan onay ve bildirim adımlarını otomatikleştirir; CRM ve ERP ile bağlanır.',
          },
          {
            id: 'ai-3',
            type: 'startup',
            title: 'Veri Analitiği Paneli',
            subtitle: 'Veri analitiği ve BI',
            detail: 'Kurulum + bakım',
            location: 'Ankara',
            tag: 'Kurumsal',
            timeAgo: '4 sa',
            description: 'Satış ve operasyon KPI’larını tek panelde özetler; öngörü metrikleriyle karar hızını artırır.',
          },
        ],
      },
      {
        id: 'ai-guides',
        title: 'Rehberler',
        items: [
          { id: 'ai-4', type: 'article', title: 'AI çözüm seçerken 5 soru', meta: '6 dk okuma', tag: 'Rehber' },
          { id: 'ai-5', type: 'article', title: 'SaaS vs proje bazlı teslim', meta: '5 dk okuma', tag: 'Model' },
        ],
      },
    ],
    activity: [
      { emoji: '✨', text: 'Yeni AI çözüm ilanı eklendi', time: '8 dk önce' },
      { emoji: '🤖', text: '2 SaaS ilanı bugün öne çıktı', time: '45 dk önce' },
    ],
  },
];

export function getIntent(id: import('@/features/categories/types/category.types').CategoryIntentId) {
  return INTENTS.find((i) => i.id === id)!;
}
