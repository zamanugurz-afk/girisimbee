export type CompanyEntityType = 'sahis' | 'limited' | 'anonim';

export interface CompanyEntityConfig {
  id: CompanyEntityType;
  shortLabel: string;
  label: string;
  minStatutoryCapital: number;
  /** Limited Şirket (1.0x) baz alınarak kuruluş/tescil harç çarpanı */
  legalFeeMultiplier: number;
  /** Limited Şirket (1.0x) baz alınarak aylık SMMM muhasebe ücreti çarpanı */
  accountingMultiplier: number;
  /** 18-29 yaş Genç Girişimci Gelir Vergisi ve Bağ-Kur muafiyeti yalnızca şahıs işletmelerinde geçerlidir */
  youngEntrepreneurEligible: boolean;
  legalRef: string;
  setupDuration: string;
}

export const COMPANY_ENTITY_OPTIONS: readonly CompanyEntityConfig[] = [
  {
    id: 'sahis',
    shortLabel: 'Şahıs',
    label: 'Şahıs Şirketi',
    minStatutoryCapital: 0,
    legalFeeMultiplier: 0.45,
    accountingMultiplier: 0.72,
    youngEntrepreneurEligible: true,
    legalRef: 'Gelir Vergisi Kanunu · Şahıs İşletmesi',
    setupDuration: '1–2 İş Günü',
  },
  {
    id: 'limited',
    shortLabel: 'Limited',
    label: 'Limited Şirket (Ltd.)',
    minStatutoryCapital: 50000,
    legalFeeMultiplier: 1.0,
    accountingMultiplier: 1.0,
    youngEntrepreneurEligible: false,
    legalRef: '6102 Sayılı TTK Md. 580 (Asgari 50.000 ₺)',
    setupDuration: '3–5 İş Günü',
  },
  {
    id: 'anonim',
    shortLabel: 'Anonim',
    label: 'Anonim Şirket (A.Ş.)',
    minStatutoryCapital: 250000,
    legalFeeMultiplier: 1.45,
    accountingMultiplier: 1.35,
    youngEntrepreneurEligible: false,
    legalRef: '6102 Sayılı TTK Md. 332 (Asgari 250.000 ₺)',
    setupDuration: '5–8 İş Günü',
  },
] as const;

export function getCompanyEntityConfig(type: CompanyEntityType = 'limited'): CompanyEntityConfig {
  return COMPANY_ENTITY_OPTIONS.find((item) => item.id === type) ?? COMPANY_ENTITY_OPTIONS[1];
}

/**
 * Sektörel özel sermaye şartı ile TTK şirket türü taban sermayesini birleştirir.
 * Şahıs şirketinde standart 50.000 ₺ Limited tabanı sıfırlanır; özel regüle sektör tabanları (>50.000 ₺) korunur.
 */
export function resolveEffectiveStatutoryCapital(
  sectorStatutoryCapital: number,
  companyType: CompanyEntityType = 'limited',
): number {
  const cfg = getCompanyEntityConfig(companyType);
  if (companyType === 'sahis') {
    return sectorStatutoryCapital > 50000 ? sectorStatutoryCapital : 0;
  }
  return Math.max(sectorStatutoryCapital || 0, cfg.minStatutoryCapital);
}
