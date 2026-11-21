const routes = [
  '/admin',
  '/admin/dashboard',
  '/admin/users',
  '/admin/companies',
  '/admin/listings',
  '/admin/trend-fikirler',
  '/admin/placements',
  '/admin/verifications',
  '/admin/moderation',
  '/admin/moderation/content',
  '/admin/moderation/words',
  '/admin/iletisim-talepleri',
  '/admin/payments',
  '/admin/packages',
  '/admin/coupons',
  '/admin/market',
  '/admin/reklam',
  '/admin/destek',
  '/admin/notifications',
  '/admin/reports',
  '/admin/reports/moderation',
  '/admin/content',
  '/admin/seo',
  '/admin/izin-saklama',
  '/admin/kvkk-izinleri',
  '/admin/settings',
  '/admin/logs',
  '/admin/search'
];

async function checkRoutes() {
  console.log('Testing all admin routes with test_session=1...');
  for (const r of routes) {
    try {
      const res = await fetch(`http://localhost:3000${r}?test_session=1`, {
        headers: {
          'Cookie': 'girisimbee_demo_auth=1; gb_preview=1'
        },
        redirect: 'manual'
      });
      const location = res.headers.get('location') || '';
      console.log(`${r.padEnd(35)} -> HTTP ${res.status} ${location ? `(Redirect: ${location})` : ''}`);
    } catch (e) {
      console.log(`${r.padEnd(35)} -> ERROR: ${e.message}`);
    }
  }
}

checkRoutes();
