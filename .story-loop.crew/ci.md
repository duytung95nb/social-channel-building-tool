# CI extensions

These rules extend the skill CI card. They do not replace it.

- Pull request CI is `.github/workflows/unsigned-installers.yml`.
- On a pull request, expect `test (macos-15)`, `test (windows-latest)`, `package-mac-arm64`, `package-win-x64`, and `package-win-arm64`. `draft-release` runs only on push to `main` and is skipped on a pull request. A skipped `draft-release` is allowed.
- `test` jobs run `npm ci`, `npm run typecheck`, and `npm test` on Node 22. Quote the failing assertion from that job log.
- Package jobs run after the test matrix. If they are skipped because a test job failed, report the test failure as the cause unless a package log shows its own error.
- If `test (macos-15)` is cancelled because GitHub never assigned a hosted macos-15 runner, report FAIL with that log excerpt. That is a runner-capacity failure, not a Vitest assertion failure.
- A queued macos-15 job is not a pass. Keep waiting until the job finishes or the timeout hits.
- PASS still requires at least one check, and every check pass or skipped.
