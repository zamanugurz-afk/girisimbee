const fs = require('fs');
const readline = require('readline');
const path = require('path');

async function reconstruct() {
  const targetPath = path.resolve('components/girisimco/home/HomeBusinessSetupAssistantSection.tsx');
  let content = fs.readFileSync(targetPath, 'utf8');

  const rl = readline.createInterface({
    input: fs.createReadStream('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/.system_generated/logs/transcript_full.jsonl'),
  });

  const actions = [];
  for await (const line of rl) {
    try {
      const obj = JSON.parse(line);
      if (obj.tool_calls) {
        for (const tc of obj.tool_calls) {
          if (tc.name === 'edit_file' && tc.args.Path && tc.args.Path.includes('HomeBusinessSetupAssistantSection.tsx')) {
            actions.push({ step: obj.step_index, type: 'edit_file', target: tc.args.Target, replacement: tc.args.Replacement });
          }
          if (tc.name === 'run_command' && tc.args.CommandLine && tc.args.CommandLine.includes('scripts/')) {
            actions.push({ step: obj.step_index, type: 'run_command', cmd: tc.args.CommandLine });
          }
        }
      }
    } catch (e) {}
  }

  console.log(`Found ${actions.length} actions.`);

  for (const act of actions) {
    if (act.type === 'edit_file') {
      // Normalize line endings for replacement
      const normTarget = act.target.replace(/\r\n/g, '\n');
      const normReplacement = act.replacement.replace(/\r\n/g, '\n');
      const normContent = content.replace(/\r\n/g, '\n');

      if (normContent.includes(normTarget)) {
        content = normContent.replace(normTarget, normReplacement);
        console.log(`Step ${act.step}: edit_file applied`);
      } else {
        console.warn(`Step ${act.step}: edit_file target not found (${normTarget.substring(0, 30)}...)`);
      }
    }
  }

  fs.writeFileSync(targetPath, content, 'utf8');
  console.log('Reconstruction step 1 completed.');
}

reconstruct();
