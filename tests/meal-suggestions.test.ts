import assert from "node:assert/strict";
import test from "node:test";
import { ingredients, nameFor } from "../src/data.ts";
import { defaultRecommendationPreferences, recommendRecipes, type EngineRecipe } from "../src/services/recommendationEngine.ts";
import { rankMealSuggestions, recipeMealIntents, toggleMealChoice, type MealSuggestionCandidate } from "../src/services/mealSuggestions.ts";
import { buildIngredientIndex, resolveIngredientId } from "../src/utils/ingredientMatcher.ts";

const index = buildIngredientIndex(ingredients);
const engineRecipe = (id: string, ingredientId: string, overrides: Partial<EngineRecipe> = {}): EngineRecipe => ({
  id, name: id, ingredients: [{ ingredientId, sourceName: nameFor(ingredientId), quantity: null, unit: "", optional: false, role: "main" }],
  method: "", totalTime: null, servings: null, dataStatus: "full_recipe", hasFullInstructions: true, steps: [{ instruction: "Nấu chín." }],
  ...overrides,
});
const candidate = (recipe: EngineRecipe, category = "Món chính", tags: string[] = []): MealSuggestionCandidate => ({ ...recipe, category, tags, sourceTitle: "Test" });
const recommend = (recipes: EngineRecipe[], stock: { id: string; quantity?: number | string | null; unit?: string }[] = [], preferences = defaultRecommendationPreferences) => recommendRecipes({
  recipes, stock, ingredients, preferences, now: new Date("2026-12-08T12:00:00+07:00"),
});

test("meal intent uses catalog categories for rice sides, not the word cơm", () => {
  assert.ok(recipeMealIntents({ name: "Cá kho tộ", category: "Món chính", tags: [] }).includes("rice-side"));
  assert.ok(!recipeMealIntents({ name: "Cơm chiên trứng", category: "", tags: [] }).includes("rice-side"));
  assert.ok(recipeMealIntents({ name: "Bún bò", category: "Món nước", tags: [] }).includes("noodles"));
  assert.ok(!recipeMealIntents({ name: "Cá kho rau mùi", category: "Món chính", tags: [] }).includes("salad"));
});

test("OR ingredient selection keeps chicken and pork matches and clear removes a chip", () => {
  const chicken = engineRecipe("chicken", "chicken");
  const pork = engineRecipe("pork", "pork");
  const recommendations = recommend([chicken, pork], [{ id: "chicken" }, { id: "pork" }]);
  const ranked = rankMealSuggestions({
    candidates: [candidate(chicken), candidate(pork)], recommendations,
    intents: [], selectedIngredientIds: ["chicken", "pork"], timeChoice: "any", ingredients,
  });
  assert.deepEqual(new Set(ranked.map((item) => item.recipe.id)), new Set(["chicken", "pork"]));
  assert.ok(ranked.every((item) => item.selectedIngredientMatches === 1));
  assert.deepEqual(toggleMealChoice(["rice-side", "snack"], "snack"), ["rice-side"]);
});

test("empty pantry and skipped preferences still return real full recipes", () => {
  const soup = engineRecipe("soup", "tofu", { name: "Canh đậu hũ", totalTime: 18 });
  const ranked = rankMealSuggestions({
    candidates: [candidate(soup, "Canh & súp")], recommendations: recommend([soup]),
    intents: [], selectedIngredientIds: [], timeChoice: "any", ingredients,
  });
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].group, "match");
});

test("independent preference signals are soft and a selected ingredient is an OR match", () => {
  const egg = engineRecipe("egg-recipe", "egg");
  const pork = engineRecipe("pork-recipe", "pork");
  const ranked = rankMealSuggestions({
    candidates: [candidate(egg), candidate(pork)], recommendations: recommend([egg, pork]),
    intents: [], selectedIngredientIds: ["egg"], timeChoice: "any", ingredients,
  });
  assert.equal(ranked.find((row) => row.recipe.id === "egg-recipe")?.group, "match");
  assert.equal(ranked.find((row) => row.recipe.id === "pork-recipe")?.group, "additional");
});

test("time limits include exact 20 and 45 minute totals, and classify unknown or over-limit totals as extras", () => {
  const at20 = engineRecipe("at20", "egg", { totalTime: 20 });
  const at45 = engineRecipe("at45", "egg", { totalTime: 45 });
  const unknown = engineRecipe("unknown", "egg", { totalTime: null, minutes: null, steps: [{ instruction: "Hấp 15 phút." }] });
  const over = engineRecipe("over", "egg", { totalTime: 21 });
  const recipes = [at20, at45, unknown, over];
  const result20 = rankMealSuggestions({ candidates: recipes.map((recipe) => candidate(recipe, "Canh & súp")), recommendations: recommend(recipes), intents: [], selectedIngredientIds: [], timeChoice: "20", ingredients });
  assert.equal(result20.find((row) => row.recipe.id === "at20")?.group, "match");
  assert.equal(result20.find((row) => row.recipe.id === "unknown")?.timeStatus, "unknown");
  assert.equal(result20.find((row) => row.recipe.id === "over")?.group, "additional");
  assert.ok(result20.find((row) => row.recipe.id === "unknown")?.reasons.includes("Chưa rõ tổng thời gian"));
  const result45 = rankMealSuggestions({ candidates: recipes.map((recipe) => candidate(recipe, "Canh & súp")), recommendations: recommend(recipes), intents: [], selectedIngredientIds: [], timeChoice: "45", ingredients });
  assert.equal(result45.find((row) => row.recipe.id === "at45")?.group, "match");
});

test("inventory amount shortages and unknown amounts use the shared recommendation engine", () => {
  const egg = engineRecipe("egg-two", "egg", {
    ingredients: [{ ingredientId: "egg", sourceName: "Trứng", quantity: 2, unit: "quả", optional: false, role: "main" }],
    servings: 2,
  });
  const oneEgg = recommend([egg], [{ id: "egg", quantity: 1, unit: "quả" }]);
  assert.equal(oneEgg[0].quantityShortages[0].needed - oneEgg[0].quantityShortages[0].available, 1);
  assert.equal(oneEgg[0].category, "almost");
  const unknownAmount = engineRecipe("unknown-egg-amount", "egg", {
    ingredients: [{ ingredientId: "egg", sourceName: "Trứng", quantity: null, unit: "", optional: false, role: "main" }],
  });
  assert.equal(recommend([unknownAmount], [{ id: "egg", quantity: 1, unit: "quả" }])[0].quantityStatus, "unknown");
  assert.equal(recommend([egg], [{ id: "egg", quantity: 3, unit: "quả" }], { ...defaultRecommendationPreferences, servings: 4 })[0].category, "almost");
});

test("strict avoidance blocks seafood condiments and unresolved animal ingredients", () => {
  const shrimpPaste = engineRecipe("mam-tom", "fermented-shrimp-paste");
  const unknownBeefBalls = engineRecipe("beef-balls-vegetarian-name", "custom:bo vien chay", { name: "Bò viên chay" });
  const results = recommend([shrimpPaste, unknownBeefBalls], [], { ...defaultRecommendationPreferences, avoidSeafood: true, vegetarian: true });
  assert.equal(results.length, 0);
});

test("selecting shrimp does not treat shrimp paste as shrimp protein", () => {
  const shrimpPaste = engineRecipe("shrimp-paste-condiment", "fermented-shrimp-paste");
  const [row] = rankMealSuggestions({
    candidates: [candidate(shrimpPaste)], recommendations: recommend([shrimpPaste], [{ id: "shrimp" }]),
    intents: [], selectedIngredientIds: ["shrimp"], timeChoice: "any", ingredients,
  });
  assert.equal(row.selectedIngredientMatches, 0);
  assert.equal(row.group, "additional");
});

test("selecting beef does not treat vegetarian beef balls as a beef match", () => {
  const vegetarianBalls = engineRecipe("beef-balls-vegetarian", "custom:bo vien chay", { name: "Bò viên chay" });
  const recommendation = recommend([vegetarianBalls], [{ id: "beef" }]);
  const [row] = rankMealSuggestions({
    candidates: [candidate(vegetarianBalls)], recommendations: recommendation,
    intents: [], selectedIngredientIds: ["beef"], timeChoice: "any", ingredients,
  });
  assert.equal(row.selectedIngredientMatches, 0);
  assert.ok(!row.recommendation.matchedIngredients.includes("beef"));
});

test("củ đậu and củ năng remain distinct canonical ingredients", () => {
  const cuDau = resolveIngredientId("củ đậu", index);
  const cuNang = resolveIngredientId("củ năng", index);
  assert.ok(cuDau);
  assert.ok(cuNang);
  assert.notEqual(cuDau, cuNang);
});

test("duplicate recipe titles collapse after ranking", () => {
  const first = engineRecipe("first", "egg", { name: "Trứng kho" });
  const duplicate = engineRecipe("duplicate", "egg", { name: "Trứng kho" });
  const ranked = rankMealSuggestions({
    candidates: [candidate(first), candidate(duplicate)], recommendations: recommend([first, duplicate]),
    intents: [], selectedIngredientIds: [], timeChoice: "any", ingredients,
  });
  assert.equal(ranked.length, 1);
});
