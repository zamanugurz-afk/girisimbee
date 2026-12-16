const { chromium } = require('playwright');

async function debug() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.locator('#cockpit-container').scrollIntoViewIfNeeded();

  await page.click('button:has-text("İş Kurma Asistanı")');
  await page.waitForTimeout(1000);

  // Check how many sectors total
  const sectorCountText = await page.locator('text=/.*56 Sektör.*/').textContent().catch(() => null);
  console.log('Sector count text:', sectorCountText);

  // Search input
  const input = page.locator('input.focus\\:ring-amber-500\\/40, input[placeholder*="NACE"]').first();
  console.log('Search input found:', await input.count());

  await input.fill('Play');
  await page.waitForTimeout(600);

  // Check cards
  const cards = await page.$$eval('#cockpit-container button', btns => 
    btns.map(b => b.innerText.trim()).filter(t => t.toLowerCase().includes('play') || t.toLowerCase().includes('kafe') || t.toLowerCase().includes('sektör'))
  );
  console.log('Cards matching:', cards);

  await browser.close();
}

debug().catch(e => { console.error(e); process.exit(1); });
