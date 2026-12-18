import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const identifier = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;
const requiredString = (value, name) => {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Missing ' + name);
  return value;
};
const optionalString = value => typeof value === 'string' && value.trim() ? value : null;

export function normalizeReceipt(input) {
  const keys = ['project', 'task_id', 'run_id', 'event'];
  for (const key of keys) {
    if (!identifier.test(input[key] ?? '')) throw new Error('Invalid identity: ' + key);
  }

  const requested = {
    model: optionalString(input.requested?.model),
    effort: optionalString(input.requested?.effort)
  };
  const observed = input.provider_observation;
  let served = { model: null, effort: null, source: null };
  if (observed != null) {
    if (observed.project !== input.project || observed.task_id !== input.task_id || observed.run_id !== input.run_id) {
      throw new Error('Provider observation identity mismatch');
    }
    served = {
      model: optionalString(observed.model),
      effort: optionalString(observed.effort),
      source: requiredString(observed.source, 'provider evidence reference')
    };
  }
  const evidence = input.evidence ?? [];
  const tools = input.tools ?? [];
  if (!Array.isArray(evidence) || evidence.some(x => typeof x !== 'string') ||
      !Array.isArray(tools) || tools.some(x => typeof x !== 'string')) {
    throw new Error('Evidence and tools must be arrays of strings');
  }
  const eventId = createHash('sha256').update(JSON.stringify(keys.map(k => input[k]))).digest('hex');
  return {
    schema: 1,
    event_id: eventId,
    synthetic: input.synthetic === true,
    project: input.project,
    task_id: input.task_id,
    run_id: input.run_id,
    event: input.event,
    executor: requiredString(input.executor, 'executor'),
    requested,
    served,
    tools,
    outcome: requiredString(input.outcome, 'outcome'),
    evidence,
    limitations: optionalString(input.limitations),
    verification: 'Normalized supplied observation only; authenticity and delivery are not established by this tool.'
  };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    if (process.argv.length !== 3) throw new Error('Usage: node tools/receipt.mjs INPUT.json');
    const input = JSON.parse(readFileSync(process.argv[2], 'utf8'));
    console.log(JSON.stringify(normalizeReceipt(input), null, 2));
  } catch (err) {
    console.error('BLOCKED: ' + err.message);
    process.exitCode = 1;
  }
}

