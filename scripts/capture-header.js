const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function capture() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const viewports = [1024, 1150, 1280, 1440];
  const outDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\header_evidence';
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  for (const width of viewports) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
    const header = await page.$('header');
    if (header) {
      const outPath = path.join(outDir, `header-${width}.png`);
      await header.screenshot({ path: outPath });
      console.log(`Captured header at ${width}px to ${outPath}`);
    } else {
      console.log(`Header not found at ${width}px`);
    }
    await page.close();
  }

  await browser.close();
  console.log('Done captures');
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
