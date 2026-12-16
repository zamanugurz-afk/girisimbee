const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/components/girisimco/grants-incentives/HomeGrantsIncentivesSection.tsx', 'utf8');
const lines = f.split('\n');
console.log('Lines 35-55:');
console.log(lines.slice(35, 55).join('\n'));
