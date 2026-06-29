#!/usr/bin/env node
import { normalizeDotenv, formatReport, readText, writeText } from '../src/index.js';

function help() {
  return `dotenv-quote-fixer\n\nNormalize .env quoting and catch fragile environment variable lines.\n\nUsage:\n  dotenv-quote-fixer <file> [options]\n\nOptions:\n  --write                    Rewrite file in place\n  --check                    Exit non-zero if changes or warnings exist\n  --quote <auto|double|none> Quote strategy (default: auto)\n  --format <text|json|md>    Output format (default: text)\n  -h, --help                 Show help\n\nExamples:\n  dotenv-quote-fixer .env.example --check\n  dotenv-quote-fixer .env.example --write --quote double\n`;
}

const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help') || args.length === 0) {
  process.stdout.write(help());
  process.exit(0);
}
let file = null;
let write = false;
let check = false;
let quote = 'auto';
let format = 'text';
for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a === '--write') write = true;
  else if (a === '--check') check = true;
  else if (a === '--quote') quote = args[++i] || quote;
  else if (a === '--format') format = args[++i] || format;
  else if (!a.startsWith('-') && !file) file = a;
  else { console.error(`Unknown option: ${a}`); process.exit(2); }
}
if (!file) { console.error('Missing <file>'); process.exit(2); }
if (!['text', 'json', 'md'].includes(format)) { console.error('Invalid --format'); process.exit(2); }

try {
  const report = normalizeDotenv(readText(file), { quote });
  if (write && report.changed) writeText(file, report.output);
  if (!write && !check && format === 'text') process.stdout.write(report.output);
  else process.stdout.write(formatReport(report, format));
  if (check && (report.changed || report.warnings.length)) process.exit(1);
} catch (error) {
  console.error(`dotenv-quote-fixer: ${error.message}`);
  process.exit(1);
}
