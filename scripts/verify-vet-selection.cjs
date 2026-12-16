const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  try {
    console.log('Navigating to http://localhost:3000/#referans-cockpit-container ...');
    await page.goto('http://localhost:3000/#referans-cockpit-container', { waitUntil: 'networkidle', timeout: 30000 });

    // Dismiss cookies
    await page.evaluate(() => {
      document.querySelectorAll('*').forEach(el => {
        if (el.textContent && (el.textContent.includes('Çerezler') || el.textContent.includes('Kabul Et') || el.textContent.includes('Reddet'))) {
          const fixed = el.closest('.fixed');
          if (fixed) fixed.remove();
        }
      });
    });

    await page.waitForTimeout(1000);

    // Find and click "Veteriner Hekim & Klinik" in the left column
    const vetBtn = page.locator('button').filter({ hasText: 'Veteriner Hekim & Klinik' }).first();
    console.log('Clicking Veteriner Hekim & Klinik...');
    await vetBtn.click();
    await page.waitForTimeout(1000);

    // Capture the entire section
    const cockpit = await page.$('#referans-cockpit-container');
    if (cockpit) {
      await cockpit.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);

      const screenshotPath = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/vet_selection_verified.png';
      await cockpit.screenshot({ path: screenshotPath });
      console.log('Saved vet selection screenshot to:', screenshotPath);
    }

    // Check right column text
    const rightColText = await page.locator('.lg\\:col-span-3').last().innerText();
    console.log('--- RIGHT COLUMN CONTENT ---');
    console.log(rightColText);

    if (rightColText.includes('Nakliyat')) {
      console.error('ERROR: Nakliyat still appears in right column!');
      process.exit(1);
    } else if (rightColText.includes('Veteriner') || rightColText.includes('Can Dostum') || rightColText.includes('Moda Pati')) {
      console.log('SUCCESS: Right column correctly displays Veterinary Clinic!');
    } else {
      console.warn('Right column content:', rightColText);
    }

  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
