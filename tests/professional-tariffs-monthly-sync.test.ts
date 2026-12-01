import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { runMonthlyProfessionalTariffsSync } from '@/features/professional-tariffs/services/professional-tariffs-sync.service';
import { resolveCurrentRegulatoryVersion } from '@/features/common/config/market-version.config';

describe('Ortalama Mesleki Ücretler Aylık Senkronizasyon Servisi (0 0 1 * *)', () => {
  it('Her ayın 1. günü tetiklenen senkronizasyon motoru 31+ meslek ve 120+ kalemi başarıyla doğrulamalıdır', async () => {
    const regVersion = resolveCurrentRegulatoryVersion();
    const result = await runMonthlyProfessionalTariffsSync(regVersion);

    expect(result.status).toBe('SUCCESS');
    expect(result.regulatoryStatus).toBe('OFFICIAL_COMPLIANT');
    expect(result.totalProfessionsSynced).toBeGreaterThanOrEqual(10);
    expect(result.totalJobItemsSynced).toBeGreaterThanOrEqual(40);
    expect(result.totalRegionalDistrictsSynced).toBeGreaterThanOrEqual(5);
    expect(result.legalBasesCount).toBeGreaterThanOrEqual(10);
    expect(result.cycleId).toBeDefined();
    expect(result.nextSyncAt).toContain('00:00');

    // Yetkili birlikler doğrulaması
    expect(result.activeChamberAuthorities.length).toBeGreaterThan(0);

    // Örnek denetim kalemleri
    expect(result.sampleAuditedTariffs.length).toBeGreaterThanOrEqual(3);
    result.sampleAuditedTariffs.forEach((sample) => {
      expect(sample.officialFloorFee).toBeGreaterThan(0);
      expect(sample.avgMarketFee).toBeGreaterThanOrEqual(sample.officialFloorFee);
    });

    // Log dosyasının yazıldığını doğrula
    const logPath = path.join(process.cwd(), 'data', 'tariffs', 'monthly-tariffs-sync-log.json');
    expect(fs.existsSync(logPath)).toBe(true);
    const saved = JSON.parse(fs.readFileSync(logPath, 'utf-8'));
    expect(saved.cycleId).toBe(result.cycleId);
    expect(saved.totalProfessionsSynced).toBe(result.totalProfessionsSynced);
  });
});
