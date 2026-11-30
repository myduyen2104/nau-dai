# Cookpad vegetarian discovery report

- Generated: 2026-11-27T13:38:32.232Z
- Search result count: 3920
- Result rows across captured pages: 3920
- Search pages processed: 131
- Distinct result URLs observed: 3920
- Distinct recipe IDs observed: 3920
- Duplicate rows across captured pages: 0
- Pilot input records overlapping captured pages: 30
- Metadata records checkpointed: 3920
- Recipe authors identified: 3920
- Recipe image URLs observed in discovery: 3897
- Usable cover image URLs in app catalog: 3861
- Blank placeholder image URLs: 36
- Records without a recipe image URL: 23
- Image files downloaded: 8149
- Detail records collected: 3920
- Detail records blocked pending permission: 0
- Detail records with ingredients: 3920
- Detail records with instructions: 3920
- Detail records with descriptions: 3919
- Detail records with servings: 1715
- Detail records with cooking/preparation time: 1043
- Detail records with cover images: 3879
- Detail records with step images: 2274
- Step image URLs identified: 6137
- Detail records without their own cover image URL: 41
- Records without a cover image after listing fallback: 41
- Detail records without descriptions: 1
- Detail records without servings: 2205
- Detail records without cooking/preparation time: 2877
- Image files optimized locally: 8149/10016
- Permission request status: USER_CONFIRMED_BY_OPERATOR
- Detail permission status: USER_CONFIRMED_BY_OPERATOR
- Image permission status: USER_CONFIRMED_WITHIN_OPERATOR_STATED_SCOPE
- Recipe images authorized to download: 10016
- Metadata recipes remaining unprocessed: 0
- Page failures: 0
- Recipes with reuse rights verified: 3920
- Images with reuse rights verified: 3920
- Publish eligible: 0
- Review/license pending: 0
- Excluded by recipe-quality review: 0

## Access and reuse

Search pages were opened through ordinary Chrome access; detail HTML was fetched sequentially in the same browser session with retry limits and stopped on access challenges. The archive has 3920 discovery records and 3920 complete detail records. Raw detail captures are staged in the archive; the parser and catalog builder run locally. Image entries downloaded and converted: 8149/10016; pending: 1867.

## Issues

- Search result is broad; this phase intentionally does not classify vegetarian validity.
- Detail HTML processed: 3920/3920; missing or incomplete: 0.
- Image download checkpoint: 8149/10016 authorized image entries converted; 1867 remain.
- Image download stopped on an access restriction: HTTP 503; no bypass was attempted.

## Errors

- image: HTTP 503

## Resume

```sh
node scripts/merge-cookpad-pages.mjs
npm run pipeline:cookpad:vegetarian -- --input data-archive/cookpad-vegetarian/discovery-input.json --resume
```
