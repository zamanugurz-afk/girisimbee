const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  
  // Find profession buttons on the left and click 'Kasap & Şarküteri'
  const kasapBtn = await page.$('button:has-text("Kasap & Şarküteri")');
  if (kasapBtn) {
    await kasapBtn.click();
    await page.waitForTimeout(500);
    
    const cardTitle = await page.evaluate(() => {
      const sec = document.querySelector('#referans-section');
      const rightCol = sec.querySelectorAll('.grid > div')[2];
      const card2Header = rightCol.querySelectorAll('.rounded-2xl')[1].querySelector('.font-bold');
      return card2Header ? card2Header.textContent.trim() : null;
    });
    console.log('After clicking Kasap, Card 2 title is:', cardTitle);
  }
  
  await browser.close();
})();
