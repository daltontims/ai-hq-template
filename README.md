# AI HQ Template

A small, provider-neutral example of a project management and memory system for AI-assisted work. The goal is to resume work in a fresh chat without pasting the entire conversation history.

This is a clean-room starter kit. Every project, task, receipt and result here is fictional or a fixture. It demonstrates the workflow, with a runnable local briefing tool; it is not a production dashboard, an automated agent platform or an export of somebody's operational repository.

## How it works

```mermaid
flowchart TD
  A["Owner and executive"] --> B["Current assignment"]
  B --> C["Scoped briefing"]
  D["Project knowledge and role"] --> C
  E["Shared policies and skills"] --> C
  C --> F["Temporary worker"]
  F --> G["Evidence and receipt"]
  G --> H["Executive review"]
  H --> I["Update current state"]
  H --> J["Distill reusable lessons"]
  I --> B
  J --> D
```

- **Executive:** owns the project direction, chooses what to do next, delegates and accepts the result.
- **Worker:** a temporary specialist assignment on whichever compatible AI model or tool is available. The role is independent of the provider.
- **HQ:** Git-backed knowledge, policies, project records, tasks and outcome evidence.
- **Task manager:** Paperclip can coordinate assignments, claims and live status. HQ can also work in a manual, file-based mode.
- **Briefing tool:** selects the current task, its role, required policies and limited relevant knowledge. The worker can ask for additional authorized context as needed.
- **Receipt:** distinguishes what was requested, what actually ran, its output and what is still unknown.

One useful task can just be done directly in a chat. Use delegation when it buys parallelism, expertise, different tools or independent review.

## Try it in five minutes

Requirements: Git (optional for the demo) and Node.js 20 or newer. No dependency install, API key, account, model subscription or network needed to run the scripts.

```sh
node tools/brief.mjs DOC-001
node tools/brief.mjs TOOL-001
node tools/receipt.mjs examples/runtime-observation.json
node --test tests/hq.test.mjs
```

Copy the brief to a fresh session with the appropriate model/provider. Ask it to state the assignment, expected deliverable and any blocker before starting. The sample task is imaginary and is safe to practice with. To continue the sample, use [START-HERE.md](START-HERE.md).

| Where | Purpose |
| --- | --- |
| [START-HERE.md](START-HERE.md) | Universal entry point |
| [AGENTS.md](AGENTS.md) | Instructions for executives and temporary workers |
| [policies/operating.md](policies/operating.md) | Shared authority, privacy and knowledge practices |
| [models.md](models.md) | Model and tool routing by task |
| [skills/review.md](skills/review.md) | Example repeatable skill |
| [projects/](projects/) | Fictional scoped roles, knowledge and tasks |
| [docs/paperclip.md](docs/paperclip.md) | Manual Paperclip mapping and migration ideas |
| [docs/record-format.md](docs/record-format.md) | JSON records and closeout pattern |
| [tools/](tools/) | Read-only deterministic briefing and receipt examples |

## Practical principles

Store durable decisions outside chat history. Keep current state short and link to the historical evidence. Update the authoritative record at meaningful changes. Do not use multiple status feeds as separate sources of truth.

For model selection, evaluate quality, effort, available tools, cost/usage, latency and rework. Keep premium creative reasoning for work that benefits from it, and use deterministic scripts for ordinary file handling and checks. Log the requested model separately from a provider-observed served model.

Do not accumulate everything forever. A new procedure belongs in shared knowledge only when there is a reusable lesson and its limitations are clear.

## What is implemented here?

| Capability | Status in this example |
| --- | --- |
| Local scoped briefing | Implemented and tested |
| Normalized local execution receipt | Implemented and tested |
| Manual model/provider handoff | Documented |
| Manual task mapping to Paperclip | Documented example |
| Live Paperclip API and worker dispatch | Future integration |
| Runtime access enforcement, secrets, isolation | External responsibilities |
| Semantic search, model optimizers, dashboards, schedulers | Intentionally omitted |

A local selector limits what is put into the brief. It is not an access-control boundary; a worker with the whole repository can read the whole repository. Real deployments need independently enforced per-project access and appropriately scoped credentials and execution environments.

## Discussion

How do you keep AI sessions portable between providers? What do you make durable, what do you retrieve on demand, and how do you prevent administrative work from growing faster than the actual work? Contributions and suggestions are welcome.

See [LICENSE](LICENSE) for the template's license. All examples are synthetic.

