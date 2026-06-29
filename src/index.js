import fs from 'node:fs';

const KEY_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;

export function parseDotenvLine(line, lineNumber = 1) {
  const raw = String(line ?? '');
  if (/^\s*$/.test(raw)) return { type: 'blank', raw, lineNumber };
  if (/^\s*#/.test(raw)) return { type: 'comment', raw, lineNumber };
  const match = raw.match(/^\s*(?:export\s+)?([^=\s]+|[^=]*?\S)\s*=\s*(.*)$/);
  if (!match) return { type: 'invalid', raw, lineNumber, warnings: [`Line ${lineNumber}: not a KEY=value assignment`] };
  const key = match[1].trim();
  const value = match[2] ?? '';
  return { type: 'entry', raw, lineNumber, key, value, warnings: KEY_RE.test(key) ? [] : [`Line ${lineNumber}: suspicious key name "${key}"`] };
}

export function unquoteValue(value) {
  const v = String(value ?? '');
  if (v.length >= 2 && v.startsWith('"') && v.endsWith('"')) {
    return v.slice(1, -1).replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  if (v.length >= 2 && v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1);
  return v.trimEnd();
}

export function escapeDouble(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t');
}

export function needsQuote(value) {
  const v = String(value ?? '');
  return v !== '' && (/^\s|\s$|\s|#|"|'|\\|\n|\r|\t/.test(v));
}

export function normalizeValue(value, strategy = 'auto') {
  const clean = unquoteValue(value);
  if (strategy === 'none') return clean;
  if (strategy === 'double' || needsQuote(clean)) return `"${escapeDouble(clean)}"`;
  return clean;
}

export function normalizeDotenv(text, options = {}) {
  const quote = options.quote ?? 'auto';
  if (!['auto', 'double', 'none'].includes(quote)) throw new Error('quote must be auto, double, or none');
  const lines = String(text ?? '').split(/\r?\n/);
  const hadFinalNewline = /\r?\n$/.test(String(text ?? ''));
  if (hadFinalNewline) lines.pop();
  const seen = new Map();
  const warnings = [];
  let changed = false;
  const entries = [];
  const output = lines.map((line, idx) => {
    const parsed = parseDotenvLine(line, idx + 1);
    warnings.push(...(parsed.warnings ?? []));
    if (parsed.type !== 'entry') return line;
    entries.push(parsed.key);
    if (seen.has(parsed.key)) warnings.push(`Line ${parsed.lineNumber}: duplicate key "${parsed.key}" (first seen on line ${seen.get(parsed.key)})`);
    else seen.set(parsed.key, parsed.lineNumber);
    const normalized = `${parsed.key}=${normalizeValue(parsed.value, quote)}`;
    if (normalized !== line) changed = true;
    return normalized;
  });
  const result = output.join('\n') + (hadFinalNewline ? '\n' : '');
  return { output: result, changed, warnings, entries, summary: { entries: entries.length, warnings: warnings.length, changed } };
}

export function formatReport(report, format = 'text') {
  if (format === 'json') return JSON.stringify(report, null, 2) + '\n';
  if (format === 'md') {
    const lines = ['# dotenv-quote-fixer report', '', `Changed: ${report.changed ? 'yes' : 'no'} · Entries: ${report.summary.entries} · Warnings: ${report.summary.warnings}`, ''];
    if (report.warnings.length) lines.push('## Warnings', '', ...report.warnings.map(w => `- ${w}`), '');
    lines.push('## Normalized output', '', '```dotenv', report.output.trimEnd(), '```');
    return lines.join('\n') + '\n';
  }
  const lines = [`dotenv-quote-fixer: ${report.changed ? 'changes suggested' : 'already normalized'}`, `Entries: ${report.summary.entries}`, `Warnings: ${report.summary.warnings}`];
  if (report.warnings.length) lines.push('', ...report.warnings.map(w => `- ${w}`));
  return lines.join('\n') + '\n';
}

export function readText(file) { return fs.readFileSync(file, 'utf8'); }
export function writeText(file, text) { fs.writeFileSync(file, text); }
