import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BUSINESS_SETUP_TEMPLATES } from '@/features/business-setup/data/business-setup-templates';
import {
  BUSINESS_AREA_STEPS,
  SPACE_TIER_IMAGE_MAP,
  findNearestAreaStepIndex,
  resolveSpaceSizeTier,
  resolveSpaceVisual,
} from '@/features/business-setup/data/space-floorplan-catalog';

describe('5-tier space floorplan catalog & 12-stop area scaling', () => {
  it('maps all 55 business setup templates to valid archetypes and 5-tier assets', () => {
    expect(BUSINESS_SETUP_TEMPLATES.length).toBe(55);
    for (const tpl of BUSINESS_SETUP_TEMPLATES) {
      const res = resolveSpaceVisual(tpl.id, tpl.categoryGroup, tpl.defaultM2);
      expect(res.actualUnitCount).toBeGreaterThan(0);
      expect(res.tierLabel.length).toBeGreaterThan(3);
      expect(res.plannedAssetPath).toMatch(/^\/spaces\/[a-z_]+-(mini|standart|genis|buyuk|flagship)\.jpg$/);
    }
  });

  it('resolves size tiers and WC threshold cleanly across all 12 area stops', () => {
    expect(BUSINESS_AREA_STEPS).toEqual([20, 35, 50, 75, 100, 125, 150, 200, 250, 300, 350, 400]);

    expect(resolveSpaceSizeTier(20)).toBe('mini');
    expect(resolveSpaceSizeTier(35)).toBe('mini');
    expect(resolveSpaceSizeTier(50)).toBe('standart');
    expect(resolveSpaceSizeTier(75)).toBe('standart');
    expect(resolveSpaceSizeTier(100)).toBe('standart');
    expect(resolveSpaceSizeTier(125)).toBe('genis');
    expect(resolveSpaceSizeTier(150)).toBe('genis');
    expect(resolveSpaceSizeTier(200)).toBe('buyuk');
    expect(resolveSpaceSizeTier(250)).toBe('buyuk');
    expect(resolveSpaceSizeTier(300)).toBe('flagship');
    expect(resolveSpaceSizeTier(350)).toBe('flagship');
    expect(resolveSpaceSizeTier(400)).toBe('flagship');

    expect(findNearestAreaStepIndex(20)).toBe(0);
    expect(findNearestAreaStepIndex(100)).toBe(4);
    expect(findNearestAreaStepIndex(400)).toBe(11);

    expect(resolveSpaceVisual('kafe-kahve', 'Yeme - İçme', 35).hasWc).toBe(false);
    expect(resolveSpaceVisual('kafe-kahve', 'Yeme - İçme', 50).hasWc).toBe(true);
  });

  it('ensures every configured Nano Banana static image exists in public/', () => {
    const publicDir = path.resolve(process.cwd(), 'public');
    for (const tiers of Object.values(SPACE_TIER_IMAGE_MAP)) {
      for (const src of Object.values(tiers)) {
        if (!src) continue;
        const abs = path.join(publicDir, src.replace(/^\//, ''));
        expect(fs.existsSync(abs), `Missing asset: ${src}`).toBe(true);
      }
    }
  });
});
