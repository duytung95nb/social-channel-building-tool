# US-02 — Repository remote and harness folder

| | |
| --- | --- |
| ID | US-02 |
| Order | 2 |
| Status | Not started |
| Blocked by | — |
| Milestone | MS-0 |
| Work | WB-02 |
| Coding | Required |
| Depends on | DP-01 is already resolved: this repository stores the app and the releases |
| Blocks | US-03, US-04, US-05, US-07, US-12 |
| Gate | — |
| Traces | SD-10, SD-17, ED-3 |

## Story

As an engineer, I want a GitHub remote and a harness folder the app can never package, so spike code and release publishing have a home before any installer exists.

## Done when

`git remote` shows the GitHub repository named by the product owner. `spikes/ms0/` exists (**proposal**). A packaging test or an explicit exclude list shows the app build does not import that folder. `.gitignore` ignores env files and lock-image directories.

## Coding prompt

```text
Apply the standing constraints in docs/04-delivery-planning/user-stories/README.md (US-02).

Create the GitHub remote for this repository if it does not exist, using the visibility still open under OD-28: do not publish a release. Add spikes/ms0/ as the throwaway harness root and a one-line README that states the app must not import it. Ignore .env files, credentials, and a local lock-image directory. Do not add Electron, provider clients, or application source in this story.

Done when the remote is set, the folder exists, and a later app package has an exclude for spikes/. Record the remote URL in implementation notes without secrets.
```

## Coding plan

1. Confirm the product owner's GitHub destination. DP-01 says this repository is that destination. Leave visibility to OD-28.
2. Add `spikes/ms0/README.md` stating the harness is discarded after VAL-03 and VAL-04.
3. Add ignore rules for `.env`, `*.pem`, and the lock-image directory US-05 will use.
4. Add a package exclude or equivalent note the app story must honor. There is no app package yet, so the exclude is a checked-in rule the US-12 packager reads.
5. Do not vendor API SDKs here.
