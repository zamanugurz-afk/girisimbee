const fs = require('fs');
const readline = require('readline');

async function check31559() {
  const fileStream = fs.createReadStream('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/.system_generated/logs/transcript.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('31559')) {
      console.log(line);
    }
  }
}

check31559();
