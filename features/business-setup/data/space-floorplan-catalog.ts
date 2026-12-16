export type SpaceArchetype =
  | 'cafe'
  | 'restaurant'
  | 'salon_care'
  | 'clinic_health'
  | 'pharmacy_optic'
  | 'fitness_studio'
  | 'retail_boutique'
  | 'market_grocery'
  | 'auto_wash'
  | 'auto_workshop'
  | 'laundry_craft'
  | 'education_kids'
  | 'office_agency';

export type SpaceSizeTier = 'mini' | 'standart' | 'genis' | 'buyuk' | 'flagship';

export const BUSINESS_AREA_STEPS = [
  20, 35, 50, 75, 100, 125, 150, 200, 250, 300, 350, 400,
] as const;

export const BUSINESS_AREA_QUICK_PRESETS = [20, 75, 125, 200, 400] as const;

export function findNearestAreaStepIndex(m2: number): number {
  let closestIdx = 0;
  let minDiff = Math.abs(m2 - BUSINESS_AREA_STEPS[0]);
  for (let i = 1; i < BUSINESS_AREA_STEPS.length; i++) {
    const diff = Math.abs(m2 - BUSINESS_AREA_STEPS[i]);
    if (diff < minDiff) {
      minDiff = diff;
      closestIdx = i;
    }
  }
  return closestIdx;
}

export interface SpaceVisualResolution {
  archetype: SpaceArchetype;
  sizeTier: SpaceSizeTier;
  tierLabel: string;
  imageSrc: string | null;
  plannedAssetPath: string;
  hasWc: boolean;
  actualUnitCount: number;
  capacityText: string;
  approxW: number;
  approxD: number;
}

/**
 * 12 duraklı (20, 35, 50, 75, 100, 125, 150, 200, 250, 300, 350, 400 m²) alan ölçeğini
 * 5 görsel mimari kademeye (mini / standart / genis / buyuk / flagship) eşler.
 */
export function resolveSpaceSizeTier(m2: number): SpaceSizeTier {
  if (m2 < 50) return 'mini'; // 20, 35 m²
  if (m2 < 120) return 'standart'; // 50, 75, 100 m²
  if (m2 < 200) return 'genis'; // 125, 150 m²
  if (m2 < 300) return 'buyuk'; // 200, 250 m²
  return 'flagship'; // 300, 350, 400 m²
}

export const SPACE_SIZE_TIER_LABELS: Record<SpaceSizeTier, string> = {
  mini: 'Butik Ölçek · 20–45 m²',
  standart: 'Standart Ölçek · 50–115 m²',
  genis: 'Geniş Ölçek · 120–195 m²',
  buyuk: 'Büyük Ölçek · 200–295 m²',
  flagship: 'Flagship Ölçek · 300–400 m²',
};

export function getSpaceArchetype(sectorId: string, categoryGroup: string): SpaceArchetype {
  if (sectorId.includes('yikama')) return 'auto_wash';
  if (
    sectorId.includes('kafe') ||
    sectorId.includes('waffle') ||
    sectorId.includes('dondurma') ||
    sectorId.includes('bubble') ||
    sectorId.includes('tatlici') ||
    sectorId.includes('firin') ||
    sectorId.includes('kahvalti') ||
    sectorId.includes('cigkofte')
  ) {
    return 'cafe';
  }
  if (categoryGroup === 'Yeme - İçme') return 'restaurant';
  if (
    sectorId.includes('kuafor') ||
    sectorId.includes('guzellik') ||
    sectorId.includes('berber') ||
    sectorId.includes('nail-art')
  ) {
    return 'salon_care';
  }
  if (sectorId.includes('pilates')) return 'fitness_studio';
  if (sectorId.includes('eczane') || sectorId.includes('optik')) return 'pharmacy_optic';
  if (
    sectorId.includes('dis-klinigi') ||
    sectorId.includes('veteriner') ||
    sectorId.includes('diyetisyen') ||
    sectorId.includes('psikolojik')
  ) {
    return 'clinic_health';
  }
  if (
    sectorId.includes('market') ||
    sectorId.includes('nalbur') ||
    sectorId.includes('zuccaciye') ||
    sectorId.includes('petshop') ||
    sectorId.includes('kirtasiye') ||
    sectorId.includes('cicekci') ||
    sectorId.includes('telefon') ||
    sectorId.includes('oto-yedek')
  ) {
    return 'market_grocery';
  }
  if (
    sectorId.includes('butik-giyim') ||
    sectorId.includes('kuyumcu') ||
    sectorId.includes('mobilya')
  ) {
    return 'retail_boutique';
  }
  if (
    sectorId.includes('oto-ekspertiz') ||
    sectorId.includes('lastik') ||
    sectorId.includes('oto-tamir')
  ) {
    return 'auto_workshop';
  }
  if (sectorId.includes('kuru-temizleme')) {
    return 'laundry_craft';
  }
  if (sectorId.includes('kres') || sectorId.includes('parti-cocuk')) {
    return 'education_kids';
  }
  return 'office_agency';
}

/**
 * 5 kademeli (mini / standart / genis / buyuk / flagship) Nano Banana görsel haritası.
 * Yalnızca diskte doğrulanan fotogerçekçi 3D görseller buraya bağlanır;
 * henüz üretilmemiş kademeler `null` kalarak Three.js yedek motorunu devreye alır.
 */
export const SPACE_TIER_IMAGE_MAP: Record<SpaceArchetype, Record<SpaceSizeTier, string | null>> = {
  cafe: {
    mini: '/spaces/cafe-mini.jpg',
    standart: '/spaces/cafe-standart.jpg',
    genis: '/spaces/cafe-genis.jpg',
    buyuk: '/spaces/cafe-buyuk.jpg',
    flagship: '/spaces/cafe-flagship.jpg',
  },
  restaurant: {
    mini: '/spaces/restaurant-mini.jpg',
    standart: '/spaces/restaurant-standart.jpg',
    genis: '/spaces/restaurant-genis.jpg',
    buyuk: '/spaces/restaurant-buyuk.jpg',
    flagship: '/spaces/restaurant-flagship.jpg',
  },
  clinic_health: {
    mini: '/spaces/clinic_health-mini.jpg',
    standart: '/spaces/clinic_health-standart.jpg',
    genis: '/spaces/clinic_health-genis.jpg',
    buyuk: '/spaces/clinic_health-buyuk.jpg',
    flagship: '/spaces/clinic_health-flagship.jpg',
  },
  salon_care: {
    mini: '/spaces/salon_care-mini.jpg',
    standart: '/spaces/salon_care-standart.jpg',
    genis: '/spaces/salon_care-genis.jpg',
    buyuk: '/spaces/salon_care-buyuk.jpg',
    flagship: '/spaces/salon_care-flagship.jpg',
  },
  pharmacy_optic: {
    mini: '/spaces/pharmacy_optic-mini.jpg',
    standart: '/spaces/pharmacy_optic-standart.jpg',
    genis: '/spaces/pharmacy_optic-genis.jpg',
    buyuk: '/spaces/pharmacy_optic-buyuk.jpg',
    flagship: '/spaces/pharmacy_optic-flagship.jpg',
  },
  retail_boutique: {
    mini: '/spaces/retail_boutique-mini.jpg',
    standart: '/spaces/retail_boutique-standart.jpg',
    genis: '/spaces/retail_boutique-genis.jpg',
    buyuk: '/spaces/retail_boutique-buyuk.jpg',
    flagship: '/spaces/retail_boutique-flagship.jpg',
  },
  market_grocery: {
    mini: '/spaces/market_grocery-mini.jpg',
    standart: '/spaces/market_grocery-standart.jpg',
    genis: '/spaces/market_grocery-genis.jpg',
    buyuk: '/spaces/market_grocery-buyuk.jpg',
    flagship: '/spaces/market_grocery-flagship.jpg',
  },
  auto_workshop: {
    mini: '/spaces/auto_workshop-mini.jpg',
    standart: '/spaces/auto_workshop-standart.jpg',
    genis: '/spaces/auto_workshop-genis.jpg',
    buyuk: '/spaces/auto_workshop-buyuk.jpg',
    flagship: '/spaces/auto_workshop-flagship.jpg',
  },
  auto_wash: {
    mini: '/spaces/auto_wash-mini.jpg',
    standart: '/spaces/auto_wash-standart.jpg',
    genis: '/spaces/auto_wash-genis.jpg',
    buyuk: '/spaces/auto_wash-buyuk.jpg',
    flagship: '/spaces/auto_wash-flagship.jpg',
  },
  fitness_studio: {
    mini: '/spaces/fitness_studio-mini.jpg',
    standart: '/spaces/fitness_studio-standart.jpg',
    genis: '/spaces/fitness_studio-genis.jpg',
    buyuk: '/spaces/fitness_studio-buyuk.jpg',
    flagship: '/spaces/fitness_studio-flagship.jpg',
  },
  laundry_craft: {
    mini: '/spaces/laundry_craft-mini.jpg',
    standart: '/spaces/laundry_craft-standart.jpg',
    genis: '/spaces/laundry_craft-genis.jpg',
    buyuk: '/spaces/laundry_craft-buyuk.jpg',
    flagship: '/spaces/laundry_craft-flagship.jpg',
  },
  education_kids: {
    mini: '/spaces/education_kids-mini.jpg',
    standart: '/spaces/education_kids-standart.jpg',
    genis: '/spaces/education_kids-genis.jpg',
    buyuk: null,
    flagship: null,
  },
  office_agency: {
    mini: null,
    standart: null,
    genis: null,
    buyuk: null,
    flagship: null,
  },
};

export function resolveSpaceVisual(
  sectorId: string,
  categoryGroup: string,
  m2: number,
): SpaceVisualResolution {
  const effectiveM2 = Math.max(20, m2);
  const archetype = getSpaceArchetype(sectorId, categoryGroup);
  const sizeTier = resolveSpaceSizeTier(effectiveM2);
  let actualUnitCount = 1;

  if (archetype === 'clinic_health') {
    actualUnitCount = Math.max(1, Math.floor((effectiveM2 - 40) / 35));
  } else if (archetype === 'auto_workshop' || archetype === 'auto_wash') {
    actualUnitCount = Math.max(1, Math.floor((effectiveM2 - 20) / 35));
  } else if (archetype === 'salon_care') {
    actualUnitCount = Math.max(2, Math.floor((effectiveM2 - 15) / 12));
  } else if (archetype === 'fitness_studio') {
    actualUnitCount = Math.max(2, Math.floor((effectiveM2 - 20) / 8));
  } else if (archetype === 'restaurant') {
    actualUnitCount = Math.max(3, Math.floor((effectiveM2 - 30) / 6));
  } else if (archetype === 'cafe') {
    actualUnitCount = Math.max(2, Math.floor((effectiveM2 - 20) / 5));
  } else if (archetype === 'market_grocery') {
    actualUnitCount = Math.max(2, Math.floor((effectiveM2 - 15) / 10));
  } else if (archetype === 'retail_boutique' || archetype === 'pharmacy_optic') {
    actualUnitCount = Math.max(1, Math.floor((effectiveM2 - 15) / 15));
  } else if (archetype === 'education_kids') {
    actualUnitCount = Math.max(1, Math.floor((effectiveM2 - 20) / 20));
  } else if (archetype === 'laundry_craft') {
    actualUnitCount = Math.max(1, Math.floor((effectiveM2 - 10) / 20));
  } else {
    actualUnitCount = Math.max(1, Math.floor((effectiveM2 - 15) / 12));
  }

  const isAuto = archetype === 'auto_workshop' || archetype === 'auto_wash';

  const capacityText = isAuto
    ? `${actualUnitCount} Araç Peronu${effectiveM2 >= 110 ? ' + Bekleme' : ''}`
    : archetype === 'market_grocery'
    ? `${actualUnitCount} Reyon Koridoru + Kasa`
    : archetype === 'retail_boutique'
    ? `${actualUnitCount} Reyon + Kasa`
    : archetype === 'pharmacy_optic'
    ? `${actualUnitCount} Vitrin / Reyon + Banko`
    : archetype === 'salon_care'
    ? `${actualUnitCount} Koltuk / İstasyon`
    : archetype === 'clinic_health'
    ? `${actualUnitCount} Muayene Ünitesi`
    : archetype === 'fitness_studio'
    ? `${actualUnitCount} Reformer / Mat`
    : archetype === 'laundry_craft'
    ? `${actualUnitCount} İş İstasyonu`
    : archetype === 'education_kids'
    ? `${actualUnitCount} Sınıf / Masa Alanı`
    : archetype === 'restaurant'
    ? `${actualUnitCount} Masa / ${actualUnitCount * 4} Kişi`
    : archetype === 'cafe'
    ? `${actualUnitCount} Masa / ${actualUnitCount * 3} Kişi`
    : `${actualUnitCount} Çalışma Masası`;

  const approxW = Math.round(Math.sqrt(effectiveM2 * 1.15) * 10) / 10;
  const approxD = Math.round((effectiveM2 / approxW) * 10) / 10;

  return {
    archetype,
    sizeTier,
    tierLabel: SPACE_SIZE_TIER_LABELS[sizeTier],
    imageSrc: SPACE_TIER_IMAGE_MAP[archetype][sizeTier],
    plannedAssetPath: `/spaces/${archetype}-${sizeTier}.jpg`,
    hasWc: effectiveM2 >= 50,
    actualUnitCount,
    capacityText,
    approxW,
    approxD,
  };
}
