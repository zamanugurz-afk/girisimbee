const http = require('http');

const routes = [
  '/',
  '/kesfet?urgent=1',
  '/kategori/yatirim-ara',
  '/is',
  '/franchise/buy',
  '/isletme-devri',
  '/kesfet',
  '/trend-fikirler',
  '/radar',
  '/is-kurma-asistani',
  '/is-kurma-asistani#legal-section',
  '/is-kurma-asistani#grants-section',
  '/is?jobFlow=hire',
  '/is?jobFlow=seek',
  '/kategori/ortak-bul',
  '/kategori/ortaklik',
  '/kategori/hizmetler',
  '/market',
];

function checkRoute(urlPath) {
  return new Promise((resolve) => {
    const cleanPath = urlPath.split('#')[0];
    http.get(`http://localhost:3000${cleanPath}`, (res) => {
      resolve({ url: urlPath, status: res.statusCode, location: res.headers.location });
    }).on('error', (err) => {
      resolve({ url: urlPath, status: 'ERROR', error: err.message });
    });
  });
}

async function run() {
  for (const r of routes) {
    const res = await checkRoute(r);
    console.log(`${res.url} -> ${res.status} ${res.location ? '-> ' + res.location : ''}`);
  }
}

run();
