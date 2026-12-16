const { chromium } = require('playwright');
const path = require('path');

async function testHarmony() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  const section = page.locator('#home-trend-ideas-heading').locator('xpath=ancestor::section[1]');
  await section.scrollIntoViewIfNeeded();

  const artifactDir = path.join(
    'C:',
    'Users',
    'ugurz',
    '.gemini',
    'antigravity',
    'brain',
    '5b7b8069-729e-408c-8c11-b14920753e89'
  );

  // Capture current state of the whole section
  await section.screenshot({ path: path.join(artifactDir, 'section_current_typography.png') });
  console.log('Saved section_current_typography.png');

  // Let's inspect the font sizes of all text elements in the left column
  const typographyInfo = await page.evaluate(() => {
    const h2 = document.querySelector('#home-trend-ideas-heading');
    const h3 = h2.closest('.lg\\:col-span-5, .lg\\:col-span-6').querySelector('h3');
    const p = h2.closest('.lg\\:col-span-5, .lg\\:col-span-6').querySelector('p');
    const btn = h2.closest('.lg\\:col-span-5, .lg\\:col-span-6').querySelector('button span');
    
    return {
      h2: {
        text: h2.textContent.trim(),
        fontSize: window.getComputedStyle(h2).fontSize,
        lineHeight: window.getComputedStyle(h2).lineHeight,
        fontWeight: window.getComputedStyle(h2).fontWeight,
      },
      h3: {
        text: h3.textContent.trim(),
        fontSize: window.getComputedStyle(h3).fontSize,
        lineHeight: window.getComputedStyle(h3).lineHeight,
        fontWeight: window.getComputedStyle(h3).fontWeight,
      },
      p: {
        text: p.textContent.trim().slice(0, 40) + '...',
        fontSize: window.getComputedStyle(p).fontSize,
        lineHeight: window.getComputedStyle(p).lineHeight,
      },
      btn: {
        text: btn ? btn.textContent.trim() : null,
        fontSize: btn ? window.getComputedStyle(btn).fontSize : null,
      }
    };
  });

  console.log('Computed Typography Info:', JSON.stringify(typographyInfo, null, 2));

  await browser.close();
}

testHarmony().catch(err => {
  console.error(err);
  process.exit(1);
});
