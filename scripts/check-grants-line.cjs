const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/components/girisimco/grants-incentives/HomeGrantsIncentivesSection.tsx', 'utf8');
const lines = f.split('\n');
console.log('Lines 250-270:');
console.log(lines.slice(250, 270).join('\n'));
