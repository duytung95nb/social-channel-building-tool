# MS-0 fixture briefs (US-05)

Throwaway harness data. The Electron app must not import this folder.

US-04 reads these JSON briefs. Schema: `brief.schema.json`. Six-subject lock list: `subjects.json`.

Each brief names `topic`, `product`, `character`, `style`, optional `patternNote`, and `locks[]` with `role` and `filename`. Roles are `pack`, `label`, `reference`, `face`, `hair`, `wardrobe`, and `style`. Filenames point at files the operator places in `spikes/ms0/locks/`. That directory is gitignored. Do not commit image bytes or API keys.

VAL-03 finds the SOP hair-topic brief at `01-sop-hair.json` and the non-hair-care brief at `02-non-hair-care.json`.

## Operator drop (ED-2)

Place these files in `spikes/ms0/locks/`, using the exact filenames:

Products (3):

- Dầu gội phục hồi: `product-1-pack.jpg`, `product-1-label.jpg`, `product-1-reference.jpg`
- Serum dưỡng tóc: `product-2-pack.jpg`, `product-2-label.jpg`
- Kem chống nắng (không phải chăm sóc tóc): `product-3-pack.jpg`, `product-3-label.jpg`, `product-3-reference.jpg`

Characters (3):

- Mai: `character-1-face.jpg`, `character-1-hair.jpg`, `character-1-wardrobe.jpg`
- Linh: `character-2-face.jpg`, `character-2-hair.jpg`, `character-2-wardrobe.jpg`
- Hà: `character-3-face.jpg`, `character-3-hair.jpg`, `character-3-wardrobe.jpg`

Styles:

- Studio sáng: `style-1.jpg`
- Đời thường ấm: `style-2.jpg`

Engineering checks that those names match the briefs and stops there. VAL-04 still needs the operators' real lock photographs for 3 products and 3 characters.
