const execSync = require('child_process').execSync;

try {
  const diff = execSync('git log -n 5 -p -- features/professional-tariffs/data/profession-tariff-catalog.ts', { encoding: 'utf8' });
  console.log(diff.slice(0, 2000));
} catch(e) {
  console.error(e);
}
