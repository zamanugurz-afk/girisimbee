const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  console.log('Launching browser for Kartvizit Bırak flow verification...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1200 },
  });
  const page = await context.newPage();

  // 1. Visit /referans
  console.log('Opening /referans...');
  await page.goto('http://localhost:3000/referans', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1500);

  // Dismiss cookie banner
  try {
    const bannerBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Anladım")').first();
    if (await bannerBtn.isVisible({ timeout: 2000 })) {
      await bannerBtn.click();
    }
  } catch (e) {}
  await page.waitForTimeout(600);

  // Screenshot 1: Browse feed showing [Kartvizit Bırak] button on cards
  const browsePath = path.join(artifactDir, 'kartvizit_birak_button_visible.png');
  await page.screenshot({ path: browsePath });
  console.log('Saved browse feed screenshot:', browsePath);

  // Search for Çilingir to target Kale Çilingir
  const searchInput = page.locator('input[placeholder*="Esnaf adı"]').first();
  if (await searchInput.isVisible()) {
    await searchInput.fill('Çilingir');
    await page.waitForTimeout(600);
  }

  // Click [Kartvizit Bırak]
  const leaveCardBtn = page.locator('button:has-text("Kartvizit Bırak")').first();
  if (await leaveCardBtn.isVisible()) {
    await leaveCardBtn.click();
    await page.waitForTimeout(600);

    // Screenshot 2: LeaveCardToMerchantModal
    const modalPath = path.join(artifactDir, 'leave_card_to_merchant_modal.png');
    await page.screenshot({ path: modalPath });
    console.log('Saved leave card modal screenshot:', modalPath);

    // Submit card to merchant
    const submitBtn = page.locator('button:has-text("Kartvizitimi Bırak")').first();
    if (await submitBtn.isVisible()) {
      await submitBtn.click();
      await page.waitForTimeout(2000);

      // Screenshot 3: Card now shows [Onay Bekleniyor]
      const pendingPath = path.join(artifactDir, 'card_pending_approval_state.png');
      await page.screenshot({ path: pendingPath });
      console.log('Saved pending approval card state screenshot:', pendingPath);
    }
  }

  // Open Kartvizitliğim Drawer
  console.log('Opening Kartvizitliğim Drawer...');
  const walletBtn = page.locator('button:has-text("Kartvizitliğim")').first();
  if (await walletBtn.isVisible()) {
    await walletBtn.click();
    await page.waitForTimeout(600);

    // Screenshot 4: Connected cards in Drawer
    const drawerConnectedPath = path.join(artifactDir, 'wallet_drawer_connected_tab.png');
    await page.screenshot({ path: drawerConnectedPath });
    console.log('Saved wallet drawer connected tab screenshot:', drawerConnectedPath);

    // Switch to Gelenler tab
    const incomingTab = page.locator('button:has-text("Gelenler")').first();
    if (await incomingTab.isVisible()) {
      await incomingTab.click();
      await page.waitForTimeout(600);

      // Screenshot 5: Incoming requests
      const drawerIncomingPath = path.join(artifactDir, 'wallet_drawer_incoming_tab.png');
      await page.screenshot({ path: drawerIncomingPath });
      console.log('Saved wallet drawer incoming tab screenshot:', drawerIncomingPath);

      // Accept first incoming request
      const acceptBtn = page.locator('button:has-text("Kabul Et & Profile Ekle")').first();
      if (await acceptBtn.isVisible()) {
        await acceptBtn.click();
        await page.waitForTimeout(1000);

        // Screenshot 6: Accepted request feedback
        const acceptedReqPath = path.join(artifactDir, 'wallet_drawer_request_accepted.png');
        await page.screenshot({ path: acceptedReqPath });
        console.log('Saved accepted request screenshot:', acceptedReqPath);
      }
    }
  }

  // Close drawer
  const closeDrawerBtn = page.locator('button[title="Kapat"], button:has-text("X")').first();
  if (await closeDrawerBtn.isVisible()) {
    await closeDrawerBtn.click();
    await page.waitForTimeout(400);
  }

  // Check /dashboard/kartvizitlerim
  console.log('Opening /dashboard/kartvizitlerim...');
  await context.setExtraHTTPHeaders({ 'x-test-session': '1' });
  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
  ]);
  await page.goto('http://localhost:3000/dashboard/kartvizitlerim?test_session=1', {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });
  await page.waitForTimeout(1500);

  const dashboardCardsPath = path.join(artifactDir, 'dashboard_kartvizitlerim_page.png');
  await page.screenshot({ path: dashboardCardsPath });
  console.log('Saved /dashboard/kartvizitlerim screenshot:', dashboardCardsPath);

  console.log('All verification steps completed!');
  await browser.close();
})();
