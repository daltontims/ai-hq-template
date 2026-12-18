import { readFileSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const defaultRoot = fileURLToPath(new URL('../', import.meta.url));
const identifier = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
const fail = message => { throw new Error(message); };

// The path check is defense in depth for this local demo; it does not
// provide isolation from a worker that can access the entire filesystem.
function sourceReader(root) {
  const base = realpathSync(root);
  const sources = [];
  function read(relativePath) {
    const resolved = realpathSync(path.resolve(base, relativePath));
    const relative = path.relative(base, resolved);
    if (!relative || path.isAbsolute(relative) || relative === '..' || relative.startsWith('..' + path.sep)) {
      fail('Source outside workspace');
    }
    const bytes = readFileSync(resolved);
    sources.push({
      path: relative.split(path.sep).join('/'),
      sha256: createHash('sha256').update(bytes).digest('hex')
    });
    return bytes.toString('utf8');
  }
  return { sources, read, json: p => JSON.parse(read(p)) };
}

export function buildBrief(taskId, { root = defaultRoot, maxChars = 18000 } = {}) {
  if (!identifier.test(taskId ?? '')) fail('Invalid task ID');
  if (!Number.isSafeInteger(maxChars) || maxChars < 1) fail('Invalid size budget');

  const { sources, read, json } = sourceReader(root);
  const registry = json('registry.json');
  if (registry.schema !== 1 || !registry.projects) fail('Unsupported registry');
  const matches = Object.entries(registry.projects).filter(([, p]) => p.tasks?.includes(taskId));
  if (matches.length !== 1) fail('Unknown or ambiguous task ID');
  const [project, entry] = matches[0];
  if (!identifier.test(project) || entry.folder !== 'projects/' + project) fail('Invalid project mapping');
  const task = json(entry.folder + '/' + taskId + '.json');
  if (task.id !== taskId || task.project !== project || !entry.roles.includes(task.role)) fail('Task scope mismatch');
  if (task.state !== 'ready' && task.state !== 'working') fail('Task is not actionable: ' + task.state);
  if (task.hold) fail('Unresolved task hold');
  if (!Array.isArray(task.tags) || !Array.isArray(task.acceptance) || !task.scope || !task.objective || !task.updated_at) fail('Missing required task context');

  const role = json(entry.folder + '/role.json');
  if (role.project !== project || role.role !== task.role) fail('Role scope mismatch');
  const knowledge = json(entry.folder + '/knowledge.json');
  if (knowledge.project !== project || !Array.isArray(knowledge.cards)) fail('Knowledge scope mismatch');

  const tags = new Set(task.tags);
  const selected = knowledge.cards.map(card => {
    if (!Array.isArray(card.tags) || typeof card.body !== 'string' || !card.id) fail('Malformed knowledge card');
    const score = [...new Set(card.tags)].filter(tag => tags.has(tag)).length;
    return { card, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score || a.card.id.localeCompare(b.card.id))
    .slice(0, 2).map(x => x.card);

  const policies = read('policies/operating.md');
  const routing = read('models.md');
  const review = read('skills/review.md');

  const lines = [
    '# HQ assignment brief',
    'Project: ' + project,
    'Task: ' + taskId,
    'Role: ' + role.role,
    'State: ' + task.state,
    'Record updated: ' + task.updated_at,
    task.synthetic ? 'Evidence label: fictional example; timestamps are illustrative.' :
      'Evidence label: local record only; verify current authority and freshness before acting.',
    'Objective: ' + task.objective,
    'Scope: ' + task.scope,
    'Current step: ' + task.current,
    'Next step: ' + task.next,
    '',
    '## Acceptance checks',
    ...task.acceptance.map(x => '- ' + x),
    '',
    '## Role responsibilities',
    ...role.responsibilities.map(x => '- ' + x),
    ...role.limits.map(x => '- Limit: ' + x),
    '',
    '## Shared rules',
    policies,
    '## Routing guidance',
    routing,
    '## Selected knowledge',
    ...(selected.length ? selected.map(c => '- ' + c.id + ': ' + c.body) : ['No relevant card found.']),
    '',
    '## Review skill',
    review,
    '## Source fingerprints',
    ...sources.map(s => '- ' + s.path + ' (sha256 ' + s.sha256 + ')'),
    '',
    'This brief is a read-only context aid. It does not grant authority, dispatch a worker, authenticate live state or enforce isolation.'
  ];
  const result = lines.join('\n');
  if (result.length > maxChars) fail('Brief exceeds size budget; reduce source material without truncating required scope');
  return { project, taskId, selected: selected.map(c => c.id), sources, text: result, characters: result.length };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  try {
    if (process.argv.length !== 3) fail('Usage: node tools/brief.mjs TASK-ID');
    console.log(buildBrief(process.argv[2]).text);
  } catch (err) {
    console.error('BLOCKED: ' + err.message);
    process.exitCode = 1;
  }
}

