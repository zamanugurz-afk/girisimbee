const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/components/girisimco/hero/hero-network.tsx', 'utf8');
const lines = f.split('\n');
console.log('Lines 300 to 508:');
console.log(lines.slice(300, 508).join('\n'));
