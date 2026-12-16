const { chromium } = require('playwright');

async function deepAudit() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const report = {
    flaws: [],
    inspections: []
  };

  function logFlaw(pageName, element, issue) {
    report.flaws.push({ page: pageName, element, issue });
    console.log(`[FLAW] [${pageName}] ${element}: ${issue}`);
  }

  // 1. Home page audit
  console.log('Auditing Home Page...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  // Check Cockpits
  // Tab 1: Radar
  const radarH = await page.$eval('[data-testid="radar-container"], .lg\\:h-\\[704px\\]', el => el ? el.clientHeight : 0).catch(() => 0);
  console.log('Radar height:', radarH);

  // Check all 7 steps in İş Kurma Asistanı
  const assistantTab = await page.$('button:has-text("İş Kurma Asistanı")');
  if (assistantTab) {
    await assistantTab.click();
    await page.waitForTimeout(600);

    for (let step = 1; step <= 7; step++) {
      console.log(`Checking Assistant Step ${step}...`);
      // Check for any overflow in the center or right columns
      const overflowIssues = await page.evaluate((s) => {
        const issues = [];
        const allEls = document.querySelectorAll('.lg\\:h-\\[704px\\] *');
        for (const el of allEls) {
          // Check for horizontal overflow
          if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) {
            const style = window.getComputedStyle(el);
            if (style.overflowX !== 'auto' && style.overflowX !== 'scroll') {
              issues.push({ tag: el.tagName, class: el.className.slice(0, 50), text: el.textContent.slice(0, 30), diff: el.scrollWidth - el.clientWidth });
            }
          }
          // Check for NaN or undefined
          if (el.textContent && (el.textContent.includes('NaN') || el.textContent.includes('undefined'))) {
            issues.push({ tag: el.tagName, class: el.className.slice(0, 50), text: el.textContent.slice(0, 40), error: 'Contains NaN or undefined' });
          }
        }
        return issues;
      }, step);

      if (overflowIssues.length > 0) {
        overflowIssues.forEach(iss => logFlaw(`Assistant Step ${step}`, `${iss.tag}.${iss.class}`, JSON.stringify(iss)));
      }

      // Next step
      const nextBtn = await page.$('button:has-text("Sonraki Adım"), button:has-text("İleri")');
      if (nextBtn && step < 7) {
        await nextBtn.click();
        await page.waitForTimeout(500);
      }
    }
  }

  // Check 2: /kesfet
  console.log('Auditing /kesfet...');
  await page.goto('http://localhost:3000/kesfet', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const kesfetIssues = await page.evaluate(() => {
    const issues = [];
    const elements = document.querySelectorAll('main *');
    for (const el of elements) {
      if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) {
        const style = window.getComputedStyle(el);
        if (style.overflowX !== 'auto' && style.overflowX !== 'scroll') {
          issues.push({ tag: el.tagName, class: el.className.slice(0, 50), text: el.textContent.slice(0, 30) });
        }
      }
      if (el.textContent && (el.textContent.includes('NaN') || el.textContent.includes('undefined'))) {
        issues.push({ tag: el.tagName, text: el.textContent.slice(0, 40), error: 'NaN/undefined' });
      }
    }
    return issues;
  });
  kesfetIssues.forEach(iss => logFlaw('/kesfet', iss.tag, JSON.stringify(iss)));

  // Check 3: Marketplaces
  const categories = ['yatirim-ara', 'yatirimci', 'ortaklik', 'is-bul', 'ise-al', 'bayilik-ver', 'isletme-devret', 'dijital-ai'];
  for (const cat of categories) {
    console.log(`Auditing /kategori/${cat}...`);
    await page.goto(`http://localhost:3000/kategori/${cat}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    const catIssues = await page.evaluate((slug) => {
      const issues = [];
      const listings = document.querySelectorAll('[data-listing-id]');
      if (listings.length === 0) {
        issues.push({ tag: 'Marketplace', issue: 'No listings rendered or empty' });
      }
      const all = document.querySelectorAll('main *');
      for (const el of all) {
        if (el.textContent && (el.textContent.includes('NaN') || el.textContent.includes('undefined'))) {
          issues.push({ tag: el.tagName, text: el.textContent.slice(0, 40), error: 'NaN/undefined' });
        }
      }
      return issues;
    }, cat);
    catIssues.forEach(iss => logFlaw(`/kategori/${cat}`, iss.tag, JSON.stringify(iss)));
  }

  // Check 4: /ilan/olustur
  console.log('Auditing /ilan/olustur...');
  await page.goto('http://localhost:3000/ilan/olustur', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const wizardIssues = await page.evaluate(() => {
    const issues = [];
    const all = document.querySelectorAll('main *');
    for (const el of all) {
      if (el.textContent && (el.textContent.includes('NaN') || el.textContent.includes('undefined'))) {
        issues.push({ tag: el.tagName, text: el.textContent.slice(0, 40), error: 'NaN/undefined' });
      }
    }
    return issues;
  });
  wizardIssues.forEach(iss => logFlaw('/ilan/olustur', iss.tag, JSON.stringify(iss)));

  // Check 5: /admin/hesaplamalar
  console.log('Auditing /admin/hesaplamalar...');
  await page.goto('http://localhost:3000/admin/hesaplamalar?test_session=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const adminIssues = await page.evaluate(() => {
    const issues = [];
    const all = document.querySelectorAll('main *');
    for (const el of all) {
      if (el.textContent && (el.textContent.includes('NaN') || el.textContent.includes('undefined'))) {
        issues.push({ tag: el.tagName, text: el.textContent.slice(0, 40), error: 'NaN/undefined' });
      }
    }
    return issues;
  });
  adminIssues.forEach(iss => logFlaw('/admin/hesaplamalar', iss.tag, JSON.stringify(iss)));

  console.log('\n--- AUDIT COMPLETED ---');
  console.log(`Total Flaws Found: ${report.flaws.length}`);
  await browser.close();
}

deepAudit().catch(console.error);
