const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/app/globals.css', 'utf8');
const lines = f.split('\n');
console.log('Lines 270-290:');
console.log(lines.slice(270, 290).join('\n'));
