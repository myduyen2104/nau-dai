import { readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const dir = resolve("data-archive/cookpad-vegetarian/page-captures");
const files = (await readdir(dir).catch(() => [])).filter((file) => /^page-\d{3,}\.json$/.test(file)).sort();
const pages = [];
const byId = new Map();
let totalResultCount = null;
let pageResultRows = 0;
for (const file of files) {
  const page = JSON.parse(await readFile(resolve(dir, file), "utf8"));
  pageResultRows += page.records.length;
  pages.push({ page: page.page, url: page.url, status: page.status, recordCount: page.records.length, nextUrl: page.nextUrl ?? null });
  if (totalResultCount === null && Number.isInteger(page.totalResultCount)) totalResultCount = page.totalResultCount;
  for (const record of page.records) {
    record.keyword ??= "Chay";
    const key = record.recipeId || record.url;
    if (!byId.has(key)) byId.set(key, record);
    else {
      const current = byId.get(key);
      if (!current.imageUrl && record.imageUrl) current.imageUrl = record.imageUrl;
      if (!current.author && record.author) current.author = record.author;
    }
  }
}
const existingInput = JSON.parse(await readFile("data-archive/cookpad-vegetarian/discovery-input.json", "utf8").catch(() => '{"records":[]}'));
const merged = new Map([...byId].map(([key, record]) => [key, record]));
for (const record of existingInput.records ?? []) {
  const key = record.recipeId || record.url;
  if (!merged.has(key)) merged.set(key, record);
}
const output = {
  source: "https://cookpad.com/vn/tim-kiem/Chay",
  totalResultCount,
  lastPageObserved: pages.at(-1)?.page ?? null,
  pageCaptureStats: { pageResultRows, uniqueRecipeIds: byId.size, duplicateRowsRemoved: Math.max(0, pageResultRows - byId.size) },
  pages,
  records: [...merged.values()],
};
await writeFile("data-archive/cookpad-vegetarian/discovery-input.json", `${JSON.stringify(output, null, 2)}\n`);
console.log(JSON.stringify({ pagesCaptured: pages.length, uniqueRecipeIds: byId.size, totalInputRecords: output.records.length, totalResultCount, lastPageObserved: output.lastPageObserved }, null, 2));
