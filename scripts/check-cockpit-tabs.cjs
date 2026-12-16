const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/components/girisimco/home/HomeUnifiedCockpitSection.tsx', 'utf8');
const lines = f.split('\n');
console.log('Lines 50-130:');
console.log(lines.slice(50, 130).join('\n'));
