const fs = require('fs');

const content = fs.readFileSync('components/girisimco/header.tsx', 'utf8');

// Find all href occurrences
const hrefMatches = [...content.matchAll(/href=["']([^"']+)["']/g)].map(m => m[1]);
console.log('Unique hrefs in header.tsx:');
const unique = [...new Set(hrefMatches)];
unique.forEach((u, i) => console.log(`${i + 1}. ${u}`));
