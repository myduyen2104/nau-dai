#!/usr/bin/env node
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { basename } from "node:path";

const inputPath = new URL("../data-archive/cookpad-vegetarian/discovery.json", import.meta.url);
const outputDir = new URL("../public/data/cookpad/", import.meta.url);
const outputPath = new URL("recipes.json", outputDir);
const detailsDir = new URL("details/", outputDir);
const localImagesDir = new URL("images/", outputDir);
const discovery = JSON.parse(await readFile(inputPath, "utf8"));
const detailLines = (await readFile(new URL("../data-archive/cookpad-vegetarian/recipes.jsonl", import.meta.url), "utf8").catch(() => "")).split(/\n/).filter(Boolean);
const imageManifest = JSON.parse(await readFile(new URL("../data-archive/cookpad-vegetarian/image-manifest.json", import.meta.url), "utf8").catch(() => "{\"records\":[]}"));
const imagesByKey = new Map((imageManifest.records ?? []).filter((image) => image.downloaded && image.localPath).map((image) => [image.imageKey, image]));
await mkdir(localImagesDir, { recursive: true });
async function localImageUrl(image) {
  if (!image?.downloaded || !image.localPath) return null;
  const filename = basename(image.localPath);
  await copyFile(new URL(`../data-archive/cookpad-vegetarian/images/${filename}`, import.meta.url), new URL(filename, localImagesDir));
  return `/data/cookpad/images/${encodeURIComponent(filename)}`;
}
const details = new Map();
const usableImageUrl = (value) => typeof value === "string" && /^https:\/\//i.test(value) && !/\/blank-[^/]+\.png(?:$|\?)/i.test(value);
for (const line of detailLines) {
  try {
    const item = JSON.parse(line);
    if (item?.contentReuseStatus === "USER_CONFIRMED" && /^\d+$/.test(String(item.id))) details.set(String(item.id), item);
  } catch {}
}

const records = new Map();
const detailFiles = [];
for (const item of discovery.records ?? []) {
  const id = String(item.id ?? item.recipeId ?? "").trim();
  const sourceUrl = String(item.url ?? "").trim();
  if (!/^\d+$/.test(id) || !/^https:\/\/cookpad\.com\/vn\/cong-thuc\//.test(sourceUrl) || records.has(id)) continue;
  const discoveryImage = typeof item.imageUrl === "string" && /^https:\/\//.test(item.imageUrl) && !/\/blank-[^/]+\.png(?:$|\?)/i.test(item.imageUrl) ? item.imageUrl : null;
  const detail = details.get(id);
  const usableDetail = detail && detail.ingredients?.length && detail.instructions?.length ? detail : null;
  let detailVersion = null;
  if (usableDetail) {
    const imageAllowed = usableDetail.imageReuseStatus === "USER_CONFIRMED";
    const localCoverUrl = imageAllowed ? await localImageUrl(imagesByKey.get(`${id}:cover`)) : null;
    const detailRecord = {
      id: `cookpad:${id}`,
      description: usableDetail.description ?? null,
      servings: usableDetail.servings ?? null,
      preparation_time_minutes: usableDetail.preparationTimeMinutes ?? null,
      cooking_time_minutes: usableDetail.cookingTimeMinutes ?? null,
      total_time_minutes: usableDetail.totalTimeMinutes ?? null,
      ingredients: usableDetail.ingredients,
      instructions: await Promise.all((usableDetail.instructions ?? []).map(async (step) => {
        const sourceStepImage = step.image ?? step.image_url ?? null;
        const imageUrl = imageAllowed ? await localImageUrl(imagesByKey.get(`${id}:step:${step.position}`)) ?? (usableImageUrl(sourceStepImage) ? sourceStepImage : null) : null;
        return { text: step.text ?? step.instruction ?? "", image_url: imageUrl };
      })).then((steps) => steps.filter((step) => step.text)),
      image_url: imageAllowed ? localCoverUrl ?? (usableImageUrl(usableDetail.imageUrl) ? usableDetail.imageUrl : null) ?? discoveryImage : discoveryImage,
      contentReuseStatus: usableDetail.contentReuseStatus,
      imageReuseStatus: usableDetail.imageReuseStatus ?? "IMAGE_LICENSE_PENDING",
    };
    await mkdir(detailsDir, { recursive: true });
    const serializedDetail = `${JSON.stringify(detailRecord)}\n`;
    await writeFile(new URL(`${id}.json`, detailsDir), serializedDetail);
    detailVersion = createHash("sha256").update(serializedDetail).digest("hex").slice(0, 12);
    detailFiles.push(id);
  }
  records.set(id, {
    id: `cookpad:${id}`,
    name: String(item.title ?? item.name ?? "").trim(),
    source_url: sourceUrl,
    author: item.author ?? usableDetail?.author ?? null,
    image_url: usableDetail?.imageReuseStatus === "USER_CONFIRMED" ? await localImageUrl(imagesByKey.get(`${id}:cover`)) ?? (usableImageUrl(usableDetail.imageUrl) ? usableDetail.imageUrl : null) ?? (usableImageUrl(discoveryImage) ? discoveryImage : null) : usableImageUrl(discoveryImage) ? discoveryImage : null,
    has_detail: Boolean(usableDetail),
    ingredient_count: usableDetail?.ingredients?.length ?? null,
    step_count: usableDetail?.instructions?.length ?? null,
    ...(usableDetail ? { detail_url: `/data/cookpad/details/${id}.json?v=${detailVersion}` } : {}),
  });
}
const catalog = [...records.values()].filter((item) => item.name).sort((a, b) => a.name.localeCompare(b.name, "vi"));
await mkdir(outputDir, { recursive: true });
await writeFile(outputPath, `${JSON.stringify({
  schemaVersion: 2,
  source: "Cookpad",
  dataStatus: detailFiles.length ? "catalog_with_partial_details" : "catalog_only",
  permissionStatus: detailFiles.length ? "PARTIAL_USER_CONFIRMED" : "NOT_CONFIRMED",
  generatedAt: new Date().toISOString(),
  count: catalog.length,
  detailCount: detailFiles.length,
  recipes: catalog,
})}\n`);
console.log(JSON.stringify({ output: outputPath.pathname, count: catalog.length, details: detailFiles.length, images: catalog.filter((item) => item.image_url).length }));
