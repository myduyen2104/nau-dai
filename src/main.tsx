import { Component, StrictMode, useDeferredValue, useEffect, useMemo, useRef, useState, type ErrorInfo, type ReactNode, type SyntheticEvent, type TouchEvent as ReactTouchEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  Apple,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  Check,
  ChefHat,
  ChevronRight,
  Clock,
  CookingPot,
  Grid2X2,
  Home,
  Heart,
  History,
  Leaf,
  Lightbulb,
  Plus,
  RefreshCw,
  Refrigerator,
  Pause,
  Play,
  RotateCcw,
  Mic,
  Minus,
  Flame,
  Pencil,
  Search,
  ShoppingBasket,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  UtensilsCrossed,
  Video,
  X,
} from "lucide-react";
import { ingredients as coreIngredients, recipes, nameFor as coreNameFor, type Ingredient, type Recipe } from "./data";
import copperCatalog from "./data/recipes/copper-vietnam.json";
import type { SavedVideo, TrendingVideo } from "./types/trending";
import { freshYoutubeCatalogVideos, inferYoutubeFeedInterests, newVideoSessionSeed, rankYoutubeFeed, readVideoWatchHistory, recordVideoWatchEvent, type YouTubeCatalogVideo, type VideoWatchRecord } from "./services/youtubeFeed";
import { formatRecipeQuantity, isScalableRecipeUnit, scaleRecipeQuantity } from "./utils/servings";
import { recordRecentRecipe, visibleRecentRecipes } from "./utils/recipeHistory";
import { isValidDateOnly } from "./utils/dateOnly";
import { localDateKey, solarToVietnameseLunar } from "./utils/vietnameseLunarCalendar";
import { normalizeVietnamese, resolveIngredientId, buildIngredientIndex } from "./utils/ingredientMatcher";
import { recipeMealIntents, toggleMealChoice, type MealIntent, type MealMethod, type MealSuggestion, type MealSuggestionCandidate, type MealTimeChoice } from "./services/mealSuggestions";
import { parseSupportedVideoUrl } from "./utils/trending";
import { migrateLocalStorage } from "./utils/storageMigration";
import { isDeviceBackupStorageKey, recoverAppStorageTransaction, replaceAppStorageFromBackup, updateStoredArray } from "./utils/deviceBackup";
import { restoreCookTimerState } from "./utils/cookTimer";
import { groupCanonicalRecipeCandidates, recipeSearchRelevance, sourceRecipeCompleteness, sourceRecipeEligibleForFridge, sourceRecipeMissingIngredients, sourceRecipeWarnings, type CanonicalRecipeCandidate, type SourceRecipeCatalogItem, type SourceRecipeDetail } from "./services/sourceRecipeCatalog";
import { filterRecommendationList, RECOMMENDATION_PAGE_SIZE, uniqueRecommendationsByRecipeTitle } from "./services/recommendationList";
import { canonicalShoppingIngredientName, shoppingIngredientCategory, shoppingIngredientIdentity } from "./services/shoppingList";
import { durationMinutes, loadMnnmRecipeDetail, normalizeMnnmInstructionSteps, type MnnmCatalogItem, type MnnmRecipeDetail } from "./services/mnnmCatalog";
import { loadAnchayRecipeDetail, type AnchayCatalogItem, type AnchayRecipeDetail } from "./services/anchayCatalog";
import "./style.css";
  type Stock = {
  id: string;
  name?: string;
  quantity: string;
  unit: string;
  fresh: "fresh" | "soon" | "urgent" | "spoiled";
  expiresAt?: string;
  frozen?: boolean;
  storageLocation?: "fridge" | "freezer" | "pantry";
};
type Pref = {
  servings: number;
};
type Page = "home" | "fridge" | "ideas" | "explore" | "trending" | "favorites" | "settings" | "shopping" | "cook";
type ShoppingItem = { id: string; name: string; quantity: string; unit: string; checked: boolean; recipeId?: string };
type CookpadCatalogItem = {
  id: string;
  name: string;
  source_url: string;
  author: string | null;
  image_url: string | null;
  has_detail?: boolean;
  ingredient_count?: number | null;
  step_count?: number | null;
  detail_url?: string;
  description?: string | null;
  servings?: string | number | null;
  preparation_time_minutes?: number | null;
  cooking_time_minutes?: number | null;
  total_time_minutes?: number | null;
  ingredients?: Array<{ name: string; quantity?: number | null; unit?: string; note?: string; optional?: boolean }>;
  instructions?: Array<{ text: string; image_url?: string | null }>;
  contentReuseStatus?: string;
};
type ExploreDishGroup = "all" | "rice" | "noodles" | "vegetarian" | "soup" | "braised" | "stir-fried" | "fried" | "salad" | "sauce" | "snacks" | "tet";
type FridgePlanStep = "intent" | "protein" | "method" | "time" | "results";
type FridgePlanFilter = "all" | "ready" | "substitution" | "almost" | "use_soon" | "discover";
type CookedRecipeRecord = { id: string; recipe: Recipe; cookedAt: string };
type MealSuggestionIndex = { schemaVersion: 1; count: number; recipes: MealSuggestionCandidate[] };
const mealIntentOptions: { id: MealIntent; label: string; art: string; detail: string }[] = [
  { id: "rice-side", label: "Ăn cùng cơm", art: "rice", detail: "Món chính và món ăn kèm" },
  { id: "noodles", label: "Bún / mì / phở", art: "mi", detail: "Món sợi nước hoặc khô" },
  { id: "soup", label: "Canh / súp", art: "soup", detail: "Canh, súp, cháo, lẩu" },
  { id: "salad", label: "Gỏi / món trộn", art: "light", detail: "Gỏi, nộm và món trộn" },
  { id: "snack", label: "Ăn vặt / bánh", art: "snacks", detail: "Món ăn nhẹ, bánh, cuốn" },
];
const mealTimeOptions: { id: MealTimeChoice; label: string; note: string }[] = [
  { id: "20", label: "Tối đa 20 phút", note: "Tổng thời gian có ghi rõ" },
  { id: "45", label: "Tối đa 45 phút", note: "Tổng thời gian có ghi rõ" },
  { id: "any", label: "Không giới hạn", note: "Mặc định · vẫn hiện món chưa rõ thời gian" },
];
const mealMethodOptions: { id: MealMethod; label: string; emoji: string }[] = [
  { id: "noodles-broth", label: "Món nước", emoji: "🍜" }, { id: "noodles-dry", label: "Món khô", emoji: "🥢" },
  { id: "stir-fry", label: "Xào", emoji: "🥘" }, { id: "braise", label: "Kho / rim", emoji: "🍲" },
  { id: "fry", label: "Chiên", emoji: "🍳" }, { id: "steam", label: "Hấp", emoji: "♨️" },
  { id: "grill", label: "Nướng", emoji: "🔥" }, { id: "soup", label: "Canh / súp", emoji: "🍜" },
];
function methodsForMealIntents(intents: MealIntent[]) {
  if (!intents.length) return mealMethodOptions.filter((option) => option.id !== "noodles-broth" && option.id !== "noodles-dry");
  const available = new Set<MealMethod>();
  for (const intent of intents) {
    if (intent === "rice-side") ["stir-fry", "braise", "fry", "steam", "grill"].forEach((method) => available.add(method as MealMethod));
    if (intent === "noodles") ["noodles-broth", "noodles-dry"].forEach((method) => available.add(method as MealMethod));
    if (intent === "snack") ["fry", "steam", "grill"].forEach((method) => available.add(method as MealMethod));
  }
  return mealMethodOptions.filter((option) => available.has(option.id));
}
function mealWizardSteps(intents: MealIntent[]): FridgePlanStep[] {
  const includeCookingStyle = methodsForMealIntents(intents).length > 0;
  return ["intent", "protein", ...(includeCookingStyle ? ["method" as const] : []), "time"];
}
type LibraryResultEntry =
  | { kind: "recipe"; key: string; recipe: Recipe; name: string }
  | { kind: "source"; key: string; item: SourceRecipeCatalogItem; name: string }
  | { kind: "mnnm"; key: string; item: MnnmCatalogItem; name: string }
  | { kind: "anchay"; key: string; item: AnchayCatalogItem; name: string };
type LibraryResultGroup = CanonicalRecipeCandidate<LibraryResultEntry>;
type RecommendationRuntime = Pick<typeof import("./services/recommendationEngine"), "defaultRecommendationPreferences" | "recommendRecipes" | "calculateIngredientAvailability">;
type FlexibleSuggestionRuntime = Pick<typeof import("./services/flexibleRecipeSuggestions"), "suggestFlexibleRecipes">;
const cookpadDetailCache = new Map<string, Omit<CookpadCatalogItem, "id" | "name" | "source_url" | "author" | "has_detail" | "detail_url">>();
function lunarDayInfo(lunar: { day: number; month: number }, monthLength?: number): { label: string; shortLabel: string } | null {
  if (lunar.day === 1) return { label: "Mùng 1", shortLabel: "Mùng 1" };
  if (lunar.day === 15) return { label: "Rằm", shortLabel: "Rằm" };
  if ((monthLength === 29 && lunar.day === 29) || (monthLength === 30 && lunar.day === 30)) return { label: "Ngày cuối tháng", shortLabel: `Ngày ${lunar.day}` };
  if (lunar.month === 4 && lunar.day === 8) return { label: "Phật Đản", shortLabel: "Phật Đản" };
  if (lunar.month === 7 && lunar.day === 15) return { label: "Vu Lan", shortLabel: "Vu Lan" };
  return null;
}
const EXPLORE_DAILY_SEEN_KEY = "nau-dai-explore-daily-seen";
try { recoverAppStorageTransaction(localStorage, isDeviceBackupStorageKey); } catch { /* Keep the recovery journal for the next launch if storage is still unavailable. */ }
function readExploreDailySeen(): { date: string; ids: string[] } | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(EXPLORE_DAILY_SEEN_KEY) ?? "null");
    if (!value || typeof value !== "object" || !("date" in value) || !("ids" in value)) return null;
    const record = value as { date: unknown; ids: unknown };
    return typeof record.date === "string" && Array.isArray(record.ids) && record.ids.every((id) => typeof id === "string")
      ? { date: record.date, ids: record.ids }
      : null;
  } catch {
    return null;
  }
}
function dailyRecipeRank(date: string, id: string): number {
  let hash = 2166136261;
  for (const char of `${date}|${id}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}
function pageFromQuery(value: string | null): Page {
  if (value === "recipes") return "explore";
  return value === "home" || value === "fridge" || value === "ideas" || value === "explore" || value === "trending" || value === "favorites" || value === "settings" || value === "shopping" || value === "cook" ? value : "home";
}
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
type VoiceRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type VoiceRecognitionWindow = Window & {
  SpeechRecognition?: new () => VoiceRecognition;
  webkitSpeechRecognition?: new () => VoiceRecognition;
};
type YouTubePlayer = {
  destroy: () => void;
  playVideo: () => void;
  pauseVideo: () => void;
  getCurrentTime: () => number;
  getIframe: () => HTMLIFrameElement;
};
type YouTubePlayerApi = {
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number };
  Player: new (element: HTMLElement, options: {
    videoId?: string;
    playerVars?: Record<string, string | number>;
    events: {
      onReady: (event: { target: YouTubePlayer }) => void;
      onStateChange: (event: { target: YouTubePlayer; data: number }) => void;
      onError: (event: { data: number }) => void;
    };
  }) => YouTubePlayer;
};
declare global {
  interface Window {
    YT?: YouTubePlayerApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}
let youtubePlayerApiPromise: Promise<YouTubePlayerApi> | null = null;
function loadYouTubePlayerApi(): Promise<YouTubePlayerApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!youtubePlayerApiPromise) youtubePlayerApiPromise = new Promise((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error("YouTube player API did not initialize"));
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => reject(new Error("YouTube player API could not load"));
    document.head.appendChild(script);
  });
  return youtubePlayerApiPromise;
}
function sendYouTubePlaybackCommand(iframe: HTMLIFrameElement | null, command: "playVideo" | "pauseVideo") {
  iframe?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: command, args: [] }), "https://www.youtube-nocookie.com");
}
const isIOSDevice = () => /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
function IngredientVisual({ name, emoji, className }: { name: string; emoji: string; className: string }) {
  if (normalizeVietnamese(name).startsWith("lap xuong")) {
    return <span className={`${className} ingredient-visual-lap-xuong`} role="img" aria-label={name}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <g transform="rotate(-34 24 24)" stroke="#8c3a25" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M13 8c-3 0-5 2-5 5v22c0 3 2 5 5 5h2V8h-2Zm20 0v32h2c3 0 5-2 5-5V13c0-3-2-5-5-5h-2Z" fill="#bd593b"/>
          <rect x="14" y="7" width="20" height="34" rx="10" fill="#d9774f"/>
          <path d="M18 12c-1 6-1 18 0 24" fill="none" stroke="#f2b18a" strokeLinecap="round" strokeWidth="2"/>
          <path d="M10 11h5M10 37h5M33 11h5M33 37h5" fill="none" stroke="#f2c49c" strokeLinecap="round" strokeWidth="1.5"/>
        </g>
      </svg>
    </span>;
  }
  return <span className={className} role="img" aria-label={name}>{emoji}</span>;
}
const defaults: Pref = {
  servings: 2,
};
const load = <T,>(key: string, fallback: T): T => {
  try {
    const s = localStorage.getItem(key);
    if (!s) return fallback;
    const value: unknown = JSON.parse(s);
    if (key === "fridge-stock" && (!Array.isArray(value) || value.some((row) => !row || typeof row.id !== "string" || (row.name !== undefined && typeof row.name !== "string") || typeof row.quantity !== "string" || typeof row.unit !== "string" || !["fresh", "soon", "urgent", "spoiled"].includes(row.fresh) || (row.frozen !== undefined && typeof row.frozen !== "boolean") || (row.storageLocation !== undefined && !["fridge", "freezer", "pantry"].includes(row.storageLocation)) || (row.expiresAt !== undefined && row.expiresAt !== "" && !isValidDateOnly(row.expiresAt))))) return fallback;
    if (["fridge-favorites", "fridge-history", "fridge-cooked"].includes(key) && (!Array.isArray(value) || value.some((item) => typeof item !== "string"))) return fallback;
    if (key === "fridge-cooked-recipes" && (!Array.isArray(value) || value.some((item) => !item || typeof item.id !== "string" || typeof item.cookedAt !== "string" || !item.recipe || item.recipe.id !== item.id || typeof item.recipe.name !== "string"))) return fallback;
    if (key === "fridge-prefs" && (!value || typeof value !== "object" || Array.isArray(value))) return fallback;
    if (key === "fridge-saved-videos" && (!Array.isArray(value) || value.some((row) => !row || typeof row.id !== "string" || typeof row.note !== "string" || typeof row.savedAt !== "string" || !Number.isFinite(Date.parse(row.savedAt)) || parseSupportedVideoUrl(row.url)?.platform !== row.platform))) return fallback;
    if (key === "fresh-shopping-list" && (!Array.isArray(value) || value.some((row) => !row || typeof row.id !== "string" || typeof row.name !== "string" || typeof row.quantity !== "string" || typeof row.unit !== "string" || typeof row.checked !== "boolean"))) return fallback;
    return value as T;
  } catch {
    return fallback;
  }
};
type ActiveCookSession = { recipe: Recipe | null; step: number; done: number[]; timerSeconds: number | null; timerDeadline: number | null; timerRunning: boolean };
function loadActiveCookSession(): ActiveCookSession {
  const empty: ActiveCookSession = { recipe: null, step: 0, done: [], timerSeconds: null, timerDeadline: null, timerRunning: false };
  const saved = load<unknown>("fresh-active-cook-session", null);
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return empty;
  const record = saved as Partial<ActiveCookSession>;
  const recipe = record.recipe;
  if (!recipe || typeof recipe !== "object" || typeof recipe.id !== "string" || typeof recipe.name !== "string"
    || !Array.isArray(recipe.ingredients) || !Array.isArray(recipe.steps) || recipe.steps.length === 0
    || !recipe.steps.every((step) => step && typeof step.instruction === "string")) return empty;
  const step = Number.isInteger(record.step) ? Math.max(0, Math.min(record.step!, recipe.steps.length - 1)) : 0;
  const done = Array.isArray(record.done) ? record.done.filter((value): value is number => Number.isInteger(value) && value >= 0 && value < recipe.steps.length) : [];
  const deadline = typeof record.timerDeadline === "number" && Number.isFinite(record.timerDeadline) ? record.timerDeadline : null;
  const storedSeconds = typeof record.timerSeconds === "number" && Number.isFinite(record.timerSeconds) ? Math.max(0, record.timerSeconds) : null;
  const timer = restoreCookTimerState(record.timerRunning === true, deadline, storedSeconds);
  return { recipe: recipe as Recipe, step, done, timerSeconds: timer.seconds, timerDeadline: timer.deadline, timerRunning: timer.running };
}
const canonical = normalizeVietnamese;
const ingredientSearchKey = (value: string) => normalizeVietnamese(value).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const loadPrefs = (): Pref => {
  const stored = load<Partial<Pref>>("fridge-prefs", {});
  const merged = { ...defaults };
  if (Number.isInteger(Number(stored.servings)) && Number(stored.servings) >= 1 && Number(stored.servings) <= 12) merged.servings = Number(stored.servings);
  return merged;
};
const persist = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
};
const coreIngredientDefaults = new Map(coreIngredients.map((ingredient) => [ingredient.id, ingredient.defaultUnit]));
let ingredients: Ingredient[] = coreIngredients;
let sourceIngredientCatalogLoad: Promise<void> | null = null;
function loadSourceIngredientCatalog(): Promise<void> {
  if (!sourceIngredientCatalogLoad) {
    sourceIngredientCatalogLoad = import("./data/source-ingredients.json").then(({ default: data }) => {
      const source = data as { coreIngredients: Ingredient[]; supplementalIngredients: Ingredient[] };
      const core = source.coreIngredients.map((ingredient) => ingredient.defaultUnit
        ? ingredient
        : { ...ingredient, defaultUnit: coreIngredientDefaults.get(ingredient.id) });
      ingredients = core.concat(source.supplementalIngredients);
    });
  }
  return sourceIngredientCatalogLoad;
}
function nameFor(id: string) {
  return ingredients.find((ingredient) => ingredient.id === id)?.name ?? coreNameFor(id);
}
const copperRecipes: Recipe[] = copperCatalog.recipes.map((item) => {
  const ids = item.ingredients.map((ingredient) => ingredient.ingredientId ?? ingredient.sourceName);
  const time = item.totalTimeMinutes;
  const instructionIngredients = new Set(item.addedIngredients ?? []);
  return {
    id: item.id, slug: item.slug, name: item.name, emoji: "🍲", description: "", category: "Món Việt", cuisine: "vietnamese",
    method: "", minutes: time, preparationTime: null, cookingTime: null, totalTime: time,
    difficulty: item.difficulty === "easy" ? "Dễ" : item.difficulty === "medium" ? "Vừa" : item.difficulty === "hard" ? "Khó" : "Chưa đánh giá",
    servings: item.servings ?? null, required: ids, optional: [], addedIngredients: item.addedIngredients ?? [], ingredients: item.ingredients.map((ingredient) => {
      const ingredientId = ingredient.ingredientId ?? ingredient.sourceName;
      const category = ingredients.find((entry) => entry.id === ingredientId)?.category;
      const role = category === "Gia vị" ? "seasoning" as const : ["Thịt", "Hải sản", "Trứng", "Tinh bột"].includes(category ?? "") ? "main" as const : "required" as const;
      return { ingredientId, sourceName: ingredient.sourceName, quantity: null, unit: "", optional: false, role, instructionAdded: instructionIngredients.has(ingredient.sourceName) };
    }),
    steps: (item.instructions ?? []).map((instruction, order) => ({ order: order + 1, instruction })), equipment: [], tips: [], tags: ["Món Việt"], source: { type: "website", url: item.source.recipeUrl, title: `${item.source.name} · ${item.source.license}` },
    instructionReference: item.instructionReference as Recipe["instructionReference"], verificationStatus: (item.verificationStatus ?? "unverified") as Recipe["verificationStatus"], dataStatus: item.instructions?.length ? "full_recipe" : "ingredients_only",
  };
});
const libraryRecipes = [...recipes, ...copperRecipes];
function fallbackMnnmImage(event: SyntheticEvent<HTMLImageElement>, item: MnnmCatalogItem) {
  const image = event.currentTarget;
  const nextIndex = Number(image.dataset.fallbackIndex ?? 0);
  const nextImage = item.image_fallbacks[nextIndex];
  if (nextImage) {
    image.dataset.fallbackIndex = String(nextIndex + 1);
    image.src = nextImage;
    return;
  }
  image.hidden = true;
  image.parentElement?.classList.add("image-unavailable");
}
function shortSourceTip(tip: string) {
  return tip.replace(/\s+/gu, " ").trim();
}

function fallbackRecipeSourceImage(event: SyntheticEvent<HTMLImageElement>, recipe: Recipe) {
  const image = event.currentTarget;
  // If we already failed once or it is a known 403 host, immediately fallback to unavailable to prevent cascade jank
  const nextIndex = Number(image.dataset.fallbackIndex ?? 0);
  const nextImage = recipe.imageFallbacks?.[nextIndex];
  if (nextImage && !nextImage.includes("unileversolutions.com")) {
    image.dataset.fallbackIndex = String(nextIndex + 1);
    image.src = nextImage;
    return;
  }
  image.hidden = true;
  image.parentElement?.classList.add("image-unavailable");
}
function fallbackCookpadImage(event: SyntheticEvent<HTMLImageElement>, recipe: Recipe) {
  const image = event.currentTarget;
  if (!image.dataset.originalTried && recipe.imageUrl) {
    image.dataset.originalTried = "true";
    image.src = recipe.imageUrl;
    return;
  }
  fallbackRecipeSourceImage(event, recipe);
}
function mnnmRecipeFor(item: MnnmCatalogItem, detail?: MnnmRecipeDetail): Recipe {
  const ingredientRows = detail?.ingredients ?? item.ingredient_names.map((name) => ({ name, quantity_raw: null, raw: name, kind: "ingredient" }));
  const recipeIngredients = ingredientRows.map((ingredient, index) => ({
    ingredientId: `${ingredient.name}#${index}`,
    sourceName: ingredient.name,
    quantity: null,
    unit: "",
    optional: false,
    role: "required" as const,
    note: ingredient.quantity_raw ?? ingredient.raw ?? undefined,
  }));
  const steps = normalizeMnnmInstructionSteps(detail?.instruction_sections ?? [])
    .map(({ sectionName, instruction }, index) => ({ order: index + 1, instruction: sectionName ? `${sectionName}: ${instruction}` : instruction }));
  const servings = item.servings?.match(/\d+/)?.[0];
  return {
    id: item.id,
    slug: item.id.split(":").slice(-1)[0] ?? item.id,
    name: item.name,
    emoji: "🍲",
    description: item.description,
    category: item.category,
    cuisine: "vietnamese",
    method: "",
    minutes: durationMinutes(item.total_time),
    preparationTime: durationMinutes(item.prep_time),
    cookingTime: durationMinutes(item.cook_time),
    totalTime: durationMinutes(item.total_time),
    difficulty: "Chưa đánh giá",
    servings: servings ? Number(servings) : null,
    required: recipeIngredients.map((ingredient) => ingredient.ingredientId),
    optional: [],
    ingredients: recipeIngredients,
    steps,
    equipment: [],
    tips: detail?.tips ?? item.tips ?? [],
    tags: item.tags,
    source: { type: "website", url: item.source_url, title: "Món Ngon Mỗi Ngày" },
    imageUrl: item.image_url ?? undefined,
    imageFallbacks: item.image_fallbacks,
    publishedAt: item.published_at ?? undefined,
    verificationStatus: "unverified",
    dataStatus: item.has_instructions ? "full_recipe" : item.has_ingredients ? "ingredients_only" : "catalog_only",
  };
}
function anchayRecipeFor(item: AnchayCatalogItem, detail?: AnchayRecipeDetail): Recipe {
  const ingredientRows = detail?.ingredients ?? item.ingredient_names.map((name) => ({ name, quantity: null, unit: "", quantity_raw: "", raw: name, kind: "ingredient" }));
  const recipeIngredients = ingredientRows.map((ingredient, index) => ({
    ingredientId: `anchay-ingredient:${item.id}:${index}`, sourceName: ingredient.name,
    quantity: ingredient.quantity, unit: ingredient.unit, optional: false, role: "required" as const,
    note: ingredient.quantity_raw || undefined,
  }));
  const imageByOrder = new Map((detail?.instruction_images ?? []).map((image) => [image.order, image.url]));
  const steps = (detail?.instruction_sections ?? []).flatMap((section) => section.steps.map((instruction) => ({ order: 0, instruction }))).map((step, index) => ({
    ...step, order: index + 1, imageUrl: imageByOrder.get(index + 1) ?? undefined,
  }));
  return {
    id: item.id, slug: item.id.split(":").pop() ?? item.id, name: item.name, author: item.author, emoji: "🍲",
    imageUrl: item.image_url ?? undefined, description: item.description,
    category: item.category, cuisine: "vietnamese", method: "",
    minutes: item.total_time_minutes, preparationTime: item.prep_time_minutes, cookingTime: item.cook_time_minutes,
    totalTime: item.total_time_minutes, difficulty: item.difficulty ?? "Chưa đánh giá", servings: item.servings,
    nutritionPerServing: detail?.nutrition_per_serving ?? item.nutrition_per_serving,
    required: recipeIngredients.map((ingredient) => ingredient.ingredientId), optional: [], ingredients: recipeIngredients,
    steps, equipment: [], tips: detail?.tips ?? [`Tác giả: ${item.author}`], tags: item.tags,
    source: { type: "website", url: item.source_url, title: "AnChay" },
    verificationStatus: "unverified",
    dataStatus: detail
      ? steps.length && recipeIngredients.length && recipeIngredients.every((ingredient) => ingredient.quantity !== null) ? "full_recipe" : recipeIngredients.length ? "ingredients_only" : "catalog_only"
      : item.has_instructions && item.has_ingredients && item.has_quantities ? "full_recipe" : item.has_ingredients ? "ingredients_only" : "catalog_only",
  };
}
const tetCookpadRecipeIds = new Set([
  "cookpad:6983062", "cookpad:11305912", "cookpad:17152021", "cookpad:6907341", "cookpad:15932414",
  "cookpad:17249943", "cookpad:15910152", "cookpad:15931064", "cookpad:17248842", "cookpad:15922975",
  "cookpad:24422224", "cookpad:695797", "cookpad:11227581", "cookpad:15937743", "cookpad:15937028",
  "cookpad:15933163", "cookpad:25427318", "cookpad:25335376", "cookpad:24404860", "cookpad:6866233",
  "cookpad:24417312", "cookpad:11429769", "cookpad:6912650", "cookpad:6866043", "cookpad:8442556",
  "cookpad:14517533", "cookpad:558273", "cookpad:24455319", "cookpad:5652679",
]);
function cookpadRecipeFor(item: CookpadCatalogItem): Recipe {
  const recipeIngredients = (item.ingredients ?? []).map((ingredient, index) => ({
    ingredientId: `cookpad-ingredient:${item.id.replace(/^cookpad:/, "")}:${index}`,
    sourceName: ingredient.name,
    quantity: ingredient.quantity ?? null,
    unit: ingredient.unit ?? "",
    optional: ingredient.optional ?? false,
    role: ingredient.optional ? "optional" as const : "required" as const,
    note: ingredient.note,
  }));
  const steps = (item.instructions ?? []).map((instruction, index) => ({ order: index + 1, instruction: instruction.text, imageUrl: instruction.image_url ?? undefined }));
  const servings = typeof item.servings === "number" ? item.servings : Number(String(item.servings ?? "").match(/\d+/)?.[0]) || null;
  const holidayText = normalizeVietnamese(`${item.name} ${item.description ?? ""}`).replace(/\bbit tet\b/g, "");
  const tetTags = tetCookpadRecipeIds.has(item.id) || /\b(tet|co tet|mam co|doan vien|sum vay|ngay hoa vang|ngay ong tao)\b/.test(holidayText)
    || /\b(banh chung|banh tet|dua hanh|dua mon|cu kieu|thit kho hot vit|nem ran|cha gio|canh mang|moc van am|moc dong|mut tet)\b/.test(holidayText)
    ? ["Món Tết"] : [];
  return {
    id: item.id,
    slug: item.id,
    name: item.name,
    emoji: "🍲",
    imageUrl: item.image_url ?? undefined,
    description: item.description ?? (steps.length ? "Công thức và hướng dẫn được lấy từ trang Cookpad; ứng dụng chưa rà soát thủ công." : "Món tham khảo trong danh sách Cookpad. Mở nguồn để xem công thức gốc."),
    category: steps.length ? "Món chay" : "Món tham khảo",
    cuisine: "vietnamese",
    method: "",
    minutes: item.total_time_minutes ?? item.cooking_time_minutes ?? null,
    preparationTime: item.preparation_time_minutes ?? null,
    cookingTime: item.cooking_time_minutes ?? null,
    totalTime: item.total_time_minutes ?? item.cooking_time_minutes ?? null,
    difficulty: steps.length ? "Theo hướng dẫn Cookpad" : "Mở nguồn để xem cách nấu",
    servings,
    required: recipeIngredients.filter((ingredient) => !ingredient.optional).map((ingredient) => ingredient.ingredientId),
    optional: [],
    ingredients: recipeIngredients,
    steps,
    equipment: [],
    tips: [
      ...(steps.some((step) => /cream cheese/i.test(step.instruction)) ? ["Lưu ý: hướng dẫn nguồn gợi ý cream cheese (có sữa) tùy chọn; món không thuần chay nếu dùng kèm."] : []),
      ...(item.author ? [`Tác giả Cookpad: ${item.author}`] : []),
    ],
    tags: ["Cookpad", steps.length ? "Công thức từ nguồn" : "Món tham khảo", ...tetTags],
    source: { type: "website", url: item.source_url, title: "Cookpad" },
    verificationStatus: "unverified",
    dataStatus: steps.length ? "full_recipe" : recipeIngredients.length ? "ingredients_only" : "catalog_only",
  };
}
function mealSuggestionRecipeFor(candidate: MealSuggestionCandidate, baseRecipe: Recipe): Recipe {
  const category = candidate.category || (baseRecipe.category === "Món tham khảo" ? "Món trong thư viện" : baseRecipe.category);
  return {
    ...baseRecipe,
    category,
    difficulty: baseRecipe.steps.length ? baseRecipe.difficulty : "Chưa đánh giá",
    description: baseRecipe.source.title === "Cookpad"
      ? "Nguyên liệu và hướng dẫn đầy đủ lấy từ Cookpad; chưa rà soát thủ công."
      : baseRecipe.description,
    totalTime: candidate.totalTime ?? null,
    minutes: candidate.minutes ?? candidate.totalTime ?? null,
    servings: candidate.servings ?? null,
    ingredients: candidate.ingredients.map((item) => ({ ingredientId: item.ingredientId, sourceName: item.sourceName, quantity: item.quantity, unit: item.unit, optional: item.optional, role: item.role })),
    required: candidate.ingredients.filter((item) => !item.optional).map((item) => item.ingredientId),
    optional: candidate.ingredients.filter((item) => item.optional).map((item) => item.ingredientId),
    dataStatus: "full_recipe",
  };
}
function cookpadImageVariant(url: string, size: "card" | "detail"): string {
  if (!url.startsWith("https://img-global.cpcdn.com/")) return url;
  const variant = size === "card" ? "360x360cq70" : "640x640cq80";
  return url.replace(/\/\d+x\d+[^/]*q\d+\//, `/${variant}/`);
}
type RecipeImage = {
  source: string;
  recipeId: string;
  imagePath: string;
  cardImagePath?: string;
  imageType?: "ai_illustration" | "licensed_photo";
  imageSource?: string;
  promptSummary?: string;
  verificationStatus: string;
  notes?: string;
  lastChecked: string;
  sourcePageUrl?: string;
  author?: string;
  license?: string;
  licenseUrl?: string;
  fitNotes?: string;
  modifications?: string;
};
type CookingTip = { id: string; title: string; subheading?: string; text: string; source: string; sourceUrl: string | null; imageUrl?: string | null };
type SourceRecipeImageRecord = {
  source: "knorr" | "mnnm";
  recipeId: string;
  thumbPath: string;
  cardImagePath: string;
  imagePath: string;
  sourceUrl?: string;
};
let recipeImages = new Map<string, RecipeImage>();
let sourceRecipeImages = new Map<string, SourceRecipeImageRecord>();
let cachedVideoCatalog: { schemaVersion: number; updatedAt: string; videos: YouTubeCatalogVideo[]; loadedAt: number } | null = null;
void fetch("/data/recipe-image-manifest.json")
  .then((response) => response.ok ? response.json() as Promise<{ records?: RecipeImage[] }> : null)
  .then((manifest) => {
    recipeImages = new Map((manifest?.records ?? []).map((image) => [`${image.source}|${image.recipeId}`, image]));
    window.dispatchEvent(new Event("recipe-images-loaded"));
  })
  .catch(() => {});

void fetch("/data/source-recipe-image-manifest.json")
  .then((response) => response.ok ? response.json() as Promise<{ records?: SourceRecipeImageRecord[] }> : null)
  .then((manifest) => {
    sourceRecipeImages = new Map((manifest?.records ?? []).map((record) => [record.recipeId, record]));
    window.dispatchEvent(new Event("recipe-images-loaded"));
  })
  .catch(() => {});

function recipeImageFor(recipeId: string) {
  const sourceImageRecord = sourceRecipeImages.get(recipeId);
  if (sourceImageRecord) {
    return {
      source: sourceImageRecord.source,
      recipeId: sourceImageRecord.recipeId,
      imagePath: sourceImageRecord.imagePath,
      cardImagePath: sourceImageRecord.cardImagePath,
      thumbPath: sourceImageRecord.thumbPath,
      verificationStatus: "verified",
      lastChecked: "2026-11-18",
    } as RecipeImage & { thumbPath?: string };
  }
  const sourceIllustration = recipeImages.get(`internal|${recipeId}`);
  if (sourceIllustration?.imageType === "ai_illustration") return sourceIllustration;
  if (recipeId.startsWith("knorr:") || recipeId.startsWith("monngonmoingay:")) return undefined;
  const source = recipeId.startsWith("copper:") ? "copper" : "internal";
  const keyId = recipeId;
  return recipeImages.get(`${source}|${keyId}`);
}
const revisedFlexibleImageVariants = new Set([
  "tofu-tomato", "lap-xuong-quail-egg", "roast-duck-rice", "frozen-fried-chicken", "roast-duck-bread",
]);
const flexibleCombinationImages: Record<string, string> = {
  "cha lua+gia do+rau lan#xao": "cha-lua-bean-sprout-rau-lan.webp",
  "ca tim+gia do#xao": "bean-sprout-eggplant-stir-fry.webp",
  "ca tim+cha lua+gia do#xao": "bean-sprout-eggplant-cha-lua-stir-fry.webp",
  "ca tim+cha lua+rau lan#xao": "rau-lan-eggplant-cha-lua-stir-fry.webp",
  "ha cao+rau lan#chien": "dumpling-rau-lan-crispy.webp",
  "ha cao+rau lan#nau canh": "dumpling-rau-lan-soup.webp",
  "mien dong+rau lan+trung cut#mien xao": "glass-noodle-quail-egg-rau-lan.webp",
  "gia do+mien dong+trung cut#mien xao": "glass-noodle-quail-egg-bean-sprout.webp",
  "dau bap+mien dong kho+trung cut#mien xao": "glass-noodle-dried-quail-egg-okra.webp",
  "dau bap+mien dong kho+tom su#mien xao": "glass-noodle-dried-shrimp-okra.webp",
  "ca vien chien+dau bap+mien dong kho#mien xao": "glass-noodle-dried-fish-ball-okra.webp",
  "bau+thit heo#canh": "canh-bau-thit-heo.webp",
  "ca rot+khoai tay#xao": "carrot-potato-stir-fry.webp",
  "mi tuoi+rau lan+trung cut#mi xao": "fresh-noodle-quail-egg-rau-lan.webp",
  "ca vien chien+gia do#xao": "fish-ball-bean-sprout-stir-fry.webp",
  "cha gio#chien": "cha-gio-fried.webp",
  "com+lap xuong#chien com": "rice-lap-xuong.webp",
  "ca vien chien+gia do+mien dong#mien xao": "glass-noodle-fish-ball-sprout.webp",
  "lap xuong+mi tuoi+rau lan#mi xao": "fresh-noodle-lap-xuong-rau-lan.webp",
  "com+nem chua ran+rau lan+su su#chien va xao rieng": "rice-nem-chua-ran-chayote-rau-lan.webp",
  "cha lua+mi tuoi+rau lan#mi xao": "mi-tuoi-cha-lua-rau-lan.webp",
  "ca chua+rau lan#xao": "rau-lan-ca-chua.webp",
  "ca vien chien+dau hu#xao": "ca-vien-dau-hu.webp",
  "ca vien chien+dau bap+rau lan#xao": "ca-vien-dau-bap-rau-lan.webp",
  "cha lua+dau bap+gia do#xao": "cha-lua-dau-bap-gia-do.webp",
  "ca vien chien+dau bap+gia do#xao": "ca-vien-dau-bap-gia-do.webp",
  "ca chua+cha lua+gia do#xao": "cha-lua-gia-do-ca-chua.webp",
  "ca chua+cha lua+dau bap#xao": "cha-lua-ca-chua-dau-bap.webp",
  "ca chua+ca vien chien+nui#nui sot": "nui-ca-vien-sot-ca-chua.webp",
  "gia do+rau lan#xao": "rau-lan-gia-do.webp",
  "dau bap+rau lan#xao": "rau-lan-dau-bap.webp",
  "ca chua+dau bap#xao": "okra-tomato-stir-fry.webp",
  "ca chua+ca vien chien+rau lan#xao": "ca-vien-rau-lan-ca-chua.webp",
  "ca chua+ca vien chien+gia do#xao": "ca-vien-gia-do-ca-chua.webp",
  "ca chua+ca vien chien+dau bap#xao": "ca-vien-dau-bap-ca-chua.webp",
  "cai thia+mi tuoi+thit heo#mi xao": "fresh-noodle-pork-bok-choy.webp",
  "cai thia+thit heo#xao": "pork-bok-choy.webp",
  "gia do+thit heo#xao": "pork-bean-sprout.webp",
  "cai thia+trung ga#xao": "egg-bok-choy.webp",
  "gia do+trung ga#xao": "egg-bean-sprout.webp",
  "cai thia+gia do#xao": "bok-choy-bean-sprout.webp",
};
function flexibleCombinationImageFor(recipe: Recipe) {
  const ingredients = recipe.ingredients.map((ingredient) => normalizeVietnamese(ingredient.sourceName ?? ingredient.ingredientId)).sort();
  const key = `${ingredients.join("+")}#${normalizeVietnamese(recipe.method)}`;
  const file = flexibleCombinationImages[key];
  if (!file) return undefined;
  const imagePath = `/images/recipes/flexible/combinations/${file}`;
  return recipeImageFor(`flexible-combination:${key}`) ?? {
    source: "internal",
    recipeId: `flexible-combination:${key}`,
    imagePath,
    cardImagePath: imagePath,
    imageType: "ai_illustration",
  };
}
function flexibleRecipeImageFor(recipe: Recipe) {
  if (!recipe.tags.includes("Gợi ý linh hoạt")) return undefined;
  const combinationImage = flexibleCombinationImageFor(recipe);
  if (combinationImage) return combinationImage;
  const ingredients = recipe.ingredients.map((ingredient) => normalizeVietnamese(ingredient.sourceName ?? ingredient.ingredientId));
  const hasIngredient = (name: string) => ingredients.some((ingredient) => ingredient === name || ingredient.startsWith(`${name} `));
  // This generated illustration depicts the exact chicken, carrot and potato soup
  // shown in the pantry suggestions; avoid using it for other generic soups.
  if (recipe.method === "canh" && hasIngredient("thit ga") && hasIngredient("ca rot") && hasIngredient("khoai tay")) {
    return {
      source: "internal",
      recipeId: "flexible-combination:chicken-carrot-potato-soup",
      imagePath: "/images/recipes/ai/chicken-soup-card.webp",
      cardImagePath: "/images/recipes/ai/chicken-soup-card.webp",
      imageType: "ai_illustration",
    };
  }
  if (normalizeVietnamese(recipe.method).includes("xao") && hasIngredient("thit ga") && hasIngredient("ca rot")) {
    return {
      source: "internal",
      recipeId: "flexible-combination:chicken-carrot-stir-fry",
      imagePath: "/images/recipes/ai/chicken-carrot-card.webp",
      cardImagePath: "/images/recipes/ai/chicken-carrot-card.webp",
      imageType: "ai_illustration",
    };
  }
  const imageVariant = recipe.tags.find((tag) => tag.startsWith("flexible-image:"))?.slice("flexible-image:".length);
  if (imageVariant) {
    const imagePath = revisedFlexibleImageVariants.has(imageVariant)
      ? `/images/recipes/flexible/variants/reviewed-v2/${imageVariant}.webp`
      : `/images/recipes/flexible/variants/${imageVariant}.webp`;
    // Keep a local path available immediately; the manifest is fetched async and
    // should not cause suggested dishes to briefly render without their image.
    return recipeImageFor(`flexible-variant:${imageVariant}`) ?? {
      source: "internal",
      recipeId: `flexible-variant:${imageVariant}`,
      imagePath,
      cardImagePath: imagePath,
      imageType: "ai_illustration",
    };
  }
  const names = recipe.ingredients.map((ingredient) => normalizeVietnamese(ingredient.sourceName ?? ingredient.ingredientId));
  const has = (term: string) => names.some((name) => name === term || name.startsWith(`${term} `));
  const fishTerms = ["ca loc", "ca basa", "ca hoi", "ca thu", "ca ro", "ca chim", "ca trich", "ca tre", "ca lang"];
  const hasFish = names.some((name) => name === "ca" || fishTerms.some((term) => name === term || name.startsWith(`${term} `)));
  const hasTofu = has("dau hu") || has("dau phu");
  const imageTemplate = recipe.method === "canh" ? hasTofu ? "tofu-vegetable-soup" : "prepared-meat-vegetable-soup"
    : has("thit bo") ? "beef-stir-fry"
      : has("thit ga") ? "chicken-stir-fry"
        : has("thit heo") ? "pork-stir-fry"
          : has("tom") ? "shrimp-stir-fry"
            : hasFish ? "fish-stir-fry"
              : hasTofu ? "tofu-stir-fry"
                : has("trung") ? "egg-stir-fry" : "vegetable-stir-fry";
  const imagePath = `/images/recipes/flexible/${imageTemplate}-card.webp`;
  return recipeImageFor(`flexible-template:${imageTemplate}`) ?? {
    source: "internal",
    recipeId: `flexible-template:${imageTemplate}`,
    imagePath,
    cardImagePath: imagePath,
    imageType: "ai_illustration",
  };
}
function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [introMounted, setIntroMounted] = useState(true);
  const introImageRef = useRef<HTMLImageElement | null>(null);
  const [initialCookingSession] = useState(() => loadActiveCookSession());
  const [, setRecipeImagesVersion] = useState(0);
  const [ingredientCatalogVersion, setIngredientCatalogVersion] = useState(0);
  useEffect(() => {
    const update = () => setRecipeImagesVersion((version) => version + 1);
    window.addEventListener("recipe-images-loaded", update);
    update();
    return () => window.removeEventListener("recipe-images-loaded", update);
  }, []);
  const qrInstallRequested = new URLSearchParams(window.location.search).get("install") === "1";
  const [isMobileLayout, setIsMobileLayout] = useState(() => window.matchMedia("(max-width: 699px)").matches);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [showInstallHelp, setShowInstallHelp] = useState(() => {
    return !isStandalone();
  });
  const dismissInstallHelp = () => {
    try { window.sessionStorage.setItem("nau-dai-install-help-dismissed", "1"); } catch { /* Session storage may be disabled. */ }
    setShowInstallHelp(false);
  };
  const [storageWarning, setStorageWarning] = useState("");
  const [backupMessage, setBackupMessage] = useState("");
  const backupFileRef = useRef<HTMLInputElement | null>(null);
  const [canPersist, setCanPersist] = useState(false);
  const [videoUrlDraft, setVideoUrlDraft] = useState("");
  const [videoNoteDraft, setVideoNoteDraft] = useState("");
  const [videoFormError, setVideoFormError] = useState("");
  const [activeTrendingVideoId, setActiveTrendingVideoId] = useState<string | null>(null);
  const [playingTrendingVideoId, setPlayingTrendingVideoId] = useState<string | null>(null);
  const [videoDetailsVideoId, setVideoDetailsVideoId] = useState<string | null>(null);
  const [trendingVideos, setTrendingVideos] = useState<YouTubeCatalogVideo[]>([]);
  const [trendingCatalogStatus, setTrendingCatalogStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [trendingCatalogRetry, setTrendingCatalogRetry] = useState(0);
  const [trendingFeedRefreshing, setTrendingFeedRefreshing] = useState(false);
  const [videoPulling, setVideoPulling] = useState(false);
  const [videoPullReady, setVideoPullReady] = useState(false);
  const [visibleTrendingCount, setVisibleTrendingCount] = useState(12);
  const [failedTrendingVideoIds, setFailedTrendingVideoIds] = useState<string[]>([]);
  const [libraryQuery, setLibraryQuery] = useState(() => new URLSearchParams(window.location.search).get("q") ?? "");
  const deferredLibraryQuery = useDeferredValue(libraryQuery);
  const [focusLibrarySearchOnEnter, setFocusLibrarySearchOnEnter] = useState(false);
  const librarySearchRef = useRef<HTMLInputElement | null>(null);
  const [libraryCategory, setLibraryCategory] = useState("Tất cả");
  const [exploreDishGroup, setExploreDishGroup] = useState<ExploreDishGroup>("all");
  const [libraryStatus] = useState("Tất cả");
  const [librarySourceFilter] = useState<"all" | "internal" | "copper" | "mnnm" | "knorr" | "cookpad" | "anchay" | "other">("all");
  const [libraryDiet] = useState(false);
  const [libraryQuickOnly] = useState(false);
  const [libraryLimit, setLibraryLimit] = useState(30);
  const [recommendationRuntime, setRecommendationRuntime] = useState<RecommendationRuntime | null>(null);
  const [flexibleSuggestionRuntime, setFlexibleSuggestionRuntime] = useState<FlexibleSuggestionRuntime | null>(null);
  const [shoppingQuery, setShoppingQuery] = useState("");
  const [savedQuery, setSavedQuery] = useState("");
  const [savedFilter, setSavedFilter] = useState<"all" | "ready" | "need">("all");
  const [savedPageTab, setSavedPageTab] = useState<"saved" | "cooked">("saved");
  const [recentHistoryOpen, setRecentHistoryOpen] = useState(false);
  const [homeFeatureIndex, setHomeFeatureIndex] = useState(0);
  const homeFeatureLastIdRef = useRef<string | null>(null);
  const homeWasActiveRef = useRef(false);
  const [homeFeatureShufflePending, setHomeFeatureShufflePending] = useState(false);
  const [homeMealIndex, setHomeMealIndex] = useState(0);
  const [lunarCalendarMonth, setLunarCalendarMonth] = useState(() => { const today = new Date(); return new Date(today.getFullYear(), today.getMonth(), 1); });
  const [lunarSelectedDate, setLunarSelectedDate] = useState(() => localDateKey(new Date()));
  const [lunarCalendarOpen, setLunarCalendarOpen] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 699px)");
    const updateLayout = () => setIsMobileLayout(media.matches);
    media.addEventListener("change", updateLayout);
    return () => media.removeEventListener("change", updateLayout);
  }, []);
  useEffect(() => {
    const image = introImageRef.current;
    const introStartedAt = performance.now();
    const minimumIntroDuration = 1100;
    let firstFrame = 0;
    let secondFrame = 0;
    let hideTimer = 0;
    let scheduled = false;
    const hideAfterPaint = () => {
      if (scheduled) return;
      scheduled = true;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setShowIntro(false);
        setIntroMounted(false);
        return;
      }
      firstFrame = window.requestAnimationFrame(() => {
        secondFrame = window.requestAnimationFrame(() => {
          hideTimer = window.setTimeout(() => setShowIntro(false), Math.max(0, minimumIntroDuration - (performance.now() - introStartedAt)));
        });
      });
    };
    const imageTimeout = window.setTimeout(hideAfterPaint, 1800);
    if (!image || (image.complete && image.naturalWidth > 0)) {
      hideAfterPaint();
    } else {
      image.addEventListener("load", hideAfterPaint, { once: true });
      image.addEventListener("error", hideAfterPaint, { once: true });
    }
    return () => {
      if (image) {
        image.removeEventListener("load", hideAfterPaint);
        image.removeEventListener("error", hideAfterPaint);
      }
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.clearTimeout(hideTimer);
      window.clearTimeout(imageTimeout);
    };
  }, []);
  useEffect(() => {
    if ("serviceWorker" in navigator && import.meta.env.DEV) {
      // Never let the production cache-first service worker serve stale Vite modules.
      void navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations
          .filter((registration) => new URL(registration.scope).origin === location.origin)
          .forEach((registration) => { void registration.unregister(); });
      }).catch(() => {});
      if ("caches" in window) {
        void caches.keys().then((keys) => Promise.all(
          keys.filter((key) => key.startsWith("fresh-shell-")).map((key) => caches.delete(key)),
        )).catch(() => {});
      }
    } else if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onPrompt = (event: Event) => { event.preventDefault(); setInstallPrompt(event as InstallPromptEvent); };
    const onInstalled = () => { setInstallPrompt(null); dismissInstallHelp(); };
    window.addEventListener("appinstalled", onInstalled);
    const capturePrompt = (event: Event) => { onPrompt(event); };
    window.addEventListener("beforeinstallprompt", capturePrompt);
    if (qrInstallRequested) window.history.replaceState({}, "", `${window.location.pathname}${window.location.hash}`);
    return () => {
      window.removeEventListener("beforeinstallprompt", capturePrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  const [stock, setStock] = useState<Stock[]>(() => load("fridge-stock", [])),
    [fridgePlanStep, setFridgePlanStep] = useState<FridgePlanStep>("intent"),
    [fridgeAutoTabPending, setFridgeAutoTabPending] = useState(false),
    [fridgePlanFilter, setFridgePlanFilter] = useState<FridgePlanFilter>("all"),
    [fridgeMealIntents, setFridgeMealIntents] = useState<MealIntent[]>([]),
    [fridgeIngredientIds, setFridgeIngredientIds] = useState<string[]>([]),
    [fridgeMealMethods, setFridgeMealMethods] = useState<MealMethod[]>([]),
    [fridgeMealTime, setFridgeMealTime] = useState<MealTimeChoice>("any"),
    [prefs] = useState<Pref>(loadPrefs),
    [query, setQuery] = useState(""),
    [pickerOpen, setPickerOpen] = useState(false),
    [pickerMessage, setPickerMessage] = useState(""),
    [pickerUndoId, setPickerUndoId] = useState(""),
    [undoRemovedStock, setUndoRemovedStock] = useState<Stock | null>(null),
    [toastMessage, setToastMessage] = useState(""),
    [page, setPage] = useState<Page>(() => {
      return pageFromQuery(new URLSearchParams(window.location.search).get("page"));
    }),
    [clockNow, setClockNow] = useState(() => new Date()),
    [tab, setTab] = useState<"ready" | "substitution" | "almost" | "use_soon" | "discover">("ready"),
    [modal, setModal] = useState<Recipe | null>(null),
    [cookReturnPage, setCookReturnPage] = useState<Page>("home"),
    [cookReturnRecipe, setCookReturnRecipe] = useState<Recipe | null>(null),
    [favorites, setFavorites] = useState<string[]>(() =>
      load("fridge-favorites", []),
    ),
    [history, setHistory] = useState<string[]>(() =>
      load("fridge-history", []),
    ),
    [cooked, setCooked] = useState<string[]>(() => load("fridge-cooked", [])),
    [cookedRecipeRecords, setCookedRecipeRecords] = useState<CookedRecipeRecord[]>(() => load("fridge-cooked-recipes", [])),
    [savedVideos, setSavedVideos] = useState<SavedVideo[]>(() => load("fridge-saved-videos", [])),
    [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>(() => load("fresh-shopping-list", [])),
    [cookingRecipe, setCookingRecipe] = useState<Recipe | null>(initialCookingSession.recipe),
    [cookingStep, setCookingStep] = useState(initialCookingSession.step),
    [pendingCookingStep, setPendingCookingStep] = useState<number | null>(null),
    [cookTimerSeconds, setCookTimerSeconds] = useState<number | null>(initialCookingSession.timerSeconds),
    [cookTimerRunning, setCookTimerRunning] = useState(initialCookingSession.timerRunning),
    [cookTimerDeadline, setCookTimerDeadline] = useState<number | null>(initialCookingSession.timerDeadline),
    [cookTimerMinutesDraft, setCookTimerMinutesDraft] = useState("0"),
    [cookTimerRemainderDraft, setCookTimerRemainderDraft] = useState("0"),
    [cookTimerExpanded, setCookTimerExpanded] = useState(() => initialCookingSession.timerRunning || initialCookingSession.timerSeconds !== null || Boolean(initialCookingSession.recipe?.steps[initialCookingSession.step]?.durationMinutes)),
    [cookSoundOn] = useState(() => load("fresh-cook-sound", true)),
    [cookVibrationOn] = useState(() => load("fresh-cook-vibration", true)),
    [cookAlarmVisible, setCookAlarmVisible] = useState(false),
    [cookNotificationPermission, setCookNotificationPermission] = useState<NotificationPermission | "unsupported">(() => typeof Notification === "undefined" ? "unsupported" : Notification.permission),
    [cookKeepAwake, setCookKeepAwake] = useState(false),
    [cookVoiceListening, setCookVoiceListening] = useState(false),
    [cookVoiceMessage, setCookVoiceMessage] = useState("Chạm mic để bật lệnh giọng nói"),
    [done, setDone] = useState<number[]>(initialCookingSession.done),
    [selectedSubstitutions, setSelectedSubstitutions] = useState<Record<string, string>>({});
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [editingStockDraft, setEditingStockDraft] = useState<Stock | null>(null);
  const [expiryCalendarOpen, setExpiryCalendarOpen] = useState(false);
  const [expiryUnitOpen, setExpiryUnitOpen] = useState(false);
  const [expirySheetClosing, setExpirySheetClosing] = useState(false);
  const expirySheetCloseTimer = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);
  const toastAfterSheetClose = useRef<string | null>(null);
  const expirySheetTouchStart = useRef<{ x: number; y: number } | null>(null);
  const showToast = (message: string) => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    setToastMessage(message);
    toastTimer.current = window.setTimeout(() => {
      setToastMessage("");
      toastTimer.current = null;
    }, 3000);
  };
  const closeStockEditor = () => {
    if (!editingStockId || expirySheetCloseTimer.current !== null) return;
    setExpirySheetClosing(true);
    setExpiryCalendarOpen(false);
    setExpiryUnitOpen(false);
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260;
    expirySheetCloseTimer.current = window.setTimeout(() => {
      setEditingStockId(null);
      setEditingStockDraft(null);
      setExpirySheetClosing(false);
      expirySheetCloseTimer.current = null;
      if (toastAfterSheetClose.current) {
        const message = toastAfterSheetClose.current;
        toastAfterSheetClose.current = null;
        showToast(message);
      }
    }, delay);
  };
  const [expiryCalendarMonth, setExpiryCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const deferredIngredientQuery = useDeferredValue(query);
  useEffect(() => {
    if (page !== "explore" && page !== "ideas" && !(stock.length > 0 && (page === "fridge" || page === "home"))) return;
    let cancelled = false;
    void loadSourceIngredientCatalog().then(() => { if (!cancelled) setIngredientCatalogVersion((version) => version || 1); });
    return () => { cancelled = true; };
  }, [page, stock.length]);
  useEffect(() => {
    if (!query.trim() || ingredientCatalogVersion > 0) return;
    const timer = window.setTimeout(() => {
      void loadSourceIngredientCatalog().then(() => setIngredientCatalogVersion((version) => version || 1));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [query, ingredientCatalogVersion]);
  useEffect(() => {
    if ((!stock.length && !(page === "ideas" && fridgePlanStep === "results")) || recommendationRuntime || flexibleSuggestionRuntime) return;
    let cancelled = false;
    void Promise.all([
      import("./services/recommendationEngine"),
      import("./services/flexibleRecipeSuggestions"),
    ]).then(([recommendations, flexibleSuggestions]) => {
      if (cancelled) return;
      setRecommendationRuntime(recommendations);
      setFlexibleSuggestionRuntime(flexibleSuggestions);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [stock.length, page, fridgePlanStep, recommendationRuntime, flexibleSuggestionRuntime]);
  const recipeDetailScrollRef = useRef<HTMLDivElement | null>(null);
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const activeCookingStepRef = useRef<HTMLElement | null>(null);
  const trendingReturnPageRef = useRef<Page>(page === "trending" ? "home" : page);
  const trendingFeedRef = useRef<HTMLDivElement | null>(null);
  const videoPullStartYRef = useRef<number | null>(null);
  const videoPullTriggeredRef = useRef(false);
  const videoFeedPreserveOnRefreshRef = useRef(false);
  const resetVideoFeedScrollRef = useRef(false);
  const youtubePlayerContainerRef = useRef<HTMLElement | null>(null);
  const youtubePlayerRef = useRef<YouTubePlayer | null>(null);
  const trendingWatchHistoryRef = useRef<VideoWatchRecord[]>([]);
  const savedVideosRef = useRef(savedVideos);
  const seenTrendingVideoIdsRef = useRef(new Set<string>());
  const trendingSessionCounterRef = useRef(0);
  const restoredCookSessionRef = useRef(Boolean(initialCookingSession.recipe));
  const voiceRecognitionRef = useRef<VoiceRecognition | null>(null);
  const cookingStepRef = useRef(cookingStep);
  const pendingCookingStepRef = useRef<number | null>(null);
  const pendingCookingStepDoneActionRef = useRef<"complete" | "rewind" | null>(null);
  const cookingStepTransitionTimerRef = useRef<number | null>(null);
  const alarmAudioRef = useRef<HTMLAudioElement | null>(null);
  const cookWakeLockRef = useRef<WakeLockSentinel | null>(null);
  const alarmDismissButtonRef = useRef<HTMLButtonElement | null>(null);
  const vibrationIntervalRef = useRef<number | null>(null);
  const vibrationTimeoutRef = useRef<number | null>(null);
  const alarmFiredForRef = useRef("");
  const timerExpiredForRef = useRef("");
  const persistVideoHistoryEvent = async (videoId: string, event: "seen" | "started" | "watched" | "completed" | "skipped", watchedSeconds?: number) => {
    await recordVideoWatchEvent(videoId, event, watchedSeconds);
    const nextHistory = await readVideoWatchHistory();
    trendingWatchHistoryRef.current = nextHistory;
  };
  const resetVideoPullCard = () => {
    const feed = trendingFeedRef.current;
    const card = feed?.querySelector<HTMLElement>(".trend-feed-card");
    feed?.classList.remove("is-pulling");
    card?.classList.remove("is-pulling");
    card?.style.removeProperty("--video-pull-offset");
  };
  const beginVideoFeedPull = (event: ReactTouchEvent<HTMLElement>) => {
    const feed = trendingFeedRef.current;
    const target = event.target;
    if ((feed && feed.scrollTop > 1) || trendingCatalogStatus === "loading" || (target instanceof Element && target.closest(".video-back, .trend-card-actions, a"))) {
      videoPullStartYRef.current = null;
      return;
    }
    videoPullStartYRef.current = event.touches[0]?.clientY ?? null;
    videoPullTriggeredRef.current = false;
    setVideoPulling(false);
    setVideoPullReady(false);
    resetVideoPullCard();
    feed?.classList.add("is-pulling");
    trendingFeedRef.current?.querySelector<HTMLElement>(".trend-feed-card")?.classList.add("is-pulling");
  };
  const moveVideoFeedPull = (event: ReactTouchEvent<HTMLElement>) => {
    const startY = videoPullStartYRef.current;
    const currentY = event.touches[0]?.clientY;
    if (startY === null || currentY === undefined) return;
    const distance = currentY - startY;
    const pulling = distance >= 12;
    const ready = distance >= 112;
    const feed = trendingFeedRef.current;
    if (feed && feed.scrollTop !== 0) feed.scrollTop = 0;
    const card = trendingFeedRef.current?.querySelector<HTMLElement>(".trend-feed-card");
    card?.style.setProperty("--video-pull-offset", `${Math.min(148, Math.max(0, distance * 0.88))}px`);
    setVideoPulling((previous) => previous === pulling ? previous : pulling);
    setVideoPullReady((previous) => previous === ready ? previous : ready);
  };
  const cancelVideoFeedPull = () => {
    videoPullStartYRef.current = null;
    videoPullTriggeredRef.current = false;
    resetVideoPullCard();
    setVideoPulling(false);
    setVideoPullReady(false);
  };
  const finishVideoFeedPull = (event: ReactTouchEvent<HTMLElement>) => {
    const startY = videoPullStartYRef.current;
    videoPullStartYRef.current = null;
    const feed = trendingFeedRef.current;
    const endY = event.changedTouches[0]?.clientY;
    if (startY === null || endY === undefined || (feed && feed.scrollTop > 1) || endY - startY < 112 || trendingCatalogStatus === "loading") {
      resetVideoPullCard();
      setVideoPulling(false);
      setVideoPullReady(false);
      return;
    }
    videoPullTriggeredRef.current = true;
    window.setTimeout(() => { videoPullTriggeredRef.current = false; }, 400);
    resetVideoPullCard();
    setVisibleTrendingCount(Math.min(12, trendingVideos.length));
    setVideoPulling(false);
    setVideoPullReady(false);
    videoFeedPreserveOnRefreshRef.current = true;
    resetVideoFeedScrollRef.current = true;
    setTrendingFeedRefreshing(true);
    setTrendingCatalogRetry((count) => count + 1);
  };
  useEffect(() => { savedVideosRef.current = savedVideos; }, [savedVideos]);
  const popNavigationRef = useRef(false);
  const lastNavigationRef = useRef({ page });
  const modalOpenRef = useRef(Boolean(modal));
  modalOpenRef.current = Boolean(modal);
  const pushRecipeModalHistory = () => {
    if (window.history.state?.recipeModal) return;
    window.history.pushState({ ...(window.history.state ?? {}), recipeModal: true }, "", window.location.href);
  };
  const closeRecipeModal = () => {
    if (window.history.state?.recipeModal) window.history.back();
    else setModal(null);
  };
  cookingStepRef.current = cookingStep;
  useEffect(() => { if (page === "cook" && !cookingRecipe) setPage("home"); }, [page, cookingRecipe]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("q")) setLibraryQuery(params.get("q") ?? "");
    const onPopState = () => {
      if (modalOpenRef.current) {
        modalOpenRef.current = false;
        setModal(null);
        return;
      }
      const next = new URLSearchParams(window.location.search);
      const requested = next.get("page");
      popNavigationRef.current = true;
      setPage(pageFromQuery(requested));
      setLibraryQuery(next.get("q") ?? "");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  useEffect(() => {
    if (popNavigationRef.current) {
      popNavigationRef.current = false;
      lastNavigationRef.current = { page };
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set("page", page);
    url.searchParams.delete("mode");
    if (libraryQuery) url.searchParams.set("q", libraryQuery); else url.searchParams.delete("q");
    const navigationChanged = lastNavigationRef.current.page !== page;
    if (navigationChanged) window.history.pushState({}, "", url); else window.history.replaceState({}, "", url);
    lastNavigationRef.current = { page };
  }, [page, libraryQuery]);
  useEffect(() => {
    const interval = window.setInterval(() => setClockNow(new Date()), 60_000);
    return () => window.clearInterval(interval);
  }, []);
  useEffect(() => {
    if (page !== "cook") {
      setCookKeepAwake(false);
      return;
    }
    if (!cookKeepAwake || !("wakeLock" in navigator)) return;
    let disposed = false;
    const requestScreenLock = async () => {
      if (document.visibilityState !== "visible" || (cookWakeLockRef.current && !cookWakeLockRef.current.released)) return;
      try {
        const lock = await navigator.wakeLock.request("screen");
        if (disposed) { await lock.release(); return; }
        cookWakeLockRef.current = lock;
        lock.addEventListener("release", () => {
          if (cookWakeLockRef.current === lock) cookWakeLockRef.current = null;
        }, { once: true });
      } catch {
        setCookKeepAwake(false);
      }
    };
    const resumeScreenLock = () => { if (document.visibilityState === "visible") void requestScreenLock(); };
    void requestScreenLock();
    document.addEventListener("visibilitychange", resumeScreenLock);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", resumeScreenLock);
      const lock = cookWakeLockRef.current;
      cookWakeLockRef.current = null;
      if (lock && !lock.released) void lock.release();
    };
  }, [page, cookKeepAwake]);
  useEffect(() => { mainScrollRef.current?.scrollTo({ top: 0 }); }, [page]);
  useEffect(() => { if (page !== "trending") trendingReturnPageRef.current = page; }, [page]);
  useEffect(() => {
    if (modal) recipeDetailScrollRef.current?.scrollTo({ top: 0 });
  }, [modal?.id]);
  useEffect(() => {
    if (restoredCookSessionRef.current) {
      restoredCookSessionRef.current = false;
      return;
    }
    const duration = cookingRecipe?.steps[cookingStep]?.durationMinutes;
    setCookTimerSeconds(typeof duration === "number" && duration > 0 ? Math.round(duration * 60) : null);
    setCookTimerRunning(false);
    setCookTimerDeadline(null);
    setCookTimerExpanded(typeof duration === "number" && duration > 0);
    setCookTimerMinutesDraft(String(typeof duration === "number" && duration > 0 ? Math.floor(duration) : 0));
    setCookTimerRemainderDraft(String(typeof duration === "number" && duration > 0 ? Math.round(duration * 60) % 60 : 0));
    alarmFiredForRef.current = "";
    timerExpiredForRef.current = "";
  }, [cookingRecipe?.id, cookingStep]);
  useEffect(() => {
    if (page !== "cook") return;
    const frame = window.requestAnimationFrame(() => activeCookingStepRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, [page, cookingStep, cookingRecipe?.id]);
  useEffect(() => {
    if (!cookTimerRunning || cookTimerDeadline === null) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((cookTimerDeadline - Date.now()) / 1000));
      setCookTimerSeconds(seconds);
      if (seconds === 0) {
        timerExpiredForRef.current = `${cookingRecipe?.id ?? ""}:${cookingStep}`;
        setCookTimerRunning(false);
        setCookTimerDeadline(null);
      }
    };
    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [cookTimerRunning, cookTimerDeadline, cookingRecipe?.id, cookingStep]);
  useEffect(() => {
    if (cookTimerSeconds !== 0 || !cookingRecipe) return;
    const key = `${cookingRecipe.id}:${cookingStep}`;
    if (timerExpiredForRef.current !== key) return;
    if (alarmFiredForRef.current === key) return;
    alarmFiredForRef.current = key;
    setCookTimerRunning(false);
    setCookAlarmVisible(true);
    setCookVoiceMessage("Hết giờ hẹn · kiểm tra món ăn");
    const vibrationPattern = [240, 120, 240, 120, 480];
    if (cookSoundOn) playCookAlarm();
    const hiddenWithNotifications = document.visibilityState === "hidden" && cookNotificationPermission === "granted" && "serviceWorker" in navigator;
    if (cookVibrationOn && !hiddenWithNotifications) startCookVibration();
    if (hiddenWithNotifications) {
      navigator.serviceWorker.ready.then((registration) => registration.showNotification("Đã hết giờ hẹn", {
        body: `Đến lúc kiểm tra bước ${cookingStep + 1} của món ${cookingRecipe.name}.`,
        icon: "/icon.svg",
        tag: `fresh-cook-timer-${key}`,
        data: { url: "/" },
        vibrate: cookVibrationOn ? vibrationPattern : [],
      } as NotificationOptions & { vibrate: number[] })).catch(() => {});
    }
  }, [cookTimerSeconds, cookingRecipe?.id, cookingStep, cookSoundOn, cookVibrationOn, cookNotificationPermission]);
  useEffect(() => {
    if (!cookAlarmVisible) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const scrollContainer = mainScrollRef.current;
    const previousOverflow = scrollContainer?.style.overflow ?? "";
    if (scrollContainer) scrollContainer.style.overflow = "hidden";
    alarmDismissButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        stopCookAlarm();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (scrollContainer) scrollContainer.style.overflow = previousOverflow;
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [cookAlarmVisible]);
  useEffect(() => { persist("fresh-cook-sound", cookSoundOn); }, [cookSoundOn]);
  useEffect(() => { persist("fresh-cook-vibration", cookVibrationOn); }, [cookVibrationOn]);
  const timerSecondsToPersist = cookTimerRunning ? null : cookTimerSeconds;
  useEffect(() => {
    if (!cookingRecipe) {
      try { localStorage.removeItem("fresh-active-cook-session"); } catch { /* storage can be unavailable */ }
      return;
    }
    persist("fresh-active-cook-session", {
      recipe: cookingRecipe,
      step: cookingStep,
      done,
      timerSeconds: timerSecondsToPersist,
      timerDeadline: cookTimerRunning ? cookTimerDeadline : null,
      timerRunning: cookTimerRunning,
    });
  }, [cookingRecipe, cookingStep, done, timerSecondsToPersist, cookTimerRunning, cookTimerDeadline]);
  useEffect(() => () => {
    voiceRecognitionRef.current?.stop();
    stopCookVibration();
  }, []);
  useEffect(() => {
    if (!pickerMessage) return;
    const timeout = window.setTimeout(() => { setPickerMessage(""); setPickerUndoId(""); setUndoRemovedStock(null); }, 6000);
    return () => window.clearTimeout(timeout);
  }, [pickerMessage]);
  const [cookingTips, setCookingTips] = useState<CookingTip[] | null>(null);
  const [cookingTipIndex, setCookingTipIndex] = useState(0);
  const [mealSuggestionIndex, setMealSuggestionIndex] = useState<MealSuggestionIndex | null>(null);
  const [mealSuggestionIndexLoad, setMealSuggestionIndexLoad] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [rankedMealSuggestions, setRankedMealSuggestions] = useState<MealSuggestion[]>([]);
  const [mealCalculationLoad, setMealCalculationLoad] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const mealCalculationRequest = useRef(0);
  const [mnnmCatalog, setMnnmCatalog] = useState<MnnmCatalogItem[] | null>(null);
  const [anchayCatalog, setAnchayCatalog] = useState<AnchayCatalogItem[] | null>(null);
  const [anchayCatalogLoad, setAnchayCatalogLoad] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [anchayRecipeSelection, setAnchayRecipeSelection] = useState<AnchayCatalogItem | null>(null);
  const [anchayRecipeDetail, setAnchayRecipeDetail] = useState<AnchayRecipeDetail | null>(null);
  const [anchayDetailLoad, setAnchayDetailLoad] = useState<"idle" | "loading" | "error">("idle");
  const [mnnmRecent, setMnnmRecent] = useState<MnnmCatalogItem[]>([]);
  const [knorrRecipes, setKnorrRecipes] = useState<Recipe[] | null>(null);
  const [knorrHomeRecipes, setKnorrHomeRecipes] = useState<Recipe[] | null>(null);
  const [cookpadCatalog, setCookpadCatalog] = useState<CookpadCatalogItem[] | null>(null);
  const [cookpadLoad, setCookpadLoad] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [cookpadDetailLoad, setCookpadDetailLoad] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [knorrLoad, setKnorrLoad] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [knorrRetry, setKnorrRetry] = useState(0);
  const [mnnmLoad, setMnnmLoad] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [mnnmRetry, setMnnmRetry] = useState(0);
  const [mnnmRecipeSelection, setMnnmRecipeSelection] = useState<MnnmCatalogItem | null>(null);
  const [mnnmRecipeDetail, setMnnmRecipeDetail] = useState<MnnmRecipeDetail | null>(null);
  const [mnnmDetailLoad, setMnnmDetailLoad] = useState<"idle" | "loading" | "error">("idle");
  const [sourceCatalogDetail, setSourceCatalogDetail] = useState<SourceRecipeCatalogItem | null>(null);
  const [activeLibraryResultGroup, setActiveLibraryResultGroup] = useState<LibraryResultGroup | null>(null);
  const [sourceRecipeDetail, setSourceRecipeDetail] = useState<SourceRecipeDetail | null>(null);
  const sourceRecipeLoad = (): "idle" | "loading" | "error" => "idle";
  const [selectedServingSourceId, setSelectedServingSourceId] = useState("");
  const sourceDetailRequest = useRef(0);
  useEffect(() => {
    if (page !== "home" || !cookingTips || cookingTips.length < 2) return;
    const interval = window.setInterval(() => {
      setCookingTipIndex((index) => {
        const next = Math.floor(Math.random() * (cookingTips.length - 1));
        return next >= index % cookingTips.length ? next + 1 : next;
      });
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [page, cookingTips]);
  useEffect(() => {
    if (page !== "home" || cookingTips) return;
    const controller = new AbortController();
    fetch("/data/cooking-tips.json", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("Cooking tips request failed"); return response.json(); })
      .then((data: { tips?: CookingTip[] }) => {
        if (Array.isArray(data.tips) && data.tips.every((tip) => tip.id && tip.title && tip.sourceUrl)) setCookingTips(data.tips);
      }).catch(() => {});
    return () => controller.abort();
  }, [page, cookingTips]);
  useEffect(() => {
    if (page !== "ideas" || mealSuggestionIndex || mealSuggestionIndexLoad !== "idle") return;
    setMealSuggestionIndexLoad("loading");
    fetch("/data/meal-suggestions/index.json.gz", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok || !response.body) throw new Error("Meal suggestion index request failed");
        // Vite and many static hosts set Content-Encoding: gzip automatically
        // for a .gz asset, in which case fetch has already decoded the body.
        if (response.headers.get("content-encoding")?.includes("gzip")) return response.json();
        const decoded = response.body.pipeThrough(new DecompressionStream("gzip"));
        return new Response(decoded).json();
      })
      .then((data: MealSuggestionIndex) => {
        if (!Number.isInteger(data.count) || !Array.isArray(data.recipes) || data.recipes.length !== data.count || data.recipes.some((recipe) => !recipe.id || !recipe.name || !recipe.sourceTitle || !Array.isArray(recipe.ingredients) || !recipe.hasFullInstructions || !recipe.ingredients.some((ingredient) => !ingredient.optional)) || new Set(data.recipes.map((recipe) => recipe.id)).size !== data.recipes.length) throw new Error("Meal suggestion index validation failed");
        setMealSuggestionIndex(data); setMealSuggestionIndexLoad("ready");
      })
      .catch((error: unknown) => { console.error("Meal suggestion index failed to load", error); setMealSuggestionIndexLoad("error"); });
  }, [page, mealSuggestionIndex, mealSuggestionIndexLoad]);
  const cookpadRecipeCards = useMemo(() => (cookpadCatalog ?? []).map(cookpadRecipeFor), [cookpadCatalog]);
  const anchayRecipeCards = useMemo(() => (anchayCatalog ?? []).map((item) => anchayRecipeFor(item)), [anchayCatalog]);
  const allLibraryRecipes = useMemo(() => [...libraryRecipes, ...(knorrRecipes ?? []), ...cookpadRecipeCards, ...anchayRecipeCards], [knorrRecipes, cookpadRecipeCards, anchayRecipeCards]);
  const [recommendationMatchFilter] = useState<"all" | "high" | "medium" | "low">("all");
  const [recommendationMatchedOnly] = useState(false);
  const [recommendationLimit, setRecommendationLimit] = useState(RECOMMENDATION_PAGE_SIZE);
  useEffect(() => setRecommendationLimit(RECOMMENDATION_PAGE_SIZE), [fridgeMealIntents, fridgeIngredientIds, fridgeMealTime, fridgeMealMethods]);
  useEffect(() => {
    const savedNeedsMnnm = page === "favorites" && (favorites.some((id) => id.startsWith("monngonmoingay:")) || cooked.some((id) => id.startsWith("monngonmoingay:")));
    if ((page !== "explore" && page !== "fridge" && page !== "ideas" && !(page === "home" && homeFeatureShufflePending) && !savedNeedsMnnm)
      || (page === "fridge" && stock.length === 0 && !homeFeatureShufflePending && !savedNeedsMnnm)
      || mnnmCatalog) return;
    let cancelled = false;
    const controller = new AbortController();
    setMnnmLoad("loading");
    fetch("/data/mnnm/index.json", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("MNMN catalog request failed"); return response.json(); })
      .then((data: { recipes?: MnnmCatalogItem[] }) => {
        if (!Array.isArray(data.recipes) || !data.recipes.length || data.recipes.some((item) => !item.id || !item.name || !item.detail_shard) || new Set(data.recipes.map((item) => item.id)).size !== data.recipes.length) throw new Error("MNMN catalog validation failed");
        if (!cancelled) { setMnnmCatalog(data.recipes); setMnnmLoad("ready"); }
      })
      .catch(() => { if (!cancelled) setMnnmLoad("error"); });
    return () => { cancelled = true; controller.abort(); };
  }, [page, stock.length, favorites, cooked, mnnmCatalog, mnnmRetry, homeFeatureShufflePending]);
  useEffect(() => {
    const cookedNeedsAnchay = page === "favorites" && cooked.some((id) => id.startsWith("anchay:"));
    if (!(page === "explore" || page === "home" || page === "fridge" || page === "ideas" || cookedNeedsAnchay) || anchayCatalog !== null) return;
    let cancelled = false;
    const controller = new AbortController();
    setAnchayCatalogLoad("loading");
    fetch("/data/anchay/index.json", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("AnChay catalog request failed"); return response.json(); })
      .then((data: { recipes?: AnchayCatalogItem[] }) => {
        const rows = data.recipes;
        if (!Array.isArray(rows) || new Set(rows.map((item) => item.id)).size !== rows.length || rows.some((item) => !/^anchay:\d+$/.test(item.id) || !item.name || !item.source_url || !item.detail_shard)) throw new Error("AnChay catalog validation failed");
        if (!cancelled) { setAnchayCatalog(rows); setAnchayCatalogLoad("ready"); }
      }).catch(() => { if (!cancelled) { setAnchayCatalog([]); setAnchayCatalogLoad("error"); } });
    return () => { cancelled = true; controller.abort(); };
  }, [page, anchayCatalog, cooked]);
  useEffect(() => {
    if (page !== "home" || mnnmRecent.length) return;
    const controller = new AbortController();
    fetch("/data/mnnm/recent.json", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("MNMN latest recipes request failed"); return response.json(); })
      .then((data: { recipes?: MnnmCatalogItem[] }) => {
        if (Array.isArray(data.recipes)) setMnnmRecent(data.recipes.filter((item) => item.id && item.name && item.detail_shard && item.has_instructions));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [page, mnnmRecent.length]);
  useEffect(() => {
    if (page !== "home" || knorrHomeRecipes !== null) return;
    const controller = new AbortController();
    fetch("/data/knorr/home-recommendations.json", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("Knorr home recommendations request failed"); return response.json(); })
      .then((data: unknown) => {
        if (!Array.isArray(data) || data.length > 24 || data.some((recipe) => recipe?.source?.title !== "Knorr Việt Nam" || !Array.isArray(recipe.steps) || recipe.steps.length === 0)) throw new Error("Knorr home recommendations are invalid");
        setKnorrHomeRecipes(data as Recipe[]);
      })
      .catch(() => { if (!controller.signal.aborted) setKnorrHomeRecipes([]); });
    return () => controller.abort();
  }, [page, knorrHomeRecipes]);
  useEffect(() => {
    if (page !== "explore" || !focusLibrarySearchOnEnter) return;
    const frame = window.requestAnimationFrame(() => { librarySearchRef.current?.focus(); setFocusLibrarySearchOnEnter(false); });
    return () => window.cancelAnimationFrame(frame);
  }, [page, focusLibrarySearchOnEnter]);
  useEffect(() => {
    const savedNeedsCookpad = page === "favorites" && (favorites.some((id) => id.startsWith("cookpad:")) || cooked.some((id) => id.startsWith("cookpad:")));
    if (!( ["home", "explore", "fridge", "ideas"].includes(page) || savedNeedsCookpad) || cookpadCatalog !== null) return;
    let cancelled = false;
    const controller = new AbortController();
    setCookpadLoad("loading");
    fetch("/data/cookpad/recipes.json", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("Cookpad catalog request failed"); return response.json(); })
      .then((data: { recipes?: CookpadCatalogItem[] }) => {
        const rows = data.recipes;
        if (!Array.isArray(rows) || rows.some((item) => {
          const numericId = item.id?.replace(/^cookpad:/, "");
          const detailPathValid = item.has_detail ? /^\/data\/cookpad\/details\/\d+\.json\?v=[a-f0-9]{12}$/.test(item.detail_url ?? "") && Boolean(item.detail_url?.startsWith(`/data/cookpad/details/${numericId}.json?v=`)) : !item.detail_url;
          return !/^\d+$/.test(numericId ?? "") || !item.name || !/^https:\/\/cookpad\.com\/vn\/cong-thuc\/\d+/.test(item.source_url) || !detailPathValid;
        }) || new Set(rows.map((item) => item.id)).size !== rows.length) throw new Error("Cookpad metadata catalog validation failed");
        if (!cancelled) { setCookpadCatalog(rows); setCookpadLoad("ready"); }
      })
      .catch(() => { if (!cancelled) setCookpadLoad("error"); });
    return () => { cancelled = true; controller.abort(); };
  }, [page, cookpadCatalog, favorites, cooked]);
  useEffect(() => {
    const savedNeedsKnorr = page === "favorites" && (favorites.some((id) => id.startsWith("knorr:")) || cooked.some((id) => id.startsWith("knorr:")));
    if ((page !== "explore" && page !== "fridge" && page !== "ideas" && !(page === "home" && homeFeatureShufflePending) && !savedNeedsKnorr)
      || (page === "fridge" && stock.length === 0 && !homeFeatureShufflePending && !savedNeedsKnorr)
      || knorrRecipes) return;
    let cancelled = false;
    const controller = new AbortController();
    setKnorrLoad("loading");
    fetch("/data/knorr/recipes.json", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("Knorr recipe catalog request failed"); return response.json(); })
      .then((data: unknown) => {
        if (!Array.isArray(data) || !data.length || data.some((item) => !item?.id || !item?.name || item?.source?.title !== "Knorr Việt Nam") || new Set(data.map((item) => item.id)).size !== data.length) throw new Error("Knorr catalog validation failed");
        if (!cancelled) { setKnorrRecipes(data as Recipe[]); setKnorrLoad("ready"); }
      })
      .catch(() => { if (!cancelled) setKnorrLoad("error"); });
    return () => { cancelled = true; controller.abort(); };
  }, [page, stock.length, favorites, cooked, knorrRecipes, knorrRetry, homeFeatureShufflePending]);
  useEffect(() => { setLibraryLimit(30); }, [libraryQuery, libraryCategory, libraryStatus, librarySourceFilter, libraryDiet, libraryQuickOnly, exploreDishGroup]);
  useEffect(() => {
    try {
      if (!migrateLocalStorage(localStorage)) setStorageWarning("Phiên bản dữ liệu lưu cao hơn ứng dụng này; ứng dụng giữ nguyên dữ liệu để tránh ghi đè.");
      else setCanPersist(true);
    } catch { setStorageWarning("Trình duyệt hiện không cho phép lưu dữ liệu. Thay đổi có thể mất khi đóng trang."); }
  }, []);
  useEffect(
    () => { if (canPersist && !persist("fridge-stock", stock)) setStorageWarning("Không thể lưu dữ liệu tủ lạnh. Hãy xuất bản sao lưu trước khi đóng trang."); },
    [stock, canPersist],
  );
  useEffect(
    () => { if (canPersist && !persist("fridge-prefs", prefs)) setStorageWarning("Không thể lưu tùy chọn trên thiết bị."); },
    [prefs, canPersist],
  );
  useEffect(
    () => { if (canPersist && !persist("fridge-favorites", favorites)) setStorageWarning("Không thể lưu thay đổi trên thiết bị."); },
    [favorites, canPersist],
  );
  useEffect(
    () => { if (canPersist && !persist("fridge-history", history)) setStorageWarning("Không thể lưu lịch sử trên thiết bị."); },
    [history, canPersist],
  );
  useEffect(
    () => { if (canPersist && !persist("fridge-cooked", cooked)) setStorageWarning("Không thể lưu lịch sử nấu trên thiết bị."); },
    [cooked, canPersist],
  );
  useEffect(
    () => { if (canPersist && !persist("fridge-cooked-recipes", cookedRecipeRecords)) setStorageWarning("Không thể lưu công thức trong lịch sử món đã nấu."); },
    [cookedRecipeRecords, canPersist],
  );
  useEffect(() => {
    if (page !== "trending") {
      setActiveTrendingVideoId(null);
      setVideoDetailsVideoId(null);
      return;
    }
    let cancelled = false;
    const controller = new AbortController();
    const preserveExistingVideos = videoFeedPreserveOnRefreshRef.current;
    videoFeedPreserveOnRefreshRef.current = false;
    setTrendingCatalogStatus("loading");
    if (!preserveExistingVideos) setTrendingVideos([]);
    setActiveTrendingVideoId(null);
    const sessionSeed = (newVideoSessionSeed() + (++trendingSessionCounterRef.current * 0x9e3779b9)) >>> 0;
    void Promise.all([
      !preserveExistingVideos && cachedVideoCatalog && Date.now() - cachedVideoCatalog.loadedAt < 5 * 60 * 1000
        ? Promise.resolve(cachedVideoCatalog)
        : fetch("/data/youtube/catalog.json", { signal: controller.signal, cache: "no-store" }).then((response) => {
        if (!response.ok) throw new Error(`Video catalog unavailable (${response.status})`);
        return response.json() as Promise<{ schemaVersion: number; updatedAt: string; videos: YouTubeCatalogVideo[] }>;
      }),
      readVideoWatchHistory(),
    ]).then(([catalog, history]) => {
      if (cancelled) return;
      if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.videos)) throw new Error("Video catalog has an unsupported format");
      if (!("loadedAt" in catalog)) cachedVideoCatalog = { ...catalog, loadedAt: Date.now() };
      const freshVideos = freshYoutubeCatalogVideos(catalog.videos);
      const interests = inferYoutubeFeedInterests(freshVideos, history, savedVideosRef.current.map((video) => video.url));
      const ranked = rankYoutubeFeed(freshVideos, history, sessionSeed, interests);
      trendingWatchHistoryRef.current = history;
      setTrendingVideos(ranked);
      setVisibleTrendingCount(Math.min(12, ranked.length));
      setFailedTrendingVideoIds([]);
      seenTrendingVideoIdsRef.current = new Set();
      setTrendingFeedRefreshing(false);
      setTrendingCatalogStatus("ready");
    }).catch(() => {
      if (!cancelled && !controller.signal.aborted) {
        setTrendingFeedRefreshing(false);
        setTrendingCatalogStatus("error");
      }
    });
    return () => { cancelled = true; controller.abort(); };
  }, [page, trendingCatalogRetry]);
  useEffect(() => {
    if (page !== "trending" || videoDetailsVideoId || !trendingVideos.length || typeof IntersectionObserver === "undefined") return;
    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const videoId = (entry.target as HTMLElement).dataset.trendVideoId;
        if (!videoId) continue;
        ratios.set(videoId, entry.isIntersecting ? entry.intersectionRatio : 0);
      }
      const best = [...ratios.entries()].sort((a, b) => b[1] - a[1])[0];
      if (!best || best[1] < 0.6) return;
      const nextId = best[0];
      setActiveTrendingVideoId((previousId) => {
        if (previousId === nextId) return previousId;
        if (previousId && !trendingWatchHistoryRef.current.some((record) => record.videoId === previousId && record.startedAt)) {
          void persistVideoHistoryEvent(previousId, "skipped");
        }
        if (!seenTrendingVideoIdsRef.current.has(nextId)) {
          seenTrendingVideoIdsRef.current.add(nextId);
          void persistVideoHistoryEvent(nextId, "seen");
        }
        return nextId;
      });
    }, { threshold: [0, 0.25, 0.5, 0.6, 0.8, 1] });
    document.querySelectorAll<HTMLElement>("[data-trend-video-id]").forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [page, trendingVideos, visibleTrendingCount, videoDetailsVideoId]);
  useEffect(() => {
    if (!resetVideoFeedScrollRef.current) return;
    resetVideoFeedScrollRef.current = false;
    requestAnimationFrame(() => trendingFeedRef.current?.scrollTo({ top: 0, behavior: "auto" }));
  }, [trendingVideos]);
  useEffect(() => {
    if (page !== "trending" || !activeTrendingVideoId || failedTrendingVideoIds.includes(activeTrendingVideoId)) return;
    const host = youtubePlayerContainerRef.current;
    if (!host) return;
    let disposed = false;
    let player: YouTubePlayer | null = null;
    void loadYouTubePlayerApi().then((api) => {
      if (disposed || !youtubePlayerContainerRef.current) return;
      player = new api.Player(host, {
        events: {
          onReady: (event) => {
            youtubePlayerRef.current = event.target;
          },
          onStateChange: (event) => {
            const currentSeconds = Math.max(0, event.target.getCurrentTime() || 0);
            if (event.data === api.PlayerState.PLAYING) {
              setPlayingTrendingVideoId(activeTrendingVideoId);
              void persistVideoHistoryEvent(activeTrendingVideoId, "started");
            }
            if (event.data === api.PlayerState.PAUSED || event.data === api.PlayerState.ENDED) {
              setPlayingTrendingVideoId((currentId) => currentId === activeTrendingVideoId ? null : currentId);
            }
            if (event.data === api.PlayerState.PAUSED && currentSeconds >= 20) void persistVideoHistoryEvent(activeTrendingVideoId, "watched", currentSeconds);
            if (event.data === api.PlayerState.ENDED) {
              if (currentSeconds >= 20) void persistVideoHistoryEvent(activeTrendingVideoId, "watched", currentSeconds);
              void persistVideoHistoryEvent(activeTrendingVideoId, "completed");
            }
          },
          onError: () => {
            setFailedTrendingVideoIds((ids) => ids.includes(activeTrendingVideoId) ? ids : [...ids, activeTrendingVideoId]);
          },
        },
      });
      youtubePlayerRef.current = player;
    }).catch(() => {
      if (!disposed) {
        setFailedTrendingVideoIds((ids) => ids.includes(activeTrendingVideoId) ? ids : [...ids, activeTrendingVideoId]);
      }
    });
    return () => {
      disposed = true;
      if (youtubePlayerRef.current === player) youtubePlayerRef.current = null;
      if (player?.getIframe?.().isConnected) player.destroy();
    };
  }, [page, activeTrendingVideoId, failedTrendingVideoIds]);
  useEffect(() => {
    const pauseWhenHidden = () => {
      if (document.visibilityState !== "visible") youtubePlayerRef.current?.pauseVideo();
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, []);
  useEffect(() => { if (canPersist && !persist("fridge-saved-videos", savedVideos)) setStorageWarning("Không thể lưu danh sách video trên thiết bị."); }, [savedVideos, canPersist]);
  useEffect(() => {
    const syncShoppingList = (event: StorageEvent) => {
      if (event.key === "fresh-shopping-list" || event.key === null) setShoppingItems(load("fresh-shopping-list", []));
    };
    window.addEventListener("storage", syncShoppingList);
    return () => window.removeEventListener("storage", syncShoppingList);
  }, []);
  useEffect(() => {
    if (!modal) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = document.querySelector<HTMLElement>(".recipe-modal");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog?.querySelector<HTMLElement>(".modal-top button")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { closeRecipeModal(); return; }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = [...dialog.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])")]
        .filter((element) => element.offsetParent !== null);
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [modal]);
  useEffect(() => {
    if (!editingStockId) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeStockEditor();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [editingStockId]);
  const isExpired = (item: Stock) => item.fresh === "spoiled" || (!!item.expiresAt && (!isValidDateOnly(item.expiresAt) || new Date(`${item.expiresAt}T23:59:59`).getTime() < Date.now()));
  const expiryLabel = (item: Stock) => {
    if (!item.expiresAt) return "Chưa đặt hạn";
    if (!isValidDateOnly(item.expiresAt)) return "Ngày không hợp lệ";
    const expiry = new Date(`${item.expiresAt}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.round((expiry.getTime() - today.getTime()) / 86_400_000);
    return days < 0 ? `Quá hạn ${Math.abs(days)} ngày` : days === 0 ? "Hết hạn hôm nay" : days === 1 ? "Còn 1 ngày" : `Còn ${days} ngày`;
  };
  const expiryDateInDays = (days: number) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  const daysUntilExpiry = (item: Stock) => {
    if (!item.expiresAt || !isValidDateOnly(item.expiresAt)) return null;
    const expiry = new Date(`${item.expiresAt}T12:00:00`);
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    return Math.round((expiry.getTime() - today.getTime()) / 86_400_000);
  };
  const stockLocation = (item: Stock): "fridge" | "freezer" | "pantry" => item.storageLocation ?? (item.frozen ? "freezer" : "fridge");
  const toggleStockEditor = (item: Stock) => {
    if (editingStockId === item.id) { closeStockEditor(); return; }
    if (expirySheetCloseTimer.current !== null) {
      window.clearTimeout(expirySheetCloseTimer.current);
      expirySheetCloseTimer.current = null;
    }
    setExpirySheetClosing(false);
    setEditingStockId(item.id);
    setEditingStockDraft({ ...item, storageLocation: stockLocation(item) });
    const initialDate = item.expiresAt && isValidDateOnly(item.expiresAt) ? new Date(`${item.expiresAt}T12:00:00`) : new Date();
    setExpiryCalendarMonth(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
    setExpiryCalendarOpen(false);
    setExpiryUnitOpen(false);
  };
  const ids = useMemo(() => new Set(stock.filter((item) => !isExpired(item)).map((x) => x.id)), [stock]);
  const useSoonItems = useMemo(() => stock.filter((item) => !isExpired(item) && (
    item.fresh === "soon" || item.fresh === "urgent" || (!!item.expiresAt && (() => {
      const until = new Date(`${item.expiresAt}T23:59:59`).getTime() - Date.now();
      return until >= 0 && until <= 3 * 86400000;
    })())
  )).sort((a, b) => (a.expiresAt ?? "9999-12-31").localeCompare(b.expiresAt ?? "9999-12-31")).slice(0, 4), [stock]);
  const ingredientIndex = useMemo(() => buildIngredientIndex(ingredients), [ingredientCatalogVersion]);
  const sourceEngineRecipes = useMemo(() => [], []);
  const needsRecommendationEngine = page !== "ideas" && stock.length > 0;
  const mnnmEngineRecipes = useMemo(() => !needsRecommendationEngine ? [] : (mnnmCatalog ?? []).filter((item) => item.has_ingredients && item.ingredient_names.length > 0).map((item) => ({
    id: item.id, name: item.name, ingredients: item.ingredient_names.map((name) => ({ ingredientId: name, sourceName: name, quantity: null, unit: "", optional: false })),
    method: "", totalTime: durationMinutes(item.total_time), servings: item.servings ? Number(item.servings.match(/\d+/)?.[0] ?? 0) || null : null,
    dataStatus: item.has_instructions ? "full_recipe" as const : "ingredients_only" as const, hasFullInstructions: item.has_instructions, steps: [],
  })), [mnnmCatalog, needsRecommendationEngine]);
  const allRecommendationRecipes = useMemo(() => needsRecommendationEngine ? [...allLibraryRecipes.filter((recipe) => recipe.source.title !== "Cookpad" && (recipe.source.title !== "AnChay" || recipe.dataStatus === "full_recipe")), ...sourceEngineRecipes, ...mnnmEngineRecipes] : [], [needsRecommendationEngine, sourceEngineRecipes, allLibraryRecipes, mnnmEngineRecipes]);
  const recommendations = useMemo(() => needsRecommendationEngine && recommendationRuntime ? recommendationRuntime.recommendRecipes({ stock, recipes: allRecommendationRecipes, preferences: { ...recommendationRuntime.defaultRecommendationPreferences, servings: prefs.servings }, ingredients, now: new Date() }) : [], [needsRecommendationEngine, recommendationRuntime, stock, prefs.servings, allRecommendationRecipes, ingredientCatalogVersion]);
  const flexibleSuggestions = useMemo(() => flexibleSuggestionRuntime?.suggestFlexibleRecipes(
    stock.filter((item) => !isExpired(item)),
    ingredients,
    { avoid: [], vegan: false, vegetarian: false, avoidMeat: false, avoidSeafood: false },
  ) ?? [], [flexibleSuggestionRuntime, stock, ingredientCatalogVersion]);
  const recommendationById = useMemo(() => new Map(recommendations.map((item) => [item.recipeId, item])), [recommendations]);
  const ingredientAvailabilityFor = (recipe: Recipe) => recommendationById.get(recipe.id)?.ingredientAvailability
    ?? (recommendationRuntime ? recommendationRuntime.calculateIngredientAvailability(recipe, stock, ingredients, prefs.servings).ingredientAvailability : undefined);
  const recommendationsByCategory = useMemo(() => ({
    ready: recommendations.filter((item) => item.category === "ready"),
    substitution: recommendations.filter((item) => item.category === "substitution"),
    almost: recommendations.filter((item) => item.category === "almost"),
    use_soon: recommendations.filter((item) => item.category === "use_soon"),
    discover: recommendations.filter((item) => item.category === "discover"),
  }), [recommendations]);
  const previewRecommendations = recommendationsByCategory.ready.length ? recommendationsByCategory.ready : recommendationsByCategory.substitution.length ? recommendationsByCategory.substitution : recommendationsByCategory.use_soon.length ? recommendationsByCategory.use_soon : recommendationsByCategory.almost;
  const previewRecommendationCategory = recommendationsByCategory.ready.length ? "ready" : recommendationsByCategory.substitution.length ? "substitution" : recommendationsByCategory.use_soon.length ? "use_soon" : recommendationsByCategory.almost.length ? "almost" : null;
  const previewRecommendationTitle = previewRecommendationCategory === "ready" ? "Món nấu được ngay" : previewRecommendationCategory === "substitution" ? "Món có thể nấu với thay thế" : previewRecommendationCategory === "use_soon" ? "Món nên nấu sớm" : previewRecommendationCategory === "almost" ? "Món gần đủ nguyên liệu" : stock.length ? "Chưa thấy món khớp" : "Tìm món theo nguyên liệu";
  const homeMinuteOfDay = clockNow.getHours() * 60 + clockNow.getMinutes();
  const isLunchTime = homeMinuteOfDay >= 10 * 60 + 30 && homeMinuteOfDay < 13 * 60;
  const isAfternoonSnackTime = homeMinuteOfDay >= 13 * 60 && homeMinuteOfDay < 17 * 60;
  const homeGreeting = homeMinuteOfDay < 10 * 60 + 30 ? "Chào buổi sáng" : isLunchTime ? "Chào buổi trưa" : isAfternoonSnackTime ? "Chào buổi chiều" : "Chào buổi tối";
  const homeMealLabel = homeMinuteOfDay < 10 * 60 + 30 ? "Bữa sáng nhà mình" : isLunchTime ? "Bữa trưa nhà mình" : isAfternoonSnackTime ? "Bữa xế nhà mình" : "Bữa tối nhà mình";
  const homeDate = new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long" }).format(clockNow);
  const sourceRecommendationCards = useMemo<Recipe[]>(() => [], []);
  const mnnmRecipeCards = useMemo(() => (mnnmCatalog ?? []).filter((item) => item.has_ingredients && item.ingredient_names.length > 0).map((item) => mnnmRecipeFor(item)), [mnnmCatalog]);
  const recipeById = useMemo(() => new Map([...allLibraryRecipes, ...sourceRecommendationCards, ...mnnmRecipeCards].map((recipe) => [recipe.id, recipe])), [sourceRecommendationCards, allLibraryRecipes, mnnmRecipeCards]);
  const mealSuggestionCandidates = useMemo<MealSuggestionCandidate[]>(() => {
    const availableIds = new Set(recipeById.keys());
    if (mealSuggestionIndex) return mealSuggestionIndex.recipes.filter((recipe) => availableIds.has(recipe.id));
    if (mealSuggestionIndexLoad !== "error") return [];
    return [...recipeById.values()].filter((recipe) => recipe.dataStatus === "full_recipe" && recipe.ingredients.length > 0 && recipe.steps.length > 0 && availableIds.has(recipe.id)).map((recipe): MealSuggestionCandidate => ({
      id: recipe.id, name: recipe.name,
      ingredients: recipe.ingredients.map((item) => ({ ingredientId: item.ingredientId, sourceName: item.sourceName, quantity: item.quantity, unit: item.unit, optional: item.optional, role: item.role })),
      required: recipe.required, optional: recipe.optional, method: recipe.method, minutes: recipe.minutes, totalTime: recipe.totalTime,
      servings: recipe.servings, difficulty: recipe.difficulty, dataStatus: "full_recipe", hasFullInstructions: true,
      steps: recipe.steps.map((step) => ({ instruction: step.instruction })),
      category: recipe.category, tags: recipe.tags, sourceTitle: recipe.source.title ?? "Nấu Đại Đi", sourceUrl: recipe.source.url ?? null,
    }));
  }, [mealSuggestionIndex, mealSuggestionIndexLoad, recipeById, allRecommendationRecipes]);
  // Keep household servings while all other cooking preferences are removed.
  const mealSuggestionPreferences = useMemo(() => ({ servings: prefs.servings }), [prefs.servings]);
  const mealCatalogsPending = mealSuggestionIndexLoad === "idle" || mealSuggestionIndexLoad === "loading"
    || (!mnnmCatalog && mnnmLoad !== "error")
    || (!anchayCatalog && anchayCatalogLoad !== "error")
    || (!cookpadCatalog && cookpadLoad !== "error")
    || (!knorrRecipes && knorrLoad !== "error");
  useEffect(() => {
    if (page !== "ideas" || fridgePlanStep !== "results") return;
    if (mealCatalogsPending) { setMealCalculationLoad("loading"); return; }
    if (mealSuggestionCandidates.length === 0) { setRankedMealSuggestions([]); setMealCalculationLoad("ready"); return; }
    const requestId = ++mealCalculationRequest.current;
    setMealCalculationLoad("loading");
    const worker = new Worker(new URL("./services/mealSuggestions.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (event: MessageEvent<{ requestId: number; suggestions?: MealSuggestion[]; error?: string }>) => {
      if (event.data.requestId !== mealCalculationRequest.current) return;
      if (event.data.error) { console.error("Meal suggestions calculation failed", event.data.error); setMealCalculationLoad("error"); }
      else { setRankedMealSuggestions(event.data.suggestions ?? []); setMealCalculationLoad("ready"); }
      worker.terminate();
    };
    worker.onerror = (event) => {
      console.error("Meal suggestions worker failed", event.message);
      if (requestId === mealCalculationRequest.current) setMealCalculationLoad("error");
      worker.terminate();
    };
    worker.postMessage({ requestId, candidates: mealSuggestionCandidates, stock, preferences: mealSuggestionPreferences, ingredients, intents: fridgeMealIntents, selectedIngredientIds: fridgeIngredientIds, timeChoice: fridgeMealTime, methods: fridgeMealMethods });
    return () => worker.terminate();
  }, [page, fridgePlanStep, mealCatalogsPending, mealSuggestionCandidates, stock, mealSuggestionPreferences, ingredients, fridgeMealIntents, fridgeIngredientIds, fridgeMealTime, fridgeMealMethods]);
  useEffect(() => {
    if (page !== "ideas" || fridgePlanStep !== "results" || mealCalculationLoad !== "ready") return;
    window.requestAnimationFrame(() => mainScrollRef.current?.scrollTo({ top: 0, behavior: "auto" }));
  }, [page, fridgePlanStep, mealCalculationLoad]);
  const pantryMealSuggestions = rankedMealSuggestions.filter((suggestion) => suggestion.recommendation.matchedIngredients.length > 0);
  const choiceMealSuggestions = rankedMealSuggestions.filter((suggestion) => suggestion.recommendation.matchedIngredients.length === 0);
  const mealSourcesPending = page === "ideas" && mealCatalogsPending;
  const mealSourceErrors = [
    ...(mealSuggestionIndexLoad === "error" ? ["chỉ mục công thức"] : []),
    ...(mnnmLoad === "error" ? ["Món Ngon Mỗi Ngày"] : []),
    ...(anchayCatalogLoad === "error" ? ["AnChay"] : []),
    ...(cookpadLoad === "error" ? ["Cookpad"] : []),
    ...(knorrLoad === "error" ? ["Knorr"] : []),
  ];
  const matchesNonMeatFilter = (names: string[]) => names.length > 0 && names.every((name) => {
    const resolved = resolveIngredientId(name, ingredientIndex);
    const category = ingredients.find((ingredient) => ingredient.id === resolved)?.category;
    return !!category && !["Thịt", "Hải sản"].includes(category);
  });
  const isVegetarianEntry = (name: string, names: string[], tags: string[] = []) => {
    const text = canonical(`${name} ${tags.join(" ")} ${names.join(" ")}`).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const explicitlyVegetarian = /(^| )(chay|vegan|vegetarian)( |$)/.test(text);
    const hasKnownAnimalIngredient = names.some((ingredientName) => {
      const resolved = resolveIngredientId(ingredientName, ingredientIndex);
      const category = ingredients.find((ingredient) => ingredient.id === resolved)?.category;
      return category === "Thịt" || category === "Hải sản";
    });
    if (hasKnownAnimalIngredient) return false;
    if (explicitlyVegetarian) return true;
    return matchesNonMeatFilter(names);
  };
  const lunarCalendarYear = lunarCalendarMonth.getFullYear();
  const lunarCalendarMonthIndex = lunarCalendarMonth.getMonth();
  const lunarCalendarMonthLabel = new Intl.DateTimeFormat("vi-VN", { month: "long", year: "numeric" }).format(lunarCalendarMonth);
  const lunarTodayKey = localDateKey(clockNow);
  const tomorrow = new Date(clockNow.getFullYear(), clockNow.getMonth(), clockNow.getDate() + 1, 12);
  const tomorrowLunar = solarToVietnameseLunar(tomorrow);
  const tomorrowInfo = lunarDayInfo(tomorrowLunar);
  const todayLunarInfo = lunarDayInfo(solarToVietnameseLunar(clockNow));
  const exploreVegetarianOnly = Boolean(todayLunarInfo || tomorrowInfo);
  const exploreDateKey = localDateKey(clockNow);
  const previousDayExploreIds = useMemo(() => {
    const record = readExploreDailySeen();
    return new Set(record && record.date !== exploreDateKey ? record.ids : []);
  }, [exploreDateKey]);
  const lunarCalendarCells = useMemo(() => {
    const daysInMonth = new Date(lunarCalendarYear, lunarCalendarMonthIndex + 1, 0).getDate();
    const leadingDays = (new Date(lunarCalendarYear, lunarCalendarMonthIndex, 1).getDay() + 6) % 7;
    return Array.from({ length: 42 }, (_, index) => {
      const day = index - leadingDays + 1;
      if (day < 1 || day > daysInMonth) return null;
      const date = new Date(lunarCalendarYear, lunarCalendarMonthIndex, day, 12);
      const lunar = solarToVietnameseLunar(date);
      const nextDate = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1, 12);
      const nextLunar = solarToVietnameseLunar(nextDate);
      const monthLength = nextLunar.month !== lunar.month || nextLunar.year !== lunar.year || nextLunar.leapMonth !== lunar.leapMonth ? lunar.day : undefined;
      return { date, key: localDateKey(date), lunar, monthLength };
    });
  }, [lunarCalendarYear, lunarCalendarMonthIndex]);
  const filteredRecommendationsByCategory = useMemo(() => {
    const filterCategory = (category: "ready" | "substitution" | "almost" | "use_soon" | "discover") => uniqueRecommendationsByRecipeTitle(filterRecommendationList(recommendationsByCategory[category], recipeById, {
      query: libraryQuery,
      category: libraryCategory === "Tất cả" ? "" : libraryCategory,
      source: librarySourceFilter,
      match: recommendationMatchFilter,
      matchedOnly: recommendationMatchedOnly,
      quickOnly: libraryQuickOnly,
      status: libraryStatus === "Tất cả" ? "all" : libraryStatus as "full_recipe" | "ingredients_only" | "catalog_only",
    }).filter((item) => {
      if (!libraryDiet) return true;
      const recipe = recipeById.get(item.recipeId);
      return Boolean(recipe && matchesNonMeatFilter(recipe.ingredients.filter((ingredient) => !ingredient.optional).map((ingredient) => ingredient.sourceName ?? nameFor(ingredient.ingredientId))));
    }).sort((a, b) => {
      const priority = (id: string) => { const title = recipeById.get(id)?.source.title; return title === "Món Ngon Mỗi Ngày" ? 0 : title === "Knorr Việt Nam" ? 1 : 2; };
      return b.matchPercentage - a.matchPercentage || b.matchedIngredients.length - a.matchedIngredients.length || b.score - a.score || priority(a.recipeId) - priority(b.recipeId);
    }), (item) => recipeById.get(item.recipeId)?.name ?? "");
    return {
      ready: filterCategory("ready"),
      substitution: filterCategory("substitution"),
      almost: filterCategory("almost"),
      use_soon: filterCategory("use_soon"),
      discover: filterCategory("discover"),
    };
  }, [recommendationsByCategory, recipeById, libraryQuery, libraryCategory, librarySourceFilter, libraryDiet, libraryQuickOnly, libraryStatus, recommendationMatchFilter, recommendationMatchedOnly, ingredientIndex]);
  const fridgePlanRecommendationsByCategory = filteredRecommendationsByCategory;
  useEffect(() => {
    if (!fridgeAutoTabPending || page !== "fridge" || fridgePlanStep !== "results") return;
    const next = (["ready", "substitution", "use_soon", "almost"] as const).find((category) => fridgePlanRecommendationsByCategory[category].length > 0) ?? (!stock.length && fridgePlanRecommendationsByCategory.discover.length ? "discover" : undefined);
    if (next) setTab(next);
    setFridgeAutoTabPending(false);
  }, [fridgeAutoTabPending, page, fridgePlanStep, fridgePlanRecommendationsByCategory, stock.length]);
  useEffect(() => { setRecommendationLimit(RECOMMENDATION_PAGE_SIZE); }, [tab, fridgePlanFilter, libraryQuery, libraryCategory, librarySourceFilter, recommendationMatchFilter, recommendationMatchedOnly, stock]);
  useEffect(() => {
    if (page !== "fridge") return;
    const row = document.querySelector<HTMLElement>(".fridge-recommendation-tabs");
    const selected = row?.querySelector<HTMLElement>("[aria-selected='true']");
    if (!row || !selected) return;
    const rowRect = row.getBoundingClientRect();
    const selectedRect = selected.getBoundingClientRect();
    const left = row.scrollLeft + selectedRect.left - rowRect.left - Math.max(0, (row.clientWidth - selectedRect.width) / 2);
    row.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [page, tab]);
  useEffect(() => {
    if (page !== "fridge" || fridgePlanStep !== "results") return;
    const frame = window.requestAnimationFrame(() => document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" }));
    return () => window.cancelAnimationFrame(frame);
  }, [page, fridgePlanStep]);
  const recentRecipeIds = useMemo(() => visibleRecentRecipes(history, new Set(recipeById.keys())), [history, recipeById]);
  const cookedRecipes = useMemo(() => {
    const snapshots = new Map(cookedRecipeRecords.map((record) => [record.id, record.recipe]));
    const orderedIds = [...new Set([...cooked, ...cookedRecipeRecords.map((record) => record.id)])];
    return orderedIds.map((id) => snapshots.get(id) ?? recipeById.get(id)).filter((recipe): recipe is Recipe => Boolean(recipe));
  }, [cooked, cookedRecipeRecords, recipeById]);
  const filteredSavedRecipes = useMemo(() => favorites.map((id) => recipeById.get(id)).filter((recipe): recipe is Recipe => Boolean(recipe)).filter((recipe) => {
    const matchesQuery = canonical(`${recipe.name} ${recipe.ingredients.map((item) => item.sourceName ?? nameFor(item.ingredientId)).join(" ")}`).includes(canonical(savedQuery));
    const matchedCount = recipe.required.filter((id) => ids.has(id)).length;
    const isReadyByName = recipe.required.length > 0 && matchedCount === recipe.required.length;
    return matchesQuery && (savedFilter === "all" || (savedFilter === "ready" ? isReadyByName : !isReadyByName));
  }), [favorites, recipeById, savedQuery, savedFilter, ids]);
  const savedReadyCount = useMemo(() => favorites.map((id) => recipeById.get(id)).filter((recipe): recipe is Recipe => Boolean(recipe)).filter((recipe) => recipe.required.length > 0 && recipe.required.every((id) => ids.has(id))).length, [favorites, recipeById, ids]);
  const sourceFeatureRecipes: Recipe[] = [];
  const homeFeatureSourcesReady = (mnnmCatalog !== null || mnnmLoad === "error")
    && (knorrRecipes !== null || knorrLoad === "error")
    && (cookpadCatalog !== null || cookpadLoad === "error")
    && anchayCatalog !== null;
  const homeFeatureRecipes = useMemo(() => {
    const allCandidates = [...new Map([
      ...sourceFeatureRecipes,
      ...recipeById.values(),
      ...(mnnmCatalog ?? []).filter((item) => item.has_instructions).map((item) => mnnmRecipeFor(item)),
      ...previewRecommendations.map((item) => recipeById.get(item.recipeId)).filter((recipe): recipe is Recipe => Boolean(recipe)),
      ...favorites.map((id) => recipeById.get(id)).filter((recipe): recipe is Recipe => Boolean(recipe)),
      ...recentRecipeIds.map((id) => recipeById.get(id)).filter((recipe): recipe is Recipe => Boolean(recipe)),
      ...allLibraryRecipes,
    ].filter((recipe) => recipe.steps.length > 0 || (recipe.dataStatus === "full_recipe" && ["Món Ngon Mỗi Ngày", "AnChay"].includes(recipe.source.title)) || (recipe.source.title === "Cookpad" && recipe.dataStatus === "catalog_only")).map((recipe) => [recipe.id, recipe])).values()];
    const canonicalCandidates = new Map<string, Recipe>();
    for (const recipe of allCandidates) {
      const key = canonical(recipe.name);
      if (key && !canonicalCandidates.has(key)) canonicalCandidates.set(key, recipe);
    }
    const recommended = stock.length ? previewRecommendations.map((item) => recipeById.get(item.recipeId)).filter((recipe): recipe is Recipe => Boolean(recipe)) : [];
    const recommendedNames = new Set(recommended.map((recipe) => canonical(recipe.name)));
    const remaining = [...canonicalCandidates.values()].filter((recipe) => !recommendedNames.has(canonical(recipe.name)));
    const shuffled = (items: Recipe[]) => items.map((recipe) => ({ recipe, rank: Math.random() })).sort((a, b) => b.rank - a.rank).map(({ recipe }) => recipe).slice(0, 24);
    const sourceBuckets = [
      shuffled(remaining.filter((recipe) => recipe.source.title === "Món Ngon Mỗi Ngày")),
      shuffled(remaining.filter((recipe) => recipe.source.title === "Knorr Việt Nam")),
      shuffled(remaining.filter((recipe) => recipe.source.title === "Cookpad")),
      shuffled(remaining.filter((recipe) => recipe.source.title === "AnChay")),
      shuffled(remaining.filter((recipe) => !["Món Ngon Mỗi Ngày", "Knorr Việt Nam", "Cookpad", "AnChay"].includes(recipe.source.title))),
    ];
    const balanced: Recipe[] = [];
    for (let index = 0; sourceBuckets.some((bucket) => index < bucket.length); index += 1) {
      sourceBuckets.forEach((bucket) => { if (bucket[index]) balanced.push(bucket[index]); });
    }
    return [...recommended, ...balanced];
  }, [previewRecommendations, recipeById, favorites, recentRecipeIds, allLibraryRecipes, mnnmCatalog, sourceFeatureRecipes, knorrRecipes, cookpadCatalog, stock.length]);
  const homeFeatureOptions = homeFeatureRecipes;
  const homeFeatureOptionIndex = homeFeatureOptions.length ? homeFeatureIndex % homeFeatureOptions.length : 0;
  useEffect(() => {
    if (page !== "home") {
      homeWasActiveRef.current = false;
      return;
    }
    if (homeWasActiveRef.current || !homeFeatureSourcesReady || homeFeatureOptions.length === 0) return;
    homeWasActiveRef.current = true;
    try {
      homeFeatureLastIdRef.current = localStorage.getItem("naudaidi-home-feature-last-id");
    } catch {
      homeFeatureLastIdRef.current = null;
    }
    const eligible = homeFeatureOptions.map((recipe, index) => ({ recipe, index })).filter(({ recipe }) => recipe.id !== homeFeatureLastIdRef.current);
    const options = eligible.length ? eligible : homeFeatureOptions.map((recipe, index) => ({ recipe, index }));
    const selected = options[Math.floor(Math.random() * options.length)];
    setHomeFeatureIndex(selected.index);
    homeFeatureLastIdRef.current = selected.recipe.id;
    try {
      localStorage.setItem("naudaidi-home-feature-last-id", selected.recipe.id);
    } catch {
      // Random selection still works when browser storage is unavailable.
    }
  }, [page, homeFeatureSourcesReady, homeFeatureOptions]);
  const shuffleHomeFeature = () => {
    if (homeFeatureShufflePending || homeFeatureOptions.length < 2) return;
    if (!homeFeatureSourcesReady) {
      setHomeFeatureShufflePending(true);
      return;
    }
    const randomIndex = Math.floor(Math.random() * (homeFeatureOptions.length - 1));
    const nextIndex = randomIndex >= homeFeatureOptionIndex ? randomIndex + 1 : randomIndex;
    setHomeFeatureIndex(nextIndex);
    homeFeatureLastIdRef.current = homeFeatureOptions[nextIndex].id;
    try { localStorage.setItem("naudaidi-home-feature-last-id", homeFeatureOptions[nextIndex].id); } catch { /* Ignore unavailable storage. */ }
  };
  const shuffleHomeFeatureRef = useRef(shuffleHomeFeature);
  shuffleHomeFeatureRef.current = shuffleHomeFeature;
  useEffect(() => {
    if (page !== "home") return;
    const interval = window.setInterval(() => shuffleHomeFeatureRef.current(), 60_000);
    return () => window.clearInterval(interval);
  }, [page]);
  useEffect(() => {
    if (!homeFeatureShufflePending || !homeFeatureSourcesReady) return;
    if (homeFeatureOptions.length > 1) {
      const randomIndex = Math.floor(Math.random() * (homeFeatureOptions.length - 1));
      const nextIndex = randomIndex >= homeFeatureOptionIndex ? randomIndex + 1 : randomIndex;
      setHomeFeatureIndex(nextIndex);
      homeFeatureLastIdRef.current = homeFeatureOptions[nextIndex].id;
      try { localStorage.setItem("naudaidi-home-feature-last-id", homeFeatureOptions[nextIndex].id); } catch { /* Ignore unavailable storage. */ }
    }
    setHomeFeatureShufflePending(false);
  }, [homeFeatureShufflePending, homeFeatureSourcesReady, homeFeatureOptions.length, homeFeatureOptionIndex]);
  const homeFeaturedRecipe = homeFeatureOptions[homeFeatureOptionIndex] ?? null;
  const homeFeaturedImage = homeFeaturedRecipe ? recipeImageFor(homeFeaturedRecipe.id) : undefined;
  const homeFeatureHasImage = Boolean(homeFeaturedImage || homeFeaturedRecipe?.imageUrl);
  const homeFeatureDescription = homeFeaturedRecipe?.description
    ?.replace(/(?:cùng\s+)?(?:Món Ngon Mỗi Ngày|Knorr Việt Nam|Knorr|MNMN)/gi, "")
    .replace(/\s+\./g, ".")
    .replace(/\s{2,}/g, " ")
    .trim();
  const homeMealCandidates = useMemo(() => {
    const preferred = previewRecommendations.map((item) => recipeById.get(item.recipeId)).filter((recipe): recipe is Recipe => Boolean(recipe));
    const sourceCatalogRecipes = [...(mnnmCatalog ?? []).filter((item) => item.has_instructions).map((item) => mnnmRecipeFor(item)), ...mnnmRecent.filter((item) => item.has_instructions).map((item) => mnnmRecipeFor(item)), ...anchayRecipeCards.filter((recipe) => recipe.dataStatus === "full_recipe")];
    const knorrCandidates = knorrRecipes ?? knorrHomeRecipes ?? [];
    const pool = [...new Map([...preferred, ...sourceCatalogRecipes, ...knorrCandidates, ...allLibraryRecipes]
      .filter((recipe) => (recipe.steps.length > 0 || (["Món Ngon Mỗi Ngày", "AnChay"].includes(recipe.source.title) && recipe.dataStatus === "full_recipe")) && recipe.id !== homeFeaturedRecipe?.id)
      .map((recipe) => [recipe.id, recipe])).values()];
    const byNewest = (a: Recipe, b: Recipe) => (Date.parse(b.publishedAt ?? "") || 0) - (Date.parse(a.publishedAt ?? "") || 0) || a.name.localeCompare(b.name, "vi");
    const mnnmPriority = pool.filter((recipe) => recipe.source.title === "Món Ngon Mỗi Ngày").sort(byNewest);
    const knorrPriority = pool.filter((recipe) => recipe.source.title === "Knorr Việt Nam").sort(byNewest);
    const otherRecipes = pool.filter((recipe) => !["Món Ngon Mỗi Ngày", "Knorr Việt Nam"].includes(recipe.source.title));
    const prioritizedSources: Recipe[] = [];
    for (let index = 0; index < Math.max(mnnmPriority.length, knorrPriority.length); index += 1) {
      if (mnnmPriority[index]) prioritizedSources.push(mnnmPriority[index]);
      if (knorrPriority[index]) prioritizedSources.push(knorrPriority[index]);
    }
    pool.splice(0, pool.length, ...prioritizedSources, ...otherRecipes);
    if (isAfternoonSnackTime) {
      const snackPool = pool.filter((recipe) => recipe.category === "Món ăn nhẹ" || recipe.tags.some((tag) => /ăn vặt|món nhậu|ăn chơi|lai rai/i.test(tag)));
      if (snackPool.length) {
        const start = homeMealIndex % snackPool.length;
        return Array.from({ length: Math.min(3, snackPool.length) }, (_, index) => snackPool[(start + index) % snackPool.length]);
      }
    }
    const isSoup = (recipe: Recipe) => /^(canh|súp)\b/i.test(recipe.name);
    const recipeIngredientCategory = (recipe: Recipe, id: string) => {
      const recipeIngredient = recipe.ingredients.find((entry) => entry.ingredientId === id);
      const canonicalId = ingredientIndex.byId.has(id) ? id : resolveIngredientId(recipeIngredient?.sourceName ?? id, ingredientIndex);
      return ingredients.find((entry) => entry.id === canonicalId)?.category;
    };
    const recipeCanonicalIngredientId = (recipe: Recipe, id: string) => ingredientIndex.byId.has(id) ? id : resolveIngredientId(recipe.ingredients.find((entry) => entry.ingredientId === id)?.sourceName ?? id, ingredientIndex) ?? id;
    const heroProteins = new Set((homeFeaturedRecipe?.required ?? []).filter((id) => ["Thịt", "Hải sản", "Trứng"].includes(recipeIngredientCategory(homeFeaturedRecipe!, id) ?? "")).map((id) => recipeCanonicalIngredientId(homeFeaturedRecipe!, id)));
    const sharesHeroProtein = (recipe: Recipe) => recipe.required.some((id) => heroProteins.has(recipeCanonicalIngredientId(recipe, id)));
    const hasMainProtein = (recipe: Recipe) => recipe.required.some((id) => ["Thịt", "Hải sản", "Trứng"].includes(recipeIngredientCategory(recipe, id) ?? ""));
    const sections = [
      pool.filter((recipe) => recipe.category === "Món chính" && !isSoup(recipe) && !sharesHeroProtein(recipe)),
      pool.filter(isSoup),
      pool.filter((recipe) => recipe.category === "Món xào" && !hasMainProtein(recipe)),
    ];
    const diversifyMainDishes = (recipes: Recipe[]) => {
      const proteinGroup = (recipe: Recipe) => {
        const text = normalizeVietnamese(`${recipe.name} ${recipe.ingredients.map((item) => item.sourceName ?? item.ingredientId).join(" ")}`);
        if (/bo\b|bo xay|bo vien|bo luc lac/.test(text)) return "beef";
        if (/ga\b|vit\b|ngan\b/.test(text)) return "poultry";
        if (/ca\b|tom\b|muc\b|ngheu\b|oc\b|cua\b|hai san/.test(text)) return "seafood";
        if (/heo|lon|ba roi|ba chi|suon|gio heo|cha lua/.test(text)) return "pork";
        if (/trung/.test(text)) return "egg";
        return "other";
      };
      const groups = new Map<string, Recipe[]>();
      recipes.forEach((recipe) => groups.set(proteinGroup(recipe), [...(groups.get(proteinGroup(recipe)) ?? []), recipe]));
      const order = ["beef", "poultry", "seafood", "egg", "other", "pork"];
      const diversified: Recipe[] = [];
      for (let index = 0; diversified.length < recipes.length; index += 1) {
        order.forEach((group) => { const candidate = groups.get(group)?.[index]; if (candidate) diversified.push(candidate); });
      }
      return diversified;
    };
    sections[0] = diversifyMainDishes(sections[0]);
    const picked = sections.map((section) => section.length ? section[homeMealIndex % section.length] : undefined).filter((recipe): recipe is Recipe => Boolean(recipe));
    if (picked.length === 3 && new Set(picked.map((recipe) => recipe.id)).size === 3) return picked;
    const fallback = [...picked, ...pool.filter((recipe) => !picked.some((selected) => selected.id === recipe.id))];
    return fallback.slice(0, Math.min(3, pool.length));
  }, [previewRecommendations, recipeById, homeMealIndex, homeFeaturedRecipe, mnnmCatalog, mnnmRecent, knorrRecipes, knorrHomeRecipes, allLibraryRecipes, anchayRecipeCards, ingredientIndex, isAfternoonSnackTime]);
  const recommendationName = (recipe: Recipe, id: string) => {
    const known = ingredients.find((ingredient) => ingredient.id === id);
    if (known) return known.name;
    return recipe.ingredients.find((item) => (resolveIngredientId(item.sourceName ?? item.ingredientId, ingredientIndex) ?? `custom:${normalizeVietnamese(item.sourceName ?? item.ingredientId)}`) === id)?.sourceName ?? id.replace(/^custom:/, "");
  };
  const quickPickerGroups = [
    { label: "Rau củ quả", ids: ["bean-sprout", "spinach", "rau-lan", "water-spinach", "potato", "tomato", "pumpkin", "winter-melon", "luffa", "okra", "bottle-gourd", "cucumber", "bok-choy", "cabbage", "carrot", "green-beans", "chayote", "eggplant", "corn", "lettuce", "scallion", "garlic", "onion", "mushroom"] },
    { label: "Thịt, cá & trứng", ids: ["egg", "quail-egg", "chicken", "pork", "beef", "shrimp", "fish", "fish-ball", "ha-cao", "cha-lua", "lap-xuong", "nem-chua-ran", "cha-gio", "tofu"] },
    { label: "Tinh bột", ids: ["rice", "noodle", "vermicelli", "glass-noodle", "nui", "hu-tieu", "fresh-noodle", "pho-noodle", "bread"] },
  ].map((group) => ({ ...group, items: group.ids.map((id) => ingredients.find((item) => item.id === id)).filter((item): item is (typeof ingredients)[number] => Boolean(item)) }));
  const ingredientSearchEntries = useMemo(() => ingredients.map((item) => {
    const nameKey = ingredientSearchKey(item.name);
    const aliasKeys = item.aliases.map(ingredientSearchKey);
    return { item, nameKey, aliasKeys, searchText: [nameKey, ...aliasKeys].join(" ") };
  }), [ingredientCatalogVersion]);
  const quickMealIngredientOptions = ["egg", "chicken", "pork", "beef", "duck", "quail", "shrimp", "fish", "squid", "crab", "clams", "tofu", "tomato", "carrot", "mushroom"]
    .map((id) => ingredients.find((item) => item.id === id)).filter((item): item is Ingredient => Boolean(item));
  const selectedMealIntentLabels = mealIntentOptions.filter((option) => fridgeMealIntents.includes(option.id)).map((option) => option.label);
  const selectedMealProteinLabels = quickMealIngredientOptions.filter((item) => fridgeIngredientIds.includes(item.id)).map((item) => item.name);
  const selectedMealMethodLabels = mealMethodOptions.filter((option) => fridgeMealMethods.includes(option.id)).map((option) => option.label);
  const visibleMealMethodOptions = methodsForMealIntents(fridgeMealIntents);
  const currentMealWizardSteps = mealWizardSteps(fridgeMealIntents);
  const isNoodleFormStep = fridgeMealIntents.length === 1 && fridgeMealIntents[0] === "noodles";
  const mealMethodQuestionTitle = fridgeMealIntents.length === 1 && fridgeMealIntents[0] === "noodles"
    ? "Bạn muốn bún / mì / phở dạng nước hay khô?"
    : fridgeMealIntents.length === 1 && fridgeMealIntents[0] === "rice-side"
      ? "Món cơm nhà, bạn thích chế biến kiểu nào?"
      : "Bạn muốn nhóm món đã chọn được nấu kiểu nào?";
  const mealMethodQuestionNote = fridgeMealIntents.length === 1 && fridgeMealIntents[0] === "noodles"
    ? "Chọn món nước hoặc món khô. Công thức thiếu phân loại dạng món vẫn được giữ trong gợi ý thêm."
    : visibleMealMethodOptions.length
      ? "Các lựa chọn thay đổi theo nhóm món bạn vừa chọn; có thể chọn nhiều cách nấu."
      : "Nhóm món này chưa có nhãn cách nấu đủ rõ trong thư viện; bỏ qua để app tự chọn.";
  const mealFlowContext = fridgePlanStep === "protein" ? selectedMealIntentLabels
    : fridgePlanStep === "method" ? [...selectedMealIntentLabels, ...selectedMealProteinLabels]
      : fridgePlanStep === "time" ? [...selectedMealIntentLabels, ...selectedMealProteinLabels, ...selectedMealMethodLabels] : [];
  const searchKey = ingredientSearchKey(deferredIngredientQuery);
  const searchItems = useMemo(() => {
    if (!searchKey) return [];
    const ranked: { item: Ingredient; score: number }[] = [];
    for (const entry of ingredientSearchEntries) {
      if (ids.has(entry.item.id) || !entry.searchText.includes(searchKey)) continue;
      const score = entry.nameKey === searchKey ? 0
        : entry.nameKey.startsWith(searchKey) ? 1
          : entry.aliasKeys.some((alias) => alias === searchKey) ? 2
            : entry.aliasKeys.some((alias) => alias.startsWith(searchKey)) ? 3
              : 4;
      const position = ranked.findIndex((candidate) => score < candidate.score);
      if (position >= 0) ranked.splice(position, 0, { item: entry.item, score });
      else if (ranked.length < 5) ranked.push({ item: entry.item, score });
      if (ranked.length > 5) ranked.pop();
    }
    return ranked.map(({ item }) => item);
  }, [ingredientSearchEntries, ids, searchKey]);
  function add(id: string) {
    setUndoRemovedStock(null);
    const ingredient = ingredients.find((item) => item.id === id);
    const name = ingredient?.name ?? id.replace(/^custom-/, "").replace(/-/g, " ");
    const alreadyAdded = stock.some((item) => {
      if (item.id === id) return true;
      const stockName = item.name ?? (item.id.startsWith("custom-") ? item.id.slice(7).replace(/-/g, " ") : item.id);
      return resolveIngredientId(stockName, ingredientIndex) === id;
    });
    if (!alreadyAdded) {
      setStock((items) => [...items, { id, quantity: "1", unit: ingredient?.defaultUnit ?? "phần", fresh: "fresh", expiresAt: "", frozen: false }]);
      setPickerMessage(`Đã thêm ${name} vào tủ lạnh.`);
      setPickerUndoId(id);
      showToast(`Đã thêm ${name} vào tủ lạnh.`);
    } else {
      setPickerMessage(`${name} đã có trong tủ lạnh.`);
      setPickerUndoId("");
    }
    setQuery("");
  }
  function addCustom() {
    setUndoRemovedStock(null);
    const name = query.trim();
    if (!name) return;
    const knownIngredientId = resolveIngredientId(name, ingredientIndex);
    if (knownIngredientId) {
      add(knownIngredientId);
      return;
    }
    const id = "custom-" + canonical(name).replace(/[^a-z0-9]+/g, "-");
    const alreadyAdded = stock.some((item) => item.id === id);
    if (!alreadyAdded) {
      setStock((s) => [
        ...s,
        { id, name, quantity: "1", unit: "phần", fresh: "fresh", expiresAt: "", frozen: false },
      ]);
      setPickerMessage(`Đã thêm ${name} vào tủ lạnh.`);
      setPickerUndoId(id);
      showToast(`Đã thêm ${name} vào tủ lạnh.`);
    } else {
      setPickerMessage(`${name} đã có trong tủ lạnh.`);
      setPickerUndoId("");
    }
    setQuery("");
  }
  const isAppStorageKey = isDeviceBackupStorageKey;
  const isValidBackupStorageValue = (key: string, value: unknown) => {
    const isStringArray = Array.isArray(value) && value.every((item) => typeof item === "string");
    if (key === "fridge-stock") return Array.isArray(value) && value.every((row) => row && typeof row.id === "string" && (row.name === undefined || typeof row.name === "string") && typeof row.quantity === "string" && typeof row.unit === "string" && ["fresh", "soon", "urgent", "spoiled"].includes(row.fresh) && (row.frozen === undefined || typeof row.frozen === "boolean") && (row.storageLocation === undefined || ["fridge", "freezer", "pantry"].includes(row.storageLocation)) && (!row.expiresAt || isValidDateOnly(row.expiresAt)));
    if (["fridge-favorites", "fridge-history", "fridge-cooked"].includes(key)) return isStringArray;
    if (key === "fresh-shopping-list") return Array.isArray(value) && value.every((row) => row && typeof row.id === "string" && typeof row.name === "string" && typeof row.quantity === "string" && typeof row.unit === "string" && typeof row.checked === "boolean" && (row.recipeId === undefined || typeof row.recipeId === "string"));
    if (key === "fridge-cooked-recipes") return Array.isArray(value) && value.every((row) => row && typeof row.id === "string" && typeof row.cookedAt === "string" && row.recipe && row.recipe.id === row.id && typeof row.recipe.name === "string");
    if (key === "fridge-saved-videos") return Array.isArray(value) && value.every((row) => row && typeof row.id === "string" && typeof row.note === "string" && typeof row.savedAt === "string" && Number.isFinite(Date.parse(row.savedAt)) && parseSupportedVideoUrl(row.url)?.platform === row.platform);
    if (key === "fridge-prefs") {
      if (!value || typeof value !== "object" || Array.isArray(value)) return false;
      const preferences = value as Record<string, unknown>;
      return Number.isInteger(Number(preferences.servings)) && Number(preferences.servings) >= 1 && Number(preferences.servings) <= 12;
    }
    if (key === "fresh-cook-sound" || key === "fresh-cook-vibration") return typeof value === "boolean";
    if (key === "fresh-storage-version") return Number.isInteger(value) && Number(value) >= 0;
    if (key === "naudaidi-home-feature-last-id") return typeof value === "string";
    if (key === EXPLORE_DAILY_SEEN_KEY) {
      if (!value || typeof value !== "object" || Array.isArray(value)) return false;
      const seen = value as Record<string, unknown>;
      return typeof seen.date === "string" && Array.isArray(seen.ids) && seen.ids.every((item) => typeof item === "string");
    }
    if (key === "fresh-active-cook-session") {
      if (!value || typeof value !== "object" || Array.isArray(value)) return false;
      const session = value as Record<string, unknown>;
      const recipe = session.recipe;
      if (!recipe || typeof recipe !== "object" || Array.isArray(recipe)) return false;
      const storedRecipe = recipe as Record<string, unknown>;
      return typeof storedRecipe.id === "string" && Array.isArray(storedRecipe.steps) && storedRecipe.steps.every((step) => Boolean(step && typeof step === "object" && "instruction" in step && typeof step.instruction === "string")) && Number.isInteger(session.step) && Array.isArray(session.done) && (session.timerSeconds === null || Number.isFinite(session.timerSeconds)) && (session.timerDeadline === null || Number.isFinite(session.timerDeadline)) && typeof session.timerRunning === "boolean";
    }
    return false;
  };
  function exportDeviceBackup() {
    try {
      const entries = Object.keys(localStorage).filter(isAppStorageKey).sort().flatMap((key) => {
        const raw = localStorage.getItem(key);
        if (raw === null) return [];
        try { return [[key, JSON.parse(raw)] as const]; } catch { return []; }
      });
      const blob = new Blob([JSON.stringify({ app: "Nấu Đại Đi", schemaVersion: 1, exportedAt: new Date().toISOString(), entries }, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `nau-dai-sao-luu-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setBackupMessage(`Đã tạo bản sao lưu gồm ${entries.length} mục dữ liệu trên thiết bị.`);
    } catch {
      setBackupMessage("Không thể tạo bản sao lưu trên thiết bị này.");
    }
  }
  async function importDeviceBackup(file?: File) {
    if (!file) return;
    try {
      const backup: unknown = JSON.parse(await file.text());
      if (!backup || typeof backup !== "object" || !("app" in backup) || !("schemaVersion" in backup) || !("entries" in backup)) throw new Error("invalid");
      const record = backup as { app: unknown; schemaVersion: unknown; entries: unknown };
      if (record.app !== "Nấu Đại Đi" || record.schemaVersion !== 1 || !Array.isArray(record.entries) || !record.entries.every((entry) => Array.isArray(entry) && entry.length === 2 && typeof entry[0] === "string" && isAppStorageKey(entry[0]))) throw new Error("invalid");
      if (!record.entries.length) throw new Error("empty backup");
      if (!record.entries.every(([key, value]) => isValidBackupStorageValue(key, value))) throw new Error("invalid");
      const contentKeys = new Set(["fridge-stock", "fridge-favorites", "fridge-history", "fridge-cooked", "fridge-cooked-recipes", "fridge-saved-videos", "fresh-shopping-list"]);
      const hasMeaningfulContent = (entries: [string, unknown][]) => entries.some(([key, value]) => contentKeys.has(key) && Array.isArray(value) && value.length > 0)
        || entries.some(([key, value]) => {
          if (key !== "fridge-prefs" || !value || typeof value !== "object" || Array.isArray(value)) return false;
          const preferences = value as Record<string, unknown>;
          return Number(preferences.servings) !== 2;
        })
        || entries.some(([key, value]) => key === "fresh-active-cook-session" && Boolean(value && typeof value === "object" && (value as Record<string, unknown>).recipe));
      const currentEntries: [string, unknown][] = Object.keys(localStorage).filter(isAppStorageKey).flatMap((key) => {
        try { const raw = localStorage.getItem(key); return raw === null ? [] : [[key, JSON.parse(raw)] as [string, unknown]]; } catch { return []; }
      });
      if (hasMeaningfulContent(currentEntries) && !hasMeaningfulContent(record.entries as [string, unknown][])) throw new Error("empty backup");
      if (!window.confirm("Nhập bản sao lưu sẽ thay thế dữ liệu Nấu Đại Đi đang lưu trên trình duyệt này. Bạn có muốn tiếp tục không?")) return;
      replaceAppStorageFromBackup(localStorage, record.entries as [string, unknown][], isAppStorageKey);
      setBackupMessage("Đã nhập bản sao lưu. Đang tải lại ứng dụng để áp dụng dữ liệu.");
      window.setTimeout(() => window.location.reload(), 350);
    } catch (error) {
      setBackupMessage(error instanceof Error && error.message.includes("empty backup")
        ? "Bản sao lưu không có dữ liệu để thay thế. Dữ liệu hiện tại vẫn được giữ nguyên."
        : error instanceof Error && error.message.includes("rollback was incomplete")
          ? "Không thể nhập và không xác minh được việc khôi phục dữ liệu cũ. Hãy đóng tab khác và xuất bản sao lưu ngay."
          : error instanceof Error && error.message !== "invalid"
            ? "Không thể ghi bản sao lưu. Dữ liệu hiện tại đã được khôi phục."
            : "Tệp không đúng định dạng hoặc dữ liệu không hợp lệ. Dữ liệu hiện tại vẫn được giữ nguyên.");
    } finally {
      if (backupFileRef.current) backupFileRef.current.value = "";
    }
  }
  function loadCookpadDetail(item: CookpadCatalogItem, requestId: number) {
    if (!item.detail_url) return;
    const apply = (detail: Omit<CookpadCatalogItem, "id" | "name" | "source_url" | "author" | "has_detail" | "detail_url">) => {
      if (sourceDetailRequest.current !== requestId) return;
      setModal(cookpadRecipeFor({ ...item, ...detail, id: item.id, name: item.name, source_url: item.source_url, author: item.author, image_url: detail.image_url ?? item.image_url }));
      setCookpadDetailLoad("ready");
    };
    const cached = cookpadDetailCache.get(item.id);
    if (cached) { apply(cached); return; }
    setCookpadDetailLoad("loading");
    fetch(item.detail_url)
      .then((response) => { if (!response.ok) throw new Error(`Cookpad detail unavailable (${response.status})`); return response.json(); })
      .then((data: Omit<CookpadCatalogItem, "name" | "source_url" | "author" | "has_detail" | "detail_url">) => {
        if (data.id !== item.id || !Array.isArray(data.ingredients) || !Array.isArray(data.instructions)) throw new Error("Cookpad detail validation failed");
        const detail = Object.fromEntries(Object.entries(data).filter(([key]) => key !== "id")) as Omit<CookpadCatalogItem, "id" | "name" | "source_url" | "author" | "has_detail" | "detail_url">;
        cookpadDetailCache.set(item.id, detail);
        apply(detail);
      })
      .catch(() => { if (sourceDetailRequest.current === requestId) setCookpadDetailLoad("error"); });
  }
  function retryCookpadDetail() {
    if (!modal || modal.source.title !== "Cookpad") return;
    const item = cookpadCatalog?.find((entry) => entry.id === modal.id);
    if (item?.detail_url) loadCookpadDetail(item, ++sourceDetailRequest.current);
  }
  function openAnchayRecipe(item: AnchayCatalogItem, preserveVariantGroup = false) {
    pushRecipeModalHistory();
    if (!preserveVariantGroup) setActiveLibraryResultGroup(null);
    const requestId = ++sourceDetailRequest.current;
    setSelectedServingSourceId("");
    setMnnmRecipeSelection(null);
    setMnnmRecipeDetail(null);
    setMnnmDetailLoad("idle");
    setAnchayRecipeSelection(item);
    setAnchayRecipeDetail(null);
    setAnchayDetailLoad("loading");
    setSourceCatalogDetail(null);
    setSourceRecipeDetail(null);
    setModal(anchayRecipeFor(item));
    setDone([]);
    setHistory((items) => recordRecentRecipe(items, item.id));
    loadAnchayRecipeDetail(item).then((detail) => {
      if (sourceDetailRequest.current !== requestId) return;
      setAnchayRecipeDetail(detail);
      setAnchayDetailLoad("idle");
      setModal(anchayRecipeFor(item, detail));
    }).catch(() => {
      if (sourceDetailRequest.current === requestId) setAnchayDetailLoad("error");
    });
  }
  function openRecipe(r: Recipe, preserveVariantGroup = false) {
    if (r.source.title === "AnChay") {
      const item = anchayCatalog?.find((entry) => entry.id === r.id);
      if (item) { openAnchayRecipe(item, preserveVariantGroup); return; }
    }
    if (r.source.title === "Món Ngon Mỗi Ngày") {
      const item = mnnmCatalog?.find((entry) => entry.id === r.id) ?? mnnmRecent.find((entry) => entry.id === r.id);
      if (item) { openMnnmRecipe(item, preserveVariantGroup); return; }
    }
    pushRecipeModalHistory();
    if (!preserveVariantGroup) setActiveLibraryResultGroup(null);
    const requestId = ++sourceDetailRequest.current;
    setSourceCatalogDetail(null);
    setSourceRecipeDetail(null);
    setMnnmRecipeSelection(null);
    setMnnmRecipeDetail(null);
    setMnnmDetailLoad("idle");
    setAnchayRecipeSelection(null);
    setAnchayRecipeDetail(null);
    setAnchayDetailLoad("idle");
    setCookpadDetailLoad("idle");
    setModal(r);
    setDone([]);
    setHistory((h) => recordRecentRecipe(h, r.id));
    if (r.source.title === "Cookpad") {
      const item = cookpadCatalog?.find((entry) => entry.id === r.id);
      if (item?.detail_url) loadCookpadDetail(item, requestId);
    }
  }
  function openMnnmRecipe(item: MnnmCatalogItem, preserveVariantGroup = false) {
    pushRecipeModalHistory();
    if (!preserveVariantGroup) setActiveLibraryResultGroup(null);
    const requestId = ++sourceDetailRequest.current;
    setSourceCatalogDetail(null);
    setSourceRecipeDetail(null);
    setSelectedServingSourceId("");
    setMnnmRecipeSelection(item);
    setMnnmRecipeDetail(null);
    setMnnmDetailLoad("loading");
    setModal(mnnmRecipeFor(item));
    setDone([]);
    setHistory((items) => recordRecentRecipe(items, item.id));
    loadMnnmRecipeDetail(item).then((detail) => {
      if (sourceDetailRequest.current !== requestId) return;
      setMnnmRecipeDetail(detail);
      setMnnmDetailLoad("idle");
      setModal(mnnmRecipeFor(item, detail));
    }).catch(() => {
      if (sourceDetailRequest.current === requestId) setMnnmDetailLoad("error");
    });
  }
  function openSourceCatalogItem(_item: SourceRecipeCatalogItem, _preserveVariantGroup = false) { return; }
  function selectSourceServingOption(_item: SourceRecipeCatalogItem, _sourceRecipeId: string) { return; }
  function openLibraryCandidate(group: LibraryResultGroup, candidate: LibraryResultEntry = group.primary) {
    setActiveLibraryResultGroup(group);
    if (candidate.kind === "recipe") openRecipe(candidate.recipe, true);
    else if (candidate.kind === "source") openSourceCatalogItem(candidate.item, true);
    else if (candidate.kind === "mnnm") openMnnmRecipe(candidate.item, true);
    else openAnchayRecipe(candidate.item, true);
  }
  function saveVideoLink() {
    const parsed = parseSupportedVideoUrl(videoUrlDraft);
    if (!parsed) { setVideoFormError("Dán link https hợp lệ từ YouTube, TikTok hoặc Facebook."); return; }
    if (savedVideos.some((video) => video.url === parsed.url)) { setVideoFormError("Link này đã có trong danh sách."); return; }
    setSavedVideos((items) => [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, platform: parsed.platform, url: parsed.url, note: videoNoteDraft.trim(), savedAt: new Date().toISOString() }, ...items]);
    setVideoUrlDraft(""); setVideoNoteDraft(""); setVideoFormError("");
  }
  function toggleSavedTrendingVideo(video: TrendingVideo) {
    const url = video.videoUrl;
    const existing = savedVideos.some((saved) => saved.url === url);
    if (existing) {
      setSavedVideos((items) => items.filter((saved) => saved.url !== url));
      return;
    }
    setSavedVideos((items) => [{ id: video.id, platform: "youtube", url, note: video.title, savedAt: new Date().toISOString() }, ...items]);
  }
  function toggleFavorite(id: string) {
    setFavorites((f) =>
      f.includes(id) ? f.filter((x) => x !== id) : [id, ...f],
    );
  }
  function updateShoppingItems(update: (items: ShoppingItem[]) => ShoppingItem[]) {
    try {
      const next = updateStoredArray(localStorage, "fresh-shopping-list", shoppingItems, update);
      setShoppingItems(next);
    } catch {
      setStorageWarning("Không thể lưu danh sách đi chợ trên thiết bị. Các thay đổi chưa được ghi.");
    }
  }
  function addShoppingItem(name: string, quantity = "", unit = "", recipeId?: string) {
    const cleanName = canonicalShoppingIngredientName(name, ingredientIndex);
    if (!cleanName) return;
    const key = shoppingIngredientIdentity(cleanName, ingredientIndex);
    updateShoppingItems((items) => {
      const existing = items.find((item) => shoppingIngredientIdentity(item.name, ingredientIndex) === key);
      if (existing) return items.map((item) => item.id === existing.id
        ? { ...item, quantity: item.quantity || quantity, unit: item.unit || unit, recipeId: item.recipeId ?? recipeId }
        : item);
      return [...items, { id: `shop-${canonical(cleanName).replace(/[^a-z0-9]+/g, "-")}`, name: cleanName, quantity, unit, checked: false, recipeId }];
    });
    setShoppingQuery("");
  }
  async function addMissingRecipesToShopping(recipesToShop: Recipe[]) {
    const engine = recommendationRuntime ?? await import("./services/recommendationEngine");
    const missing = new Map<string, { name: string; quantity: string; unit: string; recipeId: string }>();
    recipesToShop.forEach((recipe) => {
      const availabilityItems = engine.calculateIngredientAvailability(recipe, stock, ingredients, prefs.servings).ingredientAvailability;
      recipe.ingredients.filter((item) => !item.optional && item.ingredientId !== "water" && item.role !== "seasoning" && ingredients.find((entry) => entry.id === item.ingredientId)?.category !== "Gia vị").forEach((item) => {
      const name = item.sourceName ?? nameFor(item.ingredientId);
      const availability = availabilityItems.find((entry) => entry.ingredientId === item.ingredientId);
      if (availability?.status === "enough" || availability?.status === "optional") return;
      const displayName = canonicalShoppingIngredientName(ingredients.find((entry) => entry.id === item.ingredientId)?.name ?? name, ingredientIndex);
      const key = shoppingIngredientIdentity(displayName, ingredientIndex);
      const amount = availability?.status === "unknown" ? null : availability?.status === "shortage" && availability.needed !== null && availability.available !== null
        ? Math.max(0, availability.needed - availability.available)
        : availability?.status === "missing" && availability.needed !== null
          ? availability.needed
          : item.quantity;
      if (!missing.has(key)) missing.set(key, {
        name: displayName,
        quantity: amount === null ? "" : formatRecipeQuantity(amount),
        unit: amount === null ? "" : item.unit,
        recipeId: recipe.id,
      });
      });
    });
    const additions = [...missing.values()];
    if (additions.length) updateShoppingItems((items) => {
      let next = [...items];
      additions.forEach((addition) => {
        const existing = next.find((item) => shoppingIngredientIdentity(item.name, ingredientIndex) === shoppingIngredientIdentity(addition.name, ingredientIndex));
        if (existing) next = next.map((item) => item.id === existing.id ? {
          ...item,
          recipeId: item.recipeId ?? addition.recipeId,
          quantity: item.quantity || addition.quantity,
          unit: item.unit || addition.unit,
        } : item);
        else next.push({ id: `shop-${canonical(addition.name).replace(/[^a-z0-9]+/g, "-")}`, name: addition.name, quantity: addition.quantity, unit: addition.unit, checked: false, recipeId: addition.recipeId });
      });
      return next;
    });
    setShoppingQuery("");
    setModal(null);
    setPage("shopping");
  }
  function addMissingToShopping(recipe: Recipe) {
    addMissingRecipesToShopping([recipe]);
  }
  function recordRecipeAsCooked(recipe: Recipe) {
    const cookedAt = new Date().toISOString();
    setCooked((items) => [recipe.id, ...items.filter((id) => id !== recipe.id)]);
    setCookedRecipeRecords((records) => [{ id: recipe.id, recipe, cookedAt }, ...records.filter((record) => record.id !== recipe.id)].slice(0, 100));
    setSavedPageTab("cooked");
    showToast(`Đã lưu ${recipe.name} vào Món đã nấu.`);
  }
  function startCooking(recipe: Recipe) {
    if (cookingStepTransitionTimerRef.current !== null) window.clearTimeout(cookingStepTransitionTimerRef.current);
    pendingCookingStepRef.current = null;
    pendingCookingStepDoneActionRef.current = null;
    setPendingCookingStep(null);
    if (!recipe.steps.length) return;
    const resumeSession = cookingRecipe?.id === recipe.id;
    setCookReturnPage(page);
    setCookReturnRecipe(recipe);
    stopCookAlarm();
    setCookingRecipe(recipe);
    if (resumeSession) setCookingStep((step) => Math.min(step, recipe.steps.length - 1));
    else {
      setCookingStep(0);
      const duration = recipe.steps[0]?.durationMinutes;
      setCookTimerSeconds(typeof duration === "number" && duration > 0 ? Math.round(duration * 60) : null);
      setCookTimerRunning(false);
      setCookTimerDeadline(null);
      setDone([]);
    }
    setCookVoiceListening(false);
    setCookVoiceMessage("Chạm mic để bật lệnh giọng nói");
    voiceRecognitionRef.current?.stop();
    setModal(null);
    setPage("cook");
  }

  function changeCookingStepAfterClose(nextStep: number, doneAction: "complete" | "rewind" | null = null) {
    if (!cookingRecipe || pendingCookingStepRef.current !== null || nextStep === cookingStep) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyCookingStepDoneAction(nextStep, doneAction);
      setCookingStep(nextStep);
      return;
    }
    pendingCookingStepRef.current = nextStep;
    pendingCookingStepDoneActionRef.current = doneAction;
    setPendingCookingStep(nextStep);
    cookingStepTransitionTimerRef.current = window.setTimeout(() => {
      finishCookingStepClose();
    }, 450);
  }

  function applyCookingStepDoneAction(nextStep: number, action: "complete" | "rewind" | null) {
    if (action === "complete") {
      setDone((steps) => steps.includes(cookingStep) ? steps : [...steps, cookingStep]);
    } else if (action === "rewind") {
      setDone((steps) => steps.filter((completedIndex) => completedIndex < nextStep));
    }
  }

  function finishCookingStepClose() {
    const nextStep = pendingCookingStepRef.current;
    if (nextStep === null) return;
    const doneAction = pendingCookingStepDoneActionRef.current;
    if (cookingStepTransitionTimerRef.current !== null) window.clearTimeout(cookingStepTransitionTimerRef.current);
    cookingStepTransitionTimerRef.current = null;
    pendingCookingStepRef.current = null;
    pendingCookingStepDoneActionRef.current = null;
    applyCookingStepDoneAction(nextStep, doneAction);
    setPendingCookingStep(null);
    setCookingStep(nextStep);
  }
  function returnToRecipeFromCooking() {
    stopCookAlarm();
    setCookTimerRunning(false);
    setCookTimerDeadline(null);
    voiceRecognitionRef.current?.stop();
    setCookVoiceListening(false);
    setModal(cookReturnRecipe ?? cookingRecipe);
    setPage(cookReturnPage);
  }
  function finishCooking() {
    if (!cookingRecipe) return;
    stopCookAlarm();
    recordRecipeAsCooked(cookingRecipe);
    setCookingRecipe(null);
    setPage("favorites");
  }
  function playCookAlarm() {
    const audio = alarmAudioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    void audio.play().catch(() => setCookVoiceMessage("Trình duyệt chặn âm thanh · chạm “Thử âm thanh” để bật"));
  }
  function stopCookVibration() {
    if (vibrationIntervalRef.current !== null) window.clearInterval(vibrationIntervalRef.current);
    if (vibrationTimeoutRef.current !== null) window.clearTimeout(vibrationTimeoutRef.current);
    vibrationIntervalRef.current = null;
    vibrationTimeoutRef.current = null;
    if ("vibrate" in navigator) navigator.vibrate(0);
  }
  function startCookVibration() {
    if (!("vibrate" in navigator)) return;
    stopCookVibration();
    const pulse = () => navigator.vibrate([450, 180, 450]);
    pulse();
    vibrationIntervalRef.current = window.setInterval(pulse, 1250);
    vibrationTimeoutRef.current = window.setTimeout(() => {
      stopCookVibration();
    }, 24_581);
  }
  function stopCookAlarm() {
    const audio = alarmAudioRef.current;
    const wasPlaying = Boolean(audio && !audio.paused) || vibrationIntervalRef.current !== null;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    stopCookVibration();
    setCookAlarmVisible(false);
    if (wasPlaying) setCookVoiceMessage("Đã tắt âm báo");
  }
  function primeCookAudio() {
    const audio = alarmAudioRef.current;
    if (!cookSoundOn || !audio) return;
    audio.pause();
    audio.currentTime = 0;
    audio.muted = true;
    void audio.play().then(() => {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
    }).catch(() => { audio.muted = false; });
  }
  function startOrPauseCookTimer() {
    if (cookTimerSeconds === null) {
      setCookVoiceMessage("Chọn thời lượng bằng nút +1 phút để bắt đầu hẹn giờ");
      return;
    }
    if (cookTimerRunning) {
      const remaining = cookTimerDeadline === null ? cookTimerSeconds : Math.max(0, Math.ceil((cookTimerDeadline - Date.now()) / 1000));
      setCookTimerSeconds(remaining);
      setCookTimerDeadline(null);
      setCookTimerRunning(false);
      return;
    }
    if (cookTimerSeconds <= 0) return;
    primeCookAudio();
    if (cookNotificationPermission === "default") void enableCookNotifications();
    setCookTimerDeadline(Date.now() + cookTimerSeconds * 1000);
    setCookTimerRunning(true);
  }
  function startCookTimerFromDraft() {
    const minutes = Math.max(0, Math.min(999, Number.parseInt(cookTimerMinutesDraft, 10) || 0));
    const seconds = Math.max(0, Math.min(59, Number.parseInt(cookTimerRemainderDraft, 10) || 0));
    const totalSeconds = minutes * 60 + seconds;
    if (totalSeconds <= 0) return;
    primeCookAudio();
    if (cookNotificationPermission === "default") void enableCookNotifications();
    setCookTimerSeconds(totalSeconds);
    setCookTimerDeadline(Date.now() + totalSeconds * 1000);
    setCookTimerRunning(true);
    setCookTimerExpanded(true);
    alarmFiredForRef.current = "";
    timerExpiredForRef.current = "";
  }
  function resetCookTimer() {
    stopCookAlarm();
    const duration = activeCookStep?.durationMinutes;
    setCookTimerSeconds(typeof duration === "number" && duration > 0 ? Math.round(duration * 60) : null);
    setCookTimerDeadline(null);
    setCookTimerRunning(false);
    alarmFiredForRef.current = "";
  }
  async function enableCookNotifications() {
    if (typeof Notification === "undefined" || !("serviceWorker" in navigator)) {
      setCookNotificationPermission("unsupported");
      setCookVoiceMessage("Trình duyệt chưa hỗ trợ thông báo nền");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setCookNotificationPermission(permission);
      if (permission === "denied") setCookVoiceMessage("Thông báo bị chặn trong trình duyệt · app vẫn báo khi đang mở");
    } catch {
      setCookVoiceMessage("Không bật được thông báo · app vẫn báo khi đang mở");
    }
  }
  function toggleCookVoice() {
    if (cookVoiceListening) {
      voiceRecognitionRef.current?.stop();
      setCookVoiceListening(false);
      setCookVoiceMessage("Lệnh giọng nói đã tắt");
      return;
    }
    const Voice = (window as VoiceRecognitionWindow).SpeechRecognition ?? (window as VoiceRecognitionWindow).webkitSpeechRecognition;
    if (!Voice) {
      setCookVoiceMessage("Trình duyệt chưa hỗ trợ lệnh giọng nói · dùng nút bước bên dưới");
      return;
    }
    const recognition = new Voice();
    recognition.lang = "vi-VN";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1]?.[0]?.transcript?.trim() ?? "";
      const command = normalizeVietnamese(result);
      if (/tiep theo|qua buoc|xong buoc/.test(command)) {
        stopCookAlarm();
        changeCookingStepAfterClose(Math.min(cookingRecipe ? cookingRecipe.steps.length - 1 : cookingStepRef.current, cookingStepRef.current + 1), "complete");
        setCookVoiceMessage(`Đã nghe “${result}” · chuyển bước`);
      } else if (/hoan tat|xong mon/.test(command)) {
        if (cookingRecipe && cookingStepRef.current >= cookingRecipe.steps.length - 1) {
          setCookVoiceMessage(`Đã nghe “${result}”`);
          finishCooking();
        } else setCookVoiceMessage(`Đã nghe “${result}” · hãy hoàn thành các bước còn lại trước`);
      } else if (/tat mic|dung mic/.test(command)) {
        voiceRecognitionRef.current?.stop();
        setCookVoiceListening(false);
        setCookVoiceMessage("Lệnh giọng nói đã tắt");
      } else if (result) setCookVoiceMessage(`Đã nghe “${result}” · thử nói “tiếp theo”`);
    };
    recognition.onerror = () => {
      setCookVoiceListening(false);
      setCookVoiceMessage("Không nhận được giọng nói · dùng nút bước bên dưới");
    };
    recognition.onend = () => setCookVoiceListening(false);
    voiceRecognitionRef.current = recognition;
    try {
      recognition.start();
      setCookVoiceListening(true);
      setCookVoiceMessage("Đang nghe · nói “tiếp theo” hoặc “hoàn tất món”");
    } catch {
      setCookVoiceListening(false);
      setCookVoiceMessage("Chưa bật được mic · thử lại hoặc dùng nút bước bên dưới");
    }
  }
  function showTab(t: "ready" | "substitution" | "almost" | "use_soon" | "discover") {
    setTab(t);
    setFridgePlanFilter(t);
    setFridgePlanStep("results");
    setFridgeAutoTabPending(true);
    if (page === "ideas") {
      window.requestAnimationFrame(() => mainScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" }));
      return;
    }
    setPage("ideas");
  }
  function showAllFridgeRecommendations() {
    setFridgePlanFilter("all");
    setFridgePlanStep("results");
    setFridgeAutoTabPending(false);
    if (page !== "ideas") setPage("ideas");
    window.requestAnimationFrame(() => document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" }));
  }
  function startMealIdeas() {
    setFridgePlanStep("intent");
    setFridgeIngredientIds([]);
    setPage("ideas");
  }
  function advanceMealIdeaStep() {
    const steps = mealWizardSteps(fridgeMealIntents);
    const next = steps[Math.min(steps.indexOf(fridgePlanStep) + 1, steps.length - 1)];
    if (next) setFridgePlanStep(next);
    window.requestAnimationFrame(() => document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" }));
  }
  function previousMealIdeaStep() {
    const steps = mealWizardSteps(fridgeMealIntents);
    const previous = steps[Math.max(steps.indexOf(fridgePlanStep) - 1, 0)];
    if (previous) setFridgePlanStep(previous);
    window.requestAnimationFrame(() => document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" }));
  }
  function skipMealIdeaQuestion() {
    if (fridgePlanStep === "intent") { setFridgeMealIntents([]); setFridgeMealMethods([]); }
    if (fridgePlanStep === "protein") setFridgeIngredientIds([]);
    if (fridgePlanStep === "method") setFridgeMealMethods([]);
    advanceMealIdeaStep();
  }
  function editMealIdeas() {
    setFridgePlanStep("intent");
    window.requestAnimationFrame(() => document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" }));
  }
  function bestFridgeTab(categories: Pick<typeof recommendationsByCategory, "ready" | "substitution" | "almost" | "use_soon" | "discover">) {
    return (["ready", "substitution", "use_soon", "almost"] as const).find((candidate) => categories[candidate].length) ?? (categories.discover.length ? "discover" : "ready");
  }
  function showBestTab() {
    showTab(bestFridgeTab(fridgePlanRecommendationsByCategory));
  }
  const visibleTrendingVideos = trendingVideos.slice(0, visibleTrendingCount);
  const label =
    page === "home"
      ? "Trang chủ"
      : page === "fridge"
        ? "Tủ lạnh của tôi"
        : page === "ideas"
          ? "Gợi ý bữa ăn"
        : page === "favorites"
          ? "Đã lưu"
          : page === "explore"
            ? "Khám phá món Việt"
          : page === "trending"
            ? "Video món ăn"
          : page === "shopping"
            ? "Sổ đi chợ"
          : page === "cook"
            ? "Đang nấu"
          : "Cài đặt";
  const shoppingCategoryFor = (name: string) => shoppingIngredientCategory(name, ingredientIndex);
  const exploreDishGroups: { id: Exclude<ExploreDishGroup, "all">; title: string; subtitle: string; icon: "rice" | "noodle" | "vegan" | "soup" | "braise" | "stir" | "fried" | "roll" | "sauce" | "snacks" | "tet" }[] = [
    { id: "rice", title: "Cơm & cháo", subtitle: "Cơm rang, cháo, xôi", icon: "rice" },
    { id: "noodles", title: "Mì, bún & phở", subtitle: "Mì, miến, hủ tiếu", icon: "noodle" },
    { id: "vegetarian", title: "Món chay", subtitle: "Chay và thuần chay", icon: "vegan" },
    { id: "soup", title: "Canh & súp", subtitle: "Món nước, món canh", icon: "soup" },
    { id: "braised", title: "Món kho", subtitle: "Kho, rim, om", icon: "braise" },
    { id: "stir-fried", title: "Món xào", subtitle: "Rau, mì, nguyên liệu xào", icon: "stir" },
    { id: "fried", title: "Món chiên", subtitle: "Chiên, rán giòn", icon: "fried" },
    { id: "salad", title: "Gỏi & cuốn", subtitle: "Gỏi, salad, cuốn", icon: "roll" },
    { id: "sauce", title: "Nước chấm", subtitle: "Nước mắm pha, sốt chấm", icon: "sauce" },
    { id: "snacks", title: "Ăn vặt", subtitle: "Bánh tráng và món ăn nhẹ", icon: "snacks" },
    { id: "tet", title: "Món Tết", subtitle: "Món truyền thống dịp Tết, đoàn viên", icon: "tet" },
  ];
  const entrySearchText = (entry: LibraryResultEntry) => entry.kind === "recipe"
    ? `${entry.recipe.name} ${entry.recipe.category} ${entry.recipe.tags.join(" ")}`
    : entry.kind === "mnnm"
      ? `${entry.item.name} ${entry.item.category} ${entry.item.tags.join(" ")}`
      : entry.kind === "anchay"
        ? `${entry.item.name} ${entry.item.category} ${entry.item.source_category} ${entry.item.ingredient_names.join(" ")}`
        : entry.kind === "source"
        ? entry.item.name
        : "";
  const entryDishName = (entry: LibraryResultEntry) => entry.kind === "recipe"
    ? entry.recipe.name
    : entry.kind === "mnnm" || entry.kind === "anchay" ? entry.item.name
      : entry.kind === "source" ? entry.item.name : "";
  const entryIngredientNames = (entry: LibraryResultEntry) => entry.kind === "recipe"
    ? entry.recipe.ingredients.filter((item) => !item.optional).map((item) => item.sourceName ?? nameFor(item.ingredientId))
    : entry.kind === "mnnm" || entry.kind === "anchay" ? entry.item.ingredient_names
      : entry.kind === "source" ? entry.item.ingredients ?? [] : [];
  const matchesExploreDishGroup = (entry: LibraryResultEntry, group: ExploreDishGroup) => {
    if (group === "all") return true;
    const text = normalizeVietnamese(entrySearchText(entry));
    const dishName = normalizeVietnamese(entryDishName(entry)).replace(/\bpho mai\b/g, "cheese").replace(/\bbanh mi\b/g, "bread");
    if (group === "tet") {
      const tags = entry.kind === "recipe" ? entry.recipe.tags : entry.kind === "mnnm" || entry.kind === "anchay" ? entry.item.tags : [];
      const sourceDescription = entry.kind === "mnnm" || entry.kind === "anchay" ? entry.item.description : entry.kind === "recipe" ? entry.recipe.description : "";
      const holidayText = normalizeVietnamese(`${text} ${tags.join(" ")} ${sourceDescription}`).replace(/\bbit tet\b/g, "");
      return /\b(tet|tet co truyen|co tet|mam co|doan vien|sum vay|ngay hoa vang|ngay ong tao)\b/.test(holidayText)
        || /\b(banh chung|banh tet|dua hanh|dua mon|cu kieu|thit kho hot vit|thit kho trung|nem ran|cha gio|canh mang|moc van am|moc dong|cha que|mut tet|xoi gac|mam com ngay tet|mam co ngay tet)\b/.test(dishName);
    }
    if (group === "rice") return /\b(com|chao|xoi)\b/.test(dishName);
    if (group === "noodles") return /\b(mi|mien|bun|pho|hu tieu|banh canh)\b/.test(dishName);
    if (group === "vegetarian") {
      const explicitVegetarian = /\b(chay|vegan|vegetarian)\b/.test(text);
      const ingredientsList = entryIngredientNames(entry);
      return explicitVegetarian || (entry.kind !== "recipe" || entry.recipe.source.title !== "Cookpad") && matchesNonMeatFilter(ingredientsList);
    }
    if (group === "soup") return /\b(canh|sup)\b/.test(dishName);
    if (group === "braised") return /\b(kho|rim|om)\b/.test(dishName) || entry.kind === "recipe" && entry.recipe.category === "Món kho";
    if (group === "stir-fried") return /\b(xao)\b/.test(dishName) || entry.kind === "recipe" && entry.recipe.category === "Món xào";
    if (group === "fried") return /\b(chien|ran)\b/.test(dishName);
    if (group === "sauce") return entry.kind === "recipe" && entry.recipe.category === "Nước chấm" || /\b(nuoc cham|muoi cham|mam nem|mam tom|sot cham)\b/.test(dishName);
    if (group === "snacks") return entry.kind === "recipe" && entry.recipe.category === "Món ăn vặt" || /\b(an vat|banh trang)\b/.test(dishName);
    return /\b(goi|salad|cuon)\b/.test(dishName) || entry.kind === "recipe" && entry.recipe.category === "Món ăn nhẹ";
  };
  const libraryResults = useMemo(() => {
    const librarySourceResults = allLibraryRecipes.filter((recipe) => {
      if (recipe.source.title === "AnChay") return false;
      if (librarySourceFilter === "mnnm") return false;
      if (librarySourceFilter === "anchay") return recipe.source.title !== "AnChay";
      if (librarySourceFilter === "knorr" && recipe.source.title !== "Knorr Việt Nam") return false;
      if (librarySourceFilter === "cookpad" && recipe.source.title !== "Cookpad") return false;
      if (librarySourceFilter === "internal" && (recipe.id.startsWith("copper:") || ["Knorr Việt Nam", "Cookpad", "AnChay"].includes(recipe.source.title))) return false;
      if (librarySourceFilter === "copper" && !recipe.id.startsWith("copper:")) return false;
      if (librarySourceFilter === "other" && ["Knorr Việt Nam", "Cookpad"].includes(recipe.source.title)) return false;
      const recipeIngredients = recipe.ingredients.map((item) => `${item.sourceName ?? item.ingredientId} ${nameFor(item.ingredientId)}`).join(" ");
      const query = canonical(deferredLibraryQuery).replace(/\s+/g, " ");
      const matchesQuery = canonical(`${recipe.name} ${recipeIngredients}`).replace(/\s+/g, " ").includes(query);
      const matchesCategory = libraryCategory === "Tất cả" || recipe.category === libraryCategory;
      const matchesStatus = libraryStatus === "Tất cả" || recipe.dataStatus === libraryStatus;
      const matchesQuick = !libraryQuickOnly || (recipe.totalTime != null && recipe.totalTime <= 30);
      const matchesDiet = !libraryDiet || (recipe.dataStatus === "full_recipe" && matchesNonMeatFilter(recipe.ingredients.filter((item) => !item.optional).map((item) => item.sourceName ?? nameFor(item.ingredientId))));
      const isVegetarian = isVegetarianEntry(recipe.name, recipe.ingredients.filter((item) => !item.optional).map((item) => item.sourceName ?? nameFor(item.ingredientId)), recipe.tags);
      return matchesQuery && matchesCategory && matchesStatus && matchesDiet && matchesQuick && (!exploreVegetarianOnly || isVegetarian);
    });
    const mnnmCatalogResults = (librarySourceFilter === "all" || librarySourceFilter === "mnnm" ? mnnmCatalog ?? [] : []).filter((item) => {
      const searchText = `${item.name} ${item.description} ${item.ingredient_names.join(" ")} ${item.tags.join(" ")}`;
      if (!canonical(searchText).replace(/\s+/g, " ").includes(canonical(deferredLibraryQuery).replace(/\s+/g, " "))) return false;
      if (libraryCategory !== "Tất cả" && item.category !== libraryCategory) return false;
      const status = item.has_instructions ? "full_recipe" : item.has_ingredients ? "ingredients_only" : "catalog_only";
      if (libraryStatus !== "Tất cả" && status !== libraryStatus) return false;
      const totalMinutes = durationMinutes(item.total_time);
      if (libraryQuickOnly && (totalMinutes === null || totalMinutes > 30)) return false;
      if (libraryDiet && !matchesNonMeatFilter(item.ingredient_names)) return false;
      if (exploreVegetarianOnly && !isVegetarianEntry(item.name, item.ingredient_names, item.tags)) return false;
      return true;
    });
    const anchayCatalogResults = (librarySourceFilter === "all" || librarySourceFilter === "anchay" ? anchayCatalog ?? [] : []).filter((item) => {
      const searchText = `${item.name} ${item.description} ${item.ingredient_names.join(" ")} ${item.category} ${item.tags.join(" ")}`;
      if (!canonical(searchText).replace(/\s+/g, " ").includes(canonical(deferredLibraryQuery).replace(/\s+/g, " "))) return false;
      if (libraryCategory !== "Tất cả" && item.category !== libraryCategory) return false;
      const status = item.has_instructions && item.has_ingredients && item.has_quantities ? "full_recipe" : item.has_ingredients ? "ingredients_only" : "catalog_only";
      if (libraryStatus !== "Tất cả" && status !== libraryStatus) return false;
      if (libraryQuickOnly && (item.total_time_minutes === null || item.total_time_minutes > 30)) return false;
      if (libraryDiet && !matchesNonMeatFilter(item.ingredient_names)) return false;
      if (exploreVegetarianOnly && !isVegetarianEntry(item.name, item.ingredient_names, item.tags)) return false;
      return true;
    });
    const candidates: LibraryResultEntry[] = [
      ...librarySourceResults.map((recipe) => ({ kind: "recipe" as const, key: recipe.id, recipe, name: recipe.name })),
      ...mnnmCatalogResults.map((item) => ({ kind: "mnnm" as const, key: item.id, item, name: item.name })),
      ...anchayCatalogResults.map((item) => ({ kind: "anchay" as const, key: item.id, item, name: item.name })),
    ];
    const vegetarianRank = (entry: LibraryResultEntry) => entry.kind === "recipe"
      ? Number(isVegetarianEntry(entry.recipe.name, entry.recipe.ingredients.filter((item) => !item.optional).map((item) => item.sourceName ?? nameFor(item.ingredientId)), entry.recipe.tags))
      : entry.kind === "mnnm"
        ? Number(isVegetarianEntry(entry.item.name, entry.item.ingredient_names, entry.item.tags))
        : entry.kind === "anchay" ? Number(isVegetarianEntry(entry.item.name, entry.item.ingredient_names, entry.item.tags))
          : Number(isVegetarianEntry(entry.item.name, entry.item.ingredients ?? []));
    const rankByDayAndHistory = (a: LibraryResultEntry, b: LibraryResultEntry) =>
      Number(previousDayExploreIds.has(a.key)) - Number(previousDayExploreIds.has(b.key))
      || dailyRecipeRank(exploreDateKey, a.key) - dailyRecipeRank(exploreDateKey, b.key);
    const relevanceGroups = new Map<number, LibraryResultEntry[]>();
    candidates.forEach((entry) => {
      const relevance = recipeSearchRelevance(entry.name, deferredLibraryQuery);
      relevanceGroups.set(relevance, [...(relevanceGroups.get(relevance) ?? []), entry]);
    });
    const mixedCandidates: LibraryResultEntry[] = [];
    [...relevanceGroups.keys()].sort((a, b) => a - b).forEach((relevance) => {
      const group = relevanceGroups.get(relevance) ?? [];
      if (exploreVegetarianOnly) {
        mixedCandidates.push(...group.filter((entry) => vegetarianRank(entry) === 1).sort(rankByDayAndHistory));
      } else {
        mixedCandidates.push(...group.filter((entry) => vegetarianRank(entry) === 0).sort(rankByDayAndHistory));
        mixedCandidates.push(...group.filter((entry) => vegetarianRank(entry) === 1).sort(rankByDayAndHistory));
      }
    });
    return groupCanonicalRecipeCandidates(
      mixedCandidates,
      (entry) => entry.name,
      (entry) => entry.kind === "recipe" ? entry.recipe.ingredients.map((item) => item.sourceName ?? item.ingredientId) : entry.kind === "source" ? entry.item.ingredients ?? [] : entry.item.ingredient_names,
      (entry) => entry.kind === "recipe" ? entry.recipe.source.title : entry.kind,
    );
  }, [allLibraryRecipes, librarySourceFilter, deferredLibraryQuery, libraryCategory, libraryStatus, libraryQuickOnly, libraryDiet, ingredientCatalogVersion, mnnmCatalog, anchayCatalog, exploreDateKey, exploreVegetarianOnly, previousDayExploreIds]);
  const exploreGroupedResults = useMemo(() => libraryResults.filter((group) => matchesExploreDishGroup(group.primary, exploreDishGroup)), [libraryResults, exploreDishGroup]);
  const visibleLibraryResults = exploreGroupedResults.slice(0, libraryLimit);
  const exploreSourcesReady = (mnnmCatalog !== null || mnnmLoad === "error")
    && (knorrRecipes !== null || knorrLoad === "error")
    && (cookpadCatalog !== null || cookpadLoad === "error")
    && anchayCatalog !== null;
  useEffect(() => {
    if (page !== "explore" || !exploreSourcesReady || !visibleLibraryResults.length) return;
    try {
      const existing = readExploreDailySeen();
      const ids = new Set(existing?.date === exploreDateKey ? existing.ids : []);
      visibleLibraryResults.forEach((group) => ids.add(group.primary.key));
      localStorage.setItem(EXPLORE_DAILY_SEEN_KEY, JSON.stringify({ date: exploreDateKey, ids: [...ids].slice(-1000) }));
    } catch {
      // Browsing remains usable when local storage is unavailable.
    }
  }, [page, exploreSourcesReady, visibleLibraryResults, exploreDateKey]);
  const activeCookStep = cookingRecipe?.steps[cookingStep];
  const nextCookStep = cookingRecipe?.steps[cookingStep + 1];
  const activeInstructionPhase = activeCookStep?.instruction.match(/^([^:]{2,28}):\s/)?.[1]?.trim();
  const activeStepTitle = activeCookStep?.title || activeInstructionPhase || `Thao tác ${cookingStep + 1}`;
  const visibleCookingSteps = cookingRecipe?.steps.slice(0, cookingStep + 1) ?? [];
  const cookTimerLabel = cookTimerSeconds === null ? "--:--" : `${String(Math.floor(cookTimerSeconds / 60)).padStart(2, "0")}:${String(cookTimerSeconds % 60).padStart(2, "0")}`;
  const editingStock = editingStockId ? editingStockDraft?.id === editingStockId ? editingStockDraft : stock.find((item) => item.id === editingStockId) ?? null : null;
  const editingStockIngredient = editingStock ? ingredients.find((item) => item.id === editingStock.id) : undefined;
  const editingStockName = editingStock ? editingStockIngredient?.name ?? editingStock.name ?? editingStock.id.replace("custom-", "").replace(/-/g, " ") : "";
  const editingExpiryDays = editingStock ? daysUntilExpiry(editingStock) : null;
  const editingExpiryDateLabel = editingStock?.expiresAt && isValidDateOnly(editingStock.expiresAt)
    ? new Intl.DateTimeFormat("vi-VN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${editingStock.expiresAt}T12:00:00`))
    : "Chưa chọn ngày hết hạn";
  const expiryCalendarYear = expiryCalendarMonth.getFullYear();
  const expiryCalendarMonthIndex = expiryCalendarMonth.getMonth();
  const expiryCalendarFirstOffset = (new Date(expiryCalendarYear, expiryCalendarMonthIndex, 1).getDay() + 6) % 7;
  const expiryCalendarDaysInMonth = new Date(expiryCalendarYear, expiryCalendarMonthIndex + 1, 0).getDate();
  const expiryCalendarMonthLabel = new Intl.DateTimeFormat("vi-VN", { month: "long", year: "numeric" }).format(expiryCalendarMonth);
  const expiryCalendarToday = expiryDateInDays(0);
  const updateEditingStock = (changes: Partial<Stock>) => {
    if (!editingStockId) return;
    setEditingStockDraft((item) => item?.id === editingStockId ? { ...item, ...changes } : item);
  };
  return (
    <div className={`app app-page-${page}`}>
      {introMounted && <div className={`app-intro${showIntro ? "" : " is-exiting"}`} role="status" aria-label="Nấu Đại Đi đang khởi động" aria-hidden={!showIntro} onTransitionEnd={(event) => { if (!showIntro && event.propertyName === "opacity") setIntroMounted(false); }}>
        <div className="approved-intro-art">
          <img ref={(node) => { introImageRef.current = node; node?.setAttribute("fetchpriority", "high"); }} src="/images/intro/kitchen-warm-a-base.webp?v=9" alt="Minh họa nồi súp màu cam cùng rau củ trên nền kem" decoding="async" />
          <img className="intro-sprite-item intro-lid-item" src="/images/intro/lid-sprite.webp?v=5" alt="" aria-hidden="true" />
          <span className="intro-item intro-steam-reveal" aria-hidden="true">
            <img className="intro-steam-item" src="/images/intro/steam-sprite.webp?v=10" alt="" />
            <img className="intro-steam-tint" src="/images/intro/steam-sprite.webp?v=10" alt="" />
          </span>
          <img className="intro-sprite-item intro-tomato-item" src="/images/intro/tomato-sprite.webp?v=5" alt="" aria-hidden="true" />
          <img className="intro-sprite-item intro-scallion-item" src="/images/intro/scallion-sprite.webp?v=5" alt="" aria-hidden="true" />
          <img className="intro-sprite-item intro-carrot-item" src="/images/intro/carrot-sprite.webp?v=5" alt="" aria-hidden="true" />
          <span className="intro-progress-track" aria-hidden="true"><span className="intro-progress-fill" /></span>
        </div>
      </div>}
      <header className={`topbar${page === "cook" ? " cook-topbar" : page === "trending" ? " video-topbar" : ""}`} onTouchStart={page === "trending" ? beginVideoFeedPull : undefined} onTouchMove={page === "trending" ? moveVideoFeedPull : undefined} onTouchEnd={page === "trending" ? finishVideoFeedPull : undefined} onTouchCancel={cancelVideoFeedPull}>
        {page === "cook" ? <>
          <button className="cook-close" onClick={returnToRecipeFromCooking} aria-label="Quay lại chi tiết món ăn"><ArrowLeft size={20}/></button>
          <div className="cook-header-title"><strong>{cookingRecipe?.name ?? "Đang nấu"}</strong><small>ĐANG NẤU · BƯỚC {cookingRecipe ? cookingStep + 1 : 0}/{cookingRecipe?.steps.length ?? 0}</small></div>
          <details className="cook-more-menu"><summary aria-label="Tùy chọn nấu" title="Tùy chọn nấu"><SlidersHorizontal size={19}/></summary><div className="cook-more-menu-panel">
            <button className={`cook-awake-toggle${cookKeepAwake ? " is-awake" : ""}`} onClick={(event) => { setCookKeepAwake((awake) => !awake); event.currentTarget.closest("details")?.removeAttribute("open"); }} disabled={!("wakeLock" in navigator)} aria-pressed={cookKeepAwake} aria-label={cookKeepAwake ? "Tắt giữ màn hình sáng" : "Giữ màn hình sáng"} title={"wakeLock" in navigator ? "Giữ màn hình sáng trong lúc nấu" : "Trình duyệt này chưa hỗ trợ giữ màn hình sáng"}><Sun size={16}/><span>{cookKeepAwake ? "Đang sáng" : "Giữ sáng"}</span></button>
            <button className={`cook-handsfree${cookVoiceListening ? " is-listening" : ""}`} onClick={(event) => { toggleCookVoice(); event.currentTarget.closest("details")?.removeAttribute("open"); }} aria-pressed={cookVoiceListening} aria-label={cookVoiceListening ? "Đang nghe" : "Rảnh tay"}><Mic size={16}/>{cookVoiceListening ? "Đang nghe" : "Rảnh tay"}</button>
          </div></details>
        </> : page === "trending" ? <>
          <button className="video-back" onClick={() => setPage(trendingReturnPageRef.current)} aria-label="Quay lại"><ArrowLeft size={20}/></button>
          <span className="video-topbar-title">Video hướng dẫn nấu ăn</span>
          {trendingCatalogStatus === "error" && trendingVideos.length > 0 && <span className="video-refresh-status" role="status">Chưa cập nhật được</span>}
        </> : <>
          <div className="brand"><img className="brand-logo-image" src="/icon.svg" alt=""/><span className="brand-wordmark"><span>Nấu</span><span>Đại</span><span>Đi</span></span></div>
          <div className="topbar-actions">
            <button className={`topbar-action${page === "shopping" ? " is-active" : ""}`} onClick={() => setPage("shopping")} aria-label={`Sổ đi chợ${shoppingItems.filter((item) => !item.checked).length ? `, còn ${shoppingItems.filter((item) => !item.checked).length} món` : ""}`}>
              <ShoppingBasket size={19}/>{shoppingItems.filter((item) => !item.checked).length > 0 && <span className="topbar-count">{shoppingItems.filter((item) => !item.checked).length}</span>}
            </button>
            <button className="avatar" onClick={() => setPage("settings")} aria-label="Sở thích"><Settings size={18}/></button>
          </div>
        </>}
      </header>
      <main ref={mainScrollRef} className={page === "cook" ? "cook-mode-main" : page === "ideas" ? "ideas-main" : ""}>
        {storageWarning && <div className="storage-alert" role="status">{storageWarning}</div>}
        {page === "home" && (
          <>
            <section className="home-welcome" aria-labelledby="home-title">
              <div className="home-welcome-meta"><span><span className="home-live-dot"/>{homeDate}</span><div className="home-welcome-tools"><span className="home-weather-note"><CookingPot size={15}/> {homeMealLabel}</span><button type="button" className="lunar-calendar-trigger" aria-label="Mở lịch âm dương" title="Lịch âm dương" onClick={() => { setLunarCalendarMonth(new Date(clockNow.getFullYear(), clockNow.getMonth(), 1)); setLunarSelectedDate(lunarTodayKey); setLunarCalendarOpen(true); }}><CalendarDays size={18}/><span className="lunar-calendar-trigger-label">Lịch âm</span></button></div></div>
              <h1 id="home-title">{homeGreeting}!</h1>
              <p>Hôm nay trong gian bếp nhỏ thơm mùi gì thế?</p>
            </section>
            <button type="button" className="home-search-entry" onClick={() => { setFocusLibrarySearchOnEnter(true); setPage("explore"); }}><Search size={18}/><span>Tìm món hoặc nguyên liệu</span><ChevronRight size={17}/></button>
            <button type="button" className="home-suggestion-entry" onClick={startMealIdeas}><span className="home-suggestion-icon"><Sparkles size={18}/></span><span><b>Chưa biết nấu gì hôm nay?</b><small>Gợi ý món theo sở thích và đồ trong tủ</small></span><ChevronRight size={18}/></button>
            {homeFeaturedRecipe ? <section className={`home-feature${homeFeatureHasImage ? "" : " is-no-image"}`} aria-label="Món ăn gợi ý hôm nay">
              <button className="home-feature-image" data-emoji={homeFeaturedRecipe.emoji} onClick={() => openRecipe(homeFeaturedRecipe)} aria-label={`Mở món ${homeFeaturedRecipe.name}`}>
                {(() => {
                  if (homeFeaturedImage) {
                    return <img ref={(node) => node?.setAttribute("fetchpriority", "high")} src={homeFeaturedImage.cardImagePath ?? homeFeaturedImage.imagePath} alt={`Ảnh món ${homeFeaturedRecipe.name}`} decoding="async" onError={(event) => {
                      event.currentTarget.parentElement?.classList.add("image-unavailable");
                      event.currentTarget.closest(".home-feature")?.classList.add("is-no-image");
                    }}/>;
                  }
                  if (homeFeaturedRecipe.imageUrl) {
                    const featuredImageUrl = homeFeaturedRecipe.source.title === "Cookpad" ? cookpadImageVariant(homeFeaturedRecipe.imageUrl, "card") : homeFeaturedRecipe.imageUrl;
                    return <img ref={(node) => node?.setAttribute("fetchpriority", "high")} src={featuredImageUrl} alt={`Ảnh món ${homeFeaturedRecipe.name}`} decoding="async" referrerPolicy="no-referrer" onError={(event) => {
                      if (homeFeaturedRecipe.source.title === "Cookpad") fallbackCookpadImage(event, homeFeaturedRecipe);
                      else fallbackRecipeSourceImage(event, homeFeaturedRecipe);
                      if (event.currentTarget.hidden) event.currentTarget.closest(".home-feature")?.classList.add("is-no-image");
                    }}/>;
                  }
                  return <span aria-hidden="true">{homeFeaturedRecipe.emoji}</span>;
                })()}
              </button>
              <div className="home-feature-topline">
                <span className="home-feature-kicker">ĂN GÌ HÔM NAY</span>
                <div className="home-feature-actions">
                  {homeFeatureOptions.length > 1 && <button type="button" className={`home-feature-refresh${homeFeatureShufflePending ? " is-loading" : ""}`} disabled={homeFeatureShufflePending} onClick={shuffleHomeFeature} aria-label={homeFeatureShufflePending ? "Đang tải món từ các nguồn" : "Đổi món gợi ý ngẫu nhiên"} title={homeFeatureShufflePending ? "Đang tải món từ các nguồn" : "Đổi món ngẫu nhiên"}><RefreshCw size={15}/></button>}
                  <button className="home-feature-save" onClick={() => toggleFavorite(homeFeaturedRecipe.id)} aria-label={favorites.includes(homeFeaturedRecipe.id) ? "Bỏ lưu món" : "Lưu món"} aria-pressed={favorites.includes(homeFeaturedRecipe.id)}><Heart size={19} fill={favorites.includes(homeFeaturedRecipe.id) ? "currentColor" : "none"}/></button>
                </div>
              </div>
              <div className="home-feature-copy">
                <div className="home-feature-meta"><span><Clock size={14}/>{homeFeaturedRecipe.totalTime != null ? `~${homeFeaturedRecipe.totalTime} phút` : homeFeaturedRecipe.difficulty}</span></div>
                <h2>{homeFeaturedRecipe.name}</h2>
                {homeFeatureDescription && <p>{homeFeatureDescription}</p>}
                <button className="home-feature-cta" onClick={() => openRecipe(homeFeaturedRecipe)}>{homeFeaturedRecipe.steps.length ? "Xem công thức & cách nấu" : homeFeaturedRecipe.source.url ? "Xem công thức tại nguồn" : "Xem thông tin món"} <ArrowRight size={18}/></button>
              </div>
            </section> : <section className="home-feature-empty"><b>Chưa có công thức nổi bật</b><p>Mở thư viện để chọn món hoặc thêm nguyên liệu vào tủ.</p><button onClick={() => stock.length ? showBestTab() : setPage("fridge")}>{stock.length ? "Tìm món từ tủ lạnh" : "Thêm nguyên liệu"}<ArrowRight size={16}/></button></section>}
            <section className="home-meal-section" aria-labelledby="home-meal-title">
              <div className="home-meal-heading"><div><span className="home-section-kicker">GỢI Ý HÔM NAY</span><h2 id="home-meal-title">{isAfternoonSnackTime ? "Món ăn xế hôm nay" : "Mâm cơm hôm nay"}</h2></div>{homeMealCandidates.length > 1 && <button type="button" onClick={() => setHomeMealIndex((index) => index + 1)}><RefreshCw size={14}/> Đổi gợi ý</button>}</div>
              {homeMealCandidates.length ? <div className="home-meal-card">
                <div className="home-meal-list">{homeMealCandidates.map((recipe) => {
                  const image = recipeImageFor(recipe.id);
                  const thumbnail = (image as any)?.thumbPath ?? image?.cardImagePath ?? image?.imagePath ?? (recipe.imageUrl ? recipe.source.title === "Cookpad" ? cookpadImageVariant(recipe.imageUrl, "card") : recipe.imageUrl : undefined);
                  return <article className="home-meal-row" key={recipe.id}>
                    <button className="home-meal-recipe" onClick={() => openRecipe(recipe)}>
                      <span className="home-meal-image">{thumbnail ? <img src={thumbnail} alt={image?.imageType === "ai_illustration" ? `Ảnh minh họa AI cho món ${recipe.name}` : `Ảnh ${recipe.name}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(event) => recipe.source.title === "Cookpad" ? fallbackCookpadImage(event, recipe) : fallbackRecipeSourceImage(event, recipe)}/> : <span>{recipe.emoji}</span>}</span>
                      <span className="home-meal-copy"><small>{recipe.category}{recipe.totalTime != null ? ` · ${recipe.totalTime} phút` : ""}</small><b>{recipe.name}</b></span>
                    </button>
                    <button className="home-meal-open" onClick={() => openRecipe(recipe)} aria-label={`Xem ${recipe.name}`}><ChevronRight size={18}/></button>
                  </article>;
                })}</div>
                <div className="home-meal-actions"><button className="home-meal-shopping" onClick={() => addMissingRecipesToShopping(homeMealCandidates)}><ShoppingBasket size={16}/> Gom nguyên liệu</button><button className="home-meal-browse" onClick={() => setPage("explore")}>Chọn món khác <ArrowRight size={15}/></button></div>
              </div> : <div className="home-feature-empty"><b>Chưa có món gợi ý</b><button onClick={() => setPage("explore")}>Khám phá món <ArrowRight size={16}/></button></div>}
            </section>
            {tomorrowInfo && <button type="button" className="lunar-reminder" onClick={() => { setLunarCalendarMonth(new Date(tomorrow.getFullYear(), tomorrow.getMonth(), 1)); setLunarSelectedDate(localDateKey(tomorrow)); setLunarCalendarOpen(true); }}>
              <span className="lunar-reminder-icon"><Sun size={18}/></span><span><b>Ngày mai là ngày ăn chay</b><small>{tomorrowInfo.label} · {tomorrowLunar.day}/{tomorrowLunar.month} âm lịch</small></span><ChevronRight size={17}/>
            </button>}
            {lunarCalendarOpen && <div className="lunar-calendar-backdrop" role="presentation" onClick={() => setLunarCalendarOpen(false)}>
            <section className="lunar-planner lunar-planner-modal" role="dialog" aria-modal="true" aria-labelledby="lunar-planner-title" onClick={(event) => event.stopPropagation()}>
              <div className="lunar-planner-heading">
                <div><span className="home-section-kicker">LỊCH ÂM DƯƠNG</span><h2 id="lunar-planner-title">Lên món ngày rằm</h2></div>
                <div className="lunar-modal-actions"><button type="button" className="lunar-today-button" onClick={() => { setLunarCalendarMonth(new Date(clockNow.getFullYear(), clockNow.getMonth(), 1)); setLunarSelectedDate(lunarTodayKey); }}>Hôm nay</button><button type="button" className="lunar-close-button" aria-label="Đóng lịch" onClick={() => setLunarCalendarOpen(false)}>×</button></div>
              </div>
              <div className="lunar-calendar-card">
                <div className="lunar-calendar-header">
                  <button type="button" aria-label="Tháng trước" onClick={() => { const month = new Date(lunarCalendarYear, lunarCalendarMonthIndex - 1, 1); setLunarCalendarMonth(month); setLunarSelectedDate(localDateKey(month)); }}><ArrowLeft size={17}/></button>
                  <strong>{lunarCalendarMonthLabel}</strong>
                  <button type="button" aria-label="Tháng sau" onClick={() => { const month = new Date(lunarCalendarYear, lunarCalendarMonthIndex + 1, 1); setLunarCalendarMonth(month); setLunarSelectedDate(localDateKey(month)); }}><ArrowRight size={17}/></button>
                </div>
                <div className="lunar-calendar-grid lunar-calendar-weekdays" aria-hidden="true">{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((weekday) => <span key={weekday}>{weekday}</span>)}</div>
                <div className="lunar-calendar-grid">
                  {lunarCalendarCells.map((cell, index) => {
                    if (!cell) return <span className="lunar-calendar-empty" key={`empty-${index}`} aria-hidden="true"/>;
                    const isSelected = cell.key === lunarSelectedDate;
                    const isToday = cell.key === lunarTodayKey;
                    const observance = lunarDayInfo(cell.lunar, cell.monthLength);
                    const isVegetarianDay = observance !== null;
                    const ariaLabel = `${cell.date.getDate()} tháng ${cell.date.getMonth() + 1} dương lịch, ngày ${cell.lunar.day} tháng ${cell.lunar.month} âm lịch${observance ? `, ${observance.label}, ngày gợi ý món chay` : ""}`;
                    return <button type="button" key={cell.key} className={`lunar-calendar-day${isSelected ? " is-selected" : ""}${isToday ? " is-today" : ""}${isVegetarianDay ? " is-vegetarian-day" : ""}${cell.lunar.day === 1 ? " is-lunar-first" : ""}`} aria-label={ariaLabel} aria-pressed={isSelected} onClick={() => setLunarSelectedDate(cell.key)}>
                      <span className="lunar-solar-day">{cell.date.getDate()}</span>
                      <span className="lunar-day-number">{cell.lunar.day === 1 ? `1/${cell.lunar.month}` : cell.lunar.day}</span>
                    </button>;
                  })}
                </div>
                <div className="lunar-calendar-legend"><span><i className="legend-vegetarian"/>Ngày ăn chay</span><span><i className="legend-today"/>Hôm nay</span></div>
                <p className="lunar-calendar-note">Số lớn là ngày dương, số nhỏ là ngày âm · Lịch Việt Nam UTC+7</p>
              </div>
            </section></div>}
            <section className="home-pantry-board" aria-label="Nguyên liệu nhà đang có">
              <section className="board-pantry" aria-label="Nguyên liệu nhà đang có">
                <div className="board-section-heading">
                  <div><span className="board-kicker">BẾP NHÀ MÌNH</span><h2>Trong tủ lạnh <span>{stock.length}</span></h2></div>
                  {stock.length > 0 && <button className="board-text-action" onClick={() => setPage("fridge")}>Sửa tủ<ChevronRight size={15}/></button>}
                </div>
                {stock.length ? <>
                  <div className="board-ingredients">
                    {stock.slice(0, 5).map((item) => {
                      const ingredient = ingredients.find((entry) => entry.id === item.id);
                      const ingredientName = ingredient?.name ?? item.name ?? item.id.replace(/^custom-/, "").replace(/-/g, " ");
                      return <span className="board-ingredient" key={item.id}><IngredientVisual name={ingredientName} emoji={ingredient?.emoji ?? "🥣"} className="board-ingredient-icon"/><span>{ingredientName}</span></span>;
                    })}
                    {stock.length > 5 && <button className="board-more-ingredients" onClick={() => setPage("fridge")}>+{stock.length - 5}</button>}
                  </div>
                  <button className="board-pantry-footer" onClick={() => setPage("fridge")}>Xem số lượng và hạn dùng <ChevronRight size={14}/></button>
                </> : <div className="board-pantry-empty"><button className="board-add-button" onClick={() => setPage("fridge")}><Plus size={16}/> Thêm nguyên liệu</button></div>}
              </section>
              {stock.length > 0 && <button className="board-match-link" onClick={() => showBestTab()}><span aria-hidden="true"/><span>Tìm cách nấu từ những món này</span><ChevronRight size={15}/></button>}
            </section>
            {cookingTips?.length ? (() => {
              const tip = cookingTips[cookingTipIndex % cookingTips.length];
              return <aside className="kitchen-tip" aria-label="Mẹo hay từ nguồn công thức">
                <span className="kitchen-tip-icon"><Lightbulb size={20}/></span>
                <div className="kitchen-tip-content">
                  <div className="kitchen-tip-title"><b>Mẹo hay</b></div>
                  <strong className="kitchen-tip-heading">{tip.subheading ?? tip.title}</strong>
                  {tip.text && <p>{shortSourceTip(tip.text)}</p>}
                </div>
              </aside>;
            })() : homeFeaturedRecipe?.tips[0] && <aside className="kitchen-tip" aria-label={`Mẹo nấu ${homeFeaturedRecipe.name}`}><span className="kitchen-tip-icon"><Lightbulb size={20}/></span><div><b>Mẹo nhỏ gian bếp</b><p>{shortSourceTip(homeFeaturedRecipe.tips[0])}</p><small>Mẹo từ hướng dẫn món {homeFeaturedRecipe.name}</small></div></aside>}
            {flexibleSuggestions.length > 0 && <FlexibleSuggestionPanel recipes={flexibleSuggestions} onOpen={openRecipe} compact/>}
            {stock.length > 0 && <section className="suggestion-preview">
              <div className="suggestion-preview-head"><div><h2>{previewRecommendationTitle}</h2></div><button onClick={() => stock.length ? showBestTab() : setPage("explore")}>{stock.length ? "Tất cả món" : "Khám phá"} <ChevronRight size={15}/></button></div>
              {previewRecommendations.length ? (
                <div className="preview-scroll">
                  {previewRecommendations.slice(0, 3).map((item) => {
                    const recipe = recipeById.get(item.recipeId)!;
                    return <RecipeCard key={recipe.id} compact={isMobileLayout} recipe={recipe} missing={item.missingIngredients} owned={item.matchedIngredients} ratio={item.matchPercentage} urgent={item.urgent} quantityStatus={item.quantityStatus} score={stock.length ? item.score : undefined} reasons={item.reasons} substitutions={item.substitutions} ingredientName={(id) => recommendationName(recipe, id)} onClick={() => openRecipe(recipe)} />;
                  })}
                </div>
              ) : <div className="preview-empty"><span className="preview-empty-mark"><CookingPot size={21}/></span><div><b>{stock.length ? "Thêm một nguyên liệu hoặc chọn món khác" : "Gợi ý sẽ dựa trên tủ lạnh của bạn"}</b><p>{stock.length ? "Mở thư viện để chọn món rồi xem nguyên liệu còn thiếu." : "Thêm rau, đạm hoặc món ăn sẵn — không cần đủ một công thức."}</p></div><button onClick={() => stock.length ? setPage("explore") : setPage("fridge")}>{stock.length ? "Tìm món khác" : "Thêm nguyên liệu"}<ChevronRight size={15}/></button></div>}
            </section>}
            {stock.length > 0 && <section className={`home-use-soon${useSoonItems.length ? "" : " no-priority"}`}>
              <div className="section-title-row"><div><h2>Cần dùng sớm</h2></div>{useSoonItems.length > 0 && <button className="text-button" onClick={() => showTab("use_soon")}>Xem món <ChevronRight size={15}/></button>}</div>
              {useSoonItems.length ? <div className="use-soon-list">{useSoonItems.map((item) => {
                const ingredient = ingredients.find((entry) => entry.id === item.id);
                const name = ingredient?.name ?? item.name ?? item.id.replace(/^custom-/, "").replace(/-/g, " ");
                return <div className="use-soon-item" key={item.id}><span>{ingredient?.emoji ?? "🥣"}</span><div><b>{name}</b><small>{item.fresh === "urgent" ? "Nên dùng hôm nay" : item.fresh === "soon" ? "Sắp hết hạn" : `Hạn dùng ${item.expiresAt}`}</small></div><span className="use-soon-qty">{item.quantity} {item.unit}</span></div>;
              })}</div> : <div className="use-soon-empty"><span>✓</span><div><b>Chưa có món cần ưu tiên</b></div></div>}
            </section>}
          </>
        )}
        {page !== "home" && page !== "fridge" && page !== "ideas" && page !== "cook" && page !== "shopping" && <div className={`greeting${page === "explore" ? " explore-lead" : ""}`}>
          <h1>
            {page === "favorites" ? "Sổ tay món ngon" : page === "explore" ? "Chợ hôm nay có gì ngon?" : label}
          </h1>
        </div>}
        {(page === "fridge" || page === "ideas") && (
          <>
            {page === "fridge" && <>
            <section className="page-lead fridge-lead">
              <span className="screen-kicker"><Leaf size={14}/> BẾP NHÀ MÌNH</span>
              <h1>Tủ lạnh nhà mình</h1>
              <p>Ghi lại nguyên liệu đang có để tiện theo dõi và dùng đúng lúc.</p>
            </section>
            <section className="fridge-ideas-entry" aria-label="Gợi ý bữa ăn">
              <span className="fridge-ideas-entry-icon"><CookingPot size={20}/></span>
              <div><span className="screen-kicker">CHƯA BIẾT NẤU GÌ?</span><h2>Lên ý tưởng cho bữa ăn hôm nay</h2><p>Nấu Đại Đi sẽ gợi ý món theo sở thích và nguyên liệu sẵn có trong tủ.</p></div>
              <button type="button" className="fridge-planner-primary" onClick={startMealIdeas}>Gợi ý bữa ăn <ArrowRight size={17}/></button>
            </section>
            </>}

            {page === "ideas" && <section className={`fridge-today-prompt meal-suggestion-form${fridgePlanStep !== "results" ? " meal-wizard-layout" : ""}${fridgePlanStep === "intent" ? " meal-intent-layout" : ""}`} aria-label="Gợi ý món hôm nay">
              {fridgePlanStep !== "results" && <div className="fridge-ideas-banner"><img className="is-hero-art" src="/images/meal-ideas/hero-banner.png" alt="Món ăn nóng hổi, rau xanh và nước chấm"/><div className="fridge-ideas-banner-copy"><span>CÔNG THỨC TRONG THƯ VIỆN</span><b>Chọn món bạn thèm, tủ lạnh sẽ giúp chọn phần còn lại</b></div></div>}
              {fridgePlanStep === "results" ? <div className="meal-wizard-result-intro"><div><h1>Món gợi ý hôm nay</h1><p>Xếp theo nguyên liệu trong tủ và lựa chọn của bạn.</p></div><button type="button" className="meal-edit-choices" onClick={editMealIdeas}><SlidersHorizontal size={15}/> Sửa</button></div> : <>
                {(() => { const stepIndex = currentMealWizardSteps.indexOf(fridgePlanStep); return <div className="meal-wizard-progress" aria-label={`Câu ${stepIndex + 1} trên ${currentMealWizardSteps.length}`}><span>BƯỚC {String(stepIndex + 1).padStart(2, "0")} / {String(currentMealWizardSteps.length).padStart(2, "0")}</span><div><i style={{ width: `${((stepIndex + 1) / currentMealWizardSteps.length) * 100}%` }}/></div></div>; })()}
                {mealFlowContext.length > 0 && <div className="meal-flow-context"><span>Đang chọn</span>{mealFlowContext.map((label) => <b key={label}>{label}</b>)}</div>}
                {fridgePlanStep === "intent" && <section className="meal-question meal-wizard-active meal-intent-question" aria-labelledby="meal-intent-title">
                  <div className="meal-question-heading"><div><span className="screen-kicker">CÂU HỎI 1 · CHỌN NHÓM MÓN</span><h1 id="meal-intent-title">Hôm nay bạn muốn ăn món gì?</h1><p>Chọn món chính cho bữa này. Bạn có thể chọn nhiều nhóm.</p></div></div>
                  <div className="meal-answer-list" role="group" aria-label="Nhóm món muốn ăn">
                    {[
                      { id: "rice-side" as const, label: "Món cơm nhà", art: "rice" },
                      { id: "noodles" as const, label: "Bún / mì / phở", art: "pho" },
                      { id: "salad" as const, label: "Gỏi / món trộn", art: "light" },
                      { id: "soup" as const, label: "Canh / súp", art: "soup" },
                      { id: "snack" as const, label: "Ăn vặt / bánh", art: "snacks" },
                    ].map((option) => <button type="button" key={option.id} className={fridgeMealIntents.includes(option.id) ? "is-selected" : ""} aria-pressed={fridgeMealIntents.includes(option.id)} onClick={() => { const next = toggleMealChoice(fridgeMealIntents, option.id); setFridgeMealIntents(next); const allowedMethods = methodsForMealIntents(next); setFridgeMealMethods((selected) => selected.filter((method) => allowedMethods.some((allowed) => allowed.id === method))); }}><img src={`/images/meal-ideas/${option.art}.webp`} alt=""/><span>{option.label}</span><span className="meal-answer-check">{fridgeMealIntents.includes(option.id) && <Check size={15}/>}</span></button>)}
                  </div>
                  {fridgeMealIntents.length > 0 && <div className="meal-selection-summary"><CheckCircle2 size={16}/><span>Đã chọn: <b>{mealIntentOptions.filter((option) => fridgeMealIntents.includes(option.id)).map((option) => option.label).join(" · ")}</b></span></div>}
                </section>}
                {fridgePlanStep === "protein" && <section className="meal-question meal-wizard-active" aria-labelledby="meal-protein-title">
                  <div className="meal-question-heading"><div><span className="screen-kicker">CÂU HỎI 2 · MÓN CHÍNH</span><h1 id="meal-protein-title">Bạn muốn món có đạm gì?</h1><p>Chọn loại đạm hợp với nhóm món vừa chọn. App vẫn dò toàn bộ công thức và ưu tiên món tận dụng đồ trong tủ.</p></div></div>
                  <button type="button" className={`meal-protein-any${fridgeIngredientIds.length ? "" : " is-selected"}`} aria-pressed={!fridgeIngredientIds.length} onClick={() => setFridgeIngredientIds([])}>Không kén</button>
                  <div className="meal-protein-grid" role="group" aria-label="Nhóm đạm yêu thích">{quickMealIngredientOptions.filter((item) => ["chicken", "pork", "beef", "duck", "quail", "fish", "shrimp", "squid", "crab", "clams", "egg", "tofu"].includes(item.id)).map((item) => <button type="button" key={item.id} className={fridgeIngredientIds.includes(item.id) ? "is-selected" : ""} aria-pressed={fridgeIngredientIds.includes(item.id)} onClick={() => setFridgeIngredientIds((selected) => toggleMealChoice(selected, item.id))}><IngredientVisual name={item.name} emoji={item.emoji} className="meal-protein-icon"/><span>{item.name}</span>{fridgeIngredientIds.includes(item.id) && <Check size={14}/>}</button>)}</div>
                </section>}
                {fridgePlanStep === "method" && <section className="meal-question meal-wizard-active" aria-labelledby="meal-method-title">
                  <div className="meal-question-heading"><div><span className="screen-kicker">CÂU HỎI 3 · KIỂU CHẾ BIẾN</span><h1 id="meal-method-title">{mealMethodQuestionTitle}</h1><p>{mealMethodQuestionNote}</p></div></div>
                  {visibleMealMethodOptions.length > 0 ? <div className="meal-method-grid" role={isNoodleFormStep ? "radiogroup" : "group"} aria-label="Cách chế biến phù hợp với nhóm món đã chọn">{visibleMealMethodOptions.map((option) => <button type="button" role={isNoodleFormStep ? "radio" : undefined} key={option.id} className={fridgeMealMethods.includes(option.id) ? "is-selected" : ""} aria-checked={isNoodleFormStep ? fridgeMealMethods.includes(option.id) : undefined} aria-pressed={!isNoodleFormStep ? fridgeMealMethods.includes(option.id) : undefined} onClick={() => setFridgeMealMethods((selected) => isNoodleFormStep ? [option.id] : toggleMealChoice(selected, option.id))}><span>{option.emoji}</span>{option.label}{fridgeMealMethods.includes(option.id) && <Check size={14}/>}</button>)}</div> : <div className="meal-method-unavailable"><CookingPot size={18}/><span>{selectedMealIntentLabels.includes("Gỏi / món trộn") ? "Thư viện chưa phân loại cách chế biến riêng cho món gỏi / trộn." : "Thư viện chưa phân loại cách chế biến riêng cho nhóm này."} Bạn có thể bỏ qua để app tự xếp món theo các lựa chọn trước.</span></div>}
                </section>}
                {fridgePlanStep === "time" && <section className="meal-question meal-time-question meal-wizard-active" aria-labelledby="meal-time-title">
                  <div className="meal-question-heading"><div><span className="screen-kicker">CÂU HỎI {currentMealWizardSteps.length} · THỜI GIAN</span><h1 id="meal-time-title">Bạn có bao nhiêu thời gian?</h1><p>App chỉ ưu tiên món có tổng thời gian được ghi rõ; món thiếu dữ liệu vẫn được giữ lại ở gợi ý thêm.</p></div></div>
                  <div className="meal-time-options" role="radiogroup" aria-label="Giới hạn tổng thời gian nấu">{mealTimeOptions.map((option) => <button type="button" role="radio" aria-checked={fridgeMealTime === option.id} key={option.id} className={fridgeMealTime === option.id ? "is-selected" : ""} onClick={() => setFridgeMealTime(option.id)}><span className="meal-time-radio"/><span><b>{option.label}</b><small>{option.note}</small></span></button>)}</div>
                </section>}
                <div className="fridge-wizard-actions">
                  {fridgePlanStep !== "intent" && <button type="button" className="fridge-wizard-back" onClick={previousMealIdeaStep}><ArrowLeft size={16}/> Quay lại</button>}
                  {fridgePlanStep === "time" ? <button type="button" className="fridge-planner-primary fridge-prompt-submit" onClick={showAllFridgeRecommendations}><Sparkles size={17}/>Gợi ý món<ArrowRight size={17}/></button> : <><button type="button" className="meal-wizard-skip" onClick={skipMealIdeaQuestion}>Bỏ qua</button><button type="button" className="fridge-planner-primary fridge-prompt-submit" onClick={advanceMealIdeaStep}>Tiếp theo<ArrowRight size={17}/></button></>}
                </div>
              </>}
            </section>}
            {page === "fridge" && <>
            <section className="input-card">
              <div className="add-heading"><div><b>Thêm vào tủ</b></div><button type="button" className={pickerOpen ? "picker-toggle active" : "picker-toggle"} onClick={() => setPickerOpen((v) => !v)} aria-expanded={pickerOpen} aria-controls="ingredient-picker"><Grid2X2 size={16}/>{pickerOpen ? "Thu gọn" : "Chọn nhanh"}</button></div>
              <label className="searchbox">
                <Search size={19} />
                <input
                  value={query}
                  aria-label="Tìm hoặc nhập nguyên liệu"
                  onChange={(e) => { setQuery(e.target.value); setPickerMessage(""); setPickerUndoId(""); setUndoRemovedStock(null); }}
                  placeholder="Tìm nguyên liệu: cà rốt, thịt gà…"
                />
                <button
                  className="round-add"
                  onClick={addCustom}
                  aria-label="Thêm nguyên liệu"
                >
                  <Plus size={18} />
                </button>
              </label>
              {pickerMessage && <div className="picker-status" role="status" aria-live="polite"><span>{pickerMessage}</span>{(pickerUndoId || undoRemovedStock) && <button type="button" onClick={() => {
                if (undoRemovedStock) {
                  setStock((items) => items.some((item) => item.id === undoRemovedStock.id) ? items : [...items, undoRemovedStock]);
                  setPickerMessage(`Đã khôi phục ${ingredients.find((item) => item.id === undoRemovedStock.id)?.name ?? undoRemovedStock.name ?? undoRemovedStock.id} vào tủ lạnh.`);
                  setUndoRemovedStock(null);
                } else {
                  setStock((items) => items.filter((item) => item.id !== pickerUndoId));
                  setPickerMessage("Đã hoàn tác.");
                }
                setPickerUndoId("");
              }}>Hoàn tác</button>}</div>}
              {deferredIngredientQuery && (
                <div className="suggestions" role="group" aria-label="Kết quả tìm nguyên liệu">
                  {searchItems.slice(0, 5).map((item) => (
                    <button type="button" key={item.id} onClick={() => add(item.id)}>
                      <span>{item.name}</span><Plus size={17} aria-hidden="true" />
                    </button>
                  ))}
                  {!searchItems.length && (
                    <button type="button" onClick={addCustom}>
                      <span>Thêm “{deferredIngredientQuery}” của riêng bạn</span><Plus size={17} aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
              {pickerOpen && !query && (
                <div className="ingredient-picker" id="ingredient-picker">
                  <section className="picker-popular" aria-label="Danh mục nguyên liệu chọn nhanh">
                    {quickPickerGroups.map((group) => <section className="quick-ingredient-group" key={group.label} aria-label={group.label}>
                      <h3>{group.label}<span>{group.items.length}</span></h3>
                      <div className="ingredient-chip-list">{group.items.map((item) => {
                        const selected = ids.has(item.id);
                        return <button type="button" key={item.id} className={`ingredient-chip${selected ? " selected" : ""}`} aria-pressed={selected} onClick={() => selected ? setStock((stockItems) => stockItems.filter((stockItem) => stockItem.id !== item.id)) : add(item.id)}><IngredientVisual name={item.name} emoji={item.emoji} className="ingredient-chip-emoji"/><span>{item.name}</span>{selected ? <Check size={13}/> : <Plus size={13}/>}</button>;
                      })}</div>
                    </section>)}
                  </section>
                </div>
              )}
            </section>
            {stock.length > 0 && <section className="pantry-head">
              <h2>Nguyên liệu đang có <span className="count">{stock.length}</span></h2>
            </section>}
            {stock.length === 0 && !pickerOpen ? (
              <div className="empty-pantry">
                <span className="empty-icon"><CookingPot size={23} aria-hidden="true" /></span>
                <div><b>Tủ lạnh đang trống</b><p>Thêm vài nguyên liệu để nhận gợi ý món phù hợp.</p></div>
                <button type="button" className="text-button" onClick={() => setPickerOpen(true)}>Chọn nguyên liệu</button>
              </div>
            ) : stock.length > 0 ? (
              <div className="pantry">
                {stock.map((item) => {
                  const ing = ingredients.find((x) => x.id === item.id);
                  const nm =
                    ing?.name ??
                    item.id.replace("custom-", "").replace(/-/g, " ");
                  return (
                    <article className={`ingredient visual-food-card${isExpired(item) ? " is-expired" : ""}`} key={item.id}>
                      <div className="visual-food-card-top">
                        <IngredientVisual name={nm} emoji={ing?.emoji ?? "✨"} className="ingredient-emoji" />
                        <div className="visual-food-card-actions">
                          <button type="button" className={`visual-food-edit-toggle${editingStockId === item.id ? " is-open" : ""}`} aria-expanded={editingStockId === item.id} aria-label={`${editingStockId === item.id ? "Đóng chỉnh sửa" : "Sửa thông tin"} ${nm}`} onClick={() => toggleStockEditor(item)}>{editingStockId === item.id ? <Check size={16}/> : <Pencil size={14}/>}</button>
                          <button type="button" className="visual-food-delete-toggle" aria-label={`Xóa ${nm} khỏi tủ lạnh`} title={`Xóa ${nm}`} onClick={() => {
                            setStock((items) => items.filter((stockItem) => stockItem.id !== item.id));
                            setPickerMessage(`Đã xóa ${nm} khỏi tủ lạnh.`);
                            setPickerUndoId("");
                            setUndoRemovedStock(item);
                            showToast(`Đã xóa ${nm} khỏi tủ lạnh.`);
                          }}><Trash2 size={15} aria-hidden="true"/></button>
                        </div>
                      </div>
                      <button type="button" className="visual-food-summary" aria-label={`Sửa số lượng và tình trạng ${nm}`} aria-expanded={editingStockId === item.id} onClick={() => toggleStockEditor(item)}>
                        <b>{nm}</b>
                        <span className="visual-food-divider"/>
                        <span className="visual-food-summary-meta"><span className="visual-food-quantity">{item.quantity} {item.unit}</span><span className={`visual-food-status ${item.fresh}`}><i aria-hidden="true"/>{item.fresh === "fresh" ? "Tươi" : item.fresh === "soon" ? "Sắp hết" : item.fresh === "urgent" ? "Dùng ngay" : "Đã hỏng"}</span></span>
                      </button>
                      <div className={`visual-food-storage-row${isExpired(item) ? " is-expired" : ""}`}>
                        <button type="button" className={`visual-food-expiry${isExpired(item) ? " is-expired" : ""}`} aria-label={`Sửa hạn dùng ${nm}: ${expiryLabel(item)}`} onClick={() => toggleStockEditor(item)}><CalendarDays size={13} aria-hidden="true"/><span>{expiryLabel(item)}</span></button>
                        <button type="button" className={`visual-food-location${stockLocation(item) === "freezer" ? " is-frozen" : ""}`} aria-label={`Chỉnh vị trí bảo quản ${nm}`} onClick={() => toggleStockEditor(item)}><span aria-hidden="true"/>{stockLocation(item) === "pantry" ? "Ngoài" : stockLocation(item) === "freezer" ? "Đông" : "Mát"}</button>
                      </div>
                      {isExpired(item) && <small className="expired-label">Quá hạn · bỏ khỏi gợi ý</small>}
                    </article>
                  );
                })}
                <button type="button" className="visual-food-add" onClick={() => setPickerOpen(true)}><span><Plus size={24}/></span><b>Thêm nguyên liệu</b><small>Chọn món có sẵn hoặc tìm kiếm</small></button>
              </div>
            ) : null}
            {stock.length > 0 && <div className="expiry-note">
              <span>⏰</span>
              <p>Thêm hạn dùng để ưu tiên nguyên liệu sắp hết hạn.</p>
            </div>}
            </>}
            {page === "ideas" && <>
            {fridgePlanStep === "results" && <section className="fridge-recommendations" id="fridge-recommendations" aria-labelledby="fridge-recommendations-title">
              {mealSourcesPending && <p className="meal-data-status" role="status"><span className="meal-loading-dot"/>Đang tải thêm công thức từ catalog…</p>}
              {!mealSourcesPending && mealCalculationLoad === "loading" && <p className="meal-data-status" role="status"><span className="meal-loading-dot"/>Đang đối chiếu nguyên liệu và xếp món phù hợp…</p>}
              {!mealSourcesPending && mealCalculationLoad === "error" && <p className="meal-source-warning" role="status">Chưa tính được danh sách món. Thử sửa lựa chọn hoặc mở lại trang gợi ý.</p>}
              {mealSourceErrors.length > 0 && <p className="meal-source-warning" role="status">Chưa tải được {mealSourceErrors.join(", ")}. Các nguồn còn lại vẫn được dùng để gợi ý.</p>}
              {!mealSourcesPending && mealCalculationLoad === "ready" && pantryMealSuggestions.length === 0 && choiceMealSuggestions.length === 0 && <div className="fridge-group-empty"><b>Chưa có công thức khớp sở thích ăn kiêng hiện tại</b><p>Không bỏ qua kiêng kỵ đã lưu. Bạn có thể điều chỉnh lựa chọn phía trên hoặc xem lại sở thích ăn uống.</p></div>}
              {pantryMealSuggestions.length > 0 && <section className="fridge-result-group meal-primary-group" aria-labelledby="meal-matches-title">
                <div className="fridge-result-group-heading"><div><h3 id="meal-matches-title">Ưu tiên nguyên liệu trong tủ</h3><p>Món có thể tận dụng đồ bạn đang có.</p></div></div>
                <div className="recipe-list meal-result-recipes">{pantryMealSuggestions.slice(0, recommendationLimit).map((suggestion) => {
                  const baseRecipe = recipeById.get(suggestion.recipe.id);
                  if (!baseRecipe) return null;
                  const displayRecipe = mealSuggestionRecipeFor(suggestion.recipe, baseRecipe);
                  const result = suggestion.recommendation;
                  const readinessLabel = result.category === "ready" ? "Nấu được ngay" : result.category === "use_soon" ? "Dùng sớm" : result.category === "substitution" ? "Có thể thay" : result.quantityStatus === "unknown" && result.missingIngredients.length === 0 ? "Chưa rõ lượng" : result.missingIngredients.length ? "Còn thiếu" : "Gần đủ";
                  const firstRelevantIngredient = result.matchedIngredients[0];
                  const recommendationReason = firstRelevantIngredient ? `Có ${recommendationName(displayRecipe, firstRelevantIngredient)} trong tủ` : undefined;
                  return <article className="meal-result-item" key={displayRecipe.id}><RecipeCard recommendationView recommendationStatus={readinessLabel} recommendationReason={recommendationReason} recipe={displayRecipe} missing={result.missingIngredients} owned={result.matchedIngredients} ratio={result.matchPercentage} urgent={result.urgent} quantityStatus={result.quantityStatus} quantityShortages={result.quantityShortages} score={result.score} reasons={[]} substitutions={result.substitutions} ingredientName={(id) => recommendationName(displayRecipe, id)} onClick={() => openRecipe(displayRecipe)}/></article>;
                })}</div>
                {pantryMealSuggestions.length > recommendationLimit && <button className="recommendation-load-more" onClick={() => setRecommendationLimit((current) => current + RECOMMENDATION_PAGE_SIZE)}>Xem thêm món</button>}
              </section>}
              {choiceMealSuggestions.length > 0 && <section className="fridge-result-group meal-additional-group" aria-labelledby="meal-additional-title">
                <div className="fridge-result-group-heading"><div><h3 id="meal-additional-title">Gợi ý theo lựa chọn của bạn</h3><p>Xếp theo nhóm món, đạm, cách nấu và thời gian bạn chọn.</p></div></div>
                <div className="recipe-list meal-result-recipes">{choiceMealSuggestions.slice(0, recommendationLimit).map((suggestion) => {
                  const baseRecipe = recipeById.get(suggestion.recipe.id);
                  if (!baseRecipe) return null;
                  const displayRecipe = mealSuggestionRecipeFor(suggestion.recipe, baseRecipe);
                  const result = suggestion.recommendation;
                  const readinessLabel = result.category === "ready" ? "Nấu được ngay" : result.category === "use_soon" ? "Dùng sớm" : result.category === "substitution" ? "Có thể thay" : result.quantityStatus === "unknown" && result.missingIngredients.length === 0 ? "Chưa rõ lượng" : result.missingIngredients.length ? "Còn thiếu" : "Gần đủ";
                  const matchingIntents = mealIntentOptions.filter((option) => fridgeMealIntents.includes(option.id) && recipeMealIntents(displayRecipe).includes(option.id)).map((option) => option.label);
                  const recommendationReason = matchingIntents.length ? `Hợp nhóm ${matchingIntents[0].toLocaleLowerCase("vi-VN")}` : fridgeMealTime !== "any" && suggestion.timeStatus === "within" ? "Trong khoảng thời gian bạn chọn" : "Món gợi ý từ thư viện";
                  return <article className="meal-result-item" key={displayRecipe.id}><RecipeCard recommendationView recommendationStatus={readinessLabel} recommendationReason={recommendationReason} recipe={displayRecipe} missing={result.missingIngredients} owned={result.matchedIngredients} ratio={result.matchPercentage} urgent={result.urgent} quantityStatus={result.quantityStatus} quantityShortages={result.quantityShortages} score={result.score} reasons={[]} substitutions={result.substitutions} ingredientName={(id) => recommendationName(displayRecipe, id)} onClick={() => openRecipe(displayRecipe)}/></article>;
                })}</div>
                {choiceMealSuggestions.length > recommendationLimit && <button className="recommendation-load-more" onClick={() => setRecommendationLimit((current) => current + RECOMMENDATION_PAGE_SIZE)}>Xem thêm món</button>}
              </section>}
            </section>}
            </>}
          </>
        )}
        {page === "explore" && (
          <>
            <div className="library-tools">
              <label className="searchbox library-search"><Search size={17}/><input ref={librarySearchRef} id="library-search" aria-label="Tìm món hoặc nguyên liệu" value={libraryQuery} onChange={(event) => setLibraryQuery(event.target.value)} placeholder="Tìm món hoặc nguyên liệu…"/>{libraryQuery && <button type="button" className="library-query-clear" onClick={() => setLibraryQuery("")} aria-label="Xóa từ khóa tìm món"><X size={16}/></button>}</label>
            </div>
            {!libraryQuery.trim() && <>
            <div className="explore-dish-group-bar" role="group" aria-label="Lọc theo nhóm món">
              <button className={exploreDishGroup === "all" ? "active" : ""} onClick={() => { setExploreDishGroup("all"); setLibraryCategory("Tất cả"); }} aria-pressed={exploreDishGroup === "all"}>Tất cả</button>
              {exploreDishGroups.map((group) => {
              const Icon = group.icon === "rice" ? CookingPot : group.icon === "noodle" ? UtensilsCrossed : group.icon === "vegan" ? Leaf : group.icon === "soup" ? UtensilsCrossed : group.icon === "stir" ? CookingPot : group.icon === "fried" ? Flame : group.icon === "roll" ? Grid2X2 : group.icon === "sauce" ? CookingPot : group.icon === "snacks" ? Grid2X2 : group.icon === "tet" ? Sparkles : ChefHat;
              return <button key={group.id} className={exploreDishGroup === group.id ? "active" : ""} onClick={() => { setExploreDishGroup((current) => current === group.id ? "all" : group.id); setLibraryCategory("Tất cả"); }} aria-pressed={exploreDishGroup === group.id}><Icon size={14}/>{group.title}</button>;
              })}
            </div>
            {exploreDishGroup !== "all" && <p className="explore-group-result-count" aria-live="polite">{exploreDishGroups.find((group) => group.id === exploreDishGroup)?.title}</p>}
            </>}
            {visibleLibraryResults.length ? <div className="recipe-list library-list">{visibleLibraryResults.map((group) => {
              const entry = group.primary;
              if (entry.kind === "recipe") {
                const recipe = entry.recipe;
                const image = recipeImageFor(recipe.id);
                const aiIllustration = image?.imageType === "ai_illustration";
                const cookpadItem = recipe.source.title === "Cookpad" ? cookpadCatalog?.find((item) => item.id === recipe.id) : undefined;
                const ingredientCount = cookpadItem?.ingredient_count ?? recipe.ingredients.length;
                const meta = [recipe.totalTime ? `${recipe.totalTime} phút` : "", `${ingredientCount} nguyên liệu`].filter(Boolean).join(" · ");
                const hasCookpadDetail = recipe.source.title === "Cookpad" && cookpadCatalog?.some((item) => item.id === recipe.id && item.has_detail);
                return <button className="library-card" key={entry.key} onClick={() => openLibraryCandidate(group)}><span className={`library-emoji${image || recipe.imageUrl ? " has-recipe-image" : ""}`} data-emoji={recipe.emoji}>{image ? <img src={image.cardImagePath ?? image.imagePath} alt={aiIllustration ? `Ảnh minh họa AI cho món ${recipe.name}` : `Ảnh món ${recipe.name}`} loading="lazy" decoding="async" onError={(event) => event.currentTarget.parentElement?.classList.add("image-unavailable")}/> : recipe.imageUrl ? <img src={recipe.source.title === "Cookpad" ? cookpadImageVariant(recipe.imageUrl, "card") : recipe.imageUrl} alt={`Ảnh món ${recipe.name}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(event) => recipe.source.title === "Cookpad" ? fallbackCookpadImage(event, recipe) : fallbackRecipeSourceImage(event, recipe)}/> : recipe.emoji}</span><span className="library-card-content"><span className="library-card-title">{recipe.name}</span><span className="library-card-meta">{aiIllustration ? "Ảnh AI · " : ""}{meta}</span><span className="library-card-cta">{recipe.source.title === "Cookpad" ? hasCookpadDetail ? "Xem công thức & cách nấu" : "Xem chi tiết" : "Xem chi tiết"} <ChevronRight size={16}/></span></span></button>;
              }
              if (entry.kind === "mnnm") {
                const item = entry.item;
                const image = recipeImageFor(item.id);
                const minutes = durationMinutes(item.total_time);
                const meta = [minutes ? `${minutes} phút` : "", `${item.ingredient_count} nguyên liệu`].filter(Boolean).join(" · ");
                return <button className="library-card mnnm-recipe-card" key={entry.key} onClick={() => openLibraryCandidate(group)}><span className={`library-emoji${image || item.image_url ? " has-recipe-image" : ""}`} data-emoji="🍲">{image ? <img src={image.cardImagePath ?? image.imagePath} alt={`Ảnh món ${item.name}`} loading="lazy" decoding="async" onError={(event) => event.currentTarget.parentElement?.classList.add("image-unavailable")}/> : item.image_url ? <img src={item.image_url} alt={`Ảnh món ${item.name}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(event) => fallbackMnnmImage(event, item)}/> : <span className="recipe-image-placeholder"><b>🍲</b><small>Chưa có ảnh</small></span>}</span><span className="library-card-content"><span className="library-card-title">{item.name}</span><span className="library-card-meta">{meta}</span><span className="library-card-cta">{item.has_instructions && item.has_ingredients ? "Xem công thức & cách nấu" : item.has_ingredients ? "Xem nguyên liệu" : "Xem thông tin món"} <ChevronRight size={16}/></span></span></button>;
              }
              if (entry.kind === "anchay") {
                const item = entry.item;
                const meta = [item.total_time_minutes ? `${item.total_time_minutes} phút` : "", item.ingredient_count ? `${item.ingredient_count} nguyên liệu` : ""].filter(Boolean).join(" · ");
                return <button className="library-card mnnm-recipe-card" key={entry.key} onClick={() => openLibraryCandidate(group)}><span className={`library-emoji${item.image_url ? " has-recipe-image" : ""}`} data-emoji="🍲">{item.image_url ? <img src={item.image_url} alt={`Ảnh món ${item.name} từ AnChay`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(event) => event.currentTarget.parentElement?.classList.add("image-unavailable")}/> : <span className="recipe-image-placeholder"><b>🍲</b><small>Chưa có ảnh</small></span>}</span><span className="library-card-content"><span className="library-card-title">{item.name}</span><span className="library-card-meta">{meta}</span><span className="library-card-cta">{item.has_instructions && item.has_ingredients ? "Xem công thức & cách nấu" : item.has_ingredients ? "Xem nguyên liệu" : "Xem thông tin món"} <ChevronRight size={16}/></span></span></button>;
              }
              const item = entry.item;
              const image = recipeImageFor(entry.key);
              const aiIllustration = image?.imageType === "ai_illustration";
              const meta = [item.ingredients ? `${item.ingredients.length} nguyên liệu` : ""].filter(Boolean).join(" · ");
              return <button className="library-card source-recipe-card" key={entry.key} onClick={() => openLibraryCandidate(group)}><span className={`library-emoji${image ? " has-recipe-image" : ""}`} data-emoji="🍲">{image ? <img src={image.cardImagePath ?? image.imagePath} alt={aiIllustration ? `Ảnh minh họa AI cho món ${item.name}` : `Ảnh món ${item.name}`} loading="lazy" decoding="async" onError={(event) => event.currentTarget.parentElement?.classList.add("image-unavailable")}/> : <span className="recipe-image-placeholder"><b>🍲</b><small>Chưa có ảnh</small></span>}</span><span className="library-card-content"><span className="library-card-title">{item.name}</span><span className="library-card-meta">{aiIllustration ? "Ảnh AI · " : ""}{meta}</span><span className="library-card-cta">{item.has_instructions && item.has_ingredients ? "Xem công thức" : item.has_ingredients ? "Xem nguyên liệu" : "Xem thông tin món"} <ChevronRight size={16}/></span></span></button>;
            })}</div> : mnnmLoad === "loading" || knorrLoad === "loading" ? <p role="status" className="source-catalog-state">Đang tải danh sách món…</p> : <div className="no-results"><span>🔎</span><h3>Không tìm thấy món phù hợp</h3><p>Thử tên món hoặc nguyên liệu khác, hoặc bỏ bớt bộ lọc.</p></div>}
            {exploreGroupedResults.length > libraryLimit && <button className="recommendation-load-more" onClick={() => setLibraryLimit((current) => current + 30)}>Xem thêm {Math.min(30, exploreGroupedResults.length - libraryLimit)} món</button>}
            {mnnmLoad === "error" && <p role="alert" className="source-catalog-state">Chưa tải được danh sách món MNMN. <button className="text-button" onClick={() => { setMnnmCatalog(null); setMnnmRetry((current) => current + 1); }}>Thử tải lại</button></p>}
            {knorrLoad === "error" && <p role="alert" className="source-catalog-state">Chưa tải được danh sách món Knorr. <button className="text-button" onClick={() => { setKnorrRecipes(null); setKnorrRetry((current) => current + 1); }}>Thử tải lại</button></p>}
          </>
        )}
        {page === "trending" && (
          <>
            <section className="trending-intro">
              <div className="recipe-intro-icon"><BookOpen size={21}/></div>
              <div><b>Video hướng dẫn nấu ăn</b><p>Vuốt để xem · lưu clip để xem lại. Một số clip sẽ mở trên YouTube.</p></div>
            </section>
            {trendingCatalogStatus === "loading" && !trendingVideos.length && <div className="video-feed-state" role="status">Đang tải danh sách video…</div>}
            {trendingCatalogStatus === "error" && !trendingVideos.length && <div className="video-feed-state" role="alert"><p>Chưa tải được video. Kiểm tra kết nối rồi thử lại nhé.</p><button type="button" className="video-retry-button" onClick={() => setTrendingCatalogRetry((count) => count + 1)}>Thử lại</button></div>}
            {trendingCatalogStatus === "ready" && !trendingVideos.length && <div className="video-feed-state"><p>Chưa có video nấu ăn.</p></div>}
            {(trendingCatalogStatus === "ready" || trendingVideos.length > 0) && trendingVideos.length > 0 && <>
              <div ref={trendingFeedRef} className={`trending-list trend-feed${trendingFeedRefreshing ? " is-refreshing" : ""}`} aria-label="Luồng video hướng dẫn nấu ăn. Kéo clip đầu tiên xuống để cập nhật và xáo trộn clip chưa xem." onTouchStart={beginVideoFeedPull} onTouchMove={moveVideoFeedPull} onTouchEnd={finishVideoFeedPull} onTouchCancel={cancelVideoFeedPull} onScroll={(event) => {
                const element = event.currentTarget;
                if (visibleTrendingCount < trendingVideos.length && element.scrollTop + element.clientHeight * 2.5 >= element.scrollHeight) setVisibleTrendingCount((count) => Math.min(trendingVideos.length, count + 12));
              }}><div className={`video-pull-indicator${videoPulling || videoPullReady || trendingFeedRefreshing ? " is-visible" : ""}`} role="status" aria-live="polite"><ArrowDown size={17}/><span>{trendingFeedRefreshing ? "Đang cập nhật clip" : videoPullReady ? "Thả để cập nhật" : "Kéo xuống để cập nhật"}</span></div>{visibleTrendingVideos.map((video, index) => {
                const saved = savedVideos.some((item) => item.url === video.videoUrl);
                const playing = activeTrendingVideoId === video.videoId;
                const playbackRunning = playingTrendingVideoId === video.videoId;
                const failed = failedTrendingVideoIds.includes(video.videoId);
                return <article className="trend-card trend-feed-card" data-trend-video-id={video.videoId} key={video.videoId}>
                  {videoDetailsVideoId === video.videoId ? <section className="trend-video-details" aria-labelledby={`video-details-${video.videoId}`}>
                    <button className="trend-details-back" onClick={() => { setVideoDetailsVideoId(null); setActiveTrendingVideoId(video.videoId); }}><ArrowLeft size={18}/> Quay lại clip</button>
                    <div className="trend-details-copy"><small>CHI TIẾT VIDEO</small><h2 id={`video-details-${video.videoId}`}>{video.title}</h2><p>{video.creatorName || "YouTube"}{video.durationSeconds ? ` · ${video.durationSeconds < 60 ? `${video.durationSeconds} giây` : `${Math.floor(video.durationSeconds / 60)} phút`}` : ""}</p><a href={video.videoUrl} target="_blank" rel="noreferrer">Mở trên YouTube <ExternalLink size={15}/></a></div>
                  </section> : <>
                    <div className={`trend-player${failed ? " is-failed" : ""}`}>
                      {playing && !failed
                        ? <>
                          <iframe className="trend-youtube-frame" ref={(element) => { youtubePlayerContainerRef.current = element; }} src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.videoId)}?enablejsapi=1&autoplay=1&mute=1&playsinline=1&rel=0&origin=${encodeURIComponent(window.location.origin)}`} title={`Video hướng dẫn nấu ăn: ${video.title}`} allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/>
                          <button className="trend-player-tap-toggle" type="button" aria-label={playbackRunning ? `Tạm dừng video: ${video.title}` : `Phát tiếp video: ${video.title}`} onTouchStart={(event) => event.stopPropagation()} onTouchMove={(event) => event.stopPropagation()} onTouchEnd={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); const iframe = event.currentTarget.closest(".trend-feed-card")?.querySelector<HTMLIFrameElement>(".trend-youtube-frame") ?? null; const command = playbackRunning ? "pauseVideo" : "playVideo"; sendYouTubePlaybackCommand(iframe, command); setPlayingTrendingVideoId(playbackRunning ? null : video.videoId); }}/>
                        </>
                        : <button className="trend-player-poster" onClick={() => { if (videoPullTriggeredRef.current) { videoPullTriggeredRef.current = false; return; } if (failed) window.open(video.videoUrl, "_blank", "noopener,noreferrer"); else setActiveTrendingVideoId(video.videoId); }} aria-label={failed ? `Mở video gốc trên YouTube: ${video.title}` : `Phát video: ${video.title}`}><img src={`https://i.ytimg.com/vi/${encodeURIComponent(video.videoId)}/hqdefault.jpg`} alt="" loading={index === 0 ? "eager" : "lazy"} decoding="async" onError={(event) => { const image = event.currentTarget; if (image.dataset.triedStandard !== "1") { image.dataset.triedStandard = "1"; image.src = `https://i.ytimg.com/vi/${encodeURIComponent(video.videoId)}/mqdefault.jpg`; } else image.style.visibility = "hidden"; }}/><span className="trend-play-button">{failed ? <ExternalLink size={25}/> : <Play size={25} fill="currentColor"/>}</span><small>{failed ? "Mở YouTube" : "Chạm để xem"}</small></button>}
                    </div>
                    <div className="trend-card-actions">
                      <button className="trend-details-button" onClick={() => { youtubePlayerRef.current?.pauseVideo(); setActiveTrendingVideoId(null); setVideoDetailsVideoId(video.videoId); }} aria-label={`Xem chi tiết clip: ${video.title}`}><BookOpen size={17}/><span>Chi tiết</span></button>
                      <button className={`trend-save-button${saved ? " is-saved" : ""}`} onClick={() => toggleSavedTrendingVideo(video)} aria-pressed={saved}><Bookmark size={18} fill={saved ? "currentColor" : "none"}/><span>{saved ? "Đã lưu" : "Lưu"}</span></button>
                      <a className="trend-original" href={video.videoUrl} target="_blank" rel="noreferrer" aria-label="Mở video trên YouTube"><ExternalLink size={17}/><span>YouTube</span></a>
                    </div>
                  </>}
                </article>;
              })}</div>
            </>}
            <section className="pref-section add-video-section"><h3>Lưu video muốn thử</h3><p className="pref-help">Lưu link YouTube, TikTok hoặc Reels để xem sau.</p><label className="video-field">Liên kết video<input value={videoUrlDraft} onChange={(event) => { setVideoUrlDraft(event.target.value); setVideoFormError(""); }} placeholder="https://…" inputMode="url" /></label><label className="video-field">Ghi chú (không bắt buộc)<input value={videoNoteDraft} onChange={(event) => setVideoNoteDraft(event.target.value)} placeholder="Món muốn thử, thay đổi nguyên liệu…" /></label>{videoFormError && <p className="form-error" role="alert">{videoFormError}</p>}<button className="primary-small" onClick={saveVideoLink}>Lưu link video</button></section>
          </>
        )}
        {page === "shopping" && <>
          <section className="shopping-overview">
            <h1>Sổ đi chợ nhà mình</h1>
            {shoppingItems.length > 0 && <div className="shopping-counts"><div><small>CẦN MUA</small><b>{shoppingItems.filter((item) => !item.checked).length}</b></div><div><small>ĐÃ ĐÁNH DẤU</small><b>{shoppingItems.filter((item) => item.checked).length}</b></div></div>}
            <form className="shopping-add-form" onSubmit={(event) => { event.preventDefault(); addShoppingItem(shoppingQuery); }}>
              <label className="searchbox"><Search size={18}/><input aria-label="Thêm nguyên liệu vào sổ đi chợ" value={shoppingQuery} onChange={(event) => setShoppingQuery(event.target.value)} placeholder="Thêm nguyên liệu…"/></label>
              <button type="submit" disabled={!shoppingQuery.trim()}><Plus size={17}/> Thêm</button>
            </form>
          </section>
          {stock.length > 0 && <p className="shopping-pantry-note"><CheckCircle2 size={16}/> Đã trừ lượng có trong tủ khỏi số cần mua; nguyên liệu chưa rõ lượng sẽ không tự cộng.</p>}
          {shoppingItems.length ? <div className="shopping-groups">
            {[...new Set(shoppingItems.map((item) => shoppingCategoryFor(item.name)))].map((category) => <section className="shopping-group" key={category}>
              <div className="shopping-group-heading"><h2>{category}</h2></div>
              {shoppingItems.filter((item) => shoppingCategoryFor(item.name) === category).map((item) => {
                const itemIngredientId = resolveIngredientId(item.name, ingredientIndex);
                const isInFridge = stock.some((entry) => entry.id === itemIngredientId || canonical(entry.name ?? nameFor(entry.id)) === canonical(item.name));
                return <article className={`shopping-row${item.checked ? " is-checked" : ""}`} key={item.id}>
                  <button className="shopping-check" onClick={() => updateShoppingItems((items) => items.map((entry) => entry.id === item.id ? { ...entry, checked: !entry.checked } : entry))} aria-label={item.checked ? `Bỏ đánh dấu ${item.name}` : `Đánh dấu đã mua ${item.name}`} aria-pressed={item.checked}>{item.checked ? <Check size={16}/> : <span/>}</button>
                  <div className="shopping-item-copy"><b>{item.name}</b><small>{item.quantity ? `${item.quantity}${item.unit ? ` ${item.unit}` : ""}` : item.recipeId && recipeById.get(item.recipeId) ? `Từ ${recipeById.get(item.recipeId)!.name} · chưa rõ lượng` : "Chưa rõ lượng"}{isInFridge ? item.recipeId ? item.quantity ? " · Còn thiếu sau khi trừ lượng trong tủ" : " · Có trong tủ, cần kiểm tra lượng" : " · Đã có trong tủ" : ""}</small></div>
                  <details className="shopping-item-edit"><summary aria-label={`Sửa số lượng ${item.name}`}>Sửa</summary><div className="shopping-edit-fields"><label>Số lượng<input inputMode="decimal" aria-label={`Số lượng cần mua ${item.name}`} value={item.quantity} onChange={(event) => updateShoppingItems((items) => items.map((entry) => entry.id === item.id ? { ...entry, quantity: event.target.value } : entry))}/></label><label>Đơn vị<input aria-label={`Đơn vị cần mua ${item.name}`} value={item.unit} onChange={(event) => updateShoppingItems((items) => items.map((entry) => entry.id === item.id ? { ...entry, unit: event.target.value } : entry))}/></label></div></details>
                  {item.recipeId && <button className="shopping-source-link" onClick={() => { const recipe = recipeById.get(item.recipeId!); if (recipe) openRecipe(recipe); }} aria-label={`Mở món liên quan đến ${item.name}`}><ChevronRight size={17}/></button>}
                  <button className="shopping-remove" onClick={() => updateShoppingItems((items) => items.filter((entry) => entry.id !== item.id))} aria-label={`Xóa ${item.name} khỏi sổ đi chợ`}><X size={16}/></button>
                </article>;
              })}
            </section>)}
            <div className="shopping-footer-actions">{shoppingItems.some((item) => item.checked) && <button className="shopping-clear" onClick={() => updateShoppingItems((items) => items.filter((item) => !item.checked))}>Xóa món đã đánh dấu</button>}<button className="shopping-fridge-button" onClick={() => setPage("fridge")}><Apple size={17}/> Mở tủ lạnh <ArrowRight size={16}/></button></div>
          </div> : <div className="shopping-empty"><span><ShoppingBasket size={24}/></span><h2>Sổ đi chợ đang trống</h2><button onClick={() => setPage("explore")}>Tìm món để nấu <ArrowRight size={16}/></button></div>}
        </>}
        {page === "cook" && cookingRecipe && <section className="cook-mode-screen" aria-label={`Đang nấu ${cookingRecipe.name}`}>
          <section className="cook-progress-panel" aria-label="Tiến độ nấu">
            <div className="cook-progress-track"><span style={{ width: `${Math.round(((cookingStep + 1) / cookingRecipe.steps.length) * 100)}%` }}/></div>
            <div className="cook-progress-label"><b>Bước {cookingStep + 1}. {activeStepTitle}</b><span>{nextCookStep ? `Tiếp: Bước ${cookingStep + 2}` : "Bước cuối"}</span></div>
            <div className={`cook-voice-status${cookVoiceListening ? " is-listening" : ""}`} role="status" aria-live="polite"><span className="cook-voice-dot"/><span>{cookVoiceMessage}</span></div>
          </section>
          {recipeImageFor(cookingRecipe.id) && <div className="cook-recipe-image"><img src={recipeImageFor(cookingRecipe.id)!.imagePath} alt={recipeImageFor(cookingRecipe.id)!.imageType === "ai_illustration" ? `Ảnh minh họa AI cho món ${cookingRecipe.name}` : `Ảnh ${cookingRecipe.name}`} decoding="async"/><div className="cook-image-shade"/><span className="cook-image-badge"><Flame size={16}/>{activeCookStep?.durationMinutes ? `Bước này · ${activeCookStep.durationMinutes} phút` : "Đang nấu món này"}</span></div>}
          <div className="cook-steps-stack" aria-label="Các bước chế biến">{visibleCookingSteps.map((step, index) => {
            const stepPhase = step.instruction.match(/^([^:]{2,28}):\s/)?.[1]?.trim();
            const stepTitle = step.title || stepPhase || `Thao tác ${index + 1}`;
            const isActive = index === cookingStep;
            const isDone = done.includes(index);
            const parts = step.instruction.split(/(?<=[.!?])\s+(?=\p{Lu})/u).map((part) => part.trim()).filter(Boolean);
            return <article className={`cook-step-item${isActive ? " is-active" : " is-collapsed"}${isActive && pendingCookingStep !== null ? " is-closing" : ""}${isDone ? " is-done" : ""}`} key={`${cookingRecipe.id}-step-${index}`} ref={isActive ? activeCookingStepRef : undefined}>
              <button className="cook-step-collapsed-heading" type="button" onClick={() => { if (!isActive && pendingCookingStepRef.current === null) { stopCookAlarm(); changeCookingStepAfterClose(index, "rewind"); } }} aria-expanded={isActive} aria-current={isActive ? "step" : undefined}>
                <span className="cook-step-collapsed-number">{isDone ? <CheckCircle2 size={17}/> : index + 1}</span><span className="cook-step-collapsed-copy"><small>{isDone ? "ĐÃ HOÀN THÀNH" : `BƯỚC ${index + 1}`}</small><strong>{stepTitle}</strong></span><ChevronRight className="cook-step-collapsed-chevron" size={17}/>
              </button>
              <div className={`cook-step-body${isActive && pendingCookingStep === null ? " is-open" : ""}${isActive && pendingCookingStep !== null ? " is-closing" : ""}`} aria-hidden={!isActive || pendingCookingStep !== null} onTransitionEnd={(event) => { if (event.target === event.currentTarget && event.propertyName === "grid-template-rows") finishCookingStepClose(); }}><div className="cook-step-body-inner"><div className="cook-step-content"><span className="cook-step-tag">BƯỚC {index + 1} / {cookingRecipe.steps.length}</span><h1>{stepTitle}</h1><div className="cook-instruction-copy"><ul className="cook-instruction-list">{parts.map((part, partIndex) => <li key={`${partIndex}-${part}`}>{part}</li>)}</ul></div></div></div></div>
            </article>;
          })}</div>
          <details className={`cook-timer-card${cookTimerRunning ? " is-running" : ""}`} aria-label="Hẹn giờ cho bước nấu" open={cookTimerExpanded} onToggle={(event) => setCookTimerExpanded(event.currentTarget.open)}>
            <summary className="cook-timer-summary">
              <span className="cook-timer-summary-label"><Clock size={18}/>{activeCookStep?.durationMinutes ? "Hẹn giờ bước này" : cookTimerSeconds === null ? "Đặt hẹn giờ" : "Hẹn giờ cho bước này"}</span>
              <span className="cook-timer-summary-meta">{activeCookStep?.durationMinutes ? `Khoảng ${activeCookStep.durationMinutes} phút` : cookTimerRunning ? "Đang chạy" : cookTimerSeconds === null ? "Tùy chọn" : "Tùy chỉnh"}</span>
              {cookTimerSeconds !== null && <span className="cook-timer-summary-countdown">{cookTimerLabel}</span>}
              <ChevronRight className="cook-timer-summary-chevron" size={18}/>
            </summary>
            <div className="cook-timer-content">
            <audio ref={alarmAudioRef} src="/audio/timer-end.mp3" preload="auto" aria-hidden="true" onEnded={stopCookVibration}/>
            {cookTimerSeconds === null && <p className="cook-timer-hint">Bước này chưa có thời lượng gợi ý. Tự đặt nếu cần.</p>}
            {cookTimerSeconds === null && <div className="cook-timer-inputs"><label>Phút<input type="number" min="0" max="999" inputMode="numeric" value={cookTimerMinutesDraft} onChange={(event) => setCookTimerMinutesDraft(event.target.value)}/></label><label>Giây<input type="number" min="0" max="59" inputMode="numeric" value={cookTimerRemainderDraft} onChange={(event) => setCookTimerRemainderDraft(event.target.value)}/></label></div>}
            {cookTimerSeconds === null ? <button className="cook-timer-start-custom" onClick={startCookTimerFromDraft} disabled={(Number.parseInt(cookTimerMinutesDraft, 10) || 0) * 60 + (Number.parseInt(cookTimerRemainderDraft, 10) || 0) <= 0}><Play size={17} fill="currentColor"/> Bắt đầu hẹn giờ</button> : <div className="cook-timer-running-panel"><div className={`cook-timer-display${cookTimerSeconds === 0 ? " is-finished" : ""}`} aria-live="polite"><strong>{cookTimerLabel}</strong><span>{cookTimerSeconds === 0 ? "Hết giờ" : "phút : giây"}</span></div><div className="cook-timer-controls">
              <button className="cook-timer-toggle" onClick={startOrPauseCookTimer} disabled={cookTimerSeconds === null || cookTimerSeconds === 0}>{cookTimerRunning ? <><Pause size={19}/> Tạm dừng</> : <><Play size={19}/> {cookTimerSeconds === 0 ? "Hết giờ" : "Bắt đầu"}</>}</button>
              <button className="cook-timer-adjust" onClick={resetCookTimer}><RotateCcw size={16}/> Đặt lại</button>
            </div></div>}
            </div>
          </details>
          {cookingRecipe.tips.length > 0 && <aside className="cook-tip"><span className="cook-tip-icon"><Lightbulb size={19}/></span><div><h2>Mẹo cho món này</h2>{cookingRecipe.tips.slice(0, 2).map((tip, index) => <p key={`${index}-${tip}`}>{shortSourceTip(tip)}</p>)}</div></aside>}
          {cookingRecipe.verificationStatus !== "verified" && <p className="cook-source-note cook-source-attribution">Công thức chưa nấu thử · Nguồn: {cookingRecipe.source.url ? <a href={cookingRecipe.source.url} target="_blank" rel="noreferrer">{cookingRecipe.source.title} <ExternalLink size={12}/></a> : cookingRecipe.source.title}{cookingRecipe.instructionReference && cookingRecipe.instructionReference.url !== cookingRecipe.source.url && <> · Tham khảo: <a href={cookingRecipe.instructionReference.url} target="_blank" rel="noreferrer">{cookingRecipe.instructionReference.title} <ExternalLink size={12}/></a></>}</p>}
          <div className="cook-actions"><button className="cook-previous" onClick={() => { if (pendingCookingStepRef.current !== null) return; stopCookAlarm(); const previousStep = Math.max(0, cookingStep - 1); changeCookingStepAfterClose(previousStep, "rewind"); }} disabled={cookingStep === 0 || pendingCookingStep !== null} aria-label="Về bước trước"><ArrowLeft size={19}/><span>Trước</span></button><button className="cook-next" disabled={pendingCookingStep !== null} onClick={() => {
            stopCookAlarm();
            if (pendingCookingStepRef.current !== null) return;
            if (cookingStep < cookingRecipe.steps.length - 1) changeCookingStepAfterClose(cookingStep + 1, "complete"); else finishCooking();
          }}>{cookingStep === cookingRecipe.steps.length - 1 ? <><CheckCircle2 size={19}/> Hoàn tất món</> : <><CheckCircle2 size={20}/> Sang bước {cookingStep + 2}</>}</button></div>
        </section>}
        {page === "favorites" && (
          <>
            <section className="saved-overview"><div><span className="saved-overview-kicker">GÓC BẾP CỦA BẠN</span><h2>Món yêu thích</h2><p>Lưu công thức bạn muốn thử.</p></div><span className="saved-overview-icon"><Heart size={20}/></span></section>
            <div className="saved-page-tabs" role="tablist" aria-label="Danh sách món của bạn">
              <button type="button" role="tab" aria-selected={savedPageTab === "saved"} className={savedPageTab === "saved" ? "chosen" : ""} onClick={() => setSavedPageTab("saved")}><Bookmark size={16}/> Đã lưu <span>{favorites.length}</span></button>
              <button type="button" role="tab" aria-selected={savedPageTab === "cooked"} className={savedPageTab === "cooked" ? "chosen" : ""} onClick={() => setSavedPageTab("cooked")}><CheckCircle2 size={16}/> Đã nấu <span>{cookedRecipes.length}</span></button>
            </div>
            {savedPageTab === "cooked" ? (cookedRecipes.length > 0 ? <section className="history-box cooked-recipe-history" aria-label="Lịch sử món đã nấu">
              <div className="section-heading-inline"><h3><CheckCircle2 size={17}/> Món đã nấu <span>{cookedRecipes.length}</span></h3></div>
              <div className="recent-recipe-list">{cookedRecipes.map((recipe) => <RecipeBrowseCard key={recipe.id} recipe={recipe} cookpadItem={cookpadCatalog?.find((item) => item.id === recipe.id)} onClick={() => openRecipe(recipeById.get(recipe.id) ?? recipe)}/>)}</div>
            </section> : <div className="no-results saved-empty"><span><CheckCircle2 size={22}/></span><h3>Chưa có món đã nấu</h3><p>Khi bạn hoàn tất một công thức, món sẽ được lưu ở đây.</p></div>) : <>
            {favorites.length > 0 && <section className="saved-controls" aria-label="Tìm và lọc món đã lưu">
              <label className="searchbox saved-search"><Search size={17}/><input aria-label="Tìm trong món đã lưu" value={savedQuery} onChange={(event) => setSavedQuery(event.target.value)} placeholder="Tìm món đã lưu…"/>{savedQuery && <button type="button" onClick={() => setSavedQuery("")} aria-label="Xóa nội dung tìm kiếm"><X size={15}/></button>}</label>
              <div className="saved-filter-tabs" role="group" aria-label="Lọc theo nguyên liệu trong tủ">
                <button className={savedFilter === "all" ? "chosen" : ""} aria-pressed={savedFilter === "all"} onClick={() => setSavedFilter("all")}>Tất cả <span>{favorites.length}</span></button>
                <button className={savedFilter === "ready" ? "chosen" : ""} aria-pressed={savedFilter === "ready"} title="Chỉ đối chiếu tên nguyên liệu, chưa kiểm tra số lượng" onClick={() => setSavedFilter("ready")}>Khớp tên <span>{savedReadyCount}</span></button>
                <button className={savedFilter === "need" ? "chosen" : ""} aria-pressed={savedFilter === "need"} onClick={() => setSavedFilter("need")}>Cần xem thêm</button>
              </div>
              <small className="saved-filter-note">Đối chiếu tên nguyên liệu; chưa kiểm tra đủ lượng.</small>
            </section>}
            {filteredSavedRecipes.length === 0 ? (
              <div className="no-results saved-empty">
                <span><Bookmark size={22}/></span>
                <h3>{favorites.length ? "Không tìm thấy món phù hợp" : "Chưa có món đã lưu"}</h3>
                <p>{favorites.length ? "Thử đổi từ khóa hoặc bộ lọc." : "Nhấn biểu tượng trái tim trên công thức để lưu món vào đây."}</p>
              </div>
            ) : (
              <div className="recipe-list saved-recipe-list">
                {filteredSavedRecipes.map((r) => {
                  return (
                    <RecipeBrowseCard
                      key={r.id}
                      recipe={r}
                      cookpadItem={cookpadCatalog?.find((item) => item.id === r.id)}
                      onClick={() => openRecipe(r)}
                    />
                  );
                })}
              </div>
            )}
            {recentRecipeIds.length > 0 && <section className={`recently-viewed ${recentHistoryOpen ? "is-open" : ""}`}>
              <button type="button" className="recent-history-toggle" aria-expanded={recentHistoryOpen} onClick={() => setRecentHistoryOpen((open) => !open)}><span className="recent-history-icon"><History size={17}/></span><span className="recent-history-label"><b>Đã xem gần đây</b><small>Các món bạn vừa mở</small></span><span className="recent-history-count">{recentRecipeIds.length}</span><ChevronRight size={18} className="recent-history-chevron"/></button>
              {recentHistoryOpen && <div className="recent-history-content"><div className="section-heading-inline"><span>{recentRecipeIds.length} món gần đây</span>{history.length > 0 && <button className="text-button" onClick={() => { if (window.confirm("Xóa toàn bộ lịch sử xem món? Danh sách món đã nấu sẽ được giữ nguyên.")) setHistory([]); }}>Xóa lịch sử</button>}</div><div className="recent-recipe-list">{recentRecipeIds.map((id) => {
                const recipe = recipeById.get(id)!;
                return <RecipeBrowseCard key={id} recipe={recipe} cookpadItem={cookpadCatalog?.find((item) => item.id === id)} onClick={() => openRecipe(recipe)} />;
              })}</div></div>}
            </section>}
            {savedVideos.length > 0 && <section className="history-box saved-video-box"><h3>Video muốn thử <span>{savedVideos.length}</span></h3>{savedVideos.map((video) => <article className="saved-video" key={video.id}><div><small>{video.platform === "youtube" ? "YouTube" : video.platform === "tiktok" ? "TikTok" : "Facebook"} · đã lưu {new Date(video.savedAt).toLocaleDateString("vi-VN")}</small>{video.note && <p>{video.note}</p>}<a href={video.url} target="_blank" rel="noreferrer">Mở video <ExternalLink size={13}/></a></div><button className="icon-button" onClick={() => setSavedVideos((items) => items.filter((item) => item.id !== video.id))} aria-label="Xóa link video"><X size={16}/></button></article>)}</section>}
            </>}
          </>
        )}
        {page === "settings" && (
          <>
            <section className="pref-section device-data-section">
              <h2>Dữ liệu trên thiết bị</h2>
              <p className="pref-help">Tủ lạnh, món đã lưu, lịch sử và sổ đi chợ được lưu trong trình duyệt này; chúng không tự đồng bộ sang thiết bị khác. Hãy xuất bản sao lưu trước khi đổi hoặc xóa trình duyệt.</p>
              <div className="device-backup-actions"><button type="button" className="primary-small" onClick={exportDeviceBackup}>Xuất bản sao lưu</button><button type="button" className="secondary-small" onClick={() => backupFileRef.current?.click()}>Nhập bản sao lưu</button><input ref={backupFileRef} type="file" accept="application/json,.json" hidden onChange={(event) => void importDeviceBackup(event.currentTarget.files?.[0])}/></div>
              {backupMessage && <p className="pref-help" role="status">{backupMessage}</p>}
            </section>
            {!isStandalone() && <section className="pref-section install-settings-section">
              <h2>Cài ứng dụng</h2>
              <p className="pref-help">Thêm Nấu Đại Đi vào màn hình chính để mở nhanh như một ứng dụng.</p>
              <button className="primary-small" onClick={() => setShowInstallHelp(true)}><Download size={16}/> Hướng dẫn cài đặt</button>
            </section>}
          </>
        )}
      </main>
      {page === "fridge" && editingStock && <div className={`expiry-modal-backdrop${expirySheetClosing ? " is-closing" : ""}`} onClick={(event) => { if (event.target === event.currentTarget) closeStockEditor(); }}>
        <section className={`expiry-modal-sheet${expirySheetClosing ? " is-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="expiry-modal-title">
          <div className="expiry-modal-handle" aria-hidden="true" onTouchStart={(event) => {
            const touch = event.touches[0];
            if (touch) expirySheetTouchStart.current = { x: touch.clientX, y: touch.clientY };
          }} onTouchEnd={(event) => {
            const start = expirySheetTouchStart.current;
            const touch = event.changedTouches[0];
            expirySheetTouchStart.current = null;
            if (start && touch && touch.clientY - start.y > 72 && touch.clientY - start.y > Math.abs(touch.clientX - start.x) * 1.2) closeStockEditor();
          }} onTouchCancel={() => { expirySheetTouchStart.current = null; }}/>
          <header className="expiry-modal-header">
            <div className="expiry-modal-ingredient-icon"><IngredientVisual name={editingStockName} emoji={editingStockIngredient?.emoji ?? "✨"} className="expiry-modal-emoji"/></div>
            <div className="expiry-modal-heading"><h2 id="expiry-modal-title">{editingStockName}</h2><p>Chỉnh sửa hạn sử dụng &amp; lưu trữ</p></div>
          </header>

          <section className="expiry-modal-section expiry-date-section" aria-labelledby="expiry-date-title">
            <div className="expiry-section-title"><h3 id="expiry-date-title">Hạn sử dụng (HSD)</h3><i aria-hidden="true"/></div>
            <div className="expiry-counter-card">
              <span className="expiry-counter-caption">Thời gian bảo quản còn lại</span>
              <div className="expiry-counter-row">
                <button type="button" className="expiry-counter-button" aria-label="Giảm một ngày" onClick={() => updateEditingStock({ expiresAt: expiryDateInDays(Math.max(0, (editingExpiryDays ?? 0) - 1)) })}><Minus size={17}/></button>
                <div className="expiry-counter-value"><strong>{editingExpiryDays === null ? "—" : editingExpiryDays < 0 ? `${editingExpiryDays}` : `+${editingExpiryDays}`}</strong><span>{editingExpiryDays === null ? "ngày" : Math.abs(editingExpiryDays) === 1 ? "ngày" : "ngày"}</span></div>
                <button type="button" className="expiry-counter-button is-primary" aria-label="Tăng một ngày" onClick={() => updateEditingStock({ expiresAt: expiryDateInDays(Math.max(0, (editingExpiryDays ?? 0) + 1)) })}><Plus size={18}/></button>
              </div>
              <span className="expiry-counter-date"><i aria-hidden="true"/>{editingStock.expiresAt ? editingExpiryDateLabel : "Chọn ngày hết hạn để theo dõi"}</span>
              <div className="expiry-presets" aria-label="Chọn nhanh hạn sử dụng">
                {[{ days: 0, label: "Hôm nay" }, { days: 2, label: "+2 ngày" }, { days: 3, label: "+3 ngày" }, { days: 7, label: "+7 ngày" }].map(({ days, label }) => <button type="button" key={days} className={editingExpiryDays === days ? "is-selected" : ""} aria-pressed={editingExpiryDays === days} onClick={() => updateEditingStock({ expiresAt: expiryDateInDays(days) })}>{label}</button>)}
              </div>
            </div>
            <div className="expiry-calendar-wrap">
              <button type="button" className="expiry-calendar-row" aria-expanded={expiryCalendarOpen} aria-label={`Chọn ngày hết hạn cho ${editingStockName}`} onClick={() => setExpiryCalendarOpen((open) => !open)}>
                <span className="expiry-calendar-icon"><CalendarDays size={17}/></span>
                <span className="expiry-calendar-copy"><small>Chọn ngày cụ thể trên lịch</small><b>{editingExpiryDateLabel}</b></span>
                <span className="expiry-calendar-change">{expiryCalendarOpen ? "Đóng lịch" : "Chọn ngày"}</span>
              </button>
              {expiryCalendarOpen && <div className="expiry-calendar-popover" aria-label="Lịch chọn hạn sử dụng">
                <div className="expiry-calendar-heading"><strong aria-live="polite">{expiryCalendarMonthLabel}</strong><div><button type="button" aria-label="Tháng trước" onClick={() => setExpiryCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ArrowLeft size={16}/></button><button type="button" aria-label="Tháng sau" onClick={() => setExpiryCalendarMonth((month) => new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ArrowRight size={16}/></button></div></div>
                <div className="expiry-calendar-grid expiry-calendar-weekdays" aria-hidden="true">{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day) => <span key={day}>{day}</span>)}</div>
                <div className="expiry-calendar-grid">{Array.from({ length: 42 }, (_, index) => {
                  const day = index - expiryCalendarFirstOffset + 1;
                  if (day < 1 || day > expiryCalendarDaysInMonth) return <span className="expiry-calendar-empty" key={`empty-${index}`} aria-hidden="true"/>;
                  const date = `${expiryCalendarYear}-${String(expiryCalendarMonthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  const isToday = date === expiryCalendarToday;
                  const isSelected = date === editingStock.expiresAt;
                  return <button type="button" key={date} className={`${isToday ? "is-today " : ""}${isSelected ? "is-selected" : ""}`} aria-label={new Intl.DateTimeFormat("vi-VN", { dateStyle: "full" }).format(new Date(`${date}T12:00:00`))} aria-pressed={isSelected} onClick={() => { updateEditingStock({ expiresAt: date }); setExpiryCalendarOpen(false); }}>{day}</button>;
                })}</div>
                <div className="expiry-calendar-footer"><button type="button" onClick={() => { updateEditingStock({ expiresAt: "" }); setExpiryCalendarOpen(false); }}>Xóa ngày</button><button type="button" onClick={() => { const today = new Date(); setExpiryCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1)); updateEditingStock({ expiresAt: expiryCalendarToday }); setExpiryCalendarOpen(false); }}>Hôm nay</button></div>
              </div>}
            </div>
            <label className="expiry-freshness-row"><span>Tình trạng nguyên liệu</span><select aria-label={`Tình trạng ${editingStockName}`} value={editingStock.fresh} onChange={(event) => updateEditingStock({ fresh: event.target.value as Stock["fresh"] })}><option value="fresh">Tươi</option><option value="soon">Sắp hết hạn</option><option value="urgent">Dùng ngay</option><option value="spoiled">Đã hỏng</option></select></label>
          </section>

          <section className="expiry-modal-section expiry-storage-section" aria-labelledby="expiry-storage-title">
            <h3 id="expiry-storage-title">Vị trí lưu trữ</h3>
            <div className="expiry-storage-options">
              {[{ id: "fridge", emoji: "❄️", label: "Ngăn mát", detail: "Bảo quản lạnh" }, { id: "freezer", emoji: "🧊", label: "Ngăn đông", detail: "Bảo quản đông" }, { id: "pantry", emoji: "🧺", label: "Ngoài / Khô", detail: "Nhiệt độ phòng" }].map((location) => <button type="button" key={location.id} className={stockLocation(editingStock) === location.id ? "is-selected" : ""} aria-pressed={stockLocation(editingStock) === location.id} onClick={() => updateEditingStock({ storageLocation: location.id as NonNullable<Stock["storageLocation"]>, frozen: location.id === "freezer" })}><span className="expiry-storage-emoji" aria-hidden="true">{location.emoji}</span><b>{location.label}</b><small>{location.detail}</small></button>)}
            </div>
          </section>

          <section className="expiry-quantity-row" aria-label="Khẩu phần" onClick={(event) => { if (!(event.target as HTMLElement).closest(".expiry-unit-picker")) setExpiryUnitOpen(false); }}>
            <h3>Khẩu phần</h3>
            <div className="expiry-quantity-control">
              <button type="button" aria-label="Giảm số lượng" onClick={() => updateEditingStock({ quantity: String(Math.max(0, (Number.parseFloat(editingStock.quantity) || 0) - 1)) })}><Minus size={14}/></button>
              <strong>{editingStock.quantity}</strong>
              <div className="expiry-unit-picker">
                <button type="button" className="expiry-unit-trigger" aria-label={`Đơn vị ${editingStockName}: ${editingStock.unit}`} aria-haspopup="listbox" aria-expanded={expiryUnitOpen} onClick={() => setExpiryUnitOpen((open) => !open)}>{editingStock.unit}</button>
              </div>
              <button type="button" aria-label="Tăng số lượng" onClick={() => updateEditingStock({ quantity: String((Number.parseFloat(editingStock.quantity) || 0) + 1) })}><Plus size={14}/></button>
            </div>
          </section>
          {expiryUnitOpen && <div className="expiry-unit-options" role="listbox" aria-label="Chọn đơn vị">{["phần", "g", "kg", "ml", "l", "củ", "quả", "bó", "gói", "con"].map((unit) => <button type="button" role="option" aria-selected={editingStock.unit === unit} className={editingStock.unit === unit ? "is-selected" : ""} key={unit} onClick={() => { updateEditingStock({ unit }); setExpiryUnitOpen(false); }}>{unit}</button>)}</div>}

          <div className="expiry-modal-actions">
            <button type="button" className="expiry-save-button" onClick={() => { setStock((items) => items.map((item) => item.id === editingStock.id ? editingStock : item)); closeStockEditor(); }}><Check size={16}/> Lưu thông tin</button>
            <button type="button" className="expiry-delete-button" onClick={() => {
              const message = `Đã xóa ${editingStockName} khỏi tủ lạnh.`;
              setStock((items) => items.filter((item) => item.id !== editingStock.id));
              setPickerMessage(message);
              setPickerUndoId("");
              setUndoRemovedStock(editingStock);
              toastAfterSheetClose.current = message;
              closeStockEditor();
            }}>Xóa nguyên liệu này</button>
          </div>
        </section>
      </div>}
      {page !== "cook" && !modal && <nav className="bottom-nav" data-testid="bottom-navigation" aria-label="Điều hướng chính">
        <button
          className={page === "home" ? "nav-active" : ""}
          onClick={() => setPage("home")}
        >
          <Home size={19} />
          <span>Hôm nay</span>
        </button>
        <button
          className={page === "fridge" || page === "ideas" ? "nav-active" : ""}
          onClick={() => setPage("fridge")}
        >
          <Refrigerator size={19} />
          <span>Tủ lạnh</span>
        </button>
        <button
          className={page === "explore" ? "nav-active" : ""}
          onClick={() => setPage("explore")}
        >
          <BookOpen size={19} />
          <span>Khám phá</span>
        </button>
        <button
          className={page === "trending" ? "nav-active" : ""}
          onClick={() => setPage("trending")}
        >
          <Video size={19} />
          <span>Video</span>
        </button>
        <button
          className={page === "favorites" ? "nav-active" : ""}
          onClick={() => setPage("favorites")}
        >
          <Heart size={19} />
          <span>Đã lưu</span>
        </button>
      </nav>}
      {cookAlarmVisible && page === "cook" && cookingRecipe && <div className="cook-alarm-overlay">
        <section className="cook-alarm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="cook-alarm-title" aria-describedby="cook-alarm-detail">
          <span className="cook-alarm-icon"><Clock size={32}/></span>
          <span className="cook-alarm-kicker">HẸN GIỜ NẤU</span>
          <h2 id="cook-alarm-title">Hết giờ rồi!</h2>
          <p className="cook-alarm-recipe">{cookingRecipe.name}</p>
          <p id="cook-alarm-detail" className="cook-alarm-step">Bước {cookingStep + 1} · {activeStepTitle || "Kiểm tra món ăn"}</p>
          <button ref={alarmDismissButtonRef} className="cook-alarm-dismiss" onClick={stopCookAlarm}><Check size={20}/> Tắt báo thức</button>
        </section>
      </div>}
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeRecipeModal();
          }}
        >
          <section className="recipe-modal" role="dialog" aria-modal="true" aria-labelledby="recipe-title">
            <div className="modal-handle" />
            <header className="modal-top">
              <button onClick={closeRecipeModal} aria-label="Đóng">
                <ArrowLeft size={20} />
              </button>
              <span>CHI TIẾT MÓN ĂN</span>
              {!sourceCatalogDetail && <button
                onClick={() => toggleFavorite(modal.id)}
                aria-label={favorites.includes(modal.id) ? "Bỏ yêu thích" : "Lưu yêu thích"}
                aria-pressed={favorites.includes(modal.id)}
              >
                <Heart
                  size={20}
                  fill={favorites.includes(modal.id) ? "currentColor" : "none"}
                />
              </button>}
            </header>
            <div className="modal-scroll" ref={recipeDetailScrollRef}>
              {(() => {
                const localImage = recipeImageFor(modal.id);
                if (localImage) {
                  const aiIllustration = localImage.imageType === "ai_illustration";
                  return <figure className="recipe-detail-image" data-emoji={modal.emoji}><img src={localImage.imagePath} alt={aiIllustration ? `Ảnh minh họa AI cho món ${modal.name}` : `Ảnh ${modal.name}`} decoding="async" onError={(event) => { event.currentTarget.hidden = true; event.currentTarget.parentElement?.classList.add("image-unavailable"); }}/><figcaption>{aiIllustration ? <><strong>Ảnh minh họa AI</strong> · Không phải ảnh thật của món. {localImage.notes}</> : localImage.source === "knorr" ? <>Ảnh từ <a href={modal.source.url} target="_blank" rel="noreferrer">Knorr Việt Nam</a> (đã tối ưu WebP).</> : localImage.source === "mnnm" ? <>Ảnh từ <a href={mnnmRecipeSelection?.source_url ?? modal.source.url} target="_blank" rel="noreferrer">Món Ngon Mỗi Ngày</a> (đã tối ưu WebP).</> : <>Ảnh: <a href={localImage.sourcePageUrl} target="_blank" rel="noreferrer">{localImage.author} · Wikimedia Commons</a> · <a href={localImage.licenseUrl} target="_blank" rel="noreferrer">{localImage.license}</a>. {localImage.fitNotes}</>}</figcaption></figure>;
                }
                if (mnnmRecipeSelection?.image_url) {
                  return <figure className="recipe-detail-image" data-emoji={modal.emoji}><img src={mnnmRecipeSelection.image_url} alt={`Ảnh món ${modal.name}`} decoding="async" referrerPolicy="no-referrer" onError={(event) => fallbackMnnmImage(event, mnnmRecipeSelection)}/><figcaption>Ảnh từ <a href={mnnmRecipeSelection.source_url} target="_blank" rel="noreferrer">Món Ngon Mỗi Ngày</a>.</figcaption></figure>;
                }
                if (modal.imageUrl) {
                  const sourceName = modal.source.title;
                  const detailImageUrl = modal.source.title === "Cookpad" ? cookpadImageVariant(modal.imageUrl, "detail") : modal.imageUrl;
                  return <figure className="recipe-detail-image" data-emoji={modal.emoji}><img src={detailImageUrl} alt={`Ảnh món ${modal.name}`} decoding="async" referrerPolicy="no-referrer" onError={(event) => modal.source.title === "Cookpad" ? fallbackCookpadImage(event, modal) : fallbackRecipeSourceImage(event, modal)}/><figcaption>Ảnh từ <a href={modal.source.url} target="_blank" rel="noreferrer">{sourceName}</a>.</figcaption></figure>;
                }
                if (flexibleRecipeImageFor(modal)) {
                  const image = flexibleRecipeImageFor(modal)!;
                  const specificImage = flexibleRecipeImageMatches(modal);
                  return <figure className={`recipe-detail-image flexible-detail-image${specificImage ? "" : " flexible-ingredient-detail"}`} data-emoji={modal.emoji}>
                    {specificImage
                      ? <><img src={image.imagePath} alt={`Ảnh minh họa AI cho món ${modal.name}`} decoding="async" onError={(event) => { event.currentTarget.hidden = true; event.currentTarget.parentElement?.classList.add("image-unavailable"); }}/><figcaption><strong>Ảnh minh họa AI theo món</strong> · Không phải ảnh chụp thành phẩm thực tế.</figcaption></>
                      : <><FlexibleIngredientBoard recipe={modal}/><figcaption><strong>Nguyên liệu trong gợi ý</strong> · Hình hiển thị các nguyên liệu được phối cho món này, không phải ảnh thành phẩm.</figcaption></>}
                  </figure>;
                }
                return <div className="hero-food no-recipe-image"><span>{modal.emoji}</span><small>Chưa có ảnh món này</small></div>;
              })()}
              <div className="confidence">
                {anchayRecipeSelection
                  ? "AnChay · dữ liệu nguồn, chưa nấu thử"
                  : mnnmRecipeSelection
                  ? "Món Ngon Mỗi Ngày · nội dung nguồn, chưa rà soát thủ công"
                  : sourceCatalogDetail
                  ? sourceRecipeDetail?.instruction_authorship === "independently_authored"
                    ? "Hướng dẫn biên soạn độc lập · cần rà soát"
                    : sourceCatalogDetail.quality_status === "complete" && sourceCatalogDetail.has_instructions && sourceCatalogDetail.has_ingredients
                    ? "Dinh dưỡng 2598 · đủ trường theo kiểm tra tự động, chưa xác minh thủ công"
                    : "Danh mục nguồn · bản tóm tắt, chưa xác minh thủ công"
                  : modal.source.title === "Knorr Việt Nam"
                  ? "Knorr Việt Nam · nội dung nguồn, chưa rà soát thủ công"
                  : modal.source.title === "Cookpad"
                  ? modal.steps.length ? "Cookpad · có công thức nguồn, chưa rà soát thủ công" : "Cookpad · món tham khảo từ nguồn"
                  : modal.source.title.startsWith("Gợi ý linh hoạt")
                  ? "Gợi ý tự phối từ tủ lạnh · chưa thử nghiệm"
                  : modal.dataStatus === "ingredients_only"
                  ? "Danh sách nguyên liệu · chưa có hướng dẫn"
                  : modal.verificationStatus === "adapted"
                  ? "Hướng dẫn biên soạn theo nguồn tham khảo · cần rà soát"
                  : modal.verificationStatus === "verified"
                  ? "✓ Công thức đã xác minh"
                  : "◇ Công thức nội bộ · chưa xác minh"}
              </div>
              <h2 id="recipe-title">{modal.name}</h2>
              {modal.description && <p className="modal-description">{modal.description}</p>}
              {anchayRecipeSelection && <p className="instruction-reference">Tác giả: {modal.author ?? anchayRecipeSelection.author} · Nguồn công thức: <a href={anchayRecipeSelection.source_url} target="_blank" rel="noreferrer">AnChay <ExternalLink size={12}/></a></p>}
              {anchayDetailLoad === "loading" && <p role="status" className="source-catalog-state">Đang tải nguyên liệu và cách làm…</p>}
              {anchayDetailLoad === "error" && anchayRecipeSelection && <p role="alert" className="source-catalog-state">Chưa tải được chi tiết món. <button className="text-button" onClick={() => openAnchayRecipe(anchayRecipeSelection, true)}>Thử tải lại</button></p>}
              {mnnmRecipeSelection && <p className="instruction-reference">Nguồn công thức: <a href={mnnmRecipeSelection.source_url} target="_blank" rel="noreferrer">Món Ngon Mỗi Ngày <ExternalLink size={12}/></a></p>}
              {mnnmDetailLoad === "loading" && <p role="status" className="source-catalog-state">Đang tải nguyên liệu và cách làm…</p>}
              {mnnmDetailLoad === "error" && mnnmRecipeSelection && <p role="alert" className="source-catalog-state">Chưa tải được chi tiết món. <button className="text-button" onClick={() => openMnnmRecipe(mnnmRecipeSelection)}>Thử tải lại</button></p>}
              {anchayRecipeDetail?.warnings.length ? <p className="source-unmatched-warning" role="status">{anchayRecipeDetail.warnings.join(" · ")}</p> : null}
              {mnnmRecipeDetail?.warnings.length ? <p className="source-unmatched-warning" role="status">Bản ghi có cảnh báo dữ liệu nguồn: {mnnmRecipeDetail.warnings.join(" · ")}</p> : null}
              {modal.instructionReference && <p className="instruction-reference">{modal.instructionReference.matchType === "similar" ? "Món tham khảo gần giống (không phải công thức của món này)" : "Tham khảo cách nấu cùng món"}: <a href={modal.instructionReference.url} target="_blank" rel="noreferrer">{modal.instructionReference.title} <ExternalLink size={12}/></a></p>}
              <div className="recipe-stats">
                <span>
                  <Clock size={16} />
                  {modal.totalTime !== null ? <>{modal.source.title.startsWith("Copper") ? "" : "~"}{modal.totalTime} phút</> : "Chưa rõ thời gian"}
                </span>
                <span>✦ {modal.difficulty}</span>
                <span>
                  <UtensilsCrossed size={16} />
                  {modal.category}
                </span>
              </div>
              {modal.source.title === "AnChay" && modal.nutritionPerServing && Object.keys(modal.nutritionPerServing).length > 0 && <section className="anchay-nutrition" aria-label="Dinh dưỡng ước tính mỗi khẩu phần"><b>Dinh dưỡng ước tính / khẩu phần</b><div>{modal.nutritionPerServing.calories_kcal != null && <span>{modal.nutritionPerServing.calories_kcal} kcal</span>}{modal.nutritionPerServing.protein_g != null && <span>Đạm {modal.nutritionPerServing.protein_g} g</span>}{modal.nutritionPerServing.carbohydrate_g != null && <span>Carbs {modal.nutritionPerServing.carbohydrate_g} g</span>}{modal.nutritionPerServing.fat_g != null && <span>Béo {modal.nutritionPerServing.fat_g} g</span>}</div></section>}
              {sourceCatalogDetail && <section className="source-recipe-details">
                {sourceRecipeLoad() === "loading" && <p role="status">Đang tải nguyên liệu và hướng dẫn từ dữ liệu đã thu thập…</p>}
                {sourceRecipeLoad() === "error" && <div role="alert"><b>Không tải được chi tiết món.</b><button className="text-button" onClick={() => openSourceCatalogItem(sourceCatalogDetail)}>Thử tải lại</button></div>}
                {sourceCatalogDetail.quality_status === "unmatched" && <div className="source-unmatched-warning" role="alert"><b>Nguồn chưa xác nhận.</b> Bản ghi catalog chưa ghép chắc chắn với trang chi tiết tương ứng; không coi URL gợi ý dưới đây là xác nhận nội dung.</div>}
                {sourceRecipeDetail?.instruction_authorship === "independently_authored" && <div className="source-unmatched-warning" role="status"><b>Hướng dẫn biên soạn độc lập · cần rà soát.</b> Chưa thử nghiệm thực tế; có thể xem nguồn tham khảo về cách nấu phổ biến tại <a href={sourceRecipeDetail.instruction_reference_url} target="_blank" rel="noreferrer">{sourceRecipeDetail.instruction_reference_title}</a>. Hướng dẫn được viết lại theo nguyên liệu của bản ghi đang mở.</div>}
                {!!sourceCatalogDetail.serving_options?.length && <div className="source-serving-picker"><label htmlFor="source-serving-option">Khẩu phần / kích thước</label><select id="source-serving-option" value={selectedServingSourceId || sourceRecipeDetail?.id || sourceCatalogDetail.serving_options[0].sourceRecipeId} onChange={(event) => selectSourceServingOption(sourceCatalogDetail, event.target.value)}>{sourceCatalogDetail.serving_options.map((option) => <option key={option.sourceRecipeId} value={option.sourceRecipeId}>{option.label}{option.ageGroups.length && !option.ageScopeIncomplete ? ` · ${option.ageGroups.join(", ")}` : ""}</option>)}</select><small>Nguyên liệu và hướng dẫn được đọc theo đúng bản ghi nguồn đã chọn.</small></div>}
                {sourceRecipeLoad() === "idle" && sourceCatalogDetail.serving_options?.some((option) => option.sourceRecipeConflict) && <p className="source-unmatched-warning" role="status">Có bản ghi cùng khẩu phần nhưng khác nội dung nguyên liệu hoặc hướng dẫn; hệ thống giữ từng lựa chọn nguồn riêng.</p>}
                {sourceCatalogDetail.ingredient_list_conflict && <p className="source-unmatched-warning" role="status">Danh sách nguyên liệu khác nhau giữa các biến thể nguồn. Tủ lạnh chỉ đối chiếu danh sách của biến thể canonical đang hiển thị.</p>}
                <p><b>Trạng thái dữ liệu:</b> {sourceCatalogDetail.quality_status === "complete" ? "Đầy đủ theo kiểm tra tự động, chưa xác minh thủ công" : sourceCatalogDetail.quality_status === "needs_review" ? "Có dữ liệu nhưng cần rà soát" : sourceCatalogDetail.quality_status === "unmatched" ? "Chưa ghép chắc chắn với món nguồn" : "Nguồn thiếu trường dữ liệu"}<br/><b>Nhóm món:</b> {sourceRecipeDetail?.category ?? sourceCatalogDetail.category ?? "Không có dữ liệu"}<br/><b>Nhóm tuổi:</b> {sourceRecipeDetail?.age_group ?? sourceCatalogDetail.age_group ?? "Không ghi nhóm tuổi"}<br/><b>Khẩu phần nguồn:</b> {sourceRecipeDetail?.serving?.raw ?? "Không có dữ liệu"}</p>
                {sourceRecipeDetail && sourceRecipeWarnings(sourceRecipeDetail).length > 0 && <div className="source-unmatched-warning" role="alert"><b>Cảnh báo dữ liệu nguồn</b><ul>{sourceRecipeWarnings(sourceRecipeDetail).map((warning) => <li key={warning}>{warning.replace(/_/g, " ")}</li>)}</ul>{sourceRecipeDetail.integrity_findings.length > 0 && <p>Kiểm tra tự động phát hiện khả năng tên nguyên liệu và hướng dẫn không khớp. Đây là cảnh báo cần rà soát, không phải kết luận chắc chắn sai.</p>}</div>}
                {sourceRecipeDetail?.ingredients?.length && stock.length > 0 && <div><b>Đối chiếu tủ lạnh · {sourceRecipeMissingIngredients({ ...sourceCatalogDetail, ingredients: sourceRecipeDetail.ingredients.map((entry) => entry.name) }, stock.map((item) => item.name ?? nameFor(item.id)))?.length ?? 0} nguyên liệu cần thêm hoặc chưa nhận diện</b><p>{sourceRecipeMissingIngredients({ ...sourceCatalogDetail, ingredients: sourceRecipeDetail.ingredients.map((entry) => entry.name) }, stock.map((item) => item.name ?? nameFor(item.id)))?.join(" · ") || "Tên nguyên liệu trong danh sách đang có đã khớp"}</p></div>}
                {sourceRecipeDetail?.ingredients?.length && !sourceRecipeEligibleForFridge(sourceRecipeDetail) && <p role="note">Món này chưa được tính là gợi ý nấu từ tủ lạnh: danh sách/hướng dẫn thiếu hoặc dữ liệu đang cần rà soát.</p>}
                {sourceRecipeLoad() === "idle" && sourceRecipeDetail && sourceRecipeCompleteness(sourceRecipeDetail) === "recipe_with_warnings" && <b>Có hướng dẫn nguồn nhưng cần rà soát; không tính là món sẵn sàng nấu từ tủ lạnh.</b>}
                {sourceRecipeLoad() === "idle" && sourceRecipeDetail && sourceRecipeCompleteness(sourceRecipeDetail) === "method_only" && <b>Có hướng dẫn nhưng thiếu danh sách nguyên liệu; không thể đối chiếu để gợi ý nấu.</b>}
                {sourceRecipeLoad() === "idle" && sourceRecipeDetail && sourceRecipeCompleteness(sourceRecipeDetail) === "ingredients_only" && <b>Chưa có hướng dẫn chế biến trong dữ liệu nguồn.</b>}
                {sourceRecipeLoad() === "idle" && sourceRecipeDetail && sourceRecipeCompleteness(sourceRecipeDetail) === "no_recipe_content" && <b>Chưa có hướng dẫn hoặc danh sách nguyên liệu trong dữ liệu nguồn.</b>}
                {(sourceRecipeDetail?.source_url ?? sourceCatalogDetail.source_url) && <a href={sourceRecipeDetail?.source_url ?? sourceCatalogDetail.source_url!} target="_blank" rel="noreferrer">Mở trang tham khảo nguồn <ExternalLink size={14}/></a>}
              </section>}
              {anchayRecipeSelection ? <div className="honesty-note">{anchayRecipeSelection.has_instructions && anchayRecipeSelection.has_ingredients ? "Nguyên liệu và hướng dẫn được trích từ AnChay, chưa được nấu thử độc lập." : "Trang AnChay hiện chưa cung cấp đầy đủ nguyên liệu hoặc hướng dẫn cho món này; app không tự bổ sung phần còn thiếu."} Thông tin dinh dưỡng là ước tính của nguồn.</div> : mnnmRecipeSelection ? <div className="honesty-note">Nguyên liệu, hướng dẫn và ảnh được lấy từ Món Ngon Mỗi Ngày; dữ liệu chưa được rà soát thủ công. Mở liên kết nguồn để đối chiếu nội dung gốc.</div> : sourceCatalogDetail ? <div className="honesty-note">{sourceRecipeDetail?.instruction_authorship === "independently_authored" ? "Hướng dẫn được biên soạn lại, có đối chiếu nguồn tham khảo và chưa được thử nghiệm độc lập. Nguyên liệu bổ sung riêng cho cách nấu được đánh dấu bên dưới; dữ liệu nguồn gốc vẫn được giữ nguyên." : "Nội dung công thức được giữ nguyên từ nguồn và chưa được xác minh thủ công."}</div> : modal.source.title === "Knorr Việt Nam" ? <div className="honesty-note">Nguyên liệu, hướng dẫn và ảnh được lấy từ Knorr Việt Nam; dữ liệu chưa được rà soát thủ công. Mở liên kết nguồn để đối chiếu với trang gốc.</div> : modal.source.title === "Cookpad" ? <div className="honesty-note">{modal.steps.length ? "Nguyên liệu và hướng dẫn được hiển thị từ công thức Cookpad, có ghi nguồn; nội dung chưa được rà soát hoặc thử nấu độc lập." : "Món tham khảo từ Cookpad. Dữ liệu chi tiết chưa có trong ứng dụng."}</div> : modal.source.title.startsWith("Gợi ý linh hoạt") ? <div className="honesty-note">Đây là cách phối món được tạo từ nguyên liệu bạn đang có, không phải công thức lấy từ website. Hướng dẫn chưa được thử nghiệm; hãy nấu chín kỹ nguyên liệu sống và nêm từng ít một.</div> : modal.verificationStatus === "adapted" ? <div className="honesty-note">Công thức đã được điều chỉnh từ nguồn tham khảo bên dưới; chưa được thử nghiệm độc lập. Nếu nguồn dùng nguyên liệu hoặc cách nấu khác, phần khác biệt được ghi trong mẹo.</div> : modal.dataStatus === "ingredients_only" ? <div className="honesty-note">Nguồn chỉ cung cấp danh sách nguyên liệu và thông tin tổng quan, chưa có định lượng hoặc hướng dẫn nấu. Không coi đây là công thức hoàn chỉnh.</div> : modal.verificationStatus !== "verified" && <div className="honesty-note">Công thức nội bộ, chưa được xác minh độc lập. Hãy đảm bảo nguyên liệu chín kỹ và phù hợp với bạn.</div>}
              {(() => {
                const required = modal.ingredients.filter((item) => !item.optional);
                const canAdjust = modal.servings !== null && required.length > 0 && required.every((item) => item.quantity !== null && isScalableRecipeUnit(item.unit));
                return <div className="servings-row">
                  <div>
                    <h3>Nguyên liệu</h3>
                    <span>{canAdjust ? `${prefs.servings} phần${modal.servings !== prefs.servings ? ` · điều chỉnh từ ${modal.servings} phần` : ""}` : modal.id === "egg-steam" ? "Nguồn ghi 1–2 người; giữ nguyên định lượng, không tự quy đổi" : "Chưa có định lượng để điều chỉnh khẩu phần"}</span>
                  </div>
                </div>;
              })()}
              <div className="ingredient-detail">
              {(() => {
                const addedIngredients = sourceRecipeDetail?.instruction_added_ingredients ?? [];
                const addedNames = new Set(addedIngredients.map((entry) => entry.name));
                const renderIngredient = (item: (typeof modal.ingredients)[number]) => {
                  const id = item.ingredientId;
                  const sourceIngredientName = item.sourceName ?? id;
                  const instructionAddition = sourceRecipeDetail?.instruction_added_ingredients?.find((entry) => entry.name === sourceIngredientName);
                  const canonicalId = ingredientIndex.byId.has(id) ? id : resolveIngredientId(item.sourceName ?? id, ingredientIndex) ?? `custom:${normalizeVietnamese(item.sourceName ?? id)}`;
                  const matchedIngredient = ingredients.find((ingredient) => ingredient.id === canonicalId);
                  const recipeRecommendation = recommendationById.get(modal.id);
                  const availability = ingredientAvailabilityFor(modal)?.find((entry) => entry.ingredientId === id);
                  const have = availability ? availability.status === "enough" || availability.status === "shortage" || availability.status === "unknown" : ids.has(id) || !!recipeRecommendation?.matchedIngredients.includes(canonicalId);
                  const shortage = availability?.status === "shortage" && availability.needed !== null && availability.available !== null
                    ? { needed: availability.needed, available: availability.available, unit: availability.unit }
                    : recipeRecommendation?.quantityShortages.find((entry) => entry.ingredientId === id);
                  const scaledQuantity = scaleRecipeQuantity(item.quantity, item.unit, modal.servings, prefs.servings);
                  const embeddedQuantity = sourceIngredientName.match(/(?:\d+(?:[.,]\d+)?|\d+\s*\/\s*\d+|½|¼)\s*(?:kg|g|mg|ml|l|m|muỗng(?:\s+(?:canh|cà\s+phê))?|thìa(?:\s+(?:canh|cà\s+phê))?|chén|tô|củ|trái|quả|con|cây|lá|bó|gói|miếng|nhánh)\s*$/iu)?.[0]?.trim();
                  const sourceNote = item.note && normalizeVietnamese(item.note) !== normalizeVietnamese(sourceIngredientName) ? item.note : embeddedQuantity ?? null;
                  const neededText = item.quantity === null ? sourceNote : `${formatRecipeQuantity(scaledQuantity ?? item.quantity)} ${item.unit}${scaledQuantity === null && modal.servings !== null ? " · lượng gốc, chưa điều chỉnh" : ""}`.trim();
                  return (
                    <div key={id}>
                      <span className="detail-emoji">{matchedIngredient?.emoji ?? "🥣"}</span>
                      <span>
                        {modal.source.title === "Knorr Việt Nam" ? sourceIngredientName : matchedIngredient?.name ?? item.sourceName ?? nameFor(id)}
                        <small className="ingredient-role">{mnnmRecipeSelection ? "Theo danh sách nguyên liệu từ nguồn" : instructionAddition?.usage_status === "optional" ? "Tùy khẩu vị theo hướng dẫn tham khảo · chưa có định lượng nguồn" : instructionAddition?.usage_status === "not_mentioned" ? "Có trong danh sách tham khảo nhưng bước nấu chưa nhắc đến · cần xác minh" : instructionAddition?.role === "seasoning" ? "Gia vị bổ sung theo hướng dẫn tham khảo · chưa có định lượng nguồn" : instructionAddition?.role === "aromatic_or_garnish" ? "Rau thơm/hương liệu bổ sung theo hướng dẫn · chưa có định lượng nguồn" : instructionAddition?.role === "cooking_liquid" ? "Nước dùng/chất lỏng bổ sung theo hướng dẫn · chưa có định lượng nguồn" : instructionAddition ? "Nguyên liệu bổ sung theo hướng dẫn tham khảo · chưa có định lượng nguồn" : item.instructionAdded ? "Bổ sung cho hướng dẫn tham khảo · chưa có định lượng trong dữ liệu nguồn" : sourceRecipeDetail?.ingredients?.some((entry) => entry.instruction_added && entry.name === sourceIngredientName) ? "Bổ sung cho hướng dẫn biên soạn · chưa có định lượng trong dữ liệu nguồn" : item.role === "main" ? "Nguyên liệu chính" : item.role === "seasoning" ? "Gia vị theo công thức" : item.optional ? "Tùy chọn" : "Bắt buộc theo công thức"}</small>
                      </span>
                      <span className={mnnmRecipeSelection || have ? "have" : "need"}>
                        {mnnmRecipeSelection || modal.source.title === "Knorr Việt Nam" ? neededText ?? "–" : have
                          ? shortage ? `Có ${formatRecipeQuantity(shortage.available)} ${shortage.unit} · cần ${formatRecipeQuantity(shortage.needed)} · thiếu ${formatRecipeQuantity(Math.max(0, shortage.needed - shortage.available))} ${shortage.unit}` : availability?.status === "unknown" || !availability ? "Có trong tủ · chưa xác minh đủ lượng" : neededText ? `Đủ trong tủ · cần ${neededText}` : "Đủ trong tủ"
                          : item.optional
                            ? "Tùy chọn"
                          : neededText ? `Cần thêm · ${neededText}` : "Cần thêm"}{item.quantity === null && !item.note && !item.optional && modal.source.title !== "Knorr Việt Nam" ? " · Chưa có định lượng" : ""}
                      </span>
                    </div>
                  );
                };
                if (!addedIngredients.length) return modal.ingredients.map(renderIngredient);
                const sourceIngredients = modal.ingredients.filter((item) => !addedNames.has(item.sourceName ?? item.ingredientId));
                const recipeIngredients = modal.ingredients.filter((item) => addedNames.has(item.sourceName ?? item.ingredientId));
                return <>
                  <div className="ingredient-group-label">Nguyên liệu trong danh mục nguồn</div>
                  {sourceIngredients.map(renderIngredient)}
                  <div className="ingredient-group-label">Bổ sung theo hướng dẫn tham khảo · chưa có định lượng nguồn</div>
                  {recipeIngredients.map(renderIngredient)}
                </>;
              })()}
              </div>
              {modal.ingredients.some((item) => !item.optional) && <button className="modal-shopping-action" onClick={() => addMissingToShopping(modal)}><ShoppingBasket size={17}/> Thêm nguyên liệu còn thiếu vào sổ đi chợ</button>}
              {(recommendationById.get(modal.id)?.substitutions.length ?? 0) > 0 && <section className="substitution-panel">
                <h3>Nguyên liệu thay thế</h3>
                <p>Chỉ là lựa chọn tham khảo cho món này; công thức gốc và định lượng không bị thay đổi. Nếu có dị ứng, hãy tự kiểm tra nhãn và thành phần trước khi dùng.</p>
                {recommendationById.get(modal.id)!.substitutions.map((suggestion) => {
                  const originalName = recommendationName(modal, suggestion.originalIngredientId);
                  const substituteName = recommendationName(modal, suggestion.substituteIngredientId);
                  const selectionKey = `${modal.id}:${suggestion.originalIngredientId}`;
                  const selected = selectedSubstitutions[selectionKey] === suggestion.substituteIngredientId;
                  return <article className="substitution-option" key={suggestion.rule.id}>
                    <div className="substitution-option-head"><b>Thiếu {originalName}</b><span className={suggestion.availability === "in_fridge" ? "substitution-stock" : "substitution-buy"}>{suggestion.availability === "in_fridge" ? "Có trong tủ" : "Cần mua"}</span></div>
                    <p>Có thể cân nhắc dùng <b>{substituteName}</b> · phù hợp có điều kiện</p>
                    {suggestion.rule.flavorImpact && <small>{suggestion.rule.flavorImpact}</small>}
                    {suggestion.rule.textureImpact && <small>{suggestion.rule.textureImpact}</small>}
                    {suggestion.rule.cookingAdjustment && <small>{suggestion.rule.cookingAdjustment}</small>}
                    <div className="substitution-option-actions">
                      <button className={selected ? "substitution-selected" : ""} onClick={() => setSelectedSubstitutions((current) => ({ ...current, [selectionKey]: selected ? "" : suggestion.substituteIngredientId }))}>{selected ? "Đã chọn cho kế hoạch" : "Chọn cho kế hoạch"}</button>
                      <a href={suggestion.rule.sourceUrl} target="_blank" rel="noreferrer">Nguồn tham khảo <ExternalLink size={13}/></a>
                        {suggestion.rule.supportingSourceUrls?.map((url) => <a key={url} href={url} target="_blank" rel="noreferrer">Nguồn về đặc tính nguyên liệu <ExternalLink size={13}/></a>)}
                    </div>
                  </article>;
                })}
              </section>}
              {modal.steps.length > 0 ? <><h3 className="steps-title">{mnnmRecipeSelection || anchayRecipeSelection ? "Các bước thực hiện" : "Cách làm"}</h3><p className="steps-summary">{modal.steps.length} bước · chạm vào bước để đánh dấu đã xong</p><div className={`steps${mnnmRecipeSelection ? " mnnm-steps" : ""}`}>
                {modal.steps.map((step, i) => {
                  const phaseSeparator = mnnmRecipeSelection ? step.instruction.indexOf(": ") : -1;
                  const phase = phaseSeparator > 0 ? step.instruction.slice(0, phaseSeparator) : "";
                  const instruction = phase ? step.instruction.slice(phaseSeparator + 2) : step.instruction;
                  const stepTitle = phase || step.title || "Thực hiện";
                  return <button
                    key={i}
                    className={`step${done.includes(i) ? " done" : ""}${mnnmRecipeSelection ? " mnnm-step" : ""}`}
                    onClick={() => setDone((d) => d.includes(i) ? d.filter((x) => x !== i) : [...d, i])}
                    aria-pressed={done.includes(i)}
                  >
                    <span>{done.includes(i) ? <Check size={16} /> : i + 1}</span>
                    <span className={`step-copy${mnnmRecipeSelection ? " mnnm-step-copy" : ""}`}>
                      <small className="step-kicker">{stepTitle}{step.durationMinutes ? ` · ${step.durationMinutes} phút` : ""}</small>
                      <p>{instruction}</p>
                      {(modal.source.title === "Cookpad" || modal.source.title === "AnChay") && step.imageUrl && <img src={step.imageUrl} alt={`Ảnh bước ${i + 1} của ${modal.name}`} loading="lazy" decoding="async" referrerPolicy="no-referrer"/>}
                    </span>
                  </button>;
                })}
              </div></> : anchayDetailLoad === "loading" ? null : anchayRecipeSelection && anchayDetailLoad === "error" ? null : modal.source.title === "Cookpad" && cookpadDetailLoad === "loading" ? <div className="no-instructions" role="status"><b>Đang tải công thức Cookpad…</b><p>Chỉ tải chi tiết của món đang mở.</p></div> : modal.source.title === "Cookpad" && cookpadDetailLoad === "error" ? <div className="no-instructions" role="alert"><b>Chưa tải được chi tiết món.</b><p>Kiểm tra kết nối rồi thử lại.</p><button type="button" className="text-button" onClick={retryCookpadDetail}>Thử tải lại</button></div> : mnnmDetailLoad === "loading" ? null : <div className="no-instructions"><b>{anchayRecipeSelection ? "Trang AnChay chưa cung cấp hướng dẫn cho món này." : modal.source.title === "Cookpad" ? "Mục này hiện là thông tin tham chiếu từ Cookpad." : "Chưa có hướng dẫn chi tiết trong dữ liệu này."}</b>{anchayRecipeSelection && <p>Thông tin nguyên liệu và các bước được hiển thị đúng theo dữ liệu hiện có; app không tự bổ sung phần còn thiếu.</p>}{modal.source.title === "Cookpad" && <p>Nguyên liệu, định lượng và cách nấu chưa có trong app. Mở nguồn để xem công thức gốc.</p>}{modal.source.url && <a href={modal.source.url} target="_blank" rel="noreferrer">{modal.source.title === "Cookpad" ? "Mở món trên Cookpad" : "Mở trang nguồn"} <ExternalLink size={14}/></a>}</div>}
              {modal.equipment.length > 0 && <div className="equipment"><b>Dụng cụ:</b> {modal.equipment.join(" · ")}</div>}
              {modal.tips.length > 0 && <div className="tip">
                <b>✨ Mẹo nhỏ</b>
                {modal.tips.slice(0, 2).map((tip, index) => <p key={`${index}-${tip}`}>{shortSourceTip(tip)}</p>)}
              </div>}
              {mnnmRecipeSelection ? <p className="source">Nguồn Món Ngon Mỗi Ngày · chưa xác minh độc lập · <a href={mnnmRecipeSelection.source_url} target="_blank" rel="noreferrer">Mở nguồn</a></p> : <p className="source">Nguồn: {modal.source.title}{modal.source.url && <> · <a href={modal.source.url} target="_blank" rel="noreferrer">Mở nguồn</a></>}</p>}
              {modal.id.startsWith("copper:") && <p className="source">Ảnh Copper theo <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>.</p>}
              {activeLibraryResultGroup && activeLibraryResultGroup.variants.length > 0 && <section className="library-variants" aria-label="Nguồn và biến thể của món này">
                <h3>Nguồn / biến thể cùng tên</h3>
                <p>Một thẻ món được giữ trong danh sách. Chọn nguồn hoặc thành phần khác để xem bản tương ứng.</p>
                <div>{[activeLibraryResultGroup.primary, ...activeLibraryResultGroup.variants].filter((entry) => entry.key !== modal.id).map((entry) => {
                  const source = entry.kind === "source" ? "Dinh dưỡng 2598" : entry.kind === "mnnm" ? "Món Ngon Mỗi Ngày" : entry.kind === "anchay" ? "AnChay" : entry.recipe.source.title;
                  const count = entry.kind === "recipe" ? entry.recipe.ingredients.length : entry.kind === "source" ? entry.item.ingredients?.length ?? 0 : entry.item.ingredient_count;
                  return <button key={entry.key} type="button" onClick={() => openLibraryCandidate(activeLibraryResultGroup, entry)}>{source} · {count} nguyên liệu</button>;
                })}</div>
              </section>}
            </div>
            <div className="modal-action">
              <div className="modal-action-row">
                {modal.steps.length > 0 && (sourceCatalogDetail && (!sourceRecipeDetail || sourceRecipeCompleteness(sourceRecipeDetail) !== "cookable")
                  ? <p className="source-cook-blocked" role="status">Nguồn còn cảnh báo dữ liệu nên chưa thể bắt đầu nấu. Hãy mở nguồn để đối chiếu trước.</p>
                  : <button className="modal-cook-action" onClick={() => startCooking(modal)}><CookingPot size={18}/> Bắt đầu nấu</button>)}
                <button className="modal-done-action" onClick={() => {
                  recordRecipeAsCooked(modal);
                  closeRecipeModal();
                  setPage("favorites");
                }}><Check size={17}/> Đã nấu món này</button>
              </div>
            </div>
          </section>
        </div>
      )}
      {showInstallHelp && <div className="modal-backdrop install-backdrop" role="dialog" aria-modal="true" aria-labelledby="install-title"><section className="install-card"><button className="close-install" onClick={() => dismissInstallHelp()} aria-label="Đóng"><X size={18}/></button><img className="brand-logo-image" src="/icon.svg" alt=""/><h2 id="install-title">Cài Nấu Đại Đi lên màn hình chính</h2><div className="install-instructions">{!window.isSecureContext ? <><p>Để cài như ứng dụng, trang cần HTTPS. Hãy mở lại đường dẫn QR sau khi triển khai Nấu Đại Đi lên Vercel.</p><button className="qr-link" onClick={() => dismissInstallHelp()}>Tiếp tục vào web</button></> : isIOSDevice() ? <><p>Mở trang này bằng Safari, chạm <b>Chia sẻ</b>, chọn <b>Thêm vào Màn hình chính</b>, rồi chạm <b>Thêm</b>.</p><p>iPhone/iPad yêu cầu bạn xác nhận các bước này; website không thể tự thêm biểu tượng thay bạn.</p><button className="qr-link" onClick={() => dismissInstallHelp()}>Tiếp tục vào web</button></> : installPrompt ? <><p>Chạm bên dưới để mở hộp thoại cài đặt của trình duyệt. Xác nhận thêm một lần trong hộp thoại để Nấu Đại Đi xuất hiện trên màn hình chính.</p><button className="qr-link install-action" onClick={async () => { const prompt = installPrompt; await prompt.prompt(); const choice = await prompt.userChoice; setInstallPrompt(null); if (choice.outcome === "accepted") dismissInstallHelp(); }}><Download size={17}/> Cài Nấu Đại Đi</button></> : <><p>Nếu trình duyệt hỗ trợ cài PWA, lựa chọn cài đặt sẽ xuất hiện trong menu trình duyệt.</p><p><b>Android/Chrome:</b> mở menu ⋮ rồi chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</p><p><b>iPhone/iPad:</b> dùng Safari, chạm <b>Chia sẻ → Thêm vào Màn hình chính → Thêm</b>.</p><button className="qr-link" onClick={() => dismissInstallHelp()}>Tiếp tục vào web</button></>}</div></section></div>}
      {toastMessage && <div className="app-toast" role="status" aria-live="polite"><CheckCircle2 size={18} aria-hidden="true"/><span>{toastMessage}</span></div>}
    </div>
  );
}

function QrPage() {
  const url = `${window.location.origin}/?install=1`;
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=${encodeURIComponent(url)}`;
  return <main className="qr-page"><a className="qr-back" href="/">← Quay lại ứng dụng</a><div className="qr-card"><div className="brand"><img className="brand-logo-image" src="/icon.svg" alt=""/><span className="brand-wordmark"><span>Nấu</span><span>Đại</span><span>Đi</span></span></div><h1>Quét để mở và cài Nấu Đại Đi</h1><p>Quét mã sẽ mở trang hướng dẫn cài phù hợp với điện thoại. Android có thể mở hộp thoại cài đặt; iPhone/iPad cần xác nhận qua menu Chia sẻ.</p><img className="qr-image" src={qr} alt={`Mã QR mở trang cài Nấu Đại Đi ${url}`}/><code>{url}</code><small>Để cài ứng dụng, hãy tạo mã QR sau khi triển khai app trên HTTPS (ví dụ tên miền Vercel).</small></div></main>;
}
function FlexibleSuggestionPanel({ recipes, onOpen, compact = false }: { recipes: Recipe[]; onOpen: (recipe: Recipe) => void; compact?: boolean }) {
  const [showAll, setShowAll] = useState(false);
  const visibleRecipes = compact ? recipes.slice(0, 3) : showAll ? recipes : recipes.slice(0, 15);
  return <section className={`flexible-suggestions${compact ? " flexible-suggestions-compact" : ""}`} aria-labelledby={compact ? "home-flexible-title" : "flexible-title"}>
    <div className="flexible-suggestions-heading">
      <span className="flexible-sparkle"><CookingPot size={17}/></span>
      <div><h2 id={compact ? "home-flexible-title" : "flexible-title"}>Nấu linh hoạt từ tủ lạnh</h2>
        <p>Tự phối từ đồ bạn có, không cần khớp trọn một công thức có sẵn. Các gợi ý này chưa được thử nghiệm.</p></div>
    </div>
    <div className="flexible-suggestion-list">{visibleRecipes.map((recipe) => {
      const image = flexibleRecipeImageFor(recipe);
      const specificImage = flexibleRecipeImageMatches(recipe);
      return <button className="flexible-suggestion-card" key={recipe.id} onClick={() => onOpen(recipe)}>
      <span className={`flexible-card-image${specificImage ? "" : " ingredients-only"}`} aria-label={specificImage ? `Ảnh minh họa ${recipe.name}` : `Minh họa nguyên liệu ${recipe.ingredients.map((item) => item.sourceName ?? item.ingredientId).join(", ")}`}>
        {specificImage && image ? <img src={image.cardImagePath ?? image.imagePath} alt="" loading="lazy" decoding="async"/> : <FlexibleIngredientBoard recipe={recipe} compact/>}
        <small>{specificImage ? "Món minh họa" : "Nguyên liệu"}</small>
      </span>
      <span className="flexible-card-content"><span className="flexible-card-label">GỢI Ý TỰ PHỐI · {recipe.category}</span><b>{recipe.name}</b>
        <span className="flexible-card-ingredients">{recipe.ingredients.map((item) => item.sourceName ?? nameFor(item.ingredientId)).join(" · ")}</span>
        <small>{recipe.totalTime ?? "~15"} phút · {recipe.steps.length} bước · xem cách làm <ChevronRight size={14}/></small>
      </span>
    </button>;
    })}</div>
    {!compact && recipes.length > 15 && <button className="flexible-suggestions-more" type="button" onClick={() => setShowAll((current) => !current)}>
      {showAll ? "Thu gọn" : "Xem tất cả"}
    </button>}
  </section>;
}

function FlexibleIngredientBoard({ recipe, compact = false }: { recipe: Recipe; compact?: boolean }) {
  const foods = recipe.ingredients.map((item) => {
    const name = item.sourceName ?? item.ingredientId;
    const normalizedName = normalizeVietnamese(name);
    const ingredient = coreIngredients.find((entry) => entry.id === item.ingredientId
      || normalizeVietnamese(entry.name) === normalizedName
      || entry.aliases.some((alias) => normalizeVietnamese(alias) === normalizedName));
    return { name, emoji: ingredient?.emoji ?? recipe.emoji };
  });
  return <span className={`flexible-ingredient-board${compact ? " is-compact" : ""}`} role="img" aria-label={`Nguyên liệu trong gợi ý: ${foods.map((food) => food.name).join(", ")}`}>
    {foods.map((food, index) => <span className="flexible-ingredient-board-item" key={`${food.name}-${index}`}>
      <span aria-hidden="true">{food.emoji}</span><b>{food.name}</b>
    </span>)}
  </span>;
}

function flexibleRecipeImageMatches(recipe: Recipe) {
  if (flexibleCombinationImageFor(recipe)) return true;
  const ingredients = recipe.ingredients.map((ingredient) => normalizeVietnamese(ingredient.sourceName ?? ingredient.ingredientId));
  const hasIngredient = (name: string) => ingredients.some((ingredient) => ingredient === name || ingredient.startsWith(`${name} `));
  if (recipe.method === "canh" && hasIngredient("thit ga") && hasIngredient("ca rot") && hasIngredient("khoai tay")) return true;
  if (normalizeVietnamese(recipe.method).includes("xao") && hasIngredient("thit ga") && hasIngredient("ca rot")) return true;
  const variant = recipe.tags.find((tag) => tag.startsWith("flexible-image:"))?.slice("flexible-image:".length);
  if (!variant) return false;
  const expectedByVariant: Record<string, string[]> = {
    "tofu-tomato": ["tofu", "tomato"],
    "tomato-egg": ["egg", "tomato"],
    "potato-egg": ["egg", "potato"],
    "eggplant-pork": ["eggplant", "ground-pork"],
    "tomato-stuffed-pork": ["tomato", "ground-pork"],
    "cabbage-pork-rolls": ["cabbage", "ground-pork"],
    "steamed-egg-mushroom": ["egg", "mushroom"],
    "yam-fish-ball-soup": ["purple-yam", "fish-ball"],
    "cha-lua-sprout-stir": ["cha-lua", "bean-sprout"],
    "crispy-dumpling-greens": ["ha-cao", "bok-choy"],
    "dumpling-soup-greens": ["ha-cao", "bok-choy"],
    "roast-duck-rice": ["roast-duck", "rice"],
    "roast-duck-bread": ["roast-duck", "bread"],
    "pha-lau-bread": ["pha-lau", "bread"],
    "pha-lau-noodle": ["pha-lau", "noodle"],
    "lap-xuong-quail-egg": ["lap-xuong", "quail-egg"],
    "egg-lap-xuong": ["egg", "lap-xuong"],
    "frozen-fried-chicken": ["frozen-fried-chicken"],
    "frozen-fried-chicken-rice": ["frozen-fried-chicken", "rice", "egg"],
  };
  const expected = expectedByVariant[variant];
  if (!expected) return false;
  const actual = recipe.ingredients.map((item) => item.ingredientId).sort();
  return actual.length === expected.length && actual.every((id, index) => id === [...expected].sort()[index]);
}

function RecipeBrowseCard({ recipe, onClick, cookpadItem }: { recipe: Recipe; onClick: () => void; cookpadItem?: CookpadCatalogItem }) {
  const image = recipeImageFor(recipe.id);
  const sourceImage = recipe.imageUrl
    ? recipe.source.title === "Cookpad" ? cookpadImageVariant(recipe.imageUrl, "card") : recipe.imageUrl
    : undefined;
  const isLazyCookpad = recipe.source.title === "Cookpad" && recipe.ingredients.length === 0 && recipe.steps.length === 0;
  const status = isLazyCookpad
    ? !cookpadItem ? "Đang tải tình trạng công thức" : cookpadItem.has_detail ? "Có công thức · tải chi tiết khi mở" : "Chỉ có thông tin tham khảo"
    : recipe.dataStatus === "full_recipe"
    ? recipe.verificationStatus === "verified" ? "Đã xác minh" : recipe.verificationStatus === "adapted" ? "Có nguồn · đã điều chỉnh" : "Chưa xác minh"
    : recipe.dataStatus === "ingredients_only" ? "Thiếu hướng dẫn" : "Thiếu dữ liệu";
  const ingredientCount = isLazyCookpad ? cookpadItem?.ingredient_count : recipe.ingredients.length;
  const meta = [recipe.totalTime ? `${recipe.totalTime} phút` : "", ingredientCount == null ? "" : `${ingredientCount} nguyên liệu`, status].filter(Boolean).join(" · ");
  return <button type="button" className="library-card saved-browse-card" onClick={onClick}>
    <span className={`library-emoji${image || sourceImage ? " has-recipe-image" : ""}`} data-emoji={recipe.emoji}>
      {image ? <img src={image.cardImagePath ?? image.imagePath} alt={`Ảnh món ${recipe.name}`} loading="lazy" decoding="async" onError={(event) => event.currentTarget.parentElement?.classList.add("image-unavailable")}/>
        : sourceImage ? <img src={sourceImage} alt={`Ảnh món ${recipe.name}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(event) => recipe.source.title === "Cookpad" ? fallbackCookpadImage(event, recipe) : fallbackRecipeSourceImage(event, recipe)}/>
          : <span className="recipe-image-placeholder"><b>{recipe.emoji}</b><small>Chưa có ảnh</small></span>}
    </span>
    <span className="library-card-content"><span className="library-card-title">{recipe.name}</span><span className="library-card-meta">{meta}</span><span className="library-card-cta">{recipe.dataStatus === "full_recipe" ? "Xem công thức" : recipe.dataStatus === "ingredients_only" ? "Xem nguyên liệu" : "Xem thông tin món"} <ChevronRight size={16}/></span></span>
  </button>;
}

function RecipeCard({
  recipe,
  missing,
  owned,
  ratio,
  urgent,
  quantityStatus,
  quantityShortages = [],
  score,
  reasons,
  substitutions = [],
  ingredientName,
  onClick,
  compact = false,
  recommendationView = false,
  recommendationStatus,
  recommendationReason,
}: {
  recipe: Recipe;
  missing: string[];
  owned: string[];
  ratio: number;
  urgent: boolean;
  quantityStatus?: "sufficient" | "shortage" | "unknown";
  quantityShortages?: { ingredientId: string; needed: number; available: number; unit: string }[];
  score?: number;
  reasons?: string[];
  substitutions?: import("./services/substitutions.ts").SubstitutionSuggestion[];
  ingredientName?: (id: string) => string;
  onClick: () => void;
  compact?: boolean;
  recommendationView?: boolean;
  recommendationStatus?: string;
  recommendationReason?: string;
}) {
  const extraReasons = [...new Set((reasons ?? []).filter((reason) => !/công thức nội bộ|đủ loại nguyên liệu|còn thiếu|thiếu định lượng|chưa thể xác nhận đủ số lượng/i.test(reason)))].slice(0, 1);
  const isPantryStaple = (id: string) => {
    const recipeIngredient = recipe.ingredients.find((item) => item.ingredientId === id);
    return id === "water" || recipeIngredient?.optional === true || recipeIngredient?.role === "seasoning" || ingredients.find((item) => item.id === id)?.category === "Gia vị";
  };
  const prioritizedShortages = [...quantityShortages].sort((a, b) => Number(isPantryStaple(a.ingredientId)) - Number(isPantryStaple(b.ingredientId)));
  const meaningfulShortages = prioritizedShortages.some((item) => !isPantryStaple(item.ingredientId)) ? prioritizedShortages.filter((item) => !isPantryStaple(item.ingredientId)) : prioritizedShortages;
  const quantityShortageText = meaningfulShortages.slice(0, 2).map((entry) => `${ingredientName?.(entry.ingredientId) ?? nameFor(entry.ingredientId)} ${formatRecipeQuantity(Math.max(0, entry.needed - entry.available))} ${entry.unit}`.trim()).join(", ");
  const missingIngredientText = missing.map((id) => ingredientName?.(id) ?? nameFor(id)).join(", ");
  const image = recipeImageFor(recipe.id);
  const displayImage = image?.cardImagePath ?? image?.imagePath ?? recipe.imageUrl;
  const sourceLabel = recipe.instructionReference?.title ?? recipe.source.title;
  return (
    <button className={`recipe-card${compact ? " compact" : ""}`} onClick={onClick}>
      <div className={`food-thumb${image || displayImage ? " has-recipe-image" : ""}`} data-emoji={recipe.emoji}>
        {displayImage ? (
          <>
            <img
              src={displayImage}
              alt={`Ảnh món ${recipe.name}`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(event) => {
                if (recipe.imageUrl && displayImage === recipe.imageUrl) {
                  fallbackRecipeSourceImage(event, recipe);
                } else {
                  event.currentTarget.parentElement?.classList.add("image-unavailable");
                }
              }}
            />
            {image?.imageType !== "ai_illustration" && <span className="recipe-card-credit">
              {image ? `Ảnh: ${image.author || recipe.source.title}` : `Ảnh: ${recipe.source.title}`}
            </span>}
          </>
        ) : <span className="recipe-image-placeholder"><b>{recipe.emoji}</b><small>Chưa có ảnh</small></span>}
        {urgent && <span className="urgent-dot">Cần dùng</span>}
      </div>
      <div className="card-content">
        <div className="card-tags">
          {recommendationView && recommendationStatus && <span className={`meal-readiness-tag ${recommendationStatus === "Nấu được ngay" ? "is-ready" : ""}`}>{recommendationStatus}</span>}
          {!recommendationView && <span>{recipe.category}</span>}
          {!recommendationView && score !== undefined && <span className="score-tag">Điểm gợi ý {score}%</span>}
          {!recommendationView && substitutions.some((suggestion) => suggestion.availability === "in_fridge") && <span className="substitution-tag">Thay được nguyên liệu</span>}
          {!recommendationView && (recipe.verificationStatus === "verified" ? (
            <span className="verified-tag">Đã xác minh</span>
          ) : <span className="unverified-tag">Chưa xác minh độc lập</span>)}
          {!recommendationView && <span className={`recipe-readiness-tag ${recipe.dataStatus === "full_recipe" ? "is-ready" : "is-incomplete"}`}>{recipe.dataStatus === "full_recipe" ? "Có hướng dẫn" : recipe.dataStatus === "ingredients_only" ? "Thiếu hướng dẫn" : "Chưa có công thức"}</span>}
        </div>
        <div className="recipe-card-title">{recipe.name}</div>
        <div className="card-meta">
          <span>
            <Clock size={14} />
            {recipe.totalTime !== null ? `~${recipe.totalTime} phút` : "Thời gian chưa rõ"}
          </span>
          {(!recommendationView || !/chưa đánh giá|chưa rõ/i.test(recipe.difficulty)) && <span>✦ {recipe.difficulty}</span>}
        </div>
        {recommendationView ? <div className="meal-card-recommendation-meta">
          {recommendationReason && <span className="meal-card-reason">{recommendationReason}</span>}
          <small className="honest-caption">Nguồn: {sourceLabel}</small>
        </div> : compact ? <div className="home-recipe-summary">
          <span>{owned.length ? `Có ${owned.length} nguyên liệu trong tủ` : "Chưa có nguyên liệu khớp"}</span>
          <span>{quantityShortageText || missingIngredientText ? [quantityShortageText ? `Thiếu ${quantityShortageText}${meaningfulShortages.length > 2 ? "…" : ""}` : "", missingIngredientText ? `Còn thiếu: ${missingIngredientText}` : ""].filter(Boolean).join(" · ") : quantityStatus === "unknown" ? "Đủ loại nguyên liệu · chưa rõ lượng" : quantityStatus === "sufficient" ? "Đủ nguyên liệu theo lượng đã nhập" : "Chưa xác định đủ lượng"}</span>
          <small>Nguồn: {sourceLabel} · {recipe.verificationStatus === "verified" ? "Đã xác minh" : recipe.verificationStatus === "adapted" ? "Đã điều chỉnh theo nguồn" : recipe.dataStatus === "ingredients_only" ? "Chưa có hướng dẫn nấu" : "Chưa xác minh độc lập"}</small>
        </div> : <>
          <div className="match-line">
            <div>
              {owned.length ? <><b>Có:</b> {owned.map((id) => ingredientName?.(id) ?? nameFor(id)).join(", ")}</> : "Chưa có nguyên liệu khớp"}
              {missing.length > 0 && (
                <span> · thiếu {missing.map((id) => ingredientName?.(id) ?? nameFor(id)).join(", ")}</span>
              )}
              {quantityShortages.length > 0 && <span> · thiếu lượng {quantityShortages.map((entry) => `${ingredientName?.(entry.ingredientId) ?? nameFor(entry.ingredientId)} ${formatRecipeQuantity(Math.max(0, entry.needed - entry.available))} ${entry.unit}`).join(", ")}</span>}
            </div>
            <div className="match-meter">
              <i style={{ width: `${ratio}%` }} />
            </div>
          </div>
          <small className="honest-caption">
            {recipe.source.title.startsWith("Dinh dưỡng 2598")
              ? `Nguồn: ${sourceLabel} · trường dữ liệu qua kiểm tra tự động`
              : `Nguồn: ${sourceLabel} · ${recipe.dataStatus === "ingredients_only" ? "thiếu hướng dẫn" : recipe.dataStatus !== "full_recipe" ? "chưa đủ dữ liệu nấu" : recipe.verificationStatus === "verified" ? "đã xác minh" : recipe.verificationStatus === "adapted" ? "đã điều chỉnh" : "chưa xác minh độc lập"}`}
          </small>
          {quantityStatus === "unknown" && missing.length === 0 && recipe.dataStatus === "full_recipe" ? <small className="honest-caption">Đủ loại nguyên liệu · chưa xác định đủ số lượng</small> : null}
          {extraReasons.length > 0 && <span className="recommendation-reasons">{extraReasons.map((reason, index) => <small className="recommendation-reason" key={index}>{reason}</small>)}</span>}
        </>}
      </div>
      <span className="recipe-card-cta">{recipe.dataStatus === "full_recipe" ? "Xem công thức" : recipe.dataStatus === "ingredients_only" ? "Xem nguyên liệu" : "Xem thông tin món"} <ChevronRight size={16} /></span>
    </button>
  );
}
class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error("Ứng dụng gặp lỗi giao diện.", error, info.componentStack); }
  render() {
    if (this.state.hasError) return <main className="app-error"><span>🥣</span><h1>Ứng dụng tạm gặp lỗi</h1><p>Dữ liệu đã lưu trên thiết bị vẫn được giữ nguyên. Tải lại trang để thử lại.</p><button className="primary-small" onClick={() => window.location.reload()}>Tải lại ứng dụng</button></main>;
    return this.props.children;
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppErrorBoundary>{window.location.pathname === "/qr" ? <QrPage /> : <App />}</AppErrorBoundary>
  </StrictMode>,
);
