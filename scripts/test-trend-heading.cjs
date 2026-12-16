const { chromium } = require('playwright');
const path = require('path');

async function testTitle() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  const heading = page.locator('#home-trend-ideas-heading');
  await heading.scrollIntoViewIfNeeded();

  const box = await heading.boundingBox();
  console.log('Heading box at 1440px:', box);

  const artifactDir = path.join(
    'C:',
    'Users',
    'ugurz',
    '.gemini',
    'antigravity',
    'brain',
    '5b7b8069-729e-408c-8c11-b14920753e89'
  );
  await heading.screenshot({ path: path.join(artifactDir, 'trend_heading_after.png') });

  // Also capture the whole card to see the full aesthetic balance
  const card = page.locator('#home-trend-ideas-heading').locator('..').locator('..').locator('..');
  await card.screenshot({ path: path.join(artifactDir, 'trend_section_card.png') });

  // Test across responsive widths: 375px (mobile), 768px (tablet), 1024px (laptop), 1440px (desktop)
  for (const w of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.waitForTimeout(200);
    const b = await heading.boundingBox();
    console.log(`Width ${w}px -> heading height: ${b.height}px, width: ${b.width}px`);
  }

  await browser.close();
}

testTitle();
