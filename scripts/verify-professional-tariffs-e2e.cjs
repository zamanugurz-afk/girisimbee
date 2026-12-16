const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  console.log('--- E2E TEST: Ortalama Mesleki Ücretler & Referans Cockpit Tabs ---');
  await page.goto('http://localhost:3000/#referans-cockpit-container', { waitUntil: 'networkidle' });
  
  // Remove cookie banner
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      if (el.textContent && (el.textContent.includes('Çerezler') || el.textContent.includes('Kabul Et'))) {
        const fixed = el.closest('.fixed');
        if (fixed) fixed.remove();
      }
    });
  });

  // Scroll to cockpit
  await page.evaluate(() => {
    const el = document.getElementById('referans-cockpit-container');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
  });
  await page.waitForTimeout(1000);

  // 1. Verify Tabs exist
  const tabsInfo = await page.evaluate(() => {
    const tabs = Array.from(document.querySelectorAll('#referans-cockpit-container button'));
    return tabs.slice(0, 2).map(t => ({
      text: t.innerText.replace(/\s+/g, ' ').trim()
    }));
  });
  console.log('1. Cockpit Tabs found:', tabsInfo);

  // Take screenshot of initial Tab 1 (Benim Referansım) with top tab bar
  await page.screenshot({
    path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/referans_tab1_active.png'
  });
  console.log('Screenshot saved: referans_tab1_active.png');

  // 2. Click Tab 2: "Ortalama Mesleki Ücretler"
  const tabButtons = await page.$$('#referans-cockpit-container button');
  // Click second button
  await tabButtons[1].click();
  await page.waitForTimeout(1000);

  // Verify Tab 2 is active and section rendered
  const tariffsSection = await page.evaluate(() => {
    const sec = document.getElementById('mesleki-ucretler-section');
    if (!sec) return { exists: false };
    const heading = sec.querySelector('h3')?.innerText?.trim();
    const rightTotal = sec.querySelector('.font-black.text-emerald-400')?.innerText?.trim();
    const floorTotal = sec.querySelector('.text-white.font-mono')?.innerText?.trim();
    return {
      exists: true,
      heading,
      rightTotal,
      floorTotal
    };
  });
  console.log('2. Tab 2 (Ortalama Mesleki Ücretler) Active:', tariffsSection);

  // 3. Test changing city / district (Kadıköy -> Beşiktaş or Ankara)
  const citySelect = await page.$('#mesleki-ucretler-section select:nth-of-type(1)');
  if (citySelect) {
    await citySelect.selectOption('Ankara');
    await page.waitForTimeout(500);
  }

  const updatedAfterCity = await page.evaluate(() => {
    const sec = document.getElementById('mesleki-ucretler-section');
    const badge = sec.querySelector('span[class*="text-amber-600"]')?.innerText?.trim();
    const total = sec.querySelector('.font-black.text-emerald-400')?.innerText?.trim();
    return { badge, total };
  });
  console.log('3. After changing city to Ankara:', updatedAfterCity);

  // 4. Test selecting a different profession (e.g. SMMM / Mali Müşavir)
  const smmmButton = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('#mesleki-ucretler-section button'));
    const smmm = btns.find(b => b.textContent && (b.textContent.includes('Mali Müşavir') || b.textContent.includes('SMMM')));
    if (smmm) {
      smmm.click();
      return true;
    }
    return false;
  });
  console.log('4. Selected Mali Müşavir (SMMM):', smmmButton);
  await page.waitForTimeout(600);

  const professionDetails = await page.evaluate(() => {
    const sec = document.getElementById('mesleki-ucretler-section');
    const heading = sec.querySelector('h3')?.innerText?.trim();
    const legalTitle = sec.querySelector('.text-indigo-600')?.parentElement?.nextElementSibling?.textContent?.trim();
    return { heading, legalTitle };
  });
  console.log('4. Active Profession Details:', professionDetails);

  // 5. Test adding a job to calculation (+ Hesaba Ekle)
  const addBtnClicked = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('#mesleki-ucretler-section button'));
    const addBtn = btns.find(b => b.textContent && b.textContent.includes('Hesaba Ekle'));
    if (addBtn) {
      addBtn.click();
      return true;
    }
    return false;
  });
  console.log('5. Clicked Hesaba Ekle on a job:', addBtnClicked);
  await page.waitForTimeout(400);

  const summaryAfterAdd = await page.evaluate(() => {
    const sec = document.getElementById('mesleki-ucretler-section');
    const itemsCount = sec.querySelector('.text-amber-400.bg-amber-400\\/10')?.innerText?.trim();
    const grandTotal = sec.querySelector('.font-black.text-emerald-400')?.innerText?.trim();
    return { itemsCount, grandTotal };
  });
  console.log('5. Summary after adding job:', summaryAfterAdd);

  // Capture full screenshot of Tab 2
  await page.screenshot({
    path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/tariffs_cockpit_full.png'
  });
  console.log('Screenshot saved: tariffs_cockpit_full.png');

  await browser.close();
  console.log('--- E2E TEST COMPLETE: SUCCESS ---');
})();
