const { chromium } = require('playwright');

async function auditHeadings() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  const report = await page.evaluate(() => {
    const headings = document.querySelectorAll('h1, h2, h3, h4');
    const items = [];
    headings.forEach((el, index) => {
      const computed = window.getComputedStyle(el);
      const fs = parseFloat(computed.fontSize);
      const lh = parseFloat(computed.lineHeight);
      const ratio = lh / fs;
      items.push({
        tag: el.tagName,
        id: el.id || el.className.slice(0, 30),
        text: el.innerText.trim().slice(0, 40),
        fontSize: fs,
        lineHeight: lh,
        ratio: Number(ratio.toFixed(2)),
        isCrushed: ratio < 1.05,
      });
    });
    return items;
  });

  console.log('--- ALL HEADINGS AUDIT ---');
  report.forEach(item => {
    const status = item.isCrushed ? '❌ CRUSHED (Overlap!)' : '✅ OK';
    console.log(`${status} [${item.tag}] "${item.text}" -> fs:${item.fontSize}px, lh:${item.lineHeight}px (ratio: ${item.ratio})`);
  });

  await browser.close();
}

auditHeadings();
