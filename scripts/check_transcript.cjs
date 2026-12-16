const fs = require('fs');
const readline = require('readline');

async function search() {
  const fileStream = fs.createReadStream('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/.system_generated/logs/transcript.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    const obj = JSON.parse(line);
    if (obj.step_index >= 31648 && obj.step_index <= 31655) {
      console.log('INDEX:', obj.step_index, 'TYPE:', obj.type, 'CONTENT/TEXT:', (obj.content || '').slice(0, 1000));
    }
  }
}

search();
