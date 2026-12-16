const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  
  const metrics = await page.evaluate(() => {
    const sec = document.querySelector('#referans-section');
    const container = sec.querySelector('.rounded-3xl');
    const containerRect = container.getBoundingClientRect();
    
    const grid = container.querySelector('.grid');
    const cols = Array.from(grid.children);
    const rightCol = cols[2];
    const rightCards = Array.from(rightCol.children);
    
    const card3 = rightCards[2];
    const card3Rect = card3.getBoundingClientRect();
    
    const lastBtn = card3.querySelector('button:last-child');
    const lastBtnRect = lastBtn.getBoundingClientRect();
    
    return {
      containerBottom: containerRect.bottom,
      card3Bottom: card3Rect.bottom,
      card3DistanceToContainerBottom: containerRect.bottom - card3Rect.bottom,
      lastBtnBottom: lastBtnRect.bottom,
      lastBtnDistanceToContainerBottom: containerRect.bottom - lastBtnRect.bottom,
      isLastBtnFullyInsideContainer: lastBtnRect.bottom < containerRect.bottom
    };
  });
  
  console.log(JSON.stringify(metrics, null, 2));
  
  // Save screenshots of the container and bottom card to verify visually
  const sec = await page.$('#referans-section');
  const container = await sec.$('.rounded-3xl');
  await container.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/referansim_container_no_overflow.png' });
  
  const rightCol = await page.$('.lg\\:col-span-3');
  await rightCol.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/referansim_right_col_perfect_fit.png' });
  
  await browser.close();
})();
