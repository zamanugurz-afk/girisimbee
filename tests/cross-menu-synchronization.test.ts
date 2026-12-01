import { describe, it, expect } from 'vitest';
import {
  mapRadarCategoryToMasterSectorId,
  mapMasterSectorIdToRadarCategory,
  mapProfessionToMasterSectorId,
  mapMasterSectorIdToProfession,
  mapRadarCategoryToProfession,
} from '@/features/common/lib/cockpit-sync-bridge';

describe('Cross-Menu Synchronization Bridge', () => {
  describe('Radar Category to Master Sector mapping', () => {
    it('correctly maps hairdresser to kuafor-guzellik', () => {
      expect(mapRadarCategoryToMasterSectorId('hairdresser')).toBe('kuafor-guzellik');
    });

    it('correctly maps pet_shop to veteriner-klinigi', () => {
      expect(mapRadarCategoryToMasterSectorId('pet_shop')).toBe('veteriner-klinigi');
    });

    it('correctly maps real_estate to emlak-gayrimenkul', () => {
      expect(mapRadarCategoryToMasterSectorId('real_estate')).toBe('emlak-gayrimenkul');
    });

    it('correctly maps software_agency to yazilim-ajans', () => {
      expect(mapRadarCategoryToMasterSectorId('software_agency')).toBe('yazilim-ajans');
    });

    it('correctly maps law_firm to hukuk-burosu', () => {
      expect(mapRadarCategoryToMasterSectorId('law_firm')).toBe('hukuk-burosu');
    });

    it('correctly maps hardware to nalbur-yapi-market', () => {
      expect(mapRadarCategoryToMasterSectorId('hardware')).toBe('nalbur-yapi-market');
    });
  });

  describe('Master Sector to Radar Category mapping', () => {
    it('correctly maps kuafor-guzellik to hairdresser', () => {
      expect(mapMasterSectorIdToRadarCategory('kuafor-guzellik')).toBe('hairdresser');
    });

    it('correctly maps veteriner-klinigi to pet_shop', () => {
      expect(mapMasterSectorIdToRadarCategory('veteriner-klinigi')).toBe('pet_shop');
    });

    it('correctly maps emlak-gayrimenkul to real_estate', () => {
      expect(mapMasterSectorIdToRadarCategory('emlak-gayrimenkul')).toBe('real_estate');
    });

    it('correctly maps yazilim-ajans to software_agency', () => {
      expect(mapMasterSectorIdToRadarCategory('yazilim-ajans')).toBe('software_agency');
    });
  });

  describe('Profession to Master Sector mapping', () => {
    it('correctly maps kuafor to kuafor-guzellik', () => {
      expect(mapProfessionToMasterSectorId('kuafor')).toBe('kuafor-guzellik');
    });

    it('correctly maps avukat to hukuk-burosu', () => {
      expect(mapProfessionToMasterSectorId('avukat')).toBe('hukuk-burosu');
    });

    it('correctly maps smmm to muhasebe-smmm', () => {
      expect(mapProfessionToMasterSectorId('smmm')).toBe('muhasebe-smmm');
    });

    it('correctly maps veteriner to veteriner-klinigi', () => {
      expect(mapProfessionToMasterSectorId('veteriner')).toBe('veteriner-klinigi');
    });

    it('correctly maps tesisatci to nalbur-yapi-market', () => {
      expect(mapProfessionToMasterSectorId('tesisatci')).toBe('nalbur-yapi-market');
    });
  });

  describe('Master Sector to Profession mapping', () => {
    it('correctly maps kuafor-guzellik to kuafor', () => {
      expect(mapMasterSectorIdToProfession('kuafor-guzellik')).toBe('kuafor');
    });

    it('correctly maps hukuk-burosu to avukat', () => {
      expect(mapMasterSectorIdToProfession('hukuk-burosu')).toBe('avukat');
    });

    it('correctly maps muhasebe-smmm to smmm', () => {
      expect(mapMasterSectorIdToProfession('muhasebe-smmm')).toBe('smmm');
    });
  });

  describe('Direct Radar Category to Profession mapping', () => {
    it('maps hairdresser directly to kuafor', () => {
      expect(mapRadarCategoryToProfession('hairdresser')).toBe('kuafor');
    });

    it('maps law_firm directly to avukat', () => {
      expect(mapRadarCategoryToProfession('law_firm')).toBe('avukat');
    });

    it('maps mali_musavir directly to smmm', () => {
      expect(mapRadarCategoryToProfession('mali_musavir')).toBe('smmm');
    });

    it('maps pet_shop directly to veteriner', () => {
      expect(mapRadarCategoryToProfession('pet_shop')).toBe('veteriner');
    });

    it('maps hardware directly to tesisatci', () => {
      expect(mapRadarCategoryToProfession('hardware')).toBe('tesisatci');
    });
  });
});
