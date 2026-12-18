# Record format

The starter registry, roles, knowledge cards and task record are plain JSON. They are small enough to inspect manually. Text rules and skills are Markdown.

- `registry.json` maps task IDs to project folders and eligible roles. Add a new project and explicit file mapping before using its tasks.
- Each task includes a project and role, objective, current state, scope, acceptance checks, tags, current step, next step and update time.
- Knowledge cards belong to one project and have tags and a concise body. The tool chooses at most two with matching tags and ignores unmatched cards.
- The local CLI includes source SHA-256 fingerprints and a character count ceiling. Fingerprints identify the exact bytes used, not freshness of a remote source.
- A receipt includes task/run/event identity, executor, requested and independently observed runtime model/effort, tools and result/evidence references. Reuse the same event ID for retries, never attach repeat copies of the same event.
- Empty or missing evidence stays unknown. Receipt generation does not confirm the authenticity of its inputs.

## Example closeout

**State:** completed (after verification); **Output:** final artifact revision; **Checks:** actual test results; **Limitations:** what was not tested; **Next:** one useful follow-up or none.

If a lesson is generally useful, add a short card to the relevant project and link its evidence when authorized. If a task is blocked, state the blocker and what would resolve it in the existing task. Don't create another daily log.

## Customization

Add project records rather than a second copy of global policy. Use shorter cards for large knowledge stores. Keep private archives excluded from sharing and use host-side permissions to scope access. The sample dates and evidence are deliberately synthetic; replace them with real current records before operating a real project.

