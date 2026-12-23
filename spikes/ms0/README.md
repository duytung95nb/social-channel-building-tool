Throwaway MS-0 harness, discarded after VAL-03 and VAL-04; the app must not import or package this folder. Lock images for US-05 go in `locks/`, which git ignores. Fixture briefs for US-04 are JSON files in `fixtures/`.

The harness loads `prompts/carousel/script.vi.md` and `config/model-config.v1.json`. It reads `ANTHROPIC_API_KEY` and `OPENAI_API_KEY` from the environment. Script calls Anthropic Messages with structured JSON. Render calls `POST /v1/images/edits`, requests `1152x2048`, and writes `1080x1920` JPEGs. Output lands in `output/`, which git ignores.

```sh
npm run spike:script
npm run spike:render
```

Automated tests fake both providers. Do not commit keys, lock images, or generated slide bytes.
