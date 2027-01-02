# US-34 — Update without losing a checkpoint or a pending job

| | |
| --- | --- |
| ID | US-34 |
| Order | 38 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-6 |
| Work | WB-61 |
| Coding | Required |
| Depends on | US-33, US-26 |
| Blocks | US-38 |
| Gate | OD-23 and DP-06. The delivery plan's backup-before-migration idea is a proposal and needs an SD entry before code. |
| Traces | DG-7, DG-9, VAL-12, VAL-13 |

## Story

As an operator with a saved key and a finished slide, I want an update to wait until the current paid step is checkpointed and then resume, so the key still decrypts and that slide is not bought twice.

## Done when

The OD-23 entry, including the DP-06 backup decision, is implemented. In-flight work checkpoints before replacement, including a style-research prompt write once US-49 exists. Migrations run from each prior schema fixture. Older prompt templates and model configs remain available for pending jobs. A `1.0.0-rc.1` build with a saved key and one finished slide updates to `rc.2` on both systems. Failure keeps the old version. Tests: migrate each fixture schema; resume a pending job that names an older template version.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-34).
Read DG-7, DG-9, OD-23, and DP-06 in the delivery plan.

Stop until OD-23 and DP-06 are recorded. If DP-06 adopts backup-before-migration, copy studio.sqlite to a versioned backup before migrating. Keep every prompt template and model config a pending job can name. Wait for the current paid step to checkpoint before replacement, using the US-26 checkpoint rule. Test migrations from each previous schema fixture and a pending job on an older template. Do not delete user data. The rc.1 to rc.2 check on both systems is the story's manual gate (VAL-12, VAL-13).
```

## Coding plan

1. Write the OD-23 SD entry and the DP-06 decision. Include interrupted update, not only a finished slide.
2. Add schema fixtures for each released migration and a test that walks them forward.
3. Gate the US-33 restart on the checkpoint.
4. Run rc.1 → rc.2 on both test machines with a saved key and one finished slide. Record decrypt success and that the slide was not requested again.
