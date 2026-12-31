# LEARN extensions

These rules extend the skill LEARN card. They do not replace it.

- Write repo lessons only to `.story-loop.crew/<role>.md` in this repository. Do not edit skill cards in the agent-skills repo.
- Prefer `NONE` over a one-off story defect, a single missing artifact, or advice that only restates the current story's Done when list.
- Do not propose a lesson that only repeats a standing constraint already in `.story-loop.json` or `docs/04-delivery-planning/user-stories/README.md`, unless the finished run showed the crew ignored that constraint.
- A macos-15 runner-capacity cancellation is a CI reporting rule, not a product-code lesson, unless a later run shows the CI crew still misreads it.
- Keep each rule to one sentence a later agent can follow without this run's transcript. Name the repository path or command when that is what the later agent must use.
- At most two lessons per role. Reject duplicates of a bullet already on the target extension file.
