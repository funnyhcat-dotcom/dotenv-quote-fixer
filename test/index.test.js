import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDotenv, normalizeValue, parseDotenvLine, formatReport } from '../src/index.js';

test('parses dotenv assignments', () => {
  assert.equal(parseDotenvLine(' APP_NAME = Demo ', 1).key, 'APP_NAME');
  assert.equal(parseDotenvLine('# hello', 2).type, 'comment');
});

test('normalizes values with auto quotes', () => {
  assert.equal(normalizeValue('hello', 'auto'), 'hello');
  assert.equal(normalizeValue('hello world', 'auto'), '"hello world"');
  assert.equal(normalizeValue('"hello"', 'auto'), 'hello');
  assert.equal(normalizeValue('a#b', 'auto'), '"a#b"');
});

test('normalizes file and warns about duplicates', () => {
  const report = normalizeDotenv('APP_NAME = My App\nA=1\nA=2\nBAD-KEY=x\n');
  assert.match(report.output, /APP_NAME="My App"/);
  assert.equal(report.summary.entries, 4);
  assert.equal(report.warnings.length, 2);
});

test('supports forced double quotes and reports', () => {
  const report = normalizeDotenv('A=1\n', { quote: 'double' });
  assert.equal(report.output, 'A="1"\n');
  assert.doesNotThrow(() => JSON.parse(formatReport(report, 'json')));
  assert.match(formatReport(report, 'md'), /Normalized output/);
});
