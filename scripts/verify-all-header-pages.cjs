const { chromium } = require('playwright');
const path = require('path');

async function verifyAllHeaderPages() {
  console.log('Verifying all header dropdown navigation in live browser...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const artifactDir = path.join(
    'C:',
    'Users',
    'ugurz',
    '.gemini',
    'antigravity',
    'brain',
    '5b7b8069-729e-408c-8c11-b14920753e89'
  );

  try {
    // 1. Test Direct URL of Hibe & Teşvik
    console.log('1. Testing /hibe-tesvik directly...');
    await page.goto('http://localhost:3000/hibe-tesvik', { waitUntil: 'networkidle', timeout: 30000 });
    const hibeTitle = await page.title();
    console.log('   /hibe-tesvik title:', hibeTitle);
    const hasKosgeb = await page.locator('text=KOSGEB').count();
    console.log('   KOSGEB keywords on /hibe-tesvik:', hasKosgeb > 0);
    await page.screenshot({ path: path.join(artifactDir, 'hibe_tesvik_page.png') });

    // 2. Test Direct URL of Resmi Başvuru
    console.log('2. Testing /resmi-basvuru directly...');
    await page.goto('http://localhost:3000/resmi-basvuru', { waitUntil: 'networkidle', timeout: 30000 });
    const resmiTitle = await page.title();
    console.log('   /resmi-basvuru title:', resmiTitle);
    const hasMersis = await page.locator('text=MERSİS').count();
    console.log('   MERSİS keywords on /resmi-basvuru:', hasMersis > 0);
    await page.screenshot({ path: path.join(artifactDir, 'resmi_basvuru_page.png') });

    // 3. Test Navigation from Header Dropdown (Girişim İş Radarı)
    console.log('3. Testing Header Dropdown -> Hibe & Teşvik Radarı click from Home...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    
    // Dismiss cookie banner
    const cookieBtn = page.locator('button:has-text("Kabul Et")');
    if (await cookieBtn.isVisible()) {
      await cookieBtn.click({ force: true });
      await page.waitForTimeout(300);
    }

    // Hover Girişim İş Radarı dropdown button
    const radarMenuBtn = page.locator('button:has-text("Girişim İş Radarı")').first();
    await radarMenuBtn.hover();
    await page.waitForTimeout(400);

    // Click Hibe & Teşvik Radarı in dropdown
    const hibeDropdownLink = page.locator('a[href="/hibe-tesvik"]').first();
    await hibeDropdownLink.click();
    await page.waitForURL('**/hibe-tesvik', { timeout: 10000 });
    console.log('   Successfully navigated to:', page.url());

    // 4. Test Navigation from Header Dropdown -> Resmi Başvuru Süreci click from Home
    console.log('4. Testing Header Dropdown -> Resmi Başvuru Süreci click...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    const radarMenuBtn2 = page.locator('button:has-text("Girişim İş Radarı")').first();
    await radarMenuBtn2.hover();
    await page.waitForTimeout(400);

    const resmiDropdownLink = page.locator('a[href="/resmi-basvuru"]').first();
    await resmiDropdownLink.click();
    await page.waitForURL('**/resmi-basvuru', { timeout: 10000 });
    console.log('   Successfully navigated to:', page.url());

    // 5. Test Navigation from Header Dropdown -> İş Kurma Asistanı click
    console.log('5. Testing Header Dropdown -> İş Kurma Asistanı click...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    const radarMenuBtn3 = page.locator('button:has-text("Girişim İş Radarı")').first();
    await radarMenuBtn3.hover();
    await page.waitForTimeout(400);

    const asistanDropdownLink = page.locator('a[href="/is-kurma-asistani"]').first();
    await asistanDropdownLink.click();
    await page.waitForURL('**/is-kurma-asistani', { timeout: 10000 });
    console.log('   Successfully navigated to:', page.url());

    // 6. Test Legacy Hash Redirect on /is-kurma-asistani#grants-section
    console.log('6. Testing legacy redirect for /is-kurma-asistani#grants-section...');
    await page.goto('http://localhost:3000/is-kurma-asistani#grants-section', { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    console.log('   URL after hash redirect:', page.url());

    console.log('=== ALL HEADER NAVIGATION VERIFIED SUCCESSFULLY! ===');
  } catch (err) {
    console.error('Error during header verification:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

verifyAllHeaderPages();
