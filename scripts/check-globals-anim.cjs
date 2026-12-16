const fs = require('fs');

const f = fs.readFileSync('c:/Users/ugurz/Downloads/project/app/globals.css', 'utf8');
const lines = f.split('\n');
console.log('Lines 260-280:');
console.log(lines.slice(260, 280).join('\n'));
