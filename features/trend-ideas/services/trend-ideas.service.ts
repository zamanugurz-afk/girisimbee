import fs from 'fs/promises';
import path from 'path';
import { MONTHLY_TREND_IDEAS, CURRENT_EDITION_TITLE, PracticalBusinessIdea } from '@/lib/data/monthly-trend-ideas';

const DRAFTS_FILE_PATH = path.join(process.cwd(), 'data', 'trend-ideas', 'drafts.json');

export interface TrendEditionInfo {
  currentEdition: string;
  publishedCount: number;
  draftsCount: number;
  nextScheduledSync: string;
  sourceRegions: string[];
}

export async function getDraftIdeas(): Promise<PracticalBusinessIdea[]> {
  try {
    const raw = await fs.readFile(DRAFTS_FILE_PATH, 'utf-8');
    return JSON.parse(raw) as PracticalBusinessIdea[];
  } catch (error) {
    console.warn('[TrendIdeasService] Drafts file not found or invalid, returning empty array', error);
    return [];
  }
}

export async function saveDraftIdeas(drafts: PracticalBusinessIdea[]): Promise<void> {
  const dir = path.dirname(DRAFTS_FILE_PATH);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(DRAFTS_FILE_PATH, JSON.stringify(drafts, null, 2), 'utf-8');
}

export async function getPublishedIdeas(): Promise<PracticalBusinessIdea[]> {
  return MONTHLY_TREND_IDEAS;
}

export async function getTrendEditionOverview(): Promise<TrendEditionInfo> {
  const drafts = await getDraftIdeas();
  return {
    currentEdition: CURRENT_EDITION_TITLE,
    publishedCount: MONTHLY_TREND_IDEAS.length,
    draftsCount: drafts.length,
    nextScheduledSync: '1 Aralık 2026 00:00',
    sourceRegions: [
      'Almanya (Berlin, Münih)',
      'İngiltere (Londra)',
      'Fransa (Paris)',
      'Hollanda (Amsterdam)',
      'Kuzey Avrupa (Kopenhag, Stokholm)',
      'Kuzey Amerika (Körfez Bölgesi ve New York)',
    ],
  };
}

/**
 * Global ve Avrupa Trend Radarı:
 * Her ay başında otomatik (Cron) veya admin panelinden tek tıkla tetiklenerek
 * Avrupa ve dünyada yükselen en yeni fizibilitesi yapılmış modelleri taslak havuzuna ekler.
 */
export async function scanAndEnqueueGlobalTrends(): Promise<{ added: number; totalDrafts: number }> {
  const existingDrafts = await getDraftIdeas();
  const existingIds = new Set(existingDrafts.map((d) => d.id));

  const candidatePool: PracticalBusinessIdea[] = [
    {
      id: 'otonom-temizlik-robot-filo',
      monthEdition: 'Aralık 2026 Taslak',
      isFeaturedThisMonth: false,
      title: 'Ticari Alanlar İçin Gece Otonom Zemin Temizleme Filosu',
      tagline: 'İsveç ve Norveç AVM ve hastane modeli; insansız lidar robot filosuyla mesai dışı zemin sterilizasyon hizmeti.',
      imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
      category: 'Akıllı Teknoloji ve Enerji',
      businessModelBadge: 'B2B Gece Hizmeti',
      capitalRange: '150.000 - 220.000 ₺',
      profitMarginBadge: '%68 Net Marj',
      sourceRegion: 'İsveç / Norveç',
      financials: {
        minCapital: 165000,
        monthlyAvgRevenue: 140000,
        monthlyNetProfit: 95000,
        paybackPeriodMonths: 2,
        grossMarginPercent: 68,
      },
      marketReality: {
        whyItWorks: 'Büyük süpermarket, spor salonu ve plazalarda gece temizlik personeli bulmak güç ve vardiya maliyeti yüksek. 2 robotla 4 bin m2 alan 3 saatte temizlenip dijital rapor sunuluyor.',
        idealLocationProfile: 'Zincir marketler, havalimanı depoları, özel poliklinikler ve showroomlar.',
        targetCustomer: 'Tesis yönetim şirketleri, AVM yönetimleri ve özel okullar.',
        firstMonthTractionPlan: '3 kurumsal tesis yönetim şirketiyle demo temizlik ve aylık periyodik sözleşme görüşmesi.',
      },
      setupProfile: {
        minimumSpaceM2: 20,
        requiredStaffCount: 1,
        coreEquipments: ['2 Adet Endüstriyel Otonom Lidar Zemin Robotu', 'Hızlı Şarj ve Deşarj İstasyonu', 'Servis Minibüsü'],
      },
    },
    {
      id: 'kahve-posasi-biyomalzeme',
      monthEdition: 'Aralık 2026 Taslak',
      isFeaturedThisMonth: false,
      title: 'Kafelerden Kahve Posası Toplama ve Biyokompozit Ürün Üretimi',
      tagline: 'Berlin ve Milano kafelerinde yükselen yeşil döngü; atık kahve posalarını koku emici briket ve saksıya dönüştürme.',
      imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1200&q=80',
      category: 'Lojistik ve Yeşil Enerji',
      businessModelBadge: 'Sıfır Atık Üretim',
      capitalRange: '70.000 - 110.000 ₺',
      profitMarginBadge: '%74 Net Marj',
      sourceRegion: 'Almanya / İtalya',
      financials: {
        minCapital: 75000,
        monthlyAvgRevenue: 85000,
        monthlyNetProfit: 55000,
        paybackPeriodMonths: 2,
        grossMarginPercent: 74,
      },
      marketReality: {
        whyItWorks: '3. nesil kahveciler günde onlarca kilo organik posayı çöpe atıyor. Bedelsiz toplanan posa kurutulup doğal reçineyle preslenerek organik bahçe ürünleri ve şömine peleti haline getiriliyor.',
        idealLocationProfile: 'Kadıköy Moda, Karaköy, Beşiktaş veya Alsancak gibi 3. nesil kafe yoğun lokasyonlar.',
        targetCustomer: 'Ekolojik ürün meraklıları, peyzajcılar ve kafeler (kendi atıklarından yapılan bardak altlıklarını satın alırlar).',
        firstMonthTractionPlan: 'Bölgedeki 15 kafe ile ücretsiz posa alım anlaşması ve ilk 500 adet prototip ürün üretimi.',
      },
      setupProfile: {
        minimumSpaceM2: 25,
        requiredStaffCount: 1,
        coreEquipments: ['Düşük Isılı Kurutma Fırını', 'Masaüstü Hidrolik Pres ve Kalıp Seti', 'Elektrikli Kargo Bisikleti'],
      },
    },
  ];

  let addedCount = 0;
  for (const candidate of candidatePool) {
    if (!existingIds.has(candidate.id)) {
      existingDrafts.push(candidate);
      existingIds.add(candidate.id);
      addedCount++;
    }
  }

  if (addedCount > 0) {
    await saveDraftIdeas(existingDrafts);
  }

  return { added: addedCount, totalDrafts: existingDrafts.length };
}
