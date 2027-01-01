Throwaway MS-0 harness, discarded after VAL-03, VAL-04, and the VAL-17 harness half; the app must not import or package this folder. Lock images for US-05 go in `locks/`, which git ignores. Fixture briefs for US-04 are JSON files in `fixtures/`. Style-research fixture posts are JSON in `fixtures/style-research/`.

The harness loads `prompts/carousel/script.vi.md` and `config/model-config.v1.json`. It reads `ANTHROPIC_API_KEY` and `OPENAI_API_KEY` from the environment. Script calls Anthropic Messages with structured JSON. Render calls `POST /v1/images/edits`, requests `1152x2048`, and writes `1080x1920` JPEGs. The style-research spike attaches fixture downloaded clips and carousels and writes one `claude-haiku-5-5` style prompt per attached post. Carousel slides and clip frames are `png`, `jpeg`, or `webp`. Attach also accepts a clip as a local `mp4`, `mov`, or `webm` file. Still frames are taken locally from generated Motion JPEG `mp4` and `mov` fixtures; the harness does not bundle `ffmpeg`. It does not fetch a URL or call a Douyin, TikTok, or RedNote API. Output lands in `output/`, which git ignores.

```sh
npm run spike:script
npm run spike:render
npm run spike:style-research
```

Automated tests fake both providers. Style-research tests use fixture attached posts. Do not commit keys, lock images, or generated slide bytes.
