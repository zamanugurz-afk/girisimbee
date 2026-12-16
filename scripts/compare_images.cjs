const fs = require('fs');
const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  
  // Create an HTML to display both images side by side
  const img1 = 'file:///C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/.user_uploaded/media_1795821468386_06eb3585.jpg';
  const img2 = 'file:///C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/.user_uploaded/media_1795876536275_9a170b4c.jpg';
  
  await page.setContent(`
    <html>
      <body style="margin:0; background:#111; color:white; font-family:sans-serif; display:flex; flex-direction:column; gap:20px; padding:20px;">
        <div>
          <h2>Image 1: media_1795821468386_06eb3585.jpg (Previous Request 5)</h2>
          <img src="${img1}" style="max-width:100%; border:2px solid #555;" />
        </div>
        <div>
          <h2>Image 2: media_1795876536275_9a170b4c.jpg (Current Request 10)</h2>
          <img src="${img2}" style="max-width:100%; border:2px solid #555;" />
        </div>
      </body>
    </html>
  `);
  
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/compared_uploaded_images.png', fullPage: true });
  await browser.close();
  console.log('Saved compared_uploaded_images.png');
}

main();
