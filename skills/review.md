# Skill: evidence-based result review

1. Check that the deliverable is the exact revision the worker claims to have tested.
2. Reproduce representative happy-path and edge-case checks when feasible.
3. Distinguish unit tests, end-to-end tests, human evaluation and other evidence types.
4. For a subjective change, compare before and after using the same inputs. Preserve the old version until the improved version is accepted.
5. State the evidence and what was not covered. Document one targeted next action if a defect remains.

Example: a passing parser test does not establish that a novice understands the interface. Use direct observation for usability and deterministic tests for regressions.

