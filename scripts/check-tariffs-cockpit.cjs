const fs = require('fs');
const path = require('path');

const files = [
  'c:/Users/ugurz/Downloads/project/components/girisimco/referans/HomeProfessionalTariffsCockpit.tsx',
  'c:/Users/ugurz/Downloads/project/app/mesleki-ucretler/page.tsx',
  'c:/Users/ugurz/Downloads/project/features/professional-tariffs/data/profession-tariff-catalog.ts',
  'c:/Users/ugurz/Downloads/project/components/girisimco/home/HomeGirisimbeeReferansSection.tsx'
];

files.forEach(f => {
  if (fs.existsSync(f)) {
    console.log('=== ' + f + ' ===');
    const content = fs.readFileSync(f, 'utf8');
    content.split('\n').forEach((l, idx) => {
      if (l.includes('Mimarlık') || l.includes('iconEmoji') || l.includes('&')) {
        console.log(`  Line ${idx+1}: ${l.trim()}`);
      }
    });
  }
});
