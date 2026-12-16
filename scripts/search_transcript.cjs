const fs = require('fs');
const readline = require('readline');

async function searchTranscript() {
  const fileStream = fs.createReadStream('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/.system_generated/logs/transcript.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('yeni yapı') || line.includes('yeni yapıy')) {
      try {
        const obj = JSON.parse(line);
        console.log('Turn:', obj.role, obj.content?.slice?.(0, 300) || JSON.stringify(obj).slice(0, 300));
      } catch (e) {
        console.log('Match:', line.slice(0, 200));
      }
    }
  }
}

searchTranscript();
