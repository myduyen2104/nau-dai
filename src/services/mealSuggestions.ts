import type { EngineRecipe, RecipeRecommendation } from "./recommendationEngine.ts";
import { buildIngredientIndex, normalizeVietnamese, resolveIngredientId, type IngredientIndexEntry } from "../utils/ingredientMatcher.ts";

export type MealIntent = "rice-side" | "noodles" | "soup" | "salad" | "snack";
export type MealTimeChoice = "any" | "20" | "45";
export type MealMethod = "noodles-broth" | "noodles-dry" | "stir-fry" | "braise" | "fry" | "steam" | "grill" | "soup";
export type MealSuggestionCandidate = EngineRecipe & {
  category: string;
  tags: string[];
  sourceTitle: string;
  sourceUrl?: string | null;
};
export type MealSuggestion = {
  recipe: MealSuggestionCandidate;
  recommendation: RecipeRecommendation;
  group: "match" | "additional";
  reasons: string[];
  selectedIngredientMatches: number;
  timeStatus: "within" | "unknown" | "over";
};

const intentLabels: Record<MealIntent, string> = {
  "rice-side": "Ăn cùng cơm",
  noodles: "Bún / mì / phở",
  soup: "Canh / súp",
  salad: "Gỏi / món trộn",
  snack: "Ăn vặt / bánh",
};

const normalize = (value: string) => ` ${normalizeVietnamese(value).replace(/[^a-z0-9]+/g, " ").trim()} `;
const hasTerm = (value: string, term: string) => normalize(value).includes(` ${term} `);
const methodEvidence: Record<MealMethod, string[]> = {
  "noodles-broth": ["mon nuoc"], "noodles-dry": ["mon kho", "mon xao", "goi tron"],
  "stir-fry": ["mon xao", "xao"], braise: ["kho", "om rim", "rim"], fry: ["chien", "ran"],
  steam: ["hap tiem", "hap"], grill: ["nuong", "nuong ap chao"], soup: ["canh sup", "canh", "sup"],
};
const methodMatchFor = (recipe: Pick<MealSuggestionCandidate, "category" | "tags">, methods: MealMethod[]) => {
  const metadata = normalize(`${recipe.category} ${recipe.tags.join(" ")}`);
  return methods.some((method) => methodEvidence[method].some((term) => metadata.includes(` ${term} `)));
};

/** Intent is based on recipe category/tag evidence, with dish-name cues only for explicit food forms. */
export function recipeMealIntents(recipe: Pick<MealSuggestionCandidate, "name" | "category" | "tags">): MealIntent[] {
  const metadata = `${recipe.category} ${recipe.tags.join(" ")}`;
  const title = normalize(recipe.name);
  const intents = new Set<MealIntent>();
  const categoryHas = (...terms: string[]) => terms.some((term) => hasTerm(metadata, term));
  const titleHas = (...terms: string[]) => terms.some((term) => title.includes(` ${term} `));

  const namedNoodles = titleHas("bun", "pho", "mien", "hu tieu", "mi quang", "mi tron", "mi xao", "mi kho")
    || categoryHas("mi bun pho", "mon mi", "mon bun", "mon pho");
  const namedSoup = titleHas("canh", "sup", "chao", "lau", "soup")
    || categoryHas("canh sup", "mon canh", "mon sup")
    || (!namedNoodles && categoryHas("mon nuoc"));
  const namedSalad = titleHas("goi", "nom", "salad") || categoryHas("goi cuon", "mon tron", "salad");
  const namedSnack = titleHas("banh trang", "banh xeo", "banh cuon", "nem chua ran", "cha gio", "goi cuon", "che")
    || categoryHas("an vat", "mon an vat", "mon an nhe", "banh", "mon trang mieng");
  if (namedNoodles) intents.add("noodles");
  if (namedSoup) intents.add("soup");
  if (namedSalad) intents.add("salad");
  if (namedSnack) intents.add("snack");

  // Rice-side intent uses the catalog's meal categories/tags, never the word "cơm" in a title.
  if (categoryHas("mon chinh", "mon man", "mon xao", "mon hap", "mon kho", "mon chien", "mon nuong", "mon rim")) {
    intents.add("rice-side");
  }
  return [...intents];
}

export function toggleMealChoice<T extends string>(selected: T[], value: T): T[] {
  return selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value];
}

function canonicalIngredient(id: string, index: ReturnType<typeof import("../utils/ingredientMatcher.ts").buildIngredientIndex>) {
  if (index.byId.has(id)) return id;
  return resolveIngredientId(id, index) ?? `custom:${normalizeVietnamese(id)}`;
}

function inSameIngredientFamily(left: string, right: string, index: ReturnType<typeof import("../utils/ingredientMatcher.ts").buildIngredientIndex>) {
  if (left === right) return true;
  let parent = index.byId.get(left)?.parentId;
  while (parent) {
    if (parent === right) return true;
    parent = index.byId.get(parent)?.parentId;
  }
  parent = index.byId.get(right)?.parentId;
  while (parent) {
    if (parent === left) return true;
    parent = index.byId.get(parent)?.parentId;
  }
  return false;
}

export function rankMealSuggestions(args: {
  candidates: MealSuggestionCandidate[];
  recommendations: RecipeRecommendation[];
  intents: MealIntent[];
  selectedIngredientIds: string[];
  timeChoice: MealTimeChoice;
  methods?: MealMethod[];
  ingredients: IngredientIndexEntry[];
  preferences?: { quick?: boolean; noRice?: boolean; noFry?: boolean; noOven?: boolean; noDefrost?: boolean; maxTime?: number };
}): MealSuggestion[] {
  const ingredientIndex = buildIngredientIndex(args.ingredients);
  const selectedIds = new Set(args.selectedIngredientIds.map((id) => canonicalIngredient(id, ingredientIndex)));
  const recommendationById = new Map(args.recommendations.map((recommendation) => [recommendation.recipeId, recommendation]));
  const selectedTimeLimit = args.timeChoice === "20" ? 20 : args.timeChoice === "45" ? 45 : null;
  const rows: MealSuggestion[] = [];

  for (const recipe of args.candidates) {
    const recommendation = recommendationById.get(recipe.id);
    if (!recommendation || !recommendation.hasFullInstructions || recipe.ingredients.length === 0 || !recipe.ingredients.some((item) => !item.optional)) continue;
    const recipeIntentIds = recipeMealIntents(recipe);
    const intentMatch = args.intents.length > 0 && args.intents.some((intent) => recipeIntentIds.includes(intent));
    const metadata = normalize(`${recipe.category} ${recipe.tags.join(" ")}`);
    const matchedMethods = (args.methods ?? []).filter((method) => methodEvidence[method].some((term) => metadata.includes(` ${term} `)));
    const methodMatch = matchedMethods.length > 0;
    const minutes = recipe.totalTime ?? recipe.minutes ?? null;
    const timeStatus: MealSuggestion["timeStatus"] = selectedTimeLimit === null || (minutes !== null && minutes <= selectedTimeLimit)
      ? "within"
      : minutes === null ? "unknown" : "over";
    const selectedIngredientMatches = new Set(recipe.ingredients
      .filter((ingredient) => !ingredient.optional)
      .map((ingredient) => canonicalIngredient(ingredient.ingredientId, ingredientIndex))
      .filter((id) => [...selectedIds].some((selectedId) => inSameIngredientFamily(id, selectedId, ingredientIndex)))).size;
    const ingredientMatch = selectedIds.size > 0 && selectedIngredientMatches > 0;
    const timeMatch = selectedTimeLimit !== null && timeStatus === "within";
    const hasSelections = args.intents.length > 0 || selectedIds.size > 0 || selectedTimeLimit !== null || Boolean(args.methods?.length);
    // User choices are independent signals: matching any one keeps a recipe in
    // the main group, rather than requiring every selected filter at once.
    const additional = hasSelections && !intentMatch && !ingredientMatch && !timeMatch && !methodMatch;
    const reasons: string[] = [];
    if (args.intents.length > 0 && !intentMatch) {
      reasons.push(recipeIntentIds.length ? "Gợi ý thêm · khác nhóm món đã chọn" : "Gợi ý thêm · chưa phân loại rõ nhóm món");
    }
    if (timeStatus === "unknown" && selectedTimeLimit !== null) reasons.push("Chưa rõ tổng thời gian");
    else if (timeStatus === "over" && selectedTimeLimit !== null) reasons.push(`Dài hơn ${selectedTimeLimit} phút đã chọn`);
    if (selectedIds.size > 0 && selectedIngredientMatches === 0) reasons.push("Khác đạm bạn chọn · vẫn ưu tiên đồ có sẵn trong tủ");
    if (args.methods?.length && !methodMatch) reasons.push("Gợi ý thêm · chưa có nhãn cách chế biến phù hợp");

    rows.push({ recipe, recommendation, group: additional ? "additional" : "match", reasons, selectedIngredientMatches, timeStatus });
  }

  const categoryPriority = (item: MealSuggestion) => {
    const { recommendation } = item;
    if (recommendation.category === "ready" || (recommendation.category === "use_soon" && recommendation.missingIngredients.length === 0 && recommendation.quantityShortages.length === 0 && recommendation.quantityStatus === "sufficient")) return 0;
    if (recommendation.category === "substitution") return 1;
    if (recommendation.category === "almost") return 2;
    if (recommendation.category === "use_soon") return 3;
    return 4;
  };
  const rank = (a: MealSuggestion, b: MealSuggestion) => {
    const preferencePoints = (item: MealSuggestion) => {
      let score = item.selectedIngredientMatches * 12;
      if (methodMatchFor(item.recipe, args.methods ?? [])) score += 5;
      const totalTime = item.recipe.totalTime ?? item.recipe.minutes ?? null;
      if (args.preferences?.quick && totalTime !== null && totalTime <= 25) score += 3;
      if (args.preferences?.maxTime && args.preferences.maxTime < 60 && totalTime !== null && totalTime <= args.preferences.maxTime) score += 2;
      if (args.preferences?.noRice && item.recipe.ingredients.some((ingredient) => canonicalIngredient(ingredient.ingredientId, ingredientIndex) === "rice")) score -= 2;
      const catalogClass = normalize(`${item.recipe.category} ${item.recipe.tags.join(" ")} ${item.recipe.method}`);
      if (args.preferences?.noFry && [" chien ", " xao ", " rang ", " ap chao "].some((term) => catalogClass.includes(term))) score -= 2;
      if (args.preferences?.noOven && [" nuong ", " oven "].some((term) => catalogClass.includes(term))) score -= 2;
      if (args.preferences?.noDefrost && item.recipe.ingredients.some((ingredient) => !ingredient.optional && (ingredient.requiresDefrost || ingredientIndex.byId.get(canonicalIngredient(ingredient.ingredientId, ingredientIndex))?.requiresDefrost))) score -= 2;
      return score;
    };
    return Number(a.group === "additional") - Number(b.group === "additional")
      || categoryPriority(a) - categoryPriority(b)
      || preferencePoints(b) - preferencePoints(a)
      || b.recommendation.matchPercentage - a.recommendation.matchPercentage
      || a.recommendation.missingIngredients.length - b.recommendation.missingIngredients.length
      || a.recommendation.quantityShortages.length - b.recommendation.quantityShortages.length
      || (a.recipe.totalTime ?? a.recipe.minutes ?? Number.MAX_SAFE_INTEGER) - (b.recipe.totalTime ?? b.recipe.minutes ?? Number.MAX_SAFE_INTEGER)
      || a.recipe.name.localeCompare(b.recipe.name, "vi");
  };
  rows.sort(rank);

  // Collapse exact title duplicates after ranking so the best inventory match remains visible.
  const seenTitles = new Set<string>();
  return rows.filter((row) => {
    const key = normalize(row.recipe.name);
    if (!key || seenTitles.has(key)) return false;
    seenTitles.add(key);
    return true;
  });
}

export { intentLabels };
