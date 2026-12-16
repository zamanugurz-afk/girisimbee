const fs = require('fs');
const path = require('path');

// Directories to process
const INCLUDED_DIRS = [
  'components/girisimco',
  'components/data-display',
  'components/listing-detail',
  'components/radar',
  'features',
  'app',
  'lib/data',
  'data/tariffs',
  'data/trend-ideas',
  'tests'
];

// Folders or files to explicitly EXCLUDE
const EXCLUDED_PATHS = [
  'node_modules',
  '.next',
  '.git',
  '.gemini',
  'artifacts',
  'components/ui',
  'app/api',
  'data/radar'
];

function shouldExclude(p) {
  const norm = p.replace(/\\/g, '/');
  return EXCLUDED_PATHS.some(ex => norm.includes(ex));
}

function getTargetFiles() {
  let files = [];
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    const list = fs.readdirSync(dir);
    for (const item of list) {
      const full = path.join(dir, item);
      if (shouldExclude(full)) continue;
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        walk(full);
      } else if (/\.(tsx|ts|json)$/.test(item) && !item.endsWith('.d.ts')) {
        files.push(full);
      }
    }
  }

  INCLUDED_DIRS.forEach(d => walk(d));
  return [...new Set(files)];
}

function transformContent(content, filePath) {
  let changed = false;
  const lines = content.split('\n');

  const newLines = lines.map((line, lineIdx) => {
    const trimmed = line.trim();

    // Skip lines that are clearly pure TypeScript type definitions or imports
    if (trimmed.startsWith('import ') || trimmed.startsWith('export type ') || trimmed.startsWith('type ') || trimmed.startsWith('interface ')) {
      return line;
    }
    // Skip comments
    if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      // In comments, replace '&' if it's Turkish documentation
      if (/\b\s+&\s+\b/.test(line)) {
        changed = true;
        return line.replace(/(\b[a-zA-ZçğıöşüÇĞİÖŞÜ0-9]+)\s+&\s+([a-zA-ZçğıöşüÇĞİÖŞÜ0-9]+\b)/g, '$1 ve $2');
      }
      return line;
    }

    // Skip type assertions like `as Foo & Bar`
    if (/\bas\s+[A-Za-z0-9_<>\[\]]+\s+&\s+/.test(trimmed)) {
      return line;
    }
    // Skip generic type declarations like `<T, U & V>`
    if (/<[A-Za-z0-9_,\s]+\s+&\s+[A-Za-z0-9_,\s]+>/.test(trimmed)) {
      return line;
    }

    let modifiedLine = line;

    // 1. Double quoted strings: "word & word" -> "word ve word"
    modifiedLine = modifiedLine.replace(/"([^"\\]*(?:\\.[^"\\]*)*)"/g, (match, inner) => {
      if (/\s+&\s+/.test(inner)) {
        // Skip URLs or shell commands
        if (inner.includes('&&') || inner.startsWith('http://') || inner.startsWith('https://') || inner.startsWith('/') || inner.includes('git ') || inner.includes('npm ')) {
          return match;
        }
        changed = true;
        return `"${inner.replace(/([a-zA-ZçğıöşüÇĞİÖŞÜ0-9])\s+&\s+([a-zA-ZçğıöşüÇĞİÖŞÜ0-9])/g, '$1 ve $2')}"`;
      }
      return match;
    });

    // 2. Single quoted strings: 'word & word' -> 'word ve word'
    modifiedLine = modifiedLine.replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (match, inner) => {
      if (/\s+&\s+/.test(inner)) {
        if (inner.includes('&&') || inner.startsWith('http://') || inner.startsWith('https://') || inner.startsWith('/') || inner.includes('git ') || inner.includes('npm ')) {
          return match;
        }
        changed = true;
        return `'${inner.replace(/([a-zA-ZçğıöşüÇĞİÖŞÜ0-9])\s+&\s+([a-zA-ZçğıöşüÇĞİÖŞÜ0-9])/g, '$1 ve $2')}'`;
      }
      return match;
    });

    // 3. Template literals: `word & word` -> `word ve word`
    modifiedLine = modifiedLine.replace(/`([^`\\]*(?:\\.[^`\\]*)*)`/g, (match, inner) => {
      if (/\s+&\s+/.test(inner)) {
        let parts = inner.split(/(\$\{[^}]+\})/g);
        let localChanged = false;
        let newInner = parts.map(part => {
          if (part.startsWith('${') && part.endsWith('}')) {
            return part;
          }
          if (/\s+&\s+/.test(part)) {
            localChanged = true;
            return part.replace(/([a-zA-ZçğıöşüÇĞİÖŞÜ0-9])\s+&\s+([a-zA-ZçğıöşüÇĞİÖŞÜ0-9])/g, '$1 ve $2');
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

    // 4. Genuine JSX text: >word & word<
    // Only if it doesn't look like generic types (<Foo> & Bar<Baz>)
    if (/>[^<]*?[a-zA-ZçğıöşüÇĞİÖŞÜ0-9]\s+&\s+[a-zA-ZçğıöşüÇĞİÖŞÜ0-9][^<]*?</.test(modifiedLine)) {
      // Must have a real closing tag or expression
      if (!modifiedLine.includes('React.') && !modifiedLine.includes('forwardRef') && !modifiedLine.includes('HTMLDivElement')) {
        modifiedLine = modifiedLine.replace(/>([^<]*?)([a-zA-ZçğıöşüÇĞİÖŞÜ0-9])\s+&\s+([a-zA-ZçğıöşüÇĞİÖŞÜ0-9])([^<]*?)</g, (match, p1, w1, w2, p2) => {
          changed = true;
          return `>${p1}${w1} ve ${w2}${p2}<`;
        });
      }
    }

    return modifiedLine;
  });

  return { newContent: newLines.join('\n'), changed };
}

module.exports = { getTargetFiles, transformContent };
