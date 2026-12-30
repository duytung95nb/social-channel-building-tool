# Product development lifecycle

This directory is the product's living record from discovery through iteration. Work through the stages in order, while revisiting earlier decisions when evidence changes.

| Stage | Primary document | Purpose |
| --- | --- | --- |
| `01-ideation-discovery` | `IdeationDiscovery.md` | Establish the problem, users, evidence, and opportunity |
| `02-product-definition` | `product-definition.md` | Define the desktop MVP scope, outcomes, requirements, and constraints. Sibling files hold hosted enhancement, Next, and Later. |
| `03-solution-design` | `solution-design.md` | Describe the experience, system design, data, and trade-offs |
| `04-delivery-planning` | `delivery-plan.md` | Break the solution into milestones, dependencies, and risks |
| `05-implementation` | `implementation-notes.md` | Record implementation decisions and deviations from the design |
| `06-validation` | `validation-report.md` | Verify usability, behavior, quality, and release readiness |
| `07-launch` | `launch-plan.md` | Coordinate rollout, operations, communication, and rollback |
| `08-measurement-iteration` | `iteration-report.md` | Measure outcomes and decide what to improve, retain, or stop |

## How agents should use these folders

1. Read [`AGENTS.md`](AGENTS.md) in this folder first. It is the lifecycle, product-persona, and file-map guide for any work under `docs/`.
2. Read the `AGENTS.md` inside the stage you are changing. Adopt that stage’s persona. Follow its **Lifecycle** table for upstream paths.
3. Review and update only that one stage. Read completed documents from earlier stages and cite their relevant decisions and stable IDs. Align later stages only when the request asks to align all downstream stages.
4. Use evidence from the repository; label assumptions, unknowns, and proposals explicitly.
5. Ask only for decisions that materially change the document. Otherwise, make a reasonable assumption and mark it.
6. Update an existing primary document instead of creating competing versions.
7. Preserve traceability: requirements should connect to discovery evidence, implementation to design, and measurements to success metrics.
8. Do not mark a stage complete while its exit criteria remain unresolved. Record open questions and the next owner/action.

The lifecycle is not strictly one-way. New validation or production evidence may require updates to earlier documents.

## Run the lifecycle with Cursor

Use Node.js 22.13 or later and set `CURSOR_API_KEY` in your environment using a [Cursor API key](https://cursor.com/dashboard/integrations). From an interactive terminal:

```sh
npm ci
npm run lifecycle
```

By default the CLI starts at discovery. To start at a later stage, or return to a stopped stage after resolving its blockers, run `npm run lifecycle -- --from 03` (or use the full folder name). Starting later is an explicit choice; it does not mark earlier stages approved. Set `CURSOR_MODEL` to override the default `composer-2.5` model.

For each stage, a local Cursor coordinator delegates the document update to a `stage-writer` subagent using that folder's `AGENTS.md`. The SDK `AskQuestion` tool submits exit evidence or blockers. After a successful run, open the primary document and review it against the guide, then type `approve` to advance or `stop` to keep the draft and exit. A blocked stage stops without requesting approval. The CLI does not store approvals between runs, and its agents are tasked with updating documentation only; they do not carry out the implementation, validation, or rollout they describe.

Run `npm test` and `npm run typecheck` to check the workflow without a Cursor API key.
