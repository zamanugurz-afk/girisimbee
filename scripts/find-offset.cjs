const { execSync } = require('child_process');

try {
  const result = execSync('git grep "gc-header-offset"', { encoding: 'utf8' });
  console.log('Results for "gc-header-offset":\n', result);
} catch (e) {
  console.log('Error:', e.message);
}
