const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function testAllViewports() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const outDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\trend_evidence';
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const viewports = [
    { name: '1080p', width: 1920, height: 950 },
    { name: 'laptop', width: 1366, height: 768 },
    { name: 'small-laptop', width: 1280, height: 720 },
  ];

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });

    // Dismiss cookies
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    const acceptCookieBtn = page.locator('button:has-text("Kabul Et")');
    if (await acceptCookieBtn.count() > 0) {
      await acceptCookieBtn.first().click();
      await page.waitForTimeout(300);
    }

    // 1. GATE
    await page.goto('http://localhost:3000/kayit', { waitUntil: 'networkidle' });
    const gateOverflow = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      overflows: document.documentElement.scrollHeight > window.innerHeight
    }));
    console.log(`[${vp.name}] GATE:`, gateOverflow);
    if (vp.name === 'laptop') {
      await page.screenshot({ path: path.join(outDir, 'screen-100-gate.png'), fullPage: false });
    }

    // 2. INDIVIDUAL
    await page.goto('http://localhost:3000/kayit?type=individual', { waitUntil: 'networkidle' });
    const indivOverflow = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      overflows: document.documentElement.scrollHeight > window.innerHeight
    }));
    console.log(`[${vp.name}] INDIVIDUAL:`, indivOverflow);
    if (vp.name === 'laptop') {
      await page.screenshot({ path: path.join(outDir, 'screen-100-individual.png'), fullPage: false });
    }

    // 3. COMPANY
    await page.goto('http://localhost:3000/kayit?type=company', { waitUntil: 'networkidle' });
    const compOverflow = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      overflows: document.documentElement.scrollHeight > window.innerHeight
    }));
    console.log(`[${vp.name}] COMPANY:`, compOverflow);
    if (vp.name === 'laptop') {
      await page.screenshot({ path: path.join(outDir, 'screen-100-company.png'), fullPage: false });
    }

    await page.close();
  }

  await browser.close();
  console.log('Finished viewport testing.');
}

testAllViewports().catch(console.error);
