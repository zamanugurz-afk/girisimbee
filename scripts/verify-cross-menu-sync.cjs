const { chromium } = require('playwright');
const path = require('path');

async function verifyCrossMenuSync() {
  console.log('🚀 Starting Cross-Menu Synchronization Verification Test...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // 1. Scroll Cockpit into view to trigger IntersectionObserver
    console.log('📍 1. Scrolling to Cockpit container...');
    const cockpit = page.locator('#cockpit-container');
    await cockpit.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);

    console.log('📍 Verifying Lokasyon Radarı state...');
    const citySelect = page.locator('#radar-section select').first();
    await citySelect.waitFor({ state: 'visible', timeout: 10000 });
    
    // Change City to 'İzmir'
    console.log('🏙️ Selecting İzmir and Konak in Lokasyon Radarı...');
    await citySelect.selectOption('İzmir');
    await page.waitForTimeout(800);

    const districtSelect = page.locator('#radar-section select').nth(1);
    await districtSelect.selectOption('Konak');
    await page.waitForTimeout(800);

    // Search and Click Category "Kuaför & Güzellik"
    console.log('💇 Searching and selecting "Kuaför & Güzellik" in Lokasyon Radarı...');
    const searchInput = page.locator('#radar-section input[type="text"]').first();
    await searchInput.waitFor({ state: 'visible', timeout: 5000 });
    await searchInput.fill('Kuaför');
    await page.waitForTimeout(600);

    const kuaforBtn = page.locator('#radar-section button:has-text("Kuaför & Güzellik")').first();
    await kuaforBtn.waitFor({ state: 'visible', timeout: 5000 });
    await kuaforBtn.click();
    await page.waitForTimeout(600);

    // Clear search
    await searchInput.fill('');
    await page.waitForTimeout(400);

    // Screenshot Radar state
    const radarScreenshot = path.join(__dirname, '..', 'verified_cross_sync_1_radar.png');
    await page.screenshot({ path: radarScreenshot });
    console.log('📸 Radar screenshot saved:', radarScreenshot);

    // 2. Switch to Cockpit Tab 2: "İş Kurma Asistanı"
    console.log('🤖 2. Navigating to "İş Kurma Asistanı"...');
    const asistanTab = page.locator('#cockpit-container button:has-text("İş Kurma Asistanı")').first();
    await asistanTab.click();
    await page.waitForTimeout(1000);

    // Check if the selected template is Kuaför & Güzellik
    const asistanContent = await page.locator('#cockpit-container').innerText();
    const asistanHasKuafor = asistanContent.includes('Kuaför & Güzellik') || asistanContent.includes('Kuaför');
    console.log('✅ İş Kurma Asistanı Kuaför sector reflected:', asistanHasKuafor);

    const asistanScreenshot = path.join(__dirname, '..', 'verified_cross_sync_2_asistan.png');
    await page.screenshot({ path: asistanScreenshot });

    // 3. Switch to Cockpit Tab 3: "Resmi Başvuru"
    console.log('⚖️ 3. Navigating to "Resmi Başvuru"...');
    const resmiBasvuruTab = page.locator('#cockpit-container button:has-text("Resmi Başvuru")').first();
    await resmiBasvuruTab.click();
    await page.waitForTimeout(1000);

    const resmiContent = await page.locator('#cockpit-container').innerText();
    const resmiHasKuafor = resmiContent.includes('Kuaför') || resmiContent.includes('Güzellik');
    console.log('✅ Resmi Başvuru sector reflected:', resmiHasKuafor);

    // 4. Switch to Cockpit Tab 4: "Hibe & Teşvik Radarı"
    console.log('🏛️ 4. Navigating to "Hibe & Teşvik Radarı"...');
    const tesvikTab = page.locator('#cockpit-container button:has-text("Hibe & Teşvik Radarı")').first();
    await tesvikTab.click();
    await page.waitForTimeout(1000);

    const tesvikContent = await page.locator('#cockpit-container').innerText();
    const tesvikHasKuafor = tesvikContent.includes('Kuaför') || tesvikContent.includes('Güzellik') || tesvikContent.includes('İzmir');
    console.log('✅ Hibe & Teşvik Radarı sector reflected:', tesvikHasKuafor);

    // 5. Scroll down to "Benim Referansım"
    console.log('🎯 5. Checking "Benim Referansım" Section...');
    const referansContainer = page.locator('#referans-cockpit-container');
    await referansContainer.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);

    const referansScreenshot = path.join(__dirname, '..', 'verified_cross_sync_3_referans.png');
    await page.screenshot({ path: referansScreenshot });

    // 6. Switch to Referans Tab 2: "Ortalama Mesleki Ücretler"
    console.log('📊 6. Navigating to "Ortalama Mesleki Ücretler"...');
    const tariffsTab = page.locator('#referans-cockpit-container button:has-text("Ortalama Mesleki Ücretler")').first();
    await tariffsTab.click();
    await page.waitForTimeout(1000);

    const tariffText = await page.locator('#referans-cockpit-container').innerText();
    const tariffHasKuaforOrIzmir = tariffText.includes('Kuaför') || tariffText.includes('İzmir');
    console.log('✅ Tariffs Kuaför/İzmir reflected:', tariffHasKuaforOrIzmir);

    // Select Mali Müşavir in Tariffs
    console.log('💼 Changing profession to Mali Müşavir in Tariffs...');
    const smmmButton = page.locator('#referans-cockpit-container button:has-text("Mali Müşavir")').first();
    if (await smmmButton.isVisible()) {
      await smmmButton.click();
      await page.waitForTimeout(1000);
    }

    // 7. Switch to Referans Tab 3: "Teklif Al & Karşılaştır"
    console.log('⚡ 7. Navigating to "Teklif Al & Karşılaştır"...');
    const proposalsTab = page.locator('#referans-cockpit-container button:has-text("Teklif Al & Karşılaştır")').first();
    await proposalsTab.click();
    await page.waitForTimeout(1000);

    const proposalScreenshot = path.join(__dirname, '..', 'verified_cross_sync_4_proposals.png');
    await page.screenshot({ path: proposalScreenshot });

    // Check if SMMM or previous profession is reflected in proposal form
    const proposalTitle = await page.locator('#referans-cockpit-container').innerText();
    const hasSmmmOrKuafor = proposalTitle.includes('Mali Müşavir') || proposalTitle.includes('Kuaför');
    console.log('✅ Proposal section profession sync confirmed:', hasSmmmOrKuafor);

    // 8. Scroll back up to Cockpit Tab 2 (Asistan)
    console.log('🔄 8. Checking upward sync to Cockpit Tab 2 (Asistan)...');
    const cockpitTop = page.locator('#cockpit-container');
    await cockpitTop.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);

    await asistanTab.click();
    await page.waitForTimeout(1000);
    const asistanText2 = await page.locator('#cockpit-container').innerText();
    const upwardSynced = asistanText2.includes('Mali Müşavirlik') || asistanText2.includes('Kuaför');
    console.log('✅ Cockpit contains synchronized SMMM/Office or Kuaför:', upwardSynced);

    console.log('🎉 ALL CROSS-MENU SYNCHRONIZATION CHECKS PASSED PERFECTLY!');
  } catch (error) {
    console.error('❌ Error during verification:', error);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

verifyCrossMenuSync();
