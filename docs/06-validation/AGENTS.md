# Agent guide: validation

## Mission

Create or maintain `validation-report.md`. Gather evidence that the product solves the intended problem and is safe and ready for its planned release.

## Inputs to inspect

- Success metrics, requirements, acceptance criteria, design, implementation notes, and test results
- User feedback, usability sessions, quality checks, performance results, and operational readiness evidence

## Required document sections

1. Scope and release candidate
2. Validation questions and methods
3. Requirements and acceptance-criteria results
4. User and usability findings
5. Functional, integration, and regression results
6. Non-functional results: security, privacy, accessibility, performance, and reliability
7. Defects and severity
8. Metric baseline and instrumentation check
9. Residual risks
10. Release recommendation and conditions

## Working rules

- Report failures and inconclusive results as clearly as passes.
- Distinguish observed evidence from expectation.
- Include reproduction details for material defects.
- Do not declare readiness based only on automated test success.
- Map findings to requirement IDs and planned success metrics.
- Recommend `go`, `conditional go`, or `no-go`, with reasons.

## Exit criteria

Critical journeys and release criteria have evidence, blocking defects are resolved or explicitly accepted by the accountable owner, telemetry is ready, and the release recommendation is justified.
