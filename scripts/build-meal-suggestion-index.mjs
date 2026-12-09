#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { gzipSync } from "node:zlib";
import { ingredients, recipes } from "../src/data.ts";
import copperCatalog from "../src/data/recipes/copper-vietnam.json" with { type: "json" };
import { buildIngredientIndex, resolveIngredientId } from "../src/utils/ingredientMatcher.ts";
import { durationMinutes, normalizeMnnmInstructionSteps } from "../src/services/mnnmCatalog.ts";

const publicDir = new URL("../public/", import.meta.url);
const outputUrl = new URL("../public/data/meal-suggestions/index.json.gz", import.meta.url);
const ingredientIndex = buildIngredientIndex(ingredients);
const ingredientById = ingredientIndex.byId;
const cache = new Map();
const readJson = async (path) => JSON.parse(await readFile(new URL(path, publicDir), "utf8"));
const normalizeIngredient = (entry) => {
  const sourceName = String(entry.sourceName ?? entry.name ?? entry.ingredientId ?? "").trim();
  if (!sourceName) return null;
  const resolved = entry.ingredientId && ingredientById.has(entry.ingredientId)
    ? entry.ingredientId
    : resolveIngredientId(sourceName, ingredientIndex);
  const ingredientId = resolved ?? `custom:${sourceName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("vi").replace(/đ/g, "d")}`;
  const category = ingredientById.get(ingredientId)?.category;
  const role = entry.role ?? (entry.optional
    ? "optional"
    : category === "Gia vị"
      ? "seasoning"
      : ["Thịt", "Hải sản", "Trứng", "Tinh bột"].includes(category ?? "")
        ? "main"
        : "required");
  return {
    ingredientId,
    sourceName,
    quantity: Number.isFinite(entry.quantity) ? entry.quantity : null,
    unit: String(entry.unit ?? ""),
    optional: Boolean(entry.optional),
    role,
  };
};
const toCandidate = (item) => {
  const normalizedIngredients = item.ingredients.map(normalizeIngredient).filter(Boolean);
  if (!normalizedIngredients.some((ingredient) => !ingredient.optional) || !item.hasUsableSteps) return null;
  return {
    id: item.id,
    name: item.name,
    category: item.category ?? "",
    tags: item.tags ?? [],
    ingredients: normalizedIngredients,
    method: "",
    totalTime: Number.isFinite(item.totalTime) && item.totalTime > 0 ? item.totalTime : null,
    minutes: Number.isFinite(item.totalTime) && item.totalTime > 0 ? item.totalTime : null,
    servings: Number.isFinite(item.servings) && item.servings > 0 ? item.servings : null,
    dataStatus: "full_recipe",
    hasFullInstructions: true,
    steps: [],
    sourceTitle: item.sourceTitle,
    sourceUrl: item.sourceUrl ?? null,
  };
};
const candidates = new Map();
const add = (item) => {
  const candidate = toCandidate(item);
  if (candidate && !candidates.has(candidate.id)) candidates.set(candidate.id, candidate);
};

for (const recipe of recipes) add({
  id: recipe.id, name: recipe.name, category: recipe.category, tags: recipe.tags,
  ingredients: recipe.ingredients, totalTime: recipe.totalTime, servings: recipe.servings,
  hasUsableSteps: recipe.dataStatus === "full_recipe" && recipe.steps.length > 0,
  sourceTitle: recipe.source.title, sourceUrl: recipe.source.url,
});
for (const recipe of copperCatalog.recipes) add({
  id: recipe.id, name: recipe.name, category: recipe.category ?? "", tags: recipe.tags ?? [],
  ingredients: recipe.ingredients, totalTime: recipe.totalTimeMinutes, servings: recipe.servings,
  hasUsableSteps: recipe.dataStatus === "full_recipe" && recipe.instructions?.length > 0,
  sourceTitle: "Copper · CC BY 4.0", sourceUrl: recipe.source?.url,
});

const knorrRecipes = await readJson("data/knorr/recipes.json");
for (const recipe of knorrRecipes) add({
  id: recipe.id, name: recipe.name, category: recipe.category, tags: recipe.tags,
  ingredients: recipe.ingredients, totalTime: recipe.totalTime ?? recipe.minutes, servings: recipe.servings,
  hasUsableSteps: recipe.dataStatus === "full_recipe" && recipe.steps?.some((step) => step.instruction?.trim()),
  sourceTitle: "Knorr Việt Nam", sourceUrl: recipe.source?.url,
});

const mnnmCatalog = (await readJson("data/mnnm/index.json")).recipes;
for (const item of mnnmCatalog) {
  if (!item.has_instructions || !item.has_ingredients || !item.ingredient_names?.length) continue;
  let shard = cache.get(item.detail_shard);
  if (!shard) {
    shard = await readJson(item.detail_shard.replace(/^\//, ""));
    cache.set(item.detail_shard, shard);
  }
  const detail = shard.find((entry) => entry.id === item.id);
  const steps = detail ? normalizeMnnmInstructionSteps(detail.instruction_sections ?? []) : [];
  if (!detail || !steps.some((step) => step.instruction.trim())) continue;
  add({
    id: item.id, name: item.name, category: item.category, tags: item.tags,
    ingredients: (detail.ingredients?.length ? detail.ingredients : item.ingredient_names.map((name) => ({ name }))).map((ingredient) => ({
      sourceName: ingredient.name, quantity: null, unit: "", optional: ingredient.kind === "optional",
    })),
    totalTime: durationMinutes(item.total_time), servings: Number(item.servings?.match(/\d+/)?.[0]) || null,
    hasUsableSteps: true, sourceTitle: "Món Ngon Mỗi Ngày", sourceUrl: item.source_url,
  });
}

const anchayCatalog = (await readJson("data/anchay/index.json")).recipes;
for (const item of anchayCatalog) {
  if (!item.has_instructions || !item.has_ingredients || !item.ingredient_names?.length) continue;
  let shard = cache.get(item.detail_shard);
  if (!shard) {
    shard = await readJson(item.detail_shard.replace(/^\//, ""));
    cache.set(item.detail_shard, shard);
  }
  const detail = shard.find((entry) => entry.id === item.id);
  const steps = detail?.instruction_sections?.flatMap((section) => section.steps?.length ? section.steps : section.text?.trim() ? [section.text.trim()] : []) ?? [];
  if (!detail || !steps.some((step) => step.trim())) continue;
  add({
    id: item.id, name: item.name, category: item.category, tags: item.tags,
    ingredients: detail.ingredients?.length ? detail.ingredients.map((ingredient) => ({
      sourceName: ingredient.name, quantity: ingredient.quantity, unit: ingredient.unit,
      optional: ingredient.kind === "optional",
    })) : item.ingredient_names.map((name) => ({ sourceName: name, quantity: null, unit: "", optional: false })),
    totalTime: item.total_time_minutes, servings: item.servings,
    hasUsableSteps: true, sourceTitle: "AnChay", sourceUrl: item.source_url,
  });
}

const cookpadCatalog = (await readJson("data/cookpad/recipes.json")).recipes;
for (const item of cookpadCatalog) {
  if (!item.has_detail || !item.detail_url) continue;
  const detailPath = item.detail_url.split("?")[0].replace(/^\//, "");
  const detail = await readJson(detailPath).catch(() => null);
  if (!detail || detail.contentReuseStatus !== "USER_CONFIRMED") continue;
  const steps = (detail.instructions ?? []).filter((step) => step.text?.trim());
  if (!detail.ingredients?.length || !steps.length) continue;
  add({
    id: item.id, name: item.name, category: "", tags: [],
    ingredients: detail.ingredients.map((ingredient) => ({
      sourceName: ingredient.name, quantity: ingredient.quantity, unit: ingredient.unit,
      optional: ingredient.optional,
    })),
    // Cooking time alone is deliberately not treated as total cooking time.
    totalTime: detail.total_time_minutes, servings: Number(String(detail.servings ?? "").match(/\d+/)?.[0]) || null,
    hasUsableSteps: true, sourceTitle: "Cookpad", sourceUrl: item.source_url,
  });
}

const rows = [...candidates.values()].sort((a, b) => a.name.localeCompare(b.name, "vi") || a.id.localeCompare(b.id));
const sourceStats = Object.fromEntries([...new Set(rows.map((row) => row.sourceTitle))].map((sourceTitle) => {
  const sourceRows = rows.filter((row) => row.sourceTitle === sourceTitle);
  return [sourceTitle, {
    cookableCount: sourceRows.length,
    totalTimeKnown: sourceRows.filter((row) => row.totalTime !== null).length,
    totalTimeUnknown: sourceRows.filter((row) => row.totalTime === null).length,
  }];
}));
const output = { schemaVersion: 1, generatedFromAppCatalogs: true, count: rows.length, sources: sourceStats, recipes: rows };
await mkdir(dirname(outputUrl.pathname), { recursive: true });
await writeFile(outputUrl, gzipSync(`${JSON.stringify(output)}\n`, { level: 9 }));
console.log(JSON.stringify({ output: outputUrl.pathname, count: rows.length, sources: sourceStats }));
