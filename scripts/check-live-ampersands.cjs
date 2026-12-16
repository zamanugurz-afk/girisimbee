const { chromium } = require('playwright');

async function checkSiteAmpersands() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  const urls = [
    'http://localhost:3000',
    'http://localhost:3000/mesleki-ucretler',
    'http://localhost:3000/is-kurma-asistani',
    'http://localhost:3000/hibe-tesvik',
    'http://localhost:3000/resmi-basvuru'
  ];

  for (const url of urls) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(1000);

      const ampElements = await page.evaluate(() => {
        const found = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          const txt = node.textContent;
          // check for " & "
          if (/\s&\s/.test(txt) || /Mimarlık\s*&/i.test(txt) || /Hibe\s*&/i.test(txt)) {
            // ignore script / style
            const parent = node.parentElement;
            if (parent && parent.tagName !== 'SCRIPT' && parent.tagName !== 'STYLE') {
              found.push({
                tag: parent.tagName,
                class: parent.className,
                text: txt.trim(),
                parentText: parent.innerText.slice(0, 100)
              });
            }
          }
        }
        return found;
      });

      console.log(`URL: ${url} -> Found ${ampElements.length} text nodes with ampersand:`);
      ampElements.forEach(item => {
        console.log(`  [${item.tag}.${item.class}] -> "${item.text}"`);
      });
    } catch(e) {
      console.log(`Error checking ${url}:`, e.message);
    }
  }

  await browser.close();
}

checkSiteAmpersands();
