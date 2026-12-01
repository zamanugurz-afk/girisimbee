import { describe, it, expect } from 'vitest';
import { BUSINESS_SETUP_TEMPLATES } from '@/features/business-setup/data/business-setup-templates';
import { ALL_LEGAL_ROADMAPS } from '@/features/legal-assistant/data/legal-application-roadmap';
import { ALL_SECTOR_INCENTIVE_PROFILES } from '@/features/grants-incentives/data/grants-incentives-data';
import { RADAR_CATEGORIES } from '@/features/radar/config/radar.config';
import { PROFESSION_TARIFFS_CATALOG } from '@/features/professional-tariffs/data/profession-tariff-catalog';
import {
  BUSINESS_SECTOR_TO_RADAR_CATEGORY,
  RADAR_CATEGORY_TO_BUSINESS_SECTOR,
  BUSINESS_SECTOR_TO_TARIFF_PROFESSION,
  mapBusinessSectorToRadarCategory,
  mapRadarCategoryToBusinessSector,
  mapBusinessSectorToTariffProfession,
} from '@/features/common/cockpit-sector-sync';

describe('Cockpit Cross-Tab Sector & Profession Synchronization Contract', () => {
  it('ensures all 55 İş Kurma Asistanı sectors exist in Resmi Başvuru Süreci and Hibe ve Teşvik Radarı', () => {
    const legalIds = new Set(ALL_LEGAL_ROADMAPS.map((r) => r.sectorId));
    const grantIds = new Set(ALL_SECTOR_INCENTIVE_PROFILES.map((g) => g.sectorId));

    expect(BUSINESS_SETUP_TEMPLATES.length).toBeGreaterThanOrEqual(55);

    for (const tpl of BUSINESS_SETUP_TEMPLATES) {
      expect(legalIds.has(tpl.id), `Missing in Legal Roadmaps: ${tpl.id}`).toBe(true);
      expect(grantIds.has(tpl.id), `Missing in Grants Incentives: ${tpl.id}`).toBe(true);
    }
  });

  it('maps every single İş Kurma Asistanı sector to a valid Lokasyon Radarı category', () => {
    const validRadarKeys = new Set(Object.keys(RADAR_CATEGORIES));

    for (const tpl of BUSINESS_SETUP_TEMPLATES) {
      const radarKey = mapBusinessSectorToRadarCategory(tpl.id);
      expect(radarKey, `Unmapped radar key for sector: ${tpl.id}`).not.toBeNull();
      expect(validRadarKeys.has(radarKey!), `Invalid radar key "${radarKey}" for sector: ${tpl.id}`).toBe(true);
    }

    expect(Object.keys(BUSINESS_SECTOR_TO_RADAR_CATEGORY).length).toBe(BUSINESS_SETUP_TEMPLATES.length);
  });

  it('maps reverse Lokasyon Radarı selections back to valid İş Kurma Asistanı sectors', () => {
    const validBizIds = new Set(BUSINESS_SETUP_TEMPLATES.map((t) => t.id));

    for (const [radarKey, bizId] of Object.entries(RADAR_CATEGORY_TO_BUSINESS_SECTOR)) {
      expect(RADAR_CATEGORIES[radarKey], `Unknown radar key: ${radarKey}`).toBeDefined();
      expect(validBizIds.has(bizId!), `Invalid business sector "${bizId}" for radar key: ${radarKey}`).toBe(true);
      expect(mapRadarCategoryToBusinessSector(radarKey as any)).toBe(bizId);
    }
  });

  it('maps matching İş Kurma Asistanı sectors to valid Kokpit 2 (Tarife / Referans / Teklif) profession IDs', () => {
    const validTariffProfessions = new Set(PROFESSION_TARIFFS_CATALOG.map((p) => p.id));

    for (const [sectorId, profId] of Object.entries(BUSINESS_SECTOR_TO_TARIFF_PROFESSION)) {
      expect(validTariffProfessions.has(profId), `Invalid tariff profession "${profId}" for sector: ${sectorId}`).toBe(true);
      expect(mapBusinessSectorToTariffProfession(sectorId)).toBe(profId);
    }

    expect(mapBusinessSectorToTariffProfession('hukuk-burosu')).toBe('avukat');
    expect(mapBusinessSectorToTariffProfession('muhasebe-smmm')).toBe('smmm');
    expect(mapBusinessSectorToTariffProfession('mimarlik-muhendislik')).toBe('mimar');
  });
});
