# Agent guide: product definition

## Mission

Create or maintain `product-definition.md`. Turn validated discovery into a testable product definition without prescribing unnecessary implementation detail.

## Inputs to inspect

- `../01-ideation-discovery/ideation-discovery.md` and its linked evidence
- Current process, business constraints, technical constraints, and explicit user decisions

If discovery evidence is too weak to support a requirement, flag the gap instead of inventing certainty.

## Required document sections

1. Product summary and target users
2. Problem statement
3. Goals, non-goals, and success metrics
4. User journeys or jobs to be done
5. Functional requirements, each with a stable ID
6. Non-functional requirements
7. Scope: now, later, and excluded
8. Constraints, dependencies, and risks
9. Acceptance criteria
10. Open questions and decisions

## Working rules

- Make requirements observable and testable.
- Trace each requirement to a discovery problem or stated constraint.
- State priorities and trade-offs; do not label everything critical.
- Avoid choosing vendors or architecture unless the choice is itself a product constraint.
- Mark assumptions and proposed metric targets clearly.
- Resolve contradictions with earlier documents or record them as decisions.

## Exit criteria

The initial release has clear boundaries, prioritized testable requirements, measurable outcomes, explicit non-goals, and no unresolved question that would fundamentally change the solution.
