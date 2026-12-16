const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/components/girisimco/platform-home.tsx', 'utf8');
const lines = f.split('\n');
console.log('Lines 60-72:');
console.log(lines.slice(60, 72).join('\n'));
