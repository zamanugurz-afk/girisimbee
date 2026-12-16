const { chromium } = require('playwright');

async function debugCss() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  const cssInfo = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    const matchedRules = [];
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule.selectorText && h1.matches(rule.selectorText)) {
            matchedRules.push({ selector: rule.selectorText, cssText: rule.cssText });
          }
        }
      } catch (e) {}
    }
    return {
      className: h1.className,
      style: h1.getAttribute('style'),
      matchedRules,
      computed: {
        fontSize: window.getComputedStyle(h1).fontSize,
        lineHeight: window.getComputedStyle(h1).lineHeight,
      }
    };
  });

  console.log('H1 CSS Info:', JSON.stringify(cssInfo, null, 2));
  await browser.close();
}

debugCss();
