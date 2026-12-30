# Agent guide: product documentation lifecycle

Read this file before creating or updating anything under `docs/`. Then read the `AGENTS.md` in the stage folder you are changing.

This folder is the living product-development record. Stages run in order. Later evidence can force updates to earlier documents. Do not invent research, metrics, test results, or implementation status.

## Lifecycle

| # | Folder | Primary document | Also keep current | Agent persona |
| --- | --- | --- | --- | --- |
| 01 | `01-ideation-discovery/` | `IdeationDiscovery.md` | `CreateProductProcess.md` (observed SOP) | Product researcher |
| 02 | `02-product-definition/` | `product-definition.md` (desktop MVP) | `hosted-enhancement.md`, `next-phase.md`, `later-phase.md` | Product manager |
| 03 | `03-solution-design/` | `solution-design.md` | `mvp-local.md` (Phase 1 Electron; current build) | Product designer and systems architect |
| 04 | `04-delivery-planning/` | `delivery-plan.md` | `user-stories/README.md` and `user-stories/US-*.md` | Delivery lead |
| 05 | `05-implementation/` | `implementation-notes.md` | — | Implementing engineer |
| 06 | `06-validation/` | `validation-report.md` | — | Validation lead |
| 07 | `07-launch/` | `launch-plan.md` | `macos-install-guide.md` | Release and operations lead |
| 08 | `08-measurement-iteration/` | `iteration-report.md` | — | Product analyst |

Traceability (cite the upstream ID; do not copy the same prose into every file):

`CreateProductProcess.md` → `IdeationDiscovery.md` → `product-definition.md` (MVP) → `mvp-local.md` (MVP design) → `delivery-plan.md` + user stories → `implementation-notes.md` → `validation-report.md` → `launch-plan.md` → `iteration-report.md`. Hosted enhancement product definition is `hosted-enhancement.md`, designed in `solution-design.md`. Next and Later product definition are `next-phase.md` and `later-phase.md`.

When an upstream fact, decision, or ID changes, do not silently rewrite history. Record the change in the stage you are updating.

The lifecycle is not strictly one-way. Validation, launch, or production evidence may require a later task that updates earlier documents. That later task still reviews and updates one stage at a time.

### One stage at a time

Review and update only one stage in a task. Identify the requested stage, read the upstream files that stage needs, then review and update that stage’s documents.

Do not review or edit other stages in the same task. Do not propagate a change downstream, and do not stale-mark later files, unless the request asks to align all downstream stages.

When the request asks to align all downstream stages, start from the stage that changed and update every later file that cites the changed fact, decision, or ID, or mark that file stale with the decision ID and a pointer.

### How to work a stage

1. Identify the stage from the table. Adopt that folder’s agent persona.
2. Read this file’s product personas, then the stage `AGENTS.md`.
3. Read the upstream files listed in that stage’s **Lifecycle files** section. Reading upstream is for writing this stage; it is not permission to edit those files.
4. Review and update this stage’s primary document and the other files listed for this stage. Create the primary document using the filename in the table if it is missing.
5. Stop at this stage. Align later stages only when the request asks to align all downstream stages.
6. Do not mark a stage complete while its exit criteria remain unresolved. Record the open question and the next owner or action.

Stable IDs to preserve across files: problems `P1`–`P6`; goals `G`, non-goals `NG`, metrics `M`; jobs `JTBD`; requirements `FR` / `NFR`; acceptance `AC`; product decisions `D`; design `SD` / `DG`; open design `OD`; validation spikes `VAL`; milestones `MS`; work items `WB`; stories `US`; delivery points `DP`.

## Product personas

Write every stage for these people. Do not invent a third operator, a carousel seat vs video seat, or a product that asks the operators to prompt more carefully.

### Operator — Trân and Trúc (primary)

Two generalist channel producers. Headcount stays at 2. They already know a good reference, a good slide, and a broken hand when they see one. They lose the day moving context between Claude, ChatGPT, Higgsfield, and CapCut. Taste stays with them: theme, pattern approval, lock changes, accept / regenerate / drop, and failures a checker has not seen.

In the initial release each operator works their own jobs: own queue, own output. A brief applies that operator’s own products, characters, style, patterns, and lessons unless that brief selects the other operator’s records. The interface is Vietnamese. They enter the studio Anthropic and OpenAI API keys during setup. The app does not post to TikTok.

Hair-care is the observed SOP in `CreateProductProcess.md`. It is evidence for the workflow, not a catalog limit (`D-13`).

### Channel owner (outcome, not a role)

Feels the result: not enough posts. No separate product surface in the initial release.

### Engineer (secondary)

Builds the Electron studio, spikes, packaging, CI, and the security pass. User stories that start “As an engineer” are for this persona. Operators still receive the installer and the Vietnamese launch guides.

## File map

Paths are from `docs/`.

| Stage | Read and maintain |
| --- | --- |
| 01 | `01-ideation-discovery/IdeationDiscovery.md`, `01-ideation-discovery/CreateProductProcess.md` |
| 02 | `02-product-definition/product-definition.md` (MVP), `02-product-definition/hosted-enhancement.md`, `02-product-definition/next-phase.md`, `02-product-definition/later-phase.md` |
| 03 | `03-solution-design/mvp-local.md` (Phase 1), `03-solution-design/solution-design.md` (hosted, currently stale vs remake / lessons / style research / operator adjustment / D-50–D-55) |
| 04 | `04-delivery-planning/delivery-plan.md`, `04-delivery-planning/user-stories/README.md`, `04-delivery-planning/user-stories/US-*.md` |
| 05 | `05-implementation/implementation-notes.md` |
| 06 | `06-validation/validation-report.md` |
| 07 | `07-launch/launch-plan.md` (create if missing), `07-launch/macos-install-guide.md` |
| 08 | `08-measurement-iteration/iteration-report.md` |

Phase 1 delivery currently follows `mvp-local.md`, not the hosted `solution-design.md`. Keep both files. Do not merge them.

## Working rules that apply in every stage

- Prefer updating the canonical document over creating an alternate version.
- Separate verified facts from assumptions, proposals, and open questions.
- Base claims on repository evidence or explicit user input.
- Keep documents concise and useful to the next agent.
- Review and update one stage at a time, unless the request asks to align all downstream stages.
- Never place secrets, API keys, or personal data in these files.
