# PR extensions

These rules extend the skill PR card. They do not replace it.

- Open the pull request against `main`. The story branch is `story/<id>`.
- Put the story id in the title, for example `US-07: Electron shell with a frozen identity`.
- In the body, name the story file under `docs/04-delivery-planning/user-stories/` and summarize the Done when result.
- After QE PASS, say that QE passed. After the round limit, list every remaining defect and do not claim a pass or Done.
- Do not claim CI is green in the pull request body. The CI agent reports GitHub checks after the pull request exists.
- Do not list `.env` values, API keys, lock image bytes, or gitignored spike output as committed files.
