const { execSync } = require('child_process');

try {
  const result = execSync('git grep "Ana Sayfaya D"', { encoding: 'utf8' });
  console.log('Results for "Ana Sayfaya D":\n', result);
} catch (e) {
  console.log('Error or not found:', e.message);
}

try {
  const result2 = execSync('git grep -i "is-kurma-asistani"', { encoding: 'utf8' });
  console.log('Results for is-kurma-asistani:\n', result2);
} catch (e) {
  console.log('Error or not found 2:', e.message);
}
