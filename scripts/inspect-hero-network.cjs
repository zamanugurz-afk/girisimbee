const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/components/girisimco/hero/hero-network.tsx', 'utf8');
const lines = f.split('\n');
console.log('Total lines:', lines.length);
lines.forEach((l, idx) => {
  if (idx < 120 || l.includes('beam') || l.includes('pointer') || l.includes('angle') || l.includes('activeSlideIndex') || l.includes('&')) {
    console.log(`${idx+1}: ${l}`);
  }
});
