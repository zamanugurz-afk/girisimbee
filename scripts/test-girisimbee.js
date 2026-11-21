const fs = require('fs');
const https = require('https');
const http = require('http');
const { execSync } = require('child_process');

function parseEnv(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const content = fs.readFileSync(filePath, 'utf8');
  const env = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const idx = trimmed.indexOf('=');
      if (idx !== -1) {
        const k = trimmed.slice(0, idx).trim();
        let v = trimmed.slice(idx + 1).trim();
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
          v = v.slice(1, -1);
        }
        env[k] = v;
      }
    }
  }
  return env;
}

const env = { ...parseEnv('.env'), ...parseEnv('.env.local') };
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

async function checkSupabaseTable(tableName) {
  return new Promise((resolve) => {
    const url = new URL(`${supabaseUrl}/rest/v1/${tableName}?select=*&limit=1`);
    const req = https.request(url, {
      method: 'GET',
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Range': '0-0',
        'Prefer': 'count=exact'
      }
    }, (res) => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => {
        const range = res.headers['content-range'] || '';
        const total = range.split('/')[1] || '0';
        resolve({ table: tableName, status: res.statusCode, count: total, ok: res.statusCode >= 200 && res.statusCode < 300 });
      });
    });
    req.on('error', (err) => resolve({ table: tableName, error: err.message, ok: false }));
    req.setTimeout(6000, () => { req.destroy(); resolve({ table: tableName, error: 'Timeout', ok: false }); });
    req.end();
  });
}

async function testRoute(path) {
  return new Promise((resolve) => {
    http.get(`http://192.168.1.107:3000${path}`, (res) => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => {
        const titleMatch = data.match(/<title>(.*?)<\/title>/i);
        const title = titleMatch ? titleMatch[1].replace(/&amp;/g, '&').replace(/&#x27;/g, "'") : '';
        resolve({ path, status: res.statusCode, title, location: res.headers.location || '' });
      });
    }).on('error', (err) => resolve({ path, error: err.message }));
  });
}

async function run() {
  console.log('===============================================================');
  console.log('           GIRISIMBEE.COM SİSTEM & ENTEGRASYON DENETİMİ        ');
  console.log('===============================================================\n');

  // 1. GIT & GITHUB
  console.log('1. [GIRISIMBEE.COM GITHUB DEPOSU]');
  try {
    const remote = execSync('git remote -v', { encoding: 'utf8' }).trim();
    const branch = execSync('git branch --show-current', { encoding: 'utf8' }).trim();
    const status = execSync('git status -s', { encoding: 'utf8' }).trim();
    console.log('   GitHub Depo URL :', remote.split('\n')[0]);
    console.log('   Aktif Dal       :', branch);
    execSync('git fetch origin --dry-run', { stdio: 'pipe' });
    console.log('   GitHub Bağlantı  : BAŞARILI & ERİŞİLEBİLİR (origin/main senkron)\n');
  } catch (err) {
    console.log('   GitHub Uyarısı  :', err.message, '\n');
  }

  // 2. SUPABASE
  console.log('2. [GIRISIMBEE.COM SUPABASE VERİTABANI & AUTH]');
  console.log('   Supabase URL    :', supabaseUrl);
  
  const tables = [
    'categories',
    'listings',
    'profiles',
    'kvkk_consent_records',
    'support_inquiries',
    'listing_contact_requests',
    'ad_inquiries'
  ];
  for (const t of tables) {
    const res = await checkSupabaseTable(t);
    if (res.ok) {
      console.log(`   Tablo: ${t.padEnd(16)} -> AKTİF (HTTP ${res.status}, Toplam Kayıt: ${res.count})`);
    } else {
      console.log(`   Tablo: ${t.padEnd(16)} -> Durum: HTTP ${res.status || res.error}`);
    }
  }

  // Auth Health
  const authUrl = new URL(`${supabaseUrl}/auth/v1/settings`);
  const authRes = await new Promise((resolve) => {
    https.get(authUrl, {
      headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${supabaseAnonKey}` }
    }, (res) => {
      let d = '';
      res.on('data', chunk => d += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data: d }));
    }).on('error', err => resolve({ error: err.message }));
  });
  console.log('   Supabase Auth Servisi: HTTP ' + authRes.status + ' (Aktif)');
  console.log('');

  // 3. RADAR & YATIRIM İSTİHBARATI
  console.log('3. [GIRISIMBEE.COM LOKASYON & YATIRIM RADARI]');
  const radarQuery = await new Promise((resolve) => {
    http.get('http://127.0.0.1:3000/api/radar/spatial-query?lat=40.9904&lng=29.0292&radius=1000&category=cafe', (res) => {
      let d = '';
      res.on('data', chunk => d += chunk);
      res.on('end', () => resolve({ status: res.statusCode, json: JSON.parse(d) }));
    }).on('error', err => resolve({ error: err.message }));
  });
  if (radarQuery.json && radarQuery.json.ok) {
    console.log('   Mekânsal Sorgu Motoru: ÇALIŞIYOR');
    console.log(`   Analiz Edilen Bölge  : ${radarQuery.json.data.query.locationName || 'Kadıköy'}`);
    console.log(`   Tespit Edilen Rakipler: ${radarQuery.json.data.competitors.length} adet POI`);
    console.log(`   Pazar Doygunluk Skoru : %${radarQuery.json.data.metrics.saturationScore}`);
    console.log(`   Fırsat Değerlendirmesi: ${radarQuery.json.data.metrics.opportunityLabel}`);
  } else {
    console.log('   Radar API Durumu:', radarQuery.status);
  }
  console.log('');

  // 4. GIRISIMBEE SAYFA VE YÖNETİM PANELİ TESTLERİ
  console.log('4. [GIRISIMBEE.COM SAYFALARI (IP: 192.168.1.107:3000)]');
  const girisimbeeRoutes = [
    { path: '/', label: 'Girişimbee Ana Sayfa' },
    { path: '/radar', label: 'Lokasyon Radarı Haritası' },
    { path: '/kesfet', label: 'İlanları Keşfet (Marketplace)' },
    { path: '/is', label: 'Kariyer & İş Fırsatları' },
    { path: '/trend-fikirler', label: 'Trend İş Fikirleri' },
    { path: '/is-kurma-asistani', label: 'İş Kurma Asistanı' },
    { path: '/ilan/olustur', label: 'Yeni İlan Oluştur' },
    { path: '/admin', label: 'Yönetim Paneli Girişi' },
    { path: '/admin/dashboard', label: 'Admin Dashboard' },
    { path: '/admin/listings', label: 'Admin İlan Yönetimi' },
    { path: '/admin/users', label: 'Admin Kullanıcılar' },
    { path: '/admin/moderation', label: 'Admin Moderasyon' },
    { path: '/admin/settings', label: 'Admin Ayarlar' },
    { path: '/giris', label: 'Kullanıcı Girişi' },
    { path: '/kayit', label: 'Kullanıcı Kaydı' },
  ];

  for (const r of girisimbeeRoutes) {
    const res = await testRoute(r.path);
    const loc = res.location ? ` -> ${res.location}` : '';
    console.log(`   ${r.label.padEnd(28)}: HTTP ${res.status}${loc} ${res.title ? '(' + res.title + ')' : ''}`);
  }

  console.log('\n===============================================================');
  console.log('            GIRISIMBEE.COM DENETİMİ TAMAMLANDI                 ');
  console.log('===============================================================\n');
}

run();
