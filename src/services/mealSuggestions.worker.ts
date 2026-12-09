/// <reference lib="webworker" />
import { defaultRecommendationPreferences, recommendRecipes, type RecommendationPreferences, type StockItem } from "./recommendationEngine.ts";
import { rankMealSuggestions, type MealIntent, type MealMethod, type MealSuggestionCandidate, type MealTimeChoice } from "./mealSuggestions.ts";
import type { IngredientIndexEntry } from "../utils/ingredientMatcher.ts";

type Request = {
  requestId: number;
  candidates: MealSuggestionCandidate[];
  stock: StockItem[];
  preferences: Partial<RecommendationPreferences>;
  ingredients: IngredientIndexEntry[];
  intents: MealIntent[];
  selectedIngredientIds: string[];
  timeChoice: MealTimeChoice;
  methods?: MealMethod[];
};

self.onmessage = (event: MessageEvent<Request>) => {
  const request = event.data;
  try {
    const recommendations = recommendRecipes({
      stock: request.stock,
      recipes: request.candidates,
      preferences: { ...defaultRecommendationPreferences, ...request.preferences },
      ingredients: request.ingredients,
      now: new Date(),
    });
    const suggestions = rankMealSuggestions({
      candidates: request.candidates,
      recommendations,
      intents: request.intents,
      selectedIngredientIds: request.selectedIngredientIds,
      timeChoice: request.timeChoice,
      methods: request.methods,
      ingredients: request.ingredients,
    });
    self.postMessage({ requestId: request.requestId, suggestions });
  } catch (error) {
    self.postMessage({ requestId: request.requestId, error: error instanceof Error ? error.message : "Không thể tính gợi ý món." });
  }
};
