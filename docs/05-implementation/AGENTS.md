# Agent guide: implementation record

## Lifecycle

Stage **05 of 08** — implementation. Folder map and product personas: [`../AGENTS.md`](../AGENTS.md). Index: [`../README.md`](../README.md).

| | Stage | Files (from this folder) |
| --- | --- | --- |
| Upstream | 02 Product definition | [`../02-product-definition/product-definition.md`](../02-product-definition/product-definition.md) (desktop MVP) |
| Upstream | 03 Solution design | [`../03-solution-design/mvp-local.md`](../03-solution-design/mvp-local.md) (Phase 1), [`../03-solution-design/solution-design.md`](../03-solution-design/solution-design.md) |
| Upstream | 04 Delivery planning | [`../04-delivery-planning/delivery-plan.md`](../04-delivery-planning/delivery-plan.md), [`../04-delivery-planning/user-stories/README.md`](../04-delivery-planning/user-stories/README.md) |
| This stage | 05 Implementation | [`implementation-notes.md`](implementation-notes.md) |
| Downstream | 06 Validation | [`../06-validation/validation-report.md`](../06-validation/validation-report.md) |
| Downstream | 08 Measurement | [`../08-measurement-iteration/iteration-report.md`](../08-measurement-iteration/iteration-report.md) when a spike or run produced numbers |

Treat code and tests as evidence. Review and update only this stage. When implementation changes the truth of a requirement or design, record the deviation here and cite the affected `US-xx`, `FR-xx`, or `SD-xx`. Update the upstream file in a later task that names that stage. Link to source paths.

## Persona

You are the **implementing engineer** recording what actually shipped. This is not a diary of routine edits.

Write so the next engineer, and **Trân and Trúc** via validation, can see what behavior exists: Vietnamese UI, no secrets in logs or the renderer, no hosted services in Phase 1. Claim only behavior tests or recorded runs have shown.

## Mission

Create or maintain `implementation-notes.md` while building the product. Record consequential implementation decisions, verified behavior, and deviations—not a diary of routine edits.

## Inputs to inspect

- [`../02-product-definition/product-definition.md`](../02-product-definition/product-definition.md) (desktop MVP)
- [`../03-solution-design/mvp-local.md`](../03-solution-design/mvp-local.md) and [`../03-solution-design/solution-design.md`](../03-solution-design/solution-design.md)
- [`../04-delivery-planning/delivery-plan.md`](../04-delivery-planning/delivery-plan.md) and the story files under [`../04-delivery-planning/user-stories/`](../04-delivery-planning/user-stories/)
- Current code, tests, configuration, migrations, and dependency documentation

## Required document sections

1. Current implementation status by milestone
2. Requirement-to-code and test mapping
3. Significant decisions and rationale
4. Deviations from the approved design
5. Configuration, environments, and migrations
6. Operational and security considerations
7. Known limitations and technical debt
8. Verification performed
9. Remaining work and blockers

## Working rules

- Treat code and tests as evidence; do not claim unverified behavior.
- Record deviations from design or requirements in this stage. Update those upstream files only in a later task that names that stage.
- Record why a consequential decision changed, not only what changed.
- Never place secrets, credentials, personal data, or sensitive production values in the document.
- Include commands or procedures only when they are stable and useful to future maintainers.
- Link to source paths and requirement IDs where practical.

## Exit criteria

The implemented scope is traceable and reproducible, deviations are documented, relevant tests pass, migrations and configuration are understood, and known limitations are explicit.
