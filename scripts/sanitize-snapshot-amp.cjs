const fs = require('fs');

const p = 'c:/Users/ugurz/Downloads/project/data/radar/radar-daily-snapshot.json';
let text = fs.readFileSync(p, 'utf8');

// Replace Mimarlık & İç Mimarlık
const countMimarlik = (text.match(/Mimarlık & İç Mimarlık/g) || []).length;
text = text.replace(/Mimarlık & İç Mimarlık/g, 'Mimarlık ve İç Mimarlık');
console.log(`Replaced ${countMimarlik} occurrences of "Mimarlık & İç Mimarlık"`);

// Replace categoryLabel ampersands
let catCount = 0;
text = text.replace(/"categoryLabel":\s*"([^"]*)&([^"]*)"/g, (match, p1, p2) => {
  catCount++;
  return `"categoryLabel": "${p1.trim()} ve ${p2.trim()}"`;
});
console.log(`Replaced ${catCount} ampersands in categoryLabel`);

fs.writeFileSync(p, text, 'utf8');
console.log('Saved radar-daily-snapshot.json');
