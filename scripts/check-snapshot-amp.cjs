const fs = require('fs');

const p = 'c:/Users/ugurz/Downloads/project/data/radar/radar-daily-snapshot.json';
const text = fs.readFileSync(p, 'utf8');
const matches = text.match(/Mimarlık & İç Mimarlık/g);
console.log('Matches in snapshot:', matches ? matches.length : 0);
const allAmpMatches = text.match(/"[^"]*&[^"]*"/g);
console.log('Total string fields with ampersand in snapshot:', allAmpMatches ? allAmpMatches.length : 0);
if (allAmpMatches) {
  console.log('Sample matches:', allAmpMatches.slice(0, 10));
}
