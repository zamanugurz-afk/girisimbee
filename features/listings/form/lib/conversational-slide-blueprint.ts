/**
 * Universal Conversational Slide Blueprint
 * Maps any listing category form step (core fields, custom field keys, and media)
 * into focused, bite-sized conversational slides with topic-matched 3D visuals.
 */

import type { CoreFieldKey } from '@/features/listings/config/listing-form-steps.config';
import type { DynamicFieldDef } from '@/features/listings/types/listing-type.types';

export interface SlideGroupBlueprint {
  id: string;
  eyebrow: string;
  question: string;
  hint: string;
  imageUrl: string;
  coreKeys: CoreFieldKey[];
  customKeys: string[];
  includeImages?: boolean;
  includeAiSummary?: boolean;
  autoAdvanceTrigger: 'select' | 'text';
}

export const SLIDE_VISUALS = {
  titleBrand: '/images/listing-slides/title-brand.jpg',
  sectorIndustry: '/images/listing-slides/sector-industry.jpg',
  productStage: '/images/listing-slides/product-stage.jpg',
  locationCity: '/images/listing-slides/location-city.jpg',
  businessModel: '/images/listing-slides/business-model.jpg',
  valueProposition: '/images/listing-slides/value-proposition.jpg',
  fundingCapital: '/images/listing-slides/funding-capital.jpg',
  metricsGrowth: '/images/listing-slides/metrics-growth.jpg',
  summaryMedia: '/images/listing-slides/summary-media.jpg',
  careerTalent: '/images/listing-slides/career-talent.jpg',
  partnershipStorefront: '/images/listing-slides/business-model.jpg',
  servicesDigital: '/images/listing-slides/services-digital.jpg',
} as const;

/** Determine whether a field key is primarily text-based vs selection-based */
export function isTextFieldType(field?: DynamicFieldDef): boolean {
  if (!field) return true;
  return (
    field.type === 'text' ||
    field.type === 'textarea' ||
    field.type === 'number' ||
    field.type === 'url' ||
    field.type === 'email'
  );
}

/** Pick the most semantically relevant 3D visual for a set of field keys */
export function pickVisualForKeys(keys: string[], stepId: string): string {
  const joined = `${stepId} ${keys.join(' ')}`.toLowerCase();
  if (/(city|district|location|geograph|availablecities|preferredcity|residence)/.test(joined)) {
    return SLIDE_VISUALS.locationCity;
  }
  if (/(amount|ticket|budget|price|rent|valuation|equity|fee|capital|royalty|funding|investment)/.test(joined)) {
    return SLIDE_VISUALS.fundingCapital;
  }
  if (/(revenue|mrr|gmv|growth|traction|profit|customer|user|margin|return|metric)/.test(joined)) {
    return SLIDE_VISUALS.metricsGrowth;
  }
  if (/(stage|status|useoffunds|setup|launch|availability)/.test(joined)) {
    return SLIDE_VISUALS.productStage;
  }
  if (/(sector|industry|category|businesstype)/.test(joined)) {
    return SLIDE_VISUALS.sectorIndustry;
  }
  if (/(model|target|audience|delivery)/.test(joined)) {
    return SLIDE_VISUALS.businessModel;
  }
  if (/(problem|solution|differ|thesis|advantage|exit|projection|signal|breaker)/.test(joined)) {
    return SLIDE_VISUALS.valueProposition;
  }
  if (/(partner|franchise|branch|trademark|transfer|store|territory|contract|support)/.test(joined)) {
    return SLIDE_VISUALS.partnershipStorefront;
  }
  if (/(role|experience|skill|education|language|salary|career|work|gender|birth|fullname)/.test(joined)) {
    return SLIDE_VISUALS.careerTalent;
  }
  if (/(digital|ai|capabilit|service|craft|tool|solutiontype|demo|website|url)/.test(joined)) {
    return SLIDE_VISUALS.servicesDigital;
  }
  if (/(description|summary|story|image|deck)/.test(joined)) {
    return SLIDE_VISUALS.summaryMedia;
  }
  return SLIDE_VISUALS.titleBrand;
}

/**
 * Curated topic-aware slide grouping for Yatırım Arıyorum Step 2 (Yatırım Hedefi)
 */
export function buildSeekingFundingSlides(
  visibleCustomKeys: string[],
  fieldByKey: Map<string, DynamicFieldDef>,
): SlideGroupBlueprint[] {
  const set = new Set(visibleCustomKeys);
  const pick = (keys: string[]) => keys.filter((k) => set.has(k) && fieldByKey.has(k));

  const groups: SlideGroupBlueprint[] = [];

  const stageAndAmount = pick(['stage', 'investmentAmount', 'investmentAmountCustom']);
  if (stageAndAmount.length > 0) {
    groups.push({
      id: 'funding-amount',
      eyebrow: 'Aşama ve Tutar',
      question: 'Yatırım aşamanız ve hedef tutarınız nedir?',
      hint: 'Bulunduğunuz yatırım turunu ve aradığınız toplam fon miktarını belirtin.',
      imageUrl: SLIDE_VISUALS.fundingCapital,
      coreKeys: [],
      customKeys: stageAndAmount,
      autoAdvanceTrigger: stageAndAmount.includes('investmentAmountCustom') ? 'text' : 'select',
    });
  }

  const equityAndVal = pick(['equityOffered', 'valuation']);
  if (equityAndVal.length > 0) {
    groups.push({
      id: 'funding-equity',
      eyebrow: 'Hisse ve Değerleme',
      question: 'Teklif ettiğiniz hisse ve değerleme beklentiniz nedir?',
      hint: 'Yatırımcıların ilk baktığı hisse oranı ve değerleme bilgisini girin.',
      imageUrl: SLIDE_VISUALS.fundingCapital,
      coreKeys: [],
      customKeys: equityAndVal,
      autoAdvanceTrigger: 'text',
    });
  }

  const revenueAndTraction = pick([
    'revenueStatus',
    'tractionStatus',
    'monthlyRevenue',
    'mrr',
    'activeCustomers',
    'users',
    'growthRate',
    'gmv',
  ]);
  if (revenueAndTraction.length > 0) {
    // Keep at most 4 fields per slide so the card stays crisp and never scrolls
    const primaryTraction = revenueAndTraction.slice(0, 4);
    const secondaryTraction = revenueAndTraction.slice(4);
    groups.push({
      id: 'funding-traction',
      eyebrow: 'Gelir ve Çekiş',
      question: 'Mevcut gelir ve büyüme durumunuz nedir?',
      hint: 'Gelir durumunuzu ve güncel çekiş metriklerinizi paylaşın.',
      imageUrl: SLIDE_VISUALS.metricsGrowth,
      coreKeys: [],
      customKeys: primaryTraction,
      autoAdvanceTrigger: primaryTraction.some((k) => isTextFieldType(fieldByKey.get(k))) ? 'text' : 'select',
    });
    if (secondaryTraction.length > 0) {
      groups.push({
        id: 'funding-metrics-extra',
        eyebrow: 'Ek Metrikler',
        question: 'Kullanıcı ve büyüme metrikleriniz nelerdir?',
        hint: 'Aktif kullanıcı, büyüme oranı ve hacim bilgilerinizi ekleyin.',
        imageUrl: SLIDE_VISUALS.metricsGrowth,
        coreKeys: [],
        customKeys: secondaryTraction,
        autoAdvanceTrigger: 'text',
      });
    }
  }

  const useOfFunds = pick(['useOfFunds', 'useOfFundsDetail']);
  if (useOfFunds.length > 0) {
    groups.push({
      id: 'funding-use',
      eyebrow: 'Fon Kullanımı',
      question: 'Yatırımı hangi alanlarda kullanacaksınız?',
      hint: 'Fonun harcanacağı öncelikli büyüme alanlarını seçin.',
      imageUrl: SLIDE_VISUALS.productStage,
      coreKeys: [],
      customKeys: useOfFunds,
      autoAdvanceTrigger: useOfFunds.includes('useOfFundsDetail') ? 'text' : 'select',
    });
  }

  return groups;
}

/**
 * Curated topic-aware slide grouping for Yatırım Arıyorum Step 3 (Özet ve Görsel)
 */
export function buildSeekingSummarySlides(
  visibleCustomKeys: string[],
  fieldByKey: Map<string, DynamicFieldDef>,
  hasImages: boolean,
): SlideGroupBlueprint[] {
  const set = new Set(visibleCustomKeys);
  const pick = (keys: string[]) => keys.filter((k) => set.has(k) && fieldByKey.has(k));

  const groups: SlideGroupBlueprint[] = [
    {
      id: 'summary-story',
      eyebrow: 'Yatırımcı Özeti',
      question: 'Girişiminizi yatırımcılara nasıl özetlersiniz?',
      hint: 'Önceki adımlardan oluşan özeti inceleyebilir, düzenleyebilir veya AI ile güçlendirebilirsiniz.',
      imageUrl: SLIDE_VISUALS.summaryMedia,
      coreKeys: ['longDescription'],
      customKeys: [],
      includeAiSummary: true,
      autoAdvanceTrigger: 'text',
    },
  ];

  const linksAndStrategy = pick([
    'pitchDeckUrl',
    'demoUrl',
    'financialProjectionsSummary',
    'exitStrategy',
    'competitiveAdvantage',
  ]);
  if (linksAndStrategy.length > 0) {
    const firstBatch = linksAndStrategy.slice(0, 3);
    const secondBatch = linksAndStrategy.slice(3);
    groups.push({
      id: 'summary-links',
      eyebrow: 'Sunum ve Linkler',
      question: 'Sunum, demo ve finansal öngörüleriniz nelerdir?',
      hint: 'Yatırımcıların inceleyebileceği bağlantıları ve özet projeksiyonu ekleyin.',
      imageUrl: SLIDE_VISUALS.valueProposition,
      coreKeys: [],
      customKeys: firstBatch,
      autoAdvanceTrigger: 'text',
    });
    if (secondBatch.length > 0) {
      groups.push({
        id: 'summary-strategy',
        eyebrow: 'Strateji ve Avantaj',
        question: 'Çıkış stratejiniz ve rekabet avantajınız nedir?',
        hint: 'Uzun vadeli büyüme ve çıkış vizyonunuzu paylaşın.',
        imageUrl: SLIDE_VISUALS.valueProposition,
        coreKeys: [],
        customKeys: secondBatch,
        autoAdvanceTrigger: 'text',
      });
    }
  }

  if (hasImages) {
    groups.push({
      id: 'summary-images',
      eyebrow: 'Görseller',
      question: 'İlanınızı destekleyecek görselleri ekleyin',
      hint: 'Ürün ekran görüntüsü, ekip veya marka görselleri yatırımcı ilgisini artırır.',
      imageUrl: SLIDE_VISUALS.summaryMedia,
      coreKeys: [],
      customKeys: [],
      includeImages: true,
      autoAdvanceTrigger: 'select',
    });
  }

  return groups;
}

/**
 * Universal smart slide builder for ANY other category step.
 * Cleanly groups core fields, custom fields (max 2–3 per slide), and image upload
 * into cohesive, scrollable-free conversational slides.
 */
export function buildGenericStepSlides(params: {
  stepId: string;
  stepTitle: string;
  coreFields: CoreFieldKey[];
  customKeys: string[];
  fieldByKey: Map<string, DynamicFieldDef>;
  hasImages: boolean;
}): SlideGroupBlueprint[] {
  const { stepId, stepTitle, coreFields, customKeys, fieldByKey, hasImages } = params;
  const groups: SlideGroupBlueprint[] = [];

  // 1. Title & Short Description slide (if present)
  const titleCore = coreFields.filter((k) => k === 'title' || k === 'shortDescription');
  const cityCore = coreFields.filter((k) => k === 'city' || k === 'remotePolicy');
  const longDescCore = coreFields.filter((k) => k === 'longDescription');

  if (titleCore.length > 0) {
    groups.push({
      id: `${stepId}-title`,
      eyebrow: 'Başlık ve Özet',
      question: 'İlanınızın başlığı ve kısa özeti nedir?',
      hint: 'Kartlarda ilk görünecek net ve dikkat çekici bilgileri girin.',
      imageUrl: SLIDE_VISUALS.titleBrand,
      coreKeys: titleCore,
      customKeys: [],
      autoAdvanceTrigger: 'text',
    });
  }

  // 2. Chunk custom fields cleanly into slides of 2 fields (or 3 if short selects)
  const validCustomKeys = customKeys.filter((k) => fieldByKey.has(k));
  const chunkSize = validCustomKeys.length <= 3 ? validCustomKeys.length : 2;
  for (let i = 0; i < validCustomKeys.length; i += Math.max(1, chunkSize)) {
    const chunk = validCustomKeys.slice(i, i + Math.max(1, chunkSize));
    const firstField = fieldByKey.get(chunk[0]);
    const secondField = chunk[1] ? fieldByKey.get(chunk[1]) : undefined;
    const eyebrow = firstField?.label
      ? firstField.label.length > 22
        ? `${firstField.label.slice(0, 20)}…`
        : firstField.label
      : `${stepTitle} ${groups.length + 1}`;
    const question = secondField
      ? `${firstField?.label ?? stepTitle} ve ${secondField.label.toLowerCase()} bilgilerini girin`
      : `${firstField?.label ?? stepTitle} bilgisini girin`;
    const hasText = chunk.some((k) => isTextFieldType(fieldByKey.get(k)));

    groups.push({
      id: `${stepId}-custom-${i}`,
      eyebrow,
      question,
      hint: 'Tüm zorunlu alanları doldurduktan sonra sağdaki ok ile sonraki soruya geçebilirsiniz.',
      imageUrl: pickVisualForKeys(chunk, stepId),
      coreKeys: [],
      customKeys: chunk,
      autoAdvanceTrigger: hasText ? 'text' : 'select',
    });
  }

  // 3. Location slide (if city core field is present)
  if (cityCore.length > 0) {
    groups.push({
      id: `${stepId}-location`,
      eyebrow: 'Konum',
      question: 'İlanınız hangi il ve ilçede yer alıyor?',
      hint: 'Doğru konum seçimi bölgenizdeki ilgililerle eşleşmenizi sağlar.',
      imageUrl: SLIDE_VISUALS.locationCity,
      coreKeys: cityCore,
      customKeys: [],
      autoAdvanceTrigger: 'select',
    });
  }

  // 4. Long description slide (if present)
  if (longDescCore.length > 0) {
    groups.push({
      id: `${stepId}-description`,
      eyebrow: 'Detaylı Açıklama',
      question: 'İlanınızın detaylarını ve beklentilerinizi anlatın',
      hint: 'Açık ve kapsamlı bir açıklama doğru talepler almanızı hızlandırır.',
      imageUrl: SLIDE_VISUALS.summaryMedia,
      coreKeys: longDescCore,
      customKeys: [],
      autoAdvanceTrigger: 'text',
    });
  }

  // 5. Images slide (if step includes images)
  if (hasImages) {
    groups.push({
      id: `${stepId}-images`,
      eyebrow: 'Görseller',
      question: 'İlanınızı destekleyecek görselleri yükleyin',
      hint: 'Temiz ve yüksek kaliteli görseller ilanınızın tıklanma oranını artırır.',
      imageUrl: SLIDE_VISUALS.summaryMedia,
      coreKeys: [],
      customKeys: [],
      includeImages: true,
      autoAdvanceTrigger: 'select',
    });
  }

  return groups;
}

/**
 * Curated topic-aware slide grouping for Ortaklık Step 2 (Ortaklık Tipi / Yetkinlik ve Değer)
 */
export function buildFounderPartnershipSlides(params: {
  visibleCustomKeys: string[];
  fieldByKey: Map<string, DynamicFieldDef>;
  intent?: 'seeking' | 'joining';
}): SlideGroupBlueprint[] {
  const { visibleCustomKeys, fieldByKey, intent = 'seeking' } = params;
  const isJoining = intent === 'joining';
  const set = new Set(visibleCustomKeys);
  const pick = (keys: string[]) => keys.filter((k) => set.has(k) && fieldByKey.has(k));

  const groups: SlideGroupBlueprint[] = [];

  // Slide 1: Ortaklık Modelleri ve Rolleri
  const models = pick(['partnershipTypes', 'partnershipTypesOther', 'partnershipType']);
  if (models.length > 0) {
    groups.push({
      id: 'partnership-models',
      eyebrow: 'Ortaklık Modelleri',
      question: isJoining
        ? 'Katkı sağlayacağınız ortaklık modelleri ve rolleri nelerdir?'
        : 'Aradığınız ortaklık modelleri ve türleri nelerdir?',
      hint: isJoining
        ? 'Girişime hangi ortaklık ve liderlik modelleriyle dahil olmak istediğinizi seçin.'
        : 'Girişiminize en uygun kurucu ortak, teknik lider, büyüme veya işletme ortaklığı modellerini seçin.',
      imageUrl: SLIDE_VISUALS.businessModel,
      coreKeys: [],
      customKeys: models,
      autoAdvanceTrigger: 'select',
    });
  }

  // Slide 2: Girişim Aşaması, Taahhüt ve Hisse
  const terms = pick(['projectStage', 'commitment', 'equityOffered', 'experience']);
  if (terms.length > 0) {
    groups.push({
      id: 'partnership-terms',
      eyebrow: 'Aşama ve Çalışma Modeli',
      question: isJoining
        ? 'Deneyim seviyeniz, taahhüdünüz ve beklentileriniz nelerdir?'
        : 'Girişimin aşaması, aranan taahhüt ve hisse teklifiniz nedir?',
      hint: 'Ortaklık şartlarını ve beklenen zaman ayrımını netleştirin.',
      imageUrl: SLIDE_VISUALS.productStage,
      coreKeys: [],
      customKeys: terms,
      autoAdvanceTrigger: 'select',
    });
  }

  // Slide 3: Mesleki ve Yönetsel Yetkinlikler & Uzmanlık Alanları
  const prof = pick([
    'professionalSkills',
    'professionalSkillsOther',
    'expertise',
    'expertiseOther',
  ]);
  if (prof.length > 0) {
    groups.push({
      id: 'partnership-professional-skills',
      eyebrow: 'Mesleki ve Alan Uzmanlıkları',
      question: isJoining
        ? 'Hangi mesleki ve sektörel alanlarda tecrübeniz var?'
        : 'Aradığınız ortağın hangi mesleki yetkinlik ve uzmanlıklara sahip olmasını istersiniz?',
      hint: 'İsteğe bağlı — satış, büyüme, operasyon, finans veya sektörel uzmanlıkları belirleyin.',
      imageUrl: SLIDE_VISUALS.valueProposition,
      coreKeys: [],
      customKeys: prof,
      autoAdvanceTrigger: 'select',
    });
  }

  // Slide 4: Teknik Uzmanlıklar ve Araçlar (2 dengeli sütun)
  const tech = pick([
    'technicalSkills',
    'technicalSkillsOther',
    'tools',
    'toolsOther',
    'offeredSkills',
    'offeredSkillsOther',
  ]);
  if (tech.length > 0) {
    groups.push({
      id: 'partnership-technical-tools',
      eyebrow: 'Teknik ve Araç Yetkinlikleri',
      question: isJoining
        ? 'Hangi teknik uzmanlıklara ve araç yetkinliklerine sahipsiniz?'
        : 'Aradığınız ortağın hangi teknik uzmanlık ve araçlara hakim olmasını istersiniz?',
      hint: 'İsteğe bağlı — yazılım dilleri, cloud sistemleri, sektörel araç ve ekipmanları seçin.',
      imageUrl: SLIDE_VISUALS.servicesDigital,
      coreKeys: [],
      customKeys: tech,
      autoAdvanceTrigger: 'select',
    });
  }

  // Fallback for any other custom keys
  const used = new Set([...models, ...terms, ...prof, ...tech]);
  const leftover = visibleCustomKeys.filter((k) => !used.has(k) && fieldByKey.has(k));
  if (leftover.length > 0) {
    groups.push({
      id: 'partnership-additional',
      eyebrow: 'Ek Kriterler',
      question: 'Ortaklık ile ilgili ek kriterlerinizi belirleyin',
      hint: 'Diğer ortaklık detaylarını girin.',
      imageUrl: SLIDE_VISUALS.productStage,
      coreKeys: [],
      customKeys: leftover,
      autoAdvanceTrigger: 'select',
    });
  }

  return groups;
}
