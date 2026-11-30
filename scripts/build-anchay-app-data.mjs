import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const root = process.cwd();
const archive = `${root}/data-archive/anchay-source`;
const output = `${root}/public/data/anchay`;
const publicImages = `${root}/public/images/sources/anchay`;
const rows = (await readFile(`${archive}/recipes.jsonl`, "utf8")).split(/\r?\n/).filter(Boolean).map(JSON.parse);
const ids = new Set();
for (const row of rows) {
  if (!/^anchay:\d+$/.test(row.id) || !row.name || !row.source_url || ids.has(row.id)) throw new Error(`Invalid or duplicate AnChay recipe: ${row.id}`);
  ids.add(row.id);
}
const eligibleRows = rows.filter((row) =>
  row.ingredients.length > 0
  && row.ingredients.every((ingredient) => ingredient.quantity !== null && ingredient.quantity !== undefined && Boolean(ingredient.unit?.trim()))
  && row.instructions.length > 0
  && row.image_is_recipe_specific === true
  && /^\/images\/sources\/anchay\/anchay-\d+\.webp$/.test(row.image_url ?? "")
);
const toMinutes = (value) => Number.isFinite(value) && value > 0 ? Math.round(value) : null;
function mappedCategory(row) {
  if (row.category === "Ăn Sáng") {
    const name = row.name.toLocaleLowerCase("vi");
    if (/\b(bún|phở|hủ tiếu|hủ tíu|mì|miến)\b/u.test(name)) return "Mì, bún & phở";
    if (/\b(gỏi|salad|cuốn)\b/u.test(name)) return "Gỏi & cuốn";
    if (/\b(chả giò|nem rán|chiên)\b/u.test(name)) return "Món chiên";
    return "Món chay";
  }
  return { "Món Canh": "Canh & súp", "Món Kho": "Món kho", "Món Xào": "Món xào", "Món Chiên": "Món chiên", "Món Lẩu": "Canh & súp", "Món Nước": "Mì, bún & phở", "Món Gỏi": "Gỏi & cuốn" }[row.category] ?? row.category ?? "Món chay";
}
const index = eligibleRows.map((row) => {
  const imageUrl = row.image_url && row.image_is_recipe_specific ? row.image_url : null;
  return {
    id: row.id, name: row.name, description: row.description ?? "", source_url: row.source_url,
    author: row.author ?? "AnChay", image_url: imageUrl, category: mappedCategory(row),
    source_category: row.category ?? "Món chay", tags: ["Món chay", "AnChay"],
    ingredient_names: row.ingredients.map((item) => item.name), ingredient_count: row.ingredients.length,
    has_ingredients: row.ingredients.length > 0, has_quantities: row.ingredients.length > 0 && row.ingredients.every((item) => item.quantity != null),
    has_instructions: row.instructions.length > 0,
    has_full_recipe: row.instructions.length > 0 && row.ingredients.length > 0 && row.ingredients.every((item) => item.quantity != null),
    prep_time_minutes: toMinutes(row.prep_time_minutes), cook_time_minutes: toMinutes(row.cook_time_minutes),
    total_time_minutes: toMinutes(row.total_time_minutes), servings: row.servings, difficulty: row.difficulty,
    image_is_recipe_specific: Boolean(imageUrl), image_reference_url: row.image_reference_url ?? null,
    nutrition_per_serving: row.nutrition_per_serving, detail_shard: "/data/anchay/recipes-00.json",
  };
});
const details = eligibleRows.map((row) => ({
  id: row.id,
  ingredients: row.ingredients.map((ingredient) => ({ ...ingredient, kind: "ingredient" })),
  instruction_sections: row.instructions.length ? [{ name: "Các bước thực hiện", text: "", steps: row.instructions.map((step) => step.text) }] : [],
  instruction_images: row.instructions.map((step, position) => ({ order: position + 1, url: step.image_url ?? null })),
  tips: row.tips ?? [], nutrition_per_serving: row.nutrition_per_serving ?? {},
  warnings: [], image_license: row.image_rights, content_license: row.content_rights,
}));
const revision = createHash("sha256").update(JSON.stringify({ index, details })).digest("hex").slice(0, 12);
await mkdir(output, { recursive: true });
await mkdir(publicImages, { recursive: true });
for (const row of rows) {
  if (!row.image_url?.startsWith("/images/sources/anchay/")) continue;
  const name = row.image_url.split("/").pop();
  if (!name || !/^anchay-\d+\.webp$/.test(name)) throw new Error(`Invalid AnChay local image path for ${row.id}`);
  await copyFile(`${archive}/images/${name}`, `${publicImages}/${name}`);
}
await writeFile(`${output}/index.json`, JSON.stringify({ source: "AnChay", revision, generated_at: new Date().toISOString(), recipes: index }));
await writeFile(`${output}/recipes-00.json`, JSON.stringify(details));
console.log(`Built ${index.length} complete AnChay catalog entries from ${rows.length} archived source records and ${details.length} lazy detail records (${revision})`);
