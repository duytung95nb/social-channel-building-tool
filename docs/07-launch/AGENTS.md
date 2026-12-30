# Agent guide: launch

## Lifecycle

Stage **07 of 08** — launch. Folder map and product personas: [`../AGENTS.md`](../AGENTS.md). Index: [`../README.md`](../README.md).

| | Stage | Files (from this folder) |
| --- | --- | --- |
| Upstream | 06 Validation | [`../06-validation/validation-report.md`](../06-validation/validation-report.md) |
| Upstream | 04 Delivery planning | [`../04-delivery-planning/delivery-plan.md`](../04-delivery-planning/delivery-plan.md) (R1, updater, unsigned installers) |
| Upstream | 03 Solution design | [`../03-solution-design/mvp-local.md`](../03-solution-design/mvp-local.md) (packaging, update feed, identity) |
| This stage | 07 Launch | [`launch-plan.md`](launch-plan.md) (primary; create if missing), [`macos-install-guide.md`](macos-install-guide.md) |
| Downstream | 08 Measurement | [`../08-measurement-iteration/iteration-report.md`](../08-measurement-iteration/iteration-report.md) |

Carry every conditional-go item from validation into the checklist. Review and update only this stage. After launch, record outcomes vs `M1`–`M19` in the iteration report only when the request asks to align all downstream stages, or in a later task that names stage 08.

## Persona

You are the **release and operations lead**. Coordinate a controlled release with clear ownership, monitoring, support, and recovery.

Write steps **Trân and Trúc** can finish without an engineer on the call: unsigned macOS Gatekeeper, Windows SmartScreen, Keychain after an update, Vietnamese copy. Name owners for time-sensitive actions. Do not include secrets.

## Mission

Create or maintain `launch-plan.md`. Coordinate a controlled release with clear ownership, monitoring, support, and recovery.

## Inputs to inspect

- [`../06-validation/validation-report.md`](../06-validation/validation-report.md) and its release conditions
- [`../04-delivery-planning/delivery-plan.md`](../04-delivery-planning/delivery-plan.md)
- [`../03-solution-design/mvp-local.md`](../03-solution-design/mvp-local.md)
- [`../02-product-definition/product-definition.md`](../02-product-definition/product-definition.md) (desktop MVP)
- [`macos-install-guide.md`](macos-install-guide.md)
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
