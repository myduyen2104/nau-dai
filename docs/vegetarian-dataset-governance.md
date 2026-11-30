# Vegetarian dataset governance

## Data boundaries

| Stage | Location | Allowed contents | Publish rule |
| --- | --- | --- | --- |
| External references | `data-archive/cookpad-vegetarian/` | Cookpad title, source URL/ID, author as listed, ingredient snippet, image URL and rights status | Never imported as app recipes; content/image reuse both `LICENSE_PENDING` |
| Independent editorial review | `data-archive/vegetarian-review/` | Original drafts, full proposed quantities/instructions, diet and image review state | `NEEDS_REVIEW`; no runtime import |
| Production | `src/data.ts` plus app manifests | Individually approved recipes with complete data, diet review, duplicate check, image provenance and rights | Import only through normal reviewed data workflow |

## Cookpad permission status

The pilot created 30 listing metadata records. The Cookpad reference archive remains isolated. No one has requested or received project-specific permission yet (`permissionStatus: NOT_REQUESTED`); no message has been sent. Before reuse, ask Cookpad Vietnam (`info-vn@cookpad.com`, listed in its terms) for written scope covering user-authored recipe text, ingredient lists/instructions, main and step photos separately, storage/derivatives, app distribution and commercial use, attribution, retention and takedown. If Cookpad cannot sublicense contributor material, obtain a license from each author or do not use it. Public access and `robots.txt` are not permission.

## Open source assessment

- **Wikibooks Cookbook**: a genuine reuse source for text when the specific page is covered by CC BY-SA 4.0 (often dual-licensed with GFDL). Reuse requires attribution and ShareAlike for adapted text; verify page history and page-level notes. This is compatible only if the app can publish and mark those adapted recipe texts under the required license. The dataset has not been imported.
- **Wikimedia Commons**: candidate source for a real dish image only after checking the individual file page. Store author, source, exact license, license URL and attribution string. CC BY-SA images impose derivative/share-alike requirements; avoid them if the app cannot comply. No candidate images have been selected for the drafts.
- **TheMealDB**: existing audit says production rights are not confirmed for this deployment. Do not use as a redistributable static source until terms/API tier explicitly allow it.
- **Copper CC BY 4.0**: already imported, but it has only a few Vietnamese catalog entries and is not a full vegetarian recipe source; its imported Vietnam recipes are not vegetarian.

Wikibooks is a candidate with concrete open terms, but it is not a blanket license for images, and selecting/adapting recipes still needs a deliberate CC BY-SA compatible release path. The near-term production plan is original, independently developed recipes, not paraphrases of Cookpad or Wikibooks.

## Independent development and review

The six drafts in `data-archive/vegetarian-review/proposed-recipes.json` were written independently for this project. They are not claimed as tested recipes and must not be presented as validated results. Each includes a serving count, prep/cook estimate, quantities, steps, allium declaration, vegan-candidate label and image plan. Current state is `NEEDS_REVIEW`; all image state is `IMAGE_PENDING`.

Before a draft can move to production:

1. A recipe reviewer checks that ingredient choices and quantities yield the described dish, flags optional substitutions, and confirms food safety. A cook prepares it and records actual yield/time adjustments.
2. Review every ingredient label, not just recipe name: fish sauce, oyster sauce, stock, unqualified seasoning powder, gelatin, egg, dairy and animal-derived additives. Verify plant alternatives are explicitly labeled vegan/vegetarian. Mark alliums separately; they do not change vegetarian classification.
3. Classify as `VEGAN`, `LACTO_VEGETARIAN`, `OVO_VEGETARIAN`, `LACTO_OVO_VEGETARIAN`, `UNKNOWN`, or `NOT_VEGETARIAN`. Missing provenance or ambiguous processed ingredients stay `UNKNOWN`.
4. Compare normalized title, ingredient set, and method against production and all review-stage entries. A close name is a review signal, not a reason to merge genuinely different dishes.
5. Attach an image either (a) photographed from the reviewed test cook with a signed/recorded project release, (b) a Commons file with file-specific license/attribution, or (c) a generated illustrative image. Generated images must be labeled “Ảnh minh họa AI — không phải ảnh thật”; they must not be represented as a true photo of a cooked result. No image can be inherited from Cookpad without its independent image permission.
6. Record reviewer, review date, recipe source/authorship, image source/license, and a versioned approval decision. Only then may an approved recipe be promoted to production.

## Current counts

Run `node scripts/audit-vegetarian-catalog.mjs` to regenerate `data-archive/vegetarian-review/audit-report.json`.

- Existing recipe records: 40.
- Preliminary candidates from ingredient category/name scan: 6 (5 vegan candidates, 1 lacto candidate); 5 records remain `UNKNOWN`, 29 were flagged non-vegetarian. This is a heuristic inventory, not a published classification.
- Existing recipes with an explicit human-reviewed diet status: 0.
- Independently authored review drafts: 6; all have quantities and steps, none has been test-cooked or diet-reviewed.
- Cookpad metadata references: 30, kept in the reference archive.
- Recipe/image reuse permissions verified for Cookpad: 0 / 0.
- New vegetarian recipes currently eligible for display: **0**.

The audit is intentionally conservative. It never promotes drafts or search hits; the total eligible display count is zero until human review and image rights are recorded.
