const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';

async function verifyBothMultiSelectors() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  const errors = [];
  page.on('pageerror', err => {
    console.error('BROWSER ERROR:', err.message);
    errors.push(err.message);
  });

  console.log('--- 1. Navigating to http://localhost:3000 ---');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // Dismiss cookie banner
  try {
    const rejectBtn = await page.$('button:has-text("Reddet")');
    if (rejectBtn) {
      await rejectBtn.click();
      console.log('Cookie banner dismissed');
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

  const asstCard = await page.$('#assistant-section .rounded-3xl');

  // ==========================================
  // TEST PART A: STAFF MULTI-SELECT (STEP 5)
  // ==========================================
  console.log('\n--- 2. Testing Staff Multi-Select (Step 5) ---');
  const step5Btn = await page.$('#assistant-section button:has-text("Şirket & Ruhsat")');
  if (step5Btn) await step5Btn.click();
  await page.waitForTimeout(800);

  // Check button
  const staffBtn = await page.$('button:has-text("Kadroya Personel & Pozisyon Ekle"), button:has-text("Kadroya Pozisyon / Personel Ekle")');
  console.log('Staff Multi-Select Button Found:', !!staffBtn);

  const shot1 = path.join(ARTIFACT_DIR, 'step5_multi_select_button.png');
  if (asstCard) await asstCard.screenshot({ path: shot1 });

  // Open Staff Modal
  await staffBtn.click();
  await page.waitForTimeout(700);

  console.log('Clicking h4 "Kasiyer & Kasa Sorumlusu" and h4 "Temizlik & Hijyen Görevlisi"...');
  await page.locator('[role="dialog"] h4:has-text("Kasiyer & Kasa Sorumlusu")').click();
  await page.waitForTimeout(400);
  await page.locator('[role="dialog"] h4:has-text("Temizlik & Hijyen Görevlisi")').click();
  await page.waitForTimeout(400);

  // Capture modal with selections active
  const shotModal1 = path.join(ARTIFACT_DIR, 'staff_multi_select_modal.png');
  await page.screenshot({ path: shotModal1 });
  console.log('Saved selected staff modal screenshot:', shotModal1);

  // Click confirm button
  const confirmStaffBtn = page.locator('[role="dialog"] button:has-text("Kadroya Ekle")');
  await confirmStaffBtn.click();
  await page.waitForTimeout(1000);

  // Verify staff added
  const staffCardsAfter = await page.evaluate(() => {
    const sec = document.querySelector('#assistant-section');
    return Array.from(sec.querySelectorAll('.scrollbar-thin > div')).map(el => el.innerText.replace(/\s+/g, ' '));
  });
  console.log('Step 5 Staff After Addition (Count: ' + staffCardsAfter.length + '):', staffCardsAfter);

  const shotStep5After = path.join(ARTIFACT_DIR, 'step5_after_multi_add.png');
  if (asstCard) await asstCard.screenshot({ path: shotStep5After });
  console.log('Saved step5_after_multi_add.png');

  // ==========================================
  // TEST PART B: EQUIPMENT MULTI-SELECT (STEP 3)
  // ==========================================
  console.log('\n--- 3. Testing Equipment Multi-Select (Step 3) ---');
  const step3Btn = await page.$('#assistant-section button:has-text("Demirbaş & Donanım")');
  if (step3Btn) await step3Btn.click();
  await page.waitForTimeout(800);

  const eqBtn = await page.$('button:has-text("Sektörel Ekipman Ekle")');
  console.log('Equipment Multi-Select Button Found:', !!eqBtn);

  const shotStep3Initial = path.join(ARTIFACT_DIR, 'step3_equipment_button.png');
  if (asstCard) await asstCard.screenshot({ path: shotStep3Initial });

  // Open Equipment Modal
  await eqBtn.click();
  await page.waitForTimeout(700);

  console.log('Clicking h4 "Lüks Yönetici Makam Masası" and h4 "8 Kişilik Oval Toplantı Masası"...');
  await page.locator('[role="dialog"] h4:has-text("Lüks Yönetici Makam Masası")').click();
  await page.waitForTimeout(400);
  await page.locator('[role="dialog"] h4:has-text("8 Kişilik Oval Toplantı Masası")').click();
  await page.waitForTimeout(400);

  // Capture equipment modal with selections active
  const shotModal2 = path.join(ARTIFACT_DIR, 'equipment_multi_select_modal.png');
  await page.screenshot({ path: shotModal2 });
  console.log('Saved equipment_multi_select_modal.png');

  // Click confirm
  const confirmEqBtn = page.locator('[role="dialog"] button:has-text("Parkura Ekle")');
  await confirmEqBtn.click();
  await page.waitForTimeout(1000);

  // Verify equipment added
  const equipmentsAfter = await page.evaluate(() => {
    const sec = document.querySelector('#assistant-section');
    const items = Array.from(sec.querySelectorAll('h4.text-xs.font-bold')).map(el => el.innerText.trim());
    return items;
  });
  console.log('Step 3 Equipment Titles After Addition:', equipmentsAfter);

  const shotStep3After = path.join(ARTIFACT_DIR, 'step3_after_multi_add.png');
  if (asstCard) await asstCard.screenshot({ path: shotStep3After });
  console.log('Saved step3_after_multi_add.png');

  // ==========================================
  // CONSOLE ERRORS
  // ==========================================
  console.log('\n--- 4. Checking Console Errors ---');
  if (errors.length === 0) {
    console.log('✓ ZERO CONSOLE ERRORS DETECTED!');
  } else {
    console.error('Errors found:', errors);
  }

  await browser.close();
}

verifyBothMultiSelectors().catch(console.error);
