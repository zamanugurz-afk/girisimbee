const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/components/girisimco/home/HomeInvestmentRadarSection.tsx', 'utf8');
const lines = f.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('categoryLabel') || l.includes('poi') || l.includes('Ruler') || l.includes('Mimarlık') || l.includes('name')) {
    if (idx > 700 && idx < 1000) {
      console.log(`${idx+1}: ${l}`);
    }
  }
});
