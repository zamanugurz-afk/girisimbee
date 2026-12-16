const http = require('http');

const urls = [
  'http://localhost:3000/',
  'http://localhost:3000/referans',
  'http://localhost:3000/giris',
];

(async () => {
  for (const url of urls) {
    try {
      const res = await fetch(url);
      console.log(`Warmed up: ${url} -> Status ${res.status}`);
    } catch (e) {
      console.error(`Failed ${url}:`, e.message);
    }
  }
})();
