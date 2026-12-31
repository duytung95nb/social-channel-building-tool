# CI extensions

These rules extend the skill CI card. They do not replace it.

- Pull request CI is `.github/workflows/unsigned-installers.yml`.
- Expect `test (macos-15)`, `test (windows-latest)`, `package-mac-arm64`, `package-win-x64`, and `package-win-arm64`. `draft-release` is skipped on a pull request.
- `test` jobs run `npm ci`, `npm run typecheck`, and `npm test` on Node 22.
- If package jobs are skipped because a test job failed, report the test failure as the cause unless a package log shows its own error.
- If `test (macos-15)` is cancelled because GitHub never assigned a hosted macos-15 runner, report FAIL with that log excerpt.
