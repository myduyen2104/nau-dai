#!/usr/bin/env node
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { readdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const DEFAULT_INPUT = new URL("../data-archive/cookpad-vegetarian/discovery-input.json", import.meta.url);
const DEFAULT_OUTPUT = new URL("../data-archive/cookpad-vegetarian/discovery.json", import.meta.url);
const DEFAULT_CHECKPOINT = new URL("../data-archive/cookpad-vegetarian/checkpoint.json", import.meta.url);
const DEFAULT_REPORT = new URL("../data-archive/cookpad-vegetarian/report.json", import.meta.url);
const DEFAULT_REPORT_MD = new URL("../data-archive/cookpad-vegetarian/report.md", import.meta.url);
const DEFAULT_RECIPE_JSONL = new URL("../data-archive/cookpad-vegetarian/recipes.jsonl", import.meta.url);
const DEFAULT_IMAGE_MANIFEST = new URL("../data-archive/cookpad-vegetarian/image-manifest.json", import.meta.url);
const DEFAULT_ERRORS_JSONL = new URL("../data-archive/cookpad-vegetarian/errors.jsonl", import.meta.url);
const KEYWORDS = ["Món chay", "Món chay đơn giản", "Món chay hàng ngày", "Món chay tiết kiệm", "Món chay kho", "Món chay xào", "Canh chay", "Món chay chiên", "Món chay hấp", "Lẩu chay", "Bún chay", "Phở chay", "Hủ tiếu chay", "Mì chay", "Cơm chay", "Đậu hũ chay", "Nấm chay", "Gỏi chay", "Bánh chay", "Món chay đãi tiệc", "Món chay ngày rằm", "Món thuần chay"];
const args = process.argv.slice(2);
const option = (name, fallback) => { const index = args.indexOf(name); return index < 0 ? fallback : args[index + 1] ?? fallback; };
const has = (name) => args.includes(name);
const inputPath = resolve(option("--input", DEFAULT_INPUT.pathname));
const outputPath = resolve(option("--output", DEFAULT_OUTPUT.pathname));
const checkpointPath = resolve(option("--checkpoint", DEFAULT_CHECKPOINT.pathname));
const reportPath = resolve(option("--report", DEFAULT_REPORT.pathname));
const reportMdPath = resolve(option("--report-md", DEFAULT_REPORT_MD.pathname));
const recipeJsonlPath = resolve(option("--recipes-jsonl", DEFAULT_RECIPE_JSONL.pathname));
const imageManifestPath = resolve(option("--image-manifest", DEFAULT_IMAGE_MANIFEST.pathname));
const errorsJsonlPath = resolve(option("--errors-jsonl", DEFAULT_ERRORS_JSONL.pathname));
const detailCheckpointPath = resolve(option("--detail-checkpoint", new URL("../data-archive/cookpad-vegetarian/detail-checkpoint.json", import.meta.url).pathname));
const detailJsonlPath = resolve(option("--detail-jsonl", recipeJsonlPath));
const imageOutputDir = resolve(option("--image-dir", new URL("../data-archive/cookpad-vegetarian/images", import.meta.url).pathname));
const imageCheckpointPath = resolve(option("--image-checkpoint", new URL("../data-archive/cookpad-vegetarian/image-checkpoint.json", import.meta.url).pathname));
const limit = Math.max(0, Number(option("--limit", "0")) || 0);
const sleep = (ms) => new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
const isUsableImageUrl = (value) => typeof value === "string" && /^https:\/\//i.test(value) && !/\/blank-[^/]+\.png(?:$|\?)/i.test(value);

export function normalizedUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || !["cookpad.com", "www.cookpad.com"].includes(url.hostname) || !/^\/vn\/cong-thuc\/\d+(?:\/[^/]*)?$/.test(url.pathname)) return null;
    url.hostname = "cookpad.com";
    url.search = "";
    url.hash = "";
    url.pathname = url.pathname.replace(/\/$/, "");
    return url.href;
  } catch { return null; }
}
function recipeId(url) { return url.match(/\/vn\/(?:recipes|cong-thuc)\/(\d+)/)?.[1] ?? null; }
function normalizeName(value) { return String(value ?? "").normalize("NFC").toLocaleLowerCase("vi").replace(/\s+/g, " ").trim(); }
export function parseSearchDom(document) {
  const records = [];
  for (const anchor of document.querySelectorAll('a[href*="/vn/cong-thuc/"]')) {
    const url = normalizedUrl(anchor.href);
    const title = anchor.textContent?.trim();
    if (!url || !recipeId(url) || !title || ["Lưu", "Xóa", "Chỉnh sửa cách làm", "Viết món mới"].includes(title)) continue;
    const card = anchor.closest("li");
    const images = [...(card?.querySelectorAll("img") ?? [])];
    const image = images.find((candidate) => candidate.alt.trim() === title && candidate.currentSrc);
    const lines = (card?.innerText ?? "").split(/\n+/).map((line) => line.trim()).filter(Boolean);
    const metadata = lines.filter((line) => line !== title);
    records.push({ url, recipeId: recipeId(url), title, ingredientsSummary: metadata[0] ?? null, servingsOrTime: metadata.find((line) => /\d|người|phần|tô|bánh/i.test(line)) ?? null, author: metadata.at(-1) ?? null, imageUrl: image?.currentSrc ?? null });
  }
  return [...new Map(records.map((record) => [record.recipeId, record])).values()];
}
export function parseSearchPage(document) {
  const heading = document.querySelector("h1")?.textContent?.trim() ?? null;
  const countText = document.body?.innerText?.match(/\((\d[\d.,]*)\)/)?.[1] ?? null;
  const totalResults = countText ? Number(countText.replace(/[.,]/g, "")) : null;
  const pagination = [...document.querySelectorAll('a[href*="page="]')].map((anchor) => ({ label: anchor.textContent?.trim() ?? "", url: normalizedUrl(anchor.href) ?? new URL(anchor.href, "https://cookpad.com").href })).filter((item) => item.url.startsWith("https://cookpad.com/vn/tim-kiem/"));
  return { queryTitle: heading, totalResults, pagination, records: parseSearchDom(document) };
}
function schemaNodes(value) { return (Array.isArray(value) ? value : value?.["@graph"] ?? [value]).flatMap((item) => item && typeof item === "object" ? [item, ...(Array.isArray(item["@graph"]) ? item["@graph"] : [])] : []); }
export function parseRecipeJsonLd(scripts) {
  const nodes = [];
  for (const script of scripts) { try { nodes.push(...schemaNodes(JSON.parse(script))); } catch {} }
  const recipe = nodes.find((node) => (Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]).includes("Recipe"));
  if (!recipe) return null;
  const flattenSteps = (items) => (Array.isArray(items) ? items : items ? [items] : []).flatMap((step) => {
    if (typeof step === "string") return [{ text: step, image: null }];
    if (Array.isArray(step?.itemListElement)) return flattenSteps(step.itemListElement);
    if (step?.text || step?.name) return [{ text: step.text ?? step.name, image: typeof step.image === "string" ? step.image : step.image?.url ?? null }];
    return [];
  });
  const steps = flattenSteps(recipe.recipeInstructions);
  const author = Array.isArray(recipe.author) ? recipe.author[0] : recipe.author;
  const durationMinutes = (duration) => {
    if (typeof duration !== "string") return null;
    const match = duration.match(/^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i);
    if (!match) return null;
    return Math.round(Number(match[1] ?? 0) * 1440 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0) + Number(match[4] ?? 0) / 60);
  };
  const images = (Array.isArray(recipe.image) ? recipe.image : recipe.image ? [recipe.image] : []).map((image) => typeof image === "string" ? image : image?.url ?? image?.contentUrl).filter(Boolean);
  const yieldValues = Array.isArray(recipe.recipeYield) ? recipe.recipeYield : recipe.recipeYield == null ? [] : [recipe.recipeYield];
  return { id: recipe.url?.match(/\/(\d+)(?:\/|$)/)?.[1] ?? recipe.mainEntityOfPage?.match?.(/\/(\d+)(?:\/|$)/)?.[1] ?? null, name: recipe.name?.trim?.() ?? null, normalizedName: normalizeName(recipe.name), description: recipe.description ?? null, url: recipe.url ?? null, author: author?.name ?? null, ingredients: (Array.isArray(recipe.recipeIngredient) ? recipe.recipeIngredient : recipe.recipeIngredient ? [recipe.recipeIngredient] : []).map((item) => String(item).trim()).filter(Boolean), instructions: steps, imageUrl: images[0] ?? null, stepImageUrls: [...new Set(steps.map((step) => step.image).filter(Boolean))], imageUrls: images, servings: yieldValues[0] ?? null, preparationTime: recipe.prepTime ?? null, cookingTime: recipe.cookTime ?? null, totalTime: recipe.totalTime ?? null, preparationTimeMinutes: durationMinutes(recipe.prepTime), cookingTimeMinutes: durationMinutes(recipe.cookTime), totalTimeMinutes: durationMinutes(recipe.totalTime), nutrition: recipe.nutrition ?? null, category: recipe.recipeCategory ?? null, publishedAt: recipe.datePublished ?? null, updatedAt: recipe.dateModified ?? null, vegetarianType: "UNKNOWN", containsAlliums: null, contentLicenseStatus: "LICENSE_PENDING", imageLicenseStatus: "IMAGE_LICENSE_PENDING", reviewStatus: "PENDING" };
}
function decodeHtml(value) {
  return String(value ?? "")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}
function htmlFragmentText(value) {
  return decodeHtml(String(value ?? "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(?:p|div|li)>/gi, "\n").replace(/<[^>]*>/g, " "))
    .replace(/[\t\r ]+/g, " ").replace(/ *\n */g, "\n").trim();
}
export function parseRecipeHtml(html, recipeIdHint = null) {
  const scripts = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)].map((match) => decodeHtml(match[1]));
  let recipe = parseRecipeJsonLd(scripts);
  const meta = (property) => {
    const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = html.match(new RegExp(`<meta\\b(?=[^>]*(?:property|name)=["']${escaped}["'])[^>]*content=["']([^"']*)["'][^>]*>`, "i"))
      ?? html.match(new RegExp(`<meta\\b(?=[^>]*content=["']([^"']*)["'])[^>]*(?:property|name)=["']${escaped}["'][^>]*>`, "i"));
    return match?.[1] ? decodeHtml(match[1]).trim() : null;
  };
  const htmlImages = [...html.matchAll(/<img\b[^>]*(?:data-src|src)=["']([^"']+)["'][^>]*>/gi)].map((m) => decodeHtml(m[1])).map((url) => url.startsWith("//") ? `https:${url}` : url).filter((url) => /^https:\/\//i.test(url));
  const fallback = { name: meta("og:title"), description: meta("og:description"), imageUrl: meta("og:image"), url: meta("og:url") };
  const titleMatch = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const pageName = titleMatch ? htmlFragmentText(titleMatch[1]) : null;
  const ingredientMatches = [...html.matchAll(/<li\b[^>]*\bid=["']ingredient_\d+["'][^>]*>([\s\S]*?)<\/li>/gi)];
  const htmlIngredients = ingredientMatches.map((match) => htmlFragmentText(match[1])).filter(Boolean);
  const stepMatches = [...html.matchAll(/<li\b[^>]*\bid=["']step_\d+["'][^>]*>([\s\S]*?)<\/li>/gi)];
  const htmlSteps = stepMatches.map((match) => {
    const block = match[1];
    const text = [...block.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((row) => htmlFragmentText(row[1])).filter(Boolean).join("\n") || htmlFragmentText(block);
    const image = block.match(/<img\b[^>]*(?:data-src|src)=["']([^"']+)["']/i)?.[1] ?? null;
    return { text, image: image ? (image.startsWith("//") ? `https:${image}` : decodeHtml(image)) : null };
  }).filter((step) => step.text);
  const id = String(recipeIdHint ?? recipe?.id ?? "");
  const durationText = html.match(new RegExp(`<div\\b[^>]*id=["']cooking_time_recipe_${id}["'][^>]*>([\\s\\S]*?)<\\/div>`, "i"))?.[1];
  const servingText = html.match(new RegExp(`<div\\b[^>]*id=["']serving_recipe_${id}["'][^>]*>([\\s\\S]*?)<\\/div>`, "i"))?.[1];
  const parseHumanDuration = (text) => {
    if (!text) return null;
    const value = htmlFragmentText(text);
    const hours = Number(value.match(/(\d+)\s*giờ/i)?.[1] ?? 0);
    const minutes = Number(value.match(/(\d+)\s*phút/i)?.[1] ?? 0);
    return /\d+\s*(?:giờ|phút)/i.test(value) ? hours * 60 + minutes : null;
  };
  if (!recipe && !htmlIngredients.length && !htmlSteps.length) return null;
  recipe ??= {
    id: id || null,
    name: pageName ?? null,
    description: null,
    url: fallback.url ?? null,
    author: fallback.name?.match(/\bcủa\s+(.+)$/i)?.[1]?.trim() ?? null,
    ingredients: htmlIngredients,
    instructions: htmlSteps,
    imageUrl: null,
    imageUrls: [],
    stepImageUrls: htmlSteps.map((step) => step.image).filter(Boolean),
    servings: servingText ? htmlFragmentText(servingText) : null,
    preparationTimeMinutes: null,
    cookingTimeMinutes: parseHumanDuration(durationText),
    totalTimeMinutes: null,
  };
  const ogImage = fallback.imageUrl?.startsWith("//") ? `https:${fallback.imageUrl}` : fallback.imageUrl;
  const usefulOgImage = ogImage && !/logo_ogp|cookpad.*logo/i.test(ogImage) ? ogImage : null;
  return { ...recipe, id: recipe.id ?? (id || null), name: recipe.name ?? pageName ?? fallback.name, normalizedName: normalizeName(recipe.name ?? pageName ?? fallback.name), description: recipe.description ?? fallback.description, url: recipe.url ?? fallback.url, author: recipe.author ?? fallback.name?.match(/\bcủa\s+(.+)$/i)?.[1]?.trim() ?? null, ingredients: recipe.ingredients?.length ? recipe.ingredients : htmlIngredients, instructions: recipe.instructions?.length ? recipe.instructions : htmlSteps, servings: recipe.servings ?? (servingText ? htmlFragmentText(servingText) : null), cookingTimeMinutes: recipe.cookingTimeMinutes ?? parseHumanDuration(durationText), imageUrl: recipe.imageUrl ?? usefulOgImage ?? htmlImages.find((url) => /\/recipes\//.test(url)) ?? null, imageUrls: [...new Set([...(recipe.imageUrls ?? []), ...(usefulOgImage ? [usefulOgImage] : []), ...htmlImages])], stepImageUrls: recipe.stepImageUrls?.length ? recipe.stepImageUrls : htmlSteps.map((step) => step.image).filter(Boolean) };
}

export function normalizeRecipe(recipe, discovery = {}) {
  if (!recipe) return null;
  const normalizeIngredient = (item) => {
    if (typeof item !== "string") return item && typeof item === "object" ? item : null;
    const raw = item.trim();
    if (!raw) return null;
    const match = raw.match(/^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|[½¼¾⅓⅔])\s+(kg|g|gr|mg|ml|l|lit(?:re|er)?|muỗng(?:\s+(?:canh|cà\s+phê))?|thìa(?:\s+(?:canh|cà\s+phê))?|chén|bát|tô|củ|trái|quả|con|cây|lá|bó|gói|miếng|nhánh|hộp|viên|quả trứng|cup|tbsp|tsp)\s+(.+)$/iu);
    if (!match) return { name: raw, quantity: null, unit: "", note: null, raw };
    const quantityText = match[1].replace(",", ".");
    const fraction = quantityText.match(/^(\d+)\s*\/\s*(\d+)$/);
    const glyphs = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };
    const quantity = fraction ? Number(fraction[1]) / Number(fraction[2]) : Object.hasOwn(glyphs, quantityText) ? glyphs[quantityText] : Number(quantityText);
    return { name: match[3].trim(), quantity: Number.isFinite(quantity) ? quantity : null, unit: match[2].trim(), note: null, raw };
  };
  const durationMinutes = (duration) => {
    if (typeof duration !== "string") return null;
    const match = duration.match(/^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i);
    return match ? Math.round(Number(match[1] ?? 0) * 1440 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0) + Number(match[4] ?? 0) / 60) : null;
  };
  const sourceUrl = normalizedUrl(recipe.url ?? discovery.url);
  const instructionRows = Array.isArray(recipe.instructions) ? recipe.instructions : recipe.instructions ? [recipe.instructions] : [];
  return { ...recipe, id: String(recipe.id ?? discovery.id ?? "") || null, name: recipe.name?.trim?.() ?? discovery.title ?? null, normalizedName: normalizeName(recipe.name ?? discovery.title), url: sourceUrl ?? discovery.url ?? null, author: recipe.author ?? discovery.author ?? null, ingredients: (Array.isArray(recipe.ingredients) ? recipe.ingredients : recipe.ingredients ? [recipe.ingredients] : []).map(normalizeIngredient).filter(Boolean), instructions: instructionRows.map((step, index) => { const row = step && typeof step === "object" ? step : {}; return { position: index + 1, text: String(typeof step === "string" ? step : row.text ?? row.name ?? "").trim(), image: row.image ?? row.image_url ?? null }; }).filter((step) => step.text), servings: recipe.servings ?? null, preparationTimeMinutes: recipe.preparationTimeMinutes ?? durationMinutes(recipe.prepTime), cookingTimeMinutes: recipe.cookingTimeMinutes ?? durationMinutes(recipe.cookTime), totalTimeMinutes: recipe.totalTimeMinutes ?? durationMinutes(recipe.totalTime), imageUrl: recipe.imageUrl ?? discovery.imageUrl ?? null, imageUrls: [...new Set([recipe.imageUrl, ...(recipe.imageUrls ?? []), ...(recipe.stepImageUrls ?? [])].filter(Boolean))], contentLicenseStatus: "LICENSE_PENDING", imageLicenseStatus: "IMAGE_LICENSE_PENDING", reviewStatus: "PENDING" };
}

export function normalizeAuthorizedApiRecipe(record, idHint, discovery = {}) {
  if (!record || typeof record !== "object") return null;
  const payload = record.recipe ?? record.data ?? record;
  const schema = parseRecipeJsonLd([JSON.stringify(payload)]);
  const source = schema ?? payload;
  const first = (value) => Array.isArray(value) ? value[0] : value;
  const authorRow = first(source.author ?? source.contributor);
  const imageRow = first(source.image ?? source.imageUrl ?? source.image_url);
  const rawId = source.id ?? source.recipeId ?? source.recipe_id ?? record.id ?? record.recipeId ?? record.recipe_id ?? idHint;
  const id = String(rawId).match(/(\d+)/)?.[1] ?? String(idHint);
  return normalizeRecipe({
    ...source,
    id,
    name: source.name ?? source.title ?? source.recipeName,
    url: source.url ?? source.sourceUrl ?? source.source_url,
    author: typeof authorRow === "string" ? authorRow : authorRow?.name ?? null,
    imageUrl: typeof imageRow === "string" ? imageRow : imageRow?.url ?? imageRow?.contentUrl ?? null,
    ingredients: source.ingredients ?? source.recipeIngredient ?? source.recipe_ingredient ?? [],
    instructions: source.instructions ?? source.recipeInstructions ?? source.recipe_instructions ?? [],
    servings: source.servings ?? source.recipeYield ?? source.recipe_yield ?? null,
    preparationTimeMinutes: source.preparationTimeMinutes ?? source.preparation_time_minutes,
    cookingTimeMinutes: source.cookingTimeMinutes ?? source.cooking_time_minutes,
    totalTimeMinutes: source.totalTimeMinutes ?? source.total_time_minutes,
    prepTime: source.prepTime ?? source.prep_time,
    cookTime: source.cookTime ?? source.cook_time,
    totalTime: source.totalTime ?? source.total_time,
  }, discovery);
}

export function recipeDetailCompleteness(recipe) {
  if (!recipe) return 0;
  return Number(Boolean(recipe.name))
    + Number(Boolean(recipe.imageUrl))
    + Number(Boolean(recipe.ingredients?.length))
    + Number(Boolean(recipe.instructions?.length))
    + Number(Boolean(recipe.author))
    + Number(Boolean(recipe.url))
    + Number(recipe.servings != null)
    + Number(recipe.totalTimeMinutes != null || recipe.cookingTimeMinutes != null);
}

export function hasCompleteRecipeBody(recipe) {
  return Boolean(recipe?.name && recipe?.url && recipe?.ingredients?.length && recipe?.instructions?.length);
}

export function mergeRecipeDetail(existing, incoming) {
  if (!existing) return incoming;
  if (hasCompleteRecipeBody(existing)) return existing;
  return recipeDetailCompleteness(incoming) > recipeDetailCompleteness(existing) ? incoming : existing;
}

async function appendJsonl(path, record) { await mkdir(dirname(path), { recursive: true }); await writeFile(path, `${JSON.stringify(record)}\n`, { flag: "a" }); }
async function atomicJsonl(path, records) {
  await mkdir(dirname(path), { recursive: true });
  const temp = `${path}.${process.pid}.tmp`;
  await writeFile(temp, records.map((record) => JSON.stringify(record)).join("\n") + (records.length ? "\n" : ""));
  await rename(temp, path);
}
async function readFileWithRetry(path, retries = 2) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try { return await readFile(path, "utf8"); }
    catch (error) { lastError = error; if (attempt < retries) await sleep(200 * (attempt + 1)); }
  }
  throw lastError;
}
async function processDetails() {
  if (!has("--permission-confirmed")) { console.log(JSON.stringify({ mode: "detail", blocked: true, reason: "No explicit verified permission flag. No detail input read and no network requests made." }, null, 2)); return; }
  const root = resolve(option("--html-dir", new URL("../data-archive/cookpad-vegetarian/detail-html", import.meta.url).pathname));
  const batchSize = Math.max(1, Number(option("--batch-size", "25")) || 25);
  const retries = Math.max(0, Math.min(5, Number(option("--retries", "2")) || 0));
  const names = (await readdir(root).catch(() => [])).filter((name) => /\.html?$/i.test(name)).sort();
  const checkpoint = await readJson(detailCheckpointPath, { processed: [], failed: [] });
  const done = new Set(has("--resume") ? checkpoint.processed : []);
  const index = await readJson(DEFAULT_OUTPUT.pathname, { records: [] });
  const byId = new Map(index.records.map((record) => [String(record.id), record]));
  const existingLines = (await readFile(detailJsonlPath, "utf8").catch(() => "")).split(/\n/).filter(Boolean);
  const details = new Map();
  for (const line of existingLines) { try { const item = JSON.parse(line); if (item?.id != null) details.set(String(item.id), item); } catch {} }
  const htmlById = new Map();
  for (const name of names) { const id = name.match(/(\d+)/)?.[1]; if (id && byId.has(id) && !htmlById.has(id)) htmlById.set(id, name); }
  const apiPath = option("--api-jsonl", "");
  const apiById = new Map();
  if (apiPath) {
    const apiLines = (await readFile(resolve(apiPath), "utf8")).split(/\n/).filter(Boolean);
    for (const line of apiLines) {
      try {
        const record = JSON.parse(line);
        const id = String(record.id ?? record.recipeId ?? record.recipe_id ?? recipeId(record.url ?? record.source_url ?? "") ?? "").match(/(\d+)/)?.[1];
        if (!id || !byId.has(id)) continue;
        apiById.set(id, mergeRecipeDetail(apiById.get(id), normalizeAuthorizedApiRecipe(record, id, byId.get(id))));
      } catch {}
    }
  }
  const eligibleIds = [...new Set([...apiById.keys(), ...htmlById.keys()])].filter((id) => !done.has(id));
  const batchIds = limit ? eligibleIds.slice(0, limit) : eligibleIds;
  let parsed = 0, preserved = 0, failed = 0, attempted = 0, batchParsed = 0;
  const failedRecords = [];
  const flushBatch = async () => {
    if (!batchParsed) { attempted = 0; return; }
    await atomicJsonl(detailJsonlPath, [...details.values()]);
    await atomicJson(detailCheckpointPath, { processed: [...done], failed: failedRecords, lastRecipeId: [...done].at(-1) ?? null, total: done.size, updatedAt: new Date().toISOString() });
    await syncImageManifest(details);
    await updateDetailReport(details);
    if (!has("--no-build")) execFileSync(process.execPath, [new URL("./build-cookpad-app-catalog.mjs", import.meta.url).pathname], { stdio: "inherit" });
    batchParsed = 0; attempted = 0;
  };
  for (const id of batchIds) {
    const name = htmlById.get(id) ?? null;
    if (done.has(id) || !byId.has(id)) continue;
    const existing = details.get(id);
    if (hasCompleteRecipeBody(existing)) { done.add(id); preserved++; continue; }
    attempted++;
    try {
      const parsedRecipe = apiById.get(id) ?? (name ? parseRecipeHtml(await readFileWithRetry(resolve(root, name), retries), id) : null);
      if (!parsedRecipe) throw new Error("No valid Recipe record found in authorized API export or HTML input");
      const parsedId = String(parsedRecipe.id ?? id);
      if (parsedId !== id) throw new Error(`Recipe ID mismatch: expected ${id}, got ${parsedId}`);
      const discovery = byId.get(id);
      const normalized = normalizeRecipe(parsedRecipe, discovery);
      if (!normalized?.ingredients?.length || !normalized.instructions?.length) throw new Error("Recipe has no ingredient list or cooking steps");
      normalized.id = id;
      normalized.url = normalizedUrl(normalized.url ?? discovery.url);
      normalized.contentReuseStatus = "USER_CONFIRMED";
      normalized.imageReuseStatus = has("--images-confirmed") ? "USER_CONFIRMED" : "IMAGE_LICENSE_PENDING";
      normalized.imageUrl = has("--images-confirmed") ? normalized.imageUrl : null;
      normalized.instructions = normalized.instructions.map((step) => ({ ...step, image: has("--images-confirmed") ? step.image : null }));
      const merged = mergeRecipeDetail(existing, normalized);
      details.set(id, merged);
      done.add(id); parsed++; batchParsed++;
    } catch (error) {
      failed++;
      const item = { stage: "detail", id, file: name, input: apiById.has(id) ? "api-jsonl" : "html", error: error.message, attempts: retries + 1, at: new Date().toISOString() };
      failedRecords.push(item);
      await appendJsonl(errorsJsonlPath, item);
    }
    if (attempted >= batchSize) await flushBatch();
  }
  await flushBatch();
  await atomicJson(detailCheckpointPath, { processed: [...done], failed: failedRecords, lastRecipeId: [...done].at(-1) ?? null, total: done.size, updatedAt: new Date().toISOString() });
  await syncImageManifest(details);
  await updateDetailReport(details);
  if (!has("--no-build")) execFileSync(process.execPath, [new URL("./build-cookpad-app-catalog.mjs", import.meta.url).pathname], { stdio: "inherit" });
  console.log(JSON.stringify({ mode: "detail", permissionConfirmed: true, htmlFiles: names.length, apiRecords: apiById.size, selectedRecords: batchIds.length, parsed, preserved, failed, checkpointed: done.size, batchSize, retries, note: "Processes locally staged HTML captured through ordinary browser requests or an authorized API export; browser capture stops on access challenges and does not bypass site controls." }, null, 2));
}

async function updateDetailReport(details) {
  const reportPath = resolve(option("--report", DEFAULT_REPORT.pathname));
  const report = await readJson(reportPath, {});
  const records = [...details.values()];
  const completed = records.filter(hasCompleteRecipeBody);
  report.generatedAt = new Date().toISOString();
  report.detailPagesProcessed = completed.length;
  report.detailRecipesCollected = completed.length;
  report.detailRecipesBlocked = Math.max(0, report.uniqueRecipeIds - completed.length);
  report.detailPagesPending = report.detailRecipesBlocked;
  report.detailPagesWithIngredients = records.filter((item) => item.ingredients?.length).length;
  report.detailPagesWithInstructions = records.filter((item) => item.instructions?.length).length;
  report.detailPagesWithDescription = records.filter((item) => item.description).length;
  report.detailPagesWithServings = records.filter((item) => item.servings != null).length;
  report.detailPagesWithCookingTime = records.filter((item) => item.preparationTimeMinutes != null || item.cookingTimeMinutes != null || item.totalTimeMinutes != null).length;
  report.detailPagesWithCoverImage = records.filter((item) => isUsableImageUrl(item.imageUrl)).length;
  report.detailPagesWithStepImages = records.filter((item) => item.instructions?.some((step) => isUsableImageUrl(step.image))).length;
  const detailImageUrls = new Set(records.flatMap((item) => [item.imageUrl, ...(item.instructions ?? []).map((step) => step.image)]).filter(isUsableImageUrl));
  report.detailImageUrlsIdentified = detailImageUrls.size;
  report.stepImageUrlsIdentified = new Set(records.flatMap((item) => (item.instructions ?? []).map((step) => step.image)).filter(isUsableImageUrl)).size;
  report.contentReusePermitted = records.filter((item) => item.contentReuseStatus === "USER_CONFIRMED").length;
  report.imageReusePermitted = records.filter((item) => item.imageReuseStatus === "USER_CONFIRMED").length;
  const imageManifest = await readJson(imageManifestPath, { records: [] });
  report.imagesAuthorizedToDownload = (imageManifest.records ?? []).filter((item) => item.downloadAuthorized).length;
  report.imagesDownloaded = (imageManifest.records ?? []).filter((item) => item.downloaded).length;
  report.imageFilesProcessed = report.imagesDownloaded;
  report.imageFilesPending = Math.max(0, report.imagesAuthorizedToDownload - report.imagesDownloaded);
  const errorRows = (await readFile(errorsJsonlPath, "utf8").catch(() => "")).split(/\n/).filter(Boolean).flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } });
  report.errors = errorRows.map((item) => `${item.stage ?? "pipeline"}${item.id ? ` ${item.id}` : ""}: ${item.error ?? item.message ?? "unspecified error"}`);
  report.recordsWithoutDetailCoverImage = records.filter((item) => !isUsableImageUrl(item.imageUrl)).length;
  const discovery = await readJson(DEFAULT_OUTPUT.pathname, { records: [] });
  const discoveryById = new Map((discovery.records ?? []).map((item) => [String(item.id), item]));
  report.recordsWithoutCoverAfterDiscoveryFallback = records.filter((item) => !isUsableImageUrl(item.imageUrl) && !isUsableImageUrl(discoveryById.get(String(item.id))?.imageUrl)).length;
  report.detailRecipesWithoutDescription = records.filter((item) => !item.description).length;
  report.detailRecipesWithoutServings = records.filter((item) => item.servings == null).length;
  report.detailRecipesWithoutCookingTime = records.filter((item) => item.preparationTimeMinutes == null && item.cookingTimeMinutes == null && item.totalTimeMinutes == null).length;
  report.permissionStatus = report.contentReusePermitted ? "USER_CONFIRMED_BY_OPERATOR" : report.permissionStatus ?? "NOT_CONFIRMED";
  report.detailPermissionStatus = report.contentReusePermitted ? "USER_CONFIRMED_BY_OPERATOR" : "NOT_CONFIRMED";
  report.imagePermissionStatus = report.imageReusePermitted ? "USER_CONFIRMED_WITHIN_OPERATOR_STATED_SCOPE" : "NOT_CONFIRMED";
  report.licensePending = completed.filter((item) => item.contentReuseStatus !== "USER_CONFIRMED").length;
  report.issues = (report.issues ?? []).filter((issue) => !issue.includes("Full recipe detail pages were not crawled") && !issue.startsWith("Detail HTML processed:") && !issue.includes("permission is still awaiting confirmation") && !issue.startsWith("Stored pilot detail records:") && !issue.includes("Listing metadata does not include complete instructions") && !issue.startsWith("Image URLs identified:") && !issue.startsWith("Image download checkpoint:") && !issue.startsWith("Image download stopped on an access restriction:") && !issue.includes("Observed image URLs do not establish image reuse rights"));
  report.issues.push(`Detail HTML processed: ${completed.length}/${report.uniqueRecipeIds}; missing or incomplete: ${report.detailRecipesBlocked}.`);
  if (report.imageFilesPending) report.issues.push(`Image download checkpoint: ${report.imagesDownloaded}/${report.imagesAuthorizedToDownload} authorized image entries converted; ${report.imageFilesPending} remain.`);
  const imageRestriction = errorRows.find((item) => item.stage === "image" && item.status && [403, 429, 503].includes(item.status));
  if (imageRestriction) report.issues.push(`Image download stopped on an access restriction: HTTP ${imageRestriction.status}; no bypass was attempted.`);
  await atomicJson(reportPath, report);
  await mkdir(dirname(DEFAULT_REPORT_MD.pathname), { recursive: true });
  await writeFile(DEFAULT_REPORT_MD.pathname, textReport(report));
}

async function processReportOnly() {
  const lines = (await readFile(detailJsonlPath, "utf8").catch(() => "")).split(/\n/).filter(Boolean);
  const details = new Map();
  for (const line of lines) {
    try {
      const item = JSON.parse(line);
      if (item?.id != null) details.set(String(item.id), mergeRecipeDetail(details.get(String(item.id)), item));
    } catch {}
  }
  await updateDetailReport(details);
  const report = await readJson(reportPath, {});
  report.mode = "Discovery catalog with stored pilot detail; bulk detail processing awaits explicit rights confirmation";
  report.permissionStatus = "USER_REPORTED_REQUESTED_PENDING_RESPONSE";
  const discoveryRows = JSON.parse(await readFile(DEFAULT_OUTPUT.pathname, "utf8")).records;
  const usableCovers = new Set(discoveryRows.filter((item) => isUsableImageUrl(item.imageUrl)).map((item) => item.imageUrl));
  const stepImages = new Set([...details.values()].flatMap((item) => item.instructions ?? []).map((step) => step.image).filter(isUsableImageUrl));
  const imageManifest = await readJson(imageManifestPath, { records: [] });
  report.imageUrlsUsableForApp = usableCovers.size;
  report.imageUrlsBlankPlaceholder = report.imagesIdentified - report.imageUrlsUsableForApp;
  report.stepImageUrlsIdentified = stepImages.size;
  report.imagesDownloaded = imageManifest.records.filter((item) => item.downloaded).length;
  report.imageFilesProcessed = report.imagesDownloaded;
  report.imageFilesPending = new Set([...usableCovers, ...stepImages]).size - report.imagesDownloaded;
  report.imagesAuthorizedToDownload = 0;
  report.issues = (report.issues ?? []).filter((issue) => !issue.includes("Full recipe detail pages were not crawled") && !issue.startsWith("Detail HTML processed:"));
  report.issues.push(`Stored pilot detail records: ${report.detailRecipesCollected}/${report.uniqueRecipeIds}; remaining detail records are not present in the archive.`);
  report.issues.push("Bulk content and image reuse permission is still awaiting confirmation; no bulk detail or image downloads were run.");
  await atomicJson(reportPath, report);
  await writeFile(DEFAULT_REPORT_MD.pathname, textReport(report));
  console.log(JSON.stringify({ discoveryIds: report.uniqueRecipeIds, detailRecords: report.detailRecipesCollected, pendingDetails: report.detailRecipesBlocked, usableCoverUrls: report.imageUrlsUsableForApp, reportPath }, null, 2));
}

async function processRefreshReport() {
  const lines = (await readFile(detailJsonlPath, "utf8").catch(() => "")).split(/\n/).filter(Boolean);
  const details = new Map();
  for (const line of lines) {
    try {
      const item = JSON.parse(line);
      if (item?.id != null) details.set(String(item.id), mergeRecipeDetail(details.get(String(item.id)), item));
    } catch {}
  }
  await updateDetailReport(details);
  const report = await readJson(reportPath, {});
  await writeFile(DEFAULT_REPORT_MD.pathname, textReport(report));
  console.log(JSON.stringify({ mode: "report-refresh", detailRecords: report.detailRecipesCollected, imagesDownloaded: report.imagesDownloaded, imagesPending: report.imageFilesPending, errors: report.errors?.length ?? 0 }, null, 2));
}

async function syncImageManifest(details) {
  if (!has("--images-confirmed")) return;
  const manifest = await readJson(imageManifestPath, { schemaVersion: 1, records: [] });
  const discovery = await readJson(DEFAULT_OUTPUT.pathname, { records: [] });
  const discoveryById = new Map(discovery.records.map((item) => [String(item.id), item]));
  const rows = new Map();
  for (const row of manifest.records ?? []) {
    const id = String(row.recipeId ?? "");
    const key = row.imageKey ?? `${id}:cover`;
    if (id && row.imageUrl) rows.set(key, { ...row, imageKey: key, imageRole: row.imageRole ?? "cover" });
  }
  for (const recipe of details.values()) {
    const id = String(recipe.id ?? "");
    if (!/^\d+$/.test(id)) continue;
    const discoveryItem = discoveryById.get(id) ?? {};
    const coverUrl = (isUsableImageUrl(recipe.imageUrl) ? recipe.imageUrl : null) ?? (isUsableImageUrl(discoveryItem.imageUrl) ? discoveryItem.imageUrl : null);
    if (coverUrl) {
      const key = `${id}:cover`;
      rows.set(key, { recipeId: id, imageKey: key, imageRole: "cover", recipeUrl: recipe.url ?? discoveryItem.url, imageUrl: coverUrl, source: "Cookpad detail", imageLicenseStatus: "OPERATOR_ASSERTED", downloadAuthorized: true, downloaded: rows.get(key)?.downloaded ?? false });
    }
    for (const step of recipe.instructions ?? []) {
      if (!isUsableImageUrl(step.image)) continue;
      const key = `${id}:step:${step.position}`;
      rows.set(key, { recipeId: id, imageKey: key, imageRole: "step", stepPosition: step.position, recipeUrl: recipe.url ?? discoveryItem.url, imageUrl: step.image, source: "Cookpad detail step", imageLicenseStatus: "OPERATOR_ASSERTED", downloadAuthorized: true, downloaded: rows.get(key)?.downloaded ?? false });
    }
  }
  manifest.records = [...rows.values()];
  await atomicJson(imageManifestPath, manifest);
}

async function processImages() {
  if (!has("--permission-confirmed")) { console.log(JSON.stringify({ mode: "images", blocked: true, reason: "No explicit verified permission flag. No image URLs fetched." }, null, 2)); return; }
  if (!has("--images-confirmed")) { console.log(JSON.stringify({ mode: "images", blocked: true, reason: "Image rights must be explicitly confirmed separately." }, null, 2)); return; }
  let sharp = null;
  try { sharp = (await import("sharp")).default; } catch {
    try { execFileSync("magick", ["-version"], { stdio: "ignore" }); }
    catch { throw new Error("Image conversion needs either sharp or ImageMagick; no image download started."); }
  }
  const manifest = await readJson(imageManifestPath, { records: [] });
  const checkpoint = await readJson(imageCheckpointPath, { processed: [] });
  const done = new Set(has("--resume") ? checkpoint.processed : []);
  const retries = Math.max(0, Math.min(5, Number(option("--retries", "2")) || 0));
  await mkdir(imageOutputDir, { recursive: true });
  let downloaded = 0, errors = 0, sinceCheckpoint = 0, accessBlocked = null;
  const saveImageProgress = async () => {
    await atomicJson(imageManifestPath, manifest);
    await atomicJson(imageCheckpointPath, { processed: [...done], lastRecipeId: [...done].at(-1) ?? null, total: done.size, updatedAt: new Date().toISOString() });
    sinceCheckpoint = 0;
  };
  let attempted = 0;
  for (const row of manifest.records) {
    const id = String(row.recipeId);
    const imageKey = row.imageKey ?? `${id}:cover`;
    if (!isUsableImageUrl(row.imageUrl) || done.has(imageKey) || (row.imageRole !== "step" && done.has(id))) continue;
    let succeeded = false;
    for (let attempt = 0; attempt <= retries && !succeeded; attempt++) {
      try {
        const response = await fetch(row.imageUrl, { signal: AbortSignal.timeout(15000) });
        if ([403, 429, 503].includes(response.status)) {
          accessBlocked = `HTTP ${response.status} at ${row.imageUrl}`;
          row.lastError = accessBlocked;
          break;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const input = Buffer.from(await response.arrayBuffer());
        const webp = sharp
          ? await sharp(input).rotate().webp({ quality: 82, effort: 5 }).toBuffer()
          : execFileSync("magick", ["-", "-auto-orient", "-resize", "640x640>", "-quality", "82", "webp:-"], { input, maxBuffer: 32 * 1024 * 1024 });
        const checksum = createHash("sha256").update(webp).digest("hex");
        const outputName = row.imageRole === "step" ? `${id}-step-${row.stepPosition}.webp` : `${id}.webp`;
        await writeFile(resolve(imageOutputDir, outputName), webp);
        row.localPath = outputName; row.sha256 = checksum; row.originalBytes = input.length; row.optimizedBytes = webp.length; row.downloaded = true; delete row.lastError;
        downloaded++; succeeded = true; done.add(imageKey);
      } catch (error) {
        row.lastError = error.message;
        if (attempt < retries) await sleep(400 * (attempt + 1));
      }
    }
    if (!succeeded) errors++;
    attempted++;
    sinceCheckpoint++;
    if (sinceCheckpoint >= 25) {
      await saveImageProgress();
      console.log(JSON.stringify({ mode: "images", attempted, downloaded, errors, checkpointed: done.size, remaining: manifest.records.filter((item) => item.downloadAuthorized && !item.downloaded).length }));
    }
    if (accessBlocked) break;
    if (limit && attempted >= limit) break;
    await sleep(500);
  }
  await saveImageProgress();
  const report = await readJson(reportPath, {});
  report.imagesDownloaded = manifest.records.filter((row) => row.downloaded).length;
  report.imageFilesProcessed = report.imagesDownloaded;
  report.imageFilesPending = manifest.records.filter((row) => row.downloadAuthorized && !row.downloaded).length;
  report.imagesAuthorizedToDownload = manifest.records.filter((row) => row.downloadAuthorized).length;
  report.issues = (report.issues ?? []).filter((issue) => !issue.startsWith("Image URLs identified:") && !issue.includes("image download stopped") && !issue.startsWith("Image download checkpoint:") && !issue.includes("Observed image URLs do not establish image reuse rights") && !issue.includes("no image files were downloaded"));
  report.errors = (report.errors ?? []).filter((error) => !String(error).startsWith("Image pipeline stopped:"));
  if (accessBlocked) {
    report.issues.push(`Image download stopped on an access restriction: ${accessBlocked}; no bypass was attempted.`);
    report.errors.push(`Image pipeline stopped: ${accessBlocked}`);
    await appendJsonl(errorsJsonlPath, { stage: "image", error: accessBlocked, stoppedWithoutBypass: true, at: new Date().toISOString() });
  } else if (report.imageFilesPending) report.issues.push(`Image download checkpoint: ${report.imagesDownloaded}/${report.imagesAuthorizedToDownload} authorized image entries converted; ${report.imageFilesPending} remain.`);
  await atomicJson(reportPath, report);
  await writeFile(DEFAULT_REPORT_MD.pathname, textReport(report));
  if (!has("--no-build")) execFileSync(process.execPath, [new URL("./build-cookpad-app-catalog.mjs", import.meta.url).pathname], { stdio: "inherit" });
  console.log(JSON.stringify({ mode: "images", downloaded, errors, checkpointed: done.size, pendingRetries: manifest.records.filter((row) => row.downloadAuthorized && !done.has(row.imageKey ?? `${row.recipeId}:cover`)).length, accessBlocked, retries }, null, 2));
}
async function readJson(path, fallback) { try { return JSON.parse(await readFile(path, "utf8")); } catch (error) { if (error.code === "ENOENT") return fallback; throw error; } }
async function atomicJson(path, data) {
  await mkdir(dirname(path), { recursive: true });
  const temp = `${path}.${process.pid}.tmp`;
  await writeFile(temp, `${JSON.stringify(data, null, 2)}\n`);
  await rename(temp, path);
}
function textReport(report) {
  const rows = [
    "# Cookpad vegetarian discovery report",
    "",
    `- Generated: ${report.generatedAt}`,
    `- Search result count: ${report.searchResultCount}`,
    `- Result rows across captured pages: ${report.pageResultRows}`,
    `- Search pages processed: ${report.pagesProcessed}`,
    `- Distinct result URLs observed: ${report.totalDiscoveredUrls}`,
    `- Distinct recipe IDs observed: ${report.uniqueRecipeIds}`,
    `- Duplicate rows across captured pages: ${report.pageDuplicatesRemoved}`,
    `- Pilot input records overlapping captured pages: ${report.pilotReferencesOverlapped}`,
    `- Metadata records checkpointed: ${report.totalProcessed}`,
    `- Recipe authors identified: ${report.recordsWithAuthor}`,
    `- Recipe image URLs observed in discovery: ${report.imagesIdentified}`,
    `- Usable cover image URLs in app catalog: ${report.imageUrlsUsableForApp ?? "not audited"}`,
    `- Blank placeholder image URLs: ${report.imageUrlsBlankPlaceholder ?? "not audited"}`,
    `- Records without a recipe image URL: ${report.recordsWithoutImageUrl}`,
    `- Image files downloaded: ${report.imagesDownloaded}`,
    `- Detail records collected: ${report.detailRecipesCollected}`,
    `- Detail records blocked pending permission: ${report.detailRecipesBlocked}`,
    `- Detail records with ingredients: ${report.detailPagesWithIngredients ?? 0}`,
    `- Detail records with instructions: ${report.detailPagesWithInstructions ?? 0}`,
    `- Detail records with descriptions: ${report.detailPagesWithDescription ?? 0}`,
    `- Detail records with servings: ${report.detailPagesWithServings ?? 0}`,
    `- Detail records with cooking/preparation time: ${report.detailPagesWithCookingTime ?? 0}`,
    `- Detail records with cover images: ${report.detailPagesWithCoverImage ?? 0}`,
    `- Detail records with step images: ${report.detailPagesWithStepImages ?? 0}`,
    `- Step image URLs identified: ${report.stepImageUrlsIdentified ?? 0}`,
    `- Detail records without their own cover image URL: ${report.recordsWithoutDetailCoverImage ?? 0}`,
    `- Records without a cover image after listing fallback: ${report.recordsWithoutCoverAfterDiscoveryFallback ?? report.recordsWithoutDetailCoverImage ?? 0}`,
    `- Detail records without descriptions: ${report.detailRecipesWithoutDescription ?? 0}`,
    `- Detail records without servings: ${report.detailRecipesWithoutServings ?? 0}`,
    `- Detail records without cooking/preparation time: ${report.detailRecipesWithoutCookingTime ?? 0}`,
    `- Image files optimized locally: ${report.imagesDownloaded ?? 0}/${report.imagesAuthorizedToDownload ?? 0}`,
    `- Permission request status: ${report.permissionStatus ?? "not recorded"}`,
    `- Detail permission status: ${report.detailPermissionStatus ?? "not confirmed"}`,
    `- Image permission status: ${report.imagePermissionStatus ?? "not confirmed"}`,
    `- Recipe images authorized to download: ${report.imagesAuthorizedToDownload}`,
    `- Metadata recipes remaining unprocessed: ${report.unprocessedMetadataRecords}`,
    `- Page failures: ${report.failedPages}`,
    `- Recipes with reuse rights verified: ${report.contentReusePermitted}`,
    `- Images with reuse rights verified: ${report.imageReusePermitted}`,
    `- Publish eligible: ${report.publishEligible}`,
    `- Review/license pending: ${report.licensePending}`,
    `- Excluded by recipe-quality review: ${report.excludedByRecipeReview}`,
    "",
    "## Access and reuse",
    "",
    `Search pages were opened through ordinary Chrome access; detail HTML was fetched sequentially in the same browser session with retry limits and stopped on access challenges. The archive has ${report.uniqueRecipeIds} discovery records and ${report.detailRecipesCollected ?? 0} complete detail records. Raw detail captures are staged in the archive; the parser and catalog builder run locally. Image entries downloaded and converted: ${report.imagesDownloaded ?? 0}/${report.imagesAuthorizedToDownload ?? 0}; pending: ${report.imageFilesPending ?? 0}.`,
    "",
    "## Issues",
    "",
    ...report.issues.map((issue) => `- ${issue}`),
    "",
    "## Errors",
    "",
    ...(report.errors.length ? report.errors.map((error) => `- ${error}`) : ["- None"]),
    "",
    "## Resume",
    "",
    "```sh",
    "node scripts/merge-cookpad-pages.mjs",
    "npm run pipeline:cookpad:vegetarian -- --input data-archive/cookpad-vegetarian/discovery-input.json --resume",
    "```",
    "",
  ];
  return rows.join("\n");
}

async function run() {
  const checkpoint = await readJson(checkpointPath, { processed: [], updatedAt: null });
  const completed = new Set(has("--resume") ? checkpoint.processed : []);
  const errors = [];
  let input;
  try { input = await readJson(inputPath, { records: [] }); }
  catch (error) { errors.push(`Input read failed: ${error.message}`); input = { records: [] }; }
  const records = Array.isArray(input) ? input : Array.isArray(input.records) ? input.records : [];
  const candidates = new Map();
  let invalidRecords = 0;
  for (const record of records) {
    const url = normalizedUrl(record.url ?? record.recipeUrl ?? "");
    if (!url) { invalidRecords += 1; continue; }
    const id = String(record.recipeId ?? recipeId(url) ?? "").trim() || null;
    const key = id ? `cookpad:${id}` : url;
    if (candidates.has(key)) continue;
    candidates.set(key, { id, url, title: typeof record.title === "string" ? record.title.trim() || null : null, keyword: typeof record.keyword === "string" ? record.keyword : null, author: record.author ?? null, imageUrl: record.imageUrl ?? null, ingredientsSummary: record.ingredientsSummary ?? null, servingsOrTime: record.servingsOrTime ?? null });
  }
  const all = [...candidates.values()];
  const pending = all.filter((record) => !completed.has(record.id ?? record.url));
  const batch = limit ? pending.slice(0, limit) : pending;
  const output = await readJson(outputPath, { schemaVersion: 1, source: "Cookpad Vietnam", records: [] });
  const existing = new Map(output.records.map((record) => [record.id ?? record.url, record]));
  let processedNow = 0;
  for (const record of batch) {
    const key = record.id ?? record.url;
    existing.set(key, {
      id: record.id,
      title: record.title,
      url: record.url,
      discoveryKeyword: record.keyword,
      description: null,
      author: null,
      ingredients: null,
      instructions: null,
      imageUrl: record.imageUrl,
      author: record.author,
      ingredientsSummary: record.ingredientsSummary,
      servingsOrTime: record.servingsOrTime,
      servings: null,
      preparationTimeMinutes: null,
      cookingTimeMinutes: null,
      totalTimeMinutes: null,
      nutrition: null,
      category: null,
      vegetarianType: "UNKNOWN",
      containsAlliums: null,
      contentLicenseStatus: "LICENSE_PENDING",
      imageLicenseStatus: "IMAGE_LICENSE_PENDING",
      reviewStatus: "PENDING",
      dataUpdatedAt: new Date().toISOString(),
    });
    completed.add(key);
    processedNow += 1;
    if (processedNow % 25 === 0) {
      await atomicJson(checkpointPath, { processed: [...completed], pagesProcessed: input.pages ?? [], lastPageObserved: input.lastPageObserved ?? null, totalResultCount: input.totalResultCount ?? null, updatedAt: new Date().toISOString() });
      console.log(`Progress: ${processedNow}/${batch.length} metadata rows prepared`);
    }
    await sleep(50);
  }
  const finalRecords = [...existing.values()].sort((a, b) => (a.title ?? a.url).localeCompare(b.title ?? b.url, "vi"));
  const report = {
    generatedAt: new Date().toISOString(),
    mode: "browser-observed metadata archive; recipe detail and image download disabled pending rights",
    totalDiscoveredUrls: all.length,
    uniqueRecipeIds: all.filter((record) => record.id).length,
    duplicatesRemoved: input.pageCaptureStats?.duplicateRowsRemoved ?? 0,
    pageResultRows: input.pageCaptureStats?.pageResultRows ?? records.length,
    pageDuplicatesRemoved: input.pageCaptureStats?.duplicateRowsRemoved ?? 0,
    pilotReferencesOverlapped: Math.max(0, records.length - (input.pageCaptureStats?.pageResultRows ?? records.length)),
    inputRecords: records.length,
    invalidRecords,
    processed: processedNow,
    totalProcessed: completed.size,
    pagesProcessed: Array.isArray(input.pages) ? input.pages.filter((page) => page.status === 200).length : 0,
    failedPages: Array.isArray(input.pages) ? input.pages.filter((page) => page.status !== 200).length : 0,
    imagesIdentified: finalRecords.filter((record) => record.imageUrl).length,
    recordsWithAuthor: finalRecords.filter((record) => record.author).length,
    recordsWithoutAuthor: finalRecords.filter((record) => !record.author).length,
    recordsWithoutImageUrl: finalRecords.filter((record) => !record.imageUrl).length,
    imagesAuthorizedToDownload: 0,
    imagesDownloaded: 0,
    detailRecipesCollected: 0,
    detailRecipesBlocked: finalRecords.length,
    metadataRecordsCheckpointed: completed.size,
    unprocessedMetadataRecords: Math.max(0, (input.totalResultCount ?? all.length) - all.length),
    perKeyword: Object.fromEntries([...new Set(records.map((record) => record.keyword ?? "(unspecified)"))].map((keyword) => [keyword, { inputRecords: records.filter((record) => record.keyword === keyword).length, uniqueRecords: all.filter((record) => record.keyword === keyword).length }])),
    searchResultCount: input.totalResultCount ?? null,
    lastPageObserved: input.lastPageObserved ?? null,
    contentReusePermitted: 0,
    imageReusePermitted: 0,
    publishEligible: 0,
    excludedByRecipeReview: 0,
    licensePending: finalRecords.filter((record) => record.contentLicenseStatus === "LICENSE_PENDING").length,
    issues: ["Search result is broad; this phase intentionally does not classify vegetarian validity.", "Listing metadata does not include complete instructions or quantities.", "Full recipe detail pages were not crawled because reuse permission is not verified.", "Observed image URLs do not establish image reuse rights; no image files were downloaded."],
    errors,
    keywords: KEYWORDS,
    source: "https://cookpad.com/vn/tim-kiem/Chay",
    terms: "https://cookpad.com/vn/dieu-khoan",
    permissionStatus: "NOT_REQUESTED",
    productionImport: "BLOCKED until content and image permissions are explicitly verified",
  };
  if (!has("--dry-run")) {
    await atomicJson(outputPath, { schemaVersion: 1, source: "Cookpad Vietnam", reusePolicy: "LICENSE_PENDING; metadata only", records: finalRecords });
    await atomicJson(checkpointPath, { processed: [...completed], pagesProcessed: input.pages ?? [], lastPageObserved: input.lastPageObserved ?? null, totalResultCount: input.totalResultCount ?? null, updatedAt: new Date().toISOString() });
    await atomicJson(reportPath, report);
    const imageRecords = finalRecords.filter((record) => record.imageUrl).map((record) => ({ recipeId: record.id, recipeUrl: record.url, imageUrl: record.imageUrl, source: "Cookpad listing", contentStatus: "IMAGE_LICENSE_PENDING", downloadAuthorized: false, downloaded: false }));
    await atomicJson(imageManifestPath, { schemaVersion: 1, records: imageRecords });
    await mkdir(dirname(recipeJsonlPath), { recursive: true });
    await mkdir(dirname(errorsJsonlPath), { recursive: true });
    await writeFile(errorsJsonlPath, errors.map((error) => `${JSON.stringify({ error, at: new Date().toISOString() })}\n`).join(""));
    await mkdir(dirname(reportMdPath), { recursive: true });
    await writeFile(reportMdPath, textReport(report));
  }
  console.log(JSON.stringify({ ...report, dryRun: has("--dry-run"), outputPath: has("--dry-run") ? null : outputPath, checkpointPath: has("--dry-run") ? null : checkpointPath }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const task = has("--report-refresh") ? processRefreshReport : has("--report-only") ? processReportOnly : has("--details") ? processDetails : has("--images") ? processImages : run;
  task().catch((error) => { console.error(error); process.exitCode = 1; });
}
