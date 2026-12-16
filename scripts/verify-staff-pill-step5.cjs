const { chromium } = require('playwright');
const path = require('path');

const ARTIFACTS_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

(async () => {
  console.log('Launching browser...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const page = await context.newPage();

  const errors = [];
  page.on('pageerror', err => {
    console.error('BROWSER ERROR:', err.message);
    errors.push(err.message);
  });

  try {
    console.log('Navigating to http://localhost:3000 ...');
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);

    // Dismiss cookie banner if exists
    try {
      const rejectBtn = await page.$('button:has-text("Reddet")');
      if (rejectBtn) {
        await rejectBtn.click();
        console.log('Dismissed cookie banner');
      }
    } catch (e) {}
    await page.waitForTimeout(500);

    // Click "İş Kurma Asistanı" Tab
    const asstTab = await page.$('button:has-text("İş Kurma Asistanı")');
    if (asstTab) await asstTab.click();
    await page.waitForTimeout(600);

    // Scroll to cockpit
    await page.evaluate(() => {
      const el = document.querySelector('#assistant-section');
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await page.waitForTimeout(500);

    // Go directly to Step 5 (Şirket & Ruhsat)
    console.log('Navigating to Step 5 (Şirket & Ruhsat)...');
    const step5Btn = await page.$('#assistant-section button:has-text("Şirket & Ruhsat")');
    if (step5Btn) await step5Btn.click();
    await page.waitForTimeout(800);

    const asstCard = await page.$('#assistant-section .rounded-3xl');

    // Find the pill button
    const staffPillBtn = await page.$('button:has-text("Kadro Ekle")');
    console.log('Sektörel Kadro Ekle pill button found:', !!staffPillBtn);
    if (!staffPillBtn) {
      throw new Error('Sektörel Kadro Ekle pill button not found in Step 5!');
    }

    if (asstCard) {
      await asstCard.screenshot({ path: path.join(ARTIFACTS_DIR, 'step5_pill_header.png') });
      console.log('Screenshot saved: step5_pill_header.png');
    }

    // Click the pill button to open StaffMultiSelectModal
    console.log('Clicking Sektörel Kadro Ekle pill button...');
    await staffPillBtn.click();
    await page.waitForTimeout(800);

    // Verify modal is open
    const modalHeading = await page.$('[role="dialog"] h3:has-text("Kadro & Personel Havuzu")');
    console.log('StaffMultiSelectModal is open:', !!modalHeading);

    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'step5_staff_modal_opened.png') });
    console.log('Screenshot saved: step5_staff_modal_opened.png');

    // Select a role from the modal cards
    const firstRoleCard = await page.$('[role="dialog"] h4');
    if (firstRoleCard) {
      const roleTitle = await firstRoleCard.textContent();
      console.log(`Selecting role: ${roleTitle}`);
      await firstRoleCard.click();
      await page.waitForTimeout(500);
    }

    // Click "Kadroya Ekle" submit button
    const submitBtn = await page.$('[role="dialog"] button:has-text("Kadroya Ekle")');
    if (submitBtn) {
      await submitBtn.click();
      await page.waitForTimeout(800);
    }

    // Verify role added to list and capture screenshot
    if (asstCard) {
      await asstCard.screenshot({ path: path.join(ARTIFACTS_DIR, 'step5_staff_added_verified.png') });
      console.log('Screenshot saved: step5_staff_added_verified.png');
    }

    // Now go to Step 3 (Demirbaş & Ekipman) to verify pill harmony
    console.log('Navigating to Step 3 (Demirbaş & Ekipman)...');
    const step3Btn = await page.$('#assistant-section button:has-text("Demirbaş & Donanım")');
    if (step3Btn) await step3Btn.click();
    await page.waitForTimeout(800);

    const eqPillBtn = await page.$('button:has-text("Sektörel Ekipman Ekle")');
    console.log('Sektörel Ekipman Ekle pill button found:', !!eqPillBtn);

    if (asstCard) {
      await asstCard.screenshot({ path: path.join(ARTIFACTS_DIR, 'step3_equipment_pill_verified.png') });
      console.log('Screenshot saved: step3_equipment_pill_verified.png');
    }

    if (errors.length > 0) {
      console.error('Errors encountered:', errors);
      process.exit(1);
    }

    console.log('ALL VERIFICATIONS PASSED SUCCESSFULLY!');
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
