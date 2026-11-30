export type AnchayCatalogItem = {
  id: string;
  name: string;
  description: string;
  source_url: string;
  author: string;
  image_url: string | null;
  category: string;
  source_category: string;
  tags: string[];
  ingredient_names: string[];
  ingredient_count: number;
  has_ingredients: boolean;
  has_quantities: boolean;
  has_instructions: boolean;
  prep_time_minutes: number | null;
  cook_time_minutes: number | null;
  total_time_minutes: number | null;
  servings: number | null;
  difficulty: string | null;
  image_is_recipe_specific: boolean;
  image_reference_url: string | null;
  nutrition_per_serving: Record<string, number>;
  detail_shard: string;
};

export type AnchayRecipeDetail = {
  id: string;
  ingredients: { name: string; quantity: number | null; unit: string; quantity_raw: string; raw: string; kind: string }[];
  instruction_sections: { name: string; text: string; steps: string[] }[];
  instruction_images: { order: number; url: string | null }[];
  tips: string[];
  nutrition_per_serving: Record<string, number>;
  warnings: string[];
  image_license: string;
  content_license: string;
};

type AnchayDetailShard = AnchayRecipeDetail[];
const detailCache = new Map<string, Promise<AnchayDetailShard>>();

export function loadAnchayRecipeDetail(item: AnchayCatalogItem, fetcher: typeof fetch = fetch): Promise<AnchayRecipeDetail> {
  let pending = detailCache.get(item.detail_shard);
  if (!pending) {
    pending = fetcher(item.detail_shard).then((response) => {
      if (!response.ok) throw new Error("Could not load AnChay recipe details");
      return response.json() as Promise<AnchayDetailShard>;
    }).catch((error) => {
      detailCache.delete(item.detail_shard);
      throw error;
    });
    detailCache.set(item.detail_shard, pending);
  }
  return pending.then((rows) => {
    const detail = rows.find((row) => row.id === item.id);
    if (!detail) throw new Error("AnChay recipe is missing from its detail shard");
    return detail;
  });
}
