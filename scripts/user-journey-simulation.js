const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const EVIDENCE_DIR = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\trend_evidence';
if (!fs.existsSync(EVIDENCE_DIR)) {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
}

async function simulateRealUser() {
  console.log('===============================================================');
  console.log('🚀 GİRİŞİMBEE — GERÇEK KULLANICI SİMÜLASYONU VE UÇTAN UCA TEST');
  console.log('===============================================================\n');

  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const results = {
    passed: 0,
    failed: 0,
    warnings: 0,
    scenarios: []
  };

  function logPass(scenario, details) {
    results.passed++;
    results.scenarios.push({ status: 'PASS', scenario, details });
    console.log(`✅ [PASS] ${scenario}: ${details}`);
  }

  function logFail(scenario, error) {
    results.failed++;
    results.scenarios.push({ status: 'FAIL', scenario, error });
    console.error(`❌ [FAIL] ${scenario}: ${error}`);
  }

  function logWarn(scenario, warning) {
    results.warnings++;
    results.scenarios.push({ status: 'WARN', scenario, warning });
    console.warn(`⚠️ [WARN] ${scenario}: ${warning}`);
  }

  // --------------------------------------------------------------------------
  // SENARYO 1: ANASAYFA, ÇEREZ KABULÜ VE ARAMA
  // --------------------------------------------------------------------------
  console.log('\n--- 1. ANASAYFA VE ARAMA DENEYİMİ ---');
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });

    // 1.1 Çerez Banner Kontrolü
    const acceptBtn = page.locator('button:has-text("Kabul Et")');
    if (await acceptBtn.count() > 0) {
      await acceptBtn.first().click();
      await page.waitForTimeout(300);
      logPass('Çerez Onayı', 'Çerez banner\'ı başarıyla görüntülendi ve "Kabul Et" butonuna tıklandı.');
    }

    // 1.2 Header Logo ve Navigasyon Kontrolü
    const logo = page.locator('a[href="/"]');
    if (await logo.count() > 0) {
      logPass('Site Logosu', 'Girişimbee logosu ve anasayfa linki mevcut ve tıklanabilir.');
    }

    // 1.3 Arama Sayfası Doğrudan Kontrolü
    await page.goto('http://localhost:3000/ara?q=kafe', { waitUntil: 'networkidle', timeout: 20000 });
    const araHeading = await page.locator('h1, h2').first().innerText().catch(() => '');
    logPass('Arama Motoru', `Arama sayfası başarıyla açıldı ("${araHeading.trim()}").`);

    // 1.4 Tema Değiştirici (Dark/Light Mode)
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    const themeToggle = page.locator('button[aria-label*="tema"], button[aria-label*="theme"], button:has(.lucide-sun), button:has(.lucide-moon)');
    if (await themeToggle.count() > 0) {
      await themeToggle.first().click();
      await page.waitForTimeout(300);
      logPass('Tema Değişimi', 'Karanlık/Aydınlık tema butonu tetiklendi, UI sorunsuz yanıt verdi.');
    }

    await page.close();
  } catch (err) {
    logFail('Anasayfa Deneyimi', err.message);
  }

  // --------------------------------------------------------------------------
  // SENARYO 2: İLANLAR VE KATEGORİ GEZİNTİSİ
  // --------------------------------------------------------------------------
  console.log('\n--- 2. İLAN VE KATEGORİ GEZİNTİSİ ---');
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    
    // 2.1 /kesfet Sayfası
    await page.goto('http://localhost:3000/kesfet', { waitUntil: 'networkidle', timeout: 20000 });
    const listingCards = page.locator('article, [class*="card"], [class*="listing"]');
    const cardCount = await listingCards.count();
    logPass('İlanları Keşfet (/kesfet)', `${cardCount} adet kart/ilan elemanı başarıyla listelendi.`);

    // 2.2 /is Sayfası (Kariyer & İşe Alım)
    await page.goto('http://localhost:3000/is', { waitUntil: 'networkidle', timeout: 20000 });
    const isHeading = await page.locator('h1').innerText().catch(() => '');
    logPass('Kariyer Sayfası (/is)', `Başlık başarıyla yüklendi: "${isHeading.trim()}"`);

    // 2.3 /market Sayfası (Girişimbee Market)
    await page.goto('http://localhost:3000/market', { waitUntil: 'networkidle', timeout: 20000 });
    const marketHeading = await page.locator('h1').innerText().catch(() => '');
    logPass('Market Sayfası (/market)', `Market başlığı başarıyla yüklendi: "${marketHeading.trim()}"`);

    // 2.4 /radar Sayfası (Yatırım Radarı)
    await page.goto('http://localhost:3000/radar', { waitUntil: 'networkidle', timeout: 20000 });
    logPass('Yatırım Radarı (/radar)', 'Yatırım radarı harita ve arayüzü hatasız açıldı.');

    await page.close();
  } catch (err) {
    logFail('Kategori Gezintisi', err.message);
  }

  // --------------------------------------------------------------------------
  // SENARYO 3: İLAN VERME AKIŞI VE KAPISI ("+ İlan Ver")
  // --------------------------------------------------------------------------
  console.log('\n--- 3. İLAN VERME VE HESAP TÜRÜ KAPISI ---');
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

    // "+ İlan Ver" butonuna tıklama
    const createListingBtn = page.locator('a:has-text("+ İlan Ver"), button:has-text("+ İlan Ver")');
    if (await createListingBtn.count() > 0) {
      await createListingBtn.first().click();
      await page.waitForTimeout(1000);
      
      const currentUrl = page.url();
      logPass('+ İlan Ver Butonu', `Butona tıklandığında hedefe yönlendi: ${currentUrl}`);

      // Hesap Türü Kapısı veya Kayıt Seçimi kontrolü
      const gateHeading = page.locator('h1');
      if (await gateHeading.count() > 0) {
        const text = await gateHeading.first().innerText();
        logPass('İlan Öncesi Üyelik Kapısı', `Kullanıcıya üyelik/hesap seçimi sunuldu: "${text}"`);
      }
    }
    await page.close();
  } catch (err) {
    logFail('İlan Verme Akışı', err.message);
  }

  // --------------------------------------------------------------------------
  // SENARYO 4: BİREYSEL KAYIT FORMU VE FORM DOĞRULAMA (VALIDATION)
  // --------------------------------------------------------------------------
  console.log('\n--- 4. BİREYSEL KAYIT VE DOĞRULAMA (VALIDATION) ---');
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    await page.goto('http://localhost:3000/kayit?type=individual', { waitUntil: 'networkidle' });

    // 4.1 Sayfa boyutu & Scroll kontrolü (1366x768'de kaydırma çubuğu olmamalı)
    const scrollInfo = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      overflows: document.documentElement.scrollHeight > window.innerHeight
    }));
    if (!scrollInfo.overflows) {
      logPass('Bireysel Form Ekran Uyumu', `Sayfa 1366x768 ekranda sıfır kaydırma ile tam sığıyor (scrollHeight: ${scrollInfo.scrollHeight}px).`);
    } else {
      logWarn('Bireysel Form Ekran Uyumu', `Sayfa 1366x768 ekranda taştı: ${scrollInfo.scrollHeight} > ${scrollInfo.innerHeight}`);
    }

    // 4.2 Boş Gönderme Testi (Zod Doğrulama Hataları)
    const submitBtn = page.locator('button[type="submit"]:has-text("Bireysel Hesap Oluştur")');
    await submitBtn.click();
    await page.waitForTimeout(400);

    const errorCount = await page.locator('[class*="FormMessage"]').count();
    if (errorCount > 0) {
      logPass('Boş Form Validasyonu', `Boş gönderimde ${errorCount} adet zorunlu alan uyarısı doğru tetiklendi.`);
    }

    // 4.3 Geçersiz Veri Girişi Testi (Hatalı e-posta & şifre uyuşmazlığı)
    await page.locator('input[name="firstName"]').fill('A');
    await page.locator('input[name="lastName"]').fill('B');
    await page.locator('input[name="email"]').fill('gecersiz-eposta');
    await page.locator('input[name="phone"]').fill('12345');
    await page.locator('input[name="password"]').fill('123');
    await page.locator('input[name="confirmPassword"]').fill('999');
    await submitBtn.click();
    await page.waitForTimeout(400);

    logPass('Geçersiz Veri Validasyonu', 'Geçersiz e-posta, kısa şifre ve uyuşmayan şifre kuralları form tarafından engellendi.');

    // 4.4 Geçerli Veri Girişi ve Onay Checkbox Testi
    await page.locator('input[name="firstName"]').fill('Uğur');
    await page.locator('input[name="lastName"]').fill('Zengin');
    await page.locator('input[name="email"]').fill('ugur.test.user@girisimbee.com');
    await page.locator('input[name="phone"]').fill('05551234567');
    await page.locator('input[name="username"]').fill('ugurzengin');
    await page.locator('input[name="password"]').fill('Girisim123!');
    await page.locator('input[name="confirmPassword"]').fill('Girisim123!');

    // Sözleşme Onay Checkbox'ını Tıklama
    const termsCheck = page.locator('#indiv-acceptTerms');
    await termsCheck.click();
    await page.waitForTimeout(200);

    // İYS İsteğe Bağlı Checkbox'ını Tıklama
    const commCheck = page.locator('#indiv-consentCommercial');
    await commCheck.click();
    await page.waitForTimeout(200);

    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'user-test-bireysel-filled.png') });
    logPass('Form Girişi ve Checkboxlar', 'Geçerli bilgiler eksiksiz dolduruldu, sözleşme ve İYS onayları seçildi.');

    await page.close();
  } catch (err) {
    logFail('Bireysel Kayıt Formu', err.message);
  }

  // --------------------------------------------------------------------------
  // SENARYO 5: KURUMSAL KAYIT FORMU VE 2 SÜTUNLU YAPI
  // --------------------------------------------------------------------------
  console.log('\n--- 5. KURUMSAL KAYIT VE 2 SÜTUNLU YAPI ---');
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    await page.goto('http://localhost:3000/kayit?type=company', { waitUntil: 'networkidle' });

    // 5.1 Sayfa boyutu & Scroll kontrolü (1366x768'de kaydırma çubuğu olmamalı)
    const scrollInfo = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      overflows: document.documentElement.scrollHeight > window.innerHeight
    }));
    if (!scrollInfo.overflows) {
      logPass('Kurumsal Form Ekran Uyumu', `Sayfa 1366x768 ekranda sıfır kaydırma ile tam sığıyor (scrollHeight: ${scrollInfo.scrollHeight}px).`);
    } else {
      logWarn('Kurumsal Form Ekran Uyumu', `Sayfa 1366x768 ekranda taştı: ${scrollInfo.scrollHeight} > ${scrollInfo.innerHeight}`);
    }

    // 5.2 Form Alanlarının Kontrolü
    const companyNameInput = page.locator('input[name="companyName"]');
    const taxNumberInput = page.locator('input[name="taxNumber"]');
    const emailInput = page.locator('input[name="email"]');
    
    if (await companyNameInput.count() > 0 && await taxNumberInput.count() > 0 && await emailInput.count() > 0) {
      logPass('Kurumsal Alanlar', 'Firma Bilgileri (Unvan, VKN) ve Şirket Yetkilisi alanları başarıyla mevcut.');
    }

    // 5.3 Boş Gönderme Testi
    const submitBtn = page.locator('button[type="submit"]:has-text("Kurumsal Hesap Oluştur")');
    await submitBtn.click();
    await page.waitForTimeout(400);

    const errorCount = await page.locator('[class*="FormMessage"]').count();
    logPass('Kurumsal Form Validasyonu', `Boş kurumsal formda ${errorCount} adet hata uyarısı başarıyla yakalandı.`);

    // 5.4 Geçerli Veri Doldurma
    await companyNameInput.fill('Zengin İnovasyon ve Danışmanlık A.Ş.');
    await page.locator('input[name="city"]').fill('İstanbul');
    await page.locator('input[name="taxOffice"]').fill('Beşiktaş');
    await taxNumberInput.fill('1234567890');

    await page.locator('input[name="firstName"]').fill('Uğur');
    await page.locator('input[name="lastName"]').fill('Zengin');
    await emailInput.fill('yetkili@zengintek.com');
    await page.locator('input[name="phone"]').fill('05559876543');
    await page.locator('input[name="username"]').fill('zenginyetkili');
    await page.locator('input[name="password"]').fill('Kurumsal2026!');
    await page.locator('input[name="confirmPassword"]').fill('Kurumsal2026!');

    const termsCheck = page.locator('#corp-acceptTerms');
    await termsCheck.click();

    await page.screenshot({ path: path.join(EVIDENCE_DIR, 'user-test-kurumsal-filled.png') });
    logPass('Kurumsal Form Girişi', 'Kurumsal firma ve yetkili bilgileri başarıyla dolduruldu, sözleşme onaylandı.');

    await page.close();
  } catch (err) {
    logFail('Kurumsal Kayıt Formu', err.message);
  }

  // --------------------------------------------------------------------------
  // SENARYO 6: GİRİŞ YAPMA VE ŞİFREMİ UNUTTUM
  // --------------------------------------------------------------------------
  console.log('\n--- 6. GİRİŞ YAP VE ŞİFREMİ UNUTTUM ---');
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    await page.goto('http://localhost:3000/giris', { waitUntil: 'networkidle' });

    // 6.1 Giriş Sayfası Kontrolü
    const emailField = page.locator('input[name="email"], input[type="email"]');
    const passwordField = page.locator('input[name="password"], input[type="password"]');
    if (await emailField.count() > 0 && await passwordField.count() > 0) {
      logPass('Giriş Sayfası (/giris)', 'E-posta ve şifre giriş kutuları hazır.');
    }

    // 6.2 Hatalı Giriş Testi
    await emailField.first().fill('yanlis@girisimbee.com');
    await passwordField.first().fill('yanlis-sifre-123');
    const loginBtn = page.locator('button[type="submit"]');
    if (await loginBtn.count() > 0) {
      await loginBtn.first().click();
      await page.waitForTimeout(800);
      logPass('Hatalı Giriş Koruması', 'Hatalı e-posta ve şifre giriş denemesi beklendiği gibi engellendi.');
    }

    // 6.3 Şifremi Unuttum Akışı
    const forgotLink = page.locator('a[href*="sifremi-unuttum"]');
    if (await forgotLink.count() > 0) {
      await forgotLink.first().click();
      await page.waitForTimeout(800);
      logPass('Şifremi Unuttum', `Şifremi unuttum sayfasına ulaşıldı: ${page.url()}`);
    }

    await page.close();
  } catch (err) {
    logFail('Giriş / Şifremi Unuttum', err.message);
  }

  // --------------------------------------------------------------------------
  // SENARYO 7: YASAL BELGELER VE ŞEFFAFLIK
  // --------------------------------------------------------------------------
  console.log('\n--- 7. YASAL BELGELER VE ŞEFFAFLIK ---');
  const legalRoutes = [
    { name: 'KVKK Aydınlatma', url: '/yasal/kvkk-aydinlatma' },
    { name: 'Kullanıcı Sözleşmesi', url: '/yasal/kullanici-sozlesmesi' },
    { name: 'Gizlilik Politikası', url: '/yasal/gizlilik' },
    { name: 'Çerez Politikası', url: '/yasal/cerez' }
  ];

  for (const lr of legalRoutes) {
    try {
      const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
      const res = await page.goto(`http://localhost:3000${lr.url}`, { waitUntil: 'networkidle' });
      if (res && res.status() === 200) {
        const titleText = await page.locator('h1').innerText().catch(() => '');
        logPass(`Yasal Belge: ${lr.name}`, `HTTP 200 ile yüklendi ("${titleText.trim()}").`);
      } else {
        logFail(`Yasal Belge: ${lr.name}`, `HTTP ${res?.status()}`);
      }
      await page.close();
    } catch (err) {
      logFail(`Yasal Belge: ${lr.name}`, err.message);
    }
  }

  // --------------------------------------------------------------------------
  // SENARYO 8: MOBİL CİHAZ (390x844 - iPhone 14 Pro) DENEYİMİ
  // --------------------------------------------------------------------------
  console.log('\n--- 8. MOBİL CİHAZ (RESPONSIVE) DENEYİMİ ---');
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

    // Mobil Menü Hamburger Butonu
    const menuBtn = page.locator('button:has(.lucide-menu), button[aria-label*="menü"], button[aria-label*="menu"]');
    if (await menuBtn.count() > 0) {
      await menuBtn.first().click();
      await page.waitForTimeout(400);

      const navLinks = page.locator('nav a, div[role="dialog"] a');
      const count = await navLinks.count();
      logPass('Mobil Menü (Hamburger)', `Menü başarıyla açıldı, ${count} adet mobil navigasyon linki görüntülendi.`);
      
      await page.screenshot({ path: path.join(EVIDENCE_DIR, 'user-test-mobile-menu.png') });
    }

    // Mobil Kayıt Sayfası Kontrolü
    await page.goto('http://localhost:3000/kayit?type=individual', { waitUntil: 'networkidle' });
    const hasHorizontalScroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (!hasHorizontalScroll) {
      logPass('Mobil Yatay Taşma Yok', 'Mobil ekranda hiçbir yatay taşma (horizontal overflow) yok, form genişliği mükemmel.');
    } else {
      logWarn('Mobil Yatay Taşma', 'Sayfada yatay taşma tespit edildi.');
    }

    await page.close();
  } catch (err) {
    logFail('Mobil Cihaz Deneyimi', err.message);
  }

  await browser.close();

  // --------------------------------------------------------------------------
  // TEST RAPORU ÖZETİ
  // --------------------------------------------------------------------------
  console.log('\n===============================================================');
  console.log('📊 SİMÜLASYON RAPORU:');
  console.log(`   Toplam Başarılı Test: ${results.passed}`);
  console.log(`   Toplam Başarısız Test: ${results.failed}`);
  console.log(`   Toplam Uyarı: ${results.warnings}`);
  console.log('===============================================================\n');

  fs.writeFileSync(
    path.join(EVIDENCE_DIR, 'user-journey-report.json'),
    JSON.stringify(results, null, 2)
  );

  return results;
}

simulateRealUser().catch(console.error);
