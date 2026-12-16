const fs = require('fs');
const readline = require('readline');

async function findEdits() {
  const fileStream = fs.createReadStream('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/.system_generated/logs/transcript_full.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('"step_index":322') || line.includes('"step_index":3219')) {
      try {
        const p = JSON.parse(line);
        if (p.tool_calls) {
          p.tool_calls.forEach(tc => {
            console.log(p.step_index, tc.name, tc.args?.Path);
          });
        }
      } catch (e) {}
    }
  }
}

findEdits();
