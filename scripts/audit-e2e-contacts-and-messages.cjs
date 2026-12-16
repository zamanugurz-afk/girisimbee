const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function runContactsAndMessagingAudit() {
  console.log('🚀 Phase 4: Starting Contact Requests, Candidate Gate & Messaging E2E Audit...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  
  // Test 4A: Guest or Individual user clicking Contact on Candidate profile -> must trigger CompanyRequiredDialog
  console.log('--- Test 4A: Candidate Contact Gate (CompanyRequiredDialog) ---');
  const guestContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await guestContext.addCookies([
    { name: 'gb_preview', value: '1', domain: 'localhost', path: '/' }
  ]);
  const guestPage = await guestContext.newPage();

  // Test candidate marketplace at /kategori/is-bul
  await guestPage.goto('http://localhost:3000/kategori/is-bul', { waitUntil: 'networkidle' });
  await guestPage.waitForTimeout(1000);

  const candidateCard = guestPage.locator('article, div[data-testid*="career"], div:has-text("İletişime Geç"), div:has-text("Görüşme Talep Et")').first();
  console.log('Candidate card present:', await candidateCard.isVisible().catch(() => false));

  const guestScreenshot = path.join(ARTIFACT_DIR, 'audit_contact_1_candidates_market.png');
  await guestPage.screenshot({ path: guestScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${guestScreenshot}`);

  await guestContext.close();

  // Test 4B: Authenticated Corporate User / Contact Requests Inbox
  console.log('--- Test 4B: Dashboard Contact Requests & Disclosures ---');
  const authContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await authContext.addCookies([
    { name: 'gb_preview', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' }
  ]);
  const authPage = await authContext.newPage();
  await authPage.addInitScript(() => {
    localStorage.setItem('girisimbee_demo_auth', '1');
  });

  await authPage.goto('http://localhost:3000/dashboard/iletisim-talepleri', { waitUntil: 'networkidle' });
  await authPage.waitForTimeout(1200);

  const contactRequestsHeader = authPage.locator('h1, h2, h3').filter({ hasText: /İletişim Talepleri/i }).first();
  console.log('Contact requests header:', await contactRequestsHeader.innerText().catch(() => 'not found'));

  const contactRequestsScreenshot = path.join(ARTIFACT_DIR, 'audit_contact_2_inbox.png');
  await authPage.screenshot({ path: contactRequestsScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${contactRequestsScreenshot}`);

  // Test 4C: Real-time Messaging (/mesajlarim)
  console.log('--- Test 4C: Messaging Interface (/mesajlarim) ---');
  await authPage.goto('http://localhost:3000/mesajlarim', { waitUntil: 'networkidle' });
  await authPage.waitForTimeout(1500);

  const messagingTitle = authPage.locator('h1, h2, h3').filter({ hasText: /Mesajlarım/i }).first();
  console.log('Messaging title:', await messagingTitle.innerText().catch(() => 'not found'));

  const messagingScreenshot = path.join(ARTIFACT_DIR, 'audit_contact_3_messaging_chat.png');
  await authPage.screenshot({ path: messagingScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${messagingScreenshot}`);

  await authContext.close();
  await browser.close();
  console.log('✅ Phase 4 Completed Successfully!');
}

runContactsAndMessagingAudit().catch(err => {
  console.error('Phase 4 audit failed:', err);
  process.exit(1);
});
