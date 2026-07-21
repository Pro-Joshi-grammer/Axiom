import * as fs from 'fs';

const logPath = 'C:\\Users\\jsank\\.gemini\\antigravity-ide\\brain\\c63904a4-64e3-4482-bcf1-ee054523a6d0\\.system_generated\\logs\\transcript_full.jsonl';
const content = fs.readFileSync(logPath, 'utf8');
const lines = content.split('\n');

for (let i = lines.length - 1; i >= 0; i--) {
  const line = lines[i];
  if (!line) continue;
  try {
    const obj = JSON.parse(line);
    // Look for tool calls that wrote or modified Dashboard.tsx
    if (obj.tool_calls) {
      for (const tc of obj.tool_calls) {
        if (tc.name === 'write_to_file' || tc.name === 'replace_file_content' || tc.name === 'multi_replace_file_content') {
          const args = tc.args;
          if (args.TargetFile && args.TargetFile.toLowerCase().includes('dashboard.tsx')) {
            console.log(`FOUND WRITE TO Dashboard.tsx at step ${obj.step_index}, line ${i}:`);
            console.log(JSON.stringify(args, null, 2));
            process.exit(0);
          }
        }
      }
    }
  } catch (e) {
    // ignore
  }
}

console.log('No write tool calls found for Dashboard.tsx');
