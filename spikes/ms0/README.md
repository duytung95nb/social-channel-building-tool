Throwaway MS-0 harness, discarded after VAL-03, VAL-04, and the VAL-17 harness half; the app must not import or package this folder. Lock images for US-05 go in `locks/`, which git ignores. Fixture briefs for US-04 are JSON files in `fixtures/`.

The harness loads `prompts/carousel/script.vi.md` and `config/model-config.v1.json`. It reads `ANTHROPIC_API_KEY` and `OPENAI_API_KEY` from the environment. Script calls Anthropic Messages with structured JSON. Render calls `POST /v1/images/edits`, requests `1152x2048`, and writes `1080x1920` JPEGs. Output lands in `output/`, which git ignores.

The US-51 style-research spike lives in `style-research/` and `style-research-cli.ts`. It tries documented official Douyin Open Platform calls only. It does not scrape and does not invent a vendor. A missing permitted path is written as a recorded fail under `output/val-17/`. The style-prompt call uses `claude-haiku-5-5`. Optional Douyin credentials stay in the environment as `DOUYIN_CLIENT_KEY`, `DOUYIN_CLIENT_SECRET`, `DOUYIN_ACCESS_TOKEN`, `DOUYIN_OPEN_ID`, and `DOUYIN_DEVICE_ID`.

```sh
npm run spike:script
npm run spike:render
npm run spike:style-research -- --request "top trending in tooth brush marketing now" --approve "Channel A,Channel B"
```

Automated tests fake Anthropic, OpenAI, and Douyin. Do not commit keys, lock images, generated slide bytes, or fetched post files.
