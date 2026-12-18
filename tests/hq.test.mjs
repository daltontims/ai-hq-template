import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildBrief } from '../tools/brief.mjs';
import { normalizeReceipt } from '../tools/receipt.mjs';

const example = JSON.parse(readFileSync(new URL('../examples/runtime-observation.json', import.meta.url), 'utf8'));

test('tutorial brief contains scoped task, role, authority, and matching cards', () => {
  const b = buildBrief('DOC-001');
  assert.equal(b.project, 'example-docs');
  assert.deepEqual(b.selected, ['DOC-CLARITY', 'DOC-EVIDENCE']);
  assert.match(b.text, /No publication/);
  assert.match(b.text, /editor/);
  assert.ok(!b.text.includes('TOOL-INPUT'));
  assert.ok(!b.sources.some(s => s.path.includes('example-tools')));
});

test('tool brief selects different context', () => {
  const b = buildBrief('TOOL-001');
  assert.deepEqual(b.selected, ['TOOL-INPUT', 'TOOL-RETRY']);
  assert.ok(!b.text.includes('DOC-CLARITY'));
  assert.ok(!b.sources.some(s => s.path.includes('example-docs')));
  assert.ok(!b.text.includes('TOOL-STYLE'));
});

test('unknown and traversal-shaped IDs fail closed', () => {
  assert.throws(() => buildBrief('UNKNOWN'), /Unknown/);
  assert.throws(() => buildBrief('../DOC-001'), /Invalid task ID/);
});

test('budget overflow fails without silently truncating authority', () => {
  assert.throws(() => buildBrief('DOC-001', { maxChars: 100 }), /size budget/);
});

test('brief is deterministic and includes source fingerprints', () => {
  const a = buildBrief('DOC-001');
  const b = buildBrief('DOC-001');
  assert.equal(a.text, b.text);
  assert.ok(a.sources.every(s => /^[a-f0-9]{64}$/.test(s.sha256)));
  assert.equal(a.characters, a.text.length);
});

test('requested model is not served model', () => {
  const receipt = normalizeReceipt(example);
  assert.equal(receipt.requested.model, 'example-reasoning-model');
  assert.equal(receipt.served.model, null);
  assert.equal(receipt.synthetic, true);
});

test('mismatched provider observation is rejected', () => {
  assert.throws(() => normalizeReceipt({
    ...example, provider_observation: { project: 'example-docs', task_id: example.task_id, run_id: example.run_id, model: 'sample', source: 'synthetic:receipt' }
  }), /identity mismatch/);
});

test('matching supplied observation remains explicitly unverified', () => {
  const receipt = normalizeReceipt({
    ...example, provider_observation: { project: example.project, task_id: example.task_id, run_id: example.run_id, model: 'synthetic-served', effort: 'low', source: 'synthetic:fixture' }
  });
  assert.equal(receipt.served.model, 'synthetic-served');
  assert.match(receipt.verification, /authenticity/);
});

test('event identity is stable across receipt field order, distinct for separate run', () => {
  const a = normalizeReceipt(example);
  const b = normalizeReceipt(Object.fromEntries(Object.entries(example).reverse()));
  assert.equal(a.event_id, b.event_id);
  assert.notEqual(a.event_id, normalizeReceipt({ ...example, run_id: 'sample-run-002' }).event_id);
});

test('invalid event identity and malformed evidence are rejected', () => {
  assert.throws(() => normalizeReceipt({ ...example, task_id: '../task' }), /Invalid identity/);
  assert.throws(() => normalizeReceipt({ ...example, evidence: [42] }), /arrays of strings/);
});

