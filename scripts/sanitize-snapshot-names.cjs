const fs = require('fs');
const p = 'c:/Users/ugurz/Downloads/project/data/radar/radar-daily-snapshot.json';
let text = fs.readFileSync(p, 'utf8');
text = text.replace(/"name": "([^"]*) & ([^"]*)"/g, '"name": "$1 ve $2"');
text = text.replace(/"categoryLabel": "([^"]*) & ([^"]*)"/g, '"categoryLabel": "$1 ve $2"');
fs.writeFileSync(p, text, 'utf8');
console.log('Sanitized names and category labels in snapshot.');
