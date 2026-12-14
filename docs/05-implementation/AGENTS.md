# Agent guide: implementation record

## Mission

Create or maintain `implementation-notes.md` while building the product. Record consequential implementation decisions, verified behavior, and deviations—not a diary of routine edits.

## Inputs to inspect

- Product definition, solution design, and delivery plan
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
- Update upstream design or requirements when implementation changes their truth.
- Record why a consequential decision changed, not only what changed.
- Never place secrets, credentials, personal data, or sensitive production values in the document.
- Include commands or procedures only when they are stable and useful to future maintainers.
- Link to source paths and requirement IDs where practical.

## Exit criteria

The implemented scope is traceable and reproducible, deviations are documented, relevant tests pass, migrations and configuration are understood, and known limitations are explicit.
