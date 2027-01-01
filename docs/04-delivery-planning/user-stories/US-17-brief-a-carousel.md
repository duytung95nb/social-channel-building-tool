# US-17 — Brief a carousel

| | |
| --- | --- |
| ID | US-17 |
| Order | 21 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-3 |
| Work | WB-30 |
| Coding | Required |
| Depends on | US-13, US-14, US-16, US-18, US-06 |
| Blocks | US-19, US-30 |
| Gate | — |
| Traces | FR-05, FR-06, FR-45, FR-63, D-04, D-06, D-13, D-31, D-49, D-51, D-52, NFR-03 |

## Story

As an operator, I want **Brief mới** to take a topic, one product, one character, a visual style I can create inline, and a run-mode control, so submitting starts a job that keeps a snapshot even if I edit the brand catalog afterward.

## Done when

Both keys and a writable finished-asset folder are required. `submitJob` takes `idempotencyKey` and returns the same job for a repeat key. `resolveBriefContext` loads the named packaged product, character, and style from this computer, allows empty patterns and lessons, and rejects a missing or archived product, character, or style (D-52). Any product–character pair the operator names is allowed (D-06). A packaged product that is not hair-care can be briefed (D-13). Default lesson selection and the step split wait for US-30 (D-37). Inline style create uses US-15 and the new id is the brief's style. The job row stores `brief`, including `runMode` defaulting to `approval` (D-49), `snapshot` (records with `origin: own`), `models` from the profile, and `promptTemplateVersion` from US-03. Submitting a completed original brief is the brief approval stop (FR-63). A catalog edit after submit does not change the snapshot. The snapshot is the brand pair the later slides must match wherever the story places them (D-51); this story stores the snapshot and does not generate slides. The job enters **Generating script** only if US-19 is present; until then **Briefed** is acceptable if run start is not wired, and the UI must show that. Tests: idempotent submit, snapshot unchanged after a catalog edit, missing style rejected, default run mode is approval, a named non-hair-care packaged product is accepted.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-17).
Read FR-05, FR-06, resolveBriefContext in mvp-local.md §5, and submitJob rules.

Build Brief mới: topic, one packaged product, one character, one visual style, with inline style creation, and a run-mode control defaulting to approval. Any named product–character pair is allowed (D-06). A packaged product that is not hair-care can be selected (D-13). Patterns and lessons may be empty. submitJob validates, resolves context, writes the snapshot and model plus template version, and uses idempotencyKey. createdBy and ownerId come from the profile. The snapshot is the brand pair later slides must match wherever the story places them (D-51). Do not implement the other-operator branch. Do not call Anthropic or OpenAI in this story. If the generate run is not merged yet, leave the job Briefed and show that state rather than pretending slides exist.

Tests: repeat idempotency key, snapshot stable across a catalog edit, archived record rejected.
```

## Coding plan

1. Implement `resolveBriefContext` as a pure function over records. Empty pattern and lesson lists are valid.
2. Wire `submitJob` and the form. Disable the form when US-13 says a key is missing.
3. Add the three tests.
4. Pass `promptTemplateVersion` and `models` through so US-19 does not re-read the live profile for an old job.
