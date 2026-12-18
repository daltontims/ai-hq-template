# Paperclip integration sketch

Paperclip is one possible task coordinator. This document describes a conceptual mapping; it does not implement or claim compatibility with a specific API version. The local template requires no Paperclip installation.

| Concept | HQ | Coordinator |
| --- | --- | --- |
| Project | Project folder and registry entry | Company or project grouping |
| Executive | Persistent professional role notes | Human or authorized executive identity |
| Assignment | Compact scoped task brief | Task/issue with assignee, status and claim |
| Worker | Temporary role and run metadata | Execution target chosen for the task |
| Evidence | Receipt and stable artifact link | Task outcome or comment |
| Knowledge | Project and shared notes | Link from assignment or outcome |

## Manual example

1. Create a task for a single concrete output in the coordinator.
2. Store a reference to its authoritative state and approved scope. Assign the exact project and role.
3. Create a brief from the matching task and authorized project records. In a real integration, resolve current coordinator state before generating it.
4. Feed the brief to the actual chosen model/provider/worker. Verify the worker has only the access intended for the assignment.
5. Normalize the observed run into a receipt. Attach the outcome once to the coordinator's task and preserve useful knowledge in HQ.
6. Let other views derive status from that source. A failed or stale connection is unknown; do not create a second task or infer completion.

## Proposed automated adapter

The adapter would read an existing task/claim, validate identity and scope, assemble the brief, dispatch through an authorized execution route, and attach a single receipt keyed to the actual task/run. It would recheck holds and claim state before dispatch. For a first live trial, verify current task matching, intended working environment, denied unrelated access, cancellation, failure and idempotent replay before enabling automation.

This starter kit only implements local brief and receipt construction. It does not start sessions, consume model usage, query the Paperclip API, manage credentials or enforce OS/network isolation. Consult the documentation of your installed coordinator and providers before implementing an adapter.

