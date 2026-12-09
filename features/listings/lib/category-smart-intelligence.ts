/**
 * Universal Category Smart Intelligence Engine ("Min Giriş, Max Gösteriş")
 *
 * Extends the Yatırım Arıyorum intelligence model cleanly to ALL Girişimbee
 * listing categories with category-specific option ranking, cross-field
 * consistency reconciliation, payback estimation, and non-physical location detection.
 */

import { CATEGORY_IDS } from '@/features/listings/config/listing-type-config';
import {
  computeSeekingSmartCascade,
  isNonPhysicalProductContext,
  rankSeekingFieldOptions,
  type SeekingSmartRankResult,
} from '@/features/investments/lib/seeking-smart-intelligence';

export interface CategorySmartContext {
  categoryId?: string | null;
  title?: string | null;
  values?: Record<string, unknown>;
}

function normTr(value: unknown): string {
  return String(value ?? '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a');
}

function hasWordMatch(haystack: string, keywords: readonly string[]): boolean {
  if (!haystack) return false;
  return keywords.some((kw) => {
    const k = normTr(kw);
    if (!k) return false;
    if (k.length <= 3) {
      return new RegExp(`(?:^|[^a-z0-9])${k}(?:$|[^a-z0-9])`).test(haystack);
    }
    return new RegExp(`(?:^|[^a-z0-9])${k}`).test(haystack);
  });
}

function rankByKeywordMatchers(
  options: string[],
  preferredMatchers: readonly string[],
  deprioritizedMatchers: readonly string[] = [],
): SeekingSmartRankResult {
  if (!options.length || (preferredMatchers.length === 0 && deprioritizedMatchers.length === 0)) {
    return { rankedOptions: options, recommendedSet: new Set() };
  }

  const recommendedSet = new Set<string>();
  const top: string[] = [];
  const middle: string[] = [];
  const bottom: string[] = [];

  for (const opt of options) {
    const nOpt = normTr(opt);
    const isBottom =
      deprioritizedMatchers.length > 0 &&
      deprioritizedMatchers.some((m) => nOpt.includes(normTr(m)));
    if (isBottom) {
      bottom.push(opt);
      continue;
    }

    const matchIndex = preferredMatchers.findIndex((m) => nOpt.includes(normTr(m)));
    if (matchIndex !== -1) {
      recommendedSet.add(opt);
      top.push(opt);
    } else {
      middle.push(opt);
    }
  }

  top.sort((a, b) => {
    const ai = preferredMatchers.findIndex((m) => normTr(a).includes(normTr(m)));
    const bi = preferredMatchers.findIndex((m) => normTr(b).includes(normTr(m)));
    return ai - bi;
  });

  return {
    rankedOptions: [...top, ...middle, ...bottom],
    recommendedSet,
  };
}

function buildCombinedHaystack(ctx: CategorySmartContext): string {
  const v = ctx.values ?? {};
  return normTr(
    [
      ctx.title,
      v.productName,
      v.brandName,
      v.companyName,
      v.businessName,
      v.craftsmanTitle,
      v.businessType,
      v.sector,
      v.primarySector,
      v.serviceCategory,
      v.desiredRole,
      v.positionTitle,
      v.solutionType,
      v.franchiseModel,
      Array.isArray(v.partnershipTypes) ? v.partnershipTypes.join(' ') : v.partnershipType,
    ]
      .filter(Boolean)
      .join(' '),
  );
}

/**
 * Ranks options for ANY listing category based on title + sibling fields.
 * Never removes valid options unless logically contradictory; prioritizes best matches first.
 */
export function rankCategoryFieldOptions(
  fieldKey: string,
  options: string[],
  ctx: CategorySmartContext,
): SeekingSmartRankResult {
  if (!options.length) return { rankedOptions: options, recommendedSet: new Set() };

  // 1. Yatırım Arıyorum — delegate directly to the battle-tested seeking engine
  if (!ctx.categoryId || ctx.categoryId === CATEGORY_IDS.yatirimBul) {
    const seekingRes = rankSeekingFieldOptions(fieldKey, options, {
      title: ctx.title,
      values: ctx.values,
    });
    if (seekingRes.recommendedSet.size > 0 || seekingRes.rankedOptions.length !== options.length) {
      return seekingRes;
    }
  }

  const hay = buildCombinedHaystack(ctx);
  const v = ctx.values ?? {};

  // 2. ORTAK ARIYORUM / ORTAK OLMAK İSTİYORUM
  if (ctx.categoryId === CATEGORY_IDS.ortakBul) {
    if (fieldKey === 'partnershipType' || fieldKey === 'partnershipTypes') {
      if (hasWordMatch(hay, ['yazilim', 'saas', 'uygulama', 'yapay zeka', 'ai', 'mobil', 'web', 'teknoloji', 'cto'])) {
        return rankByKeywordMatchers(options, ['teknik', 'cto', 'kurucu', 'urun', 'teknoloji']);
      }
      if (hasWordMatch(hay, ['kafe', 'restoran', 'magaza', 'dukkan', 'fabrika', 'atolye', 'ciftlik', 'tarim', 'uretim', 'otel'])) {
        return rankByKeywordMatchers(options, ['operasyon', 'sermaye', 'isletme', 'finans', 'aktif']);
      }
      if (hasWordMatch(hay, ['satis', 'pazarlama', 'ihracat', 'bayi', 'e-ticaret', 'eticaret'])) {
        return rankByKeywordMatchers(options, ['satis', 'buyume', 'pazarlama', 'ticari', 'sermaye']);
      }
      if (hasWordMatch(hay, ['sermaye', 'yatirim', 'finansman', 'fon'])) {
        return rankByKeywordMatchers(options, ['sermaye', 'finans', 'yatirimci', 'stratejik']);
      }
    }

    if (fieldKey === 'expertise' || fieldKey === 'offeredSkills') {
      if (hasWordMatch(hay, ['yazilim', 'saas', 'ai', 'yapay zeka', 'mobil', 'web', 'uygulama'])) {
        return rankByKeywordMatchers(options, ['yazilim', 'teknoloji', 'urun', 'yapay zeka', 'tasarim']);
      }
      if (hasWordMatch(hay, ['kafe', 'restoran', 'gida', 'otel', 'turizm', 'magaza', 'perakende'])) {
        return rankByKeywordMatchers(options, ['operasyon', 'yonetim', 'satis', 'finans', 'tedarik']);
      }
      if (hasWordMatch(hay, ['tarim', 'ciftlik', 'hayvancilik', 'mantar', 'uretim', 'fabrika'])) {
        return rankByKeywordMatchers(options, ['uretim', 'operasyon', 'lojistik', 'satis', 'finans']);
      }
    }

    if (fieldKey === 'commitment') {
      const pType = normTr(Array.isArray(v.partnershipTypes) ? v.partnershipTypes.join(' ') : v.partnershipType);
      if (hasWordMatch(pType, ['sermaye', 'pasif', 'danisman', 'yatirim'])) {
        return rankByKeywordMatchers(options, ['esnek', 'danisman', 'yari zamanli', 'part']);
      }
      if (hasWordMatch(pType, ['kurucu', 'operasyon', 'aktif', 'cto', 'teknik'])) {
        return rankByKeywordMatchers(options, ['tam zamanli', 'full', 'aktif']);
      }
    }

    if (fieldKey === 'sector' || fieldKey === 'primarySector') {
      if (hasWordMatch(hay, ['yazilim', 'saas', 'uygulama', 'yapay zeka', 'ai', 'mobil', 'web', 'teknoloji', 'cto'])) {
        return rankByKeywordMatchers(options, ['bilisim', 'yazilim', 'teknoloji', 'e-ticaret']);
      }
      if (hasWordMatch(hay, ['kafe', 'kahve', 'restoran', 'lokanta', 'kebap', 'doner', 'pastane', 'firin', 'gida'])) {
        return rankByKeywordMatchers(options, ['yeme', 'restoran', 'gida', 'kafe']);
      }
      if (hasWordMatch(hay, ['tarim', 'ciftlik', 'hayvancilik', 'koyun', 'mantar', 'sera'])) {
        return rankByKeywordMatchers(options, ['tarim', 'gida', 'uretim']);
      }
      if (hasWordMatch(hay, ['eczane', 'klinik', 'saglik', 'medikal', 'dis', 'estetik'])) {
        return rankByKeywordMatchers(options, ['saglik', 'medikal', 'guzellik']);
      }
      if (hasWordMatch(hay, ['insaat', 'emlak', 'gayrimenkul', 'mimarlik'])) {
        return rankByKeywordMatchers(options, ['insaat', 'gayrimenkul']);
      }
      if (hasWordMatch(hay, ['lojistik', 'nakliyat', 'kargo', 'depo'])) {
        return rankByKeywordMatchers(options, ['lojistik', 'tasimacilik']);
      }
      if (hasWordMatch(hay, ['market', 'magaza', 'perakende', 'tekstil', 'giyim'])) {
        return rankByKeywordMatchers(options, ['perakende', 'magazacilik', 'tekstil']);
      }
      if (hasWordMatch(hay, ['otel', 'turizm', 'pansiyon'])) {
        return rankByKeywordMatchers(options, ['turizm', 'otelcilik']);
      }
    }

    if (fieldKey === 'projectStage') {
      if (hasWordMatch(hay, ['fikir', 'yeni', 'plan'])) {
        return rankByKeywordMatchers(options, ['fikir', 'prototip', 'mvp']);
      }
      if (hasWordMatch(hay, ['kurulu', 'aktif', 'ciro', 'sube', 'musteri', 'hazir'])) {
        return rankByKeywordMatchers(options, ['aktif', 'gelir', 'buyume', 'canli']);
      }
    }
  }

  // 3. İŞLETME DEVRİ (DEVRET / DEVRAL)
  if (ctx.categoryId === CATEGORY_IDS.isletmeDevri) {
    if (fieldKey === 'businessType' || fieldKey === 'preferredBusinessTypes') {
      if (hasWordMatch(hay, ['kafe', 'kahve', 'coffee', 'bistro', 'pastane', 'firin'])) {
        return rankByKeywordMatchers(options, ['kafe', 'kahve', 'pastane', 'firin', 'restoran']);
      }
      if (hasWordMatch(hay, ['restoran', 'lokanta', 'kebap', 'doner', 'burger', 'pizza', 'mutfak'])) {
        return rankByKeywordMatchers(options, ['restoran', 'lokanta', 'fast food', 'yeme', 'kafe']);
      }
      if (hasWordMatch(hay, ['eczane', 'klinik', 'dis', 'medikal', 'saglik', 'veteriner'])) {
        return rankByKeywordMatchers(options, ['saglik', 'klinik', 'eczane', 'medikal']);
      }
      if (hasWordMatch(hay, ['market', 'bufe', 'tekel', 'manav', 'kasap', 'bakkal', 'magaza'])) {
        return rankByKeywordMatchers(options, ['market', 'bufe', 'perakende', 'magaza']);
      }
      if (hasWordMatch(hay, ['kuafor', 'berber', 'guzellik', 'spa', 'masaj', 'estetik', 'pilates', 'spor'])) {
        return rankByKeywordMatchers(options, ['guzellik', 'kuafor', 'spor', 'fitness', 'saglik']);
      }
      if (hasWordMatch(hay, ['otel', 'pansiyon', 'butik otel', 'apart', 'turizm'])) {
        return rankByKeywordMatchers(options, ['otel', 'konaklama', 'turizm']);
      }
      if (hasWordMatch(hay, ['atolye', 'fabrika', 'imalat', 'uretim', 'tekstil', 'mobilya', 'cnc'])) {
        return rankByKeywordMatchers(options, ['atolye', 'fabrika', 'uretim', 'sanayi']);
      }
      if (hasWordMatch(hay, ['e-ticaret', 'eticaret', 'online', 'dijital', 'saas', 'yazilim'])) {
        return rankByKeywordMatchers(options, ['e-ticaret', 'dijital', 'online']);
      }
    }

    if (fieldKey === 'sector' || fieldKey === 'preferredSectors') {
      if (hasWordMatch(hay, ['kafe', 'kahve', 'restoran', 'lokanta', 'kebap', 'doner', 'pastane', 'firin', 'kasap'])) {
        return rankByKeywordMatchers(options, ['yeme', 'gida', 'restoran', 'kafe']);
      }
      if (hasWordMatch(hay, ['eczane', 'klinik', 'saglik', 'medikal', 'veteriner'])) {
        return rankByKeywordMatchers(options, ['saglik', 'medikal']);
      }
      if (hasWordMatch(hay, ['market', 'magaza', 'butik', 'giyim', 'tekstil', 'perakende'])) {
        return rankByKeywordMatchers(options, ['perakende', 'magazacilik', 'tekstil']);
      }
      if (hasWordMatch(hay, ['otel', 'pansiyon', 'turizm'])) {
        return rankByKeywordMatchers(options, ['turizm', 'konaklama']);
      }
      if (hasWordMatch(hay, ['atolye', 'fabrika', 'uretim', 'imalat', 'tarim', 'ciftlik'])) {
        return rankByKeywordMatchers(options, ['uretim', 'sanayi', 'tarim']);
      }
    }

    if (fieldKey === 'transferScope') {
      if (hasWordMatch(hay, ['e-ticaret', 'eticaret', 'online', 'dijital', 'saas', 'marka'])) {
        return rankByKeywordMatchers(options, ['marka', 'dijital', 'musteri', 'komple']);
      }
      return rankByKeywordMatchers(options, ['komple', 'ekipman', 'demirbas', 'kira']);
    }

    if (fieldKey === 'monthlyRevenue' || fieldKey === 'profitMargin') {
      const opStatus = normTr(v.operationalStatus);
      if (hasWordMatch(opStatus, ['kapali', 'atil', 'faal degil', 'ciro yok'])) {
        return rankByKeywordMatchers(options, ['belirtilmedi', 'ciro yok', 'dusuk', '0'], ['yuksek', '%40', '%50']);
      }
    }
  }

  // 4. BAYİLİK / FRANCHISE (VER / AL)
  if (ctx.categoryId === CATEGORY_IDS.bayilikAl) {
    if (fieldKey === 'sector' || fieldKey === 'preferredSectors') {
      if (hasWordMatch(hay, ['kahve', 'kafe', 'doner', 'burger', 'cig kofte', 'tatli', 'baklava', 'pizza', 'restoran', 'gida'])) {
        return rankByKeywordMatchers(options, ['yeme', 'gida', 'kafe', 'restoran', 'fast food']);
      }
      if (hasWordMatch(hay, ['emlak', 'gayrimenkul', 'danismanlik'])) {
        return rankByKeywordMatchers(options, ['emlak', 'gayrimenkul', 'danismanlik']);
      }
      if (hasWordMatch(hay, ['kuafor', 'guzellik', 'estetik', 'kozmetik', 'epilasyon'])) {
        return rankByKeywordMatchers(options, ['guzellik', 'kozmetik', 'kisisel bakim', 'saglik']);
      }
      if (hasWordMatch(hay, ['egitim', 'kurs', 'dil', 'akademi', 'kres', 'anaokulu'])) {
        return rankByKeywordMatchers(options, ['egitim']);
      }
      if (hasWordMatch(hay, ['kargo', 'lojistik', 'temizlik', 'kuru temizleme', 'oto yikama'])) {
        return rankByKeywordMatchers(options, ['hizmet', 'lojistik', 'otomotiv']);
      }
    }

    if (fieldKey === 'franchiseModel' || fieldKey === 'businessCategory') {
      if (hasWordMatch(hay, ['kiosk', 'express', 'stand', 'paket', 'take away'])) {
        return rankByKeywordMatchers(options, ['kiosk', 'express', 'stand', 'kucuk']);
      }
      if (hasWordMatch(hay, ['online', 'dijital', 'yazilim', 'e-ticaret', 'uzaktan'])) {
        return rankByKeywordMatchers(options, ['dijital', 'online', 'evden', 'ofis']);
      }
      if (hasWordMatch(hay, ['restoran', 'kafe', 'magaza', 'showroom', 'sube'])) {
        return rankByKeywordMatchers(options, ['cadde', 'avm', 'magaza', 'tam konsept']);
      }
    }

    if (fieldKey === 'averageSetupDuration') {
      const model = normTr(v.franchiseModel ?? v.businessCategory);
      if (hasWordMatch(model, ['kiosk', 'express', 'online', 'dijital'])) {
        return rankByKeywordMatchers(options, ['15', '30', '1 ay', 'hizli']);
      }
      if (hasWordMatch(model, ['restoran', 'avm', 'fabrika', 'buyuk'])) {
        return rankByKeywordMatchers(options, ['45', '60', '2 ay', '3 ay']);
      }
    }
  }

  // 5. İŞ ARIYORUM & İŞE ALIYORUM (KARİYER)
  if (ctx.categoryId === CATEGORY_IDS.isBul || ctx.categoryId === CATEGORY_IDS.iseAl) {
    if (fieldKey === 'primarySector') {
      if (hasWordMatch(hay, ['yazilim', 'developer', 'frontend', 'backend', 'fullstack', 'devops', 'veri', 'ai', 'qa', 'ui', 'ux'])) {
        return rankByKeywordMatchers(options, ['bilisim', 'yazilim', 'teknoloji']);
      }
      if (hasWordMatch(hay, ['garson', 'asci', 'barista', 'kafe', 'restoran', 'otel', 'mutfak'])) {
        return rankByKeywordMatchers(options, ['yeme', 'gida', 'turizm', 'otel']);
      }
      if (hasWordMatch(hay, ['satis', 'pazarlama', 'reklam', 'sosyal medya', 'e-ticaret'])) {
        return rankByKeywordMatchers(options, ['pazarlama', 'satis', 'e-ticaret', 'perakende']);
      }
      if (hasWordMatch(hay, ['muhasebe', 'finans', 'mali', 'banka', 'denetim'])) {
        return rankByKeywordMatchers(options, ['finans', 'muhasebe', 'banka']);
      }
      if (hasWordMatch(hay, ['hemsire', 'doktor', 'eczaci', 'saglik', 'klinik', 'fizyoterapist'])) {
        return rankByKeywordMatchers(options, ['saglik', 'medikal']);
      }
      if (hasWordMatch(hay, ['cagri merkezi', 'musteri temsilcisi', 'destek', 'operasyon'])) {
        return rankByKeywordMatchers(options, ['cagri merkezi', 'musteri', 'hizmet']);
      }
    }

    if (fieldKey === 'experienceLevel') {
      if (hasWordMatch(hay, ['stajyer', 'intern', 'yeni mezun'])) {
        return rankByKeywordMatchers(options, ['staj', 'yeni mezun', '0-1', 'junior']);
      }
      if (hasWordMatch(hay, ['senior', 'kidemli', 'lead', 'mudur', 'direktor', 'yonetici', 'bas'])) {
        return rankByKeywordMatchers(options, ['kidemli', 'senior', 'yonetici', '5+', '8+', '10+']);
      }
    }

    if (fieldKey === 'workplacePreference') {
      if (
        hasWordMatch(hay, [
          'yazilim', 'developer', 'backend', 'frontend', 'fullstack', 'devops',
          'tasarim', 'ui', 'ux', 'seo', 'dijital', 'sosyal medya', 'veri', 'ai',
          'cagri merkezi', 'bilisim', 'grafik', 'pazarlama', 'yazilimci',
        ])
      ) {
        return rankByKeywordMatchers(
          options,
          ['uzaktan', 'remote', 'hibrit', 'ofis'],
          ['vardiyali', 'saha', 'magaza', 'sube'],
        );
      }
      if (hasWordMatch(hay, ['finans', 'muhasebe', 'banka', 'hukuk', 'avukat', 'ik', 'insan kaynaklari', 'yonetici'])) {
        return rankByKeywordMatchers(
          options,
          ['hibrit', 'ofis', 'uzaktan'],
          ['vardiyali', 'saha'],
        );
      }
      if (hasWordMatch(hay, ['garson', 'asci', 'barista', 'kasiyer', 'depo', 'sofor', 'usta', 'teknisyen', 'hemsire', 'magaza', 'saha'])) {
        return rankByKeywordMatchers(
          options,
          ['magaza', 'sube', 'saha', 'vardiyali', 'is yerinde', 'ofis'],
          ['uzaktan', 'remote'],
        );
      }
    }
  }

  // 6. DİJİTAL VE YAPAY ZEKÂ
  if (ctx.categoryId === CATEGORY_IDS.dijitalAi) {
    if (fieldKey === 'solutionType') {
      if (hasWordMatch(hay, ['chatbot', 'asistan', 'agent', 'ajan', 'whatsapp', 'sesli', 'cagri'])) {
        return rankByKeywordMatchers(options, ['ai', 'yapay zeka', 'otomasyon', 'asistan', 'chatbot']);
      }
      if (hasWordMatch(hay, ['saas', 'crm', 'erp', 'fatura', 'muhasebe', 'yonetim', 'panel'])) {
        return rankByKeywordMatchers(options, ['saas', 'yazilim', 'otomasyon', 'web']);
      }
      if (hasWordMatch(hay, ['mobil', 'ios', 'android', 'uygulama'])) {
        return rankByKeywordMatchers(options, ['mobil', 'uygulama']);
      }
      if (hasWordMatch(hay, ['api', 'entegrasyon', 'veri', 'analiz', 'rapor'])) {
        return rankByKeywordMatchers(options, ['api', 'veri', 'analitik', 'entegrasyon']);
      }
    }

    if (fieldKey === 'deliveryModel') {
      if (hasWordMatch(hay, ['saas', 'bulut', 'cloud', 'abonelik', 'web'])) {
        return rankByKeywordMatchers(options, ['saas', 'bulut', 'abonelik', 'cloud']);
      }
      if (hasWordMatch(hay, ['api', 'sdk', 'entegrasyon'])) {
        return rankByKeywordMatchers(options, ['api', 'entegrasyon']);
      }
      if (hasWordMatch(hay, ['kurumsal', 'on-prem', 'ozel kurulum'])) {
        return rankByKeywordMatchers(options, ['ozel', 'kurulum', 'on-prem', 'lisans']);
      }
    }

    if (fieldKey === 'targetAudience') {
      if (hasWordMatch(hay, ['kobi', 'esnaf', 'isletme', 'magaza', 'kafe', 'restoran'])) {
        return rankByKeywordMatchers(options, ['kobi', 'isletme', 'b2b']);
      }
      if (hasWordMatch(hay, ['e-ticaret', 'eticaret', 'shopify', 'trendyol'])) {
        return rankByKeywordMatchers(options, ['e-ticaret', 'kobi', 'b2b']);
      }
      if (hasWordMatch(hay, ['kurumsal', 'holding', 'fabrika', 'enterprise'])) {
        return rankByKeywordMatchers(options, ['kurumsal', 'enterprise', 'b2b']);
      }
    }
  }

  // 7. HİZMETLER VE USTALAR
  if (ctx.categoryId === CATEGORY_IDS.hizmetler) {
    if (fieldKey === 'serviceCategory') {
      if (hasWordMatch(hay, ['elektrik', 'tesisat', 'priz', 'pano', 'avize', 'aydinlatma'])) {
        return rankByKeywordMatchers(options, ['elektrik', 'tesisat']);
      }
      if (hasWordMatch(hay, ['su', 'sihhi', 'tikaniklik', 'musluk', 'kacak', 'petek', 'kombi', 'dogalgaz'])) {
        return rankByKeywordMatchers(options, ['su', 'tesisat', 'kombi', 'isitma']);
      }
      if (hasWordMatch(hay, ['boya', 'badana', 'tadilat', 'alci', 'parke', 'seramik', 'fayans', 'dekorasyon', 'mimar'])) {
        return rankByKeywordMatchers(options, ['boya', 'tadilat', 'dekorasyon', 'mimar']);
      }
      if (hasWordMatch(hay, ['nakliyat', 'tasima', 'evden eve', 'kargo', 'kamyonet'])) {
        return rankByKeywordMatchers(options, ['nakliyat', 'tasima', 'lojistik']);
      }
      if (hasWordMatch(hay, ['temizlik', 'hali', 'koltuk', 'ofis temizlik'])) {
        return rankByKeywordMatchers(options, ['temizlik']);
      }
      if (hasWordMatch(hay, ['yazilim', 'web', 'tasarim', 'logo', 'sosyal medya', 'reklam', 'seo'])) {
        return rankByKeywordMatchers(options, ['yazilim', 'web', 'tasarim', 'dijital', 'reklam']);
      }
      if (hasWordMatch(hay, ['avukat', 'hukuk', 'mali musavir', 'muhasebe', 'danismanlik', 'patent', 'marka'])) {
        return rankByKeywordMatchers(options, ['hukuk', 'mali', 'muhasebe', 'danismanlik']);
      }
    }

    if (fieldKey === 'pricingType') {
      if (hasWordMatch(hay, ['tadilat', 'boya', 'mimar', 'dekorasyon', 'tesisat', 'nakliyat'])) {
        return rankByKeywordMatchers(options, ['kesif', 'teklif', 'proje']);
      }
      if (hasWordMatch(hay, ['yazilim', 'web', 'tasarim', 'danismanlik', 'hukuk', 'muhasebe'])) {
        return rankByKeywordMatchers(options, ['proje', 'paket', 'aylik', 'sabit']);
      }
      if (hasWordMatch(hay, ['temizlik', 'ozel ders', 'bakim', 'tamir'])) {
        return rankByKeywordMatchers(options, ['saatlik', 'gunluk', 'sabit']);
      }
    }
  }

  return { rankedOptions: options, recommendedSet: new Set() };
}

/**
 * Cross-field logical reconciliation across ALL categories.
 * Returns a patch of dependent field values to auto-adjust when contradictions arise.
 */
export function reconcileCategoryFieldConsistency(
  categoryId: string | null | undefined,
  changedKey: string,
  values: Record<string, unknown>,
): Record<string, unknown> {
  if (!categoryId || categoryId === CATEGORY_IDS.yatirimBul) {
    return computeSeekingSmartCascade(changedKey, values[changedKey], values);
  }

  const patch: Record<string, unknown> = {};

  if (categoryId === CATEGORY_IDS.ortakBul) {
    if (changedKey === 'projectStage') {
      const st = normTr(values.projectStage);
      if (hasWordMatch(st, ['fikir'])) {
        const rev = normTr(values.monthlyRevenue).trim();
        if (rev && !/^0(?:\s*tl)?$/i.test(rev) && !rev.includes('yok') && !rev.includes('belirtilmedi')) {
          patch.monthlyRevenue = '';
        }
      }
    }
    if (changedKey === 'partnershipType' || changedKey === 'partnershipTypes') {
      const pType = normTr(Array.isArray(values.partnershipTypes) ? values.partnershipTypes.join(' ') : values.partnershipType);
      if (hasWordMatch(pType, ['sermayesiz', 'emek']) && !hasWordMatch(pType, ['sermaye ortagi', 'finans'])) {
        if (String(values.investmentAmount ?? '').trim()) {
          patch.investmentAmount = '';
        }
      }
    }
  }

  if (categoryId === CATEGORY_IDS.isletmeDevri) {
    if (changedKey === 'operationalStatus') {
      const op = normTr(values.operationalStatus);
      if (hasWordMatch(op, ['kapali', 'atil', 'faal degil', 'ciro yok'])) {
        const rev = normTr(values.monthlyRevenue).trim();
        if (rev && !/^0(?:\s*tl)?$/i.test(rev) && !rev.includes('yok') && !rev.includes('belirtilmedi')) {
          patch.monthlyRevenue = '';
        }
        const margin = normTr(values.profitMargin).trim();
        if (margin && !margin.includes('yok') && !margin.includes('belirtilmedi')) {
          patch.profitMargin = '';
        }
      }
    }
  }

  if (categoryId === CATEGORY_IDS.isBul || categoryId === CATEGORY_IDS.iseAl) {
    if (changedKey === 'workplacePreference') {
      const wp = normTr(values.workplacePreference);
      const hasCity = Array.isArray(values.preferredCity)
        ? values.preferredCity.length > 0
        : Boolean(String(values.preferredCity ?? '').trim());
      if (hasWordMatch(wp, ['uzaktan', 'remote']) && !hasCity) {
        patch.preferredCity = 'Belirtilmedi';
      }
    }
  }

  return patch;
}

/**
 * Estimates business transfer or franchise payback period (amortisman süresi)
 * when both total price/investment and monthly revenue are numeric.
 */
export function estimateBusinessPaybackHint(
  priceRaw: unknown,
  monthlyRevenueRaw: unknown,
  profitMarginRaw?: unknown,
): string | null {
  const parseNum = (val: unknown): number | null => {
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) return val;
    if (typeof val !== 'string') return null;
    const cleaned = val.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.');
    const n = Number(cleaned);
    return Number.isFinite(n) && n > 0 ? n : null;
  };

  const price = parseNum(priceRaw);
  const revenue = parseNum(monthlyRevenueRaw);
  if (!price || !revenue) return null;

  const marginParsed = parseNum(profitMarginRaw);
  const netRatio = marginParsed && marginParsed > 1 && marginParsed <= 90 ? marginParsed / 100 : 0.25;
  const estMonthlyNet = revenue * netRatio;
  if (estMonthlyNet <= 0) return null;

  const months = Math.round(price / estMonthlyNet);
  if (months < 1 || months > 120) return null;
  if (months <= 12) return `~${months} ay`;
  const years = (months / 12).toFixed(1).replace('.0', '');
  return `~${months} ay (${years} yıl)`;
}

/**
 * Determines whether "İl / İlçe: Belirtilmedi" should be offered for a given category context.
 */
export function isNonPhysicalCategoryContext(input: {
  categoryId?: string | null;
  sector?: unknown;
  businessModel?: unknown;
  title?: unknown;
  values?: Record<string, unknown>;
}): boolean {
  if (input.categoryId === CATEGORY_IDS.dijitalAi) return true;

  if (isNonPhysicalProductContext(input)) return true;

  const v = input.values ?? {};
  const hay = buildCombinedHaystack({
    categoryId: input.categoryId,
    title: typeof input.title === 'string' ? input.title : undefined,
    values: v,
  });

  if (input.categoryId === CATEGORY_IDS.hizmetler) {
    return hasWordMatch(hay, [
      'yazilim', 'web', 'tasarim', 'seo', 'dijital pazarlama', 'sosyal medya',
      'ceviri', 'tercume', 'online egitim', 'uzaktan', 'danismanlik', 'hukuk', 'mali musavir',
    ]);
  }

  if (input.categoryId === CATEGORY_IDS.bayilikAl) {
    return hasWordMatch(hay, ['online bayilik', 'dijital bayilik', 'e-ticaret', 'uzaktan']);
  }

  if (input.categoryId === CATEGORY_IDS.isBul || input.categoryId === CATEGORY_IDS.iseAl) {
    const wp = normTr(v.workplacePreference);
    return hasWordMatch(wp, ['uzaktan', 'remote']);
  }

  if (input.categoryId === CATEGORY_IDS.ortakBul) {
    return hasWordMatch(hay, ['saas', 'yazilim', 'yapay zeka', 'ai', 'mobil uygulama', 'e-ticaret', 'dijital', 'web']);
  }

  return false;
}
