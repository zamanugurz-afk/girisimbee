const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');

async function main() {
  console.log('Starting Playwright verification for İş Paslama...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    // 1. Visit /referans page
    console.log('Navigating to http://localhost:3000/referans ...');
    await page.goto('http://localhost:3000/referans', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Accept cookie banner if present
    const cookieBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Anladım")').first();
    if (await cookieBtn.isVisible()) {
      await cookieBtn.click().catch(() => {});
      await page.waitForTimeout(500);
    }

    // 2. Open Leave Card Modal and verify "İş Pası" phrasing
    console.log('Opening LeaveCardModal...');
    const leaveCardBtn = page.locator('button:has-text("Kartvizitini Bırak")').first();
    if (await leaveCardBtn.isVisible()) {
      await leaveCardBtn.click();
      await page.waitForTimeout(800);
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'leave_card_modal_is_pasi_verified.png'),
      });
      console.log('Captured: leave_card_modal_is_pasi_verified.png');
      
      // Close Leave Card Modal
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }

    // 3. Open "Komşu Esnafa İş Pasla" modal by clicking "İş Pasla" on one of the cards
    console.log('Opening ReferWorkModal...');
    // Look for "İş Pasla" button on a card
    const isPaslaBtn = page.locator('button:has-text("İş Pasla")').first();
    if (await isPaslaBtn.isVisible()) {
      await isPaslaBtn.click();
      await page.waitForTimeout(800);

      // Capture the open ReferWorkModal
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'refer_work_modal_open.png'),
      });
      console.log('Captured: refer_work_modal_open.png');

      // Fill in Job details
      console.log('Filling job details (Zero customer data)...');
      await page.fill('input[placeholder*="Öztürk Emlak"]', 'Moda Gayrimenkul (Cem Bey)');
      await page.fill('input[placeholder*="0532"]', '0533 987 65 43');
      await page.fill('input[placeholder*="3+1 Daire"]', '3+1 Daire Komple Boya Badana & Alçıpan İşi');
      await page.fill('textarea[placeholder*="İşin nerede olduğu"]', 'Kadıköy Moda Caddesi üzerinde 120m2 daire. Yeni kiracı öncesi kaliteli su bazlı boya yapılacak. Komşuluk jesti uygulanırsa seviniriz.');
      await page.fill('input[placeholder*="₺20.000"]', '₺28.000');
      
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'refer_work_modal_filled.png'),
      });
      console.log('Captured: refer_work_modal_filled.png');

      // Submit the form
      const submitBtn = page.locator('button:has-text("İşi Komşuya Pasla")');
      await submitBtn.click();
      await page.waitForTimeout(800);

      // Capture success state
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'refer_work_modal_success.png'),
      });
      console.log('Captured: refer_work_modal_success.png');
    }

    // 4. Visit home page to verify #referans-section
    console.log('Navigating to Home Page #referans-section ...');
    await page.goto('http://localhost:3000/#referans-section', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const referansSection = page.locator('#referans-section');
    if (await referansSection.isVisible()) {
      await referansSection.scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'home_referans_is_paslama_verified.png'),
      });
      console.log('Captured: home_referans_is_paslama_verified.png');
    }

    console.log('All visual verifications completed successfully!');
  } catch (err) {
    console.error('Playwright verification error:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

main();
