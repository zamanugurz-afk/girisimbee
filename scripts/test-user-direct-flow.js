const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function testUserFlow() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const outDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\trend_evidence';
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  console.log('=== TEST 1: User on /is?flow=seek (İş Arıyorum — Aday İlanları) ===');
  await page.goto('http://localhost:3000/is?flow=seek', { waitUntil: 'networkidle', timeout: 30000 });

  // Take screenshot of initial /is?flow=seek empty state
  await page.screenshot({ path: path.join(outDir, 'verified-step1-seek-browse.png') });
  console.log('Captured verified-step1-seek-browse.png');

  // Find the "İlk İlanı Oluştur" button
  const ctaSeek = page.locator('a:has-text("İlk İlanı Oluştur")').first();
  const seekHref = await ctaSeek.getAttribute('href');
  console.log('Seek CTA Button href:', seekHref);

  // Click "İlk İlanı Oluştur"
  await ctaSeek.click();
  await page.waitForTimeout(2000);
  console.log('Current URL after click:', page.url());

  // Take screenshot of landing page
  await page.screenshot({ path: path.join(outDir, 'verified-step2-seek-direct-gate.png'), fullPage: true });
  console.log('Captured verified-step2-seek-direct-gate.png');

  const seekBodyText = await page.innerText('body');
  const hasPage1 = seekBodyText.includes('Hangi tür ilan vereceksiniz');
  const hasPage2 = seekBodyText.includes('Kariyer ve İş Fırsatları') && seekBodyText.includes('İş ilanlarını keşfedin veya aday profillerini inceleyin');
  const hasBireyselGate = seekBodyText.includes('Bireysel Üyelik Gereklidir');
  const hasKurumsalGate = seekBodyText.includes('Kurumsal Üyelik Gereklidir');

  console.log('Page 1 (Hangi tür ilan vereceksiniz) shown?:', hasPage1);
  console.log('Page 2 (Kariyer ve İş Fırsatları Hub) shown?:', hasPage2);
  console.log('Bireysel Gate shown directly?:', hasBireyselGate);
  console.log('Kurumsal Gate also present (should be false)?:', hasKurumsalGate);

  console.log('\n=== TEST 2: User on /is?flow=hire (İşe Alıyorum — İş İlanları) ===');
  await page.goto('http://localhost:3000/is?flow=hire', { waitUntil: 'networkidle', timeout: 30000 });
  const ctaHire = page.locator('a:has-text("İlk İlanı Oluştur")').first();
  const hireHref = await ctaHire.getAttribute('href');
  console.log('Hire CTA Button href:', hireHref);
  await ctaHire.click();
  await page.waitForTimeout(2000);
  console.log('Hire URL after click:', page.url());
  await page.screenshot({ path: path.join(outDir, 'verified-step3-hire-direct-gate.png'), fullPage: true });
  console.log('Captured verified-step3-hire-direct-gate.png');

  const hireBodyText = await page.innerText('body');
  console.log('Kurumsal Gate shown directly?:', hireBodyText.includes('Kurumsal Üyelik Gereklidir'));
  console.log('Bireysel Gate present (should be false)?:', hireBodyText.includes('Bireysel Üyelik Gereklidir'));

  console.log('\n=== TEST 3: User on /franchise/buy ===');
  await page.goto('http://localhost:3000/franchise/buy', { waitUntil: 'networkidle', timeout: 30000 });
  const ctaFranchise = page.locator('a:has-text("İlk İlanı Oluştur")').first();
  if (await ctaFranchise.count() > 0) {
    const franchiseHref = await ctaFranchise.getAttribute('href');
    console.log('Franchise CTA Button href:', franchiseHref);
    await ctaFranchise.click();
    await page.waitForTimeout(2000);
    console.log('Franchise URL after click:', page.url());
    await page.screenshot({ path: path.join(outDir, 'verified-step4-franchise-direct-gate.png'), fullPage: true });
    console.log('Captured verified-step4-franchise-direct-gate.png');
    const franchiseBodyText = await page.innerText('body');
    console.log('Franchise Kurumsal Gate shown directly?:', franchiseBodyText.includes('Kurumsal Üyelik Gereklidir'));
  }

  await browser.close();
  console.log('\n=== ALL TESTS COMPLETE ===');
}

testUserFlow().catch(console.error);
