const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/components/girisimco/platform-home.tsx', 'utf8');
const lines = f.split('\n');
console.log('Lines 50-120:');
console.log(lines.slice(50, 120).join('\n'));
