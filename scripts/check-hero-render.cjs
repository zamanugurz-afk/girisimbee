const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/components/girisimco/hero/PlatformHero.tsx', 'utf8');
const lines = f.split('\n');
console.log(lines.slice(535, 560).join('\n'));
