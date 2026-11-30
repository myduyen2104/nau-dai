import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseRecipeJsonLd, parseRecipeHtml, normalizeRecipe, normalizeAuthorizedApiRecipe, normalizedUrl, parseSearchDom, parseSearchPage, recipeDetailCompleteness, hasCompleteRecipeBody, mergeRecipeDetail } from "../scripts/cookpad-vegetarian-pipeline.mjs";

test("Cookpad URL parser strips tracking and only accepts recipe paths", () => {
  assert.equal(normalizedUrl("https://cookpad.com/vn/cong-thuc/25588890?utm_source=test#recipe"), "https://cookpad.com/vn/cong-thuc/25588890");
  assert.equal(normalizedUrl("https://cookpad.com/vn/tim-kiem/Chay"), null);
  assert.equal(normalizedUrl("https://example.com/vn/cong-thuc/25588890"), null);
});

test("Cookpad Recipe JSON-LD keeps fields absent from the source null", async () => {
  const fixture = JSON.parse(await readFile(new URL("./fixtures/cookpad-recipe-jsonld.json", import.meta.url), "utf8"));
  const recipe = parseRecipeJsonLd([JSON.stringify({ "@type": "WebPage", name: "not a recipe" }), JSON.stringify(fixture)]);
  assert.equal(recipe.name, "Fixture recipe");
  assert.equal(recipe.id, "25588890");
  assert.deepEqual(recipe.ingredients, ["1 muỗng dầu"]);
  assert.deepEqual(recipe.instructions, [{ text: "Fixture step", image: "https://img-global.cpcdn.com/steps/example/photo.jpg" }]);
  assert.equal(recipe.servings, "2 người");
  assert.equal(recipe.preparationTime, null);
  assert.equal(recipe.contentLicenseStatus, "LICENSE_PENDING");
  assert.equal(recipe.imageLicenseStatus, "IMAGE_LICENSE_PENDING");
});

test("Cookpad Recipe JSON-LD flattens HowToSection, reads image arrays and ISO durations", () => {
  const recipe = parseRecipeJsonLd([JSON.stringify({
    "@type": "Recipe", name: "  Món thử  ", url: "https://cookpad.com/vn/cong-thuc/25588890",
    image: [{ url: "https://images.example/main.jpg" }, "https://images.example/alt.jpg"],
    recipeYield: ["4 phần"], prepTime: "PT15M", cookTime: "PT1H10M",
    recipeIngredient: [" 2 củ cà rốt ", ""],
    recipeInstructions: [{ "@type": "HowToSection", name: "Sơ chế", itemListElement: [
      { "@type": "HowToStep", text: "Rửa rau", image: { url: "https://images.example/step.jpg" } },
      { "@type": "HowToStep", name: "Cắt nhỏ" },
    ] }],
  })]);
  assert.equal(recipe.normalizedName, "món thử");
  assert.equal(recipe.imageUrl, "https://images.example/main.jpg");
  assert.deepEqual(recipe.imageUrls, ["https://images.example/main.jpg", "https://images.example/alt.jpg"]);
  assert.equal(recipe.preparationTimeMinutes, 15);
  assert.equal(recipe.cookingTimeMinutes, 70);
  assert.deepEqual(recipe.instructions.map((step) => step.text), ["Rửa rau", "Cắt nhỏ"]);
  assert.deepEqual(recipe.stepImageUrls, ["https://images.example/step.jpg"]);
  assert.equal(recipe.servings, "4 phần");
});

test("Cookpad HTML parser uses OG metadata as fallback and normalizes recipe records", () => {
  const html = `<html><head><meta property="og:title" content="Món từ meta"><meta property="og:image" content="https://images.example/dish.jpg"></head><script type="application/ld+json">{"@type":"Recipe","recipeIngredient":["1 củ khoai"],"recipeInstructions":["Hấp chín"]}</script></html>`;
  const parsed = parseRecipeHtml(html, "25588890");
  const normalized = normalizeRecipe(parsed, { id: "25588890", url: "https://cookpad.com/vn/cong-thuc/25588890" });
  assert.equal(normalized.id, "25588890");
  assert.equal(normalized.name, "Món từ meta");
  assert.equal(normalized.imageUrl, "https://images.example/dish.jpg");
  assert.deepEqual(normalized.instructions, [{ position: 1, text: "Hấp chín", image: null }]);
  assert.equal(normalized.contentLicenseStatus, "LICENSE_PENDING");
});

test("Cookpad HTML fallback reads ingredients, steps, serving and cook time without Recipe JSON-LD", async () => {
  const html = await readFile(new URL("./fixtures/cookpad-html-recipe-no-jsonld.html", import.meta.url), "utf8");
  const parsed = normalizeRecipe(parseRecipeHtml(html, "25588890"), { id: "25588890", url: "https://cookpad.com/vn/cong-thuc/25588890" });
  assert.equal(parsed.name, "Rau câu sợi xào cà ri");
  assert.equal(parsed.author, "Bếp Nhà");
  assert.equal(parsed.ingredients.length, 2);
  assert.deepEqual(parsed.ingredients[0], { name: "rau câu sợi", quantity: 20, unit: "g", note: null, raw: "20 g rau câu sợi" });
  assert.equal(parsed.instructions.length, 2);
  assert.equal(parsed.instructions[1].image, "https://img-global.cpcdn.com/steps/fixture/photo.jpg");
  assert.equal(parsed.servings, "4 phần ăn");
  assert.equal(parsed.cookingTimeMinutes, 75);
  assert.equal(parsed.imageUrl, "https://img-global.cpcdn.com/recipes/fixture/1200x630/photo.jpg");
});

test("Cookpad batch detail fixture normalizes quantities, time, author, cover and step images", async () => {
  const html = await readFile(new URL("./fixtures/cookpad-detail-batch-sample.html", import.meta.url), "utf8");
  const parsed = parseRecipeHtml(html, "25588890");
  const normalized = normalizeRecipe(parsed, { id: "25588890", title: "Tên từ discovery", url: "https://cookpad.com/vn/cong-thuc/25588890", author: "Tác giả listing" });
  assert.equal(normalized.name, "Canh rau củ thử nghiệm");
  assert.equal(normalized.author, "Tác giả fixture");
  assert.equal(normalized.servings, "2 phần");
  assert.equal(normalized.preparationTimeMinutes, 10);
  assert.equal(normalized.cookingTimeMinutes, 20);
  assert.deepEqual(normalized.ingredients[0], { name: "dầu ăn", quantity: 1, unit: "muỗng canh", note: null, raw: "1 muỗng canh dầu ăn" });
  assert.deepEqual(normalized.ingredients[1], { name: "cà rốt", quantity: 0.5, unit: "củ", note: null, raw: "½ củ cà rốt" });
  assert.equal(normalized.ingredients[2].name, "Muối vừa ăn");
  assert.equal(normalized.instructions.length, 2);
  assert.equal(normalized.instructions[0].image, "https://img-global.cpcdn.com/steps/fixture-1/photo.jpg");
  assert.equal(normalized.imageUrl, "https://img-global.cpcdn.com/recipes/fixture/1200x630/photo.jpg");
});

test("Cookpad detail merge preserves complete records and improves incomplete ones", () => {
  const complete = { id: "25588890", name: "Complete", url: "https://cookpad.com/vn/cong-thuc/25588890", ingredients: [{ name: "dầu", quantity: 1, unit: "muỗng" }], instructions: [{ position: 1, text: "Nấu" }] };
  const richer = { ...complete, imageUrl: "https://img.example/dish.jpg", author: "Author", servings: "2 phần", cookingTimeMinutes: 20 };
  const partial = { id: "25588890", name: "Partial", ingredients: [{ name: "dầu" }], instructions: [] };
  assert.equal(hasCompleteRecipeBody(complete), true);
  assert.equal(mergeRecipeDetail(complete, richer), complete);
  assert.equal(mergeRecipeDetail(partial, complete), complete);
  assert.ok(recipeDetailCompleteness(richer) > recipeDetailCompleteness(partial));
});

test("authorized API adapter accepts Recipe JSON-LD records without network access", async () => {
  const fixture = JSON.parse(await readFile(new URL("./fixtures/cookpad-recipe-jsonld.json", import.meta.url), "utf8"));
  const recipe = normalizeAuthorizedApiRecipe(fixture, "25588890", { id: "25588890", url: "https://cookpad.com/vn/cong-thuc/25588890" });
  assert.equal(recipe.id, "25588890");
  assert.equal(recipe.name, "Fixture recipe");
  assert.equal(recipe.ingredients[0].name, "dầu");
  assert.equal(recipe.instructions[0].text, "Fixture step");
  assert.ok(recipe.instructions[0].image);
});

test("Cookpad result-card fixture contains real pagination and independent recipe image", async () => {
  const html = await readFile(new URL("./fixtures/cookpad-search-card.html", import.meta.url), "utf8");
  assert.match(html, /\/vn\/cong-thuc\/25588890/);
  assert.match(html, /page=2/);
  assert.match(html, /alt="Lẩu kim chi chay siêu đơn giản"/);
});

test("Cookpad listing DOM parser extracts recipe metadata and ignores create/edit links", () => {
  const card = { innerText: "Lẩu kim chi chay siêu đơn giản\nKim chi • Nước dùng • Hạt nêm chay\n2 người\nBảo Bình", querySelectorAll: () => [
    { alt: "Bảo Bình", currentSrc: "https://img-global.cpcdn.com/users/example/avatar.webp" },
    { alt: "Lẩu kim chi chay siêu đơn giản", currentSrc: "https://img-global.cpcdn.com/recipes/example/photo.webp" },
  ] };
  const anchors = [
    { href: "https://cookpad.com/vn/cong-thuc/25588890", textContent: "Lẩu kim chi chay siêu đơn giản", closest: () => card },
    { href: "https://cookpad.com/vn/cong-thuc/tao-moi", textContent: "Viết món mới", closest: () => null },
  ];
  const document = { querySelectorAll: () => anchors };
  assert.deepEqual(parseSearchDom(document), [{ url: "https://cookpad.com/vn/cong-thuc/25588890", recipeId: "25588890", title: "Lẩu kim chi chay siêu đơn giản", ingredientsSummary: "Kim chi • Nước dùng • Hạt nêm chay", servingsOrTime: "2 người", author: "Bảo Bình", imageUrl: "https://img-global.cpcdn.com/recipes/example/photo.webp" }]);
});

test("Cookpad page parser records page count and pagination across search pages", () => {
  const document = {
    querySelector: () => ({ textContent: "Món chay" }),
    body: { innerText: "Món chay\n(3.920)" },
    querySelectorAll: (selector: string) => selector.includes("page=") ? [{ textContent: "Tiếp theo", href: "https://cookpad.com/vn/tim-kiem/Chay?page=2" }] : [],
  };
  const result = parseSearchPage(document);
  assert.equal(result.queryTitle, "Món chay");
  assert.equal(result.totalResults, 3920);
  assert.equal(result.pagination.length, 1);
});
