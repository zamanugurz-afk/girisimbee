const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/components/girisimco/hero/PlatformHero.tsx', 'utf8');
const lines = f.split('\n');
console.log('Total lines:', lines.length);
lines.forEach((l, idx) => {
  if (idx < 50 || l.includes('rounded-3xl') || l.includes('border') || l.includes('shadow') || l.includes('GC_PAGE_CONTAINER_CLASS')) {
    console.log(`${idx+1}: ${l}`);
  }
});
