# Agent guide: delivery planning

## Mission

Create or maintain `delivery-plan.md`. Convert the approved scope and design into small, verifiable increments with explicit dependencies and risks.

## Inputs to inspect

- Product definition and solution design
- Repository structure, test setup, deployment path, team capacity, and external dependencies

## Required document sections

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

## Exit criteria

The first releasable increment is unambiguous, work is ordered by dependency and risk, each milestone has verification criteria, and blockers or external decisions are visible.
