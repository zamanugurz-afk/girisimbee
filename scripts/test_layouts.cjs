const { chromium } = require('playwright');
const path = require('path');

async function testLayouts() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });

  // Create test page with 6 nodes
  await page.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <script src="https://cdn.tailwindcss.com"></script>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
        body { font-family: 'Plus Jakarta Sans', sans-serif; background: #f8fafc; }
      </style>
    </head>
    <body class="p-8 flex gap-8 items-center justify-center">
      <!-- 6 NODES DESIGN -->
      <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h3 class="text-sm font-bold text-slate-500 mb-4 text-center">6 Nodes (Matching 6 Hero Slides)</h3>
        <div class="relative w-[420px] h-[420px] border border-dashed border-slate-300 rounded-full flex items-center justify-center">
          <!-- Guide rings -->
          <div class="absolute inset-[10%] rounded-full border border-slate-200"></div>
          <div class="absolute inset-[25%] rounded-full border border-dashed border-indigo-200"></div>
          
          <!-- Center Bee -->
          <div class="absolute z-20 w-24 h-24 rounded-full bg-amber-400 ring-4 ring-amber-200 flex items-center justify-center font-black text-2xl shadow-lg">
            🐝
          </div>

          <!-- 6 Nodes -->
          <!-- 1. Lokasyon Radarı (Top: 270 deg) -->
          <div class="absolute z-10 flex flex-col items-center gap-1" style="top: 2%; left: 50%; transform: translateX(-50%);">
            <div class="w-9 h-9 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-sm font-bold shadow-xs">📍</div>
            <span class="bg-white border border-slate-200 rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs whitespace-nowrap">Lokasyon Radarı</span>
          </div>

          <!-- 2. İş Kurma Asistanı (Top-Right: ~330 deg) -->
          <div class="absolute z-10 flex flex-col items-center gap-1" style="top: 16%; right: 4%; transform: translateX(0);">
            <div class="w-9 h-9 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-sm font-bold shadow-xs">🤖</div>
            <span class="bg-white border border-slate-200 rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs whitespace-nowrap">İş Kurma Asistanı</span>
          </div>

          <!-- 3. Resmi Başvuru (Bottom-Right: ~30 deg) -->
          <div class="absolute z-10 flex flex-col items-center gap-1" style="bottom: 16%; right: 4%; transform: translateX(0);">
            <div class="w-9 h-9 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold shadow-xs">⚖️</div>
            <span class="bg-white border border-slate-200 rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs whitespace-nowrap">Resmi Başvuru</span>
          </div>

          <!-- 4. Hibe & Teşvik (Bottom: 90 deg) -->
          <div class="absolute z-10 flex flex-col items-center gap-1" style="bottom: 2%; left: 50%; transform: translateX(-50%);">
            <div class="w-9 h-9 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-sm font-bold shadow-xs">🏛️</div>
            <span class="bg-white border border-slate-200 rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs whitespace-nowrap">Hibe & Teşvik</span>
          </div>

          <!-- 5. Benim Referansım (Bottom-Left: ~150 deg) -->
          <div class="absolute z-10 flex flex-col items-center gap-1" style="bottom: 16%; left: 4%; transform: translateX(0);">
            <div class="w-9 h-9 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-sm font-bold shadow-xs">🤝</div>
            <span class="bg-white border border-slate-200 rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs whitespace-nowrap">Benim Referansım</span>
          </div>

          <!-- 6. Girişimbee Market (Top-Left: ~210 deg) -->
          <div class="absolute z-10 flex flex-col items-center gap-1" style="top: 16%; left: 4%; transform: translateX(0);">
            <div class="w-9 h-9 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-sm font-bold shadow-xs">✨</div>
            <span class="bg-white border border-slate-200 rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-xs whitespace-nowrap">Girişimbee Market</span>
          </div>
        </div>
      </div>

      <!-- 4 NODES DESIGN (Core Kokpit) -->
      <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h3 class="text-sm font-bold text-slate-500 mb-4 text-center">4 Nodes (The 4 Unified Cockpit Engines)</h3>
        <div class="relative w-[420px] h-[420px] border border-dashed border-slate-300 rounded-full flex items-center justify-center">
          <!-- Guide rings -->
          <div class="absolute inset-[10%] rounded-full border border-slate-200"></div>
          <div class="absolute inset-[25%] rounded-full border border-dashed border-indigo-200"></div>
          
          <!-- Center Bee -->
          <div class="absolute z-20 w-24 h-24 rounded-full bg-amber-400 ring-4 ring-amber-200 flex items-center justify-center font-black text-2xl shadow-lg">
            🐝
          </div>

          <!-- 1. Lokasyon Radarı (Top) -->
          <div class="absolute z-10 flex flex-col items-center gap-1.5" style="top: 2%; left: 50%; transform: translateX(-50%);">
            <div class="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-base font-bold shadow-xs">📍</div>
            <span class="bg-white border border-slate-200 rounded-full px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs whitespace-nowrap">Lokasyon Radarı</span>
          </div>

          <!-- 2. İş Kurma Asistanı (Right) -->
          <div class="absolute z-10 flex flex-col items-center gap-1.5" style="right: 2%; top: 50%; transform: translateY(-50%);">
            <div class="w-10 h-10 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center text-base font-bold shadow-xs">🤖</div>
            <span class="bg-white border border-slate-200 rounded-full px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs whitespace-nowrap">İş Kurma Asistanı</span>
          </div>

          <!-- 3. Hibe & Teşvik Radarı (Bottom) -->
          <div class="absolute z-10 flex flex-col items-center gap-1.5" style="bottom: 2%; left: 50%; transform: translateX(-50%);">
            <div class="w-10 h-10 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center text-base font-bold shadow-xs">🏛️</div>
            <span class="bg-white border border-slate-200 rounded-full px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs whitespace-nowrap">Hibe & Teşvik Radarı</span>
          </div>

          <!-- 4. Resmi Başvuru Süreci (Left) -->
          <div class="absolute z-10 flex flex-col items-center gap-1.5" style="left: 2%; top: 50%; transform: translateY(-50%);">
            <div class="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-base font-bold shadow-xs">⚖️</div>
            <span class="bg-white border border-slate-200 rounded-full px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs whitespace-nowrap">Resmi Başvuru Süreci</span>
          </div>
        </div>
      </div>
    </body>
    </html>
  `);

  await page.waitForTimeout(500);
  await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/test_network_visual_options.png' });
  await browser.close();
  console.log('Saved test_network_visual_options.png');
}

testLayouts();
