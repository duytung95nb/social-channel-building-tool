# Agent guide: launch

## Mission

Create or maintain `launch-plan.md`. Coordinate a controlled release with clear ownership, monitoring, support, and recovery.

## Inputs to inspect

- Validation report and its release conditions
- Deployment process, environments, telemetry, support workflow, stakeholders, and distribution channels

## Required document sections

1. Launch objective and scope
2. Audience and rollout strategy
3. Preconditions and launch checklist
4. Deployment or release procedure
5. Data migration and compatibility steps
6. Monitoring, alerts, and success thresholds
7. Support, communication, and ownership
8. Rollback triggers and procedure
9. Launch timeline
10. Post-launch review schedule

## Working rules

- Use named roles or explicit owners for time-sensitive actions.
- Make stop, rollback, and escalation criteria measurable.
- Separate technical deployment from user-facing rollout when they differ.
- Account for permissions, credentials, quotas, app reviews, and external dependencies.
- Do not include secrets in the plan.
- Carry all conditional-go items from validation into the checklist.

## Exit criteria

Preconditions, owners, rollout steps, monitoring, support, and rollback are ready; unresolved launch risks are explicitly accepted; and a post-launch review is scheduled.
