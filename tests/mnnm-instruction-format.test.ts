import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { normalizeMnnmInstructionSteps } from "../src/services/mnnmCatalog.ts";

const recent = JSON.parse(await readFile(new URL("../public/data/mnnm/recent.json", import.meta.url), "utf8"));
const item = recent.recipes.find((recipe: { id: string }) => recipe.id === "monngonmoingay:suon-cong-nuong-rau-cu");
const detailShard = JSON.parse(await readFile(new URL("../public/data/mnnm/recipes-00.json", import.meta.url), "utf8"));
const detail = detailShard.find((recipe: { id: string }) => recipe.id === item.id);
const catalog = JSON.parse(await readFile(new URL("../public/data/mnnm/index.json", import.meta.url), "utf8")).recipes;

test("MNMN finished-dish criteria stay together instead of rendering an empty step", () => {
  const steps = normalizeMnnmInstructionSteps(detail.instruction_sections);
  const result = steps.find(({ instruction }) => instruction.startsWith("Yêu cầu thành phẩm:"));

  assert.ok(result);
  assert.match(result.instruction, /Trạng thái:/);
  assert.match(result.instruction, /Màu sắc:/);
  assert.match(result.instruction, /Hương vị:/);
  assert.equal(steps.some(({ instruction }) => /^Yêu cầu thành phẩm:\s*$/u.test(instruction)), false);
});

test("empty source section labels do not become cooking instructions", () => {
  assert.deepEqual(normalizeMnnmInstructionSteps([{ name: "Cách Dùng", text: "Cách Dùng:", steps: [] }]), []);
});

test("MNMN recipes intentionally removed from the source are absent from the app catalog", () => {
  const missingIngredientIds = ["quyt", "com", "banh-flan-2", "banh-quy", "vai-kho", "khoai-tay-lac-lazy-2"];
  for (const slug of missingIngredientIds) assert.equal(catalog.some((item: { id: string }) => item.id === `monngonmoingay:${slug}`), false, slug);
});

test("images found on the four canonical MNMN pages are carried into the app catalog", () => {
  const expected = [
    "monngonmoingay:ga-nuong-han-quoc",
    "monngonmoingay:canh-hen-nau-me",
    "monngonmoingay:sup-gyoza-miso-cay",
    "monngonmoingay:salad-uc-ga-xot-viet-quat",
  ];
  for (const id of expected) {
    const recipe = catalog.find((item: { id: string }) => item.id === id);
    assert.ok(recipe?.image_url, `${id} should have its source image URL`);
  }
});
