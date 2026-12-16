const fs = require('fs');

const candidates = JSON.parse(fs.readFileSync('scripts/site-amp-candidates.json', 'utf8'));

let jsxLines = [];
candidates.forEach(c => {
  if (c.jsx && c.jsx.length > 0) {
    jsxLines.push(c);
  }
});

console.log(`Found ${jsxLines.length} candidate lines with JSX regex.`);
console.log('Sample 30 lines:');
jsxLines.slice(0, 30).forEach(j => {
  console.log(`${j.file}:${j.line} -> ${j.raw}`);
});
