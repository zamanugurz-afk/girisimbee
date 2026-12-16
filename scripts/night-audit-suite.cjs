const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';
const AUDIT_DIR = path.join(ARTIFACTS_DIR, 'night_audit');

if (!fs.existsSync(AUDIT_DIR)) {
  fs.mkdirSync(AUDIT_DIR, { recursive: true });
}

(async () => {
  console.log('=== GİRİŞİMBEE GECE DENETİMİ BAŞLADI ===');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  const auditLog = {
    errors: [],
    pagesChecked: [],
    overflows: [],
    cockpitSteps: {}
  };

  page.on('pageerror', err => {
    console.error('[BROWSER EXCEPTION]', err.message);
    auditLog.errors.push({ type: 'pageerror', message: err.message, url: page.url() });
  });

  page.on('console', msg => {
    if (msg.type() === 'error' && !msg.text().includes('favicon')) {
      console.log('[BROWSER CONSOLE ERROR]', msg.text());
      auditLog.errors.push({ type: 'console_error', text: msg.text(), url: page.url() });
    }
  });

  // Helper function to check horizontal overflow
  async function checkHorizontalOverflow(pageName) {
    const hasOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    if (hasOverflow) {
      const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
      console.warn(`[HORIZONTAL OVERFLOW] ${pageName}: scrollWidth=${scrollW}px > window=${1440}px`);
      auditLog.overflows.push({ page: pageName, scrollWidth: scrollW });
    }
  }

  try {
    // -------------------------------------------------------------
    // 1. ANA SAYFA & KOKPİT DENETİMİ
    // -------------------------------------------------------------
    console.log('\n--- 1. Ana Sayfa & Kokpit Sekmeleri ---');
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Dismiss cookie banner
    try {
      const rejectBtn = await page.$('button:has-text("Reddet")');
      if (rejectBtn) {
        await rejectBtn.click();
        console.log('Çerez bildirimi kapatıldı.');
      }
    } catch (e) {}

    await checkHorizontalOverflow('Home - Top');
    await page.screenshot({ path: path.join(AUDIT_DIR, '01_home_hero.png'), clip: { x: 0, y: 0, width: 1440, height: 900 } });

    // Scroll to cockpit
    await page.evaluate(() => {
      const el = document.querySelector('#assistant-section, [data-cockpit-container]');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await page.waitForTimeout(600);

    // Cockpit Tab 1: Lokasyon Radarı
    console.log('Denetleniyor: Lokasyon Radarı Sekmesi');
    const tab1 = await page.$('button:has-text("Lokasyon Radarı")');
    if (tab1) await tab1.click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(AUDIT_DIR, '02_cockpit_radar.png') });

    // Cockpit Tab 2: İş Kurma Asistanı (Tüm 7 Adım)
    console.log('Denetleniyor: İş Kurma Asistanı (7 Adım)');
    const tab2 = await page.$('button:has-text("İş Kurma Asistanı")');
    if (tab2) await tab2.click();
    await page.waitForTimeout(800);

    // Check each of the 7 steps in Business Setup Assistant
    const stepLabels = [
      'Sektör & Meslek',
      'Mekan & Kira',
      'Demirbaş & Donanım',
      'İlk Stok & Emtia',
      'Şirket & Ruhsat',
      'Fizibilite & Giderler',
      'Gelir & Ciro Modeli'
    ];

    for (let stepIdx = 0; stepIdx < stepLabels.length; stepIdx++) {
      const label = stepLabels[stepIdx];
      const stepBtn = await page.$(`#assistant-section button:has-text("${label}")`);
      if (stepBtn) {
        await stepBtn.click();
        await page.waitForTimeout(600);
        const fileName = `03_cockpit_assistant_step_${stepIdx + 1}.png`;
        await page.screenshot({ path: path.join(AUDIT_DIR, fileName) });
        console.log(`✓ Adım ${stepIdx + 1} (${label}) kaydedildi: ${fileName}`);
        auditLog.cockpitSteps[`step_${stepIdx + 1}`] = 'OK';
      }
    }

    // Cockpit Tab 3: Resmi Başvuru
    console.log('Denetleniyor: Resmi Başvuru Sekmesi');
    const tab3 = await page.$('button:has-text("Resmi Başvuru")');
    if (tab3) {
      await tab3.click();
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(AUDIT_DIR, '04_cockpit_legal.png') });
    }

    // Cockpit Tab 4: Hibe & Teşvik Radarı
    console.log('Denetleniyor: Hibe & Teşvik Radarı');
    const tab4 = await page.$('button:has-text("Hibe & Teşvik Radarı")');
    if (tab4) {
      await tab4.click();
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(AUDIT_DIR, '05_cockpit_grants.png') });
    }

    // Trend İş Fikirleri & Vitrin
    console.log('Denetleniyor: Trend İş Fikirleri & Vitrin');
    await page.evaluate(() => window.scrollBy(0, 800));
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(AUDIT_DIR, '06_home_trend_ideas.png') });

    await page.evaluate(() => window.scrollBy(0, 900));
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(AUDIT_DIR, '07_home_showcase_listings.png') });

    // Footer
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(AUDIT_DIR, '08_home_footer.png') });

    // -------------------------------------------------------------
    // 2. KEŞFET SAYFASI (/kesfet)
    // -------------------------------------------------------------
    console.log('\n--- 2. Keşfet Sayfası (/kesfet) ---');
    await page.goto('http://localhost:3000/kesfet', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await checkHorizontalOverflow('/kesfet');
    await page.screenshot({ path: path.join(AUDIT_DIR, '09_kesfet.png') });

    // -------------------------------------------------------------
    // 3. KATEGORİ PAZAR YERLERİ
    // -------------------------------------------------------------
    const categoriesToTest = [
      { slug: 'yatirim-ara', name: 'Yatırım Arayan Girişimler' },
      { slug: 'yatirimci', name: 'Melek Yatırımcılar' },
      { slug: 'ortaklik', name: 'Girişim Ortaklığı' },
      { slug: 'is-bul', name: 'İş Arayanlar (Adaylar)' },
      { slug: 'ise-al', name: 'İşe Alım (İşverenler)' },
      { slug: 'bayilik-ver', name: 'Bayilik Verenler' },
      { slug: 'isletme-devret', name: 'İşletme Devredenler' },
      { slug: 'dijital-ai', name: 'Dijital & AI Çözümler' }
    ];

    console.log('\n--- 3. Kategori Sayfaları & Süper Vitrin İzolasyonu ---');
    for (const cat of categoriesToTest) {
      const catUrl = `http://localhost:3000/kategori/${cat.slug}`;
      await page.goto(catUrl, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(1200);
      await checkHorizontalOverflow(`/kategori/${cat.slug}`);
      await page.screenshot({ path: path.join(AUDIT_DIR, `10_cat_${cat.slug}.png`) });
      console.log(`✓ Kategori kaydedildi: ${cat.slug}`);
    }

    // -------------------------------------------------------------
    // 4. İLAN OLUŞTURMA SİHİRBAZI (/ilan/olustur)
    // -------------------------------------------------------------
    console.log('\n--- 4. İlan Oluşturma Sihirbazı (/ilan/olustur) ---');
    await page.goto('http://localhost:3000/ilan/olustur', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await checkHorizontalOverflow('/ilan/olustur');
    await page.screenshot({ path: path.join(AUDIT_DIR, '11_ilan_olustur_step1.png') });

    // -------------------------------------------------------------
    // 5. AUTH SAYFALARI (/giris, /kayit)
    // -------------------------------------------------------------
    console.log('\n--- 5. Kimlik Doğrulama Sayfaları ---');
    await page.goto('http://localhost:3000/giris', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    await checkHorizontalOverflow('/giris');
    await page.screenshot({ path: path.join(AUDIT_DIR, '12_auth_giris.png') });

    await page.goto('http://localhost:3000/kayit', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    await checkHorizontalOverflow('/kayit');
    await page.screenshot({ path: path.join(AUDIT_DIR, '13_auth_kayit.png') });

    // -------------------------------------------------------------
    // 6. ADMİN HESAPLAMALAR SAYFASI (/admin/hesaplamalar)
    // -------------------------------------------------------------
    console.log('\n--- 6. Admin Hesaplamalar Raporu (/admin/hesaplamalar) ---');
    await page.goto('http://localhost:3000/admin/hesaplamalar', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await checkHorizontalOverflow('/admin/hesaplamalar');
    await page.screenshot({ path: path.join(AUDIT_DIR, '14_admin_hesaplamalar.png') });

    console.log('\n=== TÜM DENETİM ADIMLARI TAMAMLANDI ===');
    console.log('Toplam Hatalar:', auditLog.errors.length);
    console.log('Yatay Taşmalar:', auditLog.overflows.length);

    fs.writeFileSync(path.join(AUDIT_DIR, 'audit_summary.json'), JSON.stringify(auditLog, null, 2), 'utf8');
  } catch (err) {
    console.error('Audit suite encountered error:', err);
  } finally {
    await browser.close();
  }
})();
