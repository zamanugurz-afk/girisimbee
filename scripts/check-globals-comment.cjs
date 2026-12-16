const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/app/globals.css', 'utf8');
const lines = f.split('\n');
console.log('Lines 275-315:');
console.log(lines.slice(275, 315).join('\n'));
