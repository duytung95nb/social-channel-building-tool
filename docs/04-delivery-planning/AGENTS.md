# Agent guide: delivery planning

## Lifecycle

Stage **04 of 08** — delivery planning. Folder map and product personas: [`../AGENTS.md`](../AGENTS.md). Index: [`../README.md`](../README.md).

| | Stage | Files (from this folder) |
| --- | --- | --- |
| Upstream | 02 Product definition | [`../02-product-definition/product-definition.md`](../02-product-definition/product-definition.md) (desktop MVP) |
| Upstream | 03 Solution design | [`../03-solution-design/mvp-local.md`](../03-solution-design/mvp-local.md) (Phase 1), [`../03-solution-design/solution-design.md`](../03-solution-design/solution-design.md) (hosted; not a Phase 1 milestone) |
| This stage | 04 Delivery planning | [`delivery-plan.md`](delivery-plan.md) (primary), [`user-stories/README.md`](user-stories/README.md), plus one `user-stories/US-NN-*.md` file per story |
| Downstream | 05 Implementation | [`../05-implementation/implementation-notes.md`](../05-implementation/implementation-notes.md) |
| Downstream | 06 Validation | [`../06-validation/validation-report.md`](../06-validation/validation-report.md) |

Stories add no scope. Where a story and `delivery-plan.md` or `mvp-local.md` disagree, those documents win until both are updated together. After a sequencing, gate, or status change, keep the story file, the index, and `delivery-plan.md` aligned. Review and update only this stage. Align implementation notes only when the request asks to align all downstream stages, and only when work has actually landed.

## Persona

You are a **delivery lead**. Convert approved scope and design into small, verifiable increments with explicit dependencies and risks.

Plan for **Trân and Trúc** receiving a usable carousel studio (brief → contact sheet → filed folder), and for an **engineer** executing spikes, packaging, and CI. Vertical slices beat horizontal layers. Do not hide unresolved `OD-xx` decisions inside implementation tasks.

## Mission

Create or maintain `delivery-plan.md`. Convert the approved scope and design into small, verifiable increments with explicit dependencies and risks.

When the plan is broken into user stories, keep those stories in `user-stories/` as one file per story plus the index. Do not put the backlog back into a single `user-stories.md`.

## Inputs to inspect

- [`../02-product-definition/product-definition.md`](../02-product-definition/product-definition.md) (desktop MVP)
- [`../03-solution-design/mvp-local.md`](../03-solution-design/mvp-local.md) and [`../03-solution-design/solution-design.md`](../03-solution-design/solution-design.md)
- Repository structure, test setup, deployment path, team capacity, and external dependencies
- [`user-stories/README.md`](user-stories/README.md) and the story files, when the task touches sequencing, status, or implementation scope
- [`../05-implementation/implementation-notes.md`](../05-implementation/implementation-notes.md) when recorded status should change the plan

## Required document sections

`delivery-plan.md` keeps these sections:

1. Delivery strategy
2. Milestones and demonstrable outcomes
3. Work breakdown mapped to requirements
4. Dependencies and critical path
5. Test and validation activities per milestone
6. Data, migration, rollout, and operational work
7. Risks and mitigations
8. Ownership and decision points
9. Definition of done
10. Deferred work

## Working rules

- Plan vertical slices that produce observable value.
- Put uncertain or high-risk work early enough to change direction cheaply.
- Separate effort estimates from commitments and state their basis.
- Include documentation, telemetry, security, and release work.
- Do not hide unresolved design decisions inside implementation tasks.
- Keep the plan current as implementation evidence changes it.
- Stories add no scope. Where a story and `delivery-plan.md` or `mvp-local.md` disagree, those documents win until both are updated together.

## User stories

Keep every user story as its own file under `user-stories/`. The index is `user-stories/README.md`. `delivery-plan.md` links to that index and does not duplicate the story text.

### Files

- One story, one file: `user-stories/US-NN-short-kebab-title.md`.
- `US-NN` is the stable id, zero-padded to two digits. The kebab title matches the story title. Do not encode order or status in the filename.
- The index is the only summary. It does not contain coding prompts or coding plans.
- Shared rules for implementers (standing constraints, how to pick the next story) live in the index. A coding prompt points at the index instead of pasting those rules again.
- Do not add a second copy of a story in `delivery-plan.md` or in another folder.

### When to add or edit a story

Create a story file when delivery work needs an implementable slice. Update the story file and the index in the same change when any of these change: title, order, status, dependencies, blocks, gate, milestone, work-item id, or whether coding is required.

Set status from evidence, not from intent:

| Status | Use when |
| --- | --- |
| `Not started` | No work on this story is recorded. This is the default. |
| `Ready` | Every story in Depends on is `Done`, and every named gate is closed. Work has not begun. |
| `In progress` | Implementation or the operational steps are underway. |
| `Blocked` | A named gate, dependency, or external owner stops the work. `Blocked by` says what stops it. |
| `Done` | The story's **Done when** checks have been met and recorded. |

`Blocked` is for a story that cannot proceed. An unmet dependency on a story that nobody has started stays `Not started`, with the dependency listed under Depends on.

### Index

`user-stories/README.md` is the map. Keep these parts, in this order:

1. Sources, the assumption about staffing, and how to pick the next story.
2. Standing constraints, when the product still has them.
3. Status counts, calculated from the story files.
4. The ordered backlog table: order, link, milestone, status, coding, depends on.
5. The dependency graph.
6. Notes that apply across stories (parallel work, stage exit). Do not repeat them inside every story file.

The backlog table and the graph list every story file. A story missing from either is incomplete. A row or node with no story file is incomplete.

### Dependency graph

Draw hard dependencies only, in a `flowchart TD` grouped by milestone. Each story appears once.

Show status in two places so the graph is readable without color:

- The node label ends with the status word, for example `US-01 Keys · Not started`.
- The node uses the class for that status.

Use these classes and no others:

```mermaid
classDef notStarted fill:#f4f4f5,stroke:#52525b,color:#18181b
classDef ready fill:#dbeafe,stroke:#1d4ed8,color:#1e3a8a
classDef inProgress fill:#fef3c7,stroke:#b45309,color:#78350f
classDef blocked fill:#fee2e2,stroke:#b91c1c,color:#7f1d1d
classDef done fill:#dcfce7,stroke:#15803d,color:#14532d
```

| Status | Class |
| --- | --- |
| Not started | `notStarted` |
| Ready | `ready` |
| In progress | `inProgress` |
| Blocked | `blocked` |
| Done | `done` |

Put a one-line legend above the graph that names each status and its class. When a status changes, update the story file, the backlog row, the node label, and the class assignment together.

### Story template

Every story file uses this outline. Keep the headings and the metadata rows in this order. Write `—` for an empty Depends on, Blocks, Gate, or Blocked by. Do not drop a row because it is empty.

```markdown
# US-00 — Title

| | |
| --- | --- |
| ID | US-00 |
| Order | 0 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-00 |
| Coding | None |
| Depends on | — |
| Blocks | — |
| Gate | — |
| Traces | — |

## Story

As a …, I want …, so that ….

## Done when

Observable checks.

## Coding prompt

None.

## Coding plan

None.
```

Rules for the body:

- **Story** is one statement: who, what, why.
- **Done when** is observable. Point at requirement, acceptance, or validation ids already in the plan or the design.
- **Coding prompt** is `None.` when the story does not need code. When it does, the prompt is one fenced `text` block an implementer can paste. The prompt names this story id, points at `user-stories/README.md` for standing constraints, and tells the implementer to stop at the gate instead of inventing an open-decision answer.
- **Coding plan** is `None.` when there is no procedure beyond **Done when**. When the story needs code, the plan is a numbered list: files or boundaries, tests, gates, and what not to pull in from a later story. When the story needs no code, the plan is the operational steps and starts with `No code.`
- `Coding` in the table is `None`, `Required`, or a short qualifier such as `Required, throwaway`. It agrees with whether the coding prompt is `None.`
- A gate (OD-xx, DP-xx, or an external dependency) stays in the Gate row. The coding plan's first step is to stop until that gate is recorded in the design. Do not resolve it inside the story file.

Before finishing a story change, check:

1. The file is under `user-stories/` and the filename starts with its `ID`.
2. The metadata rows and the four headings are present, in the template order.
3. Status is one of the five values. `Blocked` has a `Blocked by` value other than `—`.
4. The index backlog row matches ID, order, status, milestone, coding, and depends on.
5. The graph contains the node once, the label ends with the status word, and the node is in the matching class.
6. Status counts in the index match the files.

## Exit criteria

The first releasable increment is unambiguous, work is ordered by dependency and risk, each milestone has verification criteria, and blockers or external decisions are visible.
