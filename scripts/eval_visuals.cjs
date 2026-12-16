const { chromium } = require('playwright');

async function evaluateVisuals() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  
  await page.goto('file:///C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/test_network_visual_options.png');
  // Both are saved in test_network_visual_options.png
  await browser.close();
  console.log('Evaluated');
}

evaluateVisuals();
