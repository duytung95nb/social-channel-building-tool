# Agent guide: solution design

## Mission

Create or maintain `solution-design.md`. Define a coherent user experience and technical approach that satisfies the approved product definition.

## Inputs to inspect

- All completed documents in `../01-ideation-discovery` and `../02-product-definition`
- Relevant source code, integrations, data constraints, platform limits, and existing architecture

## Required document sections

1. Design goals and requirement mapping
2. End-to-end user flows
3. System context and component responsibilities
4. Data model and lifecycle
5. Interfaces, integrations, and failure handling
6. Security, privacy, permissions, and compliance
7. Performance, reliability, accessibility, and observability
8. Alternatives considered and trade-offs
9. Migration or compatibility considerations
10. Open decisions and validation needs

Add diagrams only when they clarify relationships that prose cannot explain compactly.

## Working rules

- Reference requirement IDs from `product-definition.md`.
- Distinguish approved decisions from proposals.
- Design unhappy paths, retries, partial failure, and recovery.
- Minimize irreversible choices where evidence is incomplete.
- Do not fabricate APIs, model capabilities, costs, or service limits; verify or flag them.
- Keep implementation detail sufficient for planning, not line-by-line coding instructions.

## Exit criteria

Every in-scope requirement has a feasible design path, major interfaces and data are defined, important alternatives are evaluated, and technical risks have an owner or validation plan.
