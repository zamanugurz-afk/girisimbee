/**
 * Listing Category-Fit & Mismatch Analyzer
 *
 * Inspects title, descriptions, and custom fields across all Girişimbee categories
 * to detect high-confidence category mismatches (e.g., posting "Satılık Devren Kafe"
 * or "İş Arıyorum CV" inside "Yatırım Arıyorum").
 *
 * Designed for low false positives: legitimate startups in any vertical (cafe,
 * agriculture, SaaS, AI) seeking investment stay "fit" as long as they do not
 * strongly express a different marketplace intent.
 */

import { CATEGORY_IDS } from '@/features/listings/config/listing-type-config';
import { normalizeForModeration } from '@/features/listings/lib/listing-content-policy';

export type CategoryFitVerdict = 'fit' | 'mismatch_block';

export interface CategoryFitInput {
  categoryId: string;
  title?: string | null;
  shortDescription?: string | null;
  longDescription?: string | null;
  customFields?: Record<string, unknown> | null;
}

export interface CategoryFitResult {
  verdict: CategoryFitVerdict;
  confidence: number;
  selectedCategoryId: string;
  selectedCategoryLabel: string;
  detectedCategoryId: string | null;
  detectedCategoryLabel: string | null;
  suggestedCreateUrl: string | null;
  matchedSignals: string[];
  reason: string | null;
}

interface CategorySignalRule {
  categoryId: string;
  label: string;
  createUrl: string;
  /** High-weight intent phrases uniquely identifying this marketplace flow. */
  strongPhrases: readonly string[];
  /** Medium-weight supporting keywords. */
  supportPhrases: readonly string[];
}

const CATEGORY_RULES: readonly CategorySignalRule[] = [
  {
    categoryId: CATEGORY_IDS.yatirimBul,
    label: 'Yatırım Arıyorum',
    createUrl: `/ilan/olustur?category=${CATEGORY_IDS.yatirimBul}`,
    strongPhrases: [
      'yatirim ariyorum',
      'yatirim ariyoruz',
      'yatirimci ariyorum',
      'yatirimci ariyoruz',
      'melek yatirimci',
      'tohum yatirim',
      'pre seed',
      'seed tur',
      'fon ariyoruz',
      'sermaye yatirimi',
      'hisse karsiligi yatirim',
      'degerleme',
      'pitch deck',
      'yatirim turu',
    ],
    supportPhrases: ['yatirim', 'yatirimci', 'girisim', 'hisse', 'fon', 'sermaye', 'olceklenebilir'],
  },
  {
    categoryId: CATEGORY_IDS.yatirimYap,
    label: 'Yatırım Yapmak İstiyorum',
    createUrl: `/ilan/olustur?category=${CATEGORY_IDS.yatirimYap}`,
    strongPhrases: [
      'yatirim yapmak istiyorum',
      'yatirim yapacagim',
      'girisimlere yatirim',
      'melek yatirimciyim',
      'yatirim fonu olarak',
      'proje ariyorum yatirim',
    ],
    supportPhrases: ['yatirimciyim', 'portfoy', 'melek yatirim'],
  },
  {
    categoryId: CATEGORY_IDS.ortakBul,
    label: 'Ortak Arıyorum',
    createUrl: `/ilan/olustur?category=${CATEGORY_IDS.ortakBul}`,
    strongPhrases: [
      'ortak ariyorum',
      'ortak ariyoruz',
      'kurucu ortak ariyorum',
      'kurucu ortak ariyoruz',
      'co founder ariyorum',
      'cofounder ariyorum',
      'teknik ortak ariyorum',
      'is ortagi ariyorum',
      'is ortagi ariyoruz',
      'ortak olmak istiyorum',
      'ortaklik ariyorum',
    ],
    supportPhrases: ['kurucu ortak', 'co founder', 'ortaklik', 'is ortagi'],
  },
  {
    categoryId: CATEGORY_IDS.isBul,
    label: 'İş Arıyorum',
    createUrl: `/ilan/olustur?category=${CATEGORY_IDS.isBul}`,
    strongPhrases: [
      'is ariyorum',
      'is aramaktayim',
      'is basvurusu',
      'ozgecmisim',
      'cv mi paylasiyorum',
      'kariyer firsati ariyorum',
      'calisacak is ariyorum',
      'tam zamanli is ariyorum',
      'uzaktan is ariyorum',
    ],
    supportPhrases: ['ozgecmis', 'maas beklentim', 'deneyimim var', 'is tecrubem'],
  },
  {
    categoryId: CATEGORY_IDS.iseAl,
    label: 'İşe Alıyorum',
    createUrl: `/ilan/olustur?category=${CATEGORY_IDS.iseAl}`,
    strongPhrases: [
      'eleman araniyor',
      'personel araniyor',
      'calisan ariyoruz',
      'ekip arkadasi ariyoruz',
      'takim arkadasi ariyoruz',
      'yazilimci araniyor',
      'garson araniyor',
      'kasiyer araniyor',
      'satis temsilcisi araniyor',
      'ise alim ilani',
      'acik pozisyon',
      'is ilani',
    ],
    supportPhrases: ['maas sgk', 'sgk yemek', 'vardiyali calisacak', 'basvuru yapacak adaylar'],
  },
  {
    categoryId: CATEGORY_IDS.bayilikAl,
    label: 'Bayilik / Franchise',
    createUrl: `/ilan/olustur?category=${CATEGORY_IDS.bayilikAl}`,
    strongPhrases: [
      'bayilik veriyoruz',
      'bayilik verilir',
      'bayilik vermekteyiz',
      'franchise veriyoruz',
      'franchise verilir',
      'bayilik ariyorum',
      'franchise ariyorum',
      'bayi ariyoruz',
      'bayilik firsati',
      'isim hakki verilir',
    ],
    supportPhrases: ['franchise', 'bayilik', 'royalty', 'isim hakki'],
  },
  {
    categoryId: CATEGORY_IDS.isletmeDevri,
    label: 'İşletme Devri',
    createUrl: `/ilan/olustur?category=${CATEGORY_IDS.isletmeDevri}`,
    strongPhrases: [
      'devren satilik',
      'devren kiralik',
      'acil devren',
      'isletme devri',
      'devren kafe',
      'devren restoran',
      'devren dukkan',
      'devren magaza',
      'devren market',
      'devren firin',
      'devren eczane',
      'devren otel',
      'devretmek istiyorum',
      'devrediyorum',
      'devralmak istiyorum',
      'devren isyeri',
    ],
    supportPhrases: ['devren', 'devir bedeli', 'hava parasi', 'komple devir'],
  },
  {
    categoryId: CATEGORY_IDS.hizmetler,
    label: 'Hizmetler ve Ustalar',
    createUrl: `/ilan/olustur?category=${CATEGORY_IDS.hizmetler}`,
    strongPhrases: [
      'tadilat hizmeti veriyoruz',
      'boya badana yapilir',
      'elektrik tesisat ustasi',
      'su tesisat ustasi',
      'nakliyat hizmeti',
      'evden eve nakliyat',
      'temizlik hizmeti veriyoruz',
      'kombi bakim tamir',
      'klima montaj tamir',
      'ozel ders verilir',
      'hukuk danismanlik hizmeti',
      'mali musavirlik hizmeti',
    ],
    supportPhrases: ['usta', 'tamir bakim', 'servis hizmeti', 'saatlik ucret'],
  },
  {
    categoryId: CATEGORY_IDS.dijitalAi,
    label: 'Dijital ve Yapay Zekâ',
    createUrl: `/ilan/olustur?category=${CATEGORY_IDS.dijitalAi}`,
    strongPhrases: [
      'hazir saas urunu',
      'yapay zeka otomasyon araci',
      'ai chatbot cozumumuz',
      'api entegrasyon platformu',
      'dijital urun satisi',
      'yazilim lisansi satisi',
    ],
    supportPhrases: ['saas', 'yapay zeka', 'otomasyon', 'api', 'chatbot'],
  },
];

const RULE_BY_CATEGORY = new Map(CATEGORY_RULES.map((r) => [r.categoryId, r]));

function normForFit(text: string): string {
  return normalizeForModeration(text).replace(/ı/g, 'i');
}

function containsNormalizedPhrase(haystack: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\s)${escaped}(?:\\s|$)`, 'i').test(haystack);
}

/**
 * Analyzes whether a listing's written content matches its selected category.
 * Returns `verdict: 'mismatch_block'` ONLY when strong intent signals for a
 * different category clearly outweigh the selected category.
 */
export function analyzeListingCategoryFit(input: CategoryFitInput): CategoryFitResult {
  const selectedRule = RULE_BY_CATEGORY.get(input.categoryId);
  const selectedLabel = selectedRule?.label ?? input.categoryId;

  const cf = input.customFields ?? {};
  const titleText = String(input.title ?? '');
  const bodyParts = [
    String(input.shortDescription ?? ''),
    String(input.longDescription ?? ''),
    String(cf.productName ?? ''),
    String(cf.brandName ?? ''),
    String(cf.problem ?? ''),
    String(cf.solution ?? ''),
    String(cf.differentiation ?? ''),
  ].filter(Boolean);

  const normTitle = normForFit(titleText);
  const normAll = normForFit([titleText, ...bodyParts].join(' '));

  if (!normAll || normAll.length < 6) {
    return {
      verdict: 'fit',
      confidence: 0,
      selectedCategoryId: input.categoryId,
      selectedCategoryLabel: selectedLabel,
      detectedCategoryId: null,
      detectedCategoryLabel: null,
      suggestedCreateUrl: null,
      matchedSignals: [],
      reason: null,
    };
  }

  let ownScore = 0;
  if (selectedRule) {
    for (const p of selectedRule.strongPhrases) {
      if (containsNormalizedPhrase(normTitle, p)) ownScore += 60;
      else if (containsNormalizedPhrase(normAll, p)) ownScore += 40;
    }
    for (const p of selectedRule.supportPhrases) {
      if (containsNormalizedPhrase(normAll, p)) ownScore += 15;
    }
  }

  let bestOther: {
    rule: CategorySignalRule;
    score: number;
    signals: string[];
    titleStrongHit: boolean;
  } | null = null;

  for (const rule of CATEGORY_RULES) {
    if (rule.categoryId === input.categoryId) continue;

    // Allow subtle overlap between "Yatırım Arıyorum" and "Ortak Arıyorum" only if own investment signals exist
    let score = 0;
    const signals: string[] = [];
    let titleStrongHit = false;

    for (const p of rule.strongPhrases) {
      if (containsNormalizedPhrase(normTitle, p)) {
        score += 65;
        titleStrongHit = true;
        signals.push(p);
      } else if (containsNormalizedPhrase(normAll, p)) {
        score += 45;
        signals.push(p);
      }
    }
    for (const p of rule.supportPhrases) {
      if (containsNormalizedPhrase(normAll, p)) {
        score += 15;
        signals.push(p);
      }
    }

    if (score > (bestOther?.score ?? 0)) {
      bestOther = { rule, score, signals, titleStrongHit };
    }
  }

  // High-confidence mismatch rule:
  // 1. Another category has a strong signal (>= 60 in title or >= 60 combined with >= 1 strong phrase)
  // 2. Own category has no strong explicit intent outweighing it (ownScore < 40, or other beats own by >= 45)
  const isStrongMismatch =
    Boolean(bestOther) &&
    bestOther!.signals.length > 0 &&
    ((bestOther!.titleStrongHit && ownScore < 40) ||
      (bestOther!.score >= 60 && bestOther!.score - ownScore >= 45));

  if (isStrongMismatch && bestOther) {
    const confidence = Math.min(99, Math.max(70, bestOther.score));
    return {
      verdict: 'mismatch_block',
      confidence,
      selectedCategoryId: input.categoryId,
      selectedCategoryLabel: selectedLabel,
      detectedCategoryId: bestOther.rule.categoryId,
      detectedCategoryLabel: bestOther.rule.label,
      suggestedCreateUrl: bestOther.rule.createUrl,
      matchedSignals: bestOther.signals.slice(0, 4),
      reason: `Bu ilan "${selectedLabel}" kategorisinden ziyade "${bestOther.rule.label}" kategorisine uygun görünüyor. İlanınız otomatik kontrolde yayına alınmadı.`,
    };
  }

  return {
    verdict: 'fit',
    confidence: Math.min(95, ownScore),
    selectedCategoryId: input.categoryId,
    selectedCategoryLabel: selectedLabel,
    detectedCategoryId: null,
    detectedCategoryLabel: null,
    suggestedCreateUrl: null,
    matchedSignals: [],
    reason: null,
  };
}
