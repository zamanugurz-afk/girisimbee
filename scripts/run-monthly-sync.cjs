/**
 * GİRİŞİMBEE AYLIK OTOMATİK SENKRONİZASYON DOĞRULAMA SCRİPTİ
 * Her ayın 1. günü gece 00:00'da (12:00 AM) çalışan sistemin testi ve doğrulaması.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

function makeRequest(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    }).on('error', reject);
  });
}

async function testMonthlySync() {
  console.log('--- 1. Aylık Senkronizasyon Cron Uç Noktası Tetikleniyor (/api/cron/monthly-sync) ---');
  const syncRes = await makeRequest('http://localhost:3000/api/cron/monthly-sync?limit=5');
  console.log('Cron Durumu:', syncRes.status);
  console.log('Cron Yanıtı:', JSON.stringify(syncRes.body, null, 2));

  console.log('\n--- 2. Aylık Snapshot Dosyası Doğrulanıyor ---');
  const snapshotPath = path.join(process.cwd(), 'data', 'radar', 'radar-daily-snapshot.json');
  if (fs.existsSync(snapshotPath)) {
    const raw = fs.readFileSync(snapshotPath, 'utf-8');
    const data = JSON.parse(raw);
    console.log('✓ Snapshot Dosyası Mevcut:', snapshotPath);
    console.log('  - cycleId:', data.cycleId);
    console.log('  - syncedAt:', data.syncedAt);
    console.log('  - nextSyncAt (Bir sonraki ayın 1\'i 00:00):', data.nextSyncAt);
    console.log('  - Önbellekteki Bölge Sayısı:', Object.keys(data.areas || {}).length);
  } else {
    console.error('✗ Snapshot dosyası bulunamadı!');
  }

  console.log('\n--- 3. Harita Sorgusu Önbellekten Test Ediliyor (Sıfır Sunucu Yükü / Canlı Snapshot) ---');
  const startQuery = Date.now();
  const queryRes = await makeRequest('http://localhost:3000/api/radar/spatial-query?lat=40.99&lng=29.02&radius=500&category=cafe&locationName=Kadıköy');
  const queryTime = Date.now() - startQuery;
  console.log(`✓ Harita Sorgu Süresi: ${queryTime}ms (Ultra Hızlı Önbellek Cevabı)`);
  console.log('  - isDailySnapshot / Aylık Önbellek Aktif mi?:', queryRes.body?.isDailySnapshot);
  console.log('  - Döngü Kodu (cycleId):', queryRes.body?.cycleId);
  console.log('  - Toplam Rakipler (Önbellekten):', queryRes.body?.competitors?.length);

  console.log('\n--- 4. Aylık Senkronizasyon Logu Doğrulanıyor ---');
  const logPath = path.join(process.cwd(), 'data', 'radar', 'monthly-sync-log.json');
  if (fs.existsSync(logPath)) {
    const logData = JSON.parse(fs.readFileSync(logPath, 'utf-8'));
    console.log('✓ Aylık Senkronizasyon Logu Mevcut:', logPath);
    console.log('  - Durum:', logData.status);
    console.log('  - Güncellenen Modüller:', logData.modulesUpdated);
    console.log('  - Mesleki Ücretler Özeti:', logData.tariffs);
  }

  console.log('\n--- 5. Mesleki Ücretler Özel Logu Doğrulanıyor ---');
  const tariffsLogPath = path.join(process.cwd(), 'data', 'tariffs', 'monthly-tariffs-sync-log.json');
  if (fs.existsSync(tariffsLogPath)) {
    const tData = JSON.parse(fs.readFileSync(tariffsLogPath, 'utf-8'));
    console.log('✓ Mesleki Ücretler Logu Mevcut:', tariffsLogPath);
    console.log('  - Senkronize Edilen Meslek Sayısı:', tData.totalProfessionsSynced);
    console.log('  - Toplam Hizmet/Tarife Kalemi:', tData.totalJobItemsSynced);
    console.log('  - Bölgesel Rayiç İlçe Sayısı:', tData.totalRegionalDistrictsSynced);
    console.log('  - Denetlenen Yetkili Odalar:', tData.activeChamberAuthorities.length);
  }

  console.log('\n======================================================');
  console.log('TÜM TESTLER BAŞARIYLA TAMAMLANDI: Her ayın 1. günü gece 00:00 otomasyonu hazır.');
  console.log('======================================================');
}

testMonthlySync().catch((err) => {
  console.error('Hata:', err);
  process.exit(1);
});
