# Cookpad Vegetarian Pipeline

## Live pilot findings

Checked 2026-11-27 using the local Chrome DevTools browser session.

- `https://cookpad.com/vn/tim-kiem/Chay` loaded in the normal browser with document status 200.
- The listing DOM has recipe links at `/vn/cong-thuc/{numeric-id}`, recipe title, ingredient summary, author, servings/time text when supplied, and a recipe-image `img` whose alt matches the title. Author avatars are separate images and must not be mistaken for recipe images.
- Pagination is normal link navigation: `Xem tiếp` and numbered links use `?page=2`, `?page=3`, etc. The live listing showed 3,920 as the query result label. That is a result count, not a count of distinct valid vegetarian recipes.
- Listing images are lazy-loaded. In the first 15 cards from each of pages 1 and 2, 11 recipe image URLs were resolved in the DOM at extraction time. Other cards had matching image elements but `currentSrc` was empty at that point. No image files were downloaded.
- The search page JSON-LD has a `Recipe` type for its aggregate SEO page, not per-card recipes. Per-recipe data must be parsed only from a detail page's Recipe JSON-LD, not from unrelated “similar recipes” DOM content.
- Ten public recipe detail pages were checked in Chrome: IDs `25588890`, `26908134`, `26899944`, `26898733`, `26633159`, `26869997`, `26872619`, `26854452`, `26849236`, and `26840058`. All 10 returned Recipe JSON-LD with title, description, author, ingredient list, instruction steps and main image; all had at least one step image. Ingredient counts were 3–11 and step counts 2–11. Servings appeared in 9 of 10. No `prepTime`, `cookTime`, or `totalTime` appeared in JSON-LD on these 10 pages. One page's detailed fields were recorded from a live page; the remaining checks captured only field presence and counts.
- Search results are not reliably vegetarian based on their label. Page 2 contained a recipe labeled “Lẩu Miso Chay” whose ingredients included fish flakes and egg noodles; another listing showed non-vegetarian seasoning in recipe variants. Review ingredients before classifying.

## Rights and production boundary

Cookpad Vietnam [Terms of Service](https://cookpad.com/vn/dieu-khoan) distinguish user-contributed content from Cookpad-owned/licensed Materials and limit use of the latter to accessing the service for personal, non-commercial use. They restrict using Materials outside Cookpad and commercial use without explicit consent. Listing metadata here is archived for internal review with `LICENSE_PENDING`; each image is separately marked `IMAGE_LICENSE_PENDING`. No recipe body, detailed ingredients, steps, or image file has been added to production. No reuse rights were verified, so publish eligibility is zero.

Robots.txt allows general root access for ordinary crawlers and disallows selected paths, but this is not a content license. The browser pilot used ordinary public navigation and did not bypass access controls.

## Parser and runner

`scripts/cookpad-vegetarian-pipeline.mjs` now has pure parsers for the observed result-card DOM and Recipe JSON-LD. It accepts only HTTPS Cookpad Vietnam numeric `/vn/cong-thuc/{id}` routes, ignores save/edit/new-recipe links, distinguishes author avatar from matching recipe-image alt, extracts pagination metadata from listing links through the fixture, and preserves absent data as `null`. Per-step images are parsed from `recipeInstructions[].image`. Content and image license states remain separate.

The runner supports `--input`, `--limit`, `--dry-run`, and `--resume`; it processes user-supplied/browser-observed listing metadata and writes only under `data-archive/cookpad-vegetarian/`. It does not fetch pages itself and cannot import into the app dataset. Search phrases to explore are included in JSON report metadata.

```sh
npm run pipeline:cookpad:vegetarian -- --input data-archive/cookpad-vegetarian/discovery-input.json --limit 30 --dry-run
npm run pipeline:cookpad:vegetarian -- --input data-archive/cookpad-vegetarian/discovery-input.json --limit 30
npm run pipeline:cookpad:vegetarian -- --input data-archive/cookpad-vegetarian/discovery-input.json --resume
```

## Permission/API path

Before using full recipe text or photos in Nấu Đại Đi, request written permission from Cookpad at `info-vn@cookpad.com` (listed in its Terms), or contact Cookpad about an official API, data partnership, or a contributor-by-contributor license flow. Request scope should expressly cover recipe text, user images and step images separately, attribution, storage/derivative processing, app distribution, commercial use, retention/takedown, and whether Cookpad can grant contributor rights. If Cookpad cannot license user-owned submissions, obtain permission from each author or source recipes from a dataset whose license explicitly permits redistribution. Do not treat public visibility or search snippets as reuse consent.

The current public terms do not grant a general recipe-content reuse license. Section 10 says creators retain ownership and grant Cookpad specified rights; it does not establish that Cookpad can sublicense all user content to this app. The public contact path is `info-vn@cookpad.com`; the FAQ points to the same address. No public Vietnam recipe-data API or bulk reuse license was found in this review. Ask Cookpad for a written commercial data/content agreement and an official API or licensed export; ask it to identify the rights chain for each author photo and step photo. No request has been sent and no approval is recorded.

## Detail and image processing after approval

`--details` accepts only operator-provided HTML files in `data-archive/cookpad-vegetarian/detail-html/` and extracts JSON-LD Recipe plus Open Graph and image metadata. It makes no network requests. It is hard-blocked unless `--permission-confirmed` is present, checkpoints every 25 IDs at `detail-checkpoint.json`, resumes with `--resume`, and appends normalized records to `recipes.jsonl`. The runner does not itself fetch all 3,920 pages; when permission is granted, an authorized input acquisition process can populate those HTML files and the same parser can process them without parser rewrites.

`--images` is separately hard-blocked unless both `--permission-confirmed` and `--images-confirmed` are present. With rights and `sharp` installed, it fetches only image URLs already in the archive manifest, applies a 250 ms request delay, stores `{recipeId}.webp`, records SHA-256 and byte sizes, and checkpoints/resumes at `image-checkpoint.json`. It retries only by rerunning failed IDs (no automatic unbounded retry). This image path was not executed because permission is unverified. The 23 discovery records without image URL remain unresolved; discovery metadata cannot reveal whether detail-page images exist.

Example after written rights confirmation and authorized HTML acquisition:

```sh
node scripts/cookpad-vegetarian-pipeline.mjs --details --permission-confirmed --resume
node scripts/cookpad-vegetarian-pipeline.mjs --images --permission-confirmed --images-confirmed --resume
```

Do not pass the permission flags based only on public visibility or the fact that pages open in a browser. Keep any signed agreement and scope details with the project’s legal/business records before enabling the relevant stage.

## Report files

- `data-archive/cookpad-vegetarian/discovery-input.json`: 30 listing records from first 15 displayed cards on pages 1 and 2.
- `data-archive/cookpad-vegetarian/discovery.json`: normalized archive, no detail recipe text.
- `data-archive/cookpad-vegetarian/checkpoint.json`: resume state.
- `data-archive/cookpad-vegetarian/report.json` and `report.md`: current pilot metrics.
- Fixtures and parser tests: `tests/fixtures/cookpad-*` and `tests/cookpad-pipeline.test.ts`.
