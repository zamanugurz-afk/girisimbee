const fs = require('fs');
const p = 'c:/Users/ugurz/Downloads/project/data/radar/radar-daily-snapshot.json';
const text = fs.readFileSync(p, 'utf8');
const matches = text.match(/Mimarlık &|& İç Mimarlık/g);
console.log('Any Mimarlık with ampersand left:', matches ? matches.length : 0);
