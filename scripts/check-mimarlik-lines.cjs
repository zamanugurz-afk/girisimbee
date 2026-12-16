const fs = require('fs');
const p = 'c:/Users/ugurz/Downloads/project/data/radar/radar-daily-snapshot.json';
const text = fs.readFileSync(p, 'utf8');
const lines = text.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('Mimarlık &') || l.includes('& İç Mimarlık')) {
    console.log(`${idx+1}: ${l.trim()}`);
  }
});
