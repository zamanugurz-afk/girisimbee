const fs = require('fs');

const headerContent = fs.readFileSync('components/girisimco/header.tsx', 'utf8');

// Extract all Link hrefs in header.tsx
const linkRegex = /<Link[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/Link>/g;
let match;
const links = [];

while ((match = linkRegex.exec(headerContent)) !== null) {
  const href = match[1];
  const inner = match[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  links.push({ href, label: inner });
}

console.log('Total Links in Header:', links.length);
links.forEach((l, i) => {
  console.log(`${i + 1}. [${l.label}] -> ${l.href}`);
});
