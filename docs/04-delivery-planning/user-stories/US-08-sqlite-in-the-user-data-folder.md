# US-08 — SQLite in the user-data folder

| | |
| --- | --- |
| ID | US-08 |
| Order | 8 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-1 |
| Work | WB-11 |
| Coding | Required |
| Depends on | US-07 |
| Blocks | US-09, US-10, US-14, US-15, US-18, US-20 |
| Gate | — |
| Traces | SD-10, OD-23 |

## Story

As an operator, I want the studio database created in my user-data folder with a schema version, so later releases can migrate forward and an update does not invent a second database.

## Done when

Opening the app creates `studio.sqlite` under the Electron user-data path. A migration runner applies versioned migrations from an empty database and refuses to skip a version. The native module is identified for macOS arm64, Windows x64, and Windows ARM64 (DP-02). Tables needed by later stories may land in later migrations; this story ships the runner, `schema_version`, and the `profile` table from `mvp-local.md` §4. Tests cover a fresh database and a second launch that does not reapply version 1. This story does not build installers.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-08).
Read the SQLite tables and folder layout in docs/03-solution-design/mvp-local.md §4.

Add a native SQLite module in the main process only. Store studio.sqlite in the user-data directory from the frozen app id. Add a versioned migration runner. First migration: schema_version and the profile table (id, displayName, outputFolder, defaultStyleId, modelConfig JSON, createdAt). The renderer cannot open the database.

Record the module and the DP-02 architectures (macOS arm64, Windows x64, Windows ARM64) in implementation notes. Do not implement credentials, jobs, or catalog tables until their stories, unless a column is required for profile. Do not build installers. Tests: empty directory migrates to version 1; second open does not duplicate the profile table.
```

## Coding plan

1. DP-02 is recorded: macOS arm64, Windows x64, Windows ARM64. Identify the native module for those three. Do not build the installers; that is US-12.
2. Add the migration runner and the v1 migration.
3. Test fresh create and idempotent reopen.
4. Leave a short comment in the runner that US-34 will backup before a later migration only after DP-06 and OD-23 are SD entries. Do not implement that backup now.
