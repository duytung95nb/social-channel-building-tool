# Repository agent guide

## Purpose

Maintain this repository's product documentation as a living product-development record. For every prompt, determine whether the requested work creates, changes, validates, launches, or measures a product decision. If it does, create or update the corresponding document under `docs/` as part of the task.

Do not create documentation merely to restate a trivial code edit. Update it when the repository's product truth, scope, design, delivery status, behavior, readiness, rollout, or measured outcome changes.

## Documentation workflow

1. Read `docs/README.md` to identify the lifecycle stage and primary document.
2. Read `docs/AGENTS.md` before any work under `docs/`. It records the eight-stage lifecycle, product personas, and the file map between stages.
3. Read the `AGENTS.md` inside that stage before writing. Adopt its persona and follow its **Lifecycle** table.
4. Read relevant earlier-stage documents and repository evidence.
5. Review and update that stage's primary document and the other files listed for that stage. Create the primary document using the filename in `docs/README.md` if it does not exist.
6. Stop at that one stage. Align later stages only when the request asks to align all downstream stages.
7. Summarize which documents were created or updated when handing the task back.

## Stage routing

- Problem research, users, workflows, evidence, opportunities, or hypotheses → `docs/01-ideation-discovery/`
- Goals, scope, requirements, metrics, acceptance criteria, or non-goals → `docs/02-product-definition/`
- UX flows, architecture, data, interfaces, security, or technical trade-offs → `docs/03-solution-design/`
- Milestones, sequencing, dependencies, estimates, ownership, or delivery risks → `docs/04-delivery-planning/`
- Implemented behavior, consequential code decisions, migrations, deviations, or known limitations → `docs/05-implementation/`
- Test evidence, usability findings, defects, quality, or release readiness → `docs/06-validation/`
- Rollout, deployment, monitoring, support, communication, or rollback → `docs/07-launch/`
- Production metrics, feedback, costs, incidents, experiments, or iteration decisions → `docs/08-measurement-iteration/`

A prompt names one stage to review and update. Align later stages only when the request asks to align all downstream stages. Avoid duplicating the same content across stages.

## Documentation standards

- Prefer updating the canonical document over creating alternate versions.
- Separate verified facts from assumptions, proposals, and open questions.
- Base claims on repository evidence or explicit user input; never invent research, metrics, test results, or implementation status.
- Preserve traceability from discovery evidence → requirements → design → implementation → validation → launch → outcomes.
- Use stable requirement or decision IDs when cross-stage references need them.
- Make requirements and exit criteria observable and testable.
- Record meaningful contradictions and changed decisions instead of silently rewriting history.
- When implementation changes are versioned, update the package version in the exact owning `package.json` file in step with the code change so release metadata stays aligned with behavior, and note that file explicitly in the handoff.
- Keep documents concise, current, and useful to the next agent.

## Source documents

The current process and discovery evidence are in:

- `docs/AGENTS.md` (lifecycle, personas, and file map for agents working under `docs/`)
- `docs/01-ideation-discovery/CreateProductProcess.md`
- `docs/01-ideation-discovery/IdeationDiscovery.md`

Treat those copies as canonical for documentation work.
