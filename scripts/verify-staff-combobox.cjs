const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';

async function verifyStaffCombobox() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  const errors = [];
  page.on('pageerror', err => errors.push(err.message));

  console.log('--- 1. Navigating to http://localhost:3000 ---');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // Scroll to cockpit
  await page.evaluate(() => {
    const el = document.querySelector('#assistant-section') || document.querySelector('.max-w-\\[1280px\\]');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
    else window.scrollTo(0, 1800);
  });
  await page.waitForTimeout(800);

  // Dismiss cookie banner
  try {
    const rejectBtn = await page.$('button:has-text("Reddet")');
    if (rejectBtn) await rejectBtn.click();
  } catch (e) {}

  // Click "İş Kurma Asistanı" Tab
  const asstTab = await page.$('button:has-text("İş Kurma Asistanı")');
  if (asstTab) await asstTab.click();
  await page.waitForTimeout(600);

  // Click Step 5: "Şirket & Ruhsat" button
  console.log('--- 2. Clicking Step 5: Şirket & Ruhsat ---');
  const step5Button = await page.$('#assistant-section button:has-text("Şirket & Ruhsat")');
  if (step5Button) {
    await step5Button.click();
    console.log('Clicked step 5 button successfully');
  }
  await page.waitForTimeout(800);

  // Inspect the staff section and dropdown initially
  const initialStaff = await page.evaluate(() => {
    const sec = document.querySelector('#assistant-section');
    if (!sec) return null;
    const selects = Array.from(sec.querySelectorAll('select'));
    const staffSelect = selects.find(s => Array.from(s.options).some(o => o.text.includes('Kadroya Personel')));
    const options = staffSelect ? Array.from(staffSelect.options).map(o => o.text.trim()) : [];
    const staffCards = Array.from(sec.querySelectorAll('.scrollbar-thin > div')).map(el => el.innerText.replace(/\s+/g, ' '));
    return {
      selectFound: !!staffSelect,
      optionsCount: options.length,
      sampleOptions: options.slice(0, 8),
      currentStaffCards: staffCards
    };
  });
  console.log('Initial Staff State:', initialStaff);

  const asstCard = await page.$('#assistant-section .rounded-3xl');
  const shot1 = path.join(ARTIFACT_DIR, 'staff_combobox_initial.png');
  if (asstCard) await asstCard.screenshot({ path: shot1 });
  console.log('Saved initial screenshot:', shot1);

  // Add role 1: Kasiyer
  console.log('\n--- 3. Selecting "Kasiyer & Kasa Sorumlusu" from Combobox ---');
  await page.evaluate(() => {
    const sec = document.querySelector('#assistant-section');
    const select = Array.from(sec.querySelectorAll('select')).find(s => Array.from(s.options).some(o => o.text.includes('Kadroya Personel')));
    if (select) {
      select.value = 'Kasiyer & Kasa Sorumlusu';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await page.waitForTimeout(500);

  // Add role 2: Temizlik
  console.log('--- 4. Selecting "Temizlik & Hijyen Görevlisi" from Combobox ---');
  await page.evaluate(() => {
    const sec = document.querySelector('#assistant-section');
    const select = Array.from(sec.querySelectorAll('select')).find(s => Array.from(s.options).some(o => o.text.includes('Kadroya Personel')));
    if (select) {
      select.value = 'Temizlik & Hijyen Görevlisi';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await page.waitForTimeout(600);

  const updatedStaff = await page.evaluate(() => {
    const sec = document.querySelector('#assistant-section');
    const staffCards = Array.from(sec.querySelectorAll('.scrollbar-thin > div')).map(el => el.innerText.replace(/\s+/g, ' '));
    const selects = Array.from(sec.querySelectorAll('select'));
    const staffSelect = selects.find(s => Array.from(s.options).some(o => o.text.includes('Kadroya Personel')));
    const selectVisible = staffSelect ? staffSelect.getBoundingClientRect().height > 0 : false;
    return {
      staffCards,
      totalCards: staffCards.length,
      selectVisible,
      comboboxPlaceholder: staffSelect ? staffSelect.options[0].text : null
    };
  });
  console.log('Updated Staff State after Additions:', updatedStaff);

  const shot2 = path.join(ARTIFACT_DIR, 'staff_combobox_added.png');
  if (asstCard) await asstCard.screenshot({ path: shot2 });
  console.log('Saved added screenshot:', shot2);

  // Test removing one of the custom roles
  console.log('\n--- 5. Testing removal of custom staff card ---');
  await page.evaluate(() => {
    const sec = document.querySelector('#assistant-section');
    const deleteBtn = sec.querySelector('button[title="Kadrodan Kaldır"]');
    if (deleteBtn) deleteBtn.click();
  });
  await page.waitForTimeout(500);

  const afterDeleteStaff = await page.evaluate(() => {
    const sec = document.querySelector('#assistant-section');
    const staffCards = Array.from(sec.querySelectorAll('.scrollbar-thin > div')).map(el => el.innerText.replace(/\s+/g, ' '));
    return {
      staffCards,
      totalCards: staffCards.length
    };
  });
  console.log('Staff State after deleting 1 role:', afterDeleteStaff);

  console.log('\n--- 6. Checking Console Errors ---');
  if (errors.length === 0) {
    console.log('✓ ZERO CONSOLE ERRORS!');
  } else {
    console.error('Console errors:', errors);
  }

  await browser.close();
}

verifyStaffCombobox().catch(console.error);
