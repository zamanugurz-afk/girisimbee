const { execSync } = require('child_process');
try {
  const out = execSync('git log -n 10 --oneline', { encoding: 'utf8' });
  console.log(out);
} catch (e) {
  console.error(e);
}
