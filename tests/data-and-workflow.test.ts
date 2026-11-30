import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { loadRecipeData, validateRecipeData } from "../scripts/load-recipe-data.mjs";

test("recipe database có ID hợp lệ, bước rõ ràng, tham chiếu nguyên liệu hợp lệ và chưa giả định định lượng", async () => {
  const { ingredients, recipes } = await loadRecipeData();
  assert.deepEqual(validateRecipeData({ ingredients, recipes }), []);
  const ingredientIds = new Set(ingredients.map((item: { id: string }) => item.id));
  assert.equal(ingredientIds.size, ingredients.length);
  assert.equal(new Set(recipes.map((item: { id: string }) => item.id)).size, recipes.length);
  for (const recipe of recipes) {
    assert.ok(["unverified", "adapted", "verified"].includes(recipe.verificationStatus));
    assert.ok(recipe.steps.length > 0 && recipe.steps.every((step: { instruction: string }) => step.instruction.trim()));
    assert.ok(recipe.ingredients.every((item: { ingredientId: string; quantity: number | null; unit: string }) => ingredientIds.has(item.ingredientId) && (item.quantity === null || (Number.isFinite(item.quantity) && item.quantity > 0 && item.unit.trim().length > 0))));
    assert.ok(recipe.ingredients.every((item: { role?: string }) => ["main", "required", "seasoning", "optional"].includes(item.role ?? "")));
  }
});

test("YouTube catalog có schema hợp lệ, ID duy nhất và metadata freshness", async () => {
  const data = JSON.parse(await readFile(new URL("../public/data/youtube/catalog.json", import.meta.url), "utf8"));
  assert.equal(data.schemaVersion, 1);
  assert.ok(Number.isFinite(Date.parse(data.updatedAt)));
  assert.ok(Array.isArray(data.videos));
  assert.equal(new Set(data.videos.map((video: { videoId: string }) => video.videoId)).size, data.videos.length);
  for (const video of data.videos) {
    assert.ok(video.videoId && video.title && video.lastValidatedAt && video.discoveredAt);
    assert.equal(video.platform, "youtube");
    assert.equal(video.id, video.videoId);
    assert.equal(video.videoUrl, `https://www.youtube.com/watch?v=${encodeURIComponent(video.videoId)}`);
    assert.ok(["unknown", "available"].includes(video.availabilityStatus));
    assert.ok(["accepted", "needs_review"].includes(video.moderationStatus));
    assert.equal(new URL(video.thumbnailUrl).protocol, "https:");
    if (video.publishedAt) assert.ok(Number.isFinite(Date.parse(video.publishedAt)));
  }
});

test("định lượng và khẩu phần đã nhập đều có giá trị hợp lệ", async () => {
  const { recipes } = await loadRecipeData();
  assert.ok(recipes.length > 0);
  for (const recipe of recipes) {
    if (recipe.servings !== null) assert.ok(Number.isFinite(recipe.servings) && recipe.servings > 0, recipe.id);
    for (const item of recipe.ingredients) {
      if (item.quantity !== null) assert.ok(Number.isFinite(item.quantity) && item.quantity > 0 && item.unit.trim(), `${recipe.id}: ${item.ingredientId}`);
    }
  }
});
