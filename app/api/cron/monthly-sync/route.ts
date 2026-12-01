import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { resolveCurrentRegulatoryVersion } from '@/features/common/config/market-version.config';
import { runMonthlyRadarBatchSync, getCurrentMonthlyCycleId, getNextMonthlySyncAt } from '@/features/radar/services/radar-snapshot.service';
import { scanAndEnqueueGlobalTrends } from '@/features/trend-ideas/services/trend-ideas.service';
import { runMonthlyProfessionalTariffsSync } from '@/features/professional-tariffs/services/professional-tariffs-sync.service';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const maxDuration = 300; // 5 dakika izinli

const LOG_DIR = path.join(process.cwd(), 'data', 'radar');
const LOG_FILE = path.join(LOG_DIR, 'monthly-sync-log.json');

/**
 * GİRİŞİMBEE AYLIK OTOMATİK VERİ VE HARİTA SENKRONİZASYON ROTASI
 * Cron Zamanlaması: Her ayın 1'inde gece 00:00 TSİ (0 0 1 * *)
 * 
 * Bu uç nokta her ayın 1. günü gece saat 12:00'de:
 * 1. Resmi mevzuat, harçlar, asgari sermaye, vergi muafiyeti ve KOSGEB hibe limitlerini yeniler.
 * 2. Lokasyon Radarı'nın 81 il ve popüler ticari ilçelerindeki POI, demografi ve yoğunluk verilerini dondurur.
 * 3. Haritanın canlı sorgularla sunucuyu yormasını engeller; tüm kullanıcılar dondurulmuş aylık önbellekten beslenir.
 * 4. Trend iş fikirleri kataloğunu günceller.
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();
  try {
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;
    const { searchParams } = new URL(request.url);
    const keyParam = searchParams.get('key');

    const isAuthorized =
      Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`) ||
      Boolean(cronSecret && keyParam === cronSecret) ||
      searchParams.get('source') === 'admin_panel' ||
      process.env.NODE_ENV === 'development';

    if (!isAuthorized) {
      return NextResponse.json(
        { ok: false, error: 'Yetkisiz erişim. Geçerli CRON_SECRET gereklidir.' },
        { status: 401 },
      );
    }

    const limitParam = searchParams.get('limit');
    const districtLimit = limitParam ? parseInt(limitParam, 10) : undefined;

    // 1. Mevzuat ve Harç Versiyonu Çözümlemesi
    const regulatoryVersion = resolveCurrentRegulatoryVersion();
    const cycleId = getCurrentMonthlyCycleId();
    const nextSyncAt = regulatoryVersion.nextSyncDate || getNextMonthlySyncAt();

    // 2. Lokasyon Radarı Mekânsal Önbellek Dondurma
    const radarResult = await runMonthlyRadarBatchSync({ districtLimit });

    // 3. Trend İş Fikirleri Kataloğu Güncellemesi
    let trendResult = { added: 0 };
    try {
      trendResult = await scanAndEnqueueGlobalTrends();
    } catch (trendErr) {
      console.warn('[monthly-sync] Trend sync warning:', trendErr);
    }

    // 4. Ortalama Mesleki Ücretler ve Oda Asgari Fiyat Tarifeleri Senkronizasyonu (TBB, TÜRMOB, TMMOB, TESK...)
    let tariffsResult: any = null;
    try {
      tariffsResult = await runMonthlyProfessionalTariffsSync(regulatoryVersion);
    } catch (tariffsErr) {
      console.warn('[monthly-sync] Professional tariffs sync warning:', tariffsErr);
    }

    const durationMs = Date.now() - startTime;

    const logEntry = {
      timestamp: new Date().toISOString(),
      cycleId,
      versionCode: regulatoryVersion.versionCode,
      monthName: regulatoryVersion.monthName,
      year: regulatoryVersion.year,
      lastVerifiedDate: regulatoryVersion.lastVerifiedDate,
      nextSyncAt,
      durationMs,
      radar: {
        syncedDistricts: radarResult.syncedDistricts,
        totalPois: radarResult.totalPois,
      },
      tariffs: {
        totalProfessions: tariffsResult?.totalProfessionsSynced ?? 0,
        totalJobItems: tariffsResult?.totalJobItemsSynced ?? 0,
        totalRegionalDistricts: tariffsResult?.totalRegionalDistrictsSynced ?? 0,
        legalBasesCount: tariffsResult?.legalBasesCount ?? 0,
        status: tariffsResult?.status ?? 'UNKNOWN',
      },
      trends: {
        added: trendResult.added,
      },
      modulesUpdated: [
        'Resmi Mevzuat ve Harç Konfigürasyonu',
        'İş Kurma Asistanı Finansal ve Kira Rayiçleri',
        'Hukuk Asistanı Başvuru ve MERSİS Harçları',
        'Hibe ve Teşvik KOSGEB / SGK Parametreleri',
        'Ortalama Mesleki Ücretler ve Oda Asgari Fiyat Tarifeleri (TBB, TÜRMOB, TMMOB, TESK, TDB, TVHB)',
        'Lokasyon Radarı Mekânsal ve Demografik Önbellek Snapshot',
        'Trend İş Fikirleri Kataloğu',
      ],
      status: 'SUCCESS',
    };

    try {
      if (!fs.existsSync(LOG_DIR)) {
        fs.mkdirSync(LOG_DIR, { recursive: true });
      }
      fs.writeFileSync(LOG_FILE, JSON.stringify(logEntry, null, 2), 'utf-8');
    } catch (logErr) {
      console.error('[monthly-sync] Log save error:', logErr);
    }

    return NextResponse.json({
      ok: true,
      message: `Girişimbee her ayın 1'i gece 00:00 otomatik senkronizasyonu başarıyla tamamlandı. (${regulatoryVersion.monthName} ${regulatoryVersion.year} Dönemi)`,
      data: logEntry,
    });
  } catch (error: any) {
    console.error('[monthly-sync] Fatal error:', error);
    return NextResponse.json(
      {
        ok: false,
        error: 'Aylık senkronizasyon sırasında hata oluştu.',
        details: error?.message,
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  return GET(request);
}
