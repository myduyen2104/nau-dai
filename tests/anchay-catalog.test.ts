import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import test from "node:test";

const indexData = JSON.parse(await readFile(new URL("../public/data/anchay/index.json", import.meta.url), "utf8"));
const detailRows = JSON.parse(await readFile(new URL("../public/data/anchay/recipes-00.json", import.meta.url), "utf8"));
const archiveRows = (await readFile(new URL("../data-archive/anchay-source/recipes.jsonl", import.meta.url), "utf8")).trim().split(/\r?\n/).map((line) => JSON.parse(line));
const heroImageRecords = JSON.parse(await readFile(new URL("../data-archive/anchay-source/hero-image-records.json", import.meta.url), "utf8")).records;
const imageCheckpoint = JSON.parse(await readFile(new URL("../data-archive/anchay-source/image-checkpoint.json", import.meta.url), "utf8"));

test("AnChay app catalog keeps all discovered IDs and links details lazily", () => {
  assert.equal(indexData.recipes.length, 15);
  assert.equal(new Set(indexData.recipes.map((item: { id: string }) => item.id)).size, 15);
  assert.equal(detailRows.length, 15);
  assert.ok(indexData.recipes.every((item: { detail_shard: string }) => item.detail_shard === "/data/anchay/recipes-00.json"));
  assert.ok(indexData.recipes.every((item: { has_ingredients: boolean; has_quantities: boolean; has_instructions: boolean; image_is_recipe_specific: boolean; image_url: string | null }) => item.has_ingredients && item.has_quantities && item.has_instructions && item.image_is_recipe_specific && item.image_url));
});

test("AnChay exact-match hero images are optimized local WebP files with checksums", async () => {
  const rows = indexData.recipes.filter((item: { image_url: string | null }) => item.image_url);
  assert.equal(rows.length, 15);
  assert.equal(imageCheckpoint.complete, true);
  assert.equal(imageCheckpoint.processed_ids.length, 17);
  for (const item of rows) {
    assert.match(item.image_url, /^\/images\/sources\/anchay\/anchay-\d+\.webp$/);
    const imagePath = new URL(`../public${item.image_url}`, import.meta.url);
    const bytes = await readFile(imagePath);
    assert.ok((await stat(imagePath)).size > 0);
    assert.equal(bytes.subarray(0, 4).toString("ascii"), "RIFF");
    assert.equal(bytes.subarray(8, 12).toString("ascii"), "WEBP");
    const id = item.id.replace("anchay:", "");
    assert.equal(createHash("sha256").update(bytes).digest("hex"), heroImageRecords[id].checksum_sha256);
  }
});

test("AnChay detail data reflects available source content without invented steps", () => {
  assert.equal(archiveRows.filter((item: { ingredients: unknown[]; instructions: unknown[] }) => item.ingredients.length && item.instructions.length).length, 19);
  assert.equal(archiveRows.filter((item: { ingredients: unknown[] }) => item.ingredients.length).length, 22);
  assert.equal(archiveRows.filter((item: { instructions: unknown[] }) => item.instructions.length).length, 19);
  assert.equal(archiveRows.filter((item: { image_url: string | null }) => item.image_url).length, 17);
  assert.equal(archiveRows.length, 33, "filtering the app catalog must not delete source archive records");
  assert.equal(archiveRows.filter((item: { vegetarian_classification: string }) => item.vegetarian_classification === "vegan").length, 22);
  assert.ok(archiveRows.filter((item: { image_url: string | null }) => item.image_url).every((item: { image_url: string; image_reference_url: string }) => item.image_url.startsWith("/images/sources/anchay/") && item.image_reference_url.includes("anchay.com.vn/uploads/recipes/")));
  assert.ok(archiveRows.filter((item: { image_url: string | null }) => !item.image_url).every((item: { image_reference_url: string | null }) => item.image_reference_url?.includes("images.unsplash.com")));
});

test("AnChay detail data preserves quantities, step order, nutrition and provenance", () => {
  const source = archiveRows.find((item: { id: string }) => item.id === "anchay:29");
  assert.ok(source);
  assert.equal(source.name, "Đậu hũ kho nước dừa");
  assert.equal(source.servings, 2);
  assert.ok(source.ingredients.length > 0 && source.ingredients.every((item: { quantity: number | null; unit: string; quantity_raw: string }) => item.quantity !== null && item.unit && item.quantity_raw));
  assert.equal(source.instructions.length, 5);
  assert.ok(source.instructions.every((step: { image_url: string | null }) => !step.image_url || step.image_url.includes("/uploads/steps/")));
  assert.ok(Object.keys(source.nutrition_per_serving).length >= 3);
  assert.equal(source.source_url, "https://anchay.com.vn/mon-chay/dau-hu-kho-nuoc-dua");
  assert.equal(source.verification_status, "source_transcribed_not_cook_tested");
});
