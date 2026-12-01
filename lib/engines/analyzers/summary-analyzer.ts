import type { Recommendation, ConfidenceLabel } from '@/types';

const REC_LABEL: Record<Recommendation, string> = {
  buy: 'HEMEN DEĞERLENDİR',
  'good-deal': 'GÜÇLÜ FIRSAT',
  negotiate: 'PAZARLIK YAPILABİLİR',
  wait: 'BEKLE / TAKİP ET',
  avoid: 'DİKKAT / UZAK DUR',
};

const CONFIDENCE_LABELS: Record<ConfidenceLabel, string> = {
  'very-high': 'Çok Yüksek',
  high: 'Yüksek',
  medium: 'Orta',
  low: 'Düşük',
};

export interface SummaryInput {
  priceVsMarketPct: number;
  sellerScore: number;
  recommendation: Recommendation;
  riskLevel: string;
}

export function confidenceLabelFromScore(score: number): ConfidenceLabel {
  if (score >= 80) return 'very-high';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

export function confidenceLabelToString(label: ConfidenceLabel): string {
  return CONFIDENCE_LABELS[label];
}

export function recommendationLabel(rec: Recommendation): string {
  return REC_LABEL[rec];
}

export function generateAISummary(input: SummaryInput): string {
  const sentences: string[] = [];

  if (input.priceVsMarketPct !== 0) {
    const direction = input.priceVsMarketPct < 0 ? 'altında' : 'üzerinde';
    sentences.push(
      `Fiyat piyasa ortalamasının %${Math.abs(input.priceVsMarketPct).toFixed(0)} ${direction}.`,
    );
  } else {
    sentences.push('Fiyat piyasa ortalaması seviyesinde.');
  }

  if (input.sellerScore >= 65) {
    sentences.push('Satıcı profili yüksek güvenilirlik sunuyor.');
  } else if (input.sellerScore >= 40) {
    sentences.push('Satıcı profili standart güvenilirlik seviyesinde.');
  } else {
    sentences.push('Satıcı güvenilirlik skoru düşük — dikkatli olunması önerilir.');
  }

  sentences.push(`Önerilen aksiyon: ${REC_LABEL[input.recommendation]}.`);

  return sentences.slice(0, 3).join(' ');
}
