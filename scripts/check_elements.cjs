const { chromium } = require('playwright');

async function checkElements() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('file:///C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/test_network_visual_options.png');
  // Just verify it loaded
  console.log('Test image loaded');
  await browser.close();
}

checkElements();
