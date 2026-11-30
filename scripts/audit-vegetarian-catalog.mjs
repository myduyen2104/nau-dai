import { readFile, writeFile } from "node:fs/promises";
import { loadRecipeData } from "./load-recipe-data.mjs";

const { recipes, ingredients } = await loadRecipeData();
const draftsFile = new URL("../data-archive/vegetarian-review/proposed-recipes.json", import.meta.url);
const reportFile = new URL("../data-archive/vegetarian-review/audit-report.json", import.meta.url);
const drafts = JSON.parse(await readFile(draftsFile, "utf8")).recipes;
const byIngredient = new Map(ingredients.map((item) => [item.id, item]));
const animalPattern = /thịt(?!\s*chay)|bò|heo|lợn|gà|vịt|cá|tôm(?!\s*chay)|cua(?!\s*sợi\s*chay)|mực|nghêu|sò|hến|xương|nước mắm(?!\s*chay)|mắm tôm(?!\s*chay)|dầu hào(?!\s*chay)|gelatin|ruốc|tép|bacon|shrimp|fish|pork|beef|chicken|seafood|oyster sauce/i;
const normalize = (value) => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLocaleLowerCase("vi").replace(/[^a-z0-9]+/g, " ").trim();
const tokens = (value) => new Set(normalize(value).split(/\s+/).filter((word) => word.length > 2));
const similarity = (left, right) => {
  const a = tokens(left); const b = tokens(right);
  if (!a.size || !b.size) return 0;
  return [...a].filter((word) => b.has(word)).length / new Set([...a, ...b]).size;
};
function classify(recipe) {
  let hasEgg = false; let hasDairy = false; let uncertain = false; let animal = false; let hasAlliums = false;
  for (const item of recipe.ingredients ?? []) {
    const ingredient = byIngredient.get(item.ingredientId);
    const text = `${item.sourceName ?? ""} ${ingredient?.name ?? ""}`;
    if (!ingredient) uncertain = true;
    if (ingredient && ["Thịt", "Hải sản"].includes(ingredient.category) || animalPattern.test(text)) animal = true;
    if (/hạt nêm(?!\s*chay)|nước dùng|nước lèo|broth|stock/i.test(text)) uncertain = true;
    if (/trứng|egg/i.test(text)) hasEgg = true;
    if (/sữa|bơ|phô mai|kem sữa|cheese|milk|butter|cream/i.test(text)) hasDairy = true;
    if (/hành|tỏi|hẹ|boa rô|hành lá|onion|garlic|leek|chive/i.test(text)) hasAlliums = true;
  }
  if (animal) return { classification: "NOT_VEGETARIAN", confidence: "high", hasAlliums };
  if (uncertain) return { classification: "UNKNOWN", confidence: "low", hasAlliums };
  if (hasEgg && hasDairy) return { classification: "LACTO_OVO_VEGETARIAN", confidence: "medium", hasAlliums };
  if (hasEgg) return { classification: "OVO_VEGETARIAN", confidence: "medium", hasAlliums };
  if (hasDairy) return { classification: "LACTO_VEGETARIAN", confidence: "medium", hasAlliums };
  return { classification: "VEGAN_CANDIDATE", confidence: "medium", hasAlliums };
}
const existingByName = new Map(recipes.map((recipe) => [normalize(recipe.name), recipe]));
const draftChecks = drafts.map((draft) => {
  const exact = existingByName.get(normalize(draft.name));
  const near = recipes.map((recipe) => ({ id: recipe.id, name: recipe.name, score: similarity(draft.name, recipe.name) })).filter((match) => match.score >= 0.5).sort((a, b) => b.score - a.score).slice(0, 5);
  const draftIngredientNames = draft.ingredients.map((item) => item.name);
  const ingredientNear = recipes.map((recipe) => {
    const recipeNames = recipe.ingredients.map((item) => byIngredient.get(item.ingredientId)?.name ?? item.sourceName ?? "");
    const score = similarity(draftIngredientNames.join(" "), recipeNames.join(" "));
    return { id: recipe.id, name: recipe.name, ingredientSetJaccard: score };
  }).filter((match) => match.ingredientSetJaccard >= 0.5).sort((a, b) => b.ingredientSetJaccard - a.ingredientSetJaccard).slice(0, 5);
  const incompleteIngredients = draft.ingredients.filter((item) => !item.name || !Number.isFinite(item.quantity) || item.quantity <= 0 || !item.unit);
  return { id: draft.id, name: draft.name, exactDuplicate: exact ? { id: exact.id, name: exact.name } : null, similarNames: near, similarIngredientSets: ingredientNear, fullQuantities: incompleteIngredients.length === 0, hasSteps: draft.steps.length > 0, status: "NEEDS_REVIEW", eligibleForProduction: false };
});
const classifications = recipes.map((recipe) => ({ id: recipe.id, name: recipe.name, ...classify(recipe) }));
const report = {
  generatedAt: new Date().toISOString(),
  sourceCatalog: { recipeCount: recipes.length, ingredientCount: ingredients.length },
  existingCatalogClassification: {
    potentialVegetarianOrVegan: classifications.filter((item) => ["VEGAN_CANDIDATE", "LACTO_VEGETARIAN", "OVO_VEGETARIAN", "LACTO_OVO_VEGETARIAN"].includes(item.classification)).length,
    veganCandidates: classifications.filter((item) => item.classification === "VEGAN_CANDIDATE").length,
    lactoVegetarian: classifications.filter((item) => item.classification === "LACTO_VEGETARIAN").length,
    ovoVegetarian: classifications.filter((item) => item.classification === "OVO_VEGETARIAN").length,
    lactoOvoVegetarian: classifications.filter((item) => item.classification === "LACTO_OVO_VEGETARIAN").length,
    notVegetarian: classifications.filter((item) => item.classification === "NOT_VEGETARIAN").length,
    unknown: classifications.filter((item) => item.classification === "UNKNOWN").length,
    explicitlyDietReviewed: 0,
    eligibleForVegetarianDisplay: 0,
    methodology: "Conservative name/category scan only; potential candidates still require ingredient provenance and human review. Missing or unmapped ingredient IDs classify as UNKNOWN."
  },
  reviewStage: { originalDraftCount: drafts.length, completeQuantityDrafts: draftChecks.filter((item) => item.fullQuantities).length, draftsWithSteps: draftChecks.filter((item) => item.hasSteps).length, exactDuplicates: draftChecks.filter((item) => item.exactDuplicate).length, nearDuplicatePairs: draftChecks.flatMap((item) => [...item.similarNames.map((match) => ({ basis: "title", draftId: item.id, draftName: item.name, ...match })), ...item.similarIngredientSets.map((match) => ({ basis: "ingredient-name Jaccard", draftId: item.id, draftName: item.name, ...match }))]), productionEligible: 0, reason: "All are untested editorial drafts with NEEDS_REVIEW dietary status and IMAGE_PENDING." },
  cookpadReference: { metadataRecords: 30, status: "reference only; excluded from app dataset", contentRightsVerified: 0, imageRightsVerified: 0 },
  productionCounts: { currentProductionRecipes: recipes.length, productionVegetarianRecipesAdded: 0, totalRecipesEligibleForVegetarianDisplay: 0 },
  classifications,
  draftChecks
};
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ ...report.sourceCatalog, ...report.existingCatalogClassification, reviewDrafts: report.reviewStage.originalDraftCount, nearDuplicatePairs: report.reviewStage.nearDuplicatePairs.length, cookpadReferenceRecords: report.cookpadReference.metadataRecords, productionEligible: report.productionCounts.totalRecipesEligibleForVegetarianDisplay, report: reportFile.pathname }, null, 2));
