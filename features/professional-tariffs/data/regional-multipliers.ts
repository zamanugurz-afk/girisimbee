import type { RegionalTariffMultiplier } from '../types/professional-tariffs.types';

// Türkiye İlçe ve İllere Göre Mesleki Hizmet Ücreti Katsayıları
export const METROPOL_PREMIUM_DISTRICTS: Record<string, string[]> = {
  İstanbul: ['Kadıköy', 'Beşiktaş', 'Sarıyer', 'Şişli', 'Bakırköy', 'Ataşehir', 'Üsküdar', 'Beyoğlu', 'Maltepe'],
  Ankara: ['Çankaya', 'Gölbaşı', 'Yenimahalle'],
  İzmir: ['Konak', 'Karşıyaka', 'Bornova', 'Çeşme', 'Urla'],
  Muğla: ['Bodrum', 'Fethiye', 'Marmaris'],
  Antalya: ['Muratpaşa', 'Konyaaltı', 'Kaş', 'Alanya'],
  Bursa: ['Nilüfer'],
};

export const METROPOL_STANDARD_DISTRICTS: Record<string, string[]> = {
  İstanbul: ['Kartal', 'Pendik', 'Ümraniye', 'Beylikdüzü', 'Başakşehir', 'Eyüpsultan', 'Fatih', 'Zeytinburnu', 'Kağıthane'],
  Ankara: ['Keçiören', 'Etimesgut', 'Mamak', 'Altındağ'],
  İzmir: ['Buca', 'Bayraklı', 'Gaziemir', 'Balçova', 'Çiğli'],
  Bursa: ['Osmangazi', 'Yıldırım'],
  Kocaeli: ['İzmit', 'Gebze'],
  Antalya: ['Kepez', 'Manavgat'],
  Eskişehir: ['Tepebaşı', 'Odunpazarı'],
  Gaziantep: ['Şehitkamil', 'Şahinbey'],
};

export const REGIONAL_TIER_CONFIG: Record<string, number> = {
  'Metropol Lüks': 1.30,
  'Metropol Standart': 1.18,
  'Büyükşehir Gelişmiş': 1.08,
  'Anadolu Merkez': 1.00,
  'Yerel İlçe': 0.92,
};

export function getRegionalTariffMultiplier(city: string, district?: string): RegionalTariffMultiplier {
  const normCity = (city || 'İstanbul').trim();
  const normDist = (district || 'Kadıköy').trim();

  // 1. Metropol Lüks İlçe Kontrolü
  const premiumList = METROPOL_PREMIUM_DISTRICTS[normCity];
  if (premiumList && premiumList.some((d) => d.toLowerCase() === normDist.toLowerCase())) {
    return {
      city: normCity,
      district: normDist,
      multiplier: 1.30,
      tierName: 'Metropol Lüks',
      comment: `${normCity} - ${normDist} yüksek ticari hacim ve uzmanlık yoğunluğu nedeniyle tarife ve piyasa katsayısı +%30 olarak uygulanır.`,
    };
  }

  // 2. Metropol Standart İlçe Kontrolü
  const standardList = METROPOL_STANDARD_DISTRICTS[normCity];
  if (standardList && standardList.some((d) => d.toLowerCase() === normDist.toLowerCase())) {
    return {
      city: normCity,
      district: normDist,
      multiplier: 1.18,
      tierName: 'Metropol Standart',
      comment: `${normCity} - ${normDist} metropol standart katsayısı (+%18) baz alınmıştır.`,
    };
  }

  // 3. Büyükşehir Kontrolü (İstanbul, Ankara, İzmir, Bursa, Antalya, Kocaeli, Adana vb.)
  const majorMetros = ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Kocaeli', 'Adana', 'Konya', 'Gaziantep', 'Mersin', 'Eskişehir', 'Kayseri', 'Samsun', 'Trabzon', 'Diyarbakır'];
  if (majorMetros.includes(normCity)) {
    return {
      city: normCity,
      district: normDist,
      multiplier: 1.08,
      tierName: 'Büyükşehir Gelişmiş',
      comment: `${normCity} büyükşehir katsayısı (+%8) baz alınmıştır.`,
    };
  }

  // 4. Kırsal / Küçük İlçe Kontrolü
  if (normDist !== 'Merkez' && normDist !== 'all' && normDist !== 'Tümü') {
    return {
      city: normCity,
      district: normDist,
      multiplier: 0.94,
      tierName: 'Yerel İlçe',
      comment: `${normCity} - ${normDist} yerel ilçe katsayısı uygulanır. Yasal asgari taban ücret korunur.`,
    };
  }

  // 5. Standart Anadolu Merkez
  return {
    city: normCity,
    district: normDist || 'Merkez',
    multiplier: 1.00,
    tierName: 'Anadolu Merkez',
    comment: `${normCity} standart Türkiye referans tarife katsayısı (%100 baz) uygulanır.`,
  };
}
