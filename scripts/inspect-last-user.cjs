const fs = require('fs');
const execSync = require('child_process').execSync;
// Read last 20 lines from transcript_full.jsonl using powershell or node
const buf = fs.readFileSync('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/.system_generated/logs/transcript_full.jsonl');
const text = buf.toString('utf8');
const lines = text.trim().split('\n');
console.log('Lines count in full:', lines.length);
for (let i = Math.max(0, lines.length - 10); i < lines.length; i++) {
  try {
    const p = JSON.parse(lines[i]);
    console.log(i, p.type, p.source, Object.keys(p));
  } catch(e) {
    console.log(i, 'Parse error');
  }
}
