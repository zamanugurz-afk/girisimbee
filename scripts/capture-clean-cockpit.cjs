const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  
  const sec = await page.$('#referans-section');
  if (sec) {
    const container = await sec.$('.rounded-3xl');
    if (container) {
      await container.screenshot({
        path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/referansim_perfect_cockpit.png'
      });
      console.log('Saved referansim_perfect_cockpit.png');
    }
    
    const cols = await sec.$$('.grid > div');
    if (cols.length >= 3) {
      await cols[2].screenshot({
        path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/referansim_right_perfect_fit.png'
      });
      console.log('Saved referansim_right_perfect_fit.png');
    }
  }
  
  await browser.close();
})();
