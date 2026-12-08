import { describe, it, expect } from 'vitest';
import { BUSINESS_SETUP_TEMPLATES } from '@/features/business-setup/data/business-setup-templates';
import {
  SECTOR_COMPANY_RULES,
  resolveSectorCompanyRules,
  resolveEffectiveStatutoryCapital,
} from '@/features/common/company-entity-type';

describe('55-Sector Company Entity Eligibility Rules (Şahıs / Limited / Anonim)', () => {
  it('defines explicit eligibility rules for all 55 business setup sectors', () => {
    expect(BUSINESS_SETUP_TEMPLATES).toHaveLength(55);
    BUSINESS_SETUP_TEMPLATES.forEach((tpl) => {
      const rule = SECTOR_COMPANY_RULES[tpl.id];
      expect(rule, `Missing rule for sector ${tpl.id}`).toBeDefined();
      expect(rule.allowed.length).toBeGreaterThanOrEqual(1);
      expect(rule.allowed).toContain(rule.recommended);
      expect(rule.reason.trim().length).toBeGreaterThan(10);
    });
  });

  it('restricts Eczane and Hukuk Bürosu strictly to Şahıs (disables Limited and Anonim)', () => {
    for (const id of ['eczane-medikal', 'hukuk-burosu']) {
      const rule = resolveSectorCompanyRules(id);
      expect(rule.allowed).toEqual(['sahis']);
      expect(rule.recommended).toBe('sahis');
    }
  });

  it('restricts regulated corporate sectors (Seyahat Acentesi, Sigorta, Oto Ekspertiz, Kuyumcu) to Limited/Anonim', () => {
    for (const id of [
      'turizm-seyahat-acentesi',
      'sigorta-acentesi',
      'oto-ekspertiz',
      'kuyumcu-sarraf',
      'surucu-kursu',
      'kres-gunduz-bakimevi',
      'oto-kiralama-rentacar',
    ]) {
      const rule = resolveSectorCompanyRules(id);
      expect(rule.allowed).toEqual(['limited', 'anonim']);
      expect(rule.allowed).not.toContain('sahis');
      expect(rule.recommended).toBe('limited');
    }
  });

  it('computes effective statutory capital accurately per company type', () => {
    expect(resolveEffectiveStatutoryCapital(50000, 'sahis')).toBe(0);
    expect(resolveEffectiveStatutoryCapital(50000, 'limited')).toBe(50000);
    expect(resolveEffectiveStatutoryCapital(50000, 'anonim')).toBe(250000);
    // Special regulated high capital (>50K) is preserved
    expect(resolveEffectiveStatutoryCapital(500000, 'limited')).toBe(500000);
    expect(resolveEffectiveStatutoryCapital(500000, 'anonim')).toBe(500000);
  });
});
