const fs = require('fs');
const path = require('path');

// Target directories for site-wide UI and data replacement
const TARGET_DIRS = ['components', 'app', 'features', 'lib', 'data/tariffs', 'data/trend-ideas'];

function getFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    if (['node_modules', '.next', '.git', '.gemini', 'artifacts'].includes(file)) continue;
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      results = results.concat(getFiles(full));
    } else if (/\.(tsx|ts|json)$/.test(file) && !file.endsWith('.d.ts')) {
      results.push(full);
    }
  }
  return results;
}

function replaceAmpersandsInContent(content, filePath) {
  // We want to replace ' & ' with ' ve ' in:
  // 1. Double quoted strings: " ... & ... "
  // 2. Single quoted strings: ' ... & ... '
  // 3. Backtick template strings: ` ... & ... `
  // 4. JSX text between > and <
  //
  // Safety constraints:
  // - Do NOT replace '&&'
  // - Do NOT replace '&amp;', '&nbsp;', '&quot;' etc.
  // - Do NOT replace '?a=1&b=2' (URLs without spaces around &)
  // - Do NOT replace TypeScript type intersections (e.g. `as A & B` or `type X = A & B` or `& {`)

  let changed = false;
  let newContent = content;

  // Pattern 1: Double-quoted strings containing " ... & ... "
  newContent = newContent.replace(/"([^"\\]*(?:\\.[^"\\]*)*)"/g, (match, inner) => {
    if (/\s+&\s+/.test(inner)) {
      // Don't replace if it's git/shell command or URL
      if (inner.includes('&&') || inner.startsWith('http://') || inner.startsWith('https://') || inner.includes('git ') || inner.includes('npm ')) {
        return match;
      }
      changed = true;
      const replaced = inner.replace(/\s+&\s+/g, ' ve ');
      return `"${replaced}"`;
    }
    return match;
  });

  // Pattern 2: Single-quoted strings containing ' ... & ... '
  newContent = newContent.replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (match, inner) => {
    if (/\s+&\s+/.test(inner)) {
      if (inner.includes('&&') || inner.startsWith('http://') || inner.startsWith('https://') || inner.includes('git ') || inner.includes('npm ')) {
        return match;
      }
      changed = true;
      const replaced = inner.replace(/\s+&\s+/g, ' ve ');
      return `'${replaced}'`;
    }
    return match;
  });

  // Pattern 3: Template literals containing ` ... & ... `
  // Handle simple template literals without nested complex interpolation containing types
  newContent = newContent.replace(/`([^`\\]*(?:\\.[^`\\]*)*)`/g, (match, inner) => {
    if (/\s+&\s+/.test(inner)) {
      // Check if '&' is inside ${ ... } where it might be a type or logic
      // Split by ${...}
      let parts = inner.split(/(\$\{[^}]+\})/g);
      let localChanged = false;
      let newInner = parts.map(part => {
        if (part.startsWith('${') && part.endsWith('}')) {
          // Inside interpolation - don't replace if it looks like code
          return part;
        }
        if (/\s+&\s+/.test(part)) {
          localChanged = true;
          return part.replace(/\s+&\s+/g, ' ve ');
        }
        return part;
      }).join('');

      if (localChanged) {
        changed = true;
        return `\`${newInner}\``;
      }
    }
    return match;
  });

  // Pattern 4: JSX text between > and <
  newContent = newContent.replace(/>([^<]*?\s+&\s+[^<]*?)</g, (match, inner) => {
    // Avoid replacing inside script or style tags or if it has { ... }
    if (inner.includes('{') || inner.includes('}')) {
      // If there's JSX text around expressions, e.g. >Teklif Al & {name}<
      let parts = inner.split(/(\{[^}]+\})/g);
      let localChanged = false;
      let newInner = parts.map(part => {
        if (part.startsWith('{') && part.endsWith('}')) {
          return part;
        }
        if (/\s+&\s+/.test(part)) {
          localChanged = true;
          return part.replace(/\s+&\s+/g, ' ve ');
        }
        return part;
      }).join('');
      if (localChanged) {
        changed = true;
        return `>${newInner}<`;
      }
      return match;
    }
    changed = true;
    const replaced = inner.replace(/\s+&\s+/g, ' ve ');
    return `>${replaced}<`;
  });

  return { newContent, changed };
}

module.exports = { TARGET_DIRS, getFiles, replaceAmpersandsInContent };
