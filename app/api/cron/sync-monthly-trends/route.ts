import { NextRequest, NextResponse } from 'next/server';
import { scanAndEnqueueGlobalTrends, getTrendEditionOverview } from '@/features/trend-ideas/services/trend-ideas.service';

/**
 * Otomatik Aylık Trend Eşitleme Cron Uç Noktası
 * Cron Zamanlaması: Her ayın 1'inde saat 00:00 (0 0 1 * *)
 * Görevi: Avrupa ve dünya trend radarlarını tarar, yeni fizibilite modellerini taslak havuzuna alır
 * ve admin onay paneline bildirim kuyruğu oluşturur.
 */
export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    // Eğer CRON_SECRET ayarlanmışsa doğrula
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
    }

    const scanResult = await scanAndEnqueueGlobalTrends();
    const overview = await getTrendEditionOverview();

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      job: 'monthly-trend-radar-sync',
      message: `Aylık trend taraması başarıyla tamamlandı. ${scanResult.added} yeni taslak eklendi.`,
      result: scanResult,
      overview,
    });
  } catch (error) {
    console.error('[CRON sync-monthly-trends]', error);
    return NextResponse.json(
      { success: false, error: 'Aylık senkronizasyon hatası' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
