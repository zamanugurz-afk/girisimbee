const { chromium } = require('playwright');
const path = require('path');

async function checkCockpitSteps() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Click Assistant tab
  const tab2 = await page.$('button:has-text("İş Kurma Asistanı")');
  if (tab2) await tab2.click();
  await page.waitForTimeout(600);

  // Step 5
  const step5Btn = await page.$('#assistant-section button:has-text("Şirket & Ruhsat")');
  if (step5Btn) await step5Btn.click();
  await page.waitForTimeout(600);

  const sec = await page.$('#assistant-section');
  if (sec) {
    await sec.screenshot({ path: path.join('C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\night_audit', 'full_step5_cockpit.png') });
  }

  // Step 3
  const step3Btn = await page.$('#assistant-section button:has-text("Demirbaş & Donanım")');
  if (step3Btn) await step3Btn.click();
  await page.waitForTimeout(600);
  if (sec) {
    await sec.screenshot({ path: path.join('C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\night_audit', 'full_step3_cockpit.png') });
  }

  await browser.close();
  console.log('Saved full_step5_cockpit.png and full_step3_cockpit.png');
}

checkCockpitSteps().catch(console.error);
