const fs = require('fs');
const readline = require('readline');

async function checkSteps() {
  const fileStream = fs.createReadStream('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/.system_generated/logs/transcript.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('32224') || line.includes('32239') || line.includes('media_1795876536275')) {
      console.log(line.slice(0, 500));
    }
  }
}

checkSteps();
