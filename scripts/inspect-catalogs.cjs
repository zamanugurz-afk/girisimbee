const fs = require('fs');

const f1 = 'c:/Users/ugurz/Downloads/project/features/merchant-referral/data/merchant-referral-catalog.ts';
const f2 = 'c:/Users/ugurz/Downloads/project/features/professional-tariffs/data/profession-tariff-catalog.ts';
const f3 = 'c:/Users/ugurz/Downloads/project/features/radar/config/radar.config.ts';

[f1, f2, f3].forEach(file => {
  console.log('=== ' + file + ' ===');
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.forEach((l, idx) => {
    if (l.includes('&') || l.includes('Mimarlık')) {
      console.log(`${idx+1}: ${l.trim()}`);
    }
  });
});
